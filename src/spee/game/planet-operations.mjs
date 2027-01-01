// Optional incident at a physically visited station. A player must read
// the log, choose a briefing and accept it before a hazard can start.
import {clearLine} from './site.mjs';
import {planar} from './patrol-chart.mjs';
import {createSurfaceRoutes} from './planet-team-route.mjs';
import {readDispatch,tasksAt,eventAt,POST_TASKS,POST_WORK,MISSION_CHOICE} from './planet-dispatch.mjs';
import {createPostDefence} from './planet-defence.mjs';
import {createPostTransfer} from './planet-transfer.mjs';

const ok={ok:true},deny=reason=>({ok:false,reason});
const breachActions=new Set(['cycle','pickup','dropWeapon','fire','grenade','reload','deploy','load','board']);
export function createPostOperations({s,chart,field,team,motors,facilities,ship,apc,emit,postHistory}){
 const spec=u=>u==='main'?ship:apc;
 const {domain}=chart;
 function relative(p,q){
  const at={x:q.x,y:q.y,z:q.z};
  if(domain.shared(p,q))return {...at,distance:planar(p,q),yaw:Math.atan2(q.x-p.x,q.z-p.z)};
  const r=domain.route(p,domain.where(q));
  return {...at,distance:r.distance,yaw:r.localYaw};
 }
 const data=readDispatch(s,facilities.registry??facilities.sites,spec,chart.R,postHistory);
 if(!data)return null;
 const {known,allowed,past,book,state:t}=data,p=field.player,nav=createSurfaceRoutes(chart);
 const defence=createPostDefence({s,t,chart,field,team,motors,emit});
 const transfer=createPostTransfer({s,t,field,spec,chart,motors,facilities,emit,finish});
 let notice=null;
 if(t.active?.task==='defend')defence.bind(t.active,known.get(t.active.id));
 const held=()=>t.active?.stage==='held';
 function desk(){
  const hit=facilities.contact();
  return hit&&['terminal','plaque'].includes(hit.a.part)&&hit.q.control.recorded&&known.has(hit.q.marker.id)?hit.q:null;
 }
 function eligible(q,task){
  if(!q)return 'postDesk';
  if(!allowed(q,task))return 'postSpent';
  if(task==='evacuate'&&!transfer.berth('main'))return 'crewFull';
  // A far-away post needs a vehicle nearby to recover people or stores.
  if((task==='recover'||task==='evacuate')&&planar(q,s.main)>250&&
   (!motors.present()||s.apc.lost||s.abandoned||!s.apc.fuel||planar(q,s.apc)>205))return 'postFar';
  return null;
 }
 function start(){
  const q=desk(),b=t.preview;
  if(!q||!b||q.marker.id!==b.id)return deny('postDesk');
  const error=eligible(q,b.task);if(error)return deny(error);
  if(p.reloading||p.down||field.handling||s.team?.carry)return deny('busy');
  const aim={x:q.x+(b.task==='seal'?2:0),z:q.z-(b.task==='defend'?7.65:8.36)};
  const anchor=nav.slot(aim,2.1);
  if(!anchor)return deny('blocked');
  const subject={...anchor,yaw:0,moving:0,travel:'idle',seat:null};
  const a={...b,subject,stage:POST_TASKS[b.task].stages[0],serial:book.length+1,elapsed:0,
   hp:100,foes:[],loaded:null,work:null,berth:b.task==='evacuate'?transfer.berth('main'):null,cool:0,patched:false};
  if(b.task==='defend'){
   if(!defence.init(a,q))return deny('blocked');
   defence.bind(a,q);
  }
  t.active=a;t.preview=null;notice=null;
  emit(eventAt(q,a,'started'));
  return ok;
 }
 function finish(action,reason){
  const a=t.active;if(!a)return;
  const q=known.get(a.id),event=eventAt(q,a,action,reason);
  if(a.stage!=='transit')domain.release(a.subject);
  if(a.task==='defend'){
   for(const e of a.foes)domain.release(e);
   defence.unbind();
  }
  if(action==='success'&&a.berth)t.guests.push(a.berth);
  transfer.unload(a);
  (q.control.operations??=[]).push({...event});
  book.push(event);s.operations.push({...event});
  notice={...event,until:s.time+12};
  t.active=null;t.preview=null;t.abort=false;
  emit({...event});
 }
 function command(id){
  const a=t.active;
  if(id==='postBack'){t.abort=false;t.preview=null;return ok;}
  if(Object.hasOwn(MISSION_CHOICE,id)){
   if(a)return deny('postActive');
   const q=desk(),task=MISSION_CHOICE[id],issue=eligible(q,task);
   if(issue)return deny(issue);
   t.preview={id:q.marker.id,task};return ok;
  }
  if(id==='postStart')return a?deny('postActive'):start();
  if(!a)return deny('postDesk');
  if(id==='postAbort'||id==='postWithdraw'){
   if(a.task==='evacuate'&&a.stage==='transit')return deny('postPassenger');
   if(id==='postAbort'){t.abort=true;return ok;}
   if(!t.abort)return deny('postConfirm');
   finish('withdrawn','postCancelled');return ok;
  }
  if(t.abort)return deny('postConfirm');
  return transfer.begin(a,known.get(a.id),id);
 }
 function locked(id){
  const a=t.active;
  if(held()&&(breachActions.has(id)||typeof id==='string'&&id.startsWith('crew')))return 'postHands';
  if(a?.task==='evacuate'){
   if(a.stage==='transit'){
    if(id==='abandon')return 'postPassenger';
    if(id==='turret'&&s.seat?.index===0&&a.subject.seat.index===1)return 'crewSeat';
   }
   if(a.stage==='escort'&&id==='board')return 'postPassenger';
  }
  return null;
 }
 function step(dt,interrupt){
  if(t.preview&&desk()?.marker.id!==t.preview.id)t.preview=null;
  const a=t.active;if(!a)return;
  if(s.rescue||p.health<=0)return finish('failed','postInjured');
  const q=known.get(a.id);
  if(a.task==='defend'&&(q.inactive||domain.parked(a.subject)))return finish('failed','postRelay');
  if(a.stage!=='transit')a.elapsed=Math.min(POST_TASKS[a.task].limit,a.elapsed+dt);
  transfer.step(a,q,dt,interrupt);
  if(t.active!==a)return;
  if(a.task==='defend'){
   if(a.hp<=0)return finish('failed','postRelay');
   if(defence.step(a)||a.elapsed>=POST_TASKS.defend.limit)return finish('success');
  }else if(a.elapsed>=POST_TASKS[a.task].limit)return finish('failed','postTime');
 }
 function contact(){
  const a=t.active;
  if(!a||s.team?.carry||t.abort)return null;
  return transfer.context(a,known.get(a.id));
 }
 function destination(a,q){
  switch(a.stage){
   case 'transit':return motors.door('ship');
   case 'held':case 'escort':{
    const origin=motors.door('ship');
    if(!motors.present()||s.apc.lost||s.abandoned)return origin;
    const target=domain.parked(s.apc)?s.apc:motors.door('apc');
    return relative(p,target).distance<relative(p,origin).distance?target:origin;
   }
   case 'seal':{
    const part=q.control.opened||q.control.gate?'gate':'terminal';
    return q.contacts.find(c=>c.part===part)??a.subject;
   }
   default:return a.subject;
  }
 }
 function read(actor){
  const a=t.active,near=s.team?.carry?null:desk();
  if(!a){
   if(!near&&!t.preview&&(!notice||s.time>=notice.until))return null;
   const tasks=near?tasksAt(near).map(task=>({task,reason:eligible(near,task)})):[];
   return {tasks,preview:t.preview,notice:s.time<notice?.until?notice:null,
    history:near?past(near):[]};
  }
  const q=known.get(a.id),b=a.subject,interact=transfer.context(a,q,true);
  const target=destination(a,q);
  const active=a.foes.filter(e=>e.hp>0);
  return {task:a.task,stage:a.stage,id:a.id,hp:a.hp,abort:t.abort,held:held(),interact,
   left:POST_TASKS[a.task].limit-a.elapsed,working:a.work,full:t.guests.length,
   goal:relative(actor,target),subject:relative(actor,b),blocked:b.travel==='blocked',
   enemies:active.filter(e=>!e.hidden).length,reserve:active.filter(e=>e.hidden).length,
   hatch:q.control.gate>0||q.control.opened,reason:interact==='postClose'&&q.control.gate>0?'postHatch':null};
 }
 function onField(e){
  const a=t.active;
  if(!a||a.stage==='transit'||e.type!=='blast'||e.effect==='emp'||e.effect==='flash')return;
  if(a.task!=='defend'&&a.task!=='evacuate')return;
  const b=a.subject,d=Math.hypot(e.x-b.x,e.y-b.y-.86,e.z-b.z);
  if(d<e.radius&&clearLine(chart.site,e,b,{y0:e.y,y1:b.y+.86}))a.hp=Math.max(0,a.hp-56*(1-d/e.radius));
  if(!a.hp)finish('failed',a.task==='defend'?'postRelay':'postCasualty');
 }
 return {read,contact,command,step,onField,locked,prepare:transfer.prepare,controls:transfer.controls,
  cancel(){transfer.cancel(t.active);},
  emergency(){if(t.active)finish('failed','postInjured');t.preview=null;},
  get carrying(){return held();},get busy(){return !!t.active?.work;},
  get launchIssue(){return t.active?'postActive':s.main.door>.01?'crewTransfer':null;}};
}
