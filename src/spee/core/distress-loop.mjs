// Seamless Continuous 4-Phase Dynamic Distress Mission Loop (V172/V178/V190).
// Chains Signal Reception -> UD-4L Orbital Drop -> 6-Sector Complex Exploration -> Pressure Extraction -> VESTA-6 Debrief
// while strictly carrying over 1:1 Arsenal ammo/LED, V122 6-zone medical trauma, and Adaptive Stalker learning across all phases.
import {generateDistressMission} from './quests.mjs';
import {createUscmArsenalLoadout} from './arsenal-1to1.mjs';
import {createMedicalSurvivalSession} from './medical-survival.mjs';
import {createTacticalEcologySession} from './tactical-ecology.mjs';
import {createVehicleOpsSession} from './vehicle-ops.mjs';

export const DISTRESS_LOOP_PHASES=Object.freeze([
 'signal_received','orbital_drop','complex_exploration','pressure_extraction','debrief_complete'
]);

export function createContinuousDistressLoop(seed=2179,checkpoint=null){
 let mission=generateDistressMission(seed);
 let phase='signal_received';
 let arsenal=createUscmArsenalLoadout();
 let medical=createMedicalSurvivalSession();
 let ecology=createTacticalEcologySession();
 let vehicles=createVehicleOpsSession();
 let sectorsCleared=[];
 let extractionCountdownSec=120;
 let extractedSurvivors=0;
 let rewardsClaimed=false;

 if(checkpoint!==null){
  if(checkpoint?.version!==1||!DISTRESS_LOOP_PHASES.includes(checkpoint.phase)||!checkpoint.mission)throw Error('Invalid distress-loop checkpoint');
  mission=structuredClone(checkpoint.mission);
  phase=checkpoint.phase;
  if(checkpoint.arsenal)arsenal=createUscmArsenalLoadout(checkpoint.arsenal);
  if(checkpoint.medical)medical=createMedicalSurvivalSession(checkpoint.medical);
  if(checkpoint.ecology)ecology=createTacticalEcologySession(checkpoint.ecology);
  if(checkpoint.vehicles)vehicles=createVehicleOpsSession(checkpoint.vehicles);
  sectorsCleared=[...(checkpoint.sectorsCleared??[])];
  extractionCountdownSec=Number.isFinite(checkpoint.extractionCountdownSec)?checkpoint.extractionCountdownSec:120;
  extractedSurvivors=Math.max(0,Math.floor(checkpoint.extractedSurvivors??0));
  rewardsClaimed=Boolean(checkpoint.rewardsClaimed);
 }

 return {
  phases:DISTRESS_LOOP_PHASES,
  get state(){
   return {
    phase,
    mission:structuredClone(mission),
    sectorsCleared:[...sectorsCleared],
    extractionCountdownSec,
    extractedSurvivors,
    rewardsClaimed,
    arsenal:arsenal.state,
    medical:medical.state,
    stalkerMode:ecology.state.stalker.mode,
    stalkerSurface:ecology.state.stalkerSurface,
    vehicleStage:vehicles.state.stage,
    altitudeM:vehicles.state.altitudeM
   };
  },
  acceptDistressAndLaunchDrop(){
   if(phase!=='signal_received')return {ok:false,reason:'wrong_phase'};
   // Equip fresh combat load at VESTA-6 Pont C before orbital launch
   arsenal.resupplyFromArmory({source:'vesta6_deck_c',requisitionsAvailable:200});
   vehicles.enterZone('vesta6_bay_d');
   vehicles.cycleBayAirlock();
   vehicles.undockFromVesta6Bay();
   phase='orbital_drop';
   return {ok:true,phase,m41aLed:arsenal.state.m41aLed,worldId:mission.worldId};
  },
  completeOrbitalTouchdown(){
   if(phase!=='orbital_drop')return {ok:false,reason:'wrong_phase'};
   vehicles.completeDropNow();
   if(mission.hazard==='acid_rain'||mission.hazard==='emp_storm'){
    ecology.setWeather(mission.hazard,0.75);
   }
   phase='complex_exploration';
   return {ok:true,phase,hazard:mission.hazard,altitudeM:vehicles.state.altitudeM};
  },
  exploreSector(sectorId='S4-vents',{engageFirefight=true,acidSplash=false}={}){
   if(phase!=='complex_exploration')return {ok:false,reason:'wrong_phase'};
   if(engageFirefight){
    arsenal.equipWeapon('m41a_pulse_rifle');
    arsenal.fireActiveWeapon(12);
    ecology.emitPlayerNoise('m314_ping',[0,0,-5]);
    ecology.deploySentryTurret();
   }
   if(acidSplash){
    medical.applyZoneTrauma('left_arm','acid_burn',28);
   }
   if(!sectorsCleared.includes(sectorId))sectorsCleared.push(sectorId);
   return {
    ok:true,sectorId,sectorsCleared:[...sectorsCleared],
    m41aLed:arsenal.state.m41aLed,
    stalkerSurface:ecology.state.stalkerSurface,
    quarantineStatus:medical.state.quarantineStatus
   };
  },
  triggerExtractionUnderPressure(survivorsFound=2){
   if(phase!=='complex_exploration'||sectorsCleared.length<1)return {ok:false,reason:'explore_at_least_one_sector'};
   extractedSurvivors=Math.max(0,Math.floor(survivorsFound));
   extractionCountdownSec=90;
   ecology.fireFlamethrowerBurst();
   phase='pressure_extraction';
   return {ok:true,phase,extractionCountdownSec,extractedSurvivors,stalkerMode:ecology.state.stalker.mode};
  },
  completeExtractionToVesta6(){
   if(phase!=='pressure_extraction')return {ok:false,reason:'wrong_phase'};
   extractionCountdownSec=Math.max(5,extractionCountdownSec-35);
   rewardsClaimed=true;
   phase='debrief_complete';
   return {
    ok:true,phase,extractedSurvivors,
    carryOverM41aLed:arsenal.state.m41aLed,
    carryOverQuarantine:medical.state.quarantineStatus,
    carryOverLeftArmHp:medical.state.zones.left_arm.integrity,
    uscmRequisitionReward:180+extractedSurvivors*45
   };
  },
  checkpoint(){
   return {
    version:1,phase,mission:structuredClone(mission),
    arsenal:arsenal.checkpoint(),medical:medical.checkpoint(),
    ecology:ecology.checkpoint(),vehicles:vehicles.checkpoint(),
    sectorsCleared:[...sectorsCleared],extractionCountdownSec,extractedSurvivors,rewardsClaimed
   };
  }
 };
}
