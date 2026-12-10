# Venom button

A button made of something alive. When the cursor comes near, glossy goo
tendrils stretch out of the button, reach for the pointer and close around it;
move away and they snap back into the body. Also called a goo button or
metaball button.

**Use it** on one primary action that can carry personality: a hero CTA on a
playful brand, a "play" button, a game launcher. **Skip it** on anything
serious, anything repeated, or anything in a form. It is a signature move,
which means one per site.

## Recipe

No WebGL. Small circles ("drops") are laid along spring chains from the button
toward the cursor, and an SVG goo filter (blur, then a hard alpha threshold)
melts them and the button body into one liquid shape. A specular pass gives it
the wet sheen. The real `<button>` sits on top with crisp text and is the only
interactive element. The goo layer is decoration: `aria-hidden` and
`pointer-events: none`.

```html
<div class="venom" data-venom>
  <svg class="venom-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <filter id="venom-goo" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
      <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12" result="goo" />
      <feGaussianBlur in="goo" stdDeviation="3" result="soft" />
      <feSpecularLighting in="soft" surfaceScale="5" specularConstant="0.9" specularExponent="28" lighting-color="#ffffff" result="spec">
        <fePointLight x="-200" y="-260" z="320" />
      </feSpecularLighting>
      <feComposite in="spec" in2="goo" operator="in" result="gloss" />
      <feComposite in="goo" in2="gloss" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0" />
    </filter>
  </svg>
  <div class="venom-goo" aria-hidden="true"><span class="venom-body"></span></div>
  <button class="venom-btn" type="button">See the work</button>
</div>
```

```css
.venom {
  --venom: #0c0b09;      /* the symbiote */
  --venom-ink: #f6f2ea;  /* label */
  --reach: 140px;
  position: relative; display: inline-grid; isolation: isolate;
}
.venom-defs { position: absolute; }
.venom-goo {
  position: absolute; inset: calc(var(--reach) * -1); z-index: 0;
  filter: url(#venom-goo); pointer-events: none;
}
.venom-body { position: absolute; inset: var(--reach); border-radius: 999px; background: var(--venom); }
.venom-drop { position: absolute; left: 0; top: 0; border-radius: 50%; background: var(--venom); will-change: transform; }
.venom-btn {
  position: relative; z-index: 1; padding: 18px 34px; border: 0; border-radius: 999px;
  background: transparent; color: var(--venom-ink); cursor: pointer;
  font: 600 16px/1 system-ui, sans-serif; letter-spacing: 0.01em;
}
.venom-btn:focus-visible { outline: 2px solid #3b9a7e; outline-offset: 4px; }
```

```js
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Goo tendrils that reach for the cursor.
 * @param {HTMLElement} root  the .venom wrapper
 * @param {{ tendrils?: number, drops?: number, reach?: number }} options
 * @returns {() => void} cleanup
 */
export function init(root, { tendrils = 3, drops = 7, reach = 140 } = {}) {
  const goo = root.querySelector('.venom-goo');
  const btn = root.querySelector('.venom-btn');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!goo || !btn || !fine || reduce) return () => {};
  root.style.setProperty('--reach', reach + 'px');

  const RMAX = 18;
  const chains = [];
  for (let k = 0; k < tendrils; k++) {
    const chain = [];
    for (let i = 0; i < drops; i++) {
      const el = document.createElement('span');
      el.className = 'venom-drop';
      el.style.width = el.style.height = RMAX * 2 + 'px';
      goo.append(el);
      chain.push({ el, x: 0, y: 0, vx: 0, vy: 0, r: 0 });
    }
    chains.push(chain);
  }

  let pointer = null, raf = 0, pulse = 0;
  const geom = () => ({ x0: reach, y0: reach, w: btn.offsetWidth, h: btn.offsetHeight });

  // Park every drop inside the body so the first reach starts from the button.
  const park = () => {
    const { x0, y0, w, h } = geom();
    for (const chain of chains) for (const d of chain) { d.x = x0 + w / 2; d.y = y0 + h / 2; d.vx = d.vy = 0; }
  };
  park();

  const step = (now) => {
    raf = 0;
    const { x0, y0, w, h } = geom();
    const cy = y0 + h / 2;
    let energy = 0;
    const t = now / 1000;
    pulse *= 0.9;

    chains.forEach((chain, k) => {
      let ax = x0 + w / 2, tipX = ax, tipY = cy, active = false;
      if (pointer) {
        ax = Math.min(Math.max(pointer.x, x0 + h / 2), x0 + w - h / 2); // anchor on the pill's spine
        const dx = pointer.x - ax, dy = pointer.y - cy;
        if (Math.hypot(dx, dy) < reach * 0.95) {
          active = true;
          const a = t * 1.6 + (k * Math.PI * 2) / chains.length;
          tipX = pointer.x + Math.cos(a) * 10; // tips circle the cursor: the "grip"
          tipY = pointer.y + Math.sin(a) * 10;
        }
      }
      const nx = -(tipY - cy), ny = tipX - ax, nl = Math.hypot(nx, ny) || 1;
      chain.forEach((d, i) => {
        const f = (i + 1) / chain.length;
        const sag = Math.sin(f * Math.PI) * Math.sin(t * 3 + k * 2.1) * 10 * (active ? 1 : 0);
        const tx = lerp(ax, tipX, active ? f : 0) + (nx / nl) * sag;
        const ty = lerp(cy, tipY, active ? f : 0) + (ny / nl) * sag;
        const kSpring = 0.2 - f * 0.11;   // tips lag behind: the whip
        d.vx = (d.vx + (tx - d.x) * kSpring) * 0.74;
        d.vy = (d.vy + (ty - d.y) * kSpring) * 0.74;
        d.x += d.vx; d.y += d.vy;
        const target = active ? lerp(15, 6, f) + (i === chain.length - 1 ? 4 : 0) : 6;
        d.r = lerp(d.r, target * (1 + pulse * 0.6), 0.2);
        energy += Math.abs(d.vx) + Math.abs(d.vy) + Math.abs(target - d.r) * 0.1;
        d.el.style.transform = `translate(${d.x - RMAX}px, ${d.y - RMAX}px) scale(${d.r / RMAX})`;
      });
    });
    if (energy > 0.05 || pointer || pulse > 0.01) raf = requestAnimationFrame(step);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };

  const onMove = (e) => {
    const r = goo.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    const near = p.x > -reach && p.y > -reach && p.x < r.width + reach && p.y < r.height + reach;
    pointer = near ? p : null;
    if (near) kick();
  };
  const onLeave = () => { pointer = null; kick(); };
  const onPress = () => { pulse = 1; kick(); };

  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  btn.addEventListener('pointerdown', onPress);
  kick();

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    btn.removeEventListener('pointerdown', onPress);
    for (const chain of chains) for (const d of chain) d.el.remove();
  };
}

// Usage
const el = document.querySelector('[data-venom]');
if (el) init(el);
```

## Tuning

- `stdDeviation` (blur) and the last row of the color matrix (`26 -12`) set how
  eagerly drops merge. More blur and a lower threshold make thick, sticky goo;
  less makes separate beads.
- `reach` is the distance the tendrils will travel. Past about 180px they look
  like they are chasing the cursor rather than reaching for it.
- On a dark page, make the symbiote lighter than the ground (or give the page
  behind it some texture). Black goo on black disappears.
- Several buttons with one filter: give each SVG filter a unique `id`.

## Accessibility and motion

- The `<button>` is a normal button with normal text, focus ring and keyboard
  behavior. Nothing about the effect is required to use it.
- Touch screens and reduced motion get the plain pill. The goo only exists
  where there is a hovering pointer to reach for.

## How it fails

- Text inside the filtered layer: it melts. Keep the label outside the goo.
- A low-contrast label on the goo. Check contrast against the body color like
  any button.
- Using it on more than one control. The second one makes both feel like a gimmick.

## How to ask for it

> "Make the hero CTA a **venom button**: black glossy goo, three tendrils that
> reach for the cursor within 140px and wrap it, snap back when it leaves, and
> a plain pill on touch and reduced motion."
