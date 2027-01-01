// GAL-05. Guided, powered survey manoeuvre between two rotating frames. SI.
// The transfer interpolates orbital planes and radius, never a chord through
// the planet. The first and last short runs stay in protected axial lanes.
import {V,add,mul,sub,unit,norm,cross,dot,bound,angle} from './orbital-mechanics.mjs';
import {STATION,formation,localCarrier} from './carrier-route.mjs';
const smooth=x=>x*x*(3-2*x);
const eased=(x,a,b)=>smooth(bound((x-a)/(b-a),0,1));
const blend=(a,b,k)=>add(a,sub(b,a),k);
const rotate=(v,k,t)=>add(add(mul(v,Math.cos(t)),cross(k,v),Math.sin(t)),k,dot(k,v)*(1-Math.cos(t)));
const channel=V(-890,-32,-166);
const point=(area,id,carrier)=>id==='home'?{orbit:carrier,offset:STATION}:{orbit:area.orbit,offset:area.get(id).hold};
const here=({orbit,offset},stamp)=>formation(orbit,stamp,offset);
const phase=(b,y,z)=>Math.atan2(dot(z,b.y),dot(y,b.y));
function plane(a,b,stamp){
 const p=localCarrier(a.orbit,stamp).axes,q=localCarrier(b.orbit,stamp).axes;
 const tilt=angle(p.x,q.x),axis=unit(cross(p.x,q.x),p.y);
 const yaw=phase(q,rotate(p.y,axis,tilt),rotate(p.z,axis,tilt));
 return {p,tilt,axis,yaw};
}
export function rendezvous(carrier,area,from,to,stamp){
 if(!Number.isFinite(stamp)||from===to||![from,to].every(v=>v==='home'||area.get(v)))throw Error('Invalid rendezvous');
 const a=point(area,from,carrier),b=point(area,to,carrier);
 const close=a.orbit===b.orbit;
 const distance=norm(sub(here(a,stamp).r,here(b,stamp).r));
 const frame=close?null:plane(a,b,stamp);
 const change=close?0:Math.min(Math.PI,Math.abs(frame.yaw)+frame.tilt);
 const arc=change*Math.max(a.orbit.radiusM,b.orbit.radiusM);
 const durationS=close?Math.ceil(50+distance/43):Math.ceil(Math.max(114,2*Math.sqrt(Math.max(distance,arc)/24)+80));
 const fuelRatio=close?.0025:.0075+.026*change/Math.PI;
 // The departure, arrival and their timestamps are sufficient to rebuild a
 // saved leg. Derived plane and coefficients are never trusted from storage.
 const report={from,to,stamp,durationS,distanceM:distance,fuelRatio};
 // Evaluate sub-second derivatives in a local epoch. At the 2183 date,
 // subtracting two absolute stamps here jitters the approach by ~0.3 m/s.
 const origin=orbit=>{
  const {axes}=localCarrier(orbit,stamp);
  return {...orbit,epoch:0,up:axes.y,tangent:axes.z};
 };
 const departure=origin(a.orbit),arrival=close?departure:origin(b.orbit);
 if(!close){
  report.startM=a.orbit.radiusM;report.endM=b.orbit.radiusM;
  report.inclination=frame.tilt;
 }
 function position(t){
  const u=t/durationS;
  if(close){
   // Depart down the clear side of the collar, clear the convex hull of all
   // station geometry, translate, only then move inwards on the new axis.
   const k=eased(u,.18,.82);
   const p=blend(a.offset,b.offset,k);
   p.x+=(channel.x-p.x)*(eased(u,0,.18)-eased(u,.82,1));
   return formation(departure,t,p).r;
  }
  const edge=Math.min(durationS*.24,38);
  if(t<=edge)return formation(departure,t,blend(a.offset,channel,eased(t,0,edge))).r;
  if(t>=durationS-edge)return formation(arrival,t,blend(channel,b.offset,eased(t,durationS-edge,durationS))).r;
  const {p,axis,tilt,yaw}=frame;
  const h=eased(t,edge,durationS-edge);
  const a0=a.orbit.rate*t;
  const g=a0+(yaw+(b.orbit.rate-a.orbit.rate)*t)*h;
  const x=rotate(p.x,axis,tilt*h),up=rotate(p.y,axis,tilt*h),z=rotate(p.z,axis,tilt*h);
  const y=add(mul(up,Math.cos(g)),z,Math.sin(g)),forward=cross(x,y);
  const r=a.orbit.radiusM+(b.orbit.radiusM-a.orbit.radiusM)*h;
  return add(add(mul(y,r+channel.y),x,channel.x),forward,channel.z);
 }
 function at(t){
  if(t<=0)return here(a,stamp);
  if(t>=durationS)return here(b,stamp+durationS);
  // A local symmetric sample also accounts for the rotating frame and for
  // the change of orbital plane. Keep endpoints exact at simulation steps.
  const h=Math.min(.01,t,durationS-t);
  return {r:position(t),v:mul(sub(position(t+h),position(t-h)),.5/h)};
 }
 return {...report,at};
}
// Absolute pose and exact derivative of the final guided translation.
export function axialMove(area,from,to,stamp,time,durationS){
 const q=bound(time/durationS,0,1);
 return formation(area.orbit,stamp,blend(from,to,smooth(q)),mul(sub(to,from),6*q*(1-q)/durationS));
}
export function courseTiming(durationS,elapsed){
 const side=Math.min(elapsed,durationS-elapsed);
 return Math.max(5,Math.min(durationS/10,5+.89*side));
}
