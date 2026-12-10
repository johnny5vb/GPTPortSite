# ASCII animation

Imagery rendered as live characters: each cell of a text grid picks a glyph
from a density ramp (` .:-=+*#%@`) according to the brightness beneath it.
Source can be a video, an image, another canvas, or a procedural field that
answers the cursor. Also called an ASCII shader or ASCII renderer.

**Use it** when the audience is technical or the brand is about code, systems,
text or terminals, and as a texture behind a quiet hero. **Skip it** as a way
to show a photograph people need to recognize; at hero sizes a face becomes
noise.

## Recipe

Canvas 2D. The ramp is pre-rendered once into a glyph atlas, so each frame is
one tiny `getImageData` (one pixel per cell) plus a `drawImage` per lit cell,
which is cheap enough for thousands of cells at 30fps. Without a `source` it
draws a slow interference field that ripples away from the cursor; pass a
`<video>`, `<img>` or `<canvas>` to render that instead.

```html
<figure class="ascii" data-ascii>
  <canvas class="ascii-canvas" aria-hidden="true"></canvas>
  <figcaption class="ascii-caption">An interference pattern drawn in text.</figcaption>
</figure>
```

```css
.ascii { position: relative; margin: 0; height: 70vh; background: #0c0b09; overflow: hidden; }
.ascii-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.ascii-caption { /* visually hidden description of what the canvas shows */
  position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
```

```js
/**
 * ASCII renderer.
 * @param {HTMLElement} root  the .ascii figure
 * @param {{ source?: CanvasImageSource|null, size?: number, ramp?: string, color?: string,
 *           fps?: number, field?: (u:number, v:number, t:number, p:{x:number,y:number}|null) => number }} options
 *   size: font size in CSS px (cells are size*0.6 wide, size tall).
 *   field: procedural brightness 0..1 at (u, v) in 0..1, used when there is no source.
 * @returns {() => void} cleanup
 */
export function init(root, {
  source = null, size = 14, ramp = ' .:-=+*#%@', color = '#3b9a7e', fps = 30, field = null,
} = {}) {
  const canvas = root.querySelector('.ascii-canvas');
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const cw = Math.round(size * 0.6), ch = size;
  let cols = 0, rows = 0, dpr = 1, atlas, sampler, sctx;
  let raf = 0, visible = true, last = 0, pointer = null;
  const t0 = performance.now();

  const defaultField = (u, v, t, p) => {
    let val = 0.5 + 0.25 * Math.sin(u * 9 + t * 0.7) * Math.cos(v * 7 - t * 0.5)
                  + 0.25 * Math.sin((u + v) * 6 - t * 0.9);
    if (p) {
      const d = Math.hypot((u - p.x) * (cols / rows) * 0.6, v - p.y);
      val += 0.35 * Math.sin(d * 40 - t * 6) * Math.exp(-d * 6);
    }
    return val;
  };
  const fieldFn = field || defaultField;

  const buildAtlas = () => {
    atlas = document.createElement('canvas');
    atlas.width = cw * ramp.length * dpr; atlas.height = ch * dpr;
    const a = atlas.getContext('2d');
    a.scale(dpr, dpr);
    a.fillStyle = color;
    a.font = `${size}px ui-monospace, Menlo, Consolas, monospace`;
    a.textBaseline = 'middle'; a.textAlign = 'center';
    for (let i = 0; i < ramp.length; i++) a.fillText(ramp[i], i * cw + cw / 2, ch / 2);
  };

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const W = root.clientWidth, H = root.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    cols = Math.ceil(W / cw); rows = Math.ceil(H / ch);
    sampler = document.createElement('canvas');
    sampler.width = cols; sampler.height = rows;
    sctx = sampler.getContext('2d', { willReadFrequently: true });
    buildAtlas();
    render(performance.now());
  };

  const brightnessGrid = (t) => {
    const out = new Float32Array(cols * rows);
    if (source) {
      const sw = source.videoWidth || source.naturalWidth || source.width;
      const sh = source.videoHeight || source.naturalHeight || source.height;
      if (!sw || !sh) return out;
      const rs = sw / sh, rc = (cols * cw) / (rows * ch);           // cover-fit in screen space
      const cropW = rs > rc ? sh * rc : sw, cropH = rs > rc ? sh : sw / rc;
      sctx.drawImage(source, (sw - cropW) / 2, (sh - cropH) / 2, cropW, cropH, 0, 0, cols, rows);
      let d;
      try { d = sctx.getImageData(0, 0, cols, rows).data; } catch { return out; } // cross-origin source
      for (let i = 0; i < out.length; i++) {
        out[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
      }
    } else {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        out[r * cols + c] = fieldFn(c / cols, r / rows, t, pointer);
      }
    }
    return out;
  };

  const render = (now) => {
    const t = (now - t0) / 1000;
    const g = brightnessGrid(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const densest = ramp.length - 1, gw = cw * dpr, gh = ch * dpr;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = Math.round(Math.min(1, Math.max(0, g[r * cols + c])) * densest);
        if (k > 0) ctx.drawImage(atlas, k * gw, 0, gw, gh, c * gw, r * gh, gw, gh);
      }
    }
  };

  const loop = (now) => {
    raf = 0;
    if (!visible) return;
    if (now - last >= 1000 / fps) { last = now; render(now); }
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!raf && visible && !reduce) raf = requestAnimationFrame(loop); };

  const onMove = (e) => {
    const r = root.getBoundingClientRect();
    pointer = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const onLeave = () => { pointer = null; };

  const ro = new ResizeObserver(resize);
  ro.observe(root);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
  io.observe(root);
  const onVis = () => { visible = !document.hidden; if (visible) start(); };
  document.addEventListener('visibilitychange', onVis);
  if (fine) { root.addEventListener('pointermove', onMove); root.addEventListener('pointerleave', onLeave); }
  resize();
  start();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', onLeave);
  };
}

// Usage
const el = document.querySelector('[data-ascii]');
if (el) init(el);
```

## Tuning

- `ramp` is the whole look. ` .:-=+*#%@` is classic; `  ░▒▓█` is blocky;
  ` .·:*◦○●` is softer. Order from emptiest to densest.
- `size` sets resolution: 10 to 12 reads as an image, 18 and up reads as type.
- For a video source: `muted`, `playsinline`, `loop`, `autoplay`, same-origin,
  and keep the `<video>` itself hidden (`display: none` is fine; it still decodes).
- Colour by brightness (a dim and a bright atlas) adds depth for about the cost
  of one more atlas.

## Accessibility and motion

- The canvas is `aria-hidden`; the figure carries a visually hidden caption
  that says what it shows. If it renders a meaningful image or video, say what
  that is.
- Reduced motion renders one frame and never starts the loop.
- The loop runs at 30fps by default and stops when off-screen or in a hidden tab.

## How it fails

- Dense, high-contrast glyphs at full brightness everywhere: it becomes a wall
  of noise. Keep most of the field in the bottom half of the ramp.
- Text behind text. If it sits behind a headline, measure the headline's
  contrast against a screenshot, not the DOM.

## How to ask for it

> "Add an **ASCII animation** behind the hero: a slow green interference field
> in monospace characters that ripples out from the cursor, 30fps, paused
> off-screen, one still frame under reduced motion."
