// Physical franchise homage sites (V159/V165): Hadley's Hope (Zeta² Reticuli / LV-426) & Sevastopol San Cristobal Medical (KG-348).
// Real physical locations in their exact star systems; strictly mainCampaignAllowed: false.
import {createAdaptiveXenomorph,stepAdaptiveXenomorph,createEnemyUnit,stepEnemyUnit} from './xeno-ai.mjs';

export const HADLEY_ZONES=Object.freeze([
 {id:'HH103-01',name:'Operations Command',x:0,z:-6,circuit:'ops'},
 {id:'HH103-02',name:'Central Concourse',x:-6,z:0,circuit:'concourse'},
 {id:'HH103-04',name:'Medlab (Stasis)',x:6,z:0,circuit:'medlab'},
 {id:'HH103-05',name:'Ceiling Crawlway',x:0,z:0,circuit:'ops',crawlway:true},
 {id:'HH103-20',name:'Atmospheric Processor Link',x:0,z:8,circuit:'processor'}
].map(Object.freeze));

export function createHadleysHopeHomageSession(checkpoint=null){
 let zone='HH103-01';
 let barricades={opsSouth:false,medlabDoor:false};
 let overheadContactsActive=false;
 let processorAlert=false;
 let stalker=createAdaptiveXenomorph('lv426-drone-1',{caste:'warrior',tier:'stalker'});
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.siteId!=='hadleys-hope'||!HADLEY_ZONES.some(z=>z.id===checkpoint.zone))throw Error('Invalid Hadley homage checkpoint');
  zone=checkpoint.zone;
  barricades={...barricades,...checkpoint.barricades};
  overheadContactsActive=Boolean(checkpoint.overheadContactsActive);
  processorAlert=Boolean(checkpoint.processorAlert);
  if(checkpoint.stalker)stalker=structuredClone(checkpoint.stalker);
 }
 return {
  meta:Object.freeze({
   siteId:'hadleys-hope',
   starSystem:'Zeta² Reticuli',
   parentBody:'Calpamos / LV-426',
   galaxyCell:[39,0,-1],
   physicalLocation:true,
   homageSite:true,
   mainCampaignAllowed:false,
   eraLock:'2179_ALIENS'
  }),
  get zones(){return HADLEY_ZONES.map(z=>({...z}));},
  get state(){return {zone,barricades:{...barricades},overheadContactsActive,processorAlert,stalker:structuredClone(stalker)};},
  moveToZone(id){
   if(!HADLEY_ZONES.some(z=>z.id===id))throw Error('Unknown Hadley zone');
   if(id==='HH103-04'&&barricades.medlabDoor&&zone!=='HH103-05')return {moved:false,reason:'barricaded_use_crawlway'};
   zone=id;
   return {moved:true,zone};
  },
  weldBarricade(key){
   if(!Object.hasOwn(barricades,key))throw Error('Unknown barricade');
   barricades={...barricades,[key]:true};
   // Iconic Aliens moment: welding doors forces contacts into the ceiling crawlway (HH103-05)
   overheadContactsActive=true;
   stalker=stepAdaptiveXenomorph(stalker,0.5,{doorWelded:true,ventAvailable:true});
   return {welded:true,overheadContactsActive,stalkerMode:stalker.mode};
  },
  scanProcessorUplink(){
   processorAlert=true;
   return {processorAlert,note:'Processeur atmosphérique : anomalie thermique détectée (ref. V159).'};
  },
  checkpoint(){return {version:1,siteId:'hadleys-hope',zone,barricades:{...barricades},overheadContactsActive,processorAlert,stalker:structuredClone(stalker)};}
 };
}

export const SEVASTOPOL_REWIRABLE=Object.freeze(['lights','air_purification','cameras','doors','speakers']);

export function createSevastopolMedHomageSession(checkpoint=null){
 let room='san-cristobal-lobby';
 let powerUnits=3;
 let rewire={lights:true,air_purification:true,cameras:false,doors:true,speakers:false};
 let workingJoe=createEnemyUnit('sevastopol-joe-1','working_joe');
 let stalker=createAdaptiveXenomorph('sevastopol-stalker-1',{caste:'drone',tier:'stalker'});
 let logRecovered=false;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.siteId!=='sevastopol-med'||!checkpoint.rewire)throw Error('Invalid Sevastopol homage checkpoint');
  room=checkpoint.room;
  powerUnits=checkpoint.powerUnits;
  rewire={...rewire,...checkpoint.rewire};
  if(checkpoint.workingJoe)workingJoe=structuredClone(checkpoint.workingJoe);
  if(checkpoint.stalker)stalker=structuredClone(checkpoint.stalker);
  logRecovered=Boolean(checkpoint.logRecovered);
 }
 const usedPower=()=>Object.values(rewire).filter(Boolean).length;
 return {
  meta:Object.freeze({
   siteId:'sevastopol-med',
   starSystem:'Zeta Reticuli (Secteur KG-348)',
   parentBody:'KG-348 / Sevastopol Station',
   galaxyCell:[39,1,-1],
   physicalLocation:true,
   homageSite:true,
   mainCampaignAllowed:false,
   firearmsRestricted:true,
   eraLock:'2137_ISOLATION'
  }),
  get state(){return {room,powerUnits,usedPower:usedPower(),rewire:{...rewire},workingJoe:structuredClone(workingJoe),stalker:structuredClone(stalker),logRecovered};},
  toggleRewire(sys){
   if(!SEVASTOPOL_REWIRABLE.includes(sys))throw Error('Invalid Rewire system');
   if(!rewire[sys]&&usedPower()>=powerUnits)return {ok:false,reason:'power_budget_full',usedPower:usedPower(),powerUnits};
   rewire={...rewire,[sys]:!rewire[sys]};
   if(sys==='speakers'&&rewire.speakers){
    // Speakers distract stalker away from current corridor
    stalker=stepAdaptiveXenomorph(stalker,0.5,{audibleTarget:[8,0,-4],ventAvailable:true});
   }
   return {ok:true,system:sys,enabled:rewire[sys],usedPower:usedPower()};
  },
  moveRoom(target){
   const rooms=['san-cristobal-lobby','san-cristobal-ward','san-cristobal-operating','san-cristobal-morgue'];
   if(!rooms.includes(target))throw Error('Unknown San Cristobal room');
   if(!rewire.doors&&target==='san-cristobal-operating')return {moved:false,reason:'doors_unpowered'};
   room=target;
   if(room==='san-cristobal-operating')logRecovered=true;
   return {moved:true,room,logRecovered};
  },
  triggerEmpMine(){
   workingJoe=stepEnemyUnit(workingJoe,0.5,{empPulse:true,visibleTarget:true});
   return {ok:true,workingJoeMode:workingJoe.mode,empStunSec:workingJoe.empStunSec};
  },
  checkpoint(){return {version:1,siteId:'sevastopol-med',room,powerUnits,rewire:{...rewire},workingJoe:structuredClone(workingJoe),stalker:structuredClone(stalker),logRecovered};}
 };
}
