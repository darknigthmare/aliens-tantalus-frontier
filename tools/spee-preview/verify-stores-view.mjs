import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,loadHumans,buildWeapon,buildHeldArms,buildFeed,animateWeapon} from '../../src/spee/rendering/figures.mjs';
import {ARMORY,MODULES} from '../../src/spee/core/armory.mjs';
import {viewHandling} from '../../src/spee/rendering/weapon-parts.mjs';
const m41='m41a_pulse_rifle',inc='m240_incinerator',m56='m56_smartgun';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const ids=[m41,inc,m56,'vp70_pistol','m37a2_shotgun','m4a3_service_pistol','m83_sadar'];
const look={top:'camo',legs:'camo',armor:0x5b6049,rolled:true,camo:'olive',boots:0x1b1a18};
initFigures(T);
const pose=(action,progress)=>({action,progress,swapped:progress>=.47});
function checkModel(p,mod){
 const g=buildWeapon(p.id,'issue',mod?{[mod.slot]:mod.id}:{}),u=g.userData;
 const msg=p.name+' '+mod?.id;
 if(mod){
  const node=g.getObjectByName('socket-'+mod.slot);
  assert.equal(node.userData.module,mod.id,msg);
  assert.ok(node.children.length,msg);
 }
 for(const name of ['fore','butt','muzzle'])assert.ok(u[name].length===3&&u[name].every(Number.isFinite),msg);
 const box=new T.Box3().setFromObject(g);
 assert.ok(box.getSize(new T.Vector3()).length()<2.5&&!box.isEmpty(),msg);
 const part=u.container?g.getObjectByName(u.container):null;
 if(['box','drum','cell','tank'].includes(p.feed))assert.ok(part,msg);
 const pos=part?.position.clone();
 for(const t of [0,.16,.29,.45,.58,.72,.92,1]){
  animateWeapon(g,Infinity,Infinity,{action:pose('reload',t),absent:t>.31&&t<.71});
  if(u.serviceGrip)assert.ok(u.serviceGrip.every(Number.isFinite),msg);
  if(t===.45&&part&&p.feed!=='belt')assert.equal(part.visible,false,msg);
 }
 animateWeapon(g);if(part){assert.ok(part.visible,msg);assert.ok(pos.distanceTo(part.position)<1e-8,msg);}
}
test('V226 primitive weapon and compatible socket matrix with no renderer or machine pack',()=>{
 for(const p of ARMORY){
  checkModel(p);
  for(const mod of MODULES)if(mod.when(p))checkModel(p,mod);
  const held=new T.Group();
  for(const action of ['inspect','check','holster','switch','reload'])for(let i=0;i<17;i++){
   held.position.set(0,0,0);held.quaternion.identity();
   viewHandling(held,pose(action,i/16),{mass:p.weightKg,clock:i*.03,delta:.03,yaw:i*.024,pitch:-i*.03,speed:Math.min(1,i*.1),hip:p.heavy,pistol:p.short});
   held.updateMatrix();assert.ok(held.matrix.elements.every(Number.isFinite),p.name);
   assert.ok(Math.abs(held.quaternion.length()-1)<1e-6);
  }
 }
});
test('V226 actual machine sockets and casing axes use the same frame as the fallback',async()=>{
 await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(i=>[i,i]))});
 await loadHumans(T,{urls:{male:'human-male',female:'human-female'},parse,image:async()=>new T.Texture()});
 for(const p of ARMORY.filter(p=>p.legacy)){
  checkModel(p);for(const mod of MODULES)if(mod.when(p))checkModel(p,mod);
 }
 const w=buildWeapon(m41),a=w.getObjectByName('left-counter');
 assert.ok(a&&w.getObjectByName('counter'),'original and adaptation both exist');
 assert.ok(w.userData.led[0]>0);const [x,y,z,,,rot]=w.userData.led;
 const normal=new T.Vector3(0,0,1).applyAxisAngle(new T.Vector3(0,1,0),rot);
 const toEye=new T.Vector3(.17-x,.2-y,-.4-z).normalize();
 assert.ok(normal.dot(toEye)>.5,'readable from operator side');
});
for(const sex of ['male','female'])for(const id of [m41,inc])test('V226 physical contact, movement and return '+sex+' '+id,()=>{
 const w=buildWeapon(id),u=w.userData,pair=buildHeldArms(u,{sex,look}),isPulse=id===m41;
 const m=w.getObjectByName(isPulse?'magazine':'tank'),rest=m.position.clone();
 const bound=new T.Box3().setFromObject(m),loose=buildFeed(id);
 assert.ok(bound.getSize(new T.Vector3()).distanceTo(new T.Box3().setFromObject(loose).getSize(new T.Vector3()))<1e-4);
 // Both the palm and the gloved fingers must cradle the lower surface.
 // This estimates penetration against the cross-section, not a triangle-mesh collision claim.
 for(const shift of [0,isPulse?-.06:0]){
  pair.userData.pump(shift);pair.updateMatrixWorld(true);
  let right=0,left=0,under=0,worst=0;
  pair.children[1].traverse(o=>{
   if(!o.isSkinnedMesh||!['arms','gloves'].includes(o.name))return;
   o.skeleton.update();
   for(let i=0;i<o.geometry.attributes.position.count;i++){
    const v=o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld);
    if(Math.abs(v.z-shift-u.fore[2])>.06)continue;
    const dx=Math.abs(v.x)-.021,dy=.02-v.y;
    const gap=isPulse?Math.hypot(v.x,Math.min(v.y+.048,0))-.027:Math.max(dx,dy);
    worst=Math.min(gap,worst);
    if(gap<.008){if(v.x>.01)left++;else if(v.x<-.01)right++;else under++;}
   }
  });
  assert.ok(worst>-.009,String(worst));assert.ok(left>4&&right>4&&under>6,[left,right,under].join(','));
 }
 pair.userData.pump(0);
 for(let i=0;i<=100;i++){
  const t=i/100;animateWeapon(w,Infinity,Infinity,{action:pose('reload',t),absent:t>=.31&&t<.71});
  pair.userData.smartgunService(u.serviceGrip);pair.updateMatrixWorld(true);
  assert.ok(m.position.toArray().every(Number.isFinite));
  if(t===.25)assert.ok(m.position.y<rest.y-.02);
  if(t===.4)assert.equal(m.visible,false);
  if(t===.6)assert.equal(m.visible,true);
 }
 animateWeapon(w);assert.ok(rest.distanceTo(m.position)<1e-8);assert.equal(u.serviceGrip,null);
});
