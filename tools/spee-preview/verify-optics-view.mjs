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
await loadMachines(T,{urls:Object.fromEntries(['m56_smartgun','m56_harness','m41a_pulse_rifle','m240_incinerator','m4a3_service_pistol','vp70_pistol','m314_motion_tracker','m37a2_shotgun'].map(id=>[id,id])),parse});

await loadHumans(T,{urls:{male:'human-male',female:'human-female'},parse,image:async()=>new T.Texture()});
const options={profile:{body:'m'},look:{top:'camo',legs:'camo',armor:0x5b6049,rolled:true,camo:'olive',boots:0x1b1a18}};
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*9})},{get:(o,k)=>o[k]??noop});
 return {getContext:()=>ctx};
}};

import {buildHuman,animateHuman,buildWeapon,animateWeapon} from '../../src/spee/rendering/figures.mjs';
import {ARMORY,ACCESSORIES,canFit,modifiers} from '../../src/spee/core/armory.mjs';
import {opticSpec} from '../../src/spee/game/weapon-optics.mjs';
import {createWeaponGlass} from '../../src/spee/rendering/weapon-glass.mjs';
const cam=new T.PerspectiveCamera(60,1.53,.03,110);
const view=createWeaponGlass(T,cam);
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1),cam.near,5);
const visible=obj=>{for(let q=obj;q;q=q.parent)if(!q.visible)return false;return true;};
const equipped=(p,id)=>{
 const parts={optic:id},mods=modifiers(parts),d=opticSpec(p.id,id,mods,true);
 if(!d||d.tube)return null;
 const w=buildWeapon(p.id,'issue',parts),held=new T.Group();
 held.add(w);held.rotation.set(.013,Math.PI+.007,.006);held.position.set(.007,-w.userData.top,-.4);
 view.align(held,w,d,1);
 held.updateMatrixWorld(true);
 return {w,d,held,hits:ray.intersectObject(w,true).filter(q=>visible(q.object))};
};

test('The aim ray clears the rear post, front post, drum, offset glass and receiver for every open sight',()=>{
 let mounts=0,offsets=0;
 for(const part of ACCESSORIES.filter(q=>q.slot==='optic'))for(const p of ARMORY)if(canFit(p.id,{},part.id).ok){
  const a=equipped(p,part.id);if(!a)continue;
  mounts++;assert.equal(a.hits.length,0,p.id+' / '+part.id);
  if(a.d.offset){
   offsets++;
   const pivot=new T.Vector3(...a.w.userData.offsetSight).applyMatrix4(a.w.matrixWorld);
   assert.ok(Math.hypot(pivot.x,pivot.y)<1e-6);
  }
  a.w.userData.dispose?.();
 }
 assert.ok(mounts>=1000&&offsets>100);
});
test('Only a raised lens owns the reticle. The glass covers its camera in both orientations and releases its material on exit',()=>{
 const op={light:{charge:100},glassReading:{range:17.2,tracks:[{x:0,y:0,z:-5,distance:5}]}};
 const p='m42a_scope_rifle',id='afe-sargodha',q=opticSpec(p,id,modifiers({optic:id}));
 for(const ratio of [.53,.65,1,1.66,2.1])for(const fov of [12,26,63]){
  cam.aspect=ratio;cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  view.update(q,1,op,40);assert.ok(view.active);assert.equal(view.power,q.zoom);
  for(const name of ['optic-glass','optic-reading']){
   const glass=cam.getObjectByName(name);assert.ok(glass.visible);
   const p=glass.localToWorld(new T.Vector3(.5,.5,0)).project(cam);
   assert.ok(Math.abs(1-p.x)<1e-6&&Math.abs(1-p.y)<1e-6);
   const scale=glass.material.map.repeat;
   assert.ok(Math.abs(scale.x/scale.y-ratio)<1e-6);
  }
  view.update(null,0,op,41);assert.equal(view.active,false);assert.equal(view.power,1);
  assert.ok(cam.children.every(n=>!n.visible));
 }
 let disposed=0;
 for(const node of cam.children)for(const obj of [node.geometry,node.material,node.material.map])obj.addEventListener('dispose',()=>disposed++);
 view.dispose();assert.equal(cam.children.length,0);assert.equal(disposed,6);
});
