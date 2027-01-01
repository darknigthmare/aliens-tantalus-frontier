// The pilot leaves the shuttle through a pressure car. The patrol kernel
// continues to own all corridors, collision, lift times and work positions.
import {createPatrolInterior} from './patrol-interior.mjs';
import {createCraft} from './patrol-motion.mjs';
import {roomLabel} from './patrol-plans.mjs';
import {WORLDS} from './catalog.mjs';
import {dutyHull} from './fleet-watch.mjs';
import {fleetPath,approachPoint} from './fleet-routes.mjs';
import {fleetControl,fleetText,FLEET_ERRORS} from './fleet-labels.mjs';
import {V,bound,wrap} from './orbital-mechanics.mjs';
const vertical=o=>['lift','hoist','ladder'].includes(o);
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const check=q=>{if(!q)throw Error('Invalid career fleet visit');};
const BOTH=fn=>[fn(true),fn(false)];
const legSeconds=3.8;
const why={
 stock:['Infirmerie vide','Medical stock empty'],dock:['Bassin de Kaldor-B requis','Requires Kaldor-B dock'],
 serviceable:['Stocks au complet','Stores full'],funds:['Réquisitions insuffisantes','Insufficient requisitions'],
 completed:['Quart de soudure terminé','Welding shift complete'],address:['Destination indisponible','Destination unavailable'],
 fuel:['Carburant insuffisant','Not enough fuel'],ammo:['Munitions épuisées','Ammunition depleted'],
 hull:['Retour au bassin imposé','Return to dry dock required']
};
export function createFleetVisit(book,q,saved,{describe=book.describe,invalidate=()=>{}}={}){
 const id=q.unitId,spec=dutyHull(id),record=book.ensure(id);
 check(book.atPort(id));
 const w=saved??{version:1,id,phase:'board',progress:0,guide:null,retreat:false,
  x:0,z:0,yaw:Math.PI,pitch:0,notice:null,timer:0,player:{crouch:false,pitch:0,yaw:Math.PI,health:100,armor:100}};
 check(w?.version===1&&w.id===id&&[null,'board','leave'].includes(w.phase)&&
  typeof w.retreat==='boolean'&&Number.isFinite(w.progress)&&w.progress>=0&&w.progress<=1&&
  Number.isFinite(w.timer)&&w.timer>=0&&w.timer<=5&&w.player&&[w.x,w.z,w.yaw,w.pitch,w.player.pitch,w.player.yaw].every(Number.isFinite));
 check(w.notice===null||Array.isArray(w.notice)&&w.notice.length===2&&w.notice.every(x=>typeof x==='string'&&x.length<180));
 const v=createCraft(spec,{x:0,y:0,z:0},record.stores);
 const p=w.player,s={player:p,main:v,time:0,crew:[],seat:{unit:'main',index:-1},kits:record.medical,effects:{}};
 if(saved){check(!!w.interior&&p.local&&[p.local.x,p.local.y,p.local.z,p.local.yaw].every(Number.isFinite));s.interior=w.interior;}
 function refresh(){
  const u=describe(id);
  Object.assign(v,structuredClone(record.stores));
  v.systems.hull=u.status==='yard'?100:u.hull;v.hp=v.systems.hull*spec.hull/100;
  s.kits=record.medical;
 }
 function notice(message){
  w.notice=message;w.timer=3.2;
 }
 const fail=reason=>notice(why[reason]??FLEET_ERRORS[reason]??['Action refusée','Action denied']);
 function service(c){
  const u=describe(id),k=c.op==='freight'&&!['freight','relief'].includes(u.role)?'watch':c.op;
  const reason=book.prepare(id,k,w.dial);invalidate();refresh();
  if(reason){fail(reason);return null;}
  const a=describe(id);
  if(k==='helm')notice(a.signed?['Ordre signé · Départ après séparation','Orders signed · Departs after separation']:
   ['Ordre retiré · Stock disponible','Order withdrawn · Stock available']);
  else if(['destination','return'].includes(k))notice(['Cap · '+a.draft.target+' · '+a.draft.days+' j',
   'Course · '+a.draft.target+' · '+a.draft.days+' d']);
  else if(k==='freight')notice(['Prêt au départ · '+a.draft.load+' unités','Ready to load · '+a.draft.load+' units']);
  else if(k==='diagnose')notice(['Coque '+a.hull+' % · '+a.kits+' kits','Hull '+a.hull+'% · '+a.kits+' kits']);
  else notice(BOTH(fr=>fleetControl(c,u,fr)+' ✓'));
  return null;
 }
 refresh();
 const ship=createPatrolInterior({s,q:spec,signal(){},service,wheel:()=>null,survey:()=>null});
 ship.label=(c,lang)=>fleetControl(c,describe(id),lang!=='en');
 ship.labelRevision=()=>{const u=describe(id);return u.status+Number(u.signed);};
 let lastDay=book.day();
 const {plan}=ship,entry=plan.cab.entry;
 w.interior=ship.state;
 if(!saved)Object.assign(w,{x:p.local.x,z:p.local.z,yaw:p.local.yaw,pitch:p.pitch});
 if(saved){
  if(w.dial!=null)check(Object.hasOwn(WORLDS,w.dial)&&ship.consoleBy(ship.state.work?.id)?.op==='destination');
  check(w.guide===null||w.guide==='exit'||!!ship.consoleBy(w.guide));
  check(!w.phase||!w.guide&&ship.state.deck===0&&gap(p.local,entry)<.08&&!ship.busy);
  check(gap(w,p.local)<.00001&&Math.abs(w.pitch-p.pitch)<.00001&&Math.abs(wrap(w.yaw-p.local.yaw))<.00001&&Math.abs(w.pitch)<=1.4);
 }
 let path=null,goal=null,previous=null,blocked=0;
 function guide(key){
  if(w.phase||ship.busy)return 'busy';
  if(key!==null&&key!=='exit'&&!ship.consoleBy(key))return 'unknown';
  if(key&&key!=='exit'&&describe(id).status==='yard'){
   const c=ship.consoleBy(key);
   if(!vertical(c.op)&&!['service','gear','hull','diagnose'].includes(c.op))return 'building';
  }
  path=goal=previous=null;blocked=0;w.guide=key;w.timer=0;return null;
 }
 function requestExit(back=false){
  if(back)w.retreat=true;
  if(w.phase==='leave')return null;
  if(w.phase==='board'){w.phase='leave';return null;}
  if(ship.busy&&!ship.cancel()){
   if(back){w.guide='exit';path=goal=previous=null;return null;}
   return 'busy';
  }
  delete w.dial;return guide('exit');
 }
 function use(){
  if(w.phase)return 'busy';
  if(w.guide&&!w.retreat&&!ship.busy)return guide(null);
  if(ship.busy){if(!ship.cancel())return 'busy';delete w.dial;return null;}
  if(!ship.target())return guide('exit');
  return ship.use();
 }
 function automatic(dt){
  const r=ship.read(),dest=w.guide==='exit'?null:ship.consoleBy(w.guide);
  const desired=dest?.deck??0;
  if(!path){
   const next=r.deck.index+Math.sign(desired-r.deck.index);
   goal=next===desired&&r.deck.index===desired?dest:r.deck.consoles.find(c=>c.op==='lift'&&c.target===next);
   if(next!==r.deck.index&&!goal)return null;
   path=fleetPath(plan,r.deck,r.local,goal?approachPoint(goal):entry);
   if(!path)return null;
  }
  while(path.length&&gap(r.local,path[0])<.025)path.shift();
  const close=!path.length,target=path[0]??goal;
  const dx=(target?.x??0)-r.local.x,dz=(target?.z??0)-r.local.z;
  const heading=close&&!goal?Math.PI:Math.atan2(dx,dz);
  const elevation=close&&goal?Math.atan2((goal.layer??1.19)-1.61,Math.hypot(dx,dz)):0;
  const turn=wrap(heading-r.local.yaw),pitch=elevation-p.pitch;
  p.pitch+=bound(pitch,-dt*3.35,dt*3.35);
  const lookX=bound(turn,-dt*4.85,dt*4.85);
  if(close&&Math.abs(turn)<.025&&Math.abs(pitch)<.025){
   if(!goal){w.guide=null;w.phase='leave';return {};}
   if(ship.target()?.id!==goal.id)return null;
   if(goal.deck!==desired){
    if(ship.use())return null;
   }else w.guide=null;
   path=goal=null;return {};
  }
  const moving=!close&&Math.abs(turn)<.024;
  if(moving&&previous&&gap(previous,r.local)<.001)blocked+=dt;else blocked=0;
  previous={...r.local};
  if(blocked>1.5)return null;
  const forward=moving?Math.min(1,Math.hypot(dx,dz)/(2.92*dt)):0;
  return {lookX,forward};
 }
 function course(to){
  if(w.guide||w.phase||w.retreat||ship.busy||ship.target()?.op!=='destination')return 'fleetTurn';
  if(typeof to!=='string'||!Object.hasOwn(WORLDS,to))return 'address';
  const unit=describe(id);
  if(unit.signed)return 'signed';
  if(!unit.draft||to===unit.at)return 'address';
  const reason=ship.use();if(reason)return reason;
  w.dial=to;return null;
 }
 function step(dt,i){
  if(lastDay!==book.day()){refresh();lastDay=book.day();}
  s.time+=dt;w.timer=Math.max(0,w.timer-dt);
  if(w.phase){
   w.progress=bound(w.progress+(w.phase==='board'?dt:-dt)/legSeconds,0,1);
   if(w.progress>=1)w.phase=null;
   if(w.progress<=0)return w.retreat?'home':'docked';
  }else{
   const turn=Number.isFinite(i.visitYaw)?wrap(i.visitYaw-p.local.yaw):0;
   const look=Number.isFinite(i.visitPitch)?bound(i.visitPitch,-1.34,1.34):p.pitch;
   if(!w.retreat&&w.guide&&(i.forward||i.side||Math.abs(turn)>.00001||Math.abs(look-p.pitch)>.00001))guide(null);
   let input={};
   if(w.guide&&!ship.busy){
    input=automatic(dt);
    if(!input){
     if(w.retreat)return 'home';
     fail('routeHeld');w.guide=null;path=null;input={};
    }
   }else if(!w.guide&&!w.retreat){
    p.pitch=look;input={lookX:turn,side:i.side,forward:i.forward,sprint:i.sprint,vertical:i.vertical};
   }
   ship.tick(dt);ship.walk(dt,input);
   if(!ship.busy)delete w.dial;
  }
  w.x=p.local.x;w.z=p.local.z;w.yaw=p.local.yaw;w.pitch=p.pitch;
  return null;
 }
 function read(){
  const r=ship.read(),target=r.target,u=describe(id),dest=ship.consoleBy(w.guide);
  const op=w.phase?'moving':ship.busy?'wait':w.guide?'walking':target?'use':'eject';
  const button=BOTH(fr=>op==='use'?fleetControl(target,u,fr):fleetText(op,fr));
  const destination=dest?BOTH(fr=>roomLabel(dest.room,fr?'fr':'en')):w.guide==='exit'?['Sas','Airlock']:null;
  const order=ship.state.work?.id;
  return {action:'fleet',guide:w.guide,focus:target?.id??null,next:target?.id??'exit',stations:[],
   fleet:{unit:u,phase:w.phase,letter:r.deck.letter,deck:r.deck.index,room:r.zone?.key??'spine',
    progress:w.phase?w.progress:r.progress,button,order,destination,message:w.timer>0?w.notice:null}};
 }
 function camera(){
  const u=w.progress,a=u*u*(3-2*u),b=1-a,h=spec.size[1]/2;
  const eye=V(a*p.local.x-b*(q.endM+.3),a*(p.local.y-h),a*p.local.z);
  return {eye,yaw:w.phase?a*Math.PI+b*Math.PI/2:p.local.yaw,pitch:p.pitch};
 }
 return {id,w,ship,s,guide,course,use,requestExit,step,read,camera};
}
