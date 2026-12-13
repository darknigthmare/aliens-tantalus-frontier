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
const kit = (key, pack) => PLAYER_ENSEMBLE_PRESETS_PASS15.find(k => k.key === key && !!k.slots.back === pack);
const outfit = ({ slots }) => ({ schema: 126, slots });

function solve(actor, timeSeconds, options) {
  const bodyRig = resolvePlayerBodyRigV125({ actor, surface: 'mission', timeSeconds });
  const gait = resolvePlayerLocomotionRigV129({ actor, bodyRig, legDefinitions, ...options });
  const drawn = presentPlayerMotionBodyV188(gait.bodyRig);
  const arms = resolvePlayerArmPoseV125(drawn, createPlayerNeutralPoseV126(drawn));
  return { gait, arms, bodyRig, scale: drawn.scale };
}

function preview(facing, timeSeconds, preset, animation = 'crouch-walk') {
  const { actor, motionState } = samplePlayerAppearancePreviewV128({
    animation, timeSeconds, facing, appearance: outfit(preset)
  });
  return solve(actor, timeSeconds, { motionState });
}

function checkSkeleton({ gait, arms, scale }) {
  const floor = gait.contacts.floorY;
  for (const side of sides) {
    const leg = gait.legs[side], arm = arms[side];
    close(distance(leg.hip, leg.knee) / scale, 48);
    close(distance(leg.knee, leg.ankle) / scale, 47);
    assert.ok(Math.max(leg.heel.y, leg.sole.y, leg.toe.y) <= floor + 1e-6);
    close(arm.reachError, 0);
    assert.ok(!gait.contacts.feet[side].clearanceAdjusted);
  }
}

test('PASS16 the two opposed legs clear the deck and both empty hands through a full low stride', t => {
  const minima = {}, min = (name, value) => minima[name] = Math.min(minima[name] ?? Infinity, value);
  const rescue = kit('rescue', false);
  const period = preview(1, .35, rescue).gait.stride / 105;
  let stationaryPairs = 0, frames = 0;
  for (const facing of [-1, 1]) {
    let previous;
    for (let n = 0; n <= 360; n++) {
      const sample = preview(facing, .2 + period * n / 360, rescue);
      const { gait, arms, scale } = sample, { legs, contacts } = gait;
      checkSkeleton(sample);
      frames++;
      min('ankles', distance(legs.near.ankle, legs.far.ankle) / scale);
      min('hands', distance(arms.near.hand, arms.far.hand) / scale);
      for (const side of sides) {
        min('kneeFloor', (contacts.floorY - legs[side].knee.y) / scale);
        for (const other of sides) {
          min('kneeSole', distance(legs[side].knee, legs[other].sole) / scale);
          min('handKnee', distance(legs[side].knee, arms[other].hand) / scale);
          min('handAnkle', distance(legs[side].ankle, arms[other].hand) / scale);
        }
        const foot = contacts.feet[side];
        if (foot.planted && previous?.feet[side].planted) {
          close(distance(foot.point, previous.feet[side].point), 0);
          stationaryPairs++;
        }
      }
      previous = contacts;
    }
  }
  t.diagnostic(JSON.stringify({ frames, stationaryPairs, minima }));
  assert.ok(stationaryPairs > 900);
  assert.ok(minima.ankles > 3.4 && minima.hands > 24);
  assert.ok(minima.kneeFloor > 22 && minima.kneeSole > 23);
  assert.ok(minima.handKnee > 18 && minima.handAnkle > 60);
});

test('PASS16 eight costume variants keep the same mirrored squat with upright and airborne poses isolated', () => {
  assert.equal(PLAYER_ENSEMBLE_PRESETS_PASS15.length, 8);
  for (const preset of PLAYER_ENSEMBLE_PRESETS_PASS15) {
    for (const animation of ['walk', 'idle', 'jump', 'crouch', 'crouch-walk']) {
      const low = animation.startsWith('crouch');
      const samples = [-1, 1].map(facing => preview(facing, .35, preset, animation));
      for (const sample of samples) {
        assert.equal(Boolean(sample.gait.lowStance), low);
        if (low) checkSkeleton(sample);
      }
      if (!low) continue;
      const [left, right] = samples;
      for (const side of sides) for (const [group, joints] of [
        ['legs', ['hip', 'knee', 'ankle']], ['arms', ['elbow', 'hand']]
      ]) for (const joint of joints) {
        const read = s => (group === 'legs' ? s.gait.legs : s.arms)[side][joint];
        close(read(left).y, read(right).y);
        close(read(left).x - left.bodyRig.pivot.x, right.bodyRig.pivot.x - read(right).x);
      }
    }
  }
});

test('PASS16 mission posture follows simulation time through squat, move, brake, recovery and rise', t => {
  let maxHandStep = 0, maxKneeStep = 0, blends = 0, frames = 0;
  for (const facing of [-1, 1]) {
    let last, locomotionState, postureState, motionState, x = 150;
    for (let tick = 0; tick < 228; tick++) {
      const time = tick / 120, crouching = (tick >= 12 && tick < 144)
        || (tick >= 168 && tick < 174) || (tick >= 178 && tick < 195);
      const vx = tick >= 36 && tick < 108 ? 105 * facing : 0;
      x += vx / 120;
      const actor = { x, y: 400, w: 42, h: 92, grounded: true, alive: true, crouching,
        vx, vy: 0, facing, appearanceV126: outfit(kit('rescue', true)) };
      const original = structuredClone(actor);
      locomotionState = advancePlayerLocomotionStateV129(locomotionState, actor, time);
      motionState = advancePlayerMotionStateV188(motionState, actor, time, { locomotionState });
      const input = solve(actor, time, { locomotionState, motionState });
      postureState = advancePlayerPostureStateV188(postureState, actor, time,
        { bodyRig: input.bodyRig, legs: input.gait.legs });
      const sample = solve(actor, time, { locomotionState, motionState, postureState });
      assert.deepEqual(actor, original);
      checkSkeleton(sample);
      frames++;
      if (sample.gait.lowStance?.blend > 0 && sample.gait.lowStance.blend < 1) blends++;
      if (tick > 211) assert.equal(sample.gait.lowStance, undefined);
      if (last) for (const side of sides) {
        maxHandStep = Math.max(maxHandStep, distance(sample.arms[side].hand, last.arms[side].hand));
        maxKneeStep = Math.max(maxKneeStep, distance(sample.gait.legs[side].knee, last.gait.legs[side].knee));
      }
      last = sample;
    }
  }
  t.diagnostic(JSON.stringify({ frames, blends, maxHandStep, maxKneeStep }));
  assert.ok(blends > 64 && maxHandStep < 5 && maxKneeStep < 4);
});
