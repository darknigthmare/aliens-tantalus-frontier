import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,buildApc,buildDropship} from '../../src/spee/rendering/figures.mjs';
import {createDropshipCargoView} from '../../src/spee/rendering/dropship-cargo-view.mjs';
import {HANGAR_CARGO_APC_POSE} from '../../src/spee/game/aboard-plan.mjs';
import {auditUd4lCargo} from './audit-ud4l-cargo-clearance.mjs';
import {createDropshipCargo} from '../../src/spee/game/dropship-cargo.mjs';

initFigures(T);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
await loadMachines(T,{urls:{m577:'m577',ud4l:'ud4l',ud4l_hold:'ud4l_hold'},parse:id=>{
 const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});
const near=(a,b,msg='')=>assert.ok(Math.abs(a-b)<1e-5,`${msg}: ${a} != ${b}`);
function rig(){const scene=new T.Group(),ground=new T.Group(),dropship=buildDropship(),apc=buildApc();scene.add(ground,dropship);ground.add(apc);return{scene,ground,dropship,apc,view:createDropshipCargoView(T,{dropship,apc})};}
function state(local,{lift=0,locked=false,phase='loading',anchor={x:0,y:0,z:0,yaw:0}}={}){
 const c=Math.cos(anchor.yaw),s=Math.sin(anchor.yaw);return{phase,lift,locked,local,anchor,world:{x:anchor.x+local.x*c+local.z*s,y:anchor.y+local.y,z:anchor.z-local.x*s+local.z*c,yaw:anchor.yaw+(local.yaw??0),pitch:local.pitch??0}};
}
const local=()=>({x:HANGAR_CARGO_APC_POSE.translation[0],y:HANGAR_CARGO_APC_POSE.translation[1],z:HANGAR_CARGO_APC_POSE.translation[2],yaw:0,pitch:HANGAR_CARGO_APC_POSE.pitch});

test('real four-wheel APC follows every audited entry/lift pose at scale one on the native platform',async()=>{
 const r=rig(),audit=await auditUd4lCargo(),anchor={x:20,y:7,z:28,yaw:Math.PI/2};r.dropship.position.set(anchor.x,anchor.y,anchor.z);r.dropship.rotation.y=anchor.yaw;
 assert.equal(audit.cargoFitValidated,true);assert.equal(r.view.clamps.length,4);assert.equal(r.apc.userData.wheels.length,4);
 for(const p of audit.path.poses){
  const l={x:p.translation[0],y:p.translation[1],z:p.translation[2],yaw:0,pitch:p.pitch},s=state(l,{lift:p.closed,phase:p.phase==='lift'?'lifting':'loading',anchor}),before=r.dropship.userData.ramp.position.toArray(),wheels=p.wheels.map(w=>({id:w.name,x:anchor.x+w.axle[0]*Math.cos(anchor.yaw)+w.axle[2]*Math.sin(anchor.yaw),y:anchor.y+w.axle[1],z:anchor.z-w.axle[0]*Math.sin(anchor.yaw)+w.axle[2]*Math.cos(anchor.yaw),radius:.671925,tolerance:.015}));assert.deepEqual(r.view.supportCheck({wheels,lift:p.closed,anchor},()=>anchor.y),[true,true,true,true],JSON.stringify(p));assert.deepEqual(r.dropship.userData.ramp.position.toArray(),before,'future support probe leaves the visible platform untouched');assert.equal(r.view.update(s),true);r.scene.updateMatrixWorld(true);
  const expected=new T.Vector3(l.x,l.y,l.z).applyMatrix4(r.dropship.matrixWorld),actual=r.apc.getWorldPosition(new T.Vector3());assert.ok(expected.distanceTo(actual)<1e-6);assert.deepEqual(r.apc.scale.toArray(),[1,1,1]);
  near(r.dropship.userData.ramp.position.y,.41*(1-p.closed)+2.1*p.closed,'native platform lift');
  for(const w of r.apc.userData.wheels){const axle=w.getWorldPosition(new T.Vector3()),hit=new T.Raycaster(new T.Vector3(axle.x,anchor.y+10,axle.z),new T.Vector3(0,-1,0)).intersectObject(r.dropship.userData.ramp,true)[0],floor=hit?.point.y??anchor.y,gap=new T.Box3().setFromObject(w,true).min.y-floor;assert.ok(Math.abs(gap)<.016,`${p.phase} z${p.z} ${w.name} support gap ${gap}`);}
 }
 assert.ok(audit.path.poses.length>50);r.view.dispose();
});

test('support probe refuses a missing ground surface and checks the future rather than the displayed lift',()=>{
 const r=rig(),anchor={x:0,y:0,z:0,yaw:0},wheels=r.apc.userData.wheels.map(w=>({id:w.name,x:w.position.x,y:.674925,z:14+w.position.z,radius:.671925,tolerance:.015}));
 assert.deepEqual(r.view.supportCheck({wheels,lift:0,anchor},x=>x>0?undefined:0),[false,true,false,true]);
 const loaded=r.apc.userData.wheels.map(w=>({id:w.name,x:w.position.x,y:.674925,z:-.312+w.position.z,radius:.671925,tolerance:.015}));
 assert.deepEqual(r.view.supportCheck({wheels:loaded,lift:1,anchor},()=>0),[false,false,false,false]);assert.equal(r.dropship.userData.landed,1);assert.equal(r.view.supportCheck(null,()=>0).length,4);r.view.dispose();
});

for(const dt of [.033,.05,.1])test(`real support remains valid between audited poses on a full kernel load/secure/unload cycle at dt=${dt}`,()=>{
 const r=rig(),k=createDropshipCargo(),check=q=>({clear:true,supports:r.view.supportCheck({...q,anchor:q.to.anchor},()=>0)});let steps=0;
 assert.equal(k.command('load').ok,true);
 while(k.state.phase!=='secured'&&steps++<1800){const s=k.state;if(s.paused)k.command('resume');if(s.phase==='lifting'&&s.lift===1&&!s.securing)assert.equal(k.command('secure',{check}).ok,true);const result=k.step(dt,{check});assert.equal(result.ok,true,JSON.stringify(k.state));}
 assert.equal(k.state.locked,true);assert.equal(k.command('unload',{check}).ok,true);
 while(k.state.phase!=='parked'&&steps++<3600){if(k.state.paused)k.command('resume');const result=k.step(dt,{check});assert.equal(result.ok,true,JSON.stringify(k.state));}
 assert.equal(k.state.phase,'parked');assert.ok(steps>400);r.view.dispose();
});

test('secured cargo becomes a real child of the flying airframe and follows translation pitch yaw and roll',()=>{
 const r=rig(),l=local();r.view.update(state(l,{lift:1,locked:true,phase:'transit'}));assert.equal(r.apc.parent,r.dropship);assert.equal(r.view.root.parent,r.dropship.userData.ramp);
 r.dropship.position.set(17,90,-23);r.dropship.rotation.set(.6,1.2,-.15,'YXZ');r.scene.updateMatrixWorld(true);
 const expected=new T.Matrix4().compose(new T.Vector3(l.x,l.y,l.z),new T.Quaternion().setFromEuler(new T.Euler(l.pitch,l.yaw,0,'YXZ')),new T.Vector3(1,1,1)).premultiply(r.dropship.matrixWorld);
 r.apc.matrixWorld.elements.forEach((n,i)=>near(n,expected.elements[i],'carried world frame'));assert.deepEqual(r.apc.scale.toArray(),[1,1,1]);assert.ok(r.view.clamps.every(c=>c.mount.userData.locked));r.view.dispose();
});

test('lowered cargo restores its ground parent and accepted world pose even under a transformed parent',()=>{
 const r=rig();r.ground.position.set(3,2,4);r.ground.rotation.y=.8;r.view.update(state(local(),{lift:1,locked:true,phase:'secured'}));
 const target=state({x:0,y:.018,z:9,yaw:0,pitch:.03},{phase:'unloading',anchor:{x:40,y:3,z:-10,yaw:-.7}});r.view.update(target);r.scene.updateMatrixWorld(true);
 assert.equal(r.apc.parent,r.ground);assert.ok(r.apc.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(target.world.x,target.world.y,target.world.z))<1e-6);
 const q=new T.Quaternion().setFromEuler(new T.Euler(target.world.pitch,target.world.yaw,0,'YXZ'));assert.ok(r.apc.getWorldQuaternion(new T.Quaternion()).angleTo(q)<1e-7);assert.ok(r.view.clamps.every(c=>!c.mount.userData.locked));r.view.dispose();
});

test('visible restraints follow four true axle stations and close without hiding or scaling any vehicle part',()=>{
 const r=rig(),l=local();r.view.update(state(l,{lift:1,locked:true,phase:'secured'}));r.scene.updateMatrixWorld(true);
 for(const c of r.view.clamps){const wheel=r.apc.getObjectByName(c.wheel),axle=wheel.getWorldPosition(new T.Vector3()),mount=c.mount.getWorldPosition(new T.Vector3()),tire=new T.Box3().setFromObject(wheel,true),pad=new T.Box3().setFromObject(c.jaw.getObjectByName('restraint-pad'),true);near(mount.z,axle.z,'same actual axle station');near(mount.y,2.135,'on native closed deck');near(Math.abs(mount.x),1.74);near(c.side>0?pad.min.x:pad.max.x,c.side>0?tire.max.x:tire.min.x,'pad contacts outer tire without penetrating it');assert.ok(c.jaw.position.x*c.side<0);assert.equal(c.mount.visible,true);}
 r.apc.traverse(o=>assert.equal(o.visible,true,o.name));assert.ok(r.apc.getObjectByName('turret'));assert.ok(r.dropship.getObjectByName('ud4l_hold'));r.view.dispose();
});

test('actual wheel travel is repeatable and paused frames do not accumulate rotation',()=>{
 const r=rig();r.view.update(state({x:0,y:.015,z:14,yaw:0,pitch:0}));r.view.update(state({x:0,y:.015,z:13,yaw:0,pitch:0}));const a=r.apc.userData.wheels.map(w=>w.rotation.x);for(const angle of a)near(angle,-1/.66);
 for(let i=0;i<10;i++)r.view.update(state({x:0,y:.015,z:13,yaw:0,pitch:0}));assert.deepEqual(r.apc.userData.wheels.map(w=>w.rotation.x),a);
 r.view.update(state(local(),{lift:1,locked:true,phase:'transit'}));assert.deepEqual(r.apc.userData.wheels.map(w=>w.rotation.x),a);r.view.dispose();
});

test('native deployed suspension, cabin visibility and wheel motion remain under field control',()=>{
 const r=rig();r.apc.position.set(9,.3,10);r.apc.rotation.set(.1,.2,.08,'YXZ');r.apc.visible=false;r.apc.userData.wheels.forEach(w=>w.rotation.x=1.2);const before=r.apc.matrix.clone();r.apc.updateMatrix();before.copy(r.apc.matrix);
 r.view.update(state({x:0,y:0,z:0,yaw:0,pitch:0},{phase:'deployed'}));r.apc.updateMatrix();assert.deepEqual(r.apc.matrix.elements,before.elements);assert.equal(r.apc.visible,false);assert.ok(r.apc.userData.wheels.every(w=>w.rotation.x===1.2));r.view.dispose();
});

test('physical lock travel uses the controller progress and attaches only after final acceptance',()=>{
 const r=rig(),s=state(local(),{lift:1,phase:'lifting'});s.lockProgress=.5;r.view.update(s);assert.equal(r.apc.parent,r.ground);for(const c of r.view.clamps)near(c.jaw.position.x*c.side,-.01);
 s.lockProgress=1;s.locked=true;s.phase='secured';r.view.update(s);assert.equal(r.apc.parent,r.dropship);for(const c of r.view.clamps)near(c.jaw.position.x*c.side,-.13);r.view.dispose();
});

test('disposal releases only owned fittings and preserves the shared models and carried world pose',()=>{
 const r=rig(),native=new Set(),owned=new Set();r.apc.traverse(o=>{if(o.geometry)native.add(o.geometry);});r.dropship.traverse(o=>{if(o.geometry&&!o.name.startsWith('restraint-'))native.add(o.geometry);});r.view.root.traverse(o=>{if(o.geometry)owned.add(o.geometry);});for(const g of owned)native.delete(g);
 let nativeDisposals=0,ownedDisposals=0;for(const g of native)g.addEventListener('dispose',()=>nativeDisposals++);for(const g of owned)g.addEventListener('dispose',()=>ownedDisposals++);
 r.view.update(state(local(),{lift:1,locked:true,phase:'secured'}));r.dropship.position.set(7,80,9);r.dropship.rotation.y=.4;r.scene.updateMatrixWorld(true);const before=r.apc.matrixWorld.clone();r.view.dispose();r.scene.updateMatrixWorld(true);
 assert.equal(r.apc.parent,r.ground);r.apc.matrixWorld.elements.forEach((n,i)=>near(n,before.elements[i]));assert.equal(r.view.root.parent,null);assert.equal(nativeDisposals,0);assert.equal(ownedDisposals,owned.size);r.view.dispose();assert.equal(ownedDisposals,owned.size);assert.equal(r.view.update(state(local())),false);
});
