import test from 'node:test';
import assert from 'node:assert/strict';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96, XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { getXenoTrialsBodyBoundsV105, getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { XENO_TRIALS_PAINTED_FRAMES_V251 as prior, getXenoTrialsPaintedEntriesV251 } from '../src/xeno-trials-painted-atlas-v251.js';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V252 as added, XENO_TRIALS_PAINTED_FRAMES_V252 as all,
  getXenoTrialsPaintedEntriesV252 as entries, getXenoTrialsPaintedNativePoseV252 as pose,
  getXenoTrialsPaintedAssetsV252 as assets, getXenoTrialsPaintedFighterEnvelopeV252 as envelope,
  getXenoTrialsPaintedEnvelopeV252 as bounds, drawXenoTrialsPaintedFrameV252 as draw } from '../src/xeno-trials-painted-atlas-v252.js';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const cases = [
  ['import-engineer-suit-open', 'heavy', 'guard'],
  ['import-engineer-spacejokey', 'heavy', 'guard'],
  ['import-engineer-ceremonialsuit', 'light', 'guard'],
  ['import-engineer-mala-kak', 'light', 'guard'],
  ['import-engineer-armorsuit', 'low', 'evade'],
  ['import-engineer-battlesuit', 'low', 'evade'],
  ['import-engineer-respirator', 'light', 'evade'],
  ['drive-v123-prometheus-engineer-chair-suit-v16', 'light', 'low']
];

test('the new sheets extend the original editions without shadowing an existing native phase', () => {
  assert.equal(added.length, cases.length * 4);
  assert.deepEqual(all.slice(added.length), prior);
  assert.equal(new Set(assets()).size, 138 + cases.length);
  const key = row => JSON.stringify([row.fighterId, row.variant, row.kind, row.action, row.phase]);
  const seen = new Set(prior.map(key));
  for (const frame of added) {
    assert.ok(!seen.has(key(frame)), frame.id);
    seen.add(key(frame));
    assert.ok(isPublicDistributionPathV86(frame.path.slice(1), { built: true }));
  }
  assert.equal(isPublicDistributionPathV86('assets/openai/xeno-trials-v252/humanoid/unlisted.png', { built: true }), false);
  assert.equal(isPublicDistributionPathV86('scripts/verify-xeno-trials-painted-atlas-v252.mjs', { built: true }), false);
});

for (const [id, attack, passive] of cases) test(id + ' earns all four crops through native inputs', () => {
  const match = createXenoTrialsMatchV96({ playerId: id, opponentId: 'runner', introSeconds: 0,
    seed: 252, exhibitionV232: { mode: 'duel', controls: 'local', assists: false } });
  const step = input => stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, input, {});
  const [player, opponent] = match.fighters;
  const art = getXenoTrialsArtV96(id, null);
  assert.equal(entries(player, art).length, getXenoTrialsPaintedEntriesV251(player, art).length + 4);
  for (const changed of [{ ...art, sourceFacing: -art.sourceFacing }, { ...art, path: '/foreign' },
    { ...art, sourceRectV209: [0, 0, 20, 20] }, { ...art, sha256: '0'.repeat(64) }]) {
    assert.ok(!entries(player, changed).some(f => f.visualRevision === 252));
  }
  const height = getXenoTrialsRenderMetricsV110(id, null).visibleHeight;
  const visible = new Set();
  function observe() {
    const spec = player.attack && getXenoTrialsAttackV147(getXenoTrialsFighterV96(id), player.attack.kind,
      XENO_TRIALS_ATTACKS_V96[player.attack.kind]);
    const frame = pose(player, art, { spec, phase: match.phase });
    if (!frame || frame.visualRevision !== 252) return;
    assert.equal(pose(player, art, { spec, reducedMotion: true }), null);
    assert.equal(pose({ ...player, y: 1 }, art, { spec }), null);
    for (const facing of [-1, 1]) {
      const body = bounds(frame, height, facing);
      const room = envelope({ ...player, facing }, art, height);
      assert.ok(body.left >= room.left && body.right <= room.right && body.top <= room.top && body.bottom <= room.bottom);
    }
    visible.add(frame.phase || frame.kind);
  }
  const stance = passive === 'low' ? { crouch: true } : { [passive]: true };
  for (let i = 0; i < 6; i++) { step(stance); observe(); }
  for (let i = 0; i < 60; i++) step({});
  for (let i = 0; i < 600 && getXenoTrialsBodyGapV105(player, opponent) > 10; i++) step({ right: true });
  const before = opponent.hp;
  const strike = attack === 'low' ? { crouch: true, light: true } : { [attack]: true };
  for (let i = 0; i < 150; i++) { step(i === 0 ? strike : {}); observe(); }
  assert.ok(opponent.hp < before);
  assert.deepEqual([...visible], [passive, 'windup', 'contact', 'recovery']);
});

test('short low contacts end at the opposing centre in both directions, with no correction on misses or swarms', () => {
  const lunges = added.filter(row => row.action === 'low' && row.phase === 'contact');
  assert.equal(lunges.length, 2);
  for (const frame of lunges) for (const facing of [-1, 1]) {
    const id = frame.fighterId;
    const fighter = { id, facing, x: 500, y: 0, attack: { hit: true } };
    const other = { id, facing: -facing, x: 500 + facing * 112, y: 0 };
    const match = { fighters: facing > 0 ? [fighter, other] : [other, fighter] };
    const visibleHeight = getXenoTrialsRenderMetricsV110(id, null).visibleHeight;
    const room = envelope(fighter, getXenoTrialsArtV96(id, null), visibleHeight);
    const context = { save() {}, restore() {}, translate() {}, scale() {}, drawImage() {} };
    const render = () => draw(context, { naturalWidth: frame.sourceWidth, naturalHeight: frame.sourceHeight }, frame,
      { x: 500, ground: 450, visibleHeight, facing, fighter, match }).poseV240;
    const before = JSON.stringify(match);
    const contact = render();
    assert.equal(JSON.stringify(match), before);
    assert.equal(contact.support[1], 450);
    assert.ok(Math.abs(contact.bounds[facing > 0 ? 'right' : 'left'] - getXenoTrialsBodyBoundsV105(other).center) < 1e-6);
    assert.ok(contact.bounds.left >= 500 + room.left && contact.bounds.right <= 500 + room.right);
    assert.ok((500 - contact.support[0]) * facing > 0);
    match.hordeV180 = {};
    assert.equal(render().support[0], 500);
    delete match.hordeV180;
    fighter.attack.hit = false;
    assert.equal(render().support[0], 500);
    fighter.attack.hit = true;
    for (const distance of [550, -90]) {
      other.x = 500 + facing * distance;
      assert.equal(render().support[0], 500);
    }
  }
});
