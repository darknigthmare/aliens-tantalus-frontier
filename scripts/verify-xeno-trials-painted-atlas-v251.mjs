import test from 'node:test';
import assert from 'node:assert/strict';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96, XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { XENO_TRIALS_PAINTED_FRAMES_V250 as prior, getXenoTrialsPaintedEntriesV250 } from '../src/xeno-trials-painted-atlas-v250.js';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V251 as added, XENO_TRIALS_PAINTED_FRAMES_V251 as all,
  getXenoTrialsPaintedEntriesV251 as entries, getXenoTrialsPaintedNativePoseV251 as pose,
  getXenoTrialsPaintedAssetsV251 as assets, getXenoTrialsPaintedFighterEnvelopeV251 as envelope,
  getXenoTrialsPaintedEnvelopeV251 as bounds } from '../src/xeno-trials-painted-atlas-v251.js';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const cases = [
  ['import-engineer-armorsuit', 'light', 'low'],
  ['import-engineer-battlesuit', 'light', 'low'],
  ['import-engineer-respirator', 'heavy', 'low'],
  ['drive-v123-prometheus-engineer-chair-suit-v16', 'heavy', 'guard']
];

test('the new sheets extend the original editions without shadowing an existing native phase', () => {
  assert.equal(added.length, 16);
  assert.deepEqual(all.slice(16), prior);
  assert.equal(new Set(assets()).size, 138);
  const key = row => JSON.stringify([row.fighterId, row.variant, row.kind, row.action, row.phase]);
  const seen = new Set(prior.map(key));
  for (const frame of added) {
    assert.ok(!seen.has(key(frame)), frame.id);
    seen.add(key(frame));
    assert.ok(isPublicDistributionPathV86(frame.path.slice(1), { built: true }));
  }
  assert.equal(isPublicDistributionPathV86('assets/openai/xeno-trials-v251/humanoid/unlisted.png', { built: true }), false);
  assert.equal(isPublicDistributionPathV86('scripts/verify-xeno-trials-painted-atlas-v251.mjs', { built: true }), false);
});

for (const [id, attack, passive] of cases) test(id + ' earns all four crops through native inputs', () => {
  const match = createXenoTrialsMatchV96({ playerId: id, opponentId: 'runner', introSeconds: 0,
    seed: 251, exhibitionV232: { mode: 'duel', controls: 'local', assists: false } });
  const step = input => stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, input, {});
  const [player, opponent] = match.fighters;
  const art = getXenoTrialsArtV96(id, null);
  assert.equal(entries(player, art).length, getXenoTrialsPaintedEntriesV250(player, art).length + 4);
  for (const changed of [{ ...art, sourceFacing: -art.sourceFacing }, { ...art, path: '/foreign' },
    { ...art, sourceRectV209: [0, 0, 20, 20] }, { ...art, sha256: '0'.repeat(64) }]) {
    assert.ok(!entries(player, changed).some(f => f.visualRevision === 251));
  }
  const height = getXenoTrialsRenderMetricsV110(id, null).visibleHeight;
  const visible = new Set();
  function observe() {
    const spec = player.attack && getXenoTrialsAttackV147(getXenoTrialsFighterV96(id), player.attack.kind,
      XENO_TRIALS_ATTACKS_V96[player.attack.kind]);
    const frame = pose(player, art, { spec, phase: match.phase });
    if (!frame) return;
    assert.equal(frame.visualRevision, 251);
    assert.equal(pose(player, art, { spec, reducedMotion: true }), null);
    assert.equal(pose({ ...player, y: 1 }, art, { spec }), null);
    for (const facing of [-1, 1]) {
      const body = bounds(frame, height, facing);
      const room = envelope({ ...player, facing }, art, height);
      assert.ok(body.left >= room.left && body.right <= room.right && body.top <= room.top && body.bottom <= room.bottom);
    }
    visible.add(frame.phase || frame.kind);
  }
  for (let i = 0; i < 6; i++) { step(passive === 'low' ? { crouch: true } : { guard: true }); observe(); }
  for (let i = 0; i < 600 && getXenoTrialsBodyGapV105(player, opponent) > 10; i++) step({ right: true });
  const before = opponent.hp;
  for (let i = 0; i < 150; i++) { step(i === 0 ? { [attack]: true } : {}); observe(); }
  assert.ok(opponent.hp < before);
  assert.deepEqual([...visible], [passive, 'windup', 'contact', 'recovery']);
});
