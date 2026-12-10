# Liquid distortion

An image behaves like a liquid surface: moving the cursor across it sends out
ripples, the color channels split slightly at the crest, and it settles back
to the untouched photograph when the cursor stops. Also called a WebGL ripple
hover or displacement hover.

**Use it** when imagery is the product (photography, fashion, food,
architecture) and one image on the page should feel tactile. **Skip it** on
screenshots and anything with text in it: distorted type reads as broken, not
liquid.

## Recipe

A raw WebGL fragment shader, no library. The `<img>` stays in the DOM as the
accessible content and the fallback; a canvas over it fades in once the
texture is ready. Pointer speed charges an amplitude that decays on its own,
so the surface calms when the cursor stops, and the render loop stops with it.

The image must be same-origin (or served with CORS and `crossorigin`) or WebGL
cannot read it. Next.js `<Image>` URLs are same-origin.

```html
<figure class="liquid" data-liquid>
  <img class="liquid-img" src="/img/photo.jpg" alt="Morning light across the harbor" width="1600" height="1067">
  <canvas class="liquid-canvas" aria-hidden="true"></canvas>
</figure>
```

```css
.liquid { position: relative; margin: 0; aspect-ratio: 3 / 2; overflow: hidden; }
.liquid-img, .liquid-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.liquid-img { object-fit: cover; }
.liquid-canvas { opacity: 0; transition: opacity 0.4s; pointer-events: none; } /* decoration only */
.liquid.is-live .liquid-canvas { opacity: 1; }
```

```js
const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uRes;    // canvas size in px
uniform vec2 uImg;    // image natural size in px
uniform vec2 uMouse;  // 0..1, y up
uniform float uTime;
uniform float uAmp;   // 0..1
varying vec2 vUv;

vec2 cover(vec2 uv) { // object-fit: cover
  float rs = uRes.x / uRes.y, ri = uImg.x / uImg.y;
  vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}

void main() {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec2 d = (vUv - uMouse) * aspect;
  float r = length(d);
  float fall = smoothstep(0.55, 0.0, r);
  float wave = sin(r * 34.0 - uTime * 5.0) * fall;
  vec2 dir = r > 0.0001 ? (d / r) / aspect : vec2(0.0);
  vec2 offset = dir * wave * uAmp * 0.022;
  offset += vec2(sin(vUv.y * 9.0 + uTime), cos(vUv.x * 9.0 + uTime)) * 0.004 * uAmp * fall;
  float split = 0.006 * uAmp * fall;
  vec2 uv = vUv + offset;
  vec3 col = vec3(
    texture2D(uTex, cover(uv + vec2(split, 0.0))).r,
    texture2D(uTex, cover(uv)).g,
    texture2D(uTex, cover(uv - vec2(split, 0.0))).b);
  gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader error');
  return s;
}

/**
 * Liquid ripple over an image.
 * @param {HTMLElement} root  the .liquid figure
 * @param {{ sensitivity?: number }} options  how quickly pointer speed charges the ripple
 * @returns {() => void} cleanup
 */
export function init(root, { sensitivity = 1 / 70 } = {}) {
  const img = root.querySelector('.liquid-img');
  const canvas = root.querySelector('.liquid-canvas');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!img || !canvas || !fine || reduce) return () => {};

  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  if (!gl) return () => {};

  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link failed');
  } catch (err) {
    console.warn('[liquid] falling back to the plain image:', err);
    return () => {};
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (n) => gl.getUniformLocation(prog, n);
  const uRes = u('uRes'), uImg = u('uImg'), uMouse = u('uMouse'), uTime = u('uTime'), uAmp = u('uAmp');

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let ready = false, raf = 0, visible = true, amp = 0, charge = 0;
  let mouse = [0.5, 0.5], last = null;
  const t0 = performance.now();

  const draw = (now, a) => {
    gl.uniform1f(uAmp, a);
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const frame = (now) => {
    raf = 0;
    charge *= 0.9;
    amp += (charge - amp) * 0.1;
    const settled = amp < 0.002 && charge < 0.002;
    draw(now, settled ? 0 : amp);
    if (!settled && visible) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (ready && visible && !raf) raf = requestAnimationFrame(frame); };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    if (ready) draw(performance.now(), amp);
  };
  const upload = () => {
    try {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    } catch (err) {
      console.warn('[liquid] image not readable by WebGL (cross-origin?):', err);
      return;
    }
    gl.uniform2f(uImg, img.naturalWidth, img.naturalHeight);
    ready = true;
    resize();
    root.classList.add('is-live');
  };

  const onMove = (e) => {
    const r = root.getBoundingClientRect();
    mouse = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
    if (last) charge = Math.min(1, charge + Math.hypot(e.clientX - last[0], e.clientY - last[1]) * sensitivity);
    last = [e.clientX, e.clientY];
    kick();
  };
  const onLeave = () => { last = null; };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) kick(); });
  io.observe(root);
  const onVis = () => { visible = !document.hidden; if (visible) kick(); };
  document.addEventListener('visibilitychange', onVis);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerleave', onLeave);

  if (img.complete && img.naturalWidth) upload();
  else img.addEventListener('load', upload, { once: true });

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', onLeave);
    img.removeEventListener('load', upload);
    root.classList.remove('is-live');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}

// Usage
const el = document.querySelector('[data-liquid]');
if (el) init(el);
```

## Tuning

- Ripple density is `r * 34.0`; lower it for long slow swells, raise it for a
  tight shimmer.
- `0.022` is displacement strength. Past `0.04` the photograph stops being
  readable.
- The color split (`split`) is what makes it read as *liquid* rather than
  *wobbly*. Keep it, but keep it small.
- For a reveal between two images, add a second texture and mix them by
  `fall * uAmp`.

## Accessibility and motion

- The real `<img>` keeps its `alt` and stays the fallback: no WebGL, a
  cross-origin image, reduced motion or a touch screen all leave the plain
  photograph.
- The canvas is `aria-hidden` and never receives pointer events; listeners live
  on the figure.

## How it fails

- Running it on every image in a grid. One surface per screen.
- Ripples that never settle. If it is still moving when the cursor is still,
  the decay is too slow.

## How to ask for it

> "Give the lead photograph a **liquid distortion** hover: ripples follow the
> cursor with a slight RGB split, settle within a second, and fall back to the
> plain image on touch or reduced motion."
