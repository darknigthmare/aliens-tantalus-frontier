// Guidance for the two-way journey. No change of spatial scale at the
// atmosphere. The pilot may interrupt the programme at any point with its
// instantaneous inertial position AND velocity. The programmes are fictional
// powered manoeuvres, not predictions of an unpowered ballistic entry.
import {V,add,mul,dot,cross,norm,unit,angle,bound,steering,polar,wrap,planar,geography,
 genericRotation,localDirection,globalDirection,spinVelocity,overBody,orbitHeight} from './orbital-mechanics.mjs';
import {terrainHeight,terrainProfile} from './planet-terrain.mjs';
import {atmosphereProfile,airState} from './air-layers.mjs';

export const radians=Math.PI/180;
const near=1e-8;
export function circleVector(up,forward,a){return add(mul(up,Math.cos(a)),forward,Math.sin(a));}
export function moveSurface(point,bearing,angleRad){
 const axes=geography(point.lat,point.lon);
 return polar(circleVector(axes.y,globalDirection(axes,steering(bearing)),angleRad));
}
export function measureSurface(body,from,to){
 const basis=geography(from.lat,from.lon),dst=geography(to.lat,to.lon).y;
 const relative=localDirection(basis,dst),arc=angle(basis.y,dst);
 return {angle:arc,distanceM:arc*body.radiusM,bearing:Math.atan2(relative.x,relative.z)};
}
export function defaultAim(body,frame){
 const distance=bound(frame.speedMps**2*1.6/(body.radiusM*body.gravity),.31,1.43);
 const at=moveSurface(frame,frame.course,distance);
 const back=measureSurface(body,at,frame).bearing;
 return {...at,yaw:wrap(back+Math.PI)};
}
export function solarOrbit(system,body,t){
 const dir=unit(mul(system.pos(body,t),-1)),axis=genericRotation(body,t).y;
 const band=unit(cross(axis,dir),V(1,0,0));
 const up=unit(add(add(dir,band,-.64),axis,.18));
 const ahead=unit(add(unit(cross(axis,up)),planar(axis,up),.33));
 const r=mul(up,body.radiusM+orbitHeight(body));
 return {r,v:mul(ahead,Math.sqrt(body.mu/norm(r)))};
}
// A single monotone Hermite segment. Slopes are rates per second.
export function spline(a,b,va,vb,dt,u){
 const uu=u*u,h=u*uu;
 return (2*h-3*uu+1)*a+(-2*h+3*uu)*b+((h-2*uu+u)*va+(h-uu)*vb)*dt;
}
function slopes(values,times,start,end){
 return values.map((v,k)=>{
  if(k===0)return start;
  if(k===values.length-1)return end;
  const a=(v-values[k-1])/(times[k]-times[k-1]),b=(values[k+1]-v)/(times[k+1]-times[k]);
  return a*b>0?2*a*b/(a+b):0;
 });
}
function timeline(dt){
 const t=[0];for(const d of dt)t.push(t.at(-1)+d);
 return t;
}
function profile(body,span,theta){
 const r=body.radiusM,speed=bound(Math.sqrt(body.mu/r)*.91,18,14200);
 const a=atmosphereProfile(body);
 const band=Math.min(span*.24,a&&!a.trace?a.bounds[2]*1.43:.196*span);
 const h=Math.min(band,span*.57);
 const coast=bound(Math.max(theta*r/speed,(span-h)/1460),14,120000);
 const jet=Math.sqrt(Math.min(1,h/115000));
 const dt=[.515*coast+5,Math.max(3,.178*coast,100*jet),Math.max(4,.189*coast,90*jet),
  Math.max(4,.207*coast,85*jet),Math.max(6,.174*coast,90*jet),Math.max(5,.078*coast,74*jet),
  Math.max(4,70*jet),Math.max(4,24*jet)];
 // Stop carrying orbital tangential velocity into the lower cloud decks.
 // In dense atmospheres move a larger share of the arc above the braking
 // gate. Keep a separate allowance for vertical speed and for the flare.
 const heights=[span,h,h*.622,h*.356,h*.165,Math.min(6500,h*.049),Math.min(1100,h*.008),Math.min(72,h*.00062),0];
 const fractions=[0,.512,.705,.905,.9905,.99924,.99997,1,1];
 if(a&&!a.trace){
  const maxY=Math.min(2200,terrainProfile(body).maxM);
  const old=fractions[1];
  for(let i=dt.length-1;i>0;i--){
   const bottom=heights[i+1],top=heights[i];
   const dense=airState({body,altitudeM:bottom-maxY}).density;
   const safe=Math.sqrt(2*89000/Math.max(1e-14,dense));
   const radial=top-bottom;
   dt[i]=Math.max(dt[i],radial*1.66/safe);
   const maxArc=dt[i]*safe*.94/Math.max(1,theta*r);
   fractions[i]=Math.max(fractions[i],fractions[i+1]-maxArc);
  }
  dt[0]*=fractions[1]/old;
  for(let i=1;i<dt.length;i++)dt[i]=Math.max(dt[i],(fractions[i+1]-fractions[i])*theta*r/speed);
 }
 return {t:timeline(dt),h,fractions};
}
export function returnDuration(body){
 // The rendezvous point moves during ascent. Fix time of intercept first,
 // then aim at where the carrier will be, not where it was when we launched.
 return profile(body,orbitHeight(body),2.6).t.at(-1);
}
export function makeCorridor(body,highTime,r,v,goal,{outbound=false,duration=null}={}){
 const high=overBody(body,highTime,r,v);
 const start=high.basis.y,end=geography(goal.lat,goal.lon).y;
 const course=angle(start,end);
 const corrected=mul(globalDirection(high.basis,high.velocity),outbound?-1:1);
 const parallel=mul(planar(corrected,start),1/norm(r));
 const ahead=unit(planar(end,start),unit(parallel,high.basis.z)),side=cross(start,ahead);
 const ground=outbound&&Number.isFinite(goal.altitudeM)?goal.altitudeM:terrainHeight(body,goal.lat,goal.lon),span=Math.max(2,high.altitudeM-ground);
 // Climb before crossing a ridge or starting a distant approach from low flight.
 const terrain=terrainProfile(body),distance=course*body.radiusM;
 const ceiling=bound(ground+span+distance*.13,0,orbitHeight(body));
 const overhead=Math.max(span,Math.min(distance*.15,terrain.maxM+480-ground),
   Math.min(.25*ceiling,Math.max(0,distance*.09)));
 const {t,h,fractions}=profile(body,overhead,course);
 if(duration!==null){
  const k=duration/t.at(-1);
  for(let i=1;i<t.length;i++)t[i]*=k;
 }
 const durationS=t.at(-1);
 const heights=[high.altitudeM,...[Math.max(h,overhead>span?overhead:0),h*.622,h*.356,h*.165,
   Math.min(6500,h*.049),Math.min(1100,h*.008),Math.min(72,h*.00062),0].map(x=>ground+x)];
 const arc=fractions.map(x=>x*course);
 // Allow the original velocity to decay over a short bank. Very long
 // approaches never continue sideways for an entire orbital period.
 const radial=dot(corrected,start),along=dot(parallel,ahead),across=dot(parallel,side);
 const bank=Math.min(t[1],120,.15/Math.max(near,norm(parallel)),.63*high.heightM/Math.max(1,Math.abs(radial)));
 const ha=slopes(heights,t,0,0),ra=slopes(arc,t,course>near?Math.min(course/t[1]*fractions[1],Math.max(0,along)):0,0);
 return {type:outbound?'ascent':'approach',highTime,t,durationS,goal:{lat:goal.lat,lon:goal.lon,yaw:goal.yaw??0},
  start,ahead,side,heights,ha,arc,ra,course,ground,bank:Math.max(.05,bank),radial,across,drift:along-ra[0],
  initial:{r,v},elapsed:0};
}
function sampleFixed(body,g,t){
 const k=Math.max(1,g.t.findIndex(v=>v>=t));
 const dt=g.t[k]-g.t[k-1],u=bound((t-g.t[k-1])/dt,0,1);
 const at=(a,d)=>spline(a[k-1],a[k],d[k-1],d[k],dt,u);
 const bank=t<g.bank?t*(1-t/g.bank)**2:0;
 const arc=at(g.arc,g.ra)+g.drift*bank;
 const up=unit(add(circleVector(g.start,g.ahead,arc),g.side,g.across*bank));
 let h=at(g.heights,g.ha)+g.radial*bank;
 if(t>0&&k<g.t.length-1&&h<terrainProfile(body).maxM+1100){
  const {lat,lon}=polar(up),floor=terrainHeight(body,lat,lon);
  const desired=Math.min(800,Math.max(0,(at(g.heights,g.ha)-g.ground)*.35),t*t*.4);
  h=Math.max(h,floor+desired);
 }
 const point=mul(up,body.radiusM+h);
 if(g.release){
  const u=g.durationS-t;
  if(u<g.release.window)return add(point,g.release.fixed,u*(1-u/g.release.window)**2);
 }
 return point;
}
export function resumeClimb(g,body,f,r,v){
 const ground=globalDirection(f.basis,f.velocity);
 g.release={r,v,fixed:ground,window:bound(Math.min(.075*g.durationS,
  body.radiusM*.12/Math.max(1,f.speedMps),.52*f.heightM/Math.max(1,-f.verticalMps)),.006,140)};
}
export function corridorAt(body,g,elapsed){
 const forward=g.type==='approach'?1:-1;
 const t=bound(forward>0?elapsed:g.durationS-elapsed,0,g.durationS);
 if(!t)return {...g.initial,t:g.highTime};
 const stamp=g.highTime+t*forward;
 if(g.release&&t===g.durationS)return {r:g.release.r,v:g.release.v,t:stamp};
 const fixed=sampleFixed(body,g,t),rotation=genericRotation(body,stamp);
 const a=Math.max(0,t-.005),b=Math.min(g.durationS,t+.005);
 const rate=t===g.durationS?V():mul(add(sampleFixed(body,g,b),sampleFixed(body,g,a),-1),forward/(b-a));
 return {r:globalDirection(rotation,fixed),v:add(spinVelocity(body,rotation,fixed),globalDirection(rotation,rate)),t:stamp};
}
const presentation=[4,3.8,4.4,4.25,4,4.1,4,3.7];
export function corridorWarp(g){
 const down=g.type==='approach',t=down?g.elapsed:g.durationS-g.elapsed;
 const k=bound(g.t.findIndex(x=>down?x>t:x>=t),1,g.t.length-1);
 return (g.t[k]-g.t[k-1])/presentation[k-1];
}
