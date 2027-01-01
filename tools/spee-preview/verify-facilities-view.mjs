import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {initFigures} from '../../src/spee/rendering/figures.mjs';
import {createFacilityView} from '../../src/spee/rendering/facility-forms.mjs';
import {facilityPlan} from '../../src/spee/game/facility-plans.mjs';
import {CITYBUILDER_STRUCTURES_V167 as cards,COLONY_KITS as skins} from '../../src/spee/core/citybuilder-catalog.mjs';
import {colonyMasses} from '../../src/spee/game/site.mjs';
const plan=(p,kit='frontier')=>facilityPlan(colonyMasses({structures:[{profileId:p.id,instanceId:'s6',kit,gx:2,gz:1}]}).buildings[0]);
initFigures(T);
const real=globalThis.document;
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*9})},{get:(o,k)=>o[k]??noop});
 return {getContext:()=>ctx};
}};


function render(f){
 const signs=new Set();
 const sign=(g,w,h,x,y,z,read)=>{const s={g,w,h,x,y,z,read};signs.add(s);return s;};
 const drop=s=>{assert.ok(signs.delete(s));};
 const view=createFacilityView(T,f,{sign,drop,plate:(id,kind)=>({id,kind})});
 view.root.updateMatrixWorld(true);
 return {...view,signs};
}

function clearSpine(v,id,a,b){
 const start=new T.Vector3(a.x,a.y,a.z),end=new T.Vector3(b.x,b.y,b.z);
 const line=new T.Raycaster(start,end.sub(start).normalize(),0,start.distanceTo(b)-.1);
 const first=line.intersectObject(v.root,true)[0];
 assert.ok(!first,id+' '+first?.object.material.userData.surface+' at '+first?.point.toArray());
}

test('Real fused shells, retained roofs, signs and sight lines for every profile × kit',()=>{
 let seen=0,total=0;
 for(const kit of Object.keys(skins))for(const p of cards){
  const f=plan(p,kit),v=render(f),q=f.station,id=p.id+' '+kit,b=f.b;
  assert.equal(v.root.name,'facility:s6');
  assert.equal(v.signs.size,1+f.entries.length);
  assert.deepEqual([...v.signs].map(s=>s.read().kind),['console',...f.entries.map(()=>'entry')]);
  const geometry=new Set();
  v.root.traverse(o=>{
   if(!o.isMesh)return;
   assert.ok(!o.material.color.toArray().some(v=>!Number.isFinite(v)));
   if(geometry.has(o.geometry))return;
   geometry.add(o.geometry);
   const p=o.geometry.getAttribute('position');
   assert.ok(p.count>0);
   o.geometry.computeBoundingSphere();
   assert.ok(Number.isFinite(o.geometry.boundingSphere.radius));
   total+=p.count;
  });
  assert.ok(geometry.size>=8,id);
  const roof=new T.Box3().setFromObject(v.root.children[0]);
  assert.ok(!roof.isEmpty(),id);
  if(p.fpsInterior){
   assert.ok(roof.min.y>=f.height+.15,id);
   for(const e of f.entries)clearSpine(v,id,{x:e.x+e.dx*2,y:1.66,z:e.z+e.dz*2},{x:b.x,y:1.66,z:b.z});
  }
  clearSpine(v,id,{...q.approach,y:1.66},q);
  const released=new Set();
  for(const geo of geometry)geo.addEventListener('dispose',()=>released.add(geo));
  v.dispose();assert.equal(v.signs.size,0);
  assert.equal(released.size,geometry.size);
  seen++;
 }
 assert.equal(seen,195);assert.ok(total>1e6);
});

test('Local outages dim this room and move its lever, unaffected neighbour, distance culling, no shared light mutation',()=>{
 const f=plan(cards.find(q=>q.id==='CB-SUP-01'));
 const a=render(f),b=render(f),p=f.station.approach;
 const tube=v=>v.root.getObjectsByProperty('isMesh',true).find(m=>m.material.userData.surface==='bcTube').material;
 const aLamp=tube(a),bLamp=tube(b),power=bLamp.emissiveIntensity;
 assert.notEqual(aLamp,bLamp);
 a.tick(p,{can:true},0,0);assert.equal(a.status.emissive.getHex(),0x69ffb3);
 const idle=a.lever.rotation.x;
 a.tick(p,{can:true},0,.6);assert.ok(a.lever.rotation.x>idle);
 a.tick(p,{why:'worked'},0);assert.equal(a.status.emissive.getHex(),0x4ab3ff);
 assert.equal(a.lever.rotation.x,1.64);
 for(const why of ['power','damage','off','air','water']){
  a.tick(p,{why},1);assert.equal(a.status.emissive.getHex(),0xff492b);
  assert.ok(a.lights.every(l=>l.dim));
  assert.ok(aLamp.emissiveIntensity<power*.1);
  assert.equal(bLamp.emissiveIntensity,power);
 }
 a.tick(p,{why:'stock'},0);assert.equal(aLamp.emissiveIntensity,power);
 assert.equal(a.status.emissive.getHex(),0xffae47);
 a.tick({x:110,z:0},{can:true},0);assert.ok(!a.frame.visible&&!a.interior.visible&&a.root.visible);
 a.tick({x:310,z:0},{can:true},0);assert.equal(a.root.visible,false);
 a.tick(p,{can:true},0);assert.ok(a.root.visible&&a.interior.visible&&a.frame.visible);
 a.dispose();b.dispose();
});
test.after(()=>{globalThis.document=real;});
