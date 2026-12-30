import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import {
  ALIENS1986_MAIN_BASELINE_V116, ALIENS1986_MAIN_SUCCESSORS_V116,
  reviewedAliens1986MainDigestV116, verifyAliens1986MainSuccessionV116,
  RIVER_OF_PAIN_SUCCESSORS_20261125, reviewedRiverOfPainDigest20261125,
  verifyRiverOfPainSuccession20261125, reviewedEarthMainDigestV12, EARTH_MAIN_SUCCESSORS_V12,
  MAIN_TANTALUS_MERGE_BASELINE_20261129, MAIN_TANTALUS_MERGE_SUCCESSORS_20261129,
  reviewedMainTantalusMergeDigest20261129, verifyMainTantalusMergeSuccession20261129,
} from './audit-native-qa-resources-v187.mjs';
import { reviewedCurrentPostPasse12Bytes20270102 } from './post-passe12-recovery-20261205.mjs';

// Historical source witness; only exact reviewed launcher edits are removed.
const read = path => reviewedCurrentPostPasse12Bytes20270102(path, readFileSync(new URL('../' + path, import.meta.url)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

test('Aliens continues exactly seven main files while preserving all five Fleuve endpoints', () => {
  assert.equal(ALIENS1986_MAIN_BASELINE_V116, '334fe15ba0b7e01de277a13bfc025b208163882d');
  assert.deepEqual(Object.keys(ALIENS1986_MAIN_SUCCESSORS_V116).sort(), [
    'index.html', 'package.json', 'scripts/build.mjs', 'scripts/dev.mjs',
    'scripts/verify-public-release-v86.mjs', 'src/app.js', 'src/title-screen-v61.js',
  ]);
  for (const [path, receipt] of Object.entries(RIVER_OF_PAIN_SUCCESSORS_20261125)) {
    assert.equal(ALIENS1986_MAIN_SUCCESSORS_V116[path].previousSha256, receipt.currentSha256, path);
    assert.equal(reviewedRiverOfPainDigest20261125(path, receipt.previousSha256), sha(read(path)), path);
  }
  assert.deepEqual(verifyRiverOfPainSuccession20261125(read), {
    successors: 5, recoveredDlcVersion: '0.9.0-candidate.1', historicalEvidenceTransferred: false,
  });
  assert.deepEqual(verifyAliens1986MainSuccessionV116(read), {
    successors: 7, historicalEvidenceTransferred: false,
  });
  // The native keyboard QA is a reviewed tooling change; the seven host receipts stay unchanged.
  assert.equal(sha(read('scripts/qa-title-compositions-v163.py')),
    reviewedEarthMainDigestV12('scripts/qa-title-compositions-v163.py', '83a2cea01f17149d8a512c265604b572dac653c704001903989e66b8c94ecdba'), 'Unreviewed native title keyboard QA bytes');
});

test('the new succession rejects fabricated predecessors and changed source bytes', () => {
  for (const [path, receipt] of Object.entries(ALIENS1986_MAIN_SUCCESSORS_V116)) {
    for (const forged of ['0'.repeat(64), receipt.currentSha256]) {
      assert.throws(() => reviewedAliens1986MainDigestV116(path, forged), /Broken Aliens main predecessor/);
    }
    const changed = target => target === path
      ? Buffer.concat([read(target), Buffer.from('\n/* unreviewed */')]) : read(target);
    assert.throws(() => verifyAliens1986MainSuccessionV116(changed), /Unreviewed Aliens main source bytes/);
  }
  assert.equal(reviewedAliens1986MainDigestV116('src/unrelated.js', 'unchanged'), 'unchanged');
});

test('the V187 module relays only to the declared Tantalus and combined bible chains and has no self receipt', () => {
  const path = 'scripts/audit-native-qa-resources-v187.mjs';
  assert.deepEqual([...read(path).toString().matchAll(/from\s+['"]([^'"]*audit-[^'"]*)['"]/g)].map(m => m[1]).sort(),
    ['./audit-dlc-avp-2004-20261125.mjs', './audit-tantalus-priorities-v188.mjs', './audit-xeno-trials-completion-v186.mjs']);
  assert.equal(Object.hasOwn(ALIENS1986_MAIN_SUCCESSORS_V116, path), false);
  assert.equal(Object.hasOwn(RIVER_OF_PAIN_SUCCESSORS_20261125, path), false);
  assert.equal(Object.hasOwn(MAIN_TANTALUS_MERGE_SUCCESSORS_20261129, path), false);
});

test('the main-to-Tantalus merge continues exactly the published main endpoints', () => {
  assert.equal(MAIN_TANTALUS_MERGE_BASELINE_20261129, '847809c74262ada7040d055b945d3417d231b22f');
  const mainPinned = new Set([...Object.keys(EARTH_MAIN_SUCCESSORS_V12), ...Object.keys(ALIENS1986_MAIN_SUCCESSORS_V116),
    ...Object.keys(RIVER_OF_PAIN_SUCCESSORS_20261125), 'scripts/verify-public-release-v86.mjs']);
  assert.ok(Object.keys(MAIN_TANTALUS_MERGE_SUCCESSORS_20261129).length > 0);
  for (const [path, receipt] of Object.entries(MAIN_TANTALUS_MERGE_SUCCESSORS_20261129)) {
    assert.ok(mainPinned.has(path), 'only paths pinned by the main chain continue: ' + path);
    // The predecessor is the endpoint the main chain had reached before the merge.
    const earth = EARTH_MAIN_SUCCESSORS_V12[path];
    if (earth) assert.equal(receipt.previousSha256, earth.currentSha256, path);
    assert.equal(sha(read(path)), reviewedMainTantalusMergeDigest20261129(path, receipt.previousSha256), path);
    for (const forged of ['0'.repeat(64), receipt.currentSha256])
      assert.throws(() => reviewedMainTantalusMergeDigest20261129(path, forged), /Broken main-to-Tantalus merge predecessor/);
  }
  assert.deepEqual(verifyMainTantalusMergeSuccession20261129(read), {
    successors: Object.keys(MAIN_TANTALUS_MERGE_SUCCESSORS_20261129).length, historicalEvidenceTransferred: false });
  for (const path of Object.keys(MAIN_TANTALUS_MERGE_SUCCESSORS_20261129)) {
    const changed = target => target === path ? Buffer.concat([read(target), Buffer.from('\n/* unreviewed */')]) : read(target);
    assert.throws(() => verifyMainTantalusMergeSuccession20261129(changed), /Unreviewed main-to-Tantalus merge bytes/);
  }
  for (const path of ['constructor', 'src/unrelated.js'])
    assert.equal(reviewedMainTantalusMergeDigest20261129(path, 'unchanged'), 'unchanged');
});
