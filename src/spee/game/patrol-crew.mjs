import {aperture,compartments,hatchOf,inHull,stepFoot} from './patrol-surface.mjs';
import {cargoLocalPose,cargoWorldPose} from './dropship-cargo.mjs';
import {at,planar,distance,clamp,wrap,obstruction,CARRIER} from './patrol-chart.mjs';
import {hullToDeck,deckToHull} from './patrol-plans.mjs';
import {nearStop} from './patrol-motion.mjs';
export const VESTIBULE=-1;
export const ORDERS=Object.freeze(['follow','hold','sweep','cover','rally','evac']);
const copyPose=p=>({x:p.x,y:p.y,z:p.z,yaw:p.yaw??0});
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,yaw:wrap(a.yaw+wrap(b.yaw-a.yaw)*t)});
const foot=(q,v)=>({...hatchOf(q,v),yaw:v.yaw+Math.PI/2,pitch:0,moving:0,crouch:false,torch:false,grounded:true,health:100,armor:100,local:null});
export const seated=(who,unit)=>!!who&&who.unit===unit;
const riders=s=>[...s.crew,...s.evacuees];
const seatsTaken=(s,unit,except)=>new Set([s.seat,s.transfer?.to,...riders(s).filter(c=>c!==except).map(c=>c.mount)].filter(o=>seated(o,unit)).map(o=>o.index));
export function occupant(s,unit,index){
 return riders(s).find(c=>seated(c.mount,unit)&&c.mount.index===index)??null;
}
export function freeRiderSeat(q,s,u){
 if(s.transfer||s.order==='rally'&&s.crewHost===u)return -1;
 return seatAt(q,s,u);
}
const seatAt=(q,s,unit,except)=>{
 const used=seatsTaken(s,unit,except);
 for(let i=q.seats.length-1;i>0;i--)if(!used.has(i))return i;
 return -1;
};
export function muster(s,q,roster,inSeat=false){
 const v=s.main,p=foot(q,v);s.player=p;s.crew=[];s.seat=null;s.transfer=null;
 if(inSeat||q.remote){
  s.seat={unit:'main',index:q.remote?-1:0};
  p.local=q.remote?{x:0,y:q.size[1],z:0,yaw:0}:{...compartments(q).seats[0]};p.yaw=v.yaw;
 }
 const list=roster.filter((m,i,a)=>m&&typeof m.id==='string'&&a.findIndex(x=>x.id===m.id)===i);
 for(const m of list.slice(0,Math.min(4,Math.max(0,q.seats.length-1)))){
  const index=seatAt(q,s,'main');
  if(index<0)break;
  s.crew.push({id:m.id,name:m.name??m.id,hp:clamp(m.hp??100,1,100),max:100,moving:0,firing:0,down:false,
   mount:{unit:'main',index},aboard:true,order:'hold',dest:null,...copyPose(v)});
 }
}
export function checkRoster(s,spec){
 const ids=new Set(),places=new Set();
 if(!Array.isArray(s.crew)||s.crew.length>4)throw Error('Invalid patrol manifest');
 for(const m of s.crew){
  if(typeof m?.id!=='string'||ids.has(m.id)||m.aboard!==!!m.mount||!Number.isFinite(m.hp)||m.hp<0||m.hp>100||!ORDERS.includes(m.order))throw Error('Invalid patrol crew');
  ids.add(m.id);
 }
 for(const rider of s.evacuees){
  const inside=['apc','main'].includes(rider.location);
  if(inside!==!!rider.mount||inside&&(!seated(rider.mount,rider.location)||rider.mount.index<1))throw Error('Invalid passenger seat');
 }
 for(const seat of [s.seat,s.transfer?.to,...riders(s).map(m=>m.mount)].filter(Boolean)){
  const q=spec(seat.unit),name=seat.unit+'-'+seat.index;
  if(!s[seat.unit]||!q||!Number.isInteger(seat.index)||seat.index< -1||seat.index>=q.seats.length||places.has(name))throw Error('Invalid or occupied patrol seat');
  places.add(name);
 }
 if(s.transfer){
  const u=s.transfer;
  if(!spec(u.unit)||u.kind!=='leave'&&u.to?.unit!==u.unit||u.kind==='leave'&&u.to||!['board','leave','seat'].includes(u.kind)||!Array.isArray(u.path)||u.path.length<2||u.path.length>8||!Number.isFinite(u.elapsed)||u.elapsed<0||u.elapsed>u.duration||!(u.duration>0&&u.duration<20))throw Error('Invalid seat transfer');
 }
 const points=[...s.crew,s.player,...(s.transfer?.path??[]),s.player?.local].filter(Boolean);
 if(!s.player||points.some(p=>!['x','y','z','yaw'].every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<1e5)))throw Error('Invalid patrol position');
}
export function crewDeck(s,chart,spec,field,{signal,apcReady,ship,boarding}){
 const p=s.player,main=spec('main'),cabs={main:compartments(main),apc:s.apc?compartments(spec('apc')):null};
 const valid=u=>u==='main'||u==='apc'&&!!s.apc&&apcReady();
 const exposed=()=>!s.seat&&!s.transfer&&!chart.isHome(p)&&!!field;
 const obstructed=(p,skip)=>['main','apc'].some(u=>valid(u)&&u!==skip&&inHull(p,s[u],spec(u)));
 function nearest(){
  const candidates=['main','apc'].filter(valid).map(u=>({unit:u,at:hatchOf(spec(u),s[u])}));
  return candidates.sort((a,b)=>distance(a.at,p)-distance(b.at,p))[0];
 }
 function checkHatch(u){
  const v=s[u],q=spec(u);
  if(!v||!q||!valid(u)||q.remote)return 'access';
  if(!nearStop(v)||v.airborne||v.doorOpen&&v.door<.1&&v.speed>0)return 'stop';
  if(['orbit','mooring','ocean','track','shaft'].includes(q.envelope)&&!v.moored)return 'dock';
  return null;
 }
 function enter(kind,unit,index){
  if(s.transfer||!valid(unit))return 'access';
  const cab=cabs[unit],v=s[unit],q=spec(unit),aboard=seated(s.seat,unit);
  if(q.remote||v.lost&&kind!=='leave')return 'access';
  if(kind==='board'&&index===0&&occupant(s,unit,0)){index=seatAt(q,s,unit);if(index<1)return 'capacity';}
  if(!Number.isInteger(index)||index< -1||index>=q.seats.length)return 'seat';
  if(kind==='board'&&(s.seat||distance(p,hatchOf(q,v))>3.1))return 'hatch';
  if(kind!=='board'&&!aboard)return 'seat';
  if(kind!=='seat'){const why=checkHatch(unit);if(why)return why;}
  if(kind==='leave'&&obstructed(hatchOf(q,v),unit))return 'blocked';
  if(kind==='seat'&&s.seat.index===index)return 'seat';
  if(kind!=='leave'&&occupant(s,unit,index))return 'taken';
  if(index>0&&s.order==='rally'&&s.crewHost===unit&&s.crew.length+s.evacuees.filter(r=>seated(r.mount,unit)).length>=q.seats.length-1)return 'capacity';
  if(kind==='seat'&&!nearStop(v)&&v.helm!=='auto')return 'stop';
  if(ship){const why=ship.beforeTransfer(kind,index);if(why)return why;}
  if(kind!=='seat')v.doorOpen=true;
  const door=aperture(q),entry=ship||q.shape==='drop'?{...cab.entry}:{...cab.entry,y:cab.deck+1.12,yaw:0};
  const outside={...door,y:1.6,yaw:-Math.PI*.5};
  const step={...entry,x:door.x*.69,y:1.34+cab.deck*.47,yaw:1.57};
  const origin=kind==='board'?{...cargoLocalPose(p,v),y:(p.y-v.y)+1.62}:copyPose(p.local);
  const target=index===-1?entry:copyPose(cab.seats[index]);
  const guided=boarding?.supports(unit);
  const path=guided?boarding.route(q.shape,kind,origin,target,entry,outside):kind==='leave'?[origin,entry,{...step,yaw:-1.57},outside]:kind==='board'?[origin,step,entry,target]:[origin,{...entry,z:(origin.z+target.z)*.5,x:0},target];
  if(ship&&kind==='seat'){
   const a=hullToDeck(ship.plan,origin),b=hullToDeck(ship.plan,target);
   const centre=t=>deckToHull(ship.plan,{x:0,z:t.z,y:cab.deck+1.6,yaw:t.yaw});
   path.splice(1,1,centre(a),centre(b));
  }
  const d=path.slice(1).reduce((a,t,i)=>a+distance(t,path[i]),0);
  const duration=guided&&kind!=='seat'?q.shape==='drop'?clamp(.79+d*.208,1.9,index<0&&kind==='board'?2.74:2.24):clamp(.8+d*.26,1.98,2.52):clamp(.65+d*.23,.76,4.2);
  s.transfer={unit,kind,to:kind==='leave'?null:{unit,index},path,duration,elapsed:0};
  p.crouch=false;p.pitch=0;p.moving=0;return null;
 }
 function animate(dt){
  const a=s.transfer,v=s[a.unit];a.elapsed=Math.min(a.duration,a.elapsed+dt);
  const s0=a.elapsed/a.duration,t=s0*s0*(3-2*s0),n=a.path.length-1,i=Math.min(n-1,Math.floor(t*n));
  p.local=mix(a.path[i],a.path[i+1],t*n-i);p.local.y+=.036*Math.sin(s0*Math.PI*4);
  if(s0>=1){
   s.seat=a.to;s.transfer=null;
   if(boarding?.supports(a.unit)&&a.to)p.yaw=wrap(v.yaw+p.local.yaw);
   if(!s.crew.some(m=>m.dest?.deploy===a.unit||m.order==='rally'&&m.dest?.unit===a.unit))v.doorOpen=false;
   if(!s.seat){
    Object.assign(p,hatchOf(spec(a.unit),v),{local:null,pitch:0,yaw:wrap(v.yaw-Math.PI/2)});
    if(exposed())p.y=chart.ground(p.x,p.z);signal('outside');
   }else signal(a.kind==='board'?'aboard':'seatChanged');
  }
 }
 function updatePlayer(dt,i){
  if(s.transfer)animate(dt);
  const u=s.transfer?.unit??s.seat?.unit,v=s[u],cab=cabs[u];
  if(v){
   if(!s.transfer&&s.seat.index<0&&ship)ship.walk(dt,i);
   else if(!s.transfer&&s.seat.index<0&&boarding?.supports(u))boarding.walk(dt,i,u);
   else if(!s.transfer&&s.seat.index<0&&!spec(u).remote){
    const t=p.local,k=dt*1.52;
    t.yaw=wrap(p.yaw-v.yaw);
    t.x=clamp(t.x+((i.side||0)*Math.cos(t.yaw)+(i.forward||0)*Math.sin(t.yaw))*k,-cab.x,cab.x);
    t.z=clamp(t.z+((i.forward||0)*Math.cos(t.yaw)-(i.side||0)*Math.sin(t.yaw))*k,cab.a,cab.b);
   }
   const here=cargoWorldPose(p.local,v);
   p.x=here.x;p.y=here.y-1.6;p.z=here.z;p.moving=0;
   if(s.transfer||s.seat.index>=0)p.yaw=here.yaw;
   return;
  }
  if(exposed()&&!s.walkTo){stepFoot(field,p,i,dt,t=>obstructed(t));return;}
  const k=dt*(i.sprint?6:3.74),a=s.walkTo,f=a?1:i.forward||0,b=a?0:i.side||0;
  if(a){
   if(planar(p,a)<.24){
    s.walkTo=null;
    if(a.unit){const why=enter('board',a.unit,0);if(why)signal(why);}
    return;
   }
   p.yaw=Math.atan2(a.x-p.x,a.z-p.z);
  }
  const q={...p,x:p.x+(f*Math.sin(p.yaw)+b*Math.cos(p.yaw))*k,z:p.z+(f*Math.cos(p.yaw)-b*Math.sin(p.yaw))*k};
  if(chart.isHome(p)){q.x=clamp(q.x,-12,12);q.z=clamp(q.z,CARRIER.z-10,CARRIER.z+26);}
  else if(field)q.y=chart.ground(q.x,q.z);
  else {
   const origin=hatchOf(main,s.main),span=chart.shaft?3:6;
   q.x=clamp(q.x,origin.x-span,origin.x+.17);q.z=clamp(q.z,origin.z-span,origin.z+span);q.y=origin.y;
  }
  const collision=t=>obstructed(t)||obstruction(chart.boxes,t);
  if(!collision(q)){p.x=q.x;p.z=q.z;p.y=q.y;}
  else if(!collision({...q,z:p.z}))p.x=q.x;
  else if(!collision({...q,x:p.x}))p.z=q.z;
  else if(a){s.walkTo=null;signal('blocked');}
  p.moving=Math.hypot(f,b)*k/dt;
 }
 function order(kind,unit='main',instructions=null){
  if(!ORDERS.includes(kind)||!s.crew.length||!valid(unit))return 'crew';
  const v=s[unit],q=spec(unit),door=hatchOf(q,v),embark=kind==='rally';
  if(v.airborne||!nearStop(v)||!field||chart.isHome(v))return 'stop';
  const team=s.crew.filter(m=>m.mount?.index!==0&&(!instructions||instructions.ids.has(m.id)));
  if(!team.length)return 'crew';
  if(embark){
   const people=s.crew.filter(m=>team.includes(m)||seated(m.mount,unit)||m.order==='rally'&&m.dest?.unit===unit).length+s.evacuees.filter(r=>seated(r.mount,unit)).length;
   const player=seated(s.seat,unit)&&s.seat.index>0?1:0;
   if(people+player>=q.seats.length)return 'capacity';
  }
  if(team.some(m=>m.aboard&&!valid(m.mount.unit)))return 'access';
  // Validate the entire manoeuvre before opening a door or changing anyone's seat.
  const plans=[];
  for(const [j,m] of team.entries()){
   if(embark&&seated(m.mount,unit)||instructions&&kind==='hold'&&m.mount){plans.push({m,dest:null});continue;}
   const host=m.mount?.unit,n=s.crew.indexOf(m);
   if(host&&(s[host].airborne||!nearStop(s[host])))return 'stop';
   const from=host?hatchOf(spec(host),s[host]):m;
   const to=embark?door:kind==='hold'?from:kind==='sweep'?at(v,(n-1)*3,0,20+n*1.8):kind==='cover'?at(v,-6,0,n*2-2):at(v,-4,0,n*1.4);
   const dest=instructions?instructions.route(m,j,from,to):copyPose(to);
   if(!dest)return 'blocked';
   plans.push({m,dest:{...dest,unit},host,from});
  }
  for(const {m,dest,host,from} of plans){
   m.order=dest?kind:'hold';m.dest=dest;
   if(host){
    s[host].doorOpen=true;
    if(instructions){dest.deploy=host;continue;}
    Object.assign(m,from);m.mount=null;m.aboard=false;
   }
   if(!m.mount)m.y=chart.ground(m.x,m.z);
  }
  if(embark)v.doorOpen=true;
  const recalling=s.crew.find(m=>m.order==='rally'&&m.dest);
  s.order=recalling?'rally':kind;s.crewHost=recalling?.dest.unit??unit;return null;
 }
 function updateCrew(dt){
  for(const [i,m] of s.crew.entries()){
   m.firing=Math.max(0,m.firing-dt);m.moving=0;
   if(s.freight?.task?.agent?.id===m.id)continue;
   if(m.mount){
    const u=m.mount.unit,v=s[u];Object.assign(m,copyPose(v));
    if(m.dest?.deploy!==u||m.down||v.door<.89||v.airborne||!nearStop(v)||!valid(u))continue;
    const edge=hatchOf(spec(u),v);
    if(obstructed(edge,u)||obstruction(chart.boxes,edge)||s.crew.some(c=>!c.aboard&&planar(c,edge)<.56))continue;
    Object.assign(m,edge);m.mount=null;m.aboard=false;delete m.dest.deploy;
   }
   if(m.down)continue;
   const dest=m.dest;if(!dest)continue;
   const q=spec(dest.unit),v=s[dest.unit],recall=m.order==='rally';
   const follow=m.order==='follow'?(dest.slot&&s.seat?at(v,dest.slot.x,0,dest.slot.z):at(p,-1.48-i*1.28,0,-1.98)):null;
   const turns=dest.turns;
   if(turns?.length&&planar(m,turns[0])<.19)turns.shift();
   const goal=turns?.[0]??(recall?hatchOf(q,v):follow??dest);
   const d=planar(goal,m);
   if(recall&&!turns?.length&&d<.76&&nearStop(v)&&!v.airborne&&v.door>.89){
    const k=seatAt(q,s,dest.unit);
    if(k>0){m.mount={unit:dest.unit,index:k};m.aboard=true;m.dest=null;m.order='hold';continue;}
   }
   if(d>(turns?.length?.13:.34)){
    const yaw=Math.atan2(goal.x-m.x,goal.z-m.z),run=Math.min(d,(recall||m.order==='evac'?5.7:3.32)*dt);
    for(const a of [0,.48,-.48,1.22,-1.22,1.56,-1.56]){
     const t=at({...m,yaw:yaw+a},0,0,run);
     if(!obstructed(t)&&!obstruction(chart.boxes,t)){
      m.x=t.x;m.z=t.z;m.y=chart.ground(t.x,t.z);if(m.firing<.5)m.yaw=yaw+a;m.moving=run/dt;break;
     }
    }
   }else if(m.firing<.5){
    const bearing=dest.watch?Math.atan2(dest.watch.x-m.x,dest.watch.z-m.z):v.yaw;
    m.yaw=wrap(bearing+Math.sin(s.time*.65+i*1.2)*(dest.watch?.18:.75));
   }
   for(const [j,other] of s.crew.entries())if(j!==i&&!other.aboard&&planar(m,other)<.76&&!recall){
    const dx=m.x-other.x,dz=m.z-other.z,k=.82*dt/Math.max(.06,Math.hypot(dx,dz));
    const t={...m,x:m.x+(dx||i%2-.5)*k,z:m.z+dz*k};if(!obstructed(t)&&!obstruction(chart.boxes,t)){m.x=t.x;m.z=t.z;}
   }
  }
  if(!s.transfer&&s.order==='rally'&&!s.crew.some(m=>m.order==='rally'&&m.dest)){
   if(!s.crew.some(m=>m.dest?.deploy===s.crewHost))s[s.crewHost].doorOpen=false;
   s.order='hold';if(s.crew.every(m=>seated(m.mount,s.crewHost)))signal('mustered');
  }
 }
 return {checkHatch,exposed,nearest,enter,order,cabs,updatePlayer,updateCrew};
}
