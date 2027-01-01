// A single party of up to four Marines follows the crew from the patrol.
// It shares the field's medical stock, actual cargo doors, vehicle seats,
// mineral ledger and the same obstructions as the dismounted player.
import {at,planar,wrap} from './patrol-chart.mjs';
import {clearLine} from './site.mjs';
import {canPatch,fieldPatch,nearStop} from './patrol-motion.mjs';
import {aperture,compartments} from './patrol-surface.mjs';
import {attachLandingTeam,allocateSeats,returnLandingTeam,guestPlaces,CREW_ROUNDS} from './planet-team-state.mjs';
import {createSurfaceRoutes} from './planet-team-route.mjs';
import {createOverlandTrail} from './planet-trails.mjs';
import {SURVEY_RULES} from './planet-survey.mjs';
const ok={ok:true},deny=reason=>({ok:false,reason});
const orders={crewFollow:'follow',crewSweep:'sweep',crewCover:'cover',crewHold:'hold',
 crewRecall:'rally',crewAPC:'rally',crewRepair:'evac'};
const pose=v=>({x:v.x,y:v.y,z:v.z,yaw:v.yaw});
const roles={main:'ship',apc:'apc'};
const breathing=q=>q.cls!=='synthetic';

export function createSurfaceTeam({s,chart,field,motors,ship,apc,survey,options,restore,emit,airless}){
 const spec=u=>u==='main'?ship:u==='apc'?apc:null;
 attachLandingTeam(s,spec,options,restore,chart.R);
 if(!s.team)return null;
 const t=s.team,p=field.player,crew=s.crew,nav=createSurfaceRoutes(chart);
 const {domain}=chart,trail=createOverlandTrail(chart,nav);
 const signal=(action,m,extra={})=>emit({key:'surfaceCrew',action,...(m?{id:m.id}:{}),...extra});
 const byId=id=>crew.find(m=>m.id===id);
 const anchor=()=>s.role==='marine'?p:s.role==='apc'?s.apc:s.main;
 const present=u=>u==='main'||u==='apc'&&motors.present()&&!s.abandoned;
 const available=u=>present(u)&&!s[u].lost&&!domain.parked(s[u]);
 const atDoor=u=>{
  const q=motors.door(roles[u]);
  return {...q,y:chart.ground(q.x,q.z)};
 };
 const agent=m=>m.mount?s[m.mount.unit]:m;
 const reported=m=>m.mount?.unit??null;
 const occupied=(unit,index)=>[...t.reserved,...guestPlaces(s)].some(a=>a.unit===unit&&a.index===index)||
  crew.some(m=>[m.mount,m.order==='rally'?m.dest:null].some(a=>a?.unit===unit&&a.index===index))||
   t.work?.seat?.unit===unit&&t.work.seat.index===index;
 const riding=m=>m.mount?.unit==='apc';
 const usingAPC=m=>riding(m)||m.dest?.unit==='apc';
 const group=()=>crew.filter(m=>t.selected===null||t.selected===m.id);
 const gotMedicine=()=>p.medkits>0;
 const close=(a,b,r=2.24)=>planar(a,b)<=r&&Math.abs(a.y-b.y)<1.17&&clearLine(chart.site,a,b,{y0:a.y+1.24,y1:b.y+.71});
 function hurt(m,amount,source){
  if(m.down||amount<=0)return;
  m.hp=Math.max(0,m.hp-amount);m.down=m.hp===0;
  if(m.down){
   domain.release(m.dest);m.order='hold';m.dest=null;m.travel=m.aboard?'aboard':'down';m.moving=0;m.crossing=null;
   nav.clear(m);
  }
  signal(m.down?'down':'hurt',m,{source,hp:m.hp});
 }
 function onField(e){
  if(e.type!=='blast'||e.effect==='emp'||e.effect==='flash')return;
  for(const m of crew){
   if(m.aboard||m.down)continue;
   const d=Math.hypot(m.x-e.x,m.y+.94-e.y,m.z-e.z);
   if(d<e.radius*.85&&clearLine(chart.site,e,m,{y0:e.y,y1:m.y+.94}))
    hurt(m,Math.ceil(43*(1-d/e.radius)),'blast');
  }
 }
 function hasCrewInWay(){
  return crew.some(m=>!m.aboard||m.crossing||m.dest||m.mount?.unit==='apc'&&s.apc?.lost)||!!t.work||!!t.carry;
 }
 function locked(id){
  if(t.carry&&['board','leave','deploy','load','dropWeapon','fire','grenade','reload','cycle','pickup'].includes(id))return 'crewCarry';
  if(id==='abandon'&&(crew.some(usingAPC)||t.reserved.some(a=>a.unit==='apc')))return 'returnCrew';
  if((id==='deploy'||id==='load')&&crew.some(m=>m.crossing||m.dest&&usingAPC(m)))return 'crewTransfer';
  if(id==='turret'&&s.seat?.index===0&&occupied('apc',1))return 'crewSeat';
  if(id==='leave'&&s.seat&&crew.some(m=>m.crossing?.unit===s.seat.unit))return 'crewTransfer';
  if(id==='board'){
   const access=motors.access();
   if(access&&crew.some(m=>m.crossing?.unit===(access.kind==='apc'?'apc':'main')))return 'crewTransfer';
  }
  return null;
 }
 function stop(m){
  domain.release(m.dest);
  m.travel=m.down?'down':m.aboard?'aboard':'hold';m.order='hold';m.dest=null;m.aid=0;m.moving=0;nav.clear(m);
 }
 function nearWound(){
  if(s.role!=='marine'||!p.grounded||t.carry)return null;
  let best=null,delta=Infinity;
  for(const m of crew){
   if(m.aboard||m.crossing||!m.down&&m.hp>=m.max||!close(p,m))continue;
   const d=planar(p,m)+(m.down?0:3);
   if(d<delta){delta=d;best=m;}
  }
  return best;
 }
 function rider(){
  if(s.role!=='marine'||!p.grounded||t.carry||!available('apc')||!nearStop(s.apc)||motors.access()?.kind!=='apc')return null;
  if(crew.some(m=>m.crossing?.unit==='apc'))return null;
  const eligible=m=>m.down&&riding(m);
  return crew.find(m=>m.id===t.selected&&eligible(m))??crew.find(eligible)??null;
 }
 function context(){
  if(t.carry)return motors.access()?'crewStow':'crewLower';
  const casualty=nearWound();
  if(!casualty?.down){
   // A disabled carrier cannot be jettisoned with casualties inside.
   // Preserve the usual entry shortcut on a functioning APC.
   if(rider()&&(!s.apc.fuel||s.apc.engine<=6&&!s.apc.kits))return 'crewExtract';
   return null;
  }
  return gotMedicine()&&casualty.air>0?'crewAid':'crewCarry';
 }
 function medic(m){return crew.some(q=>q!==m&&q.cls==='medic'&&!q.down&&!q.aboard&&close(q,m,4));}
 function beginCare(id){
  if(s.role!=='marine')return deny('foot');
  if(!p.grounded||p.down||p.latched||p.reloading||field.handling)return deny('busy');
  const m=id==='crewExtract'?rider():byId(t.carry)??nearWound();
  if(!m)return deny('crewReach');
  let seat=null,duration=1.12;
  if(id==='crewLower'&&m.id===t.carry){lower();return ok;}
  if(id==='crewExtract')duration=1.65;
  else if(id==='crewStow'&&m.id===t.carry){
   const door=motors.access();
   if(!door)return deny('hatch');
   const u=door.kind==='ship'?'main':'apc';
   if(!available(u)||!nearStop(s[u]))return deny('halt');
   const index=allocateSeats(s,spec,u,[m])?.get(m);
   if(!index)return deny('crewFull');
   seat={unit:u,index};duration=1.65;
  }else if(id==='crewAid'&&!t.carry){
   if(!gotMedicine())return deny('crewKit');
   if(m.air<=0)return deny('crewAir');
   duration=medic(m)?1.21:2.33;
  }else if(id!=='crewCarry'||!m.down||t.carry)return deny('crewReach');
  stop(m);
  t.work={id:m.id,action:id,left:duration,seat};signal('care',m,{kind:id});return ok;
 }
 function lower(){
  const m=byId(t.carry);if(!m)return;
  t.carry=null;stop(m);signal('lower',m);
 }
 function cancel(){
  if(t.work){signal('cancelled',byId(t.work.id));t.work=null;}
 }
 function care(dt,interrupt){
  if(t.carry){
   const m=byId(t.carry),a=at(p,0,0,-.8),q=nav.at(a.x,a.z);
   Object.assign(m,nav.free(q)?q:pose(p),{yaw:p.yaw,moving:p.moving,travel:'carry'});
   if(!p.health||p.down||s.role!=='marine'||s.rescue){cancel();lower();}
  }
  const task=t.work;if(!task)return;
  const m=byId(task.id),seat=task.seat;
  const extracting=task.action==='crewExtract';
  if(interrupt||!p.grounded||p.down||s.role!=='marine'||(extracting?rider()!==m:m.aboard||!close(p,m))||
   task.action==='crewAid'&&(!gotMedicine()||m.air<=0)||
   seat&&(!nearStop(s[seat.unit])||motors.access()?.kind!==roles[seat.unit])){cancel();return;}
  task.left-=dt;if(task.left>1e-8)return;
  t.work=null;
  if(seat){
   t.carry=null;place(m,seat);signal('stowed',m,{unit:seat.unit,index:seat.index});
  }else if(extracting||task.action==='crewCarry'){
   if(extracting)Object.assign(m,pose(p),{mount:null,aboard:false});
   t.carry=m.id;m.travel='carry';signal(extracting?'extracted':'carry',m);
  }else{
   p.medkits--;m.hp=Math.min(m.max,m.hp+(medic(m)?58:35));m.down=false;stop(m);signal('treated',m,{hp:m.hp});
  }
 }
 function orderPlan(id){
  const order=orders[id],u=id==='crewAPC'||id==='crewRepair'?'apc':'main',rally=order==='rally';
  if(!order||!crew.length)return deny('crew');
  if(!available(u))return deny('crewDock');
  if(!nearStop(s[u]))return deny('halt');
  if(t.carry)return deny('crewCarry');
  let chosen=id==='crewRecall'&&!t.open?crew:group();
  if(order==='evac'){
   if(!canPatch(s.apc,apc))return deny('repair');
   chosen=chosen.filter(m=>m.cls==='technician'&&!m.down).slice(0,1);
   if(!chosen.length)return deny('crewTech');
  }
  if(order==='hold')return {ok:true,order,u,chosen};
  if(chosen.some(m=>m.crossing))return deny('crewTransfer');
  // A locked APC already counts as secured on board. Never let a member
  // materialise on the apron through the closed cargo platform.
  chosen=chosen.filter(m=>!m.down&&(!m.mount||present(m.mount.unit)));
  if(!chosen.length)return deny(group().some(m=>m.down)?'crewDown':'crewDock');
  if(chosen.some(m=>m.aboard&&domain.parked(agent(m))))return deny('crewDock');
  if(chosen.some(m=>m.aboard&&!nearStop(agent(m))))return deny('halt');
  const indices=rally?allocateSeats(s,spec,u,chosen):null;
  if(rally&&!indices)return deny('crewFull');
  return {ok:true,order,u,chosen,indices};
 }
 function formation(m,order){
  const b=anchor(),j=crew.indexOf(m),side=j%2===0?-1:1,rank=j>>1;
  if(order==='sweep')return at(b,side*(3.25+rank*3),0,(s.role==='ship'?15:7)+rank*4.2);
  if(order==='cover')return at(b,side*(s.role==='marine'?4:6.14),0,(rank?1:-1)*4.65);
  if(s.role==='ship')return at(b,side*(4.78+rank*1.52),0,8.5+rank*2.7);
  if(s.role==='apc')return at(b,side*(4.51+rank*1.32),0,-1.7-rank*2.7);
  return at(b,side*(1.55+rank*1.54),0,-1.86-rank*1.42);
 }
 function give(id){
  const r=orderPlan(id);if(!r.ok)return r;
  const {order,u,chosen,indices}=r;
  const plans=[];
  for(const m of chosen){
   if(order==='hold'||order==='rally'&&m.mount?.unit===u){plans.push([m,null]);continue;}
   const point=order==='rally'||order==='evac'?atDoor(u):formation(m,order);
   const target=nav.slot(point,order==='rally'?1:5);
   if(!target)return deny('blocked');
   plans.push([m,{...target,unit:u,repair:order==='evac',...(indices?{index:indices.get(m)}:{})}]);
  }
  for(const [m,dest] of plans){
   // A halt stops walkers at once. Finish the current hatch crossing
   // first, so a body never freezes in the lift or changes owner twice.
   if(m.crossing){m.crossing.halt=true;signal('order',m,{order:'hold',unit:u});continue;}
   stop(m);
   if(dest){m.dest=dest;m.order=order;m.travel='travel';}
   signal('order',m,{order:m.order,unit:u});
  }
  return ok;
 }
 function command(id){
  if(!crew.length)return deny('crew');
  if(id==='crewMenu'){t.open=!t.open;return ok;}
  if(id==='crewNext'){
   const i=crew.findIndex(m=>m.id===t.selected);t.selected=crew[i+1]?.id??null;return ok;
  }
  if(t.work)return deny('busy');
  if(['crewAid','crewCarry','crewStow','crewLower','crewExtract'].includes(id))return beginCare(id);
  return give(id);
 }
 function place(m,seat){
  if(!m.aboard)domain.release(m);
  m.crossing=null;m.mount={unit:seat.unit,index:seat.index};m.aboard=true;
  Object.assign(m,pose(s[seat.unit]));stop(m);
 }
 function crossing(m,u,out){
  if(s.transfer?.unit===u&&s.transfer.kind!=='seat'||crew.some(q=>q.crossing?.unit===u)||!present(u)||t.work?.seat?.unit===u||s.post?.active?.work?.unit===u||u==='apc'&&t.work?.action==='crewExtract')return;
  const carrier=s[u],specimen=spec(u);
  if(domain.parked(carrier)||!nearStop(carrier)||carrier.door<.87)return;
  const door=aperture(specimen),inside=at(carrier,door.x*.36,compartments(specimen).deck,door.z,Math.PI*.5);
  const a=atDoor(u),edge=nav.slot(a,2.1);
  if(!edge||crew.some(q=>q!==m&&!q.aboard&&planar(q,edge)<.55))return;
  const outside={...edge,yaw:wrap(carrier.yaw-Math.PI*.5)};
  if(out)Object.assign(m,inside);
  m.crossing={unit:u,out,t:0,from:out?pose(inside):pose(m),to:out?outside:pose(inside)};
  m.travel='crossing';m.moving=0;signal(out?'leaving':'boarding',m,{unit:u});
 }
 function moveThrough(m,dt){
  const c=m.crossing,v=s[c.unit];
  if(!present(c.unit)||!nearStop(v)||v.door<.7)return;
  c.t=Math.min(1,c.t+dt/(c.unit==='apc'?.86:1.28));
  const k=c.t*c.t*(3-2*c.t);
  for(const axis of ['x','y','z'])m[axis]=c.from[axis]+(c.to[axis]-c.from[axis])*k;
  m.yaw=wrap(v.yaw+(c.out?-1:1)*Math.PI*.5);m.moving=2.2;
  if(c.t<1)return;
  m.crossing=null;
  if(c.out){
   m.mount=null;m.aboard=false;m.travel=m.down?'down':'travel';m.moving=0;signal('outside',m);
   if(m.down||c.halt)stop(m);
  }else{
   const a=m.dest;
   place(m,a);signal('aboard',m,{unit:a.unit,index:a.index});
  }
 }
 function wantsDoor(m,u){
  if(m.crossing)return m.crossing.unit===u;
  if(m.mount)return m.mount.unit===u&&(!!m.dest||s[u].lost);
  return m.order==='rally'&&m.dest?.unit===u&&planar(m,atDoor(u))<3.36;
 }
 function prepare(dt){
  for(const u of ['main','apc']){
   if(!present(u))continue;
   const v=s[u];
   v.doorOpen=s.transfer?.unit===u&&s.transfer.kind!=='seat'||u==='apc'&&s.cabin?.hatch||crew.some(m=>wantsDoor(m,u))||t.work?.seat?.unit===u||s.post?.active?.work?.unit===u||u==='apc'&&t.work?.action==='crewExtract';
   if(u==='main')v.door=Math.min(1,Math.max(0,v.door+(v.doorOpen?1:-1)*1.35*dt));
  }
 }
 function controls(input){
  if(s.role==='apc'&&(s.apc.doorOpen||crew.some(m=>m.dest?.unit==='apc'&&m.order==='rally')))
   return {...input,forward:0,side:0,brake:true};
  if(!t.carry)return input;
  return {...input,forward:(input.forward??0)*.56,side:(input.side??0)*.56,sprint:false,jump:false,
   fire:false,secondary:false,reload:false,grenade:false,dropWeapon:false,care:false,heal:false};
 }
 function follow(m){
  const d=m.dest;
  if(m.order==='follow'){
   const point=nav.slot(formation(m,'follow'));
   if(point)trail.retarget(d,point);
   else return false;
  }
  if(m.order==='rally'||d.repair){
   if(!available(d.unit))return false;
   const q=atDoor(d.unit),point=nav.slot(q,1.18);
   if(!point)return false;
   trail.retarget(d,point);
  }
  return true;
 }
 function move(m,dt){
  m.moving=0;
  if(m.crossing){moveThrough(m,dt);return;}
  if(m.mount){
   Object.assign(m,pose(agent(m)));
   if(m.dest||agent(m).lost)crossing(m,m.mount.unit,true);
   return;
  }
  if(m.down||t.work?.id===m.id||m.id===t.carry)return;
  if(!m.dest)return;
  const was=m.travel;
  const speed=m.order==='rally'?5.72:m.order==='follow'&&planar(anchor(),m)>8?6.6:3.72;
  const dest=m.dest;
  if(!follow(m))m.travel='blocked';
  else if(m.order==='rally'&&planar(m,dest)<.81&&nearStop(s[dest.unit])){
   crossing(m,dest.unit,false);return;
  }else m.travel=trail.advance(m,dest,dt,s.time,speed);
  if(m.travel==='arrived'){
   const a=anchor();m.yaw=Math.atan2(m.x-a.x,m.z-a.z);
   if(dest.repair){
    m.aid+=dt;
    if(m.aid>=2.4){
     const result=fieldPatch(s.apc,apc);stop(m);signal(result?'repaired':'cancelled',m);return;
    }
   }
  }else m.aid=0;
  if(was!==m.travel&&['arrived','blocked'].includes(m.travel))signal(m.travel,m);
  if(domain.parked(m))return;
  if(m.order!=='rally'&&m.travel!=='blocked')nav.separate(m,crew,dt);
  if(m.order==='sweep'&&m.cool<=0){
   const count=survey.scout(m,m.cls==='scout'||m.cls==='leader'?14:9);
   if(count)signal('survey',m,{count});
   m.cool=.96;
  }
 }
 function breathe(m,dt){
  if(!airless||!breathing(m))return;
  const max=SURVEY_RULES.tank;
  if(m.mount?.unit==='main'||riding(m)&&motors.liftState.locked){
   m.air=Math.min(max,m.air+dt*26);return;
  }
  if(riding(m)&&s.survey.reserve>0&&!s.apc.lost){
   const amount=Math.min(dt*13,s.survey.reserve,max-m.air);
   m.air+=amount;s.survey.reserve-=amount;return;
  }
  const last=m.air;
  m.air=Math.max(0,m.air-dt*(m.moving>4?1.52:1));
  if(last>=90&&m.air<90)signal('lowAir',m);
  if(!m.air&&!m.down)hurt(m,dt*11,'air');
 }
 function step(dt,interrupt,before){
  if(before&&s.apc&&before-s.apc.hp>14){
   const amount=Math.ceil((before-s.apc.hp)*.21);
   for(const m of crew)if(riding(m))hurt(m,amount,'vehicle');
  }
  care(dt,interrupt);
  for(const m of crew){
   m.firing=Math.max(0,m.firing-dt);
   const r=m.rifle;
   if(!m.down&&r.reloading>0){
    r.reloading=Math.max(0,r.reloading-dt);
    if(!r.reloading){
     const n=Math.min(r.reserve,CREW_ROUNDS-r.rounds);
     r.rounds+=n;r.reserve-=n;
    }
   }
   m.cool=Math.max(0,m.cool-dt);breathe(m,dt);
   if(!s.rescue)move(m,dt);
  }
 }
 // The rescue crew uses the existing manifest, including passenger
 // reservations. Occupants of a locked APC are already aboard the ship.
 function medicalLift(apply=false){
  const people=crew.filter(m=>!m.aboard||m.crossing||riding(m)&&motors.present());
  if(!people.length)return true;
  const cabin={...s,seat:{unit:'main',index:0},transfer:null};
  const seats=allocateSeats(cabin,spec,'main',people);
  if(!seats)return false;
  if(apply)for(const m of people){
   const seat={unit:'main',index:seats.get(m)};
   if(m.crossing){
    domain.release(m.crossing.from);domain.release(m.crossing.to);
   }
   place(m,seat);signal('stowed',m,seat);
  }
  return true;
 }
 function read(){
  const wound=nearWound(),a=anchor();
  const members=crew.map(m=>{
   const b=agent(m);
   const delta=domain.shared(a,b)?{distance:planar(b,a),yaw:Math.atan2(b.x-a.x,b.z-a.z)}:domain.route(a,domain.where(b));
   return {id:m.id,name:m.name,cls:m.cls,down:m.down,hp:m.hp,air:airless&&breathing(m)?m.air:null,
    order:m.order,unit:reported(m),seat:m.mount?.index,travel:m.travel,selected:m.id===t.selected,rifle:{...m.rifle},
    distance:delta.distance,yaw:delta.localYaw??delta.yaw};
  });
  return {members,selected:t.selected,open:t.open,work:t.work,carry:t.carry,near:wound?.id??null,
   canAid:wound&&wound.air>0&&gotMedicine(),canCarry:!!wound?.down,extract:rider()?.id??null,
   aboard:crew.filter(m=>m.aboard).length,
   down:crew.filter(m=>m.down).length,unsecured:hasCrewInWay()};
 }
 return {step,onField,controls,prepare,command,read,context,cancel,locked,hurt,
  medicalLift,
  terrainChanged(){for(const m of crew)nav.clear(m);},
  emergency(){cancel();lower();},
  status(id){return orderPlan(id).reason;},
  get departure(){return crew.length?{crew:returnLandingTeam(s)}:{};},
  get busy(){return !!t.work;},get carrying(){return !!t.carry;},
  get launchIssue(){return hasCrewInWay()?'returnCrew':s.main.door>.01?'crewTransfer':null;}};
}
