// The portrait hero's stage: an 800 by 740 unit drawing that the canvas
// scales as one piece, so the pile keeps its arrangement at every size.
// Slot positions are the outline of each piece as seen, in stage units
// (top-left corner, width, rotation in CSS degrees, clockwise). Everything
// here is plain math so it can be tested without a browser.

export const STAGE = { w: 800, h: 740 };

/** Canvas bleed on every side, in stage units (8% of the stage width). */
export const MARGIN = 64;

/** What the canvas covers, in stage units. */
export const FRAME = {
  x0: -MARGIN,
  y0: -MARGIN,
  w: STAGE.w + 2 * MARGIN,
  h: STAGE.h + 2 * MARGIN,
};

export const CARD = { x: 220, y: 80, w: 370, h: 470, rot: -4 };

const slot = (x, y, w, rot, layer) => ({ x, y, w, rot, layer });

export const SLOTS = {
  sft: slot(610, 110, 150, 14, 'behind'),
  cqap: slot(100, 56, 130, -14, 'behind'),
  sos: slot(640, 360, 150, -10, 'behind'),
  mark: slot(520, 56, 104, 12, 'front'),
  keys: slot(280, 12, 100, -8, 'front'),
  carelon: slot(10, 210, 240, -10, 'front'),
  laptop: slot(460, 430, 300, 6, 'front'),
  teeth: slot(550, 260, 150, 16, 'front'),
  pfc: slot(170, 545, 140, -12, 'front'),
  colony: slot(360, 560, 118, 4, 'front'),
  fd: slot(100, 520, 96, 14, 'front'),
};

/** Front pieces from lowest to highest. */
export const FRONT_ORDER = ['fd', 'teeth', 'carelon', 'keys', 'laptop', 'pfc', 'colony', 'mark'];

export const TAGS = [
  { on: 'carelon', text: 'Carelon', x: 20, y: 430, rot: -8, tone: 'seafoam' },
  { on: 'laptop', text: 'Marketing Bench', x: 580, y: 660, rot: 4, tone: 'chalk' },
];

/** The portrait's face, which no front piece may cover. */
export const FACE = { x: 345, y: 165, w: 130, h: 150 };

/** Depth (world z) of each layer. */
export const Z = {
  wall: -0.6,
  behind: -0.32,
  card: -0.16,
  front0: 0.04,
  frontStep: 0.045,
  hoverLift: 0.38,
  hoverBehind: 0.5,
  tag: 0.06,
};

export function zFor(key) {
  const s = SLOTS[key];
  if (!s) throw new Error(`no slot ${key}`);
  if (s.layer === 'behind') return Z.behind;
  return Z.front0 + FRONT_ORDER.indexOf(key) * Z.frontStep;
}

/** How much nearer the camera a plane at depth z is, as a scale (1 at z 0). */
const depth = (z, view) => (view.camZ - z) / view.camZ;

/** World units per stage unit on the plane at depth z. */
export function unitsPerStage(z, view) {
  return ((2 * view.hw) / FRAME.w) * depth(z, view);
}

/** The point on plane z that the camera sees at stage point (x, y). */
export function stageToWorld(x, y, z, view) {
  const ndcX = ((x - FRAME.x0) / FRAME.w) * 2 - 1;
  const ndcY = 1 - ((y - FRAME.y0) / FRAME.h) * 2;
  const d = depth(z, view);
  return { x: ndcX * view.hw * d, y: ndcY * view.hh * d };
}

/** The stage point where the camera sees world point (x, y) on plane z. */
export function worldToStage(x, y, z, view) {
  const d = depth(z, view);
  const ndcX = x / (view.hw * d);
  const ndcY = y / (view.hh * d);
  return {
    x: FRAME.x0 + ((ndcX + 1) / 2) * FRAME.w,
    y: FRAME.y0 + ((1 - ndcY) / 2) * FRAME.h,
  };
}

/** Bounds may be a rect ({ x, y, w, h }) or the FRAME ({ x0, y0, w, h }). */
export function rectInside(r, b, tol = 0) {
  const bx = b.x0 ?? b.x;
  const by = b.y0 ?? b.y;
  return (
    r.x >= bx - tol &&
    r.y >= by - tol &&
    r.x + r.w <= bx + b.w + tol &&
    r.y + r.h <= by + b.h + tol
  );
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}
