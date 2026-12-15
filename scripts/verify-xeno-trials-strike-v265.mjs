import test from 'node:test';
import assert from 'node:assert/strict';
import { getXenoTrialsStrikeCoverageV265 as coverage } from '../src/xeno-trials-strike-v265.js';
import { checkStrikeAtlas } from './xeno-trials-art-checks-v264.mjs';
import { XENO_TRIALS_PAINTED_FRAMES_V264 as prior, getXenoTrialsPaintedAssetsV264 as priorAssets,
  getXenoTrialsPaintedEntriesV264 as priorEntries, getXenoTrialsPaintedNativePoseV264 as priorPose } from '../src/xeno-trials-painted-atlas-v264.js';
import { XENO_TRIALS_PAINTED_FRAMES_V265 as all, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V265 as frames,
  getXenoTrialsPaintedAssetsV265 as paths, getXenoTrialsPaintedEntriesV265 as entries,
  getXenoTrialsPaintedNativePoseV265 as pose, getXenoTrialsPaintedEnvelopeV265 as bounds,
  getXenoTrialsPaintedFighterEnvelopeV265 as envelope, drawXenoTrialsPaintedFrameV265 as draw } from '../src/xeno-trials-painted-atlas-v265.js';

import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';

const before = coverage(true), after = coverage();
const kinds = ['light', 'heavy', 'low', 'anti-air'];
const synthetic = f => fighter(f.id).family === 'synthetic';
const guards = before.filter(f => synthetic(f) && !f.actions.length).map(f => f.id);

test('only the nineteen missing synthetic sets receive four attacks and a guard', () => {
  assert.equal(guards.length, 19);
  assert.equal(after.filter(synthetic).length, 41);
  assert.deepEqual(after, before.map(f => guards.includes(f.id) ? { ...f, actions: kinds } : f));
  assert.equal(after.filter(f => f.actions.length === 4).length, 99);
  assert.equal(after.flatMap(f => f.actions).length, 396);
  assert.deepEqual(kinds.map(kind => frames.filter(f => f.action === kind).length), [57, 57, 57, 57]);
  for (const model of after.filter(synthetic)) {
    assert.deepEqual(model.actions, kinds);
    assert.equal(all.filter(f => f.kind === 'guard' && f.fighterId === model.id).length, 1);
  }
});

checkStrikeAtlas({
  revision: 265, frameCount: 247, fighterCount: 19, trioCount: 358, guardCount: 99,
  groups: [[kinds, guards]], guards, variantOf: () => null,
  prior, priorAssets, priorEntries, priorPose, all, frames, paths, entries, pose, bounds, envelope, draw
});
