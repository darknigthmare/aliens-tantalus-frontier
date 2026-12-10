import test from 'node:test';
import assert from 'node:assert/strict';
import { getHubDecorHatchPlanV194, getHubDecorDoorPlanV194, HUB_DECOR_PASSAGE_ASSETS_V194 } from '../src/hub-decor-passages-v194.js';
import { getHubDoorFaceV142 } from '../src/hub-door-passage-v142.js';

test('hatch hardware keeps its source aspect and aperture on the real socket support', () => {
  const vent = { x: 914, y: 318, w: 132, h: 58 }, before = { ...vent };
  const plan = getHubDecorHatchPlanV194(vent);
  assert.deepEqual(vent, before);
  assert.equal(plan.scaleX, plan.scaleY);
  assert.equal(plan.opening.h, vent.h);
  assert.equal(plan.opening.x + plan.opening.w / 2, vent.x + vent.w / 2);
  assert.equal(plan.opening.y + plan.opening.h, vent.y + vent.h);
  assert.ok(plan.opening.w < 60);
  assert.ok(plan.target.h > vent.h);
  const opened = getHubDecorHatchPlanV194(vent, { open: true });
  assert.deepEqual(opened.target, plan.target);
  assert.equal(opened.source.x - plan.source.x, 704);
});

test('inboard door retains its paired clear aperture, socket and support throughout animation', () => {
  const box = { x: 641, y: 432, w: 118, h: 192 };
  const face = getHubDoorFaceV142(box, { x: 85, y: 432, w: 118, h: 192 }, [0, 0, 300, 492]);
  const before = structuredClone(face);
  for (const progress of [0, .25, .75, 1]) {
    const plan = getHubDecorDoorPlanV194(face, { progress });
    assert.deepEqual(plan.target, face.target);
    assert.deepEqual(plan.opening, face.opening);
    assert.deepEqual(plan.socket, face.socket);
    assert.equal(plan.framePatches.length, 4);
    assert.equal(plan.progress, progress);
  }
  assert.deepEqual(face, before);
});

test('asset descriptors preserve reconstruction status and invalid geometry is rejected', () => {
  assert.equal(HUB_DECOR_PASSAGE_ASSETS_V194.hatch.exact, false);
  assert.equal(HUB_DECOR_PASSAGE_ASSETS_V194.door.exact, false);
  assert.equal(getHubDecorHatchPlanV194({ x: 0, y: 0, w: 0, h: 58 }), null);
  assert.equal(getHubDecorDoorPlanV194({}), null);
});
