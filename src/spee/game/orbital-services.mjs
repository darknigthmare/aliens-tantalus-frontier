// GAL-05. Port services, salvage and signal recovery consume or restore the
// existing shuttle's resources. No second cargo or career inventory is issued.
import {fieldPatch,tickEquipment} from './patrol-motion.mjs';
import {rescueAt} from './orbital-convoys.mjs';
import {visitFocus,ORBITAL_GALLERIES,startWalk} from './orbital-walk.mjs';
const intact=(v,spec)=>v.hp>=spec.hull&&Object.values(v.systems).every(n=>n>=100)&&v.wheels.every(n=>n>=100);
export const terminalPlan=(q,m,v,spec)=>{
 const a=ORBITAL_GALLERIES[q.id]?.fixtures??[];
 return a.map(k=>{
  const id=k.id;
  const why=m.known(id)?'completed':
   id==='fuel'&&v.fuel>=spec.tank-.01?'tankFull':id==='patch'&&intact(v,spec)?'serviceable':
   id==='seal'&&!m.known('breaker')||id==='recorder'&&!m.known('seal')?'isolate':null;
  return {id,why};
 });
};
export const taskDuration=(id,q)=>({scan:4.2,attach:q?.id==='port'?48:32,release:24,
 align:5.5,observe:8.4,recoverPod:9.6})[id]??0;
export function orbitalServices({s,spec,g,zone,active,notify,wait,finish}){
 const convoy=()=>!!zone().supply()?.unloading;
 function ensureReading(q){
  const m=zone().records;
  if(m.known(q.id))return null;
  if(m.full)return 'recordsFull';
  if(q.id!=='port'&&s.main.systems.sensors<9)return 'damage';
  return null;
 }
 function check(action){
  const {records:m,area}=zone(),q=active();
  if(g.phase!=='hold'||!q)return 'busy';
  const why=ensureReading(q);
  if(why)return why;
  if(action==='scan')return m.known(q.id)?'completed':null;
  if(!m.known(q.id))return 'identify';
  if(action==='attach')return !q.berth?'noDock':s.main.engine<12?'damage':null;
  if(q.berth||!['relay','anomaly','rescue'].includes(q.id))return 'noDock';
  if(m.done(q.id))return 'completed';
  if(q.id==='rescue'){
   const signal=rescueAt(area,s.stamp);
   if(m.lastRescue!==null&&m.lastRescue>=signal.serial)return 'completed';
   if(!signal.active||signal.seconds<taskDuration('recoverPod',q))return 'windowClosed';
   if(g.tow!==null)return 'towBusy';
  }
  if(s.main.systems.sensors<9)return 'damage';
  if(q.id==='anomaly'&&s.thermal>.76)return 'cooling';
  if(q.id==='relay'&&g.channel!==area.seed%8)return 'tuning';
  return null;
 }
 function act(action){
  const q=active(),why=check(action);
  if(why)return why;
  return wait(action==='scan'||action==='attach'?action:
   q.id==='rescue'?'recoverPod':q.id==='anomaly'?'observe':'align');
 }
 function completed(kind){
  const {records:m,area}=zone(),q=active();
  if(kind==='recoverPod'){
   const call=rescueAt(area,g.start);
   if(!m.pickup(call.serial))return 'completed';
   g.tow=call.serial;
  }else if(kind==='observe'){
   if(!m.mark('reading'+(m.samples+1)))return 'completed';
   s.thermal=Math.min(.99,s.thermal+.27);
  }else if(kind==='align'){
   if(!m.mark('tuned'))return 'completed';
  }else if(kind==='scan'){
   if(!m.mark(q.id))return 'completed';
  }else return 'unknown';
  notify(kind);
  return null;
 }
 function board(){
  if(g.phase!=='docked'||!active()?.berth)return 'dockFirst';
  g.walk=startWalk();finish('walk');return null;
 }
 function leave(){
  if(!g.walk)return 'busy';
  g.walk=null;finish('docked');return null;
 }
 function choices(){
  const q=active(),m=zone().records;
  if(!g.walk)return null;
  const a=visitFocus(q,m,g.walk),stations=terminalPlan(q,m,s.main,spec);
  const next=stations.find(k=>!k.why)?.id??'exit';
  const focus=a.focus;
  return {...a,stations,next,action:a.guide?'stopWalk':
   focus==='exit'?'exit':stations.some(k=>k.id===focus&&!k.why)?focus:'walkTo'};
 }
 function guide(id){
  const q=active();
  if(!g.walk)return 'busy';
  if(id===null){g.walk.guide=null;return null;}
  if(id!=='exit'){
   const row=choices().stations.find(k=>k.id===id);
   if(!row)return 'unknown';
   if(row.why==='isolate')return row.why;
  }
  g.walk.guide=id;return null;
 }
 function use(){
  const {records:m}=zone(),status=choices();
  if(!status)return 'busy';
  const {action}=status;
  if(action==='stopWalk')return guide(null);
  if(action==='walkTo')return guide(status.next);
  if(action==='exit')return leave();
  const v=s.main;
  if(!m.mark(action))return 'completed';
  if(action==='fuel'){
   v.fuel=Math.min(spec.tank,v.fuel+spec.tank*(convoy()?.75:.4));
  }else if(action==='patch'){
   // Borrow the station's kit once. No new kit, ammunition or fuel appears.
   const copy={...v,airborne:false,kits:1,speed:0};
   fieldPatch(copy,spec);
   if(convoy()){copy.kits=1;fieldPatch(copy,spec);}
   Object.assign(v,{hp:copy.hp,systems:copy.systems,wheels:copy.wheels,damaged:null});
   tickEquipment(v,0);
  }else if(action==='recorder'){
   if(v.kits<spec.kits)++v.kits;
   else if(v.fuel<spec.tank)v.fuel=Math.min(spec.tank,v.fuel+.06*spec.tank);
  }
  notify(action);
  return null;
 }
 return {convoy,check,act,completed,board,leave,choices,guide,use};
}
