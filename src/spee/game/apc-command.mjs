// M577 command station. There is only one roster, with the same seats, bodies,
// sensors, exercises and targets as the rest of the free patrol.
import {armProfile} from '../core/armory.mjs';
import {M577} from '../core/motor-pool.mjs';
import {at,distance,planar,windAt,clamp,wrap} from './patrol-chart.mjs';
import {ORDERS,seated} from './patrol-crew.mjs';
import {clearLine} from './site.mjs';
import {inHull} from './patrol-surface.mjs';
import {patrolGround} from './apc-route.mjs';

export const POST_PAGES=Object.freeze(['bio','map','systems','log']);
export const POSTS_RANGE=70;
const rifle=armProfile('m41a_pulse_rifle'),capacity=rifle.magCapacity;
const band=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
const point=p=>p&&['x','y','z'].every(k=>band(p[k],-1e5,1e5));
const xyz=p=>({x:p.x,y:p.y,z:p.z});
const magazine=()=>({rounds:capacity,reserve:2*capacity,reloading:0});
const channel=(m,surface)=>({id:m.id,...(surface?{}:magazine()),exertion:0,last:null,online:null,pending:null});
const newPost=(s,surface)=>({version:1,selected:null,focus:false,mark:null,page:'bio',order:'sweep',history:[],sample:-1,
 channels:s.crew.map(m=>channel(m,surface))});
const notes=['ack','nack','arrived','lost','restored','contact','reload','empty','serviced','cancelled'];
function validate(s,p,surface){
 const bad=()=>{throw Error('Invalid APC command station');};
 const who=id=>id===null||s.crew.some(m=>m.id===id);
 if(p?.version!==1||!who(p.selected)||typeof p.focus!=='boolean'||p.focus&&p.selected===null||
   !POST_PAGES.includes(p.page)||!ORDERS.includes(p.order)||!band(p.sample,-1,s.time)||p.mark!==null&&!point(p.mark)||
   !Array.isArray(p.channels)||p.channels.length!==s.crew.length||!Array.isArray(p.history)||p.history.length>24)bad();
 for(const h of p.history)if(!who(h?.id)||!notes.includes(h?.kind)||!band(h.t,0,s.time)||h.order!==null&&!ORDERS.includes(h.order))bad();
 for(const [i,m] of s.crew.entries()){
  const c=p.channels[i],d=m.dest,feed=surface?m.rifle:c;
  if(surface&&('rounds' in (c??{})||'reserve' in (c??{})||'reloading' in (c??{})))bad();
  if(c?.id!==m.id||!Number.isInteger(feed.rounds)||!band(feed.rounds,0,capacity)||!Number.isInteger(feed.reserve)||!band(feed.reserve,0,capacity*2)||
    !band(feed.reloading,0,3)||!band(c.exertion,0,1)||![null,true,false].includes(c.online)||c.pending!==null&&!ORDERS.includes(c.pending)||
    c.last!==null&&(!point(c.last)||!band(c.last.t,0,s.time)))bad();
  // Surface paths and gear have already been checked by planet-team-state.
  if(!surface&&d&&(!point(d)||!['main','apc'].includes(d.unit)||!s[d.unit]||d.deploy!==undefined&&d.deploy!==m.mount?.unit||
    d.turns!==undefined&&(!Array.isArray(d.turns)||d.turns.length>48||!d.turns.every(point))||d.watch&&!point(d.watch)||
    d.slot&&(!band(d.slot.x,-12,12)||!band(d.slot.z,-12,12))))bad();
 }
}

export function createCommandPost({s,chart,field,deck,spec,role,emit,surface=false}){
 const unit=s.apc?'apc':'main',v=s[unit],q=spec(unit);
 if(q.shape!=='apc'||!q.seats.some(o=>o.role==='commander'))return null;
 const p=s.commandPost??=newPost(s,surface);
 validate(s,p,surface);
 const active=()=>seated(s.seat,unit)&&!s.transfer&&role()==='commander';
 const bodies=[[v,q],...(s.apc?[[s.main,spec('main')]]:[])];
 const ground=patrolGround(chart,bodies);
 const card=m=>p.channels[s.crew.indexOf(m)];
 const disrupted=a=>!!field?.instrumentRig.disrupted(a);
 const note=(kind,id,order=null,reason='')=>{
  p.history.push({kind,id,t:s.time,order,reason});if(p.history.length>24)p.history.shift();
 };

 // Local intercom remains usable when the exterior radio is jammed. Once a
 // channel drops, keep only the timestamped last report, never a live marker.
 function link(m){
  const offline=cause=>({online:false,strength:0,video:false,cause});
  if(v.lost||!v.hp)return offline('lost');
  if(m.down||m.hp<=0)return offline('down');
  if(seated(m.mount,unit))return {online:true,strength:1,video:false,cause:m.mount.index===0?'driver':'intercom'};
  if(m.hidden||m.offstage)return offline('range');
  const src=m.aboard?s[m.mount.unit]:m;
  if(disrupted(v)||disrupted(src))return offline('jammer');
  const d=distance(src,v),blocked=!clearLine(chart.site,src,v,{y0:src.y+1.8,y1:v.y+1.65});
  const sensors=v.systems.sensors;
  const penalties={range:Math.max(0,d-35)/220,shadow:blocked?.31:0,weather:Math.max(0,s.weather-.7)*.36,
   sensors:(1-sensors/100)*.54+(sensors<25?.22:0)+(1-v.systems.hull/100)*.15};
  const strength=sensors<4?0:clamp(1-Object.values(penalties).reduce((a,b)=>a+b,0),0,1);
  const cause=Object.keys(penalties).reduce((a,b)=>penalties[a]>penalties[b]?a:b);
  if(strength<.12)return offline(cause);
  const video=!m.aboard&&strength>=.23;
  return {online:true,video,strength,cause:m.aboard?'transport':strength<.72?cause:'clear'};
 }
 function report(m,i){
  const radio=link(m),c=p.channels[i];
  const base={i,id:m.id,name:m.name,radio,selected:p.selected===m.id};
  if(!radio.online)return {...base,last:c.last&&{...c.last}};
  const src=m.aboard?s[m.mount.unit]:m,synthetic=m.id==='alden3';
  const feed=surface?m.rifle:c;
  const effort=c.exertion,trauma=1-m.hp/m.max;
  return {...base,...xyz(src),yaw:m.yaw,range:distance(src,v),aboard:m.mount?.unit??null,hp:m.hp,order:m.order,
   moving:m.moving,firing:m.firing>0,synthetic,
   pulse:synthetic?null:Math.round(68+3*i+effort*75+trauma*32),
   breathing:synthetic?null:Math.round(13+effort*23+trauma*9),
   dest:m.dest?xyz(m.dest):null,watch:m.dest?.watch?xyz(m.dest.watch):null,
   weapon:rifle.id,rounds:feed.rounds,reserve:feed.reserve,reloading:feed.reloading};
 }
 // Terrain and vehicles occlude sight lines. The APC receiver itself is not
 // an obstacle when one of its own sensors is the source.
 function sight(a,b,height,eye){
  if(!clearLine(chart.site,a,b,{y0:a.y+eye,y1:b.y+height}))return false;
  const n=Math.max(1,Math.ceil(planar(a,b)));
  if(surface)for(let j=1;j<n;j++){
   const t=j/n;
   if(chart.ground(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)>a.y+eye+(b.y+height-a.y-eye)*t)return false;
  }
  for(const [body,shape] of bodies)if(a!==body&&planar(a,body)<n+shape.size[2]){
   for(let j=1;j<n;j++){
    const t=j/n,loc={x:a.x+(b.x-a.x)*t,y:a.y+eye+(b.y+height-a.y-eye)*t,z:a.z+(b.z-a.z)*t};
    if(inHull(loc,body,shape,0))return false;
   }
  }
  return true;
 }
 function contacts(crew){
  const out=[],sensor=v.systems.sensors>=4&&!disrupted(v)&&!v.lost;
  const range=75+v.systems.sensors*.6;
  function detect(o,kind,height){
   if(o.hp<=0)return;
   let by=sensor&&distance(o,v)<range&&sight(v,o,height,2)?unit:null;
   if(!by){
    const source=crew.find(m=>m.radio.online&&!m.aboard&&distance(o,m)<36&&
     Math.abs(wrap(Math.atan2(o.x-m.x,o.z-m.z)-m.yaw))<.86&&sight(m,o,height,1.7));
    by=source?.id;
   }
   if(by)out.push({id:o.id,...xyz(o),kind,by,range:distance(v,o)});
  }
  for(const e of field?.enemies??[]){
   if(e.range)detect(e,'plate',1.1);
   else if(surface&&!e.gone&&!e.surrendered&&!e.hidden)detect(e,'contact',e.crouch?.65:1.1);
  }
  if(s.drill)for(const d of s.drones)detect(d,'drone',0);
  return out.sort((a,b)=>a.range-b.range);
 }
 function read(){
  const crew=s.crew.map(report),target=chart.byId(s.waypoint),wind=windAt(v,s.time);
  return {unit,time:s.time,selected:p.selected,focus:p.focus,index:crew.findIndex(m=>m.selected),
   page:p.page,order:p.order,mark:p.mark&&xyz(p.mark),crew,history:p.history.slice(),contacts:contacts(crew),
   target:{...target,range:distance(v,target)},world:s.world,weather:s.weather,wind:Math.hypot(wind.x,wind.z)*s.weather,
   environment:chart.env,drill:s.drill,found:s.surveyed.length,probes:chart.probes.length,
   vehicle:{...xyz(v),yaw:v.yaw,hp:v.hp,max:q===M577?300:q.hull,speed:v.speed,on:v.on,wet:v.wet,lost:v.lost,lights:v.lights,
    door:v.door,doorOpen:v.doorOpen,fuel:v.fuel,tank:q.tank,heat:v.heat,jam:v.jam,rounds:v.rounds,belts:v.belts,reload:v.reload,
    kits:v.kits,wheels:[...v.wheels],systems:{...v.systems},jammed:disrupted(v),
    freight:s.shipments.filter(a=>a.location===unit).length,guests:s.evacuees.filter(a=>a.mount?.unit===unit).length}};
 }

 function issue(kind,target=unit){
  if(!active()||!spec(target))return 'seat';
  if(!ORDERS.includes(kind))return 'unknown';
  const wanted=s.crew.filter(m=>p.selected===null||p.selected===m.id),ids=new Set();
  for(const m of wanted){
   const r=link(m);
   if(r.online&&m.mount?.index!==0)ids.add(m.id);else note('nack',m.id,kind,r.cause);
  }
  if(!ids.size)return wanted.some(m=>m.mount?.index===0)?'driver':wanted.length?'noLink':'crew';
  const marked=(kind==='sweep'||kind==='cover')&&p.mark;
  if(marked&&(planar(v,marked)>POSTS_RANGE||!ground.free(marked))){
   note('nack',p.selected,kind,'blocked');return 'blocked';
  }
  function route(m,j,from,fallback){
   const n=s.crew.indexOf(m),side=(j-(ids.size-1)*.5)*1.6;
   let to=fallback,watch=null,slot=null;
   if(kind==='follow'){
    slot={x:3.64*(n%2?1:-1),z:-2.3-Math.floor(n/2)*2.5};
    to=at(v,slot.x,0,slot.z);
   }else if(kind==='sweep'&&marked){
    to=at({...marked,yaw:Math.atan2(marked.x-v.x,marked.z-v.z)},side,0,0);
   }else if(kind==='cover'){
    watch=marked||at(v,0,0,23);
    if(!m.aboard)to=from;
   }else if(kind==='evac')to=at(v,-4.5,0,-1.7-n*1.35);
   const goal=ground.locate(to.x,to.z);
   const turns=kind==='hold'?[]:ground.route(from,goal);
   if(!turns)return null;
   return {...goal,turns,...(watch?{watch:xyz(watch)}:{}),...(slot?{slot}:{})};
  }
  const why=deck.order(kind,target,{ids,route});
  if(why){note('nack',p.selected,kind,why);return why;}
  for(const m of wanted)if(ids.has(m.id)){
   note('ack',m.id,kind);
   const c=card(m);c.pending=m.dest&&kind!=='hold'?kind:null;
  }
  if(marked)p.mark=null;
  p.order=kind==='rally'?'sweep':'rally';
  return null;
 }
 function dispatch(a){
  if(!active())return 'seat';
  switch(a?.op){
   case 'select':
    if(a.id!==null&&!s.crew.some(m=>m.id===a.id))return 'crew';
    p.selected=a.id;if(a.id===null)p.focus=false;return null;
   case 'focus':
    if(!s.crew.length)return 'crew';
    p.selected??=s.crew.find(m=>link(m).video)?.id??s.crew[0].id;
    p.focus=!p.focus;if(p.focus)p.page='bio';return null;
   case 'page':
    if(!POST_PAGES.includes(a.page))return 'unknown';
    p.page=a.page;p.focus=false;return null;
   case 'order':
    if(!ORDERS.includes(a.order))return 'unknown';
    p.order=a.order;return null;
   case 'clear':p.mark=null;return null;
   case 'mark':{
    if(!Number.isFinite(a.x)||!Number.isFinite(a.z)||planar(v,a)>POSTS_RANGE){
     note('nack',p.selected,null,'range');return 'blocked';
    }
    const goal=ground.locate(a.x,a.z);
    if(!ground.free(goal)){note('nack',p.selected,null,'blocked');return 'blocked';}
    p.mark=goal;if(p.order!=='cover')p.order='sweep';return null;
   }
   default:return 'unknown';
  }
 }
 function update(dt){
  const sample=s.time-p.sample>=.19;
  if(sample)p.sample=s.time;
  for(const [i,m] of s.crew.entries()){
   const c=p.channels[i];
   const level=clamp(m.moving/5.6+(m.firing>0?.36:0)+(m.aboard?v.stress*.32:0),0,1);
   c.exertion+=(level-c.exertion)*Math.min(1,dt*(level>c.exertion?1.32:.29));
   if(!surface&&c.reloading>0&&m.hp>0&&!m.down){
    c.reloading=Math.max(0,c.reloading-dt);
    if(!c.reloading){const count=Math.min(capacity-c.rounds,c.reserve);c.rounds+=count;c.reserve-=count;}
   }
   if(!sample||!active()&&c.online===null&&!c.pending)continue;
   const r=link(m);
   if(r.online!==c.online&&c.online!==null)note(r.online?'restored':'lost',m.id,null,r.cause);
   c.online=r.online;
   if(!r.online)continue;
   if(!m.aboard)c.last={...xyz(m),t:s.time};else c.last=null;
   if(!c.pending)continue;
   if(c.pending==='rally'&&m.aboard&&!m.dest||c.pending===m.order&&!m.aboard&&m.dest&&!m.dest.turns?.length&&planar(m,m.dest)<.55){
    note('arrived',m.id,c.pending);c.pending=null;
   }else if(c.pending!==m.order){note('cancelled',m.id,c.pending);c.pending=null;}
  }
 }
 function engage(m,d){
  if(m.id===s.freight?.task?.agent?.id||m.down||m.aboard||m.hp<=0||m.firing>0||d.hp<=0||!['sweep','cover'].includes(m.order))return;
  const c=card(m),distant=planar(m,d),yaw=Math.atan2(d.x-m.x,d.z-m.z),cover=m.order==='cover';
  if(!c.rounds||c.reloading||distant>(cover?32:23)||cover&&Math.abs(wrap(yaw-m.yaw))>1.18||!sight(m,d,0,1.42))return;
  m.firing=.85;m.yaw=yaw;c.rounds--;
  const copy=link(m).online;
  if(copy&&!p.history.some(h=>h.kind==='contact'&&h.id===m.id&&s.time-h.t<6))note('contact',m.id,m.order);
  const a=at(m,0,1.42,.54);
  emit('crewShot',{id:m.id,from:xyz(a),end:xyz(d),weapon:rifle.id,hit:true});
  if(!c.rounds){
   if(c.reserve)c.reloading=2.4;
   if(copy)note(c.reserve?'reload':'empty',m.id);
  }
  d.hp=Math.max(0,d.hp-9);if(!d.hp)s.exercises++;
 }
 function service(host){
  for(const m of s.crew)if(seated(m.mount,host)){
   const c=card(m);
   if(c.rounds+c.reserve===3*capacity)continue;
   Object.assign(c,magazine());note('serviced',m.id);
  }
 }
 return {get active(){return active();},unit,state:p,read,link,issue,dispatch,update,engage,service};
}
