# Dither explosion

A field of light drawn as a grid of square dots through an ordered (Bayer)
dither, the 1-bit printing look. The dots are physical: the cursor pushes them
aside, a click blasts them outward like debris, and every dot springs back to
its place in the pattern. The classic subject is a glowing ring, such as an
eclipse corona or a halo, with quiet content in the dark center.

**Use it** for a dark, editorial hero that can hold one memorable interaction,
especially when the brand already speaks in halftone, print or pixel language.
**Skip it** behind body copy, and on light, busy pages where the dither turns
to gray static.

## Recipe

Canvas 2D with typed arrays, no library. Every grid cell owns a displacement
and a velocity. Each frame the brightness field is evaluated per cell (a
procedural corona by default, or a sampled image), thresholded against the 8×8
Bayer matrix to decide which dots are lit, and the lit dots are drawn at
their home position plus their displacement. Clicks add a radial impulse;
springs pull everything home. It arrives as an explosion in reverse: dots fly
in and settle.

```html
<section class="dx" data-dither-explosion>
  <canvas class="dx-canvas" aria-hidden="true"></canvas>
  <div class="dx-content">
    <p class="dx-kicker">2 August 2027</p>
    <h1 class="dx-title">Six minutes of night at noon.</h1>
  </div>
</section>
```

```css
.dx { position: relative; height: 100vh; min-height: 560px; background: #0c0b09; color: #f6f2ea; overflow: hidden; }
.dx-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 0; }
.dx-content { position: relative; z-index: 1; box-sizing: border-box; height: 100%; display: grid; place-content: end start; padding: 6vw; pointer-events: none; }
.dx-content a, .dx-content button { pointer-events: auto; }
.dx-kicker { font: 500 12px/1 ui-monospace, Menlo, monospace; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 12px; }
.dx-title { font: 400 clamp(40px, 6vw, 88px)/0.95 Georgia, serif; margin: 0; max-width: 10ch; }
```

```js
const BAYER8 = [
   0, 32,  8, 40,  2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44,  4, 36, 14, 46,  6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
   3, 35, 11, 43,  1, 33,  9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47,  7, 39, 13, 45,  5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);

/** Eclipse corona: dark disc, flickering ring, long soft halo. u, v are centered and aspect-correct. */
export function corona(u, v, t) {
  const r = Math.hypot(u, v), a = Math.atan2(v, u), R = 0.24;
  if (r < R * 0.94) return 0;
  const flick = 0.62 + 0.22 * Math.sin(a * 7 + t * 0.5) + 0.16 * Math.sin(a * 13 - t * 0.8);
  const ring = Math.exp(-(((r - R) / (0.05 + 0.05 * flick)) ** 2)) * (0.75 + 0.25 * flick);
  const halo = Math.exp(-(r - R) * 3.6) * 0.42 * flick;
  return Math.min(1, ring + halo);
}

/**
 * Dither explosion.
 * @param {HTMLElement} root  the .dx section
 * @param {{ cell?: number, color?: string, field?: (u:number, v:number, t:number) => number,
 *           center?: [number, number], blast?: number, push?: number, fps?: number }} options
 *   cell: grid pitch in CSS px. center: field center as fractions of the frame.
 * @returns {() => void} cleanup
 */
export function init(root, {
  cell = 6, color = '#f6f2ea', field = corona, center = [0.64, 0.46],
  blast = 26, push = 1.4, fps = 60,
} = {}) {
  const canvas = root.querySelector('.dx-canvas');
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  let W = 0, H = 0, cols = 0, rows = 0, dx, dy, vx, vy;
  let raf = 0, visible = true, pointer = null, lastFrame = 0;
  const t0 = performance.now();
  const dot = Math.max(1, cell - 2);

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    const n = cols * rows;
    dx = new Float32Array(n); dy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
    if (!reduce) impulse(W * center[0], H * center[1], Math.max(W, H), -blast * 1.6, true); // arrive inward
    draw(performance.now());
  };

  /** Radial kick from (px, py). Negative strength starts dots displaced outward so they fly in. */
  const impulse = (px, py, radius, strength, displace = false) => {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, hx = c * cell, hy = r * cell;
      const ex = hx - px, ey = hy - py, d = Math.hypot(ex, ey) || 1;
      if (d > radius) continue;
      const k = (1 - d / radius) * (0.6 + Math.random() * 0.8);
      if (displace) { dx[i] = (ex / d) * -strength * k * 6; dy[i] = (ey / d) * -strength * k * 6; }
      else { vx[i] += (ex / d) * strength * k; vy[i] += (ey / d) * strength * k; }
    }
  };

  const draw = (now) => {
    const t = (now - t0) / 1000, s = Math.min(W, H);
    const cx = W * center[0], cy = H * center[1];
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    for (let r = 0; r < rows; r++) {
      const v = (r * cell - cy) / s;
      for (let c = 0; c < cols; c++) {
        const lum = field((c * cell - cx) / s, v, t);
        if (lum <= BAYER8[(r & 7) * 8 + (c & 7)]) continue;
        const i = r * cols + c;
        ctx.fillRect(c * cell + dx[i], r * cell + dy[i], dot, dot);
      }
    }
  };

  const step = (now) => {
    raf = 0;
    if (!visible) return;
    raf = requestAnimationFrame(step);
    if (now - lastFrame < 1000 / fps - 1) return;
    lastFrame = now;
    const R = 110;
    for (let i = 0; i < dx.length; i++) {
      if (pointer) {
        const ex = (i % cols) * cell + dx[i] - pointer.x, ey = ((i / cols) | 0) * cell + dy[i] - pointer.y;
        const d2 = ex * ex + ey * ey;
        if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * push; vx[i] += (ex / d) * f; vy[i] += (ey / d) * f; }
      }
      vx[i] = (vx[i] - dx[i] * 0.06) * 0.88;
      vy[i] = (vy[i] - dy[i] * 0.06) * 0.88;
      dx[i] += vx[i]; dy[i] += vy[i];
    }
    draw(now);
  };
  const start = () => { if (!raf && visible && !reduce) raf = requestAnimationFrame(step); };

  const local = (e) => { const r = root.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const onMove = (e) => { pointer = local(e); };
  const onLeave = () => { pointer = null; };
  const onDown = (e) => {
    if (e.target.closest('a, button, input, select, textarea')) return;
    const p = local(e);
    impulse(p.x, p.y, Math.max(W, H) * 0.5, blast);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(root);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
  io.observe(root);
  const onVis = () => { visible = !document.hidden; if (visible) start(); };
  document.addEventListener('visibilitychange', onVis);
  if (!reduce) {
    root.addEventListener('pointerdown', onDown);
    if (fine) { root.addEventListener('pointermove', onMove); root.addEventListener('pointerleave', onLeave); }
  }
  resize();
  start();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', onLeave);
  };
}

// Usage
const el = document.querySelector('[data-dither-explosion]');
if (el) init(el);
```

## Tuning

- `cell` is the print resolution. 5 to 7px reads as dither; 10 and up reads as
  pixel art.
- The field is the composition. Any function returning 0 to 1 works: swap in a
  sampled photo (luminance from `getImageData`, as in the particle portrait), a
  wordmark rendered to an offscreen canvas, or a gradient.
- `blast` is the click; `push` is the hover. Keep `push` gentle, so hovering
  feels like disturbing dust and clicking feels like an event.
- The default field flickers, so the loop runs whenever the hero is visible.
  For a static field (an image), stop the loop once velocities settle, as the
  particle portrait does.

## Accessibility and motion

- The headline and any countdown or call to action are real DOM text above
  the canvas. Leave the field's center dark and put them there, or beside it.
- Reduced motion: no arrival and no interaction; one still, dithered frame.
- The canvas sits at `z-index: 0` inside a section with its own background,
  never at a negative z-index.
- Measure the headline's contrast against a screenshot. The dots are bright.

## How it fails

- A dither so fine it looks like gray. If the pattern isn't visible at arm's
  length, raise `cell`.
- An explosion that takes more than about a second to heal: it reads as broken.
- Using random noise instead of Bayer order. Ordered dither has a regular,
  printed texture; noise just looks like static.

## How to ask for it

> "Build a **dither explosion** hero: an eclipse corona drawn in 6px Bayer-
> dithered dots on near-black, the headline bottom-left, the cursor pushes dots
> aside, a click blasts them out and they spring back. One still frame under
> reduced motion."
