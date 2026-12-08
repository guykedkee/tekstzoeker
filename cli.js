#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { searchSource, measureArticle } from './server.js';
import { selectedSources } from './sources.js';

function fail(message) {
  console.error(`Fout: ${message}`);
  process.exitCode = 2;
}

function option(args, name, fallback = undefined) {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
}

function has(args, name) {
  return args.includes(name);
}

async function search(query, args) {
  if (!query?.trim()) throw new Error('Geef een zoekterm op.');
  const picked = selectedSources(option(args, '--sources', ''));
  const minWords = Math.max(0, Number(option(args, '--min-words', '900')) || 900);
  const limit = Math.min(50, Math.max(1, Number(option(args, '--limit', '20')) || 20));
  const feeds = await Promise.allSettled(picked.map(source => searchSource(query, source)));
  const candidates = feeds.flatMap(result => result.status === 'fulfilled' ? result.value : []);
  const measured = await Promise.all(candidates.map(measureArticle));
  const articles = measured
    .filter(article => article.wordCount === null || article.wordCount >= minWords)
    .sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
    .slice(0, limit);
  return { query, articles, searched: picked.length, minWords };
}

function printHuman(data) {
  if (!data.articles.length) {
    console.log('Geen resultaten gevonden.');
    return;
  }
  for (const article of data.articles) {
    console.log(`${article.title}\n${article.url}\n${article.source.name} · ${article.wordCount ?? 'lengte onbekend'} woorden\n`);
  }
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'search') {
    const data = await search(args.find(arg => !arg.startsWith('--')), args);
    if (has(args, '--json')) console.log(JSON.stringify(data, null, 2));
    else printHuman(data);
    return;
  }
  if (command === 'to-bookwidgets') {
    const url = option(args, '--url');
    const output = option(args, '--output');
    if (!url || !output) throw new Error('Gebruik --url URL --output toets.json.');
    const project = '/home/rosseels/bookwidgets-cli/bookwidgets.py';
    const commandArgs = ['news', '--url', url, '--source', option(args, '--source', url),
      '--min-words', option(args, '--min-words', '350'),
      '--max-words', option(args, '--max-words', '650'), '--output', output];
    for (const name of ['--title', '--questions']) {
      const value = option(args, name);
      if (value) commandArgs.push(name, value);
    }
    if (has(args, '--force')) commandArgs.push('--force');
    const result = spawnSync('python3', [project, ...commandArgs], { stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exitCode = result.status;
    return;
  }
  throw new Error('Gebruik: node cli.js search "onderwerp" [--json] of node cli.js to-bookwidgets --url URL --output toets.json');
}

main().catch(error => fail(error.message));
