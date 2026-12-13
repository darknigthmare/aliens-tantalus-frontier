import test from 'node:test';
import assert from 'node:assert/strict';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96, XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { getXenoTrialsBodyGapV105, getXenoTrialsBodyBoundsV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { XENO_TRIALS_PAINTED_FRAMES_V252 as prior, getXenoTrialsPaintedEntriesV252 } from '../src/xeno-trials-painted-atlas-v252.js';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V253 as added, XENO_TRIALS_PAINTED_FRAMES_V253 as all,
  getXenoTrialsPaintedEntriesV253 as entries, getXenoTrialsPaintedNativePoseV253 as pose,
  getXenoTrialsPaintedAssetsV253 as assets, getXenoTrialsPaintedFighterEnvelopeV253 as envelope,
  getXenoTrialsPaintedEnvelopeV253 as bounds, drawXenoTrialsPaintedFrameV253 as draw } from '../src/xeno-trials-painted-atlas-v253.js';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const cases = [
  ['import-engineer-behemotsuit', 'heavy', 'guard'],
  ['import-engineer-original-space-jokey-variant', 'heavy', 'guard'],
  ['import-engineer-wararmor', 'heavy', 'guard'],
  ['import-engineer-woman', 'light', 'guard'],
  ['import-joe-battle', 'heavy', 'guard'],
  ['import-joe-hazmat', 'heavy', 'guard'],
  ['import-joe-tactical', 'light', 'guard'],
  ['import-synth-eloise', 'light', 'guard']
];

test('the new sheets extend the original editions without shadowing an existing native phase', () => {
  assert.equal(added.length, cases.length * 4);
  assert.deepEqual(all.slice(added.length), prior);
  assert.equal(new Set(assets()).size, 146 + cases.length);
  const key = row => JSON.stringify([row.fighterId, row.variant, row.kind, row.action, row.phase]);
  const seen = new Set(prior.map(key));
  for (const frame of added) {
    assert.ok(!seen.has(key(frame)), frame.id);
    seen.add(key(frame));
    assert.ok(isPublicDistributionPathV86(frame.path.slice(1), { built: true }));
  }
  assert.equal(isPublicDistributionPathV86('assets/openai/xeno-trials-v253/humanoid/unlisted.png', { built: true }), false);
  assert.equal(isPublicDistributionPathV86('scripts/verify-xeno-trials-painted-atlas-v253.mjs', { built: true }), false);
});

for (const [id, attack, passive] of cases) test(id + ' earns all four crops through native inputs', () => {
  const match = createXenoTrialsMatchV96({ playerId: id, opponentId: 'runner', introSeconds: 0,
    seed: 253, exhibitionV232: { mode: 'duel', controls: 'local', assists: false } });
  const step = input => stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, input, {});
  const [player, opponent] = match.fighters;
  const art = getXenoTrialsArtV96(id, null);
  assert.deepEqual(getXenoTrialsPaintedEntriesV252(player, art), []);
  assert.equal(entries(player, art).length, 4);
  for (const changed of [{ ...art, sourceFacing: -art.sourceFacing }, { ...art, path: '/foreign' },
    { ...art, sourceRectV209: [0, 0, 20, 20] }, { ...art, sha256: '0'.repeat(64) }]) {
    assert.ok(!entries(player, changed).some(f => f.visualRevision === 253));
  }
  const height = getXenoTrialsRenderMetricsV110(id, null).visibleHeight;
  const visible = new Set();
  function observe() {
    const spec = player.attack && getXenoTrialsAttackV147(getXenoTrialsFighterV96(id), player.attack.kind,
      XENO_TRIALS_ATTACKS_V96[player.attack.kind]);
    const frame = pose(player, art, { spec, phase: match.phase });
    if (!frame || frame.visualRevision !== 253) return;
    assert.equal(pose(player, art, { spec, reducedMotion: true }), null);
    assert.equal(pose({ ...player, y: 1 }, art, { spec }), null);
    for (const facing of [-1, 1]) {
      const body = bounds(frame, height, facing);
      const room = envelope({ ...player, facing }, art, height);
      assert.ok(body.left >= room.left && body.right <= room.right && body.top <= room.top && body.bottom <= room.bottom);
    }
    visible.add(frame.phase || frame.kind);
  }
  const stance = { guard: true };
  for (let i = 0; i < 6; i++) { step(stance); observe(); }
  for (let i = 0; i < 60; i++) step({});
  for (let i = 0; i < 600 && getXenoTrialsBodyGapV105(player, opponent) > 10; i++) step({ right: true });
  const before = opponent.hp;
  const strike = { [attack]: true };
  for (let i = 0; i < 150; i++) { step(i === 0 ? strike : {}); observe(); }
  assert.ok(opponent.hp < before);
  assert.deepEqual([...visible], [passive, 'windup', 'contact', 'recovery']);
});

test('confirmed strikes reach the facing body within one planted half-stride, without changing simulation state', () => {
  const context = { save() {}, restore() {}, translate() {}, scale() {}, drawImage() {} };
  // Distances measured on the first damage tick of the eight mirror matches.
  for (const [index, offset] of [108, -26, 51, -28, -10, 25, 4, -50].entries()) for (const facing of [-1, 1]) {
    const [id, kind] = cases[index];
    const frame = added.find(row => row.fighterId === id && row.phase === 'contact');
    const fighter = { id, x: 500, y: 0, facing, attack: { kind, hit: true } };
    const other = { id, x: 500, y: 0, facing: -facing };
    const match = { fighters: facing === 1 ? [fighter, other] : [other, fighter] };
    const visibleHeight = getXenoTrialsRenderMetricsV110(id, null).visibleHeight;
    const room = envelope(fighter, getXenoTrialsArtV96(id, null), visibleHeight);
    const layout = bounds(frame, visibleHeight, facing);
    const edge = facing === 1 ? 'right' : 'left';
    other.x += fighter.x + layout[edge] + facing * offset - getXenoTrialsBodyBoundsV105(other).center;
    const { center, width } = getXenoTrialsBodyBoundsV105(other);
    const image = { naturalWidth: frame.sourceWidth, naturalHeight: frame.sourceHeight };
    const render = () => draw(context, image, frame, { x: fighter.x, ground: 450, fighter, facing, visibleHeight, match }).poseV240;
    const before = JSON.stringify(match);
    const hit = render();
    assert.equal(JSON.stringify(match), before);
    assert.equal(hit.support[1], 450);
    assert.ok(Math.abs(hit.bounds[edge] - center) <= width / 2, id);
    const shadow = getXenoTrialsBodyBoundsV105(fighter).center;
    const planted = [shadow, fighter.x].some(x => Math.abs(hit.support[0] - x) <= Math.abs(frame.supports[0][0] - frame.rootX) * layout.scale + 1e-6);
    assert.ok(planted);
    if (Math.abs(offset) > width / 2) assert.ok(Math.abs(hit.bounds[edge] - other.x) <= width / 4, id);
    assert.ok(hit.bounds.left >= fighter.x + room.left - 1e-6 && hit.bounds.right <= fighter.x + room.right + 1e-6);
    if (Math.abs(offset) <= width / 2) assert.equal(hit.support[0], fighter.x);
    for (const [actor, key, value] of [[match, 'hordeV180', {}], [match, 'coopV234', {}], [fighter, 'assistV232', true],
      [fighter.attack, 'hit', false], [fighter, 'y', 30], [other, 'y', 15], [other, 'x', 500 - facing * 100], [other, 'x', 500 + facing * 600]]) {
      const original = actor[key];
      actor[key] = value;
      assert.equal(render().support[0], fighter.x);
      actor[key] = original;
    }
  }
});
