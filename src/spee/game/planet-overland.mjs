// An unpaved service approach to inhabited Ophir settlements. This is
// game infrastructure only. It never writes elevation or measured maps.
import {terrainFrame} from './planet-terrain.mjs';
import {moveSurface} from './flight-corridor.mjs';
import {dot} from '../core/spatial.mjs';

export const TRACK_LENGTH=8000;
const width=5.1;
export function serviceAccess(land,markers,enabled){
 const {body}=land;
 if(!enabled||body.source!=='ophir'||body.kind==='moon'||land.profile.revision)return null;
 const site=markers.find(m=>m.major&&m.source==='ophir'&&m.id==='ophir:'+body.id);
 const pad=site?.landing;if(!pad)return null;
 const axes=terrainFrame(pad.lat,pad.lon),radius=body.radiusM;
 function location(d,x=0){
  const center=moveSurface(pad,Math.PI,d/radius);
  return x?moveSurface(center,Math.PI*.5,x/radius):center;
 }
 function relative(p){
  const up=terrainFrame(p.lat,p.lon).up;
  return {x:Math.asin(Math.max(-1,Math.min(1,dot(up,axes.west))))*radius,
   d:Math.atan2(-dot(up,axes.north),dot(up,axes.up))*radius};
 }
 function shoulder(d){
  // Wide turnouts at the post, at the end of the service approach and
  // before the 500 m marks. Nothing prevents leaving the track elsewhere.
  const nearest=Math.round((d+32)/500)*500-32;
  return Math.min(Math.abs(d),Math.abs(TRACK_LENGTH-d),nearest>0?Math.abs(d-nearest):Infinity);
 }
 function clear(p,r){
  const q=relative(p);if(Math.abs(q.x)>25+r)return false;
  return Math.abs(q.x)<width+r&&q.d> -7-r&&q.d<TRACK_LENGTH+14+r||Math.hypot(q.x,shoulder(q.d))<24+r;
 }
 function point(d,x=0){
  const at=land.current.project(location(d,x));
  at.y=land.ground(at.x,at.z);
  return at;
 }
 const entry={id:'approach-'+body.id,kind:'survey',fr:'Accès sud · 8 km',en:'South approach · 8 km',...location(TRACK_LENGTH)};
 return {entry,location,relative,point,clear,shoulder,site};
}
