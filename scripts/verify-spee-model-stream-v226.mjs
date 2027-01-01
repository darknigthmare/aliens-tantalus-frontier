import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,statSync} from 'node:fs';
import {createModelStream,modelPlan,modelGroup,SCENES} from '../tools/spee-preview/streamed-models.mjs';

const models=new URL('../tools/spee-assets/models/',import.meta.url),files=readdirSync(models);
const ids=['crew',...files.filter(s=>s.endsWith('.glb')&&!s.startsWith('human-')).map(s=>s.slice(0,-4))];
const bytes=s=>statSync(new URL(s,models)).size;
const size=scene=>modelPlan(ids,scene).reduce((n,k)=>n+(k==='crew'?files.filter(f=>/^(human-|face-)/.test(f)).reduce((t,f)=>t+bytes(f),0):bytes(k+'.glb')),0);
const turn=()=>new Promise(r=>setImmediate(r));

test('V226 • scope of each location includes all its critical assemblies, with no transfer at the title',()=>{
 assert.deepEqual(modelPlan(ids,'title'),[]);
 assert.ok(size('locker')<13e6);
 assert.ok(size('flight')<size('all')*.55);
 assert.ok(size('patrol')<size('field'));
 assert.equal(size('all'),files.filter(f=>/\.(glb|webp)$/.test(f)).reduce((n,f)=>n+bytes(f),0));
 const needs=(where,what)=>{
  const plan=modelPlan(ids,where);
  for(const key of what)assert.ok(plan.includes(key),where+' missing '+key);
 };
 const locker=['crew','m41a_pulse_rifle','m56_smartgun','m56_harness','m56_hms','m314_motion_tracker','m83_sadar','ua571c','vp70_pistol','uscm_hand_welder'];
 for(const scene of SCENES.slice(1))needs(scene,locker);
 for(const scene of ['patrol','flight','field','earth'])needs(scene,['ud4l','ud4l_cockpit','ud4l_hold','m577','p5000']);
 needs('range',['intercom','colony_corridor','colony_door','cable_tray','extinguisher','weapon_rack','sulaco_armory_bench','barricade','workbench','crate_uscm']);
 needs('patrol',['uss_sulaco','uscss_nostromo','sulaco_hangar_floor','derelict_hull','skerry_rover']);
 needs('decks',['sulaco_cryopod','sulaco_corridor','sulaco_bomb_lift','sulaco_shower','sulaco_airlock','med_scanner']);
 needs('field',ids.filter(k=>modelGroup(k)==='organisms'));
 assert.deepEqual(new Set(modelPlan(ids,'archive')),new Set(ids));
 for(const scene of ['locker','flight','decks','patrol'])assert.ok(!modelPlan(ids,scene).some(k=>/^(xeno-|hive_|nostromo_|hh_)/.test(k)));
 assert.throws(()=>modelPlan(ids,'unknown'));
});

test('V226 • the two human rigs and six textures share the same bounded queue as props',async()=>{
 const done=new Map(),progress=[];
 let active=0,peak=0;
 const stream=createModelStream(ids,async(id,read)=>{
  await Promise.all(Array.from({length:id==='crew'?8:1},()=>read(async()=>{
   active++;peak=Math.max(peak,active);await turn();active--;
   done.set(id,(done.get(id)??0)+1);
  })));
 },{limit:3});
 assert.equal(stream.stats().requested,0);
 const [a,b]=await Promise.all([stream.request('range',r=>progress.push(r.done)),stream.request('flight')]);
 assert.equal(a.failed+b.failed,0);assert.equal(done.size,stream.size('flight'));
 assert.deepEqual(progress,Array.from({length:a.done+1},(_,i)=>i));
 await stream.request('locker');await stream.request('title');
 assert.equal(stream.stats().reads,done.size+7);
 assert.equal(peak,3);assert.equal(active,0);assert.equal(stream.stats().queued,0);
 for(const [id,n] of done)assert.equal(n,id==='crew'?8:1);
 assert.equal(stream.stats().pending,0);assert.ok(stream.ready('crew'));
});

test('V226 • a fast navigation cancels a stale forecast before it starts',async()=>{
 const calls=[],q=createModelStream(ids,(id,read)=>read(()=>calls.push(id)));
 const first=q.predict('patrol');await q.request('title');
 assert.deepEqual(await first,[false,false,false]);assert.equal(q.stats().failed,0);
 assert.equal(calls.length,0);assert.equal(q.stats().cancelled,3);
 await Promise.all([q.predict('locker'),q.request('locker')]);
 for(const id of ['m41a_pulse_rifle','m56_smartgun','vp70_pistol'])assert.equal(calls.filter(k=>k===id).length,1);
});

test('V226 • one in-flight prediction can finish, its queued neighbours yield to the active scene',async()=>{
 let release;
 const first=new Promise(r=>{release=r;}),calls=[];
 const q=createModelStream(ids,(id,read)=>read(async()=>{
  calls.push(id);if(calls.length===1)await first;
 }),{limit:1});
 const predicted=q.predict('flight');await turn();
 assert.deepEqual(calls,['ud4l_cockpit']);
 const selected=q.request('locker');release();
 assert.deepEqual(await predicted,[true,false,false]);await selected;
 assert.equal(q.stats().failed,0);assert.equal(q.stats().cancelled,2);
 assert.equal(calls[1],'crew');
 assert.ok(q.ready('ud4l_cockpit'));assert.ok(!q.ready('m577'));
 await q.request('flight');assert.ok(q.ready('m577'));
 assert.equal(calls.filter(k=>k==='ud4l_cockpit').length,1);
});

test('V226 • missing mesh and early face-map rejection stay recoverable without reloading successful files',async()=>{
 let first=true;
 const calls=new Map(),queue=createModelStream(ids,async(id,read)=>{
  calls.set(id,1+(calls.get(id)??0));
  if(id==='crew')return Promise.all([read(()=>{if(first)throw Error('offline');}),read(turn),read(turn)]);
  return read(()=>!first||id!=='m56_hms');
 },{limit:2});
 const trial=await queue.request('locker');
 assert.equal(trial.failed,2);
 assert.equal(queue.stats().pending+queue.stats().active+queue.stats().queued,0);
 assert.deepEqual(queue.stats().missing.sort(),['crew','m56_hms']);
 first=false;
 assert.equal((await queue.request('locker')).failed,0);
 assert.equal(calls.get('m56_smartgun'),1);assert.equal(calls.get('m56_hms'),2);
 assert.deepEqual(queue.stats().missing,[]);
 assert.throws(()=>createModelStream(ids,()=>{},{limit:0}));
 assert.throws(()=>createModelStream(['a','a'],()=>{}));
});
