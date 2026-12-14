import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePlayerBodyRigV125, resolvePlayerArmPoseV125 } from '../src/player-body-rig-v125.js';
import { advancePlayerLocomotionStateV129, resolvePlayerLocomotionRigV129 } from '../src/player-locomotion-rig-v129.js';
import { createPlayerNeutralPoseV126 } from '../src/player-modular-rig-v126.js';
import { advancePlayerMotionStateV188, presentPlayerMotionBodyV188 } from '../src/player-motion-v188.js';
import { advancePlayerPostureStateV188 } from '../src/player-posture-v188.js';
import { PLAYER_ENSEMBLE_PRESETS_PASS15 } from '../src/player-ensembles-pass15.js';
import { PLAYER_ENSEMBLE_LEGS_PASS14 as legDefinitions } from '../src/player-ensembles-pass14.js';
import { samplePlayerAppearancePreviewV128 } from '../src/player-appearance-preview-v126.js';

const sides = ['near', 'far'];
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, JSON.stringify({ a, b }));
const outfit = (key, pack) => ({ schema: 126, slots: PLAYER_ENSEMBLE_PRESETS_PASS15.find(
  k => k.key === key && !!k.slots.back === pack).slots });
const preview = (facing, timeSeconds, appearance = outfit('rescue', true), reducedMotion = false) =>
  samplePlayerAppearancePreviewV128({ animation: 'jump', facing, timeSeconds, appearance, reducedMotion });

function solve({ actor, timeSeconds, motionState, locomotionState, postureState }) {
  const bodyRig = resolvePlayerBodyRigV125({ actor, surface: 'mission', timeSeconds });
  const rig = resolvePlayerLocomotionRigV129({ actor, bodyRig, legDefinitions, motionState, locomotionState, postureState });
  const drawn = presentPlayerMotionBodyV188(rig.bodyRig);
  const arms = resolvePlayerArmPoseV125(drawn, createPlayerNeutralPoseV126(drawn));
  return { actor, bodyRig, rig, drawn, arms };
}

// Express joints in a common frame around the collision box. A jump's
// vertical trajectory is movement, not a discontinuity of the skeleton.
function local({ actor, arms, rig }) {
  const result = {};
  for (const side of sides) {
    const { hip, knee, ankle, sole } = rig.legs[side];
    const { shoulder, elbow, hand } = arms[side];
    result[side] = Object.fromEntries(Object.entries({ hip, knee, ankle, sole, shoulder, elbow, hand })
      .map(([id, p]) => [id, { x: (p.x - actor.x - actor.w / 2) * actor.facing, y: actor.y + actor.h - p.y }]));
  }
  return result;
}

function checkBones({ actor, rig, arms, drawn }) {
  const floor = actor.y + actor.h;
  for (const side of sides) {
    const leg = rig.legs[side];
    close(distance(leg.hip, leg.knee), 48 * drawn.scale);
    close(distance(leg.knee, leg.ankle), 47 * drawn.scale);
    close(distance(leg.toe, leg.heel), 33 * drawn.scale);
    close(arms[side].reachError, 0);
    assert.ok(Math.max(leg.sole.y, leg.heel.y, leg.toe.y) <= floor + 1e-6);
    if (!actor.grounded) assert.equal(rig.contacts.feet[side].planted, false);
  }
}

test('PASS17 two jump loops in both directions carry the last support, with continuous free arms and rigid boots', t => {
  const peaks = {}, distinct = [];
  let frames = 0;
  for (const facing of [-1, 1]) {
    const handPoses = new Set();
    let previous;
    for (let tick = 0; tick <= 360; tick++) {
      const frame = solve(preview(facing, tick / 120));
      checkBones(frame);
      const joints = local(frame);
      if (tick < 84) {
        const { near, far } = frame.arms;
        handPoses.add([near.hand.x - near.shoulder.x, far.hand.y - far.shoulder.y].map(n => n.toFixed(2)).join('/'));
      }
      if (previous) for (const side of sides) for (const joint of Object.keys(joints[side])) {
        peaks[joint] = Math.max(peaks[joint] ?? 0, distance(joints[side][joint], previous[side][joint]));
      }
      previous = joints;
      frames++;
    }
    distinct.push(handPoses.size);
  }
  t.diagnostic(JSON.stringify({ frames, peaks, distinct }));
  assert.ok(peaks.ankle < 7 && peaks.sole < 7 && peaks.knee < 8);
  assert.ok(peaks.shoulder < 2.5 && peaks.elbow < 3 && peaks.hand < 3);
  assert.ok(distinct.every(n => n >= 80));
});

test('PASS17 take-off, apex, landing, mirrored supports, breathing and pack response survive seeking', () => {
  const sample = preview(1, .35);
  assert.equal(sample.actor.vy, 0);
  close(sample.actor.y, -116.375);
  assert.equal(preview(1, .7).actor.grounded, true);
  assert.equal(preview(1, .6999).actor.grounded, false);
  const rising = preview(1, .08), falling = preview(1, .68);
  close(rising.locomotionState.distance, falling.locomotionState.distance);
  close(rising.locomotionState.cycles, falling.locomotionState.cycles);
  assert.ok(Math.abs(solve(rising).drawn.motionPackAngleV188) > .002);
  assert.ok(Math.abs(solve(preview(1, .76)).drawn.motionPackAngleV188) > .03);
  const lead = solve(falling).rig.legs.near;
  close(falling.actor.y + falling.actor.h - Math.max(lead.heel.y, lead.toe.y), .5);
  for (const time of [.7, 0, .71, .035, 1.48, .1, .33, .1537, .6473, .98]) {
    const reference = local(solve(preview(1, time)));
    for (const other of [preview(-1, time), preview(1, time + 1.5), preview(-1, time + 30)]) {
      const actual = local(solve(other));
      for (const side of sides) for (const joint of Object.keys(reference[side])) {
        const error = distance(actual[side][joint], reference[side][joint]);
        // The supported running gait uses world phase for its pelvic bob.
        // Its two sides mirror the feet exactly, not the entire torso.
        if (other.actor.facing === 1 || !other.actor.grounded || joint === 'ankle' || joint === 'sole')
          close(error, 0);
        else assert.ok(error < 1, JSON.stringify({ time, joint, side, error }));
      }
    }
  }
  assert.deepEqual(preview(1, .35), sample);
  assert.deepEqual(preview(1, 12.25, outfit('rescue', true), true).actor, sample.actor);
});

test('PASS17 the seek cache keeps costume choices separate and never stores caller-owned state', () => {
  const first = preview(-1, .74);
  const original = structuredClone(first);
  first.locomotionState.cycles = -999;
  first.motionState.time = -1;
  first.postureState.time = -1;
  assert.throws(() => { first.postureState.feet.near.sole.x = -1; }, TypeError);
  for (const kit of PLAYER_ENSEMBLE_PRESETS_PASS15) {
    const selected = preview(-1, .74, { schema: 126, slots: kit.slots });
    assert.deepEqual(selected.actor.appearanceV126.slots, kit.slots);
    assert.deepEqual(selected.postureState, original.postureState);
    assert.deepEqual(selected.motionState, original.motionState);
    assert.deepEqual(selected.locomotionState, original.locomotionState);
  }
});

test('PASS17 continuous mission inputs keep the lead foot inside the deck and carry arm opposition into landing', t => {
  let frames = 0, opposed = 0, supportChanges = 0;
  for (const facing of [-1, 1]) {
    let locomotionState, postureState, motionState, prior;
    for (let tick = 0; tick <= 204; tick++) {
      const timeSeconds = tick / 120, inAir = tick >= 60 && tick < 144, flight = (tick - 60) / 120;
      const actor = { x: 360 + facing * 245 * timeSeconds, y: 460 + (inAir ? flight * (950 * flight - 665) : 0),
        vx: 245 * facing, vy: inAir ? flight * 1900 - 665 : 0, w: 42, h: 92, alive: true, facing, grounded: !inAir,
        appearanceV126: facing > 0 ? outfit('rescue', true) : outfit('relay', false) };
      const original = structuredClone(actor);
      locomotionState = advancePlayerLocomotionStateV129(locomotionState, actor, timeSeconds);
      motionState = advancePlayerMotionStateV188(motionState, actor, timeSeconds, { locomotionState });
      const args = { actor, timeSeconds, motionState, locomotionState, postureState };
      const before = solve(args);
      postureState = advancePlayerPostureStateV188(postureState, actor, timeSeconds,
        { bodyRig: before.bodyRig, legs: before.rig.legs });
      const frame = solve({ ...args, postureState });
      assert.deepEqual(actor, original);
      checkBones(frame);
      const near = frame.rig.legs.near;
      if (prior && prior.actor.grounded !== actor.grounded) {
        supportChanges++;
        for (const side of sides) assert.ok(distance(local(frame)[side].sole, local(prior)[side].sole) < 1.2);
      }
      if (inAir && tick > 84) {
        const span = (near.ankle.x - frame.rig.legs.far.ankle.x) * facing;
        const { hand, shoulder } = frame.arms.near;
        if (span > 15 && (hand.x - shoulder.x) * facing < 8 * frame.drawn.scale) opposed++;
      }
      if (tick === 143) close(actor.y + actor.h - Math.max(near.heel.y, near.toe.y), .5);
      prior = frame;
      frames++;
    }
  }
  t.diagnostic(JSON.stringify({ frames, opposed, supportChanges }));
  assert.ok(opposed > 110);
  assert.equal(supportChanges, 4);
});
