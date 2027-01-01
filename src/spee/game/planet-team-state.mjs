// Only the landed operation may move or injure these Marines. The destination
// journal carries no copy. At take-off the patrol gets a fresh seat manifest.
import {planar} from './patrol-chart.mjs';
import {armProfile} from '../core/armory.mjs';
import {checkRoster} from './patrol-crew.mjs';
import {CREW} from './crew.mjs';
import {SURVEY_RULES} from './planet-survey.mjs';
export const CREW_ROUNDS=armProfile('m41a_pulse_rifle').magCapacity;
function rifle(source){
 if(source===undefined)return {rounds:CREW_ROUNDS,reserve:2*CREW_ROUNDS,reloading:0};
 valid(source&&Number.isInteger(source.rounds)&&strain(source.rounds,0,CREW_ROUNDS)&&
  Number.isInteger(source.reserve)&&strain(source.reserve,0,2*CREW_ROUNDS)&&strain(source.reloading,0,3));
 return {rounds:source.rounds,reserve:source.reserve,reloading:source.reloading};
}
export function guestPlaces(s){
 const a=s.post?.active;
 return [...(s.post?.guests??[]),a?.berth,a?.subject?.seat,a?.work?.seat].filter(Boolean);
}
const roleOf={lindholm:'leader',marceau:'medic',mensah:'technician',alden3:'synthetic',zielinski:'pilot',deshmukh:'scout'};
export const SURFACE_ROLES=Object.freeze(['leader','medic','technician','synthetic','pilot','scout','rifleman']);
const strain=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const point=q=>q&&['x','y','z'].every(k=>strain(q[k],-1e5,1e5));
const station=m=>m.unit+'-'+m.index;
const seat=m=>m?{unit:m.unit,index:m.index}:null;
const unit=u=>u==='main'||u==='apc';
const owner=(s,id)=>s.crew.some(m=>m.id===id);
const valid=x=>{if(!x)throw Error('Invalid planetary crew');};
const role=m=>m.synthetic?'synthetic':m.medic?'medic':
 SURFACE_ROLES.includes(m.cls)?m.cls:SURFACE_ROLES.includes(m.role)?m.role:roleOf[m.id]??'rifleman';
export function allocateSeats(s,spec,u,people,occupied=new Set()){
 const selected=new Set(people),used=new Set(occupied),indices=new Map();
 function reserve(a){if(a?.unit===u)used.add(a.index);}
 reserve(s.seat);reserve(s.transfer?.to);reserve(s.team?.work?.seat);
 for(const a of s.team?.reserved??[])reserve(a);
 for(const a of guestPlaces(s))reserve(a);
 for(const a of s.crew){
  reserve(a.mount);
  if(!selected.has(a)&&a.order==='rally')reserve(a.dest);
 }
 // Preserve an existing seat, including an embarked casualty. Keep the
 // driver available and prefer passenger seats over the gunner station.
 for(const m of people){
  if(m.mount?.unit===u){indices.set(m,m.mount.index);continue;}
  let i=spec(u).seats.length-1;
  for(;i>=1&&used.has(i);i--);
  if(i<1)return null;
  indices.set(m,i);used.add(i);
 }
 return indices;
}
export function attachLandingTeam(s,spec,options,restore,limit){
 const roster=options.crew??[],reserved=options.crewSeats??[];
 valid(Array.isArray(roster)&&roster.length<=4&&Array.isArray(reserved));
 const validSeat=a=>a&&unit(a.unit)&&spec(a.unit)&&Number.isInteger(a.index)&&a.index>0&&a.index<spec(a.unit).seats.length;
 if(!restore){
  valid(!s.crew.length);
  if(!roster.length&&!reserved.length)return;
  s.team={version:1,open:false,selected:null,carry:null,work:null,reserved:reserved.map(seat)};
  // Process every explicit place before giving an unseated roster entry a berth.
  const occupied=new Set();
  for(const a of [...reserved,...roster.map(m=>m?.mount).filter(Boolean)]){
   valid(validSeat(a));const k=station(a);valid(!occupied.has(k));occupied.add(k);
  }
  for(const q of roster){
   valid(q&&typeof q.id==='string'&&q.id.length>0&&q.id.length<=96&&!owner(s,q.id));
   const mount=seat(q.mount)??{unit:'main',index:allocateSeats(s,spec,'main',[q],
    new Set(roster.filter(m=>m?.mount?.unit==='main').map(m=>m.mount.index)))?.get(q)};
   valid(validSeat(mount));
   const v=s[mount.unit],hp=q.hp??100,down=!!q.down||hp===0;
   s.crew.push({id:q.id,name:q.name??CREW[q.id]?.name??q.id,cls:role(q),hp,max:100,down,rifle:rifle(q.rifle),
    mount,aboard:true,x:v.x,y:v.y,z:v.z,yaw:v.yaw,order:'hold',dest:null,moving:0,firing:0,
    crossing:null,air:SURVEY_RULES.tank,cool:0,aid:0,travel:'aboard'});
  }
 }else{
  valid(Array.isArray(s.crew));
  if(!s.team){valid(!s.crew.length&&!roster.length&&!reserved.length);return;}
  if(options.crew)valid(roster.length===s.crew.length&&roster.every((m,i)=>m.id===s.crew[i].id));
 }
 const t=s.team;
 valid(t.version===1&&typeof t.open==='boolean'&&(t.selected===null||owner(s,t.selected))&&
  (t.carry===null||s.role==='marine'&&s.crew.some(m=>m.id===t.carry&&m.down&&!m.aboard&&!m.crossing))&&
  Array.isArray(t.reserved)&&t.reserved.every(validSeat));
 if(restore&&options.crewSeats){
  const a=reserved.map(station).sort(),b=t.reserved.map(station).sort();
  valid(a.length===b.length&&a.every((k,i)=>k===b[i]));
 }
 const work=t.work;
 valid(work===null||work&&s.role==='marine'&&!s.rescue&&!s.survey.work&&!s.facilities?.work&&
  ['crewAid','crewStow','crewCarry','crewExtract'].includes(work.action)&&owner(s,work.id)&&strain(work.left,0,3)&&
  (work.action==='crewStow'?t.carry===work.id&&validSeat(work.seat):!t.carry&&work.seat===null));
 checkRoster(s,spec);
 const places=new Set(),crossings=new Set();
 function take(a){
  valid(validSeat(a)&&!places.has(station(a)));places.add(station(a));
 }
 for(const a of t.reserved)take(a);
 if(s.seat?.index>0)take(s.seat);
 if(work?.seat)take(work.seat);
 for(const m of s.crew){
  valid(m.id.length>0&&m.id.length<=96&&typeof m.name==='string'&&SURFACE_ROLES.includes(m.cls)&&
   Math.max(Math.abs(m.x),Math.abs(m.z))<=limit+1&&m.max===100&&typeof m.down==='boolean'&&(m.down||m.hp>0)&&strain(m.air,0,SURVEY_RULES.tank)&&
   strain(m.cool,0,5)&&strain(m.aid,0,5)&&strain(m.moving,0,12)&&strain(m.firing,0,1)&&
   ['aboard','travel','arrived','blocked','hold','down','carry','crossing'].includes(m.travel));
  m.rifle=rifle(m.rifle);
  if(m.mount)take(m.mount);
  if(work?.id===m.id){
   valid(!m.crossing&&(work.action==='crewExtract'?m.down&&m.mount?.unit==='apc'&&!s.apc.lost:!m.aboard));
  }
  const a=m.dest,c=m.crossing;
  valid(m.order==='hold'?a===null:point(a)&&!m.down&&unit(a.unit)&&spec(a.unit)&&
   Math.max(Math.abs(a.x),Math.abs(a.z))<=limit+1&&a.repair===(m.order==='evac'));
  valid(!m.aboard||planar(m,s[m.mount.unit])<12);
  if(m.order==='rally')take(a);
  if(c!==null){
   valid(c&&point(c.from)&&point(c.to)&&unit(c.unit)&&!crossings.has(c.unit)&&
    strain(c.t,0,1)&&typeof c.out==='boolean'&&c.out===m.aboard&&
    (c.halt===undefined||typeof c.halt==='boolean')&&planar(c.to,s[c.unit])<12&&planar(c.from,s[c.unit])<12&&
    (c.out?m.mount.unit===c.unit:m.order==='rally'&&a.unit===c.unit));
   crossings.add(c.unit);
  }
  valid(!s.abandoned||m.mount?.unit!=='apc'&&a?.unit!=='apc');
 }
}
export function returnLandingTeam(s){
 return s.crew.map(m=>({id:m.id,name:m.name,cls:m.cls,hp:m.hp,max:m.max,down:m.down,rifle:rifle(m.rifle),aboard:true,mount:seat(m.mount),
  order:'hold',dest:null,moving:0,firing:0,x:m.x,y:m.y,z:m.z,yaw:m.yaw}));
}
