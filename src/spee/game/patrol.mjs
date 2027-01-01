// Free duty on the current world, separate from the objective board and its timer.
import {MOTOR_BY_ID,M577,UD4L,canTake} from '../core/motor-pool.mjs';
import {HULL_BY_ID} from './shipyard.mjs';
import {CREW} from './crew.mjs';
import {createBoarding} from './patrol-boarding.mjs';
import {createDropshipCargo} from './dropship-cargo.mjs';
import {createDropshipConsole} from './dropship-console.mjs';
import {approachPath,roadPath,createCraft,validateUnit,unitCondition,stepMotion,tickEquipment,reloadMount,nearStop,stopCraft,strikeCraft,fieldPatch,HELMS} from './patrol-motion.mjs';
import {createChart,CARRIER,planar,distance,clamp,wrap,at,obstruction} from './patrol-chart.mjs';
import {freightControl,manifestPosition} from './patrol-cargo.mjs';
import {createPatrolInterior} from './patrol-interior.mjs';
import {crewDeck,muster,checkRoster,occupant} from './patrol-crew.mjs';
import {waybills,checkBills} from './patrol-manifest.mjs';
import {createFreightDesk} from './patrol-freight.mjs';
import {createCommandPost} from './apc-command.mjs';
import {createApcDriver} from './apc-driver.mjs';
import {createApcTurret} from './apc-turret.mjs';
import {createPatrolSurface,stowSurface,hatchOf,inHull,sightedTarget,watchContacts} from './patrol-surface.mjs';

import {createLoaderYard} from './loader-yard.mjs';
import {loaderFit} from '../core/loader-kit.mjs';

export const PATROL_SEATS=Object.freeze(['driver','gunner','commander','passenger']);
const copy=v=>structuredClone(v),ok=(data={})=>({ok:true,...data}),refuse=reason=>({ok:false,reason});
const defaultTeam=['lindholm','mensah','marceau','deshmukh'].map(id=>({id,name:CREW[id].name}));
const lockOn=(v,q,p)=>Math.abs(wrap(v.yaw+v.gun-Math.atan2(p.x-v.x,p.z-v.z)))<.13&&Math.abs(v.aim-Math.atan2(p.y-v.y-q.size[1]*.6,planar(v,p)))<.17;
export const patrolCard=id=>Object.hasOwn(MOTOR_BY_ID,id)?MOTOR_BY_ID[id]:Object.hasOwn(HULL_BY_ID,id)?HULL_BY_ID[id]:null;
const shipSeat=(role,i)=>({id:'seat-'+(i+1),role,actions:role==='driver'?['drive','boost','brake']:role==='gunner'?['aim','fire','reload']:['support','observe','disembark']});
function pilotSpec(card){
 if(card.family!=='ship')return card;
 if(card.key==='ud4l')return UD4L;
 if(card.top===0)return {...card,shape:'probe',size:[2.4,1.3,3.8],remote:true,envelope:'orbit',top:48,cargo:3,tank:72,armor:8,hull:135,
  seats:[],actions:['remote-drive','survey','scan','observe','support']};
 const crew=card.shape==='lifeboat'?3:card.shape==='skiff'?6:12;
 return {...card,seats:Array.from({length:crew},(_,j)=>shipSeat(j===0?'driver':j===1&&card.charge?'gunner':j===2?'commander':'passenger',j)),remote:false};
}
export function activityName(s,chart){
 const v=s.main;
 if(!chart.air)return chart.env;
 if(s.checks)return 'checks';
 if(s.launch>0)return 'ignition';
 return !v.airborne?chart.isHome(v)?'hangar':'ground':chart.isHome(v)?'bay':v.y>=580?'orbit':v.y>=270?'entry':v.y>80?'clouds':v.y>13?'approach':'hover';
}
function newPatrol(chart,card,q,options,kernel){
 const p=chart.pads[0],start={...p,y:p.y+(q===M577?.014925:0)};
 const main=createCraft(q,start,options.condition),cargo=kernel?.state;
 const apc=cargo?createCraft(M577,manifestPosition(cargo,main),{...options.apcCondition,hp:cargo.vehicle.hp}):null;
 if(apc){apc.lost=apc.hp<=0;Object.assign(apc,manifestPosition(cargo,main));}
 const initial=(q.remote||!['sky','land','shuttle'].includes(chart.env));
 const s={version:1,id:card.id,time:0,world:chart.world,seed:options.seed??2179,difficulty:clamp(options.difficulty??1,0,2),
  effects:copy(options.effects??{}),tough:options.perks?.vehicle??1,main,apc,order:'hold',crewHost:'main',
  path:null,apcPath:null,walkTo:null,checks:0,checked:false,launch:0,departed:false,detached:!!(cargo&&cargo.location==='surface'),
  cargoAuto:false,apcMoved:false,returning:false,assist:true,brake:false,weather:clamp(options.weather??.63,0,1.4),rate:1,waypoint:chart.pads[1].id,
  visited:[p.id],surveyed:[],delivered:[],rescued:[],shots:0,hits:0,exercises:0,kits:2,
  ...waybills(chart),
  service:[],radio:[],pending:null,camera:'chase',interest:0,drill:false,
  drones:chart.pads.slice(chart.nested?1:0).map((b,i)=>({...at(b,0,chart.space?3:2,chart.space?q.size[2]*.74+66:chart.shaft?12:38),id:'light-'+b.id,home:b.id,phase:i,hp:80,reload:4}))};
 options.restoreBills?.(s,chart);
 muster(s,q,options.crew??defaultTeam,initial);
 return s;
}
function validatePatrol(s,q,chart,spec,kernel){
 if(s?.version!==1||!s.player||!Number.isFinite(s.time)||s.time<0||![1,2,4,8].includes(s.rate)||!chart.byId(s.waypoint)||!!s.apc!==!!kernel)throw Error('Invalid patrol checkpoint');
 validateUnit(s.main,q);if(s.apc)validateUnit(s.apc,M577);
 checkRoster(s,spec);
 checkBills(s,chart,spec);
 for(const route of [s.path,s.apcPath])if(route&&(!Array.isArray(route)||route.length>512||route.some(p=>!['x','y','z'].every(k=>Number.isFinite(p?.[k])))))throw Error('Invalid route');
 if(s.sortie){
  const q=s.sortie;
  if(!kernel||!['shots','hits','landings','rescues','seconds','distance','losses'].every(k=>Number.isFinite(q[k])&&q[k]>=0)||
    q.seconds>315576000||q.losses>64||!Array.isArray(q.returned)||q.returned.length>350||!q.returned.every(k=>typeof k==='string'))throw Error('Invalid flight summary');
 }
 if(kernel){
  const c=kernel.state;
  if(c.phase==='transit'&&!s.main.airborne&&!s.main.lost&&s.launch<=0||s.main.airborne&&c.controlled||c.vehicle.hp!==s.apc.hp)throw Error('Cargo desynchronised');
  if(c.phase==='deployed'&&distance(c.world,s.apc)>.002)throw Error('Cargo moved in storage');
 }
}
export function createPatrol(options={},resume=null){
 const id=resume?.id??options.id??UD4L.id,card=patrolCard(id);
 if(!card||card.avp&&!options.avp||!options.trial&&card.trial)throw Error('Unavailable patrol card');
 const q=pilotSpec(card),nested=q.shape==='drop'&&q.base===9;
 const world=resume?.world??options.world??'OR-11',seed=resume?.seed??options.seed??2179;
 const chart=createChart(q,{nested,world,seed});
 const spec=unit=>unit==='main'?q:unit==='apc'&&nested?M577:null;
 const paint=unit=>options.colours?.[unit]??null;
 const kernel=nested?options.kernel??createDropshipCargo(resume?.cargo??null):null;
 if(kernel&&resume?.cargo&&JSON.stringify(resume.cargo)!==JSON.stringify(kernel.checkpoint()))throw Error('Cargo ownership mismatch');
 const s=resume?copy(resume.state):newPatrol(chart,card,q,{...options,seed},kernel);
 if(resume&&(resume.version!==1||s.id!==id||s.world!==world||s.seed!==seed))throw Error('Invalid patrol scope');
 if(q.shape==='loader'&&s.main.cartridge===undefined)s.main.cartridge=100;
 validatePatrol(s,q,chart,spec,kernel);
 const field=createPatrolSurface(chart,{...options,seed},resume?.field);
 let probe=null,events=[];
 const signal=(key,extra={})=>{
  const last=s.radio.at(-1);
  if(last?.key===key&&s.time-last.t<2)return;
  s.radio.push({key,t:s.time,...extra});if(s.radio.length>24)s.radio.shift();events.push({key,t:s.time,...extra});if(events.length>128)events.shift();
 };
 const cargo=nested?freightControl(s,chart,kernel,{signal,get probe(){return probe;}}):null;
 const ship=createPatrolInterior({s,q,trial:!!options.trial,board:options.board,signal,wheel,survey});
 const boarding=createBoarding({s,spec,cargo,signal,wheel});
 const deck=crewDeck(s,chart,spec,field,{signal,ship,boarding,apcReady:()=>cargo?.ready});
 const active=()=>s.seat?.unit??'main',body=()=>s[active()],model=()=>spec(active());
 const role=()=>s.seat?model().remote?'remote':model().seats[s.seat.index]?.role??'cabin':'marine';
 const post=createCommandPost({s,chart,field,deck,spec,role,emit:(key,extra)=>{if(events.length<128)events.push({key,t:s.time,...extra});}});
 const can=action=>s.seat&&canTake(model(),s.seat.index,action);
 const pilot=()=>role()==='driver'||role()==='remote';
 const home=()=>chart.pads[0],destination=()=>chart.byId(s.waypoint);
 const zone=(v=body())=>{
  const b=chart.nearest(v);return !v.airborne&&nearStop(v)&&distance(v,b)<(chart.rail?1.35:chart.space?12:17)?b:null;
 };
 const nextStop=(dir=1)=>{
  const n=chart.pads.length,here=zone()?.id;
  let index=chart.pads.findIndex(p=>p.id===s.waypoint);
  do index=(index+(dir>0?1:-1)+n)%n;while(chart.pads[index].id===here);
  s.waypoint=chart.pads[index].id;
 };
 const hit=(v,unit,zone,amount)=>{
  if(strikeCraft(v,unit,zone,amount*(.68+s.difficulty*.32),{security:(s.effects.security??0)+(ship?.shield??0),tough:s.tough})>0)signal(v.lost?'lost':'impact',{zone});
 };
 if(resume?.loader&&q.shape!=='loader')throw Error('Unexpected loader');
 const clothes=q.shape==='loader'?loaderFit(q.base,options.loaderFit??resume?.loader?.fit??{}):null;
 if(resume?.loader&&JSON.stringify(loaderFit(q.base,resume.loader.fit))!==JSON.stringify(clothes))throw Error('Mismatched loader fitting');
 const loader=q.shape==='loader'?createLoaderYard({q,v:s.main,chart,field,fit:clothes,training:!!options.worksite,
  hit,crew:s.crew,emit:(key,extra)=>{if(events.length<128)events.push({key,t:s.time,...extra});}},resume?.loader):null;
 const freight=createFreightDesk({s,spec,chart,field,cargo,deck,post,signal,zone,loader});
 const obstacle=(v,p,r)=>{
  if(loader?.occupied(p)||freight.lots.some(t=>t.location==='ground'&&Math.abs(t.ground.y-p.y)<1.9&&planar(t.ground,p)<r+.34))return true;
  if(v===s.apc&&Math.abs(p.y-s.main.y)<4&&inHull(p,s.main,{...q,shape:'drop',size:q.size},r*.62)){
   // The flared nose sits above the tyre line. The final eight metres belong to the lift.
   return planar(p,s.main)<7.8;
  }
  if(v===s.main&&cargo?.ready&&inHull(p,s.apc,M577,r*.6))return true;
  return s.crew.some(m=>!m.aboard&&Math.abs(m.y-p.y)<2&&planar(m,p)<r+.26);
 };
 const drive=createApcDriver({s,chart,field,spec,deck,obstacle,signal});
 const turret=createApcTurret({s,chart,field,drive,emit:event=>{if(events.length<128)events.push(event);}});
 const flightDeck=createDropshipConsole({s,chart,q,deck,cargo,freight,signal,destination});
 boarding?.checkTarget();
 const context={signal,hit,obstacle,ship,apc:drive?.state,dropship:flightDeck?.state,get time(){return s.time;},get weather(){return s.weather*(.5+s.difficulty*.5);}};
 const pathFor=(u,target)=>spec(u).envelope==='land'?roadPath(s[u],target,chart,spec(u),obstacle):approachPath(s[u],target,chart);
 const pathName=u=>u==='apc'?'apcPath':'path';
 const ready=v=>{
  if(v.lost)return 'lost';
  if(drive&&v===s[drive.unit]&&(drive.state.isolated||drive.pilot?.down))return 'power';
  if(!v.fuel||v.engine<=6)return 'power';
  if(v.door>.04||v.doorOpen)return 'door';
  return null;
 };
 function checkFlight(){
  const v=s.main;
  if(!chart.air||v.airborne||s.launch||s.checks||active()!=='main'||!s.seat||s.transfer)return 'busy';
  // A return flight may retrieve a stranded passenger. Do not depart the
  // surface for orbit while they are still in the abandoned vehicle.
  if(s.crew.some(m=>!m.aboard)||s.detached&&!chart.isHome(v)&&s.evacuees.some(r=>r.location==='apc'))return 'crew';
  if(cargo?.state.controlled||cargo&&!s.detached&&cargo.present&&!cargo.state.locked)return 'secureFirst';
  if(v.systems.gear<=6)return 'gear';
  return ready(v);
 }
 function prepareLaunch(auto){
  const why=checkFlight()||flightDeck?.ready(auto);if(why)return why;
  if(auto&&zone()?.id===s.waypoint)nextStop();
  if(!s.checked){s.checks=2.6;s.pending=auto?'fly':'launch';signal('checks');return null;}
  if(cargo){const blocked=cargo.depart();if(blocked)return blocked;}
  s.launch=1.86;s.main.on=true;s.checked=false;s.pending=null;s.brake=false;
  s.main.helm=auto?'auto':s.main.helm==='auto'?'assist':s.main.helm;
  s.path=auto?pathFor('main',destination()):null;signal('ignition');return null;
 }
 function navigate(unit,target,forced=false){
  const v=s[unit];
  if(loader?.arms.busy)return 'busy';
  if(!v||s.transfer||s.launch||s.checks)return 'busy';
  if(!s.seat&&!forced)return 'seat';
  if(unit==='apc'&&!cargo?.ready)return 'clearBay';
  if(unit==='apc'&&target.id==='home')return 'dock';
  const why=ready(v);if(why)return why;
  if(v===s.main&&chart.air&&!v.airborne)return prepareLaunch(true);
  if(v.systems.sensors<=0)return 'sensors';
  const route=pathFor(unit,target);if(!route.length)return 'blocked';
  s[pathName(unit)]=route;v.on=true;v.helm='auto';v.moored=false;s.brake=false;signal('computer');return null;
 }
 function arrive(unit){
  const v=s[unit],pad=zone(v);s[pathName(unit)]=null;
  v.on=false;v.moored=true;v.helm='assist';s.brake=false;stopCraft(v);
  if(unit==='main'&&chart.air){
   v.gearDown=true;s.checked=false;
   // Final millimetres at the carrier are taken by the capture guides.
   if(chart.isHome(v))Object.assign(v,CARRIER);
   cargo?.land();
  }
  if(pad&&!s.visited.includes(pad.id))s.visited.push(pad.id);
  if(unit==='main'&&pad?.id===s.waypoint)nextStop();
  signal(pad?.id===home().id?'returned':'arrived',{pad:pad?.id??''});
  s.rate=1;
 }

 function survey(gain=1){
  const v=body(),q=model();
  if(v.scan>0||v.systems.sensors<=0)return 'sensors';
  v.scan=3.3;let fresh=0,range=q.scan*gain*(ship?.watch??1)*(1+(s.effects.detection??0)*.05)*Math.max(.15,v.systems.sensors/100);
  const centre=s.seat?v:s.player;
  for(const p of chart.probes)if(distance(centre,p)<range&&!s.surveyed.includes(p.id)){
   s.surveyed.push(p.id);fresh++;
  }
  signal(fresh?'found':'clear',{count:fresh});return null;
 }
 function dockService(){
  const v=body(),p=zone();
  if(!p||s.launch||s.checks)return 'dock';
  if(s.service.includes(p.id))return 'stock';
  s.service.push(p.id);fieldPatch(v,model(),true);loader?.replenish();post?.service(active());
  if(cargo?.state.locked&&active()==='main')fieldPatch(s.apc,M577,true);
  signal('serviced');return null;
 }
 function wheel(action,arg){
  const refusal=freight.guard(action);if(refusal)return refusal;
  const blocked=boarding?.guard(action,arg);if(blocked)return blocked;
  if(ship?.busy&&action!=='cancel')return 'busy';
  if(ship?.aboard()&&action==='leave'&&!ship.inBridge())return 'deckBridge';
  if((s.transfer||drive?.busy||flightDeck?.busy)&&action!=='camera'&&action!=='speed')return 'busy';
  if(action==='flightDeck')return flightDeck?flightDeck.dispatch(arg,wheel):'seat';
  if(s.seat?.unit==='main'&&['camera','cabin','seat','leave'].includes(action))flightDeck?.close();
  const u=active(),v=body(),q=model(),seat=s.seat,mode=role();
  switch(action){
   case 'use':
    if(!seat&&freight.prompt())return freight.action(freight.prompt());
    if(!seat)return wheel('board',deck.nearest()?.unit);
    if(mode==='cabin')return ship?ship.use():boarding?.gallery()?boarding.use():drive?.aboard?drive.useCabin(wheel):wheel('seat',0);
    if(u==='main'&&chart.air&&!v.airborne&&!s.launch&&!s.checks&&(!cargo||cargo.state.locked||s.detached))return prepareLaunch(true);
    return wheel('leave');
   case 'walkIn':{
    const target=arg??deck.nearest()?.unit;
    if(!boarding?.supports(target))return 'access';
    if(target==='apc'&&!cargo?.ready)return 'clearBay';
    const why=deck.enter('board',target,-1);
    if(!why){s.camera='cockpit';s.walkTo=null;}
    return why;
   }
   case 'board':{
    const target=arg??deck.nearest()?.unit;if(!spec(target))return 'access';
    if(target==='apc'&&!cargo?.ready)return 'clearBay';
    return deck.enter('board',target,0);
   }
   case 'walkTo':{
    if(seat||!spec(arg)||arg==='apc'&&!cargo?.ready)return 'access';
    const target=hatchOf(spec(arg),s[arg]);
    if(distance(target,s.player)>46)return 'hatch';
    s.walkTo={...target,unit:arg};return null;
   }
   case 'drive':return drive?drive.dispatch(arg,wheel):'seat';
   case 'turret':return turret?turret.command(arg):'seat';
   case 'seat':{
    if(!seat||q.remote)return 'seat';
    if(arg===0&&drive?.pilot&&drive.aboard)return drive.relieve();
    if(arg===0&&u==='main'&&flightDeck?.pilot)return flightDeck.handover();
    let index=arg??seat.index;
    if(arg===undefined)for(let k=0;k<q.seats.length;k++){
     index=(index+1)%q.seats.length;
     if(!occupant(s,u,index))break;
    }
    return deck.enter('seat',u,index);
   }
   case 'cabin':{
    if(!seat||deck.cabs[u].slim||q.remote)return 'seat';
    const why=deck.enter('seat',u,-1);
    if(!why&&boarding?.supports(u))s.camera='cockpit';
    return why;
   }
   case 'worksite':return loader&&seat&&!s.path?loader.restart():'seat';
   case 'leave':{
    if(loader?.arms.busy)return 'busy';
    if(!seat||s.checks||s.launch||q.remote)return 'seat';
    if(!nearStop(v)||v.airborne)return 'stop';
    v.on=false;s[pathName(u)]=null;s.brake=false;
    return deck.enter('leave',u,-1);
   }
   case 'switch':return deck.exposed()&&field.switchWeapon(arg)?null:'busy';
   case 'cancel':if(ship?.cancel())return null;if(freight.busy)return freight.action({action:'undo'});s.walkTo=null;s.checks=0;s.pending=null;return null;
   case 'lights':if(!seat)return 'seat';v.lights=!v.lights;return null;
   case 'door':{
    const why=deck.checkHatch(u);if(why)return why;
    if(s.launch||s.checks)return 'busy';v.doorOpen=!v.doorOpen;return null;
   }
   case 'helm':{
    if(!seat)return 'seat';
    const helm=arg??HELMS[(HELMS.indexOf(v.helm)+1)%HELMS.length];
    if(!HELMS.includes(helm))return 'unknown';
    if(helm==='auto')return navigate(u,destination());
    if(!pilot()&&v.airborne)return 'driver';
    s[pathName(u)]=null;v.helm=helm;s.brake=false;signal(helm);return null;
   }
   case 'destination':{
    if(arg!==undefined&&!chart.byId(arg))return 'unknown';
    if(arg)s.waypoint=arg;else nextStop();
    if(v.helm==='auto'&&s[pathName(u)])return navigate(u,destination());
    return null;
   }
   case 'go':return navigate(u,destination());
   case 'return':{
    if(u==='apc')return wheel('align');
    s.waypoint=home().id;
    if(zone()?.id===home().id&&!s.main.airborne)return 'here';
    return navigate(u,home());
   }
   case 'align':
    if(!cargo?.present||!cargo.ready||s.main.airborne)return 'away';
    return navigate('apc',cargo.line,true);
   case 'check':{
    const why=checkFlight()||flightDeck?.ready(false);if(why)return why;
    s.checks=2.6;s.pending=null;signal('checks');return null;
   }
   case 'launch':if(!pilot())return 'driver';return prepareLaunch(false);
   case 'gear':
    if(!pilot()||!v.airborne||v.systems.gear<=6)return 'gear';
    v.helm='manual';s.path=null;v.gearDown=!v.gearDown;return null;
   case 'brake':v.helm='assist';s[pathName(u)]=null;s.brake=!s.brake;return null;
   case 'cargo':case 'cargoStep':{
    if(!cargo||s.launch||s.checks)return 'access';
    const why=cargo.cargoAction(arg??'cycle',action==='cargo');
    if(!why){s.checked=false;if(boarding&&cargo.state.controlled)boarding.state.inspected=0;}return why;
   }
   case 'detach':if(!cargo||s.launch||s.checks)return 'access';return cargo.detach();
   case 'post':return post?post.dispatch(arg):'seat';
   case 'order':{
    const crewTarget=typeof arg==='string'?u:arg?.unit??u,order=typeof arg==='string'?arg:arg?.order;
    if(s.launch||s.checks||cargo?.state.controlled)return 'busy';
    const why=post?.active?post.issue(order,crewTarget):deck.order(order,crewTarget);
    if(!why)signal('order',{order});return why;
   }
   case 'camera':s.camera=s.camera==='chase'?'cockpit':s.camera==='cockpit'?'overhead':'chase';return null;
   case 'speed':{
    const rate=arg??(s.rate>=8?1:s.rate*2);if(![1,2,4,8].includes(rate))return 'unknown';
    if(rate>1&&!s.launch&&!s.checks&&!s.transfer&&!s.path&&!s.apcPath&&!cargo?.state.controlled&&s.order!=='rally'&&!s.walkTo&&!flightDeck?.busy&&!freight.busy)return 'manual';
    s.rate=rate;return null;
   }
   case 'patch':return fieldPatch(v,q)?null:'repair';
   case 'service':return dockService();
   case 'freight':return freight.exchange(false);
   case 'passenger':return freight.exchange(true);
   case 'handling':return freight.action(arg);
   case 'scan':return survey();
   case 'exercise':s.drill=!s.drill;signal(s.drill?'targets':'standDown');return null;
   case 'reload':
    if(!can('reload')||v.reload||!v.belts||v.rounds===q.charge)return 'ammo';
    v.reload=2.3;return null;
   default:return 'unknown';
  }
 }
 function updateWeapon(dt,i){
  const v=body(),m=model();
  if(!can('fire')||!s.seat||s.transfer||s.launch||s.checks)return;
  v.gun=wrap(v.gun+(i.lookX??0)+(i.side??0)*dt*1.1);v.aim=clamp(v.aim+(i.lookY??0)+(i.vertical??0)*dt*.6,-.84,.85);
  if(!i.fire||v.cool>0||v.jam||v.reload>0||v.lost)return;
  if(!v.rounds){wheel('reload');return;}
  if(chart.isHome(v)||cargo?.state.controlled)return;
  v.firing=.115;v.cool=m.heavy?.17:.12;v.rounds--;v.heat=Math.min(100,v.heat+9);v.jam=v.heat>=95;s.shots++;
  const plate=sightedTarget(v,field);
  const drone=s.drones.filter(d=>d.hp>0&&s.drill&&distance(v,d)<Math.max(170,m.scan)&&lockOn(v,m,d)).sort((a,b)=>distance(v,a)-distance(v,b))[0];
  const target=drone??plate;
  if(drone){drone.hp=Math.max(0,drone.hp-28);if(!drone.hp)s.exercises++;}
  else if(plate)field.strikePlate(plate.range.index,m.heavy?52:32);
  if(target)s.hits++;
  signal('mountShot',{unit:active(),hit:!!target,...(target?{end:{x:target.x,y:target.y+(plate&&!drone?1.27:0),z:target.z}}:{})});
 }
 function updateDrill(dt){
  if(!s.drill)return;
  for(const d of s.drones){
   if(d.hp<=0)continue;
   const b=chart.byId(d.home),v=body();
   d.x=b.x+Math.sin(d.phase+s.time*.6)*4;
   if(distance(v,d)<54&&s.seat&&!v.lost&&v.airborne===false){
    d.reload-=dt;if(d.reload<0){d.reload=5.8;hit(v,model(),d.phase%2?'sensors':'port',7);signal('ping');}
   }
   if(post){for(const m of s.crew)post.engage(m,d);continue;}
   for(const m of s.crew)if(!m.aboard&&!m.down&&m.order==='sweep'&&planar(m,d)<23&&m.firing===0&&d.hp>0){
    m.firing=.85;m.yaw=Math.atan2(d.x-m.x,d.z-m.z);d.hp=Math.max(0,d.hp-9);if(!d.hp)s.exercises++;
   }
  }
  if(!s.drones.some(d=>d.hp>0))s.drill=false;
 }

 function iterate(dt,i){
  s.time+=dt;i=freight.handsInput(i);
  const previous=loader?{x:s.main.x,y:s.main.y,z:s.main.z,yaw:s.main.yaw}:null;
  for(const name of ['main','apc']){
   const v=s[name];if(!v)continue;
   tickEquipment(v,dt);reloadMount(v,spec(name),dt);
  }
  if(!s.seat||role()==='cabin'){
   s.player.yaw=wrap(s.player.yaw+(i.lookX??0));s.player.pitch=clamp(s.player.pitch+(i.lookY??0),-1.36,1.36);
   if(s.walkTo&&Math.abs(i.forward||i.side||0)>.05)s.walkTo=null;
  }
  ship?.tick(dt);
  deck.updatePlayer(dt,i);deck.updateCrew(dt);drive?.update(dt);cargo?.step(dt);freight.step(dt);
  flightDeck?.update(dt,i,s.seat?.unit==='main'&&!s.transfer&&!s.brake&&pilot());
  if(s.checks){
   s.checks=Math.max(0,s.checks-dt);
   if(!s.checks){
    s.checked=true;signal('checked');
    if(s.pending){const why=prepareLaunch(s.pending==='fly');if(why)signal(why);s.pending=null;}
   }
  }
  if(s.launch){
   s.launch=Math.max(0,s.launch-dt);
   if(!s.launch){
    const v=s.main;v.moored=false;v.airborne=true;v.on=true;v.vy=4.8;v.y+=.105;
    s.departed=true;signal('flight');
   }
  }
  for(const unit of ['main','apc']){
   const v=s[unit];if(!v||unit==='apc'&&!cargo.ready||unit==='main'&&chart.air&&!v.airborne||freight.immobilised(unit)&&!v.airborne)continue;
   const control=s.seat?.unit===unit&&!s.transfer&&pilot()&&!(drive?.unit===unit&&(drive.state.isolated||drive.busy)),m=spec(unit),route=pathName(unit);
   const live=control&&!s.brake?loader?loader.motion(i,true):i:{brake:true};
   if(!v.airborne&&!s[route]&&(!control||(!i.forward&&!i.side&&!i.vertical&&!i.lateral))&&nearStop(v)&&!v.on)continue;
   if(control&&drive?.unit===unit&&i.brake&&v.helm==='auto'){
    s[route]=null;v.helm='assist';signal('assist');
   }
   if(control&&(i.forward||i.side||i.vertical||i.lateral)&&!s.brake&&!v.doorOpen&&!v.lost){
    v.on=true;
    if(v.helm==='auto'&&i.takeOver){v.helm='assist';s[route]=null;signal('assist');}
   }
   const done=stepMotion(v,m,chart,live,dt,s[route],context);
   if(done)arrive(unit);
   else if(v.lost){s[route]=null;s.rate=1;}
   else if(!v.airborne&&nearStop(v)&&!s[route]){
    const p=zone(v);v.moored=!!p;
    if(p&&!s.visited.includes(p.id))s.visited.push(p.id);
   }
   if(unit==='main'&&distance(v,home())>18)s.departed=true;
  }
  if(cargo?.ready){if(Math.abs(s.apc.speed)>.36)s.apcMoved=true;cargo.update();}
  loader?.step(dt,i,!!s.seat&&!s.transfer,previous,!!s.path);
  turret?.tick(dt,freight.busy?{}:i);
  if(!freight.busy&&!loader&&!flightDeck?.active&&!flightDeck?.busy&&active()!==turret?.unit)updateWeapon(dt,i);
  updateDrill(dt);post?.update(dt);
  if(s.rate>1&&!s.launch&&!s.checks&&!s.transfer&&!s.path&&!s.apcPath&&!cargo?.state.controlled&&s.order!=='rally'&&!s.walkTo&&!flightDeck?.busy&&!freight.busy)s.rate=1;
 }
 function endCondition(){
  if(freight.unready)return freight.unready;
  if(s.transfer||s.seat&&!q.remote||s.main.airborne||s.launch||s.checks||cargo?.state.controlled||s.walkTo)return 'disembark';
  if(zone(s.main)?.id!==home().id||!q.remote&&Math.min(planar(s.player,home()),planar(s.player,hatchOf(q,s.main)))>31)return 'home';
  if(s.crew.some(c=>!c.aboard))return 'crew';
  return null;
 }
 function report(emergency=false){
  if(s.surveying)return refuse('busy');
  const result=field?.result()??null;
  if(result&&s.sortie){
   result.shots+=s.sortie.shots;result.hits+=s.sortie.hits;
   if(s.sortie.returned.length)result.returnedToRack=[...new Set([...(result.returnedToRack??[]),...s.sortie.returned])];
  }
  if(!emergency&&endCondition())return refuse(endCondition());
  return ok({id:s.id,emergency,world:s.world,visited:[...s.visited],surveyed:[...s.surveyed],delivered:[...s.delivered],rescued:[...s.rescued],
   ...(loader?{loader:loader.report()}:{}),condition:unitCondition(q,s.main),apcCondition:s.apc?unitCondition(M577,s.apc):null,
   flightTime:s.time,...(s.sortie?{sortie:copy(s.sortie)}:{}),shots:s.shots,hits:s.hits,exercises:s.exercises,crew:s.crew.map(m=>({id:m.id,hp:m.hp})),field:result});
 }
 function checkpoint(){
  const carried=cargo?.checkpoint()??null;
  return {version:1,id:s.id,world:s.world,seed:s.seed,state:copy(s),cargo:carried,...(loader?{loader:loader.checkpoint()}:{}),field:stowSurface(field)};
 }
 return {s,chart,field,card,spec,paint,model,body,deck,ship,boarding,cargo,loader,post,drive,turret,flightDeck,freight,active,role,pilot,destination,zone,atHome:()=>zone(s.main)?.id===home().id,
  get activity(){return activityName(s,chart);},
  get contacts(){return watchContacts(s,chart,field);},
  get available(){return {here:zone(),role:role(),pilot:pilot(),fire:!!can('fire'),foot:deck.exposed(),end:endCondition(),boarding:!s.seat?deck.nearest():null};},
  attachSupports(fn){probe=typeof fn==='function'?fn:null;},
  drain(){const out=events;events=[];return out;},checkpoint,report,
  command(action,arg){if(s.surveying)return refuse('busy');const why=wheel(action,arg);if(why){signal(why);return refuse(why);}return ok();},
  step(dt,i={}){
   if(s.surveying)return;
   if(!Number.isFinite(dt)||dt<=0||dt>.25)throw Error('Invalid patrol duration');
   const elapsed=dt*s.rate,n=Math.ceil(elapsed*45),h=elapsed/n,one={...i,lookX:clamp(i.lookX||0,-2,2)/n,lookY:clamp(i.lookY||0,-2,2)/n};
   for(let j=0;j<n;j++){
    iterate(h,one);
    if(!j)for(const k of ['inspect','checkAmmo','holster','smartgunBrace','smartgunMode','toggleOptic','dropWeapon','dropMag','reload','usePressed','flare','turret','jump','torch','melee','heal','switchWeapon','gripL','gripR','openL','openR','closeL','closeR'])one[k]=false;
   }
  }
 };
}
