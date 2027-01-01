import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createSpaceFlight} from '../../src/spee/game/space-flight.mjs';
import {transitCradle,createTransitDrive} from '../../src/spee/rendering/transit-drive.mjs';
import {localCarrier,legReadings} from '../../src/spee/game/carrier-route.mjs';
import {dot,cross,sub,norm,unit,globalDirection} from '../../src/spee/game/orbital-mechanics.mjs';
import {cruiseSpeed,distance} from './navigation-labels.mjs';
const eps=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,'difference: '+Math.abs(a-b));

test('carrier · the transfer cradle holds the inertial course across a primary or sector change',()=>{
 for(const route of [{bodyId:'moon'},{bodyId:'uranus'},{systemId:'C0DE-2A7B-104F'},{systemId:'M31/8000-8000-8000'},
    {systemId:'1322,-1808,-4516/AD68-6175-9CBC'}]){
  const sim=createSpaceFlight();assert.ok(sim.command('travel',route).ok);
  const g=sim.s.plan,axis=transitCradle(T);
  const course=unit(g.type==='fold'?g.line:sub(g.end,g.start));
  let n=0,prior,priorD=Infinity,top=0;
  while(sim.s.plan&&n++<500){
   const f=sim.observer({sky:false}),a=axis(f,g),u=g.elapsed/g.durationS;
   eps(dot(a.x,a.z),0);eps(dot(cross(a.x,a.y),a.z),1);eps(norm(a.x),1);
   const z=globalDirection(f.axes,a.z);
   if(u===0)eps(norm(sub(z,localCarrier(g.orbit,g.stamp).axes.z)),0);
   if(u>.1&&u<.9)eps(dot(z,course),1);
   if(prior)assert.ok(norm(sub(z,prior))<.5);
   prior=z;
   const {speedMps,distanceM}=f.leg;
   assert.ok(Number.isFinite(distanceM)&&distanceM>=0&&Number.isFinite(speedMps)&&speedMps>=0);
   if(g.type==='fold')assert.ok(distanceM<=priorD);
   priorD=distanceM;top=Math.max(top,speedMps);
   for(const fr of [true,false]){
    assert.ok(distance(distanceM,fr).length<=15);
    assert.ok(cruiseSpeed(speedMps,fr).length<=15);
   }
   sim.step(.1);
  }
  assert.equal(sim.s.mode,'berth');
  if(g.type==='transfer')assert.ok(top<5e6);
  else assert.ok(top>299792458);
  const end=localCarrier(g.endOrbit,g.stamp+g.durationS);
  const last=axis(sim.observer({sky:false}),g);
  eps(norm(sub(globalDirection(sim.observer({sky:false}).axes,last.z),end.axes.z)),0);
  const stop=legReadings(sim.system,sim.body,{...sim.s,plan:g,r:end.r,v:end.v});
  eps(stop.distanceM,0,.001);sim.dispose();
 }
});

test('carrier · the field is one local instanced effect, excluded from star picking and disabled during ordinary flight',()=>{
 const ship=new T.Group(),drive=createTransitDrive(T,ship),next={durationS:10,elapsed:0};
 assert.equal(drive.layer.visible,false);
 const g=drive.layer.geometry,u=drive.layer.material.uniforms;
 assert.ok(g.isInstancedBufferGeometry);assert.equal(drive.layer.parent,ship);
 let n=0;
 for(const quality of [0,1,2]){
  next.elapsed=4;
  drive.update({quality,mode:'fold'},next);assert.ok(drive.layer.visible);
  assert.ok(g.instanceCount>n&&g.instanceCount<=g.attributes.jet.count);n=g.instanceCount;
  assert.ok(u.phase.value>0);drive.update({quality,mode:'fold',calm:true},next);
  assert.equal(u.phase.value,0);assert.equal(u.motion.value,0);
  drive.update({quality,mode:'transfer'},next);assert.equal(drive.layer.visible,false);
  next.elapsed=10;drive.update({quality,mode:'fold'},next);assert.equal(drive.layer.visible,false);
 }
 let cleaned=0;
 for(const a of [g,drive.layer.material])a.addEventListener('dispose',()=>cleaned++);
 drive.dispose();assert.equal(ship.children.length,0);assert.equal(cleaned,2);
});
