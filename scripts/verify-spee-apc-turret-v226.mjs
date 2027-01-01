import {test} from 'node:test';
import assert from 'node:assert/strict';
import {M577,UD4L,MOTORS} from '../src/spee/core/motor-pool.mjs';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {turretFrame,APC_MOUNTS} from '../src/spee/game/apc-turret.mjs';
import {distance} from '../src/spee/game/patrol-chart.mjs';
const clone=o=>JSON.parse(JSON.stringify(o));
const near=(x,y,n=1e-6)=>assert.ok(Math.abs(x-y)<n,x+' / '+y);

function setup({nested=false}={}){
 let p=createPatrol({id:nested?UD4L.id:M577.id});
 const cmd=(action,arg)=>{
  const result=p.command(action,arg);
  assert.ok(result.ok,[action,arg,p.role(),result.reason].join(' · '));
 };
 const button=id=>cmd('turret',id);
 function run(seconds,input={}){
  for(let i=0;i<Math.round(seconds*10);i++)p.step(.1,input);
 }
 function resume(){
  const state=clone(p.checkpoint());
  p=createPatrol({},state);assert.deepEqual(clone(p.checkpoint()),state);
 }
 function board(){
  if(nested)cmd('cargo');
  cmd('board');run(nested?26:4);
  if(nested){
   cmd('go');run(47);cmd('cargo');run(20);cmd('leave');run(4);
   cmd('walkTo','apc');run(8);
  }
  assert.equal(p.role(),'driver');
  cmd('seat',1);run(4);assert.ok(p.turret.active);
  p.drain();
 }
 return {get p(){return p;},cmd,button,board,run,resume,read:()=>p.turret.read(),shots:()=>p.drain().filter(e=>e.key==='mountShot')};
}
test('both M577 guns emit one world-space event for every round, with alternating barrels',()=>{
 const d=setup();
 assert.equal(d.p.command('turret','select').reason,'seat');d.board();
 assert.equal(d.read().station,'roof');d.cmd('exercise');d.run(.1);
 const first=d.read(),rounds=first.rounds;
 assert.equal(first.kind,'drone');assert.ok(first.offset);
 d.run(.8,{fire:true});const roof=d.shots();
 assert.equal(roof.length,rounds-d.read().rounds);assert.equal(roof.length,5);
 assert.equal(roof.filter(s=>s.hit).length,3);assert.equal(d.p.s.exercises,1);
 for(const [i,s] of roof.entries()){
  assert.equal(s.turret,'roof');assert.equal(s.barrel,i%2);
  near(s.from.x,i%2?-.19:.19);near(s.from.y,2.464925);near(s.from.z,-.23);
  assert.ok(distance(s.from,s.end)>15);
  if(i)assert.ok(s.t-roof[i-1].t>.165);
 }
 d.button('select');d.run(.2,{fire:true});assert.equal(d.shots().length,0);d.resume();
 d.run(.3);assert.equal(d.read().station,'nose');
 const reserve=d.read().rounds;d.run(.7,{fire:true});const front=d.shots();
 assert.equal(front.length,reserve-d.read().rounds);assert.ok(front.length>4);
 for(const [i,s] of front.entries()){
  assert.equal(s.turret,'nose');assert.equal(s.barrel,i%2);near(s.from.x,-.86+(i%2?-.11:.11));
  near(s.from.z,4.174);near(s.from.y,1.294925);
  if(i)assert.ok(s.t-front[i-1].t>.105);
 }
 assert.equal(d.p.s.shots,roof.length+front.length);
 assert.equal(d.p.s.radio.some(r=>r.key==='mountShot'),false);
});
test('mount-specific traverse and elevation, safety, magnification and saved orientation',()=>{
 const d=setup();d.board();d.p.step(.1,{lookX:1.75,lookY:.53});
 d.button('zoom');const fov=d.read().fov;
 d.button('zoom');assert.equal(d.read().zoom,4);assert.ok(d.read().fov<fov);
 d.button('select');assert.equal(d.p.command('turret','select').reason,'busy');
 d.run(.5);near(d.read().yaw,0);
 d.run(.3,{lookX:-2,lookY:2});
 near(d.read().yaw,-APC_MOUNTS.nose.limit);near(d.read().aim,APC_MOUNTS.nose.max);
 d.button('safe');d.run(.7,{fire:true});assert.equal(d.shots().length,0);
 d.resume();d.button('select');d.run(.4);
 near(d.read().yaw,1.75);near(d.read().aim,.53);assert.equal(d.read().flag,'safe');
 d.button('safe');d.run(.1,{fire:true});assert.equal(d.shots()[0].barrel,0);
 d.resume();d.run(.2,{fire:true});assert.equal(d.shots()[0].barrel,1);
});
test('opaque buildings, rising ground and squadmates block the appropriate rays',()=>{
 const d=setup();d.board();const p=d.p,v=p.body();
 d.cmd('exercise');d.run(.1);assert.equal(d.read().kind,'drone');
 p.chart.boxes.push({mat:'rock',min:[-10,-1,18],max:[10,5,21]});
 assert.ok(!d.read().kind);d.run(.1,{fire:true});const blocked=d.shots()[0];
 assert.ok(blocked.wall&&!blocked.hit);near(blocked.end.z,18);assert.equal(p.s.drones[0].hp,80);
 p.chart.boxes.pop();p.chart.ground=(_,z)=>z>=15?3:0;d.run(.3,{fire:true});
 const hill=d.shots()[0];assert.ok(hill.wall&&!hill.hit);near(hill.end.z,15,.01);
 p.chart.ground=()=>0;d.button('select');d.run(.5);
 const m=p.s.crew[0];Object.assign(m,{mount:null,aboard:false,yaw:0,x:-.8,y:0,z:13,order:'hold',dest:null});
 assert.equal(d.read().flag,'friendly');const ammo=v.rounds;
 d.run(.4,{fire:true});assert.equal(v.rounds,ammo);assert.equal(d.shots().length,0);
 m.x=12;d.run(.1,{fire:true});assert.equal(v.rounds,ammo-1);
});
test('lost sensors remove assistance and range; direct plate fire and physical repairs still work',()=>{
 const d=setup();d.board();
 const p=d.p,v=p.body(),target=p.field.enemies[2];
 v.systems.sensors=0;assert.equal(d.read().flag,'blind');assert.equal(d.read().range,null);assert.ok(!d.read().assist);
 v.gun=Math.atan2(target.x-v.x,target.z-v.z+1.9);
 v.aim=Math.atan2(target.y+1.27-v.y-2.45,Math.hypot(target.x-v.x,target.z-v.z+1.9)-.7);
 d.run(.1,{fire:true});const shot=d.shots()[0];assert.equal(shot.targetId,target.id);
 assert.equal(shot.kind,'plate');assert.ok(shot.hit&&target.hp<60);
 d.cmd('patch');assert.ok(d.read().assist);d.button('assist');assert.ok(!d.read().assist);
 d.resume();assert.ok(!d.read().assist);d.button('assist');assert.ok(d.read().assist);
});
test('the gunner shares a single finite feed, overheat interlock, reload and service',()=>{
 const d=setup();d.board();const p=d.p,v=p.body();
 v.heat=94;d.run(.1,{fire:true});assert.ok(v.jam);
 const bulk=v.rounds;d.button('select');d.run(.7,{fire:true});assert.equal(v.rounds,bulk);
 d.run(4);assert.ok(!v.jam);v.rounds=1;
 d.run(.4,{fire:true});assert.ok(v.reload>0);assert.equal(v.rounds,0);
 assert.equal(p.command('turret','select').reason,'busy');d.resume();d.run(3);
 assert.equal(d.read().belts,2);assert.equal(d.read().rounds,M577.charge);
 d.p.body().rounds=d.p.body().belts=0;d.run(3,{fire:true});assert.equal(d.read().rounds,0);
 d.cmd('service');assert.equal(d.read().belts,3);assert.equal(d.read().rounds,M577.charge);
});
test('the two optical frames track an inclined vehicle and preserve their separation',()=>{
 const v={x:22,y:7,z:-4,yaw:1.6,pitch:.16,roll:.24,gun:.39,aim:.13};
 const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
 for(const id of ['roof','nose']){
  const a=turretFrame(v,id,0),b=turretFrame(v,id,1);
  near(distance(a.from,b.from),APC_MOUNTS[id].width*2);
  near(distance(a.eye,b.eye),0);near(dot(a.up,a.direction),0);near(dot(a.left,a.direction),0);
  near(dot(a.direction,a.direction),1);
 }
});
test('nested APC fire uses the ground craft only, keeps the flight magazine intact and rejects forged controls',()=>{
 const d=setup({nested:true});d.board();const air=d.p.s.main.rounds;
 d.run(.1,{fire:true});const shot=d.shots()[0];
 assert.ok(shot&&shot.unit==='apc');assert.equal(d.p.s.main.rounds,air);
 d.resume();const cp=clone(d.p.checkpoint());delete cp.state.apcGunnery;
 assert.equal(createPatrol({},cp).turret.state.station,'roof');
 for(const edit of [a=>a.zoom=8,a=>a.station='missing',a=>a.shift=-1,a=>a.other.aim=93,a=>a.next.nose=3,a=>a.safety=1]){
  const save=clone(d.p.checkpoint());edit(save.state.apcGunnery);
  assert.throws(()=>createPatrol({},save),/Invalid APC turret state/);
 }
 assert.equal(createPatrol({id:MOTORS.find(q=>q.shape==='tank').id}).turret,null);
});
