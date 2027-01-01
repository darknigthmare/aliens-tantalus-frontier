// Continuous playable Chapters 01-03 of the Marche d'Ophir main campaign (OR-11 -> OR-14) (V168/V172/V180).
// Strictly deployed on original Frontier worlds (homageSite: false); inter-scene persistence wired to QuestRecord ledger.
import {createQuestLedger,registerQuest,advanceQuestStage,settleQuest} from './quests.mjs';
import {createDistressJournal} from './distress-journal.mjs';

export const OPHIR_CHAPTERS_01_03=Object.freeze([
 {
  id:'ch01-vesta6-briefing',chapter:1,worldId:'OR-11',homageSite:false,
  title:'Ch. 01 — Briefing Maj. Nadia Koury & Saut FTL (VESTA-6)',
  sceneRoute:'./deck.html?mission=hub-vesta6',
  mechanics:['fetch_delivery','investigate_track'],
  stages:['briefing_koury','armory_prep','ftl_hypersleep_jump'],
  rewardCurrency:'uscm_req',rewardAmount:150
 },
 {
  id:'ch02-silent-colony',chapter:2,worldId:'OR-12',homageSite:false,
  title:'Ch. 02 — Opération Silent Colony (OR-12)',
  sceneRoute:'./deck.html?mission=silent-colony-6&distress=2179',
  mechanics:['investigate_track','clear_secure','escort_protect'],
  stages:['read_s2_log','s5_recon_contact','tactical_choice','extract_or12'],
  rewardCurrency:'uscm_req',rewardAmount:300
 },
 {
  id:'ch03-uscss-alcor',chapter:3,worldId:'OR-14',homageSite:false,
  title:'Ch. 03 — Épave USCSS Alcor 0-G (OR-14)',
  sceneRoute:'./deck.html?mission=zero-g-alcor',
  mechanics:['stealth_infiltrate','diegetic_puzzle','fetch_delivery'],
  stages:['board_alcor_zerog','airlock_power_puzzle','recover_alcor_blackbox','return_vesta6'],
  rewardCurrency:'uscm_req',rewardAmount:450
 }
].map(c=>Object.freeze({...c,mechanics:Object.freeze([...c.mechanics]),stages:Object.freeze([...c.stages])})));

export const OPHIR_TACTICAL_CHOICES=Object.freeze(['rescue_survivors','secure_wy_data']);

function buildInitialLedger(){
 let l=createQuestLedger({uscmRequisitions:100,civilCredits:500});
 for(const ch of OPHIR_CHAPTERS_01_03){
  l=registerQuest(l,{
   id:ch.id,title:ch.title,role:'main',mechanics:[...ch.mechanics],
   worldId:ch.worldId,homageSite:false,
   stages:ch.stages.map(id=>({id})),
   rewardCurrency:ch.rewardCurrency,rewardAmount:ch.rewardAmount
  });
 }
 return l;
}

export function createOphirCampaignSession(checkpoint=null){
 let ledger=buildInitialLedger();
 let activeChapter=1;
 let unlockedChapters=[1];
 let tacticalChoice=null;
 let factionDelta={uscm:0,colonists:0,weyland_yutani:0};
 let hypersleepCount=0;
 let blackboxRecovered=false;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||!checkpoint.ledger||!Number.isSafeInteger(checkpoint.activeChapter)||checkpoint.activeChapter<1||checkpoint.activeChapter>3)throw Error('Invalid Ophir campaign checkpoint');
  ledger=structuredClone(checkpoint.ledger);
  activeChapter=checkpoint.activeChapter;
  unlockedChapters=[...(checkpoint.unlockedChapters??[1])];
  tacticalChoice=checkpoint.tacticalChoice??null;
  factionDelta={...factionDelta,...checkpoint.factionDelta};
  hypersleepCount=checkpoint.hypersleepCount??0;
  blackboxRecovered=Boolean(checkpoint.blackboxRecovered);
 }
 const chapterByNum=n=>OPHIR_CHAPTERS_01_03.find(c=>c.chapter===n);
 return {
  get chapters(){return OPHIR_CHAPTERS_01_03;},
  get state(){
   const current=chapterByNum(activeChapter);
   const quest=ledger.quests[current.id];
   return {
    activeChapter,
    activeChapterId:current.id,
    activeWorldId:current.worldId,
    activeSceneRoute:current.sceneRoute,
    unlockedChapters:[...unlockedChapters],
    tacticalChoice,
    factionDelta:{...factionDelta},
    hypersleepCount,
    blackboxRecovered,
    uscmRequisitions:ledger.uscmRequisitions,
    civilCredits:ledger.civilCredits,
    completedChapters:OPHIR_CHAPTERS_01_03.filter(c=>ledger.quests[c.id]?.status==='completed').map(c=>c.chapter),
    currentQuest:structuredClone(quest),
    campaignArcComplete:OPHIR_CHAPTERS_01_03.every(c=>ledger.quests[c.id]?.status==='completed')
   };
  },
  selectChapter(num){
   if(!unlockedChapters.includes(num))return {ok:false,reason:'chapter_locked'};
   activeChapter=num;
   return {ok:true,activeChapter,route:chapterByNum(num).sceneRoute};
  },
  completeStage(chapterNum,stageId,{choice=null}={}){
   const ch=chapterByNum(chapterNum);
   if(!ch)throw Error('Unknown chapter');
   if(!unlockedChapters.includes(chapterNum))return {ok:false,reason:'chapter_locked'};
   if(stageId==='tactical_choice'){
    if(!OPHIR_TACTICAL_CHOICES.includes(choice))return {ok:false,reason:'choice_required'};
    tacticalChoice=choice;
    if(choice==='rescue_survivors'){factionDelta.colonists+=25;factionDelta.uscm+=10;factionDelta.weyland_yutani-=15;}
    else{factionDelta.weyland_yutani+=25;factionDelta.colonists-=20;factionDelta.uscm+=5;}
   }
   if(stageId==='ftl_hypersleep_jump')hypersleepCount+=1;
   if(stageId==='recover_alcor_blackbox')blackboxRecovered=true;
   ledger=advanceQuestStage(ledger,ch.id,stageId);
   let settled=false;
   if(ledger.quests[ch.id].status==='ready_to_settle'){
    ledger=settleQuest(ledger,ch.id);
    settled=true;
    const next=chapterNum+1;
    if(next<=3&&!unlockedChapters.includes(next))unlockedChapters.push(next);
    if(next<=3)activeChapter=next;
   }
   return {ok:true,chapter:chapterNum,stageId,settled,activeChapter,uscmRequisitions:ledger.uscmRequisitions};
  },
  checkpoint(){
   return {
    version:1,ledger:structuredClone(ledger),activeChapter,
    unlockedChapters:[...unlockedChapters],tacticalChoice,
    factionDelta:{...factionDelta},hypersleepCount,blackboxRecovered
   };
  }
 };
}

// Extended Marche d'Ophir Campaign: Chapters 01-08 (OR-11 -> OR-36) + 4 Crew Loyalty Quests & Ending Matrix (V168/V182).
export const OPHIR_CHAPTERS_01_08=Object.freeze([
 ...OPHIR_CHAPTERS_01_03,
 {
  id:'ch04-cendres-mining',chapter:4,worldId:'OR-17',homageSite:false,
  title:'Ch. 04 — Avant-poste minier Cendres (OR-17)',
  sceneRoute:'./deck.html?mission=silent-colony-6&distress=2180',
  mechanics:['investigate_track','stealth_infiltrate'],
  stages:['audit_seegson_sabotage','extract_miners'],
  rewardCurrency:'uscm_req',rewardAmount:350
 },
 {
  id:'ch05-borealis-relay',chapter:5,worldId:'OR-22',homageSite:false,
  title:'Ch. 05 — Relais FTL Borealis & Blocus UPP (OR-22)',
  sceneRoute:'./deck.html?mission=frontier-war',
  mechanics:['clear_secure','diegetic_puzzle'],
  stages:['counter_emp_jamming','restore_ftl_beacon'],
  rewardCurrency:'uscm_req',rewardAmount:400
 },
 {
  id:'ch06-styx-quarantine',chapter:6,worldId:'OR-27',homageSite:false,
  title:'Ch. 06 — Station de quarantaine Styx (OR-27)',
  sceneRoute:'./deck.html?mission=zero-g-alcor',
  mechanics:['escort_protect','stealth_infiltrate'],
  stages:['seal_bio_wing','purge_or_sample'],
  rewardCurrency:'uscm_req',rewardAmount:450
 },
 {
  id:'ch07-wy-upp-blockade',chapter:7,worldId:'OR-31',homageSite:false,
  title:'Ch. 07 — Blocus corporatif WY / UPP (OR-31)',
  sceneRoute:'./deck.html?mission=frontier-war',
  mechanics:['clear_secure','fetch_delivery'],
  stages:['board_blockade_frigate','seize_special_order'],
  rewardCurrency:'uscm_req',rewardAmount:500
 },
 {
  id:'ch08-solstice-hive',chapter:8,worldId:'OR-36',homageSite:false,
  title:'Ch. 08 — Ruche centrale Solstice (OR-36)',
  sceneRoute:'./deck.html?mission=vehicle-ops',
  mechanics:['clear_secure','escort_protect','diegetic_puzzle'],
  stages:['breach_processor_core','final_solstice_dilemma'],
  rewardCurrency:'uscm_req',rewardAmount:750
 }
].map(c=>Object.freeze({...c,mechanics:Object.freeze([...c.mechanics]),stages:Object.freeze([...c.stages])})));

export const CREW_LOYALTY_ARCS=Object.freeze([
 {id:'loyalty-lindholm',memberId:'lindholm',title:'Loyauté — Sgt. Henrik Lindholm (Convoi perdu OR-17)',worldId:'OR-17',mechanics:['escort_protect'],stages:['recover_dogtags','debrief_lindholm'],rewardCurrency:'uscm_req',rewardAmount:180},
 {id:'loyalty-zielinski',memberId:'zielinski',title:'Loyauté — Cpl. Tomasz Zielinski (Piste du Traqueur)',worldId:'OR-22',mechanics:['investigate_track'],stages:['track_vent_nest','calibrate_m314'],rewardCurrency:'uscm_req',rewardAmount:180},
 {id:'loyalty-alden3',memberId:'alden3',title:'Loyauté — ALDEN-3 (Conflit DirectiveStack 937)',worldId:'OR-27',mechanics:['diegetic_puzzle'],stages:['audit_directive_stack','resolve_alden_protocol'],rewardCurrency:'uscm_req',rewardAmount:220},
 {id:'loyalty-marceau',memberId:'marceau',title:'Loyauté — Dr. Hélène Marceau (Protocole Quarantaine)',worldId:'OR-27',mechanics:['fetch_delivery'],stages:['secure_medpod_serum','sign_ethics_report'],rewardCurrency:'civil_credits',rewardAmount:300}
].map(a=>Object.freeze({...a,mechanics:Object.freeze([...a.mechanics]),stages:Object.freeze([...a.stages])})));

function buildExtendedLedger(){
 let l=createQuestLedger({uscmRequisitions:100,civilCredits:500});
 for(const ch of OPHIR_CHAPTERS_01_08){
  l=registerQuest(l,{id:ch.id,title:ch.title,role:'main',mechanics:[...ch.mechanics],worldId:ch.worldId,homageSite:false,stages:ch.stages.map(id=>({id})),rewardCurrency:ch.rewardCurrency,rewardAmount:ch.rewardAmount});
 }
 for(const arc of CREW_LOYALTY_ARCS){
  l=registerQuest(l,{id:arc.id,title:arc.title,role:'major_side',mechanics:[...arc.mechanics],worldId:arc.worldId,homageSite:false,stages:arc.stages.map(id=>({id})),rewardCurrency:arc.rewardCurrency,rewardAmount:arc.rewardAmount});
 }
 return l;
}

export function createOphirExtendedCampaignSession(checkpoint=null){
 let ledger=buildExtendedLedger();
 let activeChapter=1;
 let unlockedChapters=[1];
 let choices={or12:null,aldenDirective:null,solsticeEnd:null};
 let factionDelta={uscm:0,colonists:0,weyland_yutani:0,upp:0};
 let loyalMembers=[];
 if(checkpoint!==null){
  if(checkpoint?.version!==2||!checkpoint.ledger||!Number.isSafeInteger(checkpoint.activeChapter)||checkpoint.activeChapter<1||checkpoint.activeChapter>8)throw Error('Invalid extended Ophir checkpoint');
  ledger=structuredClone(checkpoint.ledger);
  activeChapter=checkpoint.activeChapter;
  unlockedChapters=[...(checkpoint.unlockedChapters??[1])];
  choices={...choices,...checkpoint.choices};
  factionDelta={...factionDelta,...checkpoint.factionDelta};
  loyalMembers=[...(checkpoint.loyalMembers??[])];
 }
 const chByNum=n=>OPHIR_CHAPTERS_01_08.find(c=>c.chapter===n);
 const computeEnding=()=>{
  if(!OPHIR_CHAPTERS_01_08.every(c=>ledger.quests[c.id]?.status==='completed'))return 'in_progress';
  if(choices.solsticeEnd==='orbital_purge'&&loyalMembers.length<2)return 'pyrrhic_quarantine';
  if(choices.or12==='secure_wy_data'&&choices.aldenDirective==='obey_wy')return 'corporate_shadow';
  if(loyalMembers.length>=3&&choices.or12==='rescue_survivors'&&choices.aldenDirective==='protect_crew')return 'frontier_free';
  return 'uscm_shield';
 };
 return {
  chapters:OPHIR_CHAPTERS_01_08,
  loyaltyArcs:CREW_LOYALTY_ARCS,
  get state(){
   const cur=chByNum(activeChapter);
   return {
    activeChapter,activeChapterId:cur.id,activeWorldId:cur.worldId,activeSceneRoute:cur.sceneRoute,
    unlockedChapters:[...unlockedChapters],
    completedChapters:OPHIR_CHAPTERS_01_08.filter(c=>ledger.quests[c.id]?.status==='completed').map(c=>c.chapter),
    loyalMembers:[...loyalMembers],
    choices:{...choices},
    factionDelta:{...factionDelta},
    uscmRequisitions:ledger.uscmRequisitions,
    civilCredits:ledger.civilCredits,
    endingBranch:computeEnding(),
    currentQuest:structuredClone(ledger.quests[cur.id])
   };
  },
  completeChapterStage(chapterNum,stageId,{choice=null}={}){
   const ch=chByNum(chapterNum);
   if(!ch)throw Error('Unknown chapter');
   if(!unlockedChapters.includes(chapterNum))return {ok:false,reason:'chapter_locked'};
   if(stageId==='tactical_choice'){
    if(!OPHIR_TACTICAL_CHOICES.includes(choice))return {ok:false,reason:'choice_required'};
    choices.or12=choice;
    if(choice==='rescue_survivors'){factionDelta.colonists+=25;factionDelta.uscm+=10;factionDelta.weyland_yutani-=15;}
    else{factionDelta.weyland_yutani+=25;factionDelta.colonists-=20;}
   }
   if(stageId==='final_solstice_dilemma'){
    if(!['civilian_evac_then_purge','orbital_purge'].includes(choice))return {ok:false,reason:'choice_required'};
    choices.solsticeEnd=choice;
    if(choice==='civilian_evac_then_purge'){factionDelta.colonists+=30;factionDelta.uscm+=15;}
    else{factionDelta.uscm+=5;factionDelta.colonists-=35;}
   }
   if(stageId==='counter_emp_jamming')factionDelta.upp-=10;
   ledger=advanceQuestStage(ledger,ch.id,stageId);
   let settled=false;
   if(ledger.quests[ch.id].status==='ready_to_settle'){
    ledger=settleQuest(ledger,ch.id);settled=true;
    const next=chapterNum+1;
    if(next<=8&&!unlockedChapters.includes(next))unlockedChapters.push(next);
    if(next<=8)activeChapter=next;
   }
   return {ok:true,chapter:chapterNum,stageId,settled,activeChapter,endingBranch:computeEnding()};
  },
  completeLoyaltyArc(arcId,{aldenChoice=null}={}){
   const arc=CREW_LOYALTY_ARCS.find(a=>a.id===arcId);
   if(!arc)throw Error('Unknown loyalty arc');
   if(ledger.quests[arcId].status==='completed')return {ok:false,reason:'already_completed'};
   if(arcId==='loyalty-alden3'){
    if(!['protect_crew','obey_wy'].includes(aldenChoice))return {ok:false,reason:'alden_directive_choice_required'};
    choices.aldenDirective=aldenChoice;
    if(aldenChoice==='protect_crew'){factionDelta.uscm+=15;factionDelta.weyland_yutani-=20;}
    else{factionDelta.weyland_yutani+=20;factionDelta.uscm-=10;}
   }
   for(const st of arc.stages)ledger=advanceQuestStage(ledger,arcId,st);
   ledger=settleQuest(ledger,arcId);
   if(!loyalMembers.includes(arc.memberId))loyalMembers.push(arc.memberId);
   return {ok:true,arcId,memberId:arc.memberId,loyalCount:loyalMembers.length,endingBranch:computeEnding()};
  },
  checkpoint(){
   return {version:2,ledger:structuredClone(ledger),activeChapter,unlockedChapters:[...unlockedChapters],choices:{...choices},factionDelta:{...factionDelta},loyalMembers:[...loyalMembers]};
  }
 };
}

// Complete 12-Chapter Marche d'Ophir Main Campaign (OR-11 -> OR-41) + 4 Persistent Epilogues (V151/V168/V184).
// Strictly on original Frontier worlds (homageSite: false); unlocks open perpetual career on Ch.12 completion.
export const OPHIR_CHAPTERS_01_12=Object.freeze([
 ...OPHIR_CHAPTERS_01_08,
 {
  id:'ch09-solstice-outpost',chapter:9,worldId:'OR-41',homageSite:false,
  title:'Ch. 09 — Le premier avant-poste Solstice (OR-41)',
  sceneRoute:'./deck.html?mode=colony-builder',
  mechanics:['fetch_delivery','diegetic_puzzle','escort_protect'],
  stages:['survey_solstice_pad','establish_p1_life_support','secure_settler_drop'],
  rewardCurrency:'civil_credits',rewardAmount:600
 },
 {
  id:'ch10-living-colony',chapter:10,worldId:'OR-41',homageSite:false,
  title:'Ch. 10 — Une colonie prend vie & Griefs ouvriers (OR-41)',
  sceneRoute:'./deck.html?mode=colony-builder',
  mechanics:['investigate_track','fetch_delivery'],
  stages:['audit_worker_charter','arbitrate_wy_quotas'],
  rewardCurrency:'civil_credits',rewardAmount:750
 },
 {
  id:'ch11-fragile-network',chapter:11,worldId:'OR-41',homageSite:false,
  title:'Ch. 11 — Réseau fragile (OR-41 <-> OR-22 <-> OR-11)',
  sceneRoute:'./deck.html?mission=frontier-war',
  mechanics:['fetch_delivery','escort_protect','clear_secure'],
  stages:['escort_o2_convoy','reignite_ophir_relay'],
  rewardCurrency:'uscm_req',rewardAmount:650
 },
 {
  id:'ch12-long-frontier',chapter:12,worldId:'OR-41',homageSite:false,
  title:'Ch. 12 — La longue frontière : Climax Vespera / Solstice (OR-41)',
  sceneRoute:'./deck.html?mission=tactical-ecology',
  mechanics:['clear_secure','escort_protect','investigate_track','diegetic_puzzle'],
  stages:['coordinate_fleet_defense','resolve_ophir_charter'],
  rewardCurrency:'uscm_req',rewardAmount:1000
 }
].map(c=>Object.freeze({...c,mechanics:Object.freeze([...c.mechanics]),stages:Object.freeze([...c.stages])})));

export const OPHIR_EPILOGUES=Object.freeze({
 frontier_free:Object.freeze({
  branch:'frontier_free',
  title:'Charte libre de la Marche d\'Ophir',
  axes:{crewCivils:'Civils évacués et autonomes',institution:'Charte coloniale indépendante ratifiée devant l\'ICC',containment:'Confinement transparent vérifié par le Dr Marceau'},
  perpetualBonus:'trade_autonomy'
 }),
 uscm_shield:Object.freeze({
  branch:'uscm_shield',
  title:'Bouclier USCM de la Frontière',
  axes:{crewCivils:'Garnison USCM maintenue sur OR-41',institution:'Juridiction UA Allied Command stabilisée',containment:'Quarantaine militaire stricte sur OR-12 et OR-36'},
  perpetualBonus:'fleet_requisition'
 }),
 corporate_shadow:Object.freeze({
  branch:'corporate_shadow',
  title:'Ombre corporative Weyland-Yutani',
  axes:{crewCivils:'Colons soumis aux parts et quotas WY',institution:'Concession WY étendue avec clauses spéciales',containment:'Échantillons classifiés sous Directive 937'},
  perpetualBonus:'corporate_stipend'
 }),
 pyrrhic_quarantine:Object.freeze({
  branch:'pyrrhic_quarantine',
  title:'Quarantaine pyrrhique d\'Ophir',
  axes:{crewCivils:'Lourdes pertes civiles lors de la purge orbitale',institution:'Secteur placé en zone d\'exclusion UA/ICC',containment:'Foyer stérilisé mais stigmates persistants'},
  perpetualBonus:'hazard_salvage'
 })
});

export function buildOphirEpilogue(branch,factionDelta,loyalMembers){
 const template=OPHIR_EPILOGUES[branch]??null;
 if(!template)return null;
 return {
  ...template,
  loyalCount:loyalMembers.length,
  factionSummary:{...factionDelta},
  perpetualCareerUnlocked:true
 };
}

export const CREW_LOYALTY_ARCS_ALL_7=Object.freeze([
 ...CREW_LOYALTY_ARCS,
 {id:'loyalty-deshmukh',memberId:'deshmukh',title:'Loyauté — Lt. Priya Deshmukh (« Chaîne rompue »)',worldId:'OR-22',mechanics:['escort_protect','investigate_track'],stages:['review_ua_order','escort_civilian_shuttle'],rewardCurrency:'uscm_req',rewardAmount:200},
 {id:'loyalty-mensah',memberId:'mensah',title:'Loyauté — Tech. Kwame Mensah (« Sous la coque »)',worldId:'OR-14',mechanics:['diegetic_puzzle','fetch_delivery'],stages:['eva_relay_patch','stabilize_hull_bus'],rewardCurrency:'civil_credits',rewardAmount:260},
 {id:'loyalty-morales',memberId:'morales',title:'Loyauté — Admin. Esteban Morales (« Charte d\'Ophir »)',worldId:'OR-41',mechanics:['investigate_track','fetch_delivery'],stages:['audit_colony_debt','file_icc_charter'],rewardCurrency:'civil_credits',rewardAmount:320}
].map(a=>Object.freeze({...a,mechanics:Object.freeze([...a.mechanics]),stages:Object.freeze([...a.stages])})));

export const FACTION_ARCS_5=Object.freeze([
 {id:'faction-uscm-ua',faction:'uscm',title:'Arc Faction — USCM / UA Allied Command (Logistique frontalière)',worldId:'OR-11',mechanics:['fetch_delivery','clear_secure'],stages:['inspect_supply_manifest','clear_pirate_beacon','ratify_garrison_pact'],rewardCurrency:'uscm_req',rewardAmount:260},
 {id:'faction-weyland-yutani',faction:'weyland_yutani',title:'Arc Faction — Weyland-Yutani (Clauses & concessions)',worldId:'OR-17',mechanics:['investigate_track','stealth_infiltrate'],stages:['decrypt_wy_clause','inspect_specimen_vault','negotiate_concession'],rewardCurrency:'civil_credits',rewardAmount:400},
 {id:'faction-seegson',faction:'seegson',title:'Arc Faction — Seegson (Colonies économiques & Working Joes)',worldId:'OR-22',mechanics:['diegetic_puzzle','fetch_delivery'],stages:['audit_apollo_node','deliver_seegson_parts','certify_joe_safety'],rewardCurrency:'civil_credits',rewardAmount:320},
 {id:'faction-upp-3we',faction:'upp',title:'Arc Faction — UPP & Three World Empire (Détente frontalière)',worldId:'OR-31',mechanics:['escort_protect','investigate_track'],stages:['establish_hotline','escort_border_envoys','sign_detente_accord'],rewardCurrency:'uscm_req',rewardAmount:240},
 {id:'faction-colonists-cmb',faction:'colonists',title:'Arc Faction — Colons indépendants & Colonial Marshal Bureau',worldId:'OR-41',mechanics:['escort_protect','clear_secure'],stages:['protect_water_convoy','resolve_marshal_warrant','ratify_family_rights'],rewardCurrency:'civil_credits',rewardAmount:360}
].map(f=>Object.freeze({...f,mechanics:Object.freeze([...f.mechanics]),stages:Object.freeze([...f.stages])})));

function buildCompleteLedger(){
 let l=createQuestLedger({uscmRequisitions:100,civilCredits:500});
 for(const ch of OPHIR_CHAPTERS_01_12){
  l=registerQuest(l,{id:ch.id,title:ch.title,role:'main',mechanics:[...ch.mechanics],worldId:ch.worldId,homageSite:false,stages:ch.stages.map(id=>({id})),rewardCurrency:ch.rewardCurrency,rewardAmount:ch.rewardAmount});
 }
 for(const arc of CREW_LOYALTY_ARCS_ALL_7){
  l=registerQuest(l,{id:arc.id,title:arc.title,role:'major_side',mechanics:[...arc.mechanics],worldId:arc.worldId,homageSite:false,stages:arc.stages.map(id=>({id})),rewardCurrency:arc.rewardCurrency,rewardAmount:arc.rewardAmount});
 }
 for(const farc of FACTION_ARCS_5){
  l=registerQuest(l,{id:farc.id,title:farc.title,role:'major_side',mechanics:[...farc.mechanics],worldId:farc.worldId,homageSite:false,stages:farc.stages.map(id=>({id})),rewardCurrency:farc.rewardCurrency,rewardAmount:farc.rewardAmount});
 }
 return l;
}

export function createOphirCompleteCampaignSession(checkpoint=null){
 let ledger=buildCompleteLedger();
 let activeChapter=1;
 let unlockedChapters=[1];
 let choices={or12:null,aldenDirective:null,solsticeEnd:null,workerCharter:null,ophirCharter:null};
 let factionDelta={uscm:0,colonists:0,weyland_yutani:0,upp:0,seegson:0};
 let loyalMembers=[];
 let completedFactionArcs=[];
 if(checkpoint!==null){
  if(checkpoint?.version!==3||!checkpoint.ledger||!Number.isSafeInteger(checkpoint.activeChapter)||checkpoint.activeChapter<1||checkpoint.activeChapter>12)throw Error('Invalid complete Ophir checkpoint');
  ledger=structuredClone(checkpoint.ledger);
  // Ensure legacy v3 checkpoints still have newly added loyalty/faction quests available
  for(const arc of [...CREW_LOYALTY_ARCS_ALL_7,...FACTION_ARCS_5]){
   if(!ledger.quests[arc.id]){
    ledger=registerQuest(ledger,{id:arc.id,title:arc.title,role:'major_side',mechanics:[...arc.mechanics],worldId:arc.worldId,homageSite:false,stages:arc.stages.map(id=>({id})),rewardCurrency:arc.rewardCurrency,rewardAmount:arc.rewardAmount});
   }
  }
  activeChapter=checkpoint.activeChapter;
  unlockedChapters=[...(checkpoint.unlockedChapters??[1])];
  choices={...choices,...checkpoint.choices};
  factionDelta={...factionDelta,...checkpoint.factionDelta};
  loyalMembers=[...(checkpoint.loyalMembers??[])];
  completedFactionArcs=[...(checkpoint.completedFactionArcs??[])];
 }
 const chByNum=n=>OPHIR_CHAPTERS_01_12.find(c=>c.chapter===n);
 const computeEnding=()=>{
  if(!OPHIR_CHAPTERS_01_12.every(c=>ledger.quests[c.id]?.status==='completed'))return 'in_progress';
  if(choices.solsticeEnd==='orbital_purge'&&loyalMembers.length<2)return 'pyrrhic_quarantine';
  if((choices.or12==='secure_wy_data'&&choices.aldenDirective==='obey_wy')||choices.ophirCharter==='wy_concession')return 'corporate_shadow';
  if(loyalMembers.length>=3&&choices.or12==='rescue_survivors'&&choices.aldenDirective==='protect_crew'&&choices.ophirCharter!=='uscm_protectorate')return 'frontier_free';
  return 'uscm_shield';
 };
 return {
  chapters:OPHIR_CHAPTERS_01_12,
  distress:createDistressJournal(()=>ledger,l=>{ledger=l;}),
  loyaltyArcs:CREW_LOYALTY_ARCS_ALL_7,
  factionArcs:FACTION_ARCS_5,
  get state(){
   const cur=chByNum(activeChapter);
   const endingBranch=computeEnding();
   return {
    activeChapter,activeChapterId:cur.id,activeWorldId:cur.worldId,activeSceneRoute:cur.sceneRoute,
    unlockedChapters:[...unlockedChapters],
    completedChapters:OPHIR_CHAPTERS_01_12.filter(c=>ledger.quests[c.id]?.status==='completed').map(c=>c.chapter),
    loyalMembers:[...loyalMembers],
    totalLoyaltyArcs:CREW_LOYALTY_ARCS_ALL_7.length,
    completedFactionArcs:[...completedFactionArcs],
    totalFactionArcs:FACTION_ARCS_5.length,
    choices:{...choices},
    factionDelta:{...factionDelta},
    uscmRequisitions:ledger.uscmRequisitions,
    civilCredits:ledger.civilCredits,
    endingBranch,
    epilogue:buildOphirEpilogue(endingBranch,factionDelta,loyalMembers),
    perpetualCareerUnlocked:endingBranch!=='in_progress',
    currentQuest:structuredClone(ledger.quests[cur.id])
   };
  },
  completeChapterStage(chapterNum,stageId,{choice=null}={}){
   const ch=chByNum(chapterNum);
   if(!ch)throw Error('Unknown chapter');
   if(!unlockedChapters.includes(chapterNum))return {ok:false,reason:'chapter_locked'};
   if(stageId==='tactical_choice'){
    if(!OPHIR_TACTICAL_CHOICES.includes(choice))return {ok:false,reason:'choice_required'};
    choices.or12=choice;
    if(choice==='rescue_survivors'){factionDelta.colonists+=25;factionDelta.uscm+=10;factionDelta.weyland_yutani-=15;}
    else{factionDelta.weyland_yutani+=25;factionDelta.colonists-=20;}
   }
   if(stageId==='final_solstice_dilemma'){
    if(!['civilian_evac_then_purge','orbital_purge'].includes(choice))return {ok:false,reason:'choice_required'};
    choices.solsticeEnd=choice;
    if(choice==='civilian_evac_then_purge'){factionDelta.colonists+=30;factionDelta.uscm+=15;}
    else{factionDelta.uscm+=5;factionDelta.colonists-=35;}
   }
   if(stageId==='arbitrate_wy_quotas'){
    if(!['colonist_rights','wy_quotas'].includes(choice))return {ok:false,reason:'choice_required'};
    choices.workerCharter=choice;
    if(choice==='colonist_rights'){factionDelta.colonists+=20;factionDelta.weyland_yutani-=15;}
    else{factionDelta.weyland_yutani+=20;factionDelta.colonists-=15;}
   }
   if(stageId==='resolve_ophir_charter'){
    if(!['independent_charter','uscm_protectorate','wy_concession'].includes(choice))return {ok:false,reason:'choice_required'};
    choices.ophirCharter=choice;
    if(choice==='independent_charter'){factionDelta.colonists+=25;}
    else if(choice==='uscm_protectorate'){factionDelta.uscm+=25;}
    else{factionDelta.weyland_yutani+=30;factionDelta.colonists-=20;}
   }
   if(stageId==='counter_emp_jamming')factionDelta.upp-=10;
   ledger=advanceQuestStage(ledger,ch.id,stageId);
   let settled=false;
   if(ledger.quests[ch.id].status==='ready_to_settle'){
    ledger=settleQuest(ledger,ch.id);settled=true;
    const next=chapterNum+1;
    if(next<=12&&!unlockedChapters.includes(next))unlockedChapters.push(next);
    if(next<=12)activeChapter=next;
   }
   const endingBranch=computeEnding();
   return {ok:true,chapter:chapterNum,stageId,settled,activeChapter,endingBranch,epilogue:buildOphirEpilogue(endingBranch,factionDelta,loyalMembers)};
  },
  completeLoyaltyArc(arcId,{aldenChoice=null}={}){
   const arc=CREW_LOYALTY_ARCS_ALL_7.find(a=>a.id===arcId);
   if(!arc)throw Error('Unknown loyalty arc');
   if(ledger.quests[arcId].status==='completed')return {ok:false,reason:'already_completed'};
   if(arcId==='loyalty-alden3'){
    if(!['protect_crew','obey_wy'].includes(aldenChoice))return {ok:false,reason:'alden_directive_choice_required'};
    choices.aldenDirective=aldenChoice;
    if(aldenChoice==='protect_crew'){factionDelta.uscm+=15;factionDelta.weyland_yutani-=20;}
    else{factionDelta.weyland_yutani+=20;factionDelta.uscm-=10;}
   }
   if(arcId==='loyalty-deshmukh')factionDelta.uscm+=12;
   if(arcId==='loyalty-mensah')factionDelta.colonists+=10;
   if(arcId==='loyalty-morales'){factionDelta.colonists+=18;factionDelta.weyland_yutani-=10;}
   for(const st of arc.stages)ledger=advanceQuestStage(ledger,arcId,st);
   ledger=settleQuest(ledger,arcId);
   if(!loyalMembers.includes(arc.memberId))loyalMembers.push(arc.memberId);
   return {ok:true,arcId,memberId:arc.memberId,loyalCount:loyalMembers.length,endingBranch:computeEnding()};
  },
  completeFactionArc(arcId,{stance='cooperate'}={}){
   const farc=FACTION_ARCS_5.find(a=>a.id===arcId);
   if(!farc)throw Error('Unknown faction arc');
   if(!['cooperate','audit'].includes(stance))throw Error('Invalid faction stance');
   if(ledger.quests[arcId].status==='completed')return {ok:false,reason:'already_completed'};
   for(const st of farc.stages)ledger=advanceQuestStage(ledger,arcId,st);
   ledger=settleQuest(ledger,arcId);
   if(!completedFactionArcs.includes(arcId))completedFactionArcs.push(arcId);
   const delta=stance==='cooperate'?18:8;
   factionDelta[farc.faction]=(factionDelta[farc.faction]??0)+delta;
   return {ok:true,arcId,faction:farc.faction,stance,completedCount:completedFactionArcs.length,factionDelta:{...factionDelta}};
  },
  checkpoint(){
   return {version:3,ledger:structuredClone(ledger),activeChapter,unlockedChapters:[...unlockedChapters],choices:{...choices},factionDelta:{...factionDelta},loyalMembers:[...loyalMembers],completedFactionArcs:[...completedFactionArcs]};
  }
 };
}



