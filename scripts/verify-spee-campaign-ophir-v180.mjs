import test from 'node:test';
import assert from 'node:assert/strict';
import {
 OPHIR_CHAPTERS_01_03,createOphirCampaignSession,
 OPHIR_CHAPTERS_01_08,CREW_LOYALTY_ARCS,createOphirExtendedCampaignSession,
 OPHIR_CHAPTERS_01_12,OPHIR_EPILOGUES,createOphirCompleteCampaignSession
} from '../src/spee/core/campaign-ophir.mjs';

test('Marche d\'Ophir Ch.01-03 runs exclusively on original Frontier worlds OR-11..OR-14 and unlocks sequentially',()=>{
 assert.equal(OPHIR_CHAPTERS_01_03.length,3);
 assert.ok(OPHIR_CHAPTERS_01_03.every(c=>c.homageSite===false&&c.worldId.startsWith('OR-')));

 const c=createOphirCampaignSession();
 assert.equal(c.state.activeChapter,1);
 assert.equal(c.state.activeWorldId,'OR-11');
 assert.equal(c.selectChapter(2).reason,'chapter_locked');
 assert.equal(c.completeStage(2,'read_s2_log').reason,'chapter_locked');

 // Chapter 1: VESTA-6 briefing -> armory -> FTL hypersleep jump unlocks Chapter 2
 assert.equal(c.completeStage(1,'briefing_koury').ok,true);
 assert.equal(c.completeStage(1,'armory_prep').ok,true);
 const ch1End=c.completeStage(1,'ftl_hypersleep_jump');
 assert.equal(ch1End.settled,true);
 assert.equal(c.state.activeChapter,2);
 assert.equal(c.state.hypersleepCount,1);
 assert.equal(c.state.uscmRequisitions,250);

 // Chapter 2: Silent Colony (OR-12) requires explicit tactical choice
 assert.equal(c.completeStage(2,'read_s2_log').ok,true);
 assert.equal(c.completeStage(2,'s5_recon_contact').ok,true);
 assert.equal(c.completeStage(2,'tactical_choice').reason,'choice_required');
 assert.equal(c.completeStage(2,'tactical_choice',{choice:'rescue_survivors'}).ok,true);
 assert.equal(c.state.factionDelta.colonists,25);
 assert.equal(c.state.factionDelta.weyland_yutani,-15);
 const ch2End=c.completeStage(2,'extract_or12');
 assert.equal(ch2End.settled,true);
 assert.equal(c.state.activeChapter,3);
 assert.equal(c.state.activeWorldId,'OR-14');

 // Chapter 3: USCSS Alcor 0-G -> puzzle -> blackbox -> return VESTA-6
 assert.equal(c.completeStage(3,'board_alcor_zerog').ok,true);
 assert.equal(c.completeStage(3,'airlock_power_puzzle').ok,true);
 assert.equal(c.completeStage(3,'recover_alcor_blackbox').ok,true);
 assert.equal(c.state.blackboxRecovered,true);
 const ch3End=c.completeStage(3,'return_vesta6');
 assert.equal(ch3End.settled,true);
 assert.equal(c.state.campaignArcComplete,true);
 assert.equal(c.state.uscmRequisitions,1000);

 // Checkpoint v1 roundtrip & validation
 const snap=JSON.parse(JSON.stringify(c.checkpoint()));
 const restored=createOphirCampaignSession(snap);
 assert.deepEqual(restored.state,c.state);
 assert.throws(()=>createOphirCampaignSession({...snap,version:2}));
 assert.throws(()=>createOphirCampaignSession({...snap,activeChapter:9}));
});

test('secure_wy_data tactical choice shifts faction standings toward Weyland-Yutani',()=>{
 const c=createOphirCampaignSession();
 for(const st of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.completeStage(1,st);
 c.completeStage(2,'read_s2_log');
 c.completeStage(2,'s5_recon_contact');
 c.completeStage(2,'tactical_choice',{choice:'secure_wy_data'});
 assert.equal(c.state.tacticalChoice,'secure_wy_data');
 assert.equal(c.state.factionDelta.weyland_yutani,25);
 assert.equal(c.state.factionDelta.colonists,-20);
});

test('Extended Marche d\'Ophir Ch.01-08 and 4 crew loyalty arcs compute dynamic ending branches and persist checkpoint v2',()=>{
 assert.equal(OPHIR_CHAPTERS_01_08.length,8);
 assert.equal(CREW_LOYALTY_ARCS.length,4);
 assert.ok(OPHIR_CHAPTERS_01_08.every(ch=>ch.homageSite===false));

 const ext=createOphirExtendedCampaignSession();
 assert.equal(ext.state.endingBranch,'in_progress');
 assert.equal(ext.completeLoyaltyArc('loyalty-alden3').reason,'alden_directive_choice_required');
 assert.equal(ext.completeLoyaltyArc('loyalty-lindholm').ok,true);
 assert.equal(ext.completeLoyaltyArc('loyalty-zielinski').ok,true);
 assert.equal(ext.completeLoyaltyArc('loyalty-marceau').ok,true);
 assert.equal(ext.completeLoyaltyArc('loyalty-alden3',{aldenChoice:'protect_crew'}).ok,true);
 assert.equal(ext.state.loyalMembers.length,4);

 // Progress all 8 chapters cleanly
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
 for(const [ch,st,opts] of seq)assert.equal(ext.completeChapterStage(ch,st,opts).ok,true);
 assert.equal(ext.state.completedChapters.length,8);
 assert.equal(ext.state.endingBranch,'frontier_free');

 const snap=JSON.parse(JSON.stringify(ext.checkpoint()));
 assert.deepEqual(createOphirExtendedCampaignSession(snap).state,ext.state);
 assert.throws(()=>createOphirExtendedCampaignSession({...snap,version:1}));
});

test('Complete Marche d\'Ophir Ch.01-12 completes OR-11..OR-41, emits persistent epilogue, unlocks perpetual career, and persists checkpoint v3',()=>{
 assert.equal(OPHIR_CHAPTERS_01_12.length,12);
 assert.equal(Object.keys(OPHIR_EPILOGUES).length,4);
 assert.ok(OPHIR_CHAPTERS_01_12.every(ch=>ch.homageSite===false&&ch.worldId.startsWith('OR-')));

 const full=createOphirCompleteCampaignSession();
 assert.equal(full.state.perpetualCareerUnlocked,false);
 assert.equal(full.state.epilogue,null);
 for(const arc of ['loyalty-lindholm','loyalty-zielinski','loyalty-marceau'])assert.equal(full.completeLoyaltyArc(arc).ok,true);
 assert.equal(full.completeLoyaltyArc('loyalty-alden3',{aldenChoice:'protect_crew'}).ok,true);

 const seq=[
  [1,'briefing_koury'],[1,'armory_prep'],[1,'ftl_hypersleep_jump'],
  [2,'read_s2_log'],[2,'s5_recon_contact'],[2,'tactical_choice',{choice:'rescue_survivors'}],[2,'extract_or12'],
  [3,'board_alcor_zerog'],[3,'airlock_power_puzzle'],[3,'recover_alcor_blackbox'],[3,'return_vesta6'],
  [4,'audit_seegson_sabotage'],[4,'extract_miners'],
  [5,'counter_emp_jamming'],[5,'restore_ftl_beacon'],
  [6,'seal_bio_wing'],[6,'purge_or_sample'],
  [7,'board_blockade_frigate'],[7,'seize_special_order'],
  [8,'breach_processor_core'],[8,'final_solstice_dilemma',{choice:'civilian_evac_then_purge'}],
  [9,'survey_solstice_pad'],[9,'establish_p1_life_support'],[9,'secure_settler_drop'],
  [10,'audit_worker_charter'],[10,'arbitrate_wy_quotas',{choice:'colonist_rights'}],
  [11,'escort_o2_convoy'],[11,'reignite_ophir_relay'],
  [12,'coordinate_fleet_defense'],[12,'resolve_ophir_charter',{choice:'independent_charter'}]
 ];
 for(const [ch,st,opts] of seq)assert.equal(full.completeChapterStage(ch,st,opts).ok,true);
 assert.equal(full.state.completedChapters.length,12);
 assert.equal(full.state.endingBranch,'frontier_free');
 assert.equal(full.state.perpetualCareerUnlocked,true);
 assert.equal(full.state.epilogue.perpetualBonus,'trade_autonomy');

 const snap=JSON.parse(JSON.stringify(full.checkpoint()));
 assert.deepEqual(createOphirCompleteCampaignSession(snap).state,full.state);
 assert.throws(()=>createOphirCompleteCampaignSession({...snap,version:2}));
});


