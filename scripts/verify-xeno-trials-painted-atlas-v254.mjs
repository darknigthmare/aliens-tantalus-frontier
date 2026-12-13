import test from 'node:test';
import assert from 'node:assert/strict';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96, XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { getXenoTrialsBodyGapV105, getXenoTrialsBodyBoundsV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { XENO_TRIALS_PAINTED_FRAMES_V253 as prior, getXenoTrialsPaintedEntriesV253 } from '../src/xeno-trials-painted-atlas-v253.js';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V254 as added, XENO_TRIALS_PAINTED_FRAMES_V254 as all,
  getXenoTrialsPaintedEntriesV254 as entries, getXenoTrialsPaintedNativePoseV254 as pose,
  getXenoTrialsPaintedAssetsV254 as assets, getXenoTrialsPaintedFighterEnvelopeV254 as envelope,
  getXenoTrialsPaintedEnvelopeV254 as bounds, drawXenoTrialsPaintedFrameV254 as draw } from '../src/xeno-trials-painted-atlas-v254.js';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const cases = [
  ['import-blue-drone', 'light', 'guard'],
  ['import-blue-queen', 'heavy', 'guard'],
  ['import-synth-jerri-1', 'light', 'guard'],
  ['import-synth-jerri-2', 'heavy', 'guard'],
  ['import-alien-king-from-alien-extemrination', 'heavy', 'guard'],
  ['import-green-alien-king', 'heavy', 'guard'],
  ['import-xeno-kingrogue', 'heavy', 'guard'],
  ['import-xeno-spacejokeygiant', 'heavy', 'guard'],
  ['import-xeno-gorillaxeno', 'heavy', 'guard']
];

test('the new sheets extend the original editions without shadowing an existing native phase', () => {
  assert.equal(added.length, cases.length * 4 + 4);
  assert.deepEqual(all.slice(added.length), prior);
  assert.equal(new Set(assets()).size, 154 + cases.length + 1);
  const key = row => JSON.stringify([row.fighterId, row.variant, row.kind, row.action, row.phase, row.walkIndex]);
  const seen = new Set(prior.map(key));
  for (const frame of added) {
    assert.ok(!seen.has(key(frame)), frame.id);
    seen.add(key(frame));
    assert.ok(isPublicDistributionPathV86(frame.path.slice(1), { built: true }));
  }
  assert.equal(isPublicDistributionPathV86('assets/openai/xeno-trials-v254/humanoid/unlisted.png', { built: true }), false);
  assert.equal(isPublicDistributionPathV86('scripts/verify-xeno-trials-painted-atlas-v254.mjs', { built: true }), false);
});

for (const [id, attack, passive] of cases) test(id + ' earns all four crops through native inputs', () => {
  const match = createXenoTrialsMatchV96({ playerId: id, opponentId: 'runner', introSeconds: 0,
    seed: 254, exhibitionV232: { mode: 'duel', controls: 'local', assists: false } });
  const step = input => stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, input, {});
  const [player, opponent] = match.fighters;
  const art = getXenoTrialsArtV96(id, null);
  assert.deepEqual(getXenoTrialsPaintedEntriesV253(player, art), []);
  assert.equal(entries(player, art).length, id === 'import-blue-drone' ? 8 : 4);
  for (const changed of [{ ...art, sourceFacing: -art.sourceFacing }, { ...art, path: '/foreign' },
    { ...art, sourceRectV209: [0, 0, 20, 20] }, { ...art, sha256: '0'.repeat(64) }]) {
    assert.ok(!entries(player, changed).some(f => f.visualRevision === 254));
  }
  const height = getXenoTrialsRenderMetricsV110(id, null).visibleHeight;
  const visible = new Set();
  function observe() {
    const spec = player.attack && getXenoTrialsAttackV147(getXenoTrialsFighterV96(id), player.attack.kind,
      XENO_TRIALS_ATTACKS_V96[player.attack.kind]);
    const frame = pose(player, art, { spec, phase: match.phase });
    if (!frame || frame.visualRevision !== 254) return;
    assert.equal(pose(player, art, { spec, reducedMotion: true }), null);
    assert.equal(pose({ ...player, y: 1 }, art, { spec }), null);
    for (const facing of [-1, 1]) {
      const body = bounds(frame, height, facing);
      const room = envelope({ ...player, facing }, art, height);
      assert.ok(body.left >= room.left && body.right <= room.right && body.top <= room.top && body.bottom <= room.bottom);
    }
    if (frame.kind !== 'walk') visible.add(frame.phase || frame.kind);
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

test('the four painted steps are locked to travel, reverse naturally and yield to other grounded states', () => {
  const id = 'import-blue-drone', art = getXenoTrialsArtV96(id, null);
  const visibleHeight = getXenoTrialsRenderMetricsV110(id).visibleHeight;
  const step = visibleHeight / 451;
  for (const facing of [-1, 1]) {
    const fighter = { id, hp: 100, facing, y: 0, x: 0, previousInput: { right: facing === 1, left: facing === -1 } };
    const distances = [0,118,236,359.5,483];
    for (const direction of [1,-1]) {
      const cycle = distances.map(n => {
        fighter.x = n*facing*direction*step;
        fighter.previousInput = { right: facing*direction === 1, left: facing*direction === -1 };
        return pose(fighter, art).walkIndex;
      });
      assert.deepEqual(cycle, direction > 0 ? [0,1,2,3,0] : [0,3,2,1,0]);
    }
    for (const state of [{ previousInput: {} }, { previousInput: { left:true, right:true } }, { attack: {kind:'air'} },
      { guard:true }, { stun:.2 }, { y:1 }, { movesetV207: { low:true } }, { hp:0 }, { assistV232:true }]) {
      assert.notEqual(pose({ ...fighter, ...state }, art)?.kind, 'walk');
    }
    for (const options of [{phase:'intro'}, {reducedMotion:true}, {cue: {state:'hurt'}}])
      assert.equal(pose(fighter, art, options), null);
  }
});

test('travel is sampled on the actual local match, including a reverse and a stop', () => {
  const id = 'import-blue-drone', art = getXenoTrialsArtV96(id, null);
  const match = createXenoTrialsMatchV96({ playerId:id, opponentId:'runner', introSeconds:0, seed:254,
    exhibitionV232: {mode:'duel',controls:'local',assists:false} });
  const player = match.fighters[0];
  const advance = input => { stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, input, {}); return pose(player, art)?.walkIndex; };
  for (const input of [{ left:true }, { right:true }]) {
    const sequence = [];
    for (let i=0; i<270; i++) {
      const current = advance(input);
      if (current !== undefined && sequence.at(-1) !== current) sequence.push(current);
    }
    assert.equal(new Set(sequence).size, 4);
    for (let j=1; j<sequence.length; j++) assert.equal((sequence[j]-sequence[j-1]+4)%4, input.left ? 3 : 1);
    assert.equal(advance({}),undefined);
  }
});

test('heavy corrections only align a confirmed grounded impact within its measured stance and camera envelope', () => {
  for (const frame of added.filter(f => f.action === 'heavy' && f.phase === 'contact')) for (const facing of [-1, 1]) {
    const id = frame.fighterId, x = 500;
    const fighter = { id, x, facing, y:0, attack:{ hit:true, kind:'heavy' } };
    const other = { id, x, facing:-facing, y:0 };
    const visibleHeight = getXenoTrialsRenderMetricsV110(id).visibleHeight;
    const l = bounds(frame, visibleHeight, facing), edge = facing > 0 ? 'right' : 'left';
    const reach = envelope(fighter,getXenoTrialsArtV96(id),visibleHeight);
    other.x += x + l[edge] + facing * 32 - getXenoTrialsBodyBoundsV105(other).center;
    const match = { fighters: [fighter,other] };
    const ctx = { save(){},restore(){},scale(){},translate(){},drawImage(){} };
    const render = () => draw(ctx, { naturalWidth:frame.sourceWidth, naturalHeight:frame.sourceHeight }, frame,
      { fighter, x, facing, visibleHeight, ground:450, match }).poseV240;
    const before = structuredClone(match);
    const strike = render();
    assert.deepEqual(match,before);
    assert.equal(strike.support[1],450);
    const delta = facing * (strike.support[0]-x);
    assert.ok(delta > 0 && delta <= Math.abs(frame.rootX-frame.supports[0][0])*l.scale + 1e-6);
    assert.ok(strike.bounds.left >= x+reach.left-1e-6 && strike.bounds.right <= x+reach.right+1e-6);
    for (const [owner,key,value] of [[match,'hordeV180',{}],[match,'coopV234',{}],[fighter,'assistV232',true],
      [other,'y',2],[fighter,'y',1],[fighter.attack,'hit',false],[other,'x',x-50*facing],[other,'x',x+1800*facing]]) {
      const previous = owner[key]; owner[key] = value;
      assert.equal(render().support[0],x);
      owner[key] = previous;
    }
  }
});
