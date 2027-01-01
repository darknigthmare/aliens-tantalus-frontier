import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {solarBody} from '../src/spee/game/solar-system.mjs';
import {outposts} from '../src/spee/game/planet-outposts.mjs';
import {createPlanetSite} from '../src/spee/game/planet-site.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {CREW_ROUNDS} from '../src/spee/game/planet-team-state.mjs';
import {tasksAt} from '../src/spee/game/planet-dispatch.mjs';
import {siteReadout,siteReason,siteActions} from '../tools/spee-preview/planet-site-panel.mjs';

const atlas=createStellarAtlas();
const get=id=>id.startsWith('OR-')?atlas.get(id).bodies[0]:solarBody(id);
const copy=o=>JSON.parse(JSON.stringify(o));
const near=(x,y,d=.00001)=>assert.ok(Math.abs(x-y)<d,x+' vs '+y);
function trial(body,marker,config={},sim=null){
 const options={body,...marker.landing,...config};
 let site=sim?.site??createPlanetSite(options);
 function command(id,why=null){
  const r=(sim??site).command(id);
  assert.deepEqual(r,why?{ok:false,reason:why}:{ok:true},marker.id+' '+id+' '+JSON.stringify(r));
 }
 function step(seconds,input={}){
  for(let i=0;i<Math.round(seconds*20);i++)(sim??site).step(.05,input);
  return (sim??site).drain();
 }
 function commandFromHand(id){
  const n=site.nearby();
  assert.equal(n.action,id,marker.id+' / '+JSON.stringify(n.facility));
  assert.ok(siteActions(site).some(a=>a.id===id&&a.enabled));command('use');
 }
 function place(){
  const q=site.facilities.sites.find(q=>q.marker.id===marker.id);
  assert.ok(q,marker.id);return q;
 }
 function walkTo(x,z,r=.25){
  const p=site.field.player;
  for(let i=0;i<330;i++){
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<=r)break;
   step(.15,{yaw:Math.atan2(dx,dz),forward:Math.min(d/1.12,1),sprint:d>3});
  }
  assert.ok(Math.hypot(x-p.x,z-p.z)<=r+.1,'Blocked at '+marker.id+' / '+[x-p.x,z-p.z]);
  step(.45);return site.nearby().facility;
 }
 function hike(x,z,r){const q=place();return walkTo(q.x+x,q.z+z,r);}
 function resume(){
  if(sim){
   const checkpoint=copy(sim.checkpoint());sim.dispose();
   sim=createSpaceFlight({atlas},checkpoint);site=sim.site;
  }else{
   const checkpoint=copy(site.checkpoint());site.dispose();site=createPlanetSite({...options,checkpoint});
  }
 }
 function enter(){
  command('leave');step(.45);assert.equal(site.state.role,'marine');
 }
 function power(){
  if(marker.kind==='fort')hike(0,-7.72);
  hike(-2.95,-4.35,1.42);commandFromHand('sitePower');step(1.85);
  assert.equal(place().control.powered,true);
 }
 function open(){
  hike(0,-5.27);commandFromHand('siteHatch');step(1.02);near(place().control.gate,1);
 }
 function log(){
  commandFromHand('siteLog');
  const events=step(1.52).filter(e=>e.key==='landmark');
  assert.equal(events.at(-1)?.action,'recorded');return events.at(-1);
 }
 return {get sim(){return sim;},get site(){return site;},step,place,walkTo,hike,command,commandFromHand,enter,power,open,log,resume};
}
function dispatch(task='postDefend',{id='OR-17',index=0,apc=false,crew=[],sim=null,...more}={}){
 const b=get(id),m=outposts(b)[index],t=trial(b,m,{crew,...more},sim),{enter,power,open,step,hike,place,log,command:c}=t;
 if(apc){c('deploy');step(22);}
 enter();power();open();hike(0,.7);
 if(place().signal)for(let i=0;i<2;i++){c('siteChannel');step(.75);}
 log();if(task){c(task);c('postStart');}
 return {get sim(){return t.sim},get s(){return t.site.state},get site(){return t.site},get p(){return t.site.field.player},get a(){return t.site.state.post.active},hike,c,step,place,log,walk:t.walkTo,resume:t.resume};
}
const group=['lindholm','mensah','marceau','deshmukh'].map(id=>({id}));


const result=(t,task,action='success',reason)=>{
 const m=t.s.operations.at(-1),q=t.place();
 assert.equal(m.action,action);assert.equal(m.task,task);assert.equal(m.reason,reason);
 assert.equal(m.id,q.marker.id);assert.equal(m.kind,q.marker.kind);
 assert.deepEqual(m,q.control.operations.at(-1));assert.equal(t.a,null);
 assert.equal(t.site.field.enemies.length,0);
 return m;
};
function board(t){
 const b=t.site.nearby().home;t.walk(b.x,b.z,1.34);t.c('board');t.step(1.05);t.resume();
 assert.equal(t.s.role,'ship');
}
function expectInvalid(t,alter){
 const checkpoint=copy(t.site.checkpoint());
 alter(checkpoint.state);
 assert.throws(()=>createPlanetSite({body:t.site.body,checkpoint}),/Invalid/);
}
function help(t,task){
 t.hike(0,-5.7);t.hike(t.a.subject.x-t.place().x,-6.8);
 const action={recover:'postTake',evacuate:'postGuide',seal:'postIsolate'}[task];
 assert.equal(t.site.nearby().action,action);t.c('use');t.step(.48);
 t.resume();assert.equal(t.a.work.action,action);t.step(1.48);
}

test('A cleared post never auto-starts an alert. Accepting and withdrawing both require explicit commands',()=>{
 const t=dispatch(null),{c,step,resume}=t;
 assert.deepEqual(t.s.operations,[]);assert.equal(t.site.field.enemies.length,0);
 assert.deepEqual(t.site.nearby().post.tasks.map(o=>o.task),['defend','recover','evacuate','seal']);
 c('postStart','postDesk');c('use');step(1.75);
 c('postDefend');resume();
 assert.match(siteReadout(t.site,true).lines.join(' '),/Risque 3\/3/);
 assert.match(siteReadout(t.site,false).lines.join(' '),/Risk 3\/3/);
 assert.deepEqual(siteActions(t.site).map(i=>i.id),['postStart','postBack']);
 assert.equal(step(52).some(e=>e.key==='wildlife'),false);
 c('postBack');assert.equal(t.a,null);assert.equal(t.p.kills,0);
 c('postDefend');c('postStart');assert.equal(t.site.field.enemies.length,5);
 assert.equal(step(.1).filter(e=>e.key==='postMission'&&e.action==='started').length,1);
 c('postDefend','postActive');c('postWithdraw','postConfirm');c('postAbort');
 c('postBack');c('postWithdraw','postConfirm');c('postAbort');resume();
 c('postWithdraw');result(t,'defend','withdrawn','postCancelled');
 c('postDefend','postSpent');assert.ok(!siteActions(t.site).some(a=>a.id==='postDefend'));
 assert.equal(step(60).some(e=>e.key==='wildlife'),false);t.site.dispose();
});

test('Local fauna is restricted to Ophir biology. Earth, settlements and survey plaques cannot trigger it',()=>{
 for(const id of ['OR-17','OR-12','OR-22','OR-29','OR-36','OR-41','moon','mars','earth']){
  const b=get(id);
  for(const marker of outposts(b)){
   const hall=['city','fort','habitat','relay','observatory'].includes(marker.kind);
   const actions=tasksAt({marker,hall});
   assert.equal(actions.includes('defend'),hall&&['OR-17','OR-12'].includes(id));
   if(['survey','heritage'].includes(marker.kind))assert.deepEqual(actions,[]);
  }
 }
 const t=dispatch(null,{id:'OR-22'});t.c('postDefend','postSpent');
 assert.ok(t.site.nearby().post.tasks.every(q=>q.task!=='defend'));t.site.dispose();
 const b=get('moon'),u=trial(b,outposts(b)[0]);u.command('postDefend','postDesk');
 assert.equal(u.site.operations,null);u.site.dispose();
});

test('Changing the landing pad preserves closed cases without copying them into this visit',()=>{
 const postHistory=['success','failed','withdrawn','started'].map((action,i)=>({
  id:'ophir:OR-17',action,task:['defend','seal','evacuate','recover'][i]
 }));
 const t=dispatch(null,{postHistory});t.resume();
 for(const id of ['postDefend','postSeal','postEvacuate'])t.c(id,'postSpent');
 assert.equal(t.site.nearby().post.history.length,3);assert.deepEqual(t.s.operations,[]);
 assert.equal(t.place().control.operations,undefined);
 t.c('postRecover');t.hike(0,-5.72);t.c('postStart','postDesk');
 assert.equal(t.s.post.preview,null);t.resume();t.site.dispose();
});

test('A full dropship cannot promise a passenger berth, including seats already booked by the patrol',()=>{
 const crewSeats=Array.from({length:7},(_,i)=>({unit:'main',index:i+1}));
 const t=dispatch(null,{crew:group,crewSeats});t.resume();
 t.c('postEvacuate','crewFull');
 const entry=siteActions(t.site).find(q=>q.id==='postEvacuate');
 assert.equal(entry.enabled,false);assert.equal(entry.reason,'crewFull');
 assert.ok(siteReason(entry.reason,false));assert.equal(t.s.post.guests.length,0);
 t.site.dispose();
});

for(const task of ['recover','evacuate']){
 const recovering=task==='recover',offer=recovering?'postRecover':'postEvacuate',store=recovering?'postStore':'postBoard';
 test(task+' · on foot, interrupted work, return through a working hatch, no duplication',()=>{
  const t=dispatch(offer,{crew:group}),{c,step,resume}=t;
  c(store,'postRange');help(t,task);
  if(recovering){
   assert.equal(t.a.stage,'held');
   for(const k of ['cycle','fire','reload','grenade','board','dropWeapon'])c(k,'postHands');
   const stock=t.site.field.arsenal.rounds('m41a_pulse_rifle');
   step(.31,{fire:true,jump:true,grenade:true});
   assert.equal(t.site.field.arsenal.rounds('m41a_pulse_rifle'),stock);
   assert.equal(t.p.shots,0);assert.equal(t.p.grounded,true);
   c('postDrop');step(.2);resume();assert.equal(t.a.stage,'cache');
   c('postTake');step(.29);c('cancel');step(.25);assert.equal(t.a.stage,'cache');
   c('postTake');step(1.15);assert.equal(t.a.stage,'held');
  }else{
   assert.equal(t.a.stage,'escort');assert.equal(t.a.berth.unit,'main');
   c('board','postPassenger');assert.equal(t.s.post.guests.length,0);
  }
  const h=t.site.nearby().home;t.walk(h.x,h.z,1.34);step(2);
  assert.equal(t.site.nearby().action,store);
  c('use');step(.48);assert.ok(t.s.main.door>0);resume();
  const events=step(2).filter(e=>e.key==='postMission');
  assert.equal(events.length,1);const done=result(t,task);
  assert.equal(t.s.post.guests.length,recovering?0:1);
  board(t);const returned=t.site.departure();
  assert.ok(returned.ok);assert.deepEqual(returned.operations,[done]);assert.equal(returned.crew.length,4);
  const reopened=createPlanetSite({body:t.site.body,checkpoint:returned.journal,crew:returned.crew});
  assert.deepEqual(reopened.state.operations,[]);assert.deepEqual(reopened.state.post.guests,[]);
  assert.equal(reopened.facilities.sites[0].control.operations.length,1);
  reopened.dispose();t.site.dispose();
 });
 test(task+' · M577 loading, emergency unloading, ramp locking and conserved load',()=>{
  const t=dispatch(offer,{crew:group,apc:true}),{c,step,resume}=t;
  const previous=t.s.apc.load;
  help(t,task);
  const v=t.site.nearby().vehicle;t.walk(v.x,v.z,1.58);step(4);
  for(let i=0;i<2;i++){
   assert.equal(t.site.nearby().action,store);c('use');step(.71);resume();step(1.48);
   assert.equal(t.a.stage,'transit');assert.ok(t.s.apc.load>previous);assert.equal(t.a.loaded,previous);
   if(!recovering){
    assert.equal(t.a.subject.seat.unit,'apc');c('postAbort','postPassenger');c('abandon','postPassenger');
   }
   expectInvalid(t,s=>s.post.active.loaded=.36);
   if(i===0){
    c('postUnload');step(.65);resume();step(1.21);
    assert.equal(t.a.stage,recovering?'held':'escort');assert.equal(t.s.apc.load,previous);
    assert.equal(t.a.subject.seat,null);
   }
  }
  resume();c('board');step(.6);c('load');step(5);resume();step(17);
  assert.equal(t.site.cargo.state.phase,'secured');assert.equal(t.s.apc.load,previous);
  result(t,task);board(t);assert.equal(t.site.departure().operations.length,1);t.site.dispose();
 });
}

test('A leak inflicts a pressure blast and needs a closed hatch and an uninterrupted check',()=>{
 const t=dispatch('postSeal'),{c,step,hike,resume}=t;
 hike(0,-5.7);hike(2,-8.26);assert.ok(t.p.health<100||t.p.armor<100);const hp=t.p.health;
 hike(2,-6.8);c('postIsolate');step(.42,{fire:true});
 assert.equal(t.a.work,null);assert.equal(t.a.stage,'isolate');
 c('postIsolate');step(1.95);assert.equal(t.a.stage,'seal');assert.equal(t.p.health,hp);
 hike(0,-5.66);hike(0,.71);c('postClose','postHatch');
 hike(0,-2.61);c('siteHatch');step(1.12);hike(0,.72);
 c('use');step(.79);resume();assert.equal(t.a.work.action,'postClose');step(2.07);
 const event=result(t,'seal');assert.equal(event.danger,2);c('postSeal','postSpent');
 assert.ok(siteReadout(t.site,false).objective.includes('Emergency'));t.site.dispose();
});

test('Time limit, medical recovery, departure interlock and signed withdrawal have separate outcomes',()=>{
 const t=dispatch('postSeal');t.step(105.4);
 result(t,'seal','failed','postTime');
 t.c('postRecover');t.c('postStart');t.hike(0,-6.1);board(t);
 assert.equal(t.site.canDepart().reason,'postActive');assert.equal(t.site.departure().ok,false);
 assert.throws(()=>t.site.checkpoint({journal:true}));
 t.c('postAbort');t.resume();t.c('postWithdraw');result(t,'recover','withdrawn','postCancelled');
 assert.equal(t.site.departure().operations.length,2);t.site.dispose();
 const u=dispatch('postEvacuate');u.site.field.postCombat.harm(400,'blunt',u.a.subject);u.step(.2);
 result(u,'evacuate','failed','postInjured');assert.deepEqual(u.s.post.guests,[]);
 u.c('rescue','confirmRescue');u.c('rescue');u.step(23);
 assert.equal(u.s.role,'ship');assert.equal(u.site.canDepart().ok,true);u.site.dispose();
});

for(const id of ['OR-17','OR-12']){
 test(id+' · finite fauna, sound memory, pressure on an undefended relay, actor removal',()=>{
  const t=dispatch('postDefend',{id});
  t.step(5.96);assert.ok(t.a.foes.every(e=>e.hidden));t.resume();
  const first=t.step(1.14).find(e=>e.key==='wildlife');
  assert.equal(first.kind,id==='OR-12'?'levee_crab':'burrower');
  assert.equal(t.a.foes[0].ai.mode,'investigate');assert.equal(t.a.foes[0].ai.memory.length,3);
  assert.equal(t.a.foes[0],t.site.field.enemies[0]);
  for(let i=0;i<15&&t.a;i++){t.step(3);if(t.a)t.resume();}
  result(t,'defend','failed','postRelay');assert.equal(t.p.kills,0);
  assert.equal(t.step(8).some(e=>e.key==='wildlife'),false);t.site.dispose();
 });

 test(id+' · M41A shots resolve against the resumed moving animals and spend the active magazine',()=>{
  const t=dispatch('postDefend',{id});t.hike(0,-5.7);
  const magazine=()=>t.site.field.arsenal.rounds('m41a_pulse_rifle');
  const start=magazine();let hits=0,kills=0,shots=0;
  for(let i=0;i<1000&&t.a;i++){
   const e=t.a.foes.find(e=>e.hp>0&&!e.hidden);
   let input={yaw:3.14};
   if(e){
    const dx=e.x-t.p.x,dz=e.z-t.p.z;
    input={yaw:Math.atan2(dx,dz),pitch:Math.atan2(e.mid-t.p.y-1.42,Math.hypot(dx,dz)),fire:true};
   }
   for(const event of t.step(.05,input)){
    if(event.type==='kill'&&event.by==='player')kills++;
    if(event.type==='shot'){shots++;if(event.hit)hits++;}
   }
   if(i===192||i===350)t.resume();
  }
  assert.equal(kills,5);assert.ok(hits>=5);assert.equal(start-magazine(),shots);
  assert.equal(t.p.kills,5);assert.ok(result(t,'defend').elapsed<48);
  t.resume();t.c('postDefend','postDesk');t.site.dispose();
 });

 test(id+' · four Marines clear the perimeter with their own rounds, without spending player ammunition',()=>{
  const t=dispatch('postDefend',{id,crew:group});
  const total=()=>t.s.crew.reduce((n,m)=>n+m.rifle.rounds+m.rifle.reserve,0),initial=total();
  t.hike(0,-6);t.c('crewSweep');
  let shots=0;
  for(let i=0;i<24&&t.a;i++){
   shots+=t.step(2).filter(e=>e.type==='allyShot'&&e.hit&&e.weapon==='m41a_pulse_rifle').length;
   if(i%3===0)t.resume();
  }
  result(t,'defend');assert.equal(t.p.shots,0);assert.equal(t.p.kills,0);
  assert.ok(shots>5);assert.equal(total(),initial-shots);t.site.dispose();
 });
}

test('A direct torch beam drives a levee crab back without damaging it',()=>{
 const t=dispatch('postDefend',{id:'OR-12'});t.hike(0,-5.85);t.step(8.12-t.a.elapsed);
 const e=t.a.foes[0],distance=()=>Math.hypot(e.x-t.p.x,e.z-t.p.z),was=distance();
 if(!t.p.torch)t.c('torch');
 t.step(.62,{yaw:Math.atan2(e.x-t.p.x,e.z-t.p.z)});
 assert.ok(e.avoid>0&&distance()>was);assert.equal(e.hp,e.max);t.resume();
 assert.ok(t.a.foes[0].avoid>0);t.site.dispose();
});

test('M577 optics acquire actual moving targets. A reloaded mission keeps the same ammunition and chassis',()=>{
 const t=dispatch('postDefend',{apc:true});
 t.hike(0,-6.2);const v=t.site.nearby().vehicle;t.walk(v.x,v.z,1.52);
 t.c('board');t.c('turret');if(t.site.turret.read().safety)t.c('safe');
 const start=t.s.apc.rounds;let shots=0,hits=0;
 for(let i=0;i<1000&&t.a;i++){
  const e=t.a.foes.find(e=>e.hp>0&&!e.hidden);
  let input={yaw:0,pitch:-.064};
  if(e){
   const q=t.site.turret.optics().eye,dx=e.x-q.x,dz=e.z-q.z;
   input={yaw:Math.atan2(dx,dz),pitch:Math.atan2(e.mid-q.y,Math.hypot(dx,dz)),fire:t.site.turret.read().kind==='wildlife'};
  }
  for(const event of t.step(.05,input))if(event.key==='mountShot'){shots++;if(event.hit)hits++;}
  if(i===192||i===350)t.resume();
 }
 result(t,'defend');assert.equal(t.s.apc.rounds,start-shots);assert.ok(hits>=5);
 assert.equal(t.s.role,'apc');assert.equal(t.p.shots,0);t.site.dispose();
});

test('No hidden replenishment in a surface save or while returning to the dropship',()=>{
 const rifle={rounds:0,reserve:6,reloading:1.55};
 const body=get('OR-17'),t=trial(body,outposts(body)[0],{crew:[{id:'marceau',rifle}]});
 t.step(.4);t.resume();near(t.site.state.crew[0].rifle.reloading,1.15);
 t.step(1.25);t.resume();
 const returned=t.site.departure().crew[0];
 assert.deepEqual(returned.rifle,{rounds:6,reserve:0,reloading:0});
 assert.deepEqual(rifle,{rounds:0,reserve:6,reloading:1.55});
 expectInvalid(t,s=>s.crew[0].rifle.rounds=CREW_ROUNDS+1);
 expectInvalid(t,s=>s.crew[0].rifle.reserve=-1);
 expectInvalid(t,s=>s.crew[0].rifle.reloading=4);
 t.site.dispose();
 const u=dispatch('postDefend',{crew:group.map(q=>({...q,rifle:{rounds:0,reserve:0,reloading:0}}))});
 u.hike(0,-6);u.c('crewSweep');
 assert.equal(u.step(15).filter(e=>e.type==='allyShot').length,0);u.site.dispose();
});

test('Tampered actor state, inconsistent history and forged seats fail closed',()=>{
 const t=dispatch('postDefend');t.step(6.6);
 expectInvalid(t,s=>s.post.active.foes[0].kind='queen');
 expectInvalid(t,s=>s.post.active.foes[1].id=s.post.active.foes[0].id);
 expectInvalid(t,s=>s.post.active.foes[0].ai.memory[1]=null);
 expectInvalid(t,s=>s.post.active.foes[0].hp=140);
 expectInvalid(t,s=>s.post.active.foes.length=3);
 expectInvalid(t,s=>s.post.active.subject.seat={unit:'main',index:1});
 expectInvalid(t,s=>s.post.active.elapsed=90);
 t.c('postAbort');t.c('postWithdraw');
 expectInvalid(t,s=>s.operations[0].action='success');
 expectInvalid(t,s=>s.facilities.records[0].operations.push({...s.operations[0]}));
 t.resume();t.c('postEvacuate');t.c('postStart');
 expectInvalid(t,s=>s.post.active.berth.index=0);
 expectInvalid(t,s=>s.post.active.berth.index=999);
 expectInvalid(t,s=>s.post.active.berth.unit='apc');
 t.site.dispose();
});

test('Blast damage follows line of sight. A single physical repair kit can be used at the relay',()=>{
 const t=dispatch('postDefend'),b=t.a.subject;
 const wave={type:'blast',x:b.x,y:b.y+.86,z:b.z,radius:14,effect:'explosive'};
 t.site.operations.onField({...wave,effect:'emp'});assert.equal(t.a.hp,100);
 t.hike(0,-2.61);t.c('siteHatch');t.step(1.12);
 t.site.operations.onField({...wave,x:t.place().x,z:t.place().z+1});assert.equal(t.a.hp,100);
 t.c('siteHatch');t.step(1.12);
 t.site.operations.onField(wave);assert.equal(t.a.hp,44);
 t.c('postPatch','postRange');t.hike(0,-5.88);t.c('postPatch');t.step(1.02);t.resume();
 t.step(1.01);assert.ok(t.a.patched);assert.equal(t.a.hp,81);t.c('postPatch','postRange');
 t.site.dispose();
});

test('Flight journal, resume in combat and launch count exactly one result, including spent crew rounds',()=>{
 const sim=createSpaceFlight({systemId:'OR-17',atlas,crew:group});
 assert.ok(sim.command('target',outposts(sim.body)[0].landing).ok);assert.ok(sim.command('approach').ok);
 for(let i=0;i<1800&&sim.s.plan;i++)sim.step(.1);
 assert.equal(sim.s.mode,'landed');
 const t=dispatch('postDefend',{sim});t.hike(0,-6);t.c('crewSweep');t.step(15);
 t.resume();const history=()=>t.sim.log.book.log.filter(e=>e.post).map(e=>e.post.action);
 assert.deepEqual(history(),['started']);assert.equal(t.sim.summary().operations.success,0);
 t.step(34);result(t,'defend');assert.deepEqual(history(),['success','started']);
 const spent=t.s.crew.map(m=>m.rifle.rounds+m.rifle.reserve);assert.ok(spent.some(n=>n<3*CREW_ROUNDS));
 t.c('crewRecall');t.step(26);board(t);
 assert.ok(t.site.canDepart().ok);
 const totals={success:1,failed:0,withdrawn:0};
 assert.deepEqual(t.sim.summary().operations,totals);t.c('launch');t.sim.step(.1);
 assert.equal(t.sim.site,null);assert.deepEqual(t.sim.summary().operations,totals);
 assert.deepEqual(t.sim.summary().crew.map(m=>m.rifle.rounds+m.rifle.reserve),spent);
 assert.deepEqual(history(),['success','started']);
 assert.equal(t.sim.log.postHistory(t.sim.s).length,1);t.sim.dispose();
});
