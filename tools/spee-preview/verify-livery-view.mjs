import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,loadHumans,buildWeapon,buildFeed,animateWeapon,buildHuman,animateHuman,setArmWear,tickPaint} from '../../src/spee/rendering/figures.mjs';
import {ARMORY,ACCESSORIES,modifiers} from '../../src/spee/core/armory.mjs';

const m41='m41a_pulse_rifle',inc='m240_incinerator',m56='m56_smartgun';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const ids=[m41,inc,m56,'vp70_pistol','m37a2_shotgun','m4a3_service_pistol','m83_sadar'];

initFigures(T);
await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(i=>[i,i]))});

import {MOTORS,UD4L,M577,P5000} from '../../src/spee/core/motor-pool.mjs';
import {HULLS,HOME_HULL} from '../../src/spee/game/shipyard.mjs';
import {buildMotor,makeYardSet} from '../../src/spee/rendering/motor-forms.mjs';
const ships=['ud4l','m577','p5000','uss_sulaco','uscss_nostromo','derelict_hull'];

import {magazineCapacity} from '../../src/spee/core/arsenal-1to1.mjs';
import {KIT_SLOTS,composeLook} from '../../src/spee/game/marine-kit.mjs';
import {FINISH_CATALOG,OUTFIT_CATALOG,outfitById} from '../../src/spee/game/wardrobe.mjs';
import {paintId,STAMPS} from '../../src/spee/game/armory-paint.mjs';
import {paintIssued} from '../../src/spee/rendering/fleet-paint.mjs';
import {buildApc,buildDropship,buildLoader} from '../../src/spee/rendering/figures.mjs';
import {createLoaderArms} from '../../src/spee/game/loader-arms.mjs';
await loadMachines(T,{parse,urls:Object.fromEntries(ships.map(i=>[i,i]))});

await loadHumans(T,{urls:{male:'human-male',female:'human-female'},parse,image:async()=>new T.Texture()});
const real=globalThis.document;
// The browser test renders text. Here only the 3D transform, material,
// geometry, animation and ownership of each object are measured.
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*9})},{get:(o,k)=>o[k]??noop});
 return {getContext:()=>ctx};
}};

function gap(node,root){
 const attached=[],support=[];
 root.updateMatrixWorld(true);
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  let part=false;
  for(let n=o;n;n=n.parent)if(n===node)part=true;
  const geometry=o.geometry;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  (part?attached:support).push(geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
 });
 let distance=Infinity;
 for(const a of attached)for(const b of support){
  const k=Math.max(a.min.x-b.max.x,b.min.x-a.max.x,a.min.y-b.max.y,b.min.y-a.max.y,a.min.z-b.max.z,b.min.z-a.max.z);
  distance=Math.min(distance,k);
 }
 return distance;
}
function coated(root){
 const out=[];
 root.traverseVisible(m=>{if(m.material?.userData?.paint)out.push(m);});
 return out;
}
test('real and procedural platforms • socket adjacency, animation targets, capacity and muzzle contracts',()=>{
 let mounts=0,emitters=0,smart=0;
 for(const p of ARMORY){
  const model=buildWeapon(p.id,'field__chevron'),u=model.userData;
  assert.ok(coated(model).length,p.id);
  const mark=model.getObjectByName('stencil');
  assert.equal(mark?.userData.stamp,'chevron',p.id);
  assert.ok(gap(mark,model)<.003,p.id+' plate');
  if([202,212,227,308,310,312,313].includes(p.base)){
   const v=p.base===313?u.flameMuzzle:u.glMuzzle;
   assert.ok(v.every(Number.isFinite));assert.ok(v[1]<u.muzzle[1],p.id);emitters++;
  }
  if(p.kind==='rotary')assert.ok(model.getObjectByName('rotary-barrels').children.length>=12);
  if(p.base===5||p.base===263){
   assert.equal(u.sculpted,true);assert.equal(u.platform,m56);assert.ok(u.mount,p.id);smart++;
  }
  for(const mod of ACCESSORIES.filter(m=>m.when(p))){
   const parts={[mod.slot]:mod.id};
   const g=buildWeapon(p.id,'field',parts),socket=g.getObjectByName('socket-'+mod.slot);
   const name=p.id+'/'+mod.id;
   mounts++;assert.equal(socket?.userData.module,mod.id,name);assert.ok(socket.children.length,name);
   assert.ok(gap(socket,g)<.003,name+' support');
   assert.equal(g.userData.feedCapacity,magazineCapacity(p.id,modifiers(parts)),name);
   if(mod.stats?.pointer)assert.ok(g.userData.accessory.every(Number.isFinite));
   if(mod.slot==='optic')assert.ok(Number.isFinite(g.userData.top),name);
   if(mod.slot==='projectile_head')assert.equal(socket.parent.name,'nocked-bolt');
   if(mod.slot==='grip'&&g.getObjectByName('pump'))assert.equal(socket.parent.name,'pump');
  }
 }
 assert.equal(mounts,7154);assert.equal(emitters,7);assert.equal(smart,5);
});

test('V226 physical feed, selectable plate, service patina and moving foregrip stay independent',()=>{
 const parts={magwell:'afe-drum',grip:'grip-tactical',cosmetic:'skin-uscm-worn'};
 const g=buildWeapon(m41,'aurora__nostro',parts);
 const feed=buildFeed(m41,'aurora__nostro',parts);
 assert.ok(feed.getObjectByName('socket-magwell'));assert.ok(!feed.getObjectByName('stencil'));
 assert.equal(g.getObjectByName('socket-magwell').parent.name,'magazine');
 assert.equal(g.getObjectByName('socket-cosmetic').userData.stamp,'worn');
 assert.equal(g.getObjectByName('stencil').userData.stamp,'nostro');
 const pump=g.getObjectByName('pump'),socket=g.getObjectByName('socket-grip');
 const rest=socket.getWorldPosition(new T.Vector3()),start=pump.position.z;
 animateWeapon(g,Infinity,.346);
 const shift=socket.getWorldPosition(new T.Vector3()).z-rest.z;
 assert.ok(Math.abs((pump.position.z-start)-shift)<1e-6);
 const other=buildWeapon(m41,'aurora'),base=coated(other)[0].material;
 setArmWear(g,100);assert.equal(g.userData.wearBand,5);
 assert.equal(coated(other)[0].material,base);assert.equal(base.userData.uniforms.uPatina.value,0);
 tickPaint(34,true);assert.equal(base.userData.uniforms.uLiveryTime.value,0);
 tickPaint(28,false);assert.equal(base.userData.uniforms.uLiveryTime.value,28);
 for(const p of FINISH_CATALOG){
  const painted=buildWeapon(m56,p.id);
  setArmWear(painted,45);
  assert.ok(coated(painted).length,p.id);assert.equal(painted.userData.wearBand,2,p.id);
 }
 for(const s of STAMPS){
  const q=buildWeapon(inc,paintId('black',s.id));
  assert.equal(q.getObjectByName('stencil').userData.stamp,s.id);
 }
});

test('V226 all 304 vehicles and 53 fleet cards receive panels on both sides',()=>{
 for(const card of [...MOTORS,...HULLS]){
  const set=makeYardSet(T),q=buildMotor(set,card,null,'aurora__nostro');
  assert.equal(q.root.userData.livery,'aurora__nostro',card.id);
  assert.ok(q.root.userData.coated>0,card.id);
  for(const side of ['port','starboard']){
   const plate=q.root.getObjectByName('unit-mark-'+side);
   assert.equal(plate?.userData.stamp,'nostro',card.id+' '+side);
   assert.ok(plate.getWorldPosition(new T.Vector3()).toArray().every(Number.isFinite));
  }
  if(card.fit&&card.fit!=='Standard'){
   const series=buildMotor(set,card);
   assert.equal(series.root.userData.livery,'pool-'+card.fit,card.id);
   assert.ok(series.root.userData.coated>0,card.id);
  }
  set.drop();
 }
 const set=makeYardSet(T),arms=createLoaderArms({base:P5000.base,fit:{paint:'issue'}});
 const lift=buildMotor(set,P5000,arms,'field__hull');assert.ok(lift.parts.linkage);
 assert.ok(lift.root.userData.coated>0);
 set.drop();
 const paint={ud4l:'black',m577:'digi_desert',p5000:'field__hull'};
 for(const [id,build] of [['ud4l',buildDropship],['m577',buildApc],['p5000',buildLoader]]){
  const g=paintIssued(T,build(),id,paint);
  assert.equal(g.userData.livery,paint[id]);assert.ok(coated(g).length);assert.equal(coated(build()).length,0);
 }
});

test('V226 sculpted operators wear the wardrobe and head accessories on both rigs',()=>{
 let count=0;
 function check(o,sex){
  const h=buildHuman({look:o,sex,weapon:null});
  animateHuman(h,.03,{speed:.12});
  h.root.updateMatrixWorld(true);
  let count=0;
  h.root.traverse(m=>{
   if(!m.isMesh)return;
   assert.ok(m.matrixWorld.elements.every(Number.isFinite));
   count++;if(m.isSkinnedMesh)m.skeleton.dispose();
  });
  assert.ok(count>5);
  return h.root;
 }
 for(const sex of ['male','female']){
  for(const q of OUTFIT_CATALOG){check(composeLook(q.look),sex);count++;}
  const issued=outfitById('m3_standard').look;
  for(const [index,finish] of FINISH_CATALOG.entries()){
   const stamp=STAMPS[index%STAMPS.length].id;
   const o=composeLook(issued,{head:'m10',body:'m3',paint:'coat-'+finish.id,
    markChest:'stamp-'+stamp,markBack:'stamp-'+stamp,markHelm:'stamp-'+stamp});
   assert.equal(o.coatId,finish.id);
   const person=check(o,sex);
   let marks=0,painted=0;
   person.traverseVisible(mesh=>{
    const m=mesh.material;
    if(m?.userData.stamp===stamp){marks++;assert.equal(m.map?.flipY,false);}
    if(m?.userData.paint===finish.id||m?.color.getHex()===finish.look.body)painted++;
   });
   assert.equal(marks,3,sex+' '+stamp);
   assert.ok(painted,sex+' '+finish.id);
  }
  for(const s of KIT_SLOTS.filter(q=>['head','eyes'].includes(q.id)))for(const option of s.options)check(composeLook(outfitById('m3_standard').look,{[s.id]:option.id}),sex);
 }
 assert.equal(count,1204);
 globalThis.document=real;
});
