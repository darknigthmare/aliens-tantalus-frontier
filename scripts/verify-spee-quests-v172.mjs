import test from 'node:test';
import assert from 'node:assert/strict';
import {createFranchiseHomageAtlas,resolveSystem} from '../src/spee/core/galaxy.mjs';
import {
 QUEST_ROLES,
 QUEST_MECHANICS,
 DISTRESS_PHASES,
 createQuestLedger,
 registerQuest,
 advanceQuestStage,
 settleQuest,
 pushDynamicIncident,
 pruneExpiredIncidents,
 generateDistressMission,
 advanceDistressPhase
} from '../src/spee/core/quests.mjs';

test('physical franchise homage locations live at their real astronomical systems and are blocked from main campaign',()=>{
 const atlas=createFranchiseHomageAtlas(2179);
 assert.equal(atlas.size,6);
 const zeta2=resolveSystem(2179,[39,0,-1],atlas);
 assert.equal(zeta2.starSystem,'Zeta² Reticuli');
 assert.equal(zeta2.physicalLocation,true);
 assert.equal(zeta2.homageSite,true);
 assert.equal(zeta2.mainCampaignAllowed,false);
 const moons=zeta2.planets[0].moons.map(m=>m.id);
 assert.deepEqual(moons,['lv-426','lv-223']);

 const kg348=resolveSystem(2179,[39,1,-1],atlas);
 assert.equal(kg348.planets[0].stations[0].id,'sevastopol-station');

 const auriga=resolveSystem(2179,[0,0,120],atlas);
 assert.deepEqual(auriga.eraRange,[2381,2381]);

 const ledger=createQuestLedger();
 assert.throws(()=>registerQuest(ledger,{
  id:'illegal-main-lv426',
  role:'main',
  mechanics:['investigate_track'],
  worldId:'lv-426',
  homageSite:true,
  stages:[{id:'s1'}],
  rewardCurrency:'uscm_req',
  rewardAmount:100
 }),/Physical homage site cannot be assigned to main campaign quest/);
});

test('quest ledger validates all 4 narrative roles x 6 mechanics, dual currency separation, and anti-duplication',()=>{
 assert.equal(QUEST_ROLES.includes('main'),true);
 assert.equal(QUEST_ROLES.includes('major_side'),true);
 assert.equal(QUEST_ROLES.includes('contract_bounty'),true);
 assert.equal(QUEST_ROLES.includes('dynamic_event'),true);
 assert.equal(QUEST_MECHANICS.length,6);

 let ledger=createQuestLedger({uscmRequisitions:50,civilCredits:100});
 ledger=registerQuest(ledger,{
  id:'ophir-ch03',
  role:'main',
  mechanics:['investigate_track','stealth_infiltrate','diegetic_puzzle'],
  worldId:'OR-11',
  homageSite:false,
  stages:[{id:'signal'},{id:'extract'}],
  rewardCurrency:'uscm_req',
  rewardAmount:120
 });
 ledger=registerQuest(ledger,{
  id:'contract-beryl-cargo',
  role:'contract_bounty',
  mechanics:['fetch_delivery','escort_protect'],
  worldId:'OR-14',
  homageSite:false,
  stages:[{id:'deliver'}],
  rewardCurrency:'civil_credits',
  rewardAmount:350
 });
 ledger=advanceQuestStage(ledger,'ophir-ch03','signal');
 ledger=advanceQuestStage(ledger,'ophir-ch03','extract');
 ledger=settleQuest(ledger,'ophir-ch03');
 assert.equal(ledger.uscmRequisitions,170);
 assert.equal(ledger.civilCredits,100);
 assert.throws(()=>settleQuest(ledger,'ophir-ch03'),/Quest cannot be settled/);

 ledger=advanceQuestStage(ledger,'contract-beryl-cargo','deliver');
 ledger=settleQuest(ledger,'contract-beryl-cargo');
 assert.equal(ledger.civilCredits,450);

 ledger=pushDynamicIncident(ledger,{id:'inc-1',triggerZone:'OR-14',kind:'eev_distress',expiresTick:100});
 assert.equal(pruneExpiredIncidents(ledger,50).incidents.length,1);
 assert.equal(pruneExpiredIncidents(ledger,100).incidents.length,0);
});

test('dynamic distress mission enforces clear 4-phase loop: distress_signal -> orbital_descent -> complex_exploration -> pressured_extraction -> extracted',()=>{
 assert.deepEqual(DISTRESS_PHASES,['distress_signal','orbital_descent','complex_exploration','pressured_extraction','extracted']);
 const m0=generateDistressMission(4242);
 assert.deepEqual(m0,generateDistressMission(4242));
 assert.equal(m0.phase,'distress_signal');
 assert.equal(m0.homageSite,false);
 assert.throws(()=>advanceDistressPhase(m0,{accepted:false}),/must be accepted/);
 const m1=advanceDistressPhase(m0,{accepted:true});
 assert.equal(m1.phase,'orbital_descent');
 const m2=advanceDistressPhase(m1,{landed:true});
 assert.equal(m2.phase,'complex_exploration');
 assert.throws(()=>advanceDistressPhase(m2,{}),/Complete objective or trigger emergency abort/);
 const m3=advanceDistressPhase(m2,{objectiveCompleted:true});
 assert.equal(m3.phase,'pressured_extraction');
 assert.ok(m3.pressureLevel>=0.8);
 assert.throws(()=>advanceDistressPhase(m3,{boardedDropship:true,elapsedSec:999}),/Extraction window missed/);
 const m4=advanceDistressPhase(m3,{boardedDropship:true,elapsedSec:45});
 assert.equal(m4.phase,'extracted');
});
