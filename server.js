import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sources, selectedSources } from './sources.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 3000);
const contentTypes = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8' };

function sendJson(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(value));
}

function decode(value = '') {
  return value.replace(/<!\[CDATA\[([\s\S]*?)]]>/g, '$1').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
}

export function parseFeed(xml, source) {
  const isAtom = xml.includes('<feed') && xml.includes('<entry');
  if (isAtom) {
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, entry]) => {
      const title = decode(entry.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
      const linkMatch = entry.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i)
        || entry.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["']/i)
        || entry.match(/<link[^>]*href=["']([^"']+)["']/i);
      const url = decode(linkMatch?.[1] || entry.match(/<id[^>]*>([\s\S]*?)<\/id>/i)?.[1]);
      const excerpt = decode(entry.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i)?.[1] || entry.match(/<content[^>]*>([\s\S]*?)<\/content>/i)?.[1] || '');
      const published = decode(entry.match(/<published[^>]*>([\s\S]*?)<\/published>/i)?.[1] || entry.match(/<updated[^>]*>([\s\S]*?)<\/updated>/i)?.[1]);
      return { title, url, excerpt, published, source };
    }).filter(article => article.title && article.url);
  }
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const field = name => decode(item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'))?.[1]);
    return { title: field('title'), url: field('link'), excerpt: field('description'), published: field('pubDate'), source };
  }).filter(article => article.title && article.url);
}

export async function searchSource(query, picked) {
  const terms = encodeURIComponent(`${query} site:${picked.domain}`);
  try {
    const response = await fetch(`https://news.google.com/rss/search?q=${terms}&hl=nl&gl=BE&ceid=BE:nl`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64)' },
      signal: AbortSignal.timeout(6_000)
    });
    if (response.ok) {
      const text = await response.text();
      if (!text.includes("We're sorry") && !text.includes('sorry/index')) {
        const items = parseFeed(text, picked);
        if (items.length) return items;
      }
    }
  } catch {}

  if (picked.feed) {
    try {
      const response = await fetch(picked.feed, {
        headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64)' },
        signal: AbortSignal.timeout(6_000)
      });
      if (response.ok) {
        const text = await response.text();
        const items = parseFeed(text, picked);
        const qTerms = query.toLowerCase().split(/\s+/).filter(Boolean);
        return items.filter(item => {
          const haystack = `${item.title} ${item.excerpt || ''}`.toLowerCase();
          return qTerms.every(term => haystack.includes(term));
        });
      }
    } catch {}
  }
  return [];
}

function plainText(html) {
  const preferred = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i)?.[1] || html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  return decode(preferred.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/gi, ' ')).replace(/\s+/g, ' ').trim();
}

export async function measureArticle(article) {
  try {
    const response = await fetch(article.url, { headers: { 'User-Agent': 'TekstZoeker/1.0 (educational search)' }, signal: AbortSignal.timeout(6_000), redirect: 'follow' });
    const text = plainText(await response.text());
    return { ...article, url: response.url, wordCount: text ? text.split(/\s+/).length : null };
  } catch { return { ...article, wordCount: null }; }
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);
    if (url.pathname === '/api/sources') return sendJson(response, 200, sources);
    if (url.pathname === '/api/search') {
      const query = url.searchParams.get('q')?.trim();
      if (!query) return sendJson(response, 400, { error: 'Geef een zoekterm op.' });
      const picked = selectedSources(url.searchParams.get('sources'));
      const minWords = Math.max(0, Number(url.searchParams.get('minWords')) || 900);
      const results = await Promise.allSettled(picked.map(source => searchSource(query, source)));
      const candidates = results.flatMap(result => result.status === 'fulfilled' ? result.value.slice(0, 6) : []);
      const measured = await Promise.all(candidates.map(measureArticle));
      const articles = measured.filter(article => article.wordCount === null || article.wordCount >= minWords);
      articles.sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
      return sendJson(response, 200, { articles, searched: picked.length, minWords });
    }
    const path = url.pathname === '/' ? '/index.html' : url.pathname;
    const publicRoot = resolve(root, 'public');
    const filePath = resolve(publicRoot, path.replace(/^\/+/, ''));
    if (filePath !== publicRoot && !filePath.startsWith(`${publicRoot}/`)) {
      return sendJson(response, 404, { error: 'Niet gevonden' });
    }
    const file = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': contentTypes[extname(path)] || 'application/octet-stream' }).end(file);
  } catch (error) {
    if (!response.headersSent) sendJson(response, error.code === 'ENOENT' ? 404 : 500, {
      error: error.code === 'ENOENT' ? 'Niet gevonden' : 'Zoeken lukte niet.'
    });
    else response.end();
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(port, () => console.log(`TekstZoeker draait op http://localhost:${port}`));
