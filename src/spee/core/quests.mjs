// Quest engine (4 narrative roles x 6 gameplay mechanics), physical homage protection & 4-phase dynamic distress mission loop (V168/V172).
import {createExtendedFranchiseHomageAtlas,GENERATOR} from './galaxy.mjs';
export const QUEST_ROLES=Object.freeze(['main','major_side','contract_bounty','dynamic_event','expedition','physical_homage']);
export const QUEST_MECHANICS=Object.freeze(['fetch_delivery','clear_secure','escort_protect','investigate_track','stealth_infiltrate','diegetic_puzzle']);
export const DISTRESS_PHASES=Object.freeze(['distress_signal','orbital_descent','complex_exploration','pressured_extraction','extracted']);

export function createQuestLedger({uscmRequisitions=0,civilCredits=0}={}){
 if(![uscmRequisitions,civilCredits].every(v=>Number.isSafeInteger(v)&&v>=0))throw Error('Invalid ledger balances');
 return {version:1,uscmRequisitions,civilCredits,quests:{},settledIds:[],incidents:[]};
}

// The same authored identifiers apply to every generated galaxy. Preserve
// the generic API for original worlds outside the Ophir campaign.
const reservedBodies=new Set(),reservedCells=new Set();
for(const {cell,planets} of createExtendedFranchiseHomageAtlas().values()){
 reservedCells.add(cell.join(','));
 for(const body of planets){
  reservedBodies.add(body.id);
  for(const branch of [body.moons,body.stations])for(const satellite of branch??[])reservedBodies.add(satellite.id);
 }
}
function reservedSite(worldId){
 const name=worldId.toLowerCase();
 return reservedBodies.has(name)||name.startsWith(GENERATOR+':')&&reservedCells.has(name.split(':').at(-1));
}
export function registerQuest(ledger,quest){
 if(!quest||typeof quest.id!=='string'||!quest.id||ledger.quests[quest.id])throw Error('Invalid or duplicate quest id');
 if(!QUEST_ROLES.includes(quest.role))throw Error('Invalid quest role');
 if(!Array.isArray(quest.mechanics)||!quest.mechanics.length||!quest.mechanics.every(m=>QUEST_MECHANICS.includes(m)))throw Error('Invalid quest mechanics');
 if(typeof quest.worldId!=='string'||!quest.worldId||!Array.isArray(quest.stages)||!quest.stages.length)throw Error('Invalid quest definition');
 // Hard owner invariant: physical franchise homage sites live in their real star systems, NEVER as main campaign planets.
 if(quest.role==='main'&&(quest.homageSite===true||reservedSite(quest.worldId)))throw Error('Physical homage site cannot be assigned to main campaign quest');
 if(!['uscm_req','civil_credits','unlock'].includes(quest.rewardCurrency)||!Number.isSafeInteger(quest.rewardAmount)||quest.rewardAmount<0)throw Error('Invalid quest reward');
 const record={
  id:quest.id,
  title:quest.title||quest.id,
  role:quest.role,
  mechanics:[...new Set(quest.mechanics)],
  worldId:quest.worldId,
  homageSite:Boolean(quest.homageSite),
  stages:quest.stages.map(s=>({id:s.id,done:false})),
  rewardCurrency:quest.rewardCurrency,
  rewardAmount:quest.rewardAmount,
  status:'active'
 };
 return {...ledger,quests:{...ledger.quests,[record.id]:record}};
}

export function advanceQuestStage(ledger,questId,stageId){
 const q=ledger.quests[questId];
 if(!q||q.status!=='active')throw Error('Quest not active');
 const idx=q.stages.findIndex(s=>s.id===stageId&&!s.done);
 if(idx===-1)throw Error('Invalid stage transition');
 const stages=q.stages.map((s,i)=>i===idx?{...s,done:true}:s);
 const allDone=stages.every(s=>s.done);
 return {...ledger,quests:{...ledger.quests,[questId]:{...q,stages,status:allDone?'ready_to_settle':'active'}}};
}

export function settleQuest(ledger,questId){
 const q=ledger.quests[questId];
 if(!q||q.status!=='ready_to_settle'||ledger.settledIds.includes(questId))throw Error('Quest cannot be settled');
 const uscmRequisitions=ledger.uscmRequisitions+(q.rewardCurrency==='uscm_req'?q.rewardAmount:0);
 const civilCredits=ledger.civilCredits+(q.rewardCurrency==='civil_credits'?q.rewardAmount:0);
 return {
  ...ledger,
  uscmRequisitions,
  civilCredits,
  settledIds:[...ledger.settledIds,questId],
  quests:{...ledger.quests,[questId]:{...q,status:'completed'}}
 };
}

export function pushDynamicIncident(ledger,{id,triggerZone,kind,expiresTick}){
 if(typeof id!=='string'||!id||typeof triggerZone!=='string'||!triggerZone||typeof kind!=='string'||!kind||!Number.isSafeInteger(expiresTick)||expiresTick<0)throw Error('Invalid dynamic incident');
 if(ledger.incidents.some(i=>i.id===id))throw Error('Duplicate dynamic incident');
 return {...ledger,incidents:[...ledger.incidents,{id,triggerZone,kind,expiresTick,resolved:false}]};
}

export function pruneExpiredIncidents(ledger,currentTick){
 if(!Number.isSafeInteger(currentTick)||currentTick<0)throw Error('Invalid tick');
 return {...ledger,incidents:ledger.incidents.filter(i=>!i.resolved&&i.expiresTick>currentTick)};
}

// Deterministic 4-phase dynamic distress mission loop (V172):
// 1. distress_signal -> 2. orbital_descent -> 3. complex_exploration -> 4. pressured_extraction -> extracted
const DISTRESS_WORLDS=Object.freeze(['OR-11','OR-14','OR-22','OR-29','OR-36','OR-41']);
const DISTRESS_HAZARDS=Object.freeze(['clear','acid_rain','emp_storm']);
const DISTRESS_THREATS=Object.freeze([
 {kind:'stalker',label:'Xénomorphe Traqueur (conduits)'},
 {kind:'swarm',label:'Essaim classique intelligent'},
 {kind:'working_joe',label:'Synthétiques défaillants Seegson'},
 {kind:'wy_mercenary',label:'Mercenaires corporatifs rivaux'},
 {kind:'mixed_crisis',label:'Synthétiques + Traqueur isolé'}
]);
const DISTRESS_OBJECTIVES=Object.freeze([
 {id:'recover-blackbox',mechanic:'fetch_delivery',label:'Récupérer la boîte noire coloniale'},
 {id:'restore-reactor',mechanic:'diegetic_puzzle',label:'Rétablir les circuits d\'urgence'},
 {id:'escort-survivor',mechanic:'escort_protect',label:'Escorter le survivant jusqu\'au sas'},
 {id:'trace-breach',mechanic:'investigate_track',label:'Enquêter sur l\'origine de la brèche'},
 {id:'bypass-security',mechanic:'stealth_infiltrate',label:'Infiltrer le secteur sans alerter'},
 {id:'secure-sector',mechanic:'clear_secure',label:'Sécuriser le secteur et relayer la levée de quarantaine'}
]);

function hashSeed(seed){
 let h=2166136261^seed;
 h=Math.imul(h,16777619)>>>0;
 return ()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};
}

export function generateDistressMission(seed,{worldId=null,mechanic=null,weather=null}={}){
 if(!Number.isSafeInteger(seed))throw Error('Invalid distress seed');
 const r=hashSeed(seed);
 const chosenWorld=worldId??DISTRESS_WORLDS[Math.floor(r()*DISTRESS_WORLDS.length)];
 const weatherRoll=DISTRESS_HAZARDS[Math.floor(r()*DISTRESS_HAZARDS.length)];
 const hazard=weather??weatherRoll;
 if(!DISTRESS_HAZARDS.includes(hazard))throw Error('Invalid distress weather');
 const threat=DISTRESS_THREATS[Math.floor(r()*DISTRESS_THREATS.length)];
 const chosen=DISTRESS_OBJECTIVES[Math.floor(r()*DISTRESS_OBJECTIVES.length)];
 const obj=mechanic===null?chosen:DISTRESS_OBJECTIVES.find(o=>o.mechanic===mechanic);
 if(!obj)throw Error('Invalid distress mechanic');
 return {
  id:'distress-'+seed+'-'+chosenWorld.toLowerCase(),
  seed,
  worldId:chosenWorld,
  homageSite:false,
  phase:'distress_signal',
  hazard,
  threat:threat.kind,
  threatLabel:threat.label,
  objective:{...obj,completed:false},
  dropshipReady:false,
  extractionTimerSec:90,
  pressureLevel:0.15,
  emergencyAbort:false
 };
}

export function advanceDistressPhase(mission,action={}){
 if(!mission||!DISTRESS_PHASES.includes(mission.phase))throw Error('Invalid distress mission');
 if(mission.phase==='distress_signal'){
  if(!action.accepted)throw Error('Distress signal must be accepted before descent');
  return {...mission,phase:'orbital_descent',dropshipReady:true,pressureLevel:0.25};
 }
 if(mission.phase==='orbital_descent'){
  if(!action.landed)throw Error('Dropship landing confirmation required');
  return {...mission,phase:'complex_exploration',pressureLevel:0.45};
 }
 if(mission.phase==='complex_exploration'){
  const completed=Boolean(action.objectiveCompleted);
  const emergencyAbort=Boolean(action.emergencyAbort);
  if(!completed&&!emergencyAbort)throw Error('Complete objective or trigger emergency abort before extraction');
  return {
   ...mission,
   phase:'pressured_extraction',
   objective:{...mission.objective,completed:mission.objective.completed||completed},
   emergencyAbort,
   pressureLevel:0.85,
   extractionTimerSec:mission.hazard==='emp_storm'?110:90
  };
 }
 if(mission.phase==='pressured_extraction'){
  const elapsed=action.elapsedSec??0;
  if(!Number.isFinite(elapsed)||elapsed<0)throw Error('Invalid extraction elapsed time');
  if(elapsed>mission.extractionTimerSec)throw Error('Extraction window missed');
  if(!action.boardedDropship)throw Error('Dropship boarding required');
  return {...mission,phase:'extracted',pressureLevel:0.1,extractionTimerSec:Math.max(0,mission.extractionTimerSec-elapsed)};
 }
 throw Error('Distress mission already extracted');
}
