# Gravity headline

A headline that obeys physics. It sits typeset like any other heading until
gravity switches on (on click, or when it scrolls into view); then the letters
drop, tumble and pile up at the bottom of the section, and the visitor can
grab them and throw them around. A reset button flies them home. Also called
falling letters or physics text.

**Use it** when play is on-brand and the words survive being knocked over: a
studio's about page, a 404, an event site, a playful product launch. **Skip
it** for any line people need to read after the effect, unless the reset is
obvious.

## Recipe

[matter-js](https://brm.io/matter-js/) for the physics (`npm i matter-js`),
loaded lazily so it costs nothing until the effect runs. The letters stay DOM
text: each letter's span is measured, given a matching rigid body, and moved
with `transform` every frame. Dragging uses pointer events and a temporary
constraint rather than matter's own `Mouse`, because `Mouse` cancels wheel
and touch scrolling on the element it is bound to.

```html
<section class="grav" data-gravity>
  <h2 class="grav-title">
    <span class="grav-sr">Design systems, built to last</span>
    <span class="grav-chars" aria-hidden="true">Design systems, built to last</span>
  </h2>
  <button class="grav-reset" type="button" hidden>Put the letters back</button>
</section>
```

```css
.grav { position: relative; min-height: 75vh; overflow: hidden; padding: 6vw; }
.grav-title { font: 500 clamp(44px, 8vw, 112px)/0.98 Georgia, serif; letter-spacing: -0.02em; margin: 0; max-width: 11ch; cursor: pointer; }
.grav-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.grav-word { display: inline-block; white-space: nowrap; }
.grav-char { display: inline-block; will-change: transform; user-select: none; }
.grav.is-live .grav-char { cursor: grab; }
@media (hover: hover) and (pointer: fine) { .grav.is-live .grav-char { touch-action: none; } }
.grav.is-resetting .grav-char { transition: transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1); }
.grav-reset {
  position: absolute; right: 24px; bottom: 24px; z-index: 1;
  padding: 10px 14px; border: 1px solid currentColor; border-radius: 999px; background: transparent;
  color: inherit; font: 500 13px/1 system-ui, sans-serif; cursor: pointer;
}
.grav-reset:focus-visible { outline: 2px solid #3b9a7e; outline-offset: 3px; }
```

```js
/**
 * Gravity headline.
 * @param {HTMLElement} root  the .grav section
 * @param {{ trigger?: 'click'|'view', gravity?: number, restitution?: number, friction?: number }} options
 * @returns {() => void} cleanup
 */
export function init(root, { trigger = 'click', gravity = 1.1, restitution = 0.3, friction = 0.35 } = {}) {
  const title = root.querySelector('.grav-title');
  const holder = root.querySelector('.grav-chars');
  const reset = root.querySelector('.grav-reset');
  if (!title || !holder) return () => {};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  // Split into words (unbreakable) and letters.
  const original = holder.textContent;
  holder.textContent = '';
  const letters = [];
  original.split(/(\s+)/).forEach((part) => {
    if (/^\s+$/.test(part)) { holder.append(document.createTextNode(' ')); return; }
    const word = document.createElement('span');
    word.className = 'grav-word';
    for (const ch of part) {
      const span = document.createElement('span');
      span.className = 'grav-char';
      span.textContent = ch;
      word.append(span);
      letters.push({ el: span, x0: 0, y0: 0, body: null });
    }
    holder.append(word);
  });

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let Matter = null, engine = null, raf = 0, live = false, visible = true, disposed = false;
  let drag = null;

  const local = (e) => {
    const r = root.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const loop = () => {
    raf = 0;
    if (!engine || !visible) return;
    Matter.Engine.update(engine, 1000 / 60);
    let awake = !!drag;
    for (const l of letters) {
      const b = l.body;
      l.el.style.transform = `translate(${(b.position.x - l.x0).toFixed(2)}px, ${(b.position.y - l.y0).toFixed(2)}px) rotate(${b.angle.toFixed(4)}rad)`;
      if (!b.isSleeping) awake = true;
    }
    if (awake) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && live && visible) raf = requestAnimationFrame(loop); };

  const drop = async () => {
    if (live || disposed) return;
    live = true;
    if (!Matter) {
      const mod = await import('matter-js');
      Matter = mod.default || mod;
      if (disposed) return;
    }
    const { Engine, Bodies, Composite } = Matter;
    engine = Engine.create({ enableSleeping: true });
    engine.gravity.y = gravity;

    const box = root.getBoundingClientRect();
    const W = root.clientWidth, H = root.clientHeight, T = 400;
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, H + T / 2, W + T * 2, T, { isStatic: true }), // floor
      Bodies.rectangle(-T / 2, H / 2, T, H * 4, { isStatic: true }),        // left wall
      Bodies.rectangle(W + T / 2, H / 2, T, H * 4, { isStatic: true }),     // right wall
    ]);
    for (const l of letters) {
      l.el.style.transform = '';
      const r = l.el.getBoundingClientRect();
      l.x0 = r.left - box.left + r.width / 2;
      l.y0 = r.top - box.top + r.height / 2;
      const w = Math.max(4, r.width * 0.92), h = Math.max(4, r.height * 0.72);
      l.body = Bodies.rectangle(l.x0, l.y0, w, h, {
        restitution, friction, frictionAir: 0.012, chamfer: { radius: Math.min(w, h) * 0.18 },
      });
      Matter.Body.setAngularVelocity(l.body, (Math.random() - 0.5) * 0.06);
      Composite.add(engine.world, l.body);
    }
    root.classList.add('is-live');
    if (reset) reset.hidden = false;
    kick();
  };

  const putBack = () => {
    if (!live) return;
    cancelAnimationFrame(raf); raf = 0;
    live = false; drag = null; engine = null;
    root.classList.remove('is-live');
    root.classList.add('is-resetting');
    for (const l of letters) l.el.style.transform = '';
    setTimeout(() => root.classList.remove('is-resetting'), 950);
    if (reset && document.activeElement === reset) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
    if (reset) reset.hidden = true;
  };

  // Dragging: grab a letter, a constraint pulls it toward the pointer.
  const onDown = (e) => {
    if (!live || !engine || !fine || e.target.closest('.grav-reset')) return;
    const p = local(e);
    const [body] = Matter.Query.point(letters.map((l) => l.body), p);
    if (!body) return;
    Matter.Sleeping.set(body, false);
    drag = Matter.Constraint.create({
      pointA: p, bodyB: body,
      pointB: { x: p.x - body.position.x, y: p.y - body.position.y },
      stiffness: 0.12, damping: 0.08, length: 0,
    });
    Matter.Composite.add(engine.world, drag);
    root.setPointerCapture(e.pointerId);
    kick();
  };
  const onMove = (e) => { if (drag) { const p = local(e); drag.pointA.x = p.x; drag.pointA.y = p.y; } };
  const onUp = () => { if (drag && engine) Matter.Composite.remove(engine.world, drag); drag = null; };

  const onTitleClick = () => { if (trigger === 'click') drop(); };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (trigger === 'view' && entry.intersectionRatio > 0.6) drop();
    if (visible) kick();
  }, { threshold: [0, 0.6] });

  title.addEventListener('click', onTitleClick);
  reset?.addEventListener('click', putBack);
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerup', onUp);
  root.addEventListener('pointercancel', onUp);
  io.observe(root);

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    title.removeEventListener('click', onTitleClick);
    reset?.removeEventListener('click', putBack);
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerup', onUp);
    root.removeEventListener('pointercancel', onUp);
    root.classList.remove('is-live', 'is-resetting');
    holder.textContent = original;
    if (reset) reset.hidden = true;
  };
}

// Usage
const el = document.querySelector('[data-gravity]');
if (el) init(el);
```

## Tuning

- `restitution` is bounce: 0.2 is felt, 0.6 is rubber. `friction` stops a pile
  from sliding apart.
- Body height is 72% of the letter box because line boxes include ascender and
  descender space; without that trim letters stack with visible gaps.
- `trigger: 'view'` drops the letters once, the first time 60% of the section is
  on screen. It suits a 404 or an about page; on a home page, let the visitor
  click.
- For heavier, chunkier type, raise `gravity` to 1.5. Light display serifs look
  better floating down at 0.8.

## Accessibility and motion

- The heading's accessible name is the hidden full string; the tumbling letters
  are `aria-hidden`. The words are never lost to assistive tech, only visually
  disordered.
- The reset button appears once the letters fall, is keyboard reachable, and
  returns everything with a transition.
- Reduced motion: the headline never splits and never falls.
- Dragging is mouse and pen only, so a finger on a phone still scrolls the page;
  taps still trigger the drop.

## How it fails

- Long headlines: thirty letters piled up is rubble, not play. Keep it to a
  few words.
- No way back. Always ship the reset.
- Dropping on page load with no cause. Gravity reads as a reaction; give it
  something to react to (a click, the scroll).

## How to ask for it

> "Make the about-page headline a **gravity headline**: click it and the letters
> fall and pile up at the bottom of the section, they can be dragged and thrown
> with a mouse, and a 'Put the letters back' button resets them."
