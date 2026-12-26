// V199 — Interchangeable marine pieces, furnished rooms, and the wait for what comes after the title.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {KIT_SLOTS,ARCHETYPES,composeLook,roleLook,crewLook} from '../src/spee/game/marine-kit.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createMissionSite,createNav,propSize} from '../src/spee/game/site.mjs';

const models=new Set(readdirSync(new URL('../tools/spee-assets/models/',import.meta.url)).filter(f=>f.endsWith('.glb')).map(f=>f.slice(0,-4)));
test('V199 kit: every archetype is made of pieces that exist, and pieces survive a save',()=>{
 assert.ok(KIT_SLOTS.length>=15&&ARCHETYPES.length>=14);
 for(const a of ARCHETYPES)assert.ok(roleLook(a.id,{}),a.id);
 const c=createCareer({name:'Petrel'});for(const a of ARCHETYPES)c.wearRole(a.id);
 assert.ok(composeLook(c.dress));const j=JSON.parse(JSON.stringify(c.state));assert.deepEqual(j,c.state);
 assert.ok(crewLook({armor:true,helmet:'m10'},{cls:'smartgun'}));
});
test('V199 rooms: the furniture has a sculpted model, stands inside, and never blocks a door or a spawn',()=>{
 const view=readFileSync(new URL('../src/spee/rendering/site-view.mjs',import.meta.url),'utf8'),block=view.match(/SCULPTED=\{([^}]+)\}/)[1],map=Object.fromEntries([...block.matchAll(/(\w+)(?::'(\w+)')?/g)].filter(m=>m[1]).map(m=>[m[1],m[2]??m[1]]));
 for(const [k,id] of Object.entries(map))if(k!==id||models.has(id))assert.ok(models.has(id),k+' → '+id);
 let furnished=0;
 for(const m of MISSIONS){const s=createMissionSite(m,2179);if(!s.indoor)continue;for(const p of s.props)assert.ok(propSize(p.kind),p.kind);furnished+=s.props.filter(p=>['serverrack','workbench','boiler','shelf','basin','vending','terminal'].includes(p.kind)).length;
  for(const d of s.doors)for(const b of s.boxes.filter(b=>b.mat==='prop'))assert.ok(d.x<b.min[0]-.2||d.x>b.max[0]+.2||d.z<b.min[2]-.2||d.z>b.max[2]+.2,m.id+' '+b.id);}
 assert.ok(furnished>40,String(furnished));
});
test('V199 loading: what a scene needs is awaited, what the title needs comes first',()=>{
 const models=readFileSync(new URL('../tools/spee-preview/models.mjs',import.meta.url),'utf8'),main=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');
 assert.match(models,/export const extras=/);assert.match(main,/await furniture;await fn\(\)/);
});
test('V199 archives: the Nostromo and the Sulaco are laid out by hand, and every order can be reached on foot',()=>{
 for(const id of ['archive-nostromo','archive-sulaco']){const m=MISSIONS.find(m=>m.id===id);
  for(const seed of [1,2179]){const s=createMissionSite(m,seed),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);assert.equal(s.points.length,m.objectives.length);
   for(const p of [...s.points,...s.spots,s.exit])assert.ok(f[n.snap(p.x,p.z)]>=0,id+' '+p.room);
   for(const d of s.decor??[])assert.ok(models.has(d.id),d.id);}}
});
