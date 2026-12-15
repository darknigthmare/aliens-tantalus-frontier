import test from 'node:test';
import assert from 'node:assert/strict';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { checkStrikeAtlas } from './xeno-trials-art-checks-v264.mjs';
import { XENO_TRIALS_PAINTED_FRAMES_V262 as prior, getXenoTrialsPaintedAssetsV262 as priorAssets,
  getXenoTrialsPaintedEntriesV262 as priorEntries, getXenoTrialsPaintedNativePoseV262 as priorPose } from '../src/xeno-trials-painted-atlas-v262.js';
import { XENO_TRIALS_PAINTED_FRAMES_V263 as all, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V263 as frames,
  getXenoTrialsPaintedAssetsV263 as paths, getXenoTrialsPaintedEntriesV263 as entries,
  getXenoTrialsPaintedNativePoseV263 as pose, getXenoTrialsPaintedEnvelopeV263 as bounds,
  getXenoTrialsPaintedFighterEnvelopeV263 as envelope, drawXenoTrialsPaintedFrameV263 as draw } from '../src/xeno-trials-painted-atlas-v263.js';

const guards = ['arachnoid', 'predalien', 'armored-joe'];
const groups = [
  [['light', 'heavy'], ['spitter', 'prowler', 'chrysalis', 'smasher', 'crusher-acm', 'burster',
    'synth-trooper', 'synth-guard', 'synth-detonator']],
  [['heavy', 'anti-air'], ['queen', 'dd-darwin-era-cultist']],
  [['light', 'anti-air'], ['drive-v123-acm-boiler', 'drive-v123-acm-crusher', 'drive-v123-afe-prowler']],
  [['low', 'anti-air'], ['arachnoid', 'predalien', 'armored-joe']],
  [['anti-air'], ['panther', 'mantis', 'synth-sniper', 'mire-v209-deacon', 'import-engineer-armorsuit',
    'import-engineer-battlesuit', 'import-engineer-respirator', 'drive-v123-prometheus-engineer-chair-suit-v16']],
  [['low'], ['xenoborg']],
  [['heavy'], ['synth-enforcer']]
];
const variantOf = id => id === 'arachnoid' ? 'grey' : null;

checkStrikeAtlas({
  revision: 263, frameCount: 135, fighterCount: 27, trioCount: 192,
  groups, guards, variantOf, prior, priorAssets, priorEntries, priorPose, all, frames, paths, entries, pose, bounds, envelope, draw
});

test('the grey edition cannot lend its guard or attacks to the purple or unspecified Arachnoid', () => {
  const id = 'arachnoid', neutral = getXenoTrialsArtV96(id, 'grey');
  const fighter = { id, variant: 'grey', y: 0, hp: 100, facing: 1 };
  assert.equal(entries(fighter, neutral).filter(f => f.visualRevision === 263).length, 7);
  const purple = getXenoTrialsArtV96(id, 'purple');
  for (const variant of ['purple', null, undefined]) {
    const actor = { ...fighter, variant };
    for (const art of [neutral, purple]) {
      assert.deepEqual(entries(actor, art), priorEntries(actor, art));
      assert.deepEqual(paths(actor, art), priorAssets(actor, art));
      const guarding = { ...actor, guard: true };
      assert.equal(pose(guarding, art), priorPose(guarding, art));
      for (const kind of ['low', 'anti-air']) {
        const spec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(id), kind, XENO_TRIALS_ATTACKS_V96[kind]);
        for (const age of [0, spec.startup, spec.startup + spec.active]) {
          const attacking = { ...actor, attack: { kind, age } };
          assert.equal(pose(attacking, art, { spec }), priorPose(attacking, art, { spec }));
        }
      }
    }
  }
  assert.deepEqual(entries(fighter, purple), priorEntries(fighter, purple));
});
