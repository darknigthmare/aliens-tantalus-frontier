import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {missionById,validateGameCatalog} from '../src/spee/game/catalog.mjs';
import {createMissionSite,createNav,clearLine} from '../src/spee/game/site.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';

const ids=['homage-hadley-sentries','homage-derelict'];
test('LV-426 operations remain separate homage destinations outside the original campaign',()=>{
 assert.equal(validateGameCatalog().count,58);
 for(const id of ids){const m=missionById(id);assert.equal(m.kind,'homage');assert.equal(m.homageSite,true);assert.equal(m.worldId,'lv-426');assert.equal(m.reward,0);}
 const defence=missionById(ids[0]);assert.equal(defence.sentryKit,2);assert.equal(defence.objectives.find(o=>o.type==='hold').seconds,40);
});
test('both routes have physically accessible objectives, alternate paths and extraction for every seed',()=>{
 for(const id of ids)for(const seed of [7,77,2179]){const m=missionById(id),s=createMissionSite(m,seed),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);
  for(const p of [...s.points,...s.spots,s.exit])assert.ok(f[n.snap(p.x,p.z)]>=0,`${id}: ${JSON.stringify(p)}`);
  assert.ok(s.links.length>=s.rooms.length,`${id}: alternative route`);
  for(const p of s.points)assert.ok(!s.boxes.some(b=>b.min[1]<1.6&&p.x>b.min[0]-.25&&p.x<b.max[0]+.25&&p.z>b.min[2]-.25&&p.z<b.max[2]+.25),`${id}: objective is inside a solid`);
 }
});
test('the original Hadley medlab and save points retain their identifiers and position',()=>{
 const s=createMissionSite(missionById('homage-hadley'),2179);assert.equal(s.rooms.length,23);
 assert.deepEqual(s.points.map(p=>[p.x,p.z,p.room]),[[0,48,'ops'],[0,46.35,'ops'],[18.1,58.6,'medlab'],[0,101.6,'nest']]);
 assert.deepEqual(s.specimens.map(q=>q.id),['hh_specimen_01','hh_specimen_02']);
 const d=createMissionSite(missionById(ids[0]));assert.deepEqual(d.sentryPositions.map(p=>[p.x,p.z]),[[-30,41],[-30,43]]);assert.equal(d.specimens.length,0);
});
test('Derelict fossil is solid, the observation aisle stays clear and eggs are live hazards',()=>{
 const op=createFieldOperation({mission:missionById('homage-derelict'),seed:2179}),s=op.site;
 assert.equal(s.derelict.metricStatus,'ORIGINAL_CONNECTOR');assert.ok(s.boxes.some(b=>b.id==='pilot-dais'));
 assert.equal(clearLine(s,{x:-30,z:6},{x:-30,z:14}),false);
 assert.ok(op.eggs.length>=10);assert.equal(s.doors.length,0);assert.ok(s.rooms.find(r=>r.id==='pad').open);
});
test('Derelict completes through native walk, scan, use and extraction, and resumes from storage-shaped checkpoints',()=>{
 for(const seed of [7,2179]){const m=missionById('homage-derelict');let op=createFieldOperation({mission:m,seed}),bot=createAutopilot(op,{immortal:true}),resumed=false;
  for(let i=0;i<18000&&op.status==='active';i++){
   bot(.05);
   if(!resumed&&op.objectiveIndex===3){const saved=JSON.parse(JSON.stringify(op.checkpoint()));op=createFieldOperation({mission:m,resume:saved});bot=createAutopilot(op,{immortal:true});resumed=true;}
  }
  assert.equal(op.status,'complete',`${seed}: stopped at ${op.objective?.stage}`);assert.ok(resumed);
 }
});
test('Hadley defence requires a live sentry, then completes native deployment, waves and extraction',()=>{
 const m=missionById('homage-hadley-sentries');
 for(const seed of [7,2179]){const op=createFieldOperation({mission:m,seed,turret:true,perks:{turrets:2}}),bot=createAutopilot(op,{immortal:true});let deployed=false,held=false;
  for(let i=0;i<20000&&op.status==='active';i++){bot(.05);deployed ||= op.turrets.length>0;held ||= op.objectiveIndex===1;}
  assert.ok(deployed);assert.ok(held);assert.equal(op.status,'complete',`${seed}: stopped at ${op.objective?.stage}`);
 }
});
test('Derelict set pieces are real metre-scale GLBs with fossil surfaces and visible geometry',()=>{
 const expected={derelict_hull:60,derelict_arch:6,derelict_wall:2,derelict_pilot:2};
 for(const [id,minWidth] of Object.entries(expected)){
  const b=readFileSync(new URL(`../tools/spee-assets/models/${id}.glb`,import.meta.url));assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2);
  const len=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+len).toString('utf8').trim());assert.ok(g.materials.some(m=>m.name==='fossil'),id);
  const access=g.meshes.flatMap(m=>m.primitives.map(p=>g.accessors[p.attributes.POSITION]));assert.ok(access.every(a=>a.count>100),id);assert.ok(Math.max(...access.map(a=>a.max[0]-a.min[0]))>=minWidth,id);
 }
});
