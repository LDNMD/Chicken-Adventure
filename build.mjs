import { readFile, writeFile, mkdir } from 'node:fs/promises';

const read = (name) => readFile(new URL(name, import.meta.url), 'utf8');
const [html, css, art, rules, game] = await Promise.all([
  read('index.html'), read('style.css'), read('art.js'), read('rules.js'), read('game.js'),
]);
const page = html.replace('<!-- styles -->', () => `<style>\n${css}</style>`)
  .replace('<!-- scripts -->', () => `<script>\n${art}\n${rules}\n${game}</script>`);
await mkdir(new URL('dist/', import.meta.url), { recursive: true });
await writeFile(new URL('dist/index.html', import.meta.url), page);
