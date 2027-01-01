// The orbit carrier uses a powered course between moving bodies. The
// multi-system drive is explicitly fictional. Distances never share the
// numerical frame used for the last metres of docking.
import {LIGHT_YEAR} from '../core/spatial.mjs';
import {vectorLy,distanceLy} from '../core/cosmic-grid.mjs';
import {V,add,mul,sub,unit,norm,cross,dot,bound,makeOrbit,orbitAt,globalDirection,localDirection,xyz} from './orbital-mechanics.mjs';
import {solarOrbit} from './flight-corridor.mjs';

export const BERTH=Object.freeze(V(0,-12.1,49));
export const STATION=Object.freeze(V(-127,-68,-208));
export const BERTH_TIME=47;
export const FTL_LY_PER_DAY=.7;
const smooth=k=>k*k*(3-2*k);
const blend=(a,b,k)=>add(a,sub(b,a),k);
export function arrivalOrbit(system,body,t){
 const {r,v}=solarOrbit(system,body,t);
 return makeOrbit(body,t,r,v);
}
export function localCarrier(orbit,t){
 const {r,v}=orbitAt(orbit,t),y=unit(r),z=unit(v),x=cross(y,z);
 return {r,v,axes:{x,y,z}};
}
export function formation(orbit,t,offset=STATION,relative=V()){
 const {r,v,axes}=localCarrier(orbit,t);
 const w=V(relative.x,relative.y-orbit.rate*offset.z,relative.z+orbit.rate*offset.y);
 return {r:add(r,globalDirection(axes,offset)),v:add(v,globalDirection(axes,w)),axes};
}
export function carrierRelative(orbit,t,r,v){
 const c=localCarrier(orbit,t);
 const pos=localDirection(c.axes,sub(r,c.r)),s=localDirection(c.axes,sub(v,c.v));
 const relative=V(s.x,s.y+orbit.rate*pos.z,s.z-orbit.rate*pos.y);
 return {pos,relative,rangeM:norm(sub(pos,BERTH)),speedMps:norm(relative)};
}
// Clear the lower hangar before translating fore or aft. Offset and relative
// velocity are in the rotating carrier frame, including at the latch.
export function dockingAt(orbit,t,elapsed,outbound){
 const a=bound(outbound?elapsed:BERTH_TIME-elapsed,0,BERTH_TIME);
 const h=bound(a/12,0,1),k=bound((a-10)/(BERTH_TIME-10),0,1);
 const delta=V(STATION.x,0,STATION.z-BERTH.z);
 const offset=add(V(0,BERTH.y+(STATION.y-BERTH.y)*smooth(h),BERTH.z),delta,smooth(k));
 const dv=add(V(0,(STATION.y-BERTH.y)*6*h*(1-h)/12),delta,6*k*(1-k)/(BERTH_TIME-10));
 return formation(orbit,t,offset,mul(dv,outbound?1:-1));
}

const peak=(a,b)=>Math.max(a.radiusM,b.radiusM);
const origin=(sys,pivot,o,t)=>o===pivot?V():sub(sys.pos(o,t),sys.pos(pivot,t));
function common(system,a,b){
 if(a.parentId===b.id)return b;
 if(b.parentId===a.id)return a;
 if(a.parentId===b.parentId)return system.body(a.parentId);
 return system.star;
}
function flightTime(d){
 // Nominal 18 m/s² drive and a 3,000 km/s mean cruising speed. The helm bends the path
 // around the primaries. This is a timing policy, not a Hohmann transfer.
 const accel=18,cruise=3.0e6;
 return d>cruise*cruise/accel?d/cruise+cruise/accel:Math.max(220,2*Math.sqrt(d/accel));
}
export function planCoast(system,from,to,orbit,stamp){
 if(from===to||from.kind==='star'||to.kind==='star')throw Error('Invalid in-system route');
 const pivot=common(system,from,to),start=origin(system,pivot,from,stamp);
 const distanceM=norm(sub(origin(system,pivot,to,stamp),start));
 let travel=flightTime(distanceM);
 for(let k=0;k<8;k++){
  const arrival=origin(system,pivot,to,stamp+travel);
  travel=travel*.58+.42*flightTime(norm(sub(arrival,start)));
 }
 const stop=stamp+travel,end=origin(system,pivot,to,stop),chord=unit(sub(end,start));
 const endOrbit=arrivalOrbit(system,to,stop);
 // A shallow arc perpendicular to the departure and arrival vectors also
 // avoids passing through the common primary during opposition.
 const departure=orbitAt(orbit,stamp);
 const axis=unit(cross(chord,Math.abs(chord.y)>.94?V(0,0,1):V(0,1,0)));
 const n=unit(cross(start,chord),axis);
 const lift=mul(n,(dot(n,departure.r)<0?-1:1)*Math.max(Math.min(pivot.radiusM*2.7,distanceM*.3),
  Math.min(peak(from,to)*4,distanceM*.3),distanceM*.055));
 const centres=[...new Set([from.id,to.id,pivot.id,from.parentId,to.parentId])].filter(id=>id&&system.has(id));
 return {type:'transfer',sourceId:from.id,targetId:to.id,pivotId:pivot.id,centres,stamp,
  durationS:travel,distanceM,start,end,lift,orbit,endOrbit,elapsed:0};
}
function atAnchor(system,pivot,body,orbit,stamp,t){
 // Leave each moving orbit tangentially. Fade towards a fixed intercept
 // at either end so that a fast moon cannot tow the cruise.
 const d=t-stamp,tau=Math.min(3300,.76/orbit.rate,Math.max(35,(body.periodS??1e9)*.058));
 const lag=tau*Math.tanh(d/tau);
 return add(origin(system,pivot,body,stamp+lag),orbitAt(orbit,stamp+lag).r);
}
function movingPoint(system,plan,u){
 const a=system.body(plan.sourceId),b=system.body(plan.targetId),pivot=system.body(plan.pivotId);
 const t=plan.stamp+u*plan.durationS;
 const p0=atAnchor(system,pivot,a,plan.orbit,plan.stamp,t);
 const p1=atAnchor(system,pivot,b,plan.endOrbit,plan.stamp+plan.durationS,t);
 let p=add(blend(p0,p1,smooth(u)),plan.lift,16*(u*(1-u))**2);
 // Gravity wells at the endpoints and neighbouring parents have a no-fly
 // radius. Bypass them when the scheduled intercept lies on the far side.
 for(const id of plan.centres){
  const q=system.body(id),centre=origin(system,pivot,q,t);
  const desired=q===a?plan.orbit.radiusM:q===b?plan.endOrbit.radiusM:q.radiusM*1.14;
  const delta=sub(p,centre),d=norm(delta);
  if(d<desired){
   const push=mul(unit(plan.lift),(1-d/desired)**2*desired*.86);
   p=add(centre,unit(add(delta,push),unit(plan.lift)),desired);
  }
 }
 return p;
}
export function coastAt(system,g,elapsed){
 const u=bound(elapsed/g.durationS,0,1),t=g.stamp+elapsed;
 const body=system.body(u<.5?g.sourceId:g.targetId);
 if(!u||u===1)return {...orbitAt(u<.5?g.orbit:g.endOrbit,t),t,body};
 const pivot=system.body(g.pivotId),point=movingPoint(system,g,u);
 const a=Math.max(0,u-.25/g.durationS),b=Math.min(1,u+.25/g.durationS);
 const velocity=mul(sub(movingPoint(system,g,b),movingPoint(system,g,a)),1/((b-a)*g.durationS));
 return {t,body,r:sub(point,origin(system,pivot,body,t)),v:add(velocity,sub(system.vel(pivot,t),system.vel(body,t)))};
}

export function jumpCost(here,there){
 const lightYears=distanceLy(here,there);
 // The career's 0.7 ly/day service remains the local standard. Free-flight
 // survey uses a labelled relay for distant targets beyond the campaign.
 const relay=lightYears>35;
 const days=relay?50+8*Math.log10(lightYears/35):lightYears/FTL_LY_PER_DAY;
 return {lightYears,days,relay};
}
export function planFold(system,from,target,to,orbit,stamp){
 if(target===system||to.kind==='star')throw Error('Invalid stellar route');
 const cost=jumpCost(system.point,target.point),durationS=cost.days*86400;
 const line=V(...vectorLy(system.point,target.point)),endOrbit=arrivalOrbit(target,to,stamp+durationS);
 // Enter near orbital speeds. Increase the exponent with the baseline, so
 // the ends of the route retain resolution even at gigalight-year ranges.
 const exponent=Math.max(3,Math.log10(cost.lightYears*LIGHT_YEAR/1e6)/1.62);
 return {type:'fold',from:system.id,to:target.id,sourceId:from.id,targetId:to.id,orbit,endOrbit,
  stamp,durationS,elapsed:0,line,exponent,...cost};
}
export function foldAt(atlas,g,elapsed){
 const u=bound(elapsed/g.durationS,0,1),t=g.stamp+elapsed;
 const first=u<.5,k=first?u:1-u;
 const system=atlas.get(first?g.from:g.to),other=atlas.get(first?g.to:g.from);
 const body=system.body(first?g.sourceId:g.targetId);
 const d=Math.pow(2*k,g.exponent)*.5;
 const df=k>0?g.exponent*d/(k*g.durationS):0;
 const orbit=first?g.orbit:g.endOrbit;
 // The stellar coordinate is computed relative to the closer endpoint. A
 // jump ending a million parsecs away does not subtract two huge positions.
 const stellar=mul(g.line,(first?1:-1)*d),jumpM=mul(stellar,LIGHT_YEAR);
 // Keep the near endpoint on or above its orbit even when the great
 // circle at departure faces away from the destination. The initial climb
 // follows the orbital radius and releases along the jump vector.
 const tau=.32/orbit.rate,sign=first?1:-1;
 function guided(dt){
  const secs=k*g.durationS+dt*sign;
  const stamp=orbit.epoch+sign*tau*Math.tanh(secs/tau);
  const position=orbitAt(orbit,stamp).r;
  const offset=dt===0?jumpM:mul(g.line,LIGHT_YEAR*sign*.5*(2*secs/g.durationS)**g.exponent);
  const rise=norm(offset),radial=unit(position),safe=orbit.radiusM;
  if(rise>safe*6)return add(position,offset);
  const dir=unit(offset),k0=smooth(bound(rise/(safe*4),0,1));
  const crossRange=unit(cross(dir,Math.abs(dir.y)>.9?V(0,0,1):V(0,1,0)));
  const bend=unit(add(blend(radial,dir,k0),crossRange,Math.max(0,-dot(dir,radial))*.95*Math.sin(Math.PI*k0)),radial);
  const point=add(position,bend,rise);
  return norm(point)<safe?mul(unit(point,bend),safe):point;
 }
 const r=guided(0);
 const h=Math.min(.001,k*g.durationS);
 const v=norm(jumpM)>orbit.radiusM*8?mul(g.line,LIGHT_YEAR*df):
  k===0?orbitAt(orbit,t).v:mul(sub(guided(h),guided(-h)),.5/h);
 return {t,body,r,v,system,other,stellar:xyz(stellar)};
}
export function cruiseWarp(g){
 const stellar=g.type==='fold',u=g.elapsed/g.durationS;
 const edge=Math.min(u,1-u);
 // Arrival and departure are allowed more screen time than deep cruise.
 return g.durationS*(stellar?.09:.013+.057*smooth(bound(edge/.19,0,1)));
}

// Distances shown by the navigator are measured to the intercept. During a
// transfer a body-fixed speed would include the planet's rotation at the
// ship's distance, thousands of times the speed of the carrier itself.
export function legReadings(system,body,state){
 const {plan:g,stamp,r,v}=state;
 const u=bound(g.elapsed/g.durationS,0,1),t=g.stamp+g.durationS;
 if(g.type==='fold'){
  const near=.5*(2*Math.min(u,1-u))**g.exponent;
  return {fraction:u<.5?near:1-near,distanceM:(u<.5?1-near:near)*g.lightYears*LIGHT_YEAR,
   speedMps:norm(v),frame:g.relay?'relay':'ftl',arrival:t};
 }
 const pivot=system.body(g.pivotId);
 const at=add(r,origin(system,pivot,body,stamp)),goal=add(g.end,orbitAt(g.endOrbit,t).r);
 const velocity=add(v,sub(system.vel(body,stamp),system.vel(pivot,stamp)));
 return {distanceM:norm(sub(goal,at)),speedMps:norm(velocity),frame:pivot.id,arrival:t};
}
