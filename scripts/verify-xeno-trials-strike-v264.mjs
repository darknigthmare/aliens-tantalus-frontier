import test from 'node:test';
import assert from 'node:assert/strict';
import { getXenoTrialsStrikeCoverageV264 as coverage } from '../src/xeno-trials-strike-v264.js';
import { checkStrikeAtlas } from './xeno-trials-art-checks-v264.mjs';
import { XENO_TRIALS_PAINTED_FRAMES_V263 as prior, getXenoTrialsPaintedAssetsV263 as priorAssets,
  getXenoTrialsPaintedEntriesV263 as priorEntries, getXenoTrialsPaintedNativePoseV263 as priorPose } from '../src/xeno-trials-painted-atlas-v263.js';
import { XENO_TRIALS_PAINTED_FRAMES_V264 as all, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V264 as frames,
  getXenoTrialsPaintedAssetsV264 as paths, getXenoTrialsPaintedEntriesV264 as entries,
  getXenoTrialsPaintedNativePoseV264 as pose, getXenoTrialsPaintedEnvelopeV264 as bounds,
  getXenoTrialsPaintedFighterEnvelopeV264 as envelope, drawXenoTrialsPaintedFrameV264 as draw } from '../src/xeno-trials-painted-atlas-v264.js';

// Every variant that had just one complete move in V263 must retain it and
// receive the other three. Nothing is inferred from the new texture count.
const before = coverage(true), after = coverage();
const kinds = ['light', 'heavy', 'low', 'anti-air'];
const groups = before.filter(f => f.actions.length === 1)
  .map(f => [kinds.filter(kind => !f.actions.includes(kind)), [f.id]]);
const guards = [], variantOf = () => null;

test('Motion closes all thirty one-move sets without changing other playable variants', () => {
  assert.equal(groups.length, 30);
  assert.equal(after.length, 203);
  assert.deepEqual(after, before.map(f => f.actions.length === 1 ? { ...f, actions: kinds } : f));
  assert.equal(after.filter(f => f.actions.length === 4).length, 80);
  assert.equal(after.flatMap(f => f.actions).length, 320);
  assert.deepEqual(kinds.map(kind => frames.filter(f => f.action === kind).length), [60, 42, 81, 87]);
});

checkStrikeAtlas({
  revision: 264, frameCount: 270, fighterCount: 30, trioCount: 282,
  groups, guards, variantOf, prior, priorAssets, priorEntries, priorPose, all, frames, paths, entries, pose, bounds, envelope, draw
});
