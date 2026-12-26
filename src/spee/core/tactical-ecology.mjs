// Integrated 3D Tactical Ecology & Multi-Faction Combat Engine (V149/V162/V170/V175/V184).
// Connects XX121 lifecycle (strictly separated from A0-3959X.91-15 Pathogen Neomorph), Adaptive Stalker vs Smart Swarm,
// Working Joes (white-fluid synthetics immune to parasitism), WY/Seegson mercenaries, M314 movement-only radar, torch/welder & hostile weather.
import {createBioEcologySim,XX121_CASTES_V162,PATHOGEN_SPECS_V162,assertDistinctLineages} from './bio-lifecycle.mjs';
import {createAdaptiveXenomorph,stepAdaptiveXenomorph,routeAroundTurrets,createEnemyUnit,stepEnemyUnit} from './xeno-ai.mjs';
import {createFieldGear,scanMotionTracker,stepTorch,consumeAmmo,useFlamethrower,weldDoor,createHostileEnvironment,stepHostileEnvironment} from './field-gear.mjs';
import {createUscmArsenalLoadout} from './arsenal-1to1.mjs';

const TACTICAL_NODES=Object.freeze([
 {id:'west_airlock',surface:'floor',pos:[-6.0,0,-3.5]},
 {id:'main_hall',surface:'floor',pos:[0,0,-1.0]},
 {id:'bio_lab',surface:'floor',pos:[0,0,5.2]},
 {id:'vent_shaft',surface:'vent',pos:[-2.8,3.2,1.5]}
]);

const NOISE_THRESHOLDS=Object.freeze({
 m314_ping:0.45,
 welder_arc:0.85,
 sprint_step:0.65,
 gunshot:0.95
});

export function createTacticalEcologySession(checkpoint=null){
 assertDistinctLineages();
 let bio=createBioEcologySim('vespera-or41-hive',['bio_lab','vent_shaft']);
 let gear=createFieldGear({ammoLoaded:32,ammoReserve:96,flamethrowerFuel:100,torchBattery:100,welderFuel:100,suitIntegrity:100});
 let arsenal=createUscmArsenalLoadout();
 let environment=createHostileEnvironment('clear',0);
 let stalker=createAdaptiveXenomorph('stalker-alpha',{caste:'drone',tier:'stalker'});
 let stalkerPos=[0,0,5.2];
 let stalkerSurface='floor';
 let stalkerNode='bio_lab';
 let lastHeardNoise=null;
 let sectorLearning={
  main_hall:{turretSightings:0,fireExposure:0,weldBlocks:0},
  bio_lab:{turretSightings:0,fireExposure:0,weldBlocks:0},
  west_airlock:{turretSightings:0,fireExposure:0,weldBlocks:0}
 };
 let swarm=[
  createAdaptiveXenomorph('swarm-w1',{caste:'warrior',tier:'swarm'}),
  createAdaptiveXenomorph('swarm-w2',{caste:'warrior',tier:'swarm'})
 ];
 // Working Joe is strictly a synthetic (white fluid, non-host immune to Facehugger parasitism — V154/V162)
 let hostiles=[
  {...createEnemyUnit('joe-unit-7','working_joe'),fluidColor:'white_synthetic',nonHost:true,position:[-4.5,0,2.5]},
  {...createEnemyUnit('wy-merc-1','wy_mercenary'),fluidColor:'red_human',nonHost:false,position:[4.5,0,-2.0]},
  {...createEnemyUnit('seegson-sec-1','seegson_security'),fluidColor:'red_human',nonHost:false,position:[2.0,0,-4.2]}
 ];
 let pathogenVector={lineage:'A0-3959X.91-15',spec:PATHOGEN_SPECS_V162.neomorph_spore.id,active:false,sporeLevel:0,neomorphEmerged:false};
 let turretsActive=0;
 let ventRerouted=false;
 let sheltered=false;
 let parasitismLog=[];
 let tick=0;

 if(checkpoint!==null){
  if(checkpoint?.version!==1||!checkpoint.bio||!checkpoint.gear||!checkpoint.stalker)throw Error('Invalid tactical ecology checkpoint');
  bio=createBioEcologySim('vespera-or41-hive',['bio_lab','vent_shaft'],checkpoint.bio);
  gear=structuredClone(checkpoint.gear);
  if(checkpoint.arsenal)arsenal=createUscmArsenalLoadout(checkpoint.arsenal);
  environment=createHostileEnvironment(checkpoint.environment?.kind??'clear',checkpoint.environment?.intensity??0);
  stalker=structuredClone(checkpoint.stalker);
  if(Array.isArray(checkpoint.stalkerPos)&&checkpoint.stalkerPos.length===3)stalkerPos=[...checkpoint.stalkerPos];
  stalkerSurface=checkpoint.stalkerSurface==='vent'?'vent':'floor';
  stalkerNode=typeof checkpoint.stalkerNode==='string'?checkpoint.stalkerNode:'bio_lab';
  lastHeardNoise=checkpoint.lastHeardNoise?structuredClone(checkpoint.lastHeardNoise):null;
  if(checkpoint.sectorLearning)sectorLearning=structuredClone(checkpoint.sectorLearning);
  swarm=structuredClone(checkpoint.swarm??swarm);
  hostiles=structuredClone(checkpoint.hostiles??hostiles);
  pathogenVector=structuredClone(checkpoint.pathogenVector??pathogenVector);
  turretsActive=checkpoint.turretsActive??0;
  ventRerouted=Boolean(checkpoint.ventRerouted);
  sheltered=Boolean(checkpoint.sheltered);
  parasitismLog=structuredClone(checkpoint.parasitismLog??[]);
  tick=checkpoint.tick??0;
 }

 const buildTracker=()=>{
  const contacts=[
   {id:'steam-valve-fp',position:[-3.2,1.6,-3.5],speed:0.7,kind:'false_positive',falsePositive:true},
   {id:stalker.id,position:stalkerPos,speed:stalker.mode==='ambush'?0:stalkerSurface==='vent'?3.0:2.4,kind:'xx121_stalker'},
   ...swarm.map((sw,idx)=>({id:sw.id,position:[-2+idx*4,0,4.5],speed:sw.mode==='patrol'?0:3.1,kind:'xx121_swarm'})),
   ...hostiles.map(h=>({id:h.id,position:h.position,speed:h.hp>0&&h.mode!=='emp_stunned'&&h.mode!=='take_cover'?h.speed:0,kind:h.archetype}))
  ];
  return scanMotionTracker([0,0,-5],contacts,{empInterference:environment.empInterference,ambientNoise:environment.ambientNoise});
 };

 const recomputeRoute=()=>{
  const edges=[
   {id:'door-main',a:'bio_lab',b:'main_hall',open:true,welded:(gear.doorSeals['door-main']??0)>=25,turretGuarded:turretsActive>=1},
   {id:'door-west',a:'main_hall',b:'west_airlock',open:true,turretGuarded:turretsActive>=2},
   {id:'vent-a',a:'bio_lab',b:'vent_shaft',open:true},
   {id:'vent-b',a:'vent_shaft',b:'west_airlock',open:true}
  ];
  const r=routeAroundTurrets(TACTICAL_NODES,edges,'bio_lab','west_airlock',stalker);
  ventRerouted=Boolean(r?.usedVent);
  if(ventRerouted){
   stalkerSurface='vent';
   stalkerNode='vent_shaft';
   stalkerPos=[-2.8,3.2,1.5];
  }
  return r;
 };

 return {
  castes:XX121_CASTES_V162,
  pathogenSpecs:PATHOGEN_SPECS_V162,
  get state(){
   const tracker=buildTracker();
   return {
    tick,sheltered,turretsActive,ventRerouted,
    bio:bio.state,
    pathogenVector:{...pathogenVector},
    lineagesSeparated:true,
    stalker:structuredClone(stalker),
    stalkerPos:[...stalkerPos],
    stalkerSurface,
    stalkerNode,
    lastHeardNoise:lastHeardNoise?structuredClone(lastHeardNoise):null,
    sectorLearning:structuredClone(sectorLearning),
    swarm:structuredClone(swarm),
    hostiles:structuredClone(hostiles),
    gear:structuredClone(gear),
    arsenal:arsenal.state,
    environment:structuredClone(environment),
    tracker,
    parasitismLog:[...parasitismLog]
   };
  },
  setWeather(kind='clear',intensity=0.8){
   environment=createHostileEnvironment(kind,intensity);
   if(kind==='emp_storm'){
    hostiles=hostiles.map(h=>({...stepEnemyUnit(h,0.5,{empPulse:true}),fluidColor:h.fluidColor,nonHost:h.nonHost,position:h.position}));
   }
   return structuredClone(environment);
  },
  setSheltered(flag){sheltered=Boolean(flag);return sheltered;},
  toggleTorch(){gear={...gear,torchOn:!gear.torchOn&&gear.torchBattery>0};return gear.torchOn;},
  emitPlayerNoise(kind='m314_ping',sourcePos=[0,0,-5]){
   const intensity=NOISE_THRESHOLDS[kind];
   if(!intensity)throw Error('Unknown noise kind: '+kind);
   if(kind==='m314_ping')arsenal.drainTacticalBattery('m314',1.5);
   if(kind==='welder_arc')arsenal.drainTacticalBattery('welder',4);
   lastHeardNoise={kind,intensity,sourcePos:[...sourcePos],tick};
   const audible=intensity>=0.45&&environment.ambientNoise<0.8;
   if(audible){
    stalker=stepAdaptiveXenomorph(stalker,0.5,{audibleTarget:sourcePos,ventAvailable:true});
    if(ventRerouted||kind==='welder_arc'){
     stalkerSurface='vent';
     stalkerNode='vent_shaft';
     stalkerPos=[-2.2,3.2,-1.2];
    }else{
     stalkerSurface='floor';
     stalkerNode='main_hall';
     stalkerPos=[0,0,1.6];
    }
   }
   return {ok:true,heard:audible,kind,stalkerMode:stalker.mode,stalkerSurface,stalkerPos:[...stalkerPos]};
  },
  weldMainDoor(){
   const w=weldDoor(gear,'door-main',1.2);
   gear=w.gear;
   arsenal.drainTacticalBattery('welder',10);
   if(w.sealed){
    sectorLearning.main_hall.weldBlocks+=1;
    lastHeardNoise={kind:'welder_arc',intensity:0.85,sourcePos:[0,1,-2.2],tick};
    stalker=stepAdaptiveXenomorph(stalker,0.5,{doorWelded:true,audibleTarget:[0,0,-2],ventAvailable:true});
    recomputeRoute();
   }
   return {ok:w.sealed,integrity:w.integrity,stalkerMode:stalker.mode,stalkerSurface,ventRerouted};
  },
  deploySentryTurret(){
   if(turretsActive>=2)return {ok:false,reason:'max_turrets'};
   turretsActive+=1;
   sectorLearning.main_hall.turretSightings+=1;
   stalker=stepAdaptiveXenomorph(stalker,0.5,{turretDetected:true,turretEdgeId:'door-main',ventAvailable:true});
   stalker=stepAdaptiveXenomorph(stalker,0.5,{turretDetected:true,turretEdgeId:'door-main',ventAvailable:true});
   const r=recomputeRoute();
   return {ok:true,turretsActive,stalkerMode:stalker.mode,stalkerSurface,ventRerouted,route:r};
  },
  fireFlamethrowerBurst(){
   const f=useFlamethrower(gear,0.5);
   gear=f.gear;
   if(!f.active)return {ok:false,reason:f.reason};
   arsenal.equipWeapon('m240_incinerator');
   arsenal.fireActiveWeapon(8);
   const burn=bio.applyFireSuppression(0.8);
   sectorLearning.main_hall.fireExposure+=1;
   stalker=stepAdaptiveXenomorph(stalker,0.5,{flamethrowerActive:true,visibleTarget:[0,0,-2],ventAvailable:true});
   // Thermal recoil into ceiling vent shaft with progressive fire adaptation (Isolation doctrine)
   stalkerSurface='vent';
   stalkerNode='vent_shaft';
   stalkerPos=[2.6,3.2,4.4];
   swarm=swarm.map(sw=>stepAdaptiveXenomorph(sw,0.5,{flamethrowerActive:true,alliesNearby:0,ventAvailable:true}));
   return {ok:true,fuel:gear.flamethrowerFuel,burnedEggs:burn.burnedEggs,stalkerMode:stalker.mode,stalkerSurface,fireExposure:sectorLearning.main_hall.fireExposure};
  },
  firePulseRifleAt(unitId,rounds=4){
   const shot=consumeAmmo(gear,rounds);
   if(!shot.fired)return {ok:false,reason:shot.reason};
   gear=shot.gear;
   arsenal.equipWeapon('m41a_pulse_rifle');
   arsenal.fireActiveWeapon(rounds);
   lastHeardNoise={kind:'gunshot',intensity:0.95,sourcePos:[0,1.2,-5],tick};
   let targetOut=null;
   hostiles=hostiles.map(h=>{
    if(h.id!==unitId)return h;
    const stepped=stepEnemyUnit(h,0.5,{visibleTarget:true,incomingDamage:rounds*14,damageKind:'ballistic',coverAvailable:true});
    targetOut={...stepped,fluidColor:h.fluidColor,nonHost:h.nonHost,position:h.position};
    return targetOut;
   });
   if(!targetOut)throw Error('Unknown hostile unit: '+unitId);
   return {ok:true,ammoLoaded:gear.ammoLoaded,m41aLed:arsenal.state.m41aLed,targetId:unitId,hp:targetOut.hp,mode:targetOut.mode,fluidColor:targetOut.fluidColor};
  },
  throwTacticalFlare(){
   return arsenal.throwFlare();
  },
  resupplyArsenal(requisitions=200){
   const r=arsenal.resupplyFromArmory({source:'colony_armory',requisitionsAvailable:requisitions});
   if(r.ok){
    gear={...gear,ammoLoaded:32,ammoReserve:96,flamethrowerFuel:100,torchBattery:100,welderFuel:100};
   }
   return r;
  },
  attemptFacehuggerParasitism(unitId){
   const u=hostiles.find(h=>h.id===unitId);
   if(!u)throw Error('Unknown host target: '+unitId);
   if(u.nonHost||u.archetype==='working_joe'){
    const entry={unitId,result:'rejected_synthetic_non_host',lineage:'XX121'};
    parasitismLog.push(entry);
    return {ok:false,...entry};
   }
   const entry={unitId,result:'host_viable_quarantine_alert',lineage:'XX121'};
   parasitismLog.push(entry);
   return {ok:true,...entry};
  },
  triggerPathogenSporePocket(){
   // Strictly separated from XX121 hive (A0-3959X.91-15 Prometheus/Covenant lineage)
   pathogenVector.active=true;
   pathogenVector.sporeLevel=Math.min(100,pathogenVector.sporeLevel+45);
   if(pathogenVector.sporeLevel>=80)pathogenVector.neomorphEmerged=true;
   return {...pathogenVector};
  },
  stepCombat(dt=0.5){
   if(!Number.isFinite(dt)||dt<=0||dt>2)throw Error('Invalid combat dt');
   tick+=1;
   gear=stepTorch(gear,gear.torchOn,dt,{empInterference:environment.empInterference}).gear;
   gear=stepHostileEnvironment(environment,gear,dt,{sheltered}).gear;
   bio.stepLifecycle({hostKind:'human',eggRate:2});
   stalker=stepAdaptiveXenomorph(stalker,dt,{visibleTarget:[0,0,-2],ventAvailable:true});
   swarm=swarm.map((sw,_,arr)=>stepAdaptiveXenomorph(sw,dt,{visibleTarget:[0,0,-2],alliesNearby:arr.length-1,ventAvailable:true}));
   hostiles=hostiles.map(h=>({...stepEnemyUnit(h,dt,{visibleTarget:true,empPulse:environment.synthDisrupted&&h.empVulnerable,coverAvailable:true}),fluidColor:h.fluidColor,nonHost:h.nonHost,position:h.position}));
   return this.state;
  },
  checkpoint(){
   return {
    version:1,tick,sheltered,turretsActive,ventRerouted,
    bio:bio.checkpoint(),gear:structuredClone(gear),arsenal:arsenal.checkpoint(),
    environment:structuredClone(environment),stalker:structuredClone(stalker),
    stalkerPos:[...stalkerPos],stalkerSurface,stalkerNode,lastHeardNoise:lastHeardNoise?structuredClone(lastHeardNoise):null,
    sectorLearning:structuredClone(sectorLearning),
    swarm:structuredClone(swarm),hostiles:structuredClone(hostiles),
    pathogenVector:structuredClone(pathogenVector),parasitismLog:structuredClone(parasitismLog)
   };
  }
 };
}
