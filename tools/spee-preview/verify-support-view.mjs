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
import {createBeltSupport} from '../../src/spee/rendering/smartgun-support.mjs';
import {ARMORY} from '../../src/spee/core/armory.mjs';
import {buildHeldArms} from '../../src/spee/rendering/figures.mjs';
const types=ARMORY.filter(q=>q.smart);
const point=(mesh,xyz=[0,0,0])=>new T.Vector3(...xyz).applyMatrix4(mesh.matrixWorld);
const mount=(w,r)=>point(r.fore,[0,.098,.287]).distanceTo(point(w,w.userData.mount));
const elbow=r=>point(r.up,[0,0,.287]).distanceTo(point(r.fore));
const palm=(hand,i,g)=>point(hand,[(i?-1:1)*Math.abs(g[0]),g[1],g[2]]);
const handDist=(hand,i,g,w)=>palm(hand,i,g).distanceTo(point(w,i?w.userData.fore:w.userData.grip??[0,-.045,-.005]));
function contact(w,r,hand,g,id){
 assert.ok(mount(w,r)<1e-5,id+' offset spigot');
 assert.ok(elbow(r)<1e-5,id+' elbow pin');
 for(const i of [0,1]){
  const d=handDist(hand(i),i,g,w);
  assert.ok(d<.001,id+' palm '+i+' misses grip by '+d+' m');
 }
}
test('Both hands stay on the grips through every smartgun stop, pitch and crouch, with the original harness dimensions',()=>{
 assert.equal(types.length,9);
 let count=0;
 for(const sex of ['male','female'])for(const {id} of types){
  const h=buildHuman({weapon:id,sex,armor:1,look:options.look,seed:0}),w=h.weapon,r=h.rig;
  assert.ok(r,id);
  for(const speed of [0,5])for(const crouch of [false,true])for(const pitch of [-.9,0,.9])
   for(let n=0;n<21;n++){
    const fold=n/20,arm={fold,pitch:.014,side:-.016};
    animateHuman(h,.03,{speed,pitch,weaponPitch:pitch,weaponYaw:.09,aim:1-fold,crouch,weaponHandling:{arm}});
    h.root.updateMatrixWorld(true);
    assert.ok(point(r.plate,[0,0,.016]).distanceTo(point(r.up))<1e-6,id+' base');
    contact(w,r,i=>h.arms[i].hand,h.fit.grip,id);
    for(const l of h.arms){
     assert.ok(Math.abs(l.a.position.distanceTo(l.b.position)-l.la)<1e-6);
     assert.ok(Math.abs(l.b.position.distanceTo(l.end)-l.lb)<1e-6);
     assert.ok(Math.abs(1-l.b.quaternion.length())<1e-6);
    }
    const dir=new T.Vector3(0,0,1).transformDirection(w.matrixWorld);
    if(n===0)assert.ok(Math.abs(dir.y-Math.sin(pitch))<1e-6);
    if(n===20)assert.ok(dir.x>.8&&dir.z<.55&&Math.abs(dir.y)<.2,id+' not across the abdomen');
    count++;
   }
 }
 assert.equal(count,4536);
});
test('First person hands and both links stay attached during a forced transition from ADS to the resting position',()=>{
 for(const sex of ['male','female']){
  const g=buildHuman({weapon:null,look:options.look,sex}).fit.grip;
  for(const {id} of types){
   const held=new T.Group(),w=buildWeapon(id),arms=buildHeldArms(w.userData,{look:options.look,sex});
   const rig=createBeltSupport(T,held,w.userData);assert.ok(rig);
   held.add(w,arms);
   const left=arms.children[1].getObjectByName('handL'),right=arms.children[0].getObjectByName('handR');
   for(let n=0;n<21;n++)for(const a of [0,.5,1]){
    const fold=n/20,arm={fold,pitch:.014,side:-.016};
    held.position.set(.25*(1-a),-.27+a*.07,-.4);held.rotation.set(0,Math.PI+.02*(1-a),0);
    rig.pose(arm,null,a,false);arms.userData.follow(held,.85);held.updateMatrixWorld(true);
    contact(w,rig,i=>i?left:right,g,id);
    if(n===20)assert.ok(point(w,w.userData.muzzle).x<-.25,id+' folded barrel');
    if(n===0&&a===1)assert.ok(Math.abs(point(w,w.userData.muzzle).x)<.02,id+' extended barrel');
   }
  }
 }
});
