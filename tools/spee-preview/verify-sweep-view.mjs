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

import {buildHeldArms} from '../../src/spee/rendering/figures.mjs';
import {createSideTracker} from '../../src/spee/rendering/side-tracker.mjs';
import {TRACKER,trackerSidearm} from '../../src/spee/game/offhand.mjs';
import {ARMORY} from '../../src/spee/core/armory.mjs';

const vec=(h,arr)=>h.localToWorld(new T.Vector3(...arr));
const palm=(hand,i,g)=>vec(hand,[(i?-1:1)*Math.abs(g[0]),g[1],g[2]]);
const misses=(node,hand,i,g)=>palm(hand,i,g).distanceTo(vec(node,node.userData.grip));
const edge=(a,b)=>a>b?a+':'+b:b+':'+a;
function hem(g){
 const index=g.index.array,s=new Set();
 for(let i=0;i<index.length;i+=3)for(let k=0;k<3;k++){
  const id=edge(index[i+k],index[i+(k+1)%3]);
  if(s.has(id))s.delete(id);else s.add(id);
 }
 return [...new Set([...s].flatMap(k=>k.split(':').map(Number)))];
}
const pos=(m,i)=>m.localToWorld(m.getVertexPosition(i,new T.Vector3()));
function matched(m){
 const bare=m.getObjectByName('arms'),glove=m.getObjectByName('gloves'),free=hem(bare.geometry),edge=hem(glove.geometry);
 assert.equal(edge.length,156);
 const p=bare.geometry.attributes.position,q=glove.geometry.attributes.position;
 const joints=edge.map(i=>{
  const j=free.find(j=>p.getX(j)===q.getX(i)&&p.getY(j)===q.getY(i)&&p.getZ(j)===q.getZ(i));
  assert.ok(j>=0);return [i,j];
 });
 return ()=>{
  m.updateMatrixWorld(true);bare.skeleton.update();glove.skeleton.update();
  for(const [a,b] of joints)assert.ok(pos(glove,a).distanceTo(pos(bare,b))<.00005);
 };
}

for(const sex of ['male','female']){
 test('Glove and arm meet along every fingertip and cuff through grip, firing and service on the '+sex+' body',()=>{
  const worn={sex,look:options.look};
  const exposed=buildHeldArms(buildWeapon(TRACKER).userData,{sex,look:{...options.look,armor:0}});
  const size=exposed.children[0].getObjectByName('arms').geometry.index.count;
  assert.equal(exposed.children[0].getObjectByName('gloves'),undefined);
  for(const id of [TRACKER,'m41a_pulse_rifle','m240_incinerator','m56_smartgun','vp70_pistol','m4a3_service_pistol','m37a2_shotgun']){
   const w=buildWeapon(id),u=w.userData;
   const arms=buildHeldArms(u,worn),checks=arms.children.map(matched);
   for(const a of arms.children)assert.equal(a.getObjectByName('arms').geometry.index.count+a.getObjectByName('gloves').geometry.index.count,size);
   const carrier=new T.Group();carrier.add(arms,w);
   for(const t of [0,.28,.4,.49,.59,.77,1]){
    carrier.rotation.set(.35*t,Math.PI-.81*t,t*.45);
    carrier.position.set(.13,-.2,-.33);
    animateWeapon(w,t*.5,Infinity,{action:{action:'reload',weapon:id,progress:t}});
    arms.userData.smartgunService(u.serviceGrip);
    arms.userData.follow(carrier,1-t*.37,.24*t);
    carrier.updateMatrixWorld(true);checks.forEach(check=>check());
   }
  }
 });
 test('M314 left grip and open monitor in first and third person with every compatible pistol, '+sex,()=>{
  const cp=new T.PerspectiveCamera(74,1.53,.014,110),person={sex,look:options.look};
  const aux=createSideTracker(T,cp,person);
  for(const p of ARMORY.filter(trackerSidearm)){
   const h=buildHuman({...person,outfit:'marine',weapon:p.id,receiver:true});
   const g=h.fit.grip;
   for(const k of [0,.25,.5,.75,1])for(const crouch of [false,true]){
    const presentation={id:p.id,aux:TRACKER,reach:k};
    const receiver=aux.move(true,presentation,.3,.2);
    animateHuman(h,.05,{aim:1,pitch:crouch?-.51:.49,crouch,shotAge:.01,weaponHandling:{receiver}});
    h.root.updateMatrixWorld(true);
    assert.ok(misses(receiver.reader,h.arms[1].hand,1,g)<.001,p.name+' left');
    assert.ok(misses(h.weapon,h.arms[0].hand,0,g)<.001,p.name+' right');
    const {reader}=aux.move(false,presentation,.3,.2);
    cp.updateMatrixWorld(true);
    const hand=aux.root.children[0].children[1].getObjectByName('handL');
    assert.ok(misses(reader,hand,1,g)<.001,p.name+' FP');
    if(k===1){
     const u=reader.userData.screen;
     for(const fov of [60,74,95])for(const aspect of [320/844,390/844,1,1.53,1.78]){
      cp.fov=fov;cp.aspect=aspect;cp.updateProjectionMatrix();aux.move(false,presentation,0,0);cp.updateMatrixWorld(true);
      for(const s of [-1,1])for(const t of [-1,1]){
       const a=vec(reader,[u.position[0]+s*u.width/2,u.position[1]+t*u.height/2,u.position[2]]).project(cp);
       assert.ok(a.x>-.98&&a.x<0&&a.y<0&&a.y>-.95,'screen '+aspect+' '+a.toArray());
      }
     }
    }
   }
  }
  assert.equal(aux.move(false,{},0,0),null);
  assert.equal(aux.root.visible,false);
  aux.dispose();assert.equal(cp.children.length,0);
 });
}
