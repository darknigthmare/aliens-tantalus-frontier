import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines} from '../../src/spee/rendering/figures.mjs';
import {machineReady} from '../../src/spee/rendering/machine-models.mjs';
import {makeYardSet,buildMotor} from '../../src/spee/rendering/motor-forms.mjs';
import {MOTORS,M577,UD4L} from '../../src/spee/core/motor-pool.mjs';
import {HULLS} from '../../src/spee/game/shipyard.mjs';
import {createPatrol} from '../../src/spee/game/patrol.mjs';

import {strikeCraft,tickEquipment,fieldPatch} from '../../src/spee/game/patrol-motion.mjs';
import {createPatrolWake} from '../../src/spee/rendering/patrol-wake.mjs';
import {createPatrolSound} from '../../src/spee/rendering/patrol-sound.mjs';
import {sampleMotor,planeHeight,patrolAir} from '../../src/spee/rendering/patrol-signals.mjs';
import {createCloudBanks} from '../../src/spee/rendering/patrol-atmosphere.mjs';
import {RIBBON as R} from '../../src/spee/rendering/patrol-ribbons.mjs';
import {SHAPE as S} from '../../src/spee/rendering/effect-batch.mjs';

const list=[...MOTORS,...HULLS],loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const ids=['ud4l','ud4l_cockpit','ud4l_hold','m577','p5000','uscss_nostromo','uss_sulaco','derelict_hull'];
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
initFigures(T);

const spawn=id=>createPatrol({id,trial:true,avp:true});
const command=(sim,action,arg)=>assert.deepEqual(sim.command(action,arg),{ok:true},action);
const byShape=shape=>list.find(q=>q.shape===shape).id;
const extent=(batch,tag,kind)=>{
 const a=batch.mesh.geometry.getAttribute(tag),hits=[];
 for(let i=0;i<batch.count;i++)if((tag==='kind'?a.getX(i):a.getW(i))===kind)hits.push(i);
 return hits;
};
const rows=(wake,kind)=>extent(wake.ribbons,'kind',kind);
const particles=(wake,shape)=>extent(wake.batch,'aEnd',shape);
const assertFinite=batch=>{
 assert.ok(batch.count<=batch.capacity);assert.equal(batch.mesh.visible,batch.count>0);
 assert.equal(batch.mesh.geometry.instanceCount,batch.count);
 for(const [name,a] of Object.entries(batch.mesh.geometry.attributes)){
  assert.ok(a.array.subarray(0,batch.count*a.itemSize).every(Number.isFinite),name);
 }
};
function rig(sim,quality=.45){
 const K=makeYardSet(T),root=new T.Group(),camera=new T.PerspectiveCamera(74,1.56,.04,4600);
 const lamps=[new T.SpotLight(),new T.SpotLight()],moving=new Map();
 for(const unit of ['main','apc'])if(sim.s[unit]){
  const m=buildMotor(K,sim.spec(unit),unit==='main'?sim.loader?.arms:null);
  root.add(m.root);moving.set(unit,m);
 }
 const stage={surfaceHeight:sim.chart.ocean?()=>0:sim.chart.ground};
 const wake=createPatrolWake(K,root,sim,moving,stage,lamps,quality);
 function render(options={},dt=.1){
  for(const [unit,b] of moving){
   b.update(sim.s[unit],dt,sim.s.time,{cargo:unit==='main'&&!!sim.cargo?.present});
   b.root.visible=sim.s.camera!=='cockpit'||sim.s.seat?.unit!==unit;
  }
  for(const e of sim.drain())wake.event(e);
  const v=sim.body();
  camera.position.set(v.x,v.y+3.1,v.z-14);camera.quaternion.identity();
  wake.update(dt,camera,options);
 }
 function run(n,input={},fn=null){
  for(let i=0;i<n;i++){sim.step(.1,input);render();fn?.(sim,i);}
 }
 function drop(){
  wake.dispose();K.drop();
  assert.equal(K.own.size,0);
  for(const b of [wake.batch,wake.ribbons,wake.canopy])assert.equal(b.mesh.parent,null);
 }
 return {K,root,sim,moving,camera,lamps,wake,run,render,drop};
}

test('357 pilot presentations use finite, bounded effects and leave simulation state untouched',async()=>{
 await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(k=>[k,k]))});
 assert.ok(ids.every(machineReady));assert.equal(list.length,357);
 for(const card of list){
  const sim=spawn(card.id),g=rig(sim),v=sim.s.main,spec=sim.spec('main');
  const sky=spec.envelope==='sky',ship=spec.envelope==='orbit';
  Object.assign(v,{vx:1.4,vy:sky?-17:0,vz:6,speed:Math.max(1,spec.top*.71),on:true,airborne:sky,
   pitch:.13,roll:-.08,yaw:.52,burn:.34,flaps:.53,gear:.67,stress:.57});
  if(sky)v.y=310;
  if(spec.envelope==='land'){v.z=66;v.y=sim.chart.ground(v.x,v.z);}
  for(let i=0;i<3;i++){
   sim.s.time+=.1;v.z+=1.3;
   const before=JSON.stringify(sim.s);g.render();
   assert.equal(JSON.stringify(sim.s),before,card.id);
   assertFinite(g.wake.batch);assertFinite(g.wake.ribbons);
  }
  if((sky||ship)&&spec.shape!=='arc')assert.ok(rows(g.wake,R.jet).length,card.id);
  if(spec.shape==='arc')assert.ok(particles(g.wake,S.glow).length,card.id);
  assert.ok(g.lamps.every(o=>o.position.toArray().every(Number.isFinite)),card.id);
  g.drop();
 }
});

test('both ramps, orbital transfer, clouds, landing, unload, return and berth leave no ghost APC trail',()=>{
 const sim=spawn(UD4L.id),g=rig(sim,.75),{wake}=g,seen=new Set();
 const inspect=()=>{
  const m=sampleMotor(sim);seen.add(sim.activity);
  if(!sim.cargo.ready)assert.equal(rows(wake,R.tyre).length,0);
  if(m.gear)seen.add('gear-travel');
  if(m.on&&m.thrust>.1&&rows(wake,R.jet).length>=8)seen.add('powered');
  if(m.entry>.32&&rows(wake,R.vortex).length>3)seen.add('shear');
  if(m.bank>.68&&wake.canopy.mesh.material.uniforms.moisture.value>.2)seen.add('condensation');
  if(m.clearance<5&&!m.hangar&&particles(wake,S.vapour).length)seen.add('wash');
  assertFinite(wake.batch);assertFinite(wake.ribbons);
 };
 command(sim,'cargo');command(sim,'board');g.run(250);
 assert.equal(sim.cargo.state.phase,'secured');
 command(sim,'go');g.run(420,{},inspect);
 assert.equal(sim.zone().id,'haven');assert.equal(rows(wake,R.jet).length,0);
 command(sim,'cargo');g.run(230);assert.equal(sim.cargo.state.phase,'deployed');
 command(sim,'cargo');g.run(240);assert.equal(sim.cargo.state.phase,'secured');
 command(sim,'return');g.run(520,{},inspect);assert.equal(sim.zone().id,'home');
 command(sim,'cargo');g.run(270);assert.equal(sim.cargo.state.phase,'parked');
 for(const phase of ['ignition','bay','orbit','entry','clouds','hover','ground','hangar','gear-travel','powered','shear','condensation','wash']){
  assert.ok(seen.has(phase),phase);
 }
 assert.equal(rows(wake,R.jet).length,0);assert.equal(rows(wake,R.vortex).length,0);assert.equal(wake.spill.intensity,0);
 g.drop();
});

test('nozzle mounts follow the rendered hull and a port failure only removes port thrust',()=>{
 const sim=spawn(UD4L.id),g=rig(sim,1),v=sim.s.main,{wake}=g;
 Object.assign(v,{x:39,y:135,z:172,yaw:1.37,pitch:.16,roll:-.32,airborne:true,speed:41,on:true,burn:.46});
 sim.s.time=2;g.render();
 const mounts=()=>{
  const a=wake.ribbons.mesh.geometry.getAttribute('startPoint');
  const inv=g.moving.get('main').root.matrixWorld.clone().invert();
  return rows(wake,R.jet).map(i=>new T.Vector3(a.getX(i),a.getY(i),a.getZ(i)).applyMatrix4(inv));
 };
 const first=mounts();assert.equal(first.length,10);
 for(const side of [-1,1])for(const point of [[1.455,5.95,-5.22],[2.925,4.53,1.22],[2.497,4.15,-2.694],[2.497,4.15,-4.344]]){
  const [x,y,z]=point;assert.ok(first.some(p=>p.distanceTo(new T.Vector3(x*side,y,z))<.00005),point);
 }
 assert.ok(strikeCraft(v,UD4L,'port',165)>0);tickEquipment(v,.1);sim.s.time+=.1;g.render();
 assert.ok(mounts().length&&mounts().every(p=>p.x<0));
 assert.ok(rows(wake,R.fire).length);assert.ok(particles(wake,S.streak).length);
 v.y=720;sim.s.time+=.1;g.render();assert.equal(rows(wake,R.fire).length,0);
 assert.ok(fieldPatch(v,UD4L,true));v.y=120;sim.s.time+=3;g.render();
 assert.equal(mounts().length,10);assert.equal(rows(wake,R.fire).length,0);
 v.on=false;sim.s.time+=3;g.render();assert.equal(rows(wake,R.jet).length,0);
 g.drop();
});

test('surface height follows the actual triangle split and animated waves',()=>{
 const geom=new T.PlaneGeometry(10,10,5,5);geom.rotateX(-Math.PI*.5);
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({side:T.DoubleSide}));
 mesh.position.y=-.17;mesh.updateWorldMatrix(true,false);const pos=geom.attributes.position;
 const sample=planeHeight(mesh,10,5),r=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 for(let round=0;round<3;round++){
  for(let i=0;i<pos.count;i++)pos.setY(i,Math.sin(i*.72+round)*1.32);
  for(let i=0;i<38;i++){
   const x=(i*78%53)/5.5-4.9,z=(i*32%41)/4.3-4.7;
   r.set(new T.Vector3(x,5,z),down);
   const hit=r.intersectObject(mesh)[0];
   assert.ok(hit&&Math.abs(hit.point.y-sample(x,z))<.00001);
  }
 }
 geom.dispose();mesh.material.dispose();
});

test('M577 leaves four contact splashes, rear tyre impressions and dust only on loose or wet ground',()=>{
 const sim=spawn(M577.id),g=rig(sim,.75),{wake}=g,v=sim.s.main;
 command(sim,'board');g.run(38);assert.equal(sim.role(),'driver');
 const seen=new Set();
 g.run(83,{forward:1},()=>{
  if(v.z<14){assert.equal(rows(wake,R.tyre).length,0);seen.add('pad');}
  if(v.z>37&&v.z<70&&particles(wake,S.vapour).length&&rows(wake,R.tyre).length)seen.add('dust');
  if(v.z>84&&v.z<94&&particles(wake,S.drops).length&&particles(wake,S.ring).length>=2){
   seen.add('mud');const a=wake.ribbons.mesh.geometry.getAttribute('startPoint');
   const left=rows(wake,R.tyre).filter(i=>a.getX(i)>0);
   assert.ok(left.length);assert.ok(Math.abs(a.getX(left[0])-v.x-1.22)<.055);
  }
 });
 assert.deepEqual([...seen],['pad','dust','mud']);
 g.run(45,{brake:true});g.run(166);
 assert.equal(rows(wake,R.tyre).length,0);assert.equal(particles(wake,S.drops).length,0);
 assert.ok(g.lamps.every(o=>o.intensity>0));command(sim,'lights');g.run(1);
 assert.ok(g.lamps.every(o=>o.intensity===0));
 g.drop();
});

test('tracked and two-wheel vehicles leave the right number of tracks, hover produces downwash',()=>{
 for(const shape of ['tank','bike','hover']){
  const sim=spawn(byShape(shape)),g=rig(sim),{wake}=g;
  command(sim,'board');g.run(42);g.run(47,{forward:1});
  const tread=rows(wake,R.tread),tyre=rows(wake,R.tyre);
  if(shape==='hover'){
   assert.equal(tread.length+tyre.length,0);assert.ok(particles(wake,S.vapour).length);
  }else if(shape==='tank'){
   assert.ok(tread.length>4);assert.equal(tyre.length,0);
  }else {
   assert.equal(tread.length,0);assert.ok(tyre.length);
   const p=wake.ribbons.mesh.geometry.getAttribute('startPoint');assert.ok(tyre.every(i=>Math.abs(p.getX(i))<.01));
  }
  g.drop();
 }
});

test('bow wake splits on water, underwater propulsion cavitates and neither emits jet flame',()=>{
 for(const shape of ['boat','hydrofoil','pod']){
  const sim=spawn(byShape(shape)),g=rig(sim),{wake}=g;
  g.run(36,{forward:1,vertical:-1});
  assert.equal(rows(wake,R.jet).length,0);assert.equal(rows(wake,R.tyre).length,0);
  if(shape==='pod'){
   assert.ok(sim.body().y< -2);assert.ok(particles(wake,S.bubbles).length);
   assert.equal(rows(wake,R.foam).length,0);
  }else {
   const foam=rows(wake,R.foam),a=wake.ribbons.mesh.geometry.getAttribute('startPoint');
   assert.ok(foam.some(i=>a.getX(i)>1)&&foam.some(i=>a.getX(i)<-1));
   assert.ok(particles(wake,S.drops).length);
  }
  g.drop();
 }
});

test('moving maglev, tram brakes and lift do not leave tyre marks',()=>{
 for(const shape of ['maglev','tram','lift']){
  const sim=spawn(byShape(shape)),g=rig(sim);
  g.run(26,{forward:1});assert.ok(sim.body().speed>2);
  assert.equal(rows(g.wake,R.tyre).length,0);assert.equal(rows(g.wake,R.jet).length,0);
  if(shape==='maglev')assert.ok(rows(g.wake,R.light).length>=4);
  sim.s.brake=true;g.run(1,{brake:true});
  if(shape!=='maglev')assert.ok(particles(g.wake,S.streak).length);
  g.drop();
 }
});

test('real time, weather and cockpit drive condensation; comfort and disabled shake are independent',()=>{
 const sim=spawn(UD4L.id),g=rig(sim),v=sim.s.main,{wake,camera}=g;
 command(sim,'board');g.run(42);
 sim.s.camera='cockpit';Object.assign(v,{x:40,z:32,y:257,speed:57,vy:-32,on:true,airborne:true,stress:.91});
 sim.s.time=21.43;
 g.render({shakeOn:true});
 assert.ok(camera.quaternion.angleTo(new T.Quaternion())>.0001);assert.ok(wake.canopy.mesh.visible);
 const glass=wake.canopy.mesh.material.uniforms;
 assert.ok(glass.moisture.value>.1);
 sim.s.time+=.1;g.render({shakeOn:false});assert.equal(camera.quaternion.w,1);
 const clock=glass.time.value;
 sim.s.time+=.1;g.render({calmOn:true,shakeOn:true});assert.equal(camera.quaternion.w,1);
 assert.equal(glass.time.value,clock);assert.equal(glass.rate.value,0);
 const peak=sampleMotor(sim);assert.ok(peak.turbulence>.12);assert.equal(peak.bank,1);
 sim.s.weather=0;assert.equal(sampleMotor(sim).turbulence,0);
 sim.s.camera='chase';sim.s.time+=.1;g.render();assert.equal(wake.canopy.mesh.visible,false);
 const dimensions=[];
 for(const quality of [.45,.75,1]){
  const clouds=createCloudBanks(g.K,g.root,sim,quality,new T.Color());
  dimensions.push(clouds.mesh.geometry.instanceCount);
  clouds.update(patrolAir(sim.chart,{x:0,y:780,z:-780}));assert.equal(clouds.mesh.visible,false);
  clouds.update(patrolAir(sim.chart,v));assert.equal(clouds.mesh.visible,true);
 }
 assert.deepEqual(dimensions,[56,80,112]);
 g.drop();
});

test('crew fire is drawn once at its event position; no aiming-only flash or invisible runaway particles',()=>{
 const sim=spawn(M577.id),g=rig(sim),{wake}=g;
 g.render();assert.equal(particles(wake,S.cone).length,0);
 const from={x:-3,y:1.55,z:2},end={x:-3,y:1.6,z:10};
 wake.event({key:'crewShot',id:'lindholm',weapon:'m41a_pulse_rifle',hit:true,from,end});
 g.render();const fired=particles(wake,S.cone);
 assert.equal(fired.length,1);assert.equal(wake.batch.mesh.geometry.getAttribute('aStart').getX(fired[0]),-3);
 assert.ok(particles(wake,S.streak).length);
 sim.s.time+=.1;g.render();assert.equal(particles(wake,S.cone).length,0);
 for(let i=0;i<560;i++)wake.event({key:'crewShot',hit:true,from,end});
 sim.s.time+=.1;g.render();assertFinite(wake.batch);assert.equal(wake.batch.count,wake.batch.capacity);
 sim.s.time+=3;g.render();assert.equal(particles(wake,S.streak).length,0);
 g.drop();
});

test('ribbon storage survives long-running motion, sharp turns, culling and time jumps',()=>{
 const sim=spawn(M577.id),g=rig(sim,.45),{wake}=g,v=sim.body();
 Object.assign(v,{on:true,speed:23,burn:.3,x:101,z:100});
 for(let i=0;i<640;i++){
  sim.s.time+=.032;v.z+=.73;g.render();
  assert.ok(wake.ribbons.count<=wake.ribbons.capacity);
 }
 assert.equal(wake.ribbons.count,wake.ribbons.capacity);
 v.yaw=Math.PI;sim.s.time+=.1;g.render();
 v.z+=360;sim.s.time+=.1;g.render();
 const geo=wake.ribbons.mesh.geometry;
 for(const i of rows(wake,R.tyre))assert.ok(Math.abs(geo.getAttribute('startPoint').getZ(i)-geo.getAttribute('endPoint').getZ(i))<14);
 v.on=false;v.speed=0;sim.s.time+=15;g.render();assert.equal(rows(wake,R.tyre).length,0);
 g.camera.position.set(1230,20,821);sim.s.time+=.1;wake.update(.1,g.camera);
 assert.equal(wake.batch.count,0);assert.equal(wake.ribbons.count,0);
 g.drop();
});

// Minimal real-time scheduling spy; signal levels are measured separately in Chromium.
function desk(){
 const sources=[],targets=[],fx={name:'fx'},amb={name:'amb'};
 const param=()=>({
  value:0,cancelScheduledValues(){},
  setTargetAtTime(value,t,tau){assert.ok([value,t,tau].every(Number.isFinite)&&tau>0);this.value=value;targets.push({value,t});},
  linearRampToValueAtTime(value){assert.ok(Number.isFinite(value));},
  exponentialRampToValueAtTime(value){assert.ok(value>0);},
  setValueAtTime(value){this.value=value;}
 });
 function node(){
  return {gain:param(),pan:param(),frequency:param(),Q:param(),playbackRate:param(),
   connect(n){this.target=n;},disconnect(){this.target=null;},start(){this.started=true;},
   stop(t){if(t===undefined)this.stopped=true;}};
 }
 function source(){const s=node();sources.push(s);return s;}
 const c={currentTime:0,createGain:node,createOscillator:source,createBufferSource:source,createBiquadFilter:node,createStereoPanner:node};
 const bench={c,fx,amb,noise:{}};
 return {c,fx,amb,targets,sources,bench:()=>bench};
}

test('mixer is lazy, changes with throttle and stops every voice, including pending latches',()=>{
 for(const shape of ['drop','wing','apc','rover','tank','bike','probe','loader','hover','tram','lift','maglev','boat','pod','carrier']){
  const sim=spawn(byShape(shape)),mix=desk(),v=sim.body();
  let ready=false;
  const sound=createPatrolSound({bench:()=>ready?mix.bench():null},sim);
  sound.update();assert.equal(sound.voices,0);
  ready=true;sound.update();assert.equal(sound.voices,8);
  const low=mix.sources[0].frequency.value;
  sim.s.time=mix.c.currentTime=.1;Object.assign(v,{on:true,burn:.31,speed:14,gear:.9,door:.75});
  sound.update();
  assert.ok(mix.sources[0].frequency.value>low,shape);
  assert.ok(mix.targets.some(e=>e.t>.3&&e.value===0),'modal release');
  const held=sound.voices;
  sim.s.time=mix.c.currentTime=.2;v.gear=1;v.door=1;sound.update();
  assert.ok(sound.voices>held);
  for(let n=0;n<48;n++)sound.event({key:'contact'});
  assert.equal(sound.voices,18);
  const buses=new Set();
  for(const src of mix.sources){
   let target=src;while(target?.target)target=target.target;
   buses.add(target.name);
  }
  assert.deepEqual([...buses].sort(),['amb','fx']);
  sound.dispose();sound.update();sound.event({key:'contact'});assert.equal(sound.voices,0);
  assert.ok(mix.sources.every(n=>n.started&&n.stopped&&!n.target));
 }
});
test('a secured APC has no independent engine voice and receives its own mix when deployed',()=>{
 const sim=spawn(UD4L.id),mix=desk(),sound=createPatrolSound(mix,sim);
 function run(action,n){
  command(sim,action);
  for(let i=0;i<n;i++)sim.step(.1);
  mix.c.currentTime=sim.s.time;sound.update();
 }
 command(sim,'cargo');run('board',250);
 assert.equal(sim.cargo.state.phase,'secured');assert.equal(sound.voices,8);
 run('go',430);run('cargo',230);
 assert.equal(sim.cargo.state.phase,'deployed');assert.equal(sound.voices,16);
 run('cargo',240);assert.equal(sim.cargo.state.phase,'secured');assert.equal(sound.voices,8);
 sound.dispose();assert.equal(sound.voices,0);
});
test('mud accumulates on rotating wheels, standing water splashes and dry tread clears over time',()=>{
 const sim=spawn(M577.id),v=sim.body(),g=rig(sim,.75);
 v.z=81;v.speed=6;v.on=true;
 for(let i=0;i<5;i++){sim.s.time+=.1;v.rotor+=.14;g.render();}
 assert.ok(particles(g.wake,S.film).length);assert.equal(rows(g.wake,R.foam).length,0);
 const old=g.wake.batch.mesh.geometry.getAttribute('aStart'),id=particles(g.wake,S.film)[0],y=old.getY(id);
 v.rotor+=.81;sim.s.time+=.1;g.render();assert.notEqual(old.getY(id),y);
 for(let i=0;i<9;i++){sim.s.time+=.1;v.z=84+i*.73;g.render();}
 assert.ok(rows(g.wake,R.foam).length);assert.ok(particles(g.wake,S.ring).length);
 v.z=120;v.speed=0;
 for(let i=0;i<180;i++){sim.s.time+=.2;g.render();}
 assert.equal(particles(g.wake,S.film).length,0);
 g.drop();
});

test('The roof and nose flash at their own accepted sockets, decay independently and are dimmed in comfort mode',()=>{
 for(const calmOn of [false,true]){
  const sim=spawn(M577.id),g=rig(sim,.75),{wake}=g;
  g.render();
  const fire=(turret,x,barrel)=>wake.event({key:'mountShot',unit:'main',turret,barrel,from:{x,y:1.55,z:2},end:{x,y:1.6,z:10},hit:true});
  fire('roof',-.14,0);fire('nose',.24,1);g.render({calmOn});
  const fired=particles(wake,S.cone),geometry=wake.batch.mesh.geometry;
  assert.equal(fired.length,2);
  assert.deepEqual(fired.map(i=>Math.round(geometry.getAttribute('aStart').getX(i)*100)),[24,-14]);
  assert.equal(particles(wake,S.line).length,2);
  assert.equal(particles(wake,S.streak).length>0,!calmOn);
  assert.equal(wake.spill.intensity>17,!calmOn);
  sim.s.time+=.075;g.render({calmOn});assert.equal(particles(wake,S.cone).length,1);
  sim.s.time+=.06;g.render({calmOn});assert.equal(particles(wake,S.cone).length,0);
  assert.equal(particles(wake,S.line).length,0);
  g.drop();
 }
});

test('Actual M577 exercises alternate mounting points, confirm hits and stop at the selector',()=>{
 const sim=spawn(M577.id),g=rig(sim,.75),{wake}=g;
 command(sim,'board');g.run(40);
 command(sim,'exercise');command(sim,'seat',1);g.run(30);
 for(const turret of ['roof','nose']){
  if(turret==='nose'){command(sim,'turret','select');g.run(5);}
  const starts=[],hits=[];
  for(let i=0;i<8;i++){
   sim.step(.1,{fire:true});
   const events=sim.drain();
   for(const e of events)wake.event(e);
   g.render();
   const shot=events.find(e=>e.key==='mountShot');
   if(!shot)continue;
   assert.equal(shot.turret,turret);assert.equal(shot.barrel,starts.length%2);
   const cone=particles(wake,S.cone)[0];assert.notEqual(cone,undefined);
   const at=new T.Vector3().fromBufferAttribute(wake.batch.mesh.geometry.getAttribute('aStart'),cone);
   assert.ok(at.distanceTo(shot.from)<.001);
   starts.push(at);hits.push(shot.hit);
  }
  assert.ok(starts.length>=4);assert.ok(starts[0].distanceTo(starts[1])>.18);
  if(turret==='roof')assert.ok(hits.some(Boolean));
 }
 const before=sim.s.shots;
 command(sim,'turret','safe');g.run(6,{fire:true});
 assert.equal(sim.s.shots,before);assert.equal(particles(wake,S.cone).length,0);
 g.drop();
});
