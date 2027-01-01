// V226 GAL-05/06. A satellite group is a little rotating SI frame. Its
// identity, work and civilian schedule are independent of the Vesta's bay.
import {V,norm,unit,add,sub,mul,dot,bound,wrap,localDirection,attitude,overBody} from './orbital-mechanics.mjs';
import {formation,BERTH_TIME} from './carrier-route.mjs';
import {tickEquipment,strikeCraft} from './patrol-motion.mjs';
import {makeOrbitalSites,localOrbitPose,localReadout,facilityShells,samplePoint} from './orbital-sites.mjs';
import {rendezvous,axialMove,courseTiming} from './orbital-rendezvous.mjs';
import {orbitalRegister} from './orbital-ledger.mjs';
import {createFleetCalls} from './fleet-calls.mjs';
import {orbitalServices,taskDuration} from './orbital-services.mjs';
import {serviceLane,convoyAt,portSupply,rescueAt,trafficShips} from './orbital-convoys.mjs';
import {verifyVisitor,walkVisitor,corridorEye,openHatch} from './orbital-walk.mjs';

export const TRAFFIC_RADIUS=17400;
const ok=Object.freeze({ok:true}),fail=reason=>({ok:false,reason}),result=why=>why?fail(why):ok;
const fresh=()=>({version:1,id:null,phase:'idle',from:null,to:null,start:0,elapsed:0,back:false,walk:null,tow:null,channel:0});
const check=q=>{if(!q)throw Error('Invalid orbital traffic checkpoint');};
const busy=k=>k==='course'||taskDuration(k)>0;
const aboard=k=>k==='docked'||k==='walk';
const canFly=v=>!v.lost&&v.engine>=12&&v.hp>0;
const manual=k=>k==='manual'||k==='assist';
const alignAngle=(f,a)=>attitude(localDirection(f.axes,a));
const snap=(s,p)=>{s.r=p.r;s.v=p.v;};

export function createOrbitalTraffic({s,spec,atlas,log,signal,distress,getSystem,getBody,carrierDock,watch=null}){
 const g=s.traffic??=fresh(),book=orbitalRegister(log.book);
 const service=watch&&s.localOnly?createFleetCalls(watch,{s,g,signal}):null;
 if(!service)check(g.credited===undefined);
 let cache=null,route=null;
 function zone(){
  if(cache?.area.systemId===s.systemId&&cache.area.bodyId===s.bodyId&&(!cache.units||cache.rev===service.rev))return cache;
  const system=getSystem(),area=makeOrbitalSites(system,getBody());
  const lane=serviceLane(atlas,system),home=system.home.id;
  const supply=area.bodyId===home?()=>portSupply(lane,system.id,s.stamp):()=>null;
  cache={area,records:book.open(area,supply),lane,home,supply};
  if(service)cache=service.projected(cache);
  return cache;
 }
 const active=()=>zone().area.get(g.id);
 const frame=()=>localOrbitPose(zone().area,s.stamp,s.r,s.v);
 const pose=()=>overBody(getBody(),s.stamp,s.r,s.v,false);
 function notify(action){
  const q=active(),label=q?.code??'VESTA';
  const entry=log.record(s,'orbital',pose(),label+' · '+action);
  entry.contact={code:label,id:q?.id??'home',action};
  signal('traffic',{id:q?.id,action,code:label});
 }
 function finish(phase){
  g.phase=phase;g.elapsed=0;g.start=0;g.from=g.to=null;route=null;s.warp=0;s.rate=1;s.main.burn=0;
 }
 function end(mode){
  finish('idle');g.id=null;g.back=false;g.walk=null;s.mode=mode;
 }
 function deliver(success=true){
  if(g.tow===null)return;
  check(zone().records.deliver(g.tow,success));g.tow=null;
  notify(success?'delivered':'lost');
 }
 function recover(){
  if(g.phase==='idle')return;
  service?.cancel();deliver(false);end('distress');
 }
 function wait(kind){
  finish(kind);g.start=s.stamp;
  if(kind==='attach')s.main.gearDown=false;
  return null;
 }
 const civil=orbitalServices({s,spec,g,zone,active,notify,wait,finish});
 const jobs=service?service.services(civil,active,finish):civil;
 function quote(id){
  const {area,records}=zone();
  const from=g.id??'home';
  if(!area.get(id)&&id!=='home')return fail('address');
  if(id===from)return fail('here');
  if(!(s.mode==='station'||s.mode==='berth'||g.phase==='hold'))return fail('busy');
  if(g.tow!==null&&!['home','port'].includes(id))return fail('towBusy');
  if(!canFly(s.main))return fail('damage');
  const leg=plan(from,id,s.stamp+(s.mode==='berth'?BERTH_TIME:0));
  const fuel=spec.tank*leg.fuelRatio*(records.known('tuned')?.82:1);
  const reserve=id==='home'?0:Math.max(spec.tank*.042,s.mode==='berth'?spec.tank*.08-fuel:0);
  if(id==='rescue'){
   const call=rescueAt(area,s.stamp);
   const required=leg.stamp-s.stamp+leg.durationS+taskDuration('recoverPod')+(records.known(id)?0:taskDuration('scan'));
   if(records.lastRescue!==null&&records.lastRescue>=call.serial)return fail('completed');
   if(!call.active||call.seconds<required)return fail('windowClosed');
  }
  const why=s.main.fuel+1e-8<fuel+reserve?'fuel':null;
  return {ok:!why,reason:why,plan:leg,fuel,reserve};
 }
 function go(id){
  const p=quote(id);if(!p.ok)return p.reason;
  if(s.mode==='berth')return carrierDock(true,{contact:id}).reason??null;
  const q=p.plan;
  finish('course');
  route=q;g.start=s.stamp;g.from=q.from;g.to=id;g.id=id==='home'?q.from:id;
  g.back=false;
  s.mode='traffic';s.main.gearDown=false;s.brake=false;
  s.main.fuel=Math.max(0,s.main.fuel-p.fuel);
  signal('traffic',{id,action:'course'});
  return null;
 }
 function back(){
  if(g.phase==='idle')return 'busy';
  if(!canFly(s.main)){distress('crash');recover();return null;}
  if(g.phase==='walk'){const why=jobs.leave();if(why||g.walk)return why;}
  if(g.phase==='docked'){g.back=true;return wait('release');}
  if(busy(g.phase)){
   g.back=g.to!=='home';
   // An interrupted order to return never leaves a player on a slow clock.
   s.warp=0;return null;
  }
  return go('home');
 }
 function atHold(q){
  if(q.id!=='anomaly')return q.hold;
  const n=zone().records.samples;
  return samplePoint(q,n===3?0:n);
 }
 function desired(){
  const q=active(),{area,records}=zone(),t=s.stamp,k=g.phase;
  if(k==='course')return route.at(g.elapsed);
  const duration=taskDuration(k,q);
  if(k==='attach')return axialMove(area,q.hold,q.collar,t,g.elapsed,duration);
  if(k==='release')return axialMove(area,q.collar,q.hold,t,g.elapsed,duration);
  if(k==='observe'){
   const n=records.samples;
   return axialMove(area,samplePoint(q,n),samplePoint(q,(n+1)%3),t,g.elapsed,duration);
  }
  return formation(area.orbit,t,aboard(k)?q.collar:atHold(q));
 }
 function heading(dt){
  const f=pose(),a=frame(),q=active();
  let view=alignAngle(f,a.axes.x),k=1;
  if(g.phase==='course'){
   const destination=g.to==='home'?s.carrier:zone().area.orbit;
   const dest=formation(destination,s.stamp,g.to==='home'?V():q.pos);
   const v=sub(dest.r,s.r);
   view=alignAngle(f,norm(v)>680?unit(v):g.to==='home'?dest.axes.z:a.axes.x);
   k=bound(dt*5,0,1);
  }else if(g.id==='anomaly')view=alignAngle(f,sub(formation(zone().area.orbit,s.stamp,q.pos).r,s.r));
  s.yaw=wrap(s.yaw+wrap(view.yaw-s.yaw)*k);
  s.pitch+=(view.pitch-s.pitch)*k;s.roll*=1-k;
 }
 function manualDock(id){
  const q=zone().area.get(id);
  if(!q||!manual(s.mode))return 'align';
  const m=zone().records;
  if(!m.known(id))return 'identify';
  if(id==='rescue'){
   const call=rescueAt(zone().area,s.stamp);
   if(!call.active||m.lastRescue===call.serial)return 'windowClosed';
  }
  const a=frame(),target=localReadout(q,a,atHold(q)),face=alignAngle(pose(),a.axes.x);
  const collar=q.berth&&target.collarM<=3;
  if((!collar&&target.holdM>8)||target.speedMps>1.3||
    Math.abs(wrap(face.yaw-s.yaw))>.16||Math.abs(face.pitch-s.pitch)>.14||Math.abs(s.roll)>.2)return 'align';
  g.id=q.id;s.mode='traffic';s.brake=false;
  finish(collar?'docked':'hold');snap(s,desired());heading(1);
  signal('traffic',{id,action:collar?'attach':'hold'});
  return null;
 }
 function act(action,id){
  const q=active();
  switch(action){
   case 'go':return go(id);
   case 'return':return back();
   case 'resume':return manualDock(id);
   case 'scan':case 'attach':case 'work':return jobs.act(action);
   case 'tune':
    if(g.phase!=='hold'||g.id!=='relay'||!zone().records.known('relay'))return 'identify';
    if(id!==1&&id!==-1)return 'unknown';
    g.channel=(g.channel+id+8)%8;return null;
   case 'release':return g.phase==='docked'?wait('release'):'dockFirst';
   case 'enter':return jobs.board();
   case 'course':return service?jobs.course(id):'unknown';
   case 'guide':return jobs.guide(id);
   case 'use':return jobs.use();
   case 'leave':return service?jobs.exit():jobs.guide('exit');
   case 'manual':case 'assist':
    if(g.phase!=='hold'||g.tow!==null)return 'busy';
    if(service?.signed(q.unitId))return 'signed';
    end(action);return null;
   case 'primary':
    if(g.phase==='walk')return jobs.use();
    if(g.phase==='docked')return jobs.board();
    if(g.phase!=='hold')return 'busy';
    if(['windowClosed','recordsFull','damage'].includes(jobs.check(q.berth?'attach':'work')))return back();
    if(!zone().records.known(g.id))return jobs.act('scan');
    if(q.berth)return jobs.act('attach');
    if(jobs.check('work')==='tuning')return act('tune',1);
    if(zone().records.done(g.id)||jobs.check('work')==='completed')return back();
    return jobs.act('work');
   default:return 'unknown';
  }
 }
 function dispatch(name,value){
  if(name==='traffic')return result(act(value===undefined?'primary':value?.action,value?.id));
  if(g.phase==='idle')return null;
  if(name==='return')return result(back());
  if(name==='dock')return result(act('primary'));
  if(manual(name))return result(act(name));
  if(name==='warp'&&g.walk)return fail('busy');
  return ['camera','flightDeck','lights','warp','note','rescue'].includes(name)&&
   (!g.walk||name!=='camera'&&name!=='flightDeck')?null:fail('busy');
 }

 function completed(k){
  if(k==='course'){
   service?.dispatch(g.from);
   if(g.to==='home'){
    deliver();end('station');signal('traffic',{action:'home'});carrierDock(false);
    return;
   }
   finish('hold');heading(1);signal('traffic',{id:g.id,action:'hold'});
  }else if(k==='attach'){
   finish('docked');if(g.id==='port')deliver();notify('attach');
  }else if(k==='release'){
   finish('hold');
  }else{
   const why=jobs.completed(k);check(!why);
   finish('hold');
  }
  if(g.back){
   g.back=false;
   const why=back();
   if(why)signal('traffic',{action:why});
  }
 }
 function step(dt,i){
  if(g.phase==='idle')return false;
  const k=g.phase,q=active(),length=k==='course'?route.durationS:taskDuration(k,q);
  let adv;
  if(length){
   const ratio=k==='course'?courseTiming(length,g.elapsed):k==='release'||k==='attach'?4.5:1.55;
   s.rate=Math.min(s.warp||ratio,k==='course'?5000:6);
   const elapsed=Math.min(length,g.elapsed+dt*s.rate);
   adv=elapsed-g.elapsed;g.elapsed=elapsed;s.stamp=g.start+elapsed;
  }else{
   s.rate=g.walk?1:s.warp||1;
   adv=s.rate*dt;s.stamp+=adv;
  }
  if(g.walk){
   if(q.unitId){
    if(jobs.step(dt,i)==='home')back();
   }else{
    walkVisitor(q,zone().records,g.walk,dt,i);
    if(g.walk.air<=0){jobs.leave();notify('air');}
   }
  }
  const last=s.r;
  snap(s,desired());heading(dt);
  s.odometer+=norm(sub(s.r,last));s.time+=adv;
  s.main.burn=k==='course'?.42:k==='attach'||k==='release'?.08:0;
  tickEquipment(s.main,adv);
  s.thermal*=Math.exp(-adv/80);
  if(length&&g.elapsed>=length)completed(k);
  return true;
 }

 function ships(){
  const {area,lane,home}=zone();
  return trafficShips(area,s.stamp,convoyAt(lane,s.stamp),home);
 }
 function contactRows(){
  const {area,records}=zone();
  const call=rescueAt(area,s.stamp);
  return [...area.items.filter(q=>q.id!=='rescue'||g.tow===null&&call.active&&call.serial!==records.lastRescue),...ships(),...(area.units??[])];
 }
 function collide(prev){
  const area=zone().area;
  if(Math.abs(norm(s.r)-area.orbit.radiusM)>TRAFFIC_RADIUS+norm(sub(s.r,prev.r)))return false;
  const a=frame();
  if(norm(a.pos)>TRAFFIC_RADIUS+norm(sub(s.r,prev.r)))return false;
  const was=localOrbitPose(area,prev.stamp,prev.r,prev.v);
  const dt=s.stamp-prev.stamp;
  for(const q of contactRows()){
   const p=sub(a.pos,q.pos),velocity=q.velocity??V(),prior=add(sub(was.pos,q.pos),velocity,dt);
   const step=sub(p,prior),l2=dot(step,step);
   if(norm(p)>210+Math.sqrt(l2))continue;
   for(const [x,y,z,r] of q.shells??facilityShells(q)){
    const c=V(x,y,z),toward=sub(c,prior);
    const t=l2?bound(dot(toward,step)/l2,0,1):1;
    const d=sub(add(prior,step,t),c),radius=r+6.6;
    if(norm(d)>radius)continue;
    const normal=unit(sub(prior,c),unit(d,V(-1)));
    const speed=norm(sub(a.relative,velocity));
    strikeCraft(s.main,spec,'hull',Math.min(190,3+speed*3));
    if(s.main.lost||speed>15){distress('collision');return true;}
    const pos=add(add(q.pos,c),normal,radius+.15);
    snap(s,formation(area.orbit,s.stamp,pos,add(velocity,normal,1.8)));
    s.mode='assist';s.warp=0;signal('collision');return true;
   }
  }
  return false;
 }
 function status(){
  if(g.phase==='idle')return null;
  const q=active(),{area,records:m}=zone();
  const durationS=g.phase==='course'?route.durationS:taskDuration(g.phase,q);
  const call=rescueAt(area,s.stamp);
  const why=g.phase==='hold'?jobs.check(q.berth?'attach':'work'):null;
  const visitor=jobs.choices();
  let primary=busy(g.phase)?'wait':g.phase==='docked'?'enter':
   visitor?.action??(!m.known(q.id)?'scan':q.berth?'attach':why==='completed'?'return':
    q.id==='relay'?why==='tuning'?'tune':'align':q.id==='rescue'?'recoverPod':'observe');
  if(['windowClosed','recordsFull','damage'].includes(why))primary='return';
  return {id:q.id,phase:g.phase,code:q.code,fr:q.fr,en:q.en,primary,why,
   from:g.from,to:g.to,elapsed:g.elapsed,durationS,tow:g.tow,back:g.back,
   samples:m.samples,known:m.known(g.id),visitor,call,channel:g.channel,desiredChannel:area.seed%8,
   ...(q.unitId?{unitId:q.unitId}:{}),meters:localReadout(q,frame(),atHold(q)),done:m.done(g.id)};
 }
 function read(){
  const {area,lane,home,records:m}=zone(),a=frame();
  const call=rescueAt(area,s.stamp),convoy=convoyAt(lane,s.stamp);
  const contact=q=>{
   const due=q.id==='rescue',done=due?call.serial===m.lastRescue:m.done(q.id);
   const state=due&&(done||g.tow!==null||!call.active)?'away':null;
   const p=quote(q.id);
   return {...q,known:m.known(q.id),done,state,why:state??p.reason,
    cost:p.fuel,durationS:p.plan?.durationS,...localReadout(q,a,atHold(q))};
  };
  const items=area.items.map(contact);
  const watch=area.units?{...service.report(area),units:area.units.map(contact)}:null;
  const units=trafficShips(area,s.stamp,convoy,home).map(q=>({...q,...localReadout(q,a)}));
  const root=quote('home');
  return {key:area.key,seed:area.seed,...(watch?{watch}:{}),orbit:area.orbit,periodS:area.periodS,frame:a,items,units,call,
   found:m.discoveries,recovered:m.rescued,full:m.full,flag:m.known,convoy,stock:jobs.convoy(),
   supply:zone().supply(),status:status(),home:{why:root.reason,cost:root.fuel,durationS:root.plan?.durationS}};
 }
 function observe(f){
  const {area,records:m}=zone(),a=frame(),activeNow=g.phase!=='idle';
  if(norm(a.pos)>TRAFFIC_RADIUS+18000&&!activeNow)return;
  const axis=d=>localDirection(f.axes,d),map=p=>localDirection(f.axes,sub(formation(area.orbit,s.stamp,p).r,s.r));
  const axes={x:axis(a.axes.x),y:axis(a.axes.y),z:axis(a.axes.z)};
  const contacts=[],fleet=[];
  if(norm(a.pos)<=TRAFFIC_RADIUS+18000){
   for(const q of contactRows()){
    const rel=sub(q.pos,a.pos),d=norm(rel);
    if(d>TRAFFIC_RADIUS)continue;
    const record={...q,distanceM:d,vector:map(q.pos),known:!!q.velocity||m.known(q.id),done:m.done(q.id)};
    if(q.unitId)fleet.push({...record,unit:service.describe(q.unitId)});
    else contacts.push(record);
   }
  }
  if(!contacts.length&&!fleet.length&&!activeNow)return;
  const visitor=g.walk&&active()?.unitId?jobs.video():null;
  f.traffic={key:area.key,contacts,axes,active:g.id,status:status(),tow:g.tow,...(fleet.length?{fleet}:{}),
   walk:visitor?{military:visitor,yaw:visitor.yaw,pitch:visitor.pitch,eye:map(visitor.eye)}:
    g.walk&&{...g.walk,eye:map(corridorEye(active(),g.walk)),open:openHatch(active(),m),
    known:terminalKeys(g.id).filter(k=>m.known(k)),fuel:s.main.fuel/spec.tank,hull:s.main.hp/spec.hull,
    call:rescueAt(area,s.stamp).active,stock:jobs.convoy()}};
 }
 function verify(){
  check(g?.version===1&&typeof g.back==='boolean'&&Number.isInteger(g.channel)&&g.channel>=0&&g.channel<=7);
  check(Number.isFinite(g.start)&&Number.isFinite(g.elapsed)&&g.elapsed>=0);
  check((s.mode==='traffic')===(g.phase!=='idle'));
  check((g.phase==='course')===(g.from!==null&&g.to!==null));
  check((g.phase==='walk')===(g.walk!==null));
  const current=g.phase!=='idle';
  if(!current){
   check(g.id===null&&g.tow===null&&!g.back&&g.start===0&&g.elapsed===0&&g.from===null&&g.to===null);
   if(s.plan?.next?.contact)check(s.mode==='undock'&&zone().area.get(s.plan.next.contact));
   check(!log.book.orbital.some(a=>a[4]<0));return;
  }
  const q=active(),{area,records:m}=zone();
  check(q&&canFly(s.main)&&m.pending===(g.tow!==null));
  check(log.book.orbital.filter(a=>a[4]<0).length===+(g.tow!==null));
  if(g.tow!==null){
   check(g.tow===m.lastRescue&&['port','rescue'].includes(g.id));
   check(['course','hold','scan','attach'].includes(g.phase));
   if(g.phase==='course')check(['rescue','port'].includes(g.from)&&['port','home'].includes(g.to));
   else if(g.phase!=='hold')check(g.id==='port');
  }
  if(g.phase==='course'){
   check(g.id===(g.to==='home'?g.from:g.to));
   route=plan(g.from,g.to,g.start);
  }else{
   check(g.from===null&&g.to===null&&(g.phase==='hold'||aboard(g.phase)||taskDuration(g.phase,q)>0));
   if(aboard(g.phase)||['attach','release'].includes(g.phase))check(q.berth&&m.known(g.id));
   if(g.walk){check(!s.warp);if(q.unitId)service.visitor(q,g.walk);else verifyVisitor(q,m,g.walk);}
   if(g.phase==='scan')check(!m.known(g.id)&&!m.full);
   if(g.phase==='align')check(q.id==='relay'&&m.known(q.id)&&!m.done(q.id)&&g.channel===area.seed%8);
   if(g.phase==='observe')check(q.id==='anomaly'&&m.known(q.id)&&!m.done(q.id));
   if(g.phase==='recoverPod'){
    const call=rescueAt(area,g.start);
    check(q.id==='rescue'&&m.known(q.id)&&g.tow===null&&(m.lastRescue===null||m.lastRescue<call.serial)&&call.active&&call.seconds>=taskDuration(g.phase,q));
   }
  }
  if(busy(g.phase)){
   check(Math.abs(g.start+g.elapsed-s.stamp)<.00001);
   check(g.elapsed<(route?.durationS??taskDuration(g.phase,q)));
  }else check(!g.back&&g.elapsed===0&&g.start===0);
  const p=desired();
  check(norm(sub(p.r,s.r))<.003&&norm(sub(p.v,s.v))<.005);
 }
 function plan(from,to,stamp){
  const {area}=zone();
  if(from!=='anomaly'&&to!=='anomaly')return rendezvous(s.carrier,area,from,to,stamp);
  const q=area.get('anomaly');
  const current={...q,hold:atHold(q)};
  return rendezvous(s.carrier,{...area,get:id=>id===q.id?current:area.get(id)},from,to,stamp);
 }
 verify();
 const port=()=>{const {area}=zone();return {code:area.get('port').code,offset:formation(area.orbit,s.stamp,V()).r,orbit:area.orbit};};
 return {dispatch,step,observe,collide,recover,read,status,quote,port,...(service?{calendar:service.calendar}:{}),get active(){return g.phase!=='idle';},
  get visitor(){return g.walk;},get area(){return zone().area;},get phase(){return g.phase;}};
}
const terminalKeys=id=>id==='port'?['fuel','patch','registry']:['breaker','seal','recorder'];
