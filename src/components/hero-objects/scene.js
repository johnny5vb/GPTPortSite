/**
 * The home hero's chain of 3D client pieces. Ported from the standalone
 * prototype: each piece is built procedurally or extruded from a traced mark
 * (public/hero/logos-*.json), hangs on a spring to its slot on a diagonal, and
 * reacts to hover, drag and scroll. On hover the dentures chatter, the keys
 * jangle and the Colony mug rocks, sloshes and splashes; reduced motion keeps
 * them still.
 * Mounted and torn down by HeroObjects.tsx.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function mountHeroScene({ host, label, wordmark, items, logos: LOGOS, assets, onOpen, fontDisplay, onReady }) {
const ac = new AbortController(), signal = ac.signal;
let raf = 0, alive = true, visible = true;
const V3 = THREE.Vector3;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const PROJ = items;
// pieces run on a diagonal from top left to bottom right; s size, z depth, r resting rotation
const PIECES = {
  laptop:  { s: 0.42, z: 0.0,  r: [0.06, 0.28, -0.06] },
  keys:    { s: 0.64,  z: 0.4,  r: [0.1, -0.35, 0.3] },
  pfc:     { s: 0.68, z: 0.1,  r: [0.18, 0.3, -0.12] },
  spikes:  { s: 0.6, z: 0.34, r: [-0.12, 0.2, -0.22] },
  carelon: { s: 0.86, z: 0.04, r: [0.14, -0.34, 0.1] },
  cqap:    { s: 0.54, z: 0.44, r: [0.22, -0.4, 0.08] },
  sos:     { s: 0.54, z: 0.2,  r: [0.1, 0.3, -0.36] },
  sft:     { s: 0.76, z: 0.08, r: [-0.08, -0.22, 0.14] },
  teeth:   { s: 0.48, z: 0.42, r: [0.08, -0.28, 0.04] },
  fd:      { s: 0.62, z: 0.16, r: [-0.1, 0.32, -0.12] },
  colony:  { s: 0.56,  z: 0.3,  r: [0.04, 0.2, -0.06] },
};
// The chain runs along a diagonal from top left to bottom right and drifts up
// and to the left in slow steps, wrapping back in off screen at bottom right.
// The loop is never shorter than the on-screen run of the path, so a piece
// only comes back into view after it has fully left: no piece shows twice.
const COPIES = 1, TIGHT = 0.76, MOVE = 1.8, HOLD = 2.6;
const item = i => PROJ[i % PROJ.length];
const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- renderer ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
catch { return () => {}; }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.85;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
camera.position.set(0, 0, 6.5);
// Lighting: a soft sky/ground wash so nothing reads harsh, one warm key set
// high and nearly frontal so each shadow falls short and just below its piece,
// and a quiet fill from the right. The page plane sits close behind the chain
// and takes a warm, low-opacity shadow: natural shade on Chalk, not gray blots.
scene.add(new THREE.HemisphereLight(0xfffaf2, 0xe8dcc8, 0.55));
const keyL = new THREE.DirectionalLight(0xfff4e6, 1.2);
keyL.position.set(-1.1, 2.4, 8);
keyL.castShadow = true;
keyL.shadow.mapSize.set(1024, 1024);
Object.assign(keyL.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 20 });
keyL.shadow.radius = 7; keyL.shadow.bias = -0.0006; keyL.shadow.normalBias = 0.01;
scene.add(keyL, keyL.target);
const fill = new THREE.DirectionalLight(0xfff1e2, 0.35); fill.position.set(3, 0.5, 4); scene.add(fill);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.11, color: 0x4a3a2c }));
wall.position.z = -0.6; wall.receiveShadow = true; scene.add(wall);

/* ---------- helpers ---------- */
const metal = (color, roughness) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
const M = {
  brass: metal(0xd2a65a, 0.26), nickel: metal(0xd9d9d9, 0.22), alu: metal(0xc9ccd0, 0.34), dark: metal(0x2a2c30, 0.5),
  cap: new THREE.MeshPhysicalMaterial({ color: 0xd2452e, roughness: 0.35, clearcoat: 0.8 }),
  black: new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.35 }),
};
function rr(p, x, y, w, h, r) {
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  p.lineTo(x + w, y + h - r); p.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  p.lineTo(x + r, y + h); p.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  p.lineTo(x, y + r); p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return p;
}
const circ = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
const extrude = (shapes, depth, bevel, mat) => {
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelSegments: 3, curveSegments: 32 });
  g.translate(0, 0, -depth / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; return m;
};
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

/* ---------- traced client marks, built as layered solids ---------- */
const texLoader = new THREE.TextureLoader();
function logoObject(L, o = {}) {
  const g = new THREE.Group();
  const tex = texLoader.load(L.tex); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: o.rough ?? 0.72, metalness: o.metal ?? 0, clearcoat: o.coat ?? 0, clearcoatRoughness: 0.15, envMapIntensity: o.env ?? 0.3 });
  const ds = o.depth ?? 1;
  const uv = {
    generateTopUV: (geo, v, a, b, c) => [a, b, c].map(i => new THREE.Vector2(v[i * 3] / L.w + 0.5, v[i * 3 + 1] / L.h + 0.5)),
    generateSideWallUV: () => [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()],
  };
  const resample = (a, step, win) => {
    const n = a.length / 2, P = [];
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, x0 = a[i * 2], y0 = a[i * 2 + 1], x1 = a[j * 2], y1 = a[j * 2 + 1], d = Math.hypot(x1 - x0, y1 - y0);
      while (acc <= d) { const t = d ? acc / d : 0; P.push(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); acc += step; }
      acc -= d;
    }
    const m = P.length / 2, o = [];
    for (let i = 0; i < m; i++) {
      let sx = 0, sy = 0, sw = 0;
      for (let k = -win; k <= win; k++) { const q = (i + k + m) % m, w = 1 - Math.abs(k) / (win + 1); sx += P[q * 2] * w; sy += P[q * 2 + 1] * w; sw += w; }
      o.push(new THREE.Vector2(sx / sw, sy / sw));
    }
    return o;
  };
  const pts = a => {
    if (L.smooth >= 4 && a.length > 48) return resample(a, 0.0035, 4);
    const n = a.length / 2, o = [], A = new Float32Array(n * 2), K = n < 24 ? 0 : L.smooth || 1;
    for (let i = 0; i < n; i++) {
      let sx = 0, sy = 0;
      for (let k = -K; k <= K; k++) { const m = (i + k + n) % n; sx += a[m * 2]; sy += a[m * 2 + 1]; }
      A[i * 2] = sx / (2 * K + 1); A[i * 2 + 1] = sy / (2 * K + 1);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, x0 = A[i * 2], y0 = A[i * 2 + 1], x1 = A[j * 2], y1 = A[j * 2 + 1];
      o.push(new THREE.Vector2(x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25), new THREE.Vector2(x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75));
    }
    return o;
  };
  const shapes = polys => polys.map(p => { const s = new THREE.Shape(pts(p.o)); s.holes = p.h.map(h => new THREE.Path(pts(h))); return s; });
  function slab(polys, depth, z0, edge, bevel) {
    const geo = new THREE.ExtrudeGeometry(shapes(polys), { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.5, bevelSegments: 2, curveSegments: 1, UVGenerator: uv });
    // split each lid group: first half is the back face, second half the front
    const groups = geo.groups.slice(); geo.clearGroups();
    for (const gr of groups) {
      if (gr.materialIndex === 0) { const h = gr.count / 2; geo.addGroup(gr.start, h, 2); geo.addGroup(gr.start + h, h, 0); }
      else geo.addGroup(gr.start, gr.count, 1);
    }
    geo.translate(0, 0, z0);
    if (o.bend) { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, P.getZ(i) - o.bend * (x * x + 0.35 * y * y) + (x > 0.25 && y < -0.2 ? o.bend * 2.2 * (x - 0.25) * (-0.2 - y) * 6 : 0)); } }
    const smooth = toCreasedNormals(geo, 1.05);
    const side = o.rim ? new THREE.MeshStandardMaterial({ color: o.rim, metalness: 1, roughness: 0.28 }) : new THREE.MeshPhysicalMaterial({ color: edge, roughness: 0.4, clearcoat: 0.5 });
    const back = new THREE.MeshStandardMaterial({ color: edge, roughness: 0.55 });
    const m = new THREE.Mesh(smooth, [face, side, back]); m.castShadow = true; m.receiveShadow = true;
    g.add(m);
  }
  let top = 0;
  if (L.base) {
    const bd = L.base.depth * ds, bv = o.bend ? 0 : 0.008;
    if (o.jaw) {
      // each jaw is its own slab on a hinge at its back (right) end, so the
      // mouth can chatter open and shut on hover
      const jaws = [];
      for (const p of L.base.polys) {
        slab([p], bd, -bd / 2, L.base.edge, bv);
        const m = g.children.pop();
        let ix = 0, cy = 0;
        for (let k = 0; k < p.o.length; k += 2) { if (p.o[k] > p.o[ix]) ix = k; cy += p.o[k + 1]; }
        cy /= p.o.length / 2;
        const pv = new THREE.Group(); pv.position.set(p.o[ix], p.o[ix + 1], 0);
        m.position.set(-p.o[ix], -p.o[ix + 1], 0); pv.add(m); g.add(pv);
        jaws.push({ pv, lower: cy < 0 });
      }
      g.userData.anim = (t, hv) => {
        const a = hv * (0.5 - 0.5 * Math.cos(t * 21));
        for (const j of jaws) j.pv.rotation.z = j.lower ? a * 0.34 : -a * 0.12;
      };
    } else slab(L.base.polys, bd, -bd / 2, L.base.edge, bv);
    top = bd / 2 + bv;
  }
  for (const ly of (o.flat ? [] : L.layers)) {
    const z0 = ly.z != null ? ly.z : top, d = ly.depth * ds;
    slab(ly.polys, d, z0, ly.edge, o.bevel || 0);
    if (ly.z == null) top = z0 + d;
  }
  return g;
}

/* ---------- soft inflated check badge (CQAP) ---------- */
function checkObject() {
  const g = new THREE.Group();
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x3b6cff, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18 });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  // rounded profile turned on a lathe: flat faces, soft round rim
  const R0 = 0.46, T = 0.085, prof = [new THREE.Vector2(0, -T)];
  for (let k = 0; k <= 24; k++) { const a = -Math.PI / 2 + Math.PI * k / 24; prof.push(new THREE.Vector2(R0 - T + Math.cos(a) * T, Math.sin(a) * T)); }
  prof.push(new THREE.Vector2(0, T));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 128), blue);
  body.rotation.x = Math.PI / 2; body.castShadow = true; g.add(body);
  // single continuous check stroke with a rounded elbow and round caps
  const A = new V3(-0.2, 0.0, 0), B = new V3(-0.065, -0.135, 0), C = new V3(0.21, 0.15, 0), rad = 0.048;
  const b1 = B.clone().lerp(A, 0.22), b2 = B.clone().lerp(C, 0.12);
  const path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(A, b1)); path.add(new THREE.QuadraticBezierCurve3(b1, B, b2)); path.add(new THREE.LineCurve3(b2, C));
  const stroke = new THREE.Group();
  stroke.add(new THREE.Mesh(new THREE.TubeGeometry(path, 160, rad, 32, false), white));
  for (const p of [A, C]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(rad, 32, 16), white); cap.position.copy(p); stroke.add(cap); }
  stroke.children.forEach(m => m.castShadow = true);
  stroke.scale.z = 0.6; stroke.position.z = T + 0.012; g.add(stroke);
  return g;
}

/* ---------- printed enamel mug (Colony Coffee) ---------- */
function mugObject() {
  const g = new THREE.Group(), r = 0.3, h = 0.62;
  const c = document.createElement('canvas'); c.width = 3000; c.height = 1000;
  const x = c.getContext('2d'); x.fillStyle = '#f6f3ec'; x.fillRect(0, 0, c.width, c.height);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const im = new Image(); im.onload = () => { const H = 820, W = H * im.width / im.height; x.drawImage(im, 1500 - W / 2, 90, W, H); tex.needsUpdate = true; }; im.src = assets.colonyLogo;
  const enamel = { roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.1 };
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.97, h, 96, 1, true, Math.PI, Math.PI * 2), new THREE.MeshPhysicalMaterial({ map: tex, ...enamel }));
  const inside = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.94, h, 96, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xf6f3ec, side: THREE.BackSide, ...enamel }));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.985, 0.013, 12, 96), new THREE.MeshStandardMaterial({ color: 0x1a1d22, metalness: 0.4, roughness: 0.35 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = h / 2;
  const base = new THREE.Mesh(new THREE.CircleGeometry(r * 0.97, 64), new THREE.MeshPhysicalMaterial({ color: 0xf6f3ec, ...enamel })); base.rotation.x = Math.PI / 2; base.position.y = -h / 2;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 16, 48, Math.PI), new THREE.MeshPhysicalMaterial({ color: 0xf6f3ec, ...enamel }));
  handle.rotation.z = -Math.PI / 2; handle.position.set(r * 0.98, 0.02, 0);

  // coffee: a polar grid (so it can ripple) with a crema ring at the edge. The
  // material reflects little of the room, so it stays coffee-dark at the
  // camera's low, grazing angle instead of washing out to white.
  const NR = 12, NS = 64, R = r * 0.975, Y0 = h * 0.4;
  const cpos = new Float32Array((NR * NS + 1) * 3), ccol = new Float32Array((NR * NS + 1) * 3), cidx = [];
  const base2 = [], col = new THREE.Color(), dark = new THREE.Color(0x1c0e06), crema = new THREE.Color(0x7d5132);
  base2.push(0, 0); dark.toArray(ccol, 0);
  for (let i = 1; i <= NR; i++) for (let k = 0; k < NS; k++) {
    const rho = R * i / NR, a = k / NS * Math.PI * 2, n = 1 + (i - 1) * NS + k;
    base2.push(Math.cos(a) * rho, Math.sin(a) * rho);
    col.copy(dark).lerp(crema, Math.pow(Math.max(0, (i / NR - 0.62) / 0.38), 1.6) * 0.85).toArray(ccol, n * 3);
  }
  for (let k = 0; k < NS; k++) cidx.push(0, 1 + (k + 1) % NS, 1 + k);
  for (let i = 1; i < NR; i++) for (let k = 0; k < NS; k++) {
    const a0 = 1 + (i - 1) * NS + k, a1 = 1 + (i - 1) * NS + (k + 1) % NS, b0 = a0 + NS, b1 = a1 + NS;
    cidx.push(a0, a1, b0, a1, b1, b0);
  }
  const cgeo = new THREE.BufferGeometry();
  cgeo.setAttribute('position', new THREE.BufferAttribute(cpos, 3).setUsage(THREE.DynamicDrawUsage));
  cgeo.setAttribute('color', new THREE.BufferAttribute(ccol, 3));
  cgeo.setIndex(cidx);
  const coffee = new THREE.Mesh(cgeo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.16, specularIntensity: 0.45 }));
  const lvl = new THREE.Group(); lvl.position.y = Y0; lvl.add(coffee);
  const surf = (t, amp) => {
    for (let n = 0; n < base2.length / 2; n++) {
      const px = base2[n * 2], pz = base2[n * 2 + 1], rho = Math.hypot(px, pz) / R;
      cpos[n * 3] = px; cpos[n * 3 + 2] = pz;
      cpos[n * 3 + 1] = amp * rho * Math.sin(rho * 9 - t * 8 + Math.atan2(pz, px));
    }
    cgeo.attributes.position.needsUpdate = true; cgeo.computeVertexNormals();
  };
  surf(0, 0);

  [body, inside, rim, base, handle, coffee].forEach(m => { m.castShadow = true; });
  g.add(body, inside, rim, base, handle, lvl);
  g.rotation.set(0.42, -0.5, 0); // tipped a little toward the camera so the coffee reads
  const tip = new THREE.Group(); tip.add(g);
  const wrap = new THREE.Group(); wrap.add(tip);

  // hover: the mug rocks; the coffee lags behind and sloshes (a damped
  // oscillator that keeps trying to stay level), and when a swing carries the
  // surface over the rim a small splash crests out and falls as a short glossy
  // stream that breaks into drops. Splash points follow exact ballistic arcs.
  const liquid = new THREE.MeshPhysicalMaterial({ color: 0x24120a, roughness: 0.12, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 0.5 });
  const MAXP = 200, SEG = 9;
  const pos = new Float32Array(MAXP * SEG * 3), idx = new Uint16Array(MAXP * SEG * 6);
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  sgeo.setIndex(new THREE.BufferAttribute(idx, 1).setUsage(THREE.DynamicDrawUsage));
  const stream = new THREE.Mesh(sgeo, liquid); stream.frustumCulled = false; stream.castShadow = true; scene.add(stream);
  const dropGeo = new THREE.SphereGeometry(1, 12, 10);
  const drops = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(dropGeo, liquid); m.visible = false; m.castShadow = true; scene.add(m); return m; });
  const qg = new THREE.Quaternion(), qgi = new THREE.Quaternion(), qs = new THREE.Quaternion(), eul = new THREE.Euler();
  const edge = new V3(), lip = new V3(), lipP = new V3(), vP = new V3(), ctr = new V3(), tmp = new V3();
  const T = new V3(), N = new V3(), B = new V3(), Z = new V3(0, 0, 1);
  const sl = { a: 0, av: 0, b: 0, bv: 0 }, W2 = Math.pow(Math.PI * 2 * 1.7, 2);
  let chains = [], open = null, eacc = 0, prevTip = 0, prevTipV = 0, was = 0;
  const EDT = 1 / 90, G = 2.6, MAXT = Math.asin((h / 2 - Y0 - 0.014) / R);
  let burst = 0, armed = true; const vB = new V3();
  wrap.userData.anim = (t, hv, dt) => {
    if (dt <= 0) return;
    // the mug rocks while hovered
    const tipA = hv * (0.15 + 0.21 * Math.sin(t * 3.3));
    tip.rotation.z = tipA;
    const tipV = (tipA - prevTip) / dt, tipAcc = (tipV - prevTipV) / dt; prevTip = tipA; prevTipV = tipV;
    if (hv > 0.5 && was <= 0.5) sl.bv += 1.2; was = hv;
    // slosh: the surface angle (in the mug's frame) chases level, with lag
    const sub = Math.ceil(dt / 0.004), h2 = dt / sub;
    for (let k = 0; k < sub; k++) {
      sl.av += (-W2 * (sl.a + tipA) - 2.4 * sl.av) * h2; sl.a += sl.av * h2;
      sl.bv += (-W2 * sl.b - 2.4 * sl.bv - 0.05 * tipAcc) * h2; sl.b += sl.bv * h2;
    }
    // apply as a rotation about the tip frame's axes, expressed in g's frame.
    // The drawn surface is held inside the rim; how far the swing would have
    // carried it past the rim is what spills.
    qg.copy(g.quaternion); qgi.copy(qg).invert();
    const ra = sl.a, rb = sl.b * 0.6, mag = Math.hypot(ra, rb), cap = Math.min(1, MAXT / Math.max(mag, 1e-6));
    const over = (mag - MAXT) * R;
    qs.setFromEuler(eul.set(rb * cap, 0, ra * cap));
    lvl.quaternion.copy(qgi).multiply(qs).multiply(qg);
    const energy = Math.min(1, Math.abs(sl.av) * 0.35 + Math.abs(sl.bv) * 0.35);
    surf(t, 0.004 + 0.012 * energy * hv);
    wrap.updateMatrixWorld(true);

    const s = wrap.scale.x, r0 = s * 0.065;
    // integrate, cull, break where stretched
    const next = [];
    for (const c of chains) {
      for (const q of c) { q.age += dt; q.p.copy(q.p0).addScaledVector(q.v, q.age); q.p.y -= G * q.age * q.age; }
      let cur = [];
      for (const q of c) {
        if (q.age > 1.6 || q.p.y < -view.hh - 1) { if (cur.length) next.push(cur); cur = []; continue; }
        if (cur.length && q.p.distanceTo(cur[cur.length - 1].p) > r0 * 2.4) { next.push(cur); cur = []; }
        cur.push(q);
      }
      if (cur.length) next.push(cur);
      if (c === open) open = next.length && next[next.length - 1].includes(c[c.length - 1]) ? next[next.length - 1] : null;
    }
    chains = next;

    // spill: each swing that would carry the surface past the rim throws one
    // short splash from the high edge, then waits for the next swing
    let best = -Infinity, bk = 0;
    for (let k = 0; k < 32; k++) {
      const a = Math.PI * 0.55 + k / 32 * Math.PI * 0.9; // the open side, away from the handle
      edge.set(Math.cos(a) * R, 0, Math.sin(a) * R).applyQuaternion(lvl.quaternion).add(lvl.position);
      if (edge.y > best) { best = edge.y; bk = a; }
    }
    if (over <= 0) armed = true;
    if (hv > 0.5 && over > 0.004 && armed && Math.cos(bk) < -0.3) { burst = 0.16; armed = false; open = null; }
    burst = Math.max(0, burst - dt);
    if (burst > 0) {
      const w = Math.min(1, 0.45 + over / 0.04) * Math.sin(Math.PI * burst / 0.16 + 0.15);
      g.localToWorld(lip.set(Math.cos(bk) * r * 1.01, h / 2 + 0.01, Math.sin(bk) * r * 1.01));
      g.localToWorld(ctr.set(0, h / 2, 0));
      const out = tmp.subVectors(lip, ctr); out.y = 0; out.normalize();
      // one steady throw per splash, so its arc stays a clean curve
      if (!open) { vB.copy(out).multiplyScalar(s * 0.75); vB.y += s * 0.6; vB.z += s * 0.1; open = []; chains.push(open); lipP.copy(lip); vP.copy(vB); }
      const v0 = vB;
      eacc += dt;
      while (eacc >= EDT) {
        eacc -= EDT;
        const f = Math.min(1, Math.max(0, 1 - eacc / dt));
        const p0 = lipP.clone().lerp(lip, f), v = vP.clone().lerp(v0, f), p = p0.clone().addScaledVector(v, eacc); p.y -= G * eacc * eacc;
        open.push({ p0, p, v, age: eacc, w: Math.max(0.3, w) });
      }
      lipP.copy(lip); vP.copy(v0);
    } else { open = null; eacc = 0; }

    // skin chains into a ribbon; short fragments become drops
    let vp = 0, ip = 0, used = 0, nd = 0;
    for (const c of chains) {
      if (c.length < 3) {
        for (const q of c) if (nd < drops.length) {
          const m = drops[nd++], rr = r0 * 0.7 * q.w;
          m.visible = true; m.position.copy(q.p); m.scale.set(rr, rr * (1.2 + Math.min(1.4, Math.abs(q.v.y - 2 * G * q.age) * 0.25)), rr);
        }
        continue;
      }
      if (used + c.length > MAXP) continue;
      const b0i = used;
      for (let k = 0; k < c.length; k++) {
        const a = c[Math.max(0, k - 1)].p, b = c[Math.min(c.length - 1, k + 1)].p;
        T.subVectors(b, a); if (T.lengthSq() < 1e-10) T.set(0, -1, 0); T.normalize();
        N.crossVectors(T, Z); if (N.lengthSq() < 1e-6) N.set(1, 0, 0); N.normalize(); B.crossVectors(T, N);
        const gap = Math.max(b.distanceTo(a) / 2, 1e-4);
        // rounded head (oldest point, furthest out), thinning tail
        const u = k / (c.length - 1);
        let rad = r0 * c[k].w * (0.28 + 0.72 * Math.pow(1 - u, 0.6)) * Math.max(0.6, Math.sqrt(Math.min(1, (s * 0.006) / gap)));
        if (k === 0 && nd < drops.length) { const m = drops[nd++]; m.visible = true; m.position.copy(c[0].p); m.scale.setScalar(rad); }
        if (k === c.length - 1) rad *= 0.4;
        for (let j = 0; j < SEG; j++) {
          const ang = j / SEG * Math.PI * 2, cx = Math.cos(ang) * rad, sy = Math.sin(ang) * rad;
          pos[vp++] = c[k].p.x + N.x * cx + B.x * sy; pos[vp++] = c[k].p.y + N.y * cx + B.y * sy; pos[vp++] = c[k].p.z + N.z * cx + B.z * sy;
        }
        if (k) for (let j = 0; j < SEG; j++) {
          const a0 = (b0i + k - 1) * SEG + j, a1 = (b0i + k - 1) * SEG + (j + 1) % SEG, c0 = a0 + SEG, c1 = a1 + SEG;
          idx[ip++] = a0; idx[ip++] = c0; idx[ip++] = a1; idx[ip++] = a1; idx[ip++] = c0; idx[ip++] = c1;
        }
      }
      used += c.length;
    }
    for (let k = nd; k < drops.length; k++) drops[k].visible = false;
    sgeo.setDrawRange(0, ip);
    stream.visible = ip > 0;
    if (ip) { sgeo.attributes.position.needsUpdate = true; sgeo.index.needsUpdate = true; sgeo.computeVertexNormals(); sgeo.computeBoundingSphere(); }
  };
  return wrap;
}

/* ---------- house keys on a split ring, with the FRP fob ---------- */
function keysObject() {
  const g = new THREE.Group(), RR = 0.1;
  const helix = new THREE.Curve(); helix.getPoint = (t, out = new V3()) => { const a = t * Math.PI * 3.6; return out.set(Math.cos(a) * RR, Math.sin(a) * RR, (t - 0.5) * 0.028); };
  const ring = new THREE.Mesh(new THREE.TubeGeometry(helix, 200, 0.0095, 10, false), metal(0xdedede, 0.2));
  ring.rotation.y = 1.05; ring.castShadow = true; g.add(ring);
  const groove = metal(0x8f7848, 0.55), grooveN = metal(0x9a9a9a, 0.5);
  function key({ bow, mat, gm, cuts, cap }) {
    const k = new THREE.Group();
    const s = new THREE.Shape();
    // blade: hole at origin, shoulder at y -0.2, blade runs down to the tip
    s.moveTo(-0.075, -0.2); s.lineTo(-0.075, -0.222); s.lineTo(-0.045, -0.222); s.lineTo(-0.045, -0.66);
    s.lineTo(-0.005, -0.71); s.lineTo(0.03, -0.69);
    let y = -0.69 + 0.035;
    for (let c = cuts.length - 1; c >= 0; c--) { const d = cuts[c]; s.lineTo(0.05 - d, y + 0.012); s.lineTo(0.05 - d, y + 0.022); s.lineTo(0.05, y + 0.06); y += 0.075; }
    s.lineTo(0.05, -0.222); s.lineTo(0.075, -0.222); s.lineTo(0.075, -0.2);
    const blade = new THREE.ExtrudeGeometry(s, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2 });
    blade.translate(0, 0, -0.012); const bm = new THREE.Mesh(blade, mat); bm.castShadow = true; k.add(bm);
    for (const zz of [0.0135, -0.0135]) {
      const gr = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.4, 0.003), gm); gr.position.set(-0.012, -0.44, zz); k.add(gr);
      const gr2 = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.38, 0.003), gm); gr2.position.set(0.02, -0.45, -zz * 0.98); k.add(gr2);
    }
    const head = new THREE.Shape();
    if (bow === 'kw') { rr(head, -0.15, -0.21, 0.3, 0.27, 0.12); } else { head.absarc(0, -0.065, 0.15, 0, Math.PI * 2); }
    head.holes.push(circ(0, 0, 0.03));
    const hm = new THREE.Mesh(new THREE.ExtrudeGeometry(head, { depth: cap ? 0.05 : 0.026, bevelEnabled: true, bevelThickness: cap ? 0.012 : 0.005, bevelSize: cap ? 0.012 : 0.004, bevelSegments: cap ? 5 : 2, curveSegments: 40 }), cap || mat);
    hm.geometry.translate(0, 0, cap ? -0.025 : -0.013); hm.castShadow = true; k.add(hm);
    return k;
  }
  const capMat = new THREE.MeshPhysicalMaterial({ color: 0xd94a35, roughness: 0.55, clearcoat: 0.3 });
  const keys = [
    { bow: 'kw', mat: M.brass, gm: groove, cuts: [0.02, 0.034, 0.012, 0.028, 0.018], rz: -0.42, z: -0.03 },
    { bow: 'sc', mat: M.nickel, gm: grooveN, cuts: [0.028, 0.012, 0.032, 0.016, 0.024], rz: 0.06, z: 0.0 },
    { bow: 'kw', mat: M.nickel, gm: grooveN, cuts: [0.014, 0.03, 0.022, 0.034, 0.012], cap: capMat, rz: 0.46, z: 0.03 },
  ];
  const swing = [];
  keys.forEach(d => { const k = key(d); k.position.set(0, -RR + 0.02, d.z); k.rotation.set(0, d.rz * 0.4, d.rz); g.add(k); swing.push({ o: k, z: d.rz, y: d.rz * 0.4, th: 0, w: 0 }); });
  // FRP fob: teal acrylic tag with the logo, on a small jump ring
  const tex = texLoader.load(assets.frpLogo); tex.colorSpace = THREE.SRGBColorSpace;
  const fw = 0.27, fh = 0.33, fs = rr(new THREE.Shape(), -fw / 2, -fh, fw, fh, 0.05); fs.holes.push(circ(0, -0.04, 0.018));
  const fobGeo = new THREE.ExtrudeGeometry(fs, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 3, curveSegments: 20 });
  fobGeo.translate(0, 0, -0.015);
  const fob = new THREE.Mesh(fobGeo, new THREE.MeshPhysicalMaterial({ color: 0x2a7c84, roughness: 0.3, clearcoat: 1 })); fob.castShadow = true;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(fw * 0.82, fw * 0.82 * 344 / 328), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, clearcoat: 1 }));
  face.position.set(0, -fh * 0.58, 0.0235);
  const fg = new THREE.Group(); fg.add(fob, face);
  const jr = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 10, 32), metal(0xdedede, 0.2)); jr.rotation.y = Math.PI / 2; jr.position.y = -0.02; fg.add(jr);
  fg.position.set(0.05, -RR + 0.01, 0.05); fg.rotation.set(0.05, -0.25, 0.72);
  g.add(fg); swing.push({ o: fg, z: 0.72, y: -0.25, th: 0, w: 0 });
  g.position.y = 0.36;
  const wrap = new THREE.Group(); wrap.add(g);
  // hover jangle: every key is a little pendulum on the ring, kicked when the
  // cursor arrives and nudged at random while it stays
  let was = 0;
  wrap.userData.anim = (t, hv, dt) => {
    if (hv > 0.5 && was <= 0.5) swing.forEach((p, i) => { p.w += (i % 2 ? 1 : -1) * (5 + Math.random() * 3); });
    was = hv;
    for (const p of swing) {
      if (hv > 0.5 && Math.random() < dt * 3.5) p.w += (Math.random() - 0.5) * 8;
      p.w += (-70 * p.th - 2.6 * p.w) * dt; p.th = Math.max(-0.65, Math.min(0.65, p.th + p.w * dt));
      p.o.rotation.z = p.z + p.th; p.o.rotation.y = p.y + p.th * 0.45;
    }
  };
  return wrap;
}

/* ---------- laptop with the ordering platform on screen ---------- */
function laptopObject() {
  const g = new THREE.Group(), W = 1.0, D = 0.66, T = 0.032;
  const baseShape = rr(new THREE.Shape(), -W / 2, -D / 2, W, D, 0.045);
  const base = extrude(baseShape, T, 0.008, M.alu); base.rotation.x = -Math.PI / 2; g.add(base);
  const kb = canvasTex(1000, 660, (c, w, h) => {
    c.fillStyle = '#c5c8cc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1b1c1f'; const kw = 58, gap = 9, x0 = 90, y0 = 70;
    for (let r = 0; r < 6; r++) for (let k = 0; k < 13; k++) c.fillRect(x0 + k * (kw + gap), y0 + r * (kw * 0.78 + gap), kw, kw * 0.78);
    c.fillStyle = '#b9bcc0'; c.fillRect(330, 470, 340, 170);
  });
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.96, D * 0.96), new THREE.MeshStandardMaterial({ map: kb, metalness: 0.6, roughness: 0.45 }));
  deck.rotation.x = -Math.PI / 2; deck.position.y = T / 2 + 0.0085; g.add(deck);
  const lid = new THREE.Group(); lid.position.set(0, T / 2, -D / 2 + 0.01);
  const lidShape = rr(new THREE.Shape(), -W / 2, 0, W, 0.66, 0.04);
  const shell = extrude(lidShape, 0.018, 0.006, M.alu); lid.add(shell);
  const screen = canvasTex(1000, 640, (c, w, h) => {
    c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, w, h);
    const X = 26, Y = 24, SW = w - 52, SH = h - 48;
    c.fillStyle = '#f1edfb'; c.fillRect(X, Y, SW, SH);
    [0, 1, 2].forEach(i => {
      const by = Y + 40 + i * 180;
      c.fillStyle = '#fff'; c.fillRect(X + 40, by, 150, 150);
      c.fillStyle = i === 1 ? '#794cff' : '#5009b5'; c.fillRect(X + 40, by, 150, 70);
    });
    c.fillStyle = '#794cff'; c.fillRect(X + 28, Y + 220, 6, 150);
    const fx = X + 290, fy = Y + 36, fw = 400, fh = SH - 72;
    c.fillStyle = '#fff'; c.fillRect(fx, fy, fw, fh);
    c.fillStyle = '#5009b5'; c.fillRect(fx, fy, fw, fh * 0.62);
    c.fillStyle = '#794cff'; c.beginPath(); c.arc(fx + fw * 0.8, fy + fh * 0.16, 74, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = `500 64px ${fontDisplay}, Georgia, serif`; c.textBaseline = 'alphabetic';
    c.fillText('Marketing', fx + 30, fy + fh * 0.44); c.fillText('Bench', fx + 30, fy + fh * 0.44 + 66);
    c.fillStyle = '#d9d0f3'; c.fillRect(fx + 30, fy + fh * 0.72, fw * 0.7, 16); c.fillRect(fx + 30, fy + fh * 0.81, fw * 0.45, 16);
    c.fillStyle = '#794cff'; c.fillRect(X + SW - 220, Y + SH - 110, 180, 64);
    c.fillStyle = '#fff'; c.font = '600 30px system-ui, sans-serif'; c.textBaseline = 'middle'; c.fillText('Order', X + SW - 170, Y + SH - 78);
  });
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.95, 0.66 * 0.93), new THREE.MeshPhysicalMaterial({ map: screen, roughness: 0.2, clearcoat: 1, emissive: 0xffffff, emissiveMap: screen, emissiveIntensity: 0.35 }));
  disp.position.set(0, 0.33, 0.016); lid.add(disp);
  lid.rotation.x = -0.32;
  g.add(lid);
  g.rotation.set(0.42, -0.32, 0.04);
  g.position.y = -0.18;
  const wrap = new THREE.Group(); wrap.add(g); return wrap;
}

/* ---------- the chain: overlapping bodies on springs ---------- */
const bodies = [];
const view = { hh: 0, hw: 0, narrow: false, cy: 0 };
// phones: a composed cluster instead of the drifting chain. Three tight,
// overlapping rows (4 / 3 / 4) with the biggest marks in the middle; every
// piece stays on screen and only floats a little.
const CLUSTER = {
  keys: [-0.7, 0.5], sos: [-0.23, 0.44], teeth: [0.25, 0.5], laptop: [0.7, 0.42],
  pfc: [-0.52, -0.02], carelon: [0, 0.03], sft: [0.53, -0.03],
  cqap: [-0.72, -0.44], spikes: [-0.25, -0.5], fd: [0.24, -0.45], colony: [0.7, -0.5],
};
const CLUSTER_H = 1.7; // world units the cluster needs, top to bottom

const loop = { u: 0, clock: 0, len: 1, step: 1, sMin: 0, off: 0, A: new V3(), dir: new V3(), nrm: new V3(), amp: 0 };
function homes() {
  if (view.narrow) {
    bodies.forEach((b, i) => {
      const key = item(i).key, P = PIECES[key];
      const c = CLUSTER[key] || [Math.cos(i * 2.4) * 0.5, Math.sin(i * 2.4) * 0.4];
      b.size = P.s * 0.9; b.r0.set(...P.r); b.z = P.z;
      b.home.set(c[0], view.cy + c[1], b.z);
      if (!b.live) { b.p.copy(b.home); b.r.copy(b.r0); }
    });
    return;
  }
  const fit = Math.min(1.2, Math.max(0.78, view.hw / 2.5));
  const { hw, hh } = view;
  const A = new V3(-0.86 * hw, 0.52 * hh, 0), B = new V3(0.82 * hw, -0.5 * hh, 0);
  loop.A.copy(A); loop.dir.subVectors(B, A).normalize(); loop.nrm.set(-loop.dir.y, loop.dir.x, 0);
  loop.amp = 0.035 * hh;
  let acc = 0, max = 0;
  bodies.forEach((b, i) => {
    const P = PIECES[item(i).key];
    b.size = P.s * fit; b.r0.set(...P.r); b.z = P.z; max = Math.max(max, b.size);
    if (i) acc += (bodies[i - 1].size + b.size) / 2 * TIGHT;
    b.s0 = acc;
  });
  const chain = acc + (bodies[bodies.length - 1].size + bodies[0].size) / 2 * TIGHT;
  // where the path leaves the screen, with room for a whole piece beyond each edge
  const m = max * 0.75 + loop.amp, d = loop.dir;
  const xs = [(-hw - m - A.x) / d.x, (hw + m - A.x) / d.x].sort((a, b) => a - b);
  const ys = [(-hh - m - A.y) / d.y, (hh + m - A.y) / d.y].sort((a, b) => a - b);
  loop.sMin = Math.max(xs[0], ys[0]);
  const span = Math.min(xs[1], ys[1]) - loop.sMin;
  loop.len = Math.max(chain, span);
  loop.step = chain / bodies.length;
  loop.off = (span - chain) / 2; // start with the chain centered on screen
  place(true);
}
// position every home for the current drift offset; a piece that wraps from
// the top-left exit to the bottom-right entry is moved there while off screen
function place(snap = false) {
  const { len, sMin, off, A, dir, nrm, amp } = loop;
  bodies.forEach((b, i) => {
    const s = ((((b.s0 - loop.u + off) % len) + len) % len) + sMin;
    const wrapped = b.sNow !== undefined && s - b.sNow > len / 2;
    b.sNow = s;
    const side = i % 2 ? 1 : -1;
    b.home.set(A.x + dir.x * s + nrm.x * amp * side, A.y + dir.y * s + nrm.y * amp * side, b.z);
    if (snap || wrapped) { if (wrapped || !b.live) { b.p.copy(b.home); b.v.set(0, 0, 0); b.r.copy(b.r0); b.w.set(0, 0, 0); } }
  });
}
function layout() {
  const w = host.clientWidth, h = host.clientHeight;
  view.narrow = w < 820;
  camera.aspect = w / h;
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  // phones: the cluster fills the band between the nav and the headline. The
  // camera is set from the width (so pieces fill it), pulled back only if the
  // band is too short for the whole cluster.
  let top = 0, bot = h;
  if (view.narrow) {
    const h1 = host.parentElement?.querySelector('h1');
    top = Math.min(88, h * 0.16);
    bot = h1 ? h1.parentElement.offsetTop + h1.offsetTop - 14 : h * 0.72;
    const band = Math.max(120, bot - top);
    camera.position.z = Math.min(14, Math.max(1.06 / (tan * camera.aspect), CLUSTER_H * h / (2 * tan * band)));
  } else camera.position.z = 6.5;
  renderer.setSize(w, h, false);
  camera.updateProjectionMatrix();
  view.hh = camera.position.z * tan;
  view.hw = view.hh * camera.aspect;
  view.cy = view.narrow ? view.hh - ((top + bot) / 2) * (2 * view.hh / h) : 0;
  // the tonal wordmark sits right behind the cluster
  if (wordmark) wordmark.style.top = view.narrow ? `${(top + bot) / 2}px` : '';
  homes();
}

const ptr = { x: 0, y: 0, vx: 0, vy: 0, on: false, last: -1e9, t: 0 };
let drag = null, hover = -1;
const DT = 1 / 120;
function step(time) {
  const n = bodies.length;
  for (let i = 0; i < n; i++) {
    const b = bodies[i];
    if (!b.live) continue;
    const fa = reduce ? 0 : view.narrow ? 1 : 0;
    const fl = reduce ? 0 : (view.narrow ? 0.03 : 0.018) * Math.sin(time * 0.7 + i * 1.7);
    const hx = b.home.x + fa * 0.022 * Math.sin(time * 0.45 + i * 2.3), hy = b.home.y + fl, hz = b.home.z + (i === hover ? 0.38 : 0);
    const f = new V3((hx - b.p.x) * 16, (hy - b.p.y) * 16, (hz - b.p.z) * 16);
    // neighbours pull on each other
    for (let j of [i - 1, i + 1]) {
      if (view.narrow || j < 0 || j >= n || !bodies[j].live) continue;
      const o = bodies[j], rest = b.home.distanceTo(o.home), d = b.p.distanceTo(o.p) || 1e-6;
      if (rest > (b.size + o.size) * 1.5) continue;
      f.addScaledVector(new V3().subVectors(o.p, b.p), 22 * (d - rest) / d);
    }
    if (drag && drag.i === i) { f.set((drag.tx - b.p.x) * 140, (drag.ty - b.p.y) * 140, (drag.tz + 0.3 - b.p.z) * 60); }
    if (ptr.on && !drag) {
      const dx = b.p.x - ptr.x, dy = b.p.y - ptr.y, d = Math.hypot(dx, dy), R = b.size * 0.62;
      if (d < R) {
        const k = 1 - d / R;
        f.x += ptr.vx * k * 7; f.y += ptr.vy * k * 7;
        b.w.y += ptr.vx * k * 0.08; b.w.x -= ptr.vy * k * 0.08; b.w.z += (dx * ptr.vy - dy * ptr.vx) * k * 0.05;
      }
    }
    const landing = time - b.liveAt < 1.6;
    const damp = drag && drag.i === i ? 12 : landing ? 1.9 : 4.2;
    b.v.addScaledVector(f, DT).multiplyScalar(1 - damp * DT);
    b.p.addScaledVector(b.v, DT);
    // rotation springs back to its resting pose, with a hover tilt toward the cursor
    const tilt = i === hover ? new V3(-(ptr.y - b.p.y) * 0.5, (ptr.x - b.p.x) * 0.5, 0) : new V3();
    for (const ax of ['x', 'y', 'z']) {
      const target = b.r0[ax] + tilt[ax] + (ax === 'z' ? fa * 0.05 * Math.sin(time * 0.5 + i * 1.3) : 0);
      b.w[ax] += ((target - b.r[ax]) * 11 - b.w[ax] * 2.6) * DT;
      b.r[ax] += b.w[ax] * DT;
    }
  }
  ptr.vx *= 0.82; ptr.vy *= 0.82;
}
function sync(t, dt) {
  bodies.forEach((b, i) => {
    b.g.position.copy(b.p);
    b.g.rotation.set(b.r.x, b.r.y, b.r.z);
    b.s += ((i === hover ? 1.06 : 1) - b.s) * 0.16;
    b.g.scale.setScalar(b.size * b.s);
    // per-piece hover animation (jaw, keys, mug); held still for reduced motion
    if (b.g.userData.anim && !reduce) {
      b.hv += ((i === hover && !drag ? 1 : 0) - b.hv) * Math.min(1, dt * 7);
      b.g.userData.anim(t, b.hv, dt);
    }
  });
}

/* ---------- interaction ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new V3(0, 0, 1), 0), hit = new V3();
const canvas = renderer.domElement;
function toWorld(e, z = 0) {
  const r = canvas.getBoundingClientRect();
  ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); plane.constant = -z;
  return ray.ray.intersectPlane(plane, hit) ? hit.clone() : null;
}
function pick() {
  const hits = ray.intersectObjects(bodies.map(b => b.g), true);
  if (!hits.length) return -1;
  let o = hits[0].object; while (o && o.userData.i === undefined) o = o.parent;
  return o ? o.userData.i : -1;
}
const wm = wordmark;
canvas.addEventListener('pointermove', e => {
  const w = toWorld(e); if (!w) return;
  const now = performance.now(), dt = Math.max(8, now - (ptr.t || now - 16)) / 1000;
  if (ptr.on) { ptr.vx = ptr.vx * 0.5 + (w.x - ptr.x) / dt * 0.5; ptr.vy = ptr.vy * 0.5 + (w.y - ptr.y) / dt * 0.5; }
  ptr.x = w.x; ptr.y = w.y; ptr.t = now; ptr.on = true; ptr.last = now;
  if (!reduce && wm) wm.style.transform = `translate(${-(e.clientX / innerWidth - 0.5) * 14}px,${-(e.clientY / innerHeight - 0.5) * 10}px)`;
  if (drag) {
    const wz = toWorld(e, drag.tz); if (wz) { drag.tx = wz.x; drag.ty = wz.y; }
    drag.moved += Math.hypot(e.movementX || 0, e.movementY || 0); label.classList.remove('on'); return;
  }
  hover = pick();
  canvas.style.cursor = hover >= 0 && item(hover).href ? 'pointer' : hover >= 0 ? 'grab' : 'default';
  if (hover >= 0) { label.firstChild.textContent = item(hover).name; label.lastChild.textContent = item(hover).meta; label.style.transform = `translate(${e.clientX + 18}px,${e.clientY + 14}px)`; label.classList.add('on'); }
  else label.classList.remove('on');
});
host.addEventListener('hero:focus', e => { hover = e.detail; if (hover >= 0 && bodies[hover]) bodies[hover].w.y += 3; }, { signal });
canvas.addEventListener('pointerleave', () => { ptr.on = false; hover = -1; label.classList.remove('on'); });
canvas.addEventListener('pointerdown', e => {
  toWorld(e); const i = pick(); if (i < 0) return;
  const b = bodies[i], w = toWorld(e, b.home.z); if (!w) return;
  drag = { i, tx: w.x, ty: w.y, tz: b.home.z, moved: 0, t: performance.now() };
  canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
});
const release = open => {
  if (!drag) return;
  const d = drag; drag = null; canvas.style.cursor = 'default';
  if (open && d.moved < 6 && performance.now() - d.t < 600) onOpen(d.i % PROJ.length);
};
canvas.addEventListener('pointerup', () => release(true));
canvas.addEventListener('pointercancel', () => release(false));

/* ---------- boot ---------- */
(async () => {
  await document.fonts.load(`500 40px ${fontDisplay}`).catch(() => {});
  if (!alive) return;
  
  Array.from({ length: PROJ.length * COPIES }, (_, i) => item(i)).forEach((p, i) => {
    const L = LOGOS[p.key] && Object.assign(LOGOS[p.key], { smooth: p.key === 'carelon' ? 4 : 1 });
    const g = p.key === 'keys' ? keysObject() : p.key === 'laptop' ? laptopObject() : p.key === 'colony' ? mugObject()
      : p.key === 'cqap' ? checkObject()
      : logoObject(L, {
        colony: { metal: 0.9, rough: 0.34, env: 1.1, rim: 0xb9b6ae, depth: 1.25 },
        sft: { coat: 0.5, rough: 0.48, rim: 0xd2a65a, depth: 0.8 },
        spikes: { rough: 0.8, depth: 0.3, bend: 0.28, flat: true, env: 0.15 },
        sos: { coat: 0, rough: 0.62, env: 0.35, depth: 0.5 },
        teeth: { coat: 0.4, rough: 0.4, depth: 0.8, jaw: true },
        carelon: { coat: 0.6, rough: 0.4 },
        pfc: { rough: 0.85, env: 0.2 },
        fd: { coat: 0.4, rough: 0.5, depth: 0.9 },
      }[p.key]);
    g.userData.i = i; scene.add(g);
    const r0 = new V3();
    bodies.push({ g, size: p.size, home: new V3(), p: new V3(), v: new V3(), r: r0.clone(), r0, w: new V3(), s: 1, hv: 0, live: false, liveAt: -9 });
  });
  layout();
  bodies.forEach((b, i) => {
    b.p.copy(b.home); b.r.copy(b.r0);
    if (!reduce) { b.p.y = view.hh + b.size * 0.8; b.r.set(b.r0.x + 0.6, b.r0.y - 0.9, b.r0.z + (i % 2 ? 0.5 : -0.5)); }
  });
  addEventListener('resize', layout, { signal });
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const d = scrollY - lastY; lastY = scrollY; if (reduce) return;
    bodies.forEach((b, i) => { b.w.z += d * 0.0016 * (i % 2 ? 1 : -1); b.w.x += d * 0.0012; b.v.y += d * 0.002; });
  }, { passive: true, signal });
  onReady?.();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '120px' });
  io.observe(host); signal.addEventListener('abort', () => io.disconnect());
  const t0 = performance.now(); let acc = 0, prev = t0;
  const frame = now => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    if (!visible || document.hidden) return;
    bodies.forEach((b, i) => { if (!b.live && (reduce || now - t0 > 300 + i * 95)) { b.live = true; b.liveAt = reduce ? -9 : now / 1000; } });
    if (!reduce && !view.narrow && hover < 0 && !drag && now - t0 > 1700 + bodies.length * 95) {
      loop.clock += dt;
      const k = Math.floor(loop.clock / (MOVE + HOLD)), ph = loop.clock - k * (MOVE + HOLD);
      loop.u = (k + (ph < MOVE ? easeIO(ph / MOVE) : 1)) * loop.step;
      place();
    }
    acc += dt; while (acc >= DT) { step(now / 1000); acc -= DT; }
    sync(now / 1000, dt); renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);
})();

return () => {
  alive = false; ac.abort(); cancelAnimationFrame(raf);
  scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => { m.map?.dispose(); m.dispose(); }); } });
  pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
};
}

