import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines} from '../../src/spee/rendering/figures.mjs';
import {dropshipCockpitFrame} from '../../src/spee/rendering/dropship-flight-view.mjs';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const ids=['ud4l','ud4l_cockpit','ud4l_hold','m577'];
initFigures(T);
await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(i=>[i,i]))});
import {createFlightDeck} from '../../src/spee/rendering/flight-deck.mjs';
import {createSpaceFlight} from '../../src/spee/game/space-flight.mjs';
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*9})},{get:(o,k)=>o[k]??noop});
 return {getContext:()=>ctx};
}};
import {cabinEye} from '../../src/spee/rendering/orbital-cabin-view.mjs';
import {M577} from '../../src/spee/core/motor-pool.mjs';

const near=(a,b,t=.00001)=>assert(Math.abs(a-b)<t,a+' vs '+b);
const vec=p=>new T.Vector3().copy(p);
function bench({crew=[],manifest,hasAPC=true}={}){
 const sim=createSpaceFlight({crew,manifest,hasAPC});
 const deck=createFlightDeck(T,sim),{pilot,ship,camera}=deck;
 let frame;
 function prepare(){
  frame=sim.observer();frame.camera={aspect:1.75};frame.quality=0;
  deck.prepare(frame,{clock:sim.s.time,dt:.05});
  const c=sim.cabin.read();
  if(!c)return;
  const p=cabinEye(c);
  const position=vec(p).applyMatrix4(pilot.matrixWorld);
  near(position.length(),0,.0001);
  const look=camera.getWorldDirection(new T.Vector3()).applyQuaternion(pilot.quaternion.clone().invert());
  const cp=Math.cos(p.pitch);
  near(look.y,Math.sin(p.pitch));near(look.x,cp*Math.sin(p.yaw));near(look.z,cp*Math.cos(p.yaw));
  return c;
 }
 const act=(k,a)=>{const q=sim.command(k,a);assert.ok(q.ok,k+' '+q.reason);};
 const done=(k,a)=>{act(k,a);let n=400;while(n--&&sim.cabin.read()?.busy)sim.step(.05);assert.ok(n>0);return prepare();};
 const objects=()=>{
  const meshes=[];
  pilot.traverseVisible(o=>{if(o.isMesh)meshes.push(o);});
  return meshes;
 };
 return {deck,pilot,ship,camera,sim,act,prepare,done,objects,close(){deck.dispose();sim.dispose();}};
}

test('orbital cabin · one rotating craft with the original canopy, four clamps and one M577 throughout transfer and control recovery',()=>{
 const t=bench({crew:[{id:'zielinski',name:'Zielinski',mount:{unit:'main',index:10}}],manifest:()=>[{location:'main',id:'lot1',units:1,slot:0}]});
 const {deck:d,pilot,ship,sim}=t,canopy=pilot.getObjectByName('ud4l_cockpit'),meshes=[];
 assert.ok(canopy);canopy.traverse(o=>{if(o.isMesh)meshes.push([o,o.geometry]);});
 const eye=dropshipCockpitFrame().eye;
 const p=sim.cabin.cab.seats[0];[p.x,p.y,p.z].forEach((a,i)=>near(a,eye[i]));
 const count=label=>{let n=0;d.scene.traverse(o=>{if(o.name===label)n++;});return n;};
 for(let trip=0;trip<2;trip++){
  t.act('ocWalk');let visits=0;
  while(sim.cabin.read().busy){
   const c=t.prepare(),q=c.moving??c.local;
   assert.equal(d.interior.gallery.cut,310);assert.equal(d.interior.gallery.treads.length,5);
   assert.equal(ship.root.parent,pilot);assert.equal(count('ud4l_hold'),1);assert.equal(count(M577.id),1);
   assert.equal(count('orbital-lot1'),1);
   assert.equal(d.interior.apc.root.parent,ship.root);assert.equal(d.interior.lift.clamps.length,4);
   for(const j of d.interior.lift.clamps)assert.equal(j.mount.userData.locked,true);
   const p=c.cargo.local;
   near(d.interior.apc.root.position.distanceTo(vec(p)),0);
   if(q.z>6.56&&q.z<6.74){
    visits++;
    assert.ok(Math.abs(d.interior.gallery.gates[0].position.x)>.59);
   }
   sim.step(.05);
  }
  assert.ok(visits>=2);const stable=t.prepare();
  assert.equal(stable.pilot,'Zielinski');
  const bay=t.done('ocBay');assert.ok(bay.view);
  const ray=new T.Raycaster(new T.Vector3(),d.camera.getWorldDirection(new T.Vector3()),.019,9);
  const hits=ray.intersectObject(d.interior.apc.root,true);
  assert.ok(hits.length&&hits[0].distance>.23);
  t.done('ocAlarm');assert.equal(d.interior.gallery.lamp.color.getHex(),0xff4924);
  t.done('ocPilot');
  assert.equal(d.interior,null);assert.equal(count(M577.id),0);assert.equal(count('ud4l_hold'),1);
  assert.equal(d.scene,ship.root.parent);assert.ok(pilot.visible);
  for(const [o,g] of meshes)assert.equal(o.geometry,g);
  if(!trip){t.act('undock');while(sim.s.plan)sim.step(.1);assert.equal(sim.s.mode,'station');}
 }
 t.close();
});
test('orbital cabin · six ray tests per physical CRT verify the four live panels from both access points and rear seat',()=>{
 const t=bench({crew:[{id:'zielinski',name:'Zielinski'}]});
 t.done('ocWalk');
 const failures=[];
 for(const [action,keys] of [['ocRear',['link','bay']],['ocStarboard',['repair']],['ocPort',['locks']]]){
  t.done(action);
  const meshes=t.objects();
  for(const {kind,plane,map} of t.deck.interior.tubes.panels){
   if(!keys.includes(kind))continue;
   assert.ok(map.version&&plane.visible);
   const {width:w,height:h}=plane.geometry.parameters;
   for(const x of [-.42,0,.42])for(const y of [-.38,.38]){
    const a=plane.localToWorld(new T.Vector3(x*w,y*h,0)),d=a.length();
    const ray=new T.Raycaster(new T.Vector3(),a.clone().normalize(),.019,d-.0005);
    const hit=ray.intersectObjects(meshes,false).find(a=>a.object!==plane);
    if(hit)failures.push([kind,x,y,hit.object.name,hit.object.parent?.name,hit.distance]);
    const v=a.project(t.camera);
    assert.ok(Math.abs(v.x)<.95&&Math.abs(v.y)<.95,[action,v.x,v.y]);
   }
  }
  t.done('ocPower');assert.ok(t.deck.interior.tubes.panels.every(p=>!p.plane.visible));t.done('ocPower');
 }
 t.close();assert.deepEqual(failures,[]);
});
test('orbital cabin · empty operation has no APC, restraint or independent airborne ramp',()=>{
 const t=bench({hasAPC:false});t.done('ocAuto');t.done('ocBay');
 const a=t.deck.interior;
 assert.equal(a.lift,null);assert.equal(a.apc,null);
 assert.equal(t.ship.root.getObjectByName('ud4l-cargo-restraints'),undefined);
 near(t.ship.root.userData.ramp.position.y,2.1);
 assert.equal(a.gallery.ladder.visible,false);
 t.done('ocPilot');assert.equal(t.deck.interior,null);t.close();
});
test('orbital cabin · all four real wheel-lock cameras look directly at their own guides and return to the console',()=>{
 const t=bench();t.done('ocAuto');t.done('ocPort');t.act('ocSecure');
 const first=()=>{
  const r=new T.Raycaster(new T.Vector3(),t.camera.getWorldDirection(new T.Vector3()),.019,9);
  return r.intersectObjects(t.objects(),false)[0];
 };
 for(const [k,id] of ['fr','rr','fl','rl'].entries()){
  for(let n=0;n<(k?18:9);n++)t.sim.step(.05);
  const c=t.prepare();
  assert.equal(c.scan,k);assert.equal(c.seat,-1);assert.equal(t.sim.cabin.pick(),null);
  const q=first();assert.equal(q.object.parent.name,'cargo-restraint-wheel_'+id);
  assert.equal(q.object.name,'restraint-guide');assert.ok(q.distance>1&&q.distance<1.6);
 }
 for(let n=0;n<11;n++)t.sim.step(.05);
 const c=t.prepare();
 assert.equal(c.scan,-1);assert.ok(c.verified);
 assert.equal(first().object.name,'tube-locks');t.close();
});
test('orbital cabin · ray picks the live UV service line, including the ten passenger readers and narrow portrait',()=>{
 const t=bench(),d=t.deck,sim=t.sim;
 const points={link:[[.7,'ocComms'],[.2,'ocTest']],bay:[[.4,'ocReload'],[.81,'ocSecure']],
  repair:[[.81,'ocRepair'],[.48,'ocCool'],[.25,'ocAid']],locks:[[.73,'ocSecure'],[.485,'ocReload']],brief:[[.5,'ocAid']]};
 const check=(kind,aspect)=>{
  const f=sim.observer();f.camera={aspect};f.quality=0;d.prepare(f,{clock:sim.s.time,dt:.05});
  const p=d.interior.tubes.panels.find(o=>o.kind===kind).plane;
  assert.ok(p.visible);const {height:h,width:w}=p.geometry.parameters;
  for(const [v,k] of points[kind])for(const x of [-.38,.38]){
   const a=p.localToWorld(new T.Vector3(x*w,(v-.5)*h,0)),dist=a.length();
   const r=new T.Raycaster(new T.Vector3(),a.clone().normalize(),.019,dist+.01);
   const hit=r.intersectObjects(t.objects(),false)[0];
   assert.ok(hit.object===p,hit.object.name+' obscures '+kind);
   const b=a.project(t.camera);
   assert.ok(Math.max(Math.abs(b.x),Math.abs(b.y))<1,[kind,b.x,b.y]);
   assert.equal(sim.cabin.pick((1+b.x)/2,(1-b.y)/2),k);
  }
 };
 t.done('ocWalk');
 for(const [action,keys] of [['ocRear',['link','bay']],['ocStarboard',['repair']],['ocPort',['locks']]]){
  t.done(action);
  for(const k of keys)for(const w of [1.71,390/844])check(k,w);
  t.done('ocPower');assert.equal(sim.cabin.pick(),null);t.done('ocPower');
 }
 for(let i=2;i<12;i++){
  const c=t.done('ocSeat',i);assert.equal(c.seat,i);
  for(const w of [1.71,390/844])check('brief',w);
 }
 t.done('ocPilot');assert.equal(sim.cabin.pick,undefined);t.close();
});
test('orbital cabin · front clearance along continuous passage through the hold bracing, folding displays and ten benches',()=>{
 const t=bench();
 let samples=0;
 function travel(k,a){
  t.act(k,a);
  while(t.sim.cabin.read()?.busy){
   const c=t.prepare();
   const beam=new T.Raycaster(new T.Vector3(),t.camera.getWorldDirection(new T.Vector3()),.001,.08);
   const p=beam.intersectObjects(t.objects(),false)[0];
   assert.ok(!p,[p?.object.parent?.name,p?.distance,JSON.stringify(c.local)].join(' / '));
   samples++;
   t.sim.step(.1);
  }
 }
 for(const k of ['ocWalk','ocRear','ocStarboard','ocPort','ocWalk'])travel(k);
 for(let i=2;i<12;i++)travel('ocSeat',i);
 travel('ocPilot');
 assert.ok(samples>350);t.close();
});
