// V211–V212 — Free flight round a world, what it settles in the career, and the crossing between two worlds.
import test from 'node:test';import assert from 'node:assert/strict';
import {createOrbit,orbitContacts,orbitPilot,createVoyage,VOYAGE,RANGE,SHELLS,ACTIONS} from '../src/spee/game/orbit.mjs';
import {createCareer} from '../src/spee/game/career.mjs';import {WORLDS} from '../src/spee/game/catalog.mjs';
const run=(o,goal,sec=150)=>{const fly=orbitPilot(o,goal),seen=[];for(let t=0;t<sec&&o.status==='flying';t+=.05){fly(.05);seen.push(...o.drain());const c=o.contacts.find(q=>q.id===goal);if(c.done&&c.kind!=='home')break;}return seen;};
const start=(meeting=null)=>{const c=createCareer({name:'Petrel'});for(const s of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(s);if(!meeting)return c;const s=c.save();s.meeting=meeting;return createCareer({},s);};
test('every world has its own fixed contacts, apart from one another and inside the guard orbit',()=>{
 for(const w of Object.keys(WORLDS)){const a=orbitContacts(w),b=orbitContacts(w);assert.deepEqual(a,b);assert.equal(new Set(a.map(c=>c.id)).size,a.length);for(const c of a){assert.ok(Math.hypot(...c.pos)<RANGE);assert.ok(SHELLS[c.kind]);assert.ok(ACTIONS[c.kind]);}
  for(const x of a)for(const y of a)if(x!==y&&![x,y].some(q=>q.kind==='pod'))assert.ok(Math.hypot(...x.pos.map((v,i)=>v-y.pos[i]))>150,`${w} ${x.id} ${y.id}`);}
 assert.notDeepEqual(orbitContacts('OR-11').find(c=>c.id==='port').pos,orbitContacts('OR-12').find(c=>c.id==='port').pos);assert.throws(()=>orbitContacts('OR-99'));
});
test('assist stops the craft; without it the craft coasts, and burning costs fuel',()=>{
 const o=createOrbit({worldId:'OR-11'}),p=o.player;for(let i=0;i<60;i++)o.step(.05,{yaw:0,pitch:.5,forward:1});const v=Math.hypot(...p.vel);assert.ok(v>30);assert.ok(p.fuel<100);
 o.step(.05,{yaw:0,pitch:.5,torch:true});assert.equal(p.assist,false);const f=p.fuel;for(let i=0;i<40;i++)o.step(.05,{yaw:0,pitch:.5});assert.equal(p.fuel,f);assert.ok(Math.hypot(...p.vel)>v*.95);
 o.step(.05,{yaw:0,pitch:.5,torch:true});for(let i=0;i<120;i++)o.step(.05,{yaw:0,pitch:.5});assert.ok(Math.hypot(...p.vel)<1);assert.throws(()=>o.step(.5));
});
test('on every world the relay is mended, the moon surveyed, a pod towed home, and the craft lands',()=>{
 for(const w of Object.keys(WORLDS)){const o=createOrbit({worldId:w});run(o,'relay');assert.deepEqual(o.got.repaired,['relay'],w);run(o,'moon');assert.deepEqual(o.got.surveyed,['moon'],w);run(o,'port',90);
  const ev=(()=>{const fly=orbitPilot(o,'pod1'),l=[];for(let t=0;t<120&&!o.player.tow;t+=.05){fly(.05);l.push(...o.drain());}return l;})();assert.ok(ev.some(e=>e.type==='hooked'),w);const back=run(o,'home',160);assert.ok(back.some(e=>e.type==='delivered'),w);assert.deepEqual(o.got.towed,['pod1']);if(o.status==='flying')run(o,'home',60);assert.equal(o.result().how,'home',w);}
});
test('two raiders can be shot down, and they shoot back',()=>{
 const o=createOrbit({worldId:'OR-12',meeting:{id:'raiders',seed:3}});let shots=0,hits=0;for(const id of ['raider0','raider1'])for(const e of run(o,id,200)){if(e.type==='foeShot')shots++;if(e.type==='hit')hits++;}
 assert.equal(o.got.raiders,2);assert.ok(shots>0);const idle=createOrbit({worldId:'OR-12',meeting:{id:'raiders',seed:3}});for(let i=0;i<4000&&idle.status==='flying';i++)idle.step(.05,{yaw:0,pitch:0});assert.ok(idle.player.hull<100);
});
test('the wreck on the radar is the one that is boarded, once, and the order in force is kept',()=>{
 const c=start(),o=createOrbit(c.sortieOptions());run(o,'wreck');assert.equal(o.result().how,'board');const first=c.missions().find(e=>e.mission.kind==='main'&&e.available);c.accept(first.mission.id);const r=c.settleSortie(o.result());assert.equal(r.mission.kind,'encounter');assert.equal(c.state.active,r.mission.id);
 const again=createCareer({},JSON.parse(JSON.stringify(c.save())));assert.equal(again.state.active,r.mission.id);assert.equal(again.sortieWhy(),'busy');
 again.finish({missionId:r.mission.id,ok:true,kills:0,shots:0,hits:0,civiliansSaved:0,civiliansLost:0,choices:{},squadHurt:[],health:90,arsenal:again.arsenal.checkpoint(),medical:again.medical.checkpoint()});
 assert.equal(again.state.active,first.mission.id);assert.deepEqual(again.sortieOptions().done,['wreck']);
});
test('a sortie is paid once and refuses what was not there',()=>{
 const c=start(),b=c.state.wallet.req,r=c.settleSortie({worldId:'OR-11',how:'home',repaired:['relay','relay','moon'],towed:['pod0','podX'],surveyed:['moon'],raiders:9,rescued:true});assert.equal(r.req,45);assert.equal(c.state.wallet.req,b+45);assert.equal(r.ended,null);assert.equal(r.goods.parts,4);
 const again=createCareer({},JSON.parse(JSON.stringify(c.save()))).settleSortie({worldId:'OR-11',how:'home',repaired:['relay'],towed:['pod0'],surveyed:['moon']});assert.equal(again.req,0);assert.deepEqual(again.goods,{});assert.equal(c.settleSortie({worldId:'OR-12',how:'home'}).ok,false);
});
test('a call in flight is answered outside: raiders shot down, castaways brought home, no launch in a flare',()=>{
 const a=start({id:'raiders',seed:3}),q=a.settleSortie({worldId:'OR-11',how:'home',raiders:2});assert.equal(q.ended,'raiders');assert.equal(a.state.encounter,null);
 const b=start({id:'distress',seed:3}),n=b.state.stats.civiliansSaved,o=createOrbit(b.sortieOptions());run(o,'distress');assert.ok(o.got.rescued);assert.equal(b.settleSortie({...o.got,worldId:'OR-11',how:'home'}).ended,'distress');assert.equal(b.state.stats.civiliansSaved,n+4);
 assert.equal(start({id:'flare',seed:3}).sortieWhy(),'flare');assert.equal(createCareer({name:'Petrel'}).sortieWhy(),'locked');
});
test('a save from before V211 opens, and the crossing always ends',()=>{
 const s=start().save();delete s.orbits;assert.deepEqual(createCareer({},s).sortieOptions().done,[]);
 const v=createVoyage({days:12}),ids=new Set();for(let i=0;i<400&&!v.done;i++){v.step(.05);ids.add(v.at.id);}assert.ok(v.done);assert.equal(ids.size,VOYAGE.length);assert.equal(v.at.passed,12);const k=createVoyage({days:3});k.skip();assert.ok(k.done);assert.throws(()=>createVoyage({days:0}));
});
