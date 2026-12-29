import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines} from '../../src/spee/rendering/figures.mjs';
import {machineParts} from '../../src/spee/rendering/machine-models.mjs';
import {createApproach,approachLandingPoint} from '../../src/spee/game/approach.mjs';
import {SURFACE_LANDING} from '../../src/spee/game/site.mjs';
import {createDropshipFlightView,dropshipCockpitFrame,disposeApproachGeometry} from '../../src/spee/rendering/dropship-flight-view.mjs';
import {buildCockpit} from '../../src/spee/rendering/approach-view.mjs';
initFigures(T);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
await loadMachines(T,{urls:{ud4l:'ud4l',ud4l_hold:'ud4l_hold',ud4l_cockpit:'ud4l_cockpit'},parse:async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}});
const near=(a,b)=>assert.ok(a.distanceTo(b)<1e-6,`${a.toArray()} differs from ${b.toArray()}`);
const fixture=()=>{const scene=new T.Scene(),camera=new T.PerspectiveCamera(74,1.5,.05,2500),cockpit=buildCockpit(T);scene.add(camera);camera.add(cockpit);const landing={x:12,y:2.5,z:-64},view=createDropshipFlightView(T,scene,camera,cockpit,landing);return {scene,camera,cockpit,landing,view};};

test('descent and mission exterior use the same terrain anchor, including open indoor arrivals and the Sulaco hangar',()=>{
 const ground=(x,z)=>1+x*.02+z*.01;
 for(const site of [{env:'surface',rooms:[],ground},{env:'industrial',rooms:[{x:20,z:30}],ground},{env:'ship',ship:{x:11,z:18.5,full:true},rooms:[],ground}]){const p=approachLandingPoint(site);assert.equal(p.y,ground(p.x,p.z));if(site.ship)assert.deepEqual([p.x,p.z],[11,18.5]);else if(site.env==='surface')assert.deepEqual([p.x,p.z],[SURFACE_LANDING.x,SURFACE_LANDING.z]);else assert.deepEqual([p.x,p.z],[20,16.5]);}
});
test('cockpit frame keeps human-scale source geometry and attaches the source eye to the camera',()=>{
 const frame=dropshipCockpitFrame(),source=machineParts('ud4l').find(p=>p.name==='cockpit_frame');if(source){assert.deepEqual(frame.eye,source.pos.toArray());assert.deepEqual(frame.scale,source.meta.cockpitScale);assert.deepEqual(frame.sourceEye,source.meta.cockpitSourceEye);}
 assert.ok(source,'shipped airframe has an explicit cockpit marker');const shift=machineParts('ud4l').find(p=>p.name==='hull').meta.cargo.cockpitTranslation;near(new T.Vector3(...frame.eye),new T.Vector3(...frame.sourceEye).add(new T.Vector3(...shift)));const f=fixture(),body=f.cockpit.getObjectByName('ud4l_cockpit');assert.ok(body);assert.ok(f.view.root.getObjectByName('ud4l_hold'),'the shared-frame hold is present in the actual flying exterior');near(body.scale,new T.Vector3(...frame.scale));f.cockpit.updateMatrixWorld(true);near(body.localToWorld(new T.Vector3(...frame.sourceEye)),f.camera.position);f.view.dispose();
});
test('actual approach moves the shipped craft, lowers its gear, holds the platform closed and reaches its accepted terrain pose',()=>{
 const f=fixture(),sim=createApproach({seed:2179,wind:.25});sim.setAuto();const {root}=f.view;assert.equal(root.userData.gearDown,0);assert.equal(root.userData.landed,0);let high=false,low=false;
 while(!sim.state.done){sim.step(1/30);f.view.update(1/30,sim.state,{third:true});if(sim.state.range>250){high=true;assert.ok(root.userData.gearDown<.001);assert.ok(Math.abs(root.position.y-f.landing.y-sim.state.range)<1e-6,'HUD altitude and exterior metres agree');}if(sim.state.range<40){low=true;assert.ok(root.userData.gearDown>.95);}assert.equal(f.cockpit.visible,false);assert.equal(root.visible,true);if(!sim.state.done)assert.equal(root.userData.landed,0);root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));}
 assert.ok(high&&low);assert.equal(sim.state.result.quality,'clean');for(let i=0;i<60;i++)f.view.update(1/30,sim.state,{third:true});assert.ok(root.userData.landed>.99,'accepted touchdown lowers the cargo platform');near(root.position,new T.Vector3(f.landing.x-sim.state.x,f.landing.y,f.landing.z));near(root.scale,new T.Vector3(1,1,1));f.view.dispose();assert.equal(root.parent,null);
});
test('native view setting can switch cameras without changing the accepted pose or advancing the simulation',()=>{
 const f=fixture(),s={mode:'descent',range:80,x:2,y:0,vx:3},before=structuredClone(s);f.view.update(.05,s,{third:true});const pose=f.view.root.matrixWorld.clone();f.view.update(0,s,{third:false});assert.deepEqual(s,before);assert.ok(f.view.root.matrixWorld.equals(pose));assert.equal(f.view.root.visible,false);assert.equal(f.cockpit.visible,true);near(f.camera.position,new T.Vector3(...f.view.frame.eye).applyMatrix4(f.view.root.matrixWorld));const direction=f.camera.getWorldDirection(new T.Vector3()),bore=new T.Vector3(0,0,1).transformDirection(f.view.root.matrixWorld);near(direction,bore);f.view.dispose();
});
test('docking headlamp follows the airframe and stays visible in both cameras, then leaves with the flight view',()=>{
 const f=fixture(),lamp=new T.SpotLight(0xffffff,900,130,.34,.6,1.6),eye=f.view.frame.eye;f.view.lightFrame.add(lamp,lamp.target);lamp.position.set(...eye);lamp.target.position.set(eye[0],eye[1],eye[2]+10);
 for(const third of [false,true]){
  f.view.update(.05,{mode:'dock',range:third?30:80,x:third?-3:2,y:third?1:4,vx:0},{third});
  let visible=0;f.scene.traverseVisible(o=>{if(o===lamp)visible++;});assert.equal(visible,1,'hiding the first-person airframe must not hide its headlamp');assert.equal(f.view.root.visible,third);
  near(lamp.getWorldPosition(new T.Vector3()),new T.Vector3(...eye).applyMatrix4(f.view.root.matrixWorld));near(lamp.target.getWorldPosition(new T.Vector3()),new T.Vector3(eye[0],eye[1],eye[2]+10).applyMatrix4(f.view.root.matrixWorld));
 }
 f.view.dispose();assert.equal(f.view.lightFrame.parent,null);assert.equal(f.view.root.parent,null);let visible=0;f.scene.traverseVisible(o=>{if(o===lamp||o===lamp.target)visible++;});assert.equal(visible,0);lamp.dispose();
});
test('docking keeps gear and cargo platform stowed and release preserves shared machine geometry',()=>{
 const f=fixture(),far=f.camera.far;f.view.update(2,{mode:'dock',range:0,x:1,y:2,vx:0},{third:false});assert.ok(Math.abs(f.camera.position.x-(f.landing.x-1))<1e-6);assert.ok(Math.abs(f.camera.position.y-(f.landing.y+2))<1e-6);assert.ok(Math.abs(new T.Box3().setFromObject(f.view.root).max.z-f.landing.z)<1e-6,'nose meets the dock plane at zero axial range');assert.equal(f.view.root.userData.gearDown,0);assert.equal(f.view.root.userData.landed,0);let disposed=0;f.view.root.traverse(o=>o.geometry?.addEventListener('dispose',()=>disposed++));f.view.dispose();assert.equal(disposed,0);assert.equal(f.camera.far,far);
 const environment=new T.Group(),capital=new T.Group(),shared=new T.BoxGeometry(),owned=new T.BoxGeometry();capital.add(new T.Mesh(shared));environment.add(capital,new T.Mesh(owned));environment.userData.capitalShip=capital;let sharedDrops=0,ownDrops=0;shared.addEventListener('dispose',()=>sharedDrops++);owned.addEventListener('dispose',()=>ownDrops++);f.scene.add(environment);disposeApproachGeometry(environment);assert.equal(sharedDrops,0);assert.equal(ownDrops,1);assert.equal(environment.parent,null);
});
