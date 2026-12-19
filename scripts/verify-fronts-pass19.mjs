import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { AudioDirector } from '../src/audio.js';
import { createDefaultSave, migrateSave, SaveSystem } from '../src/save.js';
import { QUEENS_NACRE_WORLD_ID_V188 as world, acceptQueensCallV188, receiveQueensCallV188,
  applyQueensOperationResultV188 } from '../src/side-campaign-queens-v188.js';
import { ART_PASS19 } from '../src/nacre-pools-ui-pass19.js';
import { buoyCountPass19, emptyPoolsPass19, normalizePoolsPass19, NOTES_PASS19, ORDER_PASS19, poolLockPass19,
  replayPoolsPass19, SFX_PASS19, stepPoolsPass19, SWELL_PASS19, tensionPass19 } from '../src/nacre-pools-pass19.js';

const pump='ABCAB', haulA='LHTLTE', haulB='TLLHTE';
const route=pump+haulA+haulB+pump+'CAB';
const get=s=>s.nacrePoolsPass19;
const run=s=>replayPoolsPass19(get(s).trace);
const next=(s,op)=>stepPoolsPass19(s,get(s).revision,op);
const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const hash=path=>createHash('sha256').update(read(path)).digest('hex');
function old(arrival=true) {
  const s=createDefaultSave();
  delete s.nacrePoolsPass19;
  s.storyCampaignV188.act5={ schema:188,phase:'complete',decision:{option:'hold',ending:'freight-first'} };
  receiveQueensCallV188(s); acceptQueensCallV188(s);
  s.galaxy.shipWorldIdV116=world;
  if(arrival)applyQueensOperationResultV188(s,{success:true,campaignId:'queens-1-1-quai'});
  return migrateSave(s);
}
function move(s,command) {
  const {error,patch}=next(s,command);
  assert(patch,command+' '+error);
  return {...s,...patch};
}
const play=(s,series)=>[...series].reduce(move,s);

test('PASS19 maintains campaign, orbit and active operation locks on entry and any subsequent move',()=>{
  assert(poolLockPass19(createDefaultSave()));
  assert.equal(next(old(false),'A').error,'locked');
  const s=old();
  assert.deepEqual(get(s),emptyPoolsPass19());
  assert.equal(poolLockPass19(s),'');
  const active=play(s,pump);
  assert.equal(stepPoolsPass19(active,0,'L').error,'stale');
  for(const change of [s=>s.galaxy.shipWorldIdV116='world-63-nacre-7-depths',
    s=>s.hub.activeCrisis={id:'crisis'},s=>s.strategy.currentOperation={id:'running'},
    s=>s.voyageV188.transit={},s=>s.voyageV188.pending={},s=>s.galaxy.jumpV116={phase:'charging'}]){
    const departed=structuredClone(active);change(departed);
    assert(poolLockPass19(departed,'en'));
    assert.equal(next(departed,'L').error,'locked');
    assert.deepEqual(get(migrateSave(departed)),get(active));
  }
});

test('PASS19 the coupled tanks cannot overheat, overdrain or tip. All four safe pairs work on either side of rescue',()=>{
  const s=old();
  for(const op of [null,{},[],'AB','constructor',8])assert.equal(next(s,op).error,'control');
  assert.equal(next(s,'C').error,'cold');
  assert.equal(next(move(s,'A'),'A').error,'tilt');
  assert.equal(next(play(s,'AB'),'B').error,'hot');
  assert.equal(next(play(s,'ABCA'),'A').error,'bottom');
  for(const a of ['AB','BA'])for(const b of ['AB','BA']){
    const p=play(s,a+'C'+b);
    assert.equal(run(p).phase,'net');
    assert.deepEqual(run(p).levels,[4,4]);
    const lab=play(p,haulA+haulB+b+'C'+a);
    assert.equal(run(lab).phase,'lab');assert.deepEqual(run(lab).levels,[0,0]);
  }
  const early='ACBCACB';
  assert.equal(run(play(s,early+haulA+haulB+early+'CAB')).phase,'file');
});

test('PASS19 each of the ten waves has one balanced response. No evacuee before the fifth notch and mooring',()=>{
  let s=play(old(),pump);
  for(const [index,seq] of [haulA,haulB].entries()){
    for(let i=0;i<5;i++){
      assert.equal(run(s).lift,i);
      assert.equal(tensionPass19(run(s)),SWELL_PASS19[index][i]);
      assert.equal(run(s).rescued,index);
      for(const op of 'LHT')if(op!==seq[i])assert(['tight','slack'].includes(next(s,op).error));
      assert.equal(next(s,'E').error,'control');
      const before=run(s);
      s=move(s,seq[i]);
      assert.deepEqual(run(move(s,'undo')),before);
    }
    assert.equal(next(s,'L').error,'secure');
    const held=migrateSave(s);assert.deepEqual(get(held),get(s));
    s=move(held,'E');
    assert.equal(run(s).rescued,index+1);
    assert.equal(run(s).lift,0);
  }
  assert.equal(run(s).heat,0);
});

test('PASS19 former lighthouse reports contribute only their real buoy readings. Altered histories give no forecast',()=>{
  const s=old();
  const lights='AABEUEDDDEDDDE', first='UFDDFUUU', second='UUUFFFDD', third='FUDDFUFD';
  assert.equal(buoyCountPass19(s),0);
  for(let mask=0;mask<8;mask++){
    const trace=lights+(mask&1?first:'UFFFUFFF')+'UUUFDDE'+(mask&2?second:'FUFUUFDD')+'UUUFFDDE'+(mask&4?third:'FUDUDFFD')+'UUUUDDFDE';
    s.nacreWatchPass18.report={trace,choice:'ship'};
    assert.equal(buoyCountPass19(s),[1,2,4].filter(n=>n&mask).length);
  }
  s.nacreWatchPass18.report.trace='AABE';
  assert.equal(buoyCountPass19(s),0);
});

test('PASS19 archive sorting preserves the previously read pages in either language. Illegal records fail closed',()=>{
  const s=play(old(),route.slice(0,-3));
  assert.equal(ORDER_PASS19,'CAB');
  assert(NOTES_PASS19.every(n=>n.fr&&n.en));
  assert.equal(next(s,'B').error,'order');
  assert.equal(next(move(s,'C'),'C').error,'order');
  assert.equal(next(move(s,'C'),'logs').error,'closed');
  const mid=migrateSave(move(s,'C'));
  assert.equal(run(mid).notes,1);
  assert.equal(run(play(mid,'AB')).phase,'file');
  for(const trace of ['ABCABLHE',route+'C',[],false,{},'C'.repeat(10000),'AA',route.slice(0,-3)+'ABC']){
    assert.equal(replayPoolsPass19(trace),null);
    const repair=normalizePoolsPass19({...get(s),trace,report:{trace,choice:'quay'}});
    assert.equal(repair.trace,'');assert.equal(repair.report,null);
  }
});

test('PASS19 only the first full return pays the rescue and one priority, without consuming field results or earlier watches',()=>{
  const s=old(), arrived=play(s,route), w=s.galaxy.worldState[world];
  assert.deepEqual(arrived.galaxy,s.galaxy);
  assert.equal(next(arrived,'return').error,'closed');
  for(const choice of ['logs','quay']){
    const result=migrateSave(move(arrived,choice));
    const site=result.galaxy.worldState[world];
    assert.equal(site.stability,w.stability+(choice==='quay'?5:0));
    assert.equal(site.population,w.population+2);
    assert.equal(result.galaxy.resources.research,s.galaxy.resources.research+(choice==='logs'?8:0));
    assert.deepEqual(result.galaxy.completedCampaignIds,s.galaxy.completedCampaignIds);
    assert.deepEqual(result.sideCampaignsV188,s.sideCampaignsV188);
    assert.deepEqual(result.nacreWatchPass18,s.nacreWatchPass18);
    const again=play(result,route);
    assert.equal(next(again,'logs').error,'closed');
    assert.equal(next(again,'quay').error,'closed');
    assert.deepEqual(move(again,'return').galaxy,result.galaxy);
    assert.deepEqual(get(move(again,'return')).report,get(result).report);
  }
  w.population=999999998; w.stability=99; s.galaxy.resources.research=999999996;
  assert.equal(move(arrived,'logs').galaxy.worldState[world].population,999999999);
  assert.equal(move(arrived,'quay').galaxy.worldState[world].stability,100);
  assert.equal(move(arrived,'logs').galaxy.resources.research,999999999);
});

test('PASS19 per-profile settings survive reload without advancing play, quota failure rolls back both position and first report',()=>{
  const store=new Map(),storage={fail:false,getItem:k=>store.get(k)??null,
    setItem(k,v){if(this.fail)throw Error('quota');store.set(k,String(v));},removeItem:k=>store.delete(k)};
  const sys=new SaveSystem(storage);
  sys.newGame(1);
  const s=move(move(old(),'still'),'quiet');
  assert.equal(next(s,'A').cue,null);
  assert.equal(next(move(s,'quiet'),'A').cue,'step-water');
  assert.equal(get(s).trace,'');
  for(const [trace,op] of [[pump+'LH','T'],[route,'logs']]){
    const source=play(s,trace), patch=next(source,op).patch;
    sys.commit(source);
    const before=sys.exportRawProfileV78();
    storage.fail=true;
    assert.throws(()=>sys.commit(patch),{code:'SAVE_WRITE_FAILED'});
    assert.equal(sys.exportRawProfileV78(),before);
    assert.deepEqual(get(new SaveSystem(storage).load(1)),get(source));
    storage.fail=false;sys.commit(patch);
    assert.deepEqual(get(new SaveSystem(storage).load(1)),patch.nacrePoolsPass19);
  }
  sys.newGame(2);assert.deepEqual(get(sys.data),emptyPoolsPass19());
});

test('PASS19 all twelve Nacre cues use released WAVs and the native audio gate. Master, effects and mute remain independent of music',()=>{
  const ids=Object.values(SFX_PASS19);
  assert.equal(new Set(ids).size,12);
  const audio=new AudioDirector({fetchImpl:null}), started=[];
  audio.context={ state:'running', createBufferSource(){
    return {connect(){},start(){started.push(this.buffer.id);},stop(){},disconnect(){}};
  }};
  audio.master={gain:{}};
  for(const id of ids){
    const file=read('assets/audio/sfx/'+id+'.wav');
    assert.equal(file.toString('ascii',0,4),'RIFF');assert.equal(file.toString('ascii',8,12),'WAVE');
    audio.effectBuffers.set(id,{id});
    assert.equal(audio.cue(id),true);
  }
  assert.deepEqual(started,ids);
  audio.setVolumes({master:0});assert.equal(audio.cue('step-water'),false);
  audio.setVolumes({master:.5,effects:0});assert.equal(audio.cue('lift-arrive'),false);
  audio.setVolumes({effects:.4,music:0});assert.equal(audio.cue('lift-arrive'),true);
  assert.equal(audio.master.gain.value,.5*.4*.26);
  audio.enabled=false;assert.equal(audio.cue('step-water'),false);
  assert.equal(started.length,13);
});

test('PASS19 the ledger matches the three source adaptations, the M-19 scenes, audio and browser report',()=>{
  const r=JSON.parse(read('docs/development/FRONTS_PASS19_20261214.json'));
  assert.equal(r.world,world);
  assert.deepEqual(r.scenes.map(s=>s.id),['nacre-pools','nacre-nets','nacre-laboratory']);
  assert.deepEqual(r.tracks['M-19'].sceneIds,r.scenes.map(s=>s.id));
  assert(r.scenes.every(s=>s.score==='deep'&&s.track==='M-19'));
  assert.deepEqual(r.coverage.map(row=>[row.before,row.after,row.total]),[[0,3,3],[0,3,3],[0,4,4],[0,12,12]]);
  assert.deepEqual(r.sound.signals,SFX_PASS19);
  assert.equal(r.browser.status,'passed');
  assert.deepEqual(r.browser.errors,[]);
  assert.deepEqual(r.browser.httpErrors,[]);
  assert.deepEqual(r.images.map(im=>'/'+im.path),Object.values(ART_PASS19));
  assert.equal(new Set(r.images.map(im=>im.sha256)).size,3);
  for (const [path,id] of Object.entries(r.sha256)) assert.equal(hash(path),id,path);
  for (const im of r.images) {
    const png=read(im.path);
    assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
    assert.equal(png[25],im.id==='net'?6:2);
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[im.width,im.height]);
    assert.equal(hash(im.path),im.sha256);
    assert.equal(png.length,im.bytes);
    assert.equal(im.postGenerationPixelEditing,false);
    assert.deepEqual(im.sources,['assets/abyss/pass18/pier.png','assets/abyss/pass17/hold.png']);
    assert.match(r.browser.captures[im.capture],/^[a-f0-9]{64}$/);
  }
});
