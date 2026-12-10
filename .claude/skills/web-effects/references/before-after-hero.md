# Before/after hero

Two images stacked in one frame with a draggable divider between them: left
of the line is *before*, right of it is *after*. Also called a comparison
slider or image reveal slider. As a hero it makes the transformation the first
thing a visitor touches.

**Use it** when the change is visible and is the story: a rebrand, a site
rebuild, a retouch, a restoration, a renovation. **Skip it** when the two
images do not share framing. The effect only works if everything except the
change stays put.

## Recipe

The *before* image sits in a wrapper clipped with `clip-path: inset()`, driven
by one variable, `--pos`. Pointer drags (mouse, pen and touch) are handled on
the figure with pointer capture. A real `<input type="range">`, visually
hidden, gives keyboard and screen-reader users the same control, and its
focus ring shows on the visible grip. On load it nudges once so people see it
moves.

```html
<figure class="ba" data-before-after>
  <img class="ba-img" src="/img/after.jpg" alt="After: the rebuilt homepage" width="1600" height="900" draggable="false">
  <div class="ba-before">
    <img class="ba-img" src="/img/before.jpg" alt="Before: the original homepage" width="1600" height="900" draggable="false">
  </div>
  <div class="ba-handle" aria-hidden="true"><span class="ba-grip"></span></div>
  <span class="ba-tag ba-tag-before" aria-hidden="true">Before</span>
  <span class="ba-tag ba-tag-after" aria-hidden="true">After</span>
  <input class="ba-range" type="range" min="0" max="100" step="0.5" value="50"
         aria-label="Before and after comparison. Lower values show more of the after image.">
</figure>
```

```css
.ba {
  --pos: 50%;
  position: relative; margin: 0; aspect-ratio: 16 / 9; overflow: hidden;
  cursor: ew-resize; user-select: none; -webkit-user-select: none;
  touch-action: pan-y; /* vertical swipes still scroll the page */
}
.ba-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
.ba-before { position: absolute; inset: 0; clip-path: inset(0 calc(100% - var(--pos)) 0 0); }
.ba-handle {
  position: absolute; top: 0; bottom: 0; left: var(--pos); width: 2px; margin-left: -1px;
  background: #f6f2ea; pointer-events: none;
}
.ba-grip {
  position: absolute; top: 50%; left: 50%; width: 44px; height: 44px; translate: -50% -50%;
  border-radius: 50%; background: #f6f2ea; box-shadow: 0 6px 24px rgb(0 0 0 / 0.35);
}
.ba-grip::before, .ba-grip::after {
  content: ""; position: absolute; top: 50%; width: 7px; height: 7px; margin-top: -4px;
  border: solid #0c0b09; border-width: 0 0 2px 2px;
}
.ba-grip::before { left: 12px; rotate: 45deg; }
.ba-grip::after { right: 12px; rotate: -135deg; }
.ba-tag {
  position: absolute; top: 16px; padding: 6px 8px; border-radius: 4px; pointer-events: none;
  font: 500 12px/1 ui-monospace, Menlo, monospace; letter-spacing: 0.06em; text-transform: uppercase;
  color: #f6f2ea; background: rgb(12 11 9 / 0.7);
}
.ba-tag-before { left: 16px; }
.ba-tag-after { right: 16px; }
.ba-range { /* visually hidden, still focusable */
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
.ba:has(.ba-range:focus-visible) .ba-grip { outline: 2px solid #3b9a7e; outline-offset: 3px; }
```

```js
/**
 * Before/after comparison slider.
 * @param {HTMLElement} root  the .ba figure
 * @param {{ start?: number, hoverFollow?: boolean, intro?: boolean }} options
 *   hoverFollow: on a mouse, the divider tracks the cursor without a press.
 * @returns {() => void} cleanup
 */
export function init(root, { start = 50, hoverFollow = false, intro = true } = {}) {
  const range = root.querySelector('.ba-range');
  if (!range) return () => {};

  const set = (v) => {
    const pos = Math.min(100, Math.max(0, v));
    root.style.setProperty('--pos', pos + '%');
    range.value = String(pos);
    range.setAttribute('aria-valuetext', `${Math.round(pos)} percent before`);
  };
  const fromEvent = (e) => {
    const r = root.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 100;
  };

  let introRaf = 0;
  const stopIntro = () => { cancelAnimationFrame(introRaf); introRaf = 0; };

  let dragging = false;
  const onDown = (e) => {
    if (e.button !== 0) return;
    stopIntro();
    dragging = true;
    root.setPointerCapture(e.pointerId);
    set(fromEvent(e));
  };
  const onMove = (e) => {
    if (dragging || (hoverFollow && e.pointerType === 'mouse')) { stopIntro(); set(fromEvent(e)); }
  };
  const onUp = () => { dragging = false; };
  const onInput = () => { stopIntro(); set(Number(range.value)); };

  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerup', onUp);
  root.addEventListener('pointercancel', onUp);
  range.addEventListener('input', onInput);
  set(start);

  // One nudge so people see that it moves: start → start-12 → start.
  if (intro && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const t0 = performance.now() + 600, dur = 1400;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / dur));
      set(start - 12 * Math.sin(t * Math.PI));
      introRaf = t < 1 ? requestAnimationFrame(tick) : 0;
    };
    introRaf = requestAnimationFrame(tick);
  }

  return () => {
    stopIntro();
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerup', onUp);
    root.removeEventListener('pointercancel', onUp);
    range.removeEventListener('input', onInput);
  };
}

// Usage
const el = document.querySelector('[data-before-after]');
if (el) init(el);
```

## Tuning

- `hoverFollow: true` suits a hero on desktop; leave it off inside long pages,
  where a moving divider on every pass is noise.
- For a vertical wipe, swap `inset(0 calc(100% - var(--pos)) 0 0)` for
  `inset(0 0 calc(100% - var(--pos)) 0)` and read `clientY`.
- Name what changed in the tags ("2019", "2024") rather than the words
  before/after, when the dates are the story.

## Accessibility and motion

- Both images keep real `alt` text; the range input is the accessible control
  and announces its value.
- `touch-action: pan-y` lets a vertical swipe scroll the page while a
  horizontal drag moves the divider.
- The intro nudge is skipped under reduced motion and stops the moment anyone
  touches it.

## How it fails

- Mismatched framing or exposure between the two images. Shoot or export them
  from the same source size and crop.
- A divider that starts at 50% on two images that look nearly the same. Start
  it where the difference is most visible.

## How to ask for it

> "Make the hero a **before/after** comparison of the old and new homepage. The
> divider starts at 40%, follows the cursor on desktop, drags on touch, and
> works with arrow keys."
