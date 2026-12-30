import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {computeReviewCameraPose,buildReviewStudioPlan,exportReviewContactSheets} from './export-spee-1to1-contact-sheets-v188.mjs';

test('4-angle metric 1:1 review studio plan covers all 30 GLB assets (120 views) with zero false VERIFIED_1TO1 certification',()=>{
 const poseSmall=computeReviewCameraPose([0.28,0.22,0.14],'front');
 const poseHuge=computeReviewCameraPose([50,65,385],'iso34');
 assert.ok(poseSmall.distanceM>0.3&&poseSmall.distanceM<3);
 assert.ok(poseHuge.distanceM>300);
 assert.equal(poseSmall.gridStepM,0.1);
 assert.equal(poseHuge.gridStepM,20);

 const plan=buildReviewStudioPlan();
 assert.equal(plan.ok,true);
 assert.equal(plan.totalAssets,30);
 assert.equal(plan.totalViews,120);
 assert.equal(plan.maxMetricErrorM,0);
 assert.equal(plan.verified1To1Count,0);
 assert.equal(plan.humanReviewRequired,true);
 assert.ok(plan.assets.every(a=>a.cameraPoses.length===4&&a.humanReviewStatus==='PENDING_HUMAN_REVIEW'));

 // Deterministic SVG + JSON contact sheet export into isolated temp directory
 const tmpDir=fs.mkdtempSync(path.join(os.tmpdir(),'spee-1to1-sheets-'));
 try{
  const exp=exportReviewContactSheets(tmpDir);
  assert.equal(exp.ok,true);
  assert.equal(exp.writtenCount,30);
  assert.equal(exp.verified1To1Count,0);
  const idx=JSON.parse(fs.readFileSync(exp.indexPath,'utf8'));
  assert.equal(idx.totalAssets,30);
  assert.equal(idx.verified1To1Count,0);
  const sampleSvg=fs.readFileSync(path.join(tmpDir,'m41a-pulse-rifle-4angles.svg'),'utf8');
  assert.ok(sampleSvg.includes('VERIFIED_1TO1=FALSE')&&sampleSvg.includes('FRONT')&&sampleSvg.includes('ISO34'));
 }finally{
  fs.rmSync(tmpDir,{recursive:true,force:true});
 }
});
