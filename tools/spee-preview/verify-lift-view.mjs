import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createLiftView} from '../../src/spee/rendering/lift-view.mjs';
import {createLift,HEIGHTS,CAB,LIFT_BUTTONS} from '../../src/spee/game/lift.mjs';
import {createHubSite} from '../../src/spee/game/site.mjs';
import {batchRigid} from '../../src/spee/rendering/primitive-batch.mjs';

const world=o=>o.getWorldPosition(new T.Vector3());
test('the geometric car, case, camera, guides and four moving leaf meshes share the same elevation and aperture',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),l=createLift(null,{deck:'A'}),v=createLiftView(T,scene,createHubSite('A'),l);
 const p={x:0,z:-3.24,yaw:3,pitch:0},initialGuide=world(v.well);
 assert.equal(v.keys.length,LIFT_BUTTONS.length);
 assert.equal(v.leaves.length,4);let travel=0;
 l.push('D','A',p);
 for(let i=0;i<400;i++){
  const reached=l.step(.035,{site:'A',player:p});
  camera.position.set(p.x,1.66,p.z);
  const ride=v.update(p,camera,null,true);
  scene.updateMatrixWorld(true);
  if(ride){
   travel++;
   assert.ok(camera.position.distanceTo(new T.Vector3(p.x,l.s.y-HEIGHTS.A+1.66,p.z))<1e-8);
   assert.ok(Math.abs(world(v.bag).y+1.66-camera.position.y)<1e-8);
   assert.deepEqual(initialGuide,world(v.well));
   assert.ok(v.cabin.visible&&!v.landing.visible);
  }
  for(const {gate,fixed} of v.leaves){
   const q=fixed?l.s.landing:l.s.door;
   assert.ok(Math.abs(Math.abs(gate.position.x)-CAB.halfGate*(.5+q*q*(3-2*q)))<1e-7);
  }
  if(reached)break;
 }
 assert.equal(l.s.at,'D');assert.ok(travel>145);
 v.dispose();assert.equal(scene.children.length,0);
});
test('batching rigid pieces under rotated parents preserves their world matrices and releases instance buffers',()=>{
 const parent=new T.Group(),root=new T.Group(),nested=new T.Group();
 parent.add(root);root.add(nested);parent.position.y=15;root.rotation.y=.5;nested.rotation.z=.33;
 const g=new T.BoxGeometry(),m=new T.MeshBasicMaterial();
 for(let i=0;i<13;i++){
  const o=new T.Mesh(g,m);o.position.set(i,0,i*.7);o.scale.set(1+i,1,3);nested.add(o);
 }
 parent.updateMatrixWorld(true);
 const matrices=nested.children.map(o=>o.matrixWorld.clone()),own=[];
 assert.equal(batchRigid(T,root,o=>own.push(o)),12);parent.updateMatrixWorld(true);assert.equal(own.length,1);
 matrices.forEach((v,i)=>{
  const matrix=new T.Matrix4();own[0].getMatrixAt(i,matrix);matrix.premultiply(own[0].matrixWorld);
  assert.ok(v.elements.every((k,j)=>Math.abs(k-matrix.elements[j])<.00001));
 });
 own.forEach(o=>o.dispose());
});
