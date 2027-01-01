import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {GREETING,LINES,HAIL,ROUSE,PLAY_TIME,CRADLE,WAKE_POINT,watchFrame,createFirstWatch} from '../src/spee/game/first-watch.mjs';
import {createCareer,saveCareer,loadCareer} from '../src/spee/game/career.mjs';
import {crewLine} from '../src/spee/game/crew.mjs';
import {createHubSite} from '../src/spee/game/site.mjs';
import {fixtures} from '../src/spee/game/aboard.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {createDispatch,RECORDINGS} from '../tools/spee-preview/first-watch-audio.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);
const copy=o=>JSON.parse(JSON.stringify(o));

test('The three approved French edits cover every cue and both caption languages',async()=>{
 const takes={
  alden3:['45cb3ff1f660fa939e9645d9c35ded8152518965de7e8af8ddbfe6cb9bc2942e',16.8],
  deshmukh:['2c749b62f15e2d50e3bf6c330f35cae706d109df018c23ed8029a642cc568a23',18.024],
  koury:['861f3b2336aabc39334ba0ce47cf94c0f422a207f9b7da82366a97016bd2f8d5',21.048]
 };
 assert.deepEqual(Object.keys(RECORDINGS).sort(),Object.keys(takes));
 const heard=new Set();
 for(const [role,[digest,seconds]] of Object.entries(takes)){
  const bytes=await readFile(new URL(RECORDINGS[role]));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),digest);
  let edge=0;
  for(const [key,q] of Object.entries(LINES)){
   if(q.speaker!==role)continue;
   assert.ok(q.offset>=edge&&q.length>0&&q.fr&&q.en&&q.fr!==q.en);
   heard.add(key);edge=q.offset+q.length;
  }
  assert.ok(edge<=seconds&&seconds-edge<.26);
  for(const locale of ['fr','en'])assert.equal(crewLine(role,{},locale),LINES[GREETING[role]][locale]);
 }
 assert.deepEqual(heard,new Set([...Object.keys(HAIL),...Object.keys(ROUSE),...Object.values(GREETING)]));
});

test('The bridge calls one world, wakes one watch and leaves the first task to the player',()=>{
 const w=createFirstWatch();
 for(const [mode,plan] of [['hail',HAIL],['wake',ROUSE],['rest',{}]]){
  assert.ok(w.begin(mode));
  assert.equal(w.begin('rest'),false);
  let end=0;
  for(const [key,t] of Object.entries(plan)){
   assert.ok(t>=end);
   const v=watchFrame({kind:mode,at:t+.04}).voice;
   assert.equal(v.key,key);near(v.elapsed,.04);
   end=t+LINES[key].length;
  }
  assert.ok(end<=PLAY_TIME[mode]);
  const observed=new Set();
  for(let i=0;i<PLAY_TIME[mode]*60;i++){
   const f=w.step(1/60);
   if(mode==='hail')assert.equal(w.checkpoint(),null);
   else {
    assert.ok(f.close>=0&&f.close<=1&&f.cover>=0&&f.cover<=1);
    if(f.sit>0)assert.equal(f.cover,1);
    if(f.out>0)assert.equal(f.sit,1);
    if(i%11===0)assert.deepEqual(createFirstWatch(copy(w.checkpoint())).frame,f);
   }
   if(f.voice)observed.add(f.voice.key);
  }
  assert.deepEqual([...observed],Object.keys(plan));
  assert.equal(w.step(1).done,true);assert.equal(w.finish().kind,mode);
  assert.equal(w.finish(),null);assert.equal(w.active,false);
 }
});

test('Blink, automatic response, bad time and corrupt saved watch',()=>{
 const w=createFirstWatch();assert.ok(!w.begin('lost'));assert.ok(!w.blink());
 w.begin();assert.ok(!w.blink());w.step(2.42);assert.ok(w.blink());assert.ok(!w.blink());
 near(w.step(.26).close,1);
 const q=w.checkpoint();
 for(const patch of [{v:2},{kind:'hail'},{kind:'end'},{at:-1},{at:Infinity},{at:79},{blink:3.47},{blink:'3'},{note:3}]){
  assert.throws(()=>createFirstWatch({...q,...patch}),/Invalid watch/);
 }
 for(const dt of [-1,NaN,Infinity,'1',100]){assert.equal(w.step(dt),null);assert.deepEqual(w.checkpoint(),q);}
 assert.equal(w.step(2).accept,true);
 const spare=createFirstWatch();spare.begin();assert.equal(spare.step(4.151).accept,true);assert.equal(spare.blink(),false);
});

test('Saving or skipping a wake never awards a briefing, role, day or duplicated supplies',()=>{
 const store=new Map();store.setItem=store.set;store.getItem=store.get;
 const c=createCareer({name:'Bay test',seed:2199}),old=c.save();delete old.watch;
 assert.ok(!createCareer({},old).watch.active);
 assert.equal(c.nextTask(),'briefing_koury');
 c.watch.begin();
 for(const n of [0,2.7,5.1,10.3,18.42,25.79]){
  c.watch.step(n-c.watch.frame.at);
  if(n===2.7)assert.ok(c.watch.blink());
  saveCareer(store,'1',c);
  const loaded=loadCareer(store,'1');
  assert.deepEqual(loaded.watch.frame,c.watch.frame);
  loaded.watch.finish();assert.equal(loaded.nextTask(),'briefing_koury');
  assert.equal(loaded.state.day,c.state.day);assert.deepEqual(loaded.arsenal.checkpoint(),c.arsenal.checkpoint());
  assert.equal(loaded.hubTask('briefing_koury').ok,true);assert.equal(loaded.nextTask(),'armory_prep');
  assert.equal(loaded.hubTask('briefing_koury').ok,false);
  loaded.watch.begin('rest','Short rest');loaded.watch.step(2);saveCareer(store,'2',loaded);
  const repeat=loadCareer(store,'2');assert.equal(repeat.watch.frame.voice,null);
  assert.equal(repeat.watch.finish().note,'Short rest');assert.equal(repeat.nextTask(),'armory_prep');
 }
});

test('The real B deck has a clear handoff from the centre cradle through d1 to the lift',()=>{
 const c=createCareer(),site=createHubSite('B'),q=fixtures('B',c);
 const b=site.props.find(p=>p.kind==='cryopod'&&p.x===0);
 for(const k in CRADLE)near(b[k],CRADLE[k]);
 const w=createWalker(site,{fixtures:q,access:c.decks.mount(site,q),lift:c.decks.lift,systems:c.decks});
 const n=w.npcs.find(n=>n.id==='alden3');
 Object.assign(n,watchFrame({kind:'wake',at:26.3}).guide);
 Object.assign(w.player,WAKE_POINT);
 const d=site.doors.find(d=>d.id==='d1');
 assert.ok(Math.hypot(n.x-w.player.x,n.z-w.player.z)>1.6);
 for(let i=0;i<160;i++)w.step(.02,{forward:1});
 assert.ok(w.player.z<d.z-4.9);near(w.player.x,0);
 assert.equal(c.nextTask(),'briefing_koury');
});

function soundTest(load=async url=>url){
 const voices=[],sources=[],connect=()=>{};
 const c={
  state:'running',currentTime:312.4,decodeAudioData:data=>data,
  createBufferSource(){
   const voice={connect,disconnect:connect,start(...args){voices.push(args);},stop(t){this.off=t;}};
   sources.push(voice);return voice;
  },
  createBiquadFilter:()=>({connect,frequency:{},Q:{}}),
  createGain:()=>({connect,disconnect:connect,gain:{setTargetAtTime:connect,cancelScheduledValues:connect}})
 };
 const opt={volume:.9,voice:.8};
 const dispatch=createDispatch({bench:()=>({c,out:{}})},opt,load);
 return {dispatch,c,opt,voices,sources};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('The audio clock schedules the entire exchange across missing video frames, and resumes inside a sentence',async()=>{
 const {dispatch:d,c,voices,sources,opt}=soundTest();
 await d.prepare();const origin=c.currentTime;
 const read=d.program({kind:'hail',at:0});
 await flush();assert.equal(voices.length,4);assert.equal(d.current,null);
 for(const [i,[key,t]] of Object.entries(HAIL).entries()){
  const [start,offset,duration]=voices[i];near(start,origin+t);near(offset,LINES[key].offset);near(duration,LINES[key].length);
  c.currentTime=origin+t+.27;near(read(),t+.27);near(d.elapsed,.27);assert.equal(d.current,key);
 }
 d.stop();assert.ok(sources.every(src=>src.off<c.currentTime+.05));assert.equal(d.current,null);
 d.program({kind:'wake',at:14.07});await flush();
 assert.equal(voices.length,6);assert.equal(d.current,'awake');
 near(d.elapsed,.5);near(voices[4][1],LINES.awake.offset+.5);near(voices[4][2],LINES.awake.length-.5);
 c.state='suspended';assert.equal(d.current,null);
 c.state='running';d.speak('brief');await flush();assert.equal(d.current,'brief');
 opt.voice=0;assert.equal(d.program({kind:'wake',at:2}),null);
 assert.equal(d.current,null);assert.equal(voices.length,7);
});

test('Pending decodes cannot speak after a skip, an inaccessible recording keeps the timed captions',async()=>{
 let finish;const pending=new Promise(resolve=>{finish=resolve;});
 const {dispatch:d,voices}=soundTest(()=>pending);
 d.program({kind:'wake',at:2});d.stop();finish(1);await flush();
 assert.deepEqual(voices,[]);
 const {dispatch:missing,c}=soundTest(async()=>{throw Error('offline');});
 const t=missing.program({kind:'hail',at:0});await flush();
 c.currentTime+=1;assert.equal(missing.current,null);
 assert.equal(watchFrame({kind:'hail',at:t()}).voice.key,'call');
});
