#!/usr/bin/env node
/**
 * Measures every stroke in src/doodles/doodles.json and writes its length
 * back, so the app can draw each doodle in at a steady pace.
 * Run after adding or changing a doodle:  node scripts/measure_doodles.js
 * Needs Playwright with a Chromium browser (npx playwright install chromium).
 * A doodle is a list of strokes drawn in a 64x64 box: [{ "d": "<SVG path>", "len": 0 }].
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const file = path.join(__dirname, '..', 'src', 'doodles', 'doodles.json');

(async () => {
  const doodles = JSON.parse(fs.readFileSync(file, 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const measured = await page.evaluate((all) => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    document.body.appendChild(svg);
    const out = {};
    for (const [name, strokes] of Object.entries(all)) {
      out[name] = strokes.map(({ d }) => {
        const el = document.createElementNS(ns, 'path');
        el.setAttribute('d', d);
        svg.appendChild(el);
        // Rounded up, plus one, so the dash always covers the whole stroke.
        return { d, len: Math.ceil(el.getTotalLength() + 1) };
      });
    }
    return out;
  }, doodles);
  await browser.close();
  fs.writeFileSync(file, JSON.stringify(measured, null, 1) + '\n');
  console.log(`Measured ${Object.keys(measured).length} doodles.`);
})();
