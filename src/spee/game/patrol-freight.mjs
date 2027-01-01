// Only a finished handoff changes ownership. Elapsed travel and reserved places
// survive reload. A recall travels the same route back before the lease is released.
import {at,distance,planar,obstruction} from './patrol-chart.mjs';
import {hatchOf,inHull} from './patrol-surface.mjs';
import {freeRiderSeat,occupant} from './patrol-crew.mjs';
import {nearStop,stopCraft} from './patrol-motion.mjs';
import {planHaul} from './patrol-haul.mjs';
import {places,placeOf,poseOf,validGround,validPose,onBoard,assign,freeSlot,nearBill,station,refreshLoad,localPlace} from './patrol-manifest.mjs';
import {cargoWorldPose} from './dropship-cargo.mjs';

const automatic=new Set(['service','scan','speed','camera','lights','cancel','handling','patch','destination','brake']);
const moving=new Set(['launch','go','helm','align','cargo','cargoStep','return','check','detach','drive','walkTo']);
const validSeat=(s,spec,u,k)=>Number.isInteger(k)&&k>0&&k<spec(u).seats.length&&!occupant(s,u,k)&&
 !(s.seat?.unit===u&&s.seat.index===k);
const hosts=(lot,to,seat)=>[...new Set([lot.location,to.location,seat?.unit].filter(onBoard))];
const localOps=new Set(['pickup','drop','stow','handout','deliver']);
const booking=()=>{throw Error('Invalid freight handling');};

export function createFreightDesk(ctx){
 const {s,spec,chart,field,cargo,deck,post,signal,zone}=ctx;
 const book=s.freight,lots=places(s),units=s.apc?['main','apc']:['main'];
 const byId=id=>lots.find(p=>p.id===id);
 const held=()=>s.shipments.find(p=>p.location==='hands');
 const working=()=>book.task?.agent?.id==='player';
 // Once a stopped winch reports an obstacle, a Marine can clear the pallet
 // before restarting it. Manual carrying and live ram travel are exclusive.
 const rampBusy=manual=>cargo?.state.controlled&&(!manual||!cargo.state.paused||s.cargoAuto);
 const parked=()=>cargo?.state.phase==='parked'&&chart.isHome(s.apc)&&chart.isHome(s.main);
 const enabled=u=>u==='main'||u==='apc'&&!!(cargo?.ready||parked());
 const berth=u=>u==='apc'&&parked()?chart.pads[0]:zone(s[u]);
 const rest=u=>!s[u]?.airborne&&nearStop(s[u])&&!s[u].lost;
 const access=u=>hatchOf(spec(u),s[u]);
 const unsecured=u=>lots.some(p=>p.location===u&&p.secured===false);
 const anyLoose=()=>units.some(u=>unsecured(u)&&(u==='main'||!s.detached));
 const rack=u=>cargo?.state.locked&&u==='main'?['main','apc']:[u];
 const current=()=>s.seat?.unit??(enabled('apc')&&distance(s.player,access('apc'))<distance(s.player,access('main'))?'apc':'main');
 const reach=u=>s.seat?s.seat.unit===u:distance(s.player,access(u))<3.12;
 const receiver=(p,u)=>p.units?freeSlot(s,spec(u),u):freeRiderSeat(spec(u),s,u);
 const free=p=>validGround(chart,p)&&!obstruction(chart.boxes,p,.47,.45)&&!units.some(u=>enabled(u)&&inHull(p,s[u],spec(u),.47));
 let track=null,frame=null,nested=!!cargo?.state.locked;
 const weighing=()=>refreshLoad(s,spec,nested);
 const active=p=>book.task&&book.task.id===p.id;
 const locate=p=>active(p)&&frame?frame.item:placeOf(ctx,p);
 const worker=()=>s.crew.find(m=>m.id===book.task?.agent?.id);
 const nearActor=(a,b)=>a&&b&&distance(a,b)<2.05;

 function hands(){
  if(!field)return;
  const p=field.player;
  if(working()||held()){
   if(book.holstered===undefined)book.holstered=!!p.holstered;
   p.holstered=true;p.carry='freight';
  }else if(book.holstered!==undefined){
   p.holstered=book.holstered;delete book.holstered;
   if(p.carry==='freight')p.carry=null;
  }
 }
 function actorPose(m){
  if(!m.mount)return poseOf(m);
  const u=m.mount.unit;
  return poseOf(cargoWorldPose(localPlace(spec(u),deck.cabs[u],m),s[u]));
 }
 function signalLost(agent,u){
  if(!u||agent?.id==='player')return false;
  if(spec(u).remote)return s[u].systems.sensors<4||field?.instrumentRig.disrupted(s[u]);
  if(!agent)return false;
  const m=s.crew.find(m=>m.id===agent.id),v=s[u];
  if(!m||m.down||m.hp<=0)return true;
  if(distance(actorPose(m),access(u))<=2.65)return false;
  if(post?.unit===u)return !post.link(m).online;
  return !v.systems.sensors||v.lost||field?.instrumentRig.disrupted(v)||field?.instrumentRig.disrupted(m);
 }
 function porters(us=[current()]){
  if(!field||!us.length)return [];
  return s.crew.filter(m=>!m.down&&m.hp>0&&m.firing<=0&&
   (m.mount?!m.dest&&us.includes(m.mount.unit)&&m.mount.index>0:
    ['hold','cover','follow'].includes(m.order)&&us.some(u=>distance(m,s[u])<34)));
 }
 function operator(lot,to,preferred){
  if(!lot.units)return null;
  const available=porters(hosts(lot,to));
  const m=preferred?available.find(m=>m.id===preferred):available.find(m=>m.id===book.preferred)??
   available.find(m=>!m.mount)??available[0];
  return m?{id:m.id,home:actorPose(m),...(m.mount?{seat:{...m.mount}}:{})}:null;
 }
 function securedDestination(p,u){
  const slot=receiver(p,u);
  return slot>=0?{location:u,slot,secured:true}:null;
 }
 function receipt(p){
  const list=p.units?s.delivered:s.rescued;
  if(!list.includes(p.id))list.push(p.id);
 }
 function finish(job){
  const {to,direction}=job,p=byId(job.id),m=worker();
  if(direction>0){
   assign(p,to.location,to);
   if(p.location==='done')receipt(p);
  }
  if(m){
   if(job.agent.seat){m.mount={...job.agent.seat};m.aboard=true;Object.assign(m,poseOf(s[m.mount.unit]));}
   else Object.assign(m,job.agent.home);
   m.moving=0;
  }
  for(const u of job.doorUnits)s[u].doorOpen=false;
  book.task=null;track=frame=null;s.rate=1;
  weighing();hands();
  signal(direction<0?'haulReturned':job.fastener?to.secured?'latched':'unlatched':
   p.location==='done'?p.units?'delivered':'rescued':p.location==='hands'?'carrying':
   p.location==='ground'?'setDown':p.units?'freight':'passengerAboard',{pad:p.to,id:p.id});
 }
 function safePlan(job){
  const {to,agent}=job,lot=byId(job.id);
  if(!lot||!to||lot.location==='done'||lot.location==='away'||![-1,1].includes(job.direction)||
   !Number.isFinite(job.elapsed)||job.elapsed<0||typeof job.paused!=='boolean'||typeof job.fastener!=='boolean'||
   !Array.isArray(job.doorUnits)||!Array.isArray(job.hosts)||s.transfer||s.walkTo||s.launch||s.checks||s.cockpit?.handover||rampBusy(agent?.id==='player')||s.main.airborne)booking();
  const us=hosts(lot,to,agent?.seat),end=to.location;
  if(job.salvage&&!(lot.location==='apc'&&s.apc.lost&&!job.fastener&&end!=='apc'))booking();
  if(us.join()!==job.hosts.join()||job.doorUnits.some(u=>!us.includes(u))||new Set(job.doorUnits).size!==job.doorUnits.length)booking();
  for(const u of us)if(!enabled(u)||s[u].airborne||!nearStop(s[u]))booking();
  if(agent){
   if(!lot.units||!validPose(agent.home))booking();
   if(agent.id==='player'){
    if(s.seat||agent.seat||distance(agent.home,s.player)>.04||!Number.isFinite(agent.home.yaw))booking();
   }else{
    const m=s.crew.find(m=>m.id===agent.id);
    if(!m||m.mount||m.dest&&(!['hold','cover','follow'].includes(m.order)||agent.seat)||m.aboard||typeof agent.id!=='string')booking();
    if(agent.seat){
     const {unit,index}=agent.seat;
     if(!validSeat(s,spec,unit,index)||distance(agent.home,actorPose({mount:agent.seat}))>.02)booking();
    }else if(!validGround(chart,agent.home))booking();
   }
  }
  if(job.fastener){
   if(agent||!onBoard(end)||end!==lot.location||to.slot!==(lot.slot??lot.mount?.index)||to.secured!==!lot.secured)booking();
  }else if(onBoard(end)){
   const n=to.slot;
   if(end===lot.location||to.secured!==true||!Number.isInteger(n)||
    (lot.units?n<0||n>=spec(end).cargo||lots.some(p=>p.location===end&&p.slot===n):!validSeat(s,spec,end,n)))booking();
  }else if(end==='ground'){
   if(!validGround(chart,to.ground))booking();
  }else if(end==='hands'){
   if(agent?.id!=='player'||held())booking();
  }else if(end==='done'){
   const atStop=onBoard(lot.location)?berth(lot.location)?.id===lot.to:nearBill(station(chart,spec('main'),lot,true),s.player,2.25);
   if(!atStop)booking();
  }else booking();
  if(!onBoard(lot.location)&&!onBoard(end)&&agent?.id!=='player')booking();
  const a=placeOf(ctx,lot);
  if(!a||agent?.id==='player'&&lot.location!=='hands'&&(onBoard(lot.location)?!reach(lot.location):distance(s.player,a)>2.1))booking();
  const plan=planHaul(ctx,lot,job);
  if(!plan||job.elapsed>plan.duration+.0001||!Number.isFinite(job.duration)||Math.abs(job.duration-plan.duration)>.0005)booking();
  return plan;
 }
 function start(p,to,opt={}){
  const {manual=false,fastener=false,marine=null}=opt;
  const us=hosts(p,to),salvage=!!(p.location==='apc'&&s.apc.lost&&!fastener&&to.location!=='apc');
  for(const u of us){
   if(!enabled(u))return 'clearBay';
   if(s[u].lost&&!(salvage&&u==='apc'))return 'lost';
   if(s[u].airborne||!nearStop(s[u])||s[u==='main'?'path':'apcPath'])return 'stop';
   if(!field&&!s[u].moored)return 'dock';
  }
  if(manual&&(s.seat||!field||s.player.crouch||!s.player.grounded||field.player.reloading>0||field.player.down>0))return 'handsBusy';
  if(us.length===2&&distance(s.main,s.apc)>36)return 'hatch';
  const agent=fastener?null:manual?{id:'player',home:poseOf(s.player)}:salvage?null:operator(p,to,marine);
  if(marine&&agent?.id!==marine)return 'crew';
  if(signalLost(agent,us[0]))return 'haulSignal';
  const job={id:p.id,to,agent,fastener,salvage,hosts:us,doorUnits:us.filter(u=>!s[u].doorOpen&&!fastener),
   elapsed:0,direction:1,paused:false,blocked:null};
  const plan=planHaul(ctx,p,job);if(!plan)return 'blocked';
  job.duration=plan.duration;
  for(const u of us){stopCraft(s[u]);s[u].on=false;}
  if(us.length)s.checked=false;
  book.task=job;track=plan;frame=plan.sample(0);
  const m=worker();
  if(m){m.mount=null;m.aboard=false;Object.assign(m,frame.actor);}
  hands();signal('hauling',{id:p.id});return null;
 }

 function action(specifier={}){
  const {action,id,unit,marine}=specifier??{};
  const job=book.task;
  if(job){
   if(action==='pause'){job.paused=true;s.rate=1;signal('haulPaused');return null;}
   if(action==='resume'){job.paused=false;job.blocked=null;signal('hauling');return null;}
   if(action==='undo'){job.direction=-1;job.paused=false;job.blocked=null;signal('haulReversing');return null;}
   return 'busy';
  }
  if(s.main.airborne||s.launch||s.checks)return 'dock';
  if(s.transfer||s.walkTo||s.order==='rally'||rampBusy(localOps.has(action))||ctx.loader?.arms.busy)return 'busy';
  if(action==='assign'){
   if(marine!=null&&!porters().some(m=>m.id===marine))return 'crew';
   if(marine)book.preferred=marine;else delete book.preferred;
   return null;
  }
  const p=byId(id),u=unit??current(),owned=held();
  if(!p||['done','away'].includes(p.location))return 'noFreight';
  if(owned&&p!==owned)return 'handsBusy';
  if(!enabled(u))return 'access';
  const source=onBoard(p.location)?p.location:null;
  if(localOps.has(action)){
   if(!p.units||s.seat||!field)return 'handsBusy';
   switch(action){
    case 'pickup':
     if(owned||source||!nearActor(locate(p),s.player))return 'outOfReach';
     return start(p,{location:'hands'},{manual:true});
    case 'handout':
     if(owned||!source||!reach(source))return 'hatch';
     return start(p,{location:'hands'},{manual:true});
    case 'stow':{
     if(p!==owned||!reach(u))return 'hatch';
     const to=securedDestination(p,u);return to?start(p,to,{manual:true}):'capacity';
    }
    case 'deliver':
     if(p!==owned||!nearBill(station(chart,spec('main'),p,true),s.player,2.25))return 'dock';
     return start(p,{location:'done'},{manual:true});
    case 'drop':{
     if(p!==owned)return 'handsBusy';
     const ground=poseOf(at(s.player,0,0,.98));ground.y=chart.surface(ground);
     if(!free(ground)||lots.some(l=>l!==p&&nearBill(locate(l),ground,.84))||s.crew.some(m=>!m.aboard&&nearBill(m,ground,.76)))return 'blocked';
     return start(p,{location:'ground',ground},{manual:true});
    }
   }
  }
  if(owned)return 'handsBusy';
  const guiding=!source&&!s.seat&&!p.units&&nearActor(locate(p),s.player);
  const pier=source==='apc'&&parked()&&reach('main');
  if(!guiding&&!pier&&!reach(source??u))return 'hatch';
  const pad=berth(source??u);
  switch(action){
   case 'latch':case 'unlatch':{
    if(!source||p.secured===(action==='latch'))return 'idle';
    return start(p,{location:source,secured:!p.secured,slot:p.slot??p.mount.index},{fastener:true});
   }
   case 'exchange':
    if(!source&&p.location!=='ground'&&(!pad||p.location!==pad.id))return 'dock';
    if(source){
     if(pad?.id!==p.to)return 'dock';
     return start(p,{location:'done'},{marine});
    }
    if(!nearBill(locate(p),access(u),chart.space?220:48))return 'outOfReach';
    break;
   case 'transfer':
    if(!source||source===u||!s.apc)return 'access';
    break;
   case 'setDown':{
    if(!source||!field)return 'access';
    let spot;
    for(const z of [-1.6,1.6,-2.8,2.8]){
     const p0=poseOf(at(access(source),z,0,-1.85));p0.y=chart.surface(p0);
     if(free(p0)&&lots.every(l=>l===p||!nearBill(locate(l),p0,.9))){spot=p0;break;}
    }
    return spot?start(p,{location:'ground',ground:spot},{marine}):'blocked';
   }
   default:return 'unknown';
  }
  const to=securedDestination(p,u);
  return to?start(p,to,{marine}):'capacity';
 }
 function exchange(person=false){
  const u=current(),pad=berth(u);
  if(held())return person?'handsBusy':action({action:'stow',unit:u,id:held().id});
  if(!pad||s.launch||s.checks||!reach(u)||s.main.airborne)return 'dock';
  if(book.task)return 'busy';
  const list=person?s.evacuees:s.shipments;
  let p=list.find(l=>l.location===u&&l.to===pad.id);
  if(!p&&u==='main'&&parked())p=list.find(l=>l.location==='apc'&&l.to===pad.id);
  if(!p){
   if(receiver({units:!person},u)<0)return 'capacity';
   p=list.find(l=>l.location===pad.id)||list.find(l=>l.location==='ground'&&nearBill(l.ground,access(u),32));
  }
  return p?action({action:'exchange',id:p.id,unit:u}):'noFreight';
 }
 function prompt(){
  if(!field||s.seat||s.transfer||s.walkTo||book.task||s.main.airborne||s.launch||s.checks||rampBusy(true))return null;
  const pack=held(),u=current();
  if(pack){
   if(nearBill(station(chart,spec('main'),pack,true),s.player,2.25))return {action:'deliver',id:pack.id};
   if(enabled(u)&&reach(u)&&rest(u))return {action:'stow',unit:u,id:pack.id};
   return {action:'drop',id:pack.id};
  }
  let best=null,dist=2.05;
  for(const p of lots){
   if(onBoard(p.location)||p.location==='away'||p.location==='done')continue;
   const point=locate(p),d=distance(s.player,point);
   if(d<dist){
    best={action:p.units?'pickup':'exchange',id:p.id,unit:u};dist=d;
   }
  }
  return best;
 }
 function step(dt){
  if(nested!==!!cargo?.state.locked){nested=!!cargo?.state.locked;weighing();}
  const job=book.task;
  if(!job)return;
  const m=worker(),u=job.hosts[0];
  const unavailable=job.hosts.some(h=>s[h].lost&&!(job.salvage&&h==='apc')||s[h].airborne||!nearStop(s[h]));
  const obstruction=unavailable?'stop':m&&(m.down||m.hp<=0)?'crew':
   signalLost(job.agent,u)?'haulSignal':null;
  if(obstruction!==job.blocked){
   job.blocked=obstruction;
   if(obstruction){s.rate=1;signal(obstruction);}
   else signal('hauling');
  }
  if(job.paused||obstruction){if(m)m.moving=0;return;}
  job.elapsed+=dt*job.direction;
  frame=track.sample(job.elapsed);
  for(const host of job.doorUnits)s[host].doorOpen=frame.open;
  if(m)Object.assign(m,frame.actor);
  if(job.direction>0?job.elapsed>=job.duration:job.elapsed<=0)finish(job);
 }
 function guard(action){
  if(book.task&&!automatic.has(action))return 'busy';
  if(held()&&!['handling','camera','freight','passenger','cancel','use'].includes(action))return 'handsBusy';
  if(anyLoose()&&moving.has(action))return 'looseFreight';
  return null;
 }
 function handsInput(i){
  if(!working()&&!held())return i;
  const k=working()?0:.57;
  return {forward:(i.forward||0)*k,side:(i.side||0)*k,lookX:working()?0:i.lookX,lookY:i.lookY};
 }
 if(book.preferred!==undefined&&!s.crew.some(m=>m.id===book.preferred))booking();
 if(book.task){
  track=safePlan(book.task);frame=track.sample(book.task.elapsed);
  const m=worker();if(m&&distance(m,frame.actor)>.045)booking();
 }
 if(book.holstered!==undefined&&(!field||!working()&&!held()||typeof book.holstered!=='boolean'))booking();
 weighing();hands();
 return {book,lots,byId,held,locate,action,exchange,prompt,step,guard,unsecured,reach,current,enabled,handsInput,access,berth,parked,porters,
  get busy(){return !!book.task;},get frame(){return frame;},get actor(){return worker();},
  get carried(){return held()??(working()?byId(book.task.id):null);},
  get unready(){return book.task?'busy':held()?'handsBusy':anyLoose()?'looseFreight':null;},
  immobilised(u){return !!book.task?.hosts.includes(u)||rack(u).some(unsecured);},
  deliverAt(p){return station(chart,spec('main'),p,true);}
 };
}
