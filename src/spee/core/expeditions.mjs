// Executable 21 USCM Expeditions Catalog & Replayable Archive Session (V14/V168/V184).
// Covers all 4 narrative roles x 6 gameplay mechanics on original Marche d'Ophir worlds (homageSite: false, zero FOMO).
import {QUEST_ROLES,QUEST_MECHANICS} from './quests.mjs';

export const USCM_EXPEDITIONS_21=Object.freeze([
 {id:'E01',title:'Première affectation',role:'main',mechanics:['fetch_delivery','diegetic_puzzle','clear_secure'],worldId:'OR-11',stages:['inspect_hub','calibrate_circuits','qualify_ud4l'],rewardCurrency:'uscm_req',rewardAmount:120,uniqueUnlock:'badge_squad_m3'},
 {id:'E02',title:'Signal des Anciens',role:'major_side',mechanics:['investigate_track','diegetic_puzzle','stealth_infiltrate'],worldId:'OR-36',stages:['triangulate_beacon','scan_pups','decrypt_orrery'],rewardCurrency:'uscm_req',rewardAmount:220,uniqueUnlock:'dossier_xenoarchaeology'},
 {id:'E03',title:'Cartographes USCM',role:'contract_bounty',mechanics:['investigate_track','fetch_delivery'],worldId:'OR-17',stages:['m577_descent','three_mineral_surveys','storm_shelter_return'],rewardCurrency:'civil_credits',rewardAmount:280,uniqueUnlock:'sector_radar_chart'},
 {id:'E04',title:'Colosses de Pelagis',role:'dynamic_event',mechanics:['escort_protect','investigate_track'],worldId:'OR-29',stages:['approach_native_fauna','rescue_trapped_team','nonlethal_observe'],rewardCurrency:'civil_credits',rewardAmount:240,uniqueUnlock:'badge_conservation'},
 {id:'E05',title:'Exobiologie',role:'contract_bounty',mechanics:['fetch_delivery','investigate_track','diegetic_puzzle'],worldId:'OR-29',stages:['collect_samples','airlock_containment','lab_analysis'],rewardCurrency:'civil_credits',rewardAmount:300,uniqueUnlock:'lab_protocol_bio'},
 {id:'E06',title:'Cargo disparu',role:'contract_bounty',mechanics:['investigate_track','stealth_infiltrate','fetch_delivery'],worldId:'OR-14',stages:['track_transponder','board_derelict','recover_manifest'],rewardCurrency:'civil_credits',rewardAmount:320,uniqueUnlock:'salvage_license_beryl'},
 {id:'E07',title:'Cycle de service VESTA-6',role:'dynamic_event',mechanics:['fetch_delivery','escort_protect','diegetic_puzzle'],worldId:'OR-11',stages:['rotate_three_shifts','manage_stress','deck_debrief'],rewardCurrency:'uscm_req',rewardAmount:140,uniqueUnlock:'medal_endurance'},
 {id:'E08',title:'Croiseur perdu',role:'major_side',mechanics:['investigate_track','stealth_infiltrate','escort_protect','clear_secure'],worldId:'OR-27',stages:['board_silent_conestoga','restore_bus_power','evacuate_cryobay'],rewardCurrency:'uscm_req',rewardAmount:350,uniqueUnlock:'conestoga_blueprint'},
 {id:'E09',title:'Nouvelle colonie',role:'main',mechanics:['fetch_delivery','diegetic_puzzle','escort_protect'],worldId:'OR-41',stages:['claim_grid_parcel','build_p1_outpost','welcome_settlers'],rewardCurrency:'civil_credits',rewardAmount:450,uniqueUnlock:'pioneer_charter'},
 {id:'E10',title:'Synthétiques oubliés',role:'major_side',mechanics:['investigate_track','diegetic_puzzle','stealth_infiltrate'],worldId:'OR-22',stages:['inspect_seegson_bay','audit_ai_core','decide_synth_fate'],rewardCurrency:'uscm_req',rewardAmount:260,uniqueUnlock:'synth_diagnostic_module'},
 {id:'E11',title:'Mondes inconnus',role:'dynamic_event',mechanics:['investigate_track','fetch_delivery'],worldId:'OR-38',stages:['three_ftl_jumps','orbital_scan','surface_atlas_report'],rewardCurrency:'civil_credits',rewardAmount:310,uniqueUnlock:'title_frontier_scout'},
 {id:'E12',title:'Accord interstellaire',role:'major_side',mechanics:['escort_protect','investigate_track','stealth_infiltrate'],worldId:'OR-22',stages:['escort_envoys','disarm_sabotage','sign_border_treaty'],rewardCurrency:'civil_credits',rewardAmount:380,uniqueUnlock:'trade_tariff_waiver'},
 {id:'E13',title:'Secteur silencieux',role:'dynamic_event',mechanics:['stealth_infiltrate','diegetic_puzzle','investigate_track'],worldId:'OR-12',stages:['unarmed_stealth_entry','weld_bulkheads','evade_stalker_airlock'],rewardCurrency:'uscm_req',rewardAmount:290,uniqueUnlock:'archive_isolation_log'},
 {id:'E14',title:'Quarantaine',role:'contract_bounty',mechanics:['diegetic_puzzle','escort_protect','clear_secure'],worldId:'OR-27',stages:['lockdown_compartments','triage_civilians','decontaminate_wing'],rewardCurrency:'uscm_req',rewardAmount:310,uniqueUnlock:'cert_med_quarantine'},
 {id:'E15',title:'Profondeurs',role:'major_side',mechanics:['fetch_delivery','investigate_track','diegetic_puzzle'],worldId:'OR-29',stages:['abyssal_suit_dive','survey_flooded_ruin','pressure_ascent'],rewardCurrency:'civil_credits',rewardAmount:340,uniqueUnlock:'reinforced_abyssal_rig'},
 {id:'E16',title:'Équipement défaillant',role:'dynamic_event',mechanics:['diegetic_puzzle','fetch_delivery','stealth_infiltrate'],worldId:'OR-17',stages:['patch_eva_suit','cross_ice_squall','activate_distress_beacon'],rewardCurrency:'uscm_req',rewardAmount:210,uniqueUnlock:'field_survival_kit'},
 {id:'E17',title:'Archives perdues',role:'major_side',mechanics:['investigate_track','stealth_infiltrate','fetch_delivery'],worldId:'OR-31',stages:['enter_sealed_vault','recover_four_tapes','decrypt_historical_key'],rewardCurrency:'uscm_req',rewardAmount:280,uniqueUnlock:'historical_archive_key'},
 {id:'E18',title:'Géantes',role:'contract_bounty',mechanics:['diegetic_puzzle','escort_protect','fetch_delivery'],worldId:'OR-38',stages:['stabilize_sky_anchors','recover_flight_recorder','evacuate_platform'],rewardCurrency:'civil_credits',rewardAmount:360,uniqueUnlock:'extreme_atmo_wings'},
 {id:'E19',title:'Fossiles',role:'contract_bounty',mechanics:['investigate_track','fetch_delivery','diegetic_puzzle'],worldId:'OR-36',stages:['excavate_cavern','map_strata','archive_relic'],rewardCurrency:'civil_credits',rewardAmount:250,uniqueUnlock:'hub_display_fossil'},
 {id:'E20',title:'Chantier orbital',role:'main',mechanics:['fetch_delivery','diegetic_puzzle','escort_protect'],worldId:'OR-41',stages:['deliver_refined_alloys','assemble_drydock_truss','eva_inspection'],rewardCurrency:'uscm_req',rewardAmount:420,uniqueUnlock:'orbital_shipyard_bay'},
 {id:'E21',title:'Naufragés du vide',role:'dynamic_event',mechanics:['escort_protect','fetch_delivery','diegetic_puzzle'],worldId:'OR-14',stages:['eva_tether_link','stabilize_life_support','dock_salvaged_crew'],rewardCurrency:'uscm_req',rewardAmount:270,uniqueUnlock:'eva_rescue_brevet'}
].map(e=>Object.freeze({
 ...e,
 homageSite:false,
 mainCampaignAllowed:true,
 mechanics:Object.freeze([...e.mechanics]),
 stages:Object.freeze([...e.stages])
})));

export function validateExpeditionsCatalog(){
 if(USCM_EXPEDITIONS_21.length!==21)throw Error('Expected 21 USCM expeditions');
 const ids=new Set();
 const roles=new Set(),mechs=new Set();
 for(const e of USCM_EXPEDITIONS_21){
  if(ids.has(e.id))throw Error('Duplicate expedition id: '+e.id);
  ids.add(e.id);
  if(!QUEST_ROLES.includes(e.role))throw Error('Invalid expedition role: '+e.role);
  if(e.homageSite!==false||!e.worldId.startsWith('OR-'))throw Error('Expedition must target original frontier world: '+e.id);
  roles.add(e.role);
  for(const m of e.mechanics){
   if(!QUEST_MECHANICS.includes(m))throw Error('Invalid mechanic: '+m);
   mechs.add(m);
  }
 }
 return {ok:true,count:ids.size,rolesCovered:[...roles].sort(),mechanicsCovered:[...mechs].sort()};
}

export function createExpeditionBoardSession(checkpoint=null){
 validateExpeditionsCatalog();
 let activeRun=null;
 let completedIds=[];
 let unlockedRewards=[];
 let archivedRuns=[];
 let uscmRequisitions=0;
 let civilCredits=0;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||!Array.isArray(checkpoint.completedIds)||!Array.isArray(checkpoint.archivedRuns))throw Error('Invalid expedition board checkpoint');
  activeRun=checkpoint.activeRun?structuredClone(checkpoint.activeRun):null;
  completedIds=[...checkpoint.completedIds];
  unlockedRewards=[...(checkpoint.unlockedRewards??[])];
  archivedRuns=structuredClone(checkpoint.archivedRuns);
  uscmRequisitions=checkpoint.uscmRequisitions??0;
  civilCredits=checkpoint.civilCredits??0;
 }
 const findExp=id=>USCM_EXPEDITIONS_21.find(e=>e.id===id);
 return {
  catalog:USCM_EXPEDITIONS_21,
  get state(){
   return {
    totalCatalog:USCM_EXPEDITIONS_21.length,
    activeRun:activeRun?structuredClone(activeRun):null,
    completedCount:completedIds.length,
    completedIds:[...completedIds],
    unlockedRewards:[...unlockedRewards],
    archivedRunCount:archivedRuns.length,
    uscmRequisitions,
    civilCredits
   };
  },
  startExpedition(id,seed=2179){
   const exp=findExp(id);
   if(!exp)throw Error('Unknown expedition: '+id);
   if(!Number.isSafeInteger(seed)||seed<0)throw Error('Invalid expedition seed');
   activeRun={id:exp.id,title:exp.title,worldId:exp.worldId,role:exp.role,seed,completedStages:[],status:'in_progress'};
   return {ok:true,run:structuredClone(activeRun)};
  },
  advanceExpeditionStage(stageId){
   if(!activeRun)return {ok:false,reason:'no_active_expedition'};
   const exp=findExp(activeRun.id);
   if(!exp.stages.includes(stageId))throw Error('Unknown expedition stage: '+stageId);
   if(!activeRun.completedStages.includes(stageId))activeRun.completedStages.push(stageId);
   let settled=false,firstCompletion=false;
   if(exp.stages.every(st=>activeRun.completedStages.includes(st))){
    settled=true;
    activeRun.status='completed';
    firstCompletion=!completedIds.includes(exp.id);
    if(firstCompletion){
     completedIds.push(exp.id);
     unlockedRewards.push(exp.uniqueUnlock);
     if(exp.rewardCurrency==='uscm_req')uscmRequisitions+=exp.rewardAmount;
     else civilCredits+=exp.rewardAmount;
    }
    archivedRuns.push({id:exp.id,seed:activeRun.seed,firstCompletion});
    activeRun=null;
   }
   return {ok:true,stageId,settled,firstCompletion,completedCount:completedIds.length};
  },
  completeExpeditionNow(id,seed=2179){
   this.startExpedition(id,seed);
   const exp=findExp(id);
   let last=null;
   for(const st of exp.stages)last=this.advanceExpeditionStage(st);
   return last;
  },
  checkpoint(){
   return {version:1,activeRun:activeRun?structuredClone(activeRun):null,completedIds:[...completedIds],unlockedRewards:[...unlockedRewards],archivedRuns:structuredClone(archivedRuns),uscmRequisitions,civilCredits};
  }
 };
}
