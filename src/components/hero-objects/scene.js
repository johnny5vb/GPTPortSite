/**
 * The home hero's pile of 3D client pieces around John's portrait card.
 * Each piece is built procedurally or extruded from a traced mark
 * (public/hero/logos-*.json) and sits on a spring at its slot on the stage
 * (stage.mjs): a few tucked behind the card, the rest laid over it, with the CC
 * sticker and two tags (card.js). The pile floats gently; hover lifts a piece
 * (a piece behind the card comes in front), and the dentures chatter, the keys
 * jangle and the Colony mug rocks, sloshes and splashes. Reduced motion keeps
 * everything still. Mounted and torn down by HeroObjectsClient.tsx.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FRAME, CARD, SLOTS, FRONT_ORDER, TAGS, Z, zFor, unitsPerStage, stageToWorld } from './stage.mjs';
import { portraitCard, markSticker, tagObject } from './card.js';

export function mountHeroScene({ host, label, items, logos: LOGOS, assets, onOpen, fontDisplay, onReady, onLost, onFail, entrance = () => true, held = () => false, poster = /** @type {string | null} */ (null) }) {
const ac = new AbortController(), signal = ac.signal;
let raf = 0, alive = true, visible = true, onScreen = false, lost = false;
// The pieces' outlines (data-rects) feed the browser checks only; measuring
// every vertex is too costly to run for visitors.
const forChecks = navigator.webdriver === true || new URLSearchParams(location.search).has('rects');
const V3 = THREE.Vector3;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const PROJ = items;
// each piece's resting tilt (x, y, z in radians), before its slot's turn
const PIECES = {
  laptop:  { r: [0.06, 0.28, -0.06] },
  keys:    { r: [0.1, -0.35, 0.3] },
  pfc:     { r: [0.18, 0.3, -0.12] },
  carelon: { r: [0.14, -0.34, 0.1] },
  cqap:    { r: [0.22, -0.4, 0.08] },
  sos:     { r: [0.1, 0.3, -0.36] },
  sft:     { r: [-0.08, -0.22, 0.14] },
  teeth:   { r: [0.08, -0.28, 0.04] },
  fd:      { r: [-0.1, 0.32, -0.12] },
  colony:  { r: [0.04, 0.2, -0.06] },
  mark:    { r: [0.05, -0.12, 0] },
};
const CAM_Z = 6.5;

/* ---------- renderer ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
catch { onFail?.(); return () => {}; }
// If the browser drops the GL context (phones do this to background tabs),
// stop and hand back to the still poster rather than leave an empty or dim stage.
renderer.domElement.addEventListener('webglcontextlost', () => {
  lost = true; cancelAnimationFrame(raf);
  renderer.domElement.style.visibility = 'hidden';
  label.classList.remove('on');
  onLost?.();
}, { signal });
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
camera.position.set(0, 0, CAM_Z);
// Lighting for the Carbon ground: a soft sky wash with a dark ground bounce,
// one warm key set high and nearly frontal so each piece drops a short shadow
// straight down onto the card or the page, and a quiet fill from the right.
// The page plane takes a black shadow, as the mockup's drop shadows do.
scene.add(new THREE.HemisphereLight(0xfffaf2, 0x202524, 0.7));
const keyL = new THREE.DirectionalLight(0xfff4e6, 1.25);
keyL.position.set(-0.3, 2.6, 8);
keyL.castShadow = true;
keyL.shadow.mapSize.set(1024, 1024);
Object.assign(keyL.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 1, far: 20 });
keyL.shadow.radius = 8; keyL.shadow.bias = -0.0006; keyL.shadow.normalBias = 0.01;
scene.add(keyL, keyL.target);
const fill = new THREE.DirectionalLight(0xfff1e2, 0.4); fill.position.set(3, 0.5, 4); scene.add(fill);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.35, color: 0x000000 }));
wall.position.z = Z.wall; wall.receiveShadow = true; scene.add(wall);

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

/* ---------- pictures the pieces wear ---------- */
// Every picture a piece wears (logo faces, the mug's label, the key tag) is
// counted here, and the warm-up waits for them all: one that arrived after it
// would be uploaded mid-drop (a stall) and its piece would land blank first.
const texLoader = new THREE.TextureLoader();
const pictures = [];
const picture = url => {
  let done; pictures.push(new Promise(r => { done = r; }));
  return texLoader.load(url, done, undefined, done);
};

/* ---------- traced client marks, built as layered solids ---------- */
function logoObject(L, o = {}) {
  const g = new THREE.Group();
  const tex = picture(L.tex); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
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
  const im = new Image();
  pictures.push(new Promise(done => {
    im.onload = () => { const H = 820, W = H * im.width / im.height; x.drawImage(im, 1500 - W / 2, 90, W, H); tex.needsUpdate = true; done(); };
    im.onerror = done;
  }));
  im.src = assets.colonyLogo;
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
  const tex = picture(assets.frpLogo); tex.colorSpace = THREE.SRGBColorSpace;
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

/* ---------- the pile: bodies on springs, each homed to its stage slot ---------- */
const bodies = [];
// view.hw / view.hh: half the stage frame's width and height in world units
// at z 0. The frame is fitted inside the canvas without stretching (the
// canvas is normally cut to the frame's shape, so it fills it exactly).
const view = { hw: 1, hh: 1, camZ: CAM_Z, cw: 1, ch: 1 };
const CARD_ROT = -CARD.rot * Math.PI / 180;
let card = null, cardSize = 1;
const tags = [];
const _v = new V3(), _q = new THREE.Quaternion(), _qz = new THREE.Quaternion(), _e = new THREE.Euler(), Z_AXIS = new V3(0, 0, 1);

// The extent of a group's visible meshes: in world x/y when `cam` is omitted,
// else projected through the camera to stage units.
function extent(root, cam) {
  root.updateMatrixWorld(true);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  root.traverseVisible(o => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      let x = _v.x, y = _v.y;
      if (cam) {
        _v.project(cam);
        const fx = _v.x * view.cw / view.hw, fy = _v.y * view.ch / view.hh;
        x = FRAME.x0 + (fx + 1) / 2 * FRAME.w; y = FRAME.y0 + (1 - fy) / 2 * FRAME.h;
      }
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  });
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// Rest pose: the piece's own resting tilt, then the slot's turn about the
// screen axis (CSS degrees are clockwise; three.js z turns counterclockwise).
function restPose(key, slot) {
  _e.set(...(PIECES[key]?.r || [0, 0, 0]));
  _q.setFromEuler(_e);
  _qz.setFromAxisAngle(Z_AXIS, -slot.rot * Math.PI / 180);
  return new THREE.Euler().setFromQuaternion(_qz.multiply(_q));
}

// Measure each piece once, at scale 1 in its resting tilt without the slot
// turn: its width and height on screen and the offset of its center.
function measure(b) {
  b.g.position.set(0, 0, 0); b.g.scale.setScalar(1);
  b.g.rotation.set(...(PIECES[b.key]?.r || [0, 0, 0]));
  const e = extent(b.g);
  b.box = { w: e.w, h: e.h, cx: e.x + e.w / 2, cy: e.y + e.h / 2 };
}

function homes() {
  for (const b of bodies) {
    const s = SLOTS[b.key], z = zFor(b.key), k = unitsPerStage(z, view);
    b.size = s.w * k / b.box.w;
    b.r0.copy(restPose(b.key, s));
    // the slot is the CSS box before its turn; it turns about its center
    const c = stageToWorld(s.x + s.w / 2, s.y + s.w * b.box.h / b.box.w / 2, z, view);
    _v.set(b.box.cx, b.box.cy, 0).multiplyScalar(b.size).applyAxisAngle(Z_AXIS, -s.rot * Math.PI / 180);
    b.home.set(c.x - _v.x, c.y - _v.y, z);
    b.k = k;
    // A piece still waiting to drop stays above the stage's top edge, straight
    // over its slot and turned a little, through any resize. hs is its height
    // and fall how far its center drops, both in stage units.
    b.hs = s.w * b.box.h / b.box.w;
    b.fall = b.drops ? s.y + b.hs / 2 - (FRAME.y0 - b.hs * 0.75) : 0;
    if (!b.live) {
      b.p.copy(b.home); b.p.y += b.fall * k; b.r.copy(b.r0);
      if (b.drops) { b.r.x += 0.6; b.r.y -= 0.9; b.r.z += b.tip; }
    }
  }
  if (card) {
    cardSize = CARD.w * unitsPerStage(Z.card, view);
    const c = stageToWorld(CARD.x + CARD.w / 2, CARD.y + CARD.h / 2, Z.card, view);
    card.position.set(c.x, c.y, Z.card);
    card.rotation.set(0, 0, CARD_ROT);
  }
  for (const t of tags) {
    const z = zFor(t.on.key) + Z.tag, k = unitsPerStage(z, view), W = t.g.userData.stageW;
    t.size = W * k;
    const c = stageToWorld(t.def.x + W / 2, t.def.y + 16, z, view);
    t.home.set(c.x, c.y, z);
    t.g.rotation.set(0, 0, -t.def.rot * Math.PI / 180);
  }
}

function layout() {
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  camera.aspect = w / h;
  camera.position.z = CAM_Z;
  // The screen's density, within a budget of about what a 2x desktop draws
  // (3.4M pixels): a phone's small canvas gets its full 3x, so the card's
  // lettering is as sharp as the still card it replaces.
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio || 1, 1.5), Math.max(2, Math.sqrt(3.4e6 / (w * h)))));
  renderer.setSize(w, h, false);
  camera.updateProjectionMatrix();
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  view.ch = CAM_Z * tan;
  view.cw = view.ch * camera.aspect;
  const fa = FRAME.w / FRAME.h;
  if (camera.aspect > fa) { view.hh = view.ch; view.hw = view.hh * fa; }
  else { view.hw = view.cw; view.hh = view.hw / fa; }
  homes();
  writeRects();
  host.dataset.view = `${w}x${h}`;
}

// Each piece's resting outline in stage units (and the card's and tags'), for
// the hero's browser checks. Measured at the home pose so the float and any
// spring motion in flight don't change it.
function writeRects() {
  if (!forChecks || !bodies.length || !card) return;
  const out = [];
  const at = (g, p, r, s, key) => {
    const keep = [g.position.clone(), g.rotation.clone(), g.scale.clone()];
    g.position.copy(p); g.rotation.copy(r); g.scale.setScalar(s);
    out.push({ key, z: p.z, ...extent(g, camera) });
    g.position.copy(keep[0]); g.rotation.copy(keep[1]); g.scale.copy(keep[2]);
  };
  for (const b of bodies) at(b.g, b.home, b.r0, b.size, b.key);
  at(card, card.position, card.rotation, cardSize, 'card');
  for (const t of tags) at(t.g, t.home, t.g.rotation, t.size, `tag-${t.on.key}`);
  host.dataset.rects = JSON.stringify(out.map(r => ({ key: r.key, z: +r.z.toFixed(3), x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.w.toFixed(1), h: +r.h.toFixed(1) })));
}

const ptr = { x: 0, y: 0, on: false };
let drag = null, hover = -1, clock = 0, settled = false;
const DT = 1 / 120;
// The drop: gravity in stage units per second squared (the laptop, which falls
// farthest, lands in about 0.6 s) and how much speed a bounce keeps.
const GRAVITY = 4700, BOUNCE = 0.38;
// for the checks: how many pieces wait unseen, and how each one enters
const seen = { pieces: 0, hidden: 0, entered: 0, aboveTop: 0, maxSide: 0, bounced: 0, firstAt: 0 };
const note = () => { if (forChecks) host.dataset.entrance = JSON.stringify(seen); };
const still = reduce || !!poster;
function setHover(i) {
  hover = i;
  host.dataset.hover = i >= 0 ? bodies[i].key : '';
}
function step(time) {
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    if (!b.live) continue;
    const k = b.k, behind = SLOTS[b.key].layer === 'behind';
    const fx = still ? 0 : 2 * k * Math.sin(time * 0.45 + i * 2.3);
    const fy = still ? 0 : 4 * k * Math.sin(time * 0.7 + i * 1.7);
    const hz = i === hover ? (behind ? Z.hoverBehind : b.home.z + Z.hoverLift) : b.home.z;
    const held = drag && drag.i === i;
    if (b.falling && !held) {
      // falling straight down onto its slot; each bounce keeps BOUNCE of the
      // speed and knocks it a little askew, until a bounce would be tiny
      const g = GRAVITY * k;
      b.v.set(0, b.v.y - g * DT, 0);
      b.p.set(b.home.x, b.p.y + b.v.y * DT, b.home.z);
      if (b.p.y <= b.home.y && b.v.y < 0) {
        b.p.y = b.home.y;
        const up = -b.v.y * BOUNCE;
        if (up * up / (2 * g) < 2 * k) { b.falling = false; b.v.set(0, 0, 0); b.landedAt = clock; }
        else {
          b.v.y = up;
          const knock = Math.min(1, up / (900 * k));
          b.w.x -= 0.8 * knock; b.w.z += (i % 2 ? 0.6 : -0.6) * knock;
          if (!b.bounces++) { seen.bounced++; note(); }
        }
      }
    } else {
      if (b.falling) { b.falling = false; b.landedAt = clock; } // caught mid-fall
      const f = new V3((b.home.x + fx - b.p.x) * 16, (b.home.y + fy - b.p.y) * 16, (hz - b.p.z) * 16);
      if (held) f.set((drag.tx - b.p.x) * 140, (drag.ty - b.p.y) * 140, (drag.tz + 0.3 - b.p.z) * 60);
      b.v.addScaledVector(f, DT).multiplyScalar(1 - (held ? 12 : 4.2) * DT);
      b.p.addScaledVector(b.v, DT);
    }
    // rotation springs back to its resting pose, with a hover tilt toward the cursor
    const tilt = i === hover && ptr.on ? new V3(-(ptr.y - b.p.y) * 0.5, (ptr.x - b.p.x) * 0.5, 0) : new V3();
    for (const ax of ['x', 'y', 'z']) {
      const target = b.r0[ax] + tilt[ax] + (ax === 'z' && !still ? 0.03 * Math.sin(time * 0.5 + i * 1.3) : 0);
      b.w[ax] += ((target - b.r[ax]) * 11 - b.w[ax] * 2.6) * DT;
      b.r[ax] += b.w[ax] * DT;
    }
  }
}
function sync(t, dt) {
  bodies.forEach((b, i) => {
    b.g.position.copy(b.p);
    b.g.rotation.set(b.r.x, b.r.y, b.r.z);
    b.s += ((i === hover ? 1.06 : 1) - b.s) * 0.16;
    b.g.scale.setScalar(b.size * b.s);
    // per-piece hover animation (jaw, keys, mug); held still for reduced motion
    if (b.g.userData.anim && !still) {
      b.hv += ((i === hover && !drag ? 1 : 0) - b.hv) * Math.min(1, dt * 7);
      b.g.userData.anim(t, b.hv, dt);
    }
  });
  // a tag rides along with the piece it hangs from
  for (const tg of tags) {
    const b = tg.on;
    tg.g.visible = b.g.visible;
    tg.g.position.set(tg.home.x + b.p.x - b.home.x, tg.home.y + b.p.y - b.home.y, tg.home.z + b.p.z - b.home.z);
    tg.g.scale.setScalar(tg.size);
  }
  // the card holds still (it matches the still shown before the scene)
  if (card) card.scale.setScalar(cardSize);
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
// The nearest thing under the pointer: a piece (or the tag hanging from it)
// gives its index; the card and the sticker cover what is behind them.
function pick() {
  const targets = [...bodies.filter(b => b.live).map(b => b.g), ...tags.filter(t => t.on.live).map(t => t.g)];
  if (card) targets.push(card);
  const hits = ray.intersectObjects(targets, true);
  if (!hits.length) return -1;
  let o = hits[0].object; while (o && o.userData.i === undefined && !o.userData.block) o = o.parent;
  return o && !o.userData.block ? o.userData.i : -1;
}
const itemOf = i => PROJ[bodies[i].item];
// The label beside the cursor (or the keyboard-focused piece), kept on screen.
function showLabel(i, x, y) {
  label.firstChild.textContent = itemOf(i).name; label.lastChild.textContent = itemOf(i).meta;
  const w = label.offsetWidth, h = label.offsetHeight;
  const lx = Math.min(x + 18, innerWidth - w - 8), ly = Math.min(y + 14, innerHeight - h - 8);
  label.style.transform = `translate(${Math.max(8, lx)}px,${Math.max(8, ly)}px)`; label.classList.add('on');
}
// A piece whose hidden link has keyboard focus; the label follows it each frame.
let kbd = -1;
const _lp = new V3();
function followKeyboard() {
  if (lost || kbd < 0 || (ptr.on && hover >= 0 && hover !== kbd)) return;
  const r = canvas.getBoundingClientRect();
  bodies[kbd].g.getWorldPosition(_lp).project(camera);
  const x = r.left + (_lp.x + 1) / 2 * r.width, y = r.top + (1 - _lp.y) / 2 * r.height;
  // the piece has left the screen: don't leave its label floating over the page
  if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { label.classList.remove('on'); return; }
  showLabel(kbd, x, y);
}
canvas.addEventListener('pointermove', e => {
  const w = toWorld(e); if (!w) return;
  ptr.x = w.x; ptr.y = w.y; ptr.on = true;
  if (drag) {
    const wz = toWorld(e, drag.tz); if (wz) { drag.tx = wz.x; drag.ty = wz.y; }
    drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0)); label.classList.remove('on'); return;
  }
  setHover(pick());
  canvas.style.cursor = hover >= 0 && itemOf(hover).href ? 'pointer' : 'default';
  if (hover >= 0) showLabel(hover, e.clientX, e.clientY);
  else if (kbd < 0) label.classList.remove('on');
}, { signal });
host.addEventListener('hero:focus', e => {
  // detail is the item index, or -1 when focus leaves the links
  let i = e.detail < 0 ? -1 : bodies.findIndex(b => !b.deco && b.item === e.detail);
  if (i >= 0 && !bodies[i].live) i = -1;
  setHover(i);
  kbd = i;
  if (i >= 0) { if (!still) bodies[i].w.y += 3; followKeyboard(); }
  else label.classList.remove('on');
}, { signal });
canvas.addEventListener('pointerleave', () => { ptr.on = false; setHover(-1); label.classList.remove('on'); }, { signal });
canvas.addEventListener('pointerdown', e => {
  toWorld(e); const i = pick(); if (i < 0) return;
  const b = bodies[i], w = toWorld(e, b.home.z); if (!w) return;
  // a tap may wobble a little (more for a finger); farther than that is a drag
  drag = { i, tx: w.x, ty: w.y, tz: b.home.z, x0: e.clientX, y0: e.clientY, far: 0, slop: e.pointerType === 'touch' ? 12 : 6, t: e.timeStamp };
  canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
}, { signal });
const release = open => {
  if (!drag) return;
  const d = drag; drag = null; canvas.style.cursor = 'default';
  // timed by the events' own stamps, so a busy main thread can't stretch a tap
  if (open && d.far < d.slop && (d.up ?? d.t) - d.t < 600) onOpen(bodies[d.i].item);
};
canvas.addEventListener('pointerup', e => {
  if (drag) { drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0)); drag.up = e.timeStamp; }
  release(true);
}, { signal });
canvas.addEventListener('pointercancel', () => release(false), { signal });

// Pieces tucked behind the card sit in its shade: a little dimmer and less
// saturated, as in the mockup. Materials are cloned first since pieces share them.
function shade(g) {
  const hsl = {};
  g.traverse(o => {
    if (!o.isMesh) return;
    o.material = [].concat(o.material).map(m => {
      const c = m.clone();
      if (c.color) { c.color.getHSL(hsl); c.color.setHSL(hsl.h, hsl.s * 0.85, hsl.l * 0.8); }
      if ('envMapIntensity' in c) c.envMapIntensity *= 0.8;
      return c;
    });
    if (o.material.length === 1) o.material = o.material[0];
  });
}

/* ---------- boot ---------- */
(async () => {
  const [, cardG, markG] = await Promise.all([
    document.fonts.load(`600 40px ${fontDisplay}`).catch(() => {}), // the tags are drawn at 600
    portraitCard({ url: assets.portrait, fontDisplay, name: 'John Carman', role: 'Creative Director, Virginia Beach', w: CARD.w, h: CARD.h }),
    markSticker({ url: assets.mark }),
  ]);
  if (!alive) return;

  card = cardG; card.userData.block = true; scene.add(card);
  PROJ.forEach((p, item) => {
    if (!SLOTS[p.key]) return; // a piece with no slot in the pile is left out
    const L = LOGOS[p.key] && Object.assign(LOGOS[p.key], { smooth: p.key === 'carelon' ? 4 : 1 });
    const g = p.key === 'keys' ? keysObject() : p.key === 'laptop' ? laptopObject() : p.key === 'colony' ? mugObject()
      : p.key === 'cqap' ? checkObject()
      : logoObject(L, {
        sft: { coat: 0.5, rough: 0.48, rim: 0xd2a65a, depth: 0.8 },
        sos: { coat: 0, rough: 0.62, env: 0.35, depth: 0.5 },
        teeth: { coat: 0.4, rough: 0.4, depth: 0.8, jaw: true },
        carelon: { coat: 0.6, rough: 0.4 },
        pfc: { rough: 0.85, env: 0.2 },
        fd: { coat: 0.4, rough: 0.5, depth: 0.9 },
      }[p.key]);
    bodies.push({ key: p.key, item, g });
  });
  markG.userData.block = true;
  bodies.push({ key: 'mark', item: null, g: markG, deco: true });
  bodies.forEach((b, i) => {
    Object.assign(b, { home: new V3(), p: new V3(), v: new V3(), r: new THREE.Euler(), r0: new THREE.Euler(), w: new V3(), s: 1, hv: 0, live: false, liveAt: -9, size: 1, k: 1 });
    if (!b.deco) b.g.userData.i = i;
    measure(b);
    if (SLOTS[b.key].layer === 'behind') shade(b.g);
    scene.add(b.g);
  });
  for (const def of TAGS) {
    const on = bodies.find(b => b.key === def.on); if (!on) continue;
    const g = tagObject({ text: def.text, tone: def.tone, fontDisplay });
    g.userData.i = bodies.indexOf(on);
    // drawn over its piece: parts of a tilted piece (the laptop's base) come
    // nearer the camera than the tag, which would otherwise hide it
    g.traverse(o => { if (o.isMesh) { o.renderOrder = 10; [].concat(o.material).forEach(m => { m.depthTest = false; m.depthWrite = false; }); } });
    scene.add(g);
    tags.push({ def, on, g, home: new V3(), size: 1 });
  }
  // entrance order: the pieces behind the card first, then the front from the bottom up
  const order = [...bodies].sort((a, b) => (SLOTS[a.key].layer === 'behind' ? -1 : FRONT_ORDER.indexOf(a.key)) - (SLOTS[b.key].layer === 'behind' ? -1 : FRONT_ORDER.indexOf(b.key)));
  order.forEach((b, n) => { b.delay = 0.15 + n * 0.09; });
  const lastLive = Math.max(...bodies.map(b => b.delay));
  layout();
  // Entrance: each piece waits out of sight above the stage's top edge, then
  // drops onto its slot, bounces and settles: behind pieces first, then the
  // front from the bottom up. The still poster (?poster=card) is the card alone.
  bodies.forEach((b, i) => {
    if (poster === 'card') b.g.visible = false;
    if (still) return;
    b.drops = true; b.tip = i % 2 ? 0.5 : -0.5;
    b.g.visible = false;
  });
  layout();
  const ro = new ResizeObserver(() => layout());
  ro.observe(host); signal.addEventListener('abort', () => ro.disconnect());
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) label.classList.remove('on'); }, { rootMargin: '120px' });
  io.observe(host); signal.addEventListener('abort', () => io.disconnect());
  // Frames are drawn from 120px out, so the float is ready as the pile scrolls
  // in, but the entrance waits for the hero to be in the window itself: a page
  // opened at #work has the hero just above the window, inside that margin,
  // and would otherwise play the entrance out of sight. With the -1px margin a
  // hero whose edge only touches the window's edge counts as off screen.
  const seenIo = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { rootMargin: '-1px 0px' });
  seenIo.observe(host); signal.addEventListener('abort', () => seenIo.disconnect());

  // checks only: what the GPU holds when the drop starts and once it settles
  const gpu = () => ({ programs: renderer.info.programs?.length ?? 0, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries });
  const gpuSeen = {};
  const noteGpu = (when) => { if (forChecks) { gpuSeen[when] = gpu(); host.dataset.gpu = JSON.stringify(gpuSeen); } };
  const markSettled = () => {
    settled = true;
    noteGpu('settled');
    delete host.dataset.drop;
    host.dataset.settledAt = String(Math.round(performance.now()));
    host.dataset.settled = '1';
    writeRects();
  };
  // Warm up: draw everything once while the live layer is still hidden, so the
  // GPU builds every shader and uploads every texture and shape now. Left to
  // the frame a piece first shows, that work stalled the drop once per piece
  // and each piece popped in partway down. Then draw the real first frame.
  await Promise.all(pictures);
  if (!alive) return;
  await renderer.compileAsync(scene, camera).catch(() => {});
  if (!alive) return;
  // The warm-up draws into one pixel: the GPU still builds and uploads it all,
  // but rasterizes next to nothing. Reading that pixel back waits for the GPU
  // to finish, so the pause falls here, while the card is still, and not in
  // the drop.
  const was = [], vp = renderer.getViewport(new THREE.Vector4());
  scene.traverse(o => { if (o.isLight) return; was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
  renderer.setViewport(0, 0, 1, 1);
  renderer.render(scene, camera);
  const gl = renderer.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  renderer.setViewport(vp);
  was.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; });
  renderer.render(scene, camera);

  // The entrance plays unless motion is reduced, this is the poster, or the
  // page already showed the still pile (then the scene takes over settled).
  const plays = !still && entrance();
  if (!plays) {
    bodies.forEach(b => { b.live = true; b.drops = false; b.g.visible = poster !== 'card'; b.p.copy(b.home); b.r.copy(b.r0); });
  }
  seen.pieces = bodies.length; seen.hidden = bodies.filter(b => !b.g.visible).length;
  note();
  // while pieces fall, the canvas's top band fades to clear (globals.css), so
  // they slide out from under the nav instead of appearing sliced at its edge
  if (plays) host.dataset.drop = '1';
  host.dataset.readyAt = String(Math.round(performance.now()));
  host.dataset.ready = '1';
  host.dataset.settled = '0';
  if (!plays) markSettled();
  onReady?.();

  let acc = 0, prev = performance.now(), drawn = false, clockMin = Infinity;
  const frame = now => {
    raf = requestAnimationFrame(frame);
    // never backwards: a frame stamped before the scene finished building
    // (slow phones) would otherwise start the clock negative
    const dt = Math.max(0, Math.min(0.05, (now - prev) / 1000)); prev = now;
    if (!visible || document.hidden) return;
    // the entrance clock only runs while the hero is in the window, and not
    // while the page holds it (the portrait card is still dropping into place)
    if ((settled || onScreen) && !held()) clock += dt;
    if (forChecks && !(clock >= clockMin)) { clockMin = clock; host.dataset.clockMin = clock.toFixed(3); }
    if (!settled) {
      bodies.forEach(b => {
        if (b.live || clock < b.delay) return;
        b.live = true; b.liveAt = clock; b.g.visible = true;
        if (!seen.firstAt) seen.firstAt = Math.round(performance.now());
        b.falling = !!b.drops; b.bounces = 0; b.v.set(0, 0, 0);
        // where it starts, measured now: its center (stage units) and any sideways offset
        const top = SLOTS[b.key].y + b.hs / 2 - (b.p.y - b.home.y) / b.k;
        seen.entered++; if (top < FRAME.y0) seen.aboveTop++;
        seen.maxSide = Math.max(seen.maxSide, Math.round(Math.abs(b.p.x - b.home.x) / b.k)); note();
      });
      // the last piece is below the faded band: lift the fade
      if (host.dataset.drop === '1' && clock >= lastLive + 0.3) host.dataset.drop = 'out';
      // settled once every piece has landed and its wobble has had half a second
      const landed = bodies.every(b => b.live && !b.falling);
      if ((landed && clock >= Math.max(...bodies.map(b => b.landedAt ?? 0)) + 0.5) || clock >= lastLive + 4) markSettled();
    }
    acc += dt; while (acc >= DT) { step(now / 1000); acc -= DT; }
    sync(now / 1000, dt); renderer.render(scene, camera);
    if (!gpuSeen.ready) noteGpu('ready');
    followKeyboard();
    if (poster && !drawn) { drawn = true; requestAnimationFrame(() => { host.dataset.poster = 'ready'; }); }
  };
  raf = requestAnimationFrame(frame);
})().catch(() => onFail?.());

return () => {
  alive = false; ac.abort(); cancelAnimationFrame(raf);
  scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => { m.map?.dispose(); m.dispose(); }); } });
  pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
};
}
