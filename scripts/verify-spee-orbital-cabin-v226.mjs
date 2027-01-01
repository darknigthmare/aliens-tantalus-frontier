import assert from 'node:assert/strict';
import {test} from 'node:test';
import {UD4L,MOTOR_BY_ID} from '../src/spee/core/motor-pool.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {trial} from './fixtures/orbital-v226.mjs';
import {createSpaceControls} from '../tools/spee-preview/space-controls.mjs';
import {defaultAction,why} from '../tools/spee-preview/navigation-labels.mjs';
import {cabinDurations} from '../src/spee/game/orbital-cabin-jobs.mjs';
import {cabinTrack} from '../src/spee/game/orbital-cabin-path.mjs';
import {dropCabin,galleryEntry,STEPS} from '../src/spee/game/patrol-cabins.mjs';

const copy=o=>JSON.parse(JSON.stringify(o));
const seat=(index,unit='main')=>({index,unit});
const members=[{id:'fr',name:'Foret',hp:65,cls:'medic',mount:seat(9)},{id:'ez',name:'Ezra',hp:86,cls:'pilot',mount:seat(7)}];
const inspect=t=>t.sim.cabin.read();
const until=(t,check=()=>inspect(t)?.busy||inspect(t)?.guide)=>{
 let n=0;
 while(check()){
  assert.ok(n++<1000,'bound on cabin transfer');
  t.advance(.05);
 }
 return inspect(t);
};
function journey(q={}){
 const t=trial({crew:members,perks:{medkits:3},...q});
 t.do=(k,a)=>{t.command(k,a);return until(t);};
 return t;
}
const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);

test('orbital cabin · every measured UD-4L seat, bench and console has a continuous route through the 5-step landing',()=>{
 const cab=dropCabin(MOTOR_BY_ID[UD4L.id]);
 assert.equal(cab.seats.length,12);assert.equal(STEPS.length,5);
 const points=[...cab.seats,galleryEntry(),...[1,-1].map(x=>({...galleryEntry(),x:x*1.79,yaw:x*Math.PI/2}))];
 for(const a of points)for(const b of points){
  const route=cabinTrack(cab,a,b);assert.ok(route.duration<9);
  let p=route.pose(0);assert.ok(route.matches(p,a));
  for(let n=1;n<=180;n++){
   const q=route.pose(route.duration*n/180);
   const v=range(p,q)*180/route.duration;
   assert.ok(v<2.45,'bounded speed '+v);
   if(q.z>=4.88&&q.z<=6.31)assert.ok(Math.abs(q.x)<=.316);
   p=q;
  }
  assert.ok(route.matches(p,b));
 }
});
test('orbital cabin · both actors move in sequence, restore every phase, never share a seat or bypass helm control',()=>{
 const t=journey({crewSeats:[seat(2),seat(4)]}),seen=new Set();
 const walk=()=>{
  let last=copy(inspect(t)),n=0;
  while(inspect(t)?.busy){
   assert.ok(n++<620);
   const k=inspect(t).transfer;
   if(!seen.has(k)){t.restore();seen.add(k);}
   if(['away','relieve','recall','pilot'].includes(k))assert.equal(inspect(t).pilot,null);
   t.advance(.05,{forward:1,brake:true,lift:1});
   const now=inspect(t);
   if(!now)break;
   assert.ok(range(last.local,now.local)<.13,k);
   const relief=now.crew.find(m=>m.relief),prior=last.crew.find(m=>m.relief);
   if(relief&&prior){
    assert.ok(range(prior.local,relief.local)<.13,k+' relief');
    assert.ok(range(now.local,relief.local)>.52,'free passing place');
   }
   assert.equal(t.s.mode,'berth');
   assert.equal(t.sim.flightDeck.available,false);assert.equal(t.sim.canReturn,false);
   last=copy(now);
  }
 };
 t.command('flightDeck','open');t.command('warp',500);t.command('ocWalk');walk();
 assert.equal(inspect(t).pilot,'Ezra');assert.equal(t.s.crew[1].mount.index,0);assert.equal(t.s.warp,0);
 for(const id of ['approach','undock','launch','drive','dock','travel','warp','camera','manual','flightDeck','traffic','gear','service']){
  t.command(id,null,'ocStation');
 }
 t.command('ocSeat',9,'crewSeat');t.command('ocSeat',2,'crewSeat');t.command('ocSeat',0,'crewSeat');
 t.command('ocRear');walk();assert.equal(inspect(t).seat,1);
 t.command('ocPilot');walk();
 assert.deepEqual([...seen],['away','relieve','walk','standby','recall','pilot']);
 assert.deepEqual(t.s.crew,members);assert.equal(t.sim.canReturn,true);assert.equal(t.s.camera,1);
 assert.equal(t.sim.flightDeck.available,true);assert.equal(t.s.orbitalCabin,undefined);
 t.restore();
});
test('orbital cabin · one capable Marine can vacate the aft post, a casualty or APC driver cannot take over',()=>{
 const crew=[{...members[0],mount:seat(1),hp:68},{...members[1],mount:seat(2,'apc')}];
 const t=journey({crew});
 let c=t.do('ocWalk');assert.equal(c.pilot,'Foret');assert.ok(c.empty[1]);
 c=t.do('ocRear');assert.equal(c.seat,1);t.restore();t.do('ocPilot');
 assert.deepEqual(t.s.crew,crew);
 t.s.crew[0].hp=12;
 c=t.do('ocWalk');assert.equal(c.pilot,null);t.command('ocRear',null,'crewSeat');
 t.do('ocPilot');t.s.crew[0].hp=68;
 c=t.do('ocAuto');assert.equal(c.pilot,null);t.do('ocPilot');
 assert.deepEqual(t.s.crew,crew);
 // Early V195 records contain the crew identifiers without a surface role.
 const old=journey({crew:[{id:'lindholm'},{id:'alden3'},{id:'zielinski',hp:30}]});
 assert.equal(old.do('ocWalk').pilot,'alden3');old.restore();old.do('ocPilot');
 old.s.crew[2].hp=70;assert.equal(old.do('ocWalk').pilot,'zielinski');old.do('ocPilot');
});
test('orbital cabin · unoccupied trial lift uses one transit cradle and never deploys in orbit',()=>{
 const t=journey({crew:[{id:'abc'}]});assert.equal(t.s.cargo,null);
 const c=t.do('ocWalk');assert.equal(c.pilot,'abc');
 assert.equal(t.s.apc.hp,300);assert.equal(t.s.cargo.phase,'transit');assert.equal(c.cargo.lockProgress,1);
 assert.ok(c.cargo.local.y>=2.1&&c.cargo.local.y<2.16);
 const before=copy(t.s.apc);t.command('deploy',null,'ocStation');t.do('ocBay');t.restore();
 assert.ok(inspect(t).view);t.do('ocUse');assert.ok(!inspect(t).view);
 t.do('ocPort');t.do('ocSecure');t.restore();assert.ok(inspect(t).verified);
 assert.deepEqual(t.s.apc,before);
 t.do('ocPilot');assert.deepEqual(t.s.apc,before);assert.ok(t.s.cargo.locked);
 for(const a of Object.values(MOTOR_BY_ID).filter(m=>m.shape==='apc'&&!m.avp)){
  const q=journey({crew:[],apcId:a.id});
  q.do('ocWalk');q.restore();
  assert.equal(q.s.apc.hp,300,a.id);assert.equal(q.s.apc.hp,q.s.cargo.vehicle.hp);
  q.do('ocPilot');assert.equal(q.s.apcId,a.id);
 }
 const empty=journey({hasAPC:false});empty.do('ocWalk');empty.do('ocPort');
 empty.command('ocSecure',null,'ocEmpty');empty.restore();
 assert.equal(empty.s.cargo,null);assert.equal(empty.s.apc,null);
});
test('orbital cabin · walk to all five treads, collide with the rail, stop a guide, follow a guide and take the seat using Enter',()=>{
 const t=journey({crew:[],hasAPC:false});
 t.do('ocWalk');const visited=new Set();
 for(let i=0;i<36;i++){t.advance(.05,{forward:1});visited.add(inspect(t).step);}
 assert.deepEqual([...visited],[0,1,2,3,4,5]);
 const x=inspect(t).local.x;t.advance(1,{side:1});assert.ok(inspect(t).local.x>x&&inspect(t).local.x<=.316);
 t.advance(.05,{ocYaw:Math.PI});t.advance(.5,{forward:1});t.restore();
 t.command('ocUse');assert.equal(inspect(t).guide,'stairs');
 t.advance(.05,{side:1});assert.equal(inspect(t).guide,null);
 t.command('ocUse');t.restore();until(t);
 assert.equal(inspect(t).focus,'ocPilot');
 t.do('ocUse');assert.equal(t.sim.cabin.active,false);
});
test('orbital cabin · fault repair, medical treatment and reloading settle at completion using live stocks',()=>{
 const t=journey();
 const prep=()=>{const v=t.s.main;v.systems.port=22;v.hp=Math.round(t.sim.spec.hull*.52);v.systems.hull=v.hp*100/t.sim.spec.hull;v.engine=61;v.rounds=4;};
 prep();t.do('ocWalk');t.command('ocRepair',null,'ocWorkshop');t.do('ocStarboard');
 const before=copy(t.s.main);
 t.command('ocRepair');t.advance(3.2);t.restore();t.command('ocCancel');
 assert.equal(t.s.main.kits,before.kits);assert.equal(t.s.main.hp,before.hp);
 for(const k of ['ocRepair','ocAid','ocCool','ocTest','ocReload','ocSecure','ocComms']){
  if(k==='ocCool')t.s.thermal=.74;
  if(k==='ocReload')t.do('ocRear');
  const duration=cabinDurations[k];
  t.command(k);t.advance(duration*.5);t.restore();assert.equal(inspect(t).job,k);until(t);t.restore();
 }
 const v=t.s.main;
 assert.equal(v.kits,before.kits-1);assert.equal(v.hp,before.hp+t.sim.spec.hull*.38);
 assert.equal(v.systems.port,60);assert.equal(v.engine,80);
 assert.equal(t.s.crew[0].hp,100);assert.equal(t.s.kit.perks.medkits,2);
 assert.equal(v.rounds,t.sim.spec.charge);assert.equal(v.belts,before.belts-1);
 assert.ok(t.s.thermal<.44);assert.equal(v.fuel,before.fuel-.18);
 assert.ok(t.s.cockpit.checked&&inspect(t).verified&&inspect(t).linked);
 assert.ok(JSON.stringify(t.snap().journal).includes('UD-4L /'));
 t.command('ocReload',null,'ocAmmo');t.command('ocRadio');t.command('ocComms',null,'ocNoLink');
 assert.equal(t.do('ocTest').notice,'ocRed');t.command('ocRadio');t.command('ocPower');
 assert.equal(t.s.cockpit.instruments,false);t.command('ocPower');assert.equal(t.do('ocTest').notice,'ocGreen');
});

test('orbital cabin · no handover during motion, no thrust while walking, R and rescue can recall a moving relief',()=>{
 const t=journey();
 t.command('undock');t.command('ocWalk',null,'ocUnstable');t.arrive();
 t.command('assist');t.command('ocWalk',null,'ocUnstable');t.command('return');t.arrive();
 t.command('undock');t.arrive();
 t.command('ocWalk');t.advance(1.2,{side:1,forward:1,brake:true});
 t.command('return');t.restore();until(t);
 assert.ok(['dock','berth'].includes(t.s.mode));t.arrive();assert.equal(t.s.mode,'berth');
 t.command('undock');t.arrive();t.do('ocWalk');t.restore();
 t.command('rescue',null,'serviceable');t.s.main.fuel=0;t.command('rescue');
 until(t);t.arrive();
 assert.equal(t.s.rescues,1);assert.equal(t.s.mode,'berth');assert.equal(t.s.crew[1].mount.index,7);
});
test('orbital cabin · GAL hold and collar both allow a watch, sealed visitor lock never coexists, returning goes through GAL release',()=>{
 const t=journey();
 t.reach('port');
 assert.equal(t.sim.cabin.available,true);t.do('ocWalk');t.restore();
 assert.equal(t.t.phase,'hold');t.command('traffic',null,'ocStation');t.do('ocPilot');
 t.tap();t.command('ocWalk',null,'ocUnstable');t.arrive();assert.equal(t.t.phase,'docked');
 t.do('ocWalk');t.do('ocPort');t.restore();t.do('ocPilot');
 t.tap();assert.ok(t.t.visitor);t.command('ocWalk',null,'ocUnstable');
 t.act('leave');t.arrive();if(t.t.visitor)t.tap();assert.equal(t.t.phase,'docked');t.do('ocWalk');
 t.do('return');t.arrive();assert.equal(t.s.mode,'berth');assert.equal(t.t.phase,'idle');
});
test('orbital cabin · no duplicate inventory or station in isolated records, landing, patrol recovery and a second real flight',()=>{
 const record=createSpaceFlight({recordId:'archive-sulaco'});
 assert.equal(record.cabin,null);assert.ok(!record.command('ocWalk').ok);
 const forged=record.checkpoint();forged.state.orbitalCabin={};assert.throws(()=>createSpaceFlight({recordId:'archive-sulaco'},forged));
 let c=createCareer({seed:2147}),p=c.duty.launch(UD4L.id).patrol;
 p.command('cargo');p.command('board');for(let i=0;i<580;i++)p.step(.05);
 const weapon=p.field.arsenal.active,ammo=p.field.arsenal.state.loaded[weapon];
 const run=(o,t)=>{for(let i=0;i<t*20;i++)o.step(.05);};
 const pilot=(o,k,a)=>assert.ok(o.command(k,a).ok,k);
 const nav=()=>c.duty.navigation;
 let q=nav().depart().flight;
 const again=()=>{
  const snap=copy(q.checkpoint());
  c=createCareer({},copy(c.save()));q=nav().restore();
  assert.deepEqual(copy(q.checkpoint()),snap);
 };
 const a=copy(q.s.apc),rifles=copy(q.s.kit.arsenal);
 pilot(q,'ocWalk');run(q,4.2);again();
 assert.equal(nav().recover().reason,'home');run(q,6);
 assert.equal(q.s.crew.find(m=>m.id==='zielinski').mount.index,0);
 const parts=q.s.main.kits;q.s.main.systems.port=60;q.s.main.engine=80;
 pilot(q,'ocStarboard');run(q,3);pilot(q,'ocRepair');run(q,2.1);again();run(q,3);
 assert.equal(q.s.main.kits,parts-1);
 pilot(q,'ocPilot');run(q,5);again();run(q,11);
 assert.equal(q.canReturn,true);assert.deepEqual(q.s.apc,a);assert.deepEqual(q.s.kit.arsenal,rifles);
 pilot(q,'approach');run(q,120);assert.ok(q.site);assert.equal(q.command('ocWalk').reason,'ocUnstable');
 assert.equal(q.s.apc,null);assert.equal(q.s.kit.arsenal,null);assert.equal(q.site.state.apc.fuel,a.fuel);
 assert.ok(q.site.state.crew.every(m=>m.mount.index>0));
 pilot(q,'return');run(q,130);again();
 assert.ok(q.canReturn);
 p=nav().recover().patrol;
 assert.equal(p.field.arsenal.state.loaded[weapon],ammo);assert.equal(p.s.main.kits,parts-1);assert.equal(p.s.apc.fuel,a.fuel);
 assert.equal(p.s.crew.find(m=>m.id==='zielinski').mount.index,10);
 q=nav().depart().flight;pilot(q,'ocWalk');run(q,10);pilot(q,'ocPilot');run(q,15);
 assert.ok(nav().recover().ok);
});
test('orbital cabin · reject invalid release, carrier, pilot, duplicated seats, cargo, passage geometry and job progress',()=>{
 const t=journey();t.command('ocWalk');t.advance(1);
 const reject=fn=>{
  const cp=t.snap();fn(cp.state.orbitalCabin,cp.state);assert.throws(()=>createSpaceFlight({},cp));
 };
 for(const f of [
  r=>r.transfer.elapsed=100,r=>r.transfer.from.z=1,r=>r.player.local.z+=.02,
  r=>r.seat=-1,r=>r.origin='station',r=>r.boarding.ramp=true,r=>r.boarding.guide='stairs',
  r=>r.relief.home=3,(r,s)=>s.warp=100,(r,s)=>s.cargo.locked=false,(r,s)=>s.apc.hp=NaN,
  (r,s)=>s.apc.hp=301,(r,s)=>s.cargo.vehicle.hp-=1,
  (r,s)=>s.main.doorOpen=true,(r,s)=>s.crew[0].name={},(r,s)=>s.crew[1].mount.index=9,
  (r,s)=>s.cockpit.active=true,(r,s)=>s.camera=0,(r,s)=>s.crewSeats.push({unit:'main',index:9})
 ])reject(f);
 until(t);t.restore();reject((r,s)=>delete s.orbitalCabin);reject(r=>r.relief=null);
 reject(r=>r.player.local.x=4);reject(r=>r.player.local.y+=.2);
 t.do('ocPort');t.command('ocSecure');t.advance(1);
 reject(r=>r.job.id='ocRepair');reject(r=>r.job.elapsed=3.6);reject(r=>r.job.id='__proto__');
 t.command('ocPilot');t.advance(.23);t.restore();until(t);assert.equal(t.sim.canReturn,true);
});
test('orbital cabin · keyboard, touch and gamepad preserve X and prevent duplicated input during physics substeps',()=>{
 const t=journey(),sim=t.sim,look={yaw:0,pitch:0},commands=[];
 const send=(k,a)=>{commands.push(k);t.command(k,a);};
 const ctl=createSpaceControls({G:{},sim,look,opt:{lang:'fr'},menu:()=>{},send,recenter:()=>{},changeCamera:()=>{}});
 function key(code,a,b){
  const i={side:0,forward:0},hit=k=>!!code&&code===k;
  ctl.mapInput(i,{hit,down:()=>false,H:n=>n===b,P:n=>n===a});return i;
 }
 key('KeyX');assert.deepEqual(commands,[]);
 key('',4,13);assert.deepEqual(commands,['ocWalk']);until(t);
 ctl.sync();look.yaw=.7;look.pitch=.23;const i=key();
 const yaw=inspect(t).yaw;
 t.advance(.25,i);assert.ok(Math.abs(inspect(t).yaw-yaw-.7)<1e-6);
 key('KeyX');assert.equal(inspect(t).yaw,0);
 key('',6,13);until(t);assert.equal(inspect(t).station,'copilot');
 assert.deepEqual(defaultAction(sim,true),['ocUse','Diagnostic']);
 assert.deepEqual(defaultAction(sim,false),['ocUse','Diagnostics']);
 key('',undefined,12);until(t);assert.equal(inspect(t).notice,'ocGreen');
 ctl.handle('ocBay');assert.ok(inspect(t).view);ctl.handle('primary');assert.ok(!inspect(t).view);
 key('KeyJ');until(t);assert.equal(inspect(t).station,'port');
 key('KeyL');until(t);assert.equal(inspect(t).station,'bench');
 key('',4,13);until(t);assert.ok(!sim.cabin.active);
 for(const l of [true,false])assert.ok(why('ocStation',l).includes('K'));
});
test('orbital cabin · every permitted transport edition has the same sealed route, a detached APC does not contribute its manifest',()=>{
 const templates=Object.values(MOTOR_BY_ID).filter(q=>q.shape==='drop');
 const manifest=()=>[{id:'main1',location:'main',slot:0,units:1},{id:'a',location:'apc',slot:0,units:1},{id:'ground',location:'ground'}];
 let n=0;
 for(const {id,avp} of templates){
  if(avp)continue;
  const t=journey({id,manifest,hasAPC:false,crew:[]});
  t.do('ocWalk');assert.deepEqual(inspect(t).freight.map(q=>q.id),['main1']);
  const c=t.do('ocRear');assert.equal(c.seat,1);t.restore();t.do('ocPilot');
  assert.equal(t.sim.flightDeck.available,true);assert.ok(t.sim.canReturn);n++;
 }
 assert.ok(n>0);
 const t=journey({manifest});t.do('ocWalk');t.restore();
 assert.deepEqual(inspect(t).freight.map(q=>q.id),['main1','a']);
 assert.ok(!JSON.stringify(t.snap()).includes('main1'));
});
