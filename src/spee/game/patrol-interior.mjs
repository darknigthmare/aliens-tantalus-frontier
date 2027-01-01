// Patrol interiors own locomotion and maintenance tasks, not another craft,
// inventory or seat manifest. The ship's existing equipment is authoritative.
import {patrolPlan,deckToHull,hullToDeck} from './patrol-plans.mjs';
import {boardLoad} from './shipyard.mjs';
import {SYSTEM_BY_ID} from '../core/motor-pool.mjs';
import {SYSTEMS,nearStop,strikeCraft} from './patrol-motion.mjs';
import {clamp,wrap} from './patrol-chart.mjs';
const vertical=['lift','hoist','ladder'];
const upright=1.61,prone=.75,radius=.265;
const near=(p,b,pad=0)=>Math.abs(p.x-b.x)<b.w*.5+pad&&Math.abs(p.z-b.z)<b.l*.5+pad;
const finite=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const localDistance=(p,c)=>Math.hypot(c.x-p.x,c.z-p.z);
const fault=()=>{throw Error('Invalid patrol interior');};
const isRepair=key=>key==='restore'||SYSTEMS.includes(key);
const posture=p=>p.crouch?prone:upright;
const pct=(v,key)=>key==='gear'?Math.min(v.systems.gear,...v.wheels):v.systems[key];
export function canWalk(deck,doors,p,crouch){
 for(const wall of deck.walls)if(wall.base<=(crouch?.89:1.75)&&near(p,wall,radius))return false;
 for(const f of deck.fixtures)if(f.solid!==false&&near(p,f,radius))return false;
 for(const d of deck.doors){
  if(doors[d.id]>.83)continue;
  const x=Math.abs(d.x-p.x),z=Math.abs(d.z-p.z);
  if((d.side?x:z)<radius+.081&&(d.side?z:x)<d.space*.5+radius)return false;
 }
 return true;
}
export function createPatrolInterior({s,q,trial=false,board=null,signal,wheel,survey,service=null}){
 const plan=patrolPlan(q);
 if(!plan){if(s.interior!==undefined)fault();return null;}
 const p=s.player,v=s.main,raw=s.interior;
 const aboard=()=>s.seat?.unit==='main'&&s.seat?.index===-1&&!s.transfer;
 if(raw===undefined){
  s.interior={version:1,id:q.id,deck:0,work:null,doors:plan.doors.map(()=>0),
   board:board?structuredClone(board):null,overrides:[],guard:0,watch:0,trim:0,confirm:0,training:0};
  // Legacy saves placed a single cabin at a hull-independent height. Put
  // its occupant and any in-flight transfer back on the same assigned post.
  const cab=plan.cab;
  if(s.seat){
   p.local={...(cab.seats[s.seat.index]??cab.entry)};p.yaw=wrap(v.yaw+p.local.yaw);
  }
  if(s.transfer?.to){
   const path=s.transfer.path;
   path[path.length-1]={...(cab.seats[s.transfer.to.index]??cab.entry)};
   if(s.seat){
    path[0]={...p.local};
    if(s.transfer.kind==='seat')path.splice(1,path.length-2,{...cab.entry});
   }
  }
 }
 const state=s.interior,deck=()=>plan.decks[state.deck],pose=()=>hullToDeck(plan,p.local);
 const atPose=(a,b)=>a&&b&&Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z,wrap(a.yaw-b.yaw))<.001;
 function checkSeat(){
  const m=s.transfer,cab=plan.cab,seat=s.seat;
  if(seat&&seat.unit!=='main'||typeof p.crouch!=='boolean')fault();
  if(!m){
   if(seat?.index>=0&&!atPose(p.local,cab.seats[seat.index]))fault();
   return;
  }
  if(m.unit!=='main'||(m.kind==='board')!==!seat||m.kind==='board'&&m.to?.index<0||
   m.kind==='seat'&&seat.index===m.to?.index)fault();
  const first=m.path[0],last=m.path.at(-1),selected=m.to?.index;
  if(m.to&&!atPose(last,selected<0?cab.entry:cab.seats[selected]))fault();
  if(seat?.index>=0&&!atPose(first,cab.seats[seat.index]))fault();
  if(seat?.index===-1){
   const a=hullToDeck(plan,first);
   if(Math.abs(a.x)>.63||a.z<plan.gate+.38||a.z>plan.fore||Math.abs(a.y-cab.deck)>1.7)fault();
  }
  if(m.kind!=='seat')return;
  const path=m.path;
  if(path.length!==4&&path.length!==3)fault();
  for(const a of path.slice(1,-1)){
   const u=hullToDeck(plan,a);
   if(Math.abs(u.x)>.001||u.z<plan.gate||u.z>plan.fore||u.y<cab.deck+.7||u.y>cab.deck+1.65)fault();
  }
 }
 const consoleBy=id=>plan.consoles.find(c=>c.id===id);
 const damaged=()=>SYSTEMS.filter(key=>pct(v,key)<99.999999).sort((a,b)=>pct(v,a)-pct(v,b));
 const resolve=c=>c.op==='restore'?damaged()[0]??null:c.op;
 const targetFor=key=>plan.consoles.find(c=>c.op===key||c.op==='restore');
 const roomAt=t=>deck().rooms.find(r=>t.x>=r.x0&&t.x<=r.x1&&t.z>=r.z0&&t.z<=r.z1);
 const byShelf=c=>state.board?load.bays[c.logical][c.port]:null;
 const inBridge=()=>aboard()&&state.deck===0&&pose().z>plan.gate+.38&&Math.abs(pose().x)<.63;
 const timeFor=c=>vertical.includes(c.op)?c.op==='ladder'?3.4:c.op==='hoist'?2.74:2.08:
  isRepair(c.op)?4.5:c.op==='triage'?2.8:c.op==='diagnose'?1.4:c.op==='trim'?2:1.1;
 let load=null,pressure=-1;
 function power(force=false){
  const supply=state.board;
  if(!supply)return;
  // A damaged side bus can shed low-priority modules. This changes neither
  // the fitted rack nor the breaker's original position back in the yard.
  const n=Math.min(supply.reactor,(v.systems.port+v.systems.starboard)*.5);
  if(!force&&n===pressure)return;
  pressure=n;
  const isolated=supply.rack.filter(id=>supply.isolated.includes(id)!==state.overrides.includes(id));
  load=boardLoad(supply.rack,q,n,{...supply,isolated});s.effects={...load.effects};
 }
 function check(){
  if(!state||state.version!==1||state.id!==q.id||!Number.isInteger(state.deck)||!deck()||
   !Array.isArray(state.doors)||state.doors.length!==plan.doors.length||state.doors.some(n=>!finite(n,0,1))||
   !Number.isInteger(state.training)||state.training<0||state.training>1e6||!Number.isInteger(s.kits)||s.kits<0||s.kits>2||
   !['guard','trim','watch','confirm'].every(k=>finite(state[k],0,125))||!Array.isArray(state.overrides)||
   new Set(state.overrides).size!==state.overrides.length||state.overrides.some(id=>!state.board?.rack.includes(id)))fault();
  if(state.board!==null){
   const b=state.board;
   if(!b||!finite(b.reactor,0,100)||!Array.isArray(b.isolated))fault();
   boardLoad(b.rack,q,b.reactor,b);
   if(board&&['rack','ports','connected','isolated'].some(k=>JSON.stringify(board[k])!==JSON.stringify(b[k])))fault();
   power(true);
  }
  checkSeat();
  if(!aboard()&&(state.work!==null||state.deck!==0))fault();
  if(aboard()){
   if(!p.local)fault();
   const t=pose(),job=state.work,d=deck();
   if(Math.abs(t.x)>plan.x||t.z>plan.fore||t.z<plan.aft||!canWalk(d,state.doors,t,p.crouch))fault();
   let expected=d.y+posture(p);
   if(job!==null){
    const c=consoleBy(job?.id);
    if(!c||c.deck!==d.index||job.duration!==timeFor(c)||!finite(job.elapsed,0,job.duration)||
     localDistance(t,c)>2.24||c.op==='helm'||job.key!==resolve(c)&&!(c.op==='restore'&&SYSTEMS.includes(job.key)))fault();
    if(vertical.includes(c.op))expected=rideHeight(c,job);
   }
   if(Math.abs(expected-t.y)>.05)fault();
  }
 }
 check();
 function target(){
  if(!aboard())return null;
  const t=pose(),a=Math.sin(t.yaw),b=Math.cos(t.yaw);
  let picked=null,best=Infinity;
  for(const c of deck().consoles){
   const dx=c.x-t.x,dz=c.z-t.z,l=Math.hypot(dx,dz),face=(dx*a+dz*b)/l;
   if(l>2.03||face<.77)continue;
   if(c.side&&c.side*dx<.14||c.side===0&&(c.back?dz>0:dz<0))continue;
   const elevation=Math.atan2(deck().y+(c.layer??1.19)-t.y,l);
   const v=Math.abs(elevation-p.pitch);
   if(v>1.09||c.flush&&p.pitch<.09)continue;
   const score=l*.42+(1-face)*3.1+v*(plan.compact?1.32:.58);
   if(score<best){best=score;picked=c;}
  }
  return picked;
 }
 function status(c){
  if(!c)return null;
  if(c.op==='socket'){
   const id=byShelf(c),item=SYSTEM_BY_ID[id]??null;
   return {item,isolated:!!id&&load.isolated.includes(id),shed:!!id&&load.offline.includes(id),linked:!!id&&load.online.includes(id)};
  }
  const key=resolve(c);
  if(isRepair(c.op))return {key,pct:key?pct(v,key):100};
  return null;
 }
 function read(){
  const local=aboard()?pose():null,c=state.work?consoleBy(state.work.id):target(),job=state.work;
  const worst=damaged()[0],zone=local&&roomAt(local);
  return {active:!!local,local,deck:deck(),zone,target:c,status:status(c),progress:job?job.elapsed/job.duration:0,
   transit:!!job&&vertical.includes(c.op),work:job,bridge:inBridge(),power:load,failure:worst?{key:worst,pct:pct(v,worst),station:targetFor(worst)}:null};
 }
 const injured=()=>[...s.crew.filter(m=>m.mount?.unit==='main'&&m.hp<100&&m.hp>0),...(p.health<100&&p.health>0?[p]:[])]
  .sort((a,b)=>(a.hp??a.health)-(b.hp??b.health));
 function allowed(c,key){
  if(v.lost)return 'lost';
  if(service&&!vertical.includes(c.op))return null;
  if(isRepair(c.op)){
   if(!key||pct(v,key)>=99.999999)return key==='sensors'&&c.op==='sensors'?null:'deckIntact';
   return v.kits<1?'deckParts':null;
  }
  if(c.op==='socket'&&!byShelf(c))return 'deckEmpty';
  if(c.op==='triage'&&(!injured().length||s.kits<1))return s.kits<1?'stock':'deckHealthy';
  if(c.op==='decon'&&(p.armor>=100||!s.kits))return s.kits<1?'stock':'deckHealthy';
  if(c.op==='diagnose'&&trial&&state.confirm>0&&!damaged().length){
   if(!nearStop(v)||!v.moored)return 'dock';
   if(!v.kits)return 'deckParts';
  }
  if(c.op==='cool'&&!v.jam&&v.heat<=0)return 'deckIntact';
  if(c.op==='reload'&&(!q.charge||v.reload||!v.belts||v.rounds===q.charge))return 'ammo';
  if(['watch','guard','trim','relief'].includes(c.op)){
   if(state[c.op==='relief'?'watch':c.op]>0)return 'deckLive';
   if(v.fuel<1.6)return 'power';
  }
  if(c.op==='lift'&&Math.min(v.systems.port,v.systems.starboard)<16)return 'deckBackup';
  return null;
 }
 function activate(c,key){
  const why=allowed(c,key);if(why)return why;
  if(service)return service(c);
  if(isRepair(c.op)){
   if(key==='sensors'&&pct(v,key)>=99.999999)return survey(range());
   v.kits--;v.systems[key]=100;
   if(key==='gear')v.wheels.fill(100);
   if(key==='hull')v.hp=q.hull;
   if(v.damaged===key)v.damaged=null;
   v.engine=(v.systems.port+v.systems.starboard)*.5;
   power();signal('deckFixed',{zone:key});return null;
  }
  switch(c.op){
   case 'diagnose':{
    const worst=damaged()[0];
    if(worst){signal('deckFind',{zone:worst});break;}
    if(!trial){signal('deckIntact');break;}
    if(state.confirm<=0){state.confirm=8;signal('deckConfirm');break;}
    state.confirm=0;
    const key=['port','starboard','sensors','glass','gear','hull'][state.training++%6];
    strikeCraft(v,q,key,87/((1-q.armor*.0043)*.82));
    power();signal('deckFault',{zone:key});break;
   }
   case 'socket':{
    const id=byShelf(c),was=load.isolated.includes(id);
    const prev=state.overrides;
    state.overrides=prev.includes(id)?prev.filter(t=>t!==id):[...prev,id];power(true);
    if(was&&load.offline.includes(id)){state.overrides=prev;power(true);return 'power';}
    signal(was?'deckOn':'deckOff',{id});break;
   }
   case 'triage':{
    const who=injured()[0],k=who===p?'health':'hp';
    who[k]=Math.min(100,who[k]+(q.shape==='relief'?76:42)+Math.round((s.effects.healing??0)*3));
    s.kits--;signal('deckCare',{id:who.id});break;
   }
   case 'decon':s.kits--;p.armor=100;signal('deckCare');break;
   case 'reload':v.reload=2.3;signal('deckReload');break;
   case 'cool':v.heat=0;v.jam=false;signal('deckCool');break;
   case 'watch':case 'relief':v.fuel-=1;state.watch=clamp(48+(s.effects.morale??0)*2,48,100);signal('deckWatch');break;
   case 'trim':v.fuel-=1;state.trim=['tug','freight','ark'].includes(q.shape)?90:65;signal('deckTrim');break;
   case 'guard':v.fuel-=1;state.guard=['escort','carrier'].includes(q.shape)?58:40;signal('deckGuard');break;
   case 'scan':return survey(range());
   case 'destination':case 'return':case 'exercise':case 'service':case 'passenger':case 'freight':return wheel(c.op);
   default:return 'unknown';
  }
  return null;
 }
 function use(){
  if(!aboard()||state.work)return 'busy';
  const c=target();if(!c)return inBridge()?wheel('seat',0):'deckAim';
  if(c.op==='helm')return service?service(c):wheel('seat',0);
  const key=resolve(c),why=allowed(c,key);if(why)return why;
  if(vertical.includes(c.op)&&p.crouch)return 'deckStand';
  if(c.op==='diagnose'&&state.confirm>0&&state.confirm<=timeFor(c))state.confirm=0;
  state.work={id:c.id,key,duration:timeFor(c),elapsed:0};
  if(vertical.includes(c.op))signal('deckMoving');
  return null;
 }
 function rideHeight(c,work){
  const a=work.elapsed/work.duration,t=clamp((a-.12)/.76,0,1);
  return upright+deck().y+(plan.decks[c.target].y-deck().y)*t*t*(3-2*t);
 }
 function workTick(dt,t){
  const job=state.work,station=consoleBy(job.id),travel=vertical.includes(station.op);
  if(!travel&&(localDistance(t,station)>2.16||target()?.id!==job.id)){
   state.work=null;signal('deckAbort');return;
  }
  job.elapsed=Math.min(job.elapsed+dt,job.duration);
  if(travel)t.y=rideHeight(station,job);
  if(job.elapsed<job.duration)return;
  state.work=null;
  if(travel){
   state.deck=station.target;p.pitch=0;t.yaw=station.side?-station.side*Math.PI*.5:0;
   signal('deckArrive',{deck:state.deck});return;
  }
  const result=activate(station,job.key);if(result)signal(result);
 }
 function walk(dt,i){
  const t=pose(),d=deck(),ride=!!state.work&&vertical.includes(state.work.key);
  if(!ride){
   t.yaw=wrap(t.yaw+(i.lookX||0));
   const f=clamp(i.forward||0,-1,1),b=clamp(i.side||0,-1,1),len=Math.hypot(f,b);
   const crouch=(i.vertical??0)<-.45||!canWalk(d,state.doors,t,false);
   p.crouch=crouch;
   const k=dt*(crouch?1.32:i.sprint?4.85:2.92)/Math.max(1,len),cos=Math.cos(t.yaw),sin=Math.sin(t.yaw);
   const nx=t.x+(b*cos+f*sin)*k,nz=t.z+(f*cos-b*sin)*k;
   if(canWalk(d,state.doors,{x:nx,z:t.z},crouch))t.x=nx;
   if(canWalk(d,state.doors,{x:t.x,z:nz},crouch))t.z=nz;
   t.y=d.y+posture(p);
   Object.assign(p.local,deckToHull(plan,t));
  }
  if(state.work)workTick(dt,t);
  Object.assign(p.local,deckToHull(plan,t));p.yaw=wrap(v.yaw+p.local.yaw);
 }
 function tick(dt){
  power();
  for(const k of ['guard','trim','watch','confirm'])state[k]=Math.max(0,state[k]-dt);
  const t=aboard()?pose():null;
  for(const gate of plan.doors){
   const open=t&&state.deck===gate.deck&&localDistance(gate,t)<(gate.side?2.13:3.26);
   const k=gate.id;state.doors[k]=clamp(state.doors[k]+dt*(open?2.95:-1.6),0,1);
  }
 }
 function beforeTransfer(kind,index){
  if(state.work)return 'busy';
  if(aboard()&&!inBridge())return 'deckBridge';
  if(kind==='seat'&&index===-1){s.camera='cockpit';s.rate=1;}
  return null;
 }
 function cancel(){
  if(!state.work||vertical.includes(state.work.key))return false;
  state.work=null;signal('deckAbort');return true;
 }
 function range(){return (q.shape==='survey'?1.52:1.24)+Math.min(.3,(s.effects.research??0)*.023);}
 return {plan,state,trial,read,status,target,use,walk,tick,beforeTransfer,cancel,aboard,inBridge,consoleBy,
  get shield(){return state.guard>0?7:0;},get consumption(){return state.trim>0?.7:1;},get watch(){return state.watch>0?1.23:1;},
  get busy(){return !!state.work;},get power(){return load;}};
}
