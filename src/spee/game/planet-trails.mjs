// Disembarked crew have their own route. Close to either loaded window
// they walk the obstacle mesh. Between windows, advance on the same planet
// one physical step at a time, checking elevation and water at each step.
import {measureSurface,moveSurface} from './flight-corridor.mjs';
import {terrainHeight} from './planet-terrain.mjs';
import {mapWater} from './planet-maps.mjs';

export function createOverlandTrail(chart,nav){
 const {domain}=chart,{land}=domain,{body}=land;
 function retarget(a,q){
  domain.release(a);Object.assign(a,q);
 }
 function advance(m,target,dt,time,speed){
  if(domain.shared(m,target))return nav.advance(m,target,dt,time,speed);
  const a=domain.where(m),b=domain.where(target),arc=measureSurface(body,a,b);
  if(!domain.parked(m)){
   // Keep using the squad's local pathfinder through obstacles and doors.
   const basis=land.frame(m.x),d=Math.hypot(m.x-basis.offset,m.z);
   if(d<domain.span-.5&&arc.distanceM>5){
    const yaw=basis.route(m,b).localYaw,r=Math.min(36,arc.distanceM);
    const q=nav.slot({x:m.x+r*Math.sin(yaw),z:m.z+r*Math.cos(yaw)},4);
    if(!q)return 'blocked';
    const phase=nav.advance(m,q,dt,time,speed);
    if(!basis.contains(domain.where(m),domain.span-1)){
     const geo=domain.where(m);domain.place(m,geo);nav.clear(m);
    }
    return phase==='arrived'?'travel':phase;
   }
  }
  nav.clear(m);
  const run=Math.min(speed*dt,arc.distanceM);
  if(run<1e-5)return 'arrived';
  for(const off of [0,.45,-.45,.88,-.88,1.22,-1.22]){
   const yaw=arc.bearing+off,q=moveSurface(a,yaw,run/body.radiusM);
   const h=terrainHeight(body,q.lat,q.lon);
   if(!Number.isFinite(h)||land.profile.water&&(mapWater(body,q.lat,q.lon)??h<=0))continue;
   if(Math.abs(h-a.altitudeM)>Math.max(.38,run*1.41))continue;
   const dest={...q,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),altitudeM:h};
   const frame=domain.locate(dest);
   if(frame&&!nav.free(frame.project(dest)))continue;
   domain.place(m,dest);m.moving=run/dt;
   return 'travel';
  }
  return 'blocked';
 }
 return {retarget,advance};
}
