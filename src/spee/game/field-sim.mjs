import {eggHuskYScale} from './egg-husk.mjs';
import {readHiveLife,writeHiveLife} from './hive-life-state.mjs';
// V192 — Field simulation shared by every mission: movement, fire, creatures, soldiers, synthetics, squad, civilians,
// objectives, vehicles, exposure and extraction. No renderer, no clock, no storage: step(dt,input) only.
import {armProfile,catalogFire} from '../core/armory.mjs';
import {createLoaderArms} from './loader-arms.mjs';
import {createIncursion,completionShare} from './dispatch-incursion.mjs';
import {createSight,HMS_RULES,scanSight} from './helmet-sight.mjs';
import {createOffhand,trackerSidearm} from './offhand.mjs';
import {reachWeapon,releasePoint} from './weapon-drop.mjs';
import {createFieldWeather,issuePressureSuit} from './hostile-environment.mjs';
import {cellDock} from './cell-dock.mjs';
import {createFieldOptics} from './weapon-optics.mjs';
import {createSmartMount} from './smartgun-mount.mjs';
import {createHands,magazineReading} from './handling.mjs';
import {createCourse} from './range-course.mjs';
import {createMotionSweep} from './motion-sweep.mjs';
import {createInstruments} from './instruments.mjs';
import {createFieldTools,writeHosts,readHosts} from './field-tools.mjs';
import {createFireControl,readAlternative,createAirQuality,supportsBurst,semiAuto,focusedDamage,projectileCount,
 triggerDelay,followThrough,contactSweep} from './weapon-tactics.mjs';
import {createOrdnance,isMine,isMissile,ballisticFlight,burnCharge,stunCharge,tethered,fused,blastProfile,
 mineSees,boltKind,contactNormal,projectileSpeed,copyProjectile,readProjectiles,sweepDistance} from './ordnance.mjs';
import {createProtection,equipmentLoad} from './ballistic-plates.mjs';
import {strideOf,gripOf,localInjury,treatInjury} from './crew-injuries.mjs';
import {createFireteam,sentryRoute} from './fireteam.mjs';
import {createSurvival,zoneOfHit,woundOf,haul,HEAVY,LOW,KIT_HEALTH,DRAG_SPEED,DRAG_REACH,EXIT_SAFE} from './survival.mjs';
import {moveBody} from '../core/collision.mjs';
import {HANGAR_MODEL_PARTS} from './aboard-plan.mjs';
import {FIELD_GEAR_LIMITS} from '../core/field-gear.mjs';
import {createAdaptiveXenomorph,createEnemyUnit} from '../core/xeno-ai.mjs';
import {createContactMemory} from './field-contact.mjs';
import {createFieldDefence} from './field-defence.mjs';
import {createCasteCombat,eligibleHost} from './field-castes.mjs';
import {createEncounterDrill,practiceMachine} from './encounter-drill.mjs';
import {createDrillActions} from './field-encounters.mjs';
import {createPursuit} from './field-pursuit.mjs';
import {createFieldEnemies} from './field-enemies.mjs';
import {createUscmArsenalLoadout,USCM_ARSENAL_1TO1,USCM_ALTERNATE_ARMS,weaponSpec,AUX_BURNER_CAPACITY} from '../core/arsenal-1to1.mjs';
import {createMedicalSurvivalSession} from '../core/medical-survival.mjs';
import {createSulacoArchiveSession} from '../core/historical-archives.mjs';
import {tracesFor,crisisOf,TRACE_SECONDS} from './traces.mjs';
import {createDiegeticTerminalSession} from '../core/diegetic-terminal.mjs';
import {attachAccess} from './access-control.mjs';
import {doorSolids,stepDoor} from './bulkheads.mjs';
import {placeDevices,deviceBoxes,aimedDevice,aimedPanel,workPanel,doorShut,doorWanted,CHOICE_SECONDS,GRAVITY_SECONDS,GRID_BUDGET,FORCE_SECONDS} from './devices.mjs';
import {createRig,parkSpot} from './vehicles.mjs';
import {createMissionSite,createNav,clearLine,rayDistance,rng,propSize} from './site.mjs';
import {aimedWell,twinOf,wellToward,climbStep,WELL_SECONDS,physicalPoint} from './wells.mjs';

export {FIELD_ENEMIES as ENEMIES};
const FIELD_ENEMIES=Object.freeze({
 drone:{hp:75,speed:4.7,damage:15,reach:1.7,family:'xeno',caste:'drone',acid:1,height:2},
 warrior:{hp:120,speed:4.5,damage:20,reach:1.8,family:'xeno',caste:'warrior',acid:1.2,height:2.2},
 runner:{hp:60,speed:6.2,damage:13,reach:1.6,family:'xeno',caste:'runner',acid:.8,height:1.2},
 praetorian:{hp:460,speed:3.9,damage:30,reach:2.4,family:'xeno',caste:'praetorian',acid:1.8,height:3},
 queen:{hp:1300,speed:3.5,damage:40,reach:3.2,family:'xeno',caste:'queen',acid:2.6,height:4.4},
 neomorph:{hp:80,speed:5.8,damage:15,reach:1.6,family:'xeno',caste:'runner',acid:0,height:1.7},
 bigchap:{hp:160,speed:4.9,damage:34,reach:1.9,family:'xeno',caste:'drone',acid:1.4,height:2.2},
 crusher:{hp:420,speed:5.4,damage:32,reach:2.1,family:'xeno',caste:'runner',acid:1.6,height:1.9},
 predalien:{hp:300,speed:4.4,damage:30,reach:2,family:'xeno',caste:'warrior',acid:1.4,height:2.5},
 facehugger:{hp:12,speed:5.2,damage:0,reach:1.1,family:'xeno',caste:'runner',acid:.4,height:.3,latch:true},
 joe:{hp:160,speed:1.7,damage:16,reach:1.5,family:'unit',archetype:'working_joe',height:1.85},
 merc:{hp:100,speed:2.7,damage:7,reach:22,family:'unit',archetype:'wy_mercenary',ranged:true,height:1.8},
 pirate:{hp:80,speed:2.6,damage:6,reach:19,family:'unit',archetype:'seegson_security',ranged:true,height:1.8},
 chestburster:{hp:14,speed:5.6,damage:5,reach:.8,family:'xeno',caste:'runner',acid:.3,height:.35},
 yautja:{hp:420,speed:4.4,damage:26,reach:2,family:'unit',archetype:'wy_mercenary',cloak:true,height:2.2}
});
// seconds between shots, range, spread (rad), pellets
export const FIRE=Object.freeze({...catalogFire,m41a_pulse_rifle:[.095,70,.014,1],m56_smartgun:[.06,80,.01,1],m37a2_shotgun:[.85,18,.05,8],m240_incinerator:[.1,8.5,.12,1],m4a3_service_pistol:[.24,45,.01,1],
 m41ae2_heavy_rifle:[.085,75,.02,1],m4ra_battle_rifle:[.2,95,.005,1],m42a_scope_rifle:[1.15,160,.0015,1],m39_submachine_gun:[.065,38,.026,1],nsg23_assault_rifle:[.12,85,.009,1],vp70_pistol:[.16,42,.013,1],dv303_bolt_gun:[1.4,30,.004,1],m83_sadar:[1.6,120,.004,1]});
// Seconds with the hands busy; kick per shot; how far the report carries.
const HANDLING={m56_smartgun:[4.2,.12,55],m37a2_shotgun:[2.6,1,45],m240_incinerator:[2.1,.16,22],m41ae2_heavy_rifle:[3.6,.13,50],m4ra_battle_rifle:[2.3,.38,48],m42a_scope_rifle:[2.8,1.1,55],m39_submachine_gun:[1.7,.12,36],nsg23_assault_rifle:[2,.2,45],vp70_pistol:[1.5,.2,36],dv303_bolt_gun:[2.2,1.2,18],m83_sadar:[4.2,1.5,70]},handling=id=>HANDLING[id]??(armProfile(id)?.legacy?[2.1,.16,45]:armProfile(id).handling);
// Project trajectory tuning; these are gameplay values, not measured film specifications.
export const GRENADE_FLIGHT=Object.freeze({speed:28,gravity:9.81,life:6,radius:5.5,damage:110});
// Project handling and conservative chassis clearance, in metres; the animated claws use their separate strike/visibility check.
export const LOADER_HANDLING=Object.freeze({speed:2.6,radius:1,height:3.1,eye:2.5,strikeHeight:2,strikeReach:3.6});
// The GLB muzzle is relative to the head pivot. Rates, arc, ammunition and support tolerances are project tuning.
export const SMARTGUN_HANDLING=HMS_RULES;
export const SENTRY_SERVICE=Object.freeze({reach:2.4,orient:1.15,reload:3.2,recover:2});
// The physical command station's reach and gaze cone are project interaction tuning.
export const SENTRY_CONSOLE_HANDLING=Object.freeze({reach:2.6,halfCone:.65});
export const SENTRY_HANDLING=Object.freeze({pivot:.62,muzzle:Object.freeze([-.105,.37,.54]),halfArc:Math.PI/2,pitchLimit:.65,turnRate:2.4,pitchRate:1.5,alignment:.025,range:22,damage:16,chance:.7,cadence:.09,capacity:500,deployDistance:2,clearance:.72,height:1.34,supportTolerance:.08,maxCount:16});
const sentryDelay=t=>[306,307].includes(armProfile(t.issue)?.base)?FIRE[t.issue][0]:SENTRY_HANDLING.cadence;
export function sentryMuzzle(t){
 const yaw=t.aimYaw??t.yaw,pitch=t.aimPitch??0,[x,y,z]=SENTRY_HANDLING.muzzle,c=Math.cos(pitch),p=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),forward=z*c-y*p;
 return [t.x+x*cy+forward*sy,(t.y??0)+SENTRY_HANDLING.pivot+y*c+z*p,t.z-x*sy+forward*cy];
}
// Conservative part envelopes of the decoded UA571-C (7d618ccc…); game adaptation,
// not surveyed film dimensions. Include the separate battery and rotating head.
const SENTRY_BODY_PARTS=Object.freeze([
 Object.freeze([-.39251,0,-.40751,.53001,.84160,.48251]),
 Object.freeze([-.23501,0,-.45001,.37252,.69201,.54301])
]);
export function sentryBodyBoxes(t){
 return SENTRY_BODY_PARTS.map((a,i)=>{
  const yaw=i?(t.aimYaw??t.yaw):t.yaw,pitch=i?(t.aimPitch??0):0,c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),points=[];
  for(const x of [a[0],a[3]])for(const y of [a[1],a[4]])for(const z of [a[2],a[5]]){
   const yy=y*cp+z*sp,zz=z*cp-y*sp;points.push([t.x+x*c+zz*s,(t.y??0)+(i?SENTRY_HANDLING.pivot:0)+yy,t.z-x*s+zz*c]);
  }
  return {min:[0,1,2].map(k=>Math.min(...points.map(p=>p[k]))),max:[0,1,2].map(k=>Math.max(...points.map(p=>p[k])))};
 });
}

export const SQUAD_NAMES=Object.freeze({lindholm:'Lindholm',zielinski:'Zielinski',marceau:'Marceau',deshmukh:'Deshmukh',mensah:'Mensah',alden3:'ALDEN-3'});
export const VEHICLE_SEATS=Object.freeze(['turret','drive','command']);
export const SQUAD_ORDERS=Object.freeze(['follow','hold','advance','regroup','task','evacuate']);
// What crawls on walls and ceilings when it has somewhere to climb.
const CLIMBERS=new Set(['drone','warrior','runner']);
const RUSHES=4,RUSH_EVERY=16,RUSH_OF={hive_incursion:'drone',wy_blockade:'merc',upp_raider:'pirate',emp_outage:'joe'};
const LOOT=['ammo','med','intel','intel'];
const USE_SECONDS={use:2.2,take:.7,scan:2.6,weld:3.6,choice:CHOICE_SECONDS};
// Project stream diffusion and brief accepted-shot continuity, not franchise measurements.
const FLAME_HALF_ANGLE=.12,FLAME_LINGER=.12;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function createFieldOperation({mission,seed=2179,arsenal=null,medical=null,squad=[],resume=null,turret=false,difficulty=1,perks={},roster={},ride=null,landingPose=null,m577Cargo=null,patrolSite=null,instrumentCase}){
 if(!mission?.objectives?.length)throw Error('Invalid mission');
 if(resume&&(resume.version!==1||resume.missionId!==mission.id||!Number.isSafeInteger(resume.objective)||resume.objective<0||resume.objective>mission.objectives.length))throw Error('Invalid field resume');
 if(resume)seed=resume.seed;
 const drill=createEncounterDrill(mission,seed,resume);
 const site=drill?.site??(mission.id==='patrol-surface'&&patrolSite?patrolSite:createMissionSite(mission,seed)),nav=createNav(site),devices=placeDevices(site,mission),r=rng('sim'+mission.id+seed+(resume?.objective??0));
 // Optional wildlife profiles stay local to the landing, outside the campaign bestiary.
 const ENEMIES=drill?{...FIELD_ENEMIES,...drill.profiles}:site.planetary&&site.wildlife?{...FIELD_ENEMIES,...site.wildlife}:FIELD_ENEMIES;
 const pressureSuit=issuePressureSuit(site,mission,resume?.objective??0);
 const keptLanding=resume?resume.landingPose:landingPose;
 if(keptLanding!==undefined&&keptLanding!==null){
  if(site.env!=='surface'||typeof keptLanding!=='object'||!['x','y','z'].every(k=>Number.isFinite(keptLanding[k])&&Math.abs(keptLanding[k])<100000))throw Error('Invalid landing pose');
  site.landingPose={x:keptLanding.x,y:keptLanding.y,z:keptLanding.z};
 }
 // Each physical Hadley tube is recorded once. Older completed medlab saves retain their progress.
 const specimens=site.specimens??[],specimenObjective=mission.objectives.findIndex(o=>o.stage==='hh_medlab'),savedSpecimens=resume?.specimens!==undefined?resume.specimens:(resume?.objective>specimenObjective&&specimenObjective>=0?specimens.map(q=>q.id):[]);
 if(!Array.isArray(savedSpecimens)||savedSpecimens.some(id=>typeof id!=='string'||!specimens.some(q=>q.id===id))||new Set(savedSpecimens).size!==savedSpecimens.length||resume&&specimenObjective>=0&&(resume.objective<specimenObjective&&savedSpecimens.length>0||resume.objective>specimenObjective&&savedSpecimens.length!==specimens.length||resume.objective===specimenObjective&&specimens.length>0&&savedSpecimens.length===specimens.length))throw Error('Invalid field specimens');
 for(const q of specimens)q.recorded=savedSpecimens.includes(q.id);
 let workingSpecimen=null;
 const welds=new Map(),legacyBarricade=mission.id==='homage-hadley'&&resume?.objective>1?site.points[1].doorId:null,savedWelds=resume?.welds!==undefined?resume.welds:legacyBarricade?[{id:legacyBarricade,welded:true}]:[];
 if(!Array.isArray(savedWelds)||savedWelds.length>site.doors.length||savedWelds.some(q=>!q||typeof q.id!=='string'||typeof q.welded!=='boolean'||!site.doors.some(d=>d.id===q.id))||new Set(savedWelds.map(q=>q.id)).size!==savedWelds.length)throw Error('Invalid field welds');
 for(const q of savedWelds){const d=site.doors.find(d=>d.id===q.id);d.welded=q.welded;d.open=0;nav.setDoor(d,d.welded);welds.set(d.id,d.welded);}
 const gun=createUscmArsenalLoadout(resume?.arsenal??arsenal);const med=createMedicalSurvivalSession(resume?.medical??medical);
 const body=createSurvival(resume?.survival??null,{synthetic:Boolean(perks.airless)}),bodyFactors=()=>body.factors(med.state);
 let flame=null;
 const armed=!mission.unarmed,allowed=mission.weapons??[...new Set([...Object.keys(USCM_ARSENAL_1TO1),...Object.keys(USCM_ALTERNATE_ARMS),...gun.state.carriedWeapons,...gun.droppedIds])];
 // A vacuum or diving suit uses the environmental seal. Cosmetic masks
 // cannot substitute for it, nor does the suit spend the ship's M3 plates.
 const protection=pressureSuit||mission.archiveIsolated?null:
  createProtection(perks.equipment,resume?.equipment,resume?.armor);
 const gear=protection?.parts??{};
 const sight=createSight({equipped:perks.hms??resume?.sight?.equipped??true,integrity:perks.sightIntegrity??100,saved:resume?.sight});
 const canOwn=id=>armed&&allowed.includes(id)&&Boolean(mission.weapons||gun.isDropped(id)||gun.state.carriedWeapons.includes(id));
 const canEquip=id=>canOwn(id)&&!gun.isDropped(id);
 if(mission.weapons&&(!resume||!mission.weapons.includes(gun.state.activeWeapon)))gun.equipWeapon(mission.weapons[0]);
 const grid=devices.some(d=>d.circuit)?createDiegeticTerminalSession({siteId:mission.id,powerBudget:GRID_BUDGET},resume?.grid??{version:1,siteId:mission.id,powerBudget:GRID_BUDGET,circuits:{lights:true,cameras:false,door_locks:false,air_purification:false}}):null;let fed=grid?.state.circuits??{lights:true};site.dark=mission.course==='blackout'||(grid?!fed.lights:false);
 let course=null,fireteam=null;
 const events=[],emit=(type,data={})=>{const e={type,...data};events.push(e);if(events.length>200)events.shift();course?.event(e);fireteam?.hear(e);};
 const at=mission.dispatch&&resume?.dispatch?.pose?resume.dispatch.pose:resume&&resume.objective>0?site.points[resume.objective-1]:site.spawn;
 const player={seat:'turret',x:at.x,z:at.z,y:0,vy:0,vx:0,vz:0,yaw:0,pitch:0,health:resume?.health??(Number.isFinite(perks.startHealth)?Math.max(1,Math.min(100,perks.startHealth)):100),armor:protection?.score()??resume?.armor??perks.armorLimit??100,crouch:false,grounded:true,moving:0,medkits:resume?.medkits??perks.medkits??3,down:0,revives:0,
  torch:true,tracker:false,welding:null,suit:100,oxygen:100,cooldown:0,reloading:0,latched:null,recoil:0,vehicle:false,loader:false,use:0,turrets:resume?.sentryKits??Math.max(mission.sentryKit??0,(turret?1:0)+(perks.turrets??0)),kills:resume?.kills??0,shots:0,hits:0};
 player.unarmed=!gun.equipped;
 if(gun.dropped.some(q=>!canOwn(q.weapon)||q.time>(resume?.time??0)+.001)||
    player.unarmed&&(resume?.weaponHandling||resume?.handPose||allowed.some(id=>gun.state.carriedWeapons.includes(id))))throw Error('Invalid weapon locations');
 if(resume?.smartgunMode!==undefined&&!['auto','manual'].includes(resume.smartgunMode))throw Error('Invalid smartgun mode');
 const mount=createSmartMount(site,player,emit,resume?.smartMount);
 const smart={mode:resume?.smartgunMode??'auto',targetId:null,elapsed:0};
 let triggerHeld=false,burst=0,spinTime=0,spinNoise=0,receipt=null;
 const paired=()=>gun.mods.paired||armProfile(gun.active).base===266;
 const pairedReady=()=>paired()&&canEquip('m240_incinerator')&&gun.state.carriedWeapons.includes('m240_incinerator');
 function toggleAssist(){
  smart.mode=smart.mode==='auto'?'manual':'auto';smart.targetId=null;smart.elapsed=0;
  emit('smartgunMode',{mode:smart.mode});emit('checkpoint',{reason:'smartgun'});
 }
 function equip(id){
  if(player.loader||player.vehicle||!canEquip(id))return false;
  player.tracker=false;sentryWork=null;smart.targetId=null;smart.elapsed=0;burst=0;spinTime=0;
  gun.equipWeapon(id);player.unarmed=false;player.holstered=false;flame=null;emit('equip',{id});return true;
 }
 let time=resume?.time??0,objective=resume?.objective??0,stage='active',status='active',nextId=1,order='follow',orderPoint=null,holdLeft=0,waveAt=0,seized=0,noise=null,ambient=0;
 const sulaco=mission.id==='archive-sulaco'?createSulacoArchiveSession(resume?.sulaco??{version:1,archiveId:'archive-sulaco',powerLoaderEquipped:objective>0,queenPinned:objective>1,airlockFlushed:objective>2}):null;
 const keptQueen=sulaco?resume?.sulaco?.queen:null;
 if(sulaco&&resume?.sulaco?.airlockAge!==undefined&&(!Number.isFinite(resume.sulaco.airlockAge)||resume.sulaco.airlockAge< -1||resume.sulaco.airlockAge>3.2))throw Error('Invalid Sulaco airlock checkpoint');
 if(keptQueen&&(!['x','y','z','grapple'].every(k=>Number.isFinite(keptQueen[k]))||keptQueen.grapple<0||keptQueen.grapple>1||keptQueen.pinAge!==undefined&&(!Number.isFinite(keptQueen.pinAge)||keptQueen.pinAge<0||keptQueen.pinAge>1.2)||keptQueen.pinFrom!==undefined&&(!Array.isArray(keptQueen.pinFrom)||keptQueen.pinFrom.length!==3||!keptQueen.pinFrom.every(Number.isFinite))))throw Error('Invalid Sulaco queen checkpoint');
 const queenSave=keptQueen?{x:keptQueen.x,y:keptQueen.y,z:keptQueen.z,grapple:keptQueen.grapple,pinned:Boolean(keptQueen.pinned),pinAge:keptQueen.pinAge,pinFrom:keptQueen.pinFrom?[...keptQueen.pinFrom]:undefined}:null;
 let airlockAge=sulaco?.state.airlockFlushed?Math.max(0,Number(resume?.sulaco?.airlockAge)||0):-1;
 if(sulaco)player.loader=sulaco.state.powerLoaderEquipped&&!sulaco.state.airlockFlushed;
 const savedProjectiles=resume?.projectiles??[];let projectileSerial=resume?.projectileSerial??0;
 const projectiles=readProjectiles(savedProjectiles,projectileSerial,canOwn,site.gravityMps2?{...GRENADE_FLIGHT,gravity:site.gravityMps2}:GRENADE_FLIGHT);
 const savedSentries=resume?.sentries!==undefined?resume.sentries:[];
 if(resume?.sentryKits!==undefined&&!Number.isSafeInteger(resume.sentryKits)||!Number.isSafeInteger(player.turrets)||player.turrets<0||player.turrets>SENTRY_HANDLING.maxCount||!Array.isArray(savedSentries)||savedSentries.length>SENTRY_HANDLING.maxCount||savedSentries.some(q=>!q||typeof q.id!=='string'||!q.id||q.id.length>64||!['x','y','z','yaw','aimYaw','aimPitch','cool'].every(k=>Number.isFinite(q[k]))||Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(q.z))>1e6||Math.abs(q.yaw)>Math.PI+.000001||Math.abs(q.aimYaw)>Math.PI+.000001||Math.abs(wrap(q.aimYaw-q.yaw))>SENTRY_HANDLING.halfArc+.000001||Math.abs(q.aimPitch)>SENTRY_HANDLING.pitchLimit||!Number.isSafeInteger(q.rounds)||q.rounds<0||q.rounds>SENTRY_HANDLING.capacity||q.cool<0||q.cool>sentryDelay(q)||q.enabled!==undefined&&typeof q.enabled!=='boolean'||q.firing!==undefined&&(!Number.isFinite(q.firing)||q.firing<0||q.firing>.1))||new Set(savedSentries.map(q=>q.id)).size!==savedSentries.length)throw Error('Invalid field sentries');
 const fromArms=savedSentries.filter(t=>t.issue!==undefined);
 if(new Set(fromArms.map(t=>t.issue)).size!==fromArms.length||fromArms.some(t=>!canOwn(t.issue)||armProfile(t.issue)?.kind!=='sentry'||t.rounds>weaponSpec(t.issue).magCapacity))throw Error('Invalid issued sentry');
 const sentryInventory=resume?.sentryInventory!==undefined?structuredClone(resume.sentryInventory):Array(player.turrets).fill(SENTRY_HANDLING.capacity);
 if(!Array.isArray(sentryInventory)||sentryInventory.length!==player.turrets||sentryInventory.some(n=>!Number.isSafeInteger(n)||n<0||n>SENTRY_HANDLING.capacity))throw Error('Invalid sentry inventory');
 let sentryWork=null;
 const choices={...(resume?.choices??{})},enemies=[],pools=[],flares=[],turrets=savedSentries.map(({id,x,y,z,yaw,aimYaw,aimPitch,rounds,cool,enabled=true,issue})=>({id,x,y,z,yaw,aimYaw,aimPitch,rounds,cool,enabled,firing:0,...(issue?{issue}:{})})),civilians=[],eggs=[],cocoons=[],loot=[],seen={...(resume?.seen??{})};
 let contact=Boolean(resume?.contact),lowest=resume?.lowest??player.health,intel=resume?.intel??0,infectedSaved=0,partial=null;const work=perks.work??1;
 if(resume&&Object.hasOwn(resume,'supply')&&![0,1].includes(resume.supply))throw Error('Invalid field supply');
 let civiliansSaved=resume?.civiliansSaved??0,civiliansLost=resume?.civiliansLost??0,fail=null,supply=drill?0:resume?.supply??1,joined=false;
 const selectedSquad=resume?.fireteam?Object.keys(resume.squad??{}):squad;
 const mates=[...new Set(selectedSquad)].filter(id=>(Object.hasOwn(SQUAD_NAMES,id)||Object.hasOwn(roster,id))&&!mission.solo&&!mission.unarmed).slice(0,3).map((id,i)=>({id,name:roster[id]?.name??SQUAD_NAMES[id],aim:roster[id]?.aim??(id==='alden3'?.72:.56),work:roster[id]?.work??(id==='mensah'?1.7:1),medic:roster[id]?.medic??id==='marceau',face:roster[id]?.recruit??null,x:site.spawn.x+(i-1)*1.3,z:site.spawn.z-1.2,y:0,yaw:0,hp:resume?.squad?.[id]??roster[id]?.hp??130,max:roster[id]?.hp??130,cool:0,down:0,moving:0,firing:0,synthetic:id==='alden3'}));
 if(resume)mates.forEach((m,i)=>{const c=nav.center(nav.snap(at.x+(i-1)*1.2,at.z-1.4));m.x=c.x;m.z=c.z;});
 if(resume&&Object.hasOwn(resume,'m577Cargo')&&resume.m577Cargo===null)throw Error('Invalid M577 cargo state');
 const cargoState=resume?.m577Cargo??m577Cargo,cargoApc=cargoState!==null&&cargoState!==undefined;
 if(cargoApc){site.m577Cargo=true;for(let i=site.boxes.length;i--;)if(site.boxes[i].id==='m577')site.boxes.splice(i,1);}
 function readCargo(q){
  if(!q||typeof q!=='object'||Array.isArray(q)||!['x','z'].every(k=>Number.isFinite(q[k])&&Math.abs(q[k])<100000))throw Error('Invalid M577 cargo pose');
  const v={x:q.x,z:q.z,y:q.y??site.ground(q.x,q.z)+.01193,yaw:q.yaw??0,pitch:q.pitch??0,roll:q.roll??0,hp:q.hp??300,speed:q.speed??0,cool:q.cool??0,steer:q.steer??0,transportLocked:q.transportLocked??false,cargoSecured:q.cargoSecured??false,phase:q.phase??'deployed',siteId:q.siteId??site.id,...(q.gun!==undefined?{gun:q.gun}:{})};
  if(!['y','yaw','pitch','roll','speed','cool','steer'].every(k=>Number.isFinite(v[k])&&Math.abs(v[k])<100000)||!Number.isFinite(v.hp)||v.hp<0||v.hp>300||Math.abs(v.pitch)>Math.PI/2||Math.abs(v.roll)>Math.PI/2||Math.abs(v.speed)>100||v.cool>1||q.gun!==undefined&&(!Number.isFinite(q.gun)||Math.abs(q.gun)>100000)||typeof v.transportLocked!=='boolean'||typeof v.cargoSecured!=='boolean'||!['phase','siteId'].every(k=>typeof v[k]==='string'&&v[k].length>0&&v[k].length<=128)||resume?.m577Cargo&&['transportLocked','cargoSecured'].some(k=>typeof q[k]!=='boolean'))throw Error('Invalid M577 cargo state');
  if(q.operator!==undefined){const o=q.operator;if(!o||typeof o!=='object'||!['x','y','z','yaw','pitch'].every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<100000)||Math.abs(o.pitch)>1.45||typeof o.boarded!=='boolean'||!VEHICLE_SEATS.includes(o.seat)||o.boarded&&v.hp<=0)throw Error('Invalid M577 cargo operator');}
  return v;
 }
 if(cargoApc&&resume?.ride)throw Error('M577 cargo cannot replace a saved generic ride');
 let rig=null,vehicle=cargoApc?readCargo(cargoState):mission.vehicle&&ride!==false&&!ride&&!resume?.ride?{x:9,z:-50,yaw:0,speed:0,hp:300,cool:0}:null;
 if(vehicle&&!cargoApc&&resume&&objective>0){vehicle.x=at.x+4;vehicle.z=at.z-5;}
 if(cargoApc&&cargoState.operator){const o=cargoState.operator;Object.assign(player,{x:o.x,y:o.y,z:o.z,yaw:o.yaw,pitch:o.pitch,vehicle:o.boarded,seat:o.seat});if(o.boarded)Object.assign(player,{x:vehicle.x,y:vehicle.y,z:vehicle.z});}
 const cargoReady=()=>!cargoApc||vehicle.hp<=0||vehicle.cargoSecured;
 function cargoCheckpoint(){return {...Object.fromEntries(['x','y','z','yaw','pitch','roll','hp','speed','cool','steer','transportLocked','cargoSecured','phase','siteId'].map(k=>[k,vehicle[k]])),...(vehicle.gun!==undefined?{gun:vehicle.gun}:{}),lost:vehicle.hp<=0,operator:{x:player.vehicle?vehicle.x:player.x,y:player.vehicle?vehicle.y:player.y,z:player.vehicle?vehicle.z:player.z,yaw:player.yaw,pitch:player.pitch,boarded:player.vehicle,seat:player.seat}};}
 function syncM577Cargo(){
  if(!cargoApc)return;
  for(let i=site.boxes.length;i--;)if(site.boxes[i].owner==='cargo-apc')site.boxes.splice(i,1);
  const cp=Math.cos(vehicle.pitch),sp=Math.sin(vehicle.pitch),cr=Math.cos(vehicle.roll),sr=Math.sin(vehicle.roll),cy=Math.cos(vehicle.yaw),sy=Math.sin(vehicle.yaw);
  for(const [name,x0,y0,z0,x1,y1,z1] of HANGAR_MODEL_PARTS.m577){const pts=[];for(const x of [x0,x1])for(const y of [y0,y1])for(const z of [z0,z1]){const a=x*cr-y*sr,b=x*sr+y*cr,c=b*cp-z*sp,d=b*sp+z*cp;pts.push([vehicle.x+a*cy+d*sy,vehicle.y+c,vehicle.z-a*sy+d*cy]);}site.boxes.push({id:'cargo-apc:'+name,owner:'cargo-apc',mat:'prop',min:[0,1,2].map(k=>Math.min(...pts.map(p=>p[k]))),max:[0,1,2].map(k=>Math.max(...pts.map(p=>p[k])))});}
 }
 syncM577Cargo();
 const access=attachAccess(site,{devices,mission,saved:resume?.access,technician:!!perks.technician,shift:seed,
  signal:(type,e)=>{
   emit(type,e);
   if(type==='grip'||e.what==='locked')makeNoise(e.x,e.z,e.what==='locked'?14:7);
   if(e.what==='release'||e.what==='locked'||e.what==='linked')emit('checkpoint',{reason:'keypad'});
  }
 });
 // Back at a finished device: step beside it, not inside.
 if(resume&&objective>0&&deviceBoxes(devices,player.x,player.z).length){const c=nav.center(nav.snap(at.x,at.z-1.1));player.x=c.x;player.z=c.z;}
 const near=(x,z,k=3.2)=>site.boxes.filter(b=>x>b.min[0]-k&&x<b.max[0]+k&&z>b.min[2]-k&&z<b.max[2]+k);
 const doorBoxes=(x,z,own=false)=>{
  const leaves=[];
  for(const d of site.doors){
   if(Math.abs(d.x-x)>4||Math.abs(d.z-z)>4)continue;
   if(d.motion&&(d.pad||d.motion.jammed||d.motion.hand))leaves.push(...doorSolids(d));
   else if(d.welded||own===true&&doorShut(d)||own==='foe'&&(fed.door_locks||d.welding)&&d.open<.5)leaves.push(...doorSolids(d,0));
  }
  return leaves;
 };
 const sentryBoxes=()=>turrets.flatMap(sentryBodyBoxes);
 function slide(o,dx,dz,radius=.36,height=1.7){
  if(o.anchored!==undefined){
   if(o.anchored||o.casteAction?.move==='release')return [true,false,true];
   radius=1.12;height=ENEMIES.queen.height;
  }
  const y=o.ai&&o.climb>0?floor(o.x,o.z):o.y??0,s=moveBody([o.x,y+.05,o.z],[dx,0,dz],[...near(o.x,o.z).filter(b=>!o.cargoChassis||b.owner!=='cargo-apc'),...sentryBoxes(),...doorBoxes(o.x,o.z,o===player?true:o.ai?'foe':false),...(o===player?deviceBoxes(devices,o.x,o.z):[]),...(rig&&o===player?rig.boxes(o):[])],{radius,height:Math.max(height,radius*2)});o.x=s.position[0];o.z=s.position[2];return s.blocked;}
 const floor=(x,z)=>site.ground(x,z);
 const offhand=createOffhand(emit);
 const retainPistol=()=>armed&&gun.equipped&&!hands.busy&&!player.holstered&&!player.unarmed&&trackerSidearm(armProfile(gun.active));
 let deferredReload=null;
 const hands=createHands({gun,player,handling,emit,swap:equip,allowed:canEquip,read:resume?.weaponHandling,stance:resume?.handPose,
  noise:d=>makeNoise(player.x,player.z,d),
  point:()=>{
   const yaw=player.yaw+.24,dir=[Math.sin(yaw),0,Math.cos(yaw)],from=[player.x,player.y+.85,player.z];
   const dist=Math.max(0,rayDistance(site,from,dir,.92)-.12),x=from[0]+dir[0]*dist,z=from[2]+dir[2]*dist,y=floor(x,z);
   return Number.isFinite(y)&&Math.abs(y-player.y)<2?{x,y,z,yaw}:{x:player.x,y:player.y,z:player.z,yaw};
  }});
 function changeHands(){
  hands.cancel();offhand.reset();deferredReload=null;flame=null;triggerHeld=true;burst=0;spinTime=0;
  smart.targetId=null;smart.elapsed=0;player.tracker=false;
  player.firing=false;player.aiming=false;player.unarmed=!gun.equipped;
  // Drawing the next issued arm takes the same time as drawing from the belt.
  player.holstered=!player.unarmed;
  if(gun.equipped)hands.start('holster');
 }
 function dropWeapon(){
  if(!armed||player.unarmed||status!=='active'||player.choosing||player.holstered||player.down>0||
   player.loader||player.vehicle||player.carry||player.climb||player.latched||player.welding||
   player.grip||player.tracker||offhand.occupied||access.active||body.s.care||body.s.drag||sentryWork||
   !player.grounded||Math.abs(floor(player.x,player.z)-player.y)>.58)return false;
  const point=releasePoint(site,player,gun.active,time,gun.dropped);
  const item=gun.dropWeapon(point,allowed);
  if(!item)return false;
  changeHands();makeNoise(item.x,item.z,armProfile(item.weapon).heavy?9:5);
  emit('weaponDrop',item);emit('checkpoint',{reason:'weaponDrop'});
  return true;
 }
 function pickupWeapon(input){
  if(!gun.dropCount||hands.action&&!player.holstered||body.s.care||body.s.drag||offhand.occupied)return false;
  const q=reachWeapon(site,player,gun,time);if(!q)return false;
  player.prompt='recoverWeapon';player.groundItem=q;player.use=0;
  if(input.usePressed&&gun.recoverWeapon(q.weapon)){
   changeHands();player.reach=.36;player.prompt=null;player.groundItem=null;
   emit('weaponRecovered',q);emit('checkpoint',{reason:'weaponDrop'});
  }
  return true;
 }
 function pickupMagazine(){
  if(!gun.feeds.size||player.vehicle||player.carry||player.reloading>0||player.welding)return null;
  let best=1.65,item=null;
  for(const q of gun.feeds.ground){
   const dx=q.x-player.x,dz=q.z-player.z,d=Math.hypot(dx,dz);
   if(d>best||Math.abs(q.y-player.y)>1||dx*Math.sin(player.yaw)+dz*Math.cos(player.yaw)<-.15)continue;
   if(!clearLine(site,player,q,{y0:player.y+.68,y1:q.y+.14}))continue;
   item=q;best=d;
  }
  return item;
 }
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const eye=o=>(o.y??0)+(o.climb>.5?-.9:o.loader?LOADER_HANDLING.eye:o.crouch?1:1.5);
 const sees=(a,b,vision=true)=>{
  const hull=hostiles.hull(a,b),target=hull??b,d=dist(a,target);
  if(d>weather.state.sightRange||hostiles.obscured(a,target))return false;
  // Rays from or toward the occupied cargo chassis exclude only its own solids.
  const trace=cargoApc&&(b===player&&player.vehicle||a.cargoChassis===true)?{...site,boxes:site.boxes.filter(q=>q.owner!=='cargo-apc')}:site;
  // A plate is a valid target only on this side of a solid obstacle.
  // Never use the chassis proxy to bypass intervening glass or walls.
  if(hull&&!clearLine(trace,a,b,{y0:eye(a),y1:eye(b),vision}))return false;
  return (hull&&d<.04)||clearLine(trace,a,target,{y0:eye(a),y1:hull?.mid??eye(b),vision});
 };
 const reachTo=(a,b)=>dist(a,hostiles.hull(a,b)??b)-(rig&&b===player?rig.girth(a):0);
 const makeNoise=(x,z,range,shot=false)=>{if(!shot&&x===player.x&&z===player.z)range*=perks.noise??1;range=weather.audibility(range);if(!noise||time>=noise.until||range>=noise.range)noise={x,z,range,shot,until:time+.35};};

 function spawnEnemy(kind,x,z,extra={}){
  const p=ENEMIES[kind];if(!p)throw Error('Unknown enemy '+kind);
  const c=nav.center(nav.snap(x,z)),stalker=Boolean(extra.stalker),hp=Math.round(p.hp*(p.family==='xeno'?1+.06*(mission.level-1):1)*(difficulty>1?1.2:difficulty<1?.8:1));
  const e={id:'e'+nextId++,kind,x:c.x,z:c.z,y:floor(c.x,c.z),yaw:r()*6.28,hp,max:hp,awake:false,cool:.6+r(),think:r()*.3,moving:0,attack:0,hidden:false,vent:0,stalker,
   ai:p.family==='xeno'?createAdaptiveXenomorph('x'+nextId,{caste:p.caste,tier:stalker?'stalker':'swarm'}):p.spec?.machine?practiceMachine('u'+nextId,p):createEnemyUnit('u'+nextId,p.archetype),tag:extra.tag??null,goal:null,cloak:p.cloak?1:0,fled:0,visible:false,climb:0,mid:floor(c.x,c.z)+p.height*.55};
  if(stalker){e.hidden=true;e.vent=10+r()*8;}
  if(p.spec)e.spec=p.spec;
  e.unit=hostiles.unit(e);
  if(e.unit==='upp')Object.assign(e.ai,{faction:'upp',ballisticArmor:.24});
  castes.initialise(e);
  enemies.push(e);return e;
 }
 // A nest is alive: eggs feel footsteps, and the missing hang in the walls.
 const roomAt=(x,z)=>site.roomAt?site.roomAt(x,z):site.rooms.find(m=>Math.abs(m.x-x)<=5&&Math.abs(m.z-z)<=5);
 const roofAt=(x,z)=>{if(site.ceilingAt)return site.ceilingAt(x,z);const room=site.indoor&&roomAt(x,z);return room&&!room.open?(room.tall??site.height):Infinity;};
 const placedEggBodies=new Map();
 if(!mission.archiveIsolated&&!mission.unarmed)for(const q of site.props)if(q.kind==='egg'&&eggs.length<14){q.live=true;const g={id:'g'+eggs.length,x:q.x,z:q.z,y:q.y??0,state:'closed',left:0,hp:20,seed:eggs.length};eggs.push(g);
  // The target resolves egg impacts; its stationary box belongs only to body/navigation queries.
  const proxy=site.boxes.find(b=>b.mat==='prop'&&Math.abs((b.min[0]+b.max[0])/2-q.x)<1e-5&&Math.abs((b.min[2]+b.max[2])/2-q.z)<1e-5);if(proxy){proxy.owner='hive-egg:'+g.id;proxy.queryRole='body';placedEggBodies.set(g.id,proxy);}}
 function syncPlacedEggBodies(){for(const g of eggs){if(g.loose||g.state!=='dead')continue;const proxy=placedEggBodies.get(g.id);if(proxy)proxy.max[1]=g.y+propSize('egg')[1]*eggHuskYScale(g.seed,time,g.diedAt);}}
 // A husk supports feet descending from above; walking into it still meets its body.
 function placedEggSupport(x,z,y,radius){let top=floor(x,z);for(const g of eggs){if(g.loose||g.state!=='dead')continue;const b=placedEggBodies.get(g.id);if(b&&y>=b.max[1]-1e-9&&x+radius>b.min[0]&&x-radius<b.max[0]&&z+radius>b.min[2]&&z-radius<b.max[2])top=Math.max(top,b.max[1]);}return top;}

 const memory=createContactMemory({mission,site,enemies,now:()=>time},resume?.adaptationMemory);
 const local={mission,site,player,enemies,nav,now:()=>time,floor,sees,walk,emit,state:memory.state,audible:r=>weather.audibility(r)};
 const hostiles=createFieldEnemies({...local,mates,civilians,gear,hurtAny,receiver:()=>sight.online(),cast:flameDistance,makeNoise,
  disrupted:e=>instruments.disrupted(e),interference:()=>weather.state,random:r});
 const pursuit=createPursuit({...local,turrets,fieldTo,covered:v=>coveredVent(v),covers,roofAt,roomAt});
 const simulation=drill?{}:null;
 const castes=createCasteCombat({...local,tools:simulation,perks,profiles:ENEMIES,roofAt,slide,reachTo,hull:hostiles.hull,hurtAny,strike,targets:()=>targets()});
 if(simulation)Object.assign(simulation,createDrillActions({...local,profiles:ENEMIES,hostiles,cast:flameDistance,hurtPlayer,castes,pools}));
 const spare=(x,z,k=.55)=>!site.doors.some(d=>Math.hypot(d.x-x,d.z-z)<2.6)&&!site.points.some(q=>Math.hypot(q.x-x,q.z-z)<1.6)&&!near(x,z,k).some(b=>x>b.min[0]-k&&x<b.max[0]+k&&z>b.min[2]-k&&z<b.max[2]+k);
 if(mission.env==='hive'&&!mission.archiveIsolated)for(const m of site.rooms){if(m.kind!=='nest'&&m.kind!=='queen')continue;for(let i=0;i<3&&eggs.length<20;i++){const a=r()*6.28,x=m.x+Math.sin(a)*3,z=m.z+Math.cos(a)*3;if(spare(x,z,.5))eggs.push({id:'g'+eggs.length,x,z,y:0,state:'closed',left:0,hp:20,seed:eggs.length,loose:true});}}
 if(mission.env==='hive'&&!mission.archiveIsolated&&(!resume||resume.hosts)){const deep=[...site.spots].sort((a,b)=>b.depth-a.depth),want=mission.boss?3:2;
  for(const q of deep){if(cocoons.length>=want)break;const c=[[4.1,-2],[-4.1,2],[4.1,2],[-4.1,-2],[2,4.1],[-2,4.1],[2,-4.1],[-2,-4.1]].map(([a,b])=>({x:q.x+a,z:q.z+b,yaw:Math.abs(a)>3?-Math.sign(a)*Math.PI/2:b>0?Math.PI:0})).find(o=>spare(o.x,o.z,.35));
   if(c)cocoons.push({id:'k'+cocoons.length,...c,y:floor(c.x,c.z),state:'held',infected:r()<.5,left:70+r()*80,look:3+cocoons.length*2});}}
 course=createCourse({mission,player,site,gun,enemies,pools,civilians,cocoons,emit,now:()=>time},resume?.course);
 if(site.breakers?.cut.welded)nav.setDoor(site.breakers.cut,true);
 const keptHive=readHiveLife(resume?.hiveLife,site,eggs.filter(q=>!q.loose));
 if(keptHive){eggs.splice(0,eggs.length,...keptHive.eggs);cocoons.splice(0,cocoons.length,...keptHive.cocoons);civilians.push(...keptHive.rescued);infectedSaved=keptHive.infectedSaved;for(const q of [...keptHive.brood,...(keptHive.royals??[])])nextId=Math.max(nextId,Number(q.id.slice(1))+1);}
 // V226 field tools store treatment separately. Accept either legacy format
 // and check the overlapping identities before applying any rescued host.
 if(resume?.hosts!==undefined){
  if(keptHive){
   const shadow=cocoons.map(q=>({...q})),people=[];
   readHosts(shadow,people,resume.hosts);
   if(JSON.stringify(writeHosts(shadow,people))!==JSON.stringify(writeHosts(cocoons,keptHive.rescued)))throw Error('Invalid field host identity');
  }else readHosts(cocoons,civilians,resume.hosts);
 }
 // Things worth a detour: ammunition, dressings, somebody's notes.
 if(!mission.archiveIsolated&&!mission.unarmed&&mission.kind!=='training'){const from=[...site.spots].sort((a,b)=>(b.x*7+b.z*3+seed)%11-(a.x*7+a.z*3+seed)%11);
  for(const q of from){if(loot.length>=LOOT.length)break;const a=r()*6.28,x=q.x+Math.sin(a)*2.6,z=q.z+Math.cos(a)*2.6;if(spare(x,z,.7))loot.push({id:'l'+loot.length,kind:LOOT[loot.length],x,z,y:floor(x,z),taken:false});}}
 // What happened here, told by three things left on the floor of three different rooms.
 const traces=[],told=tracesFor(mission);let solved=false,pressure=0,nextRush=0;
 if(told){const rooms=[...site.spots].sort((a,b)=>(a.x*5+a.z*11+seed*3)%13-(b.x*5+b.z*11+seed*3)%13);
  for(const q of rooms){if(traces.length>=3)break;for(let k=0;k<14;k++){const a=k*2.4+seed,d=1.4+k%4*.7,x=q.x+Math.sin(a)*d,z=q.z+Math.cos(a)*d;if(spare(x,z,.6)&&!loot.some(l=>Math.hypot(l.x-x,l.z-z)<2)&&Math.hypot(site.spawn.x-x,site.spawn.z-z)>4){traces.push({id:'t'+traces.length,index:traces.length,shape:told[traces.length][0],x,z,y:floor(x,z),yaw:a,read:Boolean(resume?.traces?.[traces.length])});break;}}}
  solved=traces.length===3&&traces.every(q=>q.read);}
 // Loose eggs use the existing placed-egg body envelope, after saved poses are restored.
 const solidLooseEggs=eggs.filter(g=>g.loose&&g.state!=='dead');
 if(solidLooseEggs.length){const [w,h,d]=propSize('egg');for(const g of solidLooseEggs){const owner='hive-egg:'+g.id;site.boxes.push({id:owner,owner,queryRole:'body',mat:'prop',min:[g.x-w/2,g.y,g.z-d/2],max:[g.x+w/2,g.y+h,g.z+d/2]});}nav.open.set(createNav(site).open);}
 syncPlacedEggBodies();
 // First population: rooms far from the way in, seen again only by whoever survived.
 const killedBefore=resume?.cleared??0;
 {const list=[];for(const [k,n] of Object.entries(mission.threat))for(let i=0;i<n;i++)list.push(k);
   memory.population(list,killedBefore).forEach(({kind:k,i:slot},i)=>{const s=site.spots[(i*2+1)%site.spots.length]??site.points.at(-1);
    const e=k==='stalker'||k==='stalkerRunner'?spawnEnemy(k==='stalkerRunner'?'runner':mission.homageSite||mission.archiveIsolated?'bigchap':'drone',s.x,s.z,{stalker:true}):
     spawnEnemy(k,s.x+(r()-.5)*4,s.z+(r()-.5)*4,{tag:'ambient'});
    memory.restore(e,'a'+slot);});}
 if(keptHive){
  for(const q of keptHive.brood){if(enemies.some(e=>e.id===q.id))throw Error('Duplicate hive brood identity');const e=spawnEnemy(q.kind,q.x,q.z,{tag:q.tag});Object.assign(e,q);nextId=Math.max(nextId,Number(q.id.slice(1))+1);}
  if(keptHive.latch)player.latched={...keptHive.latch};
 }
 const current=()=>mission.objectives[objective]??null;
 const pointOf=i=>i<mission.objectives.length?site.points[i]:site.exit;
 const nextSpecimen=()=>current()?.stage==='hh_medlab'?specimens.find(q=>!q.recorded):null;

 function spawnGroup(kind,count,center,tag,start=0,silent=false){
  const n=Math.max(1,Math.round(count*(difficulty>1?1.35:difficulty<1?.75:1)));
  const away=site.spots.filter(s=>Math.hypot(s.x-player.x,s.z-player.z)>9&&!sees(player,{x:s.x,z:s.z,y:0})).sort((a,b)=>Math.hypot(a.x-center.x,a.z-center.z)-Math.hypot(b.x-center.x,b.z-center.z));
  for(let i=0;i<n;i++){const s=away[Math.min(away.length-1,i%2)]??center;const e=spawnEnemy(kind,s.x+(r()-.5)*5,s.z+(r()-.5)*5,{tag});e.awake=true;if(e.ai.memory!==undefined)e.ai={...e.ai,memory:[center.x,0,center.z],age:0};
    if(tag==='obj'+objective)memory.restore(e,tag+':'+kind+':'+(start+i));
   }
  if(!silent)emit('contact',{kind});
 }
 const defence=createFieldDefence({mission,site,difficulty,spawn:spawnGroup},resume);
 const distress=mission.dispatch?createIncursion(mission,resume,{player,site,enemies,civilians,sees,emit,rush:n=>spawnGroup(mission.dispatch.enemy,n,player,'rush')}):null;
 function withdraw(){
  if(status!=='active'||!distress||!distress.extract(true))return false;
  player.choosing=false;holdLeft=0;objective=mission.objectives.length;
  beginObjective();emit('checkpoint',{reason:'distress'});return true;
 }
 function beginObjective(){
  const o=current();joined=false;player.use=0;
  const defending=defence.begin(objective);
  if(!o){stage='extract';emit('extract');nextRush=time+12;
   if(distress)distress.extract();
   else if(mission.threat.drone||mission.threat.warrior)spawnGroup('drone',2,site.points.at(-1),'late');
   return;}
  stage='active';const p=site.points[objective];
  if(o.type==='clear'||o.type==='patrol'){const boss=mission.boss&&!mission.objectives.slice(objective+1).some(q=>q.type==='clear'||q.type==='hold');
   if(drill)drill.populate(spawnEnemy,floor);
   else if(site.lanes)site.lanes.forEach(([x,z,travel],i)=>{
    const mannequin=spawnEnemy('merc',x,z,{tag:'obj'+objective});
    if(course)course.setup(mannequin,i);
    else Object.assign(mannequin,{x,z,range:{x,z,travel,index:i},hp:60,max:60,mid:1.29,yaw:Math.PI});
   });
   else if(course?.id==='blackout')for(const [x,z] of site.drones){
    const target=spawnEnemy('joe',x,z,{tag:'obj'+objective});
    target.awake=true;
   }
   else if(sulaco&&o.id==='su_queen'){const q=spawnEnemy('queen',p.x,p.z,{tag:'obj'+objective});Object.assign(q,{archiveQueen:true,grapple:0,...queenSave});}
   else{spawnGroup(o.enemy,o.count,p,'obj'+objective);if(boss)spawnGroup(mission.boss,1,p,'obj'+objective);}}
  if(o.type==='hold'){
   holdLeft=distress&&resume?.objective===objective?resume.dispatch.holdLeft:defending??o.seconds;
   waveAt=o.seconds;
   while(waveAt>holdLeft)waveAt-=o.seconds/2.4;
  }
  if(o.type==='seize'){seized=0;spawnGroup(o.enemy,o.count,p,'obj'+objective);}
  if(o.type==='escort'){const n=choices.tactical_choice==='secure_wy_data'?1:mission.civilians??3;for(let i=civilians.length;i--;)if(!civilians[i].rescued)civilians.splice(i,1);for(let i=0;i<n;i++){const c=nav.center(nav.snap(p.x+(i%3-1)*1.1,p.z+1.2+Math.floor(i/3)));civilians.push({id:'c'+i,x:c.x,z:c.z,y:floor(c.x,c.z),yaw:Math.PI,hp:70,follow:false,moving:0,look:i,safe:false});}}
  emit('objective',{index:objective});
 }
 function finishObjective(value=null){
  const o=current();if(!o)return;
  if(sulaco&&o.id==='su_airlock'&&!sulaco.state.queenPinned)return;
  if(distress&&!distress.progress(o,value,player.device))return;
  if(o.type==='choice')choices[o.stage]=value;
  emit('done',{stage:o.stage,kind:o.type});if(o.id==='su_loader'){player.loader=true;hands.cancel();player.crouch=player.running=false;player.vx=player.vz=player.vy=0;letGo();body.s.care=null;sulaco?.boardPowerLoader();releaseParkedLoader();}
  if(sulaco&&o.id==='su_airlock'){if(!sulaco.flushMainAirlock().ok)return;airlockAge=0;player.loader=false;emit('airlock',{phase:'opening',x:site.airlock.x,z:site.airlock.z});}
  if(o.stage==='hh_barricade')setDoorWeld(site.doors.find(d=>d.id===site.points[objective].doorId),true);
  // Fiorina 161: molten lead, then cold water. The only thing on the planet that kills it.
  if(o.id==='fi_sprinkler')for(const e of enemies)if(e.stalker&&e.hp>0){e.hp=0;e.hidden=false;e.diedAt=time;const q=nav.center(nav.snap(site.points[objective].x+2,site.points[objective].z));e.x=q.x;e.z=q.z;emit('kill',{kind:e.kind,x:e.x,z:e.z,by:'lead'});}
  weather.completed(o.stage);
  objective++;beginObjective();emit('checkpoint');
 }
 function hurtPlayer(amount,kind='laceration',from=null){
  if(status!=='active'||player.down>0)return;
  if(player.vehicle&&rig){amount=rig.hurt(amount,from);if(!(amount>0))return;}
  else if(player.vehicle){vehicle.hp-=amount*.5;if(vehicle.hp<=0){vehicle.hp=0;player.vehicle=false;if(cargoApc){vehicle.speed=0;vehicle.steer=0;const c=dismount();player.x=c.x;player.z=c.z;player.y=floor(c.x,c.z);}emit('vehicleLost');}return;}
  let a=amount*(difficulty>1?1.25:difficulty<1?.7:1);if(player.loader)a*=.35;
  else if(!player.holstered&&!player.unarmed&&player.reloading<=0&&(armProfile(gun.active).kind==='shield'||gun.mods.shield)&&from&&
   Math.abs(wrap(Math.atan2(from.x-player.x,from.z-player.z)-player.yaw))<.97){
    a*=player.aiming?.3:.73;
    const eye=player.y+(player.crouch?.79:1.35);
    emit('guard',{weapon:gun.active,from:[from.x,from.mid??from.y??eye,from.z],
     at:[player.x+Math.sin(player.yaw)*.55,eye,player.z+Math.cos(player.yaw)*.55]});
   }
  if(fireteam?.skills&&from&&['laceration','blunt'].includes(kind))
   a=fireteam.skills.guard(player,a,from,ENEMIES[from.kind]?.ranged?'ballistic':'claw');
  const dx=from?from.x-player.x:0,dz=from?from.z-player.z:0,L=Math.hypot(dx,dz)||1;
  const side=(-dx*Math.cos(player.yaw)+dz*Math.sin(player.yaw))/L;
  const region=()=>zoneOfHit(r(),{low:LOW.includes(from?.kind)||from?.pool===true,side:Math.abs(side)>.35?Math.sign(side):0,crouch:player.crouch});
  if(HEAVY.includes(from?.kind)&&kind==='laceration')kind='blunt';
  let impact=null;
  if(protection){
   // A puncture, splash or blow meets the plate on the same anatomical
   // region later examined by the medic. Air loss bypasses the plates.
   if(from||kind==='acid_burn'){
    const zone=from?.pool?(r()<.5?'left_leg':'right_leg'):region();
    const damage=kind==='acid_burn'?'acid':ENEMIES[from?.kind]?.ranged?'ballistic':kind==='blunt'||kind==='burn'?'blunt':'claw';
    impact=protection.absorb(a,zone,damage,{rear:dx*Math.sin(player.yaw)+dz*Math.cos(player.yaw)<0});
    player.armor=protection.score();a-=impact.absorb;
   }
  }else{
   const absorbed=Math.min(player.armor,a*.4);player.armor-=absorbed;a-=absorbed;
  }
  player.health-=a;lowest=Math.min(lowest,Math.max(0,player.health));
  let zone=null;if(a>=5){
   zone=impact?.zone??region();kind=woundOf(kind,zone,a);med.applyZoneTrauma(zone,kind,Math.min(30,a*.45));body.hit(zone,a,{sealed:pressureSuit||weather.state.hasHelmet,kind});
  }
  if(impact?.changed){
   emit('plate',impact);
   if(player.health>=1)emit('checkpoint',{reason:'plate'});
  }
  if(sight.impact(zone,a,kind)){
   smart.targetId=null;smart.elapsed=0;
   emit('sight',{state:sight.status(),integrity:sight.integrity});emit('checkpoint',{reason:'sight'});
  }
  emit('hurt',{amount:a,...(impact?{impact}:{}),...(zone?{zone,kind}:{}),from:from?{x:from.x,z:from.z}:null});
  if(player.health<=0){player.health=0;player.latched=null;
   if(mates.some(m=>m.hp>0&&!m.down&&!m.extracted)&&player.revives<2){player.down=mates.some(m=>m.medic&&!m.down&&!m.extracted)?4:6;player.revives++;emit('down');}
   else{status='failed';fail='killed';emit('failed',{reason:'killed'});}}
 }
 function hurtMate(m,amount,from=null){
  if(m.down||m.hp<=0||m.extracted||m.aboard)return;
  if(fireteam?.skills){
   amount=fireteam.skills.guard(m,amount,from,ENEMIES[from?.kind]?.ranged?'ballistic':'claw');
   localInjury(m,amount,from);
  }
  m.hp-=amount;m.hitWait=.6;
  if(m.hp<=0){m.hp=0;m.down=1;emit('mateDown',{id:m.id});if(dist(m,player)<20)body.shock(14);}
 }
 function hitEnemy(e,damage,by='player',kind='ballistic',height=null,source=null){
  if(e.hp<=0||e.hidden)return;const p=ENEMIES[e.kind];e.awake=true;e.salvo=time-(e.hurtAt??-5)<.55?(e.salvo??0)+1:1;e.hurtAt=time;
  if(sulaco&&e.archiveQueen){
   if(e.pinned||kind!=='loader'||!player.loader)return;
   // Project encounter timing: loader blows win a grapple; they do not kill the film's queen.
   e.grapple=Math.min(1,(e.grapple??0)+damage/e.max);e.cool=Math.max(e.cool,.65);
   const dx=site.airlock.x-e.x,dz=site.airlock.z-e.z,d=Math.hypot(dx,dz)||1;slide(e,dx/d*.9,dz/d*.9,.7,2.4);
   if(e.grapple>=1&&Math.hypot(e.x-site.airlock.x,e.z-site.airlock.z)<=3.5&&sulaco.grappleQueen().ok){e.pinned=true;e.pinAge=0;e.pinFrom=[e.x,e.y,e.z];emit('airlock',{phase:'pinned',x:e.x,z:e.z});}
   return;
  }
  if(e.stalker){
   e.fled+=damage*(kind==='fire'?3:1);
   if(e.fled>90+Math.min(105,e.ai.adaptation.fire*13))pursuit.fold(e,22+r()*16,'fled');
   return;
  }
  if(by==='player'&&receipt!==null&&damage>0)gun.creditHit(receipt);
  if(e.brittle>time)damage*=1.24;
  if(e.range){course?.hit(e,damage);e.hp-=damage;e.struck=time;}
  else if(p.family==='unit')hostiles.wound(e,e.spec?castes.damage(e,damage,by,kind,height,source):damage,by,kind,height);
  else e.hp-=castes.damage(e,damage,by,kind,height,source);
  if(p.cloak)e.cloak=0;
  if(e.hp<=0){simulation?.rupture(e);castes.interrupt(e,'death');e.hp=0;e.diedAt=time;e.visible=false;if(by==='hostile')memory.state.crossfire++;if(by==='player'&&!e.range?.holdFire)player.kills++;emit('kill',{kind:e.kind,x:e.x,z:e.z,by,...(e.range?{target:true}:{})});
   if(p.acid&&site.zeroG)splash(e,p.acid);else if(p.acid){pools.push({x:e.x,z:e.z,r:.9*p.acid,until:time+9});if(dist(e,player)<1.5*p.acid+.6&&!player.vehicle)hurtPlayer(9*p.acid,'acid_burn',e);}
  }
 }
 function smartReady(){
  return !(player.dazzle>.3)&&!player.unarmed&&mount.ready&&sight.online()&&!hands.busy&&!offhand.occupied&&armProfile(gun.active).smart&&armed&&status==='active'&&
   player.down<=0&&player.reloading<=0&&!player.latched&&!player.loader&&!player.vehicle&&!player.carry&&!player.climb&&
   !player.choosing&&!player.tracker&&!player.welding&&!player.grip&&!access.active&&!body.s.care&&!body.s.drag&&!sentryWork;
 }
 // A target in front intercepts both sight and impact. Range plates have
 // their own narrower silhouette and bull's-eye instead of a human volume.
 function intercept(e,o,d,end){
  if(e.hp<=0||e.hidden||e.gone)return Infinity;
  const rx=e.x-o[0],ry=e.mid-o[1],rz=e.z-o[2],t=rx*d[0]+ry*d[1]+rz*d[2];
  if(t<0||t>end)return Infinity;
  const x=rx-d[0]*t,z=rz-d[2]*t,y=Math.abs(ry-d[1]*t);
  if(e.range)return y<=.55&&x*x+z*z<(y>.39?.18**2:.295**2)?t:Infinity;
  if(e.kind==='joe'&&o[1]+d[1]*t>e.y+1.54)return o[1]+d[1]*t<=e.y+1.92&&x*x+z*z<.205**2?t:Infinity;
  const h=ENEMIES[e.kind].height-(e.crouch?.34:0),radius=.28+h*.13,dy=Math.max(0,y-h*.45);
  return x*x+dy*dy+z*z<radius*radius?t:Infinity;
 }
 function contactScan(peripheral=false){
  return scanSight({player,enemies,range:Math.min(FIRE[gun.active][1],weather.state.sightRange),trained:perks.smart||gun.mods.ir,peripheral,
   motion:FIELD_GEAR_LIMITS.trackerMinSpeed,blocked:(o,d,r,target)=>hostiles.obscured(player,target)||rayDistance(site,o,d,r)<r-.001||
    friendlyInBore(o,d,r,player)||enemies.some(e=>e!==target&&intercept(e,o,d,r)<r-.001)});
 }
 function smartCandidate(){
  if(!smartReady()||smart.mode!=='auto'||gun.rounds()<=0)return null;
  return contactScan().target;
 }
 function stepSmartgun(dt){
  const q=smartCandidate();if(!q){smart.targetId=null;smart.elapsed=0;return;}
  if(q.id!==smart.targetId){smart.targetId=q.id;smart.elapsed=0;}
  smart.elapsed=Math.min(sight.acquisition,smart.elapsed+dt);
 }
 function smartState(){
  const equipped=!!armProfile(gun.active).smart&&armed&&!player.unarmed&&sight.equipped,online=equipped&&sight.online();
  const arm=mount.read(),ready=online&&smartReady(),scan=ready?contactScan(true):null;
  const rounds=gun.rounds(),q=smart.mode==='auto'&&rounds>0?scan?.target:null,same=q?.id===smart.targetId;
  const phase=!online?'unavailable':player.reloading>0?'reloading':!arm.ready?arm.state:!ready?'unavailable':rounds<=0?'empty':
   smart.mode==='manual'?'manual':!q?'searching':same&&smart.elapsed>=sight.acquisition?'locked':'acquiring';
  return {mode:smart.mode,phase,mount:arm,weapon:gun.active,rounds,reserve:gun.stock(),targetId:q?.id??null,target:q?.target??null,
   progress:same?smart.elapsed/sight.acquisition:0,distance:q?.distance??null,
   equipped,link:sight.status(),integrity:sight.integrity,contacts:scan?.contacts??[],
   capacity:gun.capacity(),blackout:sight.blackout};
 }
 function smartAim(){
  const q=smartCandidate();return q&&q.id===smart.targetId&&smart.elapsed>=sight.acquisition?{yaw:q.yaw,pitch:q.pitch}:{yaw:player.yaw,pitch:player.pitch};
 }
 function flameContact(){return flame&&time<=flame.until&&(gun.active===flame.weapon||paired()&&flame.weapon==='m240_incinerator')&&player.down<=0&&player.reloading<=0&&!player.loader&&!player.vehicle&&!player.carry&&!player.climb?flame:null;}
 // The stream and every affected centre sample share these solid, ground and closed-room roof limits.
 function flameDistance(o,d,max){
  let end=sweepDistance(site,o,d,max);
  const free=t=>{const x=o[0]+d[0]*t,y=o[1]+d[1]*t,z=o[2]+d[2]*t;return y>floor(x,z)+.015&&y<roofAt(x,z)-.015;};
  if(!free(0))return 0;
  for(let a=0;a<end;){const b=Math.min(end,a+.15);if(!free(b)){let lo=a,hi=b;for(let n=0;n<18;n++){const m=(lo+hi)/2;if(free(m))lo=m;else hi=m;}end=lo;break;}a=b;}
  return end;
 }
 function inFlame(p,mid,packet=flameContact()){
  if(!packet)return false;const {from:o,direction:d,range,halfAngle}=packet,dx=p.x-o[0],dz=p.z-o[2],height=ENEMIES[p.kind]?.height??.9,cap=Math.hypot(...packet.end.map((v,i)=>v-o[i]));
  // Project vertical proxy: centre and the nearest jet-height sample, rather than a mesh-wide hit claim.
  const t=(dx*d[0]+dz*d[2])/Math.max(1e-8,d[0]*d[0]+d[2]*d[2]),near=clamp(o[1]+d[1]*t,mid-height*.45,mid+height*.45);
  return [mid,near].some(y=>{const dy=y-o[1],L=Math.hypot(dx,dy,dz),along=dx*d[0]+dy*d[1]+dz*d[2];return L>.001&&L<=range&&along>0&&along<=cap+.001&&along/L>=Math.cos(halfAngle)&&flameDistance(o,[dx/L,dy/L,dz/L],L)>=L-.001;});
 }
 function inflict(e,amount,p,mod,height=null){
  const before=e.hp;
  const fire=burnCharge(p)||mod.tip==='projectile-incendiary',electric=stunCharge(p)||mod.tip==='projectile-shock';
  const sonic=p.family==='sonic'||p.base===298,energy=p.family==='energy'&&!sonic;
  if(p.base===272&&(e.net>0||e.chill>0||e.stun>0))amount*=1.8;
  if(energy&&e.ion>0)amount*=1.14;
  hitEnemy(e,amount,'player',fire?'fire':electric?'electric':'ballistic',height,player);
  if(e.hp>=before||e.hp<=0)return;
  if(energy){e.ion=1.2;e.cloak=0;}
  if(p.kind==='stun'||p.base===297){
   e.net=Math.max(e.net??0,HEAVY.includes(e.kind)?.85:p.base===297?2.45:3.1);
  }
  if(p.base===271)e.stun=Math.max(e.stun??0,1.35);
  if(electric||sonic||p.kind==='shield'){
   const stun=p.mode==='stun'?1.1:p.base===35?1.45:p.base===318?.88:sonic?.64:p.kind==='shield'?.61:.32;
   e.stun=Math.max(e.stun??0,stun*(electric&&(e.kind==='joe'||e.spec?.machine)?1.5:1));
   if(p.base===318||p.family==='sonic'){
    const q=enemies.find(q=>q!==e&&q.hp>0&&!q.hidden&&!q.archiveQueen&&dist(e,q)<4&&clearLine(site,e,q,{y0:e.mid,y1:q.mid}));
    if(q){hitEnemy(q,amount*.35,'player');q.stun=Math.max(q.stun??0,.38);emit('arc',{weapon:p.id,from:[e.x,e.mid,e.z],to:[q.x,q.mid,q.z]});}
   }
   if((sonic||p.kind==='shield')&&!e.range&&!HEAVY.includes(e.kind)){
    const d=Math.hypot(e.x-player.x,e.z-player.z)||1,k=(sonic?.47:.74)/d;
    slide(e,(e.x-player.x)*k,(e.z-player.z)*k,.34,ENEMIES[e.kind].height);
   }
  }
  if(p.family==='cryo'){e.chill=2.4;e.brittle=time+1.5;e.burn=null;}
  if(p.family==='chemical'){e.chill=Math.max(e.chill??0,1.2);e.burn=null;}
  if(p.family==='acid'||fire){
   e.burn={time:fire?2:3,kind:fire?'fire':'corrosion',rate:Math.min(12,amount*.18)};
   if(!fire)e.brittle=time+3;
  }
 }
 const air=createAirQuality({site,roomAt,player,filtered:()=>fed.air_purification,hurtPlayer},resume?.airQuality);
 if(resume?.fieldOxygen!==undefined){
  if(!resume.airQuality?.length||!Number.isFinite(resume.fieldOxygen)||resume.fieldOxygen<0||resume.fieldOxygen>100)throw Error('Invalid field atmosphere');
  player.oxygen=resume.fieldOxygen;
 }
 const control=createFireControl({player,gun,enemies,clock:()=>time,
  blocked:(o,d,r,target)=>hostiles.obscured(player,target)||r>weather.state.sightRange||flameDistance(o,d,r)<r-.001||friendlyInBore(o,d,r,player)||
   enemies.some(e=>e!==target&&intercept(e,o,d,r)<r-.001)});
 function trigger(id=gun.active,secondary=null){
  const p=armProfile(id);
  if(p.kind==='sentry'){deploySentry({},id);player.cooldown=.4;return;}
  if(ballisticFlight(p)&&(projectiles.length>=16||projectileSerial>=Number.MAX_SAFE_INTEGER-1))return;
  if(boltKind(p)&&!ordnance.ready(p))return;
  // The final round is still aimed while it is in the chamber.
  const bearing=control.bearing(p,smartAim());
  const shot=gun.fireWeapon(id,secondary===226?2:1);
  if(!shot.ok){
   emit(shot.reason==='empty_mag'?'empty':'weaponBlocked',{reason:shot.reason});player.cooldown=.3;burst=0;
   if(shot.reason==='empty_mag'){
    if(offhand.paired){deferredReload={id,drop:false};player.tracker=false;}
    else reload(false,id);
   }
   return;
  }
  receipt=shot.receipt;
  fire(id,p,{...shot,secondary},gun.modFor(id),bearing);
  receipt=null;
 }
 function fire(id,p,shot,mod,bearing){
  const burner=shot.secondary===313,focus=control.spend(p);
  const [delay,range,spread,count]=FIRE[burner?'m240_incinerator':id],pelletCount=projectileCount(p,shot.fired,count);
  const steadyBipod=p.base===302&&player.crouch&&player.moving<.15;
  player.cooldown=triggerDelay(p,shot,delay,spinTime,burst);
  shot.damage*=focusedDamage(p,focus);
  player.shots++;const aim=(player.crouch?.6:1)*(player.moving>.5?1.7:1)/Math.max(.4,bodyFactors().aim)*(body.s.drag?1.9:1)*(player.tracker?1.36:1)*(1+(player.dazzle??0)*1.5+(player.pinnedUntil>time?.22:0)),
   s=spread*aim*(fireteam.skills?.spread()??1)*(steadyBipod?.54:1)*(perks.spread??1)*mod.spread*(player.aiming?.62/Math.sqrt(optics.optic()?.zoom??mod.scope):1)*(1+gun.wear*.0018)+player.recoil*.012;
  const o=[player.x,player.y+(player.crouch?1.05:1.6),player.z],{yaw:aimYaw,pitch:aimPitch}=bearing;
  const yaw=aimYaw+(r()-.5)*2*s,pitch=aimPitch+(r()-.5)*2*s,cp=Math.cos(pitch),dir=[Math.sin(yaw)*cp,Math.sin(pitch),Math.cos(yaw)*cp];
  const [,kick,loud]=handling(id);
  if(p.base!==298){
   makeNoise(player.x,player.z,loud*mod.noise,true);
   const multiplier=mod.tank?.62:steadyBipod?.54:shot.secondary===226?1.52:p.base===254?.68:p.base===316?.58:p.base===248?1.42:1;
   player.recoil=Math.min(1.6,player.recoil+kick*mod.kick*multiplier*(fireteam.skills?.kick()??1));
  }
  if(ballisticFlight(p)){launchGrenade(p);return;}
  if(boltKind(p)){ordnance.launch(p,o,dir,focus);return;}
  if(p.kind==='stream'||burner){
   air.consume();
   const from=[player.x,player.y+(player.crouch?.9:1.45),player.z],cp=Math.cos(player.pitch),axis=[Math.sin(player.yaw)*cp,Math.sin(player.pitch),Math.cos(player.yaw)*cp];let end=flameDistance(from,axis,range);
   // Conservative project barrel envelope: stop the whole jet if either near parallel probe is obstructed.
   for(const side of [-.18,.18]){const probe=[from[0]+Math.cos(player.yaw)*side,from[1],from[2]-Math.sin(player.yaw)*side],hit=flameDistance(probe,axis,1.05);if(hit<1.05)end=Math.min(end,hit);}
   flame={weapon:id,...(burner?{secondary:313}:{}),from,direction:axis,range,halfAngle:FLAME_HALF_ANGLE*(mod.tank?.83:1),end:from.map((v,i)=>v+axis[i]*end),wall:end<range,acceptedAt:time,until:time+FLAME_LINGER};let first=null;
   for(const e of enemies)if(e.hp>0&&!e.hidden&&inFlame(e,e.mid,flame)){if(ENEMIES[e.kind].family==='xeno')e.pendingFlameHit=true;hitEnemy(e,shot.damage*.42,'player','fire');first??=e;}
   for(const g of eggs)if(g.state!=='dead'&&inFlame(g,g.y+.45,flame))crackEgg(g,6);
   if(first)player.hits++;emit('shot',{...flame,kind:first?.kind,...(first?.range?{target:true,targetId:first.id}:{}),hit:Boolean(first)});return;
  }
  const impact=(e,end)=>({end,hit:!!e,kind:e?.kind,target:!!e?.range,targetId:e?.range?e.id:undefined,wall:false});
  if(p.kind==='melee'||p.kind==='torch'||p.kind==='shield'){
   const {hits,wall,end}=contactSweep({p,o,dir,enemies,eggs,heights:ENEMIES,distance:flameDistance});
   let first=null;
   for(const {obj,isEgg} of hits){
    if(isEgg)crackEgg(obj,shot.damage);
    else{inflict(obj,shot.damage*(first?.6:1),p,mod);first??=obj;}
   }
   if(first)player.hits++;
   emit('shot',{weapon:id,from:o,direction:dir,wall,end,kind:first?.kind,hit:!!first,...(first?.range?{target:true,targetId:first.id}:{}),
    ...(hits.length>1?{impacts:hits.map(q=>impact(q.isEgg?null:q.obj,q.at))}:{})});
   return;
  }
  if(pelletCount>1){
   // Pellets share the volley’s damage and each stop at their own first solid.
   const pellets=[],turn=r()*Math.PI*2,damage=shot.damage/pelletCount;let hit=false,first=null;
   for(let i=0;i<pelletCount;i++){
    const radius=s*Math.sqrt((i+.5)/pelletCount),angle=turn+i*2.399963229728653,py=player.yaw+Math.cos(angle)*radius,pp=player.pitch+Math.sin(angle)*radius,c=Math.cos(pp),d=[Math.sin(py)*c,Math.sin(pp),Math.cos(py)*c];
    const wall=flameDistance(o,d,range);let end=wall,target=null,egg=null;
    for(const e of enemies){const t=intercept(e,o,d,end);if(t>0&&t<end){end=t;target=e;}}
    for(const g of eggs){if(g.state==='dead')continue;const rx=g.x-o[0],ry=g.y+.45-o[1],rz=g.z-o[2],t=rx*d[0]+ry*d[1]+rz*d[2];if(t>0&&t<end&&Math.hypot(rx-d[0]*t,ry-d[1]*t,rz-d[2]*t)<.5){end=t;target=null;egg=g;}}
    if(target){inflict(target,damage*clamp(1.5-end/14,.35,1.4),p,mod,o[1]+d[1]*end);hit=true;first??=target;}
    else if(egg)crackEgg(egg,damage);
    pellets.push({end:[o[0]+d[0]*end,o[1]+d[1]*end,o[2]+d[2]*end],hit:Boolean(target),kind:target?.kind,...(target?.range?{target:true,targetId:target.id}:{}),wall:!target&&!egg&&wall<range});
   }
   if(hit)player.hits++;
   const lead=pellets.find(p=>p.hit)??pellets[0];emit('shot',{weapon:id,...lead,hit,kind:first?.kind,pellets,...(shot.secondary?{secondary:shot.secondary}:{})});return;
  }
  const wall=flameDistance(o,dir,range),stops=[];
  for(const e of enemies){
   const t=intercept(e,o,dir,wall);
   if(t<wall)stops.push({e,t});
  }
  for(const g of eggs)if(g.state!=='dead'){
   const t=capsuleHit(o,dir,wall,{...g,mid:g.y+.45},.9,.45);
   // The radius may protrude through a thin wall. The eye-to-centre
   // projection still has to land on this side of the solid, as for pellets.
   if(t<wall&&(g.x-o[0])*dir[0]+(g.y+.45-o[1])*dir[1]+(g.z-o[2])*dir[2]<wall)stops.push({g,t});
  }
  stops.sort((a,b)=>a.t-b.t);
  const first=stops[0],hit=first?.e,impacts=[];
  let end=first?.t??wall;
  hostiles.pressure(o,dir,end);
  if(p.kind==='explosive'){
   emit('rocket',{weapon:id,end:o.map((x,j)=>x+dir[j]*end)});
   const at=o.map((x,j)=>x+dir[j]*Math.max(0,end-.025));
   blast(...at,6.5,shot.damage,p,'instant');
  }else if(first?.g)crackEgg(first.g,shot.damage);
  else if(hit){
   const count=followThrough(p);
   inflict(hit,shot.damage,p,mod,o[1]+dir[1]*end);
   if(count>1)impacts.push(impact(hit,o.map((x,j)=>x+dir[j]*end)));
   for(let j=1;j<Math.min(count,stops.length);j++){
    const q=stops[j];if(q.t>first.t+14)break;
    end=q.t;impacts.push(impact(q.e,o.map((x,k)=>x+dir[k]*end)));
    const attenuated=shot.damage*(p.kind==='flechette'?.72**j:.6);
    if(q.g){crackEgg(q.g,attenuated);break;}
    inflict(q.e,attenuated,p,mod,o[1]+dir[1]*end);
   }
  }
  if(hit)player.hits++;
  emit('shot',{weapon:id,from:o,direction:dir,kind:hit?.kind,...(hit?.range?{target:true,targetId:hit.id}:{}),
   ...(impacts.length>1?{impacts}:{}),...(shot.secondary?{secondary:shot.secondary}:{}),end:o.map((x,j)=>x+dir[j]*end),hit:!!hit,wall:!first&&end<range});
 }
 function crackEgg(g,damage){if(g.state==='dead')return;g.hp-=damage;if(g.hp<=0){g.state='dead';g.diedAt=time;
  // Preserve the formerly non-solid loose husk; do not leave its new live body behind.
  if(g.loose){const i=site.boxes.findIndex(b=>b.owner==='hive-egg:'+g.id);if(i>=0){site.boxes.splice(i,1);nav.open.set(createNav(site).open);nav.invalidate();fields.clear();}}else syncPlacedEggBodies();
  emit('eggDead',{x:g.x,z:g.z});if(dist(g,player)<1.6)hurtPlayer(5,'acid_burn',g);}else if(g.state==='closed'){g.state='opening';g.left=.9;emit('egg',{x:g.x,z:g.z});}}

 function reload(drop=false,id=gun.active){
  if(!armed||player.loader||player.reloading>0||player.vehicle||player.latched||player.carry||player.climb||body.s.care||body.s.drag)return;
  if(turrets.some(t=>t.issue===id))return;
  if(hands.reload(drop,id))burst=0;
 }
 function blast(x,y,z,radius,damage,p=null,source='projectile'){
  const reaches=(p,h)=>{const dx=p.x-x,dy=h-y,dz=p.z-z,d=Math.hypot(dx,dy,dz);return d<radius&&clearLine(site,{x,z},p,{y0:y,y1:h})&&(d<.001||rayDistance(site,[x,y,z],[dx/d,dy/d,dz/d],d)>=d-.001)?d:null;};
  const {effect}=blastProfile(p),emp=effect==='emp',flash=effect==='flash',turret=source==='turret';
  makeNoise(x,z,flash?30:60,true);let hit=false;
  for(const e of enemies)if(e.hp>0&&!e.hidden&&!e.gone&&!e.archiveQueen){
   const d=reaches(e,e.mid);if(d===null)continue;
   const falloff=1-d/radius*.7,n=damage*falloff,before=e.hp;
   if(flash){
    if(e.kind==='joe'||e.spec?.machine)continue;
    e.stun=Math.max(e.stun??0,2.4*falloff);e.visible=false;e.awake=true;
   }else if(emp){
    if(e.kind!=='joe'&&!e.spec?.machine&&!ENEMIES[e.kind].cloak)continue;
    e.cloak=0;e.stun=Math.max(e.stun??0,1.8*falloff);
    hitEnemy(e,n,'player','electric');
   }else if(turret)hitEnemy(e,n,'turret','blast');
   else if(p){
    inflict(e,n,p,gun.modFor(p.id));
    if(effect==='sonic')e.stun=Math.max(e.stun??0,1.2*falloff);
    if(effect==='shock')e.stun=Math.max(e.stun??0,(e.kind==='joe'||e.spec?.machine?3:1.75)*falloff);
   }else hitEnemy(e,n,'player','blast');
   if(e.hp<before||flash)hit=true;
  }
  if(!emp&&!flash){
   for(const g of eggs)if(g.state!=='dead'&&reaches(g,g.y+.45)!==null)crackEgg(g,damage);
   const d=reaches(player,player.y+1);if(d!==null&&d<radius*.7)hurtPlayer(damage*.25,'blunt',{x,z});
  }
  if(p&&(effect==='incendiary'||emp||effect==='pulse'))ordnance.makeZone(p,x,y,z);
  emit('blast',{x,y,z,radius,effect,...(p?{weapon:p.id}:{})});
  // A launched device exists once, including across a checkpoint. Only its first impact grants credit.
  if(p&&hit&&source==='projectile'){player.hits++;gun.confirmImpact(p.id);}
 }
 function launchGrenade(preset=null){
  if(projectiles.length>=16||projectileSerial>=Number.MAX_SAFE_INTEGER-1)return;
  if(!preset&&!gun.fireUnderbarrelGrenade().ok)return;
  const speed=projectileSpeed(preset,GRENADE_FLIGHT.speed);
  const cp=Math.cos(player.pitch),aim=[Math.sin(player.yaw)*cp,Math.sin(player.pitch),Math.cos(player.yaw)*cp],from=[player.x,player.y+(player.crouch?.95:1.45),player.z];
  const gravity=site.zeroG||isMissile(preset)?0:site.gravityMps2??GRENADE_FLIGHT.gravity;
  const dir=fireteam.skills?.elevation(from,aim,speed,gravity)??aim;
  const p={id:++projectileSerial,...(preset?{kind:'ordnance',weapon:preset.id}:{kind:'m40'}),x:from[0],y:from[1],z:from[2],vx:dir[0]*speed,vy:dir[1]*speed,vz:dir[2]*speed,age:0,...(isMine(preset)?{yaw:wrap(player.yaw)}:{})};projectiles.push(p);
  if(!preset)player.cooldown=.7;player.recoil=Math.min(1.6,player.recoil+.5);makeNoise(p.x,p.z,35,true);
  emit('grenadeLaunch',{id:p.id,weapon:gun.active,x:p.x,y:p.y,z:p.z,from,direction:dir});
 }
 // Sweep a point against the same creature-sized capsule throughout each short flight segment.
 function capsuleHit(o,d,L,e,h,radius){
  const low=e.mid-Math.max(0,h*.45-radius),high=e.mid+Math.max(0,h*.45-radius),rx=o[0]-e.x,rz=o[2]-e.z;let best=L;
  if(Math.hypot(rx,Math.max(low-o[1],0,o[1]-high),rz)<=radius)return 0;
  const a=d[0]**2+d[2]**2,b=2*(rx*d[0]+rz*d[2]),c=rx*rx+rz*rz-radius*radius,disc=b*b-4*a*c;
  if(a>1e-12&&disc>=0){const t=(-b-Math.sqrt(disc))/(2*a),y=o[1]+d[1]*t;if(t>=0&&t<best&&y>=low&&y<=high)best=t;}
  for(const y of [low,high]){const ry=o[1]-y,b=rx*d[0]+ry*d[1]+rz*d[2],c=rx*rx+ry*ry+rz*rz-radius*radius,disc=b*b-c;if(disc>=0){const t=-b-Math.sqrt(disc);if(t>=0&&t<best)best=t;}}
  return best;
 }
 function stepProjectiles(dt){
  if(!projectiles.length)return;
  const n=Math.ceil(dt*120),h=dt/n;
  const ceiling=roofAt;
  for(let i=projectiles.length;i--;){const p=projectiles[i],preset=armProfile(p.weapon);let impact=false;
   const gravity=site.zeroG||isMissile(preset)?0:site.gravityMps2??GRENADE_FLIGHT.gravity,fuse=fused(preset);
   if(p.resting){p.age+=dt;if(p.age<fuse)continue;impact=true;}
   if(p.planted){
    p.age=Math.min(1,p.age+dt);
    if(p.age<.6||!p.remote&&!enemies.some(e=>mineSees(p,e)&&clearLine(site,p,e,{y0:p.y,y1:e.mid})))continue;
    impact=true;
   }
   for(let k=0;k<n&&!impact;k++){
    const o=[p.x,p.y,p.z],delta=[p.vx*h,p.vy*h-gravity*h*h/2,p.vz*h],L=Math.hypot(...delta);if(L<1e-12){p.vy-=gravity*h;p.age+=h;continue;}const d=delta.map(v=>v/L);let stop=sweepDistance(site,o,d,L+.001);
    const wall=stop;
    if(!isMine(preset))for(const e of enemies)if(e.hp>0&&!e.hidden&&!e.gone){const H=e.range?1.12:ENEMIES[e.kind].height;stop=Math.min(stop,capsuleHit(o,d,L+.001,e,H,e.range?.286:Math.min(H*.5,.28+H*.13)));}
    if(!isMine(preset))for(const g of eggs)if(g.state!=='dead')stop=Math.min(stop,capsuleHit(o,d,L+.001,{...g,mid:g.y+.45},.9,.45));
    const struck=stop<wall?stop:Infinity;
    const free=t=>{const x=o[0]+delta[0]*t,y=o[1]+delta[1]*t,z=o[2]+delta[2]*t;return y>floor(x,z)+.025&&y<ceiling(x,z)-.025;};
    if(!free(0))stop=0;
    else if(!free(1)){let a=0,b=1;for(let j=0;j<20;j++){const m=(a+b)/2;if(free(m))a=m;else b=m;}stop=Math.min(stop,L*b);}
    impact=stop<=L;
    const travel=impact?Math.max(0,stop-.025):L;p.x+=d[0]*travel;p.y+=d[1]*travel;p.z+=d[2]*travel;p.vy-=gravity*h;p.age+=h;
    if(impact&&[251,324].includes(preset?.base)&&!p.bounced&&stop!==struck){
     const normal=contactNormal(site,p,roofAt),v=[p.vx,p.vy,p.vz];
     const along=v.reduce((sum,c,j)=>sum+c*normal[j],0);
     if(along<-.01){
      [p.vx,p.vy,p.vz]=v.map((c,j)=>(c-2*along*normal[j])*(preset.base===251?.58:.84));
      p.bounced=true;impact=false;
      emit('grenadeBounce',{id:p.id,weapon:p.weapon,x:p.x,y:p.y,z:p.z,at:[p.x,p.y,p.z],normal});
     }
    }
    if(fuse){
     if(p.age>=fuse){impact=true;break;}
     if(impact){
      p.normal=contactNormal(site,p,roofAt);
      p.vx=p.vy=p.vz=0;p.resting=true;p.age+=(n-k-1)*h;
      impact=p.age>=fuse;break;
     }
    }
    if(p.age>=GRENADE_FLIGHT.life&&!impact)break;
   }
   if(impact&&preset&&isMine(preset)&&!p.planted){
    p.planted=true;p.normal=contactNormal(site,p,roofAt);p.vx=p.vy=p.vz=0;p.age=0;
    emit('mineSet',{id:p.id,weapon:p.weapon,x:p.x,y:p.y,z:p.z,normal:p.normal.slice(),yaw:p.yaw});continue;
   }
   if(impact){
    const {effect,radius}=blastProfile(preset);
    emit('grenadeImpact',{id:p.id,x:p.x,y:p.y,z:p.z,at:[p.x,p.y,p.z],effect,...(preset?{weapon:p.weapon}:{})});
    blast(p.x,p.y,p.z,preset?radius:GRENADE_FLIGHT.radius,preset?.damagePerRound??GRENADE_FLIGHT.damage,preset);
   }
   // A cleanup limit removes a lost projectile; it does not invent an airburst fuse.
   if(impact||p.age>=GRENADE_FLIGHT.life)projectiles.splice(i,1);
  }
 }

 const ordnance=createOrdnance({site,player,gun,issued:canOwn,enemies,mates,eggs,pools,turrets,roof:roofAt,slide,emit,inflict,
  hitEnemy,crackEgg,hurtPlayer,heights:ENEMIES,capsuleHit},resume?.ordnance);
 const weather=createFieldWeather({mission,site,player,protection,body,perks,flares,emit,hurtPlayer,roomAt,
  index:()=>objective,now:()=>time,ride:()=>({v:vehicle,rig}),gravity:setGravity},resume?.environment);
 const optics=createFieldOptics({gun,site,player,enemies,intercept,emit,perks,mission,emp:ordnance.emp,
  weather:()=>weather.state.empInterference},resume?.optics);
 const socket=grid?cellDock({site,devices,gun,player,optics,powered:()=>fed.lights,emit,interference:()=>weather.state.gridInterference}):null;
 const sensorRange=()=>FIELD_GEAR_LIMITS.trackerRangeM+(perks.tracker??0)+(rig?.reach??0)+(fireteam?.skills?.tracker()??0);
 const sweep=createMotionSweep({site,player,gun,enemies,mates,civilians,pools,time:()=>time,range:sensorRange,emit,
  air:()=>!grid||fed.air_purification,emi:()=>instruments.disrupted(player)?1:optics.storm(time)});
 const instruments=createInstruments({mission,site,nav,player,enemies,mates,civilians,gun,emit,makeNoise,roof:roofAt,
  pulse:sweep.read,emp:p=>ordnance.emp(p)||weather.disrupted(p),radioBlocked:()=>weather.state.radioBlocked,
  clearance:flameDistance,eggs,cocoons,turrets,pools,loot},resume?resume.instruments:instrumentCase);
 const fields=new Map();
 function setDoorWeld(door,welded){door.welded=welded;door.welding=false;door.open=0;player.weldLatch=true;nav.setDoor(door,welded);fields.clear();welds.set(door.id,welded);if(welded)pursuit.weld(door);emit('door',{id:door.id,welded});}
 // The archive uses the unmodified issue machine. A finished grapple can
 // be braced against the lip immediately. Building that grapple takes blows.
 function clawContact(side,a){
  const p=claws.pose(side),hits=[];
  const sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);
  for(const e of enemies){
   if(e.hp<=0||e.hidden||e.pinned||a.hits.includes(e.id)||!sees(player,e,false))continue;
   const dx=e.x-player.x,dz=e.z-player.z,along=sy*dx+cy*dz,across=cy*dx-sy*dz;
   const radius=e.archiveQueen?1.25:.32+ENEMIES[e.kind].height*.16;
   if(along<-.05||along>Math.min(LOADER_HANDLING.strikeReach,p.tip+radius)||Math.abs(across-p.x)>radius+.18||
    Math.abs(e.mid-player.y-p.y)>radius+.43)continue;
   hitEnemy(e,130*a.strength,'player',sulaco?'loader':'blast');
   if(!e.archiveQueen&&e.hp>0){
    const step=a.kind==='push'?1.26:.41;
    slide(e,sy*step,cy*step);e.stun=Math.max(e.stun??0,.52);
   }
   hits.push(e.id);
  }
  return hits;
 }
 const claws=sulaco?createLoaderArms({emit:(key,data)=>emit(key==='punch'?'punch':'loader-'+key,data),
  world:{hit:clawContact}},resume?.loaderArms??null):null;
 function stepClaws(dt,input){
  // Earlier mission extensions supply just the boolean seat and one contact
  // command. Keep those callers functional without giving them a second rig.
  if(!claws){
   if(player.cooldown>0||!(input.fire||input.hitL||input.hitR||input.shove))return;
   player.cooldown=.9;player.firing=true;emit('punch');
   for(const e of enemies)if(e.hp>0&&!e.hidden&&Math.hypot(e.x-player.x,e.mid-(player.y+LOADER_HANDLING.strikeHeight),e.z-player.z)<LOADER_HANDLING.strikeReach&&
    Math.abs(wrap(Math.atan2(e.x-player.x,e.z-player.z)-player.yaw))<1&&sees(player,e,false))hitEnemy(e,130,'player','blast');
   return;
  }
  if((input.fire||input.shove||input.hitL&&input.hitR)&&!claws.busy){
   const q=enemies.find(e=>e.archiveQueen&&e.grapple>=1&&!e.pinned);
   if(q&&dist(q,player)<=LOADER_HANDLING.strikeReach&&Math.abs(wrap(Math.atan2(q.x-player.x,q.z-player.z)-player.yaw))<.86&&sees(player,q,false))hitEnemy(q,0,'player','loader');
  }
  claws.step(dt,input);player.firing=claws.busy;
 }
 function releaseParkedLoader(){if(!site.parkedLoaderCollider)return;const i=site.boxes.findIndex(b=>b.id===site.parkedLoaderCollider);if(i<0)return;site.boxes.splice(i,1);nav.open.set(createNav(site).open);nav.invalidate();fields.clear();}
 function fieldTo(key,x,z){
  const old=fields.get(key);
  if(old&&time-old.t<.45&&Math.hypot(old.x-x,old.z-z)<3)return old.field;
  const field=old&&old.field.goal===nav.snap(x,z)?old.field:nav.paths(x,z);
  fields.set(key,{t:time,x,z,field});
  if(fields.size>24)fields.delete(fields.keys().next().value);
  return field;
 }
 // Through a hatch: a moment of hands on the wheel, then the other deck. Whoever is there hears it.
 function passWell(o,w,dt){o.moving=0;o.yaw=Math.PI;if(o.well!==w.id){o.well=w.id;o.wellT=0;emit('hatch',{id:w.id,x:w.x,z:w.z});emit('hatch',{id:w.twin,...at2(w)});}o.wellT+=dt;if(o.wellT>=WELL_SECONDS){const t=twinOf(site,w);o.x=t.foot.x;o.z=t.foot.z;o.y=site.zeroG?.6:floor(o.x,o.z);o.well=null;}}
 const at2=w=>{const t=twinOf(site,w);return {x:t.x,z:t.z};};
 function walk(o,key,x,z,speed,dt,radius=.36){
  const d=Math.hypot(x-o.x,z-o.z);if(d<.25){o.moving=0;return true;}
  let v;if(d<3.5&&clearLine(site,o,{x,z},{y0:.6,y1:.6}))v={x:(x-o.x)/d,z:(z-o.z)/d};else v=nav.toward(fieldTo(key,x,z),o.x,o.z);
  if(v?.well){passWell(o,v.well,dt);return false;}
  if(!v||(!v.x&&!v.z)){o.moving=0;return v!==null&&v.left===0;}
  if(mates.includes(o)){
   speed*=strideOf(o.wounds);
   const gate=site.doors.find(q=>q.pad&&q.open<.56&&dist(q,o)<1.64&&((q.x-o.x)*v.x+(q.z-o.z)*v.z)>.17);
   if(gate&&access.admitCrew(gate,o,dt)){o.moving=o.pace=0;o.yaw=Math.atan2(gate.x-o.x,gate.z-o.z);return false;}
  }
  const k=Math.min(speed*dt,d);const bx=o.x,bz=o.z;slide(o,v.x*k,v.z*k,radius,o.kind==='queen'?ENEMIES.queen.height:1.1);
  o.pace=Math.hypot(o.x-bx,o.z-bz)/dt;o.moving=o.pace/Math.max(.1,speed);o.yaw+=wrap(Math.atan2(v.x,v.z)-o.yaw)*Math.min(1,dt*9);o.y=site.zeroG?o.y:floor(o.x,o.z);return false;
 }
 const targets=()=>[...(player.down>0?[]:[player]),...mates.filter(m=>m.hp>0&&!m.down&&!m.extracted&&!m.aboard),...civilians.filter(c=>c.hp>0&&c.follow&&!c.safe)];
 function strike(e,t,p){
  if(e.kind==='joe'&&hostiles.seize(e,t))return;
  if(p.ranged&&hostiles.canFight)return hostiles.shoot(e,t,p);
  e.attack=.45;e.cool=p.latch?2:p.ranged?.9+r()*.7:1.05;
  if(p.latch){if(!eligibleHost(t,player,perks))return;if(t===player&&!player.latched&&!player.vehicle&&!player.loader&&player.down<=0){player.latched={left:5,need:7,id:e.id};contact=true;e.hidden=true;emit('latched');}else if(t!==player){hurtAny(t,30);}return;}
  if(p.ranged){const d=dist(e,t);emit('enemyShot',{from:[e.x,e.y+1.4,e.z],to:[t.x,(t.y??0)+1.1,t.z]});const chance=clamp(.72-d*.018-(t.crouch?.18:0)-(t.moving>.6?.12:0),.12,.8);if(r()<chance)hurtAny(t,p.damage*(1+r()*.4),e);return;}
  hurtAny(t,p.damage*(.85+r()*.3),e);
 }
 function hurtAny(t,a,from=null){if(t.ai)hitEnemy(t,a,'hostile',ENEMIES[from?.kind]?.ranged?'ballistic':'claw');else if(t===player)hurtPlayer(a,'laceration',from);else if(t.look!==undefined){
   const guard=fireteam.intercept(t);
   if(guard){const blocked=Math.min(guard.hp,a*.65);hurtMate(guard,blocked,from);a-=blocked;emit('guardHit',{id:guard.id,targetId:t.id,amount:blocked});}
   t.hp-=a;if(t.hp<=0){t.hp=0;civiliansLost++;emit('civilianLost');}}else hurtMate(t,a,from);}
 function covers(t,e){
  return t.enabled&&t.rounds>0&&sentryWork?.id!==t.id&&!instruments.disrupted(t)&&sentryAim(t,e);
 }
 const coveredVent=v=>turrets.some(t=>covers(t,{x:v.x,z:v.z,mid:floor(v.x,v.z)+1}));
 function stepEnemy(e,dt){
  const p=ENEMIES[e.kind];e.cool-=dt;e.attack=Math.max(0,e.attack-dt);e.think-=dt;
  if(e.kind==='praetorian')castes.lintel(e);
  if(e.archiveQueen&&e.pinned){e.moving=0;e.attack=0;e.visible=false;return;}
  if(e.burn&&e.hp>0&&!e.hidden){e.burn.time-=dt;hitEnemy(e,e.burn.rate*dt,'player',e.burn.kind);if(e.burn.time<=0)e.burn=null;if(e.hp<=0)return;}
  if((e.kind==='joe'||e.spec?.machine||p.cloak)&&instruments.disrupted(e)){
   if(p.cloak)e.cloak=0;
   else e.stun=Math.max(e.stun??0,.23);
  }
  if(e.ion>0){e.ion=Math.max(0,e.ion-dt);if(p.cloak)e.cloak=0;}
  if(e.stun>0||e.net>0){
   if(e.stun>0)e.stun=Math.max(0,e.stun-dt);
   if(e.net>0)e.net=Math.max(0,e.net-dt);
   castes.interrupt(e);e.attack=0;e.moving=0;e.throwing=null;e.visible=false;
   if(e.kind==='joe'||e.spec?.machine)e.ai.mode='emp_stunned';
   return;
  }
  if(e.chill>0){e.chill-=dt;dt*=.42;}
  if(site.planetary&&e.post)return site.trackWildlife(e,dt,noise);
  if(e.range){
   if(course)return course.move(e,dt,hurtPlayer);
   const {x,travel,index}=e.range;e.x=x+Math.sin(time*(1+index*.17))*travel;e.moving=0;e.mid=1.29;return;
  }
  if(e.surrendered){e.pendingFlameHit=false;e.moving=0;return;}
  if(e.casteAction&&castes.advance(e,dt))return;
  if(e.hidden){pursuit.concealed(e,dt);e.pendingFlameHit=false;e.visible=false;if(player.latched?.id===e.id)return;e.vent-=dt*(fed.air_purification&&!e.grown?.25:1);if(e.vent<=0){
    // Comes out of a vent near its prey, never in plain sight.
    const list=site.vents.length?site.vents:site.spots;
    const exits=list.map(v=>({v,d:Math.hypot(v.x-player.x,v.z-player.z)})).filter(o=>o.d>7&&!sees(player,{x:o.v.x,z:o.v.z,y:0})).sort((a,b)=>a.d-b.d);
    const c=pursuit.exit(e,exits)??(e.bypass?exits.find(o=>!coveredVent(o.v)&&dist(o.v,e)>5):null)?.v??exits[Math.floor(r()*3)]?.v;
    if(e.grown){e.hp=0;e.gone=true;if(c){const n=spawnEnemy('drone',c.x,c.z);if(e.hiveOrigin)n.hiveOrigin={...e.hiveOrigin};n.awake=true;emit('vent',{x:n.x,z:n.z});}return;}
    if(c){const q=nav.center(nav.snap(c.x,c.z));e.x=q.x;e.z=q.z;e.y=floor(e.x,e.z);e.hidden=false;e.bypass=null;e.think=0;e.cool=Math.max(e.cool,.5);e.fled=0;e.stay=16+r()*12;emit('vent',{x:e.x,z:e.z});}else e.vent=3;}return;}
  // Newborn: runs for the ducts and comes back grown.
  if(e.kind==='chestburster'){e.grow=(e.grow??48)-dt;if(!e.goal){const list=(site.vents.length?site.vents:site.spots).filter(v=>Math.hypot(v.x-e.x,v.z-e.z)>4);const v=list.sort((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)-Math.hypot(a.x-player.x,a.z-player.z))[Math.min(list.length-1,2)];e.goal=v?nav.center(nav.snap(v.x,v.z)):{x:e.x,z:e.z};}
   if(walk(e,'nb'+e.id,e.goal.x,e.goal.z,p.speed,dt)||e.grow<20){e.hidden=true;e.vent=Math.max(4,e.grow);e.grown=true;emit('ventIn',{x:e.x,z:e.z});}return;}
  if(e.stalker&&!mission.boss){e.stay=(e.stay??18)-dt;if(e.stay<=0&&e.ai.mode!=='ambush_strike'){pursuit.fold(e,18+r()*16,'ventIn');return;}}
  let t=null,td=1e9;const friends=p.latch?targets().filter(q=>eligibleHost(q,player,perks)):targets();
  for(const q of friends){const d=reachTo(e,q)*(q===player?1:1.15);if(d<td){td=d;t=q;}}
  const range=(e.stalker?17:24)*(!site.dark||site.env==='surface'||player.torch?1:.6)*weather.state.visibilityFactor;
  const perceived=hostiles.choose(e,friends,t,range);
  if(perceived){t=perceived;td=reachTo(e,t);}
  if(e.think<=0){e.think=.22+r()*.08;
   e.visible=perceived?!!e.focus:Boolean(t)&&td<range*(player.crouch?.55:1)*(player.torch||site.env==='surface'?1:.7)&&sees(e,t)&&(e.awake||td<7||Math.abs(wrap(Math.atan2(t.x-e.x,t.z-e.z)-e.yaw))<1.5);
   const heard=pursuit.attended(e,noise);
   if(e.visible||heard)e.awake=true;
   if(e.visible&&!e.known&&!t.ai){e.known=true;seen[e.kind]=(seen[e.kind]??0)+1;}
   if(p.family==='xeno'){
    const flare=flares.findLast(f=>f.until>time&&dist(e,f)<14&&sees(e,f));
    const heat=Boolean(e.pendingFlameHit)||inFlame(e,e.mid);e.pendingFlameHit=false;
    pursuit.think(e,t,td,heard,flare,heat);
   }else hostiles.think(e,t,td,heard);
  }
  if(e.surrendered)return;
  if(e.anchored!==undefined&&castes.guard(e,t,td,dt))return;
  if(pursuit.climb(e,t,td,dt)&&e.climb>.35&&td<p.reach*1.2){e.moving=0;return;}
  if(p.cloak&&!instruments.disrupted(e)&&!(e.ion>0))e.cloak=clamp(e.cloak+(td<5?-dt*1.5:dt*.4),0,1);
  if(p.family==='unit'&&hostiles.advance(e,dt,p.speed))return;
  if(!pursuit.resting(e)&&castes.choose(e,t,td,dt))return;
  if(t&&!pursuit.resting(e)&&td<=p.reach+(t.look!==undefined?.2:0)&&e.cool<=0&&(e.visible||!p.ranged&&td<2.4)&&sees(e,t,false)){e.yaw=Math.atan2(t.x-e.x,t.z-e.z);strike(e,t,p);}
  if(e.attack>.2&&!p.ranged){e.moving=0;return;}
  const xeno=p.family==='xeno',mode=e.ai.mode,sp=(e.kind==='joe'?1.1:p.speed)*(e.awake?1:.28)*castes.pace(e);
  if(e.fear>time){const s=site.spots.reduce((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)>Math.hypot(a.x-player.x,a.z-player.z)?b:a);walk(e,'far'+Math.round(s.x)+','+Math.round(s.z),s.x,s.z,sp,dt);return;}
  if(xeno&&/flee|retreat/.test(mode)&&!e.regroup&&td<12&&!e.stalker){e.fear=time+1.6;return;}
  if(xeno&&e.stalker&&/flee/.test(mode)){pursuit.fold(e,20+r()*14,'fled');return;}
  if(e.stalker&&td>p.reach*1.1&&!e.bypass&&(e.rerouteAt??0)<=time&&e.ai.adaptation.turret>=2&&['reroute_vent','flank_cover'].includes(mode)){
   const t=turrets.find(q=>dist(q,e)<14&&covers(q,e));
   if(t){
    e.bypass=sentryRoute(e,t,{site,nav,player,clock:time,covered:coveredVent});e.rerouteAt=time+(e.bypass?14:3);
    if(e.bypass)emit('turretBypassed',{id:t.id,targetId:e.id,vent:e.bypass.vent});
   }
  }
  if(e.bypass){
   const {goal,until,vent}=e.bypass;
   if(td<=p.reach||until<=time)e.bypass=null;
   else if(dist(e,goal)>.9){walk(e,'flank'+e.id,goal.x,goal.z,sp,dt);return;}
   else if(vent){e.hidden=true;e.vent=5;emit('ventIn',{x:e.x,z:e.z});return;}
   else e.bypass=null;
  }
  if(xeno&&pursuit.advance(e,dt,td,sp))return;
  if(e.visible&&t){
   if(p.ranged){const want=xeno?1:mode==='take_cover'?14:10;if(td>want+3)walk(e,t===player?'player':t.id,t.x,t.z,sp,dt);else if(td<5){const a=Math.atan2(e.x-t.x,e.z-t.z);slide(e,Math.sin(a)*sp*.7*dt,Math.cos(a)*sp*.7*dt);e.moving=.7;e.pace=sp*.7;e.yaw=a+Math.PI;}else{e.moving=0;e.yaw+=wrap(Math.atan2(t.x-e.x,t.z-e.z)-e.yaw)*Math.min(1,dt*8);}}
   else if(td>p.reach*.75){const side=mode==='flank'&&td>5?Math.sin(time*1.3+e.think*40+Number(e.id.slice(1))*2)*2.4:0,a=Math.atan2(t.x-e.x,t.z-e.z)+Math.PI/2;walk(e,(t===player?'player':t.id)+(side?e.id:''),t.x+Math.sin(a)*side,t.z+Math.cos(a)*side,sp*(p.latch&&td<4?1.4:1),dt,e.kind==='queen'?.7:.36);}
   else{e.moving=0;e.yaw+=wrap(Math.atan2(t.x-e.x,t.z-e.z)-e.yaw)*Math.min(1,dt*10);}
   return;
  }
  const mem=xeno?(e.ai.memory?{x:e.ai.memory[0],z:e.ai.memory[2]}:null):(e.memory?.until>time?e.memory:null);
  if(mem&&!walk(e,'m'+Math.round(mem.x)+','+Math.round(mem.z),mem.x,mem.z,sp*.8,dt))return;
  if(e.tag&&e.tag.startsWith('obj')&&e.awake){
   const guard=mission.archiveIsolated||mission.avp?player:pointOf(objective);
   walk(e,guard===player?'player':'sector'+objective,guard.x,guard.z,sp*.75,dt);return;
  }
  if(!e.goal||e.goalAt<time){const s=site.spots[Math.floor(r()*site.spots.length)];e.goal=s?{x:s.x+(r()-.5)*3,z:s.z+(r()-.5)*3}:null;e.goalAt=time+9+r()*9;}
  if(e.goal&&walk(e,'g'+Math.round(e.goal.x)+','+Math.round(e.goal.z),e.goal.x,e.goal.z,p.speed*.28,dt))e.goalAt=Math.min(e.goalAt,time+3);
 }
 function shootFrom(o,range,damage,chance,by,sector=null){
  const marine=mates.includes(o),from=[o.x,(o.y??0)+1.35,o.z];let best=null,bd=range;
  for(const e of enemies){
   if(e.hp<=0||e.hidden||e.surrendered||e.parleyUntil>time||e.cloak>.6||sector&&!sector(e))continue;
   const d=dist(o,e),priority=(e.marked>time||instruments.marked(e))?.38:1;
   if(d>range||d*priority>=bd||!sees(o,e,false))continue;
   if(marine){
    const dx=e.x-from[0],dy=e.mid-from[1],dz=e.z-from[2],length=Math.hypot(dx,dy,dz);
    if(!(length>0))continue;
    const direction=[dx/length,dy/length,dz/length];
    if(friendlyInBore(from,direction,length,o)||flameDistance(from,direction,length)<length-.001)continue;
   }
   bd=d*priority;best=e;
  }
  if(!best)return null;
  o.yaw=Math.atan2(best.x-o.x,best.z-o.z);
  emit('allyShot',{from,to:[best.x,best.mid,best.z],...(marine?{source:'marine',id:o.id,weapon:'m41a_pulse_rifle'}:{})});
  if(r()<chance)hitEnemy(best,damage,by,'ballistic',best.mid,o);return best;
 }
 function friendlyInBore(from,direction,end,except=null){
  return [player,...mates,...civilians,...(site.planetary?site.friends?.()??[]:[])].some(a=>{
   if(a===except||(a.health??a.hp??0)<=0||a.hidden||a.aboard||a.extracted||a.gone||a.safe)return false;
   const height=a.down?.45:a.crouch?1.1:1.75,dx=a.x-from[0],dy=(a.y??0)+height*.5-from[1],dz=a.z-from[2],along=dx*direction[0]+dy*direction[1]+dz*direction[2];
   return along>0&&along<end+.35&&Math.hypot(dx-direction[0]*along,Math.max(0,Math.abs(dy-direction[1]*along)-height*.5),dz-direction[2]*along)<.4;
  });
 }
 function sentryReadyAt(p){return turrets.some(t=>t.enabled&&t.rounds>0&&!weather.state.turretsDisrupted&&!ordnance.emp(t)&&Math.hypot(t.x-p.x,t.z-p.z)<7);}
 function sentryTarget(){
  if(player.vehicle||player.loader||player.down>0||player.climb||player.latched)return null;
  const from=[player.x,eye(player),player.z];
  return turrets.filter(t=>{const d=Math.hypot(t.x-player.x,(t.y??0)-player.y,t.z-player.z);if(d>SENTRY_SERVICE.reach)return false;
   const dx=t.x-from[0],dy=t.y+.85-from[1],dz=t.z-from[2],n=Math.hypot(dx,dy,dz);return n>0&&flameDistance(from,[dx/n,dy/n,dz/n],n)>=n-.001;
  }).sort((a,b)=>dist(player,a)-dist(player,b))[0]??null;
 }
 function sentryBrief(){
  const t=sentryWork?turrets.find(t=>t.id===sentryWork.id):sentryTarget();if(!t)return null;
  return {id:t.id,...(t.issue?{issue:t.issue}:{}),rounds:t.rounds,enabled:t.enabled,state:t.state??(!t.enabled?'hold':t.rounds?'searching':'empty'),yaw:t.yaw,reserve:gun.state.reserve[t.issue??'m56_smartgun']??0,capacity:t.issue?weaponSpec(t.issue).magCapacity:SENTRY_HANDLING.capacity,
   task:sentryWork?.id===t.id?{kind:sentryWork.kind,progress:sentryWork.elapsed/sentryWork.duration}:null};
 }
 function sentryCommandContext(){
  const q=site.sentryConsole,H=SENTRY_CONSOLE_HANDLING;
  if(!q||typeof q.id!=='string'||!q.id||!['x','y','z','yaw'].every(k=>Number.isFinite(q[k]))||q.range!==undefined&&(!Number.isFinite(q.range)||q.range<=0))return null;
  const point={x:q.x,y:q.y,z:q.z},from=[player.x,eye(player),player.z],dx=q.x-from[0],dy=q.y-from[1],dz=q.z-from[2],d=Math.hypot(dx,dy,dz),pitch=player.pitch??0,cp=Math.cos(pitch);
  let reason=null;
  if(status!=='active'||!armed)reason='inactive';
  else if(d>Math.min(H.reach,q.range??H.reach)||d<.05)reason='range';
  // yaw 0 faces +Z: the operator must stand in front of the screen and look at it.
  else if((player.x-q.x)*Math.sin(q.yaw)+(player.z-q.z)*Math.cos(q.yaw)<=.05||(dx*Math.sin(player.yaw)*cp+dy*Math.sin(pitch)+dz*Math.cos(player.yaw)*cp)/d<Math.cos(H.halfCone))reason='facing';
  else if(!clearLine({...site,boxes:site.boxes.filter(b=>(!q.colliderId||b.id!==q.colliderId)&&!q.colliderIds?.includes(b.id))},{x:from[0],z:from[2]},q,{y0:from[1],y1:q.y}))reason='blocked';
  const readable=!reason;
  if(readable&&(player.vehicle||player.loader||player.carry||player.climb||rig?.climb||player.latched||player.down>0||player.health<=0||player.reloading>0||player.cooldown>0||player.firing||player.choosing||player.tracker||body.s.care||body.s.drag||player.welding||sentryWork))reason='hands';
  return {id:q.id,readable,available:!reason,reason,point,units:readable?turrets.map(t=>({id:t.id,rounds:t.rounds,capacity:t.issue?weaponSpec(t.issue).magCapacity:SENTRY_HANDLING.capacity,enabled:t.enabled,state:!t.enabled?'hold':t.rounds<=0?'empty':t.state??'searching',yaw:t.yaw,halfArc:SENTRY_HANDLING.halfArc})):[]};
 }
 function commandSentry(id,command){
  const context=sentryCommandContext();
  if(!context?.available)return {ok:false,reason:context?.reason??'inactive'};
  if(!['enable','standby'].includes(command))return {ok:false,reason:'command'};
  const t=typeof id==='string'&&id.length>0&&id.length<=64?turrets.find(t=>t.id===id):null;
  if(!t)return {ok:false,reason:'unit'};
  const enabled=command==='enable';if(t.enabled===enabled)return {ok:true,changed:false};
  t.enabled=enabled;t.firing=0;t.state=!enabled?'hold':t.rounds<=0?'empty':'searching';
  emit('sentryControl',{id:t.id,kind:command,enabled});emit('checkpoint',{reason:'sentry'});return {ok:true,changed:true};
 }
 function beginSentryWork(kind,input){
  const t=sentryTarget(),busy=player.vehicle||player.loader||player.carry||player.climb||player.latched||player.down>0||player.reloading>0||player.cooldown>0||body.s.care||body.s.drag||player.welding||input.fire||input.grenade||input.reload||input.use||input.care||input.heal;
  if(!t||!['toggle','orient','reload','recover'].includes(kind)||busy||sentryWork){emit('sentryRefused',{reason:!t?'range':'hands'});return;}
  if(kind==='toggle'){t.enabled=!t.enabled;t.firing=0;emit('sentryControl',{id:t.id,kind,enabled:t.enabled});emit('checkpoint',{reason:'sentry'});return;}
  if(kind==='reload'&&(t.rounds>=(t.issue?weaponSpec(t.issue).magCapacity:SENTRY_HANDLING.capacity)||!(gun.state.reserve[t.issue??'m56_smartgun']>0))||kind==='recover'&&!t.issue&&sentryInventory.length>=SENTRY_HANDLING.maxCount){emit('sentryRefused',{reason:kind==='reload'?'ammo':'kits'});return;}
  player.tracker=false;t.firing=0;
  sentryWork={kind,id:t.id,elapsed:0,duration:SENTRY_SERVICE[kind]/(gear.back==='satchel'?1.2:1),x:player.x,y:player.y,z:player.z,hp:player.health,yaw:wrap(player.yaw)};
  emit('sentryService',{id:t.id,kind});
 }
 function stepSentryWork(dt,input){
  if(!sentryWork)return;const a=sentryWork,t=turrets.find(t=>t.id===a.id);
  if(!t||sentryTarget()?.id!==t.id||Math.hypot(player.x-a.x,player.y-a.y,player.z-a.z)>.08||player.health<a.hp||player.down>0||player.vehicle||player.loader||player.latched||player.carry||player.climb||body.s.care||body.s.drag||input.fire||input.grenade||input.reload||input.use||input.care||input.heal){sentryWork=null;emit('sentryInterrupted',{id:a.id,kind:a.kind});return;}
  a.elapsed+=dt;if(a.elapsed+1e-8<a.duration)return;
  if(a.kind==='orient'){t.yaw=a.yaw;t.aimYaw=a.yaw;t.aimPitch=0;t.cool=0;}
  if(a.kind==='reload')t.rounds+=gun.takeReserve(t.issue??'m56_smartgun',(t.issue?weaponSpec(t.issue).magCapacity:SENTRY_HANDLING.capacity)-t.rounds);
  if(a.kind==='recover'){if(t.issue)gun.returnMagazine(t.issue,t.rounds);else sentryInventory.push(t.rounds);player.turrets=sentryInventory.length;turrets.splice(turrets.indexOf(t),1);}
  sentryWork=null;emit('sentryControl',{id:t.id,kind:a.kind,rounds:t.rounds});emit('checkpoint',{reason:'sentry'});
 }
 function deploySentry(input,issue=null){
  const H=SENTRY_HANDLING;
  if(issue&&(turrets.some(t=>t.issue===issue)||gun.mods.selector==='fc-safe')){emit('turretRefused',{reason:'kits'});return;}
  if(issue&&!gun.state.loaded[issue]){reload();return;}
  if(!armed||!issue&&player.turrets<=0||turrets.length>=H.maxCount){emit('turretRefused',{reason:'kits'});return;}
  if(player.vehicle||player.loader||player.carry||rig?.climb||player.climb||player.latched||player.down>0||player.reloading>0||player.cooldown>0||sentryWork||body.s.care||body.s.drag||player.welding||player.tracker||input.fire||input.grenade||input.reload||input.use||input.usePressed||input.care||input.heal){emit('turretRefused',{reason:'hands'});return;}
  if(site.zeroG||!player.grounded||Math.abs(player.y-floor(player.x,player.z))>.15){emit('turretRefused',{reason:'ground'});return;}
  const yaw=wrap(player.yaw),x=player.x+Math.sin(yaw)*H.deployDistance,z=player.z+Math.cos(yaw)*H.deployDistance;
  const reason=placement(player,x,z,yaw);
  if(reason){emit('turretRefused',{reason});return;}
  deployAt(x,z,yaw,null,issue);
 }
 // Player and crew use the same tripod clearance, floor samples, kit and remaining belt.
 function placement(actor,x,z,yaw){
  const H=SENTRY_HANDLING,y=floor(x,z),cy=Math.cos(yaw),sy=Math.sin(yaw);
  if(turrets.length>=H.maxCount)return 'kits';
  if(site.zeroG||actor===player&&!player.grounded||Math.abs(actor.y-floor(actor.x,actor.z))>.15)return 'ground';
  const support=[[0,0],[-.34,-.36],[.34,-.36],[0,.43],[.43,-.16]],samples=support.map(([a,b])=>({x:x+a*cy+b*sy,z:z-a*sy+b*cy}));
  const blocked=[...near(x,z,H.clearance),...doorBoxes(x,z,true),...deviceBoxes(devices,x,z)].some(b=>x+H.clearance>b.min[0]&&x-H.clearance<b.max[0]&&z+H.clearance>b.min[2]&&z-H.clearance<b.max[2]&&y+H.height>b.min[1]&&y+.02<b.max[1]);
  const reach=Math.hypot(x-actor.x,z-actor.z),dir=[(x-actor.x)/reach,0,(z-actor.z)/reach];
  const obstructed=reach<.01||flameDistance([actor.x,actor.y+.65,actor.z],dir,reach)<reach-.001;
  if(!Number.isFinite(y)||samples.some(p=>!nav.free(nav.cell(p.x,p.z))||!Number.isFinite(floor(p.x,p.z))||Math.abs(floor(p.x,p.z)-y)>H.supportTolerance)||blocked||obstructed||turrets.some(t=>Math.hypot(t.x-x,t.z-z)<H.clearance*2)||[player,...mates,...enemies,...civilians].some(q=>(q.hp??1)>0&&!q.hidden&&!q.aboard&&!q.extracted&&!q.safe&&Math.hypot(q.x-x,q.z-z)<(q===actor?.75:H.clearance+.35)&&Math.abs((q.y??0)-y)<H.height)||vehicle&&Math.hypot(vehicle.x-x,vehicle.z-z)<3)return 'blocked';
  return null;
 }
 function deployAt(x,z,yaw,by=null,issue=null){
  const y=floor(x,z);
  let serial=1;while(turrets.some(t=>t.id==='sentry-'+serial))serial++;
  const t={id:'sentry-'+serial,x,y,z,yaw,aimYaw:yaw,aimPitch:0,rounds:issue?gun.takeMagazine(issue):sentryInventory.shift(),cool:0,enabled:true,firing:0,...(issue?{issue}:{})};turrets.push(t);if(!issue)player.turrets--;if(!by)player.tracker=false;emit('turret',{id:t.id,...(by?{by}:{}),...(issue?{weapon:issue}:{})});emit('checkpoint',{reason:'sentry'});
 }
 function sentryAim(t,e){
  const H=SENTRY_HANDLING;let yaw=t.aimYaw??t.yaw,pitch=t.aimPitch??0,from;
  for(let i=0;i<4;i++){from=sentryMuzzle({...t,aimYaw:yaw,aimPitch:pitch});const dx=e.x-from[0],dy=e.mid-from[1],dz=e.z-from[2];yaw=Math.atan2(dx,dz);pitch=Math.atan2(dy,Math.hypot(dx,dz));}
  from=sentryMuzzle({...t,aimYaw:yaw,aimPitch:pitch});const dx=e.x-from[0],dy=e.mid-from[1],dz=e.z-from[2],d=Math.hypot(dx,dy,dz);
  if(d<.05||hostiles.obscured(t,e)||d>Math.min(H.range,weather.state.sightRange)||Math.abs(wrap(yaw-t.yaw))>H.halfArc||Math.abs(pitch)>H.pitchLimit||flameDistance(from,[dx/d,dy/d,dz/d],d)<d-.001)return null;
  return {yaw,pitch,d};
 }
 function stepSentry(t,dt){
  const H=SENTRY_HANDLING;t.cool=Math.max(0,t.cool-dt);t.firing=Math.max(0,t.firing-dt);t.state=!t.enabled?'hold':t.rounds<=0?'empty':'searching';if(!t.enabled||t.rounds<=0)return;if(sentryWork?.id===t.id){t.state='servicing';return;}
  if(ordnance.emp(t)||weather.state.turretsDisrupted){t.state='hold';t.firing=0;return;}
  const hostile=e=>e.hp>0&&!e.hidden&&!e.gone&&!e.surrendered&&!(e.parleyUntil>time)&&!(e.cloak>.6);let target=null,aim=null;
  for(const e of enemies){if(!hostile(e))continue;const a=sentryAim(t,e);if(a&&(!aim||a.d<aim.d)){aim=a;target=e;}}
  const yaw=aim?.yaw??t.yaw,pitch=aim?.pitch??0;
  t.aimYaw=wrap(t.yaw+clamp(wrap((t.aimYaw??t.yaw)-t.yaw)+clamp(wrap(yaw-(t.aimYaw??t.yaw)),-H.turnRate*dt,H.turnRate*dt),-H.halfArc,H.halfArc));
  t.aimPitch=clamp((t.aimPitch??0)+clamp(pitch-(t.aimPitch??0),-H.pitchRate*dt,H.pitchRate*dt),-H.pitchLimit,H.pitchLimit);
  if(!target)return;t.state='tracking';if(t.cool>0||Math.abs(wrap(aim.yaw-t.aimYaw))>H.alignment||Math.abs(aim.pitch-t.aimPitch)>H.alignment)return;
  const from=sentryMuzzle(t),cp=Math.cos(t.aimPitch),direction=[Math.sin(t.aimYaw)*cp,Math.sin(t.aimPitch),Math.cos(t.aimYaw)*cp];let end=flameDistance(from,direction,H.range),hit=null;
  for(const e of enemies){if(!hostile(e))continue;const h=ENEMIES[e.kind].height,dx=e.x-from[0],dy=e.mid-from[1],dz=e.z-from[2],along=dx*direction[0]+dy*direction[1]+dz*direction[2];if(along<=0||along>=end)continue;
   if(Math.hypot(dx-direction[0]*along,Math.max(0,Math.abs(dy-direction[1]*along)-h*.45),dz-direction[2]*along)<.28+h*.13){end=along;hit=e;}}
  // A blocked bore or a target outside the real axis cannot consume ammunition or replay a flash.
  if(!hit){t.state='blocked';return;}
  const preset=armProfile(t.issue),grenade=preset?.base===307;
  const unsafe=grenade&&[player,...mates,...civilians].some(a=>!a.aboard&&!a.extracted&&!a.gone&&!a.safe&&
   Math.hypot(a.x-hit.x,(a.y??0)+.72-hit.mid,a.z-hit.z)<blastProfile(preset).radius+.35);
  if(unsafe||friendlyInBore(from,direction,end)){t.state='friendly';return;}
  t.rounds--;t.cool=sentryDelay(t);t.firing=.1;t.state='firing';makeNoise(t.x,t.z,35,true);
  emit('allyShot',{source:'sentry',id:t.id,from,to:from.map((v,i)=>v+direction[i]*end),...(t.issue?{weapon:t.issue}:{})});
  if(grenade)blast(hit.x,hit.mid,hit.z,blastProfile(preset).radius,preset.damagePerRound,preset,'turret');
  else if(preset?.base===306){hitEnemy(hit,preset.damagePerRound,'turret','electric');hit.ion=1.2;}
  else if(r()<H.chance)hitEnemy(hit,H.damage,'turret','ballistic',hit.mid,t);
 }
 function carryMate(m,dt,all=false){
  const w=mates.find(q=>q.down&&!q.safe&&body.s.drag!==q.id&&(q.by===undefined||q.by===m.id||
   mates.find(k=>k.id===q.by)?.down||mates.find(k=>k.id===q.by)?.extracted)&&(all||dist(q,m)<14));
  if(!w)return false;
  w.by=m.id;
  if(dist(w,m)>1.75){walk(m,'haul'+w.id,w.x,w.z,4.4,dt);return true;}
  walk(m,'exit',site.exit.x,site.exit.z+.8,DRAG_SPEED,dt);const h=haul(m,w);
  slide(w,h.x,h.z,.3,.5);w.y=site.zeroG?m.y:floor(w.x,w.z);w.yaw=Math.atan2(m.x-w.x,m.z-w.z);
  if(dist(w,site.exit)<EXIT_SAFE-2){w.safe=true;w.by=undefined;emit('mateSafe',{id:w.id});}
  return true;
 }
 function stepMate(m,i,dt){
  if(m.extracted)return;
  m.cool-=dt;m.firing=Math.max(0,m.firing-dt);
  m.kit=Math.max(0,(m.kit??0)-dt);
  if(m.down&&body.s.drag===m.id){m.moving=0;m.revive=0;return;}
  if(m.down&&m.aboard)rig?.mate(m,i,dt,walk,order);
  if(m.down){
   m.moving=0;if(m.safe)return;
   const aid=mates.find(q=>q.medic&&q.dressings>0&&!q.down&&!q.extracted&&!q.aboard&&!fireteam.assigned(q)&&dist(q,m)<1.7&&sees(q,m,false));
   if(aid||dist(m,player)<1.8&&player.usingFree){
    m.revive=(m.revive??0)+dt*(aid?.8:perks.revive??1);
    if(m.revive>2.5){if(aid){aid.dressings--;treatInjury(m,14);}m.down=0;m.hp=55;m.revive=0;m.by=undefined;emit('mateUp',{id:m.id});}
   }else m.revive=0;
   return;
  }

  let g;if(rig){if(rig.mate(m,i,dt,walk,fireteam.assigned(m)?'hold':order))return;}
  else if(player.vehicle&&player.seat!=='command'&&(m.aboard||dist(m,vehicle)<4)){m.x=vehicle.x;m.z=vehicle.z;m.moving=0;m.aboard=true;return;}m.aboard=false;
  if(fireteam.act(m,i,dt,order))return;
  if(m.medic&&m.dressings>0){if(m.kit<=0&&player.health<45&&player.down<=0&&dist(m,player)<4&&sees(m,player,false)){m.kit=45;m.dressings--;player.health=Math.min(100,player.health+30);emit('patched',{id:m.id});}
   const hurt=mates.find(q=>q!==m&&q.down&&!q.safe&&dist(q,m)<16);if(hurt){if(dist(hurt,m)>1.4)walk(m,'aid'+hurt.id,hurt.x,hurt.z,4.4,dt);else{m.moving=0;m.yaw=Math.atan2(hurt.x-m.x,hurt.z-m.z);}return;}}
  if(order==='task'){const o=current(),p=pointOf(objective);
   if(!o||!['use','take','scan','weld'].includes(o.type)||o.stage==='hh_medlab'&&specimens.length){order='follow';}
   else if(i===tasked()){if(o.requireSentries&&!sentryReadyAt(p)){m.busy=0;m.moving=0;return;}if(Math.hypot(p.x-m.x,p.z-m.z)>1.3){walk(m,'task',p.x,p.z,4,dt);m.busy=0;}else{m.moving=0;const door=o.type==='weld'&&p.doorId?site.doors.find(d=>d.id===p.doorId):null;if(door){door.welding=true;m.yaw=Math.atan2(door.x-m.x,door.z-m.z);if(door.open>.05||!fireteam.consumeWelder(m,dt,door)){m.busy=0;return;}}m.busy=(m.busy??0)+dt*m.work*gripOf(m.wounds)*(o.type==='weld'&&m.shaken?.82:1)*(o.type==='weld'&&fireteam.skills?.trained(m,'tecker')?1.55:1);if(o.type==='weld')makeNoise(m.x,m.z,14);if(m.busy>=USE_SECONDS[o.type]*1.5){m.busy=0;order='follow';emit('tasked',{id:m.id});finishObjective();}}return;}}
  // On the order to leave, nobody goes past a comrade on the ground.
  if(order==='evacuate'&&carryMate(m,dt))return;
  if(order==='evacuate'){if(dist(m,site.exit)>2.2+i)walk(m,'exit',site.exit.x+(i-1)*1.3,site.exit.z+.8,5.2,dt);else m.moving=0;return;}
  if(order==='follow'||order==='regroup'||order==='task'||order==='advance'&&m.stressState==='panicked'){const a=player.yaw+Math.PI+(i-1)*.75,k=2.4+(i%2)*.8;g={x:player.x+Math.sin(a)*k,z:player.z+Math.cos(a)*k,key:'player',slack:1.2};if(order==='regroup')g.slack=.6;else if(dist(m,player)<3.4&&player.moving<.2)g=null;}
  else if(orderPoint)g={x:orderPoint.x+(i-1)*1.4,z:orderPoint.z,key:'order',slack:.8};
  if(g&&Math.hypot(g.x-m.x,g.z-m.z)>g.slack){const d=dist(m,player);walk(m,g.key,g.x,g.z,order==='regroup'||order!=='hold'&&d>7?5.6:3.4,dt);}else m.moving=0;
  if(site.zeroG)m.y+=((player.y)-m.y)*Math.min(1,dt);
 }
 const tasked=()=>{let b=-1,d=1e9;const p=pointOf(objective);mates.forEach((m,i)=>{if(m.down||m.extracted||m.aboard||fireteam.assigned(m))return;const k=Math.hypot(m.x-p.x,m.z-p.z)/m.work;if(k<d){d=k;b=i;}});return b;};
 // Nobody stands inside anybody else.
 function spread(){const all=mates.filter(m=>!m.down&&!m.aboard&&!m.extracted);for(let i=0;i<all.length;i++){const a=all[i];for(const b of [...all.slice(i+1),player]){const dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz),k=b===player?.85:1;if(d>=k||b===player&&player.vehicle)continue;const u=d>.01?[dx/d,dz/d]:[Math.cos(i*2+1),Math.sin(i*2+1)],m=(k-d)*(b===player?1:.5)*.35;slide(a,u[0]*m,u[1]*m);if(b!==player)slide(b,-u[0]*m,-u[1]*m);}}}
 function stepNest(dt){
  let hatching=eggs.filter(g=>g.state==='opening').length;
  for(const g of eggs){if(g.bound>0){g.bound-=dt;continue;}if(g.state==='closed'&&hatching<2){const near=targets().find(q=>dist(q,g)<(q.crouch?1.7:3.3)&&eligibleHost(q,player,perks)&&roomAt(q.x,q.z)===roomAt(g.x,g.z));if(near){g.state='opening';g.left=1.5;hatching++;seen.egg=(seen.egg??0)+1;emit('egg',{x:g.x,z:g.z});}}
   else if(g.state==='opening'){g.left-=dt;if(g.left<=0){g.state='open';const e=spawnEnemy('facehugger',g.x,g.z);e.hiveOrigin={source:'egg',id:g.id};e.awake=true;e.cool=.5;}}}
  for(const c of cocoons)if(c.state==='held'){if(!c.near&&dist(c,player)<17)c.near=true;if(c.near&&c.infected){c.left-=dt;if(c.left<=0)birth(c,()=>{c.state='dead';});}}
  for(const c of civilians)if(c.infected&&c.hp>0&&!c.safe){c.left-=dt;if(c.left<=0)birth(c,()=>{c.hp=0;c.follow=false;civiliansLost++;});}
 }
 function birth(c,end){end();seen.chestburster=(seen.chestburster??0)+1;const e=spawnEnemy('chestburster',c.x,c.z);if(/^r?k[0-2]$/.test(c.id))e.hiveOrigin={source:'cocoon',id:c.id.replace(/^r/,'')};e.awake=true;pools.push({x:c.x,z:c.z,r:.45,until:time+4,blood:true});if(dist(player,c)<8)contact=true;emit('birth',{x:c.x,z:c.z});}
 function stepCivilian(c,i,dt){
  if(c.hp<=0||c.safe){c.moving=0;return;}
  if(!c.follow)return;
  if(dist(c,site.exit)<4.5){c.safe=true;civiliansSaved++;if(c.infected)infectedSaved++;emit('civilianSafe');return;}
  if(fireteam.follows(c,dt))return;
  const toExit=dist(player,site.exit)<12||order==='evacuate',g=toExit?site.exit:{x:player.x-Math.sin(player.yaw)*(2.2+i*.8),z:player.z-Math.cos(player.yaw)*(2.2+i*.8)};
  if(Math.hypot(g.x-c.x,g.z-c.z)>1.1)walk(c,toExit?'exit':'player',g.x,g.z,player.vehicle?9:3.9,dt);else c.moving=0;
 }
 // A downed mate is taken by the harness and let go with the same key.
 function letGo(){if(!body.s.drag)return;body.s.drag=null;emit('drop_mate');}
 function grab(){if(body.s.drag)return letGo();if(player.vehicle||player.loader||player.latched||player.carry||rig?.climb)return;const m=mates.filter(q=>q.down&&dist(q,player)<DRAG_REACH).sort((a,b)=>dist(a,player)-dist(b,player))[0];if(m){body.s.drag=m.id;m.revive=0;emit('drag_mate',{id:m.id});}}
 function movePlayer(dt,input){
  if(player.climb){const c=player.climb,s=climbStep(c,dt,site.height),w=site.wells.find(q=>q.id===(s.half?c.from:c.to));player.yaw=input.yaw??player.yaw;player.pitch=clamp(input.pitch??0,-1.45,1.45);const out=s.half?Math.max(0,1-s.y*c.dir*2):Math.max(0,1-Math.abs(s.y)*2);player.x=w.x;player.z=w.z+out*1.35*(s.half?1:1);player.y=s.y;player.vx=player.vz=player.vy=0;player.moving=.5;player.grounded=true;if(s.done){player.climb=null;player.x=w.foot.x;player.z=w.foot.z;player.y=site.zeroG?.3:0;makeNoise(player.x,player.z,12);}return;}
  player.yaw=Number.isFinite(input.yaw)?input.yaw:player.yaw;player.pitch=clamp(Number.isFinite(input.pitch)?input.pitch:player.pitch,-1.45,1.45);player.crouch=Boolean(input.crouch)&&!player.loader;
  if(rig?.move(dt,input))return;
  const f=clamp(input.forward||0,-1,1),s=clamp(input.side||0,-1,1),n=Math.max(1,Math.hypot(f,s)),bx=player.x,bz=player.z;
  if(cargoApc&&player.vehicle&&(vehicle.transportLocked||vehicle.hp<=0)){vehicle.speed=0;vehicle.steer=0;player.x=vehicle.x;player.y=vehicle.y;player.z=vehicle.z;player.moving=0;return;}
  if(player.vehicle&&player.seat==='command'){vehicle.speed=0;vehicle.steer=0;player.moving=0;return;}
  if(player.vehicle){vehicle.steer=s;vehicle.speed+=(f*11-vehicle.speed)*Math.min(1,dt*(f?1.1:2));vehicle.yaw+=s*dt*.95*clamp(vehicle.speed/4,-1,1);const o={x:vehicle.x,z:vehicle.z,y:cargoApc?vehicle.y:0,cargoChassis:cargoApc},hit=slide(o,Math.sin(vehicle.yaw)*vehicle.speed*dt,Math.cos(vehicle.yaw)*vehicle.speed*dt,1.7,2.4);
   if(hit[0]||hit[2])vehicle.speed*=.4;vehicle.x=o.x;vehicle.z=o.z;if(cargoApc){const s=Math.sin(vehicle.yaw),c=Math.cos(vehicle.yaw),g=(x,z)=>floor(vehicle.x+x*c+z*s,vehicle.z-x*s+z*c),fl=g(1.24,2.15),fr=g(-1.24,2.15),rl=g(1.24,-2.15),rr=g(-1.24,-2.15);vehicle.pitch=-Math.atan2((fl+fr-rl-rr)/2,4.3);vehicle.roll=Math.atan2((fl+rl-fr-rr)/2,2.48);vehicle.y=(fl+fr+rl+rr)/4+.671925-.66*Math.cos(vehicle.pitch)*Math.cos(vehicle.roll)+.003;syncM577Cargo();}player.x=vehicle.x;player.z=vehicle.z;player.y=cargoApc?vehicle.y:floor(player.x,player.z);player.moving=Math.abs(vehicle.speed)/6;if(Math.abs(vehicle.speed)>1)makeNoise(player.x,player.z,26);
   for(const e of enemies)if(e.hp>0&&!e.hidden&&Math.abs(vehicle.speed)>5&&dist(e,vehicle)<2.4)hitEnemy(e,60*dt*8,'player','blast');return;}
  const st=gun.state,bf=bodyFactors(),factor=bf.move*(protection?equipmentLoad(st,protection.delta).factor:st.moveSpeedFactor);
  let sp=(player.crouch?1.7:input.sprint&&f>0&&bf.run?5.9:3.5)*clamp(factor+(perks.carry??0),.5,1);if(distress?.loaded)sp*=.9;if(fireteam.skills?.shield)sp=Math.min(sp,1.9);if(body.s.care)sp=Math.min(sp,1.3);if(body.s.drag)sp=Math.min(sp,DRAG_SPEED);if(player.loader)sp=LOADER_HANDLING.speed;if(site.underwater)sp*=.62;
  if(!player.unarmed&&!player.holstered&&!player.loader&&armProfile(gun.active).smart)sp*=1-(1-mount.fold)*(gun.mods.weight>0||perks.smart ? .05:.15);
  if(player.aiming&&!player.loader)sp*=.72;
  const wx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*s)/n,wz=(Math.cos(player.yaw)*f-Math.sin(player.yaw)*s)/n;
  // Local frame of marine.mjs: x east, z north, yaw 0 looking north, side positive to the east.
  if(site.zeroG&&player.loader){
   // The loader has no EVA thrusters: existing momentum may carry it, but marine controls cannot propel it.
   player.y=clamp(player.y+player.vy*dt,0,Math.max(0,site.height-LOADER_HANDLING.height));const b=slide(player,player.vx*dt,player.vz*dt,LOADER_HANDLING.radius,LOADER_HANDLING.height);if(b[0])player.vx=0;if(b[2])player.vz=0;
  }
  else if(site.zeroG){const up=(input.jump?1:0)-(input.crouch?1:0);player.crouch=false;player.vx+=(wx*3.6-player.vx)*Math.min(1,dt*1.1);player.vz+=(wz*3.6-player.vz)*Math.min(1,dt*1.1);player.vy+=(up*2-player.vy)*Math.min(1,dt*1.4);player.y=clamp(player.y+player.vy*dt,0,site.height-1.9);const b=slide(player,player.vx*dt,player.vz*dt,.4,1.7);if(b[0])player.vx*=-.2;if(b[2])player.vz*=-.2;}
  else{const k=Math.min(1,dt*(player.grounded?11:2.5));player.vx+=(wx*sp-player.vx)*k;player.vz+=(wz*sp-player.vz)*k;if(player.latched||player.grabbedBy){player.vx*=.6;player.vz*=.6;}
   if(player.loader){const speed=Math.hypot(player.vx,player.vz);if(speed>sp){player.vx*=sp/speed;player.vz*=sp/speed;}}
   const y0=player.y;slide(player,player.vx*dt,player.vz*dt,player.loader?LOADER_HANDLING.radius:.36,player.loader?LOADER_HANDLING.height:player.crouch?1.1:1.75);const g=placedEggSupport(player.x,player.z,y0,player.loader?LOADER_HANDLING.radius:.36);
   if(input.jump&&!player.grabbedBy&&player.grounded&&!player.loader&&!player.crouch){player.vy=site.jumpSpeedMps??4.3;player.grounded=false;}
   player.vy-=(site.underwater?3:site.gravityMps2??9.81)*dt;player.y=y0+player.vy*dt;if(player.y<=g||(player.grounded&&y0-g<.5&&player.vy<=0)){player.y=g;player.vy=0;player.grounded=true;}}
  const v=Math.hypot(player.x-bx,player.z-bz)/dt;player.moving=v/3.5;player.running=v>4&&!site.zeroG&&!player.loader;
  // The one behind comes along by the harness, on the ground or adrift.
  if(body.s.drag){const m=mates.find(q=>q.id===body.s.drag),h=m&&haul(player,m);if(!m||!m.down||h.d>2.6)letGo();else if(h.x||h.z){slide(m,h.x,h.z,.3,.5);m.y=site.zeroG?player.y:floor(m.x,m.z);m.yaw=Math.atan2(player.x-m.x,player.z-m.z);if(dist(m,site.exit)<EXIT_SAFE&&!m.safe){m.safe=true;emit('mateSafe',{id:m.id});}}}
  if(v>.4)makeNoise(player.x,player.z,player.crouch?1.8:v>4.4?15:6.5);
 }
 // Whoever rode inside steps out by the side door.
 const cargoFreeFoot=c=>nav.free(nav.cell(c.x,c.z))&&!site.boxes.some(b=>c.x+.36>b.min[0]&&c.x-.36<b.max[0]&&c.z+.36>b.min[2]&&c.z-.36<b.max[2]&&floor(c.x,c.z)+1.75>b.min[1]&&floor(c.x,c.z)+.05<b.max[1]);
 function cargoFoot(){for(const d of [2.8,3.8,4.8,5.8,6.8])for(const side of [1,-1]){const cell=nav.snap(vehicle.x+Math.cos(vehicle.yaw)*d*side,vehicle.z-Math.sin(vehicle.yaw)*d*side);if(cell<0)continue;const c=nav.center(cell);if(cargoFreeFoot(c))return c;}return null;}
 const nearCargo=()=>site.boxes.some(b=>b.owner==='cargo-apc'&&Math.hypot(Math.max(b.min[0]-player.x,0,player.x-b.max[0]),Math.max(b.min[2]-player.z,0,player.z-b.max[2]))<2.4);
 function dismount(){const c=cargoApc?cargoFoot()??nav.center(nav.snap(vehicle.x+Math.cos(vehicle.yaw)*2.8,vehicle.z-Math.sin(vehicle.yaw)*2.8)):nav.center(nav.snap(vehicle.x+Math.cos(vehicle.yaw)*2.8,vehicle.z-Math.sin(vehicle.yaw)*2.8));mates.forEach((q,i)=>{if(!q.aboard)return;q.aboard=false;let k=nav.center(nav.snap(c.x+(i-1),c.z-1.4));if(cargoApc&&!cargoFreeFoot(k))k=cargoFoot()??c;q.x=k.x;q.z=k.z;q.y=floor(k.x,k.z);});return c;}
 // Three places in the M577: turret, driver, command bay. The bay needs the vehicle stopped and sends the squad out on foot.
 function changeSeat(){player.seat=VEHICLE_SEATS[(VEHICLE_SEATS.indexOf(player.seat)+1)%3];if(player.seat==='command'){vehicle.speed=0;dismount();}emit('seat',{seat:player.seat});}
 // Without weight the blood does not fall: it hangs in beads, drifts, rebounds, and comes down all at once when the plates wake.
 let beads=0;
 function splash(e,acid){const n=2+Math.round(acid*2);for(let i=0;i<n;i++){const a=i/n*6.283+r(),v=.35+r()*.5;pools.push({id:'g'+(++beads),float:true,x:e.x,y:(e.mid??1)+(r()-.5)*.5,z:e.z,r:.05+r()*.08,vx:Math.sin(a)*v,vy:(r()-.45)*.4,vz:Math.cos(a)*v,until:time+20});}}
 function stepBead(p,dt){
  if(!site.zeroG){p.vy-=(site.gravityMps2??9.81)*dt;p.y+=p.vy*dt;const g=floor(p.x,p.z);if(p.y<=g+.05){p.float=false;p.y=g;p.r=p.r*4;p.until=Math.min(p.until,time+9);}return;}
  const o={x:p.x,y:p.y-.15,z:p.z},b=slide(o,p.vx*dt,p.vz*dt,.14,.3);p.x=o.x;p.z=o.z;if(b[0])p.vx*=-.8;if(b[2])p.vz*=-.8;p.y+=p.vy*dt;if(p.y<.3||p.y>site.height-.4){p.vy*=-1;p.y=clamp(p.y,.3,site.height-.4);}
  if(!player.vehicle&&Math.hypot(p.x-player.x,p.z-player.z)<.48+p.r&&p.y>player.y-.1&&p.y<player.y+1.9){p.until=0;emit('bead',{x:p.x,z:p.z});hurtPlayer(9,'acid_burn');}
 }
 function setGravity(on){
  if(!on&&!site.zeroG&&mission.id==='homage-renaissance'){
   // Lift existing acid when the generator trips. Keep one smaller bead
   // per puddle so cycling the plates never multiplies their number.
   for(const p of pools)if(!p.blood&&!p.float&&p.until>time){
    Object.assign(p,{id:p.id??'g'+(++beads),float:true,r:Math.min(.18,p.r/4),
     y:floor(p.x,p.z)+.31,vx:Math.sin(p.z)*.2,vy:.28,vz:Math.cos(p.x)*.2});
   }
  }
  site.zeroG=!on;player.grounded=false;player.vy=on?0:.5;if(on)for(const q of [...mates,...civilians])q.y=floor(q.x,q.z);fields.clear();emit('gravity',{on});makeNoise(player.x,player.z,22);}
 function weldContact(door){
  const eye=(player.y??0)+(player.crouch?1.05:1.66),cp=Math.cos(player.pitch),dir=[Math.sin(player.yaw)*cp,Math.sin(player.pitch),Math.cos(player.yaw)*cp],axis=door.axis==='x'?0:2,o=[player.x,eye,player.z],center=axis===0?door.x:door.z,face=center+Math.sign(o[axis]-center)*.13,t=Math.abs(dir[axis])>.1?(face-o[axis])/dir[axis]:0;
  if(t<=0||t>2.3)return null;const at=o.map((v,i)=>v+dir[i]*t),along=axis===0?2:0;if(Math.abs(at[along]-(along===0?door.x:door.z))>door.width/2||at[1]<.25||at[1]>2.4)return null;return {id:door.id,at,cut:Boolean(door.welded)};
 }
 function freeHost(k){
  if(k.state!=='held')return;
  k.state='free';const c=nav.center(nav.snap(k.x+Math.sin(k.yaw),k.z+Math.cos(k.yaw)));civilians.push({id:'r'+k.id,x:c.x,z:c.z,y:floor(c.x,c.z),yaw:k.yaw,hp:55,follow:true,moving:0,look:k.look,safe:false,rescued:true,infected:k.infected,left:k.left+75});emit('freedHost',{infected:k.infected&&Boolean(perks.medkits)});
 }
 const tools=createFieldTools({mission,site,player,gun,ordnance,eggs,cocoons,pools,weldContact,clearance:flameDistance,
  intercept,enemies,setDoorWeld,freeHost,emit,makeNoise,reload,pace:work,
  protectedDoor:d=>site.points.some((q,i)=>q.doorId===d.id&&i>=objective&&mission.objectives[i]?.type==='weld')});
 function interact(dt,input){
  const o=current(),p=pointOf(objective);player.usingFree=false;player.prompt=null;player.groundItem=null;player.useNeed=0;player.device=null;player.panel=null;player.point=null;player.specimen=null;player.fixing=null;player.pouring=false;player.welding=null;
  if(rig?.climb||access.active||player.grip){player.use=0;return;}
  const want=Boolean(input.use),d=dist(player,p);
  if(player.latched){player.prompt='latched';if(input.usePressed)player.latched.need-=gear.strap==='knife'?2:1;player.latched.left-=dt;if(mates.some(m=>!m.down&&!m.extracted&&dist(m,player)<3.5))player.latched.left+=dt*.5,player.latched.need-=dt*1.2;
   if(player.latched.need<=0){const e=enemies.find(q=>q.id===player.latched.id);if(e){e.hidden=false;e.cool=2.4;hitEnemy(e,20);}player.latched=null;emit('freed');}
   else if(player.latched.left<=0){player.latched=null;status='failed';fail='latched';emit('failed',{reason:'latched'});}return;}
  if(hostiles.interact(dt,input,(!hands.busy||hands.action?.action==='stowed')&&!body.s.care&&!body.s.drag&&!offhand.occupied&&player.reloading<=0))return;
  // Both hands operate the loader. The authored Sulaco airlock control is its one supported mission interaction.
  if(player.loader&&!(sulaco&&o?.id==='su_airlock')){player.use=0;return;}
  if(player.pitch<-.48&&pickupWeapon(input))return;
  if(socket?.step(dt,time,input,!hands.busy&&!body.s.care&&!body.s.drag&&!offhand.occupied&&player.reloading<=0))return;
  // Beside a door, the eyes decide between its switch and whatever else hangs on the wall.
  const off=q=>Math.abs(wrap(Math.atan2(q.x-player.x,q.z-player.z)-player.yaw)),free=player.vehicle?null:aimedDevice(devices,'grid',player)??aimedDevice(devices,'gravity',player),pan=player.vehicle?null:aimedPanel(site.doors,player),sw=pan&&free&&off(free)<off(pan.panel)?null:pan;
  if(sw){player.panel=sw;player.prompt=sw.door.mode==='crank'?'crankDoor':sw.door.held>0?'shutDoor':'openDoor';player.useNeed=sw.door.mode==='crank'?1:0;const done=workPanel(sw,{pressed:input.usePressed,held:want,dt,pace:work});player.use=sw.door.crank;
   if(done==='keypad'){access.start(sw.door,sw.panel,player);player.use=0;return;}
   if(sw.door.pad&&!sw.door.held)player.prompt='keypad';
   if(done)emit('panel',{what:done,x:sw.panel.x,z:sw.panel.z});if(done==='turning')makeNoise(player.x,player.z,9);if(done)player.reach=.35;return;}
  // A device is worked by whoever faces it; a decision is the lever that is pulled.
  const own=devices.some(q=>q.index===objective)&&!player.vehicle,dev=own?aimedDevice(devices,objective,player):null;
  if(dev&&distress?.locked){player.prompt='ds_reset';player.use=0;return;}
  if(dev){if(o.requireSentries&&!sentryReadyAt(p)){player.use=0;player.prompt='sentrySetup';return;}if(player.last!==dev){player.last=dev;player.use=0;}player.device=dev;player.prompt=o.type;player.useNeed=USE_SECONDS[o.type];
   if(dev.pad&&!dev.pad.granted){
    player.prompt='keypad';player.use=0;
    if(input.usePressed)access.start(dev,dev,player);
    return;
   }
   if(want||dev.pad?.granted){
    if(distress&&o.type==='weld'&&!dev.doorId&&!gun.drainTacticalBattery('welder',dt*4).ok){
     player.prompt='ds_welder';player.use=0;return;
    }
    if(o.type==='weld'&&dev.doorId){const door=site.doors.find(d=>d.id===dev.doorId),s=gun.state;if(player.weldLatch||player.reloading>0||input.fire||input.grenade||player.loader||player.carry||body.s.drag||!(s.welderFuelPct>0||s.welderCartridges>0)){player.use=0;return;}const contact=weldContact(door);if(!contact){player.use=0;return;}door.welding=true;if(door.open>.05){player.use=0;return;}if(!gun.drainTacticalBattery('welder',dt*4).ok){player.use=0;return;}player.welding=contact;}
    player.use+=dt*work*(o.type==='weld'?fireteam.skills?.weld()??1:1);player.reach=.35;if(o.type==='weld')makeNoise(player.x,player.z,14);if(player.use>=player.useNeed){player.use=0;dev.picked=true;emit('device',{kind:dev.kind,x:dev.x,z:dev.z});finishObjective(dev.value??null);}}else player.use=Math.max(0,player.use-dt*2);return;}
  const well=site.wells&&!player.climb?aimedWell(site,player):null;
  if(well){player.well=well;player.prompt=well.dir>0?'wellUp':'wellDown';player.useNeed=WELL_SECONDS;if(want){player.use+=dt*work;player.reach=.35;if(player.use>=WELL_SECONDS){player.use=0;player.climb={t:0,dir:well.dir,from:well.id,to:well.twin};emit('hatch',{id:well.id,x:well.x,z:well.z});emit('hatch',{id:well.twin,...at2(well)});}}else player.use=Math.max(0,player.use-dt*2);return;}
  const plate=player.vehicle?null:aimedDevice(devices,'gravity',player);
  if(plate){if(player.last!==plate){player.last=plate;player.use=0;player.spent=want;}if(!want)player.spent=false;player.device=plate;player.prompt='gravity';player.useNeed=GRAVITY_SECONDS;
   if(want&&!player.spent){player.use+=dt*work;player.reach=.35;if(player.use>=GRAVITY_SECONDS){player.use=0;player.spent=true;setGravity(site.zeroG);emit('device',{kind:'breaker',x:plate.x,z:plate.z});}}else player.use=Math.max(0,player.use-dt*2);return;}
  const sw4=player.vehicle||!grid?null:aimedDevice(devices,'grid',player);
  if(sw4){player.device=sw4;player.prompt='grid';player.use=0;if(input.usePressed){const r=grid.toggleRewireCircuit(sw4.circuit);player.reach=.3;if(r.ok){fed=grid.state.circuits;site.dark=!fed.lights;for(const d of site.doors)d.force=0;makeNoise(player.x,player.z,6);}emit('grid',{ok:r.ok,circuit:sw4.circuit,on:Boolean(r.enabled),x:sw4.x,z:sw4.z});}return;}
  if(o?.stage==='hh_medlab'&&specimens.length){
   // Look through the front glass, excluding only that tube's own collision envelope.
   const q=!player.vehicle&&!player.loader&&!player.carry&&!body.s.drag&&!body.s.care&&!player.climb?specimens.find(q=>{
    if(q.recorded)return false;const t=q.scan,dx=t.x-player.x,dz=t.z-player.z,L=Math.hypot(dx,dz),dy=t.y-eye(player);
    return L<t.range&&(player.x-q.x)*Math.sin(q.yaw)+(player.z-q.z)*Math.cos(q.yaw)>.5&&Math.abs(wrap(Math.atan2(dx,dz)-player.yaw))<t.facing&&Math.abs(Math.atan2(dy,L)-player.pitch)<.3&&clearLine({...site,boxes:site.boxes.filter(b=>b.id!==q.colliderId)},player,t,{y0:eye(player),y1:t.y});
   }):null;
   if(workingSpecimen!==q){workingSpecimen=q;player.use=0;}
   if(q){player.prompt='scan';player.point={...q.scan};player.useNeed=USE_SECONDS.scan;player.specimen=q.id;
   if(want&&!input.fire&&!input.grenade&&!input.reload&&!(player.reloading>0)){
    player.use+=dt*work;player.reach=.35;
    if(player.use>=player.useNeed){q.recorded=true;player.use=0;workingSpecimen=null;emit('specimen',{id:q.id,recorded:specimens.filter(q=>q.recorded).length,total:specimens.length});if(specimens.every(q=>q.recorded))finishObjective();else emit('checkpoint',{reason:'specimen'});}
   }else player.use=0;
   return;}
  }
  if(!own&&o&&!(o.stage==='hh_medlab'&&specimens.length)&&['use','take','scan','weld','choice'].includes(o.type)&&d<2.3&&!player.vehicle){
   if(o.requireSentries&&!sentryReadyAt(p)){player.use=0;player.prompt='sentrySetup';return;}
   player.prompt=o.type;player.useNeed=USE_SECONDS[o.type];
   if(want){player.use+=dt*work;if(o.type==='weld')makeNoise(player.x,player.z,14);if(player.use>=USE_SECONDS[o.type]){player.use=0;if(o.type==='choice'){if(!player.choosing){player.choosing=true;emit('choice',{stage:o.stage,options:o.options});}}else finishObjective();}}else player.use=Math.max(0,player.use-dt*2);return;}
  if(o?.type==='escort'&&!joined&&d<4.5){player.prompt='join';if(want){joined=true;civilians.forEach(c=>c.follow=true);emit('joined');}return;}
  const k=cocoons.find(q=>q.state==='held'&&dist(q,player)<1.9&&clearLine(site,player,q,{y0:eye(player),y1:(q.y??0)+1.4}));if(k&&!player.vehicle){player.prompt='cocoon';player.useNeed=2.4;if(want){player.use+=dt*work;if(player.use>=2.4){player.use=0;freeHost(k);}}else player.use=0;return;}
  const tr=player.vehicle?null:traces.find(q=>!q.read&&dist(q,player)<1.5);
  if(tr){player.prompt='trace';player.useNeed=TRACE_SECONDS;if(want){player.use+=dt;player.reach=.35;if(player.use>=TRACE_SECONDS){player.use=0;tr.read=true;solved=traces.length===3&&traces.every(q=>q.read);emit('trace',{index:tr.index,solved,x:tr.x,z:tr.z});}}else player.use=Math.max(0,player.use-dt*2);return;}
  if(rig&&!(player.vehicle&&(!o||mission.free&&objective>0)&&dist(player,site.exit)<6)&&rig.work(dt,input))return;
  if(pickupWeapon(input))return;
  if(ordnance.pickable()){
   player.prompt='recoverBolt';
   if(input.usePressed&&ordnance.recover())player.reach=.38;
   return;
  }
  const mag=pickupMagazine();if(mag){
   player.prompt='recoverMagazine';
   if(input.usePressed){const item=gun.feeds.recover(mag.id);if(item){player.reach=.38;emit('magRecovered',item);emit('checkpoint',{reason:'magazine'});}}
   return;
  }
  const it=loot.find(q=>!q.taken&&dist(q,player)<1.5);if(it&&!player.vehicle){player.prompt='loot_'+it.kind;if(input.usePressed){it.taken=true;if(it.kind==='ammo'){const w=gun.active;if(armed&&armProfile(w).ranged)gun.supply(w,weaponSpec(w).magCapacity);}else if(it.kind==='med')player.medkits++;else intel++;emit('loot',{kind:it.kind,index:intel});}return;}
  if(mission.free&&o&&objective>0&&dist(player,site.exit)<(player.vehicle?6:3.4)){if(!cargoReady()){player.prompt='cargoReturn';return;}player.prompt='leaveNow';if(input.usePressed){partial=objective/mission.objectives.length;status='complete';emit('complete');}return;}
  const m=mates.find(q=>q.down&&dist(q,player)<1.8);if(m){player.prompt='revive';player.useNeed=2.5;player.use=m.revive??0;if(want)player.reach=.35;if(body.s.drag&&input.usePressed)letGo();if(want)player.usingFree=true;return;}
  if(vehicle&&!rig&&vehicle.hp>0&&(player.vehicle||(cargoApc?nearCargo():dist(player,vehicle)<4))){if(cargoApc&&vehicle.transportLocked){player.prompt='cargoLocked';return;}player.prompt=player.vehicle?'leave':'board';if(input.usePressed){if(player.vehicle){player.vehicle=false;player.seat='turret';const c=dismount();player.x=c.x;player.z=c.z;vehicle.speed=0;}else{player.vehicle=true;player.seat='turret';player.x=vehicle.x;player.z=vehicle.z;if(cargoApc)player.y=vehicle.y;mates.forEach(m=>{if(!m.down&&dist(m,vehicle)<14)m.aboard=true;});}emit('vehicle',{on:player.vehicle});}return;}
  if(supply&&armed&&dist(player,site.exit)<2.6&&stage!=='extract'){const s=gun.state;if(fireteam.needsSupply||player.health<99||gun.needsArmoryAmmunition()||s.torchBatteryPct<30||s.m314BatteryPct<30||distress&&s.welderFuelPct<14&&!s.welderCartridges||gun.burnerFuel<AUX_BURNER_CAPACITY){player.prompt='supply';if(input.usePressed){supply--;hands.cancel();gun.resupplyFromArmory({source:'field_crate'});optics.resupply();fireteam.resupply();player.medkits=Math.max(player.medkits,perks.medkits??3,3);player.armor=protection?.score()??perks.armorLimit??100;emit('supply');emit('checkpoint',{reason:'supply'});}return;}}
  const door=site.doors.find(q=>Math.hypot(q.x-player.x,q.z-player.z)<1.9&&off(q)<.95);
  if(door&&!mission.archiveNoWeld){if(player.last!==door){player.last=door;player.use=0;}player.device=devices.find(d=>d.doorId===door.id)??null;player.prompt=door.welded?'cut':'weldDoor';player.useNeed=2.6;if(want){const s=gun.state;if(player.weldLatch||player.reloading>0||input.fire||input.grenade||player.loader||player.carry||body.s.drag||!(s.welderFuelPct>0||s.welderCartridges>0)){player.use=0;return;}const contact=weldContact(door);if(!contact){player.use=0;return;}door.welding=true;if(door.open>.05){player.use=0;return;}if(!gun.drainTacticalBattery('welder',dt*4).ok){player.use=0;return;}player.welding=contact;player.use+=dt*work*(fireteam.skills?.weld()??1);player.reach=.35;makeNoise(player.x,player.z,12);if(player.use>=2.6){player.use=0;setDoorWeld(door,!door.welded);}}else player.use=0;return;}
  player.use=0;
 }
 function stepObjective(dt){
  const o=current();if(o?.type==='patrol')return;
  if(drill&&o){
   if(drill.team.every(e=>e.hp<=0||e.surrendered)&&!simulation.shots.length&&status==='active'){status='complete';emit('complete');}
   return;
  }
  if(course&&o){
   const outcome=course.advance();
   if(!outcome)return;
   if(outcome==='passed'){
    if(course.id==='line')finishObjective();
    else{status='complete';emit('complete');}
   }else{status='failed';fail=outcome;emit('failed',{reason:outcome});}
   return;
  }
  if(!o){if(distress&&!distress.boarded)return;if(fireteam.holding||weather.state.awaitingLink)return;if(!cargoReady()){if(dist(player,site.exit)<(player.vehicle?6:3.4))player.prompt='cargoReturn';return;}if(sulaco&&airlockAge<3.2)return;if(dist(player,site.exit)<(player.vehicle?6:3.4)){for(const c of civilians)if(c.rescued&&c.hp>0&&!c.safe&&dist(c,player)<16){c.safe=true;civiliansSaved++;if(c.infected)infectedSaved++;}status='complete';emit('complete');}return;}
  if(o.type==='clear'){if(sulaco&&o.id==='su_queen'){if(enemies.some(e=>e.archiveQueen&&e.pinned&&e.pinAge>=1.2))finishObjective();return;}if(!enemies.some(e=>e.tag==='obj'+objective&&e.hp>0&&!e.surrendered&&!e.stalker))finishObjective();return;}
  if(o.type==='hold'){const p=site.points[objective];if(dist(player,p)<9.5){player.holding=true;holdLeft-=dt;if(!defence.step(holdLeft)&&holdLeft<=waveAt&&holdLeft>4){waveAt-=o.seconds/2.4;spawnGroup(o.enemy,o.wave,p,'wave');if(mission.boss&&holdLeft<o.seconds*.4&&!enemies.some(e=>e.kind===mission.boss))spawnGroup(mission.boss,1,p,'wave');}if(holdLeft<=0)finishObjective();}else player.holding=false;return;}
  // A zone changes hands while marines stand in it and nobody contests it; every mate present speeds it up.
  if(o.type==='seize'){const p=site.points[objective],here=dist(player,p)<9,n=mates.filter(m=>!m.down&&!m.aboard&&!m.extracted&&dist(m,p)<10).length,foe=enemies.some(e=>e.hp>0&&!e.surrendered&&!e.hidden&&dist(e,p)<11);player.holding=here;player.contested=here&&foe;
   seized=clamp(seized+dt*(foe?here?0:-4:here?7+2.5*n:-2),0,100);if(seized>=100){player.holding=player.contested=false;emit('seized',{index:objective});finishObjective();}return;}
  if(o.type==='escort'&&joined&&civilians.every(c=>c.rescued||c.safe||c.hp<=0)){
   if(distress&&!civiliansSaved)withdraw();else finishObjective();
  }
 }
 if(resume?.gravity&&site.airless)site.zeroG=false;
 // The machine brought down from the ship, or found again where the last checkpoint left it.
 if(!cargoApc&&(resume?.ride??ride)){rig=createRig(resume?.ride??ride,parkSpot(site,ride??resume.ride),{site,player,mates,enemies,emit,slide,floor,nav,makeNoise,hitEnemy,shootFrom,sees,rand:rng('ride'+mission.id+seed),perks,wet:/rain|squall/.test(mission.hazard??''),now:()=>time,ray:(o,d,k)=>rayDistance(site,o,d,k),tall:e=>ENEMIES[e.kind].height,shaken:k=>{const on=player.vehicle;player.vehicle=false;hurtPlayer(k*1.6,'blunt');player.vehicle=on;}});vehicle=rig.ride;}
 if(sulaco?.state.powerLoaderEquipped)releaseParkedLoader();
 beginObjective();
 if(keptHive?.royals?.length){
  const existing=enemies.filter(e=>e.kind==='queen'&&!e.archiveQueen);
  for(const q of keptHive.royals){
   const i=existing.findIndex(e=>e.tag===q.tag);
   const royal=i>=0?existing.splice(i,1)[0]:spawnEnemy('queen',q.x,q.z,{tag:q.tag});
   // A previous AI checkpoint and the new physical snapshot may both
   // describe this encounter. Neither can heal a wound or revive a kill.
   const hp=Math.min(royal.hp,Math.max(0,q.hp));
   Object.assign(royal,q,{hp});
  }
 }
 if(distress&&resume)joined=distress.restore();
 course?.restore();
 const pressured=()=>stage==='extract'&&!!(distress||told||mission.phase==='pressured_extraction'||mission.stages?.includes('pressured_extraction'));
 fireteam=createFireteam({
  mission,player,site,nav,floor,roster,mates,civilians,enemies,gun,emit,sees,walk,slide,shoot:shootFrom,
  makeNoise,perks,jammed:m=>instruments.disrupted(m),weather:()=>weather.state,
  lamp:optics.balance,clearance:flameDistance,intercept,protection,
  occupied:()=>!armed||hands.busy||!!(body.s.drag||body.s.care||sentryWork||access.active),
  lit:m=>player.torch&&dist(m,player)<6&&sees(player,m)||flares.some(f=>f.until>time&&dist(m,f)<11&&sees(f,m))||
   mates.some(q=>q.rear?.lamp&&dist(q,m)<10&&(q===m||Math.cos(Math.atan2(m.x-q.x,m.z-q.z)-q.rear.yaw)>.74&&sees(q,m))),
  clock:()=>time,active:()=>status==='active',objective:current,objectiveIndex:()=>objective,pressured,
  pressure(q){
   if(q){pressure=q.wave;nextRush=time+q.rush;}
   return pressured()?{wave:pressure,rush:Math.max(0,nextRush-time)}:{};
  },
  commands:SQUAD_ORDERS,
  command(next,point){if(next!==undefined){order=next;orderPoint=point;}return {order,orderPoint};},
  joined(next){if(next!==undefined){joined=next;if(next)for(const c of civilians)c.follow=true;}return joined;},
  seal(d){
   if(current()?.type==='weld'&&current().stage==='hh_barricade'&&site.points[objective]?.doorId===d.id)finishObjective();
   else setDoorWeld(d,true);
  },
  placement,sentryStock:()=>({count:player.turrets,rounds:sentryInventory[0]??0}),deploy:deployAt,
  carry:carryMate,dragging:()=>body.s.drag
 },resume?.fireteam);
 if(sulaco&&objective>1&&airlockAge<2.6){const q=spawnEnemy('queen',site.airlock.x+3,site.airlock.z,{tag:'sulaco-pinned'});Object.assign(q,{archiveQueen:true,pinned:true,pinAge:1.2,grapple:1,pinFrom:[site.airlock.x,-2.5,site.airlock.z],...queenSave});}
 const stepSulaco=dt=>{if(!sulaco)return;const q=enemies.find(e=>e.archiveQueen),pit=site.airlock;
  if(q?.pinned){q.pinAge=Math.min(1.2,(q.pinAge??1.2)+dt);const k=q.pinAge/1.2,s=k*k*(3-2*k),from=q.pinFrom??[pit.x,-2.5,pit.z];q.x=from[0]+(pit.x-from[0])*s;q.z=from[2]+(pit.z-from[2])*s;q.y=from[1]+(-2.5-from[1])*s;}
  if(airlockAge>=0){const was=airlockAge;airlockAge=Math.min(3.2,airlockAge+dt);if(was<1&&airlockAge>=1)emit('airlock',{phase:'venting',x:pit.x,z:pit.z});
   if(q){q.y=-2.5-Math.max(0,airlockAge-1)**2*4;if(airlockAge>=2.6){q.hidden=true;q.gone=true;}}
  }
  pit.open=airlockAge<0?0:Math.min(1,airlockAge);pit.eject=airlockAge<0?0:Math.max(0,airlockAge-1);pit.loader=sulaco.state.powerLoaderEquipped?(airlockAge<0?'aboard':airlockAge<2.6?'falling':'gone'):'parked';
 };
 stepSulaco(0);
 return {
  // A ground sortie can return an incapacitated Marine to the landed craft.
  // Normal campaign failures and training results keep their existing outcome.
  ...(site.planetary&&mission.id==='patrol-surface'?{
   postCombat:{strike:hitEnemy,harm:hurtPlayer,blocked:friendlyInBore},
   recoverMarine(){
   if(player.health>0)return false;status='active';fail=null;player.health=25;player.down=0;emit('revived');return true;
  }}:{}),
  strikePlate(index,amount){const e=enemies.find(q=>q.range?.index===index&&q.hp>0);if(!e||!Number.isFinite(amount)||amount<=0)return false;hitEnemy(e,amount,'vehicle','impact');return true;},
  mission,rig,site,nav,player,claws,access,fireteam,enemies,mates,civilians,pools,flares,projectiles,turrets,eggs,cocoons,loot,traces,syncM577Cargo,get solved(){return solved;},get pressure(){return pressure;},get sulaco(){return sulaco?{...sulaco.state,completed:sulaco.state.airlockFlushed&&airlockAge>=2.6,airlockAge}:null;},vehicle,get arsenal(){return gun;},medical:med,body,armed,allowed,
  get time(){return time;},get status(){return status;},get stage(){return stage;},get failReason(){return fail;},get order(){return order;},get orderPoint(){return orderPoint;},
  get waypoint(){if(drill)return null;const t=this.target;if(!site.deckAt||!t)return t;const w=site.authored?nav.firstWell(fieldTo('waypoint',t.x,t.z),player.x,player.z):wellToward(site,site.deckAt(player.x),site.deckAt(t.x));return w?{x:w.x,z:w.z,well:true}:t;},
  ordnance,hostiles:{canisters:hostiles.canisters,obscurants:hostiles.obscurants},get tension(){return memory.state.tension;},get environment(){return weather.state;},get sensor(){return sweep.read();},movers:sweep.gear,get instruments(){return instruments.read();},
  get airQuality(){return air.read();},get tool(){return tools.view;},
  get weaponFocus(){return control.focus;},get assistedTarget(){return control.locked;},
  get altFire(){return !armed||player.unarmed?null:readAlternative({gun,smart,online:sight.online(),spinTime,ordnance,projectiles,
   paired:paired(),flaming:Boolean(flameContact())});},instrumentRig:instruments,
  get specimens(){return specimens;},get scanTarget(){return nextSpecimen()?.scan??null;},
  get dispatch(){return distress?.state??null;},withdraw,
  get course(){return drill?.read(time,castes.stats,player)??course?.read()??null;},
  ...(simulation?{chamber:{shots:simulation.shots,impacts:simulation.impacts}}:{}),
  get objectiveIndex(){return objective;},get objective(){return current();},get target(){const o=current(),specimen=nextSpecimen();if(course?.id==='recovery')return course.target;if(specimen)return specimen.approach;if(o?.type==='escort'&&joined)return site.exit;if(o?.type==='clear'){const e=enemies.filter(q=>q.tag==='obj'+objective&&q.hp>0&&!q.surrendered&&!q.range?.holdFire).sort((a,b)=>dist(a,player)-dist(b,player))[0];if(e&&!e.hidden&&dist(e,player)<30)return {x:e.x,z:e.z};}return pointOf(objective);},
  get holdLeft(){return holdLeft;},get seized(){return seized;},get joined(){return joined;},
  get optic(){return armed&&!player.unarmed?optics.optic():null;},
  get dock(){return socket?.state()??null;},
  get light(){return optics.light();},get glassReading(){return optics.read;},
  get smartMount(){return armProfile(gun.active).smart&&armed&&!player.unarmed?mount.read():null;},
  protection,get armor(){return protection?.summary(gun.state,perks.carry??0)??null;},
  get hms(){return sight.online();},get sight(){return {...sight.checkpoint(),state:sight.status()};},get handling(){return hands.action;},get ammoReading(){return magazineReading(gun);},
  devices,get smartgun(){return smartState();},get sentryNear(){return sentryBrief();},get sentryWork(){return sentryWork?{kind:sentryWork.kind,id:sentryWork.id,progress:sentryWork.elapsed/sentryWork.duration}:null;},get grid(){return grid?grid.state:null;},get flameContact(){return flameContact();},flameDistance,drain(){return events.splice(0);},smartgunAim:smartAim,sentryCommandContext,commandSentry,
  choose(value){const o=current();if(distress||o?.type!=='choice'||!o.options.some(q=>q[0]===value))return false;player.choosing=false;finishObjective(value);return true;},
  command(next,point=null){
   if(fireteam.possible.includes(next))return fireteam.issue({...point,type:next});
   if(!SQUAD_ORDERS.includes(next))throw Error('Invalid squad order');
   const replacing=!!fireteam.task;fireteam.recall(next);order=next;
   for(const m of mates){m.busy=0;if(next!=='evacuate')m.by=undefined;}
   orderPoint=next==='hold'?{x:player.x,z:player.z}:next==='advance'&&Number.isFinite(point?.x)&&Number.isFinite(point?.z)?
    {x:clamp(point.x,site.bounds.minX,site.bounds.maxX),z:clamp(point.z,site.bounds.minZ,site.bounds.maxZ)}:null;
   emit('order',{order});if(replacing)emit('checkpoint',{reason:'squad'});
  },
  equip(id){if(!equip(id))return false;hands.cancel();offhand.reset();return true;},
  get presentation(){return offhand.view(player.unarmed?null:gun.active,player,hands.action);},
  dropWeapon,
  get availableWeapons(){return (course?.id==='recovery'?gun.state.carriedWeapons:allowed).filter(canEquip);},
  switchWeapon(id){
   if(sentryWork||body.s.care||body.s.drag||!canEquip(id))return false;
   if(player.unarmed){
    if(!equip(id))return false;
    changeHands();return true;
   }
   return hands.start('switch',id);
  },
  step(dt,input={}){
   if(!Number.isFinite(dt)||dt<=0||dt>.05)throw Error('Invalid field step');
   syncM577Cargo();if(status!=='active'||player.choosing)return;
   access.step(player,dt);
   const heldGrip=access.grip.held;
   const grasped=access.grip.step(player,dt,access.active||body.s.care||body.s.drag?{}:input,
    input.grasp?[player,...mates,...civilians,...enemies.filter(e=>e.hp>0)]:[],slide);
   if(heldGrip&&!grasped)emit('checkpoint',{reason:'leaf'});
   if(access.active||grasped){
    input={yaw:player.yaw,pitch:player.pitch,crouch:player.crouch};
    player.vx=player.vz=0;player.tracker=false;
   }
   if(sight.step(dt))emit('sight',{state:sight.status(),integrity:sight.integrity});
   if(input.smartgunMode&&smartReady())toggleAssist();
   if(input.tracker&&!hands.action?.to&&!player.loader&&!player.vehicle&&!player.carry&&!player.latched&&!player.climb&&!body.s.care&&!body.s.drag&&!(player.reloading>0)&&!(mission.archiveIsolated&&mission.weapons&&mission.year))player.tracker=!player.tracker;
   if(player.loader||player.vehicle||player.carry||player.latched||player.down>0||player.climb||body.s.care||body.s.drag||input.fire&&!retainPistol()||input.grenade||input.reload||input.use||input.care||input.heal)player.tracker=false;
   if(player.loader){input={...input,sprint:false,crouch:false,jump:false,reload:false,grenade:false,flare:false,turret:false,heal:false,care:false,drag:false,torch:false,seat:false};hands.cancel();}
   // The rear and all-round M314s hear the player as well as other Marines.
   const motionSamples=new Map([player,...enemies,...mates,...civilians].map(o=>[o,{x:o.x,y:o.y??0,z:o.z,hidden:o.hidden,well:o.well||o.climb&&o===player}]));
   if(!input.use)player.weldLatch=false;
   for(const d of site.doors)d.welding=fireteam.welding(d)||order==='task'&&current()?.type==='weld'&&site.points[objective]?.doorId===d.id&&mates.some((m,i)=>i===tasked()&&!m.down&&dist(m,site.points[objective])<=1.3);
   player.reach=Math.max(0,(player.reach??0)-dt);time+=dt;syncPlacedEggBodies();
   player.cooldown=Math.max(0,player.cooldown-dt);player.recoil=Math.max(0,player.recoil-dt*4);
   gun.cool(dt);
   const blocked=!!access.active||grasped||!armed||player.down>0||player.loader||player.vehicle||player.carry||player.climb||player.latched||body.s.care||body.s.drag||sentryWork;
   if(input.dropWeapon&&!blocked&&dropWeapon())
    input={...input,fire:false,usePressed:false,use:false,reload:false,grenade:false,secondary:false,holster:false,inspect:false,checkAmmo:false};
   if(player.unarmed&&!player.vehicle&&!player.loader)
    input={...input,aim:false,fire:false,reload:false,grenade:false,secondary:false,holster:false,inspect:false,checkAmmo:false};
   if(offhand.paired&&input.reload)deferredReload={id:gun.active,drop:!!input.dropMag};
   if(deferredReload){
    if(blocked||hands.busy||gun.active!==deferredReload.id||input.tracker||input.use||input.care)deferredReload=null;
    else if(!offhand.occupied){
     input={...input,reload:true,dropMag:deferredReload.drop,fire:false};
     deferredReload=null;
    }
   }
   const sideReady=player.tracker&&offhand.paired&&!offhand.drawing&&retainPistol();
   if((offhand.occupied||player.tracker)&&!sideReady){
    // Lower an instrument before the trigger can respond. A held input
    // resumes afterwards. A released one never queues an unexpected shot.
    input={...input,fire:false,reload:false,grenade:false,secondary:false};
   }
   player.aiming=!!input.aim&&!blocked&&!player.unarmed&&!offhand.occupied&&!player.holstered&&!player.tracker&&player.reloading<=0;
   if(!blocked&&!offhand.occupied&&!player.tracker&&!input.fire&&!input.use&&!input.grenade&&!input.reload){
    if(input.holster)hands.start('holster');
    else if(input.inspect)hands.start('inspect');
    else if(input.checkAmmo)hands.start('check');
   }
   const handlingTask=protection&&hands.action;
   const rate=handlingTask?protection.rate(handlingTask.action,armProfile(handlingTask.to??handlingTask.weapon)):1;
   hands.step(dt*rate,input,blocked);
   if(input.instrument)instruments.command(input.instrument,blocked||hands.busy||offhand.occupied||player.reloading>0||
    player.cooldown>0||player.tracker||player.welding||input.fire||input.use||input.care||input.grenade||input.reload);
   if(hands.busy||blocked||player.tracker&&!sideReady||input.care||input.use||input.reload)burst=0;
   const selector=gun.mods.selector,preset=armProfile(gun.active),hasBurst=selector==='fc-burst'||!selector&&supportsBurst(preset);
   const pressed=input.fire&&!triggerHeld;triggerHeld=!!input.fire;
   const canAux=!blocked&&!hands.busy&&!player.holstered&&!player.unarmed&&!player.tracker&&!offhand.occupied&&
    selector!=='fc-safe'&&!input.care&&!input.heal&&!input.reload&&!input.use&&!player.reloading;
   const preSpin=canAux&&preset.base===235&&(input.secondary||input.grenade);
   spinTime=preSpin?Math.min(1,spinTime+dt/.3):input.fire&&!blocked?Math.min(1,spinTime+dt):Math.max(0,spinTime-dt*3);
   if(preSpin){
    spinNoise-=dt;if(spinNoise<=0){spinNoise=.5;makeNoise(player.x,player.z,12,true);emit('spin',{weapon:preset.id});}
   }else spinNoise=0;
   if(!blocked&&!hands.busy&&(!player.tracker||sideReady)&&hasBurst&&pressed&&!player.reloading&&player.cooldown<=0)burst=!selector&&preset.base===236?4:3;
   const secondary=canAux&&(input.grenade||input.secondary&&(paired()||preset.base===313||tethered(preset)));
   if(!blocked&&(hasBurst||selector==='fc-single'||!selector&&semiAuto(preset)))input={...input,fire:hasBurst?burst>0:pressed};
   if(hands.busy&&!player.vehicle&&!player.loader)input={...input,fire:false,grenade:false,reload:false};
   if(player.down>0){letGo();body.s.care=null;player.down-=dt;if(player.down<=0){player.health=40;player.down=0;emit('revived');}}
   else{
    if(input.seat&&player.vehicle&&!(cargoApc&&vehicle.transportLocked)){if(rig)rig.nextSeat();else changeSeat();}
    if(input.drag)grab();
    // Two hands on the wound: no weapon, no door, a slow step at most.
    if(body.s.drag&&(player.vehicle||player.loader||rig?.climb))letGo();const care=Boolean(input.care||input.heal)&&!player.vehicle&&!player.carry&&!rig?.climb&&!player.loader&&!player.latched&&!body.s.drag&&!(player.reloading>0),done=body.mend(dt,care,{med:med.state,health:player.health,kits:player.medkits,rate:(perks.revive??1)>1?1.4:1}),caring=care&&Boolean(body.s.care)||Boolean(done);if(done){if(done.fresh){player.medkits--;player.health=Math.min(100,player.health+KIT_HEALTH+(perks.heal??0));}if(!done.jab)med.runFieldDressing(done.zone);emit('heal',done);}
    if(caring)input={...input,fire:false,use:false,usePressed:false,sprint:false,grenade:false,reload:false};
    // What was begun at a machine waits for the hands to come back.
    movePlayer(dt,input);
    const mounted=preset.smart&&armed&&!player.unarmed;
    mount.step(dt,input,mounted,!blocked&&!hands.busy&&!player.reloading&&!player.tracker&&!offhand.occupied&&!caring&&!sentryWork);
    if(mounted&&!mount.ready&&!player.loader&&!player.vehicle){
     input={...input,fire:false};burst=0;
    }
    if(input.sentryAction)beginSentryWork(input.sentryAction,input);stepSentryWork(dt,input);stepSmartgun(dt);{const kept=player.use;if(!sentryWork)interact(dt,input);else{player.use=0;player.prompt=null;player.welding=null;}if(caring)player.use=Math.max(player.use,kept);}
    const toolsReady=canAux&&!caring&&!sentryWork&&!player.vehicle&&!player.loader&&!player.grip&&!access.active&&
     !player.carry&&!player.climb&&!player.latched&&!body.s.drag&&!input.grenade&&!input.secondary;
    if(tools.step(dt,toolsReady,triggerHeld)&&!player.loader&&!player.vehicle)input={...input,fire:false};
    control.step(dt,!blocked&&!caring&&!sentryWork&&!hands.busy&&!input.reload&&!input.use);
    player.firing=false;
    if(player.loader)stepClaws(dt,input);
    else if(rig&&(player.vehicle||rig.climb||player.carry)){player.firing=player.vehicle&&player.seat==='gun'&&vehicle.firing>0;}
    else if(player.vehicle&&player.seat!=='turret'){vehicle.cool-=dt;if(vehicle.cool<=0&&mates.some(m=>m.aboard&&!m.down)){const h={x:vehicle.x,z:vehicle.z,cargoChassis:Boolean(cargoApc),y:cargoApc?vehicle.y+1.45:floor(vehicle.x,vehicle.z)+1,yaw:vehicle.yaw},hit=shootFrom(h,40,26,.6,'player');vehicle.cool=hit?.16:.3;if(hit){vehicle.gun=h.yaw;makeNoise(h.x,h.z,50,true);}}}
    else if(input.fire&&!player.latched&&!sentryWork){
     if(player.vehicle){vehicle.cool-=dt;if(vehicle.cool<=0){vehicle.cool=.14;player.firing=true;const h={x:vehicle.x,z:vehicle.z,cargoChassis:Boolean(cargoApc),y:cargoApc?vehicle.y+1.45:floor(vehicle.x,vehicle.z)+1,yaw:player.yaw};makeNoise(h.x,h.z,50,true);shootFrom(h,45,34,.8,'player');}}
     else if(armed&&player.reloading<=0&&!(armProfile(gun.active).kind==='stream'&&(body.s.drag||player.climb))){player.firing=true;if(player.cooldown<=0){if(burst>0)burst--;trigger();}}
    }
    if(input.reload&&!blocked&&!caring&&!sentryWork&&!player.vehicle){
     const swapTank=paired()&&(input.secondary||!gun.rounds('m240_incinerator'))&&gun.state.carriedWeapons.includes('m240_incinerator');
     reload(input.dropMag,swapTank?'m240_incinerator':gun.active);
    }
    if(secondary&&!hands.busy&&!caring&&!sentryWork&&armed&&!player.unarmed&&!player.vehicle&&!player.carry&&!player.loader&&!player.latched&&!player.climb&&!body.s.drag&&player.reloading<=0&&player.cooldown<=0){
     if(paired()){
      if(pairedReady()){player.firing=true;trigger('m240_incinerator');}
     }else if(preset.base===313){
      const jet=gun.fireBurner();
      if(jet.ok){player.firing=true;fire(preset.id,preset,{secondary:313,damage:30},gun.mods,{yaw:player.yaw,pitch:player.pitch});}
      else{player.cooldown=.3;emit('empty',{reason:jet.reason});}
     }else if(preset.base===225||preset.base===226){burst=0;player.firing=true;trigger(preset.id,preset.base);}
     else if(preset.base===228){if(!input.smartgunMode&&smartReady())toggleAssist();}
     else if(tethered(preset))ordnance.reel(gun.active,dt);
     else if(isMine(preset)){for(const p of projectiles)if(p.planted&&p.weapon===gun.active&&p.age>=.6)p.remote=true;}
     else if(preset.base!==235)launchGrenade();
    }
    if(input.flare){const g=gun.throwFlare();if(g.ok){const span=gear.chest==='flares'?12:9,L=Math.min(span,rayDistance(site,[player.x,player.y+1.5,player.z],[Math.sin(player.yaw),0,Math.cos(player.yaw)],span)-.4);flares.push({source:{x:player.x,z:player.z},witnesses:enemies.filter(e=>e.stalker&&!e.hidden&&dist(e,player)<14&&sees(e,player)).map(e=>e.id),x:player.x+Math.sin(player.yaw)*L,z:player.z+Math.cos(player.yaw)*L,until:time+60});emit('flare');}}
    if(input.turret)deploySentry(input);
    if(input.torch&&!(rig&&player.vehicle)){
     if(gun.torchCharge>0){player.torch=!player.torch;emit('lamp',{on:player.torch});}
     else emit('blackout');
    }
   }
   weather.advance();
   optics.step(dt,time,input.toggleOptic,!blocked&&!hands.busy&&!player.holstered&&!player.welding&&
    !offhand.occupied&&!player.unarmed&&!player.tracker&&player.reloading<=0);
   // The way out of a call for help is never empty: they keep coming until the ramp is up.
   if(stage==='extract'&&told&&pressure<RUSHES&&time>=nextRush){pressure++;nextRush=time+RUSH_EVERY;spawnGroup(RUSH_OF[crisisOf(mission)],2,player,'rush');emit('rush',{wave:pressure});}
   if(fed.door_locks)for(const d of site.doors){const at=enemies.some(e=>e.hp>0&&!e.hidden&&e.awake&&Math.hypot(d.x-e.x,d.z-e.z)<1.9),was=d.force??0;d.force=at?Math.min(FORCE_SECONDS+3,was+dt):Math.max(0,was-dt);if(at&&Math.floor(was/1.3)!==Math.floor(d.force/1.3)&&d.force<FORCE_SECONDS)emit('ram',{x:d.x,z:d.z});}
   for(const d of site.doors){const others=[...mates.filter(m=>!m.down&&!m.aboard&&!m.extracted),...enemies.filter(e=>e.hp>0&&!e.hidden&&(!fed.door_locks||(d.force??0)>=FORCE_SECONDS)),...civilians.filter(c=>c.follow&&!c.safe)],want=doorWanted(d,player,others,dt)??(Math.hypot(d.x-player.x,d.z-player.z)<3||mates.some(m=>!m.extracted&&Math.hypot(d.x-m.x,d.z-m.z)<2.2)||enemies.some(e=>e.hp>0&&!e.hidden&&(!fed.door_locks||(d.force??0)>=FORCE_SECONDS)&&Math.hypot(d.x-e.x,d.z-e.z)<1.8)||civilians.some(c=>c.follow&&Math.hypot(d.x-c.x,d.z-c.z)<2.2));const was=d.open;
    const forced=d.pad&&fed.door_locks&&d.force>=FORCE_SECONDS;
    stepDoor(d,want||forced,dt,[player,...others]);if(d.open>0&&was===0)emit('slide',{x:d.x,z:d.z});}
   hostiles.step(dt);simulation?.step(dt);
   for(const e of enemies)if(e.hp>0){stepEnemy(e,dt);if(e.climb>0||CLIMBERS.has(e.kind)&&!site.zeroG)e.y=floor(e.x,e.z)+e.climb*(e.roof??site.height)+(e.casteAction?.lift??0);}else if(e.climb>0){e.climb=Math.max(0,e.climb-dt*3.4);e.y=floor(e.x,e.z)+e.climb*(e.roof??site.height);}
   stepSulaco(dt);
   for(const e of enemies)e.mid=e.y+(e.range?1.29:(ENEMIES[e.kind].height-(e.crouch?.34:0))*.55*(1-1.5*e.climb));
   stepProjectiles(dt);ordnance.step(dt);
   fireteam.before(dt);mates.forEach((m,i)=>stepMate(m,i,dt));civilians.forEach((c,i)=>stepCivilian(c,i,dt));spread();stepNest(dt);
   for(const o of [player,...enemies,...mates,...civilians]){const was=motionSamples.get(o),d=was?Math.hypot(o.x-was.x,(o.y??0)-was.y,o.z-was.z):0;
    // Vent spawns and transfers between deck coordinate spaces are not measured travel.
    o.trackerSpeed=was&&!was.hidden&&!o.hidden&&!was.well&&!o.well&&!(o===player&&o.climb)&&d<=Math.max(.75,dt*25)?d/dt:0;}
   sweep.step(dt);instruments.step(dt);if(!weather.state.tank)air.step(dt);
   for(const t of turrets)stepSentry(t,dt);
   for(let i=pools.length;i--;){const p=pools[i];if(p.until<time)pools.splice(i,1);else if(p.float)stepBead(p,dt);else if(!player.vehicle&&Math.hypot(p.x-player.x,p.z-player.z)<p.r&&player.y-floor(player.x,player.z)<.3&&(!p.simPool||clearLine(site,p,player,{y0:floor(p.x,p.z)+.16,y1:player.y+.16}))){p.tick=(p.tick??0)-dt;if(p.tick<=0&&!p.blood){p.tick=.6;hurtPlayer(4,'acid_burn',{x:player.x,z:player.z,pool:true});}}}
   for(let i=enemies.length;i--;)if(enemies[i].gone||enemies[i].hp<=0&&time-enemies[i].diedAt>40){memory.remove(enemies[i],objective);enemies.splice(i,1);}
   if(player.moving>1.1&&!site.zeroG)ambient+=dt;
   const threat=enemies.some(e=>e.hp>0&&!e.hidden&&e.visible&&!e.surrendered)?.9:enemies.some(e=>e.hp>0&&e.awake&&!e.hidden&&!e.surrendered)?.45:.1;
   memory.advance(dt,threat,noise?.shot&&noise.until>time);
   med.stepVitals(dt,{threatStress:threat,bleedRate:.12});
   {const st=med.state,open=Object.values(st.zones).filter(z=>z.bleeding).length;if(open&&player.down<=0&&player.health>45)player.health=Math.max(45,player.health-dt*Math.min(.24,open*.08));
    body.step(dt,{running:player.running&&!player.vehicle,moving:player.moving>.2&&!player.vehicle,crouch:player.crouch,foe:enemies.reduce((b,e)=>e.hp>0&&e.visible?Math.min(b,dist(e,player)):b,Infinity),awake:threat>.3,down:mates.filter(m=>m.down&&!m.safe).length,near:mates.filter(m=>!m.down&&!m.extracted&&dist(m,player)<7).length,cold:mission.hazard==='cryo_squall'&&!site.indoor?(100-player.suit)/100:0,depth:site.underwater?(100-player.oxygen)/100:0});}
   offhand.step(dt,player,player.down>0||player.loader||player.vehicle||player.carry||player.climb||rig?.climb||player.latched||player.grip||access.active||body.s.care||body.s.drag,retainPistol());
   weather.step(dt,Boolean(input.sprint));
   if(distress&&status==='active'){
    const blocked=fireteam.holding?'squad':weather.state.awaitingLink?'radio':!cargoReady()?'cargo':player.latched||player.down>0||access.active||body.s.care?'care':null;
    const mark=distress.step(dt,input,noise,time,blocked);
    if(mark==='missed'){status='failed';fail='ds_missed';emit('failed',{reason:fail});}
    if(mark==='boarded')partial=completionShare(mission,distress.state,civiliansSaved);
   }
   if(status==='active')stepObjective(dt);
  },
  // What an M314 reports: movement, not life.
  tracker(range=sensorRange()){if(instruments.disrupted(player))return [];const p=physicalPoint(site,player);return [...enemies,...mates,...civilians].filter(e=>e.hp>0&&!e.hidden&&e.trackerSpeed>FIELD_GEAR_LIMITS.trackerMinSpeed).map(e=>{const q=physicalPoint(site,e),x=q.x-p.x,y=q.y-p.y,z=q.z-p.z;return {x,z,d:Math.hypot(x,y,z)};}).filter(b=>b.d<range);},
  result(){return {...(distress?{dispatch:distress.checkpoint()}:{}),...memory.report(),...weather.report(),...(drill?{course:drill.read(time,castes.stats,player)}:course?{course:course.summary()}:{}),missionId:mission.id,ok:status==='complete',reason:fail,seconds:Math.round(time),lowest:Math.round(lowest),intel,solved,infectedSaved,partial,seen:{...seen},hive:mission.env==='hive'||eggs.length>3,kills:player.kills,shots:player.shots,hits:player.hits,civiliansSaved,civiliansLost,choices:{...choices},
   ...(rig?{ride:rig.outcome()}:{}),...(cargoApc?{m577Cargo:cargoCheckpoint()}:{}),fireteam:fireteam.outcome(),...(fireteam.skills?.report?{kit:fireteam.skills.report}:{}),squadHurt:mates.filter(m=>m.down).map(m=>m.id),contact,evacuated:mates.filter(m=>m.down&&dist(m,site.exit)<EXIT_SAFE).map(m=>m.id),health:Math.round(player.health),...(protection?{equipment:protection.checkpoint()}:{}),sightIntegrity:sight.integrity,...(gun.dropCount?{returnedToRack:gun.droppedIds}:{}),arsenal:{...gun.checkpoint({leaveGround:true}),torchBatteryPct:optics.balance()},medical:med.checkpoint()};},
  checkpoint(){const hiveLife=course||drill?null:writeHiveLife({eggs,cocoons,civilians,enemies,player,infectedSaved,mission});return {version:1,...(hiveLife?{hiveLife}:{}),...(distress?{dispatch:distress.save(joined,holdLeft,!!mates.length)}:{}),...defence.checkpoint(holdLeft),...memory.checkpoint(objective),...weather.checkpoint(),...(course?{course:course.checkpoint()}:{}),optics:optics.checkpoint(),...air.checkpoint(),...(!hiveLife&&cocoons.length?{hosts:writeHosts(cocoons,civilians)}:{}),...(instruments.items.some(q=>q.uses)?{instruments:instruments.checkpoint()}:{}),...(access.present?{access:access.checkpoint()}:{}),...(cargoApc?{m577Cargo:cargoCheckpoint()}:{}),smartgunMode:smart.mode,...(mount.checkpoint()?{smartMount:mount.checkpoint()}:{}),sight:sight.checkpoint(),...(hands.checkpoint()?{weaponHandling:hands.checkpoint()}:{}),...(hands.stance()?{handPose:hands.stance()}:{}),sentryInventory:[...sentryInventory],...(site.landingPose?{landingPose:{...site.landingPose}}:{}),supply,sentryKits:player.turrets,sentries:turrets.map(({id,x,y,z,yaw,aimYaw,aimPitch,rounds,cool,enabled,issue})=>({id,x,y,z,yaw,aimYaw,aimPitch,rounds,cool,enabled,...(issue?{issue}:{})})),...(specimens.length?{specimens:specimens.filter(q=>q.recorded).map(q=>q.id)}:{}),...(projectileSerial?{projectileSerial,projectiles:projectiles.map(copyProjectile)}:{}),...(ordnance.checkpoint()?{ordnance:ordnance.checkpoint()}:{}),...(site.airless&&!site.zeroG?{gravity:true}:{}),...(grid?{grid:grid.checkpoint()}:{}),...(rig?{ride:rig.checkpoint()}:{}),missionId:mission.id,seed,objective,time,lowest,intel,...(traces.length?{traces:traces.map(q=>q.read)}:{}),seen:{...seen},health:player.health,armor:player.armor,...(protection?{equipment:protection.checkpoint()}:{}),medkits:player.medkits,survival:body.checkpoint(),...(contact?{contact:true}:{}),kills:player.kills,choices:{...choices},civiliansSaved,civiliansLost,cleared:Object.values(mission.threat).reduce((a,b)=>a+b,0)-enemies.filter(e=>e.hp>0&&(e.tag==='ambient'||e.stalker)).length,
   ...(sulaco?{loaderArms:claws.checkpoint(),sulaco:{...sulaco.checkpoint(),airlockAge,queen:(q=>q?{x:q.x,y:q.y,z:q.z,grapple:q.grapple,pinned:Boolean(q.pinned),pinAge:q.pinAge,pinFrom:q.pinFrom}:null)(enemies.find(e=>e.archiveQueen))}}:{}),
   ...(welds.size?{welds:[...welds].map(([id,welded])=>({id,welded}))}:{}),...(mates.length||fireteam.skills?.present?{fireteam:fireteam.checkpoint()}:{}),squad:Object.fromEntries(mates.map(m=>[m.id,m.hp])),arsenal:gun.checkpoint(),medical:med.checkpoint()};}
 };
}
