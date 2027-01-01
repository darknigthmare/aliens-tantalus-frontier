// The stationary bay and the travelling tangent are independent physics
// windows. Dormant actors retain an absolute planetary address, never a
// wrapped or scaled copy of their displacement across the planet.
import {createDatum,direction,shiftDistance,validDirection,changePosition,TRAVERSE as T} from './planet-datum.mjs';
import {measureSurface} from './flight-corridor.mjs';

export const travelCheck=v=>{if(!v)throw Error('Invalid planetary traverse');};
const check=travelCheck,{abs,hypot,trunc,max,min}=Math;
const text=s=>typeof s==='string'&&s.length>0&&s.length<=120&&!/[\x00-\x1f]/.test(s);
const validPlace=a=>validDirection(a)&&Number.isFinite(a.altitudeM)&&abs(a.altitudeM)<1e5&&
 (a.yaw===undefined||Number.isFinite(a.yaw)&&abs(a.yaw)<=Math.PI+.001)&&
 (a.pitch===undefined||Number.isFinite(a.pitch)&&abs(a.pitch)<=Math.PI/2+.001);
// Unloaded objects have no active collision or representation. This finite
// handle also keeps ordinary field save validators intact (no Infinity).
const handle=i=>({x:T.park+i%T.parkWidth*32,z:32*(trunc(i/T.parkWidth)-24),y:-24000});
const parked=a=>a&&a.x<=T.park+T.parkWidth*32&&a.y<=-23500;
const slot=a=>(a.x-T.park)/32+(a.z/32+24)*T.parkWidth;
const validSlot=i=>Number.isSafeInteger(i)&&i>=0&&i<T.parkWidth*48;
const routeOk=a=>a===null||validDirection(a)&&text(a.id)&&text(a.fr)&&text(a.en)&&(a.track===undefined||text(a.track));
function initial(source){
 const data=source?.journal&&source.traverse;
 return {version:T.version,tracks:!source||data?.tracks===true,frame:null,shift:0,metres:0,target:null,
  regions:structuredClone(data?.regions??[]),visited:structuredClone(data?.visited??[]),parked:structuredClone(data?.parked??[]),discoveries:structuredClone(data?.discoveries??[])};
}

export function createTraverseDomain(s,land,source=null){
 const {home,body}=land,span=shiftDistance(body),radius=span+min(490,body.radiusM*.054);
 const t=s.traverse??=initial(source);
 check(t.version===T.version&&typeof t.tracks==='boolean'&&(!source?.journal||!source.traverse||source.traverse.version===T.version)&&
  (t.frame===null||validDirection(t.frame))&&Number.isSafeInteger(t.shift)&&t.shift>=0&&
  Number.isFinite(t.metres)&&t.metres>=0&&t.metres<1e12&&routeOk(t.target)&&
  Array.isArray(t.visited)&&t.visited.length<=1024&&t.visited.every(text)&&new Set(t.visited).size===t.visited.length&&
  Array.isArray(t.parked)&&t.parked.length<=T.parkWidth*48&&
  Array.isArray(t.discoveries)&&t.discoveries.length<=96&&
  t.discoveries.every(v=>validDirection(v)&&text(v.id)&&text(v.fr)&&text(v.en)));
 const storage=new Map();
 for(const a of t.parked){
  check(validPlace(a)&&validSlot(a.index)&&!storage.has(a.index));storage.set(a.index,a);
 }
 if(t.frame)land.useFrame(createDatum(body,t.frame,T.offset));
 function where(a){
  if(!parked(a))return land.frame(a.x).lift(a);
  const mark=storage.get(slot(a));check(mark);return mark;
 }
 function active(a){
  return !parked(a)&&land.frame(a.x)===land.current;
 }
 function vector(a,b){
  const target=where(b);
  return land.frame(a.x).route(a,target);
 }
 function route(a,b){
  if(!active(a)){
   const r=measureSurface(body,where(a),b);return {distance:r.distanceM,yaw:r.bearing,localYaw:r.bearing};
  }
  return land.current.route(a,b);
 }
 function nextFrame(actor){
  if(s.role==='ship')return land.away?home:null;
  const old=land.current;
  const d=hypot(actor.x-old.offset,actor.z);
  if(!land.away&&d<span)return null;
  const p=old.lift(actor);
  if(land.away&&home.contains(p,span*.74))return home;
  if(d<span)return null;
  return createDatum(body,p,T.offset);
 }
 function locate(mark,next=land.current){
  if(next!==home&&home.contains(mark,span*.29))return home;
  if(next.contains(mark,radius))return next;
  if(home.contains(mark,span*.83))return home;
  return null;
 }
 // Crew members can keep travelling while the pilot stays in one
 // tangent. Retire a handle as soon as its actor wakes or changes orders.
 function release(a){
  if(!parked(a))return;
  const mark=where(a);storage.delete(mark.index);
  t.parked.splice(t.parked.indexOf(mark),1);
 }
 function place(a,mark){
  check(validPlace(mark));
  const frame=locate(mark);
  if(frame){
   const q=frame.project(mark);release(a);
   if(a.pitch===undefined)delete q.pitch;
   if(a.yaw===undefined)delete q.yaw;
   Object.assign(a,q);return frame;
  }
  if(parked(a))Object.assign(where(a),mark);
  else{
   let index=0;
   while(storage.has(index))index++;
   check(validSlot(index));
   const b={...mark,index};storage.set(index,b);t.parked.push(b);Object.assign(a,handle(index));
  }
  return null;
 }
 function shared(a,b){
  return !parked(a)&&!parked(b)&&land.frame(a.x)===land.frame(b.x);
 }
 function move(next,collect){
  const writes=[],dormant=[],used=new Set();
  const here=land.current;
  let index=0;
  function transfer(a,frame=null){
   check(a&&Number.isFinite(a.x)&&Number.isFinite(a.z));
   const sleeping=parked(a),from=land.frame(a.x),mark=where(a);
   const target=frame??locate(mark,next);
   if(target){
    if(!sleeping&&target===from)return {};
    if(!sleeping)return changePosition(from,target,a);
    const q=target.project(mark);
    if(a.pitch===undefined)delete q.pitch;
    if(a.yaw===undefined)delete q.yaw;
    return q;
   }
   if(sleeping)check(!used.has(mark.index));
   if(sleeping)used.add(mark.index);
   check(validSlot(index));
   const k=index++;dormant.push({...mark,index:k});
   return handle(k);
  }
  function position(a,force=false){
   if(!a)return;
   const projected=transfer(a,force?next:null);
   writes.push(()=>Object.assign(a,projected));
  }
  function apply(fn){writes.push(fn);}
  collect({transfer,position,apply,here,next,where,parked});
  for(const fn of writes)fn();
  storage.clear();for(const a of dormant)storage.set(a.index,a);
  t.parked=dormant;t.shift++;
  t.frame=next===home?null:direction(next.center);land.useFrame(next);
 }
 function journal(){
  // Only permanent objects belong to an unoccupied site. Armed actors
  // and their equipment belong to the flight, never to the site journal.
  const markers=[...s.survey.beacons,...(s.abandoned?[s.apc]:s.wreck?[s.wreck]:[])].filter(parked);
  return {version:T.version,tracks:t.tracks,regions:[...(t.regions??[])],visited:[...t.visited],parked:markers.map(a=>({...where(a)})),discoveries:structuredClone(t.discoveries)};
 }
 return {land,where,route,vector,active,parked,span,radius,t,nextFrame,locate,move,journal,release,place,shared};
}
