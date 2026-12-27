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

  // Owner: the line under the headline and its buttons are set in a sans
  // serif (Instrument Sans, picked from three); the headline stays in Newsreader.
  await check('hero line and buttons are sans, headline serif', async () => {
    const { page } = await open(1440, 900);
    await page.waitForLoadState('load');
    const f = await page.evaluate(() => {
      const ff = (el) => getComputedStyle(el).fontFamily;
      const copy = document.querySelector('[data-copy]');
      return { h1: ff(copy.querySelector('h1')), p: ff(copy.querySelector('p')), btns: [...copy.querySelectorAll('a')].map(ff) };
    });
    assert(/Newsreader/i.test(f.h1), `headline is ${f.h1}`);
    assert(/Instrument Sans/i.test(f.p.split(',')[0]), `line is ${f.p}`);
    assert(f.btns.length === 2 && f.btns.every((b) => /Instrument Sans/i.test(b.split(',')[0])), `buttons are ${f.btns.join(' | ')}`);
  });

  await check('buttons on first screen @390x844', async () => {
    const { page } = await open(390, 844);
    await page.waitForLoadState('load');
    for (const name of ['See the work', 'Download résumé']) {
      const b = await page.getByRole('link', { name, exact: true }).first().boundingBox();
      assert(b, `${name} missing`);
      assert(b.y + b.height <= 844, `${name} ends at ${Math.round(b.y + b.height)}px`);
      assert(b.height >= 44, `${name} is ${b.height}px tall (touch target 44)`);
    }
  });

  const posterShows = async (page) => {
    await page.waitForTimeout(3000);
    const p = await page.$eval('[data-poster-img]', (img) => ({
      op: getComputedStyle(img).opacity,
      wrapOp: getComputedStyle(img.parentElement).opacity,
      nw: img.naturalWidth,
    }));
    assert(p.op === '1' && p.wrapOp === '1', `poster opacity ${p.op}/${p.wrapOp}`);
    assert(p.nw > 0, 'poster did not load');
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
    for (let fy = 0.5; fy < 0.9; fy += 0.08) {
      for (let fx = 0.5; fx < 0.9; fx += 0.08) {
        for (const [ax, ay] of [[fx, fy], [1 - fx, fy], [fx, 1 - fy], [1 - fx, 1 - fy]]) {
          const pt = toPage(r.x + r.w * ax, r.y + r.h * ay);
          await page.mouse.move(pt.x, pt.y);
          await page.waitForTimeout(30);
          if ((await page.getAttribute(HOST, 'data-hover')) === key) return pt;
        }
      }
    }
    throw new Error(`no point found on ${key}`);
  };

  await check('tap opens case study', async () => {
    const { page } = await open(390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await settle(page);
    const pt = await pointOn(page, 'carelon');
    await page.touchscreen.tap(pt.x, pt.y);
    await page.waitForURL(/\/work\/beacon-carelon-transformation$/, { timeout: 3000 });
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

  // The spec: "Carelon" is Seafoam with Chalk text. Counts Chalk-bright
  // pixels inside the tag; Carbon lettering leaves almost none.
  await check('carelon tag has chalk lettering', async () => {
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
      let n = 0, all = 0;
      for (let i = 0; i < d.length; i += 4, all++) if (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2] > 185) n++;
      return n / all;
    }, png);
    assert(bright > 0.04, `only ${(bright * 100).toFixed(1)}% of the tag is Chalk-bright`);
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
