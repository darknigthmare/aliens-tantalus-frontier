import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {missionById} from '../src/spee/game/catalog.mjs';
import {createFieldOperation,LOADER_HANDLING} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';
import {
 HISTORICAL_ARCHIVES_META,assertArchiveCanonLoadout,
 createNostromoArchiveSession,createSulacoArchiveSession,createOtagoArchiveSession
} from '../src/spee/core/historical-archives.mjs';
import {parseTantalus2dSaveReadOnly,createDualGameBridge} from '../src/spee/core/bridge-2d-3d.mjs';

const sulacoMission=missionById('archive-sulaco');
const driveSulaco=(op,done=()=>op.status!=='active')=>{const bot=createAutopilot(op);for(let n=0;n<2000&&op.status==='active'&&!done();n++)bot(.05);assert.ok(done(),`Sulaco stopped at ${op.objective?.id}`);};
const restoreSulaco=op=>createFieldOperation({mission:sulacoMission,resume:JSON.parse(JSON.stringify(op.checkpoint()))});

const nostromoMission=missionById('archive-nostromo');
test('Nostromo: the Narcissus threshold is beyond a real door, with a solid exterior hull beside it',()=>{
 const site=createMissionSite(nostromoMission,77),nav=createNav(site),f=nav.field(site.spawn.x,site.spawn.z),goal=site.points.at(-1),d=site.doors.find(d=>d.id===site.boarding.doorId);
 assert.deepEqual([d.a,d.b,d.x,d.z],['shuttle-dock','lock',-5,60]);assert.equal(goal.room,'shuttle-dock');assert.deepEqual(site.exit,site.boarding.at);
 assert.ok(goal.x<d.x-3);assert.ok(f[nav.snap(goal.x,goal.z)]>=0);assert.ok(site.rooms.find(r=>r.id==='shuttle-dock').tall>site.shuttle.body.max[1]);
 const bytes=readFileSync(new URL('../tools/spee-assets/models/narcissus.glb',import.meta.url)),gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12))),node=gltf.nodes.find(n=>n.name==='narcissus');assert.ok(node&&gltf.meshes[node.mesh].primitives.length);assert.equal(site.shuttle.scale,1);
 // Compare the conservative collision envelope with the actual asset's transformed accessor bounds.
 const [qx,qy,qz,qw]=node.rotation??[0,0,0,1],p=site.shuttle,c=Math.cos(p.yaw),s=Math.sin(p.yaw),box=site.boxes.find(b=>b.id==='narcissus-hull');
 for(const primitive of gltf.meshes[node.mesh].primitives){const a=gltf.accessors[primitive.attributes.POSITION];for(const x of [a.min[0],a.max[0]])for(const y of [a.min[1],a.max[1]])for(const z of [a.min[2],a.max[2]]){
  const tx=2*(qy*z-qz*y),ty=2*(qz*x-qx*z),tz=2*(qx*y-qy*x),rx=x+qw*tx+qy*tz-qz*ty,ry=y+qw*ty+qz*tx-qx*tz,rz=z+qw*tz+qx*ty-qy*tx,v=[p.x+rx*c+rz*s,p.y+ry,p.z-rx*s+rz*c];
  v.forEach((value,i)=>assert.ok(value>=box.min[i]-.01&&value<=box.max[i]+.01,`hull axis ${i}: ${value}`));
 }}
 assert.ok(goal.x>=box.max[0]+.36);assert.equal(nostromoMission.archiveIsolated,true);
});

test('Nostromo: the player crosses the new access, cannot board from the old wall and cannot walk through the hull',()=>{
 // Native movement/contact fixture at the last objective; remove the stalker for this geometry test.
 const op=createFieldOperation({mission:nostromoMission,resume:{version:1,missionId:nostromoMission.id,seed:77,objective:3}});for(const e of op.enemies)e.hp=0;
 Object.assign(op.player,{x:-3.2,z:60,yaw:-Math.PI/2});for(let i=0;i<60;i++)op.step(.05,{use:true});assert.equal(op.objectiveIndex,3);
 const d=op.site.doors.find(d=>d.id===op.site.boarding.doorId);d.welded=true;op.nav.setDoor(d,true);
 for(let i=0;i<35;i++)op.step(.05,{forward:1,yaw:-Math.PI/2});assert.ok(op.player.x>d.x+.3);
 d.welded=false;op.nav.setDoor(d,false);for(let i=0;i<90;i++)op.step(.05,{forward:1,yaw:-Math.PI/2});
 const hull=op.site.boxes.find(b=>b.id==='narcissus-hull');assert.ok(op.player.x< -10);assert.ok(op.player.x>=hull.max[0]+.35);assert.equal(op.objectiveIndex,3);
 for(let i=0;i<60&&op.status==='active';i++)op.step(.05,{use:true});assert.equal(op.status,'complete');assert.equal(op.objectiveIndex,4);
});

test('Nostromo: the complete route and the last-objective checkpoint reach the same boarding threshold',()=>{
 for(const seed of [1,77,2179]){const op=createFieldOperation({mission:nostromoMission,seed}),bot=createAutopilot(op,{immortal:true});
  for(let n=0;n<8000&&op.status==='active'&&op.objectiveIndex<3;n++)bot(.05);assert.equal(op.objectiveIndex,3);
  const saved=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission:nostromoMission,resume:saved}),resumeBot=createAutopilot(again,{immortal:true});assert.deepEqual(again.site.boarding,op.site.boarding);assert.deepEqual(again.site.shuttle,op.site.shuttle);
  for(let n=0;n<4000&&op.status==='active';n++)bot(.05);for(let n=0;n<4000&&again.status==='active';n++)resumeBot(.05);
  for(const field of [op,again]){assert.equal(field.status,'complete');assert.ok(Math.hypot(field.player.x-field.site.exit.x,field.player.z-field.site.exit.z)<3.4);assert.ok(field.player.x< -8);}
  assert.equal(again.arsenal.state.activeWeapon,'m240_incinerator');
 }
});

test('Sulaco field: a native loader grapple pins a living queen, the outer door ejects her without a kill',()=>{
 for(const seed of [1,77,2179]){
  const op=createFieldOperation({mission:sulacoMission,seed});driveSulaco(op,()=>op.objectiveIndex===2);
  const queen=op.enemies.find(e=>e.archiveQueen);assert.ok(queen.pinned&&queen.hp>0);assert.ok(queen.y<0);assert.equal(op.sulaco.queenPinned,true);
  assert.equal(op.site.airlock.open,0);assert.equal(op.player.kills,0);assert.equal(op.player.shots,0);
  driveSulaco(op,()=>op.sulaco.airlockAge>1.3);assert.ok(op.site.airlock.open===1);assert.ok(queen.y<-2.5);assert.equal(op.player.loader,false);
  driveSulaco(op);assert.equal(op.status,'complete');assert.ok(op.player.health>0);assert.equal(op.result().kills,0);assert.equal(op.sulaco.completed,true);
  assert.ok(!op.enemies.some(e=>e.archiveQueen));assert.equal(op.site.airlock.loader,'gone');
 }
});

test('Sulaco field: a rifle cannot substitute for the loader grapple or produce an acid death',()=>{
 const op=createFieldOperation({mission:sulacoMission,seed:2179,resume:{version:1,missionId:sulacoMission.id,seed:2179,objective:1}}),q=op.enemies.find(e=>e.archiveQueen);
 Object.assign(op.player,{loader:false,x:q.x-2.8,z:q.z,y:0,yaw:Math.PI/2,pitch:Math.atan2(q.mid-1.6,2.8)});q.cool=10;
 const hp=q.hp;op.step(.05,{fire:true,yaw:op.player.yaw,pitch:op.player.pitch});assert.equal(q.hp,hp);assert.equal(q.grapple,0);
 assert.equal(op.sulaco.queenPinned,false);assert.equal(op.player.kills,0);assert.equal(op.pools.length,0);
});

test('Sulaco grapple requires the queen at the rim and a clear loader contact',()=>{
 // Controlled contact fixtures: retain native step/punch rules, remove scenery, then add one explicit wall.
 const fixture=(x,z,px,pz)=>{const op=createFieldOperation({mission:sulacoMission,seed:77,resume:{version:1,missionId:sulacoMission.id,seed:77,objective:1}}),q=op.enemies.find(e=>e.archiveQueen);
  op.site.boxes.length=0;Object.assign(q,{x,z,grapple:1,cool:10,think:10});Object.assign(op.player,{x:px,z:pz,yaw:Math.atan2(x-px,z-pz)});return {op,q};};
 const far=fixture(10,10,10,7.5);far.op.step(.05,{fire:true,yaw:far.op.player.yaw});assert.equal(far.op.sulaco.queenPinned,false);assert.ok(Math.hypot(far.q.x+2.5,far.q.z-12.5)>3.5);
 const near=fixture(.7,12.5,3.2,12.5);near.op.step(.05,{fire:true,yaw:near.op.player.yaw});assert.equal(near.op.sulaco.queenPinned,true);assert.ok(near.q.hp>0);
 const blocked=fixture(4,0,1.5,0);blocked.q.grapple=.5;blocked.op.site.boxes.push({min:[2.5,0,-2],max:[2.7,5,2]});blocked.op.step(.05,{fire:true,yaw:blocked.op.player.yaw});assert.equal(blocked.q.grapple,.5);assert.equal(blocked.op.sulaco.queenPinned,false);
});

test('Sulaco field checkpoints retain grapple effort, the living captive and the airlock opening phase',()=>{
 let op=createFieldOperation({mission:sulacoMission,seed:77});driveSulaco(op,()=>op.enemies.some(e=>e.archiveQueen&&e.grapple>0&&e.grapple<1));
 let q=op.enemies.find(e=>e.archiveQueen),again=restoreSulaco(op);assert.equal(again.enemies.find(e=>e.archiveQueen).grapple,q.grapple);assert.equal(again.player.loader,true);
 op=again;driveSulaco(op,()=>op.objectiveIndex===2);again=restoreSulaco(op);q=again.enemies.find(e=>e.archiveQueen);
 assert.ok(q.pinned&&q.hp>0);assert.equal(q.y,op.enemies.find(e=>e.archiveQueen).y);assert.equal(again.site.airlock.open,0);
 op=again;driveSulaco(op,()=>op.sulaco.airlockAge>.2);again=restoreSulaco(op);assert.equal(again.site.airlock.open,op.site.airlock.open);assert.equal(again.sulaco.airlockAge,op.sulaco.airlockAge);
 assert.equal(again.player.loader,false);assert.equal(again.sulaco.completed,false);driveSulaco(again);assert.equal(again.result().kills,0);assert.equal(again.sulaco.completed,true);
 const old=createFieldOperation({mission:sulacoMission,resume:{version:1,missionId:sulacoMission.id,seed:77,objective:2}});assert.ok(old.enemies.some(e=>e.archiveQueen&&e.pinned&&e.hp>0));assert.equal(old.site.airlock.open,0);
 const broken=JSON.parse(JSON.stringify(op.checkpoint()));broken.sulaco.queen.x=null;assert.throws(()=>createFieldOperation({mission:sulacoMission,resume:broken}),/Invalid Sulaco queen/);
 broken.sulaco.queen.x=0;broken.sulaco.airlockAge='later';assert.throws(()=>createFieldOperation({mission:sulacoMission,resume:broken}),/Invalid Sulaco airlock/);
});

test('Sulaco airlock uses the shipped well and two independent floor leaves',()=>{
 const bytes=readFileSync(new URL('../tools/spee-assets/models/sulaco_airlock.glb',import.meta.url)),gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12))),names=gltf.nodes.map(n=>n.name);
 for(const name of ['airlock','leaf_l','leaf_r'])assert.ok(names.includes(name),name);
 const op=createFieldOperation({mission:sulacoMission,seed:77});assert.equal(op.site.airlock.depth,4);assert.equal(op.site.airlock.open,0);
});

test('Historical Archives (Nostromo 2122, Sulaco 2179, Otago 2198) enforce CanonLockRule isolation and roundtrip checkpoints',()=>{
 assert.equal(Object.keys(HISTORICAL_ARCHIVES_META).length,3);
 for(const m of Object.values(HISTORICAL_ARCHIVES_META)){
  assert.equal(m.archiveIsolated,true);
  assert.equal(m.mainCampaignAllowed,false);
  assert.equal(m.avpAllowed,false);
 }

 // Nostromo 2122 strictly forbids USCM pulse rifles & Yautja tech
 assert.equal(assertArchiveCanonLoadout('archive-nostromo','m41a_pulse_rifle').allowed,false);
 assert.equal(assertArchiveCanonLoadout('archive-nostromo','incinerator_improvised').allowed,true);
 const nos=createNostromoArchiveSession();
 assert.equal(nos.armSelfDestruct().reason,'read_muthur_first');
 assert.equal(nos.queryMuthur937().ok,true);
 assert.equal(nos.armSelfDestruct().ok,true);
 assert.equal(nos.launchNarcissus().ok,true);
 assert.equal(nos.state.completed,true);
 assert.deepEqual(createNostromoArchiveSession(JSON.parse(JSON.stringify(nos.checkpoint()))).state,nos.state);

 // Sulaco 2179: Power Loader -> Queen -> Airlock flush
 const sul=createSulacoArchiveSession();
 assert.equal(sul.equipItem('yautja_tech').allowed,false);
 assert.equal(sul.grappleQueen().reason,'power_loader_required');
 assert.equal(sul.boardPowerLoader().ok,true);
 assert.equal(sul.grappleQueen().ok,true);
 assert.equal(sul.flushMainAirlock().ok,true);
 assert.equal(sul.state.completed,true);
 assert.deepEqual(createSulacoArchiveSession(JSON.parse(JSON.stringify(sul.checkpoint()))).state,sul.state);

 // Otago 2198: Weld shelter -> Dead Hills evac -> Cerberus override
 const ota=createOtagoArchiveSession();
 assert.equal(ota.equipItem('auton_2381').allowed,false);
 assert.equal(ota.overrideCerberusSatellite().reason,'evacuate_dead_hills_first');
 assert.equal(ota.weldShelterRest().ok,true);
 assert.equal(ota.evacuateDeadHills().ok,true);
 assert.equal(ota.overrideCerberusSatellite().ok,true);
 assert.equal(ota.state.completed,true);
 assert.deepEqual(createOtagoArchiveSession(JSON.parse(JSON.stringify(ota.checkpoint()))).state,ota.state);
});

test('Read-only schema-52 2D Tantalus Frontier save import unlocks SPEE codex without ever mutating 2D storage',()=>{
 const store=new Map([['atf_sentinel_v1','untouched']]);
 const storage={
  getItem:k=>store.has(k)?store.get(k):null,
  setItem:(k,v)=>store.set(k,String(v)),
  removeItem:k=>store.delete(k)
 };
 const sample2d=JSON.stringify({
  schemaVersion:52,
  sector:'Tantalus Reach',
  completedMissions:['TR-01','TR-07'],
  medals:['ACID_SURVIVOR']
 });
 const parsed=parseTantalus2dSaveReadOnly(sample2d);
 assert.equal(parsed.readOnly,true);
 assert.equal(parsed.mutated2dSource,false);
 assert.equal(parsed.schemaVersion,52);
 assert.ok(parsed.codexUnlocks.includes('atf2d-tr-07'));

 const bridge=createDualGameBridge(storage);
 const res=bridge.importTantalus2dProfileToCodex(sample2d);
 assert.equal(res.committed,true);
 assert.ok(bridge.state.unlockedCodexIds.includes('tantalus-2d-schema52'));
 assert.ok(bridge.state.campaignBadges.includes('medal-acid_survivor'));
 // 2D sentinel must remain untouched
 assert.equal(store.get('atf_sentinel_v1'),'untouched');
 // Non-schema-52 payload rejected
 assert.throws(()=>parseTantalus2dSaveReadOnly(JSON.stringify({schemaVersion:99})));
});

// Isolated handling fixtures keep the real movement/tool controllers; scenery and queen are removed only for clearance tests.
const loaderRange=(loader=true,arsenal=null)=>{
 const op=createFieldOperation({mission:sulacoMission,resume:{version:1,missionId:sulacoMission.id,seed:77,objective:1,...(arsenal?{arsenal}:{})}});
 op.site.boxes.length=0;op.site.doors.length=0;for(const e of op.enemies)e.hp=0;Object.assign(op.player,{x:0,y:0,z:0,vx:0,vy:0,vz:0,loader,grounded:true});op.drain();return op;
};
const handleFor=(op,n,input)=>{for(let i=0;i<n;i++)op.step(.05,input);};
test('P-5000 walking has no marine sprint, crouch or jump and caps inherited running momentum',()=>{
 const walk=loaderRange(),attempt=loaderRange();handleFor(walk,40,{forward:1,yaw:0});handleFor(attempt,40,{forward:1,yaw:0,sprint:true,crouch:true,jump:true});
 assert.ok(Math.abs(walk.player.z-attempt.player.z)<1e-10);assert.ok(walk.player.z>4&&walk.player.z<=2*LOADER_HANDLING.speed);
 assert.equal(attempt.player.crouch,false);assert.equal(attempt.player.running,false);assert.equal(attempt.player.y,0);assert.equal(attempt.player.vy,0);
 const running=loaderRange();running.player.vz=5.9;running.step(.05,{forward:1,sprint:true,yaw:0});assert.ok(running.player.vz<=LOADER_HANDLING.speed);assert.ok(running.player.z<=LOADER_HANDLING.speed*.05);
});
test('P-5000 chassis cannot use the marine narrow opening or duck below a low lintel',()=>{
 const obstacles=[
  [{id:'left',min:[-5,0,2],max:[-.8,4,2.3]},{id:'right',min:[.8,0,2],max:[5,4,2.3]}],
  [{id:'lintel',min:[-3,2.4,2],max:[3,3.8,2.3]}]
 ];
 for(const boxes of obstacles){const machine=loaderRange(),marine=loaderRange(false);machine.site.boxes.push(...boxes);marine.site.boxes.push(...boxes);
  handleFor(machine,40,{forward:1,yaw:0,crouch:true});handleFor(marine,40,{forward:1,yaw:0});assert.ok(machine.player.z<=1.01);assert.ok(marine.player.z>3);
 }
});
test('P-5000 controls use the claws without reloading, drawing another weapon or spending hand equipment',()=>{
 const kit=loaderRange().arsenal.checkpoint();kit.loaded.m41a_pulse_rifle=10;kit.reserve.m41a_pulse_rifle=85;const op=loaderRange(true,kit),p=op.player;
 p.health=40;p.turrets=2;p.reloading=.01;const before=op.arsenal.checkpoint(),medkits=p.medkits,torch=p.torch;assert.equal(op.equip('m240_incinerator'),false);
 op.step(.05,{fire:true,reload:true,grenade:true,flare:true,turret:true,heal:true,care:true,drag:true,torch:true});
 assert.deepEqual(op.arsenal.checkpoint(),before);assert.equal(p.reloading,0);assert.equal(p.health,40);assert.equal(p.medkits,medkits);assert.equal(p.turrets,2);assert.equal(p.torch,torch);assert.equal(op.flares.length,0);assert.equal(op.turrets.length,0);
 const events=op.drain();assert.equal(events.filter(e=>e.type==='punch').length,1);assert.ok(!events.some(e=>['shot','reload','reloaded','blast','flare','turret','heal'].includes(e.type)));
 // The stowed rifle remains available after leaving the machine.
 p.loader=false;assert.equal(op.equip('m240_incinerator'),true);assert.equal(op.equip('m41a_pulse_rifle'),true);op.step(.05,{reload:true});handleFor(op,45,{});assert.equal(op.arsenal.state.loaded.m41a_pulse_rifle,95);
});
test('P-5000 in zero gravity has no marine thruster input, while existing drift still moves the chassis',()=>{
 const op=loaderRange();op.site.zeroG=true;op.player.y=1;handleFor(op,30,{forward:1,side:1,jump:true,crouch:true,sprint:true,yaw:0});assert.deepEqual([op.player.x,op.player.y,op.player.z],[0,1,0]);
 op.player.vx=.4;op.player.vy=.2;op.player.vz=.3;handleFor(op,10,{forward:1,jump:true,yaw:0});assert.ok(Math.abs(op.player.x-.2)<1e-10);assert.ok(Math.abs(op.player.y-1.1)<1e-10);assert.ok(Math.abs(op.player.z-.15)<1e-10);
});
test('P-5000 blocks ordinary hand interactions and ladder entry while leaving the Sulaco control route intact',()=>{
 const blocked=loaderRange();blocked.site.wells=[{id:'a',twin:'b',x:0,z:1,dir:1},{id:'b',twin:'a',x:100,z:1,dir:-1}];handleFor(blocked,80,{use:true,yaw:0});assert.equal(blocked.player.climb,undefined);assert.equal(blocked.player.use,0);assert.equal(blocked.player.prompt,null);
 // An ordinary console cannot be worked while its operator holds the loader controls.
 const mission={...sulacoMission,id:'loader-hand-fixture',threat:{},objectives:[{id:'console',stage:'console',type:'use',fr:'Console',en:'Console'}],archiveIsolated:false,kind:'training',homageSite:false};
 // Use the ordinary training mission geometry instead of the archive-specific authored goal table.
 delete mission.decks;const op=createFieldOperation({mission,seed:77});for(const e of op.enemies)e.hp=0;Object.assign(op.player,{...op.site.points[0],loader:true});handleFor(op,80,{use:true,yaw:0});assert.equal(op.objectiveIndex,0);assert.equal(op.player.use,0);
});
test('boarding P-5000 removes only its parked collider, refreshes the same navigation raster and survives resume',()=>{
 const op=createFieldOperation({mission:sulacoMission,seed:77}),id=op.site.parkedLoaderCollider,parked=op.site.boxes.find(b=>b.id===id),others=op.site.boxes.filter(b=>b.id!==id),nav=op.nav,open=nav.open,cell=nav.cell(2.4,-3.9);
 assert.ok(parked);assert.equal(nav.free(cell),false);
 // A controlled dynamic door mask must survive regeneration of the static navigation raster.
 const blockedCell=nav.cell(5,5);nav.setDoor({x:5,z:5,axis:'x',width:2.4},true);assert.equal(nav.free(blockedCell),false);op.player.reloading=10;driveSulaco(op,()=>op.objectiveIndex===1);
 assert.equal(op.player.loader,true);assert.equal(op.player.reloading,0);assert.equal(op.nav,nav);assert.equal(nav.open,open);assert.equal(nav.free(blockedCell),false);assert.equal(nav.free(cell),true);assert.ok(!op.site.boxes.some(b=>b.id===id));assert.deepEqual(op.site.boxes,others);
 const resumed=restoreSulaco(op);assert.equal(resumed.player.loader,true);assert.ok(!resumed.site.boxes.some(b=>b.id===id));assert.equal(resumed.nav.free(resumed.nav.cell(2.4,-3.9)),true);assert.deepEqual(resumed.site.boxes,others);
 driveSulaco(resumed);assert.equal(resumed.status,'complete');assert.ok(resumed.player.health>0);const finished=restoreSulaco(resumed);assert.equal(finished.player.loader,false);assert.ok(!finished.site.boxes.some(b=>b.id===id));
});
test('P-5000 claws have a finite vertical reach and do not impersonate the stowed incinerator',()=>{
 const fixture=high=>{const mission={...nostromoMission,id:'loader-claw-fixture',kind:'training',archiveIsolated:false,homageSite:false,threat:{drone:1},objectives:[{id:'console',stage:'console',type:'use',fr:'Console',en:'Console'}]},op=createFieldOperation({mission,seed:77});
  op.site.boxes.length=0;op.site.doors.length=0;Object.assign(op.player,{x:0,y:0,z:0,loader:true,yaw:0});const e=op.enemies[0];Object.assign(e,{x:0,z:3,y:high?7:0,mid:high?8.1:1.1,climb:0,think:0,awake:true,visible:true,cool:10,hp:1000,max:1000});return {op,e};};
 const near=fixture(false);near.op.step(.05,{fire:true,yaw:0});assert.equal(near.e.hp,870);assert.equal(near.op.arsenal.state.activeWeapon,'m240_incinerator');assert.equal(near.e.ai.adaptation.fire,0);
 const high=fixture(true);high.op.step(.05,{fire:true,yaw:0});assert.equal(high.e.hp,1000);assert.equal(high.e.ai.adaptation.fire,0);
});
