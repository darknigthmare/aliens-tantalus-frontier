import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {loadMachines} from '../src/spee/rendering/machine-models.mjs';
import {initFigures} from '../src/spee/rendering/figures.mjs';
import {createSiteView} from '../src/spee/rendering/site-view.mjs';
import {createMissionSite} from '../src/spee/game/site.mjs';
import {missionById} from '../src/spee/game/catalog.mjs';

// Real model loading, Three scene and material assignment; canvas drawing is a
// declared no-op fixture. This checks material routing, not rendered film colour.
globalThis.document={createElement(type){assert.equal(type,'canvas');const c={width:1,height:1},noop=()=>{};
 const context=new Proxy({canvas:c,measureText:s=>({width:String(s).length*8}),createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:noop});c.getContext=()=>context;return c;}};
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
initFigures(T);
await loadMachines(T,{urls:Object.fromEntries(['derelict_wall','derelict_pilot','derelict_arch','derelict_hull'].map(id=>[id,id])),parse:async id=>{
 const b=readFileSync(new URL('../tools/spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});
for(const id of ['homage-derelict','homage-derelict-rpg'])test(id+': sculpted fossils use geometry relief while backing walls keep their own surface maps',()=>{
 const site=createMissionSite(missionById(id)),before=JSON.stringify(site),scene=new T.Scene(),view=createSiteView(T,scene,site,{quality:0});
 try{
  for(const name of ['derelict_pilot','derelict_wall','derelict_arch']){
   const group=view.root.getObjectByName(name);assert.ok(group,name);let count=0;
   group.traverse(o=>{if(!o.isMesh)return;assert.ok(o.geometry.attributes.position.count>0);const materials=Array.isArray(o.material)?o.material:[o.material];
    for(const m of materials){assert.ok(m.name.startsWith('derelict-sculpture:'));assert.equal(m.vertexColors,true);assert.equal(m.roughness,1);assert.equal(m.metalness,0);
     for(const key of ['map','normalMap','bumpMap','displacementMap','roughnessMap','metalnessMap'])assert.equal(m[key],null,name+': '+key);count++;}
   });assert.ok(count>0);
  }
  // Measured frame of the original SPEE wall, not dimensions of the film set.
  const wall=view.root.getObjectByName('derelict_wall'),frame={min:[-1.2433482,-.016828,-.024629],max:[1.2433482,5.314778,.297676]};
  let triangles=0;wall.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;
   for(let i=0;i<a.count;i++)assert.ok([a.getX(i),a.getY(i),a.getZ(i)].every((n,k)=>Number.isFinite(n)&&n>=frame.min[k]-2e-6&&n<=frame.max[k]+2e-6),'new wall stays inside the original six planes');
   triangles+=(o.geometry.index?.count??a.count)/3;
  });assert.ok(triangles>1000&&triangles<=30000);
  scene.updateMatrixWorld(true);const ray=new T.Raycaster();let portals=0;
  for(const link of site.links){const a=site.rooms.find(r=>r.id===link.a),b=site.rooms.find(r=>r.id===link.b);if(!a||!b||Math.abs(a.gx-b.gx)+Math.abs(a.gz-b.gz)!==1)continue;
   const dx=Math.sign(b.gx-a.gx),dz=Math.sign(b.gz-a.gz),x=(a.x+b.x)/2,z=(a.z+b.z)/2;
   for(const offset of [-1.5,0,1.5]){ray.set(new T.Vector3(x-dx*.7+dz*offset,1.5,z-dz*.7+dx*offset),new T.Vector3(dx,0,dz));ray.far=1.4;
    assert.equal(ray.intersectObject(wall,true).length,0,'decoded instanced wall does not intrude into a linked central passage');portals++;}
  }assert.ok(portals>0);
  let backed=false;view.root.traverse(o=>{if(o.isMesh&&!o.material.name?.startsWith('derelict-sculpture:')&&o.material.map&&o.material.normalMap)backed=true;});assert.ok(backed,'the correction does not remove maps from the complete level');
  assert.equal(JSON.stringify(site),before,'material routing does not move geometry or gameplay data');
 }finally{view.dispose();}
 assert.equal(scene.children.length,0);
});
