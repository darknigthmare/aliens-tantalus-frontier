// The same Cheyenne is flown, secured and walked through. A berth here is a
// position in the existing crew manifest, never a second copy of a Marine.
import {dropCabin,galleryEntry} from './patrol-cabins.mjs';
import {createBoarding} from './patrol-boarding.mjs';
import {bound,wrap} from './orbital-mechanics.mjs';
import {cabinTrack,checkCabinPose,parking} from './orbital-cabin-path.mjs';
import {check,cabinDurations,checkRoster,assignSeats,lockedCargo,nextPilot,cabinJobs} from './orbital-cabin-jobs.mjs';

const OK=Object.freeze({ok:true});
const fail=reason=>({ok:false,reason});
const npc=k=>k==='relieve'||k==='recall';
const span=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const atPanel=x=>({...galleryEntry(),x:x*1.491,z:4.558});
const targets={ocWalk:-1,ocRear:1,ocStarboard:-2,ocPort:-3};
const resultKeys=['ocGreen','ocRed','ocLocked','ocLogged','ocFixed','ocLoaded','ocTreated','ocCooled','ocAbort',
 'ocEmpty','ocNoLink','ocNoParts','ocHealthy','ocAmmo','ocMed','ocNoPatient','ocCold','ocLock','fuel','service'];
const allowed={
 copilot:['ocTest','ocSecure','ocComms','ocReload','ocCool'],
 starboard:['ocRepair','ocCool','ocTest','ocAid'],
 port:['ocSecure','ocReload','ocComms','ocTest'],
 bench:['ocAid'],gallery:['ocAid']
};
export function createOrbitalCabin({s,spec,getSite,flightDeck,manifest,command}){
 const cab=dropCabin(spec),seat=i=>({...cab.seats[i]});
 const jobs=cabinJobs(s,spec,flightDeck,text=>command('note',text));
 let r=s.orbitalCabin,boarding,track,cargo;
 const stable=()=>getSite()||s.plan||s.traffic?.walk||s.main.doorOpen||s.main.door>.04?null:
  s.mode==='berth'||s.mode==='station'?s.mode:
  s.mode==='traffic'&&['hold','docked'].includes(s.traffic.phase)?s.traffic.phase:null;
 const relief=()=>r?.relief&&s.crew.find(m=>m.id===r.relief.id);
 const park=()=>parking(cab,r.relief?.home);
 const busy=()=>!!(r.transfer||r.job||r.returning);
 const taken=i=>[...s.crewSeats,...s.crew.map(m=>m.mount)].some(a=>a?.unit==='main'&&a.index===i);
 const freight=()=>(manifest?.()??[]).filter(a=>a.location==='main'||s.hasAPC&&a.location==='apc');
 const registered=i=>Number.isInteger(i)&&i>=0&&i<cab.seats.length;
 function station(){
  if(r.seat>=0)return r.seat===0?'pilot':r.seat===1?'copilot':'bench';
  const p=r.player.local;
  return p.x<-1.34?'starboard':p.x>1.31?'port':'gallery';
 }
 function target(k,i){
  if(k==='away'||k==='standby')return park();
  if(k==='walk')return i>=0?seat(i):i===-1?galleryEntry():atPanel(i===-2?-1:1);
  return seat(k==='recall'?r.relief.home:0);
 }
 function buildBoarding(){
  // Only a ladder in the atmosphere may open onto the ramp. The orbiting
  // craft shares the walking, stair and guide solver but stays sealed.
  const adapter={main:s.main,player:r.player,boarding:r.boarding,
   get seat(){return {unit:'main',index:r.seat};},
   get transfer(){return r.transfer&&{unit:'main'};}};
  boarding=createBoarding({s:adapter,spec:()=>spec,cargo,signal:()=>{},wheel:()=>{}});
 }
 function motion(t){
  const k=t.kind;
  return cabinTrack(cab,npc(k)?seat(k==='recall'?0:r.relief.home):t.from,target(k,t.to));
 }
 function validate(){
  check(r.version===1&&stable()&&r.origin===stable()&&!s.warp&&s.camera===1&&!s.cockpit.active);
  check([r.relief,r.transfer,r.job].every(v=>v===null||typeof v==='object'&&!Array.isArray(v)));
  check(r.player&&[r.alarm,r.linked,r.verified,r.view].every(b=>typeof b==='boolean')&&(!r.verified||s.hasAPC));
  check(span(r.player.pitch,-1.34,1.34)&&span(r.look,-Math.PI,Math.PI)&&span(r.timer,0,6));
  check(r.boarding&&r.boarding.ramp===false&&r.boarding.ladder===null&&r.boarding.work===null&&r.boarding.inspected===0);
  check([null,'pilot','return','rescue'].includes(r.returning)&&(r.notice===null||resultKeys.includes(r.notice)));
  checkRoster(s,spec,r);
  const t=r.transfer,j=r.job,p=r.player.local;
  check((r.seat===-1||registered(r.seat))&&(r.seat<1||!taken(r.seat)));
  check(!r.view||!t&&!r.boarding.guide);
  if(t){
   const {kind:k,to}=t;
   check(!r.boarding.guide&&!j&&['walk','away','relieve','standby','recall','pilot'].includes(k));
   check(k==='walk'?to===-1||to===-2||to===-3||registered(to)&&to>0&&!taken(to):to===null);
   check((r.seat===0)===(k==='away')&&(!npc(k)||r.relief&&r.seat===-1));
   check(k!=='standby'||r.relief&&r.returning);
   check(k!=='pilot'||!r.relief&&r.returning);
   check(k!=='recall'||r.returning);
   check(k!=='walk'||r.seat!==to||to<0);
   if(!npc(k))checkCabinPose(cab,t.from,r.seat);
   track=motion(t);
   check(span(t.elapsed,0,track.duration)&&t.elapsed<track.duration&&span(t.pitch,-1.34,1.34)&&span(t.look,-Math.PI,Math.PI));
   check(track.matches(p,npc(k)?park():track.pose(t.elapsed)));
  }else{
   check(r.seat!==0&&!r.returning);
   checkCabinPose(cab,p,r.seat);
  }
  if(j)check(Object.hasOwn(cabinDurations,j.id)&&allowed[station()]?.includes(j.id)&&!r.boarding.guide&&
   span(j.elapsed,0,cabinDurations[j.id])&&j.elapsed<cabinDurations[j.id]);
  cargo=lockedCargo(s,false);
  buildBoarding();
 }
 if(r)validate();
 else check(!s.crew.some(m=>m.mount?.index===0));
 function begin(kind,to=null){
  r.boarding.guide=null;r.view=false;r.timer=0;
  const from=npc(kind)?null:{...r.player.local};
  r.transfer={kind,to,from,elapsed:0,pitch:r.player.pitch,look:r.look};
  track=motion(r.transfer);
 }
 function enter(auto){
  const origin=stable();if(!origin)return fail('ocUnstable');
  const denied=assignSeats(s,spec);if(denied)return fail(denied);
  checkRoster(s,spec,null);
  cargo=lockedCargo(s,true);
  const m=!auto&&nextPilot(s);
  s.camera=1;s.warp=0;s.rate=1;flightDeck.close();
  r=s.orbitalCabin={version:1,origin,seat:0,player:{local:seat(0),yaw:s.main.yaw,pitch:-.155},look:0,
   boarding:{ramp:false,ladder:null,work:null,guide:null,inspected:0},
   relief:m?{id:m.id,home:m.mount.index}:null,transfer:null,returning:null,job:null,
   alarm:false,view:false,verified:false,linked:false,notice:null,timer:0};
  buildBoarding();begin('away');
  return OK;
 }
 function comeBack(k){
  if(k!=='pilot'||!r.returning)r.returning=k;
  r.job=null;
  if(!r.transfer)begin(r.relief?'standby':'pilot');
  return OK;
 }
 function finish(){
  const {kind:k,to}=r.transfer;
  r.transfer=null;track=null;
  if(npc(k)){
   relief().mount.index=k==='recall'?r.relief.home:0;
   if(k==='recall'){r.relief=null;begin('pilot');return;}
  }else{
   r.seat=k==='walk'&&to>0?to:-1;
   if(k==='pilot'){
    const next=r.returning;
    delete s.orbitalCabin;r=boarding=cargo=null;
    s.camera=1;
    if(next!=='pilot'&&s.mode!=='berth')command(next);
    return;
   }
   if(k==='away'&&r.relief){begin('relieve');return;}
   if(k==='standby'){begin('recall');return;}
  }
  if(r.returning)comeBack(r.returning);
 }
 function feedback(key){
  r.notice=key;r.timer=5.5;
 }
 function focus(){
  if(r.transfer)return null;
  if(r.job||r.view||r.boarding.guide)return 'ocCancel';
  if(r.seat===1)return 'ocTest';
  if(r.seat>1)return 'ocWalk';
  if(Math.cos(r.player.local.yaw)>.57){
   if(station()==='starboard')return 'ocRepair';
   if(station()==='port')return s.hasAPC?'ocSecure':'ocReload';
  }
  const k=boarding.focus();
  return {pilot:'ocPilot',copilot:'ocRear',bayConsole:'ocSecure',servicePoint:'ocReload',
   bayStop:'ocBay',bayFull:'ocBay',hatch:'ocRepair'}[k]??'ocGuide';
 }
 function reason(k){
  if(!allowed[station()]?.includes(k))return k==='ocRepair'?'ocWorkshop':k==='ocAid'?'ocMedic':'ocConsole';
  return jobs.reason(k);
 }
 function dispatch(k,a){
  const local=typeof k==='string'&&k.startsWith('oc');
  if(!r)return k==='ocWalk'||k==='ocAuto'?enter(k==='ocAuto'):local?fail('ocStation'):null;
  if(k==='note'||k==='lights')return null;
  if(k==='rescue'&&(s.mode==='berth'||s.main.fuel>spec.tank*.15&&s.main.hp>0&&s.main.engine>14))return fail('serviceable');
  if(k==='return'||k==='rescue'||k==='ocPilot')return comeBack(k==='ocPilot'?'pilot':k);
  if(!local)return fail('ocStation');
  if(k==='ocUse')return r.transfer?fail('busy'):dispatch(focus());
  if(k==='ocCancel'&&!r.transfer){
   if(r.job)feedback('ocAbort');
   r.job=null;r.view=false;r.boarding.guide=null;return OK;
  }
  if(k==='ocAlarm'){r.alarm=!r.alarm;return OK;}
  if(k==='ocCentre'&&!r.transfer){
   r.look=0;r.player.pitch=r.seat>1?-.71:r.seat===1?-.675:['port','starboard'].includes(station())?-.39:-.155;if(r.seat===-1)r.player.local.yaw=0;
   return OK;
  }
  if(busy())return fail('busy');
  if(k==='ocGuide'){
   if(r.view)return fail('busy');
   if(!['stairs','findAccess'].includes(boarding.focus()))return fail('ocConsole');
   boarding.use();return OK;
  }
  if(k==='ocBay'){r.boarding.guide=null;r.view=!r.view;return OK;}
  if(k==='ocRadio'||k==='ocPower'){
   if(!['starboard','port','copilot'].includes(station()))return fail('ocConsole');
   const key=k==='ocRadio'?'radio':'instruments';
   s.cockpit[key]=!s.cockpit[key];return OK;
  }
  if(Object.hasOwn(cabinDurations,k)){
   const denied=reason(k);if(denied)return fail(denied);
   r.boarding.guide=null;r.timer=0;r.job={id:k,elapsed:0};return OK;
  }
  if(Object.hasOwn(targets,k)||k==='ocBench'||k==='ocSeat'){
   const i=k==='ocBench'?cab.seats.findIndex((_,j)=>j>1&&j!==r.seat&&!taken(j)):
    k==='ocSeat'?a:targets[k];
   if((k==='ocBench'||k==='ocSeat')&&(!registered(i)||i===0))return fail('crewSeat');
   if(i>=0&&(taken(i)||i===r.seat))return fail('crewSeat');
   begin('walk',i);return OK;
  }
  return fail('unknown');
 }
 function step(dt,i={}){
  if(!r)return;
  r.timer=Math.max(0,r.timer-dt);
  const t=r.transfer,j=r.job;
  if(t){
   t.elapsed=Math.min(track.duration,t.elapsed+dt);
   if(!npc(t.kind)){
    const blend=Math.min(1,t.elapsed/Math.min(.5,track.duration));
    r.player.local=track.pose(t.elapsed);
    const pitch=t.kind!=='walk'?-.155:t.to>1?-.71:t.to===1?-.675:t.to<-1?-.39:-.155;
    r.player.pitch=t.pitch+(pitch-t.pitch)*blend;
    r.look=t.look*(1-blend);
   }
   if(t.elapsed===track.duration)finish();
   return;
  }
  if(j){
   j.elapsed+=dt;
   if(j.elapsed>=cabinDurations[j.id]){feedback(jobs.complete(j.id,r));r.job=null;}
  }
  if(r.view)return;
  const dx=Number.isFinite(i.ocYaw)?wrap(i.ocYaw-r.look-r.player.local.yaw):0;
  const dy=Number.isFinite(i.ocPitch)?i.ocPitch-r.player.pitch:0;
  r.player.pitch=bound(r.player.pitch+dy,-1.34,1.34);
  if(r.seat===-1&&!j)boarding.walk(dt,{lookX:dx,lookY:dy,forward:i.forward,side:i.side},'main');
  else if(r.seat!==-1)r.look=wrap(r.look+dx);
 }
 function read(){
  if(!r)return null;
  const t=r.transfer,j=r.job,working=t&&npc(t.kind),moving=working?track.pose(t.elapsed):null;
  const progress=t?t.elapsed/track.duration:j?j.elapsed/cabinDurations[j.id]:0;
  const place=m=>{
   const a=m.mount;
   return a.unit==='main'?seat(a.index):null;
  };
  const crew=s.crew.map(m=>{
   const relief=m.id===r.relief?.id,walk=relief&&working;
   return {id:m.id,name:m.name??m.id,hp:m.hp,down:m.down,cls:m.cls,rifle:m.rifle,mount:m.mount,
    local:walk?moving:place(m),relief,stride:walk?Math.min(1,progress*8,(1-progress)*8):0};
  });
  const guests=s.crewSeats.map(mount=>({mount,local:place({mount})}));
  const operator=relief(),onWatch=operator?.mount.index===0&&!working?operator:null;
  const tasks=allowed[station()]?.map(id=>({id,reason:reason(id),seconds:cabinDurations[id]}))??[];
  return {seat:r.seat,station:station(),pitch:r.player.pitch,yaw:wrap(r.look+r.player.local.yaw),local:r.player.local,
   pilot:onWatch?.name??onWatch?.id??null,crew,guests,cargo:cargo?.state,apc:s.apc,freight:freight(),
   verified:r.verified,linked:r.linked,alarm:r.alarm,view:r.view,job:j?.id,progress,tasks,moving,
   scan:j?.id==='ocSecure'?Math.min(3,Math.floor(progress*4)):-1,
   busy:busy(),notice:r.timer>0?r.notice:null,step:boarding.step,focus:focus(),guide:r.boarding.guide,
   transfer:t?.kind,returning:r.returning,empty:cab.seats.map((_,i)=>i>0&&i!==r.seat&&!taken(i))};
 }
 return {cab,dispatch,step,read,get active(){return !!r;},get available(){return !!stable();}};
}
