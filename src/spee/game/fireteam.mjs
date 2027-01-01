// Squad behaviour for the 3D operation. The same actors walk, board, fight, work and take wounds.
// V176 remains the source of order semantics. Mission completion and inventory belong to the field.
import {TACTICAL_ORDERS,issueTacticalOrder} from '../core/squad.mjs';
import {scanMotionTracker} from '../core/field-gear.mjs';
import {hasPressure} from './bulkheads.mjs';
import {createSkills} from './fireteam-skills.mjs';
import {dutyKit} from './field-doctrine.mjs';
import {aimOf,gripOf,readWounds,strideOf} from './crew-injuries.mjs';
import {createCrewNerve,logicMember,onFoot} from './fireteam-nerve.mjs';
import {armTeam,readTeam,writeTeam,restock,RIFLE,MAG,LZ_SECONDS,BOARD_SECONDS} from './fireteam-state.mjs';

const PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),azimuth=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const ahead=(o,yaw,k)=>({x:o.x+Math.sin(yaw)*k,z:o.z+Math.cos(yaw)*k});
const inside=(a,b,yaw,cos=0)=>Math.cos(azimuth(a,b)-yaw)>=cos;
const fail=reason=>({ok:false,reason});
const copy=v=>v?structuredClone(v):null;
const scale=m=>m.stressState==='panicked'?.67:m.stressState==='shaken'?.82:1;
const pct=v=>Math.min(1,Math.max(0,v));
const doorSide=(d,sign,reach)=>d.axis==='x'?{x:d.x+sign*reach,z:d.z}:{x:d.x,z:d.z+sign*reach};
const face=(d,m)=>Math.sign(d.axis==='x'?m.x-d.x:m.z-d.z)||1;
const waiting=(m,d)=>onFoot(m)&&dist(m,d)<2.1;
const worker=q=>q&&(q.type==='weld_airlock'||q.type==='deploy_turret');
const chamber=(d,m)=>Math.abs(d.axis==='x'?m.x-d.x:m.z-d.z)<.62&&
 Math.abs(d.axis==='x'?m.z-d.z:m.x-d.x)<d.width/2+.24;

export function createFireteam(world,saved){
 const {mission,player,site,nav,floor,roster,mates,civilians,enemies,gun,emit,sees,walk,slide,shoot,
  makeNoise,jammed,weather,clock,command,joined,objective,objectiveIndex,pressured,seal,placement,
  sentryStock,deploy,active,carry,dragging}=world;
 if(world.perks.program&&(!dutyKit(mission)||site.planetary))world={...world,perks:{...world.perks,program:null}};
 armTeam(mates,roster,!!world.perks.program);
 let task=readTeam(world,saved);
 const radio=createCrewNerve(world,saved?.radio);
 const skills=createSkills(world,radio,saved?.skills);
 const drivers=new Map(),member=id=>mates.find(m=>m.id===id);
 const assigned=()=>task&&member(task.assigneeId);
 const doorOf=id=>site.doors.find(d=>d.id===id);
 const civilian=id=>civilians.find(c=>c.id===id);
 const alive=c=>c&&c.hp>0&&!c.safe;
 const pad=()=>task?.type==='hold_lz';
 const available=m=>onFoot(m)&&!m.well;

 const snapshot=()=>emit('checkpoint',{reason:'squad'});
 const progressEvent=(phase,reason)=>emit('tactical',{id:task?.assigneeId,order:task?.type,targetId:task?.targetId,phase,reason});
 function clear(){
  task=null;
  for(const m of mates){m.rear=null;m.welding=null;m.deploying=false;m.roleNow=null;}
 }
 function cancel(reason='cancel',save=true){
  if(!task)return false;
  progressEvent(reason==='done'?'done':'cancel',reason);clear();if(save)snapshot();return true;
 }
 function listDoors(){
  if(!mates.length)return [];
  const doors=[];
  for(const d of site.doors){
   if(dist(d,player)>18||d.welded)continue;
   const near=doorSide(d,face(d,player),.25);if(!sees(player,near,false))continue;
   const at=site.points.findIndex((q,i)=>q.doorId===d.id&&mission.objectives[i]?.type==='weld');
   const required=at>=0&&at===objectiveIndex(),blocked=d.sealed||d.pad||hasPressure(d)||d.motion?.hand||d.motion?.jammed||
    at>objectiveIndex()||!required&&(mission.archiveNoWeld||mission.archiveIsolated);
   const bearing=Math.cos(azimuth(player,d)-player.yaw);
   doors.push({id:d.id,distance:dist(player,d),priority:(required?10:0)+bearing+(blocked?-6:0)-dist(d,player)/24,blocked:!!blocked});
  }
  return doors.sort((a,b)=>b.priority-a.priority);
 }
 function listCivilians(){
  return civilians.filter(c=>alive(c)&&(c.rescued||objective()?.type==='escort')).map(c=>({
   id:c.id,index:c.look+1,distance:dist(player,c),follow:c.follow,hp:c.hp,rescued:!!c.rescued
  })).sort((a,b)=>a.distance-b.distance);
 }
 function plan(input){
  if(!input||!TACTICAL_ORDERS.includes(input.type))return fail('invalid');
  const {type}=input,all=type==='hold_lz';
  if(!active()||player.health<=0||player.down||player.choosing)return fail('busy');
  if(!mates.length)return fail('alone');
  if(player.vehicle||player.loader||player.carry||player.climb||player.latched||player.welding)return fail('busy');
  if(all&&!pressured())return fail('phase');
  const free=mates.filter(available),inTouch=free.filter(radio.reach);
  if(!free.length)return fail('down');
  if(!inTouch.length||all&&inTouch.length<free.length)return fail('radio');
  let targetId=null,position=null,goal=player;
  if(type==='weld_airlock'){
   const doors=listDoors(),q=input.targetId==null?doors[0]:doors.find(d=>d.id===input.targetId);
   if(!q||q.blocked)return fail(q?'locked':'door');
   targetId=q.id;goal=doorOf(q.id);
  }else if(type==='escort_civilian'){
   const eligible=listCivilians(),c=input.targetId==null?eligible[0]:eligible.find(c=>c.id===input.targetId);
   if(!c)return fail('civilian');
   targetId=c.id;goal=civilian(c.id);
  }else if(type==='deploy_turret'){
   if(!sentryStock().count)return fail('kits');
   if(!sentryStock().rounds)return fail('empty');
   const p=input.position;
   if(p!=null&&(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))return fail('blocked');
   const dest=p?{x:p[0],z:p[2]}:ahead(player,player.yaw,3.8);
   if(dist(player,dest)>12||dist(player,dest)<1.4||!nav.free(nav.cell(dest.x,dest.z)))return fail('blocked');
   const y=floor(dest.x,dest.z);if(p&&Math.abs(y-p[1])>.18)return fail('ground');
   const error=placement(player,dest.x,dest.z,player.yaw);
   if(error)return fail(error);
   position=[dest.x,y,dest.z];goal=dest;
  }
  let assigneeId=null;
  if(!all){
   const ranked=m=>(m.stressState==='panicked'?900:0)+(worker({type})?-m.work*5:0)+
    (type==='weld_airlock'&&m.welderFuel<=0?80:0)+(type==='cover_rear'&&m.trackerBattery<=0?70:0)+dist(m,goal);
   const m=input.assigneeId==null?[...inTouch].sort((a,b)=>ranked(a)-ranked(b))[0]:member(input.assigneeId);
   if(!m||!available(m))return fail('down');
   if(!radio.reach(m))return fail('radio');
   if(type==='weld_airlock'&&m.welderFuel<=0)return fail('fuel');
   if(type==='cover_rear'&&m.trackerBattery<=0&&m.torchBattery<=0)return fail('battery');
   assigneeId=m.id;
  }
  const decision=issueTacticalOrder({members:mates.map(logicMember)},{type,assigneeId,targetId,position});
  if(!decision.accepted)return fail(decision.reason);
  return {ok:true,...decision.squad.tacticalOrder};
 }
 function issue(input){
  const result=plan(input);
  if(!result.ok)return result;
  const {type,assigneeId,targetId,position}=result;
  if(task?.type===type&&task.assigneeId===assigneeId&&task.targetId===targetId&&
     (!position||dist({x:position[0],z:position[2]},destOf(task))<.08))return {...result,unchanged:true};
  clear();
  task={type,assigneeId,targetId,position:position?[...position]:null,yaw:player.yaw,phase:type==='cover_rear'?'rear':'move',
   progress:0,stall:0,elapsed:0,next:0};
  command('follow',null);for(const m of mates)m.busy=0;
  progressEvent('accepted');snapshot();return result;
 }

 function fire(m,range,allow,discipline=false){
  if(m.cool>0||m.reloading>0||!m.rounds||m.hitWait>.49)return false;
  const aim=m.unaided!==undefined&&!radio.leads(m)?m.unaided:m.aim;
  const accuracy=Math.min(.94,aim*scale(m)*aimOf(m.wounds)+(skills?.linked(m)?.08:0));
  const hit=shoot(m,range,m.id==='zielinski'?15:13,accuracy,m.id,allow);
  if(!hit){m.cool=.135;return false;}
  const barrage=skills?.trained(m,'gunner');
  m.rounds--;m.cool=barrage?.095:.16;m.firing=.12;m.burst++;
  const length=discipline?2:m.stressState==='panicked'?8:5;
  if(m.burst>=length){m.burst=0;m.cool=barrage?.38:discipline?.85:.75;}
  if(!m.rounds)emit('mateReload',{id:m.id,empty:!m.reserve});
  makeNoise(m.x,m.z,30,true);return true;
 }
 function tickMarine(m,dt){
  m.steadied=m.steadied<=dt+1e-7?0:m.steadied-dt;m.hitWait=Math.max(0,m.hitWait-dt);
  m.welding=null;m.deploying=false;m.roleNow=null;
  if(!onFoot(m))return;
  if(!m.rounds&&m.reserve>0&&!m.reloading)m.reloading=Math.min(4,2.4/(scale(m)*gripOf(m.wounds)));
  if(m.reloading>0){
   m.reloading=Math.max(0,m.reloading-dt);
   if(!m.reloading){const moved=Math.min(MAG-m.rounds,m.reserve);m.rounds+=moved;m.reserve-=moved;}
  }
 }
 function rearm(id,transfer=true){
  const m=member(id);
  if(!m||!onFoot(m)||!active()||player.down||player.vehicle||player.loader||player.carry||player.reloading>0||player.latched)return fail('busy');
  if(dist(m,player)>2.8||!sees(player,m,false))return fail('reach');
  const want=Math.min(MAG,2*MAG-m.reserve,gun.stock(RIFLE));
  if(!want)return fail(m.reserve===MAG*2?'full':'ammo');
  if(!transfer)return {ok:true,rounds:want};
  const moved=gun.takeReserve(RIFLE,want);m.reserve+=moved;
  snapshot();return {ok:true,rounds:moved};
 }
 const needsSupply=m=>onFoot(m)&&dist(m,site.exit)<6&&(m.rounds+m.reserve<MAG*3||m.welderFuel<99||
  m.torchBattery<90||m.trackerBattery<90||m.medic&&m.dressings<3);
 function resupply(){for(const m of mates)if(needsSupply(m))restock(m);}

 function rear(m,dt,manual){
  const yaw=player.yaw+PI,post=ahead(player,yaw,2.4);
  m.roleNow='rear';
  if(!manual){
   if(dist(m,post)>1.15)walk(m,'rear',post.x,post.z,dist(m,player)>6?5.4:3.8,dt);
   else m.moving=0;
   m.yaw=yaw;
  }
  const lamp=m.torchBattery>0,blocked=jammed(m),radar=m.trackerBattery>0&&!blocked;
  if(lamp)m.torchBattery=Math.max(0,m.torchBattery-.28*dt);
  if(radar)m.trackerBattery=Math.max(0,m.trackerBattery-.42*dt);
  const old=m.rear,share=radio.reach(m);
  m.rear={yaw,lamp,radar,blocked,share,range:old?.range??null,count:old?.count??0,
   check:Math.max(0,(old?.check??0)-dt),next:Math.max(0,(old?.next??0)-dt)};
  const q=m.rear;
  if(!radar||!share){q.count=0;q.range=null;q.check=0;}
  else if(!q.check){
   // M314 returns anonymous motion only. A walking civilian, Marine or hostile makes the same echo.
   const contacts=[];
   for(const a of [player,...enemies,...mates,...civilians]){
    if(a===m||a.hidden||a.safe||a.gone||a.aboard||a.extracted||(a.hp??a.health)<=0||
       !(a.trackerSpeed>0)||!inside(m,a,yaw))continue;
    contacts.push({id:a.id??'player',speed:a.trackerSpeed,position:[a.x,a.y??0,a.z]});
   }
   const env=weather(),scan=scanMotionTracker([m.x,m.y,m.z],contacts,{
    empInterference:pct(env?.empInterference??0),ambientNoise:pct(env?.ambientNoise??0)});
   q.count=scan.jammed?0:scan.contacts.length;q.range=scan.jammed?null:scan.nearestM;q.check=.18;
   if(q.count&&!q.next){q.next=Math.max(.65,(scan.pingIntervalMs??800)/1000);if(!site.airless)makeNoise(m.x,m.z,5.75);emit('rearPing',{id:m.id,range:q.range,n:q.count,interval:scan.pingIntervalMs});}
  }
  if(!manual)fire(m,lamp?26:14,e=>inside(m,e,yaw));
 }
 function workerCover(m,i,dt){
  const subject=assigned();if(!subject||!onFoot(subject))return false;
  const other=mates.filter(q=>q!==subject&&onFoot(q)),side=other.indexOf(m)%2?1:-1;
  const gate=doorOf(task.targetId),yaw=gate?azimuth(subject,gate):task.yaw;
  let post=ahead(ahead(subject,yaw,-2.1),yaw+side*PI/2,1.3);
  const c=nav.snap(post.x,post.z);if(c>=0)post=nav.center(c);
  m.roleNow='cover';
  if(dist(m,post)>1.1)walk(m,'backup'+i,post.x,post.z,4.4,dt);
  else{m.moving=0;if(!m.firing)m.yaw=yaw+side*2.15;}
  fire(m,27);return true;
 }
 function approach(m,dest,dt,speed=4.2){
  const before=dist(m,dest);
  walk(m,'work'+m.id,dest.x,dest.z,speed,dt);
  if(m.pace<.1&&before>.5&&!m.well)task.stall+=dt;
  else task.stall=0;
  if(task.stall>=9)cancel('blocked');
 }
 function consumeWelder(m,dt,door){
  if(!(m.welderFuel>0))return false;
  m.welderFuel=Math.max(0,m.welderFuel-dt*4);
  m.welding={id:door.id,at:[door.x,1.16+.38*Math.sin(clock()*3.8),door.z]};
  makeNoise(m.x,m.z,14);return true;
 }
 function weld(m,dt,manual){
  const d=doorOf(task.targetId);
  if(!d||d.welded||d.sealed||d.pad||hasPressure(d)||d.motion?.jammed){cancel(d?.welded?'done':'locked');return;}
  if(!m.welderFuel){cancel('fuel');return;}
  const sign=face(d,m),edge=doorSide(d,sign,.95),contact=doorSide(d,sign,.19);
  const lateral=d.axis==='x'?'z':'x',offset=Math.min(.64,d.width*.26);
  if(nav.free(nav.cell(edge.x-(lateral==='x'?offset:0),edge.z-(lateral==='z'?offset:0))))edge[lateral]-=offset;
  if(dist(m,edge)>.44||chamber(d,m)||!sees(m,contact,false)){
   task.phase='move';m.roleNow='move';
   if(!manual){approach(m,edge,dt);fire(m,9);}
   return;
  }
  m.moving=0;m.yaw=azimuth(m,d);m.roleNow='weld';task.phase='close';
  if(m.hitWait||m.reloading||player.welding?.id===d.id||d.motion?.hand)return;
  // Swept leaves must clear the corridor before the welder can be struck.
  d.welding=true;
  const occupied=[player,...mates,...enemies,...civilians].some(a=>a!==m&&!a.aboard&&!a.extracted&&!a.hidden&&!a.safe&&
   (a.health??a.hp)>0&&chamber(d,a));
  if(d.open>.05||occupied){task.stall+=dt;if(task.stall>10)cancel('blocked');return;}
  task.stall=0;task.phase='weld';
  consumeWelder(m,dt,d);
  task.progress+=dt*m.work*scale(m)*gripOf(m.wounds)*(skills?.trained(m,'tecker')?1.55:1)/3.6;
  if(task.progress>=1){progressEvent('done');clear();seal(d);snapshot();}
 }
 function destOf(q){return {x:q.position[0],z:q.position[2]};}
 function setTripod(m,dt,manual){
  if(!sentryStock().count){cancel('kits');return;}
  if(!sentryStock().rounds){cancel('empty');return;}
  const p=destOf(task),d=dist(m,p),post=ahead(p,d>.02?azimuth(p,m):task.yaw+PI,d<.76?1.09:.83);
  if(d>1.1||d<.76||!sees(m,p,false)){
   task.phase='move';m.roleNow='move';
   if(!manual){approach(m,post,dt);fire(m,9);}return;
  }
  m.moving=0;m.yaw=azimuth(m,p);m.roleNow='deploy';task.phase='deploy';
  if(m.hitWait||m.reloading)return;
  m.deploying=true;task.progress+=dt*Math.min(1.4,m.work)*scale(m)*gripOf(m.wounds)*(skills?.trained(m,'tecker')?1.55:1)/2.45;
  if(task.progress>=1){
   const reason=placement(m,p.x,p.z,task.yaw);
   if(reason){cancel(reason);return;}
   const yaw=task.yaw;progressEvent('done');clear();deploy(p.x,p.z,yaw,m.id);
  }
 }
 function group(){
  const c=civilian(task?.targetId);return !c?[]:c.rescued?[c]:civilians.filter(q=>!q.rescued);
 }
 function escort(m,dt,manual){
  let c=civilian(task.targetId);
  if(!alive(c)){
   const next=group().find(alive);
   if(!next){cancel(c?.safe?'done':'lost');return;}
   task.targetId=next.id;c=next;
  }
  m.roleNow='escort';
  if(!c.follow){
   if(dist(m,c)>1.7||!sees(m,c,false)){
    if(!manual){approach(m,c,dt,4.7);fire(m,18);}
    return;
   }
   joined(true);emit('joined');task.phase='escort';snapshot();
  }
  task.phase='escort';
  if(!manual){
   const d=dist(m,c);
   if(d>2.3||!sees(m,c,false))walk(m,'ward'+c.id,c.x,c.z,5.1,dt);
   else if(dist(m,site.exit)>2.3)walk(m,'exit',site.exit.x,site.exit.z,c.child?2.45:3.4,dt);
   else m.moving=0;
   fire(m,21);
  }
 }
 function follows(c,dt){
  if(task?.type!=='escort_civilian'||task.phase!=='escort'||!c.follow||!group().includes(c))return false;
  const m=assigned();if(!m||!onFoot(m))return false;
  const gap=dist(c,m),speed=c.child?2.35:3.25;
  // A straggler can catch the group. Nobody runs far ahead of their escort.
  if(gap>3.1&&dist(c,site.exit)<dist(m,site.exit))c.moving=0;
  else walk(c,'exit',site.exit.x,site.exit.z,speed*(gap>3?1.18:1),dt);
  return true;
 }
 function intercept(c){
  if(task?.type!=='escort_civilian'||task.phase!=='escort'||!group().includes(c))return null;
  const m=assigned();
  return m&&onFoot(m)&&dist(m,c)<=2.35&&sees(m,c,false)?m:null;
 }

 function zone(dt){
  const guard=mates.filter(onFoot);
  if(!guard.length){
   cancel(mates.some(m=>m.extracted)?'done':'down');return;
  }
  if(task.phase==='move'&&guard.some(m=>dist(m,site.exit)<6)){
   task.phase='hold';progressEvent('hold');snapshot();
  }
  if(task.phase==='hold'){
   task.elapsed=Math.min(LZ_SECONDS,task.elapsed+dt);task.progress=task.elapsed/LZ_SECONDS;
   if(task.elapsed>=LZ_SECONDS){task.phase='board';task.next=BOARD_SECONDS;progressEvent('land');snapshot();}
  }
  task.next=Math.max(0,task.next-dt);
 }
 const wounded=()=>mates.find(m=>m.down&&!m.safe&&m.id!==dragging());
 function perimeter(m,i,dt,manual){
  const board=task.phase==='board',guard=mates.filter(onFoot),at=site.exit;
  const yaw=task.yaw+PI*2*guard.indexOf(m)/guard.length;
  if(!manual&&wounded()&&carry(m,dt,true)){m.roleNow='rescue';return;}
  if(board&&dist(m,at)<1.95&&sees(m,at,false)&&!task.next&&(!wounded()||guard.length>1)){
   task.next=BOARD_SECONDS;m.extracted=true;m.moving=0;m.firing=0;drivers.delete(m.id);
   emit('squadBoard',{id:m.id});
   if(!mates.some(onFoot)){progressEvent('done');clear();}
   snapshot();return;
  }
  m.roleNow=board?'board':'sector';
  if(!manual){
   let post=board?at:ahead(at,yaw,3.8);
   const c=nav.snap(post.x,post.z);if(c>=0)post=nav.center(c);
   if(dist(post,m)>1.05)walk(m,'pad'+i,post.x,post.z,4.8,dt);
   else{m.moving=0;if(!m.firing)m.yaw=yaw;}
   fire(m,board?13:27,e=>dist(m,e)<5||inside(at,e,yaw,Math.cos(PI/guard.length+.12)),true);
  }
 }
 // A controller lease is local and ephemeral. It never manufactures a second actor or a second loadout.
 function take(id,seat){
  const m=member(id);
  if(!m||!available(m)||!active()||!Number.isInteger(seat)||seat<2||seat>4||
    drivers.has(id)||[...drivers.values()].some(d=>d.seat===seat))return false;
  drivers.set(id,{seat,expires:0});return true;
 }
 function release(seat){
  for(const [id,d] of drivers)if(d.seat===seat){drivers.delete(id);return true;}
  return false;
 }
 function drive(seat,input){
  const d=[...drivers.values()].find(d=>d.seat===seat);
  if(!d||!input||![input.forward??0,input.strafe??0,input.yaw].every(Number.isFinite))return false;
  Object.assign(d,{forward:Math.max(-1,Math.min(1,input.forward??0)),strafe:Math.max(-1,Math.min(1,input.strafe??0)),
   yaw:input.yaw,fire:input.fire===true,work:input.work===true,expires:clock()+.2});return true;
 }
 function control(m,dt,d){
  m.moving=0;m.roleNow='manual';
  if(d.expires<=clock())return;
  const n=Math.max(1,Math.hypot(d.forward,d.strafe)),a=d.yaw,s=Math.sin(a),c=Math.cos(a),x=m.x,z=m.z;
  m.yaw=a;
  if(!d.work){
   const stride=4.2*strideOf(m.wounds)*dt/n;
   slide(m,(s*d.forward+c*d.strafe)*stride,(c*d.forward-s*d.strafe)*stride);
   if(!site.zeroG)m.y=floor(m.x,m.z);
   m.pace=Math.hypot(m.x-x,m.z-z)/dt;m.moving=m.pace/4.2;
   if(d.fire)fire(m,32,e=>inside(m,e,a,.99));
  }
 }
 function before(dt){
  skills?.step(dt);radio.step(dt);
  for(const m of mates){
   tickMarine(m,dt);
   if(!onFoot(m))drivers.delete(m.id);
  }
  if(task){
   if(pad())zone(dt);
   else if(!onFoot(assigned()))cancel('down');
  }
 }
 function act(m,i,dt,order){
  const driver=drivers.get(m.id);if(driver)control(m,dt,driver);
  if(task){
   if(pad()){perimeter(m,i,dt,driver);return true;}
   if(m===assigned()){
    if(task.type==='cover_rear')rear(m,dt,driver);
    else if(!driver||driver.work&&driver.expires>clock()){
     if(task.type==='weld_airlock')weld(m,dt,driver);
     else if(task.type==='deploy_turret')setTripod(m,dt,driver);
     else if(task.type==='escort_civilian')escort(m,dt,driver);
    }
    return true;
   }
   if(worker(task)&&!driver)return workerCover(m,i,dt);
  }
  if(driver)return true;
  if(!m.busy)fire(m,order==='regroup'||order==='evacuate'?7:26);
  return false;
 }
 function hear(event){
  radio.hear(event);
  if(event.type==='mateDown'){
   drivers.delete(event.id);
   if(task?.assigneeId===event.id)cancel('down');
  }
  if(event.type==='door'&&event.welded&&task?.type==='weld_airlock'&&task.targetId===event.id)cancel('done');
  if(event.type==='done'&&task?.type==='escort_civilian'&&event.kind==='escort')cancel('done',false);
 }
 if(saved===undefined&&pressured())radio.say('extraction_countdown');
 return {
  skills,issue,plan,cancel,hear,before,act,intercept,follows,consumeWelder,take,drive,release,rearm,resupply,
  get needsSupply(){return mates.some(needsSupply);},
  get holding(){return pad()&&mates.some(onFoot);},
  get task(){return copy(task);},
  get possible(){return TACTICAL_ORDERS;},
  get doors(){return listDoors();},get civilians(){return listCivilians();},
  get stock(){return {...sentryStock(),reserve:gun.stock(RIFLE)};},
  get deployment(){return pad()?{seconds:Math.ceil(LZ_SECONDS-task.elapsed),landed:task.phase==='board',
   boarded:mates.filter(m=>m.extracted).length,total:mates.length}:null;},
  get pressured(){return pressured();},
  get shaken(){return mates.filter(m=>m.stressState!=='steady').length;},
  driver:id=>drivers.get(id)?.seat??null,
  connected:m=>onFoot(m)&&radio.reach(m),
  online:m=>onFoot(m)&&radio.online(m),
  assigned:m=>!!task&&(pad()||m===assigned())||drivers.has(m.id),
  welding:d=>task?.type==='weld_airlock'&&task.targetId===d.id&&
   ['close','weld'].includes(task.phase)&&waiting(assigned(),d),
  recall(next){
   cancel('recall',false);
   if(next==='regroup')for(const m of mates)radio.rally(m);
  },
  checkpoint(){
   const q=writeTeam(world,task,radio);
   if(skills?.present)q.skills=skills.checkpoint();
   return q;
  },
  outcome:()=>Object.fromEntries(mates.map(m=>[m.id,{stress:m.synthetic?0:m.nerve,health:m.hp,boarded:m.extracted,
   ...(m.wounds?{wounds:readWounds(m.wounds)}:{})}]))
 };
}

// The adaptive Stalker can spend its reroute decision on an actual vent or a side passage.
// No relocation until it physically reaches a grille. Other castes retain their normal swarm AI.
export function sentryRoute(e,t,{site,nav,player,clock,covered}){
 const at=p=>{const cell=nav.snap(p.x,p.z);return cell>=0?nav.center(cell):null;};
 const field=nav.paths(e.x,e.z),route=p=>field.distance(nav.snap(p.x,p.z),20/nav.step);
 const mouths=site.vents.map(at).filter(v=>v&&route(v)>=0&&route(v)*nav.step<15);
 mouths.sort((a,b)=>route(a)-route(b));
 const exits=site.vents.map(at).filter(v=>v&&dist(v,player)>7&&dist(v,player)<35&&!covered(v)&&dist(v,e)>5);
 if(mouths.length&&exits.length)return {goal:mouths[0],vent:true,until:clock+6,turret:t.id};
 const sides=[-1,1].map(s=>at(ahead(ahead(t,t.yaw,-1.7),t.yaw+PI/2,s*4.6))).filter(v=>v&&
  !covered(v)&&dist(e,v)>2&&route(v)>=0&&route(v)*nav.step<20);
 if(!sides.length)return null;
 return {goal:sides.sort((a,b)=>route(a)-route(b))[0],vent:false,until:clock+6,turret:t.id};
}
