// A landed site retains the only crew, player, APC and ramp. This adapter lets
// the shared patrol stations read them in the site's tangent frame.
import {crewDeck,checkRoster,occupant} from './patrol-crew.mjs';
import {createBoarding} from './patrol-boarding.mjs';
import {guestPlaces} from './planet-team-state.mjs';
import {planetStations} from './planet-cabin-stations.mjs';
import {cabText} from './planet-cabin-labels.mjs';
import {nearStop,stopCraft} from './patrol-motion.mjs';
import {clamp,obstruction,wrap} from './patrol-chart.mjs';
const ok={ok:true},deny=reason=>({ok:false,reason}),result=why=>why?deny(why):ok;
const bounded=(x,n)=>Number.isFinite(x)&&Math.abs(x)<=n;
const bad=()=>{throw Error('Invalid planetary cabin');};
const vec=(v,x,y,z)=>{
 const sr=Math.sin(v.roll),cr=Math.cos(v.roll),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch);
 const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),X=cr*x-sr*y,Y=cr*y+sr*x,Z=sp*Y+cp*z;
 return {x:cy*X+sy*Z,y:cp*Y-sp*z,z:cy*Z-sy*X};
};
export function createPlanetCabin({s,ship,apc,field,chart,land,motors,body,team,emit,command}){
 if(ship.shape!=='drop')return null;
 const spec=u=>u==='main'?ship:u==='apc'?apc:null,p=field.player;
 const ride=s.cabin??={version:1,dashboard:false,hatch:false,park:false,target:'home',yaw:0,pitch:0,local:null};
 if(ride.version!==1||!['dashboard','hatch','park'].every(k=>typeof ride[k]==='boolean')||
  !bounded(ride.yaw,Math.PI+.001)||!bounded(ride.pitch,1.48)||typeof ride.target!=='string'||!/^(home|beacon-\d{1,2})$/.test(ride.target))bad();
 p.local=ride.local;
 s.boarding??={ramp:false,inspected:0,ladder:null,work:null,guide:null};
 const signal=(key,extra={})=>emit({key,...extra});
 const boarding=createBoarding({s,spec,cargo:motors.cargo,signal,wheel});
 // The site owns the outdoor field tick, including the frame that completes
 // disembarkation. The shared deck only moves the same capsule to the hatch.
 const deck=crewDeck(s,chart,spec,{player:p,step(){}},{boarding,signal,apcReady:motors.present});
 const stations=planetStations({s,chart,field,spec,deck,motors,body,team,signal,emit,ride});
 const unit=()=>s.transfer?.unit??s.seat?.unit;
 const station=()=>{
  if(s.transfer)return 'transfer';
  if(!s.seat)return null;
  const {unit:u,index:i}=s.seat;
  if(i<0)return 'cabin';
  if(u==='main')return i===0?null:i===1?'copilot':'passenger';
  return i===0?ride.dashboard?'driver':null:i===1?null:i===2?'command':'passenger';
 };
 const reserved=(u,i)=>i>=0&&(
  [s.team?.work?.seat,...s.team?.reserved??[],...guestPlaces(s)].some(a=>a?.unit===u&&a.index===i)||
  s.crew.some(m=>m.order==='rally'&&m.dest?.unit===u&&m.dest.index===i));
 const focus=()=>boarding.gallery()?boarding.focus():stations?.driver.cabinFocus()??'cabDriver';
 function label(fr=true){
  const k=station();
  if(k==='driver')return cabText(stations.driver.state.selected,fr);
  if(k==='command')return cabText('cabSend',fr)+' · '+cabText(stations.post.state.order,fr);
  if(k==='cabin'){
   const f=focus(),j=boarding.jaw;
   return cabText(f==='hatch'?'cabLeave':f,fr)+(j!==null?' 0'+(j+1):'');
  }
  return cabText(k==='transfer'?k:'cabWalk',fr);
 }
 function validate(){
  checkRoster(s,spec);boarding.checkTarget();
  if(ride.dashboard&&s.role!=='apc'||ride.hatch&&s.role!=='apc'||!apc&&(ride.park||s.apcDrive||s.commandPost))bad();
  if(stations?.driver.state.isolated&&s.apc.on)bad();
  if(s.seat&&reserved(s.seat.unit,s.seat.index))bad();
  const a=s.transfer;
  if(a){
   if(a.kind==='board'?s.role!=='marine':a.unit!==s.seat?.unit)bad();
   if(a.unit==='apc'&&(!motors.present()||s.abandoned)||a.to&&reserved(a.unit,a.to.index))bad();
   if(!nearStop(s[a.unit])||a.elapsed>=a.duration||
     !a.path.every(t=>bounded(t.x,12)&&bounded(t.z,14)&&bounded(t.y,9)))bad();
   // Verify that the eye lies on the smooth segment owned by crewDeck.
   // Without this a corrupt save could skip the sealed door on its first frame.
   const f=a.elapsed/a.duration,t=f*f*(3-2*f)*(a.path.length-1),j=Math.min(a.path.length-2,Math.floor(t));
   const b=a.path[j],d=a.path[j+1],q=t-j;
   const mix=k=>b[k]+(d[k]-b[k])*q;
   if(!p.local||Math.hypot(p.local.x-mix('x'),p.local.y-mix('y')-.036*Math.sin(f*Math.PI*4),
     p.local.z-mix('z'),wrap(p.local.yaw-b.yaw-wrap(d.yaw-b.yaw)*q))>.0001)bad();
  }
  if(station()){
   if(!p.local||!bounded(p.local.x,12)||!bounded(p.local.z,14)||!bounded(p.local.y,9))bad();
   if(!a&&s.seat.index>=0){
    const t=deck.cabs[unit()].seats[s.seat.index];
    if(Math.hypot(p.local.x-t.x,p.local.y-t.y,p.local.z-t.z,wrap(p.local.yaw-t.yaw))>.0001)bad();
   }
  }else if(p.local!==null)bad();
 }
 validate();
 function resetView(){
  ride.yaw=ride.pitch=0;
  if(!station())p.local=null;
  else if(!p.local&&s.seat?.index>=0)p.local={...deck.cabs[unit()].seats[s.seat.index]};
  ride.local=p.local;
 }
 function direct(role){
  if(role!=='apc'){ride.dashboard=false;ride.hatch=false;}
  if(role==='apc'&&stations?.driver.state.isolated)s.apc.on=false;
  resetView();
 }
 function rescue(){
  s.transfer=null;
  Object.assign(boarding.state,{work:null,guide:null,ladder:null,ramp:false});
  ride.dashboard=ride.hatch=false;ride.local=p.local=null;
  if(s.seat)s.seat.index=0;
 }
 function enter(kind,u,index){
  if(!spec(u)||u==='apc'&&(!motors.present()||s.abandoned))return 'noApc';
  const v=s[u];
  if(!nearStop(v))return 'halt';
  if(kind!=='leave'&&(reserved(u,index)||occupant(s,u,index)))return 'crewSeat';
  if(kind==='board'&&(s.role!=='marine'||!p.grounded||p.down||motors.access()?.kind!==(u==='main'?'ship':'apc')))return 'hatch';
  if(kind!=='seat'&&s.crew.some(m=>m.crossing?.unit===u))return 'crewTransfer';
  if(kind==='leave'){
   const exit=motors.door(u==='main'?'ship':'apc');exit.y=land.ground(exit.x,exit.z);
   if(obstruction(chart.site.boxes,exit,.38,1.75)||land.wet(exit.x,exit.z))return 'blocked';
  }
  if(s.seat&&!p.local)p.local={...deck.cabs[u].seats[s.seat.index]};
  const why=deck.enter(kind,u,index);
  if(why){if(!station())p.local=null;return why;}
  if(u==='apc'){stopCraft(v);if(kind==='leave'){v.on=false;ride.hatch=false;}}
  if(kind==='board')p.vx=p.vy=p.vz=0;
  if(s.team)s.team.open=false;
  p.local={...s.transfer.path[0]};ride.local=p.local;ride.yaw=ride.pitch=0;
  return null;
 }
 function wheel(action,arg){
  if(action==='cancel')return boarding.guard('cancel');
  if(action==='seat'){
   const u=unit();
   if(!u||s.transfer)return 'seat';
   return enter('seat',u,arg);
  }
  if(action==='leave')return enter('leave',unit(),-1);
  if(action==='door'){
   if(!nearStop(s.apc))return 'halt';
   ride.hatch=!s.apc.doorOpen;s.apc.doorOpen=ride.hatch;return null;
  }
  if(action==='patch'&&unit()==='apc')return stations.patch();
  if(action==='patch')return s.main.lost?'lost':'repair';
  if(action==='cargo'||action==='cargoStep'){
   const id=motors.moving()?'pause':motors.liftState?.locked?'deploy':'load';
   return command(id).reason;
  }
  return 'unknown';
 }
 function use(){
  const k=station();
  if(k==='driver')return stations.drive('cabSwitch');
  if(k==='command')return stations.command('cabSend');
  if(k==='cabin')return boarding.gallery()?boarding.use():stations.driver.useCabin(wheel);
  if(k==='passenger'||k==='copilot')return wheel('seat',-1);
  return 'busy';
 }

 const free=(u,i)=>i!==s.seat?.index&&!reserved(u,i)&&!occupant(s,u,i);
 const bench=u=>spec(u).seats.findIndex((q,i)=>q.role==='passenger'&&free(u,i));
 function passenger(u){
  const i=bench(u);
  return i<1?'crewSeat':wheel('seat',i);
 }
 function dispatch(id){
  const k=station(),u=unit();
  if(s.transfer)return deny('busy');
  if(typeof id!=='string')return null;
  if(!id.startsWith('cab')){
   if(!k)return null;
   if(id==='leave')id='cabLeave';
   else if(id==='turret'&&u==='apc'&&k!=='driver')id='cabTurret';
   else{
    if(['load','deploy','pause'].includes(id)){
     const why=boarding.guard('cargo');if(why)return deny(why);
     if(u==='apc'&&k!=='driver')return deny('driverOnly');
    }
    if(id==='engine'&&k!=='driver')return deny('driverOnly');
    return null;
   }
  }
  if(id==='cabWalkIn'){
   const target=motors.access()?.kind==='apc'?'apc':'main';
   return result(boarding.guard('walkIn',target)||team?.locked('board')||enter('board',target,-1));
  }
  if(!s.seat)return deny('seat');
  const veto=boarding.guard(id==='cabUse'?'use':id==='cabWalk'?'cabin':id==='cabLeave'?'leave':id==='cabCentre'?'camera':'seat');
  if(veto)return deny(veto);
  if(id==='cabUse')return result(use());
  if(id==='cabCamera'){
   if(u!=='apc'||s.seat.index!==0)return deny('driverOnly');
   ride.dashboard=!ride.dashboard;resetView();return ok;
  }
  if(id==='cabCentre'){ride.yaw=ride.pitch=0;if(k==='cabin')p.local.yaw=0;return ok;}
  if(id==='cabWalk')return result(wheel('seat',-1));
  if(id==='cabLeave')return result(team?.locked('leave')||wheel('leave'));
  if(id==='cabPassenger')return result(passenger(u));
  const seats=u==='apc'?{cabDriver:0,cabTurret:1,cabCommand:2}:{cabPilot:0,cabRear:1};
  if(Object.hasOwn(seats,id))return result(wheel('seat',seats[id]));
  if(id.startsWith('cabDrive:')||['cabSwitch','cabNext','cabPrevious'].includes(id))
   return result(k==='driver'?stations.drive(id):'driverOnly');
  if(id.startsWith('cabFeed:')||['cabPage','cabMember','cabView','cabOrder','cabSend'].includes(id))
   return result(k==='command'?stations.command(id):'seat');
  return deny('unknown');
 }
 function arrive(){
  s.role=s.seat?s.seat.unit==='apc'?'apc':'ship':'marine';
  s.aim=false;s.confirm=null;
  Object.assign(p,{vx:0,vy:0,vz:0,grounded:true,crouch:false,torch:false});
  ride.dashboard=s.role==='apc'&&s.seat.index===0;
  if(s.role==='apc')s.apc.moored=false;
  ride.hatch=false;resetView();
  signal('seat',{role:s.role});
 }
 const yaw=()=>station()==='cabin'?p.local.yaw:ride.yaw;
 function step(dt,i){
  const k=station();
  if(!s.team){
   const v=s.main;
   v.doorOpen=s.transfer?.unit==='main'&&s.transfer.kind!=='seat';
   v.door=clamp(v.door+(v.doorOpen?1:-1)*1.35*dt,0,1);
  }
  if(k){
   const a=Number.isFinite(i.cabYaw)?wrap(i.cabYaw):yaw();
   const b=Number.isFinite(i.cabPitch)?clamp(i.cabPitch,-1.34,1.34):ride.pitch;
   if(k==='transfer'||k==='cabin'){
    p.pitch=b;
    if(k==='transfer')ride.yaw=a;
    deck.updatePlayer(dt,k==='transfer'?{}:{forward:i.forward,side:i.side,sprint:i.sprint,
     lookX:wrap(a-p.local.yaw),lookY:b-ride.pitch});
    if(k==='transfer'&&!s.transfer)arrive();
    else{ride.local=p.local;ride.pitch=p.pitch;}
   }else{ride.yaw=a;ride.pitch=b;}
  }
  stations?.step(dt);
 }
 function observe(){
  const k=station(),t=p.local,v=s[unit()];
  const pitch=clamp(ride.pitch-(k==='driver'?.17:k==='copilot'?.13:0),-1.54,1.54);
  const a=t.yaw+(k==='cabin'?0:ride.yaw);
  const e=vec(v,t.x,t.y,t.z),d=vec(v,Math.sin(a)*Math.cos(pitch),Math.sin(pitch),Math.cos(a)*Math.cos(pitch));
  return {x:v.x+e.x,y:v.y+e.y,z:v.z+e.z,yaw:Math.atan2(d.x,d.z),pitch:Math.asin(clamp(d.y,-1,1)),roll:v.roll};
 }
 return {get active(){return !!station();},get station(){return station();},get yaw(){return yaw();},get pitch(){return ride.pitch;},
  get progress(){return s.transfer?s.transfer.elapsed/s.transfer.duration:boarding.progress;},
  ride,deck,boarding,spec,stations,free,bench,focus,label,observe,dispatch,direct,rescue,step,unit,resetView};
}
