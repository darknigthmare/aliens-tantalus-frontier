import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
import {MISSIONS} from '../src/spee/game/catalog.mjs';import {createMissionSite,createNav,createHubSite} from '../src/spee/game/site.mjs';
const root=new URL('../',import.meta.url),mission=MISSIONS.find(m=>m.id==='homage-hadley'),site=createMissionSite(mission,2179);
test('V198 Hadley\'s Hope is an authored place of record, outside the main campaign',()=>{
 assert.equal(mission.homageSite,true);assert.ok(!MISSIONS.some(m=>m.kind==='main'&&m.worldId==='lv-426'));
 assert.deepEqual(site.points.map(p=>p.room),['ops','mess','medlab','nest']);
 const other=createMissionSite(mission,77);assert.deepEqual(other.rooms.map(r=>[r.id,r.gx,r.gz]),site.rooms.map(r=>[r.id,r.gx,r.gz]));
});
test('V198 every room is reached on foot, and the way back to the ship too',()=>{
 const nav=createNav(site),f=nav.field(site.spawn.x,site.spawn.z);for(const p of [...site.points,...site.spots,...site.passages,site.exit])assert.ok(f[nav.snap(p.x,p.z)]>=0,JSON.stringify(p));
 // Two loops: closing either wing still leaves a route to the nest.
 for(const shut of ['ce','cw','cn']){const r=site.rooms.find(q=>q.id===shut),s={...site,boxes:[...site.boxes,{id:'x',min:[r.x-5,0,r.z-5],max:[r.x+5,3,r.z+5],mat:'wall'}]},n=createNav(s),g=n.field(s.spawn.x,s.spawn.z),p=site.points[3];assert.ok(g[n.snap(p.x,p.z)]>=0,shut);}
});
test('V198 passages keep a 2.3 m floor and the street models have their files',()=>{
 for(const p of site.passages){const inside=(x,z)=>site.boxes.some(b=>x>b.min[0]&&x<b.max[0]&&z>b.min[2]&&z<b.max[2]&&b.min[1]<1.6);const at=o=>p.axis==='z'?[p.x+o,p.z]:[p.x,p.z+o];assert.ok(!inside(...at(1.1))&&!inside(...at(-1.1)));assert.ok(inside(...at(1.4))&&inside(...at(-1.4)));}
 for(const id of [...site.decor.map(d=>d.id),site.horizon.id,'colony_corridor','colony_door'])assert.ok(existsSync(new URL(`tools/spee-assets/models/${id}.glb`,root)),id);
});
test('V198 the armoury of VESTA-6 has its rifle racks and stays walkable',()=>{
 const s=createHubSite('C');assert.ok(s.props.filter(p=>p.kind==='rack'&&p.room==='armory').length===2);const n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);for(const q of [...s.stations,...s.crew])assert.ok(f[n.snap(q.x,q.z)]>=0,q.id);
 const v=readFileSync(new URL('src/spee/rendering/site-view.mjs',root),'utf8');for(const k of ['ops_console','medlab_tank','cryotube','weapon_rack','mess_table'])assert.ok(v.includes(k),k);
});
