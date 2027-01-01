import {test} from 'node:test';
import assert from 'node:assert/strict';
import {V,norm,sub,add,overBody,attitude,localDirection} from '../src/spee/game/orbital-mechanics.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {formation,dockingAt,carrierRelative} from '../src/spee/game/carrier-route.mjs';
import {BERTH,CAPTURE,STATION,BERTH_TIME,CATCH_TIME,RECOVERY_TIME,carrierImpact,liftPose,hangarState} from '../src/spee/game/carrier-bay.mjs';
import {solution} from '../src/spee/game/orbital-readings.mjs';
const same=(a,b,tol=.00001)=>assert.ok(norm(sub(a,b))<tol,JSON.stringify([a,b]));
function placeManual(o,pos,velocity=V()){
 const {s}=o;
 const q=formation(s.carrier,s.stamp,pos,velocity);
 s.r=q.r;s.v=q.v;s.plan=null;s.mode='manual';
 const f=overBody(o.body,s.stamp,s.r,s.v),h=attitude(localDirection(f.axes,q.axes.z));
 s.yaw=h.yaw;s.pitch=h.pitch;s.roll=0;
}
const show=(o)=>o.observer({sky:false});
test('Lift 03 · both directions give the same clearance throughout shutter and lift travel',()=>{
 const o=createSpaceFlight(),{carrier,stamp}=o.s;
 for(let i=0;i<=940;i++){
  const t=i/20,arrive=BERTH_TIME-t;
  const a=liftPose(t,true),b=liftPose(arrive,false);
  same(a.pos,b.pos);assert.ok(norm(add(a.relative,b.relative))<1e-8);
  const x=hangarState('undock',{elapsed:t,durationS:BERTH_TIME});
  const y=hangarState('dock',{elapsed:arrive,durationS:BERTH_TIME});
  for(const key of ['support','open','lift'])assert.ok(Math.abs(x[key]-y[key])<1e-8);
  if(x.support>0)assert.equal(x.open,0);
  if(x.open<1&&x.lift<1)same(a.pos,BERTH);
  if(x.lift>0&&x.lift<1)assert.equal(x.open,1);
  if(t>28)assert.equal(x.open,0);
  if(a.pos.y>CAPTURE.y)assert.equal(a.pos.z,BERTH.z);
  const q=dockingAt(carrier,stamp+t,t,true),r=carrierRelative(carrier,stamp+t,q.r,q.v);
  same(r.pos,a.pos);same(r.relative,a.relative);
 }
 same(liftPose(0,true).pos,BERTH);same(liftPose(BERTH_TIME,true).pos,STATION);
});
test('Lift 03 · the flight computer and the latch agree on speed, bank, pitch, yaw and distance',()=>{
 const o=createSpaceFlight(),s=o.s;
 for(const [x,v,bank,pitch,yaw] of [[4.01,0,0,0,0],[0,1.301,0,0,0],[1,1,.181,0,0],[1,.1,0,-.141,0],[1,0,0,0,.161]]){
  placeManual(o,add(CAPTURE,V(x)),V(v));s.roll+=bank;s.pitch+=pitch;s.yaw+=yaw;
  const a=solution(show(o),s,{track:'port'});
  assert.equal(!!a.dock,false);assert.equal(o.command('dock').reason,'align');assert.equal(s.mode,'manual');
 }
 placeManual(o,CAPTURE);
 assert.equal(solution(show(o),s,{track:'port'}).dock,true);
});
test('Lift 03 · an angled manual approach preserves velocity, aligns, resumes during capture and docks without a snap',()=>{
 const o=createSpaceFlight(),s=o.s;
 const start=add(CAPTURE,V(1.7,-1.15,2.1)),vel=V(-.73,.42,.42);
 placeManual(o,start,vel);s.roll=.15;s.yaw-=.104;s.pitch+=.084;
 const before=show(o);assert.ok(solution(before,s,{track:'port'}).dock);
 s.main.gearDown=true;s.main.gear=1;
 assert.ok(o.command('dock').ok);assert.equal(s.mode,'dock');
 assert.equal(s.plan.durationS,RECOVERY_TIME);
 same(show(o).carrier.pos,start);same(show(o).carrier.relative,vel);assert.ok(o.command('warp',1).ok);
 let previous=start;
 for(let i=1;i<=206;i++){
  o.step(.1);const f=show(o);
  assert.ok(norm(sub(f.carrier.pos,previous))<.47);previous=f.carrier.pos;
  if(i===CATCH_TIME*10){
   same(f.carrier.pos,CAPTURE);same(f.carrier.relative,V());assert.ok(Math.abs(f.roll)<.00001);
   assert.equal(s.main.gear,0);
  }
  if([10,42,61,78,127,162,200].includes(i)){
   const c=createSpaceFlight({},o.checkpoint());same(show(c).carrier.pos,f.carrier.pos);
   c.step(.1);const a=show(c);
   const p=liftPose(s.plan.elapsed+.1,false,s.plan.capture);
   same(a.carrier.pos,p.pos);same(a.carrier.relative,p.relative);c.dispose();
  }
 }
 assert.equal(s.mode,'berth');same(show(o).carrier.pos,BERTH);
 assert.equal(o.drain().filter(e=>e.key==='attached').length,1);
});
test('Lift 03 · crossing a radiator at speed or grazing the shutter cannot tunnel through the ship',()=>{
 const none={min:V(),max:V()};
 assert.equal(carrierImpact(V(49,6,-82),V(49,6,43),none),null);
 const hit=carrierImpact(V(39,7,-730),V(39,7,789),none);
 assert.ok(hit.t>0&&hit.t<1);same(hit.normal,V(0,0,-1));assert.ok(hit.pos.z< -65);
 const o=createSpaceFlight(),s=o.s;
 placeManual(o,V(0,-28.15,49),V(0,4));const hull=s.main.hp;
 o.step(.1);assert.equal(s.mode,'assist');assert.ok(s.main.hp<hull);
 assert.ok(show(o).carrier.relative.y<0&&show(o).carrier.pos.y< -28);
 placeManual(o,V(0,-49,48),V(0,1800));o.step(.1);
 assert.equal(s.mode,'distress');assert.equal(s.distress,'collision');
});
test('Lift 03 · legacy berths are seated correctly and invalid manual plans cannot displace the ship',()=>{
 const o=createSpaceFlight(),s=o.s,save=o.checkpoint();
 const legacy=formation(s.carrier,s.stamp,V(0,-12.1,49));
 Object.assign(save.state,{r:legacy.r,v:legacy.v});
 same(show(createSpaceFlight({},save)).carrier.pos,BERTH);
 placeManual(o,CAPTURE);assert.ok(o.command('dock').ok);
 for(const set of [p=>p.capture.pos.y=0,p=>p.durationS=132,p=>p.capture.yaw=.84,p=>p.capture.relative.x=NaN,p=>p.capture.roll='0']){
  const broken=o.checkpoint();set(broken.state.plan);
  assert.throws(()=>createSpaceFlight({},broken),/checkpoint/);
 }
});

import {flightSoundProfile} from '../src/spee/rendering/flight-sound.mjs';
test('Lift 03 · release and approach only transmit hydraulics inside the coupled section',()=>{
 const o=createSpaceFlight();o.command('undock');
 const f=show(o);
 for(let i=0;i<94;i++){
  o.s.plan.elapsed=i*.5;
  f.hangar=hangarState(o.s.mode,o.s.plan);
  const a=flightSoundProfile(f,o);
  assert.ok(a.winch>=0&&a.winch<=1);
  if(i>=29||!i)assert.equal(a.winch,0);
  if([3,11,22].includes(i))assert.ok(a.winch>.55);
 }
});
