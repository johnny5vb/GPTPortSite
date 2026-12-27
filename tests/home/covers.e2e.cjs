/* Browser check for the home Work section's images, run against a production
 * build:
 *
 *   npm run build && npx next start -p 3100 &
 *   node tests/home/covers.e2e.cjs [base-url]
 *
 * Every visible image in #work must load at least as many pixels as it is
 * drawn with (its drawn width times the screen's density). next/image picks
 * the file from the `sizes` hint, so a hint narrower than the real layout
 * loads a small file and stretches it: that is how the leadership covers
 * came out pixelated on desktops. Prints PASS or FAIL per size, exits 1 on
 * any failure.
 */
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://localhost:3100';
const SCREENS = [
  [390, 844, 3, true],
  [768, 1024, 2, false],
  [1280, 800, 1, false],
  [1440, 900, 2, false],
  [1920, 1080, 1, false],
  [2560, 1440, 2, false],
];

(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  for (const [w, h, dpr, mobile] of SCREENS) {
    const name = `Work images are sharp @${w}x${h} ${dpr}x`;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, ...(mobile ? { isMobile: true, hasTouch: true } : {}) });
    try {
      const page = await ctx.newPage();
      await page.goto(BASE + '/', { waitUntil: 'load' });
      const imgs = page.locator('#work img');
      const soft = [];
      let seen = 0;
      for (let i = 0, n = await imgs.count(); i < n; i++) {
        const img = imgs.nth(i);
        if (!(await img.isVisible())) continue;
        await img.evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await page.waitForFunction((el) => el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: 15000 });
        const r = await img.evaluate((el) => {
          const u = new URL(el.currentSrc, location.href);
          return {
            file: decodeURIComponent(u.searchParams.get('url') || u.pathname).split('/').pop(),
            need: Math.round(el.getBoundingClientRect().width * devicePixelRatio),
            got: +(u.searchParams.get('w') || el.naturalWidth),
          };
        });
        seen++;
        if (r.got < r.need) soft.push(`${r.file} drawn at ${r.need}px loads ${r.got}px`);
      }
      if (!seen) throw new Error('no visible images in #work');
      if (soft.length) throw new Error(soft.join('; '));
      console.log(`PASS ${name} (${seen} images)`);
    } catch (e) {
      failed++;
      console.log(`FAIL ${name}: ${String(e.message || e).split('\n')[0]}`);
    } finally {
      await ctx.close();
    }
  }
  await browser.close();
  console.log(failed ? `${failed} failed` : 'all passed');
  process.exit(failed ? 1 : 0);
})();
