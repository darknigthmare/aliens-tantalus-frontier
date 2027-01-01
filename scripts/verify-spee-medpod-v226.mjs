import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCareer} from '../src/spee/game/career.mjs';
import {createHubSite} from '../src/spee/game/site.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {fixtures} from '../src/spee/game/aboard.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {runDecon,scanned,sealed,woundsFor} from '../src/spee/game/infirmary.mjs';
import {MEDPODS,podVisor,POD_PHASES} from '../src/spee/game/medpod.mjs';

const load=c=>createCareer({},JSON.parse(JSON.stringify(c.save())));
const start=id=>({x:MEDPODS[id].x,z:MEDPODS[id].z+1.6,yaw:Math.PI,pitch:Math.atan2(-.86,1.6)});
function injury(){
 const c=createCareer();
 c.medical.applyZoneTrauma('left_arm','laceration',74);
 c.medical.applyZoneTrauma('right_leg','fracture',37);
 c.care.health=42;
 return c;
}
function book(c,id='pod'){
 const o=c.pods;
 assert.equal(o.begin(id,start(id)).ok,true);
 assert.equal(o.begin(id,start(id)).reason,'busy');
 return o;
}
function ward(c){
 const site=createHubSite('B'),list=fixtures('B',c),b=c.decks;
 const w=createWalker(site,{pods:c.pods,lift:b.lift,access:b.mount(site,list),systems:b,fixtures:list});
 b.board(w.player);return w;
}
test('Both distinct physical beds are reachable and return to the same point after an actual hold',()=>{
 for(const id of Object.keys(MEDPODS)){
  const c=injury(),w=ward(c),p=w.player,at=start(id);
  Object.assign(p,at);
  const a=w.focus();
  assert.equal(a.fx.id,id);
  let done;
  for(let i=0;i<60&&!done;i++)done=w.work(.025,{usePressed:i===0,use:true});
  assert.equal(done.id,id);
  assert.ok(c.pods.begin(id,p).ok);
  for(let j=0;j<320;j++){
   w.step(.025,{forward:1,sprint:true,yaw:-2,pitch:-1});
   assert.equal(w.focus(),null);assert.equal(w.work(.025,{use:true}),null);
  }
  assert.equal(c.pods.active.phase,'diagnosis');
  assert.equal(p.x,MEDPODS[id].x-.78);assert.equal(p.z,MEDPODS[id].z);
  assert.ok(c.pods.release().ok);
  for(let j=0;j<200&&c.pods.active;j++)w.step(.025);
  for(const [k,v] of Object.entries(at))assert.equal(p[k],v);
  assert.equal(c.pods.active,null);
  for(let j=0;j<80;j++)w.step(.025,{forward:1,yaw:Math.PI});
  assert.ok(p.z>=MEDPODS[id].z+MEDPODS[id].hz+.33);
 }
});
test('Scan writes the shared chart. Triage requires consent, runs once and can leave a residual wound',()=>{
 for(const id of Object.keys(MEDPODS)){
  const c=injury(),o=book(c,id),d=c.state.day;
  assert.equal(o.press('apply').reason,'wait');
  o.step(8);assert.ok(scanned(c));assert.equal(woundsFor(c).length,2);
  assert.equal(o.chart.bleeding,2);assert.equal(o.chart.cryo,46);
  assert.equal(o.chart.zones.length,6);assert.equal(o.chart.zones[2].trauma,'laceration');
  o.step(20);assert.equal(c.care.health,42);assert.equal(c.state.day,d);
  assert.equal(o.primary(),'treat');assert.ok(o.press('select').ok);
  o.step(1.7);assert.equal(o.active.tools,1);
  assert.equal(o.press('apply').reason,'wait');assert.equal(c.heal().reason,'busy');
  o.step(4);assert.equal(o.active.phase,'report');assert.equal(c.state.day,d+.25);
  assert.equal(c.medical.state.medpodUses,1);assert.equal(o.chart.health,97);
  assert.equal(o.chart.cryo,0);assert.equal(o.chart.bleeding,0);
  assert.equal(o.chart.zones[2].integrity,81);assert.equal(o.chart.zones[2].trauma,'laceration');
  assert.equal(o.chart.zones[5].trauma,null);assert.equal(woundsFor(c).length,1);
  assert.equal(o.primary(),'exit');o.press('apply');o.step(6);
  assert.equal(o.active,null);assert.equal(o.press('apply').reason,'idle');
  assert.equal(c.medical.state.medpodUses,1);
 }
});
test('Recreate the whole career on every phase of each cycle, including power interruption with tools deployed',()=>{
 for(const id of Object.keys(MEDPODS)){
  let c=injury();book(c,id);
  const seen=new Set();let cut=false;
  for(let i=0;i<130&&c.pods.active;i++){
   const o=c.pods,s=o.active;
   if(!seen.has(s.phase)){
    seen.add(s.phase);const next=load(c);
    assert.deepEqual(next.pods.active,s);c=next;
   }
   if(s.phase==='diagnosis'||s.phase==='report')c.pods.press('apply');
   if(s.tools>.6&&!cut){
    cut=true;c.pods.press('feed');const checkpoint=c.pods.checkpoint();c=load(c);
    assert.ok(c.pods.stopped());c.pods.step(8);
    assert.deepEqual(c.pods.checkpoint(),checkpoint);assert.equal(c.pods.primary(),'backup');
    c.pods.press('apply');assert.equal(c.pods.active.aux,true);
   }
   c.pods.step(.2);
  }
  assert.deepEqual([...seen],POD_PHASES);assert.ok(cut);assert.equal(c.pods.active,null);
  assert.equal(c.medical.state.medpodUses,1);assert.equal(c.state.day,1.25);
 }
});
test('Mechanical release from any partial posture retracts tooling first, even without the reactor',()=>{
 for(const id of Object.keys(MEDPODS))for(let i=0;i<21;i++){
  const c=injury(),o=book(c,id);o.step(i*.49);
  if(o.active.phase==='diagnosis'&&i>13){o.press('apply');o.step((i-13)*.45);}
  o.press('feed');const old=c.medical.checkpoint();
  assert.ok(o.release().ok);assert.equal(o.release().ok,false);
  for(let j=0;j<100&&o.active;j++){
   o.step(.05);const s=o.checkpoint().visit;if(s?.tools)assert.equal(s.cover,1);
  }
  assert.equal(o.active,null);assert.deepEqual(old,c.medical.checkpoint());assert.equal(c.state.day,1);
 }
});
test('The corporate bed needs more ship power. Neither machine can waive quarantine',()=>{
 const raw=injury().save();raw.ship.reactor=18;
 for(const id of Object.keys(MEDPODS)){
  const c=createCareer({},structuredClone(raw));c.medical.applyZoneTrauma('torso','acid_burn',30);
  const o=book(c,id);o.step(9);
  if(id==='podLuxe'){assert.ok(o.stopped());o.press('apply');o.step(9);}
  assert.equal(o.primary(),'isolate');assert.ok(sealed(c));o.press('apply');o.step(6);
  assert.equal(c.medical.state.medpodUses,0);assert.equal(c.heal().reason,'sv_sealed');
  runDecon(c,'wash');book(c,'pod');o.step(9);assert.equal(o.primary(),'isolate');o.release();o.step(4);
  runDecon(c,'assay');book(c,'pod');o.step(8);assert.equal(o.primary(),'treat');
  o.press('apply');c.medical.applyZoneTrauma('torso','acid_burn',3);o.step(9);
  assert.equal(c.medical.state.medpodUses,0);assert.ok(sealed(c));
 }
});
test('A well marine reads the chart without taking a treatment. The visor follows the kit',()=>{
 const c=createCareer();c.rest(1);
 const o=book(c);o.step(8);assert.equal(o.primary(),'exit');o.press('apply');o.step(4);
 assert.equal(c.medical.state.medpodUses,0);assert.equal(o.visor,null);
 for(const [role,id] of [['smartgunner','HMS'],['rifleman',null],['comtech','M10'],['flamer',null]]){
  assert.ok(c.wearRole(role).ok);book(c);assert.equal(o.visor,id);o.release();o.step(.2);
 }
 assert.equal(podVisor({parts:{head:'m10',eyes:'eyepiece'}}),null);
 assert.equal(podVisor({parts:{head:'bandana',eyes:'irsight'}}),null);
});
test('Health follows an active marine between ship and mission. Rest and the shared triage change the next deployment',()=>{
 const c=createCareer();for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);
 const m=c.missions().find(e=>e.mission.kind==='main'&&e.available&&!e.done).mission;
 const fail=h=>({missionId:m.id,ok:false,reason:'killed',health:h,kills:0,shots:0,hits:0,civiliansSaved:0,civiliansLost:0,squadHurt:[],arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint()});
 c.finish(fail(48));assert.equal(c.care.health,48);
 c.rest(1);const b=load(c);assert.equal(b.care.health,68);
 assert.ok(b.accept(m.id).ok);const field=createFieldOperation(b.fieldOptions());
 assert.equal(field.player.health,68);
 b.finish(fail(0));assert.equal(b.care.health,40);
 const o=book(b);o.step(8);o.press('apply');o.step(6);
 assert.equal(b.care.health,95);
 o.release();o.step(5);
 assert.ok(b.accept(m.id).ok);assert.equal(createFieldOperation(b.fieldOptions()).player.health,95);
});
test('Migrate an older career, reject invalid states and keep the live controller isolated from the save',()=>{
 const old=createCareer().save();delete old.pods;delete old.care.health;
 const c=createCareer({},old);assert.equal(c.pods.chart.health,100);
 assert.equal(c.pods.begin('pod',{...start('pod'),z:35}).reason,'reach');
 const o=book(c);o.step(7);
 for(const bad of [{id:'__proto__'},{phase:'invent'},{cover:.2},{uses:2},{body:0},{tools:-1},{back:{x:1}},{selected:9},{scanned:false},{applied:true}]){
  const r=c.save();Object.assign(r.pods.visit,bad);assert.throws(()=>createCareer({},r),/MedPod/);
 }
 assert.equal(o.active.id,'pod');assert.equal(o.active.phase,'diagnosis');
 const live=load(c);assert.equal(live.duty.launch('hull-vesta-6').ok,false);
});
