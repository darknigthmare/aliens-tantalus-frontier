// Approximate J2000 mean ecliptic. Equinox +Z, 90° east +X, north +Y.
// Positions in metres. Seconds from JD 2451545.0 TDB. The input data
// tables retain the units of their sources; no graphics dependencies.
import {BELT,beltCorrection} from './solar-belt.mjs';
import {refinePosition} from './solar-motion.mjs';
import {CORRECTIONS} from './solar-moon-corrections.mjs';
import {lunarOffset} from './solar-lunar.mjs';
import {NEAR,FAR} from './solar-elements.mjs';
export const DAY_S=86400,AU_M=149597870700,RAD=Math.PI/180;
const TAU=Math.PI*2,EPS=84381.412/3600*RAD,ce=Math.cos(EPS),se=Math.sin(EPS);
const v=(x,y,z)=>({x,y,z});
const transform=(b,x,y,z)=>v(
 b.x.x*x+b.y.x*y+b.z.x*z,b.x.y*x+b.y.y*y+b.z.y*z,b.x.z*x+b.y.z*y+b.z.z*z);
const unit=Object.freeze({x:Object.freeze(v(0,0,1)),y:Object.freeze(v(1,0,0)),z:Object.freeze(v(0,1,0))});
// From equatorial right ascension/declination to the J2000 ecliptic,
// then cyclically relabel XYZ to match the game's geographic axes.
const ecliptic=(x,y,z)=>Object.freeze(v(y*ce+z*se,z*ce-y*se,x));
export function poleBasis(ra,dec){
 if(ra==null)return unit;
 const s=Math.sin(ra*RAD),c=Math.cos(ra*RAD),t=Math.sin(dec*RAD),u=Math.cos(dec*RAD);
 return Object.freeze({x:ecliptic(-s,c,0),y:ecliptic(-c*t,-s*t,u),z:ecliptic(c*u,s*u,t)});
}
// A fixed orbital plane in a reference frame: build orthogonal unit
// directions from the focus towards periapsis and a quarter turn ahead.
export function orbitFrame(node,i,peri,ref){
 const c=Math.cos(node),s=Math.sin(node),a=Math.cos(peri),b=Math.sin(peri),u=Math.cos(i),d=Math.sin(i);
 function axis(x,y,z){return Object.freeze(ref?transform(ref,x,y,z):v(y,z,x));}
 return Object.freeze({
  p:axis(c*a-s*b*u,s*a+c*b*u,b*d),
  q:axis(-c*b-s*a*u,-s*b+c*a*u,a*d)
 });
}
function ellipse(a,e,M,f){
 const m=M%TAU;
 let E=m;
 // Largest eccentricity in this catalogue is Nereid's ~0.75.
 for(let n=0;n<12;n++){
  const step=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E));
  E-=step;if(Math.abs(step)<2e-14)break;
 }
 const x=a*(Math.cos(E)-e),y=a*Math.sqrt((1-e)*(1+e))*Math.sin(E),{p,q}=f;
 return v(p.x*x+q.x*y,p.y*x+q.y*y,p.z*x+q.z*y);
}
function fit([values,rates,correction],t){
 const at=k=>values[k]+t*rates[k];
 const per=at(4),node=at(5);
 let M=at(3)-per;
 if(correction){
  const [b,c,s,f]=correction;
  M+=b*t*t+c*Math.cos(f*t*RAD)+s*Math.sin(f*t*RAD);
 }
 return ellipse(at(0)*AU_M,at(1),M*RAD,orbitFrame(node*RAD,at(2)*RAD,(per-node)*RAD));
}
function planet({id,kind},days){
 const t=days/36525;
 // The giant-planet residuals are all relative to the long-range fit.
 if(kind==='gas')return fit(FAR[id],t);
 // The short and long JPL fits disagree by a small, finite amount.
 // Blend over ten years just inside the two validity boundaries.
 if(t>=.50||t<=-2)return fit(FAR[id],t);
 if(t>=-1.9&&t<=.4)return fit(NEAR[id],t);
 const d=t<0?(-1.9-t)*10:(t-.4)*10,w=d*d*(3-2*d);
 const near=fit(NEAR[id],t),far=fit(FAR[id],t);
 return v(near.x+w*(far.x-near.x),near.y+w*(far.y-near.y),near.z+w*(far.z-near.z));
}
const cross=(p,q)=>v(p.y*q.z-p.z*q.y,p.z*q.x-p.x*q.z,p.x*q.y-p.y*q.x);
const mix=(p,a,q,b)=>v(p.x*a+q.x*b,p.y*a+q.y*b,p.z*a+q.z*b);
// Janus and Epimetheus exchange inner and outer paths about every four
// years. Shared mean motion plus a fitted eight-year libration keeps
// them on separate arcs beyond the last measured ring ephemeris.
const horseshoe={
 610:[.03394122,.01652307,.55372513,.00581729,.06315817,.00292662,.0200876,.00202877,.00908492,
  .00126335,.00497744,.00108225,.00293432,.00066761,.00189192,.00068727,.00125361],
 611:[-.3267206,-.061001,-1.99379477,-.0209211,-.22789952,-.01111194,-.07197552,-.00708871,-.03275066,
  -.00500361,-.01770643,-.00364325,-.01047684,-.00280692,-.00666625,-.00219031,-.00434552]
};
function satelliteOrbit(body,seconds){
 const elements=body.elements,{p,q}=elements.frame,data=CORRECTIONS[body.naif],day=seconds/DAY_S;
 // Interpolate the slow orbital elements and propagate the rapidly
 // varying mean anomaly analytically. Clamp the corrections outside
 // their sampled time span, leaving the underlying orbit in motion.
 let l=0,h=data.length/6-1;
 while(l+1<h){
  const mid=(l+h)>>1;
  if(day<data[6*mid])h=mid;else l=mid;
 }
 const a=l*6,b=h*6,t=Math.max(0,Math.min(1,(day-data[a])/(data[b]-data[a])));
 const at=k=>(data[a+k]+t*(data[b+k]-data[a+k]))*1e-5;
 let radius=body.orbitM,phase=at(1);
 const swap=horseshoe[body.naif];
 if(swap){
  const frequency=TAU/2919.84152645;
  let rate=0;
  phase+=swap[0];
  for(let i=1;i<swap.length;i+=2){
   const u=frequency*(day-9500)*i,s=Math.sin(u),c=Math.cos(u);
   phase+=swap[i]*s+swap[i+1]*c;
   rate+=frequency*i*(swap[i]*c-swap[i+1]*s);
  }
  radius=151450000*Math.pow(1+rate/(elements.n*DAY_S),-2/3);
 }
 const nx=at(2),ny=at(3),ex=at(4),ey=at(5);
 const normal=mix(mix(p,nx,q,ny),1,cross(p,q),Math.sqrt(1-nx*nx-ny*ny));
 const k=1/Math.sqrt(1-nx*nx),px=mix(p,k,normal,-k*nx),py=cross(normal,px);
 const peri=Math.atan2(ey,ex),c=Math.cos(peri),s=Math.sin(peri);
 const frame={p:mix(px,c,py,s),q:mix(py,c,px,-s)};
 return ellipse(radius,Math.hypot(ex,ey),elements.ma+elements.n*(seconds-elements.epoch)+phase-peri,frame);
}
export function localOrbit(body,seconds){
 if(body.kind==='star')return v(0,0,0);
 if(body.type==='planet')return refinePosition(body.id,seconds/DAY_S,planet(body,seconds/DAY_S));
 const q=body.elements;
 if(body.id==='moon')return lunarOffset(seconds/DAY_S);
 if(body.kind==='moon')return satelliteOrbit(body,seconds);
 const belt=BELT[body.id];
 const anomaly=belt?q.ma+belt[0]+(q.n+belt[1])*(seconds-q.epoch):q.ma+q.n*(seconds-q.epoch);
 const point=ellipse(body.orbitM,q.e,anomaly,q.frame);
 return belt?beltCorrection(belt,seconds/DAY_S,point):refinePosition(body.id,seconds/DAY_S,point);
}
export {genericRotation as surfaceFrame} from './solar-geodesy.mjs';
