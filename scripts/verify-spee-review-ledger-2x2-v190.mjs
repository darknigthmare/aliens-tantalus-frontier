import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {REVIEW_STATUSES,createHuman1To1ReviewLedger} from '../src/spee/core/review-ledger.mjs';
import {compose2x2ContactSheets} from './compose-spee-2x2-review-sheets-v190.mjs';

test('Human VERIFIED_1TO1 approval ledger strictly starts at 0/30, blocks non-human self-certification, and accepts signed human review',()=>{
 assert.deepEqual(REVIEW_STATUSES,['PENDING_HUMAN_REVIEW','CHANGES_REQUESTED','VERIFIED_1TO1']);
 const ledger=createHuman1To1ReviewLedger();
 assert.equal(ledger.state.totalAssets,30);
 assert.equal(ledger.state.verified1To1Count,0);
 assert.equal(ledger.state.pendingCount,30);
 assert.equal(ledger.state.allVerified,false);

 const validSha='a'.repeat(64);
 const botAttempt=ledger.recordDecision('m41a-pulse-rifle',{
  status:'VERIFIED_1TO1',reviewerId:'codex-auto',reviewerKind:'agent',
  primaryReference:'Aliens (1986) Hero Prop M41A',contactSheetSha256:validSha,
  reviewedAtIso:'2026-12-26T08:00:00Z'
 });
 assert.equal(botAttempt.ok,false);
 assert.equal(botAttempt.reason,'automated_self_certification_forbidden');
 assert.equal(ledger.state.verified1To1Count,0);

 const badSha=ledger.recordDecision('m41a-pulse-rifle',{
  status:'VERIFIED_1TO1',reviewerId:'owner',reviewerKind:'human',
  primaryReference:'Aliens (1986) Hero Prop M41A',contactSheetSha256:'not-hex',
  reviewedAtIso:'2026-12-26T08:00:00Z'
 });
 assert.equal(badSha.ok,false);
 assert.equal(badSha.reason,'invalid_contact_sheet_sha256');

 const okHuman=ledger.recordDecision('m41a-pulse-rifle',{
  status:'VERIFIED_1TO1',reviewerId:'owner-darknigthmare',reviewerKind:'human',
  primaryReference:'Aliens (1986) Hero Prop M41A + Technical Manual p.42',
  contactSheetSha256:validSha,reviewedAtIso:'2026-12-26T08:00:00Z',notes:'Silhouette checked'
 });
 assert.equal(okHuman.ok,true);
 assert.equal(ledger.state.verified1To1Count,1);

 const restored=createHuman1To1ReviewLedger(ledger.checkpoint());
 assert.equal(restored.state.verified1To1Count,1);
 const tampered=ledger.checkpoint();
 tampered.records['m41a-pulse-rifle'].reviewerKind='agent';
 assert.throws(()=>createHuman1To1ReviewLedger(tampered),/Non-human VERIFIED_1TO1/);
});

test('2x2 PNG contact-sheet composer stitches 4 WebGL angle tiles into labeled 1280x798 PNG and emits 0-verified SHA-256 ledger',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'spee-2x2-test-'));
 const inDir=path.join(tmp,'in');
 const outDir=path.join(tmp,'out');
 fs.mkdirSync(inDir,{recursive:true});
 try{
  execFileSync('python3',['-c',`
import sys, os
from PIL import Image
d = sys.argv[1]
colors = {"front": (20,40,60), "side": (30,60,40), "top": (60,30,40), "iso34": (40,40,70)}
for k, c in colors.items():
    Image.new("RGB", (320, 180), c).save(os.path.join(d, f"m41a-pulse-rifle-{k}.png"), "PNG")
`,inDir]);
  const res=compose2x2ContactSheets({inDir,outDir,assetIds:['m41a-pulse-rifle']});
  assert.equal(res.ok,true);
  assert.equal(res.composedCount,1);
  assert.equal(res.verified1To1Count,0);
  const pngPath=path.join(outDir,'m41a-pulse-rifle-2x2.png');
  assert.ok(fs.existsSync(pngPath));
  const raw=fs.readFileSync(pngPath);
  assert.deepEqual([...raw.subarray(0,4)],[0x89,0x50,0x4E,0x47]);
  assert.match(res.sheets[0].sha256,/^[a-f0-9]{64}$/);
  const ledgerJson=JSON.parse(fs.readFileSync(res.ledgerPath,'utf8'));
  assert.equal(ledgerJson.verified1To1Count,0);
  assert.equal(ledgerJson.composedSheets.length,1);
 }finally{
  fs.rmSync(tmp,{recursive:true,force:true});
 }
});
