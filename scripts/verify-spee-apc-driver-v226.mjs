import {test} from 'node:test';
import assert from 'node:assert/strict';
import {M577,UD4L,MOTORS} from '../src/spee/core/motor-pool.mjs';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {nearStop,strikeCraft} from '../src/spee/game/patrol-motion.mjs';
import {wheelContacts,treadAt,axleReadings} from '../src/spee/game/apc-ground.mjs';
import {CARGO_RULES,cargoWheelPoints} from '../src/spee/game/dropship-cargo.mjs';
import {DRIVER_SWITCHES} from '../src/spee/game/apc-driver.mjs';
import {suspension,driverLens,switchOn} from '../src/spee/rendering/apc-dashboard.mjs';

const clone=value=>JSON.parse(JSON.stringify(value));
function duty(options={}){
 let p=createPatrol({id:M577.id,...options});
 function cmd(action,arg){
  const r=p.command(action,arg);
  assert.ok(r.ok,[action,JSON.stringify(arg),r.reason,p.role()].join(' / '));
 }
 function run(t,input={}){
  for(let i=0;i<Math.round(10*t);i++)p.step(.1,input);
 }
 function reload(){
  const cp=clone(p.checkpoint());p=createPatrol({trial:options.trial,avp:options.avp},cp);assert.deepEqual(clone(p.checkpoint()),cp);
 }
 function board(){
  if(p.cargo)cmd('cargo');cmd('board');run(p.cargo?26:4);
  if(p.cargo){
   cmd('go');run(47);cmd('cargo');run(20);cmd('leave');run(4);
   cmd('walkTo','apc');run(8);
  }
  assert.ok(p.drive.active);
 }
 return {get p(){return p;},cmd,run,reload,board,switch:id=>cmd('drive',id),read:()=>p.drive.read()};
}
test('M577 ignition isolation, brake, lights, low gear and controls use the live seat',()=>{
 const d=duty();
 assert.equal(d.p.command('drive','low').reason,'seat');d.board();
 assert.ok(!d.read().ignition);d.switch('ignition');assert.ok(d.read().ignition);
 d.switch('ignition');d.run(1,{forward:1});assert.equal(d.read().speed,0);
 assert.equal(d.p.command('go').reason,'power');
 d.switch('ignition');const old=d.read().lights;d.switch('lights');assert.notEqual(d.read().lights,old);
 d.switch('park');d.run(1,{forward:1});assert.equal(d.read().speed,0);
 d.switch('park');d.switch('low');d.run(4,{forward:1,boost:true});assert.ok(d.read().speed>5&&d.read().speed<7.6);
 assert.equal(d.p.command('drive','ignition').reason,'stop');
 assert.equal(d.p.command('drive','low').reason,'slowGear');
 d.run(2,{brake:true});d.switch('low');d.run(4,{forward:1});assert.ok(d.read().speed>18);
 d.run(4,{brake:true});assert.ok(nearStop(d.p.body()));
 for(const id of DRIVER_SWITCHES){
  d.cmd('drive',{id,select:true});assert.equal(d.read().selected,id);
  assert.equal(typeof switchOn(id,d.read()),'boolean');
 }
 assert.ok(driverLens(.5,74).fov>driverLens(1.7,74).fov);
 assert.ok(!createPatrol({id:MOTORS.find(o=>o.shape==='tank').id}).drive);
});
test('all four named pivots follow the tyres and reset exactly for loading',()=>{
 const d=duty();d.board();const p=d.p,v=p.body(),models=cargoWheelPoints(v);
 const wheels=models.map(q=>({name:q.id,position:{y:.66},rotation:{x:1,y:0,order:'XYZ'}}));
 const root={userData:{wheels}};
 const contacts=wheelContacts(v,p.chart);
 assert.deepEqual(contacts.map(q=>q.id),['wheel_fl','wheel_fr','wheel_rl','wheel_rr']);
 for(const [i,w] of contacts.entries()){
  assert.ok(Math.abs(w.radius-CARGO_RULES.wheelRadius)<1e-8);
  assert.ok(Math.hypot(w.x-models[i].x,w.z-models[i].z)<1e-6);
  assert.ok(Math.abs(w.travel)<.01);
 }
 d.run(.9,{forward:1,side:.46});suspension(root,v,p.chart);
 assert.ok(wheels[0].position.y<wheels[2].position.y);
 assert.ok(wheels[0].rotation.y>0&&wheels[2].rotation.y===0);
 assert.ok(wheels.every(w=>Math.abs(w.position.y-.66)<=.236));
 suspension(root,v,p.chart,false);
 for(const w of wheels)assert.deepEqual([w.position.y,w.rotation.order,w.rotation.x,w.rotation.y],[.66,'XYZ',1,0]);
});
test('terrain, traction control and braking distinguish puddles, mud, worn tyres and dry ground',()=>{
 const d=duty();d.board();
 const dry={wet:()=>false,ground:()=>0},wet={wet:()=>true,ground:()=>0};
 const kinds=new Set();
 for(let x=0;x<100;x++){
  const a=treadAt(wet,x,16);assert.ok(a.depth>=0&&a.depth<=.17);assert.ok(a.traction<1);kinds.add(a.kind);
 }
 assert.deepEqual([...kinds].sort(),['mud','water']);assert.equal(treadAt(dry,1,1).traction,1);
 function road(mud,tc,damage=false){
  const k=duty();k.board();
  k.p.chart.wet=()=>mud;
  if(!tc)k.switch('traction');
  if(damage)strikeCraft(k.p.s.main,M577,'gear',120);
  k.run(2.2,{forward:1});return k.read().speed;
 }
 assert.ok(road(true,false)<road(true,true));
 assert.ok(road(true,true)<road(false,true));assert.ok(road(false,true,true)<road(false,true));
 function brake(mud){
  const k=duty();k.board();k.p.chart.wet=()=>mud;
  k.p.s.main.speed=16;k.p.s.main.on=true;k.run(4,{brake:true});assert.ok(nearStop(k.p.s.main));
  return k.p.s.main.z;
 }
 assert.ok(brake(true)>brake(false)+2);
 const hill=axleReadings(d.p.body(),{...dry,ground:(x,z)=>.16*z-.05*x});
 assert.ok(Math.abs(hill.grade-Math.atan(.16))<.001&&hill.camber<0);
});
test('on a real patrol water leaves dirt, wipers clear it and the switches survive save/load',()=>{
 const d=duty();d.board();d.run(5.6,{forward:1});
 const r=d.read();assert.ok(r.depth>0&&r.traction<1&&r.soil>.04);
 assert.ok(r.wheels.some(w=>w.kind==='mud')&&r.wheels.some(w=>w.kind==='water'));
 d.run(4,{brake:true});d.switch('display');d.switch('rear');d.switch('wash');d.run(.1);d.reload();
 assert.ok(d.read().rear&&d.read().wash>0);assert.equal(d.read().page,'engine');
 d.run(1.9);assert.equal(d.read().soil,0);d.switch('rear');
 d.run(.7,{forward:-1});assert.equal(d.read().gear,'R');assert.ok(d.read().rear);
});
test('collision, rangefinder, glass, sensors and full service consume the same craft state',()=>{
 const d=duty();d.board();const v=d.p.body();
 d.p.chart.boxes.push({mat:'rock',min:[-10,-1,22],max:[10,4,27]});
 d.run(1.6,{forward:1});assert.ok(d.read().front>0&&d.read().front<12);
 d.run(1.6,{forward:1});assert.ok(v.hp<300&&v.systems.glass<100&&v.systems.sensors<100);
 assert.ok(v.z<19);d.run(1.6,{brake:true});
 v.systems.sensors=0;assert.equal(d.read().sensors,false);assert.equal(d.read().front,null);
 const kits=d.read().kits;d.cmd('patch');assert.equal(d.read().kits,kits-1);assert.ok(d.read().sensors);
});
test('manual braking takes control back from the computer; open doors and damaged engines stop departure',()=>{
 const d=duty();d.board();
 d.switch('hatch');d.run(1);d.run(1,{forward:1});assert.equal(d.read().speed,0);
 assert.equal(d.p.command('go').reason,'door');d.switch('hatch');d.run(1);
 d.switch('go');d.run(2);assert.ok(d.read().automatic);
 d.run(3,{brake:true});assert.ok(!d.read().automatic&&nearStop(d.p.body()));
 d.p.body().systems.port=d.p.body().systems.starboard=0;d.run(.2);assert.equal(d.p.command('go').reason,'power');
});

test('Marine relief and return preserve seats and assignment during every transition',()=>{
 const d=duty();d.board();const seats=()=>[d.p.s.seat,d.p.s.transfer?.to,...d.p.s.crew.map(m=>m.mount)].filter(Boolean);
 function unique(){
  const mounts=seats();assert.equal(new Set(mounts.map(o=>o.unit+'-'+o.index)).size,mounts.length);
 }
 const before=d.p.s.crew.map(m=>m.id);d.switch('relief');
 assert.equal(d.p.command('order','sweep').reason,'busy');
 for(let i=0;i<15;i++){d.run(.3);d.reload();unique();}
 assert.equal(d.p.role(),'passenger');assert.equal(d.p.drive.pilot.mount.index,0);assert.equal(d.p.drive.pilot.id,before[0]);
 assert.equal(d.p.command('drive','low').reason,'driver');
 d.switch('go');d.run(4);d.reload();assert.ok(d.p.s.main.speed>1&&d.read().automatic);
 assert.equal(d.p.command('drive','relief').reason,'busy');
 d.run(45);assert.equal(d.p.zone().id,'quarry');assert.equal(d.p.role(),'passenger');
 d.cmd('seat',0);
 for(let i=0;i<15;i++){d.run(.3);d.reload();unique();}
 assert.equal(d.p.role(),'driver');assert.equal(d.p.drive.pilot,null);assert.deepEqual(d.p.s.crew.map(m=>m.id),before);
});
test('a delegated driver keeps the controls when other Marines receive a sweep order',()=>{
 const d=duty();d.board();
 d.switch('relief');d.run(5);const pilot=d.p.drive.pilot;
 d.cmd('seat',2);d.run(3);assert.ok(d.p.post.active);
 d.cmd('order','sweep');d.run(12);assert.ok(pilot.aboard);assert.equal(pilot.mount.index,0);
 assert.ok(d.p.s.crew.every(m=>m===pilot||!m.aboard));
 assert.ok(d.p.post.read().history.some(a=>a.kind==='nack'&&a.id===pilot.id&&a.reason==='driver'));
 d.cmd('order','rally');d.run(10);assert.ok(d.p.s.crew.every(m=>m.aboard));
 d.cmd('seat',0);d.run(5);assert.equal(d.p.role(),'driver');
});
test('the relief driver remains seated when a passenger leaves and boards again',()=>{
 const d=duty();d.board();d.switch('relief');d.run(5);
 const pilot=d.p.drive.pilot.id;
 d.cmd('leave');d.run(5);d.reload();assert.equal(d.p.role(),'marine');
 d.cmd('board');d.run(5);assert.equal(d.p.drive.pilot.id,pilot);assert.equal(d.p.role(),'passenger');
 d.switch('relief');d.run(5);assert.equal(d.p.role(),'driver');
});
test('nested APC cannot invent a driver and resets its suspension pose on return to the lift',()=>{
 const d=duty({id:UD4L.id});d.board();
 assert.equal(d.p.command('drive','relief').reason,'reliefCrew');
 d.cmd('order','rally');d.run(8);d.switch('relief');d.run(5);assert.equal(d.p.drive.pilot.mount.unit,'apc');
 d.switch('relief');d.run(5);d.run(2.5,{forward:1});d.run(3,{brake:true});
 d.cmd('align');d.run(15);d.reload();assert.ok(d.p.s.apc.pitch===0&&d.p.s.apc.roll===0);
 d.cmd('leave');d.run(5);d.cmd('walkTo','main');d.run(9);d.cmd('cargo');d.run(24);
 assert.ok(d.p.cargo.state.locked);d.reload();
});
test('missing and damaged driver records are handled without copying a pilot',()=>{
 const d=duty();d.board();
 const old=clone(d.p.checkpoint());delete old.state.apcDrive;
 assert.equal(createPatrol({},old).drive.state.low,false);
 for(const edit of [q=>q.pilot={id:'lindholm',previous:5},q=>q.low='yes',q=>q.soil=5,q=>q.wash=-1,q=>q.page='none',q=>q.relay={id:'no',passenger:7,elapsed:.1,dir:'take'}]){
  const cp=clone(d.p.checkpoint());edit(cp.state.apcDrive);assert.throws(()=>createPatrol({},cp),/Invalid APC driver state/);
 }
});

test('a civilian filling the last bench keeps their place during both aisle exchanges',()=>{
 const d=duty();d.board();d.switch('go');d.run(40);
 assert.equal(d.p.zone().id,'quarry');d.cmd('passenger');assert.ok(d.p.freight.busy);d.run(15);
 const resident=()=>d.p.s.evacuees.find(m=>m.from==='quarry');
 assert.equal(resident().mount.index,3);
 const seats=()=>[d.p.s.seat,d.p.s.transfer?.to,resident().mount,...d.p.s.crew.map(m=>m.mount)].filter(Boolean).map(m=>m.index);
 for(const role of ['passenger','driver']){
  d.switch('relief');assert.equal(d.p.s.transfer.to.index,-1);
  let aisle=false;
  for(let i=0;i<18;i++){
   d.run(.3);d.reload();aisle||=d.p.role()==='cabin';
   assert.equal(new Set(seats()).size,seats().length);assert.equal(resident().mount.index,3);
  }
  assert.ok(aisle);assert.equal(d.p.role(),role);
 }
 d.switch('nav');assert.equal(d.p.s.waypoint,'observatory');
 d.switch('nav');assert.equal(d.p.s.waypoint,'haven');
 d.cmd('go');d.run(50);d.cmd('passenger');assert.ok(d.p.freight.busy);d.run(15);assert.equal(resident().location,'done');
});
test('a forged handoff cannot take a Marine, another seat or an active route',()=>{
 const d=duty();d.board();d.switch('relief');
 const cp=clone(d.p.checkpoint());assert.equal(cp.state.apcDrive.relay.dir,'relief');
 for(const edit of [s=>s.transfer=null,s=>s.apcDrive.relay.elapsed=.25,s=>s.transfer.to.index=1,s=>s.apcDrive.relay.passenger=5]){
  const altered=clone(cp);edit(altered.state);
  assert.throws(()=>createPatrol({},altered),/Invalid APC driver state/);
 }
 d.run(5);d.switch('go');d.run(2);
 const moving=clone(d.p.checkpoint());
 const {pilot}=moving.state.apcDrive;
 moving.state.apcDrive.relay={dir:'take',id:pilot.id,passenger:pilot.previous,elapsed:.1};
 assert.throws(()=>createPatrol({},moving),/Invalid APC driver state/);
});

test('looking at physical cabin fittings uses the locker, hatch, turret and command console',()=>{
 const d=duty();d.board();
 const focus=()=>d.p.drive.cabinFocus();
 const cabin=()=>{d.cmd('cabin');d.run(3);assert.equal(d.p.role(),'cabin');};
 const left=()=>d.run(.1,{lookX:-1.55});
 cabin();assert.equal(focus(),null);
 d.run(.9,{forward:1});left();assert.equal(focus(),'locker');
 strikeCraft(d.p.body(),M577,'port',25);
 const kits=d.read().kits,belts=d.read().belts;
 d.cmd('use');d.run(.2);d.reload();assert.ok(d.read().locker>0&&d.read().locker<1);
 assert.equal(d.p.command('use').reason,'busy');
 d.run(.5);assert.equal(focus(),'patch');
 d.cmd('use');d.reload();
 assert.equal(d.read().kits,kits-1);assert.equal(d.read().belts,belts);assert.equal(d.read().hp,d.read().max);
 assert.equal(focus(),'closeLocker');
 d.cmd('use');d.run(.6);assert.equal(d.read().locker,0);d.cmd('seat',0);d.run(4);
 cabin();d.run(.6,{forward:-1});d.run(.1,{lookY:.93});assert.equal(focus(),'turret');
 d.cmd('use');d.run(4);assert.equal(d.p.role(),'gunner');
 d.p.body().rounds--;d.cmd('reload');d.run(3);assert.equal(d.read().belts,belts-1);
 cabin();d.run(1.2,{forward:-1});left();assert.equal(focus(),'post');
 d.cmd('use');d.run(4);assert.ok(d.p.post.active);
 cabin();left();assert.equal(focus(),'openHatch');d.cmd('use');
 assert.equal(d.p.command('use').reason,'busy');d.run(1);assert.equal(focus(),'disembark');
 d.cmd('use');d.run(4);assert.equal(d.p.role(),'marine');
});

test('each APC edition uses its own tank, repair cases, seat count and turret allowance',()=>{
 const editions=MOTORS.filter(a=>a.shape==='apc');
 assert.equal(editions.length,18);
 for(const q of editions){
  if(q.trial)assert.throws(()=>createPatrol({id:q.id}),/Unavailable patrol card/);
  const d=duty({id:q.id,trial:q.trial,avp:q.avp});d.board();
  assert.equal(d.read().tank,q.tank,q.id);assert.equal(d.read().rounds,q.charge,q.id);
  assert.equal(d.read().kits,q.kits,q.id);assert.equal(d.p.deck.cabs.main.seats.length,q.seats.length,q.id);
  d.switch('relief');d.run(5);d.reload();
  assert.equal(d.p.role(),'passenger',q.id);
  d.switch('relief');d.run(5);assert.ok(d.p.drive.active,q.id);
 }
});
