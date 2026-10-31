// Inject generated diagrams into src/data/pages.json and sync pd.css into global.css.
//   <!-- pd:anatomy -->…<!-- /pd:anatomy -->, <!-- pd:sym-valves -->…, <!-- pd:c1 -->…, <!-- pd:runtime -->…
// Run: node scripts/figures/pneumatic-diagrams/inject.mjs
import fs from 'node:fs';
import { groups, anatomy } from './symbols.mjs';
import { circuits, runtime } from './circuits.mjs';

const root = new URL('../../../', import.meta.url);
const pagesFile = new URL('src/data/pages.json', root);
const cssFile = new URL('src/styles/global.css', root);

const blocks = { anatomy: anatomy(), runtime: `<script>${runtime}</script>` };
for (const [k, v] of Object.entries(groups)) blocks[`sym-${k}`] = v;
Object.assign(blocks, circuits);

const pages = JSON.parse(fs.readFileSync(pagesFile, 'utf8'));
let n = 0;
for (const p of pages) {
  p.html = p.html.replace(/<!-- pd:([\w-]+) -->(?:[\s\S]*?<!-- \/pd:\1 -->)?/g, (m, k) => {
    if (!(k in blocks)) throw new Error(`unknown block pd:${k} on /${p.route}/`);
    n++;
    return `<!-- pd:${k} -->${blocks[k]}<!-- /pd:${k} -->`;
  });
}
fs.writeFileSync(pagesFile, JSON.stringify(pages, null, 2) + '\n');

const css = fs.readFileSync(new URL('./pd.css', import.meta.url), 'utf8').trim();
let g = fs.readFileSync(cssFile, 'utf8');
const re = /\/\* pd:start \*\/[\s\S]*?\/\* pd:end \*\//;
const block = `/* pd:start */\n${css}\n/* pd:end */`;
g = re.test(g) ? g.replace(re, block) : `${g.trimEnd()}\n\n${block}\n`;
fs.writeFileSync(cssFile, g);
console.log(`injected ${n} blocks`);
