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
// ONLY=<regex> runs just the checks whose names match.
const only = process.env.ONLY && new RegExp(process.env.ONLY);
async function check(name, fn) {
  if (only && !only.test(name)) return;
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
  // opts.init, if given, runs in the page before its own scripts
  const open = async (w, h, { init, ...opts } = {}, url = '/') => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...opts });
    contexts.push(ctx);
    if (init) await ctx.addInitScript(init);
    const page = await ctx.newPage();
    await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    return { ctx, page };
  };
  afterEach = closeAll;
  // Without a GPU (a cloud container) a 1440x900 entrance takes 25 to 30 s of
  // wall time: its clock advances at most 50 ms a frame, and each frame takes
  // about 400 ms to draw. The budget is there to catch an entrance that never
  // settles, not to time it.
  const settle = (page, timeout = 60000) =>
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

  // The reference reading every other check compares with: taken by the
  // first check, or by a later one that needs it if ONLY skipped that check.
  let normal;
  const reference = async () => {
    if (!normal) {
      const { ctx, page } = await open(1440, 900);
      await settle(page);
      normal = await rects(page);
      await ctx.close();
    }
    return normal;
  };
  await check('reference reading @1440x900', reference);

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
      { timeout: 1500 },
    );
    await ctx.close();
  });

  await check('keyboard blur clears the highlight', async () => {
    const { page } = await open(1440, 900);
    await settle(page);
    // focus the hero's Special Forces Trust link, then move focus off it
    await page.$$eval('#top nav[aria-label] a', (as) => as.find((a) => a.textContent.startsWith('Special Forces Trust')).focus());
    await page.waitForFunction((sel) => document.querySelector(sel)?.dataset.hover === 'sft', HOST, { timeout: 2000 });
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForTimeout(300);
    const h = await page.getAttribute(HOST, 'data-hover');
    assert(h === '', `still highlighting "${h}"`);
  });

  // The label that names a piece: shown beside a piece whose hidden link has
  // keyboard focus, and set on a dark plate so it reads over the Chalk card.
  const LABEL = '#top .fixed[aria-hidden]';
  await check('keyboard focus shows the piece name beside it', async () => {
    const { page } = await open(1440, 900);
    await settle(page);
    await page.$$eval('#top nav[aria-label] a', (as) => as.find((a) => a.textContent.startsWith('Special Forces Trust')).focus());
    await page.waitForTimeout(500);
    const l = await page.$eval(LABEL, (el) => {
      const r = el.getBoundingClientRect();
      return { on: el.classList.contains('on'), op: getComputedStyle(el).opacity, text: el.textContent, x: r.x, y: r.y, w: r.width };
    });
    assert(l.on && l.op === '1', `label hidden (on=${l.on}, opacity ${l.op})`);
    assert(l.text.includes('Special Forces Trust'), `label reads "${l.text}"`);
    const r = (await rects(page)).sft;
    const c = await page.$eval(HOST, (el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width }; });
    const k = c.w / FRAME.w;
    const px = { x: c.x + (r.x - FRAME.x0) * k, y: c.y + (r.y - FRAME.y0) * k, w: r.w * k, h: r.h * k };
    const near = l.x < px.x + px.w + 40 && l.x + l.w > px.x - 40 && l.y > px.y - 40 && l.y < px.y + px.h + 40;
    assert(near, `label at ${Math.round(l.x)},${Math.round(l.y)} is not by the piece (${Math.round(px.x)},${Math.round(px.y)} ${Math.round(px.w)}x${Math.round(px.h)})`);
    assert(l.x + l.w <= 1440, 'label runs off the right edge');
  });

  await check('piece label sits on a dark plate', async () => {
    const { page } = await open(1440, 900);
    await page.waitForLoadState('load');
    // resolve whatever color syntax the browser reports (rgb, oklab) to rgba
    const [r, g, b, a] = await page.$eval(LABEL, (el) => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 1;
      const x = cv.getContext('2d');
      x.fillStyle = getComputedStyle(el).backgroundColor;
      x.fillRect(0, 0, 1, 1);
      const d = x.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    });
    assert(a >= 0.85 && 0.299 * r + 0.587 * g + 0.114 * b < 60, `label background is rgba(${r},${g},${b},${a.toFixed(2)})`);
  });

  // Tabbing to a piece's hidden link on a phone (short screen, as in Safari
  // with its bars) keeps that piece on screen.
  await check('keyboard focus keeps the piece on screen @390x664', async () => {
    const { page } = await open(390, 664);
    await settle(page);
    let found = false;
    for (let i = 0; i < 80 && !found; i++) {
      await page.keyboard.press('Tab');
      found = await page.evaluate(() => (document.activeElement?.textContent || '').startsWith('Creative Operations & Marketing Bench'));
    }
    assert(found, 'never reached the Marketing Bench link (Creative Operations & Marketing Bench)');
    await page.waitForTimeout(600);
    const key = await page.getAttribute(HOST, 'data-hover');
    assert(key, 'no piece highlighted');
    const r = (await rects(page))[key];
    const c = await page.$eval(HOST, (el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width }; });
    const k = c.w / FRAME.w;
    const cy = c.y + (r.y + r.h / 2 - FRAME.y0) * k;
    assert(cy > 0 && cy < 664, `${key} centre at ${Math.round(cy)}px, off a 664px screen`);
  });

  // With the still poster in place of the live pile, a focused piece link
  // must be visible (WCAG 2.4.7), not a clipped 1px tab stop.
  await check('poster mode shows a focused piece link', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    contexts.push(ctx);
    await ctx.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...a) {
        return /webgl/.test(type) ? null : get.call(this, type, ...a);
      };
    });
    const page = await ctx.newPage();
    await page.goto(BASE + '/');
    await page.waitForTimeout(1500);
    let found = false;
    for (let i = 0; i < 80 && !found; i++) {
      await page.keyboard.press('Tab');
      found = await page.evaluate(() => (document.activeElement?.textContent || '').startsWith('Special Forces Trust'));
    }
    assert(found, 'never reached the Special Forces Trust link');
    const b = await page.evaluate(() => {
      const el = document.activeElement, r = el.getBoundingClientRect();
      return { w: r.width, h: r.height, x: r.x, y: r.y, clip: getComputedStyle(el).clipPath + ' ' + getComputedStyle(el).clip };
    });
    assert(b.w > 40 && b.h > 16, `focused link is ${Math.round(b.w)}x${Math.round(b.h)} (${b.clip})`);
    assert(b.x >= 0 && b.y >= 0 && b.x + b.w <= 1440 && b.y + b.h <= 900, `focused link off screen at ${Math.round(b.x)},${Math.round(b.y)}`);
  });

  await check('label hides when its piece scrolls away', async () => {
    const { page } = await open(1440, 900);
    await settle(page);
    await page.$$eval('#top nav[aria-label] a', (as) => as.find((a) => a.textContent.startsWith('Special Forces Trust')).focus());
    await page.waitForFunction((sel) => document.querySelector(sel)?.classList.contains('on'), LABEL, { timeout: 2000 });
    await page.evaluate(() => window.scrollTo(0, 1600));
    await page.waitForTimeout(800);
    const l = await page.$eval(LABEL, (el) => ({ on: el.classList.contains('on'), op: getComputedStyle(el).opacity }));
    assert(!l.on && l.op === '0', `label still showing after scrolling away (on=${l.on}, opacity ${l.op})`);
  });

  // If the browser drops the WebGL context (phones do this to background
  // tabs), the still poster comes back instead of an empty stage.
  await check('poster returns when WebGL is lost', async () => {
    const { page } = await open(1440, 900);
    await settle(page);
    await page.waitForTimeout(800);
    const before = await page.$eval('[data-poster-img]', (img) => getComputedStyle(img.parentElement).opacity);
    assert(before === '0', `card poster not hidden while live (${before})`);
    await page.evaluate(() => {
      const cv = document.querySelector('#top canvas');
      const gl = cv.getContext('webgl2') || cv.getContext('webgl');
      gl.getExtension('WEBGL_lose_context').loseContext();
    });
    await page.waitForTimeout(4000);
    const after = await page.$eval('[data-poster-pile]', (img) => getComputedStyle(img).opacity + '/' + getComputedStyle(img.parentElement).opacity).catch(() => 'missing');
    assert(after === '1/1', `pile poster ${after} after context loss`);
  });

  // The pieces' outlines (data-rects) are for these checks only: measuring
  // every vertex is too costly to run for visitors.
  await check('piece outlines are measured only under automation', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    contexts.push(ctx);
    await ctx.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true });
    });
    const page = await ctx.newPage();
    await page.goto(BASE + '/');
    await settle(page);
    assert((await page.getAttribute(HOST, 'data-rects')) === null, 'data-rects written for a visitor');
  });

  // On a slow phone the first frame's timestamp can predate the moment the
  // scene finished building. The clock must not run backwards: the card
  // once drew huge and upside down, then shrank to a dot, then grew back.
  await check('entrance clock never runs backwards when the first frame is stamped early', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    contexts.push(ctx);
    await ctx.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => raf((ts) => cb(ts - 1500));
    });
    const page = await ctx.newPage();
    await page.goto(BASE + '/');
    await settle(page);
    const raw = await page.getAttribute(HOST, 'data-clock-min');
    assert(raw !== null, 'no clock reading');
    assert(Number(raw) >= 0, `entrance clock fell to ${raw} s`);
  });

  /* ---------- an entrance on every device ---------- */
  // The live card replaces the still card, so it must be as sharp: a phone's
  // small canvas renders at the screen's full density (a 2x desktop's larger
  // one stays at 2x, within the same pixel budget). The density is set when
  // the canvas is laid out, before the scene reports ready, so this doesn't
  // wait out the entrance: under software rendering a 2x canvas takes about
  // 40 s to settle.
  const density = async (w, h, dpr) => {
    const { page } = await open(w, h, { deviceScaleFactor: dpr });
    await page.waitForSelector('#top [data-ready="1"]', { state: 'attached', timeout: 30000 });
    return page.$eval('#top [data-live-layer] canvas', (c) => c.width / c.clientWidth);
  };
  await check('phone canvas renders at full density @390x844 3x', async () => {
    const d = await density(390, 844, 3);
    assert(Math.abs(d - 3) < 0.02, `canvas at ${d.toFixed(2)}x on a 3x screen`);
  });
  await check('1x screens draw at 1.5x for a sharp card @1440x900 1x', async () => {
    const d = await density(1440, 900, 1);
    assert(Math.abs(d - 1.5) < 0.02, `canvas at ${d.toFixed(2)}x on a 1x screen`);
  });
  await check('desktop canvas stays within budget @1440x900 2x', async () => {
    const d = await density(1440, 900, 2);
    assert(Math.abs(d - 2) < 0.02, `canvas at ${d.toFixed(2)}x on a 2x screen`);
  });
  // First paint is the portrait card alone, so the pieces can arrive.
  await check('first paint shows the portrait card alone', async () => {
    const { page } = await open(390, 844, { javaScriptEnabled: false });
    const src = await page.$eval('[data-poster-img]', (img) => img.currentSrc || img.src);
    assert(/poster-card/.test(decodeURIComponent(src)), `first paint poster is ${src}`);
    // the card's drop is plain CSS, so it lands without JavaScript too. It
    // starts once the stylesheet is in, which on a busy machine can be well
    // after DOMContentLoaded, so wait for it to end rather than a set time.
    await page.waitForLoadState('load');
    const drop = await page.$eval('[data-poster-img]', (img) => getComputedStyle(img).animationName);
    assert(drop === 'hero-card', `card animation ${drop}`);
    // polled from here: a wait that runs inside the page can't, with scripts off
    for (const until = Date.now() + 10000; await page.$eval('[data-poster-img]', (img) => img.getAnimations().length);) {
      assert(Date.now() < until, 'the card was still dropping after 10 s');
      await page.waitForTimeout(100);
    }
    const tf = await page.$eval('[data-poster-img]', (img) => getComputedStyle(img).transform);
    assert(tf === 'none' || tf === 'matrix(1, 0, 0, 1, 0, 0)', `card at rest is transformed: ${tf}`);
  });

  // The portrait card drops in first, from the top of the screen, and the
  // pieces start falling only once it has landed.
  const cardFirst = async (page) => {
    const a = await page.$eval('[data-poster-img]', (img) => ({ name: getComputedStyle(img).animationName, dur: getComputedStyle(img).animationDuration }));
    assert(a.name === 'hero-card' && parseFloat(a.dur) >= 0.6, `card animation ${a.name} ${a.dur}`);
    await settle(page);
    const landed = Number(await page.getAttribute('[data-stage]', 'data-card-in'));
    const e = JSON.parse((await page.getAttribute(HOST, 'data-entrance')) || '{}');
    assert(landed > 0, 'the card never reported landing');
    assert(e.firstAt >= landed + 150, `first piece fell at ${e.firstAt} ms, the card landed at ${landed} ms`);
  };
  await check('the card drops in, then the pieces follow @390x844', async () => {
    const { page } = await open(390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await cardFirst(page);
  });
  await check('the card drops in, then the pieces follow @1440x900', async () => {
    const { page } = await open(1440, 900);
    await cardFirst(page);
  });
  await check('reduced motion: the card fades in rather than dropping', async () => {
    const { page } = await open(390, 844, { reducedMotion: 'reduce' });
    const a = await page.$eval('[data-poster-img]', (img) => getComputedStyle(img).animationName);
    assert(a === 'hero-fade', `card animation ${a}`);
  });

  // Below 960px (phones and tablets) the headline, line and buttons start on
  // the same left edge as every section below (the site's shared gutter).
  for (const w of [360, 390, 430, 599, 600, 768, 834, 959]) {
    await check(`copy lines up with the sections below @${w}`, async () => {
      const { page } = await open(w, 844, { hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
      const got = await page.evaluate(() => {
        const r = document.createRange();
        r.selectNodeContents(document.querySelector('#top h1 span'));
        const head = r.getClientRects()[0].left;
        const sec = [...document.querySelectorAll('main .container-x')].find((e) => e.getBoundingClientRect().top > 0);
        return { head, sec: sec.getBoundingClientRect().left + parseFloat(getComputedStyle(sec).paddingLeft) };
      });
      assert(Math.abs(got.head - got.sec) <= 1, `headline starts at ${got.head.toFixed(1)}px, the sections at ${got.sec.toFixed(1)}px`);
    });
  }

  // The entrance is the same on every visit, whatever the connection.
  // On a slow connection the card's picture can still be arriving at first
  // paint: the card holds out of sight until it has, so it never pops in
  // partway down its drop.
  await check('the card waits for its picture before it drops', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    contexts.push(ctx);
    await ctx.route((u) => u.href.includes('poster-card'), async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await ctx.addInitScript(() => {
      const seen = (window.__card = []);
      const tick = () => {
        const img = document.querySelector('[data-poster-img]');
        const a = img?.getAnimations?.()[0];
        if (img) seen.push([img.complete && img.naturalWidth > 0, a ? Number(a.currentTime) || 0 : null]);
        if (performance.now() < 15000) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    const page = await ctx.newPage();
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    // until it has landed (its animation is done)
    await page.waitForFunction(() => window.__card.some(([, t]) => t > 40) && !document.querySelector('[data-poster-img]').getAnimations().length, null, { timeout: 15000, polling: 100 }).catch(() => {});
    const seen = await page.evaluate(() => window.__card);
    const moving = seen.findIndex(([, t]) => t !== null && t > 40);
    assert(moving >= 0, 'the card never started its drop');
    assert(seen[moving][0], `the card was ${Math.round(seen[moving][1])} ms into its drop before its picture had loaded`);
    const tf = await page.$eval('[data-poster-img]', (img) => getComputedStyle(img).transform);
    assert(tf === 'none' || tf === 'matrix(1, 0, 0, 1, 0, 0)', `card not at rest: ${tf}`);
  });
  // The headline's rise, the nav logo's arrival and the card's drop start
  // with the page itself, not when its scripts have loaded: they play the
  // same on every visit, can't stall while the scene is built, and finish
  // even if the scripts never arrive.
  const noScripts = async (w, h, opts) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...opts });
    contexts.push(ctx);
    await ctx.route((u) => u.pathname.endsWith('.js'), (route) => route.abort());
    const page = await ctx.newPage();
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    const got = await page.evaluate(() => {
      const vis = (el) => el && getComputedStyle(el).display !== 'none';
      const logo = [...document.querySelectorAll('header a[aria-label] > span')].find(vis);
      return {
        head: getComputedStyle(document.querySelector('#top h1 > span')).transform,
        logo: logo ? getComputedStyle(logo).opacity : 'missing',
        card: getComputedStyle(document.querySelector('[data-poster-img]')).transform,
      };
    });
    const still = (tf) => tf === 'none' || tf === 'matrix(1, 0, 0, 1, 0, 0)';
    assert(still(got.head), `headline still rising: ${got.head}`);
    assert(got.logo === '1', `nav logo at opacity ${got.logo}`);
    assert(still(got.card), `card not at rest: ${got.card}`);
  };
  await check('headline, logo and card arrive without the page scripts @390x844', () =>
    noScripts(390, 844, { hasTouch: true, isMobile: true }));
  await check('headline, logo and card arrive without the page scripts @1440x900', () =>
    noScripts(1440, 900));
  await check('reduced motion: the headline and logo do not move', async () => {
    const { page } = await open(1440, 900, { reducedMotion: 'reduce' });
    const got = await page.evaluate(() => {
      const logo = [...document.querySelectorAll('header a[aria-label] > span')].find((el) => getComputedStyle(el).display !== 'none');
      return { head: getComputedStyle(document.querySelector('#top h1 > span')).transform, logo: getComputedStyle(logo).opacity };
    });
    assert(got.head === 'none' || got.head === 'matrix(1, 0, 0, 1, 0, 0)', `headline at ${got.head}`);
    assert(got.logo === '1', `nav logo at opacity ${got.logo}`);
  });

  // Each piece waits out of sight, then drops in from above the stage's top
  // edge, straight down onto its slot, bounces and settles. Measured at the
  // moment it starts falling: a resize or layout pass must not put it back.
  const drops = async (page) => {
    await page.waitForSelector('#top [data-ready="1"]', { state: 'attached', timeout: 30000 });
    const r = JSON.parse((await page.getAttribute(HOST, 'data-entrance')) || '{}');
    assert(r.pieces > 0 && r.hidden === r.pieces, `${r.hidden} of ${r.pieces} pieces hidden before entering`);
    await settle(page);
    const e = JSON.parse((await page.getAttribute(HOST, 'data-entrance')) || '{}');
    assert(e.entered === e.pieces, `${e.entered} of ${e.pieces} pieces entered`);
    assert(e.aboveTop === e.pieces, `${e.aboveTop} of ${e.pieces} pieces started above the stage`);
    assert(e.maxSide <= 1, `a piece started ${e.maxSide} stage units to the side of its slot`);
    assert(e.bounced === e.pieces, `${e.bounced} of ${e.pieces} pieces bounced`);
  };
  await check('pieces drop in from the top and bounce @390x844', async () => {
    const { page } = await open(390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await drops(page);
  });
  await check('pieces drop in from the top and bounce @1440x900', async () => {
    const { page } = await open(1440, 900);
    await drops(page);
  });
  // Every piece is drawn once out of sight before the drop starts, so the GPU
  // never has to build a shader or upload a texture or shape on the frame a
  // piece first shows: that stalled the drop once per piece, and each piece
  // popped in partway down instead of gliding in from the top.
  const warmed = async (page) => {
    await settle(page);
    const g = JSON.parse((await page.getAttribute(HOST, 'data-gpu')) || '{}');
    assert(g.ready && g.settled, `no GPU counts reported: ${JSON.stringify(g)}`);
    for (const k of ['programs', 'textures', 'geometries']) {
      assert(g.settled[k] === g.ready[k], `${k}: ${g.ready[k]} when the drop started, ${g.settled[k]} after`);
    }
  };
  await check('nothing is built on the GPU once the drop starts @390x844', async () => {
    const { page } = await open(390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await warmed(page);
  });
  await check('nothing is built on the GPU once the drop starts @1440x900', async () => {
    const { page } = await open(1440, 900);
    await warmed(page);
  });
  // On a slower connection the pieces' pictures (logo faces, the mug's
  // label, the key tag) can arrive after the shapes: the drop still waits
  // for every one, so none is uploaded mid-drop or lands blank.
  await check('nothing is built on the GPU once the drop starts, on 4G', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    contexts.push(ctx);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 85, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 });
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await settle(page, 90000);
    const g = JSON.parse((await page.getAttribute(HOST, 'data-gpu')) || '{}');
    assert(g.ready && g.settled, `no GPU counts reported: ${JSON.stringify(g)}`);
    for (const k of ['programs', 'textures', 'geometries']) {
      assert(g.settled[k] === g.ready[k], `${k}: ${g.ready[k]} when the drop started, ${g.settled[k]} after`);
    }
  });
  // The canvas starts just under the top of the window, above the nav's lower
  // edge: while pieces fall, its top band fades to clear, so nothing appears
  // sliced off at the edge or lands on the nav. The fade lifts afterwards.
  const softEdge = async (page) => {
    await page.waitForSelector('#top [data-ready="1"]', { state: 'attached', timeout: 30000 });
    const during = await page.evaluate(() => getComputedStyle(document.querySelector('#top [data-live-layer] canvas')).maskImage);
    assert(/linear-gradient/.test(during) && /64px/.test(during), `canvas mask while pieces fall: ${during}`);
    await settle(page);
    const after = await page.evaluate(() => getComputedStyle(document.querySelector('#top [data-live-layer] canvas')).maskImage);
    assert(after === 'none', `canvas mask after settling: ${after}`);
  };
  await check('falling pieces fade in under the nav, not sliced at the canvas edge @1440x900', async () => {
    const { page } = await open(1440, 900);
    await softEdge(page);
  });
  await check('falling pieces fade in under the nav @390x844', async () => {
    const { page } = await open(390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await softEdge(page);
  });

  // The live pile fades in over the card poster rather than cutting in.
  const LAYER = '#top [data-live-layer]';
  const hostFades = async (opts) => {
    const { page: still } = await open(1440, 900, { ...opts, javaScriptEnabled: false });
    const t = await still.$eval(LAYER, (el) => ({ op: getComputedStyle(el).opacity, dur: getComputedStyle(el).transitionDuration, prop: getComputedStyle(el).transitionProperty }));
    assert(t.op === '0', `live layer visible before it is ready (opacity ${t.op})`);
    // short: the live card matches the landed still card, and the pieces wait for it
    assert(/opacity|all/.test(t.prop) && parseFloat(t.dur) >= 0.15, `live layer transition ${t.prop} ${t.dur}`);
    const { page } = await open(1440, 900, opts);
    await settle(page);
    await page.waitForTimeout(1000);
    const op = await page.$eval(LAYER, (el) => getComputedStyle(el).opacity);
    assert(op === '1', `live layer opacity ${op} once ready`);
  };
  await check('the live pile fades in over the card', () => hostFades({}));
  await check('reduced motion: the pile still fades in', () => hostFades({ reducedMotion: 'reduce' }));

  await check('without JavaScript the whole pile shows', async () => {
    const { page } = await open(390, 844, { javaScriptEnabled: false });
    const srcs = await page.$$eval('#top [data-stage] img', (imgs) => imgs.map((i) => decodeURIComponent(i.currentSrc || i.src)));
    assert(srcs.some((s) => /poster-v3/.test(s)), `stage images: ${srcs.join(', ')}`);
  });

  // Without the live scene, the picture of the pile gathers onto the card.
  const pileAnim = async (page) => {
    await page.waitForSelector('[data-poster-pile]', { state: 'attached', timeout: 8000 });
    // it animates once the picture has loaded
    await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-poster-pile]')).animationName !== 'none', null, { timeout: 8000 });
    return page.$eval('[data-poster-pile]', (img) => ({ name: getComputedStyle(img).animationName, dur: getComputedStyle(img).animationDuration }));
  };
  const noWebGL = () => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...a) {
      return /webgl/.test(type) ? null : get.call(this, type, ...a);
    };
  };
  await check('without WebGL the pile picture drops in', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    contexts.push(ctx);
    await ctx.addInitScript(noWebGL);
    const page = await ctx.newPage();
    await page.goto(BASE + '/');
    const a = await pileAnim(page);
    assert(a.name === 'hero-drop' && parseFloat(a.dur) >= 0.5, `pile picture animation ${a.name} ${a.dur}`);
    // and it waits for the card to land
    const t = await page.evaluate(() => {
      const pile = document.querySelector('[data-poster-pile]').getAnimations()[0];
      return { cardIn: Number(document.querySelector('#top [data-stage]').dataset.cardIn), pileStart: pile && pile.startTime };
    });
    assert(t.cardIn > 0 && t.pileStart >= t.cardIn - 20, `pile reveal started at ${Math.round(t.pileStart)}, the card landed at ${t.cardIn}`);
  });
  await check('reduced motion without WebGL: the pile picture fades in', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    contexts.push(ctx);
    await ctx.addInitScript(noWebGL);
    const page = await ctx.newPage();
    await page.goto(BASE + '/');
    const a = await pileAnim(page);
    assert(a.name === 'hero-fade' && parseFloat(a.dur) >= 0.3, `pile picture animation ${a.name} ${a.dur}`);
  });

  // A scene that takes too long: the picture gathers in first, and when the
  // live pile arrives it takes over settled, with no second entrance.
  await check('slow scene: the picture drops in, then the live pile takes over', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    contexts.push(ctx);
    await ctx.route('**/hero/logos-v2.json', async (r) => { await new Promise((res) => setTimeout(res, 5500)); await r.continue(); });
    const page = await ctx.newPage();
    await page.goto(BASE + '/');
    const a = await pileAnim(page);
    assert(a.name === 'hero-drop', `pile picture animation ${a.name}`);
    await settle(page);
    const lag = await page.$eval(HOST, (el) => Number(el.dataset.settledAt) - Number(el.dataset.readyAt));
    assert(lag <= 100, `live pile replayed its entrance (${lag} ms to settle)`);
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

  // A page opened already scrolled down holds the entrance until the hero
  // comes into view, then plays it and settles where a page opened at the top
  // does. At #work the hero sits just above the window, inside the margin the
  // scene renders ahead in, so the hold must not count that margin.
  await check('loaded scrolled down', async () => {
    const ref = await reference();
    const { ctx, page } = await open(1440, 900, {}, '/#work');
    await page.waitForSelector('#top [data-ready="1"]', { state: 'attached', timeout: 30000 });
    // the card has landed, so only the hero being out of view holds the clock
    await page.waitForSelector('[data-stage][data-card-in]', { state: 'attached', timeout: 10000 });
    await page.waitForTimeout(2000);
    const held = JSON.parse((await page.getAttribute(HOST, 'data-entrance')) || '{}');
    assert(held.entered === 0, `${held.entered} of ${held.pieces} pieces dropped while the hero was out of view`);
    const shownAt = await page.evaluate(() => { window.scrollTo(0, 0); return performance.now(); });
    await settle(page);
    const e = JSON.parse((await page.getAttribute(HOST, 'data-entrance')) || '{}');
    assert(e.entered === e.pieces, `${e.entered} of ${e.pieces} pieces entered`);
    assert(e.firstAt >= shownAt, `first piece fell at ${e.firstAt} ms, the hero came into view at ${Math.round(shownAt)} ms`);
    sameAs(await rects(page), ref);
    await ctx.close();
  });

  /* ---------- layout, copy, poster and touch (Task 3) ---------- */
  const SIZES = [[360, 740], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]];
  const HEADLINE = 'The idea, the design and the system behind it';
  const box = (page, sel) => page.$eval(sel, (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
  });

  for (const [w, h] of SIZES) {
    await check(`no sideways scroll @${w}x${h}`, async () => {
      const { page } = await open(w, h);
      await page.waitForLoadState('load');
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      assert(sw <= w, `page is ${sw}px wide`);
    });
    await check(`stage clear of copy @${w}x${h}`, async () => {
      const { page } = await open(w, h);
      await page.waitForLoadState('load');
      const st = await box(page, '[data-stage]');
      const cp = await box(page, '[data-copy]');
      assert(!rectsOverlap(st, cp), `stage ${JSON.stringify(st)} overlaps copy ${JSON.stringify(cp)}`);
      if (w < 960) assert(st.y + st.h <= cp.y + 0.5, 'stage is not above the copy');
    });
  }

  for (const [w, h] of SIZES.filter(([w]) => w >= 960)) {
    await check(`headline in three lines @${w}x${h}`, async () => {
      const { page } = await open(w, h);
      await page.waitForLoadState('load');
      await page.evaluate(() => document.fonts.ready);
      const { lines } = await page.$eval('#top h1', (el) => {
        const cs = getComputedStyle(el);
        return { lines: Math.round(el.getBoundingClientRect().height / (parseFloat(cs.fontSize) * parseFloat(cs.lineHeight) / parseFloat(cs.fontSize))) };
      });
      assert(lines <= 3, `headline runs to ${lines} lines`);
    });
  }

  await check('headline text', async () => {
    const { page } = await open(1440, 900);
    const t = (await page.textContent('#top h1')).replace(/\s+/g, ' ').trim();
    assert(t === HEADLINE, `h1 reads "${t}"`);
  });

  // Owner: the headline and the line under it are Newsreader; the two buttons
  // are set in a sans (Instrument Sans, picked from three).
  await check('hero headline, line and buttons all Newsreader', async () => {
    const { page } = await open(1440, 900);
    await page.waitForLoadState('load');
    const f = await page.evaluate(() => {
      const ff = (el) => getComputedStyle(el).fontFamily;
      const copy = document.querySelector('[data-copy]');
      return { h1: ff(copy.querySelector('h1')), p: ff(copy.querySelector('p')), btns: [...copy.querySelectorAll('a')].map(ff) };
    });
    assert(/Newsreader/i.test(f.h1), `headline is ${f.h1}`);
    assert(/Newsreader/i.test(f.p.split(',')[0]), `line is ${f.p}`);
    assert(f.btns.length === 2 && f.btns.every((b) => /Newsreader/i.test(b.split(',')[0])), `buttons are ${f.btns.join(' | ')}`);
    const extra = await page.evaluate(() => [...document.fonts].map((x) => x.family).filter((x) => /Instrument/i.test(x)));
    assert(extra.length === 0, `still loading ${extra.join(', ')}`);
  });

  // Phones by the area the browser shows with its toolbars up (what svh
  // resolves to), not the screen size: an iPhone 14's 844px screen leaves
  // 664px under Safari's bars. "See the work" must end 12px short of that.
  const PHONES = [[360, 650], [375, 629], [390, 664], [393, 659], [412, 832], [430, 746]];
  for (const [w, h] of PHONES) {
    await check(`See the work on the first screen @${w}x${h}`, async () => {
      const { page } = await open(w, h, { isMobile: true, hasTouch: true });
      await page.waitForLoadState('load');
      await page.evaluate(() => document.fonts.ready);
      for (const name of ['See the work', 'Download résumé']) {
        const b = await page.getByRole('link', { name, exact: true }).first().boundingBox();
        assert(b, `${name} missing`);
        assert(b.height >= 44, `${name} is ${b.height}px tall (touch target 44)`);
        if (name === 'See the work') {
          const end = Math.round(b.y + b.height);
          assert(end <= h - 12, `${name} ends at ${end}px on a ${h}px screen`);
        }
      }
    });
  }

  await check('on the shortest phones the pile keeps 200px @375x548', async () => {
    const { page } = await open(375, 548, { isMobile: true, hasTouch: true });
    await page.waitForLoadState('load');
    const w = await page.$eval('[data-stage]', (el) => el.getBoundingClientRect().width);
    assert(w >= 199.5, `stage is ${w.toFixed(1)}px wide`);
  });

  await check('a tall phone keeps the full-width pile @412x915', async () => {
    const { page } = await open(412, 915, { isMobile: true, hasTouch: true });
    await page.waitForLoadState('load');
    const w = await page.$eval('[data-stage]', (el) => el.getBoundingClientRect().width);
    assert(Math.abs(w - 412) < 1, `stage is ${w.toFixed(1)}px wide`);
  });

  const posterShows = async (page) => {
    await page.waitForTimeout(3000);
    const p = await page.$eval('[data-poster-pile]', (img) => ({
      op: getComputedStyle(img).opacity,
      wrapOp: getComputedStyle(img.parentElement).opacity,
      nw: img.naturalWidth,
    }));
    assert(p.op === '1' && p.wrapOp === '1', `pile poster opacity ${p.op}/${p.wrapOp}`);
    assert(p.nw > 0, 'pile poster did not load');
    assert((await page.$('#top canvas')) === null, 'a canvas was mounted');
  };

  await check('poster without WebGL', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    contexts.push(ctx);
    await ctx.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...a) {
        return /webgl/.test(type) ? null : get.call(this, type, ...a);
      };
    });
    const page = await ctx.newPage();
    await page.goto(BASE + '/');
    await posterShows(page);
  });

  await check('poster on save-data', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    contexts.push(ctx);
    await ctx.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, 'connection', { get: () => ({ saveData: true }), configurable: true });
    });
    const page = await ctx.newPage();
    await page.goto(BASE + '/');
    await posterShows(page);
  });

  // A point on the Carelon piece, found by moving over its outline until the
  // scene reports it under the pointer (its mark has holes in it).
  const pointOn = async (page, key) => {
    const r = (await rects(page))[key];
    const c = await page.$eval(HOST, (el) => {
      const b = el.getBoundingClientRect();
      return { x: b.x, y: b.y, w: b.width, h: b.height };
    });
    const toPage = (sx, sy) => ({
      x: c.x + ((sx - FRAME.x0) / FRAME.w) * c.w,
      y: c.y + ((sy - FRAME.y0) / FRAME.h) * c.h,
    });
    // The point deepest inside the piece: hovering lifts a piece toward the
    // pointer and every piece floats, so a point near its edge can hover it
    // and still miss a finger a moment later. Sample a grid and keep the
    // hovering point farthest from any point that doesn't hover.
    const N = 12, on = new Set();
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const pt = toPage(r.x + (r.w * (i + 0.5)) / N, r.y + (r.h * (j + 0.5)) / N);
        await page.mouse.move(pt.x, pt.y);
        await page.waitForTimeout(25);
        if ((await page.getAttribute(HOST, 'data-hover')) === key) on.add(`${i},${j}`);
      }
    }
    if (!on.size) throw new Error(`no point found on ${key}`);
    const depth = (k) => {
      const [i, j] = k.split(',').map(Number);
      let d = 1;
      while ([...Array(2 * d + 1).keys()].every((a) => [...Array(2 * d + 1).keys()].every((b) => on.has(`${i + a - d},${j + b - d}`)))) d++;
      return d;
    };
    const best = [...on].sort((a, b) => depth(b) - depth(a))[0].split(',').map(Number);
    const pt = toPage(r.x + (r.w * (best[0] + 0.5)) / N, r.y + (r.h * (best[1] + 0.5)) / N);
    await page.mouse.move(pt.x, pt.y);
    await page.waitForTimeout(30);
    return pt;
  };

  // What the scene saw of a tap, so a check that expects a case study to open
  // can say why none did: whether the press hit a piece (the scene shows a
  // grabbing cursor only then; pointer capture is no sign, since a browser
  // captures every finger), how long it lasted and how far it moved by the
  // events' own stamps (the scene's 600 ms and 12 px rules), and whether the
  // scene asked for the page (the router starts a view transition for it).
  const tapLog = () => {
    const log = (window.__tap = { ev: [], hit: false, asked: false });
    let id = null;
    const rec = (e) => {
      if (e.type === 'pointerdown' && id === null) id = e.pointerId;
      if (e.pointerId === id) log.ev.push({ type: e.type, ts: e.timeStamp, x: e.clientX, y: e.clientY });
    };
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(t, rec, true);
    // bubbling, so this runs after the scene's own handler on the canvas
    addEventListener('pointerdown', (e) => { if (e.pointerId === id) log.hit = e.target?.style?.cursor === 'grabbing'; });
    const svt = document.startViewTransition;
    if (svt) document.startViewTransition = function (...a) { if (id !== null) log.asked = true; return svt.apply(this, a); };
  };
  const CASE_STUDY = /\/work\/beacon-carelon-transformation$/;
  const opensCaseStudy = async (page) => {
    const t0 = Date.now();
    try {
      await page.waitForURL(CASE_STUDY, { timeout: 3000 });
      return;
    } catch {}
    const t = await page.evaluate(() => window.__tap).catch(() => null);
    const down = t?.ev.find((e) => e.type === 'pointerdown');
    const up = t?.ev.find((e) => e.type === 'pointerup');
    let why;
    if (!down) why = 'no press reached the page';
    else {
      const far = Math.max(...t.ev.map((e) => Math.hypot(e.x - down.x, e.y - down.y)));
      why = [
        `the press ${t.hit ? 'hit' : 'missed'} a piece`,
        up ? `it lasted ${(up.ts - down.ts).toFixed(1)} ms by its stamps (a tap is under 600)`
          : t.ev.some((e) => e.type === 'pointercancel') ? 'it was cancelled' : 'no release reached the page',
        `it moved ${far.toFixed(1)} px (a finger's tap is under 12)`,
      ].join(', ');
      if (!t.asked) why += ', and the scene did not ask for the page';
      else {
        // it asked: was the page only slow, or did it never come?
        const late = await page.waitForURL(CASE_STUDY, { timeout: 10000 }).then(() => true, () => false);
        why += late ? `, and the scene asked for the page, which arrived after ${((Date.now() - t0) / 1000).toFixed(1)} s`
          : ', and the scene asked for the page, which never arrived';
      }
    }
    throw new Error(`no case study within 3 s: ${why}`);
  };

  await check('tap opens case study', async () => {
    const { page } = await open(390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 1, init: tapLog });
    await settle(page);
    const pt = await pointOn(page, 'carelon');
    await page.touchscreen.tap(pt.x, pt.y);
    await opensCaseStudy(page);
  });

  await check('drag does not open', async () => {
    const { page } = await open(1440, 900);
    await settle(page);
    const pt = await pointOn(page, 'carelon');
    await page.mouse.down();
    await page.mouse.move(pt.x + 60, pt.y + 30, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(1500);
    assert(new URL(page.url()).pathname === '/', `navigated to ${page.url()}`);
  });

  // Real fingers wobble a few pixels during a tap; that is still a tap. A
  // touch that travels is a drag and must not open anything.
  // Each event carries a timestamp 16 ms after the last, as a real finger's
  // would; the headless renderer is too slow to deliver them in real time.
  const touchPath = async (ctx, page, pt, path) => {
    const cdp = await ctx.newCDPSession(page);
    const tp = (x, y) => [{ x: Math.round(x), y: Math.round(y), id: 1 }];
    let ts = Date.now() / 1000;
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints, timestamp: (ts += 0.016) });
    await send('touchStart', tp(pt.x, pt.y));
    for (const [dx, dy] of path) await send('touchMove', tp(pt.x + dx, pt.y + dy));
    await send('touchEnd', []);
  };
  for (const path of [[[2, 1], [4, 1], [2, 2], [3, 0]], [[3, 2], [5, 3]]]) {
    await check(`touch tap with finger jitter opens case study ${JSON.stringify(path)}`, async () => {
      const { ctx, page } = await open(390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 1, init: tapLog });
      await settle(page);
      const pt = await pointOn(page, 'carelon');
      await page.mouse.move(5, 5);
      await touchPath(ctx, page, pt, path);
      await opensCaseStudy(page);
    });
  }

  await check('touch held 800 ms does not open', async () => {
    const { ctx, page } = await open(390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await settle(page);
    const pt = await pointOn(page, 'carelon');
    await page.mouse.move(5, 5);
    await touchPath(ctx, page, pt, Array.from({ length: 50 }, () => [0, 0]));
    await page.waitForTimeout(1500);
    assert(new URL(page.url()).pathname === '/', `navigated to ${page.url()}`);
  });

  await check('touch drag does not open', async () => {
    const { ctx, page } = await open(390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await settle(page);
    const pt = await pointOn(page, 'carelon');
    await page.mouse.move(5, 5);
    await touchPath(ctx, page, pt, Array.from({ length: 10 }, (_, i) => [(i + 1) * 5, i % 2]));
    await page.waitForTimeout(1500);
    assert(new URL(page.url()).pathname === '/', `navigated to ${page.url()}`);
  });

  // The spec's call after review: the Carelon tag is Seafoam with Carbon
  // lettering (AA). Counts dark pixels inside the tag; Chalk lettering leaves
  // almost none.
  await check('carelon tag has carbon lettering', async () => {
    const { page } = await open(1440, 900, { reducedMotion: 'reduce' });
    await settle(page);
    await page.waitForTimeout(400);
    const r = (await rects(page))['tag-carelon'];
    const c = await page.$eval(HOST, (el) => {
      const b = el.getBoundingClientRect();
      return { x: b.x, y: b.y, w: b.width, h: b.height };
    });
    const k = c.w / FRAME.w;
    // the middle of the tag, clear of its rotated corners and its hole
    const clip = {
      x: c.x + (r.x - FRAME.x0 + r.w * 0.35) * k,
      y: c.y + (r.y - FRAME.y0 + r.h * 0.3) * k,
      width: r.w * 0.55 * k,
      height: r.h * 0.4 * k,
    };
    const png = (await page.screenshot({ clip })).toString('base64');
    const bright = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + src;
      await img.decode();
      const cv = document.createElement('canvas');
      cv.width = img.width; cv.height = img.height;
      const x = cv.getContext('2d');
      x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, cv.width, cv.height).data;
      let dark = 0, bright = 0, all = 0;
      for (let i = 0; i < d.length; i += 4, all++) {
        const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (l < 75) dark++;
        if (l > 185) bright++;
      }
      return { dark: dark / all, bright: bright / all };
    }, png);
    assert(bright.dark > 0.04, `only ${(bright.dark * 100).toFixed(1)}% of the tag is Carbon-dark`);
    assert(bright.bright < 0.01, `${(bright.bright * 100).toFixed(1)}% of the tag is Chalk-bright`);
  });

  /* ---------- home title and descriptions (Task 4) ---------- */
  const TITLE = 'John Carman / Creative Director / Carman Creative';
  const DESC = 'John Carman is a creative director and designer in Virginia Beach making brand identities, campaigns, websites and the systems behind them. See the work.';
  let head;
  const readHead = async () => {
    if (head) return head;
    const { page } = await open(1280, 800);
    head = await page.evaluate(() => {
      const meta = (sel) => document.querySelector(sel)?.getAttribute('content') ?? null;
      const lds = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
        try { return JSON.parse(s.textContent); } catch { return null; }
      });
      return {
        title: document.title,
        desc: meta('meta[name="description"]'),
        og: meta('meta[property="og:description"]'),
        tw: meta('meta[name="twitter:description"]'),
        person: lds.find((d) => d && d['@type'] === 'Person')?.description ?? null,
      };
    });
    return head;
  };
  for (const [name, field, want] of [
    ['home title', 'title', TITLE],
    ['home description', 'desc', DESC],
    ['og description', 'og', DESC],
    ['twitter description', 'tw', DESC],
    ['person ld', 'person', DESC],
  ]) {
    await check(name, async () => {
      const got = (await readHead())[field];
      assert(got === want, `reads "${got}"`);
    });
  }

  await browser.close();
  console.log(failed ? `${failed} failed` : 'all passed');
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
