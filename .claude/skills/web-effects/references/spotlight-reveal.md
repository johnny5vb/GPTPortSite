# Spotlight reveal

A soft circle of light follows the cursor across an image and shows what is
underneath it: the pencil sketch under the finished poster, the wireframe
under the interface, the color under a black-and-white photo. Also called a
flashlight hover, torch reveal or x-ray hover.

**Use it** when there is a real second layer worth finding, especially
process under product, which suits portfolios. **Skip it** when the hidden
layer is just a filtered copy of the top one; a reveal of nothing is a gimmick.

## Recipe

CSS does the work. The reveal layer is masked with a `radial-gradient` whose
center (`--x`, `--y`) follows the pointer and whose radius (`--spot-r`) is a
registered `@property`, so it can grow and shrink with a transition. The
JavaScript only moves the center smoothly and toggles states. A real button
expands the spotlight to the whole frame, which gives keyboard and touch users
the same reveal.

```html
<div class="spot" data-spotlight>
  <img class="spot-base" src="/img/final.jpg" alt="The finished festival poster" width="1600" height="1200">
  <div class="spot-reveal">
    <img src="/img/sketch.jpg" alt="The pencil sketch the poster started from" width="1600" height="1200">
  </div>
  <button class="spot-toggle" type="button" aria-pressed="false">Show the sketch</button>
</div>
```

```css
@property --spot-r { syntax: "<length>"; inherits: true; initial-value: 0px; }

.spot {
  --x: 50%; --y: 50%; --spot-r: 0px;
  position: relative; aspect-ratio: 4 / 3; overflow: hidden; border-radius: 12px;
  transition: --spot-r 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.spot.is-on { --spot-r: 170px; }
.spot.is-full { --spot-r: 150vmax; transition-duration: 0.9s; }
.spot-base, .spot-reveal, .spot-reveal img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.spot-reveal {
  -webkit-mask-image: radial-gradient(circle var(--spot-r) at var(--x) var(--y), #000 0%, #000 55%, transparent 100%);
          mask-image: radial-gradient(circle var(--spot-r) at var(--x) var(--y), #000 0%, #000 55%, transparent 100%);
}
.spot-toggle {
  position: absolute; right: 16px; bottom: 16px; z-index: 1;
  padding: 10px 14px; border: 1px solid rgb(246 242 234 / 0.4); border-radius: 999px;
  background: rgb(12 11 9 / 0.7); color: #f6f2ea; font: 500 13px/1 system-ui, sans-serif; cursor: pointer;
}
.spot-toggle:focus-visible { outline: 2px solid #3b9a7e; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .spot { transition: none; } }
```

```js
/**
 * Cursor spotlight that reveals a hidden layer.
 * @param {HTMLElement} root  the .spot frame
 * @param {{ ease?: number, labels?: [string, string] }} options
 *   labels: toggle text when [hidden, shown].
 * @returns {() => void} cleanup
 */
export function init(root, { ease = 0.18, labels = ['Show the sketch', 'Hide the sketch'] } = {}) {
  const toggle = root.querySelector('.spot-toggle');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, placed = false;

  const write = () => {
    root.style.setProperty('--x', x.toFixed(1) + 'px');
    root.style.setProperty('--y', y.toFixed(1) + 'px');
  };
  const frame = () => {
    raf = 0;
    x += (tx - x) * ease; y += (ty - y) * ease;
    write();
    if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) raf = requestAnimationFrame(frame);
  };
  const target = (e) => {
    const r = root.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (!placed || reduce) { x = tx; y = ty; placed = true; write(); return; }
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const onEnter = (e) => { if (e.pointerType !== 'touch') { placed = false; target(e); root.classList.add('is-on'); } };
  const onMove = (e) => { if (e.pointerType !== 'touch' || root.classList.contains('is-on')) target(e); };
  const onLeave = (e) => { if (e.pointerType !== 'touch') root.classList.remove('is-on'); };
  // Touch: press and hold to look, lift to let go.
  const onDown = (e) => {
    if (e.pointerType !== 'touch' || e.target.closest('.spot-toggle')) return;
    placed = false; target(e); root.classList.add('is-on');
  };
  const onUp = (e) => { if (e.pointerType === 'touch') root.classList.remove('is-on'); };

  const onToggle = () => {
    const full = !root.classList.contains('is-full');
    if (full && !root.classList.contains('is-on')) {   // grow from the center
      const r = root.getBoundingClientRect();
      x = tx = r.width / 2; y = ty = r.height / 2; write();
    }
    root.classList.toggle('is-full', full);
    toggle.setAttribute('aria-pressed', String(full));
    toggle.textContent = labels[full ? 1 : 0];
  };

  root.addEventListener('pointerenter', onEnter);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerleave', onLeave);
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointerup', onUp);
  root.addEventListener('pointercancel', onUp);
  toggle?.addEventListener('click', onToggle);

  return () => {
    cancelAnimationFrame(raf);
    root.removeEventListener('pointerenter', onEnter);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', onLeave);
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointerup', onUp);
    root.removeEventListener('pointercancel', onUp);
    toggle?.removeEventListener('click', onToggle);
  };
}

// Usage
const el = document.querySelector('[data-spotlight]');
if (el) init(el);
```

## Tuning

- `--spot-r` on `.is-on` is the lamp size. About a fifth of the frame width
  feels like looking; a third feels like wiping.
- The mask's hard stop (`55%`) sets the edge. Lower it for a soft glow, raise it
  toward 90% for a crisp porthole.
- `ease` is how heavy the lamp feels. 0.18 trails nicely; 1 is glued to the
  cursor.
- To reveal text instead of an image, put the text in `.spot-reveal` over a
  solid background. It stays selectable and readable by screen readers.

## Accessibility and motion

- Both layers are real content with real `alt` text; masking hides pixels, not
  meaning.
- The toggle button is the keyboard and touch path to the whole hidden layer,
  and reports its state with `aria-pressed`.
- Reduced motion keeps the reveal (it's an interaction, not decoration) and
  drops the easing and the radius transition.

## How it fails

- Two layers that don't register. Export both from the same artboard.
- A tiny lamp on a large image: people sweep for ages and see fragments. Size
  the lamp to the detail you want them to find.
- No toggle. Without it, touch and keyboard users never see the second layer.

## How to ask for it

> "Add a **spotlight reveal** to the poster: a 170px soft circle follows the
> cursor and shows the pencil sketch underneath, press-and-hold on touch, and a
> 'Show the sketch' button that opens the whole layer."
