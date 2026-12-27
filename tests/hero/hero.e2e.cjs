/* Browser checks for the portrait hero, run against a production build:
 *
 *   npm run build && npx next start -p 3100 &
 *   node tests/hero/hero.e2e.cjs [base-url]
 *
 * Prints PASS or FAIL per check and exits 1 if any check fails. The scene
 * reports its state on the canvas host inside #top: data-settled once the
 * entrance is done, data-rects with each piece's resting outline in stage
 * units, data-hover with the highlighted piece, data-view with the canvas
 * size it last laid out for.
 */
const path = require('path');
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://localhost:3100';
const HOST = '#top [data-settled]';
let failed = 0;

let afterEach = async () => {};
async function check(name, fn) {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${name}: ${String(e.message || e).split('\n')[0]}`);
  } finally {
    await afterEach();
  }
}
const assert = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

async function main() {
  const stage = await import(path.join(__dirname, '../../src/components/hero-objects/stage.mjs'));
  const { FRAME, FACE, SLOTS, rectInside, rectsOverlap } = stage;
  const browser = await chromium.launch();

  // Every page opened by a check is closed when the check ends, pass or fail,
  // so a page left rendering never slows the checks after it.
  const contexts = [];
  const closeAll = () => Promise.all(contexts.splice(0).map((c) => c.close().catch(() => {})));
  const open = async (w, h, opts = {}, url = '/') => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...opts });
    contexts.push(ctx);
    const page = await ctx.newPage();
    await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    return { ctx, page };
  };
  afterEach = closeAll;
  const settle = (page, timeout = 30000) =>
    page.waitForSelector('#top [data-settled="1"]', { timeout, state: 'attached' });
  const rects = async (page) => {
    const raw = await page.getAttribute(HOST, 'data-rects');
    const list = JSON.parse(raw || '[]');
    assert(list.length > 0, 'no rects reported');
    return Object.fromEntries(list.map((r) => [r.key, r]));
  };
  const allInside = (rs) => {
    for (const r of Object.values(rs)) {
      assert(rectInside(r, FRAME, 2), `${r.key} outside canvas: ${JSON.stringify(r)}`);
    }
  };
  const sameAs = (a, b, tol = 3) => {
    for (const k of Object.keys(b)) {
      assert(a[k], `${k} missing`);
      for (const f of ['x', 'y', 'w', 'h']) {
        assert(Math.abs(a[k][f] - b[k][f]) <= tol, `${k}.${f} moved ${a[k][f].toFixed(1)} vs ${b[k][f].toFixed(1)}`);
      }
    }
  };

  // The reference reading every other check compares with.
  let normal;
  await check('reference reading @1440x900', async () => {
    const { ctx, page } = await open(1440, 900);
    await settle(page);
    normal = await rects(page);
    await ctx.close();
  });

  for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1440, 900], [1920, 1080]]) {
    await check(`pieces inside canvas @${w}x${h}`, async () => {
      const { ctx, page } = await open(w, h);
      await settle(page);
      const rs = await rects(page);
      for (const k of [...Object.keys(SLOTS), 'card']) assert(rs[k], `${k} not reported`);
      allInside(rs);
      await ctx.close();
    });
  }

  await check('face clear @1440x900', async () => {
    assert(normal, 'no reference reading');
    for (const [k, r] of Object.entries(normal)) {
      if (SLOTS[k]?.layer === 'front') assert(!rectsOverlap(r, FACE), `${k} covers the face`);
    }
  });

  // Depth, not overlap: in the approved mockup only the CQAP check is tucked
  // under the card's edge; Special Forces Trust and Stamp Out Stigma sit beside
  // it, behind its plane.
  await check('behind pieces behind card', async () => {
    assert(normal, 'no reference reading');
    for (const [k, s] of Object.entries(SLOTS)) {
      assert(normal[k], `${k} not reported`);
      if (s.layer === 'behind') assert(normal[k].z < normal.card.z, `${k} not behind the card`);
      else assert(normal[k].z > normal.card.z, `${k} not in front of the card`);
    }
    assert(rectsOverlap(normal.cqap, normal.card), 'cqap does not tuck under the card');
  });

  await check('rotation relayout', async () => {
    const { ctx, page } = await open(390, 844);
    await settle(page);
    const first = await rects(page);
    const hostSize = () =>
      page.$eval(HOST, (el) => `${el.clientWidth}x${el.clientHeight}`);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(600);
    assert((await page.getAttribute(HOST, 'data-view')) === (await hostSize()), 'no relayout at 844x390');
    allInside(await rects(page));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(600);
    assert((await page.getAttribute(HOST, 'data-view')) === (await hostSize()), 'no relayout back at 390x844');
    const back = await rects(page);
    allInside(back);
    sameAs(back, first);
    await ctx.close();
  });

  await check('keyboard focus pops behind piece', async () => {
    const { ctx, page } = await open(1440, 900);
    await settle(page);
    let found = false;
    for (let i = 0; i < 80 && !found; i++) {
      await page.keyboard.press('Tab');
      const text = await page.evaluate(() => document.activeElement?.textContent?.trim() || '');
      found = text.startsWith('Special Forces Trust');
    }
    assert(found, 'never reached the Special Forces Trust link');
    await page.waitForFunction(
      (sel) => document.querySelector(sel)?.dataset.hover === 'sft',
      HOST,
      { timeout: 500 },
    );
    await ctx.close();
  });

  await check('reduced motion is settled at once', async () => {
    const { ctx, page } = await open(1440, 900, { reducedMotion: 'reduce' });
    // Settled in the same moment the scene is ready: no entrance to wait out.
    await page.waitForSelector('#top [data-ready="1"]', { timeout: 30000, state: 'attached' });
    const lag = await page.$eval(HOST, (el) => Number(el.dataset.settledAt) - Number(el.dataset.readyAt));
    assert(lag <= 100, `settled ${lag} ms after ready`);
    sameAs(await rects(page), normal);
    await ctx.close();
  });

  await check('loaded scrolled down', async () => {
    const { ctx, page } = await open(1440, 900, {}, '/#work');
    await page.waitForTimeout(4000);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await settle(page, 15000);
    sameAs(await rects(page), normal);
    await ctx.close();
  });

  await browser.close();
  console.log(failed ? `${failed} failed` : 'all passed');
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
