// Preview: node scripts/tiny-fishing-fish/sheet.mjs out.png  (needs Playwright)
import { createRequire } from 'node:module';
import { FISH } from './art.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 2000, height: 1960 } });
await p.setContent(`<body style="margin:0;background:#23508f;display:grid;grid-template-columns:repeat(5,400px);color:#fff;font:13px sans-serif">${FISH.map((f, i) => `<div style="height:243px;border:1px solid #0003">${i + 1} ${f.name}<br><svg width="${f.w}" height="${f.h}" viewBox="0 0 ${f.w} ${f.h}" style="outline:1px dashed #fff4">${f.svg()}</svg></div>`).join('')}</body>`);
await p.screenshot({ path: process.argv[2] });
await b.close();
