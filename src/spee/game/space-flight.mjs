// Continuous survey flight. Simulation is independent of Three, the DOM and
// the clock. All public coordinates use SI units or explicit light-years.
import {at} from './patrol-chart.mjs';
import {plotCourse,departDrive,advanceDrive,restoreDrive,maintainDrive} from './stellar-drive.mjs';
import {UD4L,M577,MOTOR_BY_ID} from '../core/motor-pool.mjs';
import {recordIssue} from './record-issue.mjs';
import {recordById,recordTime} from './recorded-sites.mjs';
import {createStellarAtlas,SPATIAL_VERSION} from './stellar-atlas.mjs';
import {createOrbitalCabin} from './orbital-cabin.mjs';
import {createOrbitalTraffic} from './orbital-traffic.mjs';
import {createOrbitalConsole} from './orbital-console.mjs';
import {createSurveyLog,operationTotals,geologyTotals} from './survey-log.mjs';
import {mapWater} from './planet-maps.mjs';
import {terrainHeight,terrainProfile} from './planet-terrain.mjs';
import {airState} from './air-layers.mjs';
import {createPlanetSite,evaluateLanding} from './planet-site.mjs';
import {packedInstruments} from './instruments.mjs';
import {createCraft,validateUnit,unitCondition,fieldPatch,strikeCraft,tickEquipment} from './patrol-motion.mjs';
import {EPOCH_2183,bound,wrap,finiteVector,V,norm,dot,sub,add,localDirection,globalDirection,
 attitude,overBody,orbitTrace,objectsAt} from './orbital-mechanics.mjs';
import {makeCorridor,corridorAt,corridorWarp,resumeClimb,returnDuration,defaultAim,measureSurface,moveSurface} from './flight-corridor.mjs';
import {BERTH,STATION,BERTH_TIME,localCarrier,arrivalOrbit,formation,dockingAt,carrierRelative,
 planCoast,planFold,coastAt,foldAt,cruiseWarp,legReadings} from './carrier-route.mjs';
import {CAPTURE,RECOVERY_TIME,carrierAligned,readyToLatch,validCatch,carrierImpact,carrierExtents,hangarState} from './carrier-bay.mjs';
import {flyStep,flyByWire,thermalLoad,surfaceHold,touchdownRisk} from './space-helm.mjs';

export const WARP_STEPS=Object.freeze([0,1,5,20,100,500,5000]);
const modes=new Set(['berth','undock','dock','station','approach','ascent','manual','assist','transfer','fold','landed','distress','traffic']);
const piloting=new Set(['manual','assist']);
const routes=new Set(['undock','dock','approach','ascent','transfer','fold']);
const voyage=mode=>mode==='fold'||mode==='transfer';
const OK=Object.freeze({ok:true});
const fail=reason=>({ok:false,reason});
const finite=Number.isFinite,copy=structuredClone;
const check=q=>{if(!q)throw Error('Invalid flight checkpoint');};
const bearingOf=(axes,forward)=>attitude(localDirection(axes,forward));
const angleTo=(from,to,k)=>wrap(from+wrap(to-from)*bound(k,0,1));
const damp=(from,to,k)=>from+(to-from)*bound(k,0,1);
function checkPose(p){
 return p&&finite(p.lat)&&Math.abs(p.lat)<=Math.PI*.5&&finite(p.lon)&&Math.abs(p.lon)<=Math.PI+.0001&&finite(p.yaw);
}
function checkOrbit(c){
 return c&&finite(c.epoch)&&finite(c.radiusM)&&c.radiusM>0&&finite(c.rate)&&c.rate>0&&
  finiteVector(c.up)&&finiteVector(c.tangent)&&Math.abs(norm(c.up)-1)<1e-6&&Math.abs(norm(c.tangent)-1)<1e-6&&Math.abs(dot(c.up,c.tangent))<1e-6;
}
function validate(s,source,sys,body,spec,atlas){
 check(s.version===SPATIAL_VERSION&&s.seed===atlas.seed&&s.systemId===sys.id&&body.id===s.bodyId&&!body.type?.includes('star'));
 check(modes.has(s.mode)&&WARP_STEPS.includes(s.warp)&&[0,1,2].includes(s.camera));
 check([s.yaw,s.pitch,s.roll,s.time,s.stamp,s.thermal,s.odometer,s.rescues,s.landings,s.jumps,s.distanceLy].every(finite));
 check(s.thermal>=0&&s.thermal<=1.00001&&s.time>=0&&s.main.id===spec.id);
 check(finiteVector(s.r)&&finiteVector(s.v)&&checkOrbit(s.carrier)&&norm(s.r)>.93*body.radiusM);
 check(s.target===null||checkPose(s.target));
 check(!!source.site===(s.mode==='landed')&&!!s.plan===routes.has(s.mode));
 check(typeof s.hasAPC==='boolean'&&typeof s.lostAPC==='boolean'&&typeof s.localOnly==='boolean');
 validateUnit(s.main,spec);
 if(s.plan){
  const g=s.plan;
  check(g.type===s.mode&&finite(g.elapsed)&&g.elapsed>=0&&finite(g.durationS)&&g.elapsed<=g.durationS&&g.durationS>0);
  if(g.type==='approach'||g.type==='ascent'){
   if(g.release)check(finiteVector(g.release.r)&&finiteVector(g.release.v)&&finiteVector(g.release.fixed)&&finite(g.release.window)&&g.release.window>0);
   check(checkPose(g.goal)&&finite(g.highTime)&&finiteVector(g.initial?.r)&&finiteVector(g.initial?.v));
   check([g.start,g.ahead,g.side].every(finiteVector)&&[g.bank,g.drift,g.radial,g.across,g.ground].every(finite));
   for(const a of [g.t,g.heights,g.ha,g.arc,g.ra])check(Array.isArray(a)&&a.length===9&&a.every(finite));
   check(g.t[0]===0&&g.t.at(-1)===g.durationS&&g.t.every((v,i)=>!i||v>g.t[i-1]));
  }else if(g.type==='dock'||g.type==='undock'){
   check(g.capture?g.type==='dock'&&validCatch(g.capture)&&g.durationS===RECOVERY_TIME:g.durationS===BERTH_TIME);
   check(g.next==null||g.type==='undock'&&(g.next==='approach'||typeof g.next?.contact==='string'&&g.next.contact));
  }else if(voyage(g.type)){
   const jump=g.type==='fold',a=jump?atlas.get(g.from):sys,b=jump?atlas.get(g.to):sys;
   check(a.has(g.sourceId)&&b.has(g.targetId)&&(!jump||!s.localOnly));
   check(checkOrbit(g.orbit)&&checkOrbit(g.endOrbit)&&finite(g.stamp));
   if(jump)check(finiteVector(g.line)&&finite(g.exponent)&&finite(g.lightYears)&&g.exponent>1);
   else check(Array.isArray(g.centres)&&g.centres.every(sys.has)&&sys.has(g.pivotId)&&finiteVector(g.lift));
  }
 }
}
// A navigator can ask for the closest safe patch. A rejected explicit
// coordinate is never silently replaced. The proposed alternate is separate.
export function assessAim(body,point){
 const yaw=wrap(point.yaw??0),lon=wrap(point.lon);
 return {lat:point.lat,lon,yaw,...evaluateLanding(body,point.lat,lon,yaw)};
}
export function findSafeAim(body,point,{apc=true,wide=true}={}){
 if(!body.landable)return null;
 const origin=assessAim(body,point);
 if(origin.ok&&(!apc||origin.apcReady))return origin;
 let acceptable=origin.ok?origin:null;
 const prof=terrainProfile(body),yaw=point.yaw??0;
 if(!checkPose(origin))return null;
 const scan=(coord,heading)=>{
  if(prof.water&&(mapWater(body,coord.lat,coord.lon)??terrainHeight(body,coord.lat,coord.lon)<=0))return null;
  const q=assessAim(body,{...coord,yaw:heading});
  if(q.ok){
   if(!apc||q.apcReady)return q;
   acceptable??=q;
  }
  return null;
 };
 const scales=[12,50,175,470,1250,3500,10000,30000];
 for(let k=0;k<scales.length;k++){
  if(scales[k]>body.radiusM*.5)break;
  if(acceptable&&k>=3)return acceptable;
  for(let i=0;i<8;i++){
   const h=i*Math.PI/4+k*.63;
   const q=scan(moveSurface(point,h,scales[k]/body.radiusM),yaw+h*.24);
   if(q)return q;
  }
 }
 if(wide)for(let i=0;i<168;i++){
  const h=i*2.39996323;
  const q=scan(moveSurface(point,h,.015+i*.016),yaw+.5*Math.sin(h));
  if(q)return q;
 }
 return acceptable;
}
function startState(atlas,system,body,options,spec){
 const stamp=options.stamp??EPOCH_2183;
 const carrier=arrivalOrbit(system,body,stamp);
 const {r,v,axes}=formation(carrier,stamp,BERTH);
 const f=overBody(body,stamp,r,v),face=bearingOf(f.axes,axes.z);
 const main=createCraft(spec,{x:0,y:0,z:0},options.main);
 Object.assign(main,{lights:options.main?.lights??spec.lights,doorOpen:false,gearDown:false,gear:0,on:true,airborne:true,moored:false});
 tickEquipment(main,0);
 return {version:SPATIAL_VERSION,seed:atlas.seed,systemId:system.id,bodyId:body.id,origin:{systemId:system.id,bodyId:body.id},
  stamp,time:0,carrier,r,v,mode:'berth',plan:null,yaw:face.yaw,pitch:face.pitch,roll:0,warp:0,rate:1,camera:0,
  main,apcId:options.apcId??M577.id,apc:options.apc??null,cargo:options.cargo??null,hasAPC:options.hasAPC??true,
  kit:{arsenal:options.arsenal??null,medical:options.medical??null,perks:{...options.perks},
   instruments:packedInstruments(options.instrumentCase)},
  crew:options.crew??[],crewSeats:options.crewSeats??[],rackReturns:[],
  target:null,stellar:null,landings:0,jumps:0,losses:0,odometer:0,distanceLy:0,shots:0,hits:0,serial:0,
  rescues:0,thermal:0,brake:false,lostAPC:false,distress:null,localOnly:!!options.localOnly};
}
export function createSpaceFlight(options={},saved=null){
 const source=saved?copy(saved):null;
 if(source)check(source.version===1&&source.state);
 const record=recordById(options.recordId);
 if(options.recordId!=null)check(record&&!options.localOnly&&!options.atlas&&!options.avp);
 if(source)check((source.state.recordId??null)===(record?.id??null));
 if(record){
  const {arsenal,wardrobe,perks}=recordIssue(record);
  options={recordId:record.id,stamp:recordTime(record),seed:record.year,hasAPC:false,arsenal,wardrobe,perks};
 }
 const atlas=options.atlas??createStellarAtlas({year:record?.year??(options.localOnly||source?.state.localOnly?null:2183)});
 let system=atlas.get(source?.state.systemId??options.systemId??'sol');
 let body=system.body(source?.state.bodyId??options.bodyId??system.home);
 const spec=MOTOR_BY_ID[source?.state.main?.id??options.id??UD4L.id];
 if(!spec||spec.shape!=='drop'||spec.avp&&!options.avp||body.kind==='star')throw Error('Invalid ascent vehicle or body');
 const s=source?.state??startState(atlas,system,body,copy({...options,atlas:undefined,watch:undefined,manifest:undefined}),spec);
 const correctAddress=(a,b)=>!record||a===record.systemId&&b===record.bodyId;
 if(record){
  s.recordId=record.id;
  check(!s.localOnly&&s.origin.systemId==='sol'&&s.origin.bodyId==='earth'&&spec===UD4L&&s.hasAPC===false&&
   (correctAddress(s.systemId,s.bodyId)||s.systemId==='sol'&&s.bodyId==='earth')&&s.stamp>=recordTime(record)-.001);
  if(s.plan&&voyage(s.mode))check(s.mode==='fold'&&correctAddress(s.plan.to,s.plan.targetId)&&
   s.plan.from==='sol'&&s.plan.sourceId==='earth'&&s.plan.stamp>=recordTime(record)-.001);
 }
 const log=createSurveyLog(source?.journal??options.journal);
 if(source){
  validate(s,source,system,body,spec,atlas);
  if(source.site){check(s.kit.instruments==null);s.kit.instruments=null;}
  else s.kit.instruments=packedInstruments(s.kit.instruments);
  s.crew??=[];s.crewSeats??=[];s.rackReturns??=[];
  check(Array.isArray(s.crew)&&s.crew.length<=4&&Array.isArray(s.crewSeats)&&Array.isArray(s.rackReturns));
  check(atlas.get(s.origin.systemId).has(s.origin.bodyId));
 }
 restoreDrive(s,atlas);
 s.operations=operationTotals(s.operations);
 s.geology=geologyTotals(s.geology);
 if(options.localOnly)check(s.localOnly&&s.origin.systemId===options.systemId);
 let site=null,events=[],disposed=false;
 const place=()=>overBody(body,s.stamp,s.r,s.v);
 const signal=(key,extra={})=>{
  if(events.length===96)events.shift();
  flightDeck.receive(key);
  events.push({key,t:s.time,...extra});
 };
 function pilotHeading(f,k){
  const face=bearingOf(f.axes,localCarrier(s.carrier,s.stamp).axes.z);
  s.yaw=angleTo(s.yaw,face.yaw,k);s.pitch=damp(s.pitch,face.pitch,k);s.roll=damp(s.roll,0,k);
 }
 function chooseAim(){
  if(!body.landable){s.target=null;return;}
  const desired=defaultAim(body,place());
  s.target=findSafeAim(body,desired,{apc:s.hasAPC})??assessAim(body,desired);
 }
 function arriving(){
  s.plan=null;s.mode='berth';s.stellar=null;s.warp=0;s.rate=1;
  const {r,v}=formation(s.carrier,s.stamp,BERTH);
  s.r=r;s.v=v;s.main.burn=0;
  pilotHeading(place(),1);
  chooseAim();log.visit(s,place());signal('orbit',{id:s.bodyId});
 }
 function createSite(data=null){
  const o=s.target??place(),memo=data??log.find(s,body,o);
  const postHistory=log.postHistory(s);
  const scene=createPlanetSite({body,...o,postHistory,checkpoint:memo,id:spec.id,ship:s.main,apc:s.apc,
   crew:s.crew,crewSeats:s.crewSeats,apcId:s.apcId,hasAPC:s.hasAPC,cargo:s.cargo,paint:options.paint,apcPaint:options.apcPaint,
   arsenal:s.kit.arsenal,medical:s.kit.medical,perks:s.kit.perks,profile:options.profile,instrumentCase:s.kit.instruments,
   wardrobe:options.wardrobe,difficulty:options.difficulty,avp:options.avp,seed:options.seed??2179});
  site=scene;
  site.state.main.lights=s.main.lights;
  if(site.state.apc&&typeof s.apc?.lights==='boolean')site.state.apc.lights=s.apc.lights;
  s.kit.arsenal=s.kit.medical=s.kit.instruments=null;s.apc=null;s.cargo=null;
 }
 const flightDeck=createOrbitalConsole({s,spec,getSite:()=>site,observe:()=>observer({sky:false}),
  signal,command:takeControl,places:()=>log.history(s),from:options.cockpit});
 const traffic=createOrbitalTraffic({s,spec,atlas,log,signal,distress,watch:options.watch,getSystem:()=>system,getBody:()=>body,carrierDock:dock});
 if(!source)arriving();
 else if(source.site)createSite(source.site);
 else if(s.mode==='berth'||s.mode==='dock'||s.mode==='undock'){
  // Upgrade old static berths and retain the saved phase of an active lift.
  const pose=s.plan?dockingAt(s.carrier,s.stamp,s.plan.elapsed,s.mode==='undock',s.plan.capture):formation(s.carrier,s.stamp,BERTH);
  s.r=pose.r;s.v=pose.v;
 }
 if(record)check(!s.orbitalCabin);
 const cabin=record?null:createOrbitalCabin({s,spec,getSite:()=>site,flightDeck,manifest:options.manifest,command:takeControl});
 flightDeck.mode();
 function checkpoint(){
  return {version:1,state:copy(s),journal:log.checkpoint(),site:site?.checkpoint()??null};
 }
 function startLeg(g){
  s.mode=g.type;s.plan=g;s.warp=0;s.rate=1;s.brake=false;
  signal(g.type);
  return OK;
 }
 function dock(outbound,next=null){
  if(outbound){
   if(s.mode!=='berth')return fail('busy');
   if(s.main.lost||s.main.engine<12)return fail('damage');
   if(s.main.fuel<spec.tank*.08)return fail('fuel');
  }else if(s.mode!=='station')return fail('align');
  s.main.gearDown=false;
  return startLeg({type:outbound?'undock':'dock',durationS:BERTH_TIME,elapsed:0,next});
 }
 function approach(){
  if(!body.landable)return fail('noSurface');
  if(!s.target?.ok)return fail(s.target?.reason??'target');
  if(s.mode==='berth'&&s.main.fuel<spec.tank*.243)return fail('fuel');
  if(s.mode==='berth')return dock(true,'approach');
  if(!piloting.has(s.mode)&&s.mode!=='station')return fail('busy');
  const f=place();
  if(s.main.fuel<spec.tank*.243)return fail('fuel');
  if(s.main.systems.gear<7||s.main.engine<15)return fail('damage');
  if(f.heightM<2&&Math.abs(f.verticalMps)>7)return fail('unstable');
  return startLeg(makeCorridor(body,s.stamp,s.r,s.v,s.target));
 }
 function stow(result){
  const {field,arsenal,medical,apc,cargo,lostAPC}=result;
  if(result.crew)s.crew=result.crew;
  s.operations=operationTotals(s.operations,result.operations);
  s.geology=geologyTotals(s.geology,result.geology);
  for(const id of field.returnedToRack??[])if(!s.rackReturns.includes(id))s.rackReturns.push(id);
  if(result.journal){
   log.depart(s,result.journal);
   log.record(s,'liftoff',result.journal.origin);
  }
  s.shots+=field.shots;s.hits+=field.hits;
  s.rescues+=site.state.recoveries;
  s.kit.instruments=packedInstruments(site.field.instrumentRig.checkpoint());
  s.kit.arsenal=arsenal;s.kit.medical=medical;
  const perks=s.kit.perks;
  Object.assign(perks,{sightIntegrity:field.sightIntegrity,startHealth:field.health,
   medkits:result.medkits??site.field.player.medkits,armorLimit:result.armor??site.field.player.armor});
  if(field.equipment)perks.equipment=field.equipment;
  s.cargo=cargo;s.apc=apc;
  if(lostAPC){s.lostAPC=true;s.hasAPC=false;}
  site.dispose();site=null;
 }
 function leaveSite(manual=false){
  if(!site)return fail('surfaceOnly');
  const ready=site.canDepart();
  if(!ready.ok)return ready;
  if(s.main.fuel<spec.tank*.14)return fail('fuel');
  const result=site.departure();if(!result.ok)return result;
  const ground=assessAim(body,site.origin);
  stow(result);
  s.yaw=ground.yaw;
  s.pitch=s.roll=0;s.main.gearDown=true;
  surfaceHold(s,body,ground,manual?1.55:0,V(0,manual?4:0,0));
  if(manual){signal('liftoff');return OK;}
  return returnToCarrier(true);
 }
 function returnToCarrier(fromGround=false){
  if(site)return leaveSite();
  if(s.mode==='station')return dock(false);
  if(s.mode==='berth')return fail('here');
  if(s.mode==='distress'||s.mode==='undock'||s.mode==='dock'||voyage(s.mode))return fail('busy');
  if(s.main.fuel<spec.tank*.118)return fail('fuel');
  const f=place();
  const low={lat:f.lat,lon:f.lon,yaw:s.yaw,altitudeM:f.altitudeM};
  const duration=returnDuration(body),end=s.stamp+duration;
  const {r,v}=formation(s.carrier,end,STATION);
  const g=makeCorridor(body,end,r,v,low,{outbound:true,duration});
  if(!fromGround)resumeClimb(g,body,f,s.r,s.v);
  return startLeg(g);
 }
 function jumpPlan(id,bodyId){
  const next=atlas.get(id),stop=bodyId?next.body(bodyId):next.home;
  return planFold(system,body,next,stop,s.carrier,s.stamp);
 }
 function price(address){
  if(voyage(s.mode))return fail('busy');
  if(s.localOnly)return fail('local');
  try{return plotCourse(atlas,s.drive,system.id,address);}catch{return fail('address');}
 }
 function quote(address,bodyId){
  if(voyage(s.mode))return fail('busy');
  try{
   const next=atlas.get(address),target=bodyId?next.body(bodyId):next.home;
   if(!target||target.kind==='star')return fail('noSurface');
   if(!correctAddress(next.id,target.id))return fail('eraLock');
   const jump=next.id!==system.id;
   if(s.localOnly&&jump)return fail('local');
   if(!jump&&target.id===body.id)return fail('here');
   const route=jump?price(address):null;
   if(route&&!route.ok)return {ok:false,reason:route.reason,route,target,system:next};
   const g=jump?jumpPlan(route.systems[1],route.legs.length===1?target.id:null):
    planCoast(system,body,target,s.carrier,s.stamp);
   return {ok:true,plan:g,route,target,system:next};
  }catch{return fail('address');}
 }
 function travel(address,id){
  if(s.mode!=='berth')return fail('berth');
  const q=quote(address,id);
  if(!q.ok)return fail(q.reason);
  if(q.route){
   const receipt=departDrive(s,q.route,q.target.id);
   if(!receipt.ok)return receipt;
  }
  s.target=null;
  return startLeg(q.plan);
 }
 function distress(reason){
  s.mode='distress';s.distress=reason;s.plan=null;s.warp=0;s.rate=1;
  signal(reason);
 }
 function recall(){
  if(site||voyage(s.mode)||s.mode==='berth')return fail('busy');
  if(s.mode!=='distress'&&s.main.fuel>spec.tank*.15&&s.main.hp>0&&s.main.engine>14)return fail('serviceable');
  traffic.recover();
  s.rescues++;s.distress=null;
  // A tender retrieves the shuttle, but does not restore lost equipment.
  s.main.lost=false;s.main.on=true;
  s.main.fuel=Math.max(s.main.fuel,spec.tank*.16);
  s.main.hp=Math.max(s.main.hp,1);
  s.main.systems.hull=100*s.main.hp/spec.hull;
  s.stamp+=1800;s.time+=1800;
  arriving();signal('retrieved');return OK;
 }
 function switchMode(mode){
  if(!(s.mode==='station'||piloting.has(s.mode)||s.mode==='approach'||s.mode==='ascent'))return fail('busy');
  s.plan=null;s.mode=mode;s.warp=0;s.rate=1;
  signal(mode);return OK;
 }
 function takeControl(name,value){
  if(disposed)return fail('inactive');
  const post=cabin?.dispatch(name,value);if(post)return post;
  const contact=traffic.dispatch(name,value);if(contact)return contact;
  if(name==='flightDeck')return flightDeck.dispatch(value);
  if(name==='note'){
   const f=site?site.observer():place();
   if(!String(value??'').trim())return fail('empty');
   log.record(s,'note',f,value,site?.origin);signal('recorded');
   return OK;
  }
  if(name==='drive'){
   const r=maintainDrive(s,atlas,value?.action,value?.value);
   if(r.seconds){
    s.stamp+=r.seconds;s.time+=r.seconds;
    const berth=formation(s.carrier,s.stamp,BERTH);
    s.r=berth.r;s.v=berth.v;
    pilotHeading(place(),1);
    signal('driveFull');
   }
   return r;
  }
  if(name==='warp'){
   if(site||s.mode==='distress')return fail('busy');
   const k=value??WARP_STEPS[(WARP_STEPS.indexOf(s.warp)+1)%WARP_STEPS.length];
   if(!WARP_STEPS.includes(k))return fail('rate');
   s.warp=k;return OK;
  }
  if(name==='navigate'){
   if(!site?.navigate)return fail('busy');
   if(value!==null&&(!value||![value.lat,value.lon].every(finite)||Math.abs(value.lat)>Math.PI*.5))return fail('coordinates');
   return site.navigate(value);
  }
  if(name==='target'){
   if(site||s.plan)return fail('busy');
   if(!body.landable)return fail('noSurface');
   if(!value||![value.lat,value.lon,value.yaw??0].every(finite)||Math.abs(value.lat)>Math.PI*.5)return fail('coordinates');
   const p={lat:value.lat,lon:value.lon,yaw:value.yaw??s.yaw};
   const existing=log.find(s,body,p);
   s.target=assessAim(body,existing?.origin??p);
   return s.target.ok?OK:fail(s.target.reason);
  }
  if(name==='safe'){
   if(site||s.plan)return fail('busy');
   const f=value??s.target??place();
   const q=findSafeAim(body,f,{apc:s.hasAPC,wide:value===undefined});
   if(!q)return fail('noSite');
   s.target=q;return OK;
  }
  if(name==='travel')return travel(value?.systemId??s.systemId,value?.bodyId);
  if(name==='returnHome')return travel(s.origin.systemId,s.origin.bodyId);
  if(name==='launch')return site?leaveSite(value==='manual'):dock(true);
  if(name==='return')return returnToCarrier();
  if(name==='rescue'&&!site)return recall();
  if(site?.cabin?.active&&['service','supply'].includes(name))return fail('pilot');
  if(name==='supply'){
   if(site?.state.role!=='ship'||s.main.fuel>=spec.tank*.14)return fail('serviceable');
   // The tanker brings only the reserve needed for the climb back to port.
   s.rescues++;s.main.fuel=spec.tank*.16;
   s.stamp+=1800;s.time+=1800;
   signal('supplied');return OK;
  }
  if(name==='service'&&(s.mode==='berth'||site?.state.role==='ship')){
   if(s.mode==='berth'&&!s.localOnly){fieldPatch(s.main,spec,true);tickEquipment(s.main,0);s.thermal=0;return OK;}
   const patchable={...s.main,airborne:false,speed:0};
   if(!fieldPatch(patchable,spec))return fail('service');
   Object.assign(s.main,unitCondition(spec,patchable));tickEquipment(s.main,0);return OK;
  }
  if(name==='lights'){
   const role=site?.state.role;
   if(role==='marine')return fail('seat');
   if(role==='apc'){
    const car=site.state.apc;
    if(!car||car.lost)return fail('damage');
    car.lights=!car.lights;
   }else{
    s.main.lights=!s.main.lights;
    if(site)site.state.main.lights=s.main.lights;
   }
   return OK;
  }
  if(name==='camera'){
   if(site?.cabin?.active||site&&site.state.role!=='ship')return fail('seat');
   const next=value??(s.camera+1)%3;
   if(![0,1,2].includes(next))return fail('camera');
   s.camera=next;return OK;
  }
  if(site)return site.command(name);
  if(name==='gear'){
   if(!piloting.has(s.mode))return fail('manualOnly');
   if(s.main.systems.gear<7)return fail('damage');
   s.main.gearDown=!s.main.gearDown;return OK;
  }
  if(name==='manual'||name==='assist')return switchMode(name);
  if(name==='undock')return dock(true);
  if(name==='approach')return approach();
  if(name==='dock'){
   if(s.mode==='station')return dock(false);
   if(!piloting.has(s.mode))return fail('align');
   const q=carrierRelative(s.carrier,s.stamp,s.r,s.v,CAPTURE);
   const facing=bearingOf(place().axes,localCarrier(s.carrier,s.stamp).axes.z);
   if(!readyToLatch(q)||!carrierAligned(s,facing.yaw,facing.pitch))return fail('align');
   const capture={pos:q.pos,relative:q.relative,yaw:wrap(s.yaw-facing.yaw),pitch:s.pitch-facing.pitch,roll:s.roll};
   s.main.gearDown=false;
   return startLeg({type:'dock',durationS:RECOVERY_TIME,elapsed:0,capture});
  }
  return fail('unknown');
 }
 function contact(guided=false){
  const f=place(),aim=guided?s.target:{lat:f.lat,lon:f.lon,yaw:s.yaw};
  const terrain=assessAim(body,aim),risk=touchdownRisk(s,f);
  if(!guided&&risk.hard){
   strikeCraft(s.main,spec,'gear',Math.min(140,risk.amount));
   strikeCraft(s.main,spec,'hull',risk.amount);
   signal('hardLanding');
  }
  if(s.main.lost||!guided&&risk.crash){distress('crash');return;}
  if(!terrain.ok){
   if(!body.landable){distress('limit');return;}
   s.plan=null;
   surfaceHold(s,body,terrain,8,V(0,3));
   s.target=terrain;
   signal(terrain.reason);return;
  }
  s.main.gear=1;s.main.gearDown=true;s.main.burn=0;
  s.target=terrain;s.plan=null;s.warp=0;s.rate=1;
  surfaceHold(s,body,terrain,0);
  s.mode='landed';s.yaw=terrain.yaw;s.landings++;
  createSite();log.record(s,'landing',terrain);signal('landed');
 }
 function settleTravel(g,t,adv){
  const result=g.type==='fold'?foldAt(atlas,g,t):coastAt(system,g,t);
  const old=body;
  system=result.system??system;body=result.body;
  s.systemId=system.id;s.bodyId=body.id;s.stellar=result.stellar??null;
  s.r=result.r;s.v=result.v;s.stamp=result.t;
  if(old!==body)signal('primary',{id:body.id});
  s.thermal*=.6;
  const next=g.type==='fold'&&advanceDrive(s,adv,t>=g.durationS);
  if(t>=g.durationS){
   s.carrier=g.endOrbit;
   if(g.type==='fold'){s.distanceLy+=g.lightYears;s.jumps++;}
   else s.odometer+=g.distanceM;
   if(next){
    const prefs=s.warp;
    log.visit(s,place());
    startLeg(jumpPlan(next.systemId,next.bodyId));s.warp=prefs;return;
   }
   arriving();signal('attached');
  }
 }
 function corridor(g,t,dt,realDt){
  const descending=g.type==='approach';
  const p=corridorAt(body,g,t);s.stamp=p.t;s.r=p.r;s.v=p.v;
  const f=place(),air=airState({...f,time:s.time,stamp:s.stamp});
  // The guidance controller manages its own thrust schedule. Metering fuel
  // by fraction of the manoeuvre keeps consumption independent of time warp.
  s.main.fuel=Math.max(0,s.main.fuel-spec.tank*(descending?.102:.113)*dt/g.durationS);
  s.odometer+=f.speedMps*dt;
  s.main.burn=descending?bound(.08+Math.abs(f.verticalMps)*.0004+air.heating*.27,.08,.72):.77;
  s.main.gearDown=f.heightM<600&&f.speedMps<160;
  thermalLoad(s,spec,dt,air,true);
  const station=localCarrier(s.carrier,s.stamp);
  const bearing=bearingOf(f.axes,station.axes.z);
  const a=bound((f.heightM-34)/450,0,1);
  const course=f.groundSpeedMps>2?f.course:s.yaw;
  const top=descending?0:bound(1-(g.durationS-t)/Math.max(1,g.t[1]*.09),0,1);
  const heading=angleTo(angleTo(g.goal.yaw,course,a),bearing.yaw,top);
  const pitch=angleTo(a*Math.atan2(f.verticalMps,Math.max(135,f.groundSpeedMps)),0,top);
  s.roll=damp(s.roll,bound(-wrap(s.yaw-heading)*.44,-.45,.45),realDt*3.1);
  s.yaw=angleTo(s.yaw,heading,realDt*4);s.pitch=damp(s.pitch,bound(pitch,-.62,.62),realDt*4);
  if(t>=g.durationS){
   if(descending)contact(true);
   else{s.mode='station';s.plan=null;pilotHeading(f,1);dock(false);}
  }
 }
 function berthCycle(g,t,dt){
  s.stamp+=dt;
  const out=g.type==='undock';
  const q=dockingAt(s.carrier,s.stamp,t,out,g.capture),bay=hangarState(g.type,g);
  s.r=q.r;s.v=q.v;pilotHeading(place(),1);
  if(bay.rollIn){
   s.yaw=wrap(s.yaw+g.capture.yaw*bay.rollIn);s.pitch+=g.capture.pitch*bay.rollIn;s.roll=g.capture.roll*bay.rollIn;
  }
  s.main.burn=.18*bay.lift;tickEquipment(s.main,dt);
  if(t>=g.durationS){
   s.mode=out?'station':'berth';s.plan=null;s.warp=0;s.rate=1;s.main.burn=0;
   signal(out?'cleared':'attached');
   if(out&&g.next?.contact){
    const r=traffic.dispatch('traffic',{action:'go',id:g.next.contact});if(!r.ok)signal(r.reason);
   }
   if(out&&g.next==='approach'){const result=approach();if(!result.ok)signal(result.reason);}
  }
 }
 function programmed(dt){
  const g=s.plan,cruise=voyage(g.type),circuit=g.type==='dock'||g.type==='undock';
  const passage=s.drive.passage;
  const cruiseFactor=passage&&!passage.transit.hypersleep ? .63 : 1;
  const ratio=cruise?cruiseWarp(g)*cruiseFactor:circuit?6:corridorWarp(g);
  const warp=s.warp||ratio;
  const t=Math.min(g.durationS,g.elapsed+warp*dt),adv=t-g.elapsed;
  s.time+=adv;s.rate=warp;g.elapsed=t;
  if(cruise)settleTravel(g,t,adv);
  else if(circuit)berthCycle(g,t,adv);
  else corridor(g,t,adv,dt);
 }
 function manual(dt,input){
  flyByWire(s,dt,input);
  const a=place(),above=a.altitudeM>terrainProfile(body).maxM+90000;
  const max=above?100:a.heightM>9000?20:a.heightM>500?5:1;
  const rate=s.rate=Math.min(s.warp||1,max);
  const tick=above?.5:rate>=5?.085:.032;
  const n=Math.ceil(dt*rate/tick),seconds=dt*rate/n;
  for(let i=0;i<n;++i){
   const previous={r:s.r,v:s.v,stamp:s.stamp};
   const q=flyStep(s,body,spec,seconds,input);
   s.odometer+=q.f.speedMps*seconds;s.time+=seconds;
   if(s.main.lost){distress('crash');return;}
   const f=overBody(body,s.stamp,s.r,s.v,false);
   if(f.heightM<=.025){contact(false);return;}
   if(traffic.collide(previous))return;
   if(q.near||norm(sub(previous.r,s.r))>2900){
    const c=carrierRelative(s.carrier,s.stamp,s.r,s.v);
    const prior=carrierRelative(s.carrier,previous.stamp,previous.r,previous.v);
    const station=localCarrier(s.carrier,s.stamp);
    const impact=carrierImpact(prior.pos,c.pos,carrierExtents(f,s,station.axes));
    if(impact){
     strikeCraft(s.main,spec,'hull',Math.min(190,3+c.speedMps*3));
     if(s.main.lost||c.speedMps>15){distress('collision');return;}
     const rebound=add(c.relative,impact.normal,1.7-dot(c.relative,impact.normal));
     const q=formation(s.carrier,s.stamp,impact.pos,rebound);
     s.r=q.r;s.v=q.v;signal('collision');s.mode='assist';s.warp=0;return;
    }
   }
   if(s.main.fuel<=0&&s.mode!=='manual'){s.mode='manual';signal('empty');}
  }
 }
 function command(id,arg){
  const r=takeControl(id,arg);
  flightDeck.mode();
  return r;
 }
 function update(dt,input={}){
  advance(dt,input);
  flightDeck.mode();
 }
 function advance(dt,input){
  if(disposed||s.mode==='distress')return;
  if(!finite(dt)||dt<0||dt>.100001)throw Error('Invalid helm time step');
  if(!dt)return;
  dt=Math.min(.1,dt);
  if(cabin?.active){cabin.step(dt,input);input={};}
  input=flightDeck.update(dt,input);
  if(traffic.step(dt,input))return;
  if(site){
   s.stamp+=dt;s.time+=dt;
   const toCockpit=site.state.transfer?.to;
   site.step(dt,input);s.thermal*=Math.exp(-dt/52);
   if(toCockpit?.unit==='main'&&toCockpit.index===0&&site.state.seat===toCockpit)s.camera=1;
   for(const e of site.drain()){
    if(e.key==='postMission')log.operation(s,e,site.origin);
    if(e.key==='geology')log.geology(s,e,site.origin);
    if(e.key==='landmark'&&e.action==='recorded'){
     log.record(s,'landmark',e,e.id,site.origin);
    }
    if(events.length>=96)events.shift();
    events.push(e);
   }
   return;
  }
  if(s.plan){programmed(dt);return;}
  if(s.mode==='station'&&(input.forward||input.side||input.lift||input.brake))switchMode('assist');
  if(piloting.has(s.mode)){manual(dt,input);return;}
  s.rate=s.warp||1;
  const adv=dt*s.rate;
  s.time+=adv;s.stamp+=adv;
  const {r,v}=formation(s.carrier,s.stamp,s.mode==='berth'?BERTH:STATION);
  s.r=r;s.v=v;
  pilotHeading(place(),1);
  tickEquipment(s.main,adv);
  s.thermal*=Math.exp(-adv/80);
 }
 function observer({sky=true,pilotEye=null}={}){
  const traveling=voyage(s.mode),moored=s.mode==='berth'||traveling;
  const p=site?site.observer():{...place(),yaw:s.yaw,pitch:s.pitch,roll:s.roll,role:moored?'carrier':'ship'};
  if(pilotEye&&site?.state.role==='ship'&&s.camera===1&&!site.cabin?.active){
   const q=at(site.state.main,...pilotEye);
   Object.assign(p,site.land.observe({...q,pitch:0}));
  }
  const skipPrimary=traveling&&p.altitudeM>47*body.radiusM;
  const skyView=sky?objectsAt(system,body,s.stamp,p):null;
  const f={...p,...skyView,body,system,skipPrimary,role:p.role,roll:p.roll??0,stamp:s.stamp,time:s.time,
   airborne:!site,lights:!!s.main.lights,moored,traveling,mode:s.mode,stellar:s.stellar};
  // Keep the approach velocity and radius available to the flight deck
  // without projecting galactic distances into graphics coordinates.
  f.air=skipPrimary?airState({body:null}):airState(f);
  if(traveling)f.leg=legReadings(system,body,s);
  if(!site&&!traveling){
   traffic.observe(f);
   if(cabin?.active)f.orbitalCabin=cabin.read();
   f.orbit=orbitTrace(body,s.r,s.v);
   f.hangar=hangarState(s.mode,s.plan);
   const aim=piloting.has(s.mode)||s.mode==='station'?CAPTURE:BERTH;
   f.carrier=carrierRelative(s.carrier,s.stamp,s.r,s.v,aim);
   const c=localCarrier(s.carrier,s.stamp);
   const axis=k=>localDirection(f.axes,c.axes[k]);
   f.carrier.axes={x:axis('x'),y:axis('y'),z:axis('z')};
   f.carrier.vector=localDirection(f.axes,sub(c.r,s.r));
   f.carrier.port=add(f.carrier.vector,globalDirection(f.carrier.axes,aim));
  }
  if(s.target)f.target={...s.target,...measureSurface(body,f,s.target)};
  return f;
 }
 function summary(){
  const p=site?.field.result(),kit=s.kit;
  return {main:unitCondition(spec,s.main),apc:s.apc?unitCondition(MOTOR_BY_ID[s.apcId],s.apc):null,
   crew:copy(site?.state.crew??s.crew),returnedToRack:[...new Set([...s.rackReturns,...(p?.returnedToRack??[])])],
   lostAPC:s.lostAPC,landings:s.landings,distanceLy:s.distanceLy,odometer:s.odometer,rescues:s.rescues,
   seconds:s.time,shots:s.shots+(p?.shots??0),hits:s.hits+(p?.hits??0),cargo:s.cargo?copy(s.cargo):null,
   instruments:site?.field.instrumentRig.checkpoint()??copy(kit.instruments),
   arsenal:p?.arsenal??kit.arsenal,medical:p?.medical??kit.medical,health:p?.health??kit.perks.startHealth??100,
   sightIntegrity:p?.sightIntegrity??kit.perks.sightIntegrity??100,equipment:p?.equipment??kit.perks.equipment,
   medkits:site?.field.player.medkits??kit.perks.medkits,armor:site?.field.player.armor??kit.perks.armorLimit,
   operations:operationTotals(s.operations,site?.state.operations),geology:geologyTotals(s.geology,site?.geology?.result()),
   specimens:log.book.sites.reduce((n,q)=>n+q.data.survey.samples.filter(a=>a.place==='ship').length,0)};
 }
 return {s,spec,atlas,log,record,flightDeck,traffic,cabin,apcPaint:options.apcPaint,get system(){return system;},get body(){return body;},get site(){return site;},
  get canReturn(){return !cabin?.active&&s.mode==='berth'&&s.origin.systemId===system.id&&s.origin.bodyId===body.id;},
  price,quote,step:traffic.calendar?(dt,input)=>{update(dt,input);traffic.calendar();}:update,command,observer,checkpoint,summary,history:()=>log.history(s),
  drain:()=>events.splice(0),dispose(){site?.dispose();site=null;disposed=true;events=[];}};
}
