import test from 'node:test';
import assert from 'node:assert/strict';
import {createDropshipCargo,CARGO_FRAME,cargoWorldPose,cargoLocalPose,cargoCompatible} from '../src/spee/game/dropship-cargo.mjs';
import {HANGAR_CARGO_APC_POSE} from '../src/spee/game/aboard-plan.mjs';
import {createCareer,saveCareer,loadCareer} from '../src/spee/game/career.mjs';
const clear=()=>({clear:true,supports:[true,true,true,true]}),step=c=>c.step(.05,{check:clear});
function until(c,predicate){let n=0;while(!predicate(c.state)&&n++<2000){if(c.state.paused)c.command('resume');assert.equal(step(c).ok,true);}assert.ok(n<2000,'phase must finish');}
function load(c){if(c.state.phase!=='loading')assert.equal(c.command('load').ok,true);until(c,s=>s.phase==='lifting');assert.equal(c.state.paused,true);c.command('resume');until(c,s=>s.lift===1);assert.equal(c.state.nextAction,'secure');assert.equal(c.command('secure',{check:clear}).ok,true);until(c,s=>s.phase==='secured');}
function deploy(c){assert.equal(c.command('depart').ok,true);assert.equal(c.command('land',{anchor:{x:7,y:2,z:-44,yaw:.3},siteId:'field-1'}).ok,true);assert.equal(c.command('unload',{check:clear}).ok,true);until(c,s=>s.phase==='deployed');}

test('Cargo is a real timed path, with explicit raising, physical secure hold, flight and restitution',()=>{
 const c=createDropshipCargo();assert.equal(c.state.world.x,20);assert.equal(c.state.siteId,'vesta6-C');assert.equal(c.command('depart').ok,false);
 c.command('load');const start=c.pose;step(c);assert.ok(Math.hypot(c.pose.x-start.x,c.pose.z-start.z)<.061);assert.ok(c.pose.x<start.x);
 until(c,s=>s.phase==='lifting');assert.equal(c.state.paused,true);assert.equal(c.command('secure',{check:clear}).ok,false);c.command('resume');until(c,s=>s.lift===1);
 assert.deepEqual([c.state.local.x,c.state.local.y,c.state.local.z],HANGAR_CARGO_APC_POSE.translation);
 c.command('secure',{check:clear});for(let i=0;i<10;i++)step(c);assert.ok(c.state.lockProgress>0&&c.state.lockProgress<1);assert.equal(c.state.locked,false);assert.equal(c.command('depart').ok,false);
 until(c,s=>s.phase==='secured');assert.equal(c.state.locked,true);deploy(c);
 assert.equal(c.state.siteId,'field-1');assert.equal(c.fieldVehicle().transportLocked,false);assert.equal(c.state.vehicle.hp,300);assert.ok(Math.abs(c.state.local.z-9)<1e-9);
});

test('Obstacles, missing wheel support and collision exceptions refuse before advancing; clearance is never assumed',()=>{
 const c=createDropshipCargo();c.command('load');const before=c.checkpoint();
 assert.equal(c.step(.05).reason,'clearance_required');assert.deepEqual(c.checkpoint(),before);
 assert.equal(c.step(.05,{check:()=>({clear:false,reason:'crate'})}).reason,'crate');assert.deepEqual(c.checkpoint(),before);
 assert.equal(c.step(.05,{check:()=>({clear:true,supports:[true,true,false,true]})}).reason,'wheel_support');assert.deepEqual(c.checkpoint(),before);
 assert.equal(c.step(.05,{check:()=>{throw Error('ray failure');}}).reason,'clearance_error');assert.deepEqual(c.checkpoint(),before);
 c.step(.05,{check:q=>{assert.equal(q.parts.length,8);assert.equal(q.sweep.length,8);assert.equal(q.wheels.length,4);assert.ok(q.excludeIds.includes('cargo-apc'));assert.ok(q.sweep.every(b=>b.min.length===3&&b.max.length===3));return clear();}});assert.ok(c.pose.x<20);
});

test('Pause and JSON checkpoints preserve distance, lift and partial lock work; inconsistent saves are rejected',()=>{
 const c=createDropshipCargo();c.command('load');for(let i=0;i<73;i++)step(c);c.command('pause');const at=c.pose,raw=JSON.parse(JSON.stringify(c.checkpoint())),again=createDropshipCargo(raw);
 assert.deepEqual(again.pose,at);assert.equal(step(again).reason,'paused');again.command('resume');step(again);assert.ok(again.pose.x<at.x);
 until(again,s=>s.phase==='lifting');again.command('resume');until(again,s=>s.lift===1);again.command('secure',{check:clear});for(let i=0;i<12;i++)step(again);
 const locked=createDropshipCargo(JSON.parse(JSON.stringify(again.checkpoint())));assert.equal(locked.state.lockProgress,again.state.lockProgress);until(locked,s=>s.phase==='secured');assert.equal(locked.state.locked,true);
 for(const change of [{phase:'secured',lift:0,locked:true},{progress:NaN},{anchor:{x:Infinity,y:0,z:0,yaw:0}},{siteId:''},{vehicle:{hp:-1}}])assert.throws(()=>createDropshipCargo({...raw,...change}));
});

test('A deployed APC must return aligned and stopped; recovery keeps its exact pose and damage without teleporting',()=>{
 const c=createDropshipCargo();load(c);deploy(c);const field=c.fieldVehicle(),far={...field,x:field.x+30,hp:170,speed:0};
 assert.equal(c.updateVehicle(far,'other-site').ok,false);assert.equal(c.updateVehicle(far,'field-1').ok,true);const at=c.pose;assert.equal(c.command('recover').reason,'align');assert.deepEqual(c.pose,at);
 const aligned=cargoWorldPose({x:.03,y:.014925,z:10,yaw:.01,pitch:0},c.state.anchor),vehicle={...aligned,hp:170,speed:2};assert.equal(c.command('recover',{vehicle}).reason,'align');vehicle.speed=0;
 assert.equal(c.command('recover',{vehicle}).ok,true);for(const key of ['x','y','z','yaw','pitch'])assert.ok(Math.abs(c.pose[key]-aligned[key])<1e-9,key+' must be preserved');load(c);assert.equal(c.state.vehicle.hp,170);
 c.command('depart');c.command('land',{anchor:{x:0,y:0,z:0,yaw:0},siteId:'second'});c.command('unload',{check:clear});until(c,s=>s.phase==='deployed');assert.equal(c.updateVehicle({...c.fieldVehicle(),hp:0},'second').ok,true);assert.equal(c.command('recover').reason,'vehicle');assert.equal(c.command('abandon').ok,true);assert.equal(c.state.vehicle.hp,0);
});

test('Career prefers a physically secured M577 on compatible missions, keeps saves separate and reads older saves',()=>{
 const career=createCareer();for(const s of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])assert.equal(career.hubTask(s).ok,true);
 const mission=career.missions().find(e=>e.available&&!e.mission.hub&&cargoCompatible(e.mission)).mission;assert.equal(career.accept(mission.id).ok,true);assert.equal(career.fieldOptions().m577Cargo,undefined);assert.ok(career.fieldOptions().ride);
 load(career.apcCargo);const options=career.fieldOptions();assert.equal(options.ride,false);assert.equal(options.m577Cargo.cargoSecured,true);assert.equal(options.m577Cargo.hp,300);
 const values=new Map([['atf.progress','2d sentinel']]),store={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};saveCareer(store,'1',career);const again=loadCareer(store,'1');assert.equal(again.apcCargo.state.phase,'secured');assert.equal(again.fieldOptions().m577Cargo.cargoSecured,true);assert.equal(values.get('atf.progress'),'2d sentinel');assert.equal(values.size,2);
 const older=career.save();delete older.apcCargo;const old=createCareer({},older);assert.equal(old.apcCargo.state.phase,'parked');assert.equal(old.fieldOptions().m577Cargo,undefined);assert.ok(old.fieldOptions().ride);
 for(const bad of [{...mission,env:'ship'},{...mission,zeroG:true},{...mission,kind:'archive'},{...mission,archiveIsolated:true}])assert.equal(cargoCompatible(bad),false);
});

test('Field checkpoint and mission settlement persist the actual APC damage and site rather than issuing a replacement',()=>{
 const c=createCareer();for(const s of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(s);
 const m=c.missions().find(e=>e.available&&!e.mission.hub&&cargoCompatible(e.mission)).mission;c.accept(m.id);load(c.apcCargo);c.apcCargo.command('depart');c.apcCargo.command('land',{anchor:{x:0,y:0,z:0,yaw:0},siteId:m.id});c.apcCargo.command('unload',{check:clear});until(c.apcCargo,s=>s.phase==='deployed');
 const vehicle={...c.apcCargo.fieldVehicle(),x:3,hp:119};c.recordCheckpoint({missionId:m.id,squad:{},m577Cargo:vehicle});assert.equal(c.apcCargo.pose.x,3);assert.equal(c.apcCargo.state.vehicle.hp,119);assert.equal(createCareer({},c.save()).apcCargo.state.vehicle.hp,119);
 c.finish({missionId:m.id,ok:false,kills:0,shots:0,hits:0,civiliansSaved:0,civiliansLost:0,choices:{},squadHurt:[],health:80,arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint(),m577Cargo:{...vehicle,hp:0,lost:true}});assert.equal(c.apcCargo.state.vehicle.hp,0);assert.equal(c.apcCargo.state.siteId,m.id);assert.equal(c.apcCargo.state.phase,'deployed');
});
