import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {loadMachines,machineParts,buildMany} from '../src/spee/rendering/machine-models.mjs';
import {createHadleyTableScreen,HADLEY_TABLE_STUDY} from '../src/spee/rendering/hadley-table-screen.mjs';
import {createMissionSite} from '../src/spee/game/site.mjs';import {MISSIONS} from '../src/spee/game/catalog.mjs';
const noop=()=>{};globalThis.document={createElement(type){assert.equal(type,'canvas');const c={width:0,height:0},ctx=new Proxy({canvas:c,createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:noop});c.getContext=()=>ctx;return c;}};
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),root=new URL('../',import.meta.url),file=id=>new URL('tools/spee-assets/models/'+id+'.glb',root),parse=async p=>{const b=readFileSync(p);return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const candidate=await parse(file('ops_table'));
const meshes=scene=>{const a=[];scene.updateMatrixWorld(true);scene.traverse(o=>{if(o.isMesh)a.push(o);});return a;};
test('the decoded screen has complete, nondegenerate UVs normalized once across the horizontal surface',()=>{
 const screen=meshes(candidate.scene).find(o=>o.material.name==='screen');assert.ok(screen);const uv=screen.geometry.attributes.uv;assert.ok(uv);assert.equal(uv.count,screen.geometry.attributes.position.count);
 const U=[],V=[];for(let i=0;i<uv.count;i++){U.push(uv.getX(i));V.push(uv.getY(i));}assert.equal(Math.min(...U),0);assert.equal(Math.max(...U),1);assert.equal(Math.min(...V),0);assert.equal(Math.max(...V),1);
});
await loadMachines(T,{urls:Object.fromEntries(['ops_table','ops_console','hh_sentry_terminal'].map(id=>[id,id])),parse:async id=>parse(file(id))});
test('production loading retains ops_table UVs while both existing CRT projection paths stay double-width',()=>{
 for(const id of ['ops_table','ops_console','hh_sentry_terminal']){let n=0;for(const p of machineParts(id))for(const m of p.meshes)if(m.slot.startsWith('screen')){const uv=m.geo.attributes.uv;assert.ok(uv);const U=Array.from({length:uv.count},(_,i)=>uv.getX(i));assert.equal(Math.min(...U),0);assert.equal(Math.max(...U),id==='ops_table'?1:2);n++;}assert.ok(n,id);}
});
test('only the two film IDs acquire a local plan material and no site data or collider changes',()=>{
 for(const m of MISSIONS.filter(m=>['homage-hadley','homage-hadley-sentries','homage-hadley-rpg','homage-hadley-sentries-rpg','homage-derelict'].includes(m.id))){const s=createMissionSite(m,2179),before=JSON.stringify(s),own=[],slots=createHadleyTableScreen(T,s,own),film=['homage-hadley','homage-hadley-sentries'].includes(m.id);assert.equal(Boolean(slots),film);assert.equal(JSON.stringify(s),before);if(!film){assert.equal(own.length,0);continue;}
  assert.equal(own.length,2);assert.equal(slots.screen.map,slots.screen.emissiveMap);assert.equal(slots.screen.map.image.width,HADLEY_TABLE_STUDY.width);assert.equal(slots.screen.map.wrapS,T.ClampToEdgeWrapping);assert.equal(slots.screen.map.repeat.x,1);
  const p=s.props.find(p=>p.kind==='holo'&&p.room==='ops'),model=buildMany('ops_table',[{x:p.x,y:p.y,z:p.z,yaw:p.yaw}],{slots}),screen=model.children.find(q=>q.material===slots.screen);assert.ok(screen);const matrix=new T.Matrix4();screen.getMatrixAt(0,matrix);assert.ok(Math.abs(matrix.elements[12]-p.x)<1e-5&&Math.abs(matrix.elements[14]-p.z)<1e-5);for(const q of own)q.dispose();
 }
 const plain=buildMany('ops_table',[{x:0,z:0}]);assert.ok(plain.children.every(m=>m.material.map==null));
});
