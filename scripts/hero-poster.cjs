/* Renders the hero's two stills, with transparency, at 2x:
 *   public/hero/poster-card-v2.webp  the portrait card alone, the first paint
 *                                    the live scene's pieces arrive around
 *   public/hero/poster-v3.webp       the whole pile, which stands in for the
 *                                    scene without WebGL, with Save-Data on,
 *                                    or while a slow scene loads
 * Bump a file's version when its picture changes, so caches let it go.
 *
 *   npm run build && npx next start -p 3100 &
 *   node scripts/hero-poster.cjs [base-url]
 *
 * Opens the home page with ?poster=card or ?poster=1 (the scene skips its
 * entrance and float and draws on a transparent canvas) and screenshots the
 * canvas alone.
 */
const path = require('path');
const { chromium } = require('playwright');
const sharp = require('sharp');

const BASE = process.argv[2] || 'http://localhost:3100';
const STILLS = [
  ['card', 'poster-card-v2.webp'],
  ['1', 'poster-v3.webp'],
];

(async () => {
  const browser = await chromium.launch();
  for (const [mode, file] of STILLS) {
    const out = path.join(__dirname, '../public/hero', file);
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    await page.goto(`${BASE}/?poster=${mode}`);
    await page.waitForSelector('#top [data-poster="ready"]', { timeout: 60000, state: 'attached' });
    await page.addStyleTag({
      content: `html, body, #top { background: transparent !important; }
        body > *:not(main), #top > *:not(div), [data-copy], [data-poster-img], [data-poster-pile] { visibility: hidden !important; }
        #top [data-poster] { opacity: 1 !important; transition: none !important; }`,
    });
    await page.waitForTimeout(300);
    const host = await page.$('#top [data-poster]');
    const png = await host.screenshot({ omitBackground: true });
    await sharp(png).webp({ quality: 76, alphaQuality: 85, effort: 6 }).toFile(out);
    const meta = await sharp(out).metadata();
    console.log(`wrote ${path.relative(process.cwd(), out)} ${meta.width}x${meta.height}`);
    await page.close();
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
