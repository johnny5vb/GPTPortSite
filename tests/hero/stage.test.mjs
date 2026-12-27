import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FRAME, SLOTS, FRONT_ORDER, TAGS, Z,
  zFor, unitsPerStage, stageToWorld, worldToStage,
} from '../../src/components/hero-objects/stage.mjs';

const view = { hw: 2, hh: 2 * 868 / 928, camZ: 6.5 };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} vs ${b}`);

test('frame center maps to world origin', () => {
  for (const z of [0, -0.32, 0.3]) {
    const p = stageToWorld(400, 370, z, view);
    near(p.x, 0, `x at z=${z}`);
    near(p.y, 0, `y at z=${z}`);
  }
});

test('frame corner maps to view corner at z 0', () => {
  const p = stageToWorld(-64, -64, 0, view);
  near(p.x, -2, 'x');
  near(p.y, view.hh, 'y');
});

test('worldToStage inverts stageToWorld', () => {
  for (const [x, y] of [[0, 0], [220, 80], [760, 700]]) {
    const w = stageToWorld(x, y, 0.3, view);
    const s = worldToStage(w.x, w.y, 0.3, view);
    near(s.x, x, 'x');
    near(s.y, y, 'y');
  }
});

test('unitsPerStage shrinks with depth', () => {
  near(unitsPerStage(0, view), 4 / 928, 'at z 0');
  near(unitsPerStage(view.camZ / 2, view), 2 / 928, 'halfway to camera');
});

test('layers stack behind card behind front', () => {
  const keys = Object.keys(SLOTS);
  for (const k of keys.filter((k) => SLOTS[k].layer === 'behind')) {
    assert.ok(zFor(k) < Z.card, `${k} behind card`);
  }
  for (const k of keys.filter((k) => SLOTS[k].layer === 'front')) {
    assert.ok(zFor(k) > Z.card, `${k} in front of card`);
  }
  for (let i = 1; i < FRONT_ORDER.length; i++) {
    assert.ok(zFor(FRONT_ORDER[i]) > zFor(FRONT_ORDER[i - 1]), `${FRONT_ORDER[i]} above ${FRONT_ORDER[i - 1]}`);
  }
});

test('every slot sits inside the frame', () => {
  for (const [k, s] of Object.entries(SLOTS)) {
    assert.ok(s.x >= FRAME.x0, `${k} left`);
    assert.ok(s.y >= FRAME.y0, `${k} top`);
    assert.ok(s.x + s.w <= FRAME.x0 + FRAME.w, `${k} right`);
  }
});

test('tags point at existing slots', () => {
  for (const t of TAGS) assert.ok(t.on in SLOTS, `${t.on} exists`);
});

test('laptop is no bigger than the largest logo piece', () => {
  // Owner's call: the Marketing Bench laptop read much bigger than the rest.
  assert.ok(SLOTS.laptop.w <= SLOTS.carelon.w, `laptop ${SLOTS.laptop.w} wider than carelon ${SLOTS.carelon.w}`);
});
