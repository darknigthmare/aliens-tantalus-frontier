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

export const EXPEDITION_HAZARDS=Object.freeze([
 'clear','acid_rain','emp_storm','cryo_squall','zero_g_vacuum','abyssal_pressure'
]);

const BIOME_PALETTES=Object.freeze({
 clear:{bg:0x0b141a,hemi:0x88b4cc,lamp:0xeef7ff,floor:0x36424a},
 acid_rain:{bg:0x0f1d12,hemi:0x88cc77,lamp:0xa8ff66,floor:0x2d3c2e},
 emp_storm:{bg:0x091324,hemi:0x77aaff,lamp:0x66ccff,floor:0x2d384c},
 cryo_squall:{bg:0x0d1b26,hemi:0xb8e0ff,lamp:0xd8f4ff,floor:0x4a5d6c},
 zero_g_vacuum:{bg:0x050910,hemi:0x778ca6,lamp:0xff6644,floor:0x2a313a},
 abyssal_pressure:{bg:0x04131c,hemi:0x4ca2be,lamp:0x44ddff,floor:0x1f3640}
});

export const EXPEDITION_3D_PROFILES_21=Object.freeze({
 E01:{hazard:'clear',hazardIntensity:0.0,glbs:['vesta6-crt-console','ud4l-cheyenne-hull','m41a-pulse-rifle'],countermeasure:'calibration_circuits'},
 E02:{hazard:'emp_storm',hazardIntensity:0.65,glbs:['engineer-juggernaut-urn','m314-motion-tracker','hh-bulkhead-5m'],countermeasure:'faraday_shield'},
 E03:{hazard:'acid_rain',hazardIntensity:0.75,glbs:['m577-apc-hull','uscm-cargo-crate','m314-motion-tracker'],countermeasure:'apc_hull_shelter'},
 E04:{hazard:'abyssal_pressure',hazardIntensity:0.55,glbs:['uscm-cargo-crate','m314-motion-tracker','arc-welder-torch'],countermeasure:'pressure_equalizer'},
 E05:{hazard:'acid_rain',hazardIntensity:0.6,glbs:['medpod-720i','ovomorph-egg','uscm-airlock-door'],countermeasure:'bio_containment_seal'},
 E06:{hazard:'zero_g_vacuum',hazardIntensity:0.85,glbs:['uscm-airlock-door','uscm-cargo-crate','arc-welder-torch'],countermeasure:'mag_boots_tether'},
 E07:{hazard:'clear',hazardIntensity:0.15,glbs:['vesta6-crt-console','uscm-cryotube','medpod-720i'],countermeasure:'shift_rotation'},
 E08:{hazard:'zero_g_vacuum',hazardIntensity:0.8,glbs:['uss-sulaco-conestoga','uscm-cryotube','uscm-airlock-door'],countermeasure:'bus_power_restore'},
 E09:{hazard:'acid_rain',hazardIntensity:0.5,glbs:['hh-bulkhead-5m','atmospheric-processor','p5000-power-loader'],countermeasure:'p1_dome_pressurize'},
 E10:{hazard:'emp_storm',hazardIntensity:0.7,glbs:['working-joe-frame','seegson-rewire-panel','muthur-interface-core'],countermeasure:'rewire_bus_isolate'},
 E11:{hazard:'cryo_squall',hazardIntensity:0.65,glbs:['ud4l-cheyenne-hull','m314-motion-tracker','vesta6-crt-console'],countermeasure:'thermal_suit_heater'},
 E12:{hazard:'emp_storm',hazardIntensity:0.5,glbs:['vesta6-crt-console','m577-apc-hull','ua571c-sentry-gun'],countermeasure:'escort_ecm_relay'},
 E13:{hazard:'clear',hazardIntensity:0.3,glbs:['sevastopol-airlock','arc-welder-torch','m314-motion-tracker'],countermeasure:'silent_bulkhead_weld'},
 E14:{hazard:'acid_rain',hazardIntensity:0.7,glbs:['medpod-720i','uscm-airlock-door','m240-incinerator'],countermeasure:'quarantine_decon'},
 E15:{hazard:'abyssal_pressure',hazardIntensity:0.9,glbs:['engineer-juggernaut-urn','uscm-airlock-door','arc-welder-torch'],countermeasure:'abyssal_rig_ballast'},
 E16:{hazard:'cryo_squall',hazardIntensity:0.9,glbs:['uscm-cargo-crate','arc-welder-torch','m314-motion-tracker'],countermeasure:'eva_thermal_patch'},
 E17:{hazard:'emp_storm',hazardIntensity:0.75,glbs:['muthur-interface-core','seegson-rewire-panel','uscm-airlock-door'],countermeasure:'vault_tape_decrypt'},
 E18:{hazard:'emp_storm',hazardIntensity:0.85,glbs:['ud4l-cheyenne-hull','atmospheric-processor','vesta6-crt-console'],countermeasure:'sky_anchor_stabilize'},
 E19:{hazard:'cryo_squall',hazardIntensity:0.6,glbs:['engineer-juggernaut-urn','uscm-cargo-crate','m314-motion-tracker'],countermeasure:'cavern_thermal_beacon'},
 E20:{hazard:'zero_g_vacuum',hazardIntensity:0.75,glbs:['uss-otago-hull','p5000-power-loader','uscm-cargo-crate'],countermeasure:'drydock_mag_tether'},
 E21:{hazard:'zero_g_vacuum',hazardIntensity:0.95,glbs:['narcissus-shuttle','uscm-cryotube','uscm-airlock-door'],countermeasure:'eva_life_support_link'}
});

export function getExpedition3dProfile(id){
 const base=EXPEDITION_3D_PROFILES_21[id];
 if(!base)throw Error('Unknown expedition 3D profile: '+id);
 return Object.freeze({...base,theme:BIOME_PALETTES[base.hazard]});
}

export function validateExpeditionsCatalog(){
 if(USCM_EXPEDITIONS_21.length!==21)throw Error('Expected 21 USCM expeditions');
 const ids=new Set();
 const roles=new Set(),mechs=new Set(),hazards=new Set();
 for(const e of USCM_EXPEDITIONS_21){
  if(ids.has(e.id))throw Error('Duplicate expedition id: '+e.id);
  ids.add(e.id);
  if(!QUEST_ROLES.includes(e.role))throw Error('Invalid expedition role: '+e.role);
  if(e.homageSite!==false||!e.worldId.startsWith('OR-'))throw Error('Expedition must target original frontier world: '+e.id);
  const prof=EXPEDITION_3D_PROFILES_21[e.id];
  if(!prof||!EXPEDITION_HAZARDS.includes(prof.hazard)||!Array.isArray(prof.glbs)||prof.glbs.length<3)throw Error('Invalid 3D profile for expedition: '+e.id);
  hazards.add(prof.hazard);
  roles.add(e.role);
  for(const m of e.mechanics){
   if(!QUEST_MECHANICS.includes(m))throw Error('Invalid mechanic: '+m);
   mechs.add(m);
  }
 }
 return {ok:true,count:ids.size,rolesCovered:[...roles].sort(),mechanicsCovered:[...mechs].sort(),hazardsCovered:[...hazards].sort()};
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
  profiles3d:EXPEDITION_3D_PROFILES_21,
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
   const prof=getExpedition3dProfile(exp.id);
   activeRun={
    id:exp.id,title:exp.title,worldId:exp.worldId,role:exp.role,seed,
    hazard:prof.hazard,hazardIntensity:prof.hazardIntensity,countermeasure:prof.countermeasure,
    hazardMitigated:prof.hazard==='clear',suitIntegrityPct:100,
    glbs:[...prof.glbs],completedStages:[],status:'in_progress'
   };
   return {ok:true,run:structuredClone(activeRun)};
  },
  mitigateActiveHazard(){
   if(!activeRun)return {ok:false,reason:'no_active_expedition'};
   activeRun.hazardMitigated=true;
   return {ok:true,hazard:activeRun.hazard,countermeasure:activeRun.countermeasure,hazardMitigated:true};
  },
  stepHazardTick(dt=1){
   if(!activeRun)return {ok:false,reason:'no_active_expedition'};
   if(!Number.isFinite(dt)||dt<=0||dt>10)throw Error('Invalid hazard tick dt');
   const drain=activeRun.hazardMitigated?0:Math.round(activeRun.hazardIntensity*dt*4.5*10)/10;
   activeRun.suitIntegrityPct=Math.max(0,Math.round((activeRun.suitIntegrityPct-drain)*10)/10);
   return {ok:true,hazard:activeRun.hazard,drainApplied:drain,suitIntegrityPct:activeRun.suitIntegrityPct,hazardMitigated:activeRun.hazardMitigated};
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
    archivedRuns.push({id:exp.id,seed:activeRun.seed,hazard:activeRun.hazard,hazardMitigated:activeRun.hazardMitigated,firstCompletion});
    activeRun=null;
   }
   return {ok:true,stageId,settled,firstCompletion,completedCount:completedIds.length};
  },
  completeExpeditionNow(id,seed=2179){
   this.startExpedition(id,seed);
   const exp=findExp(id);
   this.mitigateActiveHazard();
   let last=null;
   for(const st of exp.stages)last=this.advanceExpeditionStage(st);
   return last;
  },
  checkpoint(){
   return {version:1,activeRun:activeRun?structuredClone(activeRun):null,completedIds:[...completedIds],unlockedRewards:[...unlockedRewards],archivedRuns:structuredClone(archivedRuns),uscmRequisitions,civilCredits};
  }
 };
}
