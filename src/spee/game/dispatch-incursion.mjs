// V172. The ground clock is the only clock for pressure, interruptions
// and boarding. State in the checkpoint is sufficient to recreate the
// phase machine from the signed order and replay its legal transitions.
import {advanceDistressPhase} from '../core/quests.mjs';

export const BOARD_SECONDS=1.35;
const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
const whole=(n,lo,hi)=>Number.isInteger(n)&&finite(n,lo,hi);
const flight=m=>advanceDistressPhase(m.dispatch.signal,{accepted:true});
const landed=m=>advanceDistressPhase(flight(m),{landed:true});
const depart=(m,emergencyAbort)=>advanceDistressPhase(m,{objectiveCompleted:!emergencyAbort,emergencyAbort});
const eta=m=>m.hazard==='emp_storm'?16:m.hazard==='acid_rain'?12:9;
export function checkDispatch(m,s,index,{final=false,ok=false}={}){
 const fail=()=>{throw Error('Invalid distress checkpoint');};
 if(!final){
  const pos=s?.pose,people=s?.evacuees;
  if(!pos||!finite(pos.x,-15.1,15.1)||!finite(pos.z,-5.1,35.1)||!Number.isFinite(pos.yaw)||
   !finite(pos.pitch,-1.7,1.7)||!Array.isArray(people)||people.length>2||typeof s.joined!=='boolean')fail();
  const escort=m?.dispatch?.mechanic==='escort_protect'&&s.sectors>=5;
  if((people.length||s.joined)&&!escort||people.length&&people.length!==2)fail();
  if(s.joined&&(s.phase!=='complex_exploration'||people.length!==2))fail();
  const hold=m?.objectives?.[index];
  if(hold?.type==='hold'?!finite(s.holdLeft,0,hold.seconds):s.holdLeft!==undefined)fail();
  for(const [i,p] of people.entries())if(!p||p.id!=='c'+i||!finite(p.x,-15.1,15.1)||!finite(p.z,-5.1,35.1)||
   !finite(p.hp,0,70)||typeof p.safe!=='boolean'||typeof p.follow!=='boolean')fail();
 }
 if(!m?.dispatch||s?.version!==1||s.id!==m.id||s.seed!==m.dispatch.signal.seed||
  !['complex_exploration','pressured_extraction','extracted'].includes(s.phase)||
  !whole(s.sectors,0,6)||!whole(s.errors,0,999)||!finite(s.exposure,0,1)||
  typeof s.detected!=='boolean'||typeof s.emergency!=='boolean'||!whole(s.wave,0,3)||
  !finite(s.elapsed,0,110)||!finite(s.lock,0,4)||!whole(index,0,6)||
  s.detected&&m.dispatch.mechanic!=='stealth_infiltrate')fail();
 const task=m.dispatch.mechanic,stealth=task==='stealth_infiltrate';
 if(!stealth&&s.exposure||s.detected!==(s.exposure===1)||
    (s.errors||s.lock)&&!['diegetic_puzzle','investigate_track'].includes(task)||s.lock&&!s.errors)fail();
 const escape=s.phase!=='complex_exploration';
 if(escape!==(index===6)||s.emergency&&!escape||!s.emergency&&s.sectors!==index||
   !escape&&(s.elapsed||s.wave)||s.emergency&&s.sectors>5)fail();
 if((s.phase==='extracted')!==(final&&ok))fail();
 let radio=landed(m);
 if(escape){
  radio=depart(radio,s.emergency);
  if(s.elapsed>radio.extractionTimerSec||s.wave!==[8,26,44].filter(t=>s.elapsed>=t).length||s.lock)fail();
  if(s.phase==='extracted'){
   if(s.elapsed<eta(m))fail();
   radio=advanceDistressPhase(radio,{boardedDropship:true,elapsedSec:s.elapsed});
  }
 }
 return radio;
}
export function completionShare(m,s,saved=0){
 if(s.emergency)return s.sectors/12;
 if(m.dispatch.mechanic==='escort_protect')return Math.min(1,Math.max(0,saved/2));
 if(s.detected)return .6;
 return 1;
}
export function createIncursion(m,resume,hooks){
 const {player,enemies,site,sees,emit,rush,civilians}=hooks;
 const sig=m.dispatch;
 const s=resume?{...resume.dispatch}:{version:1,id:m.id,seed:sig.signal.seed,phase:'complex_exploration',
  sectors:0,errors:0,lock:0,detected:false,exposure:0,elapsed:0,wave:0,emergency:false};
 let radio=resume?checkDispatch(m,s,resume.objective):landed(m),boarding=0,interlock=null;
 delete s.pose;delete s.joined;delete s.evacuees;delete s.holdLeft;
 const boarded=()=>s.phase==='extracted';
 const escaping=()=>s.phase==='pressured_extraction';
 const ready=()=>s.elapsed>=eta(m);
 const alarm=(kind)=>{
  if(s.detected)return;
  s.exposure=1;s.detected=true;
  emit('distress',{what:'alarm',kind});rush(2);
  emit('checkpoint',{reason:'distress'});
 };
 function alert(dt,noise,time){
  if(sig.mechanic!=='stealth_infiltrate'||s.detected)return;
  let visual=false;
  for(const e of enemies){
   if(e.hidden||e.surrendered||e.hp<=0)continue;
   if(noise?.shot&&noise.until>time&&noise.range>=13&&Math.hypot(noise.x-e.x,noise.z-e.z)<noise.range){alarm('noise');return;}
   const x=player.x-e.x,z=player.z-e.z,d=Math.hypot(x,z);
   if(d>(player.crouch?8:15))continue;
   const arc=(Math.sin(e.yaw)*x+Math.cos(e.yaw)*z)/(d||1);
   if((d<2.1||arc>.44)&&sees(e,player)){visual=true;break;}
  }
  s.exposure=Math.min(1,Math.max(0,s.exposure+dt*(visual?(player.crouch?.43:.87):-.42)));
  if(s.exposure>=1)alarm('seen');
 }
 return {
  get phase(){return s.phase;},
  get state(){return {...s,remaining:Math.max(0,radio.extractionTimerSec-(boarded()?0:s.elapsed)),eta:Math.max(0,eta(m)-s.elapsed),
   boarding,blocked:interlock,pressure:radio.pressureLevel,loaded:sig.mechanic==='fetch_delivery'&&s.sectors>=3&&s.sectors<6};},
  get loaded(){return sig.mechanic==='fetch_delivery'&&s.sectors>=3&&s.sectors<6;},
  get locked(){return s.lock>0;},
  get evacuating(){return escaping();},
  get boarded(){return boarded();},
  checkpoint(){return {...s};},
  save(joined,holdLeft,hasTeam){
   const {x,z,yaw,pitch}=player;
   // A live escort already belongs to the fireteam save. Retain the
   // evacuees here during withdrawal and for unaccompanied missions.
   const roster=hasTeam&&s.phase==='complex_exploration';
   const evacuees=roster?[]:civilians.filter(c=>/^c[01]$/.test(c.id)).map(c=>({
    id:c.id,x:c.x,z:c.z,hp:Math.max(0,c.hp),safe:c.safe,follow:c.follow
   }));
   const hold=s.phase==='complex_exploration'&&m.objectives[s.sectors]?.type==='hold';
   return {...s,pose:{x,z,yaw,pitch},joined:!roster&&joined,evacuees,...(hold?{holdLeft}:{})};
  },
  restore(){
   if(!resume)return false;
   for(const [i,p] of resume.dispatch.evacuees.entries()){
    let c=civilians.find(q=>q.id===p.id);
    if(!c){c={id:p.id,y:0,yaw:Math.PI,moving:0,look:i};civilians.push(c);}
    const {x,z,hp,safe,follow}=p;Object.assign(c,{x,z,hp,safe,follow});
   }
   player.yaw=resume.dispatch.pose.yaw;player.pitch=resume.dispatch.pose.pitch;
   return resume.dispatch.joined;
  },
  progress(o,value,dev){
   if(s.lock>0||s.phase!=='complex_exploration')return false;
   if(o.correct&&o.correct!==value){
    if(dev)dev.picked=false;
    s.errors=Math.min(999,s.errors+1);s.lock=3.5;
    emit('distress',{what:'overload'});if(s.errors===1)rush(1);
    emit('checkpoint',{reason:'distress'});
    return false;
   }
   s.sectors++;
   return true;
  },
  extract(emergency=false){
   if(s.phase!=='complex_exploration'||!emergency&&s.sectors!==6||emergency&&s.sectors===6)return false;
   radio=depart(radio,emergency);s.phase=radio.phase;s.emergency=emergency;s.lock=0;
   emit('distress',{what:emergency?'abort':'pressure'});return true;
  },
  step(dt,input,noise,time,blocked){
   if(boarded())return;
   if(!escaping()){
    s.lock=Math.max(0,s.lock-dt);alert(dt,noise,time);
    return;
   }
   interlock=blocked||null;
   const prior=s.elapsed;
   s.elapsed=Math.min(radio.extractionTimerSec,s.elapsed+dt);
   if(s.elapsed>=radio.extractionTimerSec)return 'missed';
   if(s.wave<3&&s.elapsed>=8+18*s.wave){
    s.wave++;rush(s.wave===3?2:1);emit('rush',{wave:s.wave});
   }
   if(Math.floor(prior/20)!==Math.floor(s.elapsed/20))emit('checkpoint',{reason:'distress'});
   const near=Math.hypot(player.x-site.exit.x,player.z-site.exit.z)<3.35;
   if(!near||blocked||!ready()){
    boarding=0;
    if(near&&!blocked&&!ready())player.prompt='ds_wait';
    return;
   }
   player.prompt='ds_board';player.useNeed=BOARD_SECONDS;player.device=null;player.panel=null;
   if(input.use&&!input.fire&&!input.grenade&&!player.reloading){
    boarding+=dt;player.reach=.35;
   }else boarding=0;
   player.use=boarding;
   if(boarding<BOARD_SECONDS)return;
   radio=advanceDistressPhase(radio,{boardedDropship:true,elapsedSec:s.elapsed});s.phase=radio.phase;
   return 'boarded';
  }
 };
}
