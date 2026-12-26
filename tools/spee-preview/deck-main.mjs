import * as T from 'three';
import {createDeckView,createSixSectorDeckView,createVesta6HubView} from '../../src/spee/rendering/deck-view.mjs';
import {createColonyBuilderView} from '../../src/spee/rendering/colony-builder-view.mjs';
import {
 createVehicleOpsView,createHomageSiteView,createZeroGView,createCampaignOphirView,
 createFrontierWarView,createTacticalEcologyView,createHistoricalArchiveView,createAvpSkirmishView,
 createGlbReviewStudioView,createExpeditionRunnerView,createDistressLoopView
} from '../../src/spee/rendering/special-views.mjs';
import {createDiegeticAudioSynth} from '../../src/spee/rendering/audio-synth.mjs';
import {createColonySession,createSilentColonySixSectorSession} from '../../src/spee/rendering/colony-session.mjs';
import {VESTA6_DECKS,createVesta6HubSession} from '../../src/spee/core/hub-vesta6.mjs';
import {createExtendedFranchiseHomageAtlas} from '../../src/spee/core/galaxy.mjs';
import {generateDistressMission} from '../../src/spee/core/quests.mjs';
import {CITYBUILDER_STRUCTURES_V167,COLONY_KITS,createColonyGrid,placeColonyStructure,colonyResourceBudget,getStructureProfile} from '../../src/spee/core/citybuilder-catalog.mjs';
import {createVehicleOpsSession} from '../../src/spee/core/vehicle-ops.mjs';
import {
 createHadleysHopeHomageSession,createSevastopolMedHomageSession,SEVASTOPOL_REWIRABLE,
 createFiorina161HomageSession,createLv223HomageSession,createPlanet4HomageSession,createUsmAurigaHomageSession,
 createRenaissanceStationHomageSession,createLetheHomageSession
} from '../../src/spee/core/homage-sites.mjs';
import {createZeroGCompartment} from '../../src/spee/core/zero-g-acid.mjs';
import {CANONICAL_ASSET_SPECS_V184,buildCanonicalGlbAsset,validateGlbBinary} from '../../src/spee/core/glb-builder.mjs';
import {createOphirCompleteCampaignSession} from '../../src/spee/core/campaign-ophir.mjs';
import {USCM_EXPEDITIONS_21,createExpeditionBoardSession} from '../../src/spee/core/expeditions.mjs';
import {createBioEcologySim} from '../../src/spee/core/bio-lifecycle.mjs';
import {createDualGameBridge} from '../../src/spee/core/bridge-2d-3d.mjs';
import {createFrontierWarSession} from '../../src/spee/core/frontier-war.mjs';
import {createTacticalEcologySession} from '../../src/spee/core/tactical-ecology.mjs';
import {createNostromoArchiveSession,createSulacoArchiveSession,createOtagoArchiveSession} from '../../src/spee/core/historical-archives.mjs';
import {createAvpOptInSession} from '../../src/spee/core/avp-optin.mjs';
import {createDynamicIncidentEngine} from '../../src/spee/core/dynamic-incidents.mjs';
import {createMedicalSurvivalSession} from '../../src/spee/core/medical-survival.mjs';
import {createColonyPopulationSession} from '../../src/spee/core/colony-population.mjs';
import {createDiegeticUiController,mapGamepadSnapshot} from '../../src/spee/core/diegetic-ui.mjs';
import {createUscmArsenalLoadout} from '../../src/spee/core/arsenal-1to1.mjs';
import {createSquad3dRuntime} from '../../src/spee/core/squad-3d-runtime.mjs';
import {createContinuousDistressLoop} from '../../src/spee/core/distress-loop.mjs';
import {SEEGSON_REWIRE_CIRCUITS,DEFAULT_INVESTIGATION_CLUES,createDiegeticTerminalSession} from '../../src/spee/core/diegetic-terminal.mjs';
import {createHuman1To1ReviewLedger} from '../../src/spee/core/review-ledger.mjs';

const params=new URLSearchParams(location.search);
const missionParam=params.get('mission'),modeParam=params.get('mode');
const canvas=document.querySelector('#view'),status=document.querySelector('#status'),aside=document.querySelector('aside');
const hud=document.querySelector('#mission-hud'),trackerEl=document.querySelector('#motion-tracker'),subtitlesEl=document.querySelector('#diegetic-subtitles');
const keys=new Set(),listeners=[];
let frame=0,activeView=null;
const synth=createDiegeticAudioSynth();
const uiCtrl=createDiegeticUiController();
function listen(target,type,fn,opts){target.addEventListener(type,fn,opts);listeners.push([target,type,fn,opts]);}
function cleanup(){cancelAnimationFrame(frame);for(const [t,k,f,o] of listeners)t.removeEventListener(k,f,o);activeView?.dispose?.();synth.dispose();}
function emitSubtitle(kind,opts){const r=uiCtrl.pushAudioSubtitle(kind,opts);if(subtitlesEl&&r.displayed)subtitlesEl.textContent=r.text;}
function pollGamepad(){
 const pads=typeof navigator!=='undefined'&&typeof navigator.getGamepads==='function'?navigator.getGamepads():[];
 return mapGamepadSnapshot(pads?.[0]??null);
}
const contrastBtn=document.querySelector('#btn-contrast');
if(contrastBtn)listen(contrastBtn,'click',()=>{const on=uiCtrl.setHighContrast(!uiCtrl.state.highContrast);document.body.classList.toggle('high-contrast',on);contrastBtn.textContent='Contraste élevé : '+(on?'ON':'OFF');});
const inputSel=document.querySelector('#select-input-profile');
if(inputSel)listen(inputSel,'change',e=>{uiCtrl.setInputProfile(e.target.value);emitSubtitle('m314_ping',{distanceM:9.5,sector:e.target.value.toUpperCase()});});
listen(canvas,'webglcontextlost',e=>{e.preventDefault();cleanup();status.textContent='Contexte GPU perdu : rechargez la page.';});
listen(window,'pagehide',cleanup,{once:true});

function addAudioToggle(container){
 const b=document.createElement('button');
 const refresh=()=>{b.textContent='Son diégétique 3D : '+(synth.enabled?'ON':'OFF');};
 refresh();container.append(b);
 listen(b,'click',()=>{synth.setEnabled(!synth.enabled);refresh();if(synth.enabled){synth.playDoorHydraulics(true);synth.playSpatialVentCreak([0,3,2],[0,1.6,0]);emitSubtitle('vent_scrape',{sector:'Pont'});}});
}

const HOMAGE_ROUTES=Object.freeze({
 'homage-hadley':{key:'uscm.spee.homage-hadley.checkpoint.v1',create:createHadleysHopeHomageSession,title:'Hommage physique 1:1 — Hadley\'s Hope (LV-426 / Zeta² Reticuli)'},
 'homage-sevastopol':{key:'uscm.spee.homage-sevastopol.checkpoint.v1',create:createSevastopolMedHomageSession,title:'Hommage physique 1:1 — Sevastopol San Cristobal (KG-348)'},
 'homage-fiorina':{key:'uscm.spee.homage-fiorina.checkpoint.v1',create:createFiorina161HomageSession,title:'Hommage physique 1:1 — Fiorina « Fury » 161 (Secteur Neroid)'},
 'homage-lv223':{key:'uscm.spee.homage-lv223.checkpoint.v1',create:createLv223HomageSession,title:'Hommage physique 1:1 — LV-223 Pyramide Ingénieurs (Zeta² Reticuli)'},
 'homage-planet4':{key:'uscm.spee.homage-planet4.checkpoint.v1',create:createPlanet4HomageSession,title:'Hommage physique 1:1 — Planet 4 Nécropole (Secteur Origae)'},
 'homage-auriga':{key:'uscm.spee.homage-auriga.checkpoint.v1',create:createUsmAurigaHomageSession,title:'Hommage physique 1:1 — USM Auriga (Orbite Sol / Verrou 2381)'},
 'homage-renaissance':{key:'uscm.spee.homage-renaissance.checkpoint.v1',create:createRenaissanceStationHomageSession,title:'Hommage physique 1:1 — Renaissance Station / Jackson\'s Star (LV-410)'},
 'homage-lethe':{key:'uscm.spee.homage-lethe.checkpoint.v1',create:createLetheHomageSession,title:'Hommage physique 1:1 — Lethe / LV-895 (Protocole Cerberus)'}
});

const ARCHIVE_ROUTES=Object.freeze({
 'archive-nostromo':{key:'uscm.spee.archive-nostromo.checkpoint.v1',create:createNostromoArchiveSession,forbiddenItem:'m41a_pulse_rifle'},
 'archive-sulaco':{key:'uscm.spee.archive-sulaco.checkpoint.v1',create:createSulacoArchiveSession,forbiddenItem:'yautja_tech'},
 'archive-otago':{key:'uscm.spee.archive-otago.checkpoint.v1',create:createOtagoArchiveSession,forbiddenItem:'auton_2381'}
});

try{
 // MODE 1: 4-Deck Modular Hub VESTA-6 + 7-System Homage Atlas + 30 Textured/LOD/Anim GLB 2.0 + V122 Medical + Read-Only 2D/3D Bridge
 if(missionParam==='hub-vesta6'){
  const saveKey='uscm.spee.hub-vesta6.checkpoint.v1';
  const medSaveKey='uscm.spee.medical-v122.checkpoint.v1';
  const arsSaveKey='uscm.spee.arsenal-1to1.checkpoint.v1';
  let hub=null,med=null,ars=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint Hub absent');hub=createVesta6HubSession(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
   try{const mraw=localStorage.getItem(medSaveKey);if(mraw)med=createMedicalSurvivalSession(JSON.parse(mraw));}catch{}
   try{const araw=localStorage.getItem(arsSaveKey);if(araw)ars=createUscmArsenalLoadout(JSON.parse(araw));}catch{}
  }
  hub??=createVesta6HubSession();
  med??=createMedicalSurvivalSession();
  ars??=createUscmArsenalLoadout();
  let distressSeed=2179,distress=generateDistressMission(distressSeed);
  const atlas=[...createExtendedFranchiseHomageAtlas(2179).values()];
  activeView=createVesta6HubView(T,canvas,hub);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='USCM Hub VESTA-6 — 4 Ponts, Arsenal 1:1, Médical V122 & Table Stellaire';
  const panel=document.createElement('section');aside.append(panel);
  addAudioToggle(panel);
  for(const d of VESTA6_DECKS){
   const b=document.createElement('button');b.textContent='Pont '+d;panel.append(b);
   listen(b,'click',()=>{const r=hub.travelToDeck(d,{useLadder:!hub.state.network.circuits['deck-d']});message='Pont '+r.deck+' ('+r.method+')';synth.playDoorHydraulics(true);});
  }
  const prepBtn=document.createElement('button');prepBtn.textContent='Préparer kit Armurerie (Pont C)';panel.append(prepBtn);
  listen(prepBtn,'click',()=>{if(hub.state.deck!=='C')hub.travelToDeck('C');const r=hub.interactStation('armory-m41a');ars.resupplyFromArmory({source:'vesta6_deck_c',requisitionsAvailable:200});message=r.ok?'Kit armurerie prêt pour drop UD-4L · M41A LED='+ars.state.m41aLed:'Échec : '+r.reason;});
  const evaBtn=document.createElement('button');evaBtn.textContent='Tester Interlock Sas EVA (Pont D)';panel.append(evaBtn);
  listen(evaBtn,'click',()=>{hub.requestPortal('eva-inner',true);hub.tick(1);const blk=hub.requestPortal('eva-outer',true);synth.setEvaVacuumMuffle(true);emitSubtitle('eva_vacuum');message='Interlock EVA vérifié : outer='+(blk.reason||'ok');});
  const medAcidBtn=document.createElement('button');medAcidBtn.textContent='Simuler brûlure acide (Jambe G)';panel.append(medAcidBtn);
  listen(medAcidBtn,'click',()=>{const r=med.applyZoneTrauma('left_leg','acid_burn',35);message='Trauma 6 zones : left_leg='+r.integrity+'% · Quarantaine='+r.quarantineStatus;});
  const medDeconBtn=document.createElement('button');medDeconBtn.textContent='Décontamination Sas Quarantaine';panel.append(medDeconBtn);
  listen(medDeconBtn,'click',()=>{med.runQuarantineAirlockDecontamination();const r=med.runQuarantineAirlockDecontamination();message='Quarantaine V122 : '+r.quarantineStatus+' (accès pont='+r.cleanDeckAccessAllowed+')';});
  const medPodBtn=document.createElement('button');medPodBtn.textContent='Triage MedPod 720i (Pont B)';panel.append(medPodBtn);
  listen(medPodBtn,'click',()=>{if(hub.state.deck!=='B')hub.travelToDeck('B');const r=med.runMedPodTriage();emitSubtitle('medpod_triage');message='MedPod 720i OK (#'+r.medpodUses+') · moveFactor='+r.state.penalties.moveFactor;});
  const nextSig=document.createElement('button');nextSig.textContent='Scanner signal détresse';panel.append(nextSig);
  listen(nextSig,'click',()=>{distressSeed+=17;distress=generateDistressMission(distressSeed);message='Nouveau signal : '+distress.id+' ('+distress.worldId+')';});
  const launchBtn=document.createElement('a');launchBtn.textContent='Accepter & Descente orbitale UD-4L';panel.append(launchBtn);
  const syncLaunch=()=>{launchBtn.href='./deck.html?mission=silent-colony-6&distress='+distress.seed;};
  syncLaunch();listen(nextSig,'click',syncLaunch);
  for(const [label,href] of [
   ['Fil rouge Marche d\'Ophir (Ch.1-12)','./deck.html?mission=campaign-ophir'],
   ['Expéditions USCM 3D (E01–E21)','./deck.html?mission=expedition-runner&exp=E04'],
   ['Studio Revue 1:1 (30 GLB × 4 angles)','./deck.html?mode=review-studio'],
   ['Guerre & Économie V105-V109','./deck.html?mission=frontier-war'],
   ['Écologie & Combat 3D','./deck.html?mission=tactical-ecology'],
   ['Opérations UD-4L / M577 / P-5000','./deck.html?mission=vehicle-ops'],
   ['Hommage LV-426','./deck.html?mission=homage-hadley'],
   ['Hommage Sevastopol','./deck.html?mission=homage-sevastopol'],
   ['Hommage Fiorina 161','./deck.html?mission=homage-fiorina'],
   ['Hommage LV-223','./deck.html?mission=homage-lv223'],
   ['Hommage Planet 4','./deck.html?mission=homage-planet4'],
   ['Hommage USM Auriga','./deck.html?mission=homage-auriga'],
   ['Hommage Renaissance (LV-410)','./deck.html?mission=homage-renaissance'],
   ['Hommage Lethe (LV-895)','./deck.html?mission=homage-lethe'],
   ['Archive 2122 Nostromo','./deck.html?mission=archive-nostromo'],
   ['Archive 2179 Sulaco','./deck.html?mission=archive-sulaco'],
   ['Archive 2198 Otago','./deck.html?mission=archive-otago'],
   ['AVP Opt-In (Escarmouche)','./deck.html?mission=avp-skirmish']
  ]){
   const a=document.createElement('a');a.textContent=label;a.href=href;panel.append(a);
  }
  const glbBtn=document.createElement('button');glbBtn.textContent='Générer & vérifier 30 actifs GLB 2.0';panel.append(glbBtn);
  listen(glbBtn,'click',()=>{
   const checks=Object.keys(CANONICAL_ASSET_SPECS_V184).map(id=>validateGlbBinary(buildCanonicalGlbAsset(id,{weathering:'acid_etch',lod:0,animation:id==='ua571c-sentry-gun'?'turret_sweep':null}).bytes));
   const lod2=validateGlbBinary(buildCanonicalGlbAsset('ud4l-cheyenne-hull',{lod:2}).bytes);
   const uvCount=checks.filter(c=>c.hasUv).length;
   const animOk=checks.some(c=>c.hasAnimation);
   message='GLB 2.0 OK ('+checks.length+', UV='+uvCount+'/30, LOD0-2+ANIM='+animOk+', LOD2='+lod2.triangles+'tri) : +'+activeView.glbAssetCount+' rendus 3D';
  });
  const bridgeBtn=document.createElement('button');bridgeBtn.textContent='Tester Pont 2D/3D (Read-Only)';panel.append(bridgeBtn);
  listen(bridgeBtn,'click',()=>{
   const bridge=createDualGameBridge(localStorage);
   const tx=bridge.commitCodexExchange({codexIds:['vesta6-hub','ophir-or41'],badges:['spee-v188']});
   message='Pont 2D/3D OK : committed='+tx.committed+' · 2D lus='+tx.inspection2d.detectedCount+' (readOnly)';
  });
  const saveBtn=document.createElement('button');saveBtn.textContent='Sauvegarder Hub';panel.append(saveBtn);
  listen(saveBtn,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(hub.checkpoint()));localStorage.setItem(medSaveKey,JSON.stringify(med.checkpoint()));localStorage.setItem(arsSaveKey,JSON.stringify(ars.checkpoint()));message='Checkpoint Hub + Médical V122 + Arsenal 1:1 enregistré';});
  const resLink=document.createElement('a');resLink.textContent='Reprendre Hub';resLink.href='./deck.html?mission=hub-vesta6&resume=1';panel.append(resLink);
  const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright']);
  listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;e.preventDefault();keys.add(k);});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let last=performance.now(),lastHud='';
  function hubLoop(now){
   const dt=Math.max(1/120,Math.min(.05,(now-last)/1000));last=now;
   const gp=pollGamepad();
   activeView.turn((Number(keys.has('arrowleft'))-Number(keys.has('arrowright'))+gp.turn)*dt*2);
   activeView.move(Number(keys.has('w')||keys.has('z')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))+gp.forward,Number(keys.has('d'))-Number(keys.has('a')||keys.has('q'))+gp.side,dt);
   activeView.render();
   const s=hub.state,ms=med.state,as=ars.state;
   status.textContent='HUB VESTA-6 · Pont '+s.deck+' · Éclairage '+s.lighting[s.deck]+(s.readyForDrop?' · PRÊT DROP':'')+' · Med='+ms.quarantineStatus;
   const key=JSON.stringify([s.deck,s.stationsVisited,s.readyForDrop,distress.id,ms.quarantineStatus,ms.medpodUses,ms.zones.left_leg.integrity,as.m41aLed,as.armoryResupplyCount,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Pont '+s.deck+' · Stations : '+s.stations.join(', ')+' · '+message;
    trackerEl.textContent='MÉDICAL V122 : Quarantaine='+ms.quarantineStatus+' · Cryo='+ms.hypersleepSicknessSec+'s · O2='+ms.evaOxygenPct+'% · BPM='+ms.heartRateBpm+' · JambeG='+ms.zones.left_leg.integrity+'%\nSIGNAL DÉTRESSE ['+distress.phase+'] : '+distress.worldId+' ('+distress.hazard+')\nLieux hommage physiques ('+atlas.length+' systèmes réels, hors fil rouge) :\n'+atlas.map(a=>'• '+a.starSystem+' ['+a.cell.join(',')+'] ('+a.eraRange.join('–')+')').join('\n');
    document.querySelector('#mission-equipment').textContent='ARSENAL 1:1 [M41A LED:'+as.m41aLed+'] · 30mm:'+as.grenades30mm+' · Fusées:'+as.flares+' · Poids '+as.weightKg+'/'+as.maxCarryKg+' kg ('+as.encumbranceTier+') · Kit Drop : '+(s.readyForDrop?'PRÊT':'En attente Pont C');
    document.querySelector('#mission-contact').textContent='Ascenseur : Pont '+s.elevatorDeck+' · Stations visitées : '+s.stationsVisited.length+' · Actifs GLB 3D : '+activeView.glbAssetCount;
   }
   frame=requestAnimationFrame(hubLoop);
  }
  frame=requestAnimationFrame(hubLoop);
 }
 // MODE 1B: Complete Marche d'Ophir Ch. 01-12 + 7/7 Crew Loyalty + 5/5 Faction Arcs + 12 Dynamic Incidents + 21 USCM Expeditions
 else if(missionParam==='campaign-ophir'){
  const saveKey='uscm.spee.campaign-ophir.checkpoint.v3';
  const expSaveKey='uscm.spee.expeditions.checkpoint.v1';
  const incSaveKey='uscm.spee.incidents.checkpoint.v1';
  let camp=null,expBoard=null,incidents=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint campagne absent');camp=createOphirCompleteCampaignSession(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
   try{const eraw=localStorage.getItem(expSaveKey);if(eraw)expBoard=createExpeditionBoardSession(JSON.parse(eraw));}catch{}
   try{const iraw=localStorage.getItem(incSaveKey);if(iraw)incidents=createDynamicIncidentEngine(JSON.parse(iraw));}catch{}
  }
  camp??=createOphirCompleteCampaignSession();
  expBoard??=createExpeditionBoardSession();
  incidents??=createDynamicIncidentEngine();
  const bio=createBioEcologySim('ophir-or12-hive',['S5-sublevel','S4-vents']);
  activeView=createCampaignOphirView(T,canvas,camp);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='Fil rouge — Marche d\'Ophir Ch. 01–12, 7 Loyautés, 5 Factions, 12 Incidents & 21 Exp.';
  const panel=document.createElement('section');aside.append(panel);
  const actions=[
   ['Boucler Ch. 01–08 (OR-11 -> OR-36)',()=>{
    const seq=[
     [1,'briefing_koury'],[1,'armory_prep'],[1,'ftl_hypersleep_jump'],
     [2,'read_s2_log'],[2,'s5_recon_contact'],[2,'tactical_choice',{choice:'rescue_survivors'}],[2,'extract_or12'],
     [3,'board_alcor_zerog'],[3,'airlock_power_puzzle'],[3,'recover_alcor_blackbox'],[3,'return_vesta6'],
     [4,'audit_seegson_sabotage'],[4,'extract_miners'],
     [5,'counter_emp_jamming'],[5,'restore_ftl_beacon'],
     [6,'seal_bio_wing'],[6,'purge_or_sample'],
     [7,'board_blockade_frigate'],[7,'seize_special_order'],
     [8,'breach_processor_core'],[8,'final_solstice_dilemma',{choice:'civilian_evac_then_purge'}]
    ];
    for(const [n,st,opts] of seq)camp.completeChapterStage(n,st,opts);
    message='Ch. 01–08 clos · Ch. 09 Solstice (OR-41) débloqué';
   }],
   ['Loyauté 7/7 (dont Deshmukh/Mensah/Morales)',()=>{
    for(const id of ['loyalty-lindholm','loyalty-zielinski','loyalty-marceau','loyalty-deshmukh','loyalty-mensah','loyalty-morales'])camp.completeLoyaltyArc(id);
    camp.completeLoyaltyArc('loyalty-alden3',{aldenChoice:'protect_crew'});
    message='7/7 arcs de loyauté équipage validés !';
   }],
   ['Boucler 5/5 Arcs Factions',()=>{
    for(const farc of camp.factionArcs)camp.completeFactionArc(farc.id,{stance:'cooperate'});
    message='5/5 arcs factions résolus (UA/WY/Seegson/UPP/Colons)';
   }],
   ['Résoudre Incident Dynamique hors-journal',()=>{
    const sp=incidents.spawnNextIncident({seed:2179+incidents.state.seenCount});
    if(sp.ok){const res=incidents.resolveActiveIncident('intervene');message='Incident résolu : '+res.record.kind+' -> '+res.record.persistentDeltaRef;}
    else message='Incidents : '+sp.reason;
   }],
   ['Boucler Ch. 09–12 & Épilogue (OR-41)',()=>{
    const seq=[
     [9,'survey_solstice_pad'],[9,'establish_p1_life_support'],[9,'secure_settler_drop'],
     [10,'audit_worker_charter'],[10,'arbitrate_wy_quotas',{choice:'colonist_rights'}],
     [11,'escort_o2_convoy'],[11,'reignite_ophir_relay'],
     [12,'coordinate_fleet_defense'],[12,'resolve_ophir_charter',{choice:'independent_charter'}]
    ];
    let last=null;
    for(const [n,st,opts] of seq)last=camp.completeChapterStage(n,st,opts);
    message='Campagne 12/12 close ! Fin : '+(last?.endingBranch??camp.state.endingBranch)+' · Carrière perpétuelle ouverte';
   }],
   ['Boucler Expéditions E01–E03 (4 rôles × 6 méc.)',()=>{
    expBoard.completeExpeditionNow('E01',2179);expBoard.completeExpeditionNow('E02',2180);expBoard.completeExpeditionNow('E03',2181);
    message='Expéditions E01–E03 archivées ('+expBoard.state.completedCount+'/21 · zéro FOMO)';
   }],
   ['Simuler cycle biologique XX121',()=>{const r=bio.stepLifecycle({hostKind:'human'});message='Cycle XX121 t='+r.tick+' · œufs='+r.summary.egg+' adultes='+r.summary.adult;}]
  ];
  for(const [label,fn] of actions){const b=document.createElement('button');b.textContent=label;panel.append(b);listen(b,'click',fn);}
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder Campagne';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(camp.checkpoint()));localStorage.setItem(expSaveKey,JSON.stringify(expBoard.checkpoint()));localStorage.setItem(incSaveKey,JSON.stringify(incidents.checkpoint()));message='Checkpoint Campagne v3 + Expéditions + Incidents enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre Campagne';rLink.href='./deck.html?mission=campaign-ophir&resume=1';panel.append(rLink);
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let lastHud='';
  function cLoop(){
   activeView.render();
   const s=camp.state,es=expBoard.state,is=incidents.state,bs=bio.state;
   status.textContent='CAMPAGNE OPHIR · Ch. '+s.activeChapter+'/12 ('+s.activeWorldId+') · Fin : '+s.endingBranch;
   const key=JSON.stringify([s,es,is.resolvedCount,bs.tick,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent=s.currentQuest.title+' · Réquisitions : '+s.uscmRequisitions+' · '+message;
    trackerEl.textContent='Chapitres terminés ('+s.completedChapters.length+'/12) · Loyauté équipage ('+s.loyalMembers.length+'/'+s.totalLoyaltyArcs+') · Factions ('+s.completedFactionArcs.length+'/'+s.totalFactionArcs+')\nIncidents hors-journal résolus : '+is.resolvedCount+'/'+is.totalArchetypes+' · Fin : '+s.endingBranch+(s.epilogue?' ('+s.epilogue.title+')':'')+'\nExpéditions USCM ('+es.completedCount+'/'+es.totalCatalog+') · Carrière perpétuelle : '+(s.perpetualCareerUnlocked?'OUVERTE':'verrouillée')+'\nÉcologie XX121 (t='+bs.tick+') : œufs='+bs.summary.egg+' adultes='+bs.summary.adult;
    document.querySelector('#mission-equipment').textContent='Scène 3D liée : '+s.activeSceneRoute+' (homageSite=false)';
    document.querySelector('#mission-contact').textContent='Crédits civils : '+s.civilCredits+' · Chapitres débloqués : '+s.unlockedChapters.length+'/12';
   }
   frame=requestAnimationFrame(cLoop);
  }
  frame=requestAnimationFrame(cLoop);
 }
 // MODE 1C: Interstellar Dynamic War, Fleets & Extended V105-V109 Multi-Colony Economy (OR-11..OR-36)
 else if(missionParam==='frontier-war'){
  const saveKey='uscm.spee.frontier-war.checkpoint.v1';
  let war=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint guerre absent');war=createFrontierWarSession(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
  }
  war??=createFrontierWarSession();
  activeView=createFrontierWarView(T,canvas,war);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='Guerre Interstellaire & Économie V105–V109 (OR-11..OR-36)';
  const panel=document.createElement('section');aside.append(panel);
  for(const [lbl,fn] of [
   ['Déclencher incursion Ruche (OR-17)',()=>{war.triggerCrisis('OR-17','hive_incursion',3);message='Alerte Ruche sur OR-17 (Cendres) !';}],
   ['Envoyer convoi O2 (OR-11 -> OR-17)',()=>{const r=war.launchSupplyConvoy('OR-11','OR-17',{oxygenUnits:40});message=r.ok?'Convoi '+r.convoy.id+' parti':'Refus : '+r.reason;}],
   ['Déployer USS VESTA-6 sur OR-17',()=>{const r=war.dispatchFleet('uss-vesta-6','OR-17');message=r.ok?'USS VESTA-6 sur OR-17 · Crise résolue='+r.crisisCleared:'Refus : '+r.reason;}],
   ['Cycle industriel (OR-17)',()=>{const r=war.runIndustryCycle('OR-17');message='Industrie OR-17 : minerai='+r.industry.ore+' alliage='+r.industry.alloy+' pièces='+r.industry.parts;}],
   ['Avancer terraformage (OR-36)',()=>{const r=war.advanceTerraforming('OR-36',18);message=r.ok?'Terraformage OR-36 : '+r.terraformingPct+'% (combinaison='+r.suitRequired+')':'Refus : '+r.reason;}],
   ['Expédier fret alliage (OR-17 -> OR-36)',()=>{const r=war.dispatchFreightRoute('OR-17','OR-36',{cargo:'alloy',units:10});message=r.ok?'Fret '+r.route.id+' (+'+r.route.netCredits+' cr)':'Refus : '+r.reason;}],
   ['Charte libre colonie (OR-12)',()=>{const r=war.setColonyJurisdiction('OR-12','independent_free');message='Juridiction OR-12 : '+r.jurisdiction+' (griefs='+r.grievanceIndex+')';}],
   ['Avancer théâtre (+2 cycles)',()=>{const s=war.stepTheater(2);message='Théâtre t='+s.tick+' · Crises actives='+s.activeCrisisCount;}]
  ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder Théâtre';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(war.checkpoint()));message='Checkpoint Guerre/Économie enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre Théâtre';rLink.href='./deck.html?mission=frontier-war&resume=1';panel.append(rLink);
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let lastHud='';
  function wLoop(){
   activeView.render();
   const s=war.state;
   status.textContent='GUERRE & ÉCONOMIE · t='+s.tick+' · Crises : '+s.activeCrisisCount+' · Résolues : '+s.resolvedCrises;
   const key=JSON.stringify([s,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Réquisitions : '+s.uscmRequisitions+' · Crédits civils : '+s.civilCredits+' · '+message;
    trackerEl.textContent=s.colonies.map(c=>`${c.worldId} [${c.jurisdiction}] : Séc ${c.security} | Mor ${c.morale} | O2 ${c.oxygenReserve} | TF ${c.terraformingPct}% | P:${c.industry.parts}${c.crisis?' [CRISE:'+c.crisis.kind+']':''}`).join('\n');
    document.querySelector('#mission-equipment').textContent='Flottes : '+s.fleets.map(f=>f.id+'@'+f.worldId+'('+f.fuel+'%)').join(' | ');
    document.querySelector('#mission-contact').textContent='Convois O2 : '+s.convoys.filter(cv=>cv.delivered).length+'/'+s.convoys.length+' · Fret livré : '+s.freightRoutes.filter(fr=>fr.delivered).length+'/'+s.freightRoutes.length;
   }
   frame=requestAnimationFrame(wLoop);
  }
  frame=requestAnimationFrame(wLoop);
 }
 // MODE 1D: 3D Tactical Ecology & Multi-Faction Combat + Real-Time 3D USCM Fireteam (4 Marines + ALDEN-3) (V176/V188/V190)
 else if(missionParam==='tactical-ecology'){
  const saveKey='uscm.spee.tactical-ecology.checkpoint.v1';
  const squadSaveKey='uscm.spee.squad-3d.checkpoint.v1';
  let eco=null,squad=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint écologie absent');eco=createTacticalEcologySession(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
   try{const rawSq=localStorage.getItem(squadSaveKey);if(rawSq)squad=createSquad3dRuntime(JSON.parse(rawSq));}
   catch(_e){}
  }
  eco??=createTacticalEcologySession();
  squad??=createSquad3dRuntime();
  activeView=createTacticalEcologyView(T,canvas,eco,()=>squad.state);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='Écologie & Combat 3D — Escouade 5 Marines, Traqueur Conduits, Arsenal 1:1 LED';
  const panel=document.createElement('section');aside.append(panel);
  addAudioToggle(panel);
  for(const [lbl,fn] of [
   ['Pluie acide',()=>{eco.setWeather('acid_rain',0.85);message='Pluie acide ACTIVE (corrosion combinaison hors abri)';}],
   ['Tempête EMP',()=>{eco.setWeather('emp_storm',0.85);squad.stepPressure(1.0,{threatLevel:0.65,empJammed:true});emitSubtitle('m314_jammed',{jammed:true});message='Tempête EMP : M314 brouillé + Working Joe étourdi';}],
   ['Émettre bip M314 (attire Traqueur)',()=>{const r=eco.emitPlayerNoise('m314_ping',[0,0,-5]);synth.playSpatialMotionPing(r.stalkerPos,[0,1.6,-5]);emitSubtitle('m314_ping',{distanceM:Math.hypot(r.stalkerPos[0],r.stalkerPos[2]+5),sector:r.stalkerSurface});message='Bip M314 entendu='+r.heard+' · Traqueur='+r.stalkerMode+' ('+r.stalkerSurface+')';}],
   ['Poser tourelle UA 571-C',()=>{const r=eco.deploySentryTurret();synth.playSpatialVentCreak(eco.state.stalkerPos,[0,1.6,-5]);emitSubtitle('vent_scrape',{sector:'Conduit plafond'});message='Tourelle posée · Traqueur : '+r.stalkerMode+' · Surface='+r.stalkerSurface+' · Conduit='+r.ventRerouted;}],
   ['Souder porte principale',()=>{const r=eco.weldMainDoor();synth.playWelderArc();emitSubtitle('welder_arc');message='Porte soudée ('+Math.round(r.integrity)+'%) · Surface='+r.stalkerSurface+' · Conduit='+r.ventRerouted;}],
   ['Rafale Lance-flammes M240',()=>{const r=eco.fireFlamethrowerBurst();synth.playFlamethrowerWhoosh();emitSubtitle('flamethrower');message='M240 : œufs brûlés='+r.burnedEggs+' · Traqueur='+r.stalkerMode+' ('+r.stalkerSurface+', exp.feu='+r.fireExposure+')';}],
   ['Tir M41A sur Working Joe',()=>{const r=eco.firePulseRifleAt('joe-unit-7',4);message='Working Joe HP='+r.hp+' · fluide='+r.fluidColor+' · M41A LED='+r.m41aLed;}],
   ['Lancer fusée éclairante (0 pile)',()=>{const r=eco.throwTacticalFlare();message=r.ok?'Fusée magnésium active ('+r.burnDurationSec+'s, 0% pile · restantes='+r.flaresRemaining+')':'Aucune fusée';}],
   ['Ravitailler Arsenal 1:1',()=>{const r=eco.resupplyArsenal(200);message=r.ok?'Ravitaillement Arsenal OK · M41A LED='+r.m41aLed:'Refus : '+r.reason;}],
   ['Ordre Escouade : Couvrir arrière',()=>{const r=squad.commandOrder('cover_rear');message='Escouade 3D : ordre='+r.activeOrder+' · formation='+r.formation+(r.callout?' · '+r.callout.text:'');}],
   ['Ordre Escouade : Souder sas',()=>{const r=squad.commandOrder('weld_airlock');message='Escouade 3D : ordre='+r.activeOrder+' · formation='+r.formation;}],
   ['Ordre Escouade : Tenir LZ',()=>{const r=squad.commandOrder('hold_lz');message='Escouade 3D : ordre='+r.activeOrder+' · formation='+r.formation;}],
   ['Stress Escouade (+1 cycle)',()=>{const st=squad.stepPressure(3.0,{threatLevel:0.95,darkness:true});message='Pression escouade : paniqués='+st.panickedCount+' · ALDEN-3 stress='+st.aldenStress;}],
   ['Ralliement Sgt. Lindholm',()=>{const r=squad.stabilizeSquadByLeader();message='Ralliement Lindholm : paniqués='+r.panickedCount+' · '+r.callout.text;}],
   ['Test Facehugger sur Working Joe',()=>{const r=eco.attemptFacehuggerParasitism('joe-unit-7');message='Parasitisme Joe : '+r.result+' (non-hôte synthétique)';}],
   ['Poche spores A0-3959X.91-15',()=>{const r=eco.triggerPathogenSporePocket();message='Pathogène '+r.lineage+' : spores='+r.sporeLevel+'% (isolé XX121)';}],
   ['Avancer combat (+1 cycle)',()=>{eco.stepCombat(0.5);message='Combat t='+eco.state.tick;}]
  ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder Écologie';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(eco.checkpoint()));localStorage.setItem(squadSaveKey,JSON.stringify(squad.checkpoint()));message='Checkpoint Écologie + Escouade 3D enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre Écologie';rLink.href='./deck.html?mission=tactical-ecology&resume=1';panel.append(rLink);
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let lastHud='';
  function eLoop(){
   activeView.render();
   const s=eco.state,sq=squad.state;
   status.textContent='ÉCOLOGIE 3D · Escouade '+sq.members.length+' ('+sq.activeOrder+') · Traqueur '+s.stalker.mode+' ['+s.stalkerSurface+'] · LED '+s.arsenal.m41aLed;
   const key=JSON.stringify([s,sq,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Lignées isolées (XX121 != A0-3959X.91-15) · Surface Traqueur='+s.stalkerSurface+' · Conduit='+s.ventRerouted+' · '+message;
    trackerEl.textContent='M314 (pile '+s.arsenal.m314BatteryPct+'%) : '+(s.tracker.jammed?'BROUILLÉ EMP':s.tracker.contacts.length+' contact(s) en mouvement')+' · EVA='+Math.round(s.gear.suitIntegrity)+'%\nEscouade 3D ('+sq.members.length+' · '+sq.formation+' · ordre='+sq.activeOrder+' · ALDEN-3 stress='+sq.aldenStress+') : '+sq.members.map(m=>m.id+'['+m.stressState+':'+Math.round(m.stress)+']').join(', ')+'\nTraqueur 3D pos=('+s.stalkerPos.map(v=>v.toFixed(1)).join(',')+') · Apprentissage main_hall : tourelles='+s.sectorLearning.main_hall.turretSightings+' feu='+s.sectorLearning.main_hall.fireExposure+' soudures='+s.sectorLearning.main_hall.weldBlocks+'\nXX121 (t='+s.bio.tick+') : œufs='+s.bio.summary.egg+' adultes='+s.bio.summary.adult+' · Pathogène spores='+s.pathogenVector.sporeLevel+'%\nHostiles : '+s.hostiles.map(h=>h.id+'['+h.mode+',HP:'+Math.round(h.hp)+','+h.fluidColor+']').join(' | ');
    document.querySelector('#mission-equipment').textContent='[M41A LED:'+s.arsenal.m41aLed+'] · M240 : '+Math.round(s.gear.flamethrowerFuel)+'% · Soudeuse : '+Math.round(s.gear.welderFuel)+'% · Fusées : '+s.arsenal.flares+' · Poids '+s.arsenal.weightKg+'/'+s.arsenal.maxCarryKg+' kg';
    document.querySelector('#mission-contact').textContent='Escouade 3D : '+sq.members.length+' actifs (paniqués='+sq.panickedCount+') · Parasitismes : '+s.parasitismLog.map(p=>p.result).join(', ');
   }
   frame=requestAnimationFrame(eLoop);
  }
  frame=requestAnimationFrame(eLoop);
 }
 // MODE 1E: Era-Locked 3D Historical Archives (Nostromo 2122, Sulaco 2179, Otago 2198 — CanonLockRule)
 else if(Object.hasOwn(ARCHIVE_ROUTES,missionParam)){
  const cfg=ARCHIVE_ROUTES[missionParam];
  const termKey=cfg.key+'.term';
  let arch=null,term=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(cfg.key);if(!raw)throw Error('Checkpoint archive absent');arch=cfg.create(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
   if(missionParam==='archive-nostromo'){
    try{const rawT=localStorage.getItem(termKey);if(rawT)term=createDiegeticTerminalSession({siteId:'nostromo-2122',powerBudget:2},JSON.parse(rawT));}
    catch(_e){}
   }
  }
  arch??=cfg.create();
  if(missionParam==='archive-nostromo')term??=createDiegeticTerminalSession({siteId:'nostromo-2122',powerBudget:2});
  activeView=createHistoricalArchiveView(T,canvas,arch);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent=arch.meta.title;
  const panel=document.createElement('section');aside.append(panel);
  const lockBtn=document.createElement('button');lockBtn.textContent='Tester verrou CanonLock ('+cfg.forbiddenItem+')';panel.append(lockBtn);
  listen(lockBtn,'click',()=>{const r=arch.equipItem(cfg.forbiddenItem);message='CanonLock '+r.eraLock+' : allowed='+r.allowed+' ('+r.reason+')';});
  if(missionParam==='archive-nostromo'){
   for(const [lbl,fn] of [
    ['Interroger MU/TH/UR (Ordre 937)',()=>{const tr=term.runMuthurCommand('QUERY SPECIAL ORDER 937');message=arch.queryMuthur937().note+' · CRT: '+tr.output;}],
    ['Inspecter 3 indices physiques',()=>{for(const cl of DEFAULT_INVESTIGATION_CLUES)term.inspectPhysicalClue(cl.id);message='Indices physiques scannés : '+term.state.cluesFound.length+'/'+term.state.totalClues+' (déduction prête)';}],
    ['MU/TH/UR : DUMP BIO TELEMETRY',()=>{message='CRT MU/TH/UR : '+term.runMuthurCommand('DUMP BIO TELEMETRY').output;}],
    ['MU/TH/UR : OVERRIDE QUARANTINE',()=>{const tr=term.runMuthurCommand('OVERRIDE QUARANTINE');message='CRT MU/TH/UR (unlocked='+tr.quarantineOverrideUnlocked+') : '+tr.output;}],
    ['Armer autodestruction Nostromo',()=>{const r=arch.armSelfDestruct();message=r.ok?'Autodestruction armée T-'+r.countdownSec+'s (Traqueur='+r.stalkerMode+')':'Refus : '+r.reason;}],
    ['Désarrimer navette Narcissus',()=>{const r=arch.launchNarcissus();message=r.ok?r.note:'Refus : '+r.reason;}]
   ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  }else if(missionParam==='archive-sulaco'){
   for(const [lbl,fn] of [
    ['Embarquer P-5000 Power Loader',()=>{message=arch.boardPowerLoader().note;}],
    ['Repousser Reine XX121 dans sas',()=>{const r=arch.grappleQueen();message=r.ok?r.note:'Refus : '+r.reason;}],
    ['Ouvrir sas spatial principal',()=>{const r=arch.flushMainAirlock();message=r.ok?r.note:'Refus : '+r.reason;}]
   ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  }else{
   for(const [lbl,fn] of [
    ['Souder abri repos escouade',()=>{message=arch.weldShelterRest().note;}],
    ['Évacuer mines Dead Hills',()=>{message=arch.evacuateDeadHills().note;}],
    ['Neutraliser Protocole Cerberus',()=>{const r=arch.overrideCerberusSatellite();message=r.ok?r.note:'Refus : '+r.reason;}]
   ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  }
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder Archive';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(cfg.key,JSON.stringify(arch.checkpoint()));if(term)localStorage.setItem(termKey,JSON.stringify(term.checkpoint()));message='Checkpoint Archive enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre Archive';rLink.href='./deck.html?mission='+missionParam+'&resume=1';panel.append(rLink);
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let lastHud='';
  function aLoop(){
   activeView.render();
   const s=arch.state,m=arch.meta,ts=term?.state??null;
   status.textContent='ARCHIVE ISOLÉE · '+m.eraLock+' · Terminé='+(s.completed?'OUI':'en cours')+(ts?' · CRT Indices '+ts.cluesFound.length+'/'+ts.totalClues:'');
   const key=JSON.stringify([s,ts,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Verrou : '+m.canonLockRule+' · mainCampaignAllowed=false · avpAllowed=false · '+message;
    trackerEl.textContent='État archive ('+m.year+') : '+JSON.stringify(s)+(ts?'\nCRT MU/TH/UR 6000 : '+ts.lastOutput+' · Indices='+ts.cluesFound.length+'/'+ts.totalClues+' · Override='+ts.quarantineOverrideUnlocked:'');
    document.querySelector('#mission-equipment').textContent='Équipement autorisé : '+m.allowedLoadout.join(', ')+' · GLB : '+activeView.glbAssetCount;
    document.querySelector('#mission-contact').textContent='Archive isolée (aucune écriture sur Marche d\'Ophir ni Tantalus 2D)';
   }
   frame=requestAnimationFrame(aLoop);
  }
  frame=requestAnimationFrame(aLoop);
 }
 // MODE 1F: 3D Opt-In AVP Skirmish (STRICTLY OFF BY DEFAULT; thermal vision + cloak disruption + Yautja Honor Code)
 else if(missionParam==='avp-skirmish'){
  const saveKey='uscm.spee.avp-skirmish.checkpoint.v1';
  let avp=null,thermalVision=false,message='Mode AVP désactivé par défaut (consentement explicite requis)';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint AVP absent');avp=createAvpOptInSession(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
  }
  avp??=createAvpOptInSession();
  activeView=createAvpSkirmishView(T,canvas,avp,()=>thermalVision);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='Escarmouche 3D AVP — Opt-In isolé (Yautja_Base ae297941)';
  const panel=document.createElement('section');aside.append(panel);
  for(const [lbl,fn] of [
   ['Tester blocage campagne Alien pure',()=>{const r=avp.enableAvpOptIn({explicitConsent:true,campaignMode:'main_alien_campaign'});message='Campagne Alien protégée : ok='+r.ok+' reason='+r.reason;}],
   ['Activer AVP Opt-In (Escarmouche)',()=>{const r=avp.enableAvpOptIn({explicitConsent:true,campaignMode:'avp_skirmish'});message='AVP Opt-In actif : enabled='+r.enabled+' mode='+r.mode;}],
   ['Basculer Vision thermique',()=>{thermalVision=!thermalVision;message='Vision thermique : '+(thermalVision?'ACTIVE':'OFF');}],
   ['Perturber camouflage (Eau/EMP)',()=>{const r=avp.stepThermalCloak({waterImmersion:true,empHit:true});message='Camouflage rompu : cloaked='+r.yautjaCloaked+' visible='+r.detectableByVisual;}],
   ['Évaluer Code d\'honneur (Civil / XX121)',()=>{const c=avp.evaluateYautjaTarget({armed:false,species:'human'});const x=avp.evaluateYautjaTarget({species:'xx121'});message='Honneur Yautja : civil='+c.hunterMode+'(engage='+c.engage+') · xx121='+x.hunterMode;}]
  ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder AVP';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(avp.checkpoint()));message='Checkpoint AVP enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre AVP';rLink.href='./deck.html?mission=avp-skirmish&resume=1';panel.append(rLink);
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let lastHud='';
  function avpLoop(){
   activeView.render();
   const s=avp.state;
   status.textContent='AVP OPT-IN · '+(s.enabled?'ACTIF ('+s.mode+')':'OFF (DÉFAUT)')+' · Cloak '+(s.yautjaCloaked?'ON':'ROMPU');
   const key=JSON.stringify([s,thermalVision,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Provenance Yautja_Base '+avp.provenance.verifiedCommit+' ('+avp.provenance.verifiedCrossLinks+' liens) · '+message;
    trackerEl.textContent='Factions : '+s.factions.join(' / ')+' · Vision thermique : '+(thermalVision?'ON':'OFF')+'\nCloak Yautja : '+(s.yautjaCloaked?'actif':'ROMPU')+' · Mode chasse : '+s.hunterMode+' · Honneur : '+s.honorScore;
    document.querySelector('#mission-equipment').textContent='Contamination campagne Alien pure : INTERDITE (pureAlienContaminationAllowed=false)';
    document.querySelector('#mission-contact').textContent='GLB 3D actifs : '+activeView.glbAssetCount;
   }
   frame=requestAnimationFrame(avpLoop);
  }
  frame=requestAnimationFrame(avpLoop);
 }
 // MODE 1G: Playable 3D Expedition Runner for ALL 21 USCM Expeditions (E01-E21) + Persistent Planetary Hazard Modifiers
 else if(missionParam==='expedition-runner'){
  const saveKey='uscm.spee.expedition-runner.checkpoint.v1';
  let board=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint expédition absent');board=createExpeditionBoardSession(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
  }
  board??=createExpeditionBoardSession();
  const initialExp=params.get('exp')||'E04';
  if(!board.state.activeRun)board.startExpedition(USCM_EXPEDITIONS_21.some(e=>e.id===initialExp)?initialExp:'E04',2179);
  activeView=createExpeditionRunnerView(T,canvas,board);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='Expéditions USCM 3D (E01–E21) & Aléas Planétaires Persistants';
  const panel=document.createElement('section');aside.append(panel);
  const expSel=document.createElement('select');expSel.id='select-expedition';expSel.setAttribute('aria-label','Sélectionner expédition E01-E21');
  for(const e of USCM_EXPEDITIONS_21){
   const o=document.createElement('option');o.value=e.id;o.textContent=e.id+' · '+e.title+' ('+e.worldId+' / '+board.profiles3d[e.id].hazard+')';
   if(e.id===(board.state.activeRun?.id??initialExp))o.selected=true;
   expSel.append(o);
  }
  panel.append(expSel);
  const bStart=document.createElement('button');bStart.textContent='Déployer Expédition sélectionnée';panel.append(bStart);
  listen(bStart,'click',()=>{const r=board.startExpedition(expSel.value,2179+board.state.archivedRunCount);message='Déployé : '+r.run.id+' ('+r.run.worldId+', aléa='+r.run.hazard+')';});
  const bTick=document.createElement('button');bTick.textContent='Subir aléa planétaire (+1 cycle)';panel.append(bTick);
  listen(bTick,'click',()=>{const r=board.stepHazardTick(1.5);message=r.ok?'Aléa '+r.hazard+' : drain -'+r.drainApplied+'% -> EVA '+r.suitIntegrityPct+'%':'Aucune expédition active';});
  const bMit=document.createElement('button');bMit.textContent='Activer contre-mesure aléa';panel.append(bMit);
  listen(bMit,'click',()=>{const r=board.mitigateActiveHazard();message=r.ok?'Contre-mesure active : '+r.countermeasure+' (aléa neutralisé)':'Aucune expédition active';});
  const bNext=document.createElement('button');bNext.textContent='Valider étape suivante';panel.append(bNext);
  listen(bNext,'click',()=>{
   const run=board.state.activeRun;
   if(!run){message='Déployez une expédition d\'abord';return;}
   const exp=USCM_EXPEDITIONS_21.find(e=>e.id===run.id);
   const nextSt=exp.stages.find(st=>!run.completedStages.includes(st));
   if(!nextSt)return;
   const r=board.advanceExpeditionStage(nextSt);
   message=r.settled?'Expédition '+run.id+' terminée & archivée ('+r.completedCount+'/21) !':'Étape validée : '+nextSt;
  });
  const bAll18=document.createElement('button');bAll18.textContent='Archiver lot E04–E21 (18 exp.)';panel.append(bAll18);
  listen(bAll18,'click',()=>{
   for(const e of USCM_EXPEDITIONS_21.slice(3))board.completeExpeditionNow(e.id,2179);
   message='Lot E04–E21 archivé ('+board.state.completedCount+'/21 · zéro FOMO)';
  });
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder Expéditions';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(board.checkpoint()));message='Checkpoint Expéditions 3D enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre Expéditions';rLink.href='./deck.html?mission=expedition-runner&resume=1';panel.append(rLink);
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let lastHud='';
  function expLoop(){
   activeView.render();
   const s=board.state,run=s.activeRun;
   status.textContent='EXPÉDITIONS 3D · Archivées '+s.completedCount+'/21'+(run?' · Active '+run.id+' ('+run.hazard+')':' · Prêt');
   const key=JSON.stringify([s,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent=(run?run.id+' '+run.title+' ['+run.worldId+'] · Aléa '+run.hazard+' (mitigé='+run.hazardMitigated+')':'Tableau prêt (E01–E21)')+' · '+message;
    trackerEl.textContent='Catalogue : '+s.totalCatalog+' expéditions · Terminées : '+s.completedCount+'/21 · Réq USCM : '+s.uscmRequisitions+' · Crédits : '+s.civilCredits+'\n'+(run?'Run active : '+run.id+' · Étapes '+run.completedStages.length+' · EVA '+run.suitIntegrityPct+'% · GLB : '+run.glbs.join(', '):'Dernières archives : '+s.completedIds.slice(-6).join(', '));
    document.querySelector('#mission-equipment').textContent='Récompenses débloquées ('+s.unlockedRewards.length+') : '+s.unlockedRewards.slice(-4).join(', ');
    document.querySelector('#mission-contact').textContent='Monde frontière original (homageSite=false) · GLB 3D actifs : '+activeView.glbAssetCount;
   }
   frame=requestAnimationFrame(expLoop);
  }
  frame=requestAnimationFrame(expLoop);
 }
 // MODE 1H: 4-Angle Metric 1:1 Visual Review Studio for all 30 Canonical GLB 2.0 Assets (V85/V188/V190)
 else if(modeParam==='review-studio'){
  const studio=createGlbReviewStudioView(T,canvas);
  const reviewLedger=createHuman1To1ReviewLedger();
  activeView=studio;
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='Studio Revue 1:1 — 30 Actifs GLB 2.0 × 4 Angles · PBR 256×256 & Rigs (PENDING_HUMAN_REVIEW)';
  const panel=document.createElement('section');aside.append(panel);
  const assetSel=document.createElement('select');assetSel.id='select-studio-asset';assetSel.setAttribute('aria-label','Actif GLB canonique');
  for(const [id,spec] of Object.entries(CANONICAL_ASSET_SPECS_V184)){
   const o=document.createElement('option');o.value=id;o.textContent=id+' ('+spec.sizeM.join('×')+' m)';assetSel.append(o);
  }
  assetSel.value=params.get('asset')&&CANONICAL_ASSET_SPECS_V184[params.get('asset')]?params.get('asset'):'m41a-pulse-rifle';
  const angleSel=document.createElement('select');angleSel.id='select-studio-angle';angleSel.setAttribute('aria-label','Angle caméra 1:1');
  for(const ang of ['front','side','top','iso34']){const o=document.createElement('option');o.value=ang;o.textContent=ang.toUpperCase();angleSel.append(o);}
  angleSel.value=params.get('angle')||'iso34';
  const lodSel=document.createElement('select');lodSel.id='select-studio-lod';lodSel.setAttribute('aria-label','Niveau LOD');
  for(const l of [0,1,2]){const o=document.createElement('option');o.value=String(l);o.textContent='LOD'+l;lodSel.append(o);}
  panel.append(assetSel,angleSel,lodSel);
  let lastInfo=studio.setSubject(assetSel.value,{angle:angleSel.value,lod:0});
  const syncSubject=()=>{
   lastInfo=studio.setSubject(assetSel.value,{angle:angleSel.value,lod:Number(lodSel.value),animation:assetSel.value==='ua571c-sentry-gun'?'turret_sweep':null});
   studio.render(0.016);
  };
  listen(assetSel,'change',syncSubject);
  listen(angleSel,'change',syncSubject);
  listen(lodSel,'change',syncSubject);
  const resize=()=>{studio.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));studio.render(0);};
  // Deterministic Playwright hook for automated 4-angle contact-sheet capture (clean=true hides HUD aside)
  window.__SPEE_REVIEW_STUDIO__={
   assetIds:Object.keys(CANONICAL_ASSET_SPECS_V184),
   verified1To1Count:reviewLedger.state.verified1To1Count,
   setView(assetId,angle='iso34',lod=0,clean=false){
    aside.hidden=Boolean(clean);
    resize();
    assetSel.value=assetId;angleSel.value=angle;lodSel.value=String(lod);
    lastInfo=studio.setSubject(assetId,{angle,lod});
    studio.render(0.016);
    return lastInfo;
   }
  };
  listen(window,'resize',resize);resize();
  let lastHud='';
  function studioLoop(){
   studio.render(0.016);
   const s=studio.subject,ls=reviewLedger.state;
   status.textContent='STUDIO 1:1 · '+s.assetId+' · Angle '+s.angle.toUpperCase()+' · LOD'+s.lod+' · VERIFIED_1TO1='+ls.verified1To1Count+'/'+ls.totalAssets;
   const key=JSON.stringify([s,lastInfo.triangles,lastInfo.rigged,lastInfo.joints]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Actif : '+s.assetId+' · Enveloppe 1:1 : '+s.sizeM.join(' × ')+' m · Triangles : '+lastInfo.triangles+' · Rigged='+lastInfo.rigged+' ('+lastInfo.joints+' joints) · PBR 256×256';
    trackerEl.textContent='STATUT CERTIFICATION : PENDING_HUMAN_REVIEW (verified1To1Count = '+ls.verified1To1Count+'/'+ls.totalAssets+')\nGrille métrique active · Angles : front / side / top / iso34 · Catalogue : 30/30 GLB 2.0';
    document.querySelector('#mission-equipment').textContent='Revue humaine visuelle obligatoire contre références primaires Alien/Aliens/Isolation/Romulus';
    document.querySelector('#mission-contact').textContent='Hook capture headless : window.__SPEE_REVIEW_STUDIO__ prêt (mode clean 2×2 actif)';
   }
   frame=requestAnimationFrame(studioLoop);
  }
  frame=requestAnimationFrame(studioLoop);
 }
 // MODE 1I: Seamless Continuous 4-Phase Dynamic Distress Mission Loop (Signal -> UD-4L Drop -> Exploration -> Extraction -> Debrief) (V172/V190)
 else if(missionParam==='distress-loop'){
  const saveKey='uscm.spee.distress-loop.checkpoint.v1';
  const seed=Number.parseInt(params.get('seed')??'2179',10)||2179;
  let loop=null,message='Signal de détresse colonie détecté en orbite VESTA-6';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint boucle détresse absent');loop=createContinuousDistressLoop(seed,JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
  }
  loop??=createContinuousDistressLoop(seed);
  activeView=createDistressLoopView(T,canvas,loop);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='Boucle Détresse Continue 4 Phases — Signal -> UD-4L -> Complexe -> Extraction';
  const panel=document.createElement('section');aside.append(panel);
  addAudioToggle(panel);
  for(const [lbl,fn] of [
   ['Accepter & Largage UD-4L',()=>{const r=loop.acceptDistressAndLaunchDrop();synth.playDoorHydraulics(true);message=r.ok?'Phase 2 : Largage UD-4L vers '+r.worldId+' (M41A LED='+r.m41aLed+')':'Refus : '+r.reason;}],
   ['Touchdown surface (Phase 2 -> 3)',()=>{const r=loop.completeOrbitalTouchdown();message=r.ok?'Phase 3 : Complexe atteint (aléa='+r.hazard+', alt='+r.altitudeM+'m)':'Refus : '+r.reason;}],
   ['Explorer secteur S4 (Combat + Acide)',()=>{const r=loop.exploreSector('S4-vents',{engageFirefight:true,acidSplash:true});synth.playSpatialVentCreak([0,3.2,-1],[0,1.6,-5]);message=r.ok?'S4 nettoyé · LED='+r.m41aLed+' · Traqueur='+r.stalkerSurface+' · Quarantaine='+r.quarantineStatus:'Refus : '+r.reason;}],
   ['Déclencher Extraction sous pression',()=>{const r=loop.triggerExtractionUnderPressure(2);synth.playFlamethrowerWhoosh();message=r.ok?'Phase 4 : Extraction T-'+r.extractionCountdownSec+'s · survivants='+r.extractedSurvivors+' · Traqueur='+r.stalkerMode:'Refus : '+r.reason;}],
   ['Décollage & Debrief VESTA-6',()=>{const r=loop.completeExtractionToVesta6();message=r.ok?'Debrief terminé : LED reporté='+r.carryOverM41aLed+' · Bras G='+r.carryOverLeftArmHp+'% · Réq +'+r.uscmRequisitionReward:'Refus : '+r.reason;}]
  ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder Boucle Détresse';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(loop.checkpoint()));message='Checkpoint Boucle Détresse enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre Boucle Détresse';rLink.href='./deck.html?mission=distress-loop&seed='+seed+'&resume=1';panel.append(rLink);
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let lastHud='';
  function dLoop(){
   activeView.render();
   const s=loop.state;
   status.textContent='BOUCLE DÉTRESSE · Phase '+s.phase+' · '+s.mission.worldId+' · M41A LED '+s.arsenal.m41aLed;
   const key=JSON.stringify([s.phase,s.sectorsCleared,s.extractionCountdownSec,s.extractedSurvivors,s.arsenal.m41aLed,s.medical.zones.left_arm.integrity,s.stalkerSurface,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Phase : '+s.phase+' · Monde : '+s.mission.worldId+' (aléa '+s.mission.hazard+') · '+message;
    trackerEl.textContent='Secteurs nettoyés : '+(s.sectorsCleared.join(', ')||'aucun')+' · Extraction T-'+s.extractionCountdownSec+'s · Survivants : '+s.extractedSurvivors+'\nReport continu -> [M41A LED:'+s.arsenal.m41aLed+'] · Bras G : '+s.medical.zones.left_arm.integrity+'% · Quarantaine : '+s.medical.quarantineStatus+'\nTraqueur adaptatif : '+s.stalkerMode+' ['+s.stalkerSurface+'] · Véhicule : '+s.vehicleStage+' (alt '+s.altitudeM+'m)';
    document.querySelector('#mission-equipment').textContent='Arsenal reporté sans coupure (V188/V190) · GLB 3D actifs : '+activeView.glbAssetCount;
    document.querySelector('#mission-contact').textContent='Débrief VESTA-6 : '+(s.rewardsClaimed?'TERMINÉ':'en attente extraction');
   }
   frame=requestAnimationFrame(dLoop);
  }
  frame=requestAnimationFrame(dLoop);
 }
 // MODE 2: Continuous USCM Vehicle Operations + Multi-Room Interiors (VESTA-6 Bay D -> EVA Airlock -> UD-4L Hold -> M577 -> P-5000)
 else if(missionParam==='vehicle-ops'){
  const saveKey='uscm.spee.vehicle-ops.checkpoint.v1';
  let vops=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint véhicules absent');vops=createVehicleOpsSession(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
  }
  vops??=createVehicleOpsSession();
  activeView=createVehicleOpsView(T,canvas,vops);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='Opérations Véhicules & Intérieurs 1:1 — Baie D -> UD-4L -> M577 -> P-5000';
  const panel=document.createElement('section');aside.append(panel);
  const bBay=document.createElement('button');bBay.textContent='Entrer Baie D (USS VESTA-6)';panel.append(bBay);
  listen(bBay,'click',()=>{const r=vops.enterZone('vesta6_bay_d');message=r.ok?'Intérieur Baie D (101 kPa · UD-4L arrimé)':'Refus : '+r.reason;});
  const bAirlock=document.createElement('button');bAirlock.textContent='Dépressuriser Sas Baie D';panel.append(bAirlock);
  listen(bAirlock,'click',()=>{const r=vops.cycleBayAirlock();synth.setEvaVacuumMuffle(r.bayPressureKpa===0);message='Sas Baie D : pression='+r.bayPressureKpa+' kPa (cycled='+r.bayAirlockCycled+')';});
  const bUndock=document.createElement('button');bUndock.textContent='Désarrimer UD-4L (Baie D -> Drop)';panel.append(bUndock);
  listen(bUndock,'click',()=>{const r=vops.undockFromVesta6Bay();message=r.ok?'UD-4L largué en descente orbitale (M577 verrouillé en soute)':'Refus : '+r.reason;});
  const bLand=document.createElement('button');bLand.textContent='Poser UD-4L (Touchdown)';panel.append(bLand);
  listen(bLand,'click',()=>{message=vops.completeDropNow()?'UD-4L posé — Rampe ouverte, M577 prêt':'Déjà posé';});
  const bM577Int=document.createElement('button');bM577Int.textContent='Inspecter intérieur M577';panel.append(bM577Int);
  listen(bM577Int,'click',()=>{const r=vops.enterZone('m577_interior');message=r.ok?'Compartiment tactique M577 (12 sièges, blindé acide)':'Refus : '+r.reason;});
  const bAcid=document.createElement('button');bAcid.textContent='Basculer Pluie acide';panel.append(bAcid);
  listen(bAcid,'click',()=>{const on=vops.setAcidRain(!vops.state.acidRainActive);message='Pluie acide : '+(on?'ACTIVE (M577 blindé)':'OFF');});
  const bLoader=document.createElement('button');bLoader.textContent='Embarquer P-5000 Power Loader';panel.append(bLoader);
  listen(bLoader,'click',()=>{const r=vops.deployPowerLoader();message=r.ok?'P-5000 actif — récupérer caisse fret':'Action : '+r.reason;});
  const bPick=document.createElement('button');bPick.textContent='Saisir caisse fret (P-5000)';panel.append(bPick);
  listen(bPick,'click',()=>{const r=vops.pickupCargoCrate();message=r.ok?'Caisse reactor-cell chargée':'Indisponible : '+r.reason;});
  const bDel=document.createElement('button');bDel.textContent='Livrer caisse en baie';panel.append(bDel);
  listen(bDel,'click',()=>{const r=vops.deliverCargoCrate();message=r.ok?'Livraison P-5000 terminée !':'Indisponible : '+r.reason;});
  const bRedock=document.createElement('button');bRedock.textContent='Réarrimer UD-4L -> Baie D';panel.append(bRedock);
  listen(bRedock,'click',()=>{const r=vops.dockBackToVesta6Bay();message=r.ok?'UD-4L réarrimé en Baie D (101 kPa)':'Refus : '+r.reason;});
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder Véhicules';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(vops.checkpoint()));message='Checkpoint véhicules enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre Véhicules';rLink.href='./deck.html?mission=vehicle-ops&resume=1';panel.append(rLink);
  const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright']);
  listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;e.preventDefault();keys.add(k);});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let last=performance.now(),lastHud='';
  function vLoop(now){
   const dt=Math.max(1/120,Math.min(.05,(now-last)/1000));last=now;
   const thr=Number(keys.has('w')||keys.has('z')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
   const str=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('q')||keys.has('arrowleft'));
   if(vops.state.stage==='ud4l_drop'&&!vops.state.dockedInVesta6Bay)vops.stepDrop(dt,{burnThrust:0.85});
   else if(vops.state.stage==='m577_drive')vops.stepApc(dt,{throttle:thr,steer:str});
   else if(vops.state.stage==='p5000_load')vops.stepLoader(dt,{throttle:thr,steer:str});
   activeView.render();
   const s=vops.state;
   status.textContent='VÉHICULES · Phase : '+s.stage+' · Zone : '+s.interiorZone+' · Alt UD-4L : '+s.altitudeM+' m';
   const key=JSON.stringify([s.stage,s.interiorZone,s.dockedInVesta6Bay,s.bayPressureKpa,Math.round(s.altitudeM),s.cratePicked,s.crateDelivered,s.acidRainActive,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Phase '+s.stage+' · Zone '+s.interiorZone+' · Pression Baie '+s.bayPressureKpa+' kPa · Rampe : '+(s.rampOpen?'OUVERTE':'fermée')+' · '+message;
    trackerEl.textContent='UD-4L Petrel-1 : alt '+s.altitudeM+' m · Baie D='+(s.dockedInVesta6Bay?'ARRIMÉ':'vol/surface')+' · M577 verrouillé='+s.m577ClampedInHold+'\nM577 APC : pos ('+Math.round(s.apc.position[0])+','+Math.round(s.apc.position[1])+') · Pluie acide : '+(s.acidRainActive?'OUI (protégé)':'non')+'\nP-5000 Loader : caisse='+(s.crateDelivered?'livrée':s.cratePicked?'portée':'au sol');
    document.querySelector('#mission-equipment').textContent='Combinaison EVA : '+Math.round(s.marineSuitIntegrity)+'% · Actifs GLB 2.0 : '+activeView.glbAssetCount;
    document.querySelector('#mission-contact').textContent='Chaîne continue : VESTA-6 Baie D -> Sas EVA -> Soute UD-4L -> Intérieur M577 -> Surface (V160/V188)';
   }
   frame=requestAnimationFrame(vLoop);
  }
  frame=requestAnimationFrame(vLoop);
 }
 // MODE 3: All 8 Physical Franchise Homage Sites at their real galactic places (mainCampaignAllowed: false)
 else if(Object.hasOwn(HOMAGE_ROUTES,missionParam)){
  const cfg=HOMAGE_ROUTES[missionParam];
  const termKey=cfg.key+'.term';
  let hom=null,term=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(cfg.key);if(!raw)throw Error('Checkpoint hommage absent');hom=cfg.create(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
   if(missionParam==='homage-sevastopol'){
    try{const rawT=localStorage.getItem(termKey);if(rawT)term=createDiegeticTerminalSession({siteId:'sevastopol-med',powerBudget:2},JSON.parse(rawT));}
    catch(_e){}
   }
  }
  hom??=cfg.create();
  if(missionParam==='homage-sevastopol')term??=createDiegeticTerminalSession({siteId:'sevastopol-med',powerBudget:2});
  activeView=createHomageSiteView(T,canvas,hom);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent=cfg.title;
  const panel=document.createElement('section');aside.append(panel);
  if(missionParam==='homage-hadley'){
   for(const z of hom.zones){const b=document.createElement('button');b.textContent=z.id+' · '+z.name;panel.append(b);listen(b,'click',()=>{const r=hom.moveToZone(z.id);message=r.moved?'Zone '+r.zone:'Bloqué : '+r.reason;});}
   const wBtn=document.createElement('button');wBtn.textContent='Souder barricade Medlab';panel.append(wBtn);listen(wBtn,'click',()=>{const r=hom.weldBarricade('medlabDoor');message='Barricade soudée · Faux-plafond HH103-05 ! ('+r.stalkerMode+')';});
   const pBtn=document.createElement('button');pBtn.textContent='Scanner Processeur atmosphérique';panel.append(pBtn);listen(pBtn,'click',()=>{message=hom.scanProcessorUplink().note;});
  }else if(missionParam==='homage-sevastopol'){
   for(const sys of SEVASTOPOL_REWIRABLE){const b=document.createElement('button');b.textContent='Rewire : '+sys;panel.append(b);listen(b,'click',()=>{const r=hom.toggleRewire(sys);message=r.ok?'Rewire '+sys+' -> '+(r.enabled?'ON':'OFF'):'Budget énergie saturé ('+r.usedPower+'/'+r.powerUnits+')';});}
   const eBtn=document.createElement('button');eBtn.textContent='Mine EMP (Working Joe)';panel.append(eBtn);listen(eBtn,'click',()=>{message='Working Joe -> '+hom.triggerEmpMine().workingJoeMode;});
   const mBtn=document.createElement('button');mBtn.textContent='Accéder bloc opératoire';panel.append(mBtn);listen(mBtn,'click',()=>{const r=hom.moveRoom('san-cristobal-operating');message=r.moved?'Bloc opératoire atteint (dossier récupéré)':'Accès refusé : '+r.reason;});
   for(const cId of SEEGSON_REWIRE_CIRCUITS){const b=document.createElement('button');b.textContent='Seegson V190 : '+cId;panel.append(b);listen(b,'click',()=>{const r=term.toggleRewireCircuit(cId);message=r.ok?'Seegson Rewire '+cId+' -> '+(r.enabled?'ON':'OFF')+' ('+r.powerUsed+'/'+r.powerBudget+')':'Budget Seegson saturé ('+r.powerUsed+'/'+r.powerBudget+')';});}
   const clBtn=document.createElement('button');clBtn.textContent='Inspecter 3 indices physiques';panel.append(clBtn);listen(clBtn,'click',()=>{for(const cl of DEFAULT_INVESTIGATION_CLUES)term.inspectPhysicalClue(cl.id);message='Indices physiques San Cristobal : '+term.state.cluesFound.length+'/'+term.state.totalClues;});
   const ovBtn=document.createElement('button');ovBtn.textContent='MU/TH/UR : OVERRIDE QUARANTINE';panel.append(ovBtn);listen(ovBtn,'click',()=>{const tr=term.runMuthurCommand('OVERRIDE QUARANTINE');message='CRT MU/TH/UR (unlocked='+tr.quarantineOverrideUnlocked+') : '+tr.output;});
  }else if(missionParam==='homage-fiorina'){
   for(const [lbl,fn] of [
    ['Attirer Runner vers moule plomb',()=>{const r=hom.baitRunnerToMold();message=r.ok?'Runner piégé dans le moule':'Échec : '+r.reason;}],
    ['Fermer sas de fonderie',()=>{const r=hom.sealLeadBulkhead();message=r.ok?'Sas scellé':'Échec : '+r.reason;}],
    ['Couler plomb en fusion',()=>{const r=hom.pourMoltenLead();message=r.ok?'Plomb coulé sur le Runner':'Échec : '+r.reason;}],
    ['Activer gicleurs (choc thermique)',()=>{const r=hom.triggerThermalSprinklers();message=r.ok?r.note:'Échec : '+r.reason;}]
   ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  }else if(missionParam==='homage-lv223'){
   for(const [lbl,fn] of [
    ['Basculer tempête de silice',()=>{const r=hom.toggleSilicaStorm();message='Tempête silice : '+(r.silicaStormActive?'ACTIVE (blackout)':'accalmie');}],
    ['Entrer salle des ampoules',()=>{const r=hom.enterAmpouleChamber();message='Alerte confinement '+r.lineage+' (hors XX121)';}],
    ['Scanner planétarium Ingénieur',()=>{message=hom.scanStarMapOrrery().note;}]
   ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  }else if(missionParam==='homage-planet4'){
   for(const [lbl,fn] of [
    ['Basculer étanchéité casque',()=>{const on=hom.toggleHelmetSeal();message='Casque EVA : '+(on?'SCELLÉ':'OUVERT (risque spores!)');}],
    ['Traverser champ de spores',()=>{const r=hom.enterSporeField();message=r.infectedRisk?'EXPOSITION SPORES : '+r.sporeExposure+'%':'Casque scellé : 0% exposition';}],
    ['Réparer relais tempête ionique',()=>{const r=hom.patchIonicRelay();message='Relais réparé · Verrou navette='+(r.landerLockAvailable?'OK':'non');}]
   ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  }else if(missionParam==='homage-auriga'){
   for(const [lbl,fn] of [
    ['Inspecter cuves 1–8',()=>{message=hom.inspectCloningBreach().note;}],
    ['Nager cuisine noyée',()=>{const r=hom.swimFloodedKitchen(8);message=r.ok?'Cuisine traversée · O2='+r.oxygenPct+'%':'O2 épuisé !';}],
    ['Rejoindre baie du Betty',()=>{const r=hom.reachBettyDock();message=r.ok?'Baie Betty atteinte !':'Bloqué : '+r.reason;}]
   ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  }else if(missionParam==='homage-renaissance'){
   for(const [lbl,fn] of [
    ['Siphonner cryo-carburant (Remus)',()=>{const r=hom.siphonCryoFuel();message='Cryo-carburant récupéré · Impact anneaux T-'+r.ringImpactSec+'s';}],
    ['Basculer 0-G couloir Romulus',()=>{const r=hom.toggleRomulusZeroG();message='Romulus : '+(r.zeroGActive?'0-G acide flottant':'1-G');}],
    ['Désarrimer Corbelan (Évasion)',()=>{const r=hom.launchCorbelanEscape();message=r.ok?r.note:'Bloqué : '+r.reason;}]
   ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  }else if(missionParam==='homage-lethe'){
   for(const [lbl,fn] of [
    ['Scanner ruche Dead Hills',()=>{hom.scanHiveInfestation();message='Télémétrie ruche Lethe acquise';}],
    ['Désactiver Protocole Cerberus',()=>{message=hom.disableCerberusProtocol().note;}],
    ['Ouvrir couloir d\'extraction Dropship',()=>{const r=hom.clearDropshipExit();message=r.ok?'Couloir orbital dégagé !':'Bloqué : '+r.reason;}]
   ]){const b=document.createElement('button');b.textContent=lbl;panel.append(b);listen(b,'click',fn);}
  }
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder Hommage';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(cfg.key,JSON.stringify(hom.checkpoint()));if(term)localStorage.setItem(termKey,JSON.stringify(term.checkpoint()));message='Checkpoint hommage enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre Hommage';rLink.href='./deck.html?mission='+missionParam+'&resume=1';panel.append(rLink);
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let lastHud='';
  function hLoop(){
   activeView.render();
   const s=hom.state,m=hom.meta,ts=term?.state??null;
   const loc=s.zone??s.room??s.sector??s.chamber??s.deck??s.module;
   status.textContent='HOMMAGE PHYSIQUE · '+m.starSystem+' · '+loc+(ts?' · RewireV190 '+ts.powerUsed+'/'+ts.powerBudget:'');
   const key=JSON.stringify([s,ts,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent=m.parentBody+' ['+m.galaxyCell.join(',')+'] · mainCampaignAllowed=false · '+message;
    if(missionParam==='homage-hadley'){
     trackerEl.textContent='Zone : '+s.zone+' · Faux-plafond actif : '+(s.overheadContactsActive?'OUI (contacts au-dessus!)':'calme')+'\nBarricades : '+JSON.stringify(s.barricades)+' · IA : '+s.stalker.mode;
     document.querySelector('#mission-contact').textContent='Processeur : '+(s.processorAlert?'ALERTE':'nominal');
    }else if(missionParam==='homage-sevastopol'){
     trackerEl.textContent='Salle : '+s.room+' · Rewire '+s.usedPower+'/'+s.powerUnits+' : '+JSON.stringify(s.rewire)+'\nWorking Joe : '+s.workingJoe.mode+' · Traqueur : '+s.stalker.mode+' · Armes USCM interdites'+(ts?'\nSeegson V190 ('+ts.powerUsed+'/'+ts.powerBudget+') vis='+ts.roomVisibility+' air='+ts.airHazardsFiltered+' · Indices='+ts.cluesFound.length+'/'+ts.totalClues+' · Override='+ts.quarantineOverrideUnlocked:'');
     document.querySelector('#mission-contact').textContent='Dossier San Cristobal : '+(s.logRecovered?'récupéré':'en attente')+(ts?' · CRT Override='+(ts.quarantineOverrideUnlocked?'OUVERT':'verrouillé'):'');
    }else if(missionParam==='homage-fiorina'){
     trackerEl.textContent='Fonderie : '+s.sector+' · Sas='+s.bulkheadClosed+' · Plomb='+s.moltenLeadPoured+' · Gicleurs='+s.sprinklersTriggered+'\nArmes à feu : STRICTEMENT INTERDITES · Runner neutralisé : '+(s.runnerNeutralized?'OUI':'non');
     document.querySelector('#mission-contact').textContent='Statut Runner : '+(s.runnerNeutralized?'neutralisé (choc thermique)':'actif');
    }else if(missionParam==='homage-lv223'){
     trackerEl.textContent='Salle : '+s.chamber+' · Tempête silice : '+(s.silicaStormActive?'ACTIVE (blackout)':'calme')+'\nAmpoules perturbées : '+(s.ampouleChamberDisturbed?'OUI':'non')+' · Lignée : '+m.pathogenLineage;
     document.querySelector('#mission-contact').textContent='Alerte confinement : '+(s.pathogenContainmentAlert?'ACTIVE':'nominale');
    }else if(missionParam==='homage-planet4'){
     trackerEl.textContent='Zone : '+s.zone+' · Casque scellé : '+(s.helmetSealed?'OUI':'NON')+' · Exposition spores : '+s.sporeExposure+'%\nTempête ionique : '+(s.ionicStormActive?'ACTIVE':'calme')+' · Verrou navette : '+(s.landerLockAvailable?'OK':'bloqué');
     document.querySelector('#mission-contact').textContent='Relais ionique : '+(s.commRelayPatched?'réparé':'hors ligne');
    }else if(missionParam==='homage-auriga'){
     trackerEl.textContent='Pont : '+s.deck+' · Cuves 1–8 brèche : '+(s.cellsBreached?'OUI':'non')+' · O2 nage : '+s.oxygenPct+'%\nCuisine noyée franchie : '+(s.floodedCorridorCleared?'OUI':'non')+' · Archive 2381 uniquement';
     document.querySelector('#mission-contact').textContent='Baie du Betty : '+(s.bettyDocked?'ATTEINTE':'en attente');
    }else if(missionParam==='homage-renaissance'){
     trackerEl.textContent='Module : '+s.module+' · Cryo-carburant : '+(s.cryoFuelRecovered?'OK':'manquant')+' · 0-G : '+(s.zeroGActive?'OUI':'non')+'\nImpact anneaux LV-410 : T-'+s.ringImpactSec+'s';
     document.querySelector('#mission-contact').textContent='Corbelan : '+(s.corbelanUndocked?'DÉSARRIMÉ (évasion)':'amarré');
    }else{
     trackerEl.textContent='Secteur : '+s.sector+' · Protocole Cerberus : '+(s.cerberusActive?'ACTIF (verrou orbital)':'DÉSACTIVÉ')+'\nTélémétrie ruche : '+(s.hiveTelemetryScanned?'scannée':'en attente');
     document.querySelector('#mission-contact').textContent='Extraction Dropship : '+(s.dropshipCleared?'OUVERTE':'bloquée');
    }
    document.querySelector('#mission-equipment').textContent='Ère verrouillée : '+m.eraLock+' · Lieu physique réel (hors fil rouge) · GLB : '+activeView.glbAssetCount;
   }
   frame=requestAnimationFrame(hLoop);
  }
  frame=requestAnimationFrame(hLoop);
 }
 // MODE 4: 0-G / 1-G Floating Molecular Acid Corridor (USCSS Alcor OR-14 / Alien: Romulus)
 else if(missionParam==='zero-g-alcor'){
  const saveKey='uscm.spee.zero-g-alcor.checkpoint.v1';
  let zg=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint 0-G absent');zg=createZeroGCompartment(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
  }
  zg??=createZeroGCompartment();
  activeView=createZeroGView(T,canvas,zg);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='Couloir 0-G & Acide flottant — USCSS Alcor (OR-14 / Romulus)';
  const panel=document.createElement('section');aside.append(panel);
  const gBtn=document.createElement('button');gBtn.textContent='Basculer Gravité (0-G / 1-G)';panel.append(gBtn);
  listen(gBtn,'click',()=>{const on=zg.toggleGravity();synth.setEvaFilter(!on);message='Gravité : '+(on?'1-G (acide tombe sur coque)':'0-G (nappes flottantes 3D)');});
  const aBtn=document.createElement('button');aBtn.textContent='Simuler tir (nuage acide)';panel.append(aBtn);
  listen(aBtn,'click',()=>{const n=zg.spawnAcidCloud([0,1.4,0],2);message='Sang acide en suspension : '+n+' nappes';});
  const bSave=document.createElement('button');bSave.textContent='Sauvegarder 0-G';panel.append(bSave);
  listen(bSave,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(zg.checkpoint()));message='Checkpoint 0-G enregistré';});
  const rLink=document.createElement('a');rLink.textContent='Reprendre 0-G';rLink.href='./deck.html?mission=zero-g-alcor&resume=1';panel.append(rLink);
  const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright',' ','shift']);
  listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;e.preventDefault();keys.add(k);});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let last=performance.now(),lastHud='';
  function zgLoop(now){
   const dt=Math.max(1/120,Math.min(.05,(now-last)/1000));last=now;
   const tx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('q')||keys.has('arrowleft'));
   const ty=Number(keys.has(' '))-Number(keys.has('shift'));
   const tz=Number(keys.has('w')||keys.has('z')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
   zg.step(dt,{thrust:[tx,ty,tz],autoCycle:true});
   activeView.render();
   const s=zg.state;
   status.textContent='ALCOR · '+(s.gravityActive?'1-G':'0-G APESANTEUR')+' · Coque '+Math.round(s.hullIntegrity)+'%';
   const key=JSON.stringify([s.gravityActive,Math.round(s.hullIntegrity),Math.round(s.suitIntegrity),s.droplets.length,Math.round(s.nextFlipSec),message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Gravité : '+(s.gravityActive?'1-G':'0-G')+' · Inversion dans '+s.nextFlipSec+'s · '+message;
    trackerEl.textContent='Nappes acide actives : '+s.droplets.length+' · Coque : '+Math.round(s.hullIntegrity)+'% · EVA : '+Math.round(s.suitIntegrity)+'%\nPosition 6DOF : ('+s.marinePos.map(n=>n.toFixed(1)).join(', ')+')';
    document.querySelector('#mission-equipment').textContent='ZQSD + Espace/Shift (poussée verticale 0-G)';
    document.querySelector('#mission-contact').textContent='Sas atteint : '+(s.reachedAirlock?'OUI':'en progression');
   }
   frame=requestAnimationFrame(zgLoop);
  }
  frame=requestAnimationFrame(zgLoop);
 }
 // MODE 5: Interactive 3D RTS <-> FPS City Builder (5m x 5m, 65 V167 structures, 3 Alien kits, persistent population V104)
 else if(modeParam==='colony-builder'){
  const saveKey='uscm.spee.colony-builder.checkpoint.v1';
  const popSaveKey='uscm.spee.colony-population.checkpoint.v1';
  let colony=null,pop=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Plan colonie absent');colony=JSON.parse(raw);}
   catch(e){message='Reprise impossible : '+e.message;}
   try{const praw=localStorage.getItem(popSaveKey);if(praw)pop=createColonyPopulationSession(JSON.parse(praw));}catch{}
  }
  if(!colony){
   colony=createColonyGrid('ophir-solstice-1',{tier:4,civilCredits:12000});
   colony=placeColonyStructure(colony,{instanceId:'gen-init',profileId:'CB-SUP-01',kit:'wy',gx:0,gz:0});
   colony=placeColonyStructure(colony,{instanceId:'hab-init',profileId:'CB-HAB-01',kit:'frontier',gx:4,gz:0});
  }
  pop??=createColonyPopulationSession();
  activeView=createColonyBuilderView(T,canvas,()=>colony,()=>pop.state);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='City Builder 5 m × 5 m & Population Persistante RTS/FPS (V104/V167/V174)';
  const panel=document.createElement('section');aside.append(panel);
  const structSel=document.createElement('select');structSel.setAttribute('aria-label','Bâtiment');
  for(const st of CITYBUILDER_STRUCTURES_V167){const o=document.createElement('option');o.value=st.id;o.textContent=st.id+' · '+st.name+' (P'+st.tier+', '+st.widthM+'×'+st.depthM+'m)';structSel.append(o);}
  const kitSel=document.createElement('select');kitSel.setAttribute('aria-label','Kit architectural');
  for(const k of Object.values(COLONY_KITS)){const o=document.createElement('option');o.value=k.id;o.textContent=k.name;kitSel.append(o);}
  panel.append(structSel,kitSel);
  let nextSlot=0;
  const placeBtn=document.createElement('button');placeBtn.textContent='Poser bâtiment (5m)';panel.append(placeBtn);
  listen(placeBtn,'click',()=>{
   const p=getStructureProfile(structSel.value);
   if(p.tier>colony.tier)colony={...colony,tier:p.tier};
   let placed=false;
   for(let attempt=0;attempt<40&&!placed;attempt++){
    const idx=nextSlot+attempt,gx=(idx%6)*5-8,gz=Math.floor(idx/6)*5;
    try{colony=placeColonyStructure(colony,{instanceId:'b-'+(colony.structures.length+1),profileId:p.id,kit:kitSel.value,gx,gz});nextSlot=idx+1;placed=true;message='Posé : '+p.name+' ['+kitSel.value+']';}
    catch(e){if(!e.message.includes('occupied')){message='Placement refusé : '+e.message;break;}}
   }
  });
  const rotBtn=document.createElement('button');rotBtn.textContent='Avancer routines population (+4h)';panel.append(rotBtn);
  listen(rotBtn,'click',()=>{const ps=pop.stepRoutines(colony,4);message='Population '+ps.hour+'h00 · enfants protégés='+ps.protectedChildrenCount+' · synth='+ps.syntheticCount;});
  const wyBtn=document.createElement('button');wyBtn.textContent='Appliquer concession WY (griefs)';panel.append(wyBtn);
  listen(wyBtn,'click',()=>{pop.syncJurisdiction('wy_concession');const r=pop.syncJurisdiction('wy_concession');message='Juridiction WY · griefs='+r.grievanceLevel+' · grève='+r.strikeActive;});
  const medBtn=document.createElement('button');medBtn.textContent='Médiation parts équitables';panel.append(medBtn);
  listen(medBtn,'click',()=>{const r=pop.mediateLaborGrievance('fair_shares');message='Médiation appliquée · griefs='+r.grievanceLevel+' · grève='+r.strikeActive;});
  const camBtn=document.createElement('button');camBtn.textContent='Descendre en FPS';panel.append(camBtn);
  listen(camBtn,'click',()=>{const m=activeView.setCameraMode(activeView.cameraMode==='rts'?'fps':'rts');camBtn.textContent=m==='rts'?'Descendre en FPS':'Retour Vue RTS';message='Caméra : '+m.toUpperCase();});
  const saveBtn=document.createElement('button');saveBtn.textContent='Sauvegarder Colonie';panel.append(saveBtn);
  listen(saveBtn,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(colony));localStorage.setItem(popSaveKey,JSON.stringify(pop.checkpoint()));message='Colonie + Population enregistrées';});
  const resLink=document.createElement('a');resLink.textContent='Reprendre Colonie';resLink.href='./deck.html?mode=colony-builder&resume=1';panel.append(resLink);
  const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright']);
  listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement||e.target instanceof HTMLSelectElement)return;e.preventDefault();keys.add(k);});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let last=performance.now(),lastHud='';
  function builderLoop(now){
   const dt=Math.max(1/120,Math.min(.05,(now-last)/1000));last=now;
   const gp=pollGamepad();
   activeView.step({forward:Number(keys.has('w')||keys.has('z')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))+gp.forward,side:Number(keys.has('d'))-Number(keys.has('a')||keys.has('q'))+gp.side,turn:Number(keys.has('arrowleft'))-Number(keys.has('arrowright'))+gp.turn},dt);
   activeView.render();
   const b=colonyResourceBudget(colony),ps=pop.state;
   status.textContent='CITY BUILDER · '+activeView.cameraMode.toUpperCase()+' · '+colony.structures.length+' bât. · Pop '+ps.citizenCount+' ('+ps.hour+'h)';
   const key=JSON.stringify([colony.structures.length,colony.civilCredits,activeView.cameraMode,b,ps.hour,ps.jurisdiction,ps.grievanceLevel,ps.strikeActive,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Palier P'+colony.tier+' · Grille 5 m · Juridiction '+ps.jurisdiction+' · '+message;
    trackerEl.textContent='FLUX : E '+b.energy+' | O2 '+b.oxygen+' | H2O '+b.water+' | TH '+b.thermal+' | NET '+b.network+'\nPOPULATION RTS/FPS ('+ps.citizenCount+' résidents, '+ps.protectedChildrenCount+' enfant non-combattant, '+ps.syntheticCount+' synth) : griefs='+ps.grievanceLevel+' grève='+ps.strikeActive+'\nRoutines ('+ps.hour+'h) : '+ps.citizens.map(c=>c.name+'['+c.routine+']').join(', ');
    document.querySelector('#mission-equipment').textContent='Structures posées : '+colony.structures.map(s=>s.profileId+'('+s.kit+')').join(', ');
    document.querySelector('#mission-contact').textContent='Caméra active : '+activeView.cameraMode.toUpperCase()+' · Citoyens 3D : '+activeView.visibleCitizenCount;
   }
   frame=requestAnimationFrame(builderLoop);
  }
  frame=requestAnimationFrame(builderLoop);
 }
 // MODE 6: Training Deck, Silent Colony (classic), or Silent Colony 6-sector (+ 3D squad orders + textured GLB props)
 else{
  const isSixSector=missionParam==='silent-colony-6';
  const distressParam=params.get('distress');
  const distressSeed=distressParam!==null&&Number.isSafeInteger(Number(distressParam))?Number(distressParam):null;
  const saveKey=isSixSector?'uscm.spee.silent-colony-6.checkpoint.v2':'uscm.spee.silent-colony.checkpoint.v1';
  let resumeError='',colony=null,sixColony=null;
  if(missionParam==='silent-colony'){
   if(params.get('resume')==='1'){
    try{const raw=localStorage.getItem(saveKey);if(!raw||raw.length>3*1024*1024)throw Error('Checkpoint absent ou trop volumineux');colony=createColonySession(JSON.parse(raw));}
    catch(e){resumeError='Reprise impossible : '+e.message+' — nouvelle session temporaire, sauvegarde conservée.';}
   }
   colony??=createColonySession();
  }else if(isSixSector){
   if(params.get('resume')==='1'){
    try{const raw=localStorage.getItem(saveKey);if(!raw||raw.length>3*1024*1024)throw Error('Checkpoint 6 secteurs absent ou trop volumineux');sixColony=createSilentColonySixSectorSession(JSON.parse(raw));}
    catch(e){resumeError='Reprise impossible : '+e.message+' — nouvelle session temporaire, sauvegarde conservée.';}
   }
   sixColony??=createSilentColonySixSectorSession(null,{distressSeed});
  }
  const activeColony=sixColony??colony;
  const view=sixColony?createSixSectorDeckView(T,canvas,sixColony):createDeckView(T,canvas,colony?.deck,colony);
  activeView=view;
  const missionPanel=document.createElement('section');
  let message=resumeError,lastHud='',lastPingAt=0;
  if(colony){
   aside.append(missionPanel);
   for(const [label,action] of [['Reconnaissance','interact'],['Contact (prototype)','attack'],['Extraction','extract']]){const b=document.createElement('button');b.textContent=label;missionPanel.append(b);listen(b,'click',()=>{try{const ok=colony[action]();message=ok?'Action effectuée':'Action indisponible ici';}catch(e){message=e.message;}});}
  }
  if(sixColony){
   aside.append(missionPanel);
   addAudioToggle(missionPanel);
   const actions=[
    ['Torche (F)',()=>{const on=sixColony.toggleTorch();message='Torche : '+(on?'ON':'OFF');}],
    ['Souder porte (G)',()=>{const r=sixColony.weldNearbyDoor();if(r.ok)synth.playWelderArc();message=r.ok?'Porte soudée ('+r.portalId+' '+Math.round(r.integrity)+'%)':'Soudure : '+(r.reason||'échec');}],
    ['Découper soudure',()=>{const r=sixColony.cutNearbyDoor();if(r.ok)synth.playWelderArc();message=r.ok?'Soudure découpée ('+r.portalId+')':'Découpe : '+(r.reason||'aucune soudure');}],
    ['Poser tourelle UA 571-C (U)',()=>{const r=sixColony.deployTurret();message=r.ok?'Tourelle '+r.turret.id+' posée ('+r.turret.sector+') · Route IA : '+r.stalkerRoute.path.join('->'):'Tourelles : '+r.reason;}],
    ['Impulsion EMP',()=>{const r=sixColony.triggerEmpPulse();synth.playEmpStatic(0.9);message='EMP : étourdis = '+(r.stunnedIds.join(',')||'aucun');}],
    ['Ordre : Couvrir arrière',()=>{const r=sixColony.issueSquadOrder('cover_rear','zielinski');message=r.ok?'Zielinski couvre l\'arrière':'Ordre refusé : '+r.reason;}],
    ['Ordre : ALDEN-3 souder sas',()=>{const r=sixColony.issueSquadOrder('weld_airlock','alden3');if(r.ok)synth.playWelderArc();message=r.ok?'ALDEN-3 a soudé le sas':'Ordre refusé : '+r.reason;}],
    ['Ordre : Tenir S6 (LZ)',()=>{const r=sixColony.issueSquadOrder('hold_lz','lindholm');message=r.ok?'Escouade en périmètre LZ S6':'Ordre refusé : '+r.reason;}],
    ['Terminal (T)',()=>{const r=sixColony.useNearestTerminal();message=r.ok?'Terminal activé : '+r.terminalId:'Aucun terminal alimenté proche';}],
    ['Lance-flammes (R)',()=>{const r=sixColony.fireFlamethrower();if(r.ok)synth.playFlamethrowerWhoosh();message=r.ok?'M240 actif · Traqueur -> '+r.stalkerMode:'Carburant épuisé';}],
    ['Météo (Clair/Acide/EMP)',()=>{const kinds=['clear','acid_rain','emp_storm'];const next=kinds[(kinds.indexOf(sixColony.state.environment.kind)+1)%kinds.length];sixColony.setEnvironment(next,0.8);if(next==='emp_storm')synth.playEmpStatic(0.8);message='Environnement : '+next;}]
   ];
   for(const [label,fn] of actions){const b=document.createElement('button');b.textContent=label;missionPanel.append(b);listen(b,'click',fn);}
  }
  if(activeColony){
   const save=document.createElement('button');save.textContent='Sauvegarder';missionPanel.append(save);
   listen(save,'click',()=>{try{if(localStorage.getItem(saveKey)!==null&&!confirm('Remplacer le checkpoint Silent Colony existant ?'))return;const raw=JSON.stringify(activeColony.checkpoint());if(raw.length>3*1024*1024)throw Error('Checkpoint trop volumineux');localStorage.setItem(saveKey,raw);message='Checkpoint enregistré';}catch(e){message='Sauvegarde impossible : '+e.message;}});
   const baseHref=isSixSector?'./deck.html?mission=silent-colony-6'+(distressSeed!==null?'&distress='+distressSeed:''):'./deck.html?mission=silent-colony';
   for(const [label,href] of [['Reprendre',baseHref+'&resume=1'],['Nouvelle mission',baseHref]]){const link=document.createElement('a');link.textContent=label;link.href=href;missionPanel.append(link);}
  }
  if(activeColony)hud.hidden=false;
  if(sixColony){hud.querySelector('h2').textContent='Silent Colony — 6 secteurs (S1–S6)'+(distressSeed!==null?' · Détresse #'+distressSeed:'');trackerEl.hidden=false;}
  function updateHud(w){
   if(sixColony){
    const s=sixColony.state,tr=s.tracker;
    const trText=tr.jammed?'M314 : BROUILLAGE EMP (portée '+tr.rangeM+'m)':tr.silent?'M314 : SILENCE (immobile ou absent)':'M314 : BIP '+tr.nearestM+'m · '+tr.pingIntervalMs+'ms ('+tr.contacts.length+' écho'+(tr.contacts.length>1?'s':'')+')';
    const dText=s.distress?' · Détresse ['+s.distress.phase+']'+(s.extractionRemainingSec!==null?' T-'+s.extractionRemainingSec+'s':''):'';
    const eSummary=s.enemies.map(e=>e.archetype+':'+e.mode).join(' | ');
    const sqSummary=s.squad.members.map(m=>m.id+':'+(m.stressState||'steady')).join(' · ');
    const callout=s.lastCallout?'\nRADIO '+s.lastCallout.memberName+' : '+s.lastCallout.text:'';
    const key=JSON.stringify([s.sector,w.phase,w.mission.objectives,s.gear.ammoLoaded,s.gear.ammoReserve,Math.round(s.gear.torchBattery),Math.round(s.gear.welderFuel),s.gear.torchOn,s.stalker.mode,s.stalkerRoute.path,s.turrets.length,eSummary,sqSummary,s.squad.tacticalOrder?.type,s.environment.kind,Math.round(s.tension*100),trText,dText,callout,message]);
    if(key===lastHud)return;lastHud=key;
    document.querySelector('#mission-phase').textContent='Secteur '+s.sector+' · Phase : '+w.phase+dText+' · '+message;
    trackerEl.textContent=trText+'\nENV : '+s.environment.kind+' · IA Traqueur : '+s.stalker.mode+' ('+s.stalkerRoute.path.join('->')+') · Tension : '+Math.round(s.tension*100)+'%\nUnités : '+eSummary+'\nEscouade 3D : '+sqSummary+(s.squad.tacticalOrder?' [Ordre: '+s.squad.tacticalOrder.type+']':'')+callout;
    document.querySelector('#mission-objectives').replaceChildren(...w.mission.objectives.map(o=>{const li=document.createElement('li');li.textContent=({survey:'Reconnaissance S5',contact:'Contact S5'}[o.id]||o.id)+' : '+o.status;return li;}));
    document.querySelector('#mission-equipment').textContent='Munitions : '+s.gear.ammoLoaded+'/'+s.gear.ammoReserve+' · M240 : '+Math.round(s.gear.flamethrowerFuel)+'% · Torche : '+(s.gear.torchOn?'ON ':'OFF ')+Math.round(s.gear.torchBattery)+'% · Soudeuse : '+Math.round(s.gear.welderFuel)+'% · Tourelles : '+s.turrets.length+'/2 · GLB : '+view.glbAssetCount;
    document.querySelector('#mission-contact').textContent='Conduit S1<->S4 (Allongé) · Portes soudées : '+Object.keys(s.gear.doorSeals).length+' · Journal S2 : '+(s.adminLogRead?'lu':'non lu');
    return;
   }
   const key=JSON.stringify([w.phase,w.mission.objectives,w.weapon.loaded,w.weapon.reserve,w.contact.health,message]);
   if(key===lastHud)return;lastHud=key;
   document.querySelector('#mission-phase').textContent='Phase : '+w.phase+' · '+message;
   document.querySelector('#mission-objectives').replaceChildren(...w.mission.objectives.map(o=>{const li=document.createElement('li');li.textContent=({survey:'Reconnaissance',contact:'Contact'}[o.id]||o.id)+' : '+o.status;return li;}));
   document.querySelector('#mission-equipment').textContent='Équipement expérimental : '+w.weapon.loaded+' / '+w.weapon.reserve;
   document.querySelector('#mission-contact').textContent='Contact (état prototype) : '+w.contact.health+' %';
  }
  const lightingButton=document.createElement('button');lightingButton.textContent='Éclairage : normal';aside.append(lightingButton);
  listen(lightingButton,'click',()=>{const modes=['normal','emergency','dark'];const mode=modes[(modes.indexOf(view.lighting)+1)%modes.length];view.setLighting(mode);lightingButton.textContent='Éclairage : '+({normal:'normal',emergency:'secours',dark:'panne'}[mode]);});
  const circuitButtons=sixColony?[['a','Circuit A (S1/S2)'],['b','Circuit B (S3/S4)'],['c','Circuit C (S5/S6)']]:[['a','Arrivée'],['b','Maintenance']];
  for(const [id,label] of circuitButtons){const b=document.createElement('button');const refresh=()=>{b.textContent=label+' : '+(view.power.circuits[id]?'ON':'OFF');};refresh();aside.append(b);listen(b,'click',()=>{view.setSectorPower(id,!view.power.circuits[id]);refresh();lightingButton.textContent='Éclairage : '+view.lighting;});listen(lightingButton,'click',refresh);}
  const resize=()=>view.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  const toggle=()=>view.session.setMode(view.session.state.mode==='fps'?'tps':'fps');
  const door=()=>{if(sixColony){const r=view.toggleDoor();if(r?.accepted)synth.playDoorHydraulics(true);message=r?.accepted?'Porte actionnée':'Porte : '+(r?.reason||'hors portée');}else if(Math.abs(view.session.state.marine.z)<=2)view.toggleDoor();};
  const posture=()=>{const modes=['standing','crouched','prone'];const next=modes[(modes.indexOf(view.session.state.posture)+1)%modes.length];view.session.setPosture(next);};
  const postureButton=document.createElement('button');postureButton.textContent='Posture (C)';aside.append(postureButton);listen(postureButton,'click',posture);
  const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright',' ','shift','e','v','c','f','g','t','r','u']);
  listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;e.preventDefault();keys.add(k);if(!e.repeat&&k==='e')door();if(!e.repeat&&k==='v')toggle();if(!e.repeat&&k==='c')posture();if(!e.repeat&&sixColony&&k==='f'){const on=sixColony.toggleTorch();message='Torche : '+(on?'ON':'OFF');}if(!e.repeat&&sixColony&&k==='g'){const r=sixColony.weldNearbyDoor();if(r.ok)synth.playWelderArc();message=r.ok?'Porte soudée':'Soudure : '+(r.reason||'échec');}if(!e.repeat&&sixColony&&k==='u'){const r=sixColony.deployTurret();message=r.ok?'Tourelle '+r.turret.id+' posée':'Tourelles : '+r.reason;}if(!e.repeat&&sixColony&&k==='t'){const r=sixColony.useNearestTerminal();message=r.ok?'Terminal : '+r.terminalId:'Aucun terminal proche';}if(!e.repeat&&sixColony&&k==='r'){const r=sixColony.fireFlamethrower();if(r.ok)synth.playFlamethrowerWhoosh();message=r.ok?'M240 -> '+r.stalkerMode:'Carburant épuisé';}});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
  listen(window,'resize',resize);listen(document.querySelector('#door'),'click',door);listen(document.querySelector('#mode'),'click',toggle);
  listen(canvas,'click',()=>canvas.requestPointerLock?.());listen(document,'mousemove',e=>{if(document.pointerLockElement===canvas){view.session.turn(-e.movementX*.002);view.session.look(-e.movementY*.002);}});
  const touchKeys=new Set(),touch=document.createElement('section');
  touch.setAttribute('aria-label','Commandes tactiles');touch.style.cssText='position:fixed;bottom:12px;right:12px;display:grid;grid-template-columns:repeat(3, minmax(48px,1fr));gap:4px;touch-action:none;z-index:5';
  if(matchMedia('(pointer:coarse)').matches){
   document.body.append(touch);
   for(const [label,key] of [['Tourner gauche','arrowleft'],['Avancer','w'],['Tourner droite','arrowright'],['Gauche','a'],['Reculer','s'],['Droite','d'],['Saut',' '],['Course','shift'],['Regarder haut','look-up'],['Regarder bas','look-down']]){
    const b=document.createElement('button');b.textContent=label;b.style.touchAction='none';touch.append(b);
    const release=()=>touchKeys.delete(key);
    listen(b,'pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchKeys.add(key);});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(b,event,release);
   }
   listen(window,'blur',()=>touchKeys.clear());listen(document,'visibilitychange',()=>{if(document.hidden)touchKeys.clear();});
  }
  const has=(...k)=>k.some(x=>keys.has(x)||touchKeys.has(x));let last=performance.now(),acc=0;
  function loop(now){
   acc+=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
   while(acc>=1/60){view.session.turn((Number(has('arrowleft'))-Number(has('arrowright')))*.025);view.session.look((Number(has('look-up'))-Number(has('look-down')))*.025);view.session.step({forward:Number(has('w','z','arrowup'))-Number(has('s','arrowdown')),side:Number(has('d'))-Number(has('a','q')),jump:has(' '),sprint:has('shift')},1/60);acc-=1/60;}
   view.render();
   const s=view.session.state;
   if(sixColony&&synth.enabled&&s.tracker.pingIntervalMs&&now-lastPingAt>=s.tracker.pingIntervalMs){
    synth.playTrackerPing(s.tracker.nearestM,s.tracker.rangeM);lastPingAt=now;
   }
   status.textContent=s.mode.toUpperCase()+' · '+({standing:'Debout',crouched:'Accroupi',prone:'Allongé'}[s.posture]||'')+(sixColony?' · Secteur '+s.sector:' · Porte '+(s.open?'ouverte':'fermée'));
   if(activeColony){const w=activeColony.operation.world;updateHud(w);}
   frame=requestAnimationFrame(loop);
  }
  resize();frame=requestAnimationFrame(loop);
 }
}catch(e){cleanup();status.textContent='Initialisation impossible : '+e.message;}
