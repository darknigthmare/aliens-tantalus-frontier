import test from 'node:test';
import assert from 'node:assert/strict';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createMissionSite} from '../src/spee/game/site.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createDropshipCargo} from '../src/spee/game/dropship-cargo.mjs';

const mission={id:'cargo-field-contract',kind:'contract',worldId:'OR-17',env:'surface',vehicle:true,threat:{},level:1,stages:['cargo-field-scan'],objectives:[{id:'cargo-field-scan',stage:'cargo-field-scan',type:'scan',fr:'Relever le site',en:'Survey the site'}]};
const plainCargo={x:0,y:.014925,z:-49,yaw:0,pitch:0,hp:300,transportLocked:false,cargoSecured:false,phase:'deployed',siteId:mission.id};
const walk=(op,x,z)=>{for(let i=0;i<1500&&Math.hypot(op.player.x-x,op.player.z-z)>.45;i++)op.step(.05,{yaw:Math.atan2(x-op.player.x,z-op.player.z),forward:1});assert.ok(Math.hypot(op.player.x-x,op.player.z-z)<.6,`walk stopped at ${op.player.x},${op.player.z}`);};
const navWalk=(op,x,z)=>{const field=op.nav.field(x,z);for(let i=0;i<6000&&Math.hypot(op.player.x-x,op.player.z-z)>.55;i++){const d=op.nav.toward(field,op.player.x,op.player.z);assert.ok(d,'native route exists');op.step(.05,{yaw:d.x||d.z?Math.atan2(d.x,d.z):Math.atan2(x-op.player.x,z-op.player.z),forward:1});}assert.ok(Math.hypot(op.player.x-x,op.player.z-z)<.7,`route stopped ${op.player.x},${op.player.z} wanted ${x},${z}`);};
// This bridge fixture accepts transport clearance; the kernel's geometry/support gates have their own suite.
const check=()=>({clear:true,supported:true});
function loaded(){const cargo=createDropshipCargo();assert.equal(cargo.command('load').ok,true);for(let i=0;i<1200&&cargo.state.lift<1;i++){if(cargo.state.paused)cargo.command('resume');assert.equal(cargo.step(.05,{check}).ok,true);}assert.equal(cargo.command('secure',{check}).ok,true);for(let i=0;i<100&&cargo.state.phase!=='secured';i++)assert.equal(cargo.step(.05,{check}).ok,true);assert.equal(cargo.command('depart').ok,true);assert.equal(cargo.command('land',{anchor:{x:0,y:0,z:-58,yaw:0},siteId:mission.id}).ok,true);return cargo;}
function pump(cargo,op,want){for(let i=0;i<1200&&cargo.state.phase!==want;i++){if(cargo.state.paused)cargo.command('resume');assert.equal(cargo.step(.05,{check}).ok,true);Object.assign(op.vehicle,cargo.fieldVehicle());op.step(.05,{});}assert.equal(cargo.state.phase,want);}

test('M577 cargo owns measured dynamic solids and takes precedence over a generic mission ride',()=>{
 const op=createFieldOperation({mission,m577Cargo:plainCargo,ride:{id:'skerry'},seed:2179});assert.equal(op.rig,null);assert.ok(op.vehicle);assert.equal(op.site.boxes.filter(b=>b.owner==='cargo-apc').length,8);
 assert.equal(op.site.m577Cargo,true);assert.ok(!op.site.boxes.some(b=>b.id==='m577'));
 const body=op.site.boxes.find(b=>b.id==='cargo-apc:hull');assert.ok(body.max[0]-body.min[0]>3.15);assert.ok(body.max[2]-body.min[2]>7.29);
 Object.assign(op.vehicle,{x:8,y:2,pitch:.2,yaw:Math.PI/2,gun:.4});op.syncM577Cargo();const after=op.site.boxes.find(b=>b.id==='cargo-apc:hull');assert.ok(after.max[0]-after.min[0]>7);assert.ok(after.min[1]>1);
 const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission,resume:cp,m577Cargo:plainCargo});assert.deepEqual(again.checkpoint().m577Cargo,cp.m577Cargo);
});
test('M577 solids stop a walking marine and the chassis never collides with its own body',()=>{
 const op=createFieldOperation({mission,m577Cargo:plainCargo,seed:2179});
 // Declared collision probe at the side; subsequent displacement uses the native field movement.
 Object.assign(op.player,{x:4,y:0,z:-49});for(let i=0;i<100;i++)op.step(.05,{yaw:-Math.PI/2,forward:1});assert.ok(op.player.x>=1.9);
 op.step(.05,{usePressed:true});assert.equal(op.player.vehicle,true);op.step(.05,{seat:true});assert.equal(op.player.seat,'drive');const z=op.vehicle.z;
 for(let i=0;i<25;i++)op.step(.05,{forward:1,yaw:0});assert.ok(op.vehicle.z>z+2,'the cargo APC must drive beyond its own collider');
 const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission,resume:cp});assert.equal(again.player.vehicle,true);assert.equal(again.player.seat,'drive');assert.deepEqual(again.checkpoint().m577Cargo,cp.m577Cargo);
});
test('a rotated cargo APC can still be boarded and disembarked beside its conservative solids',()=>{
 const op=createFieldOperation({mission,m577Cargo:{...plainCargo,yaw:Math.PI/4},seed:2179});Object.assign(op.player,{x:5,y:0,z:-49});op.step(.05,{usePressed:true});assert.equal(op.player.vehicle,true);op.step(.05,{usePressed:true});assert.equal(op.player.vehicle,false);
 assert.ok(!op.site.boxes.some(b=>b.owner==='cargo-apc'&&op.player.x+.35>b.min[0]&&op.player.x-.35<b.max[0]&&op.player.z+.35>b.min[2]&&op.player.z-.35<b.max[2]&&op.player.y+1.7>b.min[1]&&op.player.y+.05<b.max[1]));
});
test('deployed cargo follows four terrain wheel probes and keeps the exact chassis attitude through JSON',()=>{
 const op=createFieldOperation({mission,m577Cargo:plainCargo,seed:2179});op.site.ground=(x,z)=>.12*x+.08*(z+49);Object.assign(op.player,{x:3,y:0,z:-49});op.step(.05,{usePressed:true});assert.equal(op.player.vehicle,true);op.step(.05,{seat:true});for(let i=0;i<10;i++)op.step(.05,{forward:1,yaw:0});const v=op.vehicle;
 assert.ok(Math.abs(v.pitch+Math.atan(.08))<1e-10);assert.ok(Math.abs(v.roll-Math.atan(.12))<1e-10);assert.ok(Math.abs(v.y-(op.site.ground(v.x,v.z)+.671925-.66*Math.cos(v.pitch)*Math.cos(v.roll)+.003))<1e-10);assert.equal(op.player.y,v.y);
 const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission,resume:cp});assert.deepEqual(again.checkpoint().m577Cargo,cp.m577Cargo);const old=createFieldOperation({mission,seed:2179});assert.equal(old.vehicle.y,undefined);assert.equal(old.vehicle.pitch,undefined);assert.equal(old.vehicle.roll,undefined);
});
test('ordinary cover still blocks a strike against the occupied cargo chassis',()=>{
 for(const mat of ['wall','glass']){
  const op=createFieldOperation({mission:{...mission,threat:{queen:1}},m577Cargo:{...plainCargo,yaw:Math.PI/4},seed:2179});
  Object.assign(op.player,{x:5,y:0,z:-49});op.step(.05,{usePressed:true});assert.equal(op.player.vehicle,true);op.vehicle.hp=1;
  const e=op.enemies[0];Object.assign(e,{x:op.vehicle.x+2.2,z:op.vehicle.z,y:0,awake:true,visible:true,think:10,cool:0,hidden:false});
  op.site.boxes.push({id:'cargo-attack-cover',mat,min:[op.vehicle.x+1.85,0,op.vehicle.z-1],max:[op.vehicle.x+1.95,4,op.vehicle.z+1]});
  op.step(.05,{});assert.equal(op.vehicle.hp,1,mat);assert.equal(op.player.vehicle,true,mat);
 }
});
test('native cargo turret fire leaves its own chassis but stops at an external wall or glass',()=>{
 for(const [angle,distance]of [[0,8],[Math.PI/2,3],[Math.PI,15]])for(const mat of [null,'wall','glass']){
  const op=createFieldOperation({mission:{...mission,threat:{merc:1}},m577Cargo:plainCargo,seed:2179});
  Object.assign(op.player,{x:3,y:0,z:-49});op.step(.01,{usePressed:true});assert.equal(op.player.vehicle,true);assert.equal(op.player.seat,'turret');
  const e=op.enemies[0],x=op.vehicle.x+Math.sin(angle)*distance,z=op.vehicle.z+Math.cos(angle)*distance;
  Object.assign(e,{x,y:0,z,hp:10000,max:10000,mid:.99,hidden:false,surrendered:false,cloak:0,awake:false,visible:false,think:999,cool:999,goal:{x,z},goalAt:999,climb:0});
  if(mat){const x0=(op.vehicle.x+x)/2,z0=(op.vehicle.z+z)/2;op.site.boxes.push({id:'cargo-outgoing-cover',mat,min:[x0-.4,0,z0-.4],max:[x0+.4,4,z0+.4]});}
  op.drain();op.step(.01,{fire:true,yaw:angle,pitch:0});const shots=op.drain().filter(e=>e.type==='allyShot');
  assert.equal(op.player.firing,true);assert.equal(shots.length,mat?0:1,JSON.stringify({angle,distance,mat}));
  if(!mat)assert.ok(Math.hypot(...shots[0].to.map((v,k)=>v-[e.x,e.mid,e.z][k]))<1e-9);
 }
});
test('a real enemy strike destroys the boarded cargo APC and ejects a mobile operator outside the wreck',()=>{
 const op=createFieldOperation({mission:{...mission,threat:{queen:1}},m577Cargo:{...plainCargo,yaw:Math.PI/4},seed:2179});Object.assign(op.player,{x:5,y:0,z:-49});op.step(.05,{usePressed:true});assert.equal(op.player.vehicle,true);op.vehicle.hp=1;op.vehicle.speed=2;op.vehicle.steer=.2;
 const e=op.enemies[0];Object.assign(e,{x:op.vehicle.x+2.2,z:op.vehicle.z,y:0,awake:true,visible:true,think:10,cool:0,hidden:false});op.step(.05,{});
 assert.equal(op.vehicle.hp,0);assert.equal(op.player.vehicle,false);assert.equal(op.vehicle.speed,0);assert.equal(op.vehicle.steer,0);assert.ok(op.drain().some(e=>e.type==='vehicleLost'));
 const distance=()=>Math.hypot(op.player.x-op.vehicle.x,op.player.z-op.vehicle.z),before=distance(),yaw=Math.atan2(op.player.x-op.vehicle.x,op.player.z-op.vehicle.z);for(let i=0;i<15;i++)op.step(.05,{forward:1,yaw});assert.ok(distance()>before+.5);assert.equal(op.result().m577Cargo.lost,true);
});
test('loading locks boarding and a seated driver follows the platform without being able to drive',()=>{
 const op=createFieldOperation({mission,m577Cargo:{...plainCargo,transportLocked:true,phase:'lowering'},seed:2179});Object.assign(op.player,{x:3,y:0,z:-49});op.step(.05,{usePressed:true});assert.equal(op.player.vehicle,false);assert.equal(op.player.prompt,'cargoLocked');
 const cp=op.checkpoint();cp.m577Cargo.operator={x:0,y:2,z:-49,yaw:0,pitch:0,boarded:true,seat:'drive'};const again=createFieldOperation({mission,resume:JSON.parse(JSON.stringify(cp))});Object.assign(again.vehicle,{x:2,y:1.2,z:-48,pitch:.05});again.step(.05,{forward:1,side:1,usePressed:true,seat:true});
 assert.equal(again.player.vehicle,true);assert.equal(again.vehicle.x,2);assert.equal(again.vehicle.z,-48);assert.equal(again.vehicle.speed,0);assert.equal(again.player.seat,'drive');assert.deepEqual([again.player.x,again.player.y,again.player.z],[2,1.2,-48]);
});
test('native unload, boarding, driving, JSON resume, return and secured extraction keep one M577 and its damage',()=>{
 const cargo=loaded();let op=createFieldOperation({mission,m577Cargo:cargo.fieldVehicle(),seed:2179});walk(op,5,-52);assert.equal(cargo.command('unload',{check}).ok,true);pump(cargo,op,'deployed');
 walk(op,op.vehicle.x+2.8,op.vehicle.z);op.step(.05,{usePressed:true});assert.equal(op.player.vehicle,true);op.step(.05,{seat:true});const initial=op.vehicle.z;for(let i=0;i<25;i++)op.step(.05,{forward:1,yaw:0});for(let i=0;i<60;i++)op.step(.05,{});assert.ok(op.vehicle.z>initial+2);op.vehicle.hp=273;op.step(.05,{usePressed:true});assert.equal(op.player.vehicle,false);
 assert.equal(cargo.updateVehicle(op.vehicle,mission.id).ok,true);const cp=JSON.parse(JSON.stringify(op.checkpoint()));op=createFieldOperation({mission,resume:cp});assert.deepEqual(op.checkpoint().m577Cargo,cp.m577Cargo);
 const bot=createAutopilot(op,{immortal:true});for(let i=0;i<18000&&op.objective;i++)bot(.05);assert.equal(op.objective,null);navWalk(op,op.vehicle.x+6,op.vehicle.z+7);walk(op,op.vehicle.x+6,op.site.exit.z);walk(op,op.site.exit.x,op.site.exit.z);op.step(.05,{});assert.equal(op.status,'active');assert.equal(op.player.prompt,'cargoReturn');
 walk(op,5,-53);assert.equal(cargo.command('recover',{vehicle:op.vehicle}).ok,true);pump(cargo,op,'lifting');for(let i=0;i<200&&cargo.state.lift<1;i++){if(cargo.state.paused)cargo.command('resume');assert.equal(cargo.step(.05,{check}).ok,true);Object.assign(op.vehicle,cargo.fieldVehicle());op.step(.05,{});}assert.equal(cargo.command('secure',{check}).ok,true);pump(cargo,op,'secured');Object.assign(op.vehicle,cargo.fieldVehicle());
 const exit=createAutopilot(op,{immortal:true});for(let i=0;i<3000&&op.status==='active';i++)exit(.05);assert.equal(op.status,'complete');const result=op.result();assert.equal(result.m577Cargo.hp,273);assert.equal(result.m577Cargo.lost,false);assert.equal(result.m577Cargo.cargoSecured,true);assert.equal(result.m577Cargo.phase,'secured');
});
test('a destroyed M577 allows extraction and reports the loss; old operations keep their previous vehicle contract',()=>{
 const first=createFieldOperation({mission,m577Cargo:plainCargo,seed:2179}),cp=first.checkpoint(),site=createMissionSite(mission,2179);cp.objective=mission.objectives.length;cp.m577Cargo.hp=0;cp.m577Cargo.lost=true;Object.assign(cp.m577Cargo.operator,{x:site.exit.x,y:0,z:site.exit.z,boarded:false});const op=createFieldOperation({mission,resume:JSON.parse(JSON.stringify(cp))});op.step(.05,{});assert.equal(op.status,'complete');assert.equal(op.result().m577Cargo.lost,true);
 const old=createFieldOperation({mission,seed:2179});assert.ok(old.vehicle);assert.equal(old.checkpoint().m577Cargo,undefined);assert.equal(old.result().m577Cargo,undefined);assert.ok(!old.site.boxes.some(b=>b.owner==='cargo-apc'));
});
test('corrupt cargo and operator resumes are rejected before changing simulation state',()=>{
 const op=createFieldOperation({mission,m577Cargo:plainCargo,seed:2179}),cp=op.checkpoint();assert.throws(()=>createFieldOperation({mission,resume:{...cp,m577Cargo:null}}),/M577 cargo/);for(const bad of [{x:NaN},{hp:-1},{hp:301},{pitch:4},{cargoSecured:'yes'},{transportLocked:1},{operator:{...cp.m577Cargo.operator,seat:'roof'}}])assert.throws(()=>createFieldOperation({mission,resume:{...cp,m577Cargo:{...cp.m577Cargo,...bad}}}),/M577 cargo/);
});
