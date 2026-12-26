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

// 3. Fiorina "Fury" 161 — Lead Works Trap (Alien³ / Secteur Neroid, zero firearms!)
export function createFiorina161HomageSession(checkpoint=null){
 let sector='foundry-walkway';
 let bulkheadClosed=false;
 let runnerInMold=false;
 let moltenLeadPoured=false;
 let sprinklersTriggered=false;
 let runnerNeutralized=false;
 let runner=createAdaptiveXenomorph('fiorina-runner-1',{caste:'runner',tier:'stalker'});
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.siteId!=='fiorina-161')throw Error('Invalid Fiorina homage checkpoint');
  sector=checkpoint.sector;bulkheadClosed=Boolean(checkpoint.bulkheadClosed);
  runnerInMold=Boolean(checkpoint.runnerInMold);moltenLeadPoured=Boolean(checkpoint.moltenLeadPoured);
  sprinklersTriggered=Boolean(checkpoint.sprinklersTriggered);runnerNeutralized=Boolean(checkpoint.runnerNeutralized);
  if(checkpoint.runner)runner=structuredClone(checkpoint.runner);
 }
 return {
  meta:Object.freeze({
   siteId:'fiorina-161',starSystem:'Fiorina 16 (Secteur Neroid)',parentBody:'Fiorina « Fury » 161 (Établissement pénitentiaire)',
   galaxyCell:[52,-4,8],physicalLocation:true,homageSite:true,mainCampaignAllowed:false,firearmsRestricted:true,eraLock:'2179_ALIEN3'
  }),
  get state(){return {sector,bulkheadClosed,runnerInMold,moltenLeadPoured,sprinklersTriggered,runnerNeutralized,runner:structuredClone(runner)};},
  baitRunnerToMold(){
   if(runnerNeutralized)return {ok:false,reason:'already_neutralized'};
   sector='lead-mold-chamber';
   runnerInMold=true;
   runner=stepAdaptiveXenomorph(runner,0.5,{audibleTarget:[0,0,0],ventAvailable:false});
   return {ok:true,runnerInMold};
  },
  sealLeadBulkhead(){
   if(!runnerInMold)return {ok:false,reason:'runner_not_in_mold'};
   bulkheadClosed=true;
   return {ok:true,bulkheadClosed};
  },
  pourMoltenLead(){
   if(!bulkheadClosed||!runnerInMold)return {ok:false,reason:'mold_not_sealed'};
   moltenLeadPoured=true;
   return {ok:true,moltenLeadPoured};
  },
  triggerThermalSprinklers(){
   if(!moltenLeadPoured)return {ok:false,reason:'lead_not_poured'};
   sprinklersTriggered=true;
   runnerNeutralized=true;
   return {ok:true,runnerNeutralized,note:'Choc thermique plomb/eau : spécimen Runner fracturé (ref. V166).'};
  },
  checkpoint(){return {version:1,siteId:'fiorina-161',sector,bulkheadClosed,runnerInMold,moltenLeadPoured,sprinklersTriggered,runnerNeutralized,runner:structuredClone(runner)};}
 };
}

// 4. LV-223 — Pyramide Ingénieurs & Tempête de silice (Prometheus / Zeta² Reticuli, Pathogène A0-3959X.91-15 distinct de XX121)
export function createLv223HomageSession(checkpoint=null){
 let chamber='pyramid-entrance';
 let silicaStormActive=true;
 let radioBlackout=true;
 let ampouleChamberDisturbed=false;
 let pathogenContainmentAlert=false;
 let helmetSealed=true;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.siteId!=='lv-223')throw Error('Invalid LV-223 homage checkpoint');
  chamber=checkpoint.chamber;silicaStormActive=Boolean(checkpoint.silicaStormActive);
  radioBlackout=Boolean(checkpoint.radioBlackout);ampouleChamberDisturbed=Boolean(checkpoint.ampouleChamberDisturbed);
  pathogenContainmentAlert=Boolean(checkpoint.pathogenContainmentAlert);helmetSealed=Boolean(checkpoint.helmetSealed);
 }
 return {
  meta:Object.freeze({
   siteId:'lv-223',starSystem:'Zeta² Reticuli',parentBody:'Calpamos / LV-223 (Structure Ingénieur)',
   galaxyCell:[39,0,-1],physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2093_PROMETHEUS',
   pathogenLineage:'A0-3959X.91-15'
  }),
  get state(){return {chamber,silicaStormActive,radioBlackout,ampouleChamberDisturbed,pathogenContainmentAlert,helmetSealed};},
  toggleSilicaStorm(on=null){
   silicaStormActive=on===null?!silicaStormActive:Boolean(on);
   radioBlackout=silicaStormActive;
   return {silicaStormActive,radioBlackout};
  },
  enterAmpouleChamber(){
   chamber='ampoule-vault';
   ampouleChamberDisturbed=true;
   pathogenContainmentAlert=true;
   return {ok:true,chamber,pathogenContainmentAlert,lineage:'A0-3959X.91-15'};
  },
  scanStarMapOrrery(){
   chamber='engineer-orrery';
   return {ok:true,chamber,note:'Planétarium Ingénieur scanné — mystère cosmique préservé (V155/V166).'};
  },
  checkpoint(){return {version:1,siteId:'lv-223',chamber,silicaStormActive,radioBlackout,ampouleChamberDisturbed,pathogenContainmentAlert,helmetSealed};}
 };
}

// 5. Planet 4 — Nécropole & Spores Néomorphes (Alien: Covenant / Secteur Origae)
export function createPlanet4HomageSession(checkpoint=null){
 let zone='lander-clearing';
 let helmetSealed=true;
 let ionicStormActive=true;
 let sporeExposure=0;
 let commRelayPatched=false;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.siteId!=='planet-4')throw Error('Invalid Planet 4 homage checkpoint');
  zone=checkpoint.zone;helmetSealed=Boolean(checkpoint.helmetSealed);
  ionicStormActive=Boolean(checkpoint.ionicStormActive);sporeExposure=checkpoint.sporeExposure??0;
  commRelayPatched=Boolean(checkpoint.commRelayPatched);
 }
 return {
  meta:Object.freeze({
   siteId:'planet-4',starSystem:'Secteur Origae / Covenant',parentBody:'Planet 4 (Nécropole & Sanctuaire)',
   galaxyCell:[112,-9,14],physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2104_COVENANT',
   pathogenLineage:'A0-3959X.91-15'
  }),
  get state(){return {zone,helmetSealed,ionicStormActive,sporeExposure,commRelayPatched,landerLockAvailable:!ionicStormActive||commRelayPatched};},
  toggleHelmetSeal(on=null){helmetSealed=on===null?!helmetSealed:Boolean(on);return helmetSealed;},
  enterSporeField(){
   zone='spore-wheat-field';
   if(!helmetSealed)sporeExposure=Math.min(100,sporeExposure+45);
   return {zone,infectedRisk:sporeExposure>0,sporeExposure,helmetSealed};
  },
  patchIonicRelay(){
   zone='citadel-courtyard';
   commRelayPatched=true;
   return {ok:true,landerLockAvailable:true};
  },
  checkpoint(){return {version:1,siteId:'planet-4',zone,helmetSealed,ionicStormActive,sporeExposure,commRelayPatched};}
 };
}

// 6. USM Auriga — Cuves de clonage 1-8 & Cuisine noyée (Alien: Resurrection / Orbite Sol 2381, Archive verrouillée)
export function createUsmAurigaHomageSession(checkpoint=null){
 let deck='cloning-lab-8';
 let cellsBreached=false;
 let oxygenPct=100;
 let floodedCorridorCleared=false;
 let bettyDocked=false;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.siteId!=='usm-auriga')throw Error('Invalid USM Auriga homage checkpoint');
  deck=checkpoint.deck;cellsBreached=Boolean(checkpoint.cellsBreached);
  oxygenPct=checkpoint.oxygenPct??100;floodedCorridorCleared=Boolean(checkpoint.floodedCorridorCleared);
  bettyDocked=Boolean(checkpoint.bettyDocked);
 }
 return {
  meta:Object.freeze({
   siteId:'usm-auriga',starSystem:'Orbite Sol / Secteur USM (2381)',parentBody:'USM Auriga (Station de recherche militaire)',
   galaxyCell:[0,0,120],physicalLocation:true,homageSite:true,mainCampaignAllowed:false,
   eraLock:'2381_RESURRECTION',archiveOnlyOutsideEra:true
  }),
  get state(){return {deck,cellsBreached,oxygenPct,floodedCorridorCleared,bettyDocked};},
  inspectCloningBreach(){
   deck='cloning-lab-8';
   cellsBreached=true;
   return {cellsBreached,note:'Brèche acide dans les cellules 1–8 détectée (verrou 2381, V166).'};
  },
  swimFloodedKitchen(durationSec=8){
   if(!Number.isFinite(durationSec)||durationSec<=0||durationSec>30)throw Error('Invalid swim duration');
   deck='flooded-kitchen';
   oxygenPct=Math.max(0,Math.round((oxygenPct-durationSec*6)*10)/10);
   if(oxygenPct>0)floodedCorridorCleared=true;
   return {ok:oxygenPct>0,oxygenPct,floodedCorridorCleared};
  },
  reachBettyDock(){
   if(!floodedCorridorCleared)return {ok:false,reason:'flooded_kitchen_not_cleared'};
   deck='betty-docking-bay';
   bettyDocked=true;
   return {ok:true,bettyDocked};
  },
  checkpoint(){return {version:1,siteId:'usm-auriga',deck,cellsBreached,oxygenPct,floodedCorridorCleared,bettyDocked};}
 };
}

// 7. Jackson's Star & Renaissance Station (LV-410, 2142_ROMULUS, V165): Remus/Romulus twin modules, cryo-fuel, 0-G acid & planetary ring impact countdown
export function createRenaissanceStationHomageSession(checkpoint=null){
 let module='remus-dock';
 let cryoFuelRecovered=false;
 let zeroGActive=false;
 let ringImpactSec=180;
 let corbelanUndocked=false;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.siteId!=='renaissance-station')throw Error('Invalid Renaissance homage checkpoint');
  module=checkpoint.module;cryoFuelRecovered=Boolean(checkpoint.cryoFuelRecovered);
  zeroGActive=Boolean(checkpoint.zeroGActive);ringImpactSec=checkpoint.ringImpactSec??180;
  corbelanUndocked=Boolean(checkpoint.corbelanUndocked);
 }
 return {
  meta:Object.freeze({
   siteId:'renaissance-station',starSystem:'Système LV-410 (Jackson\'s Star)',parentBody:'LV-410 / Renaissance Station (Remus & Romulus)',
   galaxyCell:[65,2,-6],physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2142_ROMULUS'
  }),
  get state(){return {module,cryoFuelRecovered,zeroGActive,ringImpactSec,corbelanUndocked};},
  siphonCryoFuel(){
   module='remus-cryo-bay';
   cryoFuelRecovered=true;
   ringImpactSec=Math.max(10,ringImpactSec-35);
   return {ok:true,cryoFuelRecovered,ringImpactSec};
  },
  toggleRomulusZeroG(on=null){
   module='romulus-acid-corridor';
   zeroGActive=on===null?!zeroGActive:Boolean(on);
   ringImpactSec=Math.max(10,ringImpactSec-20);
   return {ok:true,zeroGActive,ringImpactSec};
  },
  launchCorbelanEscape(){
   if(!cryoFuelRecovered)return {ok:false,reason:'cryo_fuel_required'};
   module='corbelan-escape-vector';
   corbelanUndocked=true;
   return {ok:true,corbelanUndocked,note:'Désarrimage réussi avant collision avec les anneaux de LV-410 (V165).'};
  },
  checkpoint(){return {version:1,siteId:'renaissance-station',module,cryoFuelRecovered,zeroGActive,ringImpactSec,corbelanUndocked};}
 };
}

// 8. Lethe / Secteur LV-895 (2198_DARK_DESCENT, V148): Cerberus orbital defense grid, USS Otago perimeter & hive infestation scan
export function createLetheHomageSession(checkpoint=null){
 let sector='otago-crash-perimeter';
 let cerberusActive=true;
 let hiveTelemetryScanned=false;
 let dropshipCleared=false;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.siteId!=='lethe-lv895')throw Error('Invalid Lethe homage checkpoint');
  sector=checkpoint.sector;cerberusActive=Boolean(checkpoint.cerberusActive);
  hiveTelemetryScanned=Boolean(checkpoint.hiveTelemetryScanned);dropshipCleared=Boolean(checkpoint.dropshipCleared);
 }
 return {
  meta:Object.freeze({
   siteId:'lethe-lv895',starSystem:'Secteur Lethe / LV-895',parentBody:'Lethe (Périmètre USS Otago & Protocole Cerberus)',
   galaxyCell:[88,-3,19],physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2198_DARK_DESCENT'
  }),
  get state(){return {sector,cerberusActive,hiveTelemetryScanned,dropshipCleared};},
  scanHiveInfestation(){
   sector='dead-hills-mines';
   hiveTelemetryScanned=true;
   return {ok:true,hiveTelemetryScanned};
  },
  disableCerberusProtocol(){
   sector='pioneer-station-orbit';
   cerberusActive=false;
   return {ok:true,cerberusActive,note:'Protocole Cerberus désactivé — espace aérien de Lethe rouvert (V148).'};
  },
  clearDropshipExit(){
   if(cerberusActive)return {ok:false,reason:'cerberus_orbital_lock'};
   sector='orbital-extraction-lane';
   dropshipCleared=true;
   return {ok:true,dropshipCleared};
  },
  checkpoint(){return {version:1,siteId:'lethe-lv895',sector,cerberusActive,hiveTelemetryScanned,dropshipCleared};}
 };
}


