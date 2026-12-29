import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,animateXeno,animateHuman,animateWeapon,loadMachines,loadHumans,buildWeapon,buildHuman,buildHeldArms,buildLoader,animateLoader} from '../../src/spee/rendering/figures.mjs';

initFigures(T);
// Kinematic fixture: use the shipped GLB's rest joints, without a renderer or a material substitute.
function figure(caste){
 const bytes=readFileSync(new URL(`../spee-assets/models/xeno-${caste}.glb`,import.meta.url));
 const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 const rig=JSON.parse(doc.nodes.find(n=>n.extras?.rig).extras.rig),body=new T.Group(),map={};
 for(const [name,rest] of Object.entries(rig.bones)){
  const joint=new T.Group();new T.Matrix4().fromArray(rest).decompose(joint.position,joint.quaternion,joint.scale);
  body.add(joint);map[name]=joint;
 }
 const limbs=(a,b,length)=>['R','L'].map(q=>({a:map[a+q],b:map[b+q],la:length[0],lb:length[1]}));
 const legs=limbs('thigh','shin',rig.leg);legs.forEach((leg,i)=>{const q=i?'L':'R';leg.m=map['meta'+q];leg.f=map['foot'+q];});
 return {body,...map,belly:[0,1,2,3].map(i=>map['belly'+i]),neck:[0,1,2].map(i=>map['neck'+i]),
  arms:limbs('up','fore',rig.arm),legs,inner:[],tail:Array.from({length:13},(_,i)=>map['tail'+i]),
  caste,quad:caste==='runner',sculpted:true,scale:1,seed:0,t:0,phase:0,blend:0,run:0,fall:0};
}

for(const caste of ['bigchap','warrior'])test(`${caste}: planted heels, reachable short feet and bipedal running`,()=>{
 const h=figure(caste);
 for(const speed of [0,2,6])for(let frame=0;frame<240;frame++){
  animateXeno(h,1/60,{speed,attack:frame>150&&frame<170?.7:0});
  for(const leg of h.legs){
   const toeY=leg.f.position.y-.012,height=leg.m.position.y-toeY;
   assert.ok(height>=.064&&height<=.116,`${caste} ankle ${height} at speed ${speed}`);
   assert.ok(leg.m.position.distanceTo(leg.f.position)<.16,`${caste} metatarsal stretched`);
   assert.ok(leg.f.position.y>=.0119,`${caste} foot below floor`);
  }
  h.body.updateMatrixWorld(true);h.body.traverse(joint=>assert.ok(joint.matrixWorld.elements.every(Number.isFinite),`${caste} non-finite joint`));
 }
 assert.equal(h.run,0,'film biped must not switch to the quadrupedal run');
});

test('Runner retains its raised heel and quadrupedal run',()=>{
 const h=figure('runner');for(let i=0;i<240;i++)animateXeno(h,1/60,{speed:6});
 assert.ok(h.run>.99);for(const leg of h.legs)assert.ok(leg.m.position.y-(leg.f.position.y-.012)>.15);
});


// Machine meshes are the shipped GLBs. Human tests use their shipped rest rig without meshes or face maps.
const machineLoader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const modelDoc=id=>{const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));};
await loadMachines(T,{urls:Object.fromEntries(['m37a2_shotgun','m56_smartgun','m56_harness','p5000'].map(id=>[id,id])),parse:async id=>{
 const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));return machineLoader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});
const humanRig=modelDoc('human-male').nodes.find(n=>n.extras?.rig).extras.rig;
await loadHumans(T,{urls:{male:'male',female:'male'},parse:async()=>{const scene=new T.Group();scene.userData.rig=humanRig;return {scene};},image:async()=>new T.Texture()});
const bareLook={top:0x555544,legs:0x555544,boots:0x181818,bare:true,shaved:true},grip=JSON.parse(humanRig).grip;
const palm=(hand,i)=>new T.Vector3((i?-1:1)*Math.abs(grip[0]),grip[1],grip[2]).applyMatrix4(hand.matrixWorld);

test('M37A2 cycles its real slide once, support palm follows, both views return before next shot',()=>{
 const g=buildWeapon('m37a2_shotgun'),pump=g.getObjectByName('pump'),rest=pump.position.z,arms=buildHeldArms(g.userData,{look:bareLook}),human=buildHuman({look:bareLook,weapon:'m37a2_shotgun',seed:0,sex:'male'});
 for(let n=0;n<90;n++)animateHuman(human,1/60,{aim:1});
 assert.ok(pump.children.some(n=>n.isMesh),'slide must carry the shipped mesh');
 for(const age of [0,.12,.23,.38,.54,.66,.85,Infinity]){
  const shift=animateWeapon(g,age);arms.userData.pump(shift);arms.updateMatrixWorld(true);
  assert.ok(Math.abs((pump.position.z-rest)-shift)<1e-10);
  const target=new T.Vector3(...g.userData.fore);target.z+=shift;
  assert.ok(palm(arms.children[1].getObjectByName('handL'),1).distanceTo(target)<1e-5,`first person support palm at ${age}: ${palm(arms.children[1].getObjectByName('handL'),1).toArray()} target ${target.toArray()} err ${palm(arms.children[1].getObjectByName('handL'),1).distanceTo(target)}`);
  animateHuman(human,1/60,{aim:1,shotAge:age});human.root.updateMatrixWorld(true);
  const thirdTarget=new T.Vector3(...human.weapon.userData.fore);thirdTarget.z+=shift;thirdTarget.applyMatrix4(human.weapon.matrixWorld);
  assert.ok(palm(human.arms[1].hand,1).distanceTo(thirdTarget)<.001,`third person support palm at ${age}: ${palm(human.arms[1].hand,1).distanceTo(thirdTarget)}`);
  if(age>=.66)assert.equal(shift,0);else if(age>.12)assert.ok(shift<0);
 }
 assert.equal(pump.position.z,rest,'no drift after completion');
 const smart=buildWeapon('m56_smartgun'),before=smart.children.map(p=>p.position.toArray());assert.equal(animateWeapon(smart,.38),0);assert.deepEqual(smart.children.map(p=>p.position.toArray()),before);
});

test('M56 rigid links keep the plate socket, elbow and offset spigot connected while carrying',()=>{
 const h=buildHuman({look:bareLook,weapon:'m56_smartgun',seed:0,sex:'male'});assert.ok(h.rig);
 for(const speed of [0,2,6])for(const aim of [0,1])for(const pitch of [-.9,0,.9])for(const crouch of [false,true])for(const weaponYaw of [-.16,.16])for(let n=0;n<45;n++){
  animateHuman(h,1/60,{speed,aim,pitch,crouch,weaponYaw,weaponPitch:pitch});h.root.updateMatrixWorld(true);
  const socket=new T.Vector3(0,0,.016).applyMatrix4(h.rig.plate.matrixWorld),start=new T.Vector3().applyMatrix4(h.rig.up.matrixWorld),elbow=new T.Vector3(0,0,.287).applyMatrix4(h.rig.up.matrixWorld),fore=new T.Vector3().applyMatrix4(h.rig.fore.matrixWorld);
  const spigot=new T.Vector3(0,.098,.287).applyMatrix4(h.rig.fore.matrixWorld),mount=new T.Vector3(...h.weapon.userData.mount).applyMatrix4(h.weapon.matrixWorld);
  assert.ok(socket.distanceTo(start)<1e-6,'upper link must start at the rotated plate socket');assert.ok(elbow.distanceTo(fore)<1e-6,'rigid elbow must connect');
  const direction=new T.Vector3(0,0,1).transformDirection(h.weapon.matrixWorld),expected=new T.Vector3(Math.sin(weaponYaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(weaponYaw)*Math.cos(pitch));
  assert.ok(direction.distanceTo(expected)<1e-6,'visible barrel must follow the assisted yaw/pitch independently of shoulder aim');
  assert.ok(spigot.distanceTo(mount)<1e-6,`spigot detached speed=${speed} aim=${aim} pitch=${pitch} crouch=${crouch} distance=${spigot.distanceTo(mount)}`);
 }
});


test('P-5000 elbows move on their real pivots and return without moving the grounded chassis',()=>{
 const loader=buildLoader(),body=loader.getObjectByName('body'),arms=['arm_l','arm_r'].map(n=>loader.getObjectByName(n));
 assert.ok(body?.children.some(n=>n.isMesh),'use the shipped loader mesh');assert.ok(arms.every(Boolean));
 const rest=arms.map(a=>a.rotation.clone()),bodyAt=body.position.clone();
 animateLoader(loader,.05,{punchAge:.4});assert.ok(arms.every((a,i)=>Math.abs(a.rotation.x-rest[i].x)>.4));
 animateLoader(loader,.05,{grapple:true});assert.ok(arms.every((a,i)=>Math.abs(a.rotation.x-rest[i].x)>.4));
 for(let n=0;n<30;n++)animateLoader(loader,1/60,{speed:2.6});
 animateLoader(loader,1/60,{});arms.forEach((a,i)=>assert.deepEqual(a.rotation.toArray(),rest[i].toArray()));assert.deepEqual(body.position.toArray(),bodyAt.toArray());
 loader.updateMatrixWorld(true);loader.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite)));
});
