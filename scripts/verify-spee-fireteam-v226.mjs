import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MISSIONS,crisisMission} from '../src/spee/game/catalog.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createFieldOperation,SQUAD_ORDERS} from '../src/spee/game/field-sim.mjs';
import {TACTICAL_ORDERS} from '../src/spee/core/squad.mjs';
import {ARMORY} from '../src/spee/core/armory.mjs';
import {createSilentColonySixSectorDeck} from '../src/spee/core/collision.mjs';
import {MAG,RIFLE} from '../src/spee/game/fireteam-state.mjs';

const colony=MISSIONS.find(q=>q.id==='ch02-silent-colony');
const squad=['mensah','lindholm','marceau'];
const go=options=>createFieldOperation({mission:colony,squad,turret:true,...options});
const quiet=options=>{const op=go(options);op.enemies.length=0;op.drain();return op;};
const copy=o=>JSON.parse(JSON.stringify(o));
const cp=op=>copy(op.checkpoint());
const run=(op,seconds,i={})=>{for(let k=0;k<Math.round(seconds*20)&&op.status==='active';k++)op.step(.05,i);};
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const task=(op,type,extra={})=>op.fireteam.issue({type,...extra});
const only=(op,type)=>op.drain().filter(e=>e.type===type);
function goAt(mission,index,opts={}){
 const op=go({mission,...opts}),resume=cp(op);
 // A pre-V226 checkpoint at the same mission stage has no tactical data.
 delete resume.fireteam;resume.objective=index;return go({mission,resume,...opts});
}
function target(o,x=0,z=3){
 const e=o.enemies[0];o.enemies.length=1;
 Object.assign(e,{x,z,y:0,awake:true,think:99,range:{x,index:0,travel:0},visible:false,hidden:false,hp:500,max:500});
 return e;
}
test('V176 · five contextual orders complement the six shortcuts. Invalid requests leave the last order intact',()=>{
 const op=quiet(),t=op.fireteam;
 assert.equal(SQUAD_ORDERS.length,6);assert.deepEqual(t.possible,TACTICAL_ORDERS);
 assert.equal(t.plan({type:'bad'}).reason,'invalid');
 assert.equal(t.plan({type:'hold_lz'}).reason,'phase');
 assert.equal(task(op,'escort_civilian',{targetId:'none'}).reason,'civilian');
 assert.equal(task(op,'weld_airlock',{targetId:'none'}).reason,'door');
 assert.equal(task(op,'deploy_turret',{position:[1,NaN,3]}).reason,'blocked');
 assert.equal(task(op,'deploy_turret',{position:[0,0,65]}).reason,'blocked');
 assert.equal(task(op,'cover_rear',{assigneeId:'unknown'}).reason,'down');
 assert.equal(task(op,'cover_rear',{assigneeId:'mensah'}).ok,true);const old=t.task;
 assert.equal(task(op,'hold_lz').ok,false);assert.deepEqual(t.task,old);
 assert.equal(quiet({squad:[]}).fireteam.plan({type:'cover_rear'}).reason,'alone');
 const oldRecord=quiet({mission:{...colony,archiveNoWeld:true}});
 assert.equal(oldRecord.fireteam.plan({type:'weld_airlock'}).ok,false);
 op.command('regroup');assert.equal(t.task,null);
});
test('V176 · rear watch tracks movement, not identities, and does not shoot in the front hemisphere',()=>{
 const o=go({squad:['mensah']}),m=o.mates[0],e=target(o,0,3);
 Object.assign(o.player,{x:0,z:.6});Object.assign(m,{x:0,z:-1.8});
 assert.ok(task(o,'cover_rear').ok);run(o,.4);
 assert.equal(m.rounds,MAG);assert.ok(m.rear.radar&&m.rear.lamp);assert.equal(m.rear.count,0);
 const b=m.trackerBattery;
 e.z=-3.6;e.range.travel=.7;
 run(o,.6);assert.ok(m.rounds<MAG);assert.ok(m.trackerBattery<b);
 const p=only(o,'rearPing');assert.ok(p.length);assert.equal(p[0].targetId,undefined);assert.ok(p[0].range<3.8);
 e.range.travel=0;run(o,.65);assert.equal(m.rear.count,0);
 o.command('follow');const left=m.trackerBattery;run(o,.2);assert.equal(m.rear,null);assert.equal(m.trackerBattery,left);
});
test('V176 · door selection, vulnerable welder, two covering rifles, fuel and navigation survive a halfway save',()=>{
 let o=quiet();const door=o.site.doors[0];
 assert.equal(task(o,'weld_airlock').assigneeId,'mensah');
 run(o,1.9);const [m,a,b]=o.mates;
 assert.equal(m.roleNow,'weld');assert.equal(a.roleNow,'cover');assert.equal(b.roleNow,'cover');
 assert.ok(m.welding&&m.welderFuel<100);assert.equal(o.arsenal.state.welderFuelPct,100);
 assert.ok(o.fireteam.task.progress>0&&o.fireteam.task.progress<1);
 m.hitWait=.6;const fuel=m.welderFuel;run(o,.3);assert.equal(m.welderFuel,fuel);assert.equal(m.welding,null);
 const saved=cp(o),again=quiet({resume:saved});
 assert.deepEqual(cp(again).fireteam,saved.fireteam);run(again,5);
 assert.equal(again.fireteam.task,null);assert.ok(again.mates[0].welderFuel<fuel);
 const end=again.site.doors.find(d=>d.id===door.id);assert.ok(end.welded);
 assert.ok(!again.nav.free(again.nav.cell(end.x,end.z)));
 const lines=only(again,'squadCallout');
 assert.equal(lines.length,1);assert.equal(lines[0].trigger,'door_welded');assert.equal(lines[0].memberId,m.id);
 assert.match(lines[0].text,/Sas/);assert.match(lines[0].en,/Hatch/);
 assert.equal(quiet({resume:cp(again)}).site.doors[0].welded,true);
});
test('V176 · a protected barricade stays reserved. Its assigned worker can complete the actual objective',()=>{
 const mission=MISSIONS.find(m=>m.id==='homage-hadley'),index=mission.objectives.findIndex(q=>q.stage==='hh_barricade');
 const onStep=index=>{const o=goAt(mission,index);o.enemies.length=0;
  Object.assign(o.player,{x:0,z:48.2,yaw:Math.PI});Object.assign(o.mates[0],{x:0,z:46.35});return o;};
 const gate=onStep(index-1),q=gate.site.points[index];
 assert.equal(task(gate,'weld_airlock',{targetId:q.doorId}).ok,false);
 const o=onStep(index),w=o.mates[0];w.welderFuel=0;
 assert.equal(task(o,'weld_airlock',{assigneeId:w.id,targetId:q.doorId}).reason,'fuel');
 w.welderFuel=80;assert.ok(task(o,'weld_airlock',{assigneeId:w.id,targetId:q.doorId}).ok);
 run(o,7,{yaw:Math.PI});
 assert.equal(o.objectiveIndex,index+1);assert.ok(w.welderFuel<80);
 assert.equal(o.site.doors.find(d=>d.id===q.doorId).welded,true);
});
test('V176 · one shared UA kit, partial belt, floor and occupation checks, no second debit on reload',()=>{
 const a=quiet(),reserve=cp(a);reserve.sentryInventory=[137];
 const o=quiet({resume:reserve});assert.equal(o.fireteam.stock.rounds,137);
 assert.ok(task(o,'deploy_turret').ok);run(o,1.3);
 const building=cp(o);assert.ok(building.fireteam.task.progress>0&&building.fireteam.task.progress<1);
 assert.equal(o.player.turrets,1);assert.equal(o.turrets.length,0);
 const b=quiet({resume:building});run(b,4);
 assert.equal(b.player.turrets,0);assert.equal(b.turrets.length,1);assert.equal(b.turrets[0].rounds,137);
 assert.equal(task(b,'deploy_turret').reason,'kits');
 assert.deepEqual(cp(b).sentryInventory,[]);const reloaded=quiet({resume:cp(b)});run(reloaded,2);
 assert.equal(reloaded.turrets[0].rounds,137);assert.equal(reloaded.turrets.length,1);
 const failed=quiet({resume:building});
 const [x,y,z]=building.fireteam.task.position;
 Object.assign(failed.player,{x,y,z});run(failed,4);
 assert.equal(failed.turrets.length,0);assert.equal(failed.player.turrets,1);assert.deepEqual(cp(failed).sentryInventory,[137]);
 const cancelled=quiet({resume:building});cancelled.command('regroup');run(cancelled,4);assert.deepEqual(cp(cancelled).sentryInventory,[137]);
});
test('V176 · Marceau treats a wounded Marine with a finite dressing and revives cannot be duplicated by reloads',()=>{
 const o=quiet(),[m,,doc]=o.mates;
 Object.assign(m,{down:1,hp:0,nerve:86});Object.assign(doc,{x:m.x+1,z:m.z});run(o,1);
 const saved=cp(o);assert.equal(saved.squad[m.id],0);assert.ok(m.revive>0);
 const again=quiet({resume:saved}),[w,,d]=again.mates;
 assert.equal(w.down,1);assert.equal(w.hp,0);assert.equal(w.revive,m.revive);
 run(again,3);assert.equal(w.hp,55);assert.equal(w.down,0);assert.equal(d.dressings,2);assert.ok(w.nerve<86);
 const next=quiet({resume:cp(again)});run(next,1);assert.equal(next.mates[2].dressings,2);
});
test('V176 · bore safety, finite magazine, timed reload, handoff and a single local resupply crate',()=>{
 const o=go({squad:['mensah']}),m=o.mates[0],p=o.player;
 target(o);Object.assign(m,{x:0,z:-2.7});Object.assign(p,{x:0,z:0});run(o,.5);
 assert.equal(m.rounds,MAG);assert.equal(only(o,'allyShot').length,0);
 p.x=2;m.rounds=1;m.reserve=4;run(o,.6);
 assert.equal(m.rounds,0);assert.equal(m.reserve,4);assert.ok(m.reloading>0);assert.equal(only(o,'allyShot').length,1);
 const b=quiet({resume:cp(o)}),q=b.mates[0];
 assert.equal(q.reloading,m.reloading);run(b,2.6);assert.equal(q.rounds,4);assert.equal(q.reserve,0);
 Object.assign(b.player,{x:q.x+1,z:q.z});const before=b.arsenal.stock(RIFLE);
 assert.deepEqual(b.fireteam.rearm(q.id),{ok:true,rounds:MAG});assert.equal(q.reserve,MAG);
 assert.equal(b.arsenal.stock(RIFLE),before-MAG);
 run(b,.05,{usePressed:true,use:true});assert.equal(cp(b).supply,0);
 assert.equal(q.rounds+q.reserve,3*MAG);assert.equal(b.fireteam.rearm(q.id).reason,'full');
 const fresh=quiet({resume:cp(b)});fresh.mates[0].rounds=5;run(fresh,.05,{usePressed:true,use:true});
 assert.equal(fresh.mates[0].rounds,5);
});

test('V176 · every escort in the catalog reaches the exit on foot, including off-axis rooms and the restored escort',()=>{
 let count=0;
 for(const mission of MISSIONS){
  const at=mission.objectives.findIndex(q=>q.type==='escort');if(at<0)continue;
  const op=goAt(mission,at);op.enemies.length=0;
  if(!op.mates.length)continue;
  count++;
  const c=op.civilians.find(q=>!q.rescued);assert.ok(c);
  const old=op.player.x;
  assert.ok(task(op,'escort_civilian',{targetId:c.id}).ok,mission.id);
  let live=op,restored=false;
  for(let second=0;second<120&&live.objectiveIndex===at;second++){
   run(live,1);
   if(!restored&&mission.id===colony.id&&live.fireteam.task?.phase==='escort'){
    const checkpoint=cp(live);live=quiet({mission,resume:checkpoint});restored=true;
    assert.deepEqual(cp(live).fireteam,checkpoint.fireteam);
    assert.ok(live.civilians.every(q=>q.follow));
   }
  }
  assert.ok(live.objectiveIndex>at,mission.id+' stalled');
  assert.equal(live.result().civiliansLost,0);
  assert.equal(live.result().civiliansSaved,live.civilians.length);
  assert.ok(live.civilians.every(c=>c.safe&&near(c,live.site.exit)<4.5));
  if(mission.id===colony.id){assert.equal(restored,true);assert.ok(Math.abs(live.player.x-old)<.1);}
 }
 assert.ok(count>=14);
});
test('V176 · a nearby escort intercepts 65 percent of a real attack, never from another room',()=>{
 const o=goAt(colony,3,{squad:['mensah']}),m=o.mates[0],c=o.civilians[0],e=o.enemies[0];o.enemies.length=0;
 Object.assign(m,{x:c.x+.5,z:c.z});c.child=true;
 assert.ok(task(o,'escort_civilian',{assigneeId:m.id,targetId:c.id}).ok);run(o,.3);
 assert.equal(c.follow,true);assert.ok(c.pace<2.6);
 Object.assign(e,{x:c.x-.12,z:c.z,hidden:false,visible:true,awake:true,think:99,cool:0,attack:0,climb:0});o.enemies.push(e);
 const hp=c.hp;run(o,.05);
 const hits=only(o,'guardHit');
 assert.equal(hits.length,1);assert.equal(hits[0].targetId,c.id);assert.ok(m.hp<m.max&&c.hp<hp);
 const total=m.max-m.hp+hp-c.hp;assert.ok(Math.abs(hits[0].amount/total-.65)<.0001);
 Object.assign(m,o.site.spawn);assert.equal(o.fireteam.intercept(c),null);
});
function landing(){
 const mission=crisisMission('OR-17',{kind:'hive_incursion',severity:3});
 const o=goAt(mission,mission.objectives.length),p=o.site.exit;o.enemies.length=0;
 Object.assign(o.player,p);o.mates.forEach((m,i)=>Object.assign(m,{x:p.x+(i-1)*1.3,z:p.z+.8}));
 assert.ok(task(o,'hold_lz').ok);return o;
}
test('V176 · pressured landing locks early completion, restores the clock and boards one Marine at a time',()=>{
 const o=landing();run(o,10);
 assert.equal(o.status,'active');assert.ok(o.mates.every(q=>q.roleNow==='sector'));
 assert.equal(new Set(o.mates.map(m=>Math.round(m.yaw*10))).size,3);
 assert.equal(only(o,'squadCallout').filter(q=>q.trigger==='extraction_countdown').length,1);
 const r=quiet({mission:o.mission,resume:cp(o)});
 assert.equal(r.fireteam.deployment.seconds,o.fireteam.deployment.seconds);
 run(r,2.2);assert.equal(r.pressure,1);assert.equal(r.status,'active');
 const a=quiet({mission:o.mission,resume:cp(r)});assert.equal(a.pressure,1);
 const order=[];
 for(let i=0;i<250&&a.status==='active';i++){
  run(a,.05);
  for(const e of only(a,'squadBoard'))order.push([e.id,a.time]);
 }
 assert.equal(order.length,3);assert.equal(new Set(order.map(q=>q[0])).size,3);
 assert.ok(order[1][1]-order[0][1]>=1.3&&order[2][1]-order[1][1]>=1.3);
 assert.equal(a.status,'complete');assert.equal(a.fireteam.task,null);assert.ok(a.mates.every(m=>m.extracted&&near(m,a.site.exit)<3));
 assert.ok(Object.values(a.result().fireteam).every(q=>q.boarded));
});
test('V176 · casualties are hauled in and the leader can still call off a contested landing',()=>{
 const o=landing(),m=o.mates[0];Object.assign(m,{down:1,hp:0,z:o.site.exit.z+5});
 run(o,4);assert.ok(m.safe&&o.result().evacuated.includes(m.id));
 o.command('regroup');run(o,.05);assert.equal(o.status,'complete');
});
test('V176 · personal stress tracks darkness, calm leadership, panic refusal and a bounded rally',()=>{
 const alone=quiet({squad:['mensah']}),team=quiet({squad:['mensah','lindholm','alden3']});
 for(const o of [alone,team]){o.player.torch=false;o.site.dark=true;run(o,3);}
 const a=alone.mates[0],[m,,synth]=team.mates;
 assert.equal(a.nerve,18);assert.ok(Math.abs(m.nerve/a.nerve-.65)<1e-6);
 assert.equal(m.leadershipBonus,true);assert.equal(synth.nerve,0);
 run(alone,5);assert.equal(a.stressState,'shaken');
 run(alone,5);assert.equal(a.stressState,'panicked');
 assert.equal(task(alone,'cover_rear').reason,'panicked');assert.equal(only(alone,'mateShaken').length,1);
 alone.command('regroup');const recovered=a.nerve;assert.equal(a.stressState,'shaken');
 alone.command('regroup');assert.equal(a.nerve,recovered);
 alone.site.dark=false;run(alone,6);assert.equal(a.stressState,'steady');
 run(team,21);assert.equal(synth.nerve,0);assert.equal(synth.stressState,'steady');
 assert.ok(task(team,'weld_airlock',{assigneeId:'alden3'}).ok);
});
test('V176 · real EMP disables M314 and distant radio. At local range ALDEN-3 speaks once and welcomes a hand signal',()=>{
 const o=quiet({squad:['mensah','lindholm','alden3']});
 const [m,,synth]=o.mates;assert.ok(task(o,'cover_rear',{assigneeId:m.id}).ok);
 const pulse=ARMORY.find(p=>p.base===290);o.arsenal.equipWeapon(pulse.id);
 o.ordnance.makeZone(pulse,o.player.x,.4,o.player.z);
 run(o,.5);assert.equal(m.rear.radar,false);assert.equal(m.rear.blocked,true);
 assert.equal(o.fireteam.online(m),false);assert.equal(o.fireteam.connected(m),true);
 assert.equal(synth.nerve,0);assert.ok(m.nerve>0);
 const line=only(o,'squadCallout');assert.equal(line.length,1);
 assert.equal(line[0].memberId,synth.id);assert.equal(line[0].local,true);assert.match(line[0].text,/EMP/);assert.match(line[0].en,/Electromagnetic/);
 Object.assign(synth,{x:0,z:12});
 assert.equal(task(o,'cover_rear',{assigneeId:synth.id}).reason,'radio');
 const again=quiet({resume:cp(o)});run(again,5);assert.equal(only(again,'squadCallout').length,0);
 assert.equal(again.fireteam.online(again.mates[0]),true);
});
test('V176 · nearby squad loss shocks humans and never breaks a synthetic, who still takes physical wounds',()=>{
 const o=go({squad:['mensah','zielinski','alden3']}),[m,z,synth]=o.mates,e=o.enemies[0];
 o.enemies.length=1;
 Object.assign(e,{x:m.x,z:m.z,hidden:false,visible:true,awake:true,think:99,cool:0,attack:0,climb:0});
 m.hp=1;run(o,.05);assert.ok(m.down&&z.nerve>=30);assert.equal(synth.nerve,0);
 Object.assign(e,{x:synth.x,z:synth.z,cool:0,attack:0});run(o,.05);
 assert.ok(synth.hp<synth.max);assert.equal(synth.nerve,0);
});
test('V176 · a Stalker learns the sentry arc, walks to a real grille, leaves it and warns the team',()=>{
 const o=go({mission:{...colony,threat:{stalker:1}},squad:['zielinski']}),m=o.mates[0],e=o.enemies[0];
 Object.assign(e,{x:0,z:3,y:0,awake:true,stay:12,think:0,attack:0,cool:60,visible:false,hidden:false});
 Object.assign(m,{x:-3,z:0,rounds:0,reserve:0});Object.assign(o.player,{x:-3,z:-2});
 o.turrets.push({id:'sentry-1',x:0,y:0,z:-2,yaw:0,aimYaw:0,aimPitch:0,rounds:500,cool:6,enabled:true,firing:0});
 run(o,.45);assert.equal(e.bypass?.vent,true);const entry=e.bypass.goal;
 assert.ok(!e.hidden);assert.ok(e.ai.avoidedEdges.includes('sentry-1'));
 let by=false,vent=false,lines=[];
 for(let k=0;k<230;k++){
  run(o,.05);
  for(const q of o.drain()){
   if(q.type==='squadCallout')lines.push(q);
   if(q.type==='turretBypassed')by=true;
   if(q.type==='ventIn'){vent=true;assert.ok(near(e,entry)<1);}
  }
 }
 assert.ok(by&&vent);assert.equal(e.hidden,false);
 assert.equal(lines.filter(q=>q.trigger==='turret_bypassed').length,1);
 assert.equal(lines.filter(q=>q.trigger==='stalker_vent'&&q.memberId==='zielinski').length,1);
});

test('V176 · controller slots 2–4 hold a single actor, never duplicate movement, shots, wounds or ammunition',()=>{
 const o=go(),m=o.mates[0],t=o.fireteam,p=o.player;
 target(o);Object.assign(m,{x:0,z:-2.7,hp:79});Object.assign(p,{x:2,z:0});o.mates[1].x=-2;
 assert.equal(t.take(m.id,1),false);assert.equal(t.take(m.id,2),true);
 assert.equal(t.take(m.id,3),false);assert.equal(t.take(o.mates[1].id,2),false);
 assert.equal(t.take(o.mates[1].id,3),true);assert.equal(t.take(o.mates[2].id,4),true);
 const z=m.z;run(o,.3);assert.equal(m.z,z);assert.equal(m.rounds,MAG);
 assert.equal(t.drive(2,{yaw:NaN}),false);assert.ok(t.drive(2,{yaw:0,forward:1,fire:true}));
 run(o,.1);assert.ok(m.z>z);assert.equal(m.rounds,MAG-1);
 assert.equal(only(o,'allyShot').length,1);const after=cp(o);
 assert.equal(t.release(2),true);assert.equal(t.release(2),false);assert.equal(t.driver(m.id),null);
 assert.equal(o.mates[0],m);assert.equal(m.hp,79);assert.equal(m.rounds,MAG-1);assert.equal(o.mates.length,3);
 const a=quiet({resume:after,squad:['zielinski']});assert.equal(a.mates.length,3);
 assert.equal(a.mates[0].id,m.id);assert.equal(a.mates[0].rounds,m.rounds);
 assert.ok(a.mates.every(q=>a.fireteam.driver(q.id)===null));
});
test('V176 · corrupted orders and invented resources fail closed without mutating the caller’s checkpoint',()=>{
 const o=quiet();assert.ok(task(o,'deploy_turret').ok);run(o,.7);
 const input=cp(o),before=copy(input);
 for(const alter of [
  c=>c.fireteam.members.reverse(),
  c=>c.fireteam.members[0].nerve=105,
  c=>c.fireteam.members[0].down=true,
  c=>c.fireteam.members[0].rounds=MAG+1,
  c=>c.fireteam.members[1].reserve=-4,
  c=>c.fireteam.members[0].trackerBattery=102,
  c=>c.fireteam.members[0].dressings=8,
  c=>c.fireteam.members[0].extracted=true,
  c=>c.fireteam.order='unknown',
  c=>c.fireteam.task.position[2]=1e6,
  c=>c.fireteam.task.type='hold_lz',
  c=>c.fireteam.task.phase='board',
  c=>c.fireteam.radio.quiet=7
 ]){
  const q=copy(input);alter(q);assert.throws(()=>quiet({resume:q}),/Invalid (field fireteam|squad radio)/);
 }
 const restored=quiet({resume:input});run(restored,3);assert.deepEqual(input,before);
 const legacy=copy(input);delete legacy.fireteam;legacy.squad.mensah=0;
 const old=quiet({resume:legacy});assert.equal(old.mates[0].down,1);assert.equal(old.mates[0].hp,0);
});
test('V176 · duty follows the deployed party, rest reduces stress, archives and training stay isolated',()=>{
 const c=createCareer({name:'Thorne',seed:219});c.setSquad(['lindholm','zielinski','marceau']);
 const mission=c.missions().find(q=>q.mission.id==='loyalty-alden3').mission;
 assert.equal(mission.squad,'alden3');
 const live=quiet({mission,squad:['alden3','lindholm','zielinski']});live.mates[1].nerve=65;
 c.recordCheckpoint(cp(live));const a=createCareer({},copy(c.save()));
 assert.equal(a.save().op.fireteam.members[1].nerve,65);
 a.finish({...live.result(),ok:true});
 assert.equal(a.mate('marceau').xp,0);assert.equal(a.mate('lindholm').xp,1);
 assert.equal(a.mate('alden3').xp,1);assert.equal(a.mate('alden3').stress,0);
 const old=a.mate('lindholm').stress;assert.ok(old>=65);a.rest(1);assert.ok(a.mate('lindholm').stress<old);
 const before=copy(a.state.condition),isolated=MISSIONS.find(q=>q.kind==='archive');
 const archive=quiet({mission:isolated});a.finish({...archive.result(),ok:false});assert.deepEqual(a.state.condition,before);
});
test('V176 · the four-person element crosses actual S1–S6 partitions under adaptive Stalker contact',()=>{
 const closed=createSilentColonySixSectorDeck().obstacles.filter(b=>b.id.startsWith('door:'));
 const deck=createSilentColonySixSectorDeck(Object.fromEntries(closed.map(b=>[b.id.slice(5),true])));
 const spawn={x:-5,z:-14},exit={x:5,z:14};
 const rooms=deck.sectors.map(({id,bounds})=>({id,x:(bounds.minX+bounds.maxX)/2,z:(bounds.minZ+bounds.maxZ)/2,kind:'admin'}));
 // Feed the canonical collision deck through the same site adapter as free-roam incursions.
 const mission={...colony,id:'patrol-surface',kind:'training',hazard:'clear',objectives:[{id:'aim',type:'use',stage:'aim'}],threat:{stalker:1}};
 const patrolSite={id:mission.id,env:'colony',boxes:deck.obstacles.filter(b=>b.id!=='floor'),props:[],rooms,spots:rooms,
  navStep:.5,bounds:{minX:-12,maxX:12,minZ:-18,maxZ:18},doors:[],vents:rooms,ground:()=>0,height:3,indoor:true,zeroG:false,
  points:[{...exit}],spawn,exit};
 const o=go({mission,patrolSite}),e=o.enemies[0],modes=new Set();
 assert.equal(o.mates.length+1,4);assert.ok(e.stalker);assert.equal(rooms.length,6);
 for(const r of rooms){
  Object.assign(e,{hidden:false,stay:8,awake:true,cool:60,x:r.x-2,z:r.z});
  o.command('advance',{x:r.x,z:r.z});run(o,8);
  modes.add(e.ai.mode);
  for(const m of o.mates){assert.ok(near(m,r)<2.5,r.id);assert.ok(m.nerve>=0&&m.nerve<=100);}
 }
 assert.ok(modes.size>=2);assert.ok(o.mates.some(m=>m.rounds<MAG));
});
