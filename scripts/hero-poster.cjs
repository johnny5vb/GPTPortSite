/* Renders the still of the hero's pile that shows before the 3D scene loads
 * and in its place without WebGL or with Save-Data on.
 *
 *   npm run build && npx next start -p 3100 &
 *   node scripts/hero-poster.cjs [base-url]
 *
 * Opens the home page with ?poster=1 (the scene skips its entrance and float
 * and draws on a transparent canvas), hides everything but the canvas, and
 * writes public/hero/poster-v1.webp with transparency, at 2x.
 */
const path = require('path');
const { chromium } = require('playwright');
const sharp = require('sharp');

const BASE = process.argv[2] || 'http://localhost:3100';
const OUT = path.join(__dirname, '../public/hero/poster-v1.webp');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`${BASE}/?poster=1`);
  await page.waitForSelector('#top [data-poster="ready"]', { timeout: 60000, state: 'attached' });
  await page.addStyleTag({
    content: `html, body, #top { background: transparent !important; }
      body > *:not(main), #top > *:not(div), [data-copy], [data-poster-img] { visibility: hidden !important; }`,
  });
  await page.waitForTimeout(300);
  const host = await page.$('#top [data-poster]');
  const png = await host.screenshot({ omitBackground: true });
  await sharp(png).webp({ quality: 76, alphaQuality: 85, effort: 6 }).toFile(OUT);
  const meta = await sharp(OUT).metadata();
  console.log(`wrote ${path.relative(process.cwd(), OUT)} ${meta.width}x${meta.height}`);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
