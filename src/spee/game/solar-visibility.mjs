// Apparent circles are measured at the eye. Separate the local horizon (already handled
// by the ground/sky terminator) from eclipses cast by another object.
import {RING_PROFILES,ringTransmission} from './planet-rings.mjs';
const clamp=x=>Math.max(0,Math.min(1,x));
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const norm=v=>Math.hypot(v.x,v.y,v.z);
const scaled=(v,n)=>({x:v.x*n,y:v.y*n,z:v.z*n});
const unit=v=>scaled(v,1/(norm(v)||1));
export const apparentRadius=(radiusM,distanceM)=>Math.asin(clamp(radiusM/distanceM));
const distance=o=>o.distanceM??norm(o.vector);

// Analytic area ratio in the plane of the stellar disc, stable at inner and outer tangency.
export function uncovered(star,object,separation){
 if(!(star>0)||!(object>0)||separation>=star+object)return 1;
 const r=object/star,d=separation/star;
 if(d<=Math.abs(1-r))return r>=1?0:1-r*r;
 const x=(d*d+1-r*r)/(2*d),y=Math.sqrt(Math.max(0,1-x*x));
 const cover=Math.atan2(y,x)+r*r*Math.atan2(y,d-x)-d*y;
 return clamp(1-cover/Math.PI);
}

// For simultaneous partial transits, integrate the union of vertical chords.
// This rare path handles overlapping moons without subtracting their common area twice.
function unionFlux(bodies,sun,alpha){
 if(!bodies.length)return 1;
 if(bodies.length===1)return bodies[0].visible;
 if(bodies.some(b=>b.visible===0))return 0;
 const x=unit(cross(sun,Math.abs(sun.y)<.8?{x:0,y:1,z:0}:{x:1,y:0,z:0})),y=cross(sun,x);
 const discs=bodies.map(o=>{
  const dx=dot(x,o.direction),dy=dot(y,o.direction);
  const k=o.separation/(alpha*(Math.hypot(dx,dy)||1));
  return {x:dx*k,y:dy*k,r:o.radius/alpha};
 });
 let total=0,covered=0;
 const cuts=[];
 for(let i=0;i<128;i++){
  const u=(i+.5)/64-1,v=Math.sqrt(1-u*u);
  total+=2*v;cuts.length=0;
  for(const d of discs){
   const h2=d.r*d.r-(d.x-u)**2;
   if(h2<=0)continue;
   const h=Math.sqrt(h2),lo=Math.max(-v,d.y-h),hi=Math.min(v,d.y+h);
   if(hi>lo)cuts.push([lo,hi]);
  }
  cuts.sort((a,b)=>a[0]-b[0]);
  let last=-v;
  for(const [a,b] of cuts){
   covered+=Math.max(0,b-Math.max(last,a));last=Math.max(b,last);
  }
 }
 return clamp(1-covered/total);
}
// Relative black-body samples at three wavelengths, with the Sun as white point.
function spectrum(k){
 const channels=[610,550,460].map(nm=>Math.expm1(14387769/(nm*5772))/Math.expm1(14387769/(nm*Math.max(1200,k??5772))));
 const hi=Math.max(...channels);
 return channels.map(x=>x/hi);
}

export function solarVisibility(frame){
 const objects=frame.objects??[],star=objects.find(o=>o.body.kind==='star');
 const sun=unit(frame.sun??star?.vector??{x:0,y:1,z:0});
 const dist=star?distance(star):Infinity;
 const alpha=frame.sunRadiusRad??(star?apparentRadius(star.body.radiusM,dist):.00465);
 const covers=[],local=[];
 let rings=1;
 for(const o of objects){
  if(o===star)continue;
  const d=distance(o),r=o.body.radiusM;
  if(!(d>0&&r>0&&d<dist))continue;
  const profile=RING_PROFILES[o.body.id];
  if(profile&&o.axis)rings*=ringTransmission(profile,o.vector,o.axis,sun,alpha);
  const scale=Math.min(1,r/d),u=dot(o.vector,sun)/d;
  if(u < Math.sqrt(1-scale*scale)*Math.cos(alpha)-scale*Math.sin(alpha)-1e-12)continue;
  const direction=scaled(o.vector,1/d);
  const radius=apparentRadius(r,d),separation=Math.atan2(norm(cross(sun,direction)),u);
  const visible=uncovered(alpha,radius,separation);
  if(visible>=1)continue;
  const eclipse={id:o.body.id,direction,radius,separation,visible};
  if(frame.body?.id===o.body.id&&!frame.skipPrimary)local.push(eclipse);
  else covers.push(eclipse);
 }
 covers.sort((a,b)=>a.visible-b.visible);
 const direct=unionFlux(covers,sun,alpha);
 const horizon=local.length?unionFlux([...covers,...local],sun,alpha):direct;
 const tint=spectrum(star?.body.temperatureK);
 // Bolometric irradiance relative to the Sun at 1 AU, before eclipses.
 const power=star?.body.luminosity;
 const irradiance=power>0&&dist>0?power*(149597870700/dist)**2:null;
 return {sun,alpha,covers,primary:local[0]??null,ringTransmission:rings,flux:direct*rings,visible:horizon*rings,tint,irradiance};
}
