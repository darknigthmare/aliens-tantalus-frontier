// Continuous 1:1 USCM vehicle chain (V160): UD-4L Cheyenne orbital drop -> M577 APC surface drive -> P-5000 Power Loader cargo handling.
import {createShip,stepFlight} from './flight.mjs';
import {createVehicle,board,loadCargo,stepVehicle} from './vehicles.mjs';

export const VEHICLE_STAGES=Object.freeze(['ud4l_drop','m577_drive','p5000_load','complete']);
export const VEHICLE_INTERIOR_ZONES=Object.freeze([
 {id:'vesta6_bay_d',name:'USS VESTA-6 — Baie Dropship Pont D',pressurized:true,shieldedFromAcid:true},
 {id:'eva_airlock',name:'Sas de dépressurisation Baie D',pressurized:true,shieldedFromAcid:true},
 {id:'ud4l_hold',name:'Soute UD-4L Cheyenne (verrous M577)',pressurized:true,shieldedFromAcid:true},
 {id:'m577_interior',name:'Compartiment tactique M577 APC (12 sièges)',pressurized:true,shieldedFromAcid:true},
 {id:'planetary_surface',name:'Zone d\'atterrissage coloniale (Surface)',pressurized:false,shieldedFromAcid:false}
].map(Object.freeze));

export function createVehicleOpsSession(checkpoint=null){
 let stage='ud4l_drop';
 let interiorZone='ud4l_hold';
 let dockedInVesta6Bay=false;
 let bayPressureKpa=101;
 let bayAirlockCycled=false;
 let m577ClampedInHold=true;
 let dropship={...createShip('ud4l-petrel-1',{mass:18000,fuel:1200,thrust:260000}),position:[0,420,0],velocity:[0,-35,0]};
 let rampOpen=false;
 let apc=board(createVehicle('m577-apc-1',{seats:12,cargoCapacity:60}),'marine-lead');
 let loader=createVehicle('p5000-loader-1',{seats:1,cargoCapacity:120});
 let crateDelivered=false;
 let cratePicked=false;
 let acidRainActive=false;
 let marineSuitIntegrity=100;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||!VEHICLE_STAGES.includes(checkpoint.stage)||!checkpoint.dropship||!checkpoint.apc||!checkpoint.loader)throw Error('Invalid vehicle-ops checkpoint');
  stage=checkpoint.stage;
  if(VEHICLE_INTERIOR_ZONES.some(z=>z.id===checkpoint.interiorZone))interiorZone=checkpoint.interiorZone;
  dockedInVesta6Bay=Boolean(checkpoint.dockedInVesta6Bay);
  bayPressureKpa=Number.isFinite(checkpoint.bayPressureKpa)?checkpoint.bayPressureKpa:101;
  bayAirlockCycled=Boolean(checkpoint.bayAirlockCycled);
  m577ClampedInHold=checkpoint.m577ClampedInHold!==false;
  dropship=structuredClone(checkpoint.dropship);
  rampOpen=Boolean(checkpoint.rampOpen);
  apc=structuredClone(checkpoint.apc);
  loader=structuredClone(checkpoint.loader);
  cratePicked=Boolean(checkpoint.cratePicked);
  crateDelivered=Boolean(checkpoint.crateDelivered);
  acidRainActive=Boolean(checkpoint.acidRainActive);
  marineSuitIntegrity=Number.isFinite(checkpoint.marineSuitIntegrity)?checkpoint.marineSuitIntegrity:100;
 }
 return {
  zones:VEHICLE_INTERIOR_ZONES,
  get state(){
   return {
    stage,interiorZone,dockedInVesta6Bay,bayPressureKpa,bayAirlockCycled,m577ClampedInHold,
    rampOpen,acidRainActive,marineSuitIntegrity,
    altitudeM:Math.max(0,Math.round(dropship.position[1]*10)/10),
    dropship:structuredClone(dropship),
    apc:structuredClone(apc),
    loader:structuredClone(loader),
    cratePicked,crateDelivered
   };
  },
  setAcidRain(on){acidRainActive=Boolean(on);return acidRainActive;},
  enterZone(zoneId){
   if(!VEHICLE_INTERIOR_ZONES.some(z=>z.id===zoneId))throw Error('Unknown vehicle interior zone: '+zoneId);
   if(zoneId==='vesta6_bay_d'&&stage!=='ud4l_drop'&&!dockedInVesta6Bay)return {ok:false,reason:'ud4l_not_docked_in_bay'};
   if(zoneId==='planetary_surface'&&stage==='ud4l_drop')return {ok:false,reason:'dropship_still_airborne'};
   if(zoneId==='m577_interior'&&!apc.occupants.includes('marine-lead'))apc=board(apc,'marine-lead');
   interiorZone=zoneId;
   if(zoneId==='vesta6_bay_d')dockedInVesta6Bay=true;
   return {ok:true,interiorZone,bayPressureKpa,m577ClampedInHold};
  },
  cycleBayAirlock(){
   bayPressureKpa=bayPressureKpa>0?0:101;
   bayAirlockCycled=bayPressureKpa===0;
   interiorZone='eva_airlock';
   return {ok:true,bayPressureKpa,bayAirlockCycled,interiorZone};
  },
  undockFromVesta6Bay(){
   if(!bayAirlockCycled)return {ok:false,reason:'bay_airlock_pressurized'};
   dockedInVesta6Bay=false;
   m577ClampedInHold=true;
   interiorZone='ud4l_hold';
   stage='ud4l_drop';
   dropship={...dropship,position:[0,420,0],velocity:[0,-35,0],mode:'flight'};
   rampOpen=false;
   return {ok:true,stage,interiorZone,dockedInVesta6Bay,altitudeM:420};
  },
  dockBackToVesta6Bay(){
   if(stage!=='complete')return {ok:false,reason:'mission_cargo_incomplete'};
   dockedInVesta6Bay=true;
   m577ClampedInHold=true;
   rampOpen=false;
   bayPressureKpa=101;
   bayAirlockCycled=false;
   interiorZone='vesta6_bay_d';
   dropship={...dropship,position:[0,0,0],velocity:[0,0,0],mode:'docked'};
   return {ok:true,dockedInVesta6Bay,interiorZone,bayPressureKpa};
  },
  stepDrop(dt,{burnThrust=0.7}={}){
   if(stage!=='ud4l_drop')return {landed:true,stage};
   if(!Number.isFinite(dt)||dt<=0||dt>.1)throw Error('Invalid drop step');
   const retro=Math.max(0,Math.min(1,burnThrust));
   const cmdY=dropship.velocity[1]<-8?retro:Math.min(retro,0.62);
   dropship=stepFlight(dropship,dt,[0,cmdY,0],[0,-9.81,0]);
   if(dropship.position[1]<=0){
    dropship={...dropship,position:[dropship.position[0],0,dropship.position[2]],velocity:[0,0,0],mode:'docked'};
    rampOpen=true;
    m577ClampedInHold=false;
    interiorZone='m577_interior';
    stage='m577_drive';
    return {landed:true,stage,interiorZone};
   }
   return {landed:false,altitudeM:Math.round(dropship.position[1]*10)/10,stage};
  },
  completeDropNow(){
   if(stage!=='ud4l_drop')return false;
   dropship={...dropship,position:[0,0,0],velocity:[0,0,0],mode:'docked'};
   rampOpen=true;m577ClampedInHold=false;interiorZone='m577_interior';stage='m577_drive';
   return true;
  },
  stepApc(dt,{throttle=0,steer=0}={}){
   if(stage!=='m577_drive')return this.state;
   apc=stepVehicle(apc,dt,{throttle,steer});
   // M577 armored hull protects occupants completely against acid rain!
   return this.state;
  },
  deployPowerLoader(){
   if(stage!=='m577_drive')return {ok:false,reason:'wrong_stage'};
   if(Math.hypot(apc.position[0],apc.position[1])<4){
    apc={...apc,position:[6,0],speed:0};
   }else{
    apc={...apc,speed:0};
   }
   if(!loader.occupants.includes('marine-lead'))loader=board(loader,'marine-lead');
   interiorZone='planetary_surface';
   stage='p5000_load';
   return {ok:true,stage,interiorZone};
  },
  pickupCargoCrate(id='uscm-reactor-cell',units=40){
   if(stage!=='p5000_load'||cratePicked)return {ok:false,reason:'unavailable'};
   loader=loadCargo({...loader,speed:0},{id,units});
   cratePicked=true;
   return {ok:true,cargo:structuredClone(loader.cargo)};
  },
  stepLoader(dt,{throttle=0,steer=0}={}){
   if(stage!=='p5000_load')return this.state;
   // Carrying heavy cargo slows P-5000 slightly for physical feel
   const loadFactor=cratePicked?0.75:1;
   loader=stepVehicle(loader,dt,{throttle:throttle*loadFactor,steer});
   if(acidRainActive)marineSuitIntegrity=Math.max(0,Math.round((marineSuitIntegrity-dt*1.2)*100)/100);
   return this.state;
  },
  deliverCargoCrate(){
   if(stage!=='p5000_load'||!cratePicked)return {ok:false,reason:'no_crate'};
   crateDelivered=true;
   stage='complete';
   return {ok:true,stage};
  },
  checkpoint(){
   return {
    version:1,stage,interiorZone,dockedInVesta6Bay,bayPressureKpa,bayAirlockCycled,m577ClampedInHold,
    rampOpen,dropship:structuredClone(dropship),apc:structuredClone(apc),loader:structuredClone(loader),
    cratePicked,crateDelivered,acidRainActive,marineSuitIntegrity
   };
  }
 };
}
