import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {USCM_EXPEDITIONS_21,EXPEDITION_HAZARDS,EXPEDITION_3D_PROFILES_21,getExpedition3dProfile,validateExpeditionsCatalog,createExpeditionBoardSession} from '../src/spee/core/expeditions.mjs';
import {CANONICAL_ASSET_SPECS_V184} from '../src/spee/core/glb-builder.mjs';
import {auditAlienBaseSnapshotBundle} from './audit-spee-h01-alien-base-v180.mjs';
import {classifyBranchDiffPaths,runMainIntegrationReadinessAudit} from './audit-spee-main-readiness-v188.mjs';

test('All 21 USCM expeditions (including E04-E21) define valid 3D GLB scenes, planetary hazard modifiers, mitigation, and full archival completion',()=>{
 const val=validateExpeditionsCatalog();
 assert.equal(val.ok,true);
 assert.equal(val.count,21);
 assert.equal(val.hazardsCovered.length,EXPEDITION_HAZARDS.length);

 for(const exp of USCM_EXPEDITIONS_21){
  const prof=getExpedition3dProfile(exp.id);
  assert.ok(EXPEDITION_3D_PROFILES_21[exp.id]);
  assert.ok(prof.theme&&Number.isInteger(prof.theme.bg));
  for(const glbId of prof.glbs){
   assert.ok(CANONICAL_ASSET_SPECS_V184[glbId],'Unknown GLB in expedition '+exp.id+': '+glbId);
  }
 }

 const board=createExpeditionBoardSession();
 // Run E15 (abyssal_pressure) hazard drain before and after mitigation
 board.startExpedition('E15',2182);
 const drainBefore=board.stepHazardTick(2);
 assert.ok(drainBefore.drainApplied>0&&drainBefore.suitIntegrityPct<100);
 const mit=board.mitigateActiveHazard();
 assert.equal(mit.hazardMitigated,true);
 const drainAfter=board.stepHazardTick(2);
 assert.equal(drainAfter.drainApplied,0);

 // Complete all remaining E04-E21 (18 expeditions) cleanly
 for(const exp of USCM_EXPEDITIONS_21.slice(3)){
  const res=board.completeExpeditionNow(exp.id,2182);
  assert.equal(res.settled,true);
 }
 assert.equal(board.state.completedCount,18);
 assert.equal(board.state.unlockedRewards.length,18);

 // Checkpoint v1 preserves archived runs & rewards
 const restored=createExpeditionBoardSession(JSON.parse(JSON.stringify(board.checkpoint())));
 assert.equal(restored.state.completedCount,18);
 assert.deepEqual(restored.state.completedIds,board.state.completedIds);
});

test('H01 offline bundle validator and main-integration readiness audit preserve strict boundaries without bypassing HTTP 403',()=>{
 // Synthetic fixture test ONLY — never claims real darknigthmare/alien_base access
 const tmpDir=fs.mkdtempSync(path.join(os.tmpdir(),'spee-h01-bundle-'));
 try{
  const bundlePath=path.join(tmpDir,'synthetic-alien-base-export.json');
  fs.writeFileSync(bundlePath,JSON.stringify({
   sourceCommit:'synthetic-fixture-0000',
   entities:[
    {id:'AB-CHRONO-01',lotId:'H01-VER-01'},
    {id:'AB-ARSENAL-M41A',lotId:'H01-VER-06'},
    {id:'AB-BESTIARY-XX121',lotId:'H01-VER-07'}
   ]
  }));
  const res=auditAlienBaseSnapshotBundle(bundlePath);
  assert.equal(res.ok,true);
  assert.equal(res.bundleEntityCount,3);
  assert.equal(res.autoApprovedCount,0);
  assert.equal(res.humanReviewRequired,true);
  assert.equal(res.verified1To1Count,0);
  assert.equal(res.lotMatches.find(l=>l.id==='H01-VER-06').status,'READY_FOR_HUMAN_DIFF_REVIEW');
 }finally{
  fs.rmSync(tmpDir,{recursive:true,force:true});
 }

 // Branch classification & real repository main-readiness diagnostic
 const cls=classifyBranchDiffPaths(['docs/spee/V188.md','src/spee/core/arsenal-1to1.mjs','scripts/verify-public-release-v86.mjs','src/app.js']);
 assert.equal(cls.speeIsolated.length,2);
 assert.deepEqual(cls.legacyReleasePlumbing,['scripts/verify-public-release-v86.mjs']);
 assert.deepEqual(cls.unexpectedLegacyRuntime,['src/app.js']);

 const live=runMainIntegrationReadinessAudit();
 assert.equal(live.ok,true);
 assert.deepEqual(live.unexpectedLegacyRuntime,[]);
 assert.equal(live.h01Summary.frozenRegistryTotal,720);
 assert.equal(live.h01Summary.verified1To1Count,0);
});
