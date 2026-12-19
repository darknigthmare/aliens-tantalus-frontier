import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { reviewedPostPasse12Tail20261205 } from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 } from './post-passe12-recovery-20261205.mjs';
import { createDefaultSave, migrateSave, SaveSystem } from '../src/save.js';
import { NACRE_WORLD_PASS16 as world, SITES_PASS16 as sites, FIELD_PASS16, REEFS_PASS16 as reefs,
  normalizeDepthsPass16 as normalized, emptyDepthsPass16 as empty, depthLockPass16 as blocked,
  depthPatchPass16 as patch, newRunPass16 as start, steerPass16 as step, hasSitePass16 as reached,
  inRockPass16 as wall, lostPass16 as lost, canReturnPass16 as returning } from '../src/nacre-depths-pass16.js';
import { cameraPass16 as camera, ART_PASS16 as art } from '../src/nacre-depths-ui-pass16.js';

const voyage = [[656,202],[765,345],[1130,348],[1240,246],[1440,338],[1640,576],[1610,743],[1522,875],
  [1170,920],[928,926],[765,755],[754,579],[768,380],[620,329],[260,255],[174,236]];
const direct = [[606,310],[775,395],[765,555],[773,736],[928,926], ...voyage.slice(10)];
const slot = () => {
  const s = createDefaultSave();
  delete s.nacreDepthsPass16;
  s.galaxy.unlockedWorldIds.push(world);
  s.galaxy.shipWorldIdV116 = world;
  return migrateSave(s);
};
function fly(route, run = start()) {
  for (const [x,y] of route) for (let i = 0; i < 205; i++) step(run, { target: { x,y } });
  return run;
}
function apply(s, run, decision) {
  const p = patch(s, s.nacreDepthsPass16.revision, run, decision);
  assert(p, decision);
  return migrateSave({ ...s, ...p });
}

test('PASS16 the orbital visit unlocks a local contract without inventing Act V records', () => {
  const s = createDefaultSave();
  delete s.nacreDepthsPass16;
  assert.deepEqual(migrateSave(s).nacreDepthsPass16, empty());
  s.galaxy.unlockedWorldIds.push(world);
  assert.match(blocked(s), /Visitez/);
  assert.equal(patch(s, 0, start()), null);
  for (const unlock of [
    q => q.galaxy.shipWorldIdV116 = world,
    q => q.strategy.insertionSeenWorldIdsV188 = [world],
    q => q.voyageV188.log.push({ kind:'arrive', b:world })
  ]) {
    const q = structuredClone(s);
    unlock(q);
    assert.equal(blocked(q), '');
    const state = normalized(q);
    assert(normalized(s, state).visited);
    assert.equal(state.run, null);
  }
  assert.equal(slot().storyCampaignV188.act5?.phase === 'complete', false);
  for (const deny of [q => q.strategy.currentOperation = {id:'live'}, q => q.voyageV188.pending = {},
    q => q.voyageV188.transit = {}, q => q.galaxy.jumpV116 = {phase:'charging'},
    q => q.hub.activeCrisis = {id:'open',resolved:false}]) {
    const q = slot(); deny(q);
    assert(blocked(q));
    assert.equal(patch(q, 0, start()), null);
  }
});

test('PASS16 acceleration, drag, brake and sideways current are independent of the frame rate', () => {
  const r = start();
  step(r, {x:1, y:1});
  assert(r.x > 174 && r.y > 236 && Math.hypot(r.vx,r.vy) < 24);
  const drift = structuredClone(r), braking = structuredClone(r);
  for (let i=0;i<20;i++) { step(drift, {}); step(braking, {brake:true}); }
  assert(drift.x > braking.x && braking.x > r.x);
  const a = {...start(),x:883,y:385}, b = structuredClone(a);
  for (let i=0;i<40;i++) {step(a,{}); step(b,{brake:true});}
  assert(a.x>b.x && a.y>b.y);
  const left = {...start(),x:580}; step(left,{x:-1});
  assert.equal(left.facing,-1);
  for (const [x,y] of reefs) assert(wall(x,y));
  for (const {x,y} of Object.values(sites)) assert(!wall(x,y));
  assert.deepEqual(camera(start()), {x:0,y:0});
  assert.deepEqual(camera({x:2000,y:1100}), {x:fieldWidth(), y:616});
  function fieldWidth() {return FIELD_PASS16.width - FIELD_PASS16.viewport[0];}
});

test('PASS16 a high-speed pass does not recover a log and a stable reading resumes on the next frame', () => {
  const r = start();
  for(let i=0;i<120;i++) step(r,{x:1});
  assert(!reached(r,'west'));
  let countdown=200;
  while(r.dwell < 23 && countdown-- > 0) step(r,{target:sites.west});
  assert.equal(r.dwell,23);
  let s = apply(slot(),r);
  assert.deepEqual(s.nacreDepthsPass16.run,r);
  const resumed = structuredClone(s.nacreDepthsPass16.run);
  for(let i=0;i<20;i++) step(resumed,{target:sites.west});
  assert(reached(resumed,'west'));
  s = apply(s,resumed);
  const parked = structuredClone(s.nacreDepthsPass16.run);
  for(let i=0;i<80;i++) step(parked,{brake:true});
  assert.equal(parked.events.length,1);
  assert.equal(patch(s,0,parked),null);
  assert.equal(patch(s,2,r),null);
  assert.equal(patch(s,2,parked,'fleet'),null);
});

test('PASS16 impacts take hull, a failed dive can restart, and the charging buoy works just once', () => {
  const r = start();
  for(let i=0;i<150;i++) step(r,{x:-1});
  assert(r.hull < 100 && !wall(r.x,r.y));
  const reload = fly(voyage.slice(0,4));
  assert(reached(reload,'charge') && reload.battery>98);
  for(let i=0;i<100;i++) step(reload,{brake:true});
  assert.equal(reload.events.filter(e=>e.id==='charge').length,1);
  const s=slot();
  assert.equal(patch(s,0,r,'retry'),null);
  for(let i=0;i<16000&&!lost(r);i++) step(r,{brake:true});
  assert(lost(r));
  const stranded=apply(s,r);
  const retry=apply(stranded,r,'retry');
  assert.deepEqual(retry.nacreDepthsPass16.run,start());
  assert.deepEqual(retry.galaxy.resources,s.galaxy.resources);
});

test('PASS16 two distinct return choices, a later salvage bonus and replay grant only once', () => {
  const initial = slot();
  const shortcut=fly(direct), all=fly(voyage);
  assert(returning(shortcut)&&returning(all));
  assert.equal(all.hull,100);
  assert.deepEqual(shortcut.events.map(e=>e.id),['beacon']);
  assert.deepEqual(all.events.map(e=>e.id),['west','charge','east','beacon']);
  assert.equal(patch(initial,0,shortcut,'return'),null);
  const fleet=apply(initial,all,'fleet');
  assert.equal(fleet.galaxy.resources.fuel,initial.galaxy.resources.fuel+3);
  assert.equal(fleet.galaxy.resources.credits,initial.galaxy.resources.credits+140);
  assert.equal(fleet.galaxy.worldState[world].stability,Math.min(100,initial.galaxy.worldState[world].stability+5));
  assert.equal(fleet.nacreDepthsPass16.run,null);
  assert.equal(patch(fleet,1,all,'archive'),null);
  const archive=apply(initial,shortcut,'archive');
  assert.equal(archive.galaxy.resources.research,initial.galaxy.resources.research+7);
  assert.equal(archive.galaxy.resources.credits,initial.galaxy.resources.credits);
  const second=apply(archive,all,'return'), third=apply(second,all,'return');
  assert.equal(second.galaxy.resources.credits,initial.galaxy.resources.credits+140);
  assert.deepEqual(second.galaxy.resources,third.galaxy.resources);
  assert.deepEqual(third.nacreDepthsPass16.report,archive.nacreDepthsPass16.report);
  assert.deepEqual(third.galaxy.completedCampaignIds,[]);
});

test('PASS16 malformed depth, power and fabricated or repeated site entries are rejected', () => {
  const s = slot(), full=fly(voyage);
  for (const edit of [
    q=>q.x=-1, q=>q.battery=200, q=>q.vy=NaN, q=>q.ticks=1, q=>q.events[0].id='dock',
    q=>q.events[0].x=10, q=>q.events.push(q.events[0]), q=>q.events[1].tick=5,
    q=>q.events[2].id='west', q=>{q.x=406;q.y=523;}
  ]) {
    const bad=structuredClone(full); edit(bad);
    assert.equal(patch(s,0,bad,'fleet'),null);
    const imported=normalized(s,{schema:16,run:bad,visited:true,report:{choice:'fleet',run:bad},trawlers:bad});
    assert.equal(imported.run,null); assert.equal(imported.report,null); assert.equal(imported.trawlers,null);
  }
  const invalid=normalized(s,{schema:16,visited:true,run:start(),report:true,trawlers:true});
  assert.equal(invalid.report,null);
});

test('PASS16 the return transaction survives reload and a failed storage write publishes nothing', () => {
  const map=new Map(), storage={fail:false,getItem:k=>map.get(k)??null,setItem(k,v){if(this.fail)throw Error('quota');map.set(k,String(v));},
    removeItem:k=>map.delete(k)};
  const sys=new SaveSystem(storage);
  sys.newGame(1); sys.commit(slot());
  const run = fly(voyage.slice(0,4));
  sys.commit(patch(sys.data,0,run));
  const loaded = new SaveSystem(storage).load(1);
  assert.deepEqual(loaded.nacreDepthsPass16.run,run);
  const plan = patch(loaded,1,fly(voyage.slice(4),structuredClone(run)),'fleet');
  assert(plan);
  const initial=sys.exportRawProfileV78();
  storage.fail=true;
  assert.throws(()=>sys.commit(plan),{code:'SAVE_WRITE_FAILED'});
  assert.equal(sys.exportRawProfileV78(),initial);
  assert.equal(sys.data.nacreDepthsPass16.report,null);
  storage.fail=false; sys.commit(plan);
  const after=new SaveSystem(storage).load(1);
  assert.equal(after.nacreDepthsPass16.report.choice,'fleet');
  assert.equal(after.galaxy.resources.credits,3340);
  sys.newGame(2);
  assert.deepEqual(sys.data.nacreDepthsPass16,empty());
});

test('PASS16 the two scenes use the registered orbit, deep score and original illustrated assets', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url));
  const digest = bytes => createHash('sha256').update(bytes).digest('hex');
  const source = read('docs/development/FRONTS_PASS16_20261214.json');
  assert.equal(digest(source), '177f0618b33cd21d98ec3a524dd8bd4c44d8711cb0f410eb03b66f928b1a8209');
  const receipt = JSON.parse(source);
  assert.equal(receipt.world, world);
  assert.deepEqual(receipt.tracks['M-19'].sceneIds, ['nacre-depths', 'nacre-trawlers']);
  assert.deepEqual(receipt.scenes.map(s => [s.id,s.score,s.track]),
    receipt.tracks['M-19'].sceneIds.map(id => [id,'deep','M-19']));
  assert.deepEqual(receipt.images.map(im => '/' + im.path),Object.values(art));
  assert.equal(receipt.images.length,2);
  for (const im of receipt.images) {
    const png = read(im.path);
    assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)], [im.width,im.height]);
    assert.equal(png[25], im.id === 'trawler' ? 6 : 2);
    assert.equal(im.sha256, receipt.sha256[im.path]);
    assert.equal(im.source,'assets/abyss/v188/manta-6-hull.png');
  }
  for (const [path, sha] of Object.entries(receipt.sha256)) {
    // A later campaign can extend a shared file. Verify its live bytes and
    // reproduce the exact PASS16 bytes, including this test and the save file.
    const bytes = read(path);
    const current = reviewedPostPasse12Tail20261205(path, sha);
    assert.equal(digest(bytes), current, path);
    const original = current === sha ? bytes : stripPostPasse12Links20261205(path, bytes, sha);
    assert.equal(digest(original), sha, path);
  }
});
