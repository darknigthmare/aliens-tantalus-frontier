import test from 'node:test';
import assert from 'node:assert/strict';
import {OPHIR_CHAPTERS_01_03,createOphirCampaignSession} from '../src/spee/core/campaign-ophir.mjs';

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
