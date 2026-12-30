import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {H01_LOTS_V164,runH01Audit} from './audit-spee-h01-alien-base-v180.mjs';

test('H01 audit validates 720 frozen registry IDs, 8 lots, and reports partial status honestly when alien_base is unmounted',()=>{
 assert.equal(H01_LOTS_V164.length,8);
 const report=runH01Audit();
 assert.equal(report.ok,true);
 assert.equal(report.frozenRegistryTotal,720);
 assert.equal(report.alienBaseMounted,false);
 assert.equal(report.verified1To1Count,0);
 assert.ok(report.lots.every(l=>l.docPresent&&l.status==='PARTIAL_LOCAL_SNAPSHOTS_ONLY'));
});

test('H01 audit switches lots to READY_FOR_HUMAN_DIFF_REVIEW when an authorized alien_base directory is supplied',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'spee-h01-fixture-'));
 try{
  fs.writeFileSync(path.join(tmp,'entities.json'),JSON.stringify({entities:[{id:'m41a-pulse-rifle'},{id:'ud4l-cheyenne'}]}));
  const report=runH01Audit({alienBaseDir:tmp});
  assert.equal(report.ok,true);
  assert.equal(report.alienBaseMounted,true);
  assert.equal(report.alienBaseEntityCount,2);
  assert.deepEqual(report.alienBaseSampleIds,['m41a-pulse-rifle','ud4l-cheyenne']);
  assert.ok(report.lots.every(l=>l.status==='READY_FOR_HUMAN_DIFF_REVIEW'));
 }finally{
  fs.rmSync(tmp,{recursive:true,force:true});
 }
});
