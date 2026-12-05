import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const read = (name) => readFile(new URL(name, import.meta.url), 'utf8');
const [html, css, art, rules, combat, game] = await Promise.all([
  read('index.html'), read('style.css'), read('art.js'), read('rules.js'), read('combat.js'), read('game.js'),
]);
const output = new URL('dist/index.html', import.meta.url);
const scriptAttributes = process.argv.includes('--reset-local-save')
  ? ` data-reset-id="${randomUUID()}" data-reset-file="${output.pathname.replaceAll('&', '&amp;')}"` : '';
const page = html.replace('<!-- styles -->', () => `<style>\n${css}</style>`)
  .replace('<!-- scripts -->', () => `<script${scriptAttributes}>\n${art}\n${rules}\n${combat}\n${game}</script>`);
await mkdir(new URL('dist/', import.meta.url), { recursive: true });
await writeFile(output, page);
