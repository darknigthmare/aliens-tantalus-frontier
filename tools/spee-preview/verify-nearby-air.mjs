import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createPatrol} from '../../src/spee/game/patrol.mjs';
import {MOTORS,M577,UD4L} from '../../src/spee/core/motor-pool.mjs';
import {HULLS} from '../../src/spee/game/shipyard.mjs';
import {makeYardSet,buildMotor} from '../../src/spee/rendering/motor-forms.mjs';
import {createPatrolWake} from '../../src/spee/rendering/patrol-wake.mjs';
import {initFigures} from '../../src/spee/rendering/figures.mjs';
import {createOrbit} from '../../src/spee/game/orbit.mjs';
import {createEva} from '../../src/spee/game/eva.mjs';
import {createEntry} from '../../src/spee/game/entry.mjs';
import {buildVesta,clear} from '../../src/spee/rendering/orbit-view.mjs';
import {approachJets,createCruiseGas,createGasPlumes,createSuitGas,openVent} from '../../src/spee/rendering/orbital-plumes.mjs';
import {createNearbyAir,nearbyLimit,createEntryAir} from '../../src/spee/rendering/nearby-air.mjs';
import {createPatrolAir,patrolMedium} from '../../src/spee/rendering/patrol-air.mjs';
import {sampleMotor} from '../../src/spee/rendering/patrol-signals.mjs';
import {lightSources} from '../../src/spee/rendering/atmospheric-light.mjs';

const V=T.Vector3,rough=(x,y,e=.0001)=>assert.ok(Math.abs(x-y)<e,x+' != '+y);
function eye(at=[0,0,0],target=[0,0,10]){
 const camera=new T.PerspectiveCamera(73,1.7,.04,4600);
 camera.position.set(...at);camera.lookAt(...target);return camera;
}
function uniforms(){
 const cup=value=>({value}),vec=()=>new V(),array=fn=>cup(Array.from({length:8},fn));
 return {lp:array(vec),lc:array(()=>new T.Color()),shape:array(()=>new T.Vector2()),beam:array(()=>new T.Vector4()),
  scratch:cup(vec()),count:cup(0),tc:cup(new T.Color()),tp:cup(vec()),td:cup(vec()),tcone:cup(new T.Vector2()),sc:cup(new T.Color()),
  sd:cup(vec()),sShadow:cup(0),tShadow:cup(0)};
}
const spawn=id=>createPatrol({id,trial:true,avp:true});
const env={surfaceHeight:()=>0,probes:[],hangarLights:[],sun:new T.DirectionalLight()};
const lampAt=(x,y,z,spot=false)=>{
 const o=spot?new T.SpotLight(0xffeed9,189,49,.39,.62):new T.PointLight(0xffc362,15,12);
 o.position.set(x,y,z);
 if(spot)o.target.position.set(x,y-.8,z+20);
 return o;
};

test('V226 air · optional and adaptive budget, no history from disabled frames',()=>{
 assert.deepEqual([0,1,2].map(n=>nearbyLimit(n)),[0,5,8]);
 assert.deepEqual([0,1,2,3,4,5].map(n=>nearbyLimit(2,n)),[8,8,6,4,2,0]);
 const air=createNearbyAir(T,.45),camera=eye();
 assert.equal(air.begin(camera,.01,0,34,0),false);
 air.volumeLevel(2,0,true);assert.ok(air.calm);
 assert.equal(air.begin(camera,.01,0,34,0),true);
 air.light('on',lampAt(1,2,5));assert.equal(air.finish().lights.length,1);
 air.volumeLevel(0);assert.equal(air.current,null);
 air.volumeLevel(1);air.begin(camera,.01,0,34,0);
 assert.equal(air.finish(),null);
 assert.equal(air.begin(camera,NaN,0,34,0),false);
});

test('V226 air · nearest eight and strongest transients reuse slots without dragging stale cones',()=>{
 const air=createNearbyAir(T),camera=eye();
 air.begin(camera,.008,0,60,0x778899);
 const p=new V();
 for(let i=40;i>=1;i--)air.add('lamp'+i,p.set(0,0,i),0xeeeeee,22,14);
 assert.equal(air.add('too-far',p.set(0,0,104),0,99,4),false);
 assert.equal(air.add('behind',p.set(0,0,-12),0,99,4),false);
 assert.equal(air.add('invalid',p.set(NaN,0,0),0,9,3),false);
 air.light('flash',lampAt(2,1,3,true),2.9);
 const used=air.finish().lights;
 assert.equal(used.length,8);assert.ok(used.some(l=>l.tag==='flash'&&l.target));
 assert.ok(used.every(l=>l.position.z<8));
 const saved=[...used];
 air.begin(camera,.008,0,60,0x888888);
 for(let i=0;i<8;i++)air.add('point',p.set(0,0,i+2),0x88aa33,8,3);
 assert.ok(air.finish().lights.every(l=>saved.includes(l)&&!l.target));
});

test('V226 air · a moving vehicle delivers its actual spots, flashlight, cutoffs and colour to V193',()=>{
 const air=createNearbyAir(T),camera=eye(),motor=new T.Group();
 motor.position.set(1,2,9);motor.rotation.y=Math.PI/2;
 const lamp=lampAt(-4,.5,1,true),torch=lampAt(2,0,1,true);motor.add(lamp,lamp.target);
 const q=uniforms(),power=new T.Color(lamp.color).multiplyScalar(lamp.intensity*.011);
 for(let i=0;i<2;i++){
  motor.position.x=2+i;air.begin(camera,.004,0,34,0);
  assert.ok(air.light('left',lamp));air.data.torch=torch;
  lightSources(q,air.finish());
  assert.equal(q.count.value,1);assert.deepEqual(q.lp.value[0].toArray(),lamp.getWorldPosition(new V()).toArray());
  rough(q.lc.value[0].r,power.r);rough(q.lc.value[0].g,power.g);
  rough(q.beam.value[0].w,Math.cos(lamp.angle));rough(q.beam.value[0].x,20/Math.hypot(.8,20));
  rough(q.shape.value[0].y,1/(49*49));assert.ok(q.tc.value.r>1);
 }
 motor.visible=false;
 air.begin(camera,.004,0,34,0);assert.ok(!air.light('left',lamp));
 air.add('static',new V(0,0,1),0xff0000,6,17);
 lightSources(q,air.finish());rough(q.lc.value[0].r,6*.055);assert.equal(q.beam.value[0].w,-1);
 assert.equal(q.tc.value.r,0);
});

test('V226 air · every motor and ship resolves to a finite local medium or an exterior vacuum',()=>{
 const vehicles=[...MOTORS,...HULLS];assert.ok(vehicles.length>=357);
 for(const q of vehicles){
  const sim=spawn(q.id),m=sampleMotor(sim,'main'),p=m.v,d=patrolMedium(sim,env,p,p,m,false);
  if(sim.chart.space)assert.equal(d,null,q.id);
  else assert.ok(Number.isFinite(d.density+d.floorY)&&d.density>0&&d.reach>0,q.id);
 }
});

test('V226 air · carrier, orbital exterior, descent, cloud crossing, ocean and pressure cabin',()=>{
 const sim=spawn(UD4L.id),v=sim.s.main;
 const medium=(inside=false)=>patrolMedium(sim,env,v,v,sampleMotor(sim),inside);
 assert.equal(medium().kind,'bay');assert.equal(medium().floorY,780);
 v.z+=63;v.airborne=true;
 assert.equal(medium(),null);assert.equal(medium(true).kind,'cabin');
 v.y=257;assert.equal(medium().kind,'cloud');
 const d=medium().density;
 v.y=91;assert.ok(medium().density<d);
 const ocean=spawn(MOTORS.find(q=>q.envelope==='ocean').id);
 ocean.s.main.y=-12;
 const water=patrolMedium(ocean,env,ocean.s.main,ocean.s.main,sampleMotor(ocean),true);
 assert.equal(water.kind,'sea');assert.ok(water.density>d);
});

test('V226 air · locker indicators move with the ramp and disappear when the cargo leaves',()=>{
 const sim=spawn(UD4L.id),v=sim.s.main,camera=eye([0,782,-788],[0,782,-772]);
 const ramp=new T.Group(),indicator=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({emissive:0x40de83}));
 ramp.add(indicator);ramp.position.set(1,781,-779);
 const room=createPatrolAir(T,sim,env,[],new Map(),{clamps:[{indicator}]},null,1);
 for(let i=0;i<2;i++){
  ramp.position.y+=.427;
  room.begin(camera,v);room.finish();
  assert.equal(room.current.lights[0].tag,'clamp');rough(room.current.lights[0].position.y,ramp.position.y);
 }
 ramp.visible=false;room.begin(camera,v);room.finish();
 assert.equal(room.current.lights.length,0);
 indicator.material.dispose();indicator.geometry.dispose();
});

test('V226 air · the APC hands lights back to the exposed Marine, then cuts the cabin from the exterior',()=>{
 const sim=spawn(M577.id),v=sim.s.main,camera=eye([0,2,-7],[0,2,2]);
 const headlights=[lampAt(-.82,.48,4,true),lampAt(.82,.48,4,true)];
 const root=new T.Group();root.add(lampAt(0,2,.75));root.visible=false;
 const room=createPatrolAir(T,sim,env,headlights,new Map([['main',{root}]]),null,null,1);
 const foot={root:{visible:true},air:{torch:lampAt(1,2,-1,true),lights:[lampAt(0,2,0)],heated:{amount:.8}}};
 room.begin(camera,v);room.jet(new V(1,2,3),0xff8a30,32,5,'turret');room.finish(foot);
 assert.equal(room.current.lights.filter(q=>q.tag==='headlight').length,2);
 assert.ok(room.current.lights.some(q=>q.tag==='turret'));
 assert.equal(room.current.torch,foot.air.torch);assert.equal(room.current.heated.amount,.8);
 root.visible=true;foot.root.visible=false;
 room.begin(camera,v);room.jet(new V(1,2,3),0xff8a30,32,5,'turret');room.finish(foot);
 assert.ok(room.current.lights.some(q=>q.tag==='cabin'));
 assert.ok(!room.current.lights.some(q=>q.tag==='turret'||q.tag==='weapon'));
 assert.equal(room.current.torch,null);assert.equal(room.current.heated,null);
});

test('V226 air · the approaching sun and heat do not fog a cockpit in vacuum. Camera motion carries the bow',()=>{
 const sim=createEntry(),camera=eye([13,87,-2],[13,87,9]),glow=lampAt(0,.41,-1.7);
 camera.add(glow);
 const room=createEntryAir(T,camera,glow,new T.Color(0x8899ee));
 room.update(sim.state,0);assert.equal(room.current,null);
 while(sim.state.k<.53)sim.step(.034,{});
 room.update(sim.state,0);assert.equal(room.current.lights.length,3);
 assert.deepEqual(room.current.lights[0].position.toArray(),glow.getWorldPosition(new V()).toArray());
 const peak=room.current.lights[0].intensity;
 camera.position.z=2;
 room.volumeLevel(1,0,true);room.update(sim.state,0);
 assert.ok(room.current.lights[0].intensity<peak);
 rough(room.current.lights[0].position.z,3.7);
 while(!sim.state.done)sim.step(.034,{});
 room.update(sim.state,1);assert.equal(room.current.lights.length,0);rough(room.current.density,.009);
});

test('V226 gas · no global atmosphere or detached emitters. Instancing stays bounded, cold on low, and releases every buffer',()=>{
 const root=new T.Group(),camera=eye(),gas=createGasPlumes(T,root,.45);
 assert.equal(gas.begin(camera,1),false);assert.equal(root.children.length,0);
 gas.volumeLevel(2);gas.begin(camera,2);
 gas.send(new V(0,0,-12),new V(0,0,1),.5,4,0xffffff,1);gas.end();
 assert.equal(gas.mesh,null);
 for(let i=40;i>0;i--)gas.send(new V(0,0,i),new V(0,0,1),.6,4,0xffffff,1);
 gas.end();assert.equal(root.children.length,1);assert.equal(gas.mesh.count,8);
 for(let i=0;i<8;i++){const m=new T.Matrix4();gas.mesh.getMatrixAt(i,m);assert.ok(m.elements[14]<=8);}
 assert.equal(gas.mesh.material.depthWrite,false);assert.equal(gas.mesh.material.depthTest,true);
 assert.equal(gas.mesh.material.side,T.BackSide);
 gas.volumeLevel(1,3);assert.equal(gas.mesh.count,2);assert.equal(gas.mesh.material.uniforms.samples.value,3);
 gas.volumeLevel(0);assert.equal(gas.mesh.visible,false);
 let n=0;for(const o of [gas.mesh,gas.mesh.geometry,gas.mesh.material])o.addEventListener('dispose',()=>n++);
 gas.dispose();gas.dispose();
 assert.equal(n,3);assert.equal(root.children.length,0);assert.equal(gas.begin(camera,3),false);
});

test('V226 gas · the VESTA burn follows all four real nozzle transforms and the cruise fallback never doubles the jet',()=>{
 const root=new T.Group(),ship=buildVesta(T),cones=ship.userData.eng.map(()=>({visible:true}));
 root.add(ship);ship.position.set(6,5,-12);ship.rotation.y=Math.PI/2;
 const jets=createCruiseGas(T,root,ship,cones),camera=eye([-170,12,8],[6,5,-12]);
 jets.update(camera,1,.95);assert.equal(jets.mesh.count,4);
 assert.ok(cones.every(c=>!c.visible));
 const m=new T.Matrix4();jets.mesh.getMatrixAt(0,m);
 const socket=ship.userData.eng[0].getWorldPosition(new V());
 rough(m.elements[12],socket.x-.144);rough(m.elements[13],socket.y);rough(m.elements[14],socket.z);
 assert.ok(m.elements[8]<-60);rough(m.elements[10],0);
 jets.volumeLevel(0);assert.ok(cones.every(c=>c.visible));
 jets.volumeLevel(2);jets.update(camera,3,0);
 assert.equal(jets.mesh.count,0);assert.ok(cones.every(c=>!c.visible));
 jets.dispose();clear(root);
});

test('V226 gas · traffic burns change with simulated orbital velocity and stop on hidden contacts',()=>{
 const root=new T.Group(),gas=createGasPlumes(T,root),orbit=createOrbit({worldId:'OR-11'});
 const c=orbit.contacts.find(q=>q.kind==='barge'),g=new T.Group(),models=new Map([[c.id,g]]);
 assert.ok(c.vel.some(x=>x!==0));
 g.userData.nozzles=[new T.Mesh(new T.CylinderGeometry(.7,.7,.15,18))];
 g.add(...g.userData.nozzles);g.userData.nozzles[0].rotation.x=Math.PI/2;
 g.position.set(...c.pos);root.add(g);const camera=eye([c.pos[0],c.pos[1],c.pos[2]-49],c.pos);
 const burn=()=>{gas.begin(camera,0);approachJets(gas,orbit.contacts,models);gas.end();return gas.mesh.count;};
 assert.equal(burn(),1);g.visible=false;assert.equal(burn(),0);
 g.visible=true;c.vel.fill(0);assert.equal(burn(),0);
 gas.dispose();clear(root);
});

test('V226 gas · each real hull seam vents independently and the first valve isolates its circuit',()=>{
 const eva=createEva({ship:{hull:17,engines:45,life:52}});
 const [hull,engines,life]=eva.sites;
 for(const site of [engines,life]){
  assert.equal(site.steps.filter(k=>openVent(site,k)).length,1);
  site.steps[0].done=true;
  assert.equal(site.steps.filter(k=>openVent(site,k)).length,0);
 }
 const root=new T.Group(),camera=eye([-28,2,18],hull.at),lamp=lampAt(0,0,0,true);
 lamp.target.position.set(0,0,-6);camera.add(lamp,lamp.target);
 const vents=createSuitGas(T,root,1);vents.update(camera,2,eva,lamp,null);
 assert.equal(vents.mesh.count,5);
 const attr=vents.mesh.geometry.attributes.gas,bright=attr.getZ(0);
 lamp.visible=false;vents.update(camera,2,eva,lamp,null);
 assert.ok(attr.getZ(0)<bright);assert.ok(attr.getW(0)<0);
 for(const [i,k] of hull.steps.entries()){
  k.done=true;vents.update(camera,2,eva,lamp,null);assert.equal(vents.mesh.count,4-i);
 }
 assert.equal(vents.mesh.visible,false);vents.dispose();
});

test('V226 air · actual engine pivots, variable thrust, single-side failure and the lamp switch share the same emitter sample',()=>{
 initFigures(T);
 const sim=spawn(UD4L.id),v=sim.s.main,K=makeYardSet(T),root=new T.Group();
 const body=buildMotor(K,sim.spec('main')),moving=new Map([['main',body]]);root.add(body.root);
 const lamps=[new T.SpotLight(),new T.SpotLight()];
 const room=createPatrolAir(T,sim,env,lamps,new Map(),null,body,1);
 const camera=eye([0,8,-14],[0,2,4]),wake=createPatrolWake(K,root,sim,moving,env,lamps,1,room);
 const sample=()=>{
  sim.s.time+=.1;
  body.update(v,.1,sim.s.time,{});
  const snapshot=JSON.stringify(sim.s);
  room.begin(camera,v);wake.update(.1,camera);room.finish();
  assert.equal(JSON.stringify(sim.s),snapshot);
  return room.current?.lights??[];
 };
 Object.assign(v,{x:0,y:0,z:0,on:true,lights:true,airborne:false,burn:.45,speed:30,vy:0});
 let sources=sample();
 assert.equal(sources.filter(o=>o.tag==='headlight').length,2);
 for(const side of [-1,1])assert.ok(sources.some(o=>o.tag==='jet'&&Math.sign(o.position.x)===side));
 v.systems.port=0;sources=sample();
 assert.equal(sources.filter(o=>o.tag==='jet'&&o.position.x>0).length,0);
 assert.ok(sources.some(o=>o.tag==='jet'&&o.position.x<0));
 v.lights=false;sources=sample();assert.ok(!sources.some(o=>o.tag==='headlight'));
 assert.ok(lamps.every(l=>l.intensity===0));
 wake.dispose();K.drop();
});

test('V226 air · a dashboard screen lights the pilot even when the central fixture is aft of its throw',()=>{
 const sim=spawn(HULLS[0].id),v=sim.s.main;
 const root=new T.Group(),plane=new T.Object3D(),rear=lampAt(0,0,-12);
 rear.distance=5.7;root.add(plane,rear);plane.position.set(0,0,.8);
 const rig={root,panels:[{kind:'nav',plane}]};
 const room=createPatrolAir(T,sim,env,[],new Map([['main',rig]]),null,null,1);
 const camera=eye();
 room.begin(camera,v);room.finish();
 assert.equal(room.current.kind,'cabin');assert.deepEqual(room.current.lights.map(l=>l.tag),['console']);
 root.visible=false;room.begin(camera,v);room.finish();
 assert.equal(room.current,null);
});
