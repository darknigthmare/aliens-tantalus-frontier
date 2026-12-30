import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { createBuildAssetFilter } from './build-asset-filter.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { ACTION_MEDIA_V253, ACTION_SOURCE_ONLY_V253, verifyReferenceActionAdmissionsV253 } from './public-xeno-reference-actions-v253.mjs';
import { verifyXenoReferenceActionsV253, XENO_REFERENCE_ACTIONS_BASELINE_V253 } from './audit-xeno-reference-actions-v253.mjs';
import { verifyXenoReferenceProductionV252 } from './audit-xeno-reference-production-v252.mjs';
import { XENO_TRIALS_REFERENCE_VARIANTS_V251 as fighters, ENEMY_REFERENCE_VARIANTS_V251 as profiles } from '../src/enemy-reference-variants-v251.js';
import { XENO_REFERENCE_ANIMATIONS_V252 as motion } from '../src/xeno-reference-animation-v252.js';
import { XENO_REFERENCE_ACTIONS_V253 as actions, XENO_LAB_FLIGHT_V253 as folded } from '../src/xeno-reference-actions-v253.js';
import { XENO_TRIALS_REFERENCE_SIGNATURES_V253 as techniques } from '../src/xeno-trials-reference-signatures-v253.js';
import { getXenoReferenceSoundPathsV253 } from '../src/xeno-trials-reference-sound-v253.js';
import { getXenoTrialsAnimationCoverageV199, getXenoTrialsRuntimeAnimationCoverage } from '../src/xeno-trials-animation-coverage-v199.js';
import { getXenoTrialsFighterAssetsV223 } from '../src/xeno-trials-offline-v223.js';
import { XENO_TRIALS_REPLAY_SOURCE_HASH_V232 } from '../src/xeno-trials-replay-v232.js';
import { XENO_TRIALS_REFERENCE_ROUTES_V253 } from '../src/xeno-trials-reference-routes-v253.js';

const root = fileURLToPath(new URL('../',import.meta.url));
const read = path => readFileSync(resolve(root,path));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const all = [...profiles,...motion,...ACTION_MEDIA_V253,...folded].map(a=>a.path);
const unknown = ['assets/audio/sfx/xeno-unknown-v253.wav','assets/openai/sprites/reference-actions-v253/extra.webp',
  'assets/openai/sprites/reference-actions-v253/extra/king-red-xeno.webp'];

test('only the 22 action sheets, three folded wing sheets and six sound files ship, never evidence or working files', async () => {
  assert.deepEqual(await verifyReferenceActionAdmissionsV253(root), {sheets:22,frames:264,foldedFrames:48,sounds:6});
  const filter = createBuildAssetFilter(root);
  for (const path of all) {
    assert.equal(isPublicDistributionPathV86(path.slice(1),{built:true}),true,path);
    assert.equal(filter(resolve(root,path.slice(1))),true,path);
  }
  for (const path of [...ACTION_SOURCE_ONLY_V253,...unknown]) {
    if (ACTION_SOURCE_ONLY_V253.has(path)) assert.ok(read(path).length,path);
    assert.equal(isPublicDistributionPathV86(path),ACTION_SOURCE_ONLY_V253.has(path),path);
    assert.equal(isPublicDistributionPathV86(path,{built:true}),false,path);
    assert.equal(filter(resolve(root,path)),false,path);
  }
});

test('each offline selection has exactly its own animation, gestures and family sounds', () => {
  const visual = JSON.parse(read('docs/forge/xeno-trials/reference-actions-v253.json'));
  assert.equal(visual.baseline,XENO_REFERENCE_ACTIONS_BASELINE_V253);
  assert.equal(visual.oneToOneCertified,false);
  assert.equal(visual.nativeMatches,374);
  assert.equal(visual.subjects.length,22);
  assert.equal(visual.foldedLab.length,3);
  for (const sheet of folded) {
    const row=visual.foldedLab.find(s=>s.id===sheet.profileId);
    assert.deepEqual(row.poses,sheet.frames.map(frame=>frame.id));
    assert.deepEqual(row.dimensions,[sheet.sourceWidth,sheet.sourceHeight]);
    assert.equal(row.path,sheet.path);
    assert.equal(row.webpSha256,sha(read(sheet.path.slice(1))));
  }
  for (const {id,profileId} of fighters) {
    const source = profiles.find(row=>row.id===profileId);
    const gait = motion.find(row=>row.profileId===profileId);
    const sheet = actions.find(row=>row.profileId===profileId);
    const note = visual.subjects.find(row=>row.id===profileId);
    assert.deepEqual(note.landmarks,source.referenceFeatures);
    assert.equal(note.nativeMatches,17);
    assert.deepEqual(note.techniques,techniques.filter(row=>row.fighterId===id).map(row=>row.label));
    assert.deepEqual(visual.actionOrder,sheet.frames.map(f=>f.id));
    const images = [source.path,gait.path,sheet.path];
    assert.deepEqual(images.map(path=>sha(read(path.slice(1)))),[note.neutralSha256,note.motionSha256,note.webpSha256]);
    assert.deepEqual(getXenoTrialsFighterAssetsV223(id).filter(path=>all.includes(path)).sort(),
      [...images,...getXenoReferenceSoundPathsV253(id)].sort(),id);
    const coverage = getXenoTrialsRuntimeAnimationCoverage(id);
    assert.ok(coverage.hasDrawnGestures && !getXenoTrialsAnimationCoverageV199(id).hasDrawnGestures,id);
    for (const [action,count] of Object.entries({light:4,heavy:4,special:4,hurt:2,ko:4,guard:2})) {
      const entry = coverage.states[action];
      if (gait.kind==='flight' && action==='guard') {
        assert.equal(coverage.drawnStates.includes(action),false);
        continue;
      }
      assert.equal(entry.renderKind,'drawn');
      assert.equal(entry.frameIds.length,count);
      assert.equal(entry.sources[0].path,sheet.path);
    }
    assert.equal(coverage.states[gait.kind==='flight'?'air':'walk'].sources[0].path,gait.path);
  }
});

test('the actual game worker caches all 75 optional files on demand and serves identical bytes offline', async () => {
  const origin = 'https://atf.test', cache = new Map(), events = {};
  let online = true;
  const ctx = {
    self:{location:{origin},addEventListener:(name,fn)=>{ events[name]=fn; }},
    Request,Response,URL,
    caches:{open:async()=>({
      match:async request=>cache.get(request.url)?.clone(),
      keys:async()=>Array.from(cache.keys(),path=>new Request(path)),
      put:async(request,response)=>cache.set(request.url,response),
      delete:async request=>cache.delete(request.url)
    })},
    fetch:async request=>{
      if (!online) throw new Error('Offline');
      const path = new URL(request.url).pathname;
      const mime = path.endsWith('.wav') ? 'audio/wav' : path.endsWith('.webp') ? 'image/webp' : 'image/png';
      return new Response(read(path.slice(1)),{headers:{'Content-Type':mime}});
    }
  };
  runInNewContext(read('sw.js')+'\nglobalThis.audit={shell:SHELL,media:[...REFERENCE_MEDIA_V253],verify:cacheableRequestV143}',ctx);
  assert.deepEqual(Array.from(ctx.audit.media).sort(),[...all].sort());
  assert.equal(new Set(all).size,75);
  for (const path of unknown) assert.equal(ctx.audit.verify(new Request(origin+'/'+path)),false);
  for (const path of all) {
    assert.equal(ctx.audit.shell.includes(path),false,path);
    assert.equal(ctx.audit.verify(new Request(origin+path+'?old=1')),false,path);
  }
  for (online of [true,false]) {
    for (const path of all) {
      let result,write;
      events.fetch({request:new Request(origin+path),respondWith:value=>{result=value;},waitUntil:value=>{write=value;}});
      const response = await result;
      assert.equal(response.status,200,path);
      assert.equal(sha(Buffer.from(await response.arrayBuffer())),sha(read(path.slice(1))),path);
      await write;
    }
    assert.equal(cache.size,75);
  }
});

test('the field report identifies actual playbacks, simulated inputs and comparable cold runs', () => {
  const report = JSON.parse(read('docs/forge/xeno-trials/reference-field-tests-v253.json'));
  assert.equal(report.replay.engine,XENO_TRIALS_REPLAY_SOURCE_HASH_V232);
  assert.deepEqual(report.operations,XENO_TRIALS_REFERENCE_ROUTES_V253.map(o=>o.id));
  assert.equal(report.device.physicalTested,false);
  assert.equal(report.device.layouts.length,21);
  assert.ok(report.device.layouts.every(l=>l.visible>=2 && l.buttons===16 && l.buttonSize.every(n=>n>=44)));
  assert.equal(report.audio.levels.length,6);
  assert.ok(report.audio.levels.every(l=>l.peak>0 && l.peak<1));
  const {before,after} = report.performance;
  assert.deepEqual(after.roster,before.roster);
  assert.equal(before.files,42);
  assert.equal(after.files,9);
  assert.ok(after.decodedRGBABytes<before.decodedRGBABytes && after.transferBytes<before.transferBytes);
  assert.equal(report.processMemory.browser,report.performance.browser);
  for (const stage of ['before','after']) {
    const {beforeStartBytes,finishBytes,medianFinishBytes,medianDeltaBytes} = report.processMemory[stage];
    assert.equal(beforeStartBytes.length,7);
    assert.equal(finishBytes.length,7);
    assert.ok([...beforeStartBytes,...finishBytes].every(n=>Number.isSafeInteger(n) && n>0));
    const delta = finishBytes.map((n,i)=>n-beforeStartBytes[i]);
    assert.equal(medianFinishBytes,[...finishBytes].sort((a,b)=>a-b)[3]);
    assert.equal(medianDeltaBytes,delta.sort((a,b)=>a-b)[3]);
  }
  assert.equal(report.lab.profile,'pose-v195-robot-xeno-obsidian');
  assert.deepEqual(report.lab.runs.map(r=>[r.viewport.width,r.viewport.height,r.key,r.shots,r.ammoReserve,r.kills]),
    [[1366,768,'T',14,1588,1],[390,844,'R',14,1588,1]]);
});

test('current bytes recover V252 and reject independent changes to the runtime, action art, sounds and measurements', () => {
  const result = verifyXenoReferenceActionsV253(read);
  assert.equal(result.baseline,XENO_REFERENCE_ACTIONS_BASELINE_V253);
  assert.equal(result.historicalApprovalsTransferred,false);
  assert.equal(verifyXenoReferenceProductionV252(read).historicalApprovalsTransferred,false);
  for (const path of ['sw.js','src/xeno-trials-runtime-v96.js',actions[0].path.slice(1),
    ACTION_MEDIA_V253.at(-1).path.slice(1),'docs/forge/xeno-trials/reference-field-tests-v253.json'])
    assert.throws(()=>verifyXenoReferenceActionsV253(p=>p===path ? Buffer.concat([read(p),Buffer.from('change')]) : read(p)),
      /Unreviewed V253/);
});
