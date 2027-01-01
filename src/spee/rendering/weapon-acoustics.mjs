// Acoustic probes use the same metre frame, closed doors and hit materials as
// the combat renderer. This module never emits AI noise or reruns a shot.
import {rayDistance} from '../game/site.mjs';
import {impactSurface} from './weapon-signatures.mjs';

export const coords=at=>Array.isArray(at)?at:[at.x,at.y??0,at.z];
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const empty={boxes:[],doors:[]};
export function soundField(op,{sealed=false,listener=op.player,cabin=false}={}){
 const site=op.site??empty,p=listener,eye=[p.x,(p.y??0)+(p.crouch?1.05:1.6),p.z];
 const submerged=!!site.underwater,vacuum=!!site.airless;
 const mask=op.environment?.kind==='emp_storm'?0:clamp((op.environment?.ambientNoise??0)-.05,0,1);
 return {site,eye,mask,yaw:p.yaw??0,cabin:!!(cabin||p.vehicle),vacuum,submerged,
  helmet:sealed||vacuum||submerged,speed:submerged?1480:343};
}
const ray=(site,o,dir,d)=>site.ray||site.boxes&&site.doors?rayDistance(site,o,dir,d):d;

// The listener faces +Z. Positive X is to their left at zero yaw.
// A surface hit belongs to the near face. Stop probing just before reaching it.
export function soundPath(field,at){
 const {site,eye,yaw,cabin,helmet,vacuum,submerged,speed}=field;
 const local=at==null;
 if(vacuum&&!local)return null;
 let d=0,pan=0,blocked=false,shade=1;
 if(!local){
  const [x,y,z]=coords(at),dx=x-eye[0],dy=y-eye[1],dz=z-eye[2];
  d=Math.hypot(dx,dy,dz);
  if(!Number.isFinite(d)||d>180)return null;
  if(d>.15){
   const ahead=(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d;
   pan=(dz*Math.sin(yaw)-dx*Math.cos(yaw))*.93/d;
   shade=1-.39*Math.max(0,-ahead)-.2*Math.abs(dy)/d;
   if(d>.4)blocked=ray(site,eye,[dx/d,dy/d,dz/d],d)<d-.12;
  }
 }
 const shell=cabin&&!local,occluded=blocked||shell;
 const range=1/(1+Math.max(0,d-.8)*(submerged?.084:.147));
 const attenuation=vacuum?.092:submerged?.4:helmet?.68:1;
 // Local work stays audible. Wind and rain bury distant impacts first.
 const weather=(field.mask??0)*clamp((d-2)/18,0,1);
 const gain=range*attenuation*(blocked?.19:1)*(shell?.36:1)*(1-weather*.53);
 const cap=vacuum?246:submerged?717:occluded?836:helmet?2120:15600;
 const cutoff=Math.min(cap,16500*shade*(1-weather*.6)/(1+d*.046));
 return {d,pan:pan*(helmet?.72:1)*(occluded?.68:1),blocked,cutoff,gain,delay:d/speed};
}

// Both the onset and the decay depend on available space at the listener.
// Four short rays also pick up narrow cross-passages with open ends.
export function roomResponse({site,eye,vacuum,submerged}){
 if(vacuum||submerged||!site.indoor)return null;
 const room=site.roomAt?.(eye[0],eye[2])??site.rooms?.find(m=>Math.abs(eye[0]-m.x)<=5&&Math.abs(eye[2]-m.z)<=5);
 if(room?.open)return null;
 const reach=(x,z)=>ray(site,eye,[x,0,z],22);
 const x=reach(1,0)+reach(-1,0),z=reach(0,1)+reach(0,-1);
 const height=(site.ceilingAt?.(eye[0],eye[2])??site.height??3.4)-eye[1]+1.6;
 const width=clamp(Math.min(x,z),1,30),hall=Math.max(x,z)>18&&width>7||height>6;
 return {key:hall?'hangar':'corridor',gain:hall?.62:.47,
  delay:clamp(width/343,.007,.08),rate:clamp(1.16-width*.022,.8,1.12)};
}

export function contactMaterial(site,e){
 if(e.target)return 'plate';
 if(e.hit){
  if(e.kind==='joe')return 'synthetic';
  return !e.kind||['merc','pirate','yautja'].includes(e.kind)?'cloth':'chitin';
 }
 if(!e.wall||!e.end)return null;
 const surface=impactSurface(site,coords(e.end));
 if(surface==='boundary')return null;
 return surface==='loose'?'metal':surface;
}
