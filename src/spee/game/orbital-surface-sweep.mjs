// Continuous centre/radius contact against the same metre surfaces used by
// home/port. No wall inflation: epsilon is a numerical stopping distance only.
export const ORBIT_SWEEP_LIMITS=Object.freeze({iterations:64,contacts:4,epsilon:1e-6,radius:3.2});
const length=v=>Math.hypot(...v),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),at=(a,d,t)=>a.map((v,i)=>v+d[i]*t);
function normalOf(surface,p,time,fallback){const e=.0001,n=[0,1,2].map(axis=>{const a=[...p],b=[...p];a[axis]+=e;b[axis]-=e;return surface.distance(a,time)-surface.distance(b,time);}),L=length(n);if(L>1e-10)return n.map(v=>v/L);const M=length(fallback)||1;return fallback.map(v=>-v/M);}
function cast(surface,start,delta,time,seconds){
 const C=ORBIT_SWEEP_LIMITS,L=length(delta),moving=(surface.maxSurfaceSpeed??0)*seconds,bound=L+moving;if(bound<1e-12)return null;let t=0,steps=0;
 let gap=surface.distance(start,time)-C.radius;
 if(gap>bound)return null;
 const initialNormal=normalOf(surface,start,time,delta),out=dot(delta,initialNormal),supports=surface.convex||surface.supports?.(start,time);
 if(gap>=-C.epsilon&&supports&&out>=moving-C.epsilon)return null;
 if(gap<=C.epsilon){const normal=initialNormal;if(out<-C.epsilon)return{fraction:0,normal,steps:1};
  // At a nonconvex rim, first check a short departure from the existing
  // contact. A penetration is rejected at the initial contact, not skipped.
  const hop=Math.min(1,(C.radius/16)/bound),p=at(start,delta,hop),next=surface.distance(p,time+seconds*hop)-C.radius;if(next<-C.epsilon)return{fraction:0,normal,steps:2};if(hop===1)return null;t=hop;gap=next;
 }
 for(;steps<C.iterations;steps++){
  const p=at(start,delta,t);if(gap<=C.epsilon)return{fraction:t,normal:normalOf(surface,p,time+seconds*t,delta),steps:steps+1};
  if(gap>bound*(1-t))return null;
  const next=Math.min(1,t+Math.max(0,gap-C.epsilon*.5)/bound);if(next<=t)return{fraction:t,normal:normalOf(surface,p,time+seconds*t,delta),steps:steps+1};t=next;gap=surface.distance(at(start,delta,t),time+seconds*t)-C.radius;if(t===1&&gap>C.epsilon)return null;
 }
 // An unresolved cast stops at its last proven safe centre. It does not
 // increase the body radius or consume additional simulation time/fuel.
 return{fraction:t,normal:normalOf(surface,at(start,delta,t),time+seconds*t,delta),steps,capped:true};
}
export function sweepOrbitalBody(start,velocity,seconds,time,surfaces,onHit=()=>null){
 let position=[...start],speed=[...velocity],left=seconds,elapsed=0,hits=0,iterations=0,capped=false;
 for(;hits<ORBIT_SWEEP_LIMITS.contacts&&left>1e-10;hits++){
  const delta=speed.map(v=>v*left);let first=null;
  for(const surface of surfaces){const hit=cast(surface,position,delta,time+elapsed,left);if(hit&&(!first||hit.fraction<first.fraction))first={...hit,surface};}
  if(!first){position=at(position,delta,1);elapsed+=left;left=0;break;}
  iterations+=first.steps;capped||=Boolean(first.capped);position=at(position,delta,first.fraction);const passed=left*first.fraction;elapsed+=passed;left-=passed;
  const base=first.surface.velocity??[0,0,0],rel=dot(speed.map((v,i)=>v-base[i]),first.normal);if(rel<0)speed=speed.map((v,i)=>v-first.normal[i]*rel*1.35);
  const result=onHit({position:[...position],velocity:[...speed],normal:first.normal,relativeNormalSpeed:rel,surfaceId:first.surface.id,time:time+elapsed});if(result?.velocity)speed=[...result.velocity];if(result?.stop){left=0;break;}if(first.capped)break;
 }
 if(left>1e-10)capped=true;
 return{position,velocity:speed,hits,iterations,capped};
}
