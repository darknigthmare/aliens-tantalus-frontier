// Geographic reference for Earth. WGS 84, EPSG ellipsoid 7030.
// Radians, metres, east-positive. The game's ECEF axes correspond to
// conventional ECEF (Y, Z, X), with Greenwich on +Z and north on +Y.
// Map elevation is independent of the height above this ellipsoid.
import {localFrame} from '../core/spatial.mjs';
const a=6378137,f=1/298.257223563,b=a*(1-f),e2=f*(2-f);
export const WGS84=Object.freeze({equatorialM:a,polarM:b,flattening:f,eccentricity2:e2});
const HALF_PI=Math.PI/2,TAU=Math.PI*2;
const vector=(x,y,z)=>({x,y,z});
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const axes=([x,y,z])=>vector(y,z,x);
function check(lat,lon=0,h=0){
 if(!Number.isFinite(lat)||Math.abs(lat)>HALF_PI||!Number.isFinite(lon)||!Number.isFinite(h)||h<=-b)
  throw Error('Invalid WGS84 coordinates');
}
export function longitudeRad(lon){
 if(!Number.isFinite(lon))throw Error('Invalid longitude');
 if(lon>=-Math.PI&&lon<Math.PI)return lon;
 const angle=lon%TAU;
 return angle< -Math.PI?angle+TAU:angle>=Math.PI?angle-TAU:angle;
}
export function wgsCurvature(lat){
 check(lat);
 const sin=Math.sin(lat),k=1-e2*sin*sin,N=a/Math.sqrt(k);
 return {primeVerticalM:N,northM:N*(1-e2)/k,eastM:Math.abs(lat)===HALF_PI?0:N*Math.cos(lat)};
}
export function geodeticPosition(lat,lon,heightM=0){
 check(lat,lon,heightM);
 const N=wgsCurvature(lat).primeVerticalM;
 const h=Math.abs(lat)===HALF_PI?0:(N+heightM)*Math.cos(lat);
 return vector(h*Math.sin(lon),(N*(1-e2)+heightM)*Math.sin(lat),h*Math.cos(lon));
}
export function geodeticCoordinates({x,y,z}){
 const r=Math.hypot(x,z);
 if(!Number.isFinite(r)||!Number.isFinite(y)||(!r&&!y))throw Error('Invalid ECEF coordinates');
 if(!r)return {lat:Math.sign(y)*HALF_PI,lon:0,heightM:Math.abs(y)-b};
 let lat=Math.atan2(y,r*(1-e2));
 for(let k=0;k<10;k++){
  const s=Math.sin(lat),next=Math.atan2(y+a*e2*s/Math.sqrt(1-e2*s*s),r);
  if(Math.abs(next-lat)<1e-14){lat=next;break;}
  lat=next;
 }
 const s=Math.sin(lat),heightM=r*Math.cos(lat)+y*s-a*Math.sqrt(1-e2*s*s);
 return {lat,lon:longitudeRad(Math.atan2(x,z)),heightM};
}
// Survey frame in east, north and up metres about a body-fixed origin.
export function earthFrame(lat,lon,heightM=0){
 const origin=geodeticPosition(lat,lon,heightM);
 const basis=localFrame(lat*180/Math.PI,longitudeRad(lon)*180/Math.PI);
 const east=axes(basis.east),north=axes(basis.north),up=axes(basis.up);
 function toLocal(point){
  const d=vector(point.x-origin.x,point.y-origin.y,point.z-origin.z);
  if(![d.x,d.y,d.z].every(Number.isFinite))throw Error('Invalid ECEF coordinates');
  return {east:dot(d,east),north:dot(d,north),up:dot(d,up)};
 }
 function toFixed({east:e,north:n,up:u=0}){
  if(![e,n,u].every(Number.isFinite))throw Error('Invalid ENU coordinates');
  const at=k=>origin[k]+e*east[k]+n*north[k]+u*up[k];
  return vector(at('x'),at('y'),at('z'));
 }
 return {origin,east,north,up,toLocal,toFixed};
}

// Body-fixed axes in the global frame. The inputs can use a measured
// pole and prime meridian, or a generated north axis and a prime angle.
// With no spin the identity frame is stationary.
const cross=(p,q)=>vector(p.y*q.z-p.z*q.y,p.z*q.x-p.x*q.z,p.x*q.y-p.y*q.x);
const unit=({x,y,z})=>{
 const d=Math.hypot(x,y,z);
 if(!(d>0&&Number.isFinite(d)))throw Error('Invalid polar axis');
 return vector(x/d,y/d,z/d);
};
const combine=(p,a,q,b)=>vector(p.x*a+q.x*b,p.y*a+q.y*b,p.z*a+q.z*b);
export function genericRotation(body,seconds=0){
 if(!body||!Number.isFinite(seconds))throw Error('Invalid body-fixed frame');
 const spin=body.spin,period=body.rotationS??0,prime=spin?.prime??body.prime??0;
 if(!Number.isFinite(prime)||!Number.isFinite(period))throw Error('Invalid sidereal spin');
 let east,north,zero;
 if(spin?.basis){
  const {basis,flip=1}=spin;
  zero=basis.x;
  east=flip===1?basis.y:vector(-basis.y.x,-basis.y.y,-basis.y.z);
  north=flip===1?basis.z:vector(-basis.z.x,-basis.z.y,-basis.z.z);
 }else{
  north=unit(body.axis??vector(0,1,0));
  east=unit(cross(north,Math.abs(north.z)<.999999?vector(0,0,1):vector(1,0,0)));
  zero=cross(east,north);
 }
 const w=prime*(spin?.flip??1)+(period?TAU*(seconds%period)/period:0),c=Math.cos(w),s=Math.sin(w);
 return {x:combine(east,c,zero,-s),y:north,z:combine(zero,c,east,s)};
}
export function localDirection(frame,v){
 return vector(dot(frame.x,v),dot(frame.y,v),dot(frame.z,v));
}
export function globalDirection(frame,v){
 const at=k=>v.x*frame.x[k]+v.y*frame.y[k]+v.z*frame.z[k];
 return vector(at('x'),at('y'),at('z'));
}
// The speed of a body-fixed location relative to its moving centre.
export function spinVelocity(body,frame,fixed){
 if(!body.rotationS)return vector(0,0,0);
 const rate=TAU/body.rotationS;
 return combine(frame.x,fixed.z*rate,frame.z,-fixed.x*rate);
}
