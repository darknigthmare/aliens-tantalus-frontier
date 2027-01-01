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

import {createSlings} from '../../src/spee/rendering/slings.mjs';
import {createUscmArsenalLoadout} from '../../src/spee/core/arsenal-1to1.mjs';
import {TRACKER} from '../../src/spee/game/offhand.mjs';
import {ARMORY} from '../../src/spee/core/armory.mjs';
import {transferAt} from '../../src/spee/game/handling.mjs';

const m41='m41a_pulse_rifle',pistol='m4a3_service_pistol',tank='m240_incinerator',smart='m56_smartgun';
const angle=(a,b)=>a.getWorldQuaternion(new T.Quaternion()).normalize().angleTo(b.getWorldQuaternion(new T.Quaternion()).normalize());
const gap=(a,b)=>a.getWorldPosition(new T.Vector3()).distanceTo(b.getWorldPosition(new T.Vector3()));
for(const sex of ['male','female'])test('Back and thigh sockets meet the last held pose on the '+sex+' skeleton',()=>{
 const arsenal=createUscmArsenalLoadout();
 arsenal.install(m41,'rail-light',{trial:true});arsenal.equipWeapon(smart);
 const op={arsenal,mission:{},armed:true,allowed:arsenal.state.carriedWeapons};
 const slings=createSlings(T,op,()=> 'issue');
 for(const id of [m41,pistol,tank,smart,TRACKER]){
  if(id!==TRACKER)arsenal.equipWeapon(id);
  const h=buildHuman({sex,skin:1,hair:0,look:options.look,weapon:id,parts:arsenal.service(id)?.parts});
  for(const speed of [0,2.1,4.6]){
   for(const crouch of [false,true]){
    animateHuman(h,.05,{speed,crouch,pitch:-.42});
    slings.update(h,{id,stow:1,down:1},2,speed);
    h.root.updateMatrixWorld(true);
    const saved=[...slings.holders.values()].find(m=>m.id===id);
    assert.ok(saved,id);const other=saved.mesh;
    assert.ok(!other.visible);
    assert.ok(gap(other,h.weapon)<1e-5,id);
    assert.ok(angle(other,h.weapon)<1e-5,id);
    assert.equal(other.scale.x,h.weapon.scale.x);
    assert.equal(h.root.getObjectsByProperty('name','secured-'+id).length,1);
    if(id===m41)assert.equal(other.getObjectByName('socket-side_rail').userData.module,'rail-light');
   }
  }
  h.hms?.dispose();
 }
 slings.dispose();assert.equal(slings.holders.size,0);
});

test('A discarded container falls free and a retained one stays in the hand until the pocket',()=>{
 for(const id of [m41,tank,pistol,ARMORY.find(p=>p.feed==='cell').id]){
  const w=buildWeapon(id),container=w.getObjectByName(w.userData.container);
  const original=container.position.clone(),q=container.quaternion.clone();
  for(const drop of [true,false]){
   let lowest=0;
   for(let i=0;i<=100;i++){
    const t=i*.01,action={weapon:id,action:'reload',progress:t,drop,
     retained:!drop&&t>=.31&&t<.71?{id:2,rounds:3}:null,incoming:{id:5,rounds:7}};
    const absent=t>=.31&&t<.71;
    animateWeapon(w,Infinity,Infinity,{action,absent});
    lowest=Math.max(lowest,original.y-container.position.y);
    assert.equal(container.visible,transferAt(action,absent)!=='empty');
    if(i===41){assert.equal(container.visible,!drop);assert.equal(container.userData.number,drop?null:2);}
    if(i===54){assert.ok(container.visible);assert.equal(container.userData.number,5);}
    if(i===91){assert.ok(container.visible);assert.equal(container.userData.placement,'mounted');}
    assert.ok(w.userData.serviceGrip.every(Number.isFinite));
   }
   assert.ok(lowest>.3);assert.ok(original.distanceTo(container.position)<1e-6);
   assert.ok(q.angleTo(container.quaternion)<1e-6);
  }
  animateWeapon(w,0,Infinity,{action:{action:'check',progress:.55},absent:true});
  assert.equal(container.visible,false);assert.ok(original.distanceTo(container.position)<1e-6);
 }
});

import {buildHeldArms} from '../../src/spee/rendering/figures.mjs';
import {viewHandling} from '../../src/spee/rendering/weapon-parts.mjs';
import {armProfile} from '../../src/spee/core/armory.mjs';

function actionPose(w,arms,root,action,progress){
 const u=w.userData,op={action,progress,weapon:w.name};
 root.position.set(.17,-.2,-.4);root.rotation.set(0,Math.PI+.035,0);
 viewHandling(root,op,{profile:armProfile(w.name),hip:u.hip,pistol:u.pistol});
 animateWeapon(w,Infinity,Infinity,{action:op});
 arms.userData.smartgunService(u.serviceGrip);
 arms.userData.follow(root,Math.min(1,progress*6,(1-progress)*6));
 root.updateMatrixWorld(true);
 arms.traverse(m=>m.skeleton?.update());
}
for(const sex of ['male','female'])test('The actual LED is readable at the ammunition check on the '+sex+' body',()=>{
 const w=buildWeapon(m41),root=new T.Group(),arms=buildHeldArms(w.userData,{look:options.look,sex});
 const face=w.getObjectByName('left-counter');
 root.add(w,arms);
 for(const t of [.29,.42,.55,.69]){
  actionPose(w,arms,root,'check',t);
  const normal=face.getWorldDirection(new T.Vector3());
  for(const x of [-.018,0,.018])for(const y of [-.008,0,.008]){
   // Sample the surface of the live display, just outside the red insert.
   const point=face.localToWorld(new T.Vector3(x,y,.0046));
   assert.ok(normal.dot(point.clone().normalize())<-.66);
   const screen=point.clone().project(new T.PerspectiveCamera(60,1,.01,2));
   assert.ok(Math.max(Math.abs(screen.x),Math.abs(screen.y))<.8);
   const ray=new T.Raycaster(new T.Vector3(),point.clone().normalize(),.014,point.length()-.001);
   const blockers=ray.intersectObject(root,true).filter(r=>r.object.visible);
   assert.equal(blockers.length,0,blockers[0]?.object.name);
  }
 }
});

test('Grip, check, inspection, ready and service stay attached to the right palm',()=>{
 for(const id of [m41,tank,'vp70_pistol',pistol,'m37a2_shotgun',smart])for(const sex of ['male','female']){
  const w=buildWeapon(id),u=w.userData,root=new T.Group(),arms=buildHeldArms(u,{look:options.look,sex});
  const hand=arms.children[0].getObjectByName('handR'),h=buildHuman({sex,skin:1,hair:0,look:options.look,weapon:null});
  const g=h.fit.grip,at=new T.Vector3(Math.abs(g[0]),g[1],g[2]);
  const drum=w.getObjectByName('drum'),rest=drum?.position.clone();
  const finger=arms.children[0].getObjectByName('arms'),j=finger.skeleton.bones.indexOf(hand);
  const {skinIndex,skinWeight,position}=finger.geometry.attributes;
  const seen=[];
  root.add(w,arms);
  for(const action of ['check','inspect','reload']){
   let previous=null;
   for(let i=0;i<=40;i++){
    const t=i/40;
    actionPose(w,arms,root,action,t);
    const palm=hand.localToWorld(at.clone());
    const centre=w.localToWorld(new T.Vector3(...u.grip));
    assert.ok(centre.distanceTo(palm)<.001,id+' '+action+' '+t);
    if(id===smart&&action==='check'){
     assert.equal(drum.visible,true);assert.ok(rest.distanceTo(drum.position)<1e-8);
     if(i===20)assert.ok(u.serviceGrip[2]<.49);
    }
    const l=arms.children[1].getObjectByName('handL').getWorldQuaternion(new T.Quaternion());
    if(previous&&id!==smart)assert.ok(l.angleTo(previous)<1.02,id+' '+action+' '+t);
    previous=l;
    if(id!==smart&&i===20){
     let count=0;
     for(let v=0;v<position.count;v++){
      if(skinIndex.getX(v)!==j||skinWeight.getX(v)!==1)continue;
      const p=finger.getVertexPosition(v,new T.Vector3()).applyMatrix4(finger.matrixWorld);
      const local=w.worldToLocal(p);
      if(seen[v])assert.ok(seen[v].distanceTo(local)<.00025,id);
      else seen[v]=local;
      count++;
     }
     assert.ok(count>200);
    }
   }
  }
 }
});
