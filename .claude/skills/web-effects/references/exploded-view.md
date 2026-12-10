# Exploded view

An object's layers pull apart along a shared axis as the visitor scrolls, each
part gets its label, then the stack closes back up. The engineering-drawing
idea, done live. It explains *how something is put together*: a product, a
packaging system, a UI component's layers (shadow, surface, content, state,
focus), a brand architecture.

**Use it** when the parts and their order are the point. **Skip it** when the
thing has no meaningful layers; separating a single photo into slices is
decoration pretending to be explanation.

## Recipe

The section is tall; an inner stage sticks to the viewport while scroll
progress drives two CSS variables on the section: `--gap` (pixels between
layers) and `--p` (0 closed, 1 open). Each layer's depth is
`(index - middle) × gap`, so the stack always explodes from its center. CSS
defaults to the *exploded* state, so no-JS visitors and reduced-motion users
get the informative frame rather than a closed stack.

Labels are a real ordered list, kept flat (outside the 3D stage) so plates
never cover them and the isometric skew never distorts them. Each frame the
script pins every label to its layer's projected right edge. Without
JavaScript they render as a plain list beside the drawing.

For real parts, export every layer at the same canvas size with transparent
backgrounds (PNG or SVG) so they register exactly, and put one `<img>` in each
layer.

```html
<section class="xv" data-exploded-view aria-label="How the button component is built">
  <div class="xv-sticky">
    <div class="xv-stage" style="--n: 5">
      <div class="xv-layer" style="--i: 0"></div>
      <div class="xv-layer" style="--i: 1"></div>
      <div class="xv-layer" style="--i: 2"></div>
      <div class="xv-layer" style="--i: 3"></div>
      <div class="xv-layer" style="--i: 4"></div>
    </div>
    <ol class="xv-labels">
      <li>Shadow</li>
      <li>Surface</li>
      <li>Content</li>
      <li>State</li>
      <li>Focus ring</li>
    </ol>
  </div>
</section>
```

```css
.xv {
  --gap: 90; /* exploded by default: JS takes over when it runs */
  --p: 1;
  position: relative; height: 320vh;
}
.xv-sticky {
  position: sticky; top: 0; height: 100vh; overflow: hidden;
  display: grid; place-items: center; perspective: 1800px;
}
.xv-stage {
  position: relative; width: min(46vw, 400px); aspect-ratio: 4 / 3;
  transform-style: preserve-3d;
  transform: translateX(-8%) rotateX(58deg) rotateZ(calc(-40deg + var(--p) * 8deg));
}
.xv-layer {
  position: absolute; inset: 0; border-radius: 18px;
  transform: translateZ(calc((var(--i) - (var(--n) - 1) / 2) * var(--gap) * 1px));
  background: hsl(160 28% calc(16% + var(--i) * 8%) / 0.94);
  border: 1px solid hsl(0 0% 100% / 0.14);
  box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.6);
}
.xv-layer img { display: block; width: 100%; height: 100%; object-fit: contain; }

/* Labels: a plain list beside the drawing until JS pins them to their layers. */
.xv-labels {
  position: absolute; right: 6vw; top: 50%; translate: 0 -50%;
  display: flex; flex-direction: column-reverse; gap: 14px;
  margin: 0; padding: 0; list-style: none; pointer-events: none;
  font: 500 13px/1 ui-monospace, Menlo, monospace; letter-spacing: 0.05em; color: #f6f2ea;
}
.xv-labels.is-tracking { inset: 0; translate: none; display: block; }
.xv-labels.is-tracking li {
  position: absolute; left: 0; top: 0; white-space: nowrap;
  translate: var(--lx, 0) var(--ly, 0); opacity: var(--p);
}
.xv-labels.is-tracking li::before { /* leader */
  content: ""; display: inline-block; vertical-align: middle;
  width: 28px; height: 1px; margin-right: 10px; background: currentColor; opacity: 0.5;
}
@media (prefers-reduced-motion: reduce) {
  .xv { height: auto; }
  .xv-sticky { position: relative; height: auto; min-height: 90vh; }
}
```

```js
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * Scroll-driven exploded view.
 * @param {HTMLElement} root  the tall .xv section
 * @param {{ maxGap?: number, explodeUntil?: number, holdUntil?: number, reassemble?: boolean }} options
 *   explodeUntil / holdUntil are fractions of the section's scroll length.
 * @returns {() => void} cleanup
 */
export function init(root, { maxGap = 90, explodeUntil = 0.45, holdUntil = 0.75, reassemble = true } = {}) {
  const sticky = root.querySelector('.xv-sticky');
  const layers = [...root.querySelectorAll('.xv-layer')];
  const labelList = root.querySelector('.xv-labels');
  const labels = labelList ? [...labelList.children] : [];
  if (!sticky || !layers.length) return () => {};

  const apply = (t) => {
    const e = easeInOutCubic(clamp01(t));
    root.style.setProperty('--gap', (e * maxGap).toFixed(2));
    root.style.setProperty('--p', e.toFixed(3));
  };

  // Reduced motion: stay exploded, keep the labels as a plain list.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply(1);
    return () => {};
  }

  // Pin each label to its layer's projected right edge (layers and labels share an index).
  const pinLabels = () => {
    const base = sticky.getBoundingClientRect();
    labels.forEach((li, i) => {
      const r = layers[i]?.getBoundingClientRect();
      if (!r) return;
      li.style.setProperty('--lx', `${r.right - base.left + 16}px`);
      li.style.setProperty('--ly', `${r.top + r.height / 2 - base.top - li.offsetHeight / 2}px`);
    });
  };
  labelList?.classList.add('is-tracking');

  let raf = 0;
  const update = () => {
    raf = 0;
    const r = root.getBoundingClientRect();
    const travel = Math.max(1, r.height - innerHeight);
    const p = clamp01(-r.top / travel);
    let t;
    if (p < explodeUntil) t = p / explodeUntil;
    else if (!reassemble || p < holdUntil) t = 1;
    else t = 1 - (p - holdUntil) / (1 - holdUntil);
    apply(t);
    pinLabels();
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();

  return () => {
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
    cancelAnimationFrame(raf);
    labelList?.classList.remove('is-tracking');
  };
}

// Usage
const el = document.querySelector('[data-exploded-view]');
if (el) init(el);
```

## Tuning

- `maxGap` is in pixels between neighboring layers. Start at roughly a quarter
  of the stage width; more than half and the top layer leaves the viewport.
- The isometric angle lives in `.xv-stage`'s `transform`. `rotateX(58deg)
  rotateZ(-40deg)` reads as a technical drawing; `rotateX(20deg)` reads as a
  gentle lift and works better for photographic parts.
- Labels pin to each layer's bounding box. For leader lines that touch a
  specific point on a part (a screw, a seam), store that point per layer and
  project it the same way.

## Accessibility and motion

- Labels are a real ordered list in the DOM at every scroll position. Opacity
  only hides them while the stack is closed and they would overlap.
- Reduced motion: the section collapses to a single, fully exploded frame
  (CSS handles the height; JS sets the end state and never listens to scroll).
- If the layers carry meaning beyond their labels, give the section a short
  visually hidden paragraph that says the same thing in a sentence.

## How it fails

- Layers that do not share a canvas size never line up when closed, which
  gives the trick away.
- More than about seven layers turns into a deck of cards. Group parts.
- Exploding on page load instead of on scroll removes the cause-and-effect that
  makes it feel engineered.

## How to ask for it

> "Add an **exploded view** of the component: five layers (shadow, surface,
> content, state, focus ring) separate as you scroll into the section, labels
> fade in beside each, and they close back up before the next section."
