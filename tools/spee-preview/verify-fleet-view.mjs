import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createTrafficView} from '../../src/spee/rendering/traffic-view.mjs';
import {BERTH_ROSTER,dutyHull} from '../../src/spee/game/fleet-watch.mjs';
import {createCareer} from '../../src/spee/game/career.mjs';
import {UD4L} from '../../src/spee/core/motor-pool.mjs';
let c=createCareer();
const cmd=(id,value)=>{const a=q.command(id,value);if(!a.ok)throw Error(id+' '+JSON.stringify(value)+' '+a.reason);};
let q;
function launch(){
 const p=c.duty.launch(UD4L.id).patrol;p.command('cargo');p.command('board');for(let i=0;i<580;i++)p.step(.05);
 const f=c.duty.navigation.depart();if(!f.ok)throw Error(f.reason);
 q=f.flight;
}
function restore(){
 c=createCareer({},JSON.parse(JSON.stringify(c.save())));q=c.duty.navigation.restore();
}
const t=()=>q.traffic,s=()=>t().status(),f=()=>s()?.visitor?.fleet;
const step=(seconds,i={})=>{for(let k=0;k<Math.round(20*seconds);++k)q.step(.05,i);}
const job=(action,id)=>cmd('traffic',{action,id});
const next=()=>cmd('traffic');
const wait=(once=false)=>{
 for(let n=0;n<2800;n++){
  if(!q.s.plan&&!s()?.durationS&&!t().visitor?.guide&&!f()?.phase&&!f()?.order)return;
  q.step(.05);if(once&&n===4)restore();
 }
 throw Error('timeout '+JSON.stringify(s()).slice(0,320));
};

const near=(x,y,n=1e-5)=>assert.ok(Math.abs(x-y)<n,x+' vs '+y);
function bench(){
 const scene=new T.Scene(),ship=new T.Group(),offset=new T.Vector3(),cam=new T.Quaternion(),angles=new T.Euler();
 let locale='fr';
 const view=createTrafficView(T,scene,{lang:()=>locale});
 const owned=new Set(),released=new Set();
 const track=o=>{
  if(owned.has(o))return;
  owned.add(o);
  if(o.isLight){
   const old=o.dispose.bind(o);o.dispose=()=>{released.add(o);old();};
  }else o.addEventListener('dispose',()=>released.add(o));
 };
 function draw(quality=2,lang='fr'){
  locale=lang;
  const frame=q.observer({sky:false});frame.quality=quality;
  const u=frame.traffic;
  if(!u){
   view.update(frame,offset,ship);
   assert.equal(view.stats().fleet,undefined);
   return {resident:0};
  }
  const w=u.walk;
  if(w){offset.copy(w.eye);view.eye(frame,cam,angles);}else offset.set(-30,19,-22);
  ship.rotation.set(-frame.pitch,frame.yaw,0,'YXZ');ship.position.copy(offset).negate();
  view.update(frame,offset,ship);scene.updateMatrixWorld(true);
  const a=view.stats().fleet;
  assert.equal(a.resident,u.fleet.length);assert.ok(a.detail<=quality+1&&a.resident<=6);
  assert.equal(a.aboard,w?u.active:null);
  const seen=new Set();let draws=0,vertices=0;
  for(const item of u.fleet){
   const root=view.group.getObjectByName('service-'+item.unitId);
   assert.ok(root&&!seen.has(root));seen.add(root);
   const p=new T.Vector3(0,dutyHull(item.unitId).size[1]*.5,0);
   root.localToWorld(p);p.add(offset);
   near(p.distanceTo(item.vector),0);
   root.traverse(o=>{
    if(o.isInstancedMesh||o.isLight)track(o);
    if(o.material)track(o.material);
    if(!o.geometry)return;
    assert.ok(o.matrixWorld.elements.every(Number.isFinite));
    track(o.geometry);
   });
   root.traverseVisible(o=>{if(o.geometry){draws++;vertices+=o.geometry.attributes.position.count;}});
   if(!w||u.active!==item.id){
    assert.equal(root.getObjectByName('patrol-interior'),undefined);continue;
   }
   const interior=root.getObjectByName('patrol-interior'),car=interior.getObjectByName('shaft');
   const dir=new T.Vector3(0,0,-1).applyQuaternion(cam).applyQuaternion(root.quaternion.clone().invert());
   near(dir.x,Math.sin(w.yaw)*Math.cos(w.pitch));near(dir.y,Math.sin(w.pitch));near(dir.z,Math.cos(w.yaw)*Math.cos(w.pitch));
   const sections=interior.children.filter(n=>n.name.startsWith('deck-')&&n.visible);
   if(car.visible){
    assert.equal(sections.length,0);
    const eye=car.worldToLocal(new T.Vector3());
    near(eye.x,0);near(eye.y,1.61);near(eye.z,0);
   }else{
    assert.equal(sections.length,1);assert.equal(sections[0].name,'deck-'+f().letter);
    const eye=root.worldToLocal(new T.Vector3()),p=t().visitor.player.local;
    near(eye.x,p.x);near(eye.y,p.y);near(eye.z,p.z);
   }
   const crew=interior.getObjectByName('ship-company');
   assert.equal(crew.children.length,4);
   for(const member of item.unit.crew)assert.ok(crew.getObjectByName(member.id));
   assert.equal(root.getObjectByName('hull-'+item.unitId),undefined);
  }
  assert.ok(draws<=218&&vertices<80000,'visible '+draws+' / '+vertices);
  return {...a,draws,vertices};
 }
 function dispose(){
  view.dispose();view.dispose();assert.equal(scene.children.length,0);
  assert.equal(owned.size,released.size,'undisposed '+[...owned].filter(k=>!released.has(k)).map(o=>o.type));
 }
 return {draw,dispose,view};
}
test('V204 six real hull contacts, one inhabited room, pressure transfer and resource release',()=>{
 const old=c.save();old.war.civilCredits=5000;c=createCareer({},old);
 for(const id of ['tadorne','brisant']){
  assert.ok(c.fleetBuild(id).ok);c.rest(12);
 }
 launch();assert.equal(t().read().watch.units.length,6);
 const {draw,dispose}=bench();
 for(const [i,id] of BERTH_ROSTER.entries()){
  const quality=i%3,lang=i%2?'fr':'en';
  draw(quality);
  job('go','fleet:'+id);wait();assert.equal(draw(quality).resident,6);
  next();wait();draw(quality);
  next();step(1.7);draw(quality);
  restore();draw(quality);wait();draw(quality,lang);
  const v=q.observer({sky:false}).traffic.walk.military.view;
  job('guide',v.ship.plan.decks[2].consoles[0].id);
  for(let n=0;n<800&&!v.ship.busy;n++)q.step(.05);
  assert.ok(v.ship.busy);step(.75);draw(quality,lang);
  wait();draw(quality);assert.equal(f().letter,'C');
  cmd('return');wait();assert.equal(q.s.mode,'berth');draw(quality);
 }
 dispose();
});
test('V204 paid yard has scaffolding and a scaffold-free successor at one stable berth',()=>{
 c=createCareer();assert.ok(c.fleetBuild('tadorne').ok);launch();
 const {draw,view,dispose}=bench();
 const count=()=>view.group.getObjectByName('service-tadorne').children.length;
 job('go','fleet:tadorne');wait();
 const a=draw(0),n=count();assert.equal(a.resident,5);
 cmd('warp',5000);for(let n=0;n<2100;n++)q.step(.1);cmd('warp',1);
 const b=draw(0);assert.equal(b.resident,5);
 assert.equal(c.fleet().yard,null);
 assert.notEqual(count(),n);assert.equal(s().unitId,'tadorne');
 dispose();
});
