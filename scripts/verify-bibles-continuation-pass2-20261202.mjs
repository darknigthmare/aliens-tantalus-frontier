import { reviewedCurrentPostPasse12Bytes20270102 } from './post-passe12-recovery-20261205.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  BIBLES_CONTINUATION_SUCCESSORS_20261202 as first,
  BIBLES_CONTINUATION_PASS2_BASELINE_20261202 as baseline,
  BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202 as receipts,
  reviewedBiblesContinuationDigest20261202 as reviewedFromMain,
  reviewedBiblesContinuationPass2Digest20261202 as reviewed,
  reviewedBiblesContinuationPass3Digest20261202 as reviewedNext,
  verifyBiblesContinuationPass2_20261202 as verify,
  avpHostRuntimeSources20261125 as runtimeView
} from './audit-dlc-avp-2004-20261125.mjs';

const readSource = path => reviewedCurrentPostPasse12Bytes20270102(path, readFileSync(new URL('../' + path, import.meta.url)));

test('pass 2 preserves all first-pass receipts and pins its own exact published baseline', () => {
  assert.equal(baseline, '2b45e2226d1f1839fa63aa7a6df1f9aaf83b2c0a');
  assert.equal(Object.keys(first).length, 69);
  assert.equal(createHash('sha256').update(JSON.stringify(first)).digest('hex'),
    '41c92786a0b440f7539ccd9346889d4bc967ef04a5761d231df0a7e38d1747fe');
  assert.ok(Object.keys(receipts).length > 0);
  assert.ok(Object.isFrozen(receipts));
  assert.ok(!Object.hasOwn(receipts, 'scripts/audit-dlc-avp-2004-20261125.mjs'));
  assert.ok(!Object.hasOwn(receipts, 'scripts/verify-bibles-continuation-pass2-20261202.mjs'));
  assert.deepEqual(verify(readSource), { successors: Object.keys(receipts).length,
    historicalEvidenceTransferred: false, approved1to1: 0 });
});

test('pass 2 refuses invented ancestry and detects altered source bytes', () => {
  for (const [path, receipt] of Object.entries(receipts)) {
    assert.ok(Object.isFrozen(receipt));
    assert.throws(() => reviewed(path, '0'.repeat(64)), /Broken first-pass-to-bibles-pass-2/);
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    if (first[path]) {
      assert.equal(receipt.previousSha256, first[path].currentSha256);
      assert.equal(reviewedFromMain(path, first[path].previousSha256), reviewedNext(path, receipt.currentSha256));
    }
  }
  assert.equal(reviewed('unlisted.js', 'historical'), 'historical');
  assert.ok(receipts['sw.js']);
  assert.throws(() => verify(path => {
    const bytes = readSource(path);
    return path === 'sw.js' ? Buffer.concat([bytes, Buffer.from('\n/* unreviewed */')]) : bytes;
  }), /Unreviewed bibles pass 2/);
});

test('runtime source views advance both exact bible endpoints and remain idempotent', () => {
  const path = 'sw.js';
  const expected = { [path]: reviewedNext(path, receipts[path].currentSha256) };
  assert.deepEqual(runtimeView({ [path]: first[path].previousSha256 }), expected);
  assert.deepEqual(runtimeView({ [path]: receipts[path].previousSha256 }), expected);
  assert.deepEqual(runtimeView(expected), expected);
  assert.throws(() => runtimeView({ [path]: '0'.repeat(64) }), /Incorrect AVP host runtime view predecessor/);
  assert.deepEqual(runtimeView({ 'src/unlisted.js': 'historical' }), { 'src/unlisted.js': 'historical' });
});
