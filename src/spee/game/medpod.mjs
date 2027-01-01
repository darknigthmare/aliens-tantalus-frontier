// Two original VESTA-6 fittings. Their cycle times, power and shape belong to
// this game. They call the same six-zone triage as the existing infirmary.
import {ANATOMICAL_ZONES_6} from '../core/medical-survival.mjs';
import {FITTED} from './aboard-plan.mjs';
import {runScan,sealed,triage} from './infirmary.mjs';
import {readParts} from './marine-kit.mjs';
const f=Object.freeze;
const unit=(kind,times,power)=>f({...FITTED.B.find(q=>q.kind===kind),times:f(times),power});
export const MEDPODS=f({
 pod:unit('pod',{enter:1.35,close:1.24,scan:3.26,treat:4.15,open:1.26,leave:1.1},12),
 podLuxe:unit('podLuxe',{enter:1.82,close:1.9,scan:2.56,treat:3.72,open:1.75,leave:1.45},27)
});
export const POD_KEYS=f(['apply','view','feed','release']);
export const POD_PHASES=f(['enter','close','scan','diagnosis','treat','report','open','leave']);
const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
export function podVisor(wardrobe){
 const {head,eyes}=readParts(wardrobe?.parts);
 if(eyes==='eyepiece'&&['headset','bandana'].includes(head))return 'HMS';
 if(eyes==='irsight'&&(!head||head==='m10'))return 'M10';
 return null;
}
export function chartOf(c){
 const m=c.medical.state;
 const zones=ANATOMICAL_ZONES_6.map(zone=>({zone,...m.zones[zone]}));
 const health=c.care.health;
 return {zones,health,heart:m.heartRateBpm,cryo:m.hypersleepSicknessSec,bio:m.quarantineStatus,
  bleeding:zones.filter(z=>z.bleeding).length,critical:m.penalties.critical,isolated:sealed(c),
  indicated:health<100||m.hypersleepSicknessSec>0||m.heartRateBpm>96||zones.some(z=>z.integrity<100||z.bleeding)};
}
const inReach=(q,p)=>p&&[p.x,p.z,p.yaw,p.pitch].every(Number.isFinite)&&Math.hypot(p.x-q.x,p.z-q.z)<2.78;
function valid(s,uses){
 const q=MEDPODS[s.id];
 if(!Object.hasOwn(MEDPODS,s.id)||!POD_PHASES.includes(s.phase)||!inReach(q,s.back)||
  !['aux','off','external','applied','scanned'].every(k=>typeof s[k]==='boolean')||
  !finite(s.t,0,q.times[s.phase]??0)||!['body','cover','tools'].every(k=>finite(s[k],0,1))||
  !Number.isInteger(s.selected)||!POD_KEYS[s.selected]||!Number.isInteger(s.uses)||s.uses<0||
  uses!==s.uses+Number(s.applied)||s.aux&&s.off||
  ['scan','diagnosis','treat','report'].includes(s.phase)&&s.cover!==1||
  s.cover>0&&s.body!==1||s.tools>0&&s.cover!==1||
  ['diagnosis','treat','report'].includes(s.phase)&&!s.scanned||
  s.applied&&!['report','open','leave'].includes(s.phase)||s.phase==='report'&&!s.applied||
  s.phase==='leave'&&s.cover!==0)
  throw Error('Invalid MedPod visit');
}
const ok=()=>({ok:true});
const fail=reason=>({ok:false,reason});
const unitTime=(s,q)=>q.times[s.phase]?Math.min(1,s.t/q.times[s.phase]):1;
export function createMedPods(career,saved=null,{power=()=>career.state.ship.reactor}={}){
 if(saved&&saved.version!==1)throw Error('Unknown MedPod controller');
 let s=saved?.visit?structuredClone(saved.visit):null;
 if(s)valid(s,career.medical.state.medpodUses);
 const events=[];
 const tell=what=>{if(events.length<40)events.push({type:'medpod',what,id:s.id,phase:s.phase});};
 const mains=()=>!s.off&&(s.aux||power()>=MEDPODS[s.id].power);
 const releasing=()=>['open','leave'].includes(s.phase);
 const stopped=()=>Boolean(s&&s.phase!=='enter'&&!releasing()&&!mains());
 const phase=next=>{s.phase=next;s.t=0;s.selected=0;tell(next);};
 function begin(id,p){
  if(!Object.hasOwn(MEDPODS,id))return fail('unit');
  if(s||career.care.ended||career.duty.active||career.state.op||p?.vehicle||p?.grip||p?.lying)return fail('busy');
  if(!inReach(MEDPODS[id],p))return fail('reach');
  const {x,z,yaw,pitch}=p;
  s={id,phase:'enter',t:0,back:{x,z,yaw,pitch},cover:0,tools:0,body:0,scanned:false,selected:0,
   aux:false,off:false,external:false,applied:false,uses:career.medical.state.medpodUses};
  tell('enter');return ok();
 }
 function release(){
  if(!s||releasing())return fail('idle');
  // A spring return also works when both supplies are off. Retract first.
  phase(s.cover>0?'open':'leave');return ok();
 }
 function primary(){
  if(!s||releasing())return null;
  if(stopped())return 'backup';
  if(s.phase==='report')return 'exit';
  if(s.phase==='diagnosis'){
   const report=chartOf(career);
   return report.isolated?'isolate':report.indicated?'treat':'exit';
  }
  return null;
 }
 function press(key){
  if(!s)return fail('idle');
  if(key==='view'){s.external=!s.external;tell(key);return ok();}
  if(key==='release')return release();
  if(releasing())return fail('idle');
  if(key==='next'||key==='prev'){s.selected=(s.selected+(key==='next'?1:3))%4;tell('select');return ok();}
  if(key==='select')return press(POD_KEYS[s.selected]);
  if(key==='feed'){s.aux=false;s.off=!s.off;tell(stopped()?'trip':'power');return ok();}
  if(key!=='apply')return fail('key');
  switch(primary()){
   case 'backup':s.aux=true;s.off=false;tell('power');return ok();
   case 'treat':phase('treat');return ok();
   case 'exit':case 'isolate':return release();
   default:return fail('wait');
  }
 }
 function advance(dt){
  const q=MEDPODS[s.id],n=q.times[s.phase];
  if(!n||stopped())return;
  const prev=s.phase;
  s.t=Math.min(n,s.t+dt*(s.aux&&!releasing()?.67:1));
  const k=unitTime(s,q);
  switch(prev){
   case 'enter':s.body=k;if(k===1)phase('close');break;
   case 'close':s.cover=k;if(k===1)phase('scan');break;
   case 'scan':
    if(k===1){runScan(career);s.scanned=true;phase('diagnosis');}
    break;
   case 'treat':
    if(sealed(career)){tell('isolated');release();break;}
    s.tools=Math.min(1,k*4,(1-k)*4);
    if(k===1){
     if(career.medical.state.medpodUses!==s.uses)throw Error('Concurrent triage');
     if(!triage(career).ok){release();break;}
     s.applied=true;phase('report');
    }
    break;
   case 'open':
    if(s.tools>0){s.tools=Math.max(0,s.tools-dt*3);s.t=0;break;}
    s.cover=Math.max(0,s.cover-dt/n);if(!s.cover||k===1){s.cover=0;phase('leave');}
    break;
   case 'leave':
    s.body=Math.max(0,s.body-dt/n);
    if(!s.body||k===1){tell('done');s=null;}
    break;
  }
 }
 function step(dt){
  if(!finite(dt,0,30))throw Error('Invalid MedPod tick');
  if(!s)return null;
  const {back,applied}=s;
  for(let n=dt;s&&n>1e-8;n-=.025)advance(Math.min(.025,n));
  return s?null:{back,applied};
 }
 return {get active(){return s;},get unit(){return s?MEDPODS[s.id]:null;},
  get visor(){if(!s)return null;
   const visor=podVisor(career.wardrobe);
   return visor==='HMS'&&career.sight.integrity<=0?null:visor;},
  get progress(){return s?unitTime(s,MEDPODS[s.id]):0;},
  get chart(){return chartOf(career);},stopped,primary,begin,press,step,release,
  drain:()=>events.splice(0),
  checkpoint(){
   if(s)valid(s,career.medical.state.medpodUses);
   return {version:1,visit:s&&structuredClone(s)};
  }
 };
}
