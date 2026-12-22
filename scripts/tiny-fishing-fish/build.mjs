// Draws art.mjs into app/public/games/tiny-fishing-fish.png and writes the sprite
// table into tiny-fishing-fish.js. Run after changing the artwork (needs Playwright):
//   node scripts/tiny-fishing-fish/build.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { FISH } from './art.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const games = new URL('../../app/public/games/', import.meta.url);
const W = 2048;
const GAP = 4;

// Tallest first into rows
let x = GAP;
let y = GAP;
let row = 0;
const pos = {};
for (const f of [...FISH].sort((a, b) => b.h - a.h)) {
  if (x + f.w + GAP > W) { x = GAP; y += row + GAP; row = 0; }
  pos[f.id] = { x, y };
  x += f.w + GAP;
  row = Math.max(row, f.h);
}
const H = y + row + GAP;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: W, height: H } });
await p.setContent(`<body style="margin:0">${FISH.map((f) => `<svg style="position:absolute;left:${pos[f.id].x}px;top:${pos[f.id].y}px" width="${f.w}" height="${f.h}" viewBox="0 0 ${f.w} ${f.h}">${f.svg()}</svg>`).join('')}</body>`);
writeFileSync(new URL('tiny-fishing-fish.png', games), await p.screenshot({ omitBackground: true }));
await b.close();

const js = new URL('tiny-fishing-fish.js', games);
const rows = FISH.map((f) => `    ${JSON.stringify([f.id, f.name, pos[f.id].x, pos[f.id].y, f.w, f.h])}`).join(',\n');
writeFileSync(js, readFileSync(js, 'utf8').replace(/(\/\/ <sprites>[^\n]*\n)[\s\S]*?\s*\/\/ <\/sprites>/, (_, a) => `${a}${rows}\n    // </sprites>`));
console.log(`${FISH.length} creatures, ${W}x${H}`);
