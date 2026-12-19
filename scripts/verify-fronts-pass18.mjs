import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { reviewedPostPasse12Tail20261205 } from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 } from './post-passe12-recovery-20261205.mjs';
import { createDefaultSave, migrateSave, SaveSystem } from '../src/save.js';
import { queensLockReasonV188, QUEENS_NACRE_WORLD_ID_V188 as world, receiveQueensCallV188,
  acceptQueensCallV188, applyQueensOperationResultV188 } from '../src/side-campaign-queens-v188.js';
import { CROSSINGS_PASS18, driftPass18, emptyWatchPass18, normalizeWatchPass18, previewWatchPass18,
  replayWatchPass18, watchLockPass18, watchStepPass18 } from '../src/nacre-lighthouse-pass18.js';
import { ART_PASS18 } from '../src/nacre-lighthouse-ui-pass18.js';

const watch = s => s.nacreWatchPass18;
const state = s => replayWatchPass18(watch(s).trace);
const light = 'AABE', scan = 'UEDDDEDDDE';
const channels = ['UFDDFUUU','UUUFFFDD','FUDDFUFD'];
const skipped = ['UFFFUFFF','FUFUUFDD','FUDUDFFD'];
const moor = ['UUUFDDE','UUUFFDDE','UUUUDDFDE'];
const route = (paths=channels) => light + scan + paths.map((path,i) => path + moor[i]).join('');
const send = (s, op) => watchStepPass18(s, watch(s).revision, op);
function move(s, op) {
  const { patch, error } = send(s, op);
  assert.ok(patch, op + ' · ' + error);
  return { ...s, ...patch };
}
const advance = (s, trace) => [...trace].reduce(move,s);
function slot(quay=true) {
  const s = createDefaultSave();
  delete s.nacreWatchPass18; // Pre-PASS18 slot after Act V.
  s.storyCampaignV188.act5={ schema:188, phase:'complete', decision:{ option:'hold', ending:'freight-first' } };
  receiveQueensCallV188(s); acceptQueensCallV188(s);
  s.galaxy.shipWorldIdV116=world;
  if (quay) applyQueensOperationResultV188(s,{success:true,campaignId:'queens-1-1-quai'});
  return migrateSave(s);
}

test('PASS18 opens with the original escort contract, after the quay, under a live Nacre-7 orbit', () => {
  assert(watchLockPass18(createDefaultSave()));
  const early = slot(false);
  assert.equal(queensLockReasonV188(early,'queens-l-canots'),'arrival');
  assert.equal(send(early,'A').error,'locked');
  const s = slot();
  assert.equal(watchLockPass18(s),'');
  assert.deepEqual(watch(s),emptyWatchPass18());
  assert.equal(watchStepPass18(s,1,'A').error,'stale');
  for (const edit of [s=>s.galaxy.shipWorldIdV116='world-63-nacre-7-depths',
    s=>s.hub.activeCrisis={id:'open'},s=>s.strategy.currentOperation={id:'active'},
    s=>s.voyageV188.pending={},s=>s.voyageV188.transit={},s=>s.galaxy.jumpV116={phase:'charging'}]) {
    const blocked=structuredClone(s); edit(blocked);
    assert.equal(send(blocked,'A').error,'locked');
    assert.notEqual(watchLockPass18(blocked,'en'),'');
  }
});

test('PASS18 geared contacts, wrap, lamp, distinct responses and cyclic beam', () => {
  const s=slot();
  for(const op of [null,[],{},'AA','a','constructor']) assert.equal(send(s,op).error,'input');
  assert.equal(send(s,'E').error,'power');
  assert.equal(send(s,'R').error,'empty');
  assert.deepEqual(state(move(s,'A')).dials,[5,1,0]);
  assert.deepEqual(state(move(s,'C')).dials,[3,2,1]);
  assert.equal(watch(advance(s,'AAAAAA')).trace,'');
  const lit=advance(s,light);
  assert.equal(state(lit).phase,'signal');
  assert.equal(send(lit,'E').error,'signal');
  assert.equal(state(advance(lit,'UU')).beam,6);
  assert.equal(send(advance(lit,'UE'),'E').error,'signal');
  assert.equal(watch(advance(lit,'UD')).trace,light);
  assert.deepEqual(state(advance(lit,scan)).found,[0,1,2]);
  assert.equal(state(advance(lit,'UUEDEDDDE')).phase,'channel');
});

test('PASS18 a reef or margin stops the manoeuvre, the tide changes at anchor and undo restores the previous crossing', () => {
  const s=advance(slot(),light+scan), a=move(s,'U');
  assert.equal(send(s,'F').error,'reef');
  assert.equal(send(s,'W').error,'slack');
  assert.equal(driftPass18(state(a)),1);
  assert.equal(driftPass18(state(move(a,'W'))),-1);
  assert.deepEqual(state(advance(a,'WW')),state(a));
  assert.equal(send(move(a,'W'),'U').error,'reef');
  assert.equal(state(move(a,'F')).row,2);
  assert.equal(state(advance(a,'WD')).row,1);
  assert.deepEqual(state(advance(a,'WRR')),state(s));
  assert.equal(state(advance(s,channels[0])).phase,'pier');
  assert.equal(state(advance(s,channels[0]+'R')).column,7);
});

test('PASS18 all eight buoy combinations are navigable on their charts, with clean berths at speed one', () => {
  for(let mask=0;mask<8;mask++) {
    let s=advance(slot(),light+scan);
    const records=[];
    for (let i=0;i<3;i++) {
      const chart=CROSSINGS_PASS18[i];
      assert.equal(chart.rows.flatMap(r=>r.split('')).filter(tile=>tile==='*').length,1);
      assert.deepEqual(chart.rows.map(row=>row.length),[9,9,9,9,9]);
      assert.equal(state(s).row,chart.start);
      const take=Boolean(mask & (1<<i));
      if (take) records.push(i);
      s=advance(s,(take?channels:skipped)[i]);
      assert.equal(state(s).row,chart.berth);
      assert.equal(state(s).left,chart.length);
      assert.deepEqual(state(s).records,records);
      assert.equal(send(s,'E').error,'distance');
      s=advance(s,moor[i].slice(0,-1));
      assert.equal(state(s).left,0);
      assert.equal(state(s).speed,1);
      assert.equal(send(s,'F').error,'tie');
      s=move(s,'E');
      assert.equal(state(s).landed,i+1);
    }
    assert.equal(state(s).phase,'file');
    assert.equal(move(s,'ship').galaxy.resources.research,s.galaxy.resources.research+records.length);
  }
});

test('PASS18 a fast approach is refused without consuming a step, safe braking and retry stay available', () => {
  const s=advance(slot(),light+scan+channels[0]);
  assert.equal(send(s,'F').error,'motor');
  const fast=advance(s,'UUU'), saved=structuredClone(fast);
  assert.equal(send(fast,'U').error,'fast');
  assert.equal(state(advance(fast,'FDDE')).landed,1);
  assert.deepEqual(fast,saved);
  const view=state(fast),before=structuredClone(view);
  assert.equal(previewWatchPass18(view,'D').next.speed,2);
  assert.deepEqual(view,before);
});

test('PASS18 save replay derives signals, routes, speed and reports, rejecting impossible histories', () => {
  const s=slot();
  for(const trace of [7,{},['A'],null,'E','A'.repeat(385),light+'E',light+scan+'F',route()+'E']) {
    assert.equal(replayWatchPass18(trace),null);
    assert.equal(normalizeWatchPass18({...watch(s),trace}).trace,'');
  }
  const valid=advance(s,route());
  assert.deepEqual(state(migrateSave(valid)),state(valid));
  for(const report of [null,{trace:'E',choice:'ship'},{trace:light,choice:'harbour'},
    {trace:route(),choice:'return'},{trace:route(),choice:['ship']},{choice:'ship',records:999}])
    assert.equal(normalizeWatchPass18({...watch(valid),report}).report,null);
  assert.equal(send(s,'ship').error,'file');
  assert.equal(send(valid,'return').error,'file');
  const departed=structuredClone(valid);
  departed.galaxy.shipWorldIdV116='world-05-lethe';
  assert.equal(send(departed,'ship').error,'locked');
  assert.deepEqual(watch(migrateSave(departed)),watch(valid));
});

test('PASS18 first outcome is atomic, capped and never closes or pays the V188 field operations', () => {
  const s=slot(), first=advance(s,route());
  assert.deepEqual(s.galaxy,first.galaxy);
  for(const choice of ['harbour','ship']) {
    const saved=migrateSave(move(first,choice));
    assert.equal(saved.galaxy.worldState[world].stability,s.galaxy.worldState[world].stability+(choice==='harbour'?6:0));
    assert.equal(saved.galaxy.resources.fuel,s.galaxy.resources.fuel+(choice==='ship'?4:0));
    assert.equal(saved.galaxy.resources.research,s.galaxy.resources.research+3);
    assert.deepEqual(saved.galaxy.completedCampaignIds,s.galaxy.completedCampaignIds);
    assert.deepEqual(saved.sideCampaignsV188,s.sideCampaignsV188);
    const replay=advance(saved,route(skipped));
    for(const op of ['harbour','ship']) assert.equal(send(replay,op).error,'file');
    const next=migrateSave(move(replay,'return'));
    assert.deepEqual(next.galaxy,saved.galaxy);
    assert.deepEqual(watch(next).report,watch(saved).report);
  }
  first.galaxy.worldState[world].stability=99;
  first.galaxy.resources.research=first.galaxy.resources.fuel=999999998;
  assert.equal(move(first,'harbour').galaxy.worldState[world].stability,100);
  assert.equal(move(first,'ship').galaxy.resources.fuel,999999999);
  assert.equal(move(first,'ship').galaxy.resources.research,999999999);
});

test('PASS18 old slots, quota failure in the pass and at the pier, retry and profile isolation', () => {
  const store=new Map(),storage={ fail:false,getItem:k=>store.get(k)??null,
    setItem(k,v){ if(this.fail)throw Error('quota'); store.set(k,String(v)); },removeItem:k=>store.delete(k) };
  const sys=new SaveSystem(storage);
  sys.newGame(1);
  const s=slot();
  for(const [trace,op] of [[light+scan+'U','W'],[route(),'harbour']]) {
    const old=advance(s,trace), change=send(old,op).patch;
    sys.commit(old);
    const before=sys.exportRawProfileV78();
    storage.fail=true;
    assert.throws(()=>sys.commit(change),{code:'SAVE_WRITE_FAILED'});
    assert.equal(sys.exportRawProfileV78(),before);
    assert.deepEqual(watch(new SaveSystem(storage).load(1)),watch(old));
    storage.fail=false; sys.commit(change);
    assert.deepEqual(watch(new SaveSystem(storage).load(1)),change.nacreWatchPass18);
  }
  sys.newGame(2);
  assert.deepEqual(watch(sys.data),emptyWatchPass18());
});

test('PASS18 original art, source hashes and three playable scenes share the released M-19 assignment', () => {
  const read = path => readFileSync(new URL('../'+path,import.meta.url));
  const digest = bytes => createHash('sha256').update(bytes).digest('hex');
  const hash = path => digest(read(path));
  const source = read('docs/development/FRONTS_PASS18_20261214.json');
  assert.equal(digest(source), '928a98a8372ee3a4eecedcbb7e32e9b8f3572b41ba22df5b662025d70de549cc');
  const receipt = JSON.parse(source);
  assert.equal(receipt.world,world);
  assert.deepEqual(receipt.tracks['M-19'].sceneIds,['nacre-lighthouse','nacre-channel','nacre-pier']);
  assert.deepEqual(receipt.scenes.map(s=>[s.id,s.score,s.track]),
    receipt.tracks['M-19'].sceneIds.map(id=>[id,'deep','M-19']));
  assert.deepEqual(receipt.images.map(im=>'/'+im.path),Object.values(ART_PASS18));
  assert.equal(new Set(receipt.images.map(im=>im.sha256)).size,4);
  assert.deepEqual(CROSSINGS_PASS18,receipt.crossings);
  assert.equal(receipt.browser.status,'passed');
  assert.deepEqual(receipt.browser.errors,[]);
  assert.deepEqual(receipt.browser.httpErrors,[]);
  // Keep the released receipt immutable even when shared save and UI files evolve.
  for (const [path, original] of Object.entries(receipt.sha256)) {
    const bytes = read(path);
    const current = reviewedPostPasse12Tail20261205(path, original);
    assert.equal(digest(bytes), current, path);
    const recovered = current === original ? bytes : stripPostPasse12Links20261205(path, bytes, original);
    assert.equal(digest(recovered), original, path);
  }
  for (const im of receipt.images) {
    const png=read(im.path);
    assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[im.width,im.height]);
    assert.equal(png[25],im.id==='lifeboat'?6:2);
    assert.equal(hash(im.path),im.sha256);
    assert.equal(png.length,im.bytes);
    assert.equal(receipt.sha256[im.path],im.sha256);
    assert.equal(im.postGenerationPixelEditing,false);
    assert.equal(im.method,'imagegen');
    assert.deepEqual(im.sources,['ceto-patrol-boat','reef-hydrofoil'].map(id=>'assets/openai/equipment/v121-vehicles/'+id+'-native-v121.png'));
    for (const source of im.sources) {
      assert.equal(hash(source),receipt.sha256[source]);
      assert.notEqual(hash(source),im.sha256);
    }
    assert.match(receipt.browser.captures[im.capture],/^[a-f0-9]{64}$/);
  }
});
