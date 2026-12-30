import { reviewedCurrentPostPasse12Bytes20270102 } from './post-passe12-recovery-20261205.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BIBLES_CONTINUATION_BASELINE_20261202 as baseline,
  BIBLES_CONTINUATION_SUCCESSORS_20261202 as receipts,
  reviewedBiblesContinuationDigest20261202 as reviewed,
  verifyBiblesContinuation20261202 as verify,
  avpHostRuntimeSources20261125 as runtimeView } from './audit-dlc-avp-2004-20261125.mjs';

const readSource = path => reviewedCurrentPostPasse12Bytes20270102(path, readFileSync(new URL('../' + path, import.meta.url)));

test('the combined bible continuation pins exact main descendants without transferring old QA or art approval', () => {
  assert.equal(baseline, '9ea42ab0f83e7a1c896bccc1f7d1e767502c42b4');
  assert.ok(Object.keys(receipts).length > 20);
  assert.deepEqual(verify(readSource), { successors: Object.keys(receipts).length, historicalEvidenceTransferred: false, approved1to1: 0 });
  assert.equal(reviewed('unlisted.js', 'historical'), 'historical');
});

test('every admitted successor rejects forged ancestry and changed source bytes', () => {
  for (const [path, receipt] of Object.entries(receipts)) {
    assert.throws(() => reviewed(path, '0'.repeat(64)), /Broken current-main-to-bibles/);
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
  }
  const path = 'src/hub-training-v132.js';
  assert.ok(receipts[path]);
  assert.throws(() => verify(target => {
    const bytes = readSource(target);
    return target === path ? Buffer.concat([bytes, Buffer.from('\n/* unreviewed */')]) : bytes;
  }), /Unreviewed bibles continuation/);
});

test('a runtime source view advances the exact previous worker once and stays idempotent', () => {
  const receipt = receipts['sw.js'];
  assert.ok(receipt);
  const expected = { 'sw.js': reviewed('sw.js', receipt.previousSha256) };
  assert.deepEqual(runtimeView({ 'sw.js': receipt.previousSha256 }), expected);
  assert.deepEqual(runtimeView(expected), expected);
  assert.throws(() => runtimeView({ 'sw.js': '0'.repeat(64) }), /Incorrect AVP host runtime view predecessor/);
  assert.deepEqual(runtimeView({ 'src/unlisted.js': 'historical' }), { 'src/unlisted.js': 'historical' });
});
