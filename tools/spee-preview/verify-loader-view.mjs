import {test} from 'node:test';
import assert from 'node:assert/strict';
import {P5000} from '../../src/spee/core/motor-pool.mjs';
import {createPatrol} from '../../src/spee/game/patrol.mjs';
import {loaderYardView} from '../../src/spee/rendering/loader-yard-view.mjs';
import {buildMotor} from '../../src/spee/rendering/motor-forms.mjs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {readFileSync} from 'node:fs';
import {buildLoader,loadMachines,initFigures,animateLoader} from '../../src/spee/rendering/figures.mjs';
initFigures(T);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
await loadMachines(T,{urls:{p5000:'p5000'},parse});
const g=buildLoader(),left=g.getObjectByName('arm_l');

import {createLoaderMechanism} from '../../src/spee/rendering/loader-mechanics.mjs';
import {makeYardSet} from '../../src/spee/rendering/motor-forms.mjs';
import {createLoaderArms} from '../../src/spee/game/loader-arms.mjs';
const eps=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b);
const data=m=>m.children.map(q=>[q.geometry.uuid,q.geometry.index.count,q.material.color.getHex()]);
const rest=data(left);
test('The split keeps every source triangle, rest pivot, original material and instance intact',()=>{
 for(const paint of ['issue','port','polar','silo']){
  const K=makeYardSet(T),root=buildLoader(),arms=createLoaderArms({fit:{paint}});
  const rig=createLoaderMechanism(K,root,arms);
  for(const a of rig.linkage){
   assert.ok(a.indexCount>10000);assert.equal(a.indexCount,a.splitCount);
   assert.ok(a.top.children.length>=3&&a.bottom.children.length>=3);
   eps(a.arm.position.y,left.position.y);
  }
  assert.deepEqual(rest,data(left));assert.deepEqual(rest,data(buildLoader().getObjectByName('arm_l')));
  root.traverse(o=>{if(o.geometry){
   assert.ok(Array.from(o.geometry.attributes.position.array).every(Number.isFinite));
   assert.ok(o.geometry.attributes.normal?.array.every(Number.isFinite)??true);
  }});
  K.drop();
 }
});
test('Both sets of rendered teeth match physical opening and load centres throughout lift, gait, closure and combat',()=>{
 const K=makeYardSet(T),root=buildLoader(),arms=createLoaderArms({fit:{pump:'torque',guard:'apron',light:'spot'}});
 const rig=createLoaderMechanism(K,root,arms);
 const user=[{closeL:true,liftL:.5,liftR:-.78},{closeR:true,liftL:1,liftR:-1},{openL:true,liftR:1},{openR:true},{hitL:true},{hitR:true},{shove:true}];
 let i=0;
 for(const command of user)for(let n=0;n<28;n++){
  const t=++i*.04;
  arms.step(.04,command);animateLoader(root,.04,{speed:2.6,velocity:[0,1]});rig.update(t);root.updateMatrixWorld(true);
  for(const a of rig.linkage){
   const b=new T.Box3().setFromObject(a.bottom,true),u=new T.Box3().setFromObject(a.top,true);
   const v=a.grip.getWorldPosition(new T.Vector3()),p=arms.pose(a.side);
   eps(u.min.y-b.max.y,p.gap,.00015);eps((u.min.y+b.max.y)/2,p.y,.00015);
   eps(v.y,p.y);eps(v.x,p.x);eps(v.z,p.z);
   assert.ok(b.max.y<u.min.y);
  }
 }
 K.drop();
});

test('The crane hand follows the physical pallet, and the optional nozzle, projectors and guard remain on this serial',()=>{
 const K=makeYardSet(T),scene=new T.Scene(),fit={light:'spot',sensor:'sentry-eye',tool:'jet',guard:'mesh',pump:'torque'};
 const p=createPatrol({id:P5000.id,trial:true,worksite:true,loaderFit:fit}),Y=p.loader;
 const m=buildMotor(K,P5000,Y.arms),yard=loaderYardView(K,scene,Y);scene.add(m.root);
 p.command('board');const dt=.04;
 const advance=(n,i)=>{for(let k=0;k<n;k++){
  p.step(dt,i);m.update(p.s.main,dt,p.s.time);yard.update(p.s.time);scene.updateMatrixWorld(true);
  for(const a of m.parts.linkage.linkage){
   const h=Y.arms.s[a.side];if(!h.locked)continue;
   const payload=yard.root.getObjectByName('pallet-'+h.job.id);
   const v=a.grip.getWorldPosition(new T.Vector3()),t=payload.getObjectByName('handle').getWorldPosition(new T.Vector3());
   assert.ok(v.distanceTo(t)<.005);
  }
 }};
 advance(53);advance(1,{closeL:true,closeR:true});advance(36);assert.equal(Y.arms.mass(),650);
 advance(10,{liftL:1,liftR:1});advance(18,{forward:1});advance(9,{side:.62,forward:.45});
 assert.ok(p.s.main.z>.35);
 const muzzle=m.root.getObjectByName('hot-nozzle').getWorldPosition(new T.Vector3());
 const q=m.root.worldToLocal(muzzle);eps(q.x,-.89);eps(q.z,.938);
 const bare=buildMotor(K,P5000,createLoaderArms());assert.ok(!bare.root.getObjectByName('hot-nozzle'));
 K.drop();
});
