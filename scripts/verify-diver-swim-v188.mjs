import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceDiverSwimV188, DIVER_SWIM_V188 } from '../src/diver-swim-v188.js';
import { tiltHadalPresentationV188 } from '../src/hadal-player-art-v188.js';
// V188 — swimming in the HADAL suit: pure pose steps and the rigid turn of the suit. No rendering is certified here.
const run = (options, seconds = 2, start = null) => { let pose = start; for (let t = 0; t < seconds * 60; t++) pose = advanceDiverSwimV188(pose, { seconds: 1 / 60, ...options }); return pose; };

test('the diver lies forward to swim, stands to stop, aim or walk heavy', () => {
  const swim = run({ vx: 190 }), still = run({}, 2, structuredClone(swim)), aim = run({ vx: 190, aiming: true }), heavy = run({ vx: 130, heavy: true });
  assert.equal(swim.kind, 'float'); assert.equal(swim.swim, true);
  assert.ok(swim.tilt > .9, `swim ${swim.tilt}`); assert.ok(still.tilt < .02); assert.ok(aim.tilt < .35); assert.ok(heavy.tilt < .5);
  assert.ok(run({ vx: 134, vy: 134 }).tilt > run({ vx: 134, vy: -134 }).tilt, 'head down to dive, chest up to climb');
  assert.ok(run({ vx: 190, vy: 190 }).tilt <= DIVER_SWIM_V188.maximum);
});
test('the legs beat in opposition with soft knees and never bend backwards', () => {
  let pose = run({ vx: 190 }), near = [], spread = 0;
  for (let i = 0; i < 180; i++) { pose = advanceDiverSwimV188(pose, { vx: 190, seconds: 1 / 60 }); near.push(pose.near); spread = Math.max(spread, Math.abs(pose.near - pose.far)); for (const side of ['near', 'far']) { assert.ok(pose[`${side}Knee`] > 0 && pose[`${side}Knee`] < 1); assert.ok(Math.abs(pose[side]) < .6); } }
  assert.ok(Math.max(...near) - Math.min(...near) > .3, 'a visible kick'); assert.ok(spread < .8, 'never a running stride');
});
test('turning about passes through the upright body; reduced motion is still; same steps, same pose', () => {
  const swim = run({ vx: 190 }), turned = advanceDiverSwimV188(structuredClone(swim), { vx: -190, facing: -1, seconds: 1 / 60 }); assert.ok(turned.tilt < .3);
  const calm = run({ vx: 190, reduced: true }), later = advanceDiverSwimV188(structuredClone(calm), { vx: 190, reduced: true, seconds: 1 / 60 }); assert.deepEqual(later, calm);
  assert.deepEqual(run({ vx: 190 }), run({ vx: 190 }));
});
test('the suit turns as one body: same lengths, helmet looking ahead; working contacts are left alone', () => {
  const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, marker = { preserveContacts: false, torsoMatrix: m, helmetMatrix: m, neckSeal: { x: 10, y: 0 }, waist: { x: 10, y: 40 }, pelvis: { x: 10, y: 50 } };
  const turned = tiltHadalPresentationV188(marker, marker.waist, .9), length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  assert.ok(Math.abs(length(turned.neckSeal, turned.waist) - 40) < 1e-9); assert.ok(Math.abs(length(turned.pelvis, turned.waist) - 10) < 1e-9);
  assert.ok(turned.neckSeal.x > 30, 'the head leads'); const look = Math.atan2(turned.helmetMatrix.b, turned.helmetMatrix.a); assert.ok(look > .1 && look < .35);
  const held = { ...marker, preserveContacts: true }; assert.equal(tiltHadalPresentationV188(held, held.waist, .9), held);
});
