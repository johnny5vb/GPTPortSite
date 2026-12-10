# Spiral gallery

Images wound around an invisible helix. As the visitor scrolls, the helix
turns and rises, so each piece swings to the front in turn and the rest wheel
away behind it. Also called a helix carousel.

**Use it** when a body of work reads better as a sequence than a grid: a
series, a timeline, a collection with an order. Eight to sixteen pieces.
**Skip it** when people need to compare pieces side by side. A helix shows one
at a time on purpose.

## Recipe

Pure CSS 3D for the geometry; JavaScript only turns scroll progress into two
variables (`--turn`, `--rise`) and dims cards as they face away. Without
JavaScript, or under reduced motion, the same list renders as a plain grid.
That is the real content, and the helix is a presentation of it. Keyboard
focus on a card scrolls the helix so the focused card comes to the front.

```html
<section class="spiral" data-spiral aria-label="Selected work">
  <div class="spiral-sticky">
    <ul class="spiral-helix">
      <li class="spiral-card"><a href="/work/one"><img src="/img/1.jpg" alt="Project one" width="600" height="750"></a></li>
      <li class="spiral-card"><a href="/work/two"><img src="/img/2.jpg" alt="Project two" width="600" height="750"></a></li>
      <li class="spiral-card"><a href="/work/three"><img src="/img/3.jpg" alt="Project three" width="600" height="750"></a></li>
      <li class="spiral-card"><a href="/work/four"><img src="/img/4.jpg" alt="Project four" width="600" height="750"></a></li>
      <li class="spiral-card"><a href="/work/five"><img src="/img/5.jpg" alt="Project five" width="600" height="750"></a></li>
      <li class="spiral-card"><a href="/work/six"><img src="/img/6.jpg" alt="Project six" width="600" height="750"></a></li>
      <li class="spiral-card"><a href="/work/seven"><img src="/img/7.jpg" alt="Project seven" width="600" height="750"></a></li>
      <li class="spiral-card"><a href="/work/eight"><img src="/img/8.jpg" alt="Project eight" width="600" height="750"></a></li>
      <li class="spiral-card"><a href="/work/nine"><img src="/img/9.jpg" alt="Project nine" width="600" height="750"></a></li>
      <li class="spiral-card"><a href="/work/ten"><img src="/img/10.jpg" alt="Project ten" width="600" height="750"></a></li>
    </ul>
  </div>
</section>
```

```css
/* Default (no JS, reduced motion): a plain grid. */
.spiral-helix {
  list-style: none; margin: 0; padding: 0;
  display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px;
}
.spiral-card a { display: block; border-radius: 10px; overflow: hidden; }
.spiral-card img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 5; object-fit: cover; }
.spiral-card a:focus-visible { outline: 2px solid #3b9a7e; outline-offset: 4px; }

/* Live: the helix. */
.spiral.is-live { position: relative; height: calc(var(--count, 10) * 45vh); }
.spiral.is-live .spiral-sticky {
  position: sticky; top: 0; height: 100vh; overflow: hidden;
  display: grid; place-items: center; perspective: 1400px;
}
.spiral.is-live .spiral-helix {
  --turn: 0deg; --rise: 0px; --step: 36deg; --radius: 440px; --pitch: -110px;
  display: block; position: relative; width: min(240px, 42vw); aspect-ratio: 4 / 5;
  transform-style: preserve-3d;
  transform: translateY(var(--rise)) rotateY(var(--turn));
}
.spiral.is-live .spiral-card {
  position: absolute; inset: 0;
  transform: rotateY(calc(var(--i) * var(--step))) translateZ(var(--radius)) translateY(calc(var(--i) * var(--pitch)));
  backface-visibility: hidden;
}
.spiral.is-live .spiral-card a { height: 100%; }
.spiral.is-live .spiral-card img { height: 100%; aspect-ratio: auto; box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.7); }
```

```js
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * Scroll-driven helix gallery.
 * @param {HTMLElement} root  the .spiral section
 * @param {{ step?: number, radius?: number, pitch?: number }} options  degrees / px / px per card
 * @returns {() => void} cleanup
 */
export function init(root, { step = 36, radius = 440, pitch = -110 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const helix = root.querySelector('.spiral-helix');
  const cards = [...root.querySelectorAll('.spiral-card')];
  if (!helix || cards.length < 3) return () => {};

  const n = cards.length;
  root.style.setProperty('--count', String(n));
  helix.style.setProperty('--step', step + 'deg');
  helix.style.setProperty('--radius', `min(${radius}px, 60vw)`);
  helix.style.setProperty('--pitch', pitch + 'px');
  cards.forEach((c, i) => c.style.setProperty('--i', String(i)));
  root.classList.add('is-live');

  let raf = 0;
  const progress = () => {
    const r = root.getBoundingClientRect();
    return clamp01(-r.top / Math.max(1, r.height - innerHeight));
  };
  const update = () => {
    raf = 0;
    const k = progress() * (n - 1);          // which card is at the front, fractionally
    helix.style.setProperty('--turn', `${-k * step}deg`);
    helix.style.setProperty('--rise', `${-k * pitch}px`);
    cards.forEach((c, i) => {
      const facing = Math.cos(((i - k) * step * Math.PI) / 180); // 1 = front, -1 = back
      c.style.opacity = String(0.3 + 0.7 * Math.max(0, facing));
    });
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };

  // Keyboard: bring the focused card to the front.
  const onFocus = (e) => {
    const i = cards.findIndex((c) => c.contains(e.target));
    if (i < 0) return;
    const top = root.getBoundingClientRect().top + scrollY;
    const travel = root.offsetHeight - innerHeight;
    scrollTo({ top: top + (i / (n - 1)) * travel, behavior: 'instant' });
  };

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  root.addEventListener('focusin', onFocus);
  update();

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
    root.removeEventListener('focusin', onFocus);
    root.classList.remove('is-live');
    cards.forEach((c) => { c.style.opacity = ''; });
  };
}

// Usage
const el = document.querySelector('[data-spiral]');
if (el) init(el);
```

## Tuning

- `step` sets how many cards share one turn (360 ÷ step). 36° gives ten per
  turn; 24° packs fifteen into a tighter, denser helix.
- `pitch` is the vertical climb per card. Negative rises, positive descends.
  Zero gives a flat carousel ring.
- `radius` is clamped to 60vw so the helix never overflows a phone. Mobile
  usually reads better with `step: 28` and a smaller radius.
- Section height is 45vh per card. Less feels like the helix is spinning away
  from the reader; more feels sluggish.

## Accessibility and motion

- The list of links is the content. No-JS and reduced-motion visitors get it as
  a grid, with no transforms.
- Cards facing away are hidden with `backface-visibility`, but their links stay
  in the tab order; focusing one scrolls it to the front.
- Images keep their `alt`. Never put the title only in the image.

## How it fails

- Too few pieces (under six): the helix is mostly empty air.
- Uneven image ratios: the helix looks broken. Crop everything to one aspect.
- A fast scroll that spins past the work. If people cannot stop on a card,
  make the section taller.

## How to ask for it

> "Turn the work list into a **spiral gallery**: ten covers on a helix that
> turns as you scroll, the front card at full brightness, the rest dimmed, and a
> plain grid on mobile and under reduced motion."
