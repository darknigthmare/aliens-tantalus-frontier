import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createDefaultSave, migrateSave, SaveSystem } from '../src/save.js';
import { NACRE_WORLD_PASS16 as world, newRunPass16, depthPatchPass16, steerPass16 } from '../src/nacre-depths-pass16.js';
import { atWreckPass17, emptyWrecksPass17, landWrecksPass17, moveProbePass17,
  normalizeWrecksPass17, replayWreckPass17, wreckStepPass17, WRECKS_PASS17 } from '../src/nacre-wrecks-pass17.js';
import { ART_PASS17 } from '../src/nacre-wrecks-ui-pass17.js';

const first = [[656,202]];
const second = [[765,345],[1130,348],[1240,246],[1440,338],[1640,576]];
const back = [[1610,743],[1522,875],[1170,920],[928,926],[765,755],[754,579],[768,380],[620,329],[260,255],[174,236]];
const west = 'URRRDXURRRRRDX', east = 'DDDXULLLLLUXDLDLX';
const getDepth = s => s.nacreDepthsPass16;
const getState = s => s.nacreWrecksPass17;

function migratedSlot() {
  const s = createDefaultSave();
  delete s.nacreWrecksPass17;
  s.galaxy.unlockedWorldIds.push(world);
  s.galaxy.shipWorldIdV116 = world;
  return migrateSave(s);
}
function cruise(route, saved) {
  const run = saved ? structuredClone(saved) : newRunPass16();
  for (const [x, y] of route) for (let i = 0; i < 205; i++) steerPass16(run, { target: { x,y } });
  return run;
}
function dive(s, route) {
  const d = getDepth(s);
  const patch = depthPatchPass16(s, d.revision, cruise(route, d.run));
  assert(patch);
  return migrateSave({ ...s, ...patch });
}
function next(s, op) {
  return wreckStepPass17(s, getDepth(s).revision, getState(s).revision, op);
}
function pilot(s, route) {
  for (const op of route) {
    const result = next(s, op);
    assert(result.patch, op + ' failed with ' + result.error);
    s = { ...s, ...result.patch };
  }
  return migrateSave(s);
}
const recover = route => ['launch', ...route, 'haul', 'recover'];
function both() {
  const a = pilot(dive(migratedSlot(), first), recover(west));
  return pilot(dive(a, second), recover(east));
}
function land(s, decision = 'fleet', route = back) {
  return landWrecksPass17(s, getDepth(s).revision, getState(s).revision, cruise(route, getDepth(s).run), decision);
}

test('PASS17 a PASS16 slot keeps its logs and orbit. The probe needs an actual contact at low speed', () => {
  const s = migratedSlot();
  assert.deepEqual(getState(s), emptyWrecksPass17());
  assert.equal(next(s, 'launch').error, 'anchor');
  const a = dive(s, first), run = getDepth(a).run;
  assert.equal(atWreckPass17(run), 'west');
  for (const change of [{ vx: 58 }, { events: [] }, { x: run.x + 120 }, { battery: 0 }, { hull: 0 }])
    assert.equal(atWreckPass17({ ...run, ...change }), null);
  assert.equal(next(a, 'R').error, 'inactive');
  const old = dive(a, [...second, ...back]);
  assert.equal(next(old, 'launch').error, 'anchor');
  const legacy = depthPatchPass16(old, getDepth(old).revision, getDepth(old).run, 'archive');
  const previous = { ...old, ...legacy };
  delete previous.nacreWrecksPass17;
  const upgraded = migrateSave(previous);
  assert.deepEqual(getState(upgraded), emptyWrecksPass17());
  assert(getDepth(upgraded).trawlers);
  assert.deepEqual(upgraded.galaxy.resources, previous.galaxy.resources);
});

test('PASS17 routes respect walls, boundaries, the relay, the pump and the numbered latch', () => {
  for (const [site,route] of [['west',west], ['east',east]]) {
    const b = replayWreckPass17(site, '');
    assert.equal(moveProbePass17(b, 'X'), 'station');
    assert.equal(moveProbePass17(b, 'haul'), 'station');
    assert.equal(moveProbePass17(b, 'reel'), 'station');
    assert.equal(moveProbePass17(b, site === 'west' ? 'L' : 'U'), 'wall');
    assert.equal(moveProbePass17(b, ['R']), 'control');
    for (const op of route) assert.equal(moveProbePass17(b, op), '');
    assert(b.read && !b.home);
    assert.equal(b.stage, WRECKS_PASS17[site].stations.length);
    assert.equal(moveProbePass17(b, 'haul'), '');
    assert(b.home && b.read && b.remaining === b.cable);
    assert.deepEqual(replayWreckPass17(site, b.trace), b);
  }
  assert.equal(moveProbePass17(replayWreckPass17('west','URRRR'), 'R'), 'gate');
  assert.equal(moveProbePass17(replayWreckPass17('east','DDLL'), 'L'), 'gate');
  assert.equal(moveProbePass17(replayWreckPass17('west','R'), 'R'), 'wall');
  assert.equal(replayWreckPass17('east', 'DDDXULLLLLDLDLX'), null);
});

test('PASS17 taut and crossed cables stop the probe. Reeling frees one metre and cancels redundant moves', () => {
  const loop = replayWreckPass17('west','URD');
  assert.equal(moveProbePass17(loop, 'L'), 'loop');
  assert.equal(moveProbePass17(loop, 'reel'), '');
  assert.equal(loop.trace, 'UR');
  const board = replayWreckPass17('west', '');
  for (let i = 0; i < 500; i++) {
    assert.equal(moveProbePass17(board, 'R'), '');
    assert.equal(moveProbePass17(board, 'L'), '');
  }
  assert.equal(board.trace, '');
  for (const command of 'URRRDXURRRRRRUU') assert.equal(moveProbePass17(board,command), '');
  assert.equal(board.remaining, 0);
  assert.equal(moveProbePass17(board, 'L'), 'length');
  assert.equal(moveProbePass17(board, 'reel'), '');
  assert.equal(board.remaining, 1);
});

test('PASS17 aborting, stale input, mission ownership and a changed anchorage cannot grant a record', () => {
  const start = dive(migratedSlot(), first);
  const s = pilot(start, ['launch', ...west]);
  assert.equal(next(s, 'recover').error, 'return');
  assert.equal(next(s, 'launch').error, 'inactive');
  assert.equal(land(s, 'fleet', [...second, ...back]), null);
  assert.equal(wreckStepPass17(s, 0, getState(s).revision, 'haul').error,'stale');
  assert.equal(wreckStepPass17(s, getDepth(s).revision, 0, 'haul').error,'stale');
  for (const edit of [q=>q.hub.activeCrisis={id:'open'}, q=>q.strategy.currentOperation={id:'live'},
    q=>q.voyageV188.pending={}, q=>q.galaxy.jumpV116={phase:'charging'}]) {
    const q = structuredClone(s); edit(q);
    assert.equal(next(q,'haul').error,'locked');
  }
  const interrupted = pilot(s, ['withdraw']);
  assert(!getState(interrupted).active && !getState(interrupted).west);
  assert.deepEqual(getDepth(interrupted),getDepth(start));
  const moved = dive(s, second);
  assert.equal(atWreckPass17(getDepth(moved).run), 'east');
  assert.equal(getState(moved).active, null);
  assert.equal(getState(moved).west, null);
});

test('PASS17 saved probe data is replayed. Illegal steps and forged or swapped receipts are discarded', () => {
  const s = both(), state = getState(s);
  assert(state.west && state.east && !state.delivered);
  for (const proof of [state.east, {}, true, { ...state.west, trace: west },
    { ...state.west, trace: 'X' }, { ...state.west, trace: 'U'.repeat(300) },
    { ...state.west, run:{ ...state.west.run,events:[] } }]) {
    const repaired = normalizeWrecksPass17(s, { ...state, west:proof, delivered:true });
    assert(!repaired.west && !repaired.delivered);
    assert.deepEqual(repaired.east, state.east);
  }
  for (const trace of ['DU', 'XX', 'R?', [], 4, 'D'.repeat(180)]) {
    const raw = { ...state, active:{site:'east',depth:getDepth(s).revision,trace} };
    assert.equal(normalizeWrecksPass17(s, raw).active,null);
  }
});

test('PASS17 the paired records are filed once with the beacon, alongside existing fleet or research rewards', () => {
  const s = both(), initial = s.galaxy.resources;
  assert.equal(land(s,'fleet',[]),null);
  assert.equal(landWrecksPass17(s,getDepth(s).revision,0,cruise(back,getDepth(s).run),'fleet'),null);
  assert.equal(land(s,'save'),null);
  const partial = pilot(dive(migratedSlot(),first),recover(west));
  assert.equal(land(partial,'fleet',[...second,...back]).galaxy.resources.research,initial.research);
  for (const decision of ['fleet','archive']) {
    const patch = land(s, decision);
    assert(patch.nacreWrecksPass17.delivered);
    const result = migrateSave({ ...s, ...patch });
    assert.equal(result.galaxy.resources.research,initial.research+(decision==='archive'?13:6));
    assert.equal(result.galaxy.resources.credits,initial.credits+140);
    assert.equal(result.galaxy.resources.fuel,initial.fuel+(decision==='fleet'?3:0));
    assert.equal(getDepth(result).report.choice,decision);
    assert.deepEqual(result.galaxy.completedCampaignIds,[]);
    const replay = pilot(dive(result,first),recover(west));
    const again = land(replay,'return',[...second,...back]);
    assert.deepEqual(again.galaxy.resources,result.galaxy.resources);
    assert.deepEqual(getState(replay).west,getState(result).west);
  }
  const capped = structuredClone(s);
  capped.galaxy.resources.research=999999997;
  assert.equal(land(capped,'archive').galaxy.resources.research,999999999);
  assert.equal(getState(s).delivered,false);
});

test('PASS17 a later dive can complete the pair across different visits after the first chart was filed', () => {
  const a = pilot(dive(migratedSlot(),first),recover(west));
  const delivered = migrateSave({ ...a, ...land(a, 'archive', [...second, ...back]) });
  const b = pilot(dive(delivered, [...first,...second]),recover(east));
  assert.equal(getState(b).delivered, false);
  const result = migrateSave({ ...b, ...land(b,'return') });
  assert.equal(result.galaxy.resources.research,delivered.galaxy.resources.research+6);
  assert.equal(result.galaxy.resources.credits,delivered.galaxy.resources.credits);
  assert(getState(result).delivered);
});

test('PASS17 interrupted storage keeps the previous active berth and cannot split the landing transaction', () => {
  const map = new Map(), storage = {fail:false,getItem:k=>map.get(k)??null,
    setItem(k,v){if(this.fail)throw Error('quota');map.set(k,String(v));},removeItem:k=>map.delete(k)};
  const sys = new SaveSystem(storage);
  sys.newGame(1);
  const a = pilot(dive(migratedSlot(), first),['launch',...'URRRDX']);
  sys.commit(a);
  assert.deepEqual(getState(new SaveSystem(storage).load(1)),getState(a));
  for (const [s,p] of [[a,next(a,'U').patch],[both(),land(both())]]) {
    sys.commit(s);
    const old = sys.exportRawProfileV78();
    storage.fail=true;
    assert.throws(()=>sys.commit(p),{code:'SAVE_WRITE_FAILED'});
    assert.equal(sys.exportRawProfileV78(),old);
    assert.deepEqual(getState(new SaveSystem(storage).load(1)),getState(s));
    storage.fail=false; sys.commit(p);
  }
  const recovered = new SaveSystem(storage).load(1);
  assert(getState(recovered).delivered);
  assert.equal(recovered.galaxy.resources.research,a.galaxy.resources.research+6);
  sys.newGame(2);
  assert.deepEqual(getState(sys.data),emptyWrecksPass17());
});

test('PASS17 both interior scenes use M-19 and three distinct original illustrations with recorded sources', () => {
  const read = path => readFileSync(new URL('../'+path,import.meta.url));
  const receipt = JSON.parse(read('docs/development/FRONTS_PASS17_20261214.json'));
  const hash = path => createHash('sha256').update(read(path)).digest('hex');
  assert.equal(receipt.world,world);
  assert.deepEqual(receipt.tracks['M-19'].sceneIds,['nacre-wheelhouse','nacre-hold']);
  assert.deepEqual(receipt.scenes.map(s=>[s.id,s.score,s.track]),
    receipt.tracks['M-19'].sceneIds.map(id=>[id,'deep','M-19']));
  assert.deepEqual(receipt.images.map(im=>'/'+im.path),Object.values(ART_PASS17));
  assert.equal(new Set(receipt.images.map(im=>im.sha256)).size,3);
  for (const im of receipt.images) {
    const png=read(im.path);
    assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[im.width,im.height]);
    assert.equal(png[25],im.id==='east'?6:2);
    assert.equal(hash(im.path),im.sha256);
    assert.equal(png.length,im.bytes);
    assert.equal(receipt.sha256[im.path],im.sha256);
    assert.equal(im.source,'assets/abyss/pass16/nacre-trawler.png');
    for (const source of im.sources) assert.equal(hash(source),receipt.sha256[source]);
    assert.notEqual(hash(im.source),im.sha256);
    assert.match(receipt.browser.captures[im.capture],/^[a-f0-9]{64}$/);
  }
  assert.deepEqual([WRECKS_PASS17.west.art, WRECKS_PASS17.east.art],['wheelhouse','hold']);
  for (const [id,ship] of Object.entries(WRECKS_PASS17)) {
    assert.equal(receipt.boards[id].cable,ship.cable);
    assert.deepEqual(receipt.boards[id].steps,ship.stations.map(pair=>pair[0]));
    assert.deepEqual(receipt.boards[id].rows,ship.rows);
  }
});
