// A 5 m placement cell always keeps its 0.70 m service setback.
// The same walls, furniture, approaches and openings drive rendering,
// collision, the hand, and resident navigation. Coordinates are in metres.
import {GRID_UNIT_M as U,getStructureProfile} from '../core/citybuilder-catalog.mjs';
import {cellKey} from './settlement.mjs';
import {FACILITIES} from './facility-catalog.mjs';
const PI=Math.PI,wall=.24,doorH=2.4,gap=2.2;
const sides=[[0,-1],[0,1],[-1,0],[1,0]];
const tall=new Set(['locker','archive','server','bars','bunk','lift','crane','stores','tank','rack','fan','glass','boiler','power','board','diagnostic','cold','radiator','scrubber']);
const label=f=>f.profile.id.slice(3);
const dimensions=(axis,length,thickness)=>axis==='x'?[thickness,length]:[length,thickness];
function block(f,kind,x,z,w,d,h,y=0,detail={}){
 const b={id:f.b.id+':'+f.blocks.length,kind,x,z,w,d,h,y,...detail};
 f.blocks.push(b);
 return b;
}
function passages(f,rooms){
 const {b,profile:p}=f;
 const a=b.x-p.widthM/2,c=b.z-p.depthM/2;
 const outside=[],links=[];
 const ports=sides.map(([dx,dz],side)=>{
  const axis=dx?'x':'z',length=dx?b.d:b.w,n=dx?p.cellsD:p.cellsW;
  const x=b.x+dx*(b.w-wall)/2,z=b.z+dz*(b.d-wall)/2,offset=dx?z:x;
  const slots=[],covered=[];
  for(let i=0;i<n;i++){
   const gx=Math.round(a/U)+(dx?dx>0?p.cellsW:-1:i);
   const gz=Math.round(c/U)+(dz?dz>0?p.cellsD:-1:i);
   const room=rooms.get(cellKey(gx,gz)),u=(i-(n-1)/2)*U;
   if(!room)continue;
   covered.push(u);
   if(!room.sides)continue;
   const lane={x:x+(dx?0:u),z:z+(dz?0:u),u,axis,side,dx,dz,room};
   links.push(lane);slots.push(lane);
  }
  const span=(u,len,role='wall',y=0,h=f.height)=>{
   if(len<.01)return;
   const [w,d]=dimensions(axis,len,wall);
   block(f,role,x+(dx?0:u),z+(dz?0:u),w,d,h,y,{axis,side});
  };
  const free=u=>Math.abs(u)<length/2-gap/2-.28&&covered.every(m=>Math.abs(m-u)>U/2+gap/2+.1);
  const candidates=[0,...Array.from({length:n},(_,i)=>(i-(n-1)/2)*U)].filter(free).sort((a,b)=>Math.abs(a)-Math.abs(b));
  const open=()=>{
   if(!candidates.length)return false;
   const u=candidates[0],entry={x:x+(dx?0:u),z:z+(dz?0:u),u,axis,side,dx,dz};
   slots.push(entry);outside.push(entry);return true;
  };
  const draw=()=>{
   let edge=-length/2;
   for(const port of slots.sort((a,b)=>a.u-b.u)){
    const p0=port.u-gap/2;
    span((edge+p0)/2,p0-edge);span(port.u,gap,'lintel',doorH,f.height-doorH);
    edge=port.u+gap/2;
   }
   span((edge+length/2)/2,length/2-edge);
  };
  return {open,draw};
 });
 // Keep one public entrance, plus a through route in both types of airlock.
 const gate=['CB-SUP-07','CB-DEF-02'].includes(p.id);
 for(const side of ports){
  if(outside.length>=(gate?2:1))break;
  side.open();
 }
 for(const side of ports)side.draw();
 const lock=p.id==='CB-SUP-07';
 if(lock&&!outside.length&&links.length)links[0].outer=true;
 for(const port of [...outside,...links]){
  const {x,z,axis,dx,dz,room}=port;
  const entry={x,z,axis,width:gap,open:0,facility:b.id};
  if(lock)Object.assign(entry,{lock:'building:'+b.id,cx:b.x,cz:b.z,halfW:b.w/2,halfD:b.d/2,outer:port===outside[0]||!!port.outer});
  if(!room||lock)f.doors.push(entry);
  if(!room)continue;
  const rx=room.cx-dx*(U-wall)/2,rz=room.cz-dz*(U-wall)/2;
  const reach=Math.abs(x-rx)+Math.abs(z-rz),cx=(x+rx)/2,cz=(z+rz)/2;
  const [ww,dd]=dimensions(axis,wall,reach);
  for(const s of [-1,1])block(f,'link',cx+(dz?s*(gap+wall)/2:0),cz+(dx?s*(gap+wall)/2:0),ww,dd,3,0,{axis});
  const [rw,rd]=dimensions(axis,gap,reach);
  block(f,'roof',cx,cz,rw,rd,.15,3);
  f.links.push({x:cx,z:cz,w:rw,d:rd,rx,rz});
  if(room.k==='lock')f.doors.push({x:rx,z:rz,axis,width:gap,open:0,facility:b.id,
   lock:cellKey(room.x,room.z),outer:false,cx:room.cx,cz:room.cz});
 }
 f.entries=outside;
 f.ports=[...outside,...links];
}
// Exterior controls follow the free edge if a later corridor takes
// their former position. Keep the centre of every doorway unobstructed.
function outerControl(f,rooms,post=false){
 const b=f.b,margin=post?.16:.22;
 const defaultU=post?-Math.min(2,b.w*.30):Math.min(2.7,b.w*.34);
 const candidates=[];
 for(const [dx,dz] of sides){
  const half=(dx?b.d:b.w)/2;
  for(const u of [defaultU,-defaultU,0,half-.61,-half+.61]){
   if(Math.abs(u)>half-.39)continue;
   const x=b.x+(dx?dx*(b.w/2+margin):u);
   const z=b.z+(dz?dz*(b.d/2+margin):u);
   const yaw=Math.atan2(dx,dz),spot={x,z,yaw};
   if(f.ports.some(q=>Math.hypot(q.x-x,q.z-z)<1.76))continue;
   if(f.station&&Math.hypot(f.station.x-x,f.station.z-z)<1.1)continue;
   const blocked=[...rooms.values()].some(q=>Math.abs(x-q.cx)<U/2+.56&&Math.abs(z-q.cz)<U/2+.56);
   if(!blocked)return spot;
   candidates.push(spot);
  }
 }
 return candidates[0]??{x:b.x+defaultU,z:b.z-b.d/2-margin,yaw:PI};
}
function cabinet(f,rooms){
 const b=f.b,inside=f.profile.fpsInterior;
 const narrow=b.d<4;
 const cover=s=>f.ports.filter(q=>Math.sign(q.x-b.x)===s);
 const side=narrow&&cover(-1).length>cover(1).length?1:-1;
 const outside=!inside&&outerControl(f,rooms,true);
 const x=inside?b.x+side*1.82:outside.x;
 const offset=narrow&&f.ports.some(a=>a.dx||a.u)?cover(side).some(q=>q.dz>0)?-.72:.72:0;
 const z=inside?b.z-b.d/2+Math.min(b.d/2,5.6)+offset:outside.z;
 const yaw=inside?-side*PI/2:outside.yaw;
 const dx=Math.sin(yaw),dz=Math.cos(yaw);
 const [w,d]=inside?[.68,.96]:Math.abs(dx)>.5?[.35,.78]:[.78,.35];
 const front=(inside?.68:.35)/2+.13;
 const post={x:x+dx*front,z:z+dz*front,y:1.28,yaw};
 f.station={...post,approach:{x:post.x+dx*(inside?1.32:1.1),z:post.z+dz*(inside?1.32:1.1)-offset},id:b.id};
 block(f,'console',x,z,w,d,1.66,0,{yaw});
}
function furniture(f){
 const {b,spec}=f;
 const cab=f.blocks.at(-1),small=b.d<4;
 const spots=[];
 if(small){
  // The narrowest shelters are exactly one cell deep. Keep the centre
  // free for a standing player between two sets of stacked beds.
  for(const s of [-1,1]){
   const side=f.ports.some(q=>q.dx===s);
   spots.push({x:b.x+s*(b.w/2-.87),z:b.z+(side?.99:0),w:1.04,d:side?.81:2.08,yaw:-s*PI/2});
  }
 }else{
  // Two banks around a clear spine and a cross aisle. Leave a second
  // path along every plate, so a later room can connect on any side.
  const grid=t=>{
   const n=Math.max(1,Math.floor(t/6.5)),span=(t/2-2.85)/n;
   return Array.from({length:n},(_,i)=>({pos:1.18+span*(i+.5),size:Math.min(2.4,span-(n===1?.06:.93))}));
  };
  const xx=grid(b.w),zz=grid(b.d);
  for(let j=0;j<zz.length;j++)for(const dz of [-1,1])for(let i=0;i<xx.length;i++)for(const dx of [-1,1]){
   const q={x:b.x+dx*xx[i].pos,z:b.z+dz*zz[j].pos,w:xx[i].size,d:zz[j].size,yaw:dz<0?0:PI};
   if(Math.abs(q.x-cab.x)<(q.w+cab.w)/2+.45&&Math.abs(q.z-cab.z)<(q.d+cab.d)/2+.42)continue;
   spots.push(q);
  }
 }
 const count=Math.min(spots.length,Math.max(spec.decor.length,Math.min(36,Math.ceil(spots.length*.76))));
 for(let i=0;i<count;i++){
  const q=spots[Math.floor(i*spots.length/count)],piece=spec.decor[i%spec.decor.length];
  const h=tall.has(piece)?2.16:['desk','chair','table','bench','sink','bed','cot','ore'].includes(piece)?1.05:1.54;
  block(f,'prop',q.x,q.z,q.w,q.d,h,0,{piece,yaw:q.yaw});
 }
}
export function facilityPlan(b,rooms=new Map()){
 const profile=getStructureProfile(b.profileId),spec=FACILITIES[b.profileId];
 if(!spec||b.progress<1)return null;
 const height=Math.min(b.h-.4,b.profileId==='CB-SUP-06'?6.6:profile.category==='space_transport'?4.25:3.18);
 const f={b,profile,spec,height,entries:[],ports:[],blocks:[],links:[],doors:[],boxes:[],station:null};
 if(profile.fpsInterior){
  passages(f,rooms);block(f,'roof',b.x,b.z,b.w,b.d,Math.max(.24,b.h-height),height);
 }
 cabinet(f,rooms);
 b.servicePanel=outerControl(f,rooms);
 b.accessPoints=f.ports.map(q=>({x:q.x,z:q.z}));
 // Bury the conduit over a threshold. Crossing valves must remain
 // outside a collar even when an existing exterior doorway moves.
 b.thresholds=f.ports.map(({x,z,dx,dz})=>{
  const w=dx?1.38:1.22,d=dz?1.38:1.22;
  return [x-w,z-d,x+w,z+d];
 });
 if(!profile.fpsInterior)b.accessPoints.push({x:f.station.x,z:f.station.z});
 if(profile.fpsInterior)furniture(f);
 for(const q of f.blocks)f.boxes.push({id:q.id,mat:q.kind==='lintel'?'lintel':'building',owner:b.id,
  min:[q.x-q.w/2,q.y,q.z-q.d/2],max:[q.x+q.w/2,q.y+q.h,q.z+q.d/2]});
 f.tag=[label(f),f.station.x,f.station.z,f.ports.map(q=>[q.side,q.u,q.room?.k]).join('/')].join('|');
 return f;
}
export function completePlans(buildings,rooms){
 const cells=new Map([...rooms.cells,...rooms.others].map(q=>[cellKey(q.x,q.z),q])),plans=new Map();
 for(const b of buildings){
  const f=facilityPlan(b,cells);
  if(!f)continue;
  plans.set(b.id,f);
  for(const l of f.links){
   const w=rooms.walls.find(w=>w.kind==='collar'&&Math.abs(w.x-l.rx)+Math.abs(w.z-l.rz)<.01);
   if(w)w.link=b.id;
  }
 }
 return plans;
}
