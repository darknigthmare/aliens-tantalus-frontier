// A ship never stores metres from the universes' origin. Integrate in an
// inertial frame at the current primary. Use doubles down to the last step,
// and rotate only differences into the observer frame. Time is J2000 seconds.
import {genericRotation,globalDirection,localDirection,spinVelocity} from './solar-geodesy.mjs';
import {terrainFrame,terrainHeight,terrainCoordinates,terrainProfile} from './planet-terrain.mjs';
import {atmosphereProfile} from './air-layers.mjs';

export const EPOCH_2183=(Date.UTC(2183,5,1)-Date.UTC(2000,0,1,12))/1000;
export const TAU=Math.PI*2;
export const bound=(x,min=-1,max=1)=>Math.min(max,Math.max(min,x));
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const V=(x=0,y=0,z=0)=>({x,y,z});
export const add=(a,b,k=1)=>V(a.x+b.x*k,a.y+b.y*k,a.z+b.z*k);
export const sub=(a,b)=>add(a,b,-1);
export const mul=(a,k)=>V(a.x*k,a.y*k,a.z*k);
export const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
export const cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
export const norm=a=>Math.hypot(a.x,a.y,a.z);
export const unit=(a,fallback=V())=>{const d=norm(a);return d>1e-14?mul(a,1/d):fallback;};
export const planar=(v,n)=>add(v,n,-dot(v,n));
export const finiteVector=v=>!!v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.z);
export const xyz=({x,y,z})=>[x,y,z];
export const angle=(a,b)=>Math.atan2(norm(cross(a,b)),dot(a,b));
export const polar=({x,y,z})=>({lat:Math.atan2(y,Math.hypot(x,z)),lon:Math.atan2(x,z)});
export const steering=(yaw,pitch=0)=>V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
export const attitude=({x,y,z})=>({yaw:Math.atan2(x,z),pitch:Math.atan2(y,Math.hypot(x,z))});
export {genericRotation,globalDirection,localDirection,spinVelocity};

// Right-handed, west/up/north. The sign of longitude is eastward.
export function geography(lat,lon){
 const frame=terrainFrame(lat,lon);
 return {x:V(...frame.west),y:V(...frame.up),z:V(...frame.north)};
}
export function localAxes(rotation,basis){
 const at=k=>globalDirection(rotation,basis[k]);
 return {x:at('x'),y:at('y'),z:at('z')};
}
export function inertial(body,t,pose,velocity=V()){
 const {lat,lon,altitudeM}=pose,rotation=genericRotation(body,t),basis=geography(lat,lon);
 const fixed=mul(basis.y,body.radiusM+altitudeM);
 return {r:globalDirection(rotation,fixed),
  v:add(spinVelocity(body,rotation,fixed),globalDirection(rotation,globalDirection(basis,velocity)))};
}
export function overBody(body,t,r,v,precise=true){
 const rotation=genericRotation(body,t),fixed=localDirection(rotation,r);
 const {lat,lon,altitudeM}=terrainCoordinates(body,xyz(fixed));
 const basis=geography(lat,lon),axes=localAxes(rotation,basis);
 const drift=spinVelocity(body,rotation,fixed),velocity=localDirection(axes,sub(v,drift));
 const speedMps=norm(velocity),groundSpeedMps=Math.hypot(velocity.x,velocity.z);
 const groundM=precise||altitudeM<=terrainProfile(body).maxM+5000?terrainHeight(body,lat,lon):0;
 return {body,lat,lon,altitudeM,groundM,heightM:altitudeM-groundM,axes,basis,rotation,fixed,
  velocity,drift,speedMps,verticalMps:velocity.y,groundSpeedMps,course:Math.atan2(velocity.x,velocity.z)};
}
export function objectsAt(system,body,t,{lat,lon,altitudeM}){
 const rotation=genericRotation(body,t),axes=localAxes(rotation,geography(lat,lon));
 const centre=system.pos(body,t),eye=mul(axes.y,body.radiusM+altitudeM);
 const objects=[system.star,...system.bodies].map(other=>{
  const spin=other===body?rotation:genericRotation(other,t);
  const position=other===body?centre:system.pos(other,t);
  // Subtract body centres before adding a millimetre-scale eye offset.
  const vector=localDirection(axes,sub(sub(position,centre),eye));
  const light=localDirection(axes,unit(mul(position,-1)));
  const axis=localDirection(axes,spin.y),prime=localDirection(axes,spin.z);
  return {body:other,vector,axis,prime,light,distanceM:norm(vector)};
 });
 const star=objects[0],sun=unit(star.vector),sunRadiusRad=Math.asin(bound(system.star.radiusM/star.distanceM,0,1));
 const subsolar=polar(localDirection(rotation,mul(unit(centre),-1)));
 return {objects,sun,sunRadiusRad,axes,subsolar};
}
export function changePrimary(system,from,to,t,r,v){
 if(from===to)return {r,v};
 return {r:add(sub(system.pos(from,t),system.pos(to,t)),r),
  v:add(sub(system.vel(from,t),system.vel(to,t)),v)};
}
export const circularSpeed=(body,r)=>Math.sqrt(body.mu/r);
export const shipPeriod=(body,r)=>TAU*r/circularSpeed(body,r);
export const attraction=(body,r)=>mul(r,-body.mu/Math.pow(norm(r),3));
export function orbitHeight(body){
 const r=body.radiusM,a=atmosphereProfile(body);
 const high=a&&!a.trace?Math.max(a.bounds[3]*1.075,20*a.scaleHeightM):0;
 const low=Math.max(3000,terrainProfile(body).maxM*1.25,r*.092);
 return Math.max(low,high);
}
export function orbitTrace(body,r,v){
 const mu=body.mu,d=norm(r),moment=cross(r,v),a=2/d-dot(v,v)/mu;
 const e=norm(add(mul(cross(v,moment),1/mu),r,-1/d));
 const p=dot(moment,moment)/mu;
 const closed=e<1&&a>0;
 return {eccentricity:e,periapsisM:p/(1+e)-body.radiusM,apoapsisM:closed?(1+e)/a-body.radiusM:Infinity,
  periodS:closed?TAU/Math.sqrt(a**3*mu):Infinity,escapeMps:Math.sqrt(2*mu/d),
  inclination:angle(moment,body.axis??V(0,1,0)),orbitalSpeedMps:norm(v)};
}
// Kepler's circular solution is exact during station keeping. Manual burns
// and atmospheric flight use the kick/drift/kick integrator below instead.
export function makeOrbit(body,t,r,direction){
 const up=unit(r),radiusM=norm(r),zero=unit(cross(Math.abs(up.y)>.99?V(0,0,1):V(0,1,0),up));
 return {epoch:t,radiusM,up,tangent:unit(planar(direction,up),zero),rate:Math.sqrt(body.mu/radiusM**3)};
}
export function orbitAt(orbit,t,aheadM=0){
 const {epoch,radiusM,up,tangent,rate}=orbit;
 const a=((t-epoch)*rate+aheadM/radiusM)%TAU,c=Math.cos(a),s=Math.sin(a);
 return {r:mul(add(mul(up,c),tangent,s),radiusM),v:mul(add(mul(tangent,c),up,-s),radiusM*rate)};
}
export function coast(body,r,v,dt,accel=V()){
 const u=add(v,add(attraction(body,r),accel),dt*.5);
 const next=add(r,u,dt);
 return {r:next,v:add(u,add(attraction(body,next),accel),dt*.5)};
}
