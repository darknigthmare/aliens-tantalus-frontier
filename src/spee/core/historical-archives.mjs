// Isolated Era-Locked Historical Archives (V146/V158/V184) enforcing CanonLockRule.
// Hard rules: archiveIsolated=true, mainCampaignAllowed=false, avpAllowed=false, zero save mixing with Marche d'Ophir or 2D Tantalus.
import {createAdaptiveXenomorph,stepAdaptiveXenomorph} from './xeno-ai.mjs';

export const HISTORICAL_ARCHIVES_META=Object.freeze({
 'archive-nostromo':Object.freeze({
  archiveId:'archive-nostromo',
  title:'Archive Historique 2122 — USCSS Nostromo (Zeta² Reticuli)',
  eraLock:'2122_ALIEN',
  year:2122,
  canonLockRule:'NO_USCM_NO_PULSE_RIFLE_SINGLE_STALKER',
  allowedLoadout:Object.freeze(['incinerator_improvised','motion_tracker_prototype','cattle_prod']),
  forbiddenLoadout:Object.freeze(['m41a_pulse_rifle','m56_smartgun','ua571c_sentry_gun','yautja_tech']),
  archiveIsolated:true,
  mainCampaignAllowed:false,
  avpAllowed:false
 }),
 'archive-sulaco':Object.freeze({
  archiveId:'archive-sulaco',
  title:'Archive Historique 2179 — USS Sulaco & Baie Hangar (LV-426)',
  eraLock:'2179_ALIENS',
  year:2179,
  canonLockRule:'USCM_2179_LOADOUT_QUEEN_AIRLOCK',
  allowedLoadout:Object.freeze(['m41a_pulse_rifle','m56_smartgun','ua571c_sentry_gun','p5000_power_loader']),
  forbiddenLoadout:Object.freeze(['auton_2381','yautja_tech']),
  archiveIsolated:true,
  mainCampaignAllowed:false,
  avpAllowed:false
 }),
 'archive-otago':Object.freeze({
  archiveId:'archive-otago',
  title:'Archive Historique 2198 — USS Otago & Lethe / Dead Hills',
  eraLock:'2198_DARK_DESCENT',
  year:2198,
  canonLockRule:'SQUAD_STRESS_CERBERUS_PROTOCOL',
  allowedLoadout:Object.freeze(['m41a_pulse_rifle','m577_apc','ua571c_sentry_gun','welder_torch']),
  forbiddenLoadout:Object.freeze(['auton_2381','yautja_tech']),
  archiveIsolated:true,
  mainCampaignAllowed:false,
  avpAllowed:false
 })
});

export function assertArchiveCanonLoadout(archiveId,itemId){
 const meta=HISTORICAL_ARCHIVES_META[archiveId];
 if(!meta)throw Error('Unknown historical archive: '+archiveId);
 if(meta.forbiddenLoadout.includes(itemId))return {allowed:false,reason:'canon_lock_forbidden_era_item',eraLock:meta.eraLock};
 if(!meta.allowedLoadout.includes(itemId))return {allowed:false,reason:'not_in_archive_loadout',eraLock:meta.eraLock};
 return {allowed:true,eraLock:meta.eraLock};
}

export function createNostromoArchiveSession(checkpoint=null){
 const meta=HISTORICAL_ARCHIVES_META['archive-nostromo'];
 let deck='bridge_muthur';
 let specialOrder937Read=false;
 let selfDestructArmed=false;
 let countdownSec=600;
 let narcissusUndocked=false;
 let stalker=createAdaptiveXenomorph('big-chap-2122',{caste:'drone',tier:'stalker'});
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.archiveId!=='archive-nostromo')throw Error('Invalid Nostromo archive checkpoint');
  deck=checkpoint.deck??deck;specialOrder937Read=Boolean(checkpoint.specialOrder937Read);
  selfDestructArmed=Boolean(checkpoint.selfDestructArmed);countdownSec=checkpoint.countdownSec??600;
  narcissusUndocked=Boolean(checkpoint.narcissusUndocked);
  if(checkpoint.stalker)stalker=structuredClone(checkpoint.stalker);
 }
 return {
  meta,
  get state(){return {archiveId:meta.archiveId,deck,specialOrder937Read,selfDestructArmed,countdownSec,narcissusUndocked,stalker:structuredClone(stalker),completed:narcissusUndocked};},
  equipItem(itemId){return assertArchiveCanonLoadout(meta.archiveId,itemId);},
  queryMuthur937(){
   deck='bridge_muthur';specialOrder937Read=true;
   return {ok:true,note:'MU/TH/UR 6000 — Ordre spécial 937 : priorité organisme, équipage sacrifiable.'};
  },
  armSelfDestruct(){
   if(!specialOrder937Read)return {ok:false,reason:'read_muthur_first'};
   deck='cooling_core';selfDestructArmed=true;countdownSec=420;
   stalker=stepAdaptiveXenomorph(stalker,0.5,{audibleTarget:[0,0,0],ventAvailable:true});
   return {ok:true,countdownSec,stalkerMode:stalker.mode};
  },
  launchNarcissus(){
   if(!selfDestructArmed)return {ok:false,reason:'self_destruct_not_armed'};
   deck='narcissus_shuttle';narcissusUndocked=true;countdownSec=45;
   return {ok:true,note:'Navette Narcissus désarrimée — USCSS Nostromo détruit (Archive 2122 close).'};
  },
  checkpoint(){return {version:1,archiveId:meta.archiveId,deck,specialOrder937Read,selfDestructArmed,countdownSec,narcissusUndocked,stalker:structuredClone(stalker)};}
 };
}

export function createSulacoArchiveSession(checkpoint=null){
 const meta=HISTORICAL_ARCHIVES_META['archive-sulaco'];
 let bay='hangar_drop';
 let powerLoaderEquipped=false;
 let queenPinned=false;
 let airlockFlushed=false;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.archiveId!=='archive-sulaco')throw Error('Invalid Sulaco archive checkpoint');
  bay=checkpoint.bay??bay;powerLoaderEquipped=Boolean(checkpoint.powerLoaderEquipped);
  queenPinned=Boolean(checkpoint.queenPinned);airlockFlushed=Boolean(checkpoint.airlockFlushed);
 }
 return {
  meta,
  get state(){return {archiveId:meta.archiveId,bay,powerLoaderEquipped,queenPinned,airlockFlushed,completed:airlockFlushed};},
  equipItem(itemId){return assertArchiveCanonLoadout(meta.archiveId,itemId);},
  boardPowerLoader(){
   bay='loading_bay';powerLoaderEquipped=true;
   return {ok:true,note:'Exosquelette Caterpillar P-5000 verrouillé en baie cargo.'};
  },
  grappleQueen(){
   if(!powerLoaderEquipped)return {ok:false,reason:'power_loader_required'};
   bay='airlock_pit';queenPinned=true;
   return {ok:true,note:'Matriarche XX121 repoussée dans la fosse du sas principal.'};
  },
  flushMainAirlock(){
   if(!queenPinned)return {ok:false,reason:'queen_not_pinned'};
   airlockFlushed=true;bay='airlock_sealed';
   return {ok:true,note:'Sas dépressurisé — Reine expulsée en orbite LV-426 (Archive 2179 close).'};
  },
  checkpoint(){return {version:1,archiveId:meta.archiveId,bay,powerLoaderEquipped,queenPinned,airlockFlushed};}
 };
}

export function createOtagoArchiveSession(checkpoint=null){
 const meta=HISTORICAL_ARCHIVES_META['archive-otago'];
 let sector='otago_crash_perimeter';
 let squadStressPct=28;
 let deadHillsEvacuated=false;
 let cerberusOverridden=false;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||checkpoint.archiveId!=='archive-otago')throw Error('Invalid Otago archive checkpoint');
  sector=checkpoint.sector??sector;squadStressPct=checkpoint.squadStressPct??28;
  deadHillsEvacuated=Boolean(checkpoint.deadHillsEvacuated);cerberusOverridden=Boolean(checkpoint.cerberusOverridden);
 }
 return {
  meta,
  get state(){return {archiveId:meta.archiveId,sector,squadStressPct,deadHillsEvacuated,cerberusOverridden,completed:deadHillsEvacuated&&cerberusOverridden};},
  equipItem(itemId){return assertArchiveCanonLoadout(meta.archiveId,itemId);},
  weldShelterRest(){
   squadStressPct=Math.max(0,squadStressPct-20);
   return {ok:true,squadStressPct,note:'Abri soudé : stress escouade stabilisé.'};
  },
  evacuateDeadHills(){
   sector='dead_hills_mines';squadStressPct=Math.min(100,squadStressPct+18);deadHillsEvacuated=true;
   return {ok:true,squadStressPct,note:'Survivants Dead Hills embarqués dans le M577 ARC.'};
  },
  overrideCerberusSatellite(){
   if(!deadHillsEvacuated)return {ok:false,reason:'evacuate_dead_hills_first'};
   sector='orbital_uplink';cerberusOverridden=true;
   return {ok:true,note:'Réseau satellite Cerberus neutralisé — sortie orbitale Otago ouverte (Archive 2198 close).'};
  },
  checkpoint(){return {version:1,archiveId:meta.archiveId,sector,squadStressPct,deadHillsEvacuated,cerberusOverridden};}
 };
}
