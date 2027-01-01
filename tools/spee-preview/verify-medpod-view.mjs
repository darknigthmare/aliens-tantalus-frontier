import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createCareer} from '../../src/spee/game/career.mjs';
import {MEDPODS,POD_KEYS} from '../../src/spee/game/medpod.mjs';
import {initFigures} from '../../src/spee/rendering/figures.mjs';
import {createMedPodView} from '../../src/spee/rendering/medpod-view.mjs';
import {podWords} from '../../src/spee/rendering/medpod-screen.mjs';
// The browser suite checks the real pixels. Only a drawing surface is needed
// here for the stock eye material and switch labels.
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*9})},{get:(o,k)=>o[k]??noop});
 return {getContext:()=>ctx};
}};
initFigures(T);
function setup(id,role='rifleman'){
 const c=createCareer();c.wearRole(role);const o=c.pods;
 const camera=new T.PerspectiveCamera(60,1.67,.022,90);
 const root=new T.Group(),base=new T.Group(),lid=new T.Group(),beam=new T.Group(),slab=(w,h,d)=>new T.BoxGeometry(w,h,d);
 root.add(base);base.add(lid,beam);base.position.set(MEDPODS.pod.x,0,MEDPODS.pod.z);
 const v=createMedPodView(T,camera,{root,pod:{base,slab,lid,beam}},o,{look:{top:0x303030,legs:0x405040}});
 const unit=v.stations[id],advance=(t,calm=false)=>{
  o.step(t);v.update(Math.min(.05,t),7,calm);root.updateMatrixWorld(true);
 };
 advance(.1);assert.equal(unit.controls.bridge.visible,false);
 o.begin(id,{x:unit.q.x,z:unit.q.z+1.6,yaw:Math.PI,pitch:-.5});
 advance(8);
 return {c,o,v,unit,camera,advance,root,lid};
}
test('Buttons on physical bridges and visor reticles remain in view and pickable from portrait through ultrawide',()=>{
 for(const id of Object.keys(MEDPODS))for(const role of ['rifleman','comtech','smartgunner']){
  const {o,v,unit,camera,advance,root}=setup(id,role);
  for(const a of [.45,.65,1,1.5,16/9,2.38]){
   camera.aspect=a;advance(.05);
   const p=unit.controls.pickers;
   assert.equal(unit.controls.bridge.getObjectByName('physical').visible,!o.visor);
   for(const [i,b] of p.entries()){
    const s=b.getWorldPosition(new T.Vector3()).project(camera);
    assert.ok(Math.max(Math.abs(s.x),Math.abs(s.y))<1,id+' '+role+' '+a+' '+s.toArray());
    assert.equal(v.pick(s.x,s.y),POD_KEYS[i]);
    for(const x of [-.059,.059])for(const y of [-.031,.031]){
     const n=b.localToWorld(new T.Vector3(x,y,0)).project(camera);
     assert.ok(Math.abs(n.x)<1&&Math.abs(n.y)<1);
    }
   }
  }
  assert.equal(o.active.phase,'diagnosis');
  o.press('feed');advance(.05);assert.equal(podWords(o,true).primary,'backup');
  assert.match(podWords(o,false).header,/COURANT/);
  o.press('view');advance(.2,true);
  assert.equal(v.pick(0,0),'view');assert.ok(root.getObjectByName('patient').visible);
  o.release();advance(5);assert.equal(unit.controls.bridge.visible,false);
  v.dispose();assert.equal(root.getObjectByName('clinic'),undefined);
 }
});
test('Both tools move inwards together. The hood only opens after release and tool retraction',()=>{
 for(const id of ['pod','podLuxe']){
  const {v,unit,advance,o,lid}=setup(id);
  const x=()=>Math.abs(unit.base.worldToLocal(unit.base.getObjectByName('sensor').getWorldPosition(new T.Vector3())).x);
  const closed=()=>unit.corp?unit.windows.every(a=>a.rotation.z===0):lid.rotation.z===0;
  assert.ok(closed());const rest=x();o.press('apply');advance(1.7);
  assert.ok(rest-x()>.22);assert.ok(closed());assert.equal(o.active.tools,1);
  o.press('release');advance(.12);assert.ok(closed());advance(.24);advance(.35);
  assert.ok(!closed());assert.equal(o.active.tools,0);assert.ok(Math.abs(rest-x())<1e-6);
  v.dispose();
 }
});

test('The closest visible solid at every button is the switch itself throughout powered treatment',()=>{
 for(const id of ['pod','podLuxe'])for(const role of ['rifleman','comtech']){
  const {root,unit,advance,o,camera,v}=setup(id,role);
  o.press('apply');
  const ray=new T.Raycaster(),p=new T.Vector3(),v2=new T.Vector2();
  for(let i=0;i<42;i++){
   advance(.1);const solid=[];
   root.traverseVisible(obj=>{if(obj.isMesh&&(!obj.material.transparent||obj.userData.action))solid.push(obj);});
   for(const hit of unit.controls.pickers){
    p.setFromMatrixPosition(hit.matrixWorld).project(camera);
    ray.setFromCamera(v2.set(p.x,p.y),camera);
    const first=ray.intersectObjects(solid,false)[0]?.object;
    assert.equal(first?.userData.action,hit.userData.action,id+' '+role+' t='+(i/10)+' '+first?.parent?.name);
   }
  }
  v.dispose();
 }
});
