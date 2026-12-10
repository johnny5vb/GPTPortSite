# 3D parallax

A flat image becomes a scene with depth: background, midground and subject sit
on separate layers that slide at different rates as the cursor moves, while
the whole scene tilts slightly toward it. Also called depth parallax or 2.5D.

**Use it** when the image has real depth to separate (a figure in a landscape,
a product on a set, a poster with a layered composition). **Skip it** on flat
graphics and screenshots; separating layers that were never at different
depths just looks misregistered.

## Recipe

Layered images with CSS transforms; JavaScript eases a pointer position and
writes one transform per layer. Each layer's `data-depth` (0 to 1) scales how
far it moves, so the subject moves most and the sky barely at all. The scene
overscans by 6% so moving layers never reveal an edge.

Making the layers is the real craft: cut the subject out (background removal),
then fill the hole it leaves in the background (generative fill or content-aware
fill) so the revealed area is scenery, not a gap.

```html
<div class="px" data-parallax>
  <div class="px-scene">
    <img class="px-layer" data-depth="0.12" src="/img/sky.jpg" alt="" width="2400" height="1350">
    <img class="px-layer" data-depth="0.4" src="/img/hills.png" alt="" width="2400" height="1350">
    <img class="px-layer" data-depth="0.85" src="/img/figure.png" alt="A climber resting on the ridge at dusk" width="2400" height="1350">
  </div>
</div>
```

```css
.px { position: relative; aspect-ratio: 16 / 9; overflow: hidden; perspective: 1200px; background: #0c0b09; }
.px-scene { position: absolute; inset: -6%; transform-style: preserve-3d; will-change: transform; }
.px-layer { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; will-change: transform; }
```

```js
/**
 * Cursor (and optional scroll) parallax over depth layers.
 * @param {HTMLElement} root  the .px frame
 * @param {{ shift?: number, tilt?: number, ease?: number, scroll?: number }} options
 *   shift: px a depth-1 layer moves at the frame edge. tilt: degrees of scene rotation.
 *   scroll: px a depth-1 layer drifts across the frame's pass through the viewport (0 = off).
 * @returns {() => void} cleanup
 */
export function init(root, { shift = 28, tilt = 3, ease = 0.08, scroll = 40 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const scene = root.querySelector('.px-scene');
  const layers = [...root.querySelectorAll('[data-depth]')].map((el) => ({ el, depth: Number(el.dataset.depth) || 0 }));
  if (!scene || !layers.length) return () => {};
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  let tx = 0, ty = 0, x = 0, y = 0, sy = 0, raf = 0, visible = true;

  const scrollOffset = () => {
    if (!scroll) return 0;
    const r = root.getBoundingClientRect();
    const p = (r.top + r.height / 2) / innerHeight - 0.5; // -0.5 .. 0.5 across the viewport
    return Math.max(-1, Math.min(1, p * 2));
  };

  const frame = () => {
    raf = 0;
    x += (tx - x) * ease;
    y += (ty - y) * ease;
    sy = scrollOffset();
    scene.style.transform = `rotateY(${x * tilt}deg) rotateX(${-y * tilt}deg)`;
    for (const { el, depth } of layers) {
      el.style.transform = `translate3d(${-x * depth * shift}px, ${-y * depth * shift + sy * depth * scroll}px, 0)`;
    }
    const moving = Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001;
    if (moving && visible) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  const onMove = (e) => {
    const r = root.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    kick();
  };
  const onLeave = () => { tx = 0; ty = 0; kick(); };
  const onScroll = () => kick();

  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) kick(); });
  io.observe(root);
  if (fine) {
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
  }
  if (scroll) addEventListener('scroll', onScroll, { passive: true });
  frame();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', onLeave);
    removeEventListener('scroll', onScroll);
    scene.style.transform = '';
    layers.forEach(({ el }) => { el.style.transform = ''; });
  };
}

// Usage
const el = document.querySelector('[data-parallax]');
if (el) init(el);
```

### Variant: one photo and a depth map

When you have a single photograph, generate a grayscale depth map for it
(white near, black far) and displace the texture in a fragment shader instead
of stacking layers. Same pointer easing, one `uniform vec2 uPointer`:

```glsl
precision mediump float;
uniform sampler2D uImage, uDepth;
uniform vec2 uPointer;   // -1..1, eased
uniform float uStrength; // ~0.02
varying vec2 vUv;
void main() {
  float depth = texture2D(uDepth, vUv).r;
  vec2 uv = vUv + uPointer * (depth - 0.5) * uStrength;
  gl_FragColor = texture2D(uImage, uv);
}
```

Keep `uStrength` small; depth maps tear at the subject's edges when pushed.

## Tuning

- `shift` is the whole effect. 20 to 30px reads as depth; past 50 it reads as
  layers sliding around.
- Spread depths unevenly: `0.1 / 0.4 / 0.85` feels deeper than `0.33 / 0.66 / 1`.
- Turn `tilt` to 0 for photography (rotation reveals the trick) and keep it for
  graphic, poster-like compositions.
- `scroll` adds a vertical drift as the frame passes through the viewport and
  works on touch screens, where there is no cursor.

## Accessibility and motion

- One layer carries the real `alt` (usually the subject); decorative layers
  are `alt=""`.
- Reduced motion: no listeners and no transforms; the stacked layers simply
  composite into the original image.
- Pointer movement only on fine pointers; device-orientation tilt needs a
  permission prompt on iOS and usually isn't worth it.

## How it fails

- Holes behind the subject: the background layer still has the subject's
  silhouette in it. Fill it.
- Every layer the same image at different crops. Depth needs genuinely
  different content per layer.
- Moving the foreground so far it leaves the frame on the edges. Overscan more
  or shift less.

## How to ask for it

> "Make the hero image **3D parallax**: three layers (sky, ridge, climber), the
> climber moves most, a 3° tilt toward the cursor, a slow drift on scroll for
> touch, and nothing moves under reduced motion."
