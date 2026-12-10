# Particle portrait

A portrait rebuilt from a few thousand particles. It assembles on arrival, the
cursor pushes particles out of its way, and they drift home and reform behind
it. Also called a particle image or interactive particles.

**Use it** when a person is the brand and the portrait is already strong:
engravings, line art, high-contrast black-and-white photography. **Skip it**
for soft, low-contrast or color-dependent photos. Particles keep shape and
tone, not skin and color.

## Recipe

Canvas 2D, no library. The image is sampled once onto a coarse grid; every
grid point with enough "ink" becomes a particle whose size follows its
darkness. Each frame, particles spring toward home, get pushed away from the
pointer, and are drawn as small squares. The loop stops when everything has
settled and the pointer has left.

The original `<img>` stays in the DOM, keeps its `alt`, and is only faded out
visually once the canvas is drawing. The image must be same-origin, or
`getImageData` throws.

```html
<figure class="pp" data-particle-portrait>
  <img class="pp-img" src="/img/portrait.jpg" alt="Engraved portrait of the studio's founder" width="800" height="1000">
  <canvas class="pp-canvas" aria-hidden="true"></canvas>
</figure>
```

```css
.pp { position: relative; margin: 0; aspect-ratio: 4 / 5; max-width: 560px; }
.pp-img, .pp-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.pp-img { object-fit: cover; transition: opacity 0.6s; }
.pp-canvas { pointer-events: none; }
.pp.is-live .pp-img { opacity: 0; } /* still in the accessibility tree */
```

```js
/**
 * Particle portrait.
 * @param {HTMLElement} root  the .pp figure
 * @param {{ gap?: number, mode?: 'ink'|'light', threshold?: number, color?: string,
 *           radius?: number, force?: number, spring?: number, damping?: number }} options
 *   mode 'ink': dark marks on a light ground become particles (engravings, line art).
 *   mode 'light': bright areas become particles (a lit subject on black).
 * @returns {() => void} cleanup
 */
export function init(root, {
  gap = 4, mode = 'ink', threshold = 0.18, color = '#f6f2ea',
  radius = 90, force = 5, spring = 0.055, damping = 0.86,
} = {}) {
  const img = root.querySelector('.pp-img');
  const canvas = root.querySelector('.pp-canvas');
  if (!img || !canvas) return () => {};
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  let W = 0, H = 0, n = 0, hx, hy, x, y, vx, vy, s;
  let raf = 0, visible = true, pointer = null;

  const sample = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cols = Math.floor(W / gap), rows = Math.floor(H / gap);
    const off = document.createElement('canvas');
    off.width = cols; off.height = rows;
    const octx = off.getContext('2d', { willReadFrequently: true });
    // object-fit: cover into the sample grid
    const ri = img.naturalWidth / img.naturalHeight, rc = cols / rows;
    const sw = ri > rc ? img.naturalHeight * rc : img.naturalWidth;
    const sh = ri > rc ? img.naturalHeight : img.naturalWidth / rc;
    octx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, cols, rows);
    const data = octx.getImageData(0, 0, cols, rows).data;

    const pts = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4;
        const luma = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        const ink = (mode === 'ink' ? 1 - luma : luma) * (data[i + 3] / 255);
        if (ink > threshold) pts.push(c * gap + gap / 2, r * gap + gap / 2, ink);
      }
    }
    n = pts.length / 3;
    hx = new Float32Array(n); hy = new Float32Array(n); s = new Float32Array(n);
    x = new Float32Array(n); y = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      hx[i] = pts[i * 3]; hy[i] = pts[i * 3 + 1];
      s[i] = Math.max(0.8, Math.round(pts[i * 3 + 2] * gap * 0.9 * 2) / 2); // half-pixel steps
      if (reduce) { x[i] = hx[i]; y[i] = hy[i]; }
      else { // arrive from a loose cloud
        const a = Math.random() * Math.PI * 2, d = (0.35 + Math.random() * 0.5) * Math.max(W, H);
        x[i] = W / 2 + Math.cos(a) * d; y[i] = H / 2 + Math.sin(a) * d;
      }
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) ctx.fillRect(x[i] - s[i] / 2, y[i] - s[i] / 2, s[i], s[i]);
  };

  const step = () => {
    raf = 0;
    const R2 = radius * radius;
    let energy = 0;
    for (let i = 0; i < n; i++) {
      if (pointer) {
        const dx = x[i] - pointer.x, dy = y[i] - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / radius) * force;
          vx[i] += (dx / d) * f; vy[i] += (dy / d) * f;
        }
      }
      vx[i] = (vx[i] + (hx[i] - x[i]) * spring) * damping;
      vy[i] = (vy[i] + (hy[i] - y[i]) * spring) * damping;
      x[i] += vx[i]; y[i] += vy[i];
      energy += Math.abs(vx[i]) + Math.abs(vy[i]);
    }
    draw();
    if (visible && (pointer || energy / Math.max(1, n) > 0.01)) raf = requestAnimationFrame(step);
  };
  const kick = () => { if (!raf && visible && !reduce) raf = requestAnimationFrame(step); };

  const start = () => {
    sample();
    draw();
    root.classList.add('is-live');
    kick();
  };

  const onMove = (e) => {
    const r = root.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    kick();
  };
  const onLeave = () => { pointer = null; };

  let resizeTimer = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (img.naturalWidth) { sample(); draw(); kick(); } }, 150);
  });
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) kick(); });
  const onVis = () => { visible = !document.hidden; if (visible) kick(); };

  if (img.complete && img.naturalWidth) start();
  else img.addEventListener('load', start, { once: true });
  ro.observe(root);
  io.observe(root);
  document.addEventListener('visibilitychange', onVis);
  if (fine && !reduce) {
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
  }

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(resizeTimer);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', onLeave);
    img.removeEventListener('load', start);
    root.classList.remove('is-live');
  };
}

// Usage
const el = document.querySelector('[data-particle-portrait]');
if (el) init(el);
```

## Tuning

- `gap` is the grid pitch in CSS pixels and sets the particle count:
  a 560 × 700 portrait at `gap: 4` is about 24,000 sample points, of which the
  inked ones become particles. Go to 5 or 6 on phones.
- `threshold` trims the background. Raise it until the paper or backdrop
  disappears and only the drawing remains.
- `force` and `radius` set how violently the cursor parts the image; `spring`
  and `damping` set how quickly it heals. Heal fast (under a second) or it
  feels damaged rather than playful.
- For a cleaner silhouette, remove the background first and use `mode: 'light'`
  on a cut-out subject.

## Accessibility and motion

- The `<img>` and its `alt` stay in the accessibility tree; only its opacity
  changes. The canvas is `aria-hidden`.
- Reduced motion: particles are placed at home and drawn once. No arrival, no
  loop.
- Touch screens get the assembled portrait without the push (dragging a finger
  across it would fight page scroll).

## How it fails

- A color photo with soft lighting: it samples into an even fog. Use a source
  with real contrast.
- Too few particles (large `gap`): the face stops reading. The likeness lives in
  the eyes; check them at 100%.
- An arrival that takes longer than about a second and a half. Raise `spring`.

## How to ask for it

> "Make the engraved portrait a **particle portrait**: it assembles from a
> scattered cloud on load, the cursor parts it within a 90px radius, and it
> reforms in under a second. Reduced motion shows it assembled."
