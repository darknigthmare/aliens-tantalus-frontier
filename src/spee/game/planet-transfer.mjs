// Fieldwork uses the actual doors, floor, remaining berths and vehicle
// load channel. The mission object has a single owner at every step.
import {clearLine} from './site.mjs';
import {planar,at} from './patrol-chart.mjs';
import {nearStop} from './patrol-motion.mjs';
import {allocateSeats} from './planet-team-state.mjs';
import {createSurfaceRoutes} from './planet-team-route.mjs';
import {POST_WORK,loadedWeight} from './planet-dispatch.mjs';
const roleOf=u=>u==='main'?'ship':'apc';
const seat=(unit,index)=>({unit,index});
const ok={ok:true},deny=reason=>({ok:false,reason});
const stopped=m=>{m.moving=0;m.travel='idle';};
const within=(a,b,r)=>planar(a,b)<=r&&Math.abs(a.y-b.y)<1.64;

export function createPostTransfer({s,t,field,spec,chart,motors,facilities,emit,finish}){
 const p=field.player,nav=createSurfaceRoutes(chart);
 const foot=()=>s.role==='marine'&&p.grounded&&!p.down&&!p.latched&&p.health>0;
 const door=()=>motors.access()?.kind;
 const close=(q,r=2.31)=>foot()&&within(p,q,r)&&clearLine(chart.site,p,q,{y0:p.y+1.29,y1:q.y+.79});
 const technical=q=>s.crew.some(m=>m.cls==='technician'&&!m.aboard&&!m.down&&within(q,m,4)&&
  clearLine(chart.site,m,q,{y0:m.y+1.35,y1:q.y+1.02}));
 function berth(u){
  const guest={};
  const i=allocateSeats(s,spec,u,[guest])?.get(guest);
  return i?seat(u,i):null;
 }
 function prepare(dt){
  if(s.team)return;
  // With no Marine roster there is still a working passenger hatch.
  const unit=t.active?.work?.unit;
  s.main.doorOpen=unit==='main';
  s.main.door=Math.min(1,Math.max(0,s.main.door+(s.main.doorOpen?1:-1)*1.35*dt));
  if(motors.present())s.apc.doorOpen=unit==='apc';
 }
 function unload(a){
  if(a.loaded!==null&&s.apc)s.apc.load=a.loaded;
  a.loaded=null;a.subject.seat=null;
 }
 function load(a,w){
  if(w.unit==='main')return finish('success');
  a.loaded=s.apc.load;s.apc.load=loadedWeight(a.loaded,a.task,spec('apc'));
  a.stage='transit';a.subject.seat=w.seat;stopped(a.subject);
 }
 function nearPassenger(b){
  if(!door()||!close(b,4.35))return false;
  const edge=motors.door(door());
  return planar(edge,b)<=5.6;
 }
 function context(a,q,manual=false){
  if(!foot())return null;
  const b=a.subject;
  switch(a.stage){
   case 'held':return door()?'postStore':'postDrop';
   case 'cache':return close(b)?'postTake':null;
   case 'standby':return close(b)?'postGuide':null;
   case 'escort':return nearPassenger(b)?'postBoard':null;
   case 'transit':return (manual||!s.apc.fuel||s.apc.engine<=6&&!s.apc.kits)&&door()==='apc'?'postUnload':null;
   case 'isolate':return close(b)?'postIsolate':null;
   case 'seal':{
    const hit=facilities.contact();
    if(hit?.q===q&&hit.a.part==='terminal'&&(manual||q.control.gate===0&&!q.control.opened))return 'postClose';
    return null;
   }
   case 'guard':return close(b)&&a.hp<=90&&!a.patched?'postPatch':null;
   default:return null;
  }
 }
 function begin(a,q,id){
  if(!foot())return deny('foot');
  if(s.team?.carry||field.handling||p.reloading)return deny('busy');
  const b=a.subject;
  if(id==='postDrop'&&a.stage==='held'){
   const point=nav.slot(at(p,0,0,1.08),.8)??nav.slot(p,1.43);
   if(!point)return deny('blocked');
   Object.assign(b,point,{yaw:p.yaw});stopped(b);a.stage='cache';return ok;
  }
  if(id!==context(a,q,true))return deny('postRange');
  if(id==='postClose'&&(q.control.opened||q.control.gate>0))return deny('postHatch');
  const def=POST_WORK[id];
  if(!def||def.stage!==a.stage||def.task&&a.task!==def.task)return deny('postRange');
  let unit=null,place=null;
  if(['postBoard','postStore','postUnload'].includes(id)){
   unit=door()==='apc'?'apc':'main';
   if(!nearStop(s[unit])||s[unit].lost)return deny('halt');
   if(s.crew.some(m=>m.crossing?.unit===unit))return deny('crewTransfer');
   if(id==='postBoard'&&unit==='apc'){
    place=berth('apc');if(!place)return deny('crewFull');
   }
  }
  const quick=(a.task==='seal'||a.task==='defend')&&technical(p);
  a.work={action:id,unit,seat:place,left:def.duration*(quick?.62:1)};
  emit({key:'postWork',action:id});return ok;
 }
 function carry(a){
  const q=at(p,0,.98,.46);
  Object.assign(a.subject,{x:q.x,y:q.y,z:q.z,yaw:p.yaw});
 }
 function cancel(a){
  if(a?.work){emit({key:'postWork',action:'cancelled'});a.work=null;}
 }
 function escort(a,dt){
  const b=a.subject;
  if(close(b,1.69)||s.role!=='marine'||a.work){
   stopped(b);return;
  }
  const dest=nav.slot(p,1.72);
  b.moving=0;
  b.travel=dest?nav.advance(b,dest,dt,s.time,planar(p,b)>6?3.86:2.86):'blocked';
  if(planar(p,b)>19||b.travel==='blocked')a.hp=Math.max(0,a.hp-.84*dt);
 }
 function step(a,q,dt,interrupt){
  const b=a.subject;
  if(a.stage==='transit'){
   if(!s.apc||s.apc.lost||s.abandoned)return finish('failed','postCargo');
   Object.assign(b,{x:s.apc.x,y:s.apc.y,z:s.apc.z,yaw:s.apc.yaw});
   if(motors.liftState.locked)return finish('success');
  }else if(a.stage==='held')carry(a);
  else if(a.stage==='escort'){
   escort(a,dt);
   if(!a.hp)return finish('failed','postCasualty');
  }else if(a.stage==='isolate'){
   a.cool=Math.max(0,a.cool-dt);
   if(!a.cool&&close(b,.97)){
    // Pressure blast. The medical system treats this as non-corrosive impact.
    field.postCombat.harm(9,'blunt',b);a.cool=2.35;cancel(a);
    emit({key:'postWork',action:'thermal',x:b.x,y:b.y,z:b.z});
   }
  }
  const w=a.work;
  if(!w)return;
  if(interrupt||!foot()||context(a,q,true)!==w.action||w.unit&&
   (door()!==roleOf(w.unit)||!nearStop(s[w.unit]))||w.action==='postClose'&&(q.control.opened||q.control.gate)){
   cancel(a);return;
  }
  w.left=Math.max(0,w.left-dt);if(w.left>1e-8||w.unit&&s[w.unit].door<.93)return;
  a.work=null;
  switch(w.action){
   case 'postTake':a.stage='held';carry(a);break;
   case 'postStore':case 'postBoard':load(a,w);break;
   case 'postGuide':a.stage='escort';break;
   case 'postUnload':
    unload(a);
    if(a.task==='recover'){a.stage='held';carry(a);}
    else{a.stage='escort';Object.assign(b,nav.slot(p,1.25)??{x:p.x,y:p.y,z:p.z});}
    break;
   case 'postIsolate':a.stage='seal';break;
   case 'postClose':finish('success');break;
   case 'postPatch':a.patched=true;a.hp=Math.min(100,a.hp+37);break;
  }
  emit({key:'postWork',action:'done',kind:w.action});
 }
 function controls(input){
  if(t.active?.stage!=='held')return input;
  return {...input,forward:(input.forward??0)*.62,side:(input.side??0)*.62,sprint:false,jump:false,
   fire:false,reload:false,grenade:false,dropWeapon:false,heal:false,care:false,secondary:false,
   tracker:false,flare:false,turret:false,instrument:false};
 }
 return {step,cancel,context,controls,begin,berth,unload,prepare};
}
