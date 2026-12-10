# Magnetic type

A display headline whose letters respond to the cursor like iron filings:
nearby letters lean toward it (or shy away), swell slightly, and spring back
into the line when it passes. Also called magnetic letters or cursor-reactive
type.

**Use it** on one short display line (two to six words) when the page is
otherwise still and the type is the hero. **Skip it** on running text,
navigation, or anything people need to read while moving the mouse.

## Recipe

The heading holds two copies of the text: a visually hidden one for assistive
tech, and an `aria-hidden` one that JavaScript splits into words (which never
break internally) and letters. Each letter's resting center is measured once
(and again on resize); each frame, letters within the radius get a target
offset along the line to the cursor, and a spring chases it. The loop stops
when every letter is home.

```html
<h1 class="mag" data-magnetic>
  <span class="mag-sr">Quiet authority, modern tools</span>
  <span class="mag-chars" aria-hidden="true">Quiet authority, modern tools</span>
</h1>
```

```css
.mag { font: 500 clamp(48px, 8vw, 120px)/0.98 Georgia, serif; letter-spacing: -0.02em; margin: 0; max-width: 12ch; }
.mag-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mag-word { display: inline-block; white-space: nowrap; }
.mag-char { display: inline-block; will-change: transform; }
```

```js
/**
 * Magnetic headline.
 * @param {HTMLElement} root  the heading
 * @param {{ radius?: number, pull?: number, swell?: number, repel?: boolean, wght?: [number, number]|null }} options
 *   pull: max px a letter travels. swell: extra scale at the cursor.
 *   wght: [rest, near] to drive a variable font's weight axis, e.g. [400, 700].
 * @returns {() => void} cleanup
 */
export function init(root, { radius = 160, pull = 18, swell = 0.12, repel = false, wght = null } = {}) {
  const holder = root.querySelector('.mag-chars');
  if (!holder) return () => {};

  // Split into words and letters (runs once; the original text is kept to restore).
  const original = holder.textContent;
  holder.textContent = '';
  const chars = [];
  original.split(/(\s+)/).forEach((part) => {
    if (/^\s+$/.test(part)) { holder.append(document.createTextNode(' ')); return; }
    const word = document.createElement('span');
    word.className = 'mag-word';
    for (const ch of part) {
      const span = document.createElement('span');
      span.className = 'mag-char';
      span.textContent = ch;
      word.append(span);
      chars.push({ el: span, cx: 0, cy: 0, x: 0, y: 0, vx: 0, vy: 0, s: 0 });
    }
    holder.append(word);
  });

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const restore = () => { holder.textContent = original; };
  if (!fine || reduce) return restore;

  const measure = () => {
    const base = root.getBoundingClientRect();
    for (const c of chars) {
      c.el.style.transform = '';
      const r = c.el.getBoundingClientRect();
      c.cx = r.left - base.left + r.width / 2;
      c.cy = r.top - base.top + r.height / 2;
    }
  };

  let pointer = null, raf = 0;
  const step = () => {
    raf = 0;
    let energy = 0;
    for (const c of chars) {
      let tx = 0, ty = 0, ts = 0;
      if (pointer) {
        const ex = pointer.x - c.cx, ey = pointer.y - c.cy, d = Math.hypot(ex, ey);
        if (d < radius) {
          const k = (1 - d / radius) ** 2;
          const dir = repel ? -1 : 1;
          tx = (ex / (d || 1)) * pull * k * dir;
          ty = (ey / (d || 1)) * pull * k * dir;
          ts = k;
        }
      }
      c.vx = (c.vx + (tx - c.x) * 0.16) * 0.72;
      c.vy = (c.vy + (ty - c.y) * 0.16) * 0.72;
      c.x += c.vx; c.y += c.vy;
      c.s += (ts - c.s) * 0.2;
      energy += Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(ts - c.s);
      c.el.style.transform = `translate(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px) scale(${(1 + c.s * swell).toFixed(3)})`;
      if (wght) c.el.style.fontVariationSettings = `'wght' ${Math.round(wght[0] + (wght[1] - wght[0]) * c.s)}`;
    }
    if (pointer || energy > 0.02) raf = requestAnimationFrame(step);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };

  const onMove = (e) => {
    const r = root.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    const near = p.x > -radius && p.y > -radius && p.x < r.width + radius && p.y < r.height + radius;
    pointer = near ? p : null;
    if (near) kick();
  };
  const onLeave = () => { pointer = null; kick(); };

  const ro = new ResizeObserver(measure);
  ro.observe(root);
  measure();
  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    restore();
  };
}

// Usage
const el = document.querySelector('[data-magnetic]');
if (el) init(el);
```

## Tuning

- `pull` 12 to 20px is magnetic; past 30px the line stops being a line.
- `repel: true` reads as the cursor parting the type, which is better when the
  headline sits over an image and the cursor is "looking through" it.
- With a variable font, `wght: [400, 700]` makes the letters nearest the cursor
  heavier. It is the most typographic version of the effect and costs nothing
  extra. Weight changes widths, so keep `pull` low when using it.
- Measuring uses layout positions with transforms cleared, so it survives font
  loading and resizing. Call `measure` again after a web font finishes loading
  if the heading is above the fold (`document.fonts.ready.then(...)`).

## Accessibility and motion

- Screen readers read the hidden full string once, not one letter at a time.
  The split copy is `aria-hidden`.
- Touch screens and reduced motion never split the text; the heading stays
  plain, selectable type.
- The effect never moves a letter more than `pull` pixels, so the line stays
  legible while it is happening.

## How it fails

- Long headlines: the effect turns into a wave across a paragraph. Keep it to
  one short line.
- Splitting letters breaks kerning and ligatures in some faces. Check pairs like
  "Te", "AV" and "fi" after splitting; tighten `letter-spacing` if gaps open.

## How to ask for it

> "Make the hero headline **magnetic type**: letters within 160px lean toward
> the cursor by up to 18px and gain weight on the variable axis, spring back
> when it leaves, plain text on touch and reduced motion."
