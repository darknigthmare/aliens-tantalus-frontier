import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines} from '../../src/spee/rendering/figures.mjs';
import {makeYardSet,buildMotor} from '../../src/spee/rendering/motor-forms.mjs';
import {trial} from '../../scripts/fixtures/orbital-v226.mjs';
import {TRAFFIC_RADIUS} from '../../src/spee/game/orbital-traffic.mjs';
import {createTrafficView,TRAFFIC_BUDGET} from '../../src/spee/rendering/traffic-view.mjs';

const near=(x,y,n=1e-5)=>assert.ok(Math.abs(x-y)<n,x+' vs '+y);
function bench(t){
 const scene=new T.Scene(),ship=new T.Group(),offset=new T.Vector3(),cam=new T.Quaternion(),angles=new T.Euler();
 let locale='fr';
 const v=createTrafficView(T,scene,{lang:()=>locale});
 const owned=new Set(),released=new Set();
 function track(o){
  if(owned.has(o))return;
  owned.add(o);
  if(o.isLight){
   // Three's point lights dispose their shadow with no public dispose event.
   const dispose=o.dispose.bind(o);o.dispose=()=>{released.add(o);dispose();};
  }else o.addEventListener('dispose',()=>released.add(o));
 }
 function draw(quality=2,lang='fr'){
  locale=lang;
  const f=t.sim.observer({sky:false});f.quality=quality;
  const w=f.traffic?.walk;
  if(w){offset.copy(w.eye);v.eye(f,cam,angles);}else offset.set(-30,19,-22);
  ship.rotation.set(-f.pitch,f.yaw,0,'YXZ');ship.position.copy(offset).negate();
  v.update(f,offset,ship);scene.updateMatrixWorld(true);
  const stats=v.stats();
  assert.ok(stats.resident<=TRAFFIC_BUDGET.rows&&stats.detail<=TRAFFIC_BUDGET.detail[quality]);
  const ids=new Set();
  for(const a of v.group.children.filter(o=>o.name.startsWith('orbit-'))){
   assert.ok(!ids.has(a.name));ids.add(a.name);
   const id=a.name.slice(6),q=f.traffic.contacts.find(q=>q.id===id);
   if(id==='rescue'&&(f.traffic.tow!==null||f.traffic.status?.phase==='recoverPod'))continue;
   assert.ok(q&&q.distanceM<=TRAFFIC_RADIUS);
   const origin=a.position.clone().add(offset);near(origin.length(),q.distanceM);
   near(origin.distanceTo(q.vector),0);
  }
  assert.equal(ids.size,stats.resident);
  let rows=0,vertices=0;
  v.group.traverse(o=>{
   if(o.userData.owned)for(const m of o.userData.owned)track(m);
   if(o.isInstancedMesh||o.isLight)track(o);
   if(o.material)track(o.material);
   if(!o.geometry)return;
   assert.ok(o.matrixWorld.elements.every(Number.isFinite));
   track(o.geometry);
   rows++;vertices+=o.geometry.attributes.position.count;
  });
  assert.ok(rows<145&&vertices<190000,rows+' meshes and '+vertices+' vertices in '+stats.area);
  if(w){
   const root=v.room.group,local=root.worldToLocal(new T.Vector3());
   near(local.x,w.x);near(local.y,1.59);near(local.z,w.z);
   const forward=new T.Vector3(0,0,-1).applyQuaternion(cam).applyQuaternion(root.quaternion.clone().invert());
   near(forward.x,Math.sin(w.yaw)*Math.cos(w.pitch));near(forward.y,Math.sin(w.pitch));
   near(forward.z,Math.cos(w.yaw)*Math.cos(w.pitch));
  }
  return {...stats,rows,vertices};
 }
 function clear(){
  v.update({},offset,ship);assert.equal(v.group.children.length,0);
  const missing=[...owned].filter(k=>!released.has(k));
  assert.deepEqual(missing.map(k=>k.type),[]);
 }
 function dispose(){
  clear();v.dispose();v.dispose();assert.equal(v.stats().closed,true);assert.equal(scene.children.length,0);
  t.sim.dispose();
 }
 return {draw,clear,dispose,v,ship};
}
test('GAL-05/06 · V211 geometry, shared-detail limits, metres and eviction in three quality levels',()=>{
 assert.equal(TRAFFIC_BUDGET.extent,TRAFFIC_RADIUS);
 const t=trial(),b=bench(t);
 const outer=b.draw(0);
 assert.equal(outer.resident,10);assert.equal(outer.detail,0);
 t.reach('port');
 const results=[0,1,2].map(q=>b.draw(q));
 assert.ok(results[0].detail===2&&results[2].detail>=3);
 assert.ok(results.every(q=>q.resident===10));
 console.log('Earth port rows / vertices',results.map(q=>[q.rows,q.vertices]));
 b.clear();b.draw(0);t.command('return');t.arrive();
 t.command('travel',{bodyId:'moon'});t.advance(.1);assert.equal(b.draw().resident,0);
 t.arrive();assert.ok([null,'sol/moon'].includes(b.draw().area));
 t.reach('port');const nearMoon=b.draw(1);assert.equal(nearMoon.area,'sol/moon');assert.ok(nearMoon.detail>0);b.dispose();
});
test('GAL-05 · the eye stays on the deck in both galleries and the hatch follows power, including reload and language changes',()=>{
 for(const id of ['port','wreck']){
  const t=trial(),b=bench(t);t.visit(id);
  const start=b.draw();assert.equal(start.room,'sol/earth/'+id+'/fr');assert.equal(start.resident,9);
  assert.ok(!b.v.group.getObjectByName('orbit-'+id));
  const root=b.v.room.group;
  t.advance(.38,{forward:1,yaw:.55,pitch:-.19});b.draw(0);
  t.restore();b.draw(2,'en');assert.equal(root.parent,null);
  t.use(id==='port'?'fuel':'breaker');b.draw(1,'en');
  assert.equal(t.sim.observer({sky:false}).traffic.walk.open,true);
  t.act('leave');t.arrive();b.draw();t.tap();b.draw();
  assert.equal(b.v.room,null);assert.ok(b.v.group.getObjectByName('orbit-'+id));b.dispose();
 }
});
test('GAL-06 · one physical pod follows the shuttle, with four lines and two yokes, until delivery',async()=>{
 const t=trial(),b=bench(t);
 t.reach('rescue');b.draw(0);t.tap();t.advance(2.4);b.draw(1);
 const group=b.v.group,cables=group.getObjectByName('rescue-hoist'),pod=group.getObjectByName('orbit-rescue');
 assert.equal(cables.count,10);assert.ok(cables.instanceMatrix.array.every(Number.isFinite));
 t.arrive();t.restore();b.draw(0);
 assert.equal(group.getObjectByName('orbit-rescue'),pod);
 const local=pod.position.clone().sub(b.ship.position).applyQuaternion(b.ship.quaternion.clone().invert());
 near(local.y,-5.7);near(local.z,-2.25);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 initFigures(T);
 const buf=readFileSync(new URL('../spee-assets/models/ud4l.glb',import.meta.url));
 await loadMachines(T,{parse:async()=>loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),''),urls:{ud4l:'ud4l'}});
 const K=makeYardSet(T),hull=buildMotor(K,t.sim.spec,null),ray=new T.Raycaster();
 hull.update(t.s.main,.05,8,{turntable:true,wing:1});hull.root.updateMatrixWorld(true);
 // Transform each cable end back to the real ship, then cast upwards to the
 // skin at that X/Z. This catches floating eyes invisible in a cockpit shot.
 const matrix=new T.Matrix4(),localPoint=new T.Vector3(),up=new T.Vector3(0,1,0);
 for(const index of [0,2,5,7]){
  cables.getMatrixAt(index,matrix);
  localPoint.set(0,-.5,0).applyMatrix4(matrix).sub(b.ship.position).applyQuaternion(b.ship.quaternion.clone().invert());
  const endY=localPoint.y;
  ray.set(localPoint.setY(0),up);
  const hits=ray.intersectObject(hull.root,true).filter(h=>h.object.visible&&h.object.parent?.visible!==false);
  assert.ok(hits.length&&endY>=hits[0].point.y&&endY-hits[0].point.y<.06,localPoint.toArray().join(', '));
 }
 K.drop();
 t.reach('port');b.draw();assert.equal(group.getObjectByName('orbit-rescue'),pod);
 t.tap();t.arrive();b.draw();
 assert.equal(group.getObjectByName('orbit-rescue'),undefined);
 assert.equal(cables.parent,null);assert.equal(t.t.read().recovered,1);
 b.dispose();
});
