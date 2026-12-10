# Image accordion

A row of slim image panels. The one under the cursor (or keyboard focus) opens
wide and shows its caption, while the others compress to slivers. Also called
expanding cards or a hover gallery.

**Use it** for four to seven peers that deserve equal billing in little space:
disciplines, services, chapters, team members, product lines. **Skip it** for
more than seven (the slivers get too thin to read) or when the reader needs to
see every image in full at once.

## Recipe

Almost all CSS: flex panels transition `flex-grow`, and `:has()` lets the row
know which panel is open. One panel carries `is-active` so the row is never a
set of equal slivers at rest. A dozen lines of JavaScript handle touch: the
first tap opens a panel, the second follows its link. On phones the row turns
into a column.

```html
<ul class="acc" data-accordion aria-label="Disciplines">
  <li class="acc-panel is-active">
    <a class="acc-link" href="/work/brand">
      <img src="/img/brand.jpg" alt="" width="1200" height="1600">
      <span class="acc-caption"><span class="acc-num">01</span><span class="acc-title">Brand</span></span>
    </a>
  </li>
  <li class="acc-panel">
    <a class="acc-link" href="/work/direction">
      <img src="/img/direction.jpg" alt="" width="1200" height="1600">
      <span class="acc-caption"><span class="acc-num">02</span><span class="acc-title">Creative direction</span></span>
    </a>
  </li>
  <li class="acc-panel">
    <a class="acc-link" href="/work/systems">
      <img src="/img/systems.jpg" alt="" width="1200" height="1600">
      <span class="acc-caption"><span class="acc-num">03</span><span class="acc-title">Design systems</span></span>
    </a>
  </li>
  <li class="acc-panel">
    <a class="acc-link" href="/work/operations">
      <img src="/img/operations.jpg" alt="" width="1200" height="1600">
      <span class="acc-caption"><span class="acc-num">04</span><span class="acc-title">Creative operations</span></span>
    </a>
  </li>
</ul>
```

```css
.acc {
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  display: flex; gap: 8px; height: min(70vh, 560px);
  list-style: none; margin: 0; padding: 0;
}
.acc-panel {
  position: relative; flex: 1 1 0; min-width: 0; overflow: hidden; border-radius: 14px;
  transition: flex-grow 0.7s var(--ease);
}
.acc-panel.is-active { flex-grow: 4; }
/* When something is hovered or focused, it wins over the resting panel. */
.acc:has(.acc-panel:is(:hover, :focus-within)) .acc-panel { flex-grow: 1; }
.acc:has(.acc-panel:is(:hover, :focus-within)) .acc-panel:is(:hover, :focus-within) { flex-grow: 4; }

.acc-link { position: absolute; inset: 0; display: block; color: #f6f2ea; text-decoration: none; }
.acc-link:focus-visible { outline: 2px solid #3b9a7e; outline-offset: -4px; border-radius: 14px; }
.acc-link img {
  width: 100%; height: 100%; object-fit: cover; display: block;
  transform: scale(1.08); transition: transform 0.9s var(--ease), filter 0.7s var(--ease);
  filter: saturate(0.6) brightness(0.7);
}
.acc-panel:is(.is-active, :hover, :focus-within) img { transform: scale(1); filter: none; }
.acc:has(.acc-panel:is(:hover, :focus-within)) .acc-panel:not(:hover, :focus-within) img {
  transform: scale(1.08); filter: saturate(0.6) brightness(0.7);
}
.acc-caption {
  position: absolute; left: 0; right: 0; bottom: 0; padding: 20px;
  display: flex; gap: 12px; align-items: baseline; white-space: nowrap;
  background: linear-gradient(transparent, rgb(12 11 9 / 0.75));
}
.acc-num { font: 500 12px/1 ui-monospace, Menlo, monospace; letter-spacing: 0.06em; }
.acc-title { font: 500 clamp(18px, 2vw, 26px)/1.1 Georgia, serif; }

@media (max-width: 640px) {
  .acc { flex-direction: column; height: 88vh; }
}
@media (prefers-reduced-motion: reduce) {
  .acc-panel, .acc-link img { transition: none; }
}
```

```js
/**
 * Touch support for the image accordion: first tap opens, second tap follows the link.
 * Hover and keyboard focus are pure CSS.
 * @param {HTMLElement} root  the .acc list
 * @returns {() => void} cleanup
 */
export function init(root) {
  const panels = [...root.querySelectorAll('.acc-panel')];
  let lastPointer = 'mouse';

  const onDown = (e) => { lastPointer = e.pointerType; };
  const onClick = (e) => {
    const panel = e.target.closest('.acc-panel');
    if (!panel || lastPointer !== 'touch' || panel.classList.contains('is-active')) return;
    e.preventDefault(); // first tap opens
    panels.forEach((p) => p.classList.toggle('is-active', p === panel));
  };

  root.addEventListener('pointerdown', onDown);
  root.addEventListener('click', onClick);
  return () => {
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('click', onClick);
  };
}

// Usage
const el = document.querySelector('[data-accordion]');
if (el) init(el);
```

## Tuning

- The open panel's `flex-grow: 4` against 1 for the rest sets the ratio. With
  four panels, 4 gives the open one about 57% of the row; with seven, raise it
  to 6.
- The resting dim (`saturate(0.6) brightness(0.7)`) is what makes the open panel
  feel lit. Drop it if the images are already dark.
- For vertical labels on the closed slivers, add `writing-mode: vertical-rl` to
  the caption of non-active panels. It reads better than a clipped title.

## Accessibility and motion

- Each panel is a real link whose text is the caption, so images carry
  `alt=""`. If an image says something the caption does not, give it real alt
  text instead.
- Keyboard focus opens a panel exactly like hover (`:focus-within`).
- Reduced motion keeps the behavior and removes the easing; it is a layout
  change, not decoration.

## How it fails

- Captions that only appear when open. Every panel needs its number or title
  visible at rest, or the closed slivers are a row of anonymous stripes.
- Mixed image subjects at very different scales. Crop so each subject sits in
  the center third; that is all a sliver shows.

## How to ask for it

> "Show the four disciplines as an **image accordion**: the first panel open at
> rest, hover or focus opens another, captions always visible, and it stacks
> vertically on phones."
