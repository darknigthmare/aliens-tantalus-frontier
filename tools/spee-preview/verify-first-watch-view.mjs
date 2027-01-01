import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {readFileSync} from 'node:fs';
import {loadHumans,loadMachines,initFigures} from '../../src/spee/rendering/figures.mjs';
initFigures(T);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
await loadMachines(T,{urls:{sulaco_cryopod:'sulaco_cryopod'},parse});

import {createRevivalRig} from '../../src/spee/rendering/first-watch-cryo.mjs';
import {CRADLE,watchFrame} from '../../src/spee/game/first-watch.mjs';
const root=new T.Group(),camera=new T.PerspectiveCamera(65,1.66,.018,100);
await loadHumans(T,{urls:{male:'human-male',female:'human-female'},parse,image:async()=>new T.Texture()});
const options={profile:{body:'m'},look:{top:'camo',legs:'camo',armor:0x5b6049,rolled:true,camo:'olive',boots:0x1b1a18}};
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*9})},{get:(o,k)=>o[k]??noop});
 return {getContext:()=>ctx};
}};

const forward=new T.Vector3(),world=new T.Vector3(),eye=new T.Vector3();
const point=(v,o)=>v.base.worldToLocal(o.getWorldPosition(world));
function sample(v,at,kind='wake'){
 const f=watchFrame({kind,at});
 assert.equal(v.update(.03,f),true);
 root.updateMatrixWorld(true);
 assert.ok(camera.matrixWorld.elements.every(Number.isFinite));
 return f;
}

test('Both uniforms sit up in the authored capsule without touching the rising glass',()=>{
 for(const body of ['m','f']){
  const v=createRevivalRig(T,root,camera,CRADLE,{...options,profile:{body}});
  assert.equal(v.base.getObjectByName('capsule').parent,v.base);
  const ceiling=new T.Box3();
  for(let i=0;i<196;i++){
   const f=sample(v,i*.1),h=v.occupant;
   assert.equal(v.glass.rotation.x,v.lid.rotation.x);
   assert.ok(v.lid.position.distanceTo(v.glass.position)<.001);
   if(i%5===0)assert.ok(ceiling.setFromObject(v.glass,true).max.y<3.36);
   const p=point(v,h.head);
   assert.ok(Math.abs(p.x)<.06);
   if(f.sit===0){
    assert.ok(p.y>=1.19&&p.y<=1.36&&p.z>=-1.08&&p.z<-.68);
    assert.ok(p.y+.17<1.6);
   }else if(f.sit===1)assert.ok(p.y>1.63&&p.z>-.53);
   for(const arm of h.arms){
    const a=point(v,arm.hand);
    assert.ok(Math.abs(a.x)>.16&&Math.abs(a.x)<.39&&a.y>1.02&&a.y<1.36);
   }
  }
  v.dispose();assert.equal(root.children.length,0);
 }
});

test('The display travels with the lid and the seated camera returns to the centre aisle in both views',()=>{
 const v=createRevivalRig(T,root,camera,CRADLE,options);
 for(const aspect of [16/9,.47,1.3]){
  camera.aspect=aspect;
  for(const kind of ['rest','wake']){
   sample(v,kind==='wake'?3:.01,kind);
   const display=v.lid.getObjectByName('B03-reader');
   const p=display.getWorldPosition(world).project(camera);
   assert.ok(Math.abs(p.x)<.3&&Math.abs(p.y)<.3);
   eye.copy(camera.position);
   let cut=0,old='eyes';
   for(let i=1;i<=180;i++){
    const f=sample(v,(kind==='wake'?26.3:4.45)*i/180,kind);
    if(f.camera!==old)cut++;else assert.ok(eye.distanceTo(camera.position)<.28);
    old=f.camera;eye.copy(camera.position);
    if(f.camera==='aisle'){
     const p=v.occupant.head.getWorldPosition(world).project(camera);
     assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y))<1);
    }
    assert.ok(camera.position.y>1.26&&camera.position.y<2.58);
   }
   assert.equal(cut,kind==='wake'?2:0);
   assert.ok(camera.getWorldDirection(forward).z<-.999);
   assert.ok(camera.position.distanceTo(new T.Vector3(0,1.66,9.08))<.001);
   assert.ok(!v.occupant.root.visible);
   assert.equal(v.update(.01,null),false);assert.ok(v.lid.rotation.x<-.8);
   v.update(5,null);assert.ok(Math.abs(v.lid.rotation.x)<.001);
  }
 }
 v.dispose();
});
