import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,loadHumans,buildHuman,animateHuman} from '../../src/spee/rendering/figures.mjs';

const m41='m41a_pulse_rifle',inc='m240_incinerator',m56='m56_smartgun';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const ids=[m41,inc,m56,'vp70_pistol','m37a2_shotgun','m4a3_service_pistol','m83_sadar'];

initFigures(T);
await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(i=>[i,i]))});

await loadHumans(T,{urls:{male:'human-male',female:'human-female'},parse,image:async()=>new T.Texture()});
import {createProtection,equipmentIssue,fieldLook} from '../../src/spee/game/ballistic-plates.mjs';
import {outfitById,OUTFIT_CATALOG} from '../../src/spee/game/wardrobe.mjs';
const real=globalThis.document;
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*9})},{get:(o,k)=>o[k]??noop});
 return {getContext:()=>ctx};
}};


import {ARCHETYPES,kitOption} from '../../src/spee/game/marine-kit.mjs';
function create(parts={},sex='male',costume='m3_standard',weapon=null){
 const armor=createProtection(equipmentIssue({parts}));
 const look=fieldLook(outfitById(costume).look,parts,{name:'Lune'},armor);
 const h=buildHuman({sex,look,weapon});
 const plates=new Map();
 h.root.traverse(m=>{if(m.userData.plate)plates.set(m.name,m);});
 return {armor,look,h,plates};
}
const frame=(h,o={})=>{animateHuman(h,.05,o);h.root.updateMatrixWorld(true);};
function sample(mesh){
 mesh.onBeforeRender();
 mesh.skeleton.update();
 const pos=mesh.geometry.attributes.position,p=new T.Vector3(),box=new T.Box3();
 for(let i=0;i<pos.count;i+=Math.max(1,Math.floor(pos.count/30))){
  p.fromBufferAttribute(pos,i);mesh.applyBoneTransform(i,p);
  assert.ok(p.toArray().every(Number.isFinite));
  box.expandByPoint(p);
 }
 const span=box.getSize(p).length();
 assert.ok(span>.04&&span<2,mesh.name+' '+span);
 return box;
}

test('V226 602 uniform cuts can wear the same real protective kit on either adult rig',()=>{
 const full={body:'m3_guard',head:'m10_guard',shins:'greaves_guard'};
 let records=0;
 for(const sex of ['male','female'])for(const suit of OUTFIT_CATALOG){
  const {h,look,plates}=create(full,sex,suit.id);
  assert.equal(look.helmet,'m10');assert.ok(look.armor);assert.equal(look.sealed,false);
  for(const name of ['m3','bells','greaves','m10']){
   const p=plates.get(name);assert.ok(p,sex+' '+suit.id+' '+name);
   assert.equal(p.material.userData.liner,1);
  }
  assert.equal(h.root.getObjectByName('lamp'),undefined);
  assert.equal(h.root.getObjectByName('radio'),undefined);
  records++;
 }
 assert.equal(records,1204);
});

test('V226 shell damage is independent by side, cached by material, and follows both joints',()=>{
 for(const sex of ['male','female']){
  const {armor,h,plates}=create({paint:'coat-aurora'},sex);
  const untouched=create({paint:'coat-aurora'},sex);
  const m=plates.get('m3'),old=m.material;
  assert.equal(m.material,untouched.plates.get('m3').material);
  armor.absorb(9,'torso','claw');armor.absorb(35,'torso','acid',{rear:true});
  armor.absorb(100,'left_leg','acid');armor.absorb(25,'right_arm','acid');
  armor.absorb(70,'head','ballistic');
  frame(h,{aim:.7,crouch:true});for(const p of plates.values())sample(p);
  assert.deepEqual(m.material.userData.plateWear,[1,2]);
  assert.deepEqual(plates.get('greaves').material.userData.plateWear,[3,0]);
  assert.deepEqual(plates.get('bells').material.userData.plateWear,[0,2]);
  assert.deepEqual(plates.get('m10').material.userData.plateWear,[2,2]);
  assert.equal(untouched.plates.get('m3').material,old);
  assert.equal(old.userData.plateWear,undefined);
  assert.equal(m.material.userData.paint,'aurora');
  const current=m.material;
  frame(h,{pitch:-.4});sample(m);assert.equal(m.material,current);
  const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
  m.material.onBeforeCompile(shader);
  assert.deepEqual(shader.uniforms.uShell.value,[1,2,1,0]);
  assert.match(shader.fragmentShader,/vO\.z/);assert.match(shader.fragmentShader,/float burned=/);
 }
});

test('V226 removing or switching M3 parts updates physical meshes independently',()=>{
 for(const sex of ['male','female']){
  const light=create({body:'m3_recon',head:'m10_shell',shins:'greaves_shell'},sex);
  assert.equal(light.plates.has('bells'),false);assert.equal(light.plates.get('m3').material.userData.liner,3);
  assert.equal(light.plates.get('m10').material.userData.liner,2);
  assert.equal(light.plates.get('greaves').material.userData.liner,2);
  const pads=create({body:'none',shins:'kneepads',head:'flight'},sex);
  assert.deepEqual([...pads.plates].map(([n])=>n).sort(),['flight','kneepads']);
  const low=create({body:'none',shins:'greaves',head:'none'},sex);
  assert.deepEqual([...low.plates.keys()],['greaves']);
  const bare=create({body:'none',head:'none'},sex);
  assert.equal(bare.plates.size,0);
  for(const role of ARCHETYPES){
   const {h,plates,armor}=create(role.parts,sex);
   for(const row of armor.summary({weightKg:24}).rows){
    assert.ok([...plates.values()].some(p=>p.userData.plate.includes(row.channel)),role.id+' '+row.channel);
   }
   for(const id of ['strap','back','chest','thigh']){
    const q=kitOption(id,role.parts[id]);
    for(const n of q?.look.kit??[])assert.ok(h.root.getObjectByName(n),role.id+' '+n);
   }
   assert.equal(!!h.root.getObjectByName('lamp'),role.parts.lamp==='tnr');
  }
 }
});

test('V226 environmental inserts and independent transparent M10 pressure seal follow the head and chest',()=>{
 for(const sex of ['male','female'])for(const environment of ['filter','thermal','shield','shutters']){
  const {look}=create({head:'m10_shell',environment},sex);
  const h=buildHuman({sex,look:{...look,bioSeal:true},weapon:m41});
  const piece=h.root.getObjectByName(environment);
  assert.ok(piece?.children.length>=4,environment);
  assert.ok(h.bioSeal&&h.bioSeal.children.some(m=>m.material?.transparent&&!m.material.depthWrite));
  for(const a of [{},{speed:4.7},{aim:1,pitch:-.5},{crouch:true},{dead:true}]){
   frame(h,a);
   for(const g of [piece,h.bioSeal]){
    const box=new T.Box3().setFromObject(g);
    const center=box.getCenter(new T.Vector3()),d=box.getSize(new T.Vector3()).length();
    assert.ok(center.distanceTo(h.head.getWorldPosition(new T.Vector3()))<.33,environment);
    assert.ok(d>.1&&d<.6,environment);
   }
  }
  h.bioSeal.visible=false;assert.equal(piece.visible,true);
  assert.equal(buildHuman({sex,look:{...look,bioSeal:true,helmet:false}}).bioSeal,null);
 }
});

test('V226 4 historical cuts × 2 rigs × 2 headings × 3 stances × 12 motions keep the fitted parts attached',()=>{
 // This is a transform and attachment check on the supplied 3D bodies.
 // It does not certify the individual 2D V190 atlas animations.
 const cuts=['franchise-fury-ripley','franchise-ripley8','franchise-andy-coveralls','franchise-navarro-jacket'];
 const actions=[{}, {speed:2.1},{speed:5.8},{crouch:true},{aim:1},{shotAge:.07},{weaponReload:.55},
  {hurt:true},{dead:true},{back:true,speed:1.6},{gripPoint:new T.Vector3(.2,1.1,.38)},{talk:true}];
 let samples=0;
 for(const sex of ['male','female'])for(const suit of cuts)for(const side of [-1,1])for(const stance of [{},{crouch:true},{pitch:-.68}]){
  const {h,plates}=create({head:'m10_shell',body:'m3_shell',shins:'greaves_shell',lamp:'tnr',strap:'welder'},sex,suit,m41);
  h.root.rotation.y=side*Math.PI/2;
  for(const a of actions){
   for(let i=0;i<4;i++)frame(h,{...stance,...a});
   h.detail(samples%2!==0);
   for(const p of plates.values()){
    const b=sample(p),center=b.getCenter(new T.Vector3());
    assert.ok(center.length()<2.4,suit+' '+p.name);
   }
   assert.ok(h.weapon?.parent);assert.ok(h.root.getObjectByName('lamp'));
   assert.ok(h.root.getObjectByName('welder'));
   samples++;
  }
 }
 assert.equal(samples,576);
 globalThis.document=real;
});
