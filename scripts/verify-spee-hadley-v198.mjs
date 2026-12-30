import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';import {createAutopilot} from '../src/spee/game/autopilot.mjs';import {placeDevices,deviceBoxes} from '../src/spee/game/devices.mjs';import {doorSeamProgress} from '../src/spee/rendering/devices-view.mjs';
import {MISSIONS} from '../src/spee/game/catalog.mjs';import {createMissionSite,createNav,createHubSite,clearLine} from '../src/spee/game/site.mjs';import {moveBody} from '../src/spee/core/collision.mjs';
const root=new URL('../',import.meta.url),mission=MISSIONS.find(m=>m.id==='homage-hadley'),site=createMissionSite(mission,2179);
test('V198 Hadley\'s Hope is an authored place of record, outside the main campaign',()=>{
 assert.equal(mission.homageSite,true);assert.ok(!MISSIONS.some(m=>m.kind==='main'&&m.worldId==='lv-426'));
 assert.deepEqual(site.points.map(p=>p.room),['ops','ops','medlab','nest']);
 const other=createMissionSite(mission,77);assert.deepEqual(other.rooms.map(r=>[r.id,r.gx,r.gz]),site.rooms.map(r=>[r.id,r.gx,r.gz]));assert.deepEqual(other.specimens,site.specimens);
});
test('V198 every room is reached on foot, and the way back to the ship too',()=>{
 const nav=createNav(site),f=nav.field(site.spawn.x,site.spawn.z);for(const p of [...site.points,...site.spots,...site.passages,site.exit])assert.ok(f[nav.snap(p.x,p.z)]>=0,JSON.stringify(p));
 // Two loops: closing either wing still leaves a route to the nest.
 for(const shut of ['ce','cw','cn']){const r=site.rooms.find(q=>q.id===shut),s={...site,boxes:[...site.boxes,{id:'x',min:[r.x-5,0,r.z-5],max:[r.x+5,3,r.z+5],mat:'wall'}]},n=createNav(s),g=n.field(s.spawn.x,s.spawn.z),p=site.points[3];assert.ok(g[n.snap(p.x,p.z)]>=0,shut);}
});
test('Hadley medlab has two staged specimen stations, each beside the visible viewing aisle',()=>{
 const specimens=site.specimens,tanks=site.props.filter(p=>p.room==='medlab'&&p.kind==='tank'),nav=createNav(site),f=nav.field(site.spawn.x,site.spawn.z);
 const bytes=readFileSync(new URL('tools/spee-assets/models/medlab_tank.glb',root)),gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12))),cavity=gltf.nodes.find(n=>n.name==='glass')?.extras?.cavity;assert.ok(cavity,'the actual glass model declares its cavity');
 assert.equal(specimens.length,2);assert.equal(tanks.length,2);assert.equal(new Set(specimens.map(s=>s.id)).size,2);
 assert.equal(site.props.filter(p=>p.room==='medlab'&&p.kind==='medbed').length,2);
 for(const s of specimens){const p=tanks.find(p=>p.id===s.propId),body=site.boxes.find(b=>b.id===s.colliderId),a=s.approach;
  assert.ok(p&&body,s.id);assert.equal(p.specimenId,s.id);assert.equal(p.room,s.room);assert.deepEqual([p.x,p.z,p.yaw],[s.x,s.z,s.yaw]);
  assert.deepEqual([s.scan.x-p.x,s.scan.y-p.y,s.scan.z-p.z],cavity.origin);assert.ok(s.scan.y-p.y>cavity.safeMinY&&s.scan.y-p.y<cavity.safeMaxY,s.id+' targets the actual glass cavity');assert.ok(s.scan.y<body.max[1]);
  assert.ok(nav.free(nav.cell(a.x,a.z)),s.id+' approach is free without snapping');assert.ok(f[nav.cell(a.x,a.z)]>=0,s.id+' approach is connected');
  const dx=s.scan.x-a.x,dz=s.scan.z-a.z;assert.ok(Math.hypot(dx,dz)<=s.scan.range);assert.ok((Math.sin(a.yaw)*dx+Math.cos(a.yaw)*dz)/Math.hypot(dx,dz)>.99);
  const view={...site,boxes:site.boxes.filter(b=>b.id!==s.colliderId)};assert.ok(clearLine(view,a,s.scan,{y0:1.6,y1:s.scan.y}),s.id+' has an unobstructed view through its own glass');
  assert.equal(clearLine(view,{x:26,z:s.z},s.scan,{y0:1.6,y1:s.scan.y}),false,'the room wall still occludes the specimen');
 }
 assert.deepEqual([site.points[2].x,site.points[2].z],[specimens[0].approach.x,specimens[0].approach.z]);
});
test('a human body can cross both medlab thresholds, visit each tube, and return around the furniture',()=>{
 // Open thresholds isolate physical furniture clearance from door interaction, covered by the field simulation tests below.
 const route=[{x:20,z:54},{x:20,z:56},{x:18.1,z:56.5},...site.specimens.map(s=>s.approach),{x:19.5,z:62.6},{x:20,z:64},{x:20,z:66}],obstacles=site.boxes;
 let p=[route[0].x,0,route[0].z];
 for(const q of [...route.slice(1),...route.slice(0,-1).reverse()]){const n=Math.ceil(Math.hypot(q.x-p[0],q.z-p[2])/.1),dx=(q.x-p[0])/n,dz=(q.z-p[2])/n;
  for(let i=0;i<n;i++)p=moveBody(p,[dx,0,dz],obstacles,{radius:.32,height:1.8}).position;
  assert.ok(Math.hypot(p[0]-q.x,p[2]-q.z)<1e-6,JSON.stringify(q));
 }
 const s=site.specimens[0],blocked=moveBody([s.approach.x,0,s.approach.z],[-5,0,0],obstacles,{radius:.32,height:1.8});assert.equal(blocked.blocked[0],true);assert.ok(blocked.position[0]>s.x,'the visible tube stand remains solid');
});
test('V198 passages keep a 2.3 m floor and the street models have their files',()=>{
 for(const p of site.passages){const inside=(x,z)=>site.boxes.some(b=>x>b.min[0]&&x<b.max[0]&&z>b.min[2]&&z<b.max[2]&&b.min[1]<1.6);const at=o=>p.axis==='z'?[p.x+o,p.z]:[p.x,p.z+o];assert.ok(!inside(...at(1.1))&&!inside(...at(-1.1)));assert.ok(inside(...at(1.4))&&inside(...at(-1.4)));}
 for(const id of [...site.decor.map(d=>d.id),site.horizon.id,'colony_corridor','colony_door'])assert.ok(existsSync(new URL(`tools/spee-assets/models/${id}.glb`,root)),id);
});
test('V198 the armoury of VESTA-6 has its rifle racks and stays walkable',()=>{
 const s=createHubSite('C');assert.ok(s.props.filter(p=>p.kind==='rack'&&p.room==='armory').length===2);const n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);for(const q of [...s.stations,...s.crew])assert.ok(f[n.snap(q.x,q.z)]>=0,q.id);
 const v=readFileSync(new URL('src/spee/rendering/site-view.mjs',root),'utf8');for(const k of ['ops_console','medlab_tank','cryotube','weapon_rack','mess_table'])assert.ok(v.includes(k),k);
});

// Calm action fixtures isolate the real door, tool, movement and checkpoint rules from combat.
const hadleyOp=({objective=1,arsenal=null,squad=[],resume=null}={})=>{
 const op=createFieldOperation({mission,seed:2179,squad,resume:resume??{version:1,missionId:mission.id,seed:2179,objective,...(arsenal?{arsenal}:{})}});for(const e of op.enemies)e.hp=0;
 Object.assign(op.player,{x:0,z:46.35,yaw:Math.PI,vx:0,vz:0});return op;
};
const barricade=op=>op.site.doors.find(d=>d.id===op.site.points[1].doorId);
const hold=(op,seconds,input={use:true,yaw:Math.PI})=>{for(let i=0;i<Math.round(seconds/.05);i++)op.step(.05,input);};
const sealedHadley=()=>{const op=hadleyOp();barricade(op).open=1;hold(op,5);assert.equal(op.objectiveIndex,2);assert.equal(barricade(op).welded,true);return op;};
test('Hadley barricade belongs to the actual south door and adds no invisible device pedestal',()=>{
 const d=site.doors.find(d=>d.id===site.points[1].doorId),devices=placeDevices(site,mission);assert.ok(d);assert.deepEqual([d.a,d.b,d.x,d.z],['hub','ops',0,45]);
 assert.equal(devices.length,1);assert.deepEqual(devices[0],{index:1,kind:'seam',doorId:d.id,x:0,z:45.13,yaw:0});
 assert.deepEqual(deviceBoxes(devices,0,45.13),[]);assert.ok(site.points[1].z>d.z+.5);
 assert.equal(doorSeamProgress({...d,welded:true},'done',1),1);assert.equal(doorSeamProgress({...d,welded:false,welding:false},'done',1),0);
});
test('Hadley weld requires facing, reach, free hands and usable welder fuel',()=>{
 const op=hadleyOp(),d=barricade(op),fuel=op.arsenal.state.welderFuelPct;
 hold(op,5,{use:true,yaw:0});assert.equal(op.objectiveIndex,1);assert.equal(d.welded,false);assert.equal(op.arsenal.state.welderFuelPct,fuel);
 op.player.z=49.5;hold(op,5);assert.equal(op.objectiveIndex,1);assert.equal(op.arsenal.state.welderFuelPct,fuel);
 op.player.z=46.35;op.player.reloading=10;hold(op,2);assert.equal(op.objectiveIndex,1);assert.equal(op.arsenal.state.welderFuelPct,fuel);
 const empty=op.arsenal.checkpoint();empty.welderFuelPct=0;empty.welderCartridges=0;const dry=hadleyOp({arsenal:empty});hold(dry,6);assert.equal(dry.objectiveIndex,1);assert.equal(barricade(dry).welded,false);assert.equal(dry.player.use,0);
});
test('Hadley closes the real leaves before welding, then blocks crossing and preserves the return loop',()=>{
 const op=hadleyOp(),d=barricade(op);d.open=1;
 hold(op,.4);assert.ok(d.open<1&&d.open>.05);assert.equal(op.player.use,0);assert.equal(op.arsenal.state.welderFuelPct,100);
 hold(op,5);assert.equal(op.objectiveIndex,2);assert.equal(d.welded,true);assert.equal(d.open,0);assert.ok(op.arsenal.state.welderFuelPct<100);
 // Continuing the same key hold cannot immediately undo a completed barricade.
 hold(op,3);assert.equal(d.welded,true);assert.equal(op.nav.free(op.nav.cell(d.x,d.z)),false);
 hold(op,2,{forward:1,yaw:Math.PI});assert.ok(op.player.z>d.z+.4);assert.equal(d.open,0);
 const f=op.nav.field(op.player.x,op.player.z);for(const p of [op.site.points[2],op.site.points[3],op.site.exit])assert.ok(f[op.nav.snap(p.x,p.z)]>=0);
 const bot=createAutopilot(op,{immortal:true});for(let i=0;i<8000&&op.status==='active';i++)bot(.05);assert.equal(op.status,'complete');assert.equal(d.welded,true);
});
test('Hadley persists a seal and an explicit later cut across resume without undoing either',()=>{
 const original=sealedHadley(),saved=JSON.parse(JSON.stringify(original.checkpoint())),op=hadleyOp({resume:saved}),d=barricade(op);
 assert.deepEqual(saved.welds,[{id:d.id,welded:true}]);assert.equal(d.welded,true);hold(op,.5,{yaw:Math.PI});assert.equal(d.open,0);
 hold(op,3);assert.equal(d.welded,false);assert.deepEqual(op.checkpoint().welds,[{id:d.id,welded:false}]);assert.equal(doorSeamProgress(d,'done',1),0);
 const cut=hadleyOp({resume:JSON.parse(JSON.stringify(op.checkpoint()))});assert.equal(barricade(cut).welded,false);hold(cut,.6,{yaw:Math.PI});assert.equal(barricade(cut).open,1);
 const legacy=hadleyOp({objective:2});assert.equal(barricade(legacy).welded,true);
 for(const welds of [null,[{id:'missing-door',welded:true}],[{id:d.id,welded:'true'}],[{id:d.id,welded:true},{id:d.id,welded:false}]])assert.throws(()=>hadleyOp({resume:{...saved,welds}}),/Invalid field welds/);
});
test('a tasked marine seals Hadley with their own kit even when the player tool is empty',()=>{
 const empty=hadleyOp().arsenal.checkpoint();empty.welderFuelPct=0;empty.welderCartridges=0;const op=hadleyOp({arsenal:empty,squad:['mensah']}),d=barricade(op),m=op.mates[0];
 op.player.z=48.2;Object.assign(m,{x:0,z:46.35});d.open=1;op.command('task');hold(op,7,{yaw:Math.PI});
 assert.equal(op.objectiveIndex,2);assert.equal(d.welded,true);assert.equal(op.arsenal.state.welderFuelPct,0);assert.equal(op.arsenal.state.welderCartridges,0);
 assert.ok(op.drain().some(e=>e.type==='tasked'&&e.id==='mensah'));
});
