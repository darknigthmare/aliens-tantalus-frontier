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
import {createGroundArmView} from '../../src/spee/rendering/ground-arm-view.mjs';
import {ARMORY} from '../../src/spee/core/armory.mjs';
import {loanGun} from '../../src/spee/game/firing-range.mjs';
import {setArmWear} from '../../src/spee/rendering/figures.mjs';
const m='m41a_pulse_rifle';
function testBed(gun,grade=0){
 const op={arsenal:gun,player:{x:1,y:0,z:0},time:0,site:{ground:(x,z)=>grade*(x+.72*z)}};
 const set=new Map(),paint=id=>gun.service(id).finish,actor=(id,f)=>{
  if(!set.has(id))set.set(id,f());
  const a=set.get(id);
  a.seen=true;
  return a;
 };
 const view=createGroundArmView(T,{actor,op,finishFor:paint,wear:setArmWear});
 function frame(t){
  op.time=t;for(const value of set.values())value.seen=false;
  view.update();
  return [...set.values()].find(a=>a.seen);
 }
 const point={x:1,y:op.site.ground(1,1),z:1,yaw:.362,time:0};
 return {op,view,point,frame};
}
function clearance(root,site){
 let min=Infinity;
 const v=new T.Vector3();
 root.updateMatrixWorld(true);
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  const p=o.geometry.getAttribute('position');
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   min=Math.min(min,v.y-site.ground(v.x,v.z));
  }
 });
 return min;
}

test('Each dropped weapon rests on its visible geometry, including the combination with its second barrel removed',()=>{
 for(const grade of [0,.28])for(const {id} of ARMORY){
  const g=loanGun(id,null,{crossover:true}),{op,frame,point}=testBed(g,grade);
  const item=g.dropWeapon(point);
  assert.ok(item,id);
  const a=frame(.97);
  const min=clearance(a.root,op.site);
  assert.ok(min>=.0039&&min<=.0041,id+' clearance '+min+' m at grade '+grade);
  assert.equal(a.root.userData.serial,item.id);
  assert.equal(a.root.userData.weapon,id);
  assert.equal(a.root.userData.rounds,g.rounds(id));
  a.weapon.userData.dispose?.();
 }
});
test('Release matches the last camera pose, falls under gravity, then bounces before being recoverable from the same ledger',()=>{
 const g=loanGun(m,{parts:{side_rail:'rail-light',stock:'stock-recoil'}});
 const {op,view,frame,point}=testBed(g),w=buildWeapon(m,'issue',g.service(m).parts);
 const carrier=new T.Group();carrier.add(w);
 carrier.position.set(.03,1.3,-.25);carrier.rotation.set(.1,.34,-.14);carrier.updateMatrixWorld(true);
 const item=g.dropWeapon(point);view.release(item,w);
 const snap=JSON.stringify(g.checkpoint());
 const a=frame(0),start=a.root.position.clone();
 a.root.updateMatrixWorld(true);
 assert.ok(start.y>1.18&&start.y<1.6);
 assert.ok(a.weapon.matrixWorld.elements.every((n,i)=>Math.abs(n-w.matrixWorld.elements[i])<1e-6));
 const expected=.5*9.81*.12**2;
 assert.ok(Math.abs(frame(.12).root.position.y-start.y+expected)<1e-6);
 const rest=point.y+a.floor+.004,duration=Math.sqrt(2*(start.y-rest)/9.81);
 assert.ok(Math.abs(frame(duration+.067).root.position.y-rest-.022)<1e-6);
 assert.ok(Math.abs(frame(duration+.3).root.position.y-rest)<1e-6);
 op.player.x+=50;assert.equal(frame(1.3),undefined);
 op.player.x-=50;assert.equal(frame(1.4),a);assert.equal(JSON.stringify(g.checkpoint()),snap);
 assert.ok(g.recoverWeapon(m));assert.equal(frame(1.5),undefined);
});
