// Continuous playable Chapters 01-03 of the Marche d'Ophir main campaign (OR-11 -> OR-14) (V168/V172/V180).
// Strictly deployed on original Frontier worlds (homageSite: false); inter-scene persistence wired to QuestRecord ledger.
import {createQuestLedger,registerQuest,advanceQuestStage,settleQuest} from './quests.mjs';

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
