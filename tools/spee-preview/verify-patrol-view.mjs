import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines} from '../../src/spee/rendering/figures.mjs';
import {machineReady} from '../../src/spee/rendering/machine-models.mjs';
import {dropshipCockpitFrame} from '../../src/spee/rendering/dropship-flight-view.mjs';
import {createDropshipCargoView,deckSurface} from '../../src/spee/rendering/dropship-cargo-view.mjs';
import {makeYardSet,buildMotor} from '../../src/spee/rendering/motor-forms.mjs';
import {instrumentData} from '../../src/spee/rendering/patrol-instruments.mjs';
import {MOTORS,M577,UD4L} from '../../src/spee/core/motor-pool.mjs';
import {HULLS} from '../../src/spee/game/shipyard.mjs';
import {createPatrol} from '../../src/spee/game/patrol.mjs';
import {createCraft} from '../../src/spee/game/patrol-motion.mjs';

const list=[...MOTORS,...HULLS],loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const ids=['ud4l','ud4l_cockpit','ud4l_hold','m577','p5000','uscss_nostromo','uss_sulaco','derelict_hull'];
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
initFigures(T);
function checkAll(){
 const K=makeYardSet(T);
 for(const q of list){
  const o=buildMotor(K,q),v=createCraft(q,{x:0,y:0,z:0});
  Object.assign(v,{speed:8,steer:.3,on:true,gun:.3,gear:.4,door:.7,flaps:.5,rotor:3});
  o.update(v,.032,5);const size=new T.Box3().setFromObject(o.root).getSize(new T.Vector3()).toArray();
  assert.ok(size.every(axis=>Number.isFinite(axis)&&axis>.29),q.id);
  assert.ok(Math.max(...size)<2*Math.max(...q.size),q.id);
  if(o.parts.wheels.length){
   assert.notEqual(o.parts.wheels[0].o.rotation.x,0);assert.ok(o.parts.wheels.some(w=>w.front&&w.ax.rotation.y!==0));
  }
  o.root.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite),n.name||q.name));
 }
 K.drop();assert.equal(K.own.size,0);
}
test('all 357 presentations have a nondegenerate temporary model even before streamed meshes arrive',checkAll);
test('project models supplied with the game use their original pivots',async()=>{
 await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(k=>[k,k]))});
 assert.ok(ids.every(machineReady));checkAll();
 const sim=createPatrol(),seat=sim.deck.cabs.main.seats[0],eye=dropshipCockpitFrame().eye;
 assert.ok(Math.hypot(seat.x-eye[0],seat.y-eye[1],seat.z-eye[2])<.00001);
});
test('four tyre patches remain supported across both ramps and all instrument readings follow their sources',()=>{
 const K=makeYardSet(T),g=new T.Group(),dropship=buildMotor(K,UD4L).root,apc=buildMotor(K,M577).root;g.add(apc,dropship);
 const v=createDropshipCargoView(T,{dropship,apc}),sim=createPatrol();
 let calls=0;
 sim.attachSupports((q,ground)=>{calls++;return v.supportCheck(q,ground);});
 const run=t=>{for(let i=0;i<Math.round(t*10);i++){
  sim.step(.1);
  const c=sim.cargo.state;assert.equal(c.blocked,null,c.phase+' '+c.progress);
  const a=instrumentData(sim);assert.equal(a.gear,sim.s.main.gear);
  assert.equal(a.fuel,sim.s.main.fuel);assert.equal(a.hold,c.phase);assert.equal(a.clamped,c.locked);
  v.update({...c,world:sim.s.apc});
  assert.equal(apc.parent===dropship,c.locked);
 }};
 sim.command('cargo');sim.command('board');run(25);assert.equal(sim.cargo.state.phase,'secured');
 sim.command('go');run(45);sim.command('cargo');run(21);assert.equal(sim.cargo.state.phase,'deployed');
 sim.command('cargo');run(23);sim.command('return');run(50);sim.command('cargo');run(27);
 assert.equal(sim.cargo.state.phase,'parked');assert.ok(calls>900);
 v.dispose();K.drop();
});

test('ramp acceleration agrees with double-sided Three.js raycasts at tilted, yawed and lifted poses',()=>{
 const K=makeYardSet(T),mount=buildMotor(K,UD4L).root;
 const root=mount.userData.ramp.clone(true),frame=new T.Group();frame.add(root);
 const plain=new T.MeshBasicMaterial({side:T.DoubleSide});
 root.traverse(o=>{if(o.isMesh)o.material=plain;});
 const deck=deckSurface(T,root),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),point=new T.Vector3();
 let hits=0,misses=0;
 for(const f of [0,.28,.59,1]){
  frame.position.set(f*19-9,780*f,f*102-21);frame.rotation.set(-f*.14,f*2.7,.18*f,'YXZ');
  root.position.y=.41+1.69*f;root.rotation.x=-.06729*f;
  frame.updateMatrixWorld(true);deck.pose();
  for(let i=0;i<96;i++){
   point.set(((i*19.17)%4.8)-2.4,0,((i*3.13)%11)-5.5).applyMatrix4(root.matrixWorld);point.y+=5;
   ray.set(point,down);
   const upper=ray.intersectObject(root,true)[0]?.point.y;
   const fast=deck.cast(point.x,point.y,point.z);
   if(upper===undefined){misses++;assert.equal(fast,undefined);}
   else{hits++;assert.ok(Math.abs(upper-fast)<1e-6,[upper,fast].join(' '));}
  }
 }
 assert.ok(hits>125&&misses>50);plain.dispose();K.drop();
});
