/**
 * The flat pieces of the portrait hero: the portrait card at the center, the
 * CC sticker and the two acrylic tags. Each is a thin solid with its face
 * drawn on a canvas, built at unit width (1 world unit across at scale 1) so
 * scene.js sizes it from the stage like every other piece.
 */
import * as THREE from 'three';

const CHALK = '#f5f4ef';
const CHALK_SHADE = '#e3ded2';
const CARBON = '#202524';
const SEAFOAM = '#3b9a7e';
// The hero's lights add up to more than 1 on a face turned to the camera, so a
// flat brand color prints about 1.8x too bright in linear light. Faces that
// must read as true Seafoam (the sticker, the tags) are scaled back by this.
const TRUE_COLOR = new THREE.Color().setScalar(0.56);

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/** A thin slab whose front face shows `face` stretched over its w by h box. */
function slab(shape, w, h, depth, face, edge) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 24,
    UVGenerator: {
      generateTopUV: (g, v, a, b, c) =>
        [a, b, c].map((i) => new THREE.Vector2(v[i * 3] / w + 0.5, v[i * 3 + 1] / h + 0.5)),
      generateSideWallUV: () => [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()],
    },
  });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geo, [face, edge]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function texture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const loadImage = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });

const fontsReady = (family, weights) =>
  Promise.all(weights.map((wt) => document.fonts.load(`${wt} 40px ${family}`))).catch(() => {});

/**
 * The portrait card: a Chalk card with the engraved portrait over its top 84%
 * (cropped like CSS object-fit: cover, object-position 50% 8%) and the name
 * and role at the bottom left. The engraving is turned to true grayscale and
 * its cream paper lifted to white before it is multiplied onto the card, so
 * the ink reads neutral black with no sepia cast. `w` and `h` are the card's
 * size in stage units; the caption is drawn only once Newsreader has loaded.
 */
export async function portraitCard({ url, fontDisplay, name, role, w, h }) {
  const [img] = await Promise.all([loadImage(url), fontsReady(fontDisplay, [600, 500])]);
  const TW = 800, TH = Math.round((TW * h) / w), px = TW / w; // canvas px per stage unit
  const c = document.createElement('canvas');
  c.width = TW; c.height = TH;
  const ctx = c.getContext('2d');
  ctx.fillStyle = CHALK;
  ctx.fillRect(0, 0, TW, TH);

  const RH = Math.round(TH * 0.84);
  const sc = Math.max(TW / img.width, RH / img.height);
  const dw = img.width * sc, dh = img.height * sc;
  const ink = document.createElement('canvas');
  ink.width = TW; ink.height = RH;
  const ic = ink.getContext('2d');
  ic.drawImage(img, (TW - dw) * 0.5, (RH - dh) * 0.08, dw, dh);
  const data = ic.getImageData(0, 0, TW, RH);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = Math.min(1, luma / 236); // paper (~246) to white
    // deepen the mid-tones: the texture is shrunk 2-4x on screen, which
    // averages fine engraved lines toward gray; this keeps their weight
    d[i] = d[i + 1] = d[i + 2] = 255 * v ** 1.6;
  }
  ic.putImageData(data, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(ink, 0, 0);
  ctx.globalCompositeOperation = 'source-over';

  // Caption, as in the mockup: 22.4 units from the left, 19.2 from the bottom.
  // One weight heavier than the mockup's 500/400: the browser set it at about
  // 11px, where Newsreader's small optical size is sturdier; here it is drawn
  // large on the texture (the display cut) and then shrunk.
  const nameSize = 23.2 * px, roleSize = 16 * px;
  const roleMid = TH - 19.2 * px - (roleSize * 1.15) / 2;
  const nameMid = roleMid - (roleSize * 1.15) / 2 - (nameSize * 1.15) / 2;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = CARBON;
  ctx.font = `600 ${nameSize}px ${fontDisplay}`;
  ctx.fillText(name, 22.4 * px, nameMid);
  ctx.globalAlpha = 0.8;
  ctx.font = `500 ${roleSize}px ${fontDisplay}`;
  ctx.fillText(role, 22.4 * px, roleMid);
  ctx.globalAlpha = 1;

  const H = h / w;
  const face = new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.92, metalness: 0, envMapIntensity: 0.35 });
  const edge = new THREE.MeshStandardMaterial({ color: CHALK_SHADE, roughness: 0.9 });
  const g = new THREE.Group();
  g.add(slab(roundedRect(1, H, 6.4 / w), 1, H, 0.012, face, edge));
  return g;
}

/** The CC mark as a round sticker: the Seafoam disc with the white mark. */
export async function markSticker({ url }) {
  const img = await loadImage(url);
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  c.getContext('2d').drawImage(img, 0, 0, S, S);
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.5, 0, Math.PI * 2, false);
  // a satin print: a glossy coat mirrors the bright room light and washes the
  // Seafoam out to mint
  const face = new THREE.MeshPhysicalMaterial({ map: texture(c), color: TRUE_COLOR, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.1 });
  const edge = new THREE.MeshStandardMaterial({ color: '#2f7b65', roughness: 0.6 });
  const g = new THREE.Group();
  g.add(slab(shape, 1, 1, 0.03, face, edge));
  return g;
}

/**
 * An acrylic tag with a punched hole at the left, sized like the mockup's
 * label: 14.4-unit Newsreader type (600; see below), 8.8 units of padding top and bottom,
 * 26.4 at the left (room for the hole) and 12 at the right. Call it only after
 * Newsreader has loaded (scene.js waits for it at boot). userData.stageW is the
 * tag's width in stage units.
 */
export function tagObject({ text, tone, fontDisplay }) {
  const size = 14.4, H = 32, pad = { l: 26.4, r: 12 };
  const px = 8;
  // 600, not the mockup's 500: drawn this large it is Newsreader's display
  // cut, which thins out when the texture is shrunk (see the card caption)
  const font = `600 ${size * px}px ${fontDisplay}`;
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = font;
  const W = pad.l + probe.measureText(text).width / px + pad.r;

  const c = document.createElement('canvas');
  c.width = Math.ceil(W * px); c.height = H * px;
  const ctx = c.getContext('2d');
  ctx.fillStyle = tone === 'seafoam' ? SEAFOAM : CHALK;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = tone === 'seafoam' ? CHALK : CARBON; // spec: Seafoam with Chalk text
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, pad.l * px, (H / 2) * px + size * px * 0.06);

  // Unit width; the hole sits 8.8 units in, 8 across, on the centerline.
  const h = H / W;
  const shape = roundedRect(1, h, 7.2 / W);
  const hole = new THREE.Path();
  hole.absarc(-0.5 + (8.8 + 4) / W, 0, 4 / W, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const face = new THREE.MeshPhysicalMaterial({ map: texture(c), color: TRUE_COLOR, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.15 });
  const edge = new THREE.MeshPhysicalMaterial({ color: tone === 'seafoam' ? '#2f7b65' : CHALK_SHADE, roughness: 0.3 });
  const g = new THREE.Group();
  g.add(slab(shape, 1, h, 0.05, face, edge));
  g.userData.stageW = W;
  return g;
}
