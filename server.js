import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sources, selectedSources } from './sources.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 3000);
const contentTypes = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8' };

function decode(value = '') {
  return value.replace(/<!\[CDATA\[([\s\S]*?)]]>/g, '$1').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
}

export function parseFeed(xml, source) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const field = name => decode(item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'))?.[1]);
    return { title: field('title'), url: field('link'), excerpt: field('description'), published: field('pubDate'), source };
  }).filter(article => article.title && article.url);
}

async function search(query, picked) {
  const terms = encodeURIComponent(`${query} site:${picked.domain}`);
  const response = await fetch(`https://news.google.com/rss/search?q=${terms}&hl=nl&gl=BE&ceid=BE:nl`, {
    headers: { 'User-Agent': 'TekstZoeker/1.0' },
    signal: AbortSignal.timeout(8_000)
  });
  if (!response.ok) throw new Error(`${picked.name}: ${response.status}`);
  return parseFeed(await response.text(), picked);
}

function plainText(html) {
  const preferred = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i)?.[1] || html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  return decode(preferred.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/gi, ' ')).replace(/\s+/g, ' ').trim();
}

async function measure(article) {
  try {
    const response = await fetch(article.url, { headers: { 'User-Agent': 'TekstZoeker/1.0 (educational search)' }, signal: AbortSignal.timeout(6_000), redirect: 'follow' });
    const text = plainText(await response.text());
    return { ...article, url: response.url, wordCount: text ? text.split(/\s+/).length : null };
  } catch { return { ...article, wordCount: null }; }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  if (url.pathname === '/api/sources') return response.end(JSON.stringify(sources));
  if (url.pathname === '/api/search') {
    const query = url.searchParams.get('q')?.trim();
    if (!query) return response.writeHead(400).end(JSON.stringify({ error: 'Geef een zoekterm op.' }));
    const picked = selectedSources(url.searchParams.get('sources'));
    const minWords = Math.max(0, Number(url.searchParams.get('minWords')) || 900);
    const results = await Promise.allSettled(picked.map(source => search(query, source)));
    const candidates = results.flatMap(result => result.status === 'fulfilled' ? result.value.slice(0, 6) : []);
    const measured = await Promise.all(candidates.map(measure));
    const articles = measured.filter(article => article.wordCount === null || article.wordCount >= minWords);
    articles.sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
    return response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify({ articles, searched: picked.length, minWords }));
  }
  try {
    const path = url.pathname === '/' ? '/index.html' : url.pathname;
    const file = await readFile(join(root, 'public', path));
    response.writeHead(200, { 'Content-Type': contentTypes[extname(path)] || 'application/octet-stream' }).end(file);
  } catch { response.writeHead(404).end('Niet gevonden'); }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(port, () => console.log(`TekstZoeker draait op http://localhost:${port}`));
