import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,buildDropship,animateDropship,buildApc} from '../../src/spee/rendering/figures.mjs';
import {machineReady,buildMachine} from '../../src/spee/rendering/machine-models.mjs';
import {dropshipCockpitFrame,createDropshipFlightView} from '../../src/spee/rendering/dropship-flight-view.mjs';
import {buildCockpit} from '../../src/spee/rendering/approach-view.mjs';
import {buildVesta} from '../../src/spee/rendering/orbit-view.mjs';
import {createOrbit,CRUISE} from '../../src/spee/game/orbit.mjs';
import {createApproach} from '../../src/spee/game/approach.mjs';
import {HANGAR_CARGO_APC_POSE} from '../../src/spee/game/aboard-plan.mjs';

// Node material-canvas stand-in only: every tested vehicle/station mesh is real.
globalThis.document={createElement(){const c={width:1,height:1},noop=()=>{};c.getContext=()=>new Proxy({canvas:c,measureText:s=>({width:String(s).length*8}),createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>k in o?o[k]:noop});return c;}};
initFigures(T);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),decode=async id=>{const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
let missingAttempts=0;
await loadMachines(T,{urls:Object.fromEntries(['ud4l','ud4l_hold','ud4l_cockpit','m577'].map(id=>[id,id])),parse:async id=>{if(id==='ud4l'){missingAttempts++;throw Error('Declared missing UD4 GLB fixture');}return decode(id);}});
// Independent reference decode does not put the UD4 into the runtime cache.
const reference=(await decode('ud4l')).scene,referenceBounds=new T.Box3().setFromObject(reference,true),fallback=buildDropship(),frame=dropshipCockpitFrame(),EPS=1e-5;

test('a tolerated missing UD4 keeps the scale-one fallback and its actual cockpit frame',()=>{
 assert.equal(missingAttempts,1);assert.equal(machineReady('ud4l'),false);assert.equal(machineReady('ud4l_cockpit'),true);assert.equal(machineReady('m577'),true);
 assert.deepEqual(fallback.scale.toArray(),[1,1,1]);assert.deepEqual(frame.eye,fallback.getObjectByName('cockpit_frame').position.toArray());
 assert.deepEqual(frame.scale,[1,1,1]);assert.deepEqual(frame.sourceEye,[0,3.16,5.3]);
});

test('fallback forward fittings remain within the current decoded GLB nose limit in authored metres',()=>{
 const bounds=new T.Box3().setFromObject(fallback,true);
 assert.ok(bounds.max.z<=referenceBounds.max.z+EPS,`fallback nose ${bounds.max.z} exceeds current GLB ${referenceBounds.max.z}`);
 const fittings=fallback.children.filter(o=>o.isMesh&&new T.Box3().setFromObject(o,true).max.z>9.6);
 assert.equal(fittings.length,6,'chin mount, four barrels and the probe');
 for(const o of fittings)assert.deepEqual(o.scale.toArray(),[1,1,1],'cockpit fittings retain their authored dimensions');
});

test('native docking inputs keep the actual fallback marker at the first-person eye through camera switches',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),cockpit=buildCockpit(T),view=createDropshipFlightView(T,scene,camera,cockpit),sim=createApproach({mode:'dock',wind:0});camera.add(cockpit);scene.add(camera);sim.setAuto(true);
 let steps=0;try{for(;!sim.state.done&&steps<4000;steps++){
  sim.step(.05);view.update(.05,sim.state);const marker=view.root.getObjectByName('cockpit_frame').getWorldPosition(new T.Vector3());
  assert.ok(marker.distanceTo(camera.position)<EPS,'the real cockpit marker and camera eye agree');
  if(steps%100===0){view.update(0,sim.state,{third:true});assert.equal(view.root.visible,true);assert.equal(cockpit.visible,false);view.update(0,sim.state);assert.equal(view.root.visible,false);assert.equal(cockpit.visible,true);assert.ok(marker.distanceTo(camera.position)<EPS);}
  assert.deepEqual(view.root.scale.toArray(),[1,1,1]);
 }assert.ok(steps<4000);assert.equal(sim.state.result.quality,'clean');assert.equal(sim.state.result.damage,0);}finally{view.dispose();}
});

test('unchanged native orbit inputs enter and reverse with the fallback, real cockpit and accepted APC gauge clear of the actual VESTA back panel',()=>{
 // Orbit currently renders cockpit only and collides as R3.2, not the complete
 // airframe. This off-scene full-airframe gauge makes that limitation explicit.
 // The separately loaded hold is not appended by the existing fallback.
 const aircraft=buildDropship();assert.equal(aircraft.getObjectByName('ud4l_hold'),undefined);aircraft.userData.landed=0;aircraft.userData.gearDown=1;animateDropship(aircraft,0,{rampOpen:false,gearDown:true});
 const cockpit=buildMachine('ud4l_cockpit');cockpit.position.set(...frame.eye.map((v,k)=>v-frame.sourceEye[k]*frame.scale[k]));cockpit.scale.set(...frame.scale);aircraft.add(cockpit);
 const apc=buildApc();apc.position.fromArray(HANGAR_CARGO_APC_POSE.translation);apc.rotation.x=HANGAR_CARGO_APC_POSE.pitch;aircraft.add(apc);
 const host=buildVesta(T),back=new T.Box3().setFromObject(host.getObjectByName('vesta-bay:back'),true).expandByScalar(-1e-6),tri=new T.Triangle(),eye=new T.Vector3(...frame.eye),q=new T.Quaternion(),o=createOrbit({worldId:'OR-11'}),home=o.contacts.find(c=>c.id==='home');
 for(const c of o.contacts)if(c!==home)c.stowed=true;o.rocks.splice(0);assert.deepEqual(o.player.pos,[0,-12.139999675750733,90]);assert.deepEqual(o.player.vel,[0,0,14]);
 function clear(){q.setFromAxisAngle(new T.Vector3(0,1,0),o.player.yaw);aircraft.quaternion.copy(q);aircraft.position.set(...o.player.pos).sub(eye.clone().applyQuaternion(q));aircraft.updateMatrixWorld(true);
  aircraft.traverse(m=>{if(!m.isMesh||!new T.Box3().setFromObject(m,true).intersectsBox(back))return;const p=m.geometry.attributes.position,I=m.geometry.index;for(let i=0;i<(I?.count??p.count);i+=3){for(let k=0;k<3;k++)tri[['a','b','c'][k]].fromBufferAttribute(p,I?I.getX(i+k):i+k).applyMatrix4(m.matrixWorld);assert.equal(back.intersectsTriangle(tri),false,`real ${m.parent.name}/${m.name} triangle ${i/3} crosses the back at time ${o.time}`);}});
 }
 for(let i=0;i<60;i++)o.step(.05,{yaw:Math.PI,pitch:0,forward:0});
 function leg(target){let steps=0;for(;steps<2400;steps++){const p=o.player,d=target-p.pos[2];clear();if(Math.abs(d)<.008&&Math.hypot(...p.vel)<.008)break;o.step(.05,{yaw:Math.PI,pitch:0,forward:Math.max(-.1,Math.min(.1,-d*.5/CRUISE))});assert.equal(o.status,'flying');assert.equal(p.hull,100);}assert.ok(steps<2400);return steps;}
 assert.equal(leg(31.25),346);assert.equal(leg(90),324);clear();assert.equal(o.player.hull,100);assert.ok(Math.abs(o.time-36.5)<1e-10);assert.ok(Math.abs(o.player.fuel-99.47488951933688)<1e-10);assert.deepEqual(o.drain(),[]);
});

test('successful loading still uses the GLB marker and unchanged scale-one native body',async()=>{
 await loadMachines(T,{urls:{ud4l:'ud4l'},parse:decode});assert.equal(machineReady('ud4l'),true);
 const loaded=buildDropship(),marker=loaded.getObjectByName('cockpit_frame'),f=dropshipCockpitFrame(),bounds=new T.Box3().setFromObject(loaded,true);
 assert.deepEqual(f.eye,marker.position.toArray());assert.deepEqual(f.scale,[1,1,1]);assert.deepEqual(f.sourceEye,[0,3.16,5.3]);assert.deepEqual(loaded.scale.toArray(),[1,1,1]);assert.ok(loaded.getObjectByName('ud4l_hold'));
 for(const k of ['x','y','z']){assert.ok(Math.abs(bounds.min[k]-referenceBounds.min[k])<EPS);assert.ok(Math.abs(bounds.max[k]-referenceBounds.max[k])<EPS);}
});
