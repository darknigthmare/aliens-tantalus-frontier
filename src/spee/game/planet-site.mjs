// A landed site is a small persistent operation within a continuously
// rendered planet. The player, cargo, arsenal and machines each have one owner.
import {MOTOR_BY_ID,UD4L,M577} from '../core/motor-pool.mjs';
import {createFieldOperation} from './field-sim.mjs';
import {magnifiedFov} from './weapon-optics.mjs';
import {GROUND_SORTIE} from './patrol-surface.mjs';
import {at,clamp,planar,wrap} from './patrol-chart.mjs';
import {createCraft,stopCraft} from './patrol-motion.mjs';
import {createDropshipCargo} from './dropship-cargo.mjs';
import {createLandingGround,landingFailure,landingReport} from './planet-landing.mjs';
import {evaluateLanding as testSurface} from './planet-landing.mjs';
import {nearbyOutposts} from './planet-outposts.mjs';
import {FACILITY_CLEARANCE} from './planet-foundations.mjs';
import {TRAVERSE} from './planet-datum.mjs';
import {createTraverseDomain} from './planet-domain.mjs';
import {surfaceRegistry} from './planet-registry.mjs';
import {createSurfaceTraverse} from './planet-traverse.mjs';
import {surfaceRecovery} from './planet-recovery.mjs';
import {createPlanetFacilities} from './planet-facilities.mjs';
import {createPlanetScatter} from './planet-scatter.mjs';
import {createPlanetSurvey,createSurveyState,SURVEY_RULES} from './planet-survey.mjs';
import {createSurfaceTeam} from './planet-team.mjs';
import {POST_WILDLIFE} from './planet-defence.mjs';
import {createPostOperations} from './planet-operations.mjs';
import {geologyPlan} from './planet-earthworks.mjs';
import {createGeology} from './planet-geology.mjs';
import {createPlanetCabin} from './planet-cabin.mjs';
import {createLandingMotors} from './planet-motor.mjs';

const copy=structuredClone,ok={ok:true},deny=reason=>({ok:false,reason});
const finite=Number.isFinite;
const bounded=(x,k)=>finite(x)&&Math.abs(x)<=k;
const marineChannels=['x','y','z','yaw','pitch','vx','vy','vz','recoil','cooldown','grounded','crouch','torch','tracker','holstered','shots','hits'];
const eventKeys=['jump','reload','usePressed','medkit','throw','drop','dropWeapon','grenade','flare','turret','torch','tracker','instrument','holster','smartgunMode','smartgunBrace','smartMount','inspect','toggleOptic'];
const sec=(s)=>s.seat?.unit==='apc'&&s.seat.index===1;
const hasRole=(s)=>s.role==='ship'?s.seat?.unit==='main'&&(s.seat.index===0||!!s.cabin):
 s.role==='apc'?s.seat?.unit==='apc'&&([0,1].includes(s.seat.index)||!!s.cabin):s.role==='marine'&&s.seat===null;
function clearPad(body,lat,lon){
 return nearbyOutposts(body,lat,lon,FACILITY_CLEARANCE).length===0;
}
export function evaluateLanding(body,lat,lon,yaw=0){
 const q=testSurface(body,lat,lon,yaw);
 if(q.ok&&!clearPad(body,lat,lon))return {...q,...deny('facility'),apcReady:false};
 return q;
}
function siteId(body,p){
 return ('site-'+body.id.slice(-28)+'-'+Math.round(1e7*p.lat)+'-'+Math.round(1e7*p.lon));
}
function restorePose(player,data,R){
 if(!data||!bounded(data.x,R+1)||!bounded(data.z,R+1)||!bounded(data.pitch,1.66)||
    !bounded(data.y,50000)||!bounded(data.yaw,Math.PI+.001)||![data.vx,data.vy,data.vz].every(n=>bounded(n,150))||
    !bounded(data.cooldown,30)||!bounded(data.recoil,50)||!Number.isSafeInteger(data.shots)||data.shots<0||
    !Number.isSafeInteger(data.hits)||data.hits<0)throw Error('Invalid planetary marine');
 for(const k of marineChannels)if(k in data){
  if(typeof data[k]!==typeof (player[k]??false))throw Error('Invalid landing posture');
  player[k]=data[k];
 }
}
function initialState(ship,land,options){
 const anchor={x:0,y:land.deck.y,z:0,yaw:land.deck.yaw};
 return {time:0,role:'ship',seat:{unit:'main',index:0},crew:[],shipments:[],evacuees:[],shots:0,hits:0,
  cargoAuto:false,abandoned:false,lowAir:false,warning:null,main:createCraft(ship,anchor,options.ship),
  survey:createSurveyState(),aim:false,confirm:null,rescue:null,recoveries:0};
}

export function createPlanetSite(options={}){
 const {body}=options,source=options.checkpoint??null,restore=source&&!source.journal?source:null;
 const invalid=landingFailure(body,source?.origin?.lat??options.lat,source?.origin?.lon??options.lon,source?.origin?.yaw??options.yaw??0);
 if(invalid)throw Error('Invalid planetary landing: '+invalid);
 if(source&&(source.version!==1||source.bodyId!==body.id||source.seed!==(body.seed??body.id)||source.radiusM!==body.radiusM))throw Error('Mismatched planetary landing');
 const ship=MOTOR_BY_ID[restore?.id??options.id??UD4L.id],hasAPC=restore?.hasAPC??options.hasAPC??(ship?.shape==='drop'&&ship.base===9&&(!source?.wreck||!!options.cargo));
 const apc=hasAPC?MOTOR_BY_ID[restore?.apcId??options.apcId??M577.id]:null;
 if(!ship||ship.avp&&!options.avp||hasAPC&&(ship.shape!=='drop'||!apc||apc.shape!=='apc'||apc.avp&&!options.avp))
  throw Error('Invalid landing vehicles');
 const origin=source?.origin??{lat:options.lat,lon:wrap(options.lon),yaw:wrap(options.yaw??0)};
 if(!bounded(origin?.yaw,Math.PI+.001)||!bounded(origin?.lat,Math.PI/2)||!bounded(origin.lon,Math.PI+.001))throw Error('Invalid landing coordinates');
 const id=siteId(body,origin);
 if(source&&source.siteId!==id)throw Error('Invalid planetary site id');
 const land=createLandingGround(body,{...origin,hasAPC});
 const report=landingReport(land);if(!report.ok)throw Error('Unsafe landing: '+report.reason);
 if(!source&&!clearPad(body,origin.lat,origin.lon))throw Error('Unsafe landing: facility');
 const gravity=Math.max(.00001,body.gravity??9.81);
 if(!finite(gravity))throw Error('Invalid local gravity');
 const R=TRAVERSE.extent;
 const s=restore?copy(restore.state):initialState(ship,land,options);
 if(source?.journal)s.survey=copy(source.survey);
 if(source?.journal&&source.facilities)s.facilities=copy(source.facilities);
 if(source?.journal&&source.wreck)s.wreck=copy(source.wreck);
 if(!s||!hasRole(s)||ship.shape!=='drop'&&(s.cabin||s.transfer)||!bounded(s.time,1e9)||s.time<0||!s.main||s.main.x!==0||s.main.z!==0||
  !bounded(s.main.y-land.deck.y,.001)||!bounded(wrap(s.main.yaw-land.deck.yaw),.001)||s.main.airborne||
  !Array.isArray(s.crew)||s.crew.length>4||!Array.isArray(s.shipments)||s.shipments.length||!Array.isArray(s.evacuees)||s.evacuees.length||
  !Number.isSafeInteger(s.shots)||s.shots<0||!Number.isSafeInteger(s.hits)||s.hits<0||s.hits>s.shots||
  typeof s.cargoAuto!=='boolean'||typeof s.abandoned!=='boolean'||!Number.isSafeInteger(s.recoveries)||s.recoveries<0||
  s.confirm&&(!['rescue','abandon'].includes(s.confirm.id)||!finite(s.confirm.until)||s.confirm.until<s.time||s.confirm.until>s.time+5)||
  s.wreck&&(!bounded(s.wreck.x,R+12)||!bounded(s.wreck.z,R+12)||!finite(s.wreck.y)||!finite(s.wreck.yaw)||
   !Object.hasOwn(MOTOR_BY_ID,s.wreck.id)||MOTOR_BY_ID[s.wreck.id].shape!=='apc')||
  s.rescue&&(!(s.rescue.left>0)||s.rescue.left>60||!finite(s.rescue.left))||
  restore&&(!restore.field||!!restore.cargo!==hasAPC||!!s.apc!==hasAPC))
  throw Error('Invalid planetary checkpoint');
 const domain=createTraverseDomain(s,land,source),plan=surfaceRegistry(s,domain);
 land.setFoundations(plan);
 const blueprint=geologyPlan({s,source,land,plan,siteId:id,R});
 const spawn=at(s.main,-3.51,0,4.7);spawn.y=land.ground(spawn.x,spawn.z);
 const sample=at(s.main,-6.35,0,8.9),scatter=createPlanetScatter(land,id,blueprint);
 blueprint.resolve(scatter);
 scatter.update(restore?.marine??spawn);
 const breathing=body.breathable??(body.id==='earth'&&body.pressurePa>35000);
 const synthetic=Boolean(options.perks?.airless);
 const localSite={
  env:'surface',planetary:true,wildlife:POST_WILDLIFE,id,ground:land.ground,bounds:{minX:-R,maxX:R,minZ:-R,maxZ:R},
  doors:[],boxes:[...scatter.boxes,...plan.boxes,...blueprint.solids],props:[],rooms:[],spots:[sample],navStep:Math.max(1.5,R/210),height:2500,
  indoor:false,zeroG:false,gravityMps2:gravity,jumpSpeedMps:Math.min(4.3,gravity*2.7),airless:!breathing,
  lanes:[],points:[sample],spawn,exit:{...spawn},lamps:[],vents:[],links:[]
 };
 const staticBoxes=()=>[...scatter.boxes,...plan.boxes,...blueprint.solids];
 const chart={R,domain,site:localSite,boxes:staticBoxes(),ground:land.ground,wet:land.wet,isHome:()=>false};
 const mission=body.id==='fiorina-161'?{...GROUND_SORTIE,unarmed:true}:GROUND_SORTIE;
 const field=createFieldOperation({mission,patrolSite:localSite,seed:options.seed??2179,instrumentCase:options.instrumentCase,
  arsenal:options.arsenal,medical:options.medical,perks:options.perks??{},difficulty:options.difficulty??1,
  resume:restore?.field??null});
 const p=field.player;
 if(restore)restorePose(p,restore.marine,R);
 else Object.assign(p,{...spawn,yaw:origin.yaw,torch:false});
 Object.defineProperty(s,'player',{value:p,enumerable:false});
 let disposed=false,queued={},pressed=false,events=[],visual=[];
 let travel=null;
 const emit=e=>{
  travel?.route.notice(e);
  const value={t:s.time,...e};events.push(value);visual.push(value);
  if(events.length>160)events.shift();if(visual.length>160)visual.shift();
 };
 let cabin=null;
 function selectRole(role){
  s.role=role;s.aim=false;s.confirm=null;
  s.seat=role==='marine'?null:{unit:role==='apc'?'apc':'main',index:0};
  queued={};cabin?.direct(role);emit({key:'seat',role});
 }
 const motors=createLandingMotors({s,land,chart,field,ship,apc,options,resume:restore,emit,selectRole});
 if(s.role==='apc'&&!motors.present())throw Error('Missing landed APC');
 let facilities=createPlanetFacilities({s,land,field,plan,chart,emit});
 const survey=createPlanetSurvey({s,land,chart,field,scatter,emit,atAccess:motors.access});
 const {cargo,turret}=motors;
 const recovery=surfaceRecovery(s,domain,motors,field),lostVehicle=recovery.reportable;
 if(s.abandoned&&!lostVehicle()||s.abandoned&&s.role==='apc'||
   s.apc&&(!bounded(s.apc.x,R+12)||!bounded(s.apc.z,R+12)||s.apc.airborne||s.apc.lost!==!s.apc.hp)||
   s.survey.samples.some(q=>q.place==='apc'&&(!s.apc||s.abandoned||cargo.state.locked)))throw Error('Invalid landed manifest');
 const team=createSurfaceTeam({s,chart,field,motors,ship,apc,survey,options,restore,emit,airless:!breathing});
 const startPosts=()=>createPostOperations({s,chart,field,team,motors,facilities,ship,apc,emit,postHistory:options.postHistory});
 let operations=startPosts();
 function renew(){
  facilities=createPlanetFacilities({s,land,field,plan,chart,emit});
  operations=startPosts();
 }
 function refresh(){chart.boxes=staticBoxes();motors.refresh();}
 const geology=createGeology({s,land,chart,field,plan,siteId:id,scatter,survey,blueprint,emit,refresh});
 cabin=createPlanetCabin({s,ship,apc,field,chart,land,motors,body,team,emit,command});
 const suits=!breathing&&!synthetic;
 const busy=()=>!!s.survey.work||facilities.busy||!!team?.busy||!!operations?.busy||geology.busy;
 const stranded=()=>p.health<=0||s.role==='apc'&&s.apc.lost||
  suits&&s.survey.oxygen<=0&&(s.role==='marine'||s.role==='apc'&&s.survey.reserve<=0);
 if(s.rescue&&!stranded()&&!recovery.isolated())throw Error('Invalid landed rescue');
 const staging=()=>s.role==='apc'?s.apc:s.role==='marine'?p:s.main;
 travel=createSurfaceTraverse({s,domain,field,motors,team,actor:staging,guide:(target,q)=>facilities.guide(target,q),plan,scatter,blueprint,refresh,renew});
 const access=()=>s.role==='marine'?motors.access():null;
 function nearAction(){
  if(stranded())return 'rescue';
  if(cabin?.active)return 'cabUse';
  if(s.role!=='marine')return 'leave';
  if(busy())return 'cancel';
  const care=operations?.carrying?null:team?.context();if(care)return care;
  const task=operations?.contact();if(task)return task;
  const trace=operations?.carrying||team?.carrying?null:geology.context();if(trace)return trace;
  if(p.prompt&&/^(recover|pickup|take|loot_|retrieve)/i.test(p.prompt))return 'pickup';
  if(survey.closeBeacon())return 'beacon';
  const unit=access();
  if(unit)return survey.pack().length?'store':'board';
  const interaction=facilities.contact();if(interaction)return interaction.action;
  if(survey.reports(2.3).length)return 'sample';
  const probe=survey.pups();
  return probe.point&&planar(p,probe.point)<2?'probe':'scan';
 }
 function nearby(){
  const q=staging(),facility=facilities.read(q),home=motors.door('ship'),unit=motors.present()?motors.door('apc'):null;
  const probe=survey.pups();
  const probeContact=probe.point?{...travel.relative(q,probe.point),offline:probe.offline}:null;
  const beacons=s.survey.beacons.filter(b=>b.charge>0).map(b=>travel.relative(q,b));
  return {action:nearAction(),route:{...travel.route.read(),sectors:travel.regions.count},geology:geology.read(q),post:operations?.read(q)??null,...(s.crew.length?{team:team.read()}:{}),facility:facility?{...facility,...domain.route(q,domain.where(facility))}:null,access:access()?.kind??null,home:travel.relative(q,home),
   vehicle:unit?travel.relative(q,domain.parked(s.apc)?s.apc:unit):null,beacons,
   deposits:s.role==='marine'?survey.reports():[],probe:probe.phase,probeContact};
 }
 function canDepart(){
  if(disposed)return deny('inactive');
  if(s.rescue||stranded())return deny('rescue');
  if(s.role!=='ship'||cabin?.active)return deny('pilot');
  const orderIssue=operations?.launchIssue;if(orderIssue)return deny(orderIssue);
  const crewIssue=team?.launchIssue;if(crewIssue)return deny(crewIssue);
  if(s.main.doorOpen||s.main.door>.04)return deny('door');
  if(survey.pack().length)return deny('deposit');
  if(survey.pups().point)return deny('returnProbe');
  if(field.instrumentRig.items.some(q=>q.point))return deny('returnDevice');
  if(motors.moving())return deny('busy');
  if(!motors.canDepart)return deny('returnApc');
  return ok;
 }
 function confirmed(id){
  if(s.confirm?.id===id&&s.confirm.until>=s.time){s.confirm=null;return true;}
  s.confirm={id,until:s.time+5};return false;
 }
 function command(id){
  if(disposed)return deny('inactive');
  if(s.rescue)return deny('busy');
  if(id==='use')id=nearAction();
  if(id==='rescue'){
   if(!stranded()&&!recovery.isolated())return deny('idle');
   if(s.transfer&&!stranded())return deny('busy');
   if(!stranded()&&team&&!team.medicalLift())return deny('crewFull');
   if(!confirmed(id))return deny('confirmRescue');
   s.survey.work=null;facilities.cancel();geology.cancel();team?.emergency();operations?.emergency();cabin?.rescue();queued={};
   if(s.role==='apc'){stopCraft(s.apc);s.apc.on=false;}
   s.rescue={left:recovery.duration()};
   emit({key:'rescue',phase:'called',duration:s.rescue.left});return ok;
  }
  if(stranded())return deny('rescue');
  if(s.transfer)return deny('busy');
  const key=id==='cabWalkIn'?'board':id==='cabLeave'?'leave':id;
  const lock=team?.locked(key)??operations?.locked(key);if(lock)return deny(lock);
  if(id==='abandon'){
   if(!lostVehicle()||s.abandoned)return deny('noApc');
   if(s.role!=='ship'||cabin?.active)return deny('pilot');
   if(!confirmed(id))return deny('confirmAbandon');
   survey.lose('apc');s.abandoned=true;
   emit({key:'vehicleLost',unit:'apc'});return ok;
  }
  if(id==='cancel'&&busy()){s.survey.work=null;facilities.cancel();geology.cancel();team?.cancel();operations?.cancel();return ok;}
  if(busy())return deny('busy');
  if(typeof id==='string'&&id.startsWith('route'))return travel.route.command(id);
  if(typeof id==='string'&&id.startsWith('crew'))return team?.command(id)??deny('crew');
  if(team?.carrying)return deny('crewCarry');
  if(typeof id==='string'&&id.startsWith('post'))return operations?.command(id)??deny('postDesk');
  if(operations?.carrying)return deny('postHands');
  const inside=cabin?.dispatch(id);if(inside)return inside;
  if(typeof id==='string'&&id.startsWith('geology'))return geology.command(id);
  if(typeof id==='string'&&id.startsWith('site'))return facilities.command(id);
  if(['sample','beacon','probe','scan','store'].includes(id)){
   const result=survey.command(id);
   if(result.ok&&id==='beacon')motors.refresh();
   return result;
  }
  if(id==='smartgunMode'||id==='smartgunBrace'||id==='toggleOptic'||id==='torch'){
   if(s.role!=='marine')return deny('foot');
   if(id.startsWith('smartgun')&&!field.smartMount||id==='toggleOptic'&&!field.optic?.switchable)return deny('restricted');
   queued[id]=true;return ok;
  }
  if(id==='pickup'){if(s.role!=='marine')return deny('foot');queued.use=true;queued.usePressed=true;return ok;}
  if(id==='fire'||id==='reload'||id==='grenade'||id==='dropWeapon'){
   if(s.role==='marine'&&(!field.armed||p.unarmed))return deny('restricted');
   if(s.role!=='marine'&&!(sec(s)&&(id==='fire'||id==='reload')))return deny('seat');
   queued[id]=true;return ok;
  }
  if(id==='cycle'){
   if(s.role!=='marine')return deny('foot');
   const a=field.availableWeapons,index=a.indexOf(field.arsenal.active);
   if(a.length<2)return deny('empty');
   return field.switchWeapon(a[(index+1)%a.length])?ok:deny('busy');
  }
  const result=motors.command(id);
  if(result.ok&&id==='turret')cabin?.resetView();
  return result;
 }
 function oxygen(dt,i){
  const r=s.survey,ship=s.role==='ship',inAPC=s.role==='apc'&&!s.apc.lost;
  if(ship){
   r.oxygen=Math.min(SURVEY_RULES.tank,r.oxygen+dt*26);
   if(cargo?.state.locked)r.reserve=Math.min(SURVEY_RULES.apcAir,r.reserve+dt*36);
   for(let j=0;j<r.stock.length;j++)r.stock[j]=Math.min(SURVEY_RULES.beaconLife,r.stock[j]+dt*14);
   const probe=survey.pups();if(!probe.point)probe.charge=Math.min(100,probe.charge+dt*2);
  }else if(inAPC&&r.reserve>0){
   const amount=Math.min(dt*13,r.reserve,SURVEY_RULES.tank-r.oxygen);
   r.oxygen+=amount;r.reserve-=amount;
  }else if(suits)r.oxygen=Math.max(0,r.oxygen-dt*(i.sprint&&p.moving>.3?1.52:1));
  if(suits)p.oxygen=100*r.oxygen/SURVEY_RULES.tank;
  s.lowAir=suits&&r.oxygen<90;
  s.warning=suits&&r.oxygen<=0?'emptyAir':s.lowAir?'lowAir':null;
 }
 function tick(dt,input){
  s.time+=dt;
  if(s.confirm&&s.confirm.until<s.time)s.confirm=null;
  if(s.rescue){
   s.rescue.left-=dt;
   if(s.rescue.left<=0){
    survey.lose('pack');s.recoveries++;s.rescue=null;selectRole('ship');
    recovery.retrieve();team?.medicalLift(true);
    if(p.health<=0)field.recoverMarine();
    Object.assign(p,{...spawn,vx:0,vy:0,vz:0,grounded:true,crouch:false,torch:false});
    emit({key:'rescue',phase:'complete'});
   }
  }
  const was=scatter.revision;
  scatter.update(staging());
  if(was!==scatter.revision)refresh();
  const blocked=!!s.rescue||stranded();
  const before=s.apc?.hp;
  team?.prepare(dt);operations?.prepare(dt);
  const controls=team?.controls(input)??input;
  const i=blocked?{}:operations?.controls(controls)??controls;
  s.aim=!!i.aim;
  if(motors.step(dt,i))survey.stowVehicle();
  cabin?.step(dt,i);
  if(s.role==='marine'&&!s.transfer){
   const at={x:p.x,y:p.y,z:p.z};
   const actions={...i,usePressed:!!queued.usePressed,use:!!queued.use};
   if(busy()||blocked){actions.fire=false;actions.reload=false;actions.grenade=false;actions.care=false;actions.heal=false;}
   field.step(dt,actions);
   facilities.contain(at.y);geology.contain(at.y);
   if(Math.max(Math.abs(p.x),Math.abs(p.z))>R||land.wet(p.x,p.z)){
    Object.assign(p,at,{vx:0,vz:0});emit({key:'terrainLimit'});
   }
   p.yaw=wrap(p.yaw);
  }else{
   // Keep fuses, dropped magazines, batteries and instruments alive while
   // the carrier takes over. The field capsule stays at the occupied seat.
   const pose=staging(),torch=p.torch;
   Object.assign(p,{x:pose.x,y:pose.y,z:pose.z,yaw:pose.yaw,pitch:0,vx:0,vy:0,vz:0,grounded:true,torch:false});
   field.step(dt,{yaw:pose.yaw,pitch:0});
   Object.assign(p,{x:pose.x,y:pose.y,z:pose.z,torch,pitch:cabin?.pitch??0});
  }
  const interrupt=blocked||i.fire||i.jump||i.sprint||i.reload;
  survey.step(dt,interrupt);facilities.step(dt,interrupt);
  oxygen(dt,i);
  team?.step(dt,interrupt,before);
  for(const e of field.drain()){team?.onField(e);operations?.onField(e);emit(e);}
  operations?.step(dt,interrupt);geology.step(dt,interrupt);travel.step(dt);
 }
 function step(dt,input={}){
  if(disposed)return;
  if(!finite(dt)||dt<=0||dt>.1)throw Error('Invalid landing step');
  for(const k of ['yaw','pitch','forward','side'])if(input[k]!==undefined&&!finite(input[k]))throw Error('Invalid landing control');
  if(input.usePressed||input.use&&!pressed)command('use');
  pressed=!!input.use;
  const a={...input,...queued};
  const steps=Math.ceil(dt/.05);
  for(let i=0;i<steps;i++){
   tick(dt/steps,a);queued={};
   if(i===0)for(const k of eventKeys)a[k]=false;
  }
 }
 function observer(){
  const walking=s.role==='marine'&&!cabin?.active;
  const q=walking?{...p,y:p.y+(p.crouch?1.05:field.armed&&!p.unarmed?1.60:1.66)}:cabin?.active?cabin.observe():motors.observe();
  const c=land.observe(q);
  return {...c,speedMps:walking?Math.hypot(p.vx,p.vy,p.vz):s.role==='apc'?Math.abs(s.apc.speed):0,
   verticalMps:walking?p.vy:0,role:s.role,cutouts:geology.cutouts(q),sheltered:walking&&(facilities.sheltered||geology.sheltered),station:cabin?.station??(turret?.active?'turret':null),roll:q.roll??0,
   fov:cabin?.active?cabin.station==='driver'?79:74:turret?.active?turret.optics().fov:walking&&s.aim&&field.armed&&!p.unarmed?magnifiedFov(64,field.optic?.zoom??1):64};
 }
 function checkpoint({journal=false}={}){
  const base={version:1,bodyId:body.id,seed:body.seed??body.id,radiusM:body.radiusM,siteId:id,origin:{...origin}};
  if(journal){
   if(!canDepart().ok)throw Error('Not ready for launch');
   const wreck=s.abandoned?{id:s.apc.id,x:s.apc.x,y:s.apc.y,z:s.apc.z,yaw:s.apc.yaw}:s.wreck;
   return {...base,journal:true,survey:copy(s.survey),geology:geology.journal(),traverse:domain.journal(),...(plan.registry.length?{facilities:copy(s.facilities)}:{}),...(wreck?{wreck:copy(wreck)}:{})};
  }
  const cargoState=cargo?.checkpoint()??null;
  return {...base,id:ship.id,hasAPC,apcId:apc?.id??null,cargo:cargoState,state:copy(s),
   marine:Object.fromEntries(marineChannels.filter(k=>p[k]!==undefined).map(k=>[k,p[k]])),field:field.checkpoint()};
 }
 function departure(){
  const permit=canDepart();if(!permit.ok)return permit;
  const result=field.result(),journal=checkpoint({journal:true});
  const k=cargo&&!s.abandoned?createDropshipCargo(cargo.checkpoint()):null;
  if(k&&!k.command('depart').ok)return deny('returnApc');
  return {...ok,...team?.departure,operations:copy(s.operations),geology:geology.result(),journal,field:result,arsenal:result.arsenal,medical:result.medical,armor:p.armor,medkits:p.medkits,
   cargo:k?.checkpoint()??null,apc:k?copy(s.apc):null,lostAPC:s.abandoned};
 }
 function dispose(){disposed=true;events=[];visual=[];scatter.dispose();land.dispose();}
 return {body,origin,state:s,siteId:id,chart,land,field,scatter,ship,apc,cargo,motors,survey,turret,cabin,suits,get facilities(){return facilities;},team,get operations(){return operations;},geology,
  navigate:travel.route.navigate,landmarks:travel.route.landmarks,get destination(){return travel.route.destination();},
  paint:options.paint,apcPaint:options.apcPaint,profile:options.profile??{},wardrobe:options.wardrobe??null,
  step,command,nearby,observer,canDepart,checkpoint,departure,stranded,isolated:recovery.isolated,lostVehicle,dispose,
  drain:()=>events.splice(0),visuals:()=>visual.splice(0)};
}
