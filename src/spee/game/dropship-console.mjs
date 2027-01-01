// The pilot and observer share the same ship. An added receiver can be
// shut down separately, without creating another navigation or cargo state.
import {clamp,planar,windAt,wrap,CARRIER} from './patrol-chart.mjs';
import {occupant,freeRiderSeat} from './patrol-crew.mjs';
import {nearStop} from './patrol-motion.mjs';

export const FLIGHT_PAGES=Object.freeze({
 flight:['helm','height','gear','lights','destination','go','home','scan','check','launch','power','more'],
 power:['manualStart','bus','port','starboard','instruments','radio','both','test','check','launch','flight','more'],
 more:['rally','hatch','cargo','secure','wing','suspension','weather','handling','watch','relief','flight','power'],
 observer:['scan','range','display','night','targets','reload','home','relief','destination','go','radio','more'],
 cargo:['rally','evac','cover','hold','hatch','cargo','secure','service','display','radio','observer','flight']
});
export const FLIGHT_FACES=Object.freeze(['front','nav','radar','machinery','link','scope']);
export const START_STAGES=Object.freeze(['bus','turbines','hatch','manifest','carriage','uplink']);
export const FLIGHT_PROFILES=Object.freeze(['school','service','rough']);
export const RADAR_SCALES=Object.freeze([1,.25,.5,2]);
const span=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const valid=(ok)=>{if(!ok)throw Error('Invalid dropship console state');};
const step=(x,y,n)=>x+clamp(y-x,-n,n);
const many=(s,index)=>occupant(s,'main',index);
const seat=p=>p?.unit==='main'&&Number.isInteger(p.index)&&p.index>=0&&p.index<2;
const next=(list,from)=>list[(list.indexOf(from)+1)%list.length];
const safe=x=>clamp(Number.isFinite(x)?x:0,-1,1);

function fresh(s){
 const hot=!!(s.checked||s.main.airborne||s.launch);
 return {version:1,profile:'service',trim:0,wing:'auto',height:null,wingPosition:clamp(s.main.flaps,0,1),
  manualStart:false,bus:hot,port:hot,starboard:hot,rpmL:+hot,rpmR:+hot,
  instruments:true,radio:true,night:false,range:0,display:'radar',powerTest:0,
  light:1,arm:0,tapped:0,turn:0,stick:0,pedal:0,thrust:0,handover:null,
  last:null,since:0,page:'flight',cursor:0,face:'front',active:false};
}
function verify(d,s,q){
 valid(d?.version===1&&FLIGHT_PROFILES.includes(d.profile)&&['auto','cruise','hover'].includes(d.wing));
 valid(d.tapped===undefined||Number.isInteger(d.tapped)&&span(d.tapped,0,11));
 valid(Number.isInteger(d.trim)&&span(d.trim,-4,4)&&(d.height===null||span(d.height,-24,1051)));
 valid(['manualStart','bus','port','starboard','instruments','radio','night','active'].every(k=>typeof d[k]==='boolean'));
 valid(['rpmL','rpmR','wingPosition','light','thrust'].every(k=>span(d[k],0,1)));
 valid(['turn','stick','pedal'].every(k=>span(d[k],-1,1))&&span(d.arm,0,1)&&span(d.powerTest,0,1.61));
 valid(Number.isInteger(d.range)&&span(d.range,0,RADAR_SCALES.length-1)&&['radar','bay','systems'].includes(d.display));
 valid(Object.hasOwn(FLIGHT_PAGES,d.page)&&Number.isInteger(d.cursor)&&span(d.cursor,0,11)&&FLIGHT_FACES.includes(d.face));
 valid(d.last===null||Object.values(FLIGHT_PAGES).some(row=>row.includes(d.last)));
 valid(span(d.since,0,s.time+.11)&&(!d.active||seat(s.seat)&&!s.transfer&&s.camera==='cockpit'));
 valid(!d.manualStart||d.bus||!d.port&&!d.starboard);
 const swap=d.handover;
 if(swap){
  const who=s.crew.find(m=>m.id===swap.id);
  valid(who?.mount?.unit==='main'&&who.mount.index===swap.from&&typeof swap.recall==='boolean');
  valid([swap.from,swap.to].every(i=>Number.isInteger(i)&&i>=0&&i<q.seats.length)&&swap.from!==swap.to&&
    (swap.recall?swap.from===0:swap.to===0)&&!many(s,swap.to)&&span(swap.t,0,3.8));
  valid(s.seat?.unit==='main'&&s.seat.index!==swap.to||!swap.recall&&s.transfer?.to?.unit==='main');
 }
}

// Physical distance and lateral error are relative to the selected approach,
// even while the route computer is aiming for an intermediate waypoint.
export function landingCue(s,chart,goal){
 const v=s.main,dx=goal.x-v.x,dz=goal.z-v.z;
 const offset=dx*Math.cos(v.yaw)-dz*Math.sin(v.yaw),along=dz*Math.cos(v.yaw)+dx*Math.sin(v.yaw);
 const dist=Math.hypot(dx,dz),height=v.y-goal.y,aboveCarrier=chart.nested&&goal.id==='home';
 const bearing=wrap(Math.atan2(dx,dz)-v.yaw);
 const unsafeGear=v.gear<.94,sink=-v.vy,drift=Math.hypot(v.vx,v.vz);
 const aligned=!aboveCarrier||Math.abs(wrap(v.yaw-CARRIER.yaw))<.2;
 const safe=aboveCarrier?planar(v,CARRIER)<1.2:chart.canLand(v);
 const wind=windAt(v,s.time),k=!chart.isHome(v)&&v.y<650?s.weather*(.5+s.difficulty*.5):0;
 const glideslope=clamp(dist*.24-1,0,98);
 const state=!v.airborne?'down':v.lost?'lost':v.fuel<2?'fuel':dist>115?'route':height>40?'descent':
  !safe?'flat':!aligned?'align':unsafeGear?'gear':drift>=3.6?'drift':sink>=4.2?'sink':'green';
 return {state,dist,along,offset,bearing,height,glideslope,unsafeGear,aligned,sink,drift,
  error:height-glideslope,wind:[wind.x*k,wind.y*k,wind.z*k],speed:v.vx*Math.sin(v.yaw)+v.vz*Math.cos(v.yaw)};
}

export function createDropshipConsole({s,chart,q,deck,cargo,freight,signal,destination}){
 if(q.shape!=='drop'||!chart.air)return null;
 const v=s.main,d=s.cockpit??=fresh(s);
 verify(d,s,q);
 const pilot=()=>s.crew.find(m=>m.mount?.unit==='main'&&m.mount.index===0);
 const observer=()=>s.seat?.unit==='main'&&s.seat.index===1;
 const driver=()=>s.seat?.unit==='main'&&s.seat.index===0;
 const inSeat=()=>seat(s.seat)&&!s.transfer;
 const hot=()=>s.launch>0||s.checks>0||v.airborne;
 const visible=()=>d.active&&inSeat()&&s.camera==='cockpit';
 function close(){d.active=false;d.face='front';}
 function open(){
  if(!inSeat()||d.handover)return 'seat';
  s.camera='cockpit';d.active=true;d.face='front';d.page=observer()?'observer':'flight';d.cursor=0;
  return null;
 }
 function systems(){
  const raw=[d.bus&&v.fuel>0,!v.lost&&v.engine>6&&v.systems.port>6&&v.systems.starboard>6&&Math.min(d.rpmL,d.rpmR)>.98,
   v.door<.04&&!v.doorOpen,!s.crew.some(m=>!m.aboard)&&!d.handover,
   !cargo||!cargo.state.controlled&&(cargo.state.locked||s.detached||!cargo.present),
   d.instruments&&d.radio&&v.systems.sensors>0];
  const count=s.checks?(1-s.checks/2.6)*6:s.checked||s.launch||v.airborne?6:0;
  return START_STAGES.map((id,i)=>({id,ok:raw[i],done:i<count&&raw[i],testing:!!s.checks&&i<=count&&count<i+1}));
 }
 function ready(auto){
  if(freight.unready)return freight.unready;
  if(d.handover)return 'relay';
  if(!d.instruments||!d.radio||auto&&!v.systems.sensors)return 'uplink';
  if(!d.manualStart)return null;
  if(!d.bus||!d.port||!d.starboard)return 'startPower';
  if(v.systems.port<=6||v.systems.starboard<=6)return 'engineFault';
  if(Math.min(d.rpmL,d.rpmR)<.981)return 'spooling';
  return null;
 }
 function stamp(id,key){
  d.tapped=key;d.last=id;d.since=s.time;d.arm=1;
 }
 function circuit(id){
  if(hot()||!driver()||v.lost||d.handover)return 'groundOnly';
  if(id==='manualStart'){
   d.manualStart=!d.manualStart;
   d.bus=d.port=d.starboard=false;d.rpmL=d.rpmR=0;d.powerTest=0;d.instruments=d.radio=true;
  }else if(!d.manualStart)return 'autoStart';
  else if(id==='bus'){
   d.bus=!d.bus;if(!d.bus)d.port=d.starboard=false;
  }else{
   if(!d.bus)return 'startPower';
   if(!v.fuel||v.engine<=6)return 'power';
   if(id==='both'||id==='port'){if(!d.port&&v.systems.port<=6)return 'engineFault';}
   if(id==='both'||id==='starboard'){if(!d.starboard&&v.systems.starboard<=6)return 'engineFault';}
   if(id==='both')d.port=d.starboard=!(d.port&&d.starboard);else d[id]=!d[id];
  }
  s.checked=false;return null;
 }
 function handover(){
  if(freight.unready)return freight.unready;
  const current=pilot();
  if(d.handover||s.transfer||s.seat?.unit!=='main'||s.launch||s.checks||s.order==='rally'&&s.crew.some(c=>!c.aboard)||v.lost)return 'busy';
  if(v.airborne&&(!s.path||v.helm!=='auto')||!v.airborne&&!nearStop(v))return 'relayAuto';
  if(current){
   let i=freeRiderSeat(q,s,'main');
   if(i<1&&!s.crew.some(m=>m.dest))i=q.seats.findLastIndex((seat,j)=>j>0&&s.seat.index!==j&&!many(s,j));
   if(i<1)return 'capacity';
   d.handover={id:current.id,from:0,to:i,t:0,recall:true};
  }else{
   const nextPilot=s.crew.find(m=>m.mount?.unit==='main'&&m.mount.index>1&&!m.down&&m.hp>0&&!m.dest);
   if(!nextPilot)return 'noPilot';
   if(driver()){
    if(many(s,1))return 'taken';
    const why=deck.enter('seat','main',1);if(why)return why;
   }else if(many(s,0))return 'taken';
   d.handover={id:nextPilot.id,from:nextPilot.mount.index,to:0,t:0,recall:false};
  }
  close();signal('relayBegin');return null;
 }
 function advanceCrew(dt){
  const swap=d.handover;
  if(!swap||s.transfer)return;
  const who=s.crew.find(m=>m.id===swap.id);
  if(!who?.mount||who.mount.index!==swap.from||who.mount.unit!=='main'||many(s,swap.to)||s.seat?.index===swap.to||v.lost){
   d.handover=null;signal('relayAbort');return;
  }
  swap.t+=dt;
  if(swap.t>=3.65){
   who.mount.index=swap.to;d.handover=null;
   if(swap.recall){
    const why=deck.enter('seat','main',0);
    if(why)signal(why);else signal('relayBack');
   }else signal('relayReady',{name:who.name});
  }
 }
 function riderSeat(m){
  const swap=d.handover;if(!swap||swap.id!==m.id)return null;
  const rows=deck.cabs.main.seats,a=rows[swap.from],b=rows[swap.to];
  const t=clamp(swap.t/3.65,0,1),k=t*t*(3-2*t);
  return {x:a.x+(b.x-a.x)*k-.28*Math.sin(Math.PI*k),y:a.y+(b.y-a.y)*k+.22*Math.sin(Math.PI*k),
   z:a.z+(b.z-a.z)*k,yaw:a.yaw+(b.yaw-a.yaw)*k,standing:Math.sin(Math.PI*k)};
 }
 function choose(id,wheel){
  if(['flight','power','more','observer'].includes(id)){
   d.page=id==='more'&&observer()?'cargo':id;d.cursor=0;d.face='front';return null;
  }
  if(['manualStart','bus','port','starboard','both'].includes(id))return circuit(id);
  switch(id){
   case 'height':
    if(!driver()||!v.airborne||v.lost||!v.fuel||v.helm==='auto')return 'manual';
    d.height=d.height===null?v.y:null;return null;
   case 'wing':
    if(!driver()||v.lost||s.launch||s.checks)return 'busy';
    if(v.systems.port<=6||v.systems.starboard<=6)return 'engineFault';
    if(!v.airborne||chart.isHome(v))return 'manual';
    if(v.speed>36&&d.wing==='cruise')return 'slowWing';
    d.wing=next(['auto','cruise','hover'],d.wing);return null;
   case 'night':d.night=!d.night;return null;
   case 'instruments':case 'radio':
    if(id==='instruments'&&hot())return 'groundOnly';
    if(id==='radio'&&s.checks)return 'busy';
    d[id]=!d[id];if(!hot())s.checked=false;return null;
   case 'test':if(v.airborne||s.launch)return 'groundOnly';d.powerTest=1.6;return null;
   case 'range':d.range=(d.range+1)%RADAR_SCALES.length;return null;
   case 'display':d.display=next(['radar','bay','systems'],d.display);return null;
   case 'handling':
    if(hot())return 'groundOnly';
    d.profile=next(FLIGHT_PROFILES,d.profile);return null;
   case 'weather':d.display='systems';d.face='radar';return null;
   case 'suspension':return wheel('brake');
   case 'watch':d.night=!d.night;return null;
   case 'relief':return handover();
   case 'hatch':return wheel('door');
   case 'secure':if(!cargo)return 'away';return wheel('cargoStep','cycle');
   case 'home':return wheel('return');
   case 'evac':case 'rally':case 'hold':case 'cover':return wheel('order',id);
   case 'targets':return wheel('exercise');
   case 'go':case 'launch':case 'gear':case 'helm':case 'check':case 'lights':case 'destination':case 'scan':case 'cargo':case 'service':case 'reload':
    return wheel(id);
  }
  return 'unknown';
 }
 function dispatch(arg,wheel){
  if(arg==='close'){close();return null;}
  if(arg==='open'||arg==='toggle')return arg==='toggle'&&visible()?(close(),null):open();
  if(arg==='relief')return handover();
  if(!visible()||d.handover)return 'seat';
  if(arg?.face){
   if(!FLIGHT_FACES.includes(arg.face))return 'unknown';
   d.face=d.face===arg.face?'front':arg.face;return null;
  }
  if(arg==='less'||arg==='moreLight'){d.light=clamp(d.light+(arg==='less'?-.2:.2),.2,1);return null;}
  if(arg==='trimUp'||arg==='trimDown'){
   if(!driver())return 'driver';d.trim=clamp(d.trim+(arg==='trimUp'?1:-1),-4,4);return null;
  }
  if(arg==='range'||arg==='display')return choose(arg,wheel);
  if(Number.isInteger(arg?.cursor)){if(!span(arg.cursor,0,11))return 'unknown';d.cursor=arg.cursor;return null;}
  const index=arg==='press'?d.cursor:arg?.key;
  if(!Number.isInteger(index)||!span(index,0,11))return 'unknown';
  const id=FLIGHT_PAGES[d.page][index];d.cursor=index;d.face='front';
  const why=choose(id,wheel);
  if(!why)stamp(id,index);
  return why;
 }
 function update(dt,i,controlled){
  if(!inSeat()||s.camera!=='cockpit')close();
  advanceCrew(dt);
  const powered=!!(s.checks||s.launch||s.checked||v.airborne);
  if(!d.manualStart)d.bus=d.port=d.starboard=powered;
  for(const [tap,axis] of [['port','rpmL'],['starboard','rpmR']]){
   const active=d.bus&&d[tap]&&v.fuel>0&&v.systems[tap]>6&&!v.lost;
   d[axis]=step(d[axis],active?1:0,dt*(d.manualStart?.68:1.75));
  }
  if(d.manualStart&&!v.airborne&&!s.launch&&(d.rpmL||d.rpmR)){
   v.fuel=Math.max(0,v.fuel-dt*.017*(d.rpmL+d.rpmR));
  }
  d.arm=Math.max(0,d.arm-dt*3.1);d.powerTest=Math.max(0,d.powerTest-dt);
  const cruise=v.airborne&&!chart.isHome(v);
  if(!cruise){d.wing='auto';d.height=null;}
  if(v.helm==='auto'||v.lost||!v.fuel||Math.abs(i.vertical||0)>.04&&controlled)d.height=null;
  if(d.wing==='hover'&&v.speed>42)d.wing='auto';
  const goal=!cruise?0:d.wing==='hover'?0:d.wing==='cruise'?1:v.flaps;
  d.wingPosition=step(d.wingPosition,goal,dt*.63);
  const move=controlled&&v.helm!=='auto';
  const k=1-Math.exp(-dt*8);
  d.stick+=(safe(move?i.forward:v.pitch*2)-d.stick)*k;
  d.turn+=(safe(move?i.side:v.turn)-d.turn)*k;
  d.pedal+=(safe(move?i.lateral:v.roll)-d.pedal)*k;
  d.thrust+=(clamp(v.on?.18+v.burn*1.3:Math.max(d.rpmL,d.rpmR)*.14,0,1)-d.thrust)*k;
 }
 function read(){
  const goal=destination(),cue=landingCue(s,chart,goal);
  return {modes:FLIGHT_PAGES[d.page],state:d,cue,check:systems(),pilot:pilot()?.name??null,helm:v.helm,
   delegated:!!pilot(),observer:observer(),frequency:RADAR_SCALES[d.range]};
 }
 return {state:d,dispatch,update,read,ready,close,riderSeat,handover,
  get pilot(){return pilot();},get active(){return visible();},get available(){return inSeat();},
  get busy(){return !!d.handover;},get atRear(){return observer();}};
}
