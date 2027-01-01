// Geodetic positions are the permanent address. The two local origins are
// disjoint collision windows in metres, never a compression of travel.
// The landing and its cargo kernel keep their original axes at (0,0).
import {dot} from '../core/spatial.mjs';
import {terrainProfile,terrainHeight,terrainFrame,terrainPoint,terrainCoordinates} from './planet-terrain.mjs';
import {mapWater} from './planet-maps.mjs';
import {measureSurface} from './flight-corridor.mjs';

export const TRAVERSE=Object.freeze({version:1,offset:3504,extent:6144,park:-4608,parkWidth:24});
const {abs,hypot,sin,cos,atan2,PI,min,max}=Math;
const finite=Number.isFinite;
export const validDirection=p=>p&&finite(p.lat)&&abs(p.lat)<=PI/2&&finite(p.lon)&&abs(p.lon)<=PI+1e-10;
export const direction=p=>({lat:p.lat,lon:p.lon});
export const shiftDistance=body=>min(768,max(260,body.radiusM*.034));
export const xyz=(b,x,y,z)=>[0,1,2].map(i=>b.west[i]*x+b.up[i]*y+b.north[i]*z);
const local=(basis,d)=>({x:dot(d,basis.west),y:dot(d,basis.up),z:dot(d,basis.north)});
function aim(b,yaw,pitch){
 const level=cos(pitch);
 return xyz(b,sin(yaw)*level,sin(pitch),cos(yaw)*level);
}
function facing(b,r){
 const v=local(b,r);return {yaw:atan2(v.x,v.z),pitch:atan2(v.y,hypot(v.x,v.z))};
}
// Project the vertical DEM line in this tangent. Iterate to account for
// altitude even on small moons. Hits agree with the planetary tile sampler.
export function createDatum(body,center,offset=0){
 if(!validDirection(center))throw Error('Invalid traverse origin');
 const profile=terrainProfile(body),basis=terrainFrame(center.lat,center.lon),cache=new Map();
 const floorM=terrainHeight(body,center.lat,center.lon);
 const origin=terrainPoint(body,center.lat,center.lon,floorM),radius=body.radiusM+floorM;
 function sample(x,z){
  const key=x+':'+z,hit=cache.get(key);
  if(hit)return hit;
  const dx=x-offset,lateral=dx*dx+z*z;
  const radial=h=>Math.sqrt(max(0,(body.radiusM+h)**2-lateral));
  let y=radial(floorM),coord,h;
  for(let i=0;i<5;i++){
   coord=terrainCoordinates(body,xyz(basis,dx,y,z));h=terrainHeight(body,coord.lat,coord.lon);
   const v=radial(h),dy=abs(v-y);y=v;
   if(dy<.00005)break;
  }
  const sea=profile.water&&(mapWater(body,coord.lat,coord.lon)??h<=0);
  const a={y:y-radius,lat:coord.lat,lon:coord.lon,h,sea};
  if(cache.size>=1536)cache.clear();
  cache.set(key,a);return a;
 }
 const point=(x,y,z)=>xyz(basis,x-offset,y+radius,z);
 function lift(a){
  const p=terrainCoordinates(body,point(a.x,a.y??sample(a.x,a.z).y,a.z));
  const vertical=terrainFrame(p.lat,p.lon);
  if(finite(a.yaw))Object.assign(p,facing(vertical,aim(basis,a.yaw,a.pitch??0)));
  return p;
 }
 function project(a){
  const v=terrainPoint(body,a.lat,a.lon,a.altitudeM??a.h);
  const q=local(basis,v);q.x+=offset;q.y-=radius;
  if(finite(a.yaw))Object.assign(q,facing(basis,aim(terrainFrame(a.lat,a.lon),a.yaw,a.pitch??0)));
  return q;
 }
 function relative(f){
  const eye=terrainFrame(f.lat,f.lon),originHere=local(eye,point(0,0,0));
  const row=(axis,t)=>[dot(axis,basis.west),dot(axis,basis.up),dot(axis,basis.north),t];
  return [...row(eye.west,originHere.x),...row(eye.up,originHere.y-body.radiusM),...row(eye.north,originHere.z),0,0,0,1];
 }
 function route(a,target){
  const p=lift(a),arc=measureSurface(body,p,target);
  const ray=aim(terrainFrame(p.lat,p.lon),arc.bearing,0);
  return {distance:arc.distanceM,yaw:arc.bearing,localYaw:facing(basis,ray).yaw};
 }
 function contains(a,range){
  const v=terrainFrame(a.lat,a.lon).up;
  return dot(basis.up,v)>cos(min(PI/2,range/body.radiusM));
 }
 return {body,profile,basis,floorM,origin,offset,center:direction(center),
  point,sample,lift,project,relative,route,contains,dispose:()=>cache.clear()};
}
// Apply a change of basis to free vectors only. Translation is for points.
export function changeVector(before,after,a){
 return local(after.basis,xyz(before.basis,a.x,a.y??0,a.z));
}
export function changePosition(before,after,a){
 const b=after.project(before.lift(a));
 if(a.y===undefined)delete b.y;
 if(a.pitch===undefined)delete b.pitch;
 if(finite(a.vx)&&finite(a.vz)){
  const v=changeVector(before,after,{x:a.vx,y:a.vy??0,z:a.vz});
  b.vx=v.x;b.vz=v.z;
  if(finite(a.vy))b.vy=v.y;
 }
 if(finite(a.aimYaw)){
  const v=facing(after.basis,aim(before.basis,a.aimYaw,a.aimPitch??0));
  b.aimYaw=v.yaw;if(finite(a.aimPitch))b.aimPitch=v.pitch;
 }
 return b;
}
