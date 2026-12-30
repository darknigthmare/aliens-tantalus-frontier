import { reviewedCurrentPostPasse12Bytes20270102 } from './post-passe12-recovery-20261205.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  BIBLES_CONTINUATION_SUCCESSORS_20261202 as first,
  BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202 as second,
  BIBLES_CONTINUATION_PASS3_BASELINE_20261202 as baseline,
  BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202 as receipts,
  reviewedBiblesContinuationDigest20261202 as reviewedFromMain,
  reviewedBiblesContinuationPass2Digest20261202 as reviewedFromFirst,
  reviewedBiblesContinuationPass3Digest20261202 as reviewed,
  reviewedBiblesContinuationPass4Digest20261203 as reviewedNext,
  verifyBiblesContinuationPass3_20261202 as verify,
  avpHostRuntimeSources20261125 as runtimeView
} from './audit-dlc-avp-2004-20261125.mjs';

const digest = value => createHash('sha256').update(value).digest('hex');
const readSource = path => reviewedCurrentPostPasse12Bytes20270102(path, readFileSync(new URL('../' + path, import.meta.url)));
const entries = () => {
  const rows = Object.entries(receipts);
  assert.ok(rows.length > 0, 'Pass 3 must freeze its real source successors before verification.');
  return rows;
};

test('pass 3 pins the published second pass and preserves both historical tables byte for byte', () => {
  assert.equal(baseline, '84962a3a4dffda195b706692ac0ae5bd779b96c3');
  for (const [table, expected] of [
    [first, '41c92786a0b440f7539ccd9346889d4bc967ef04a5761d231df0a7e38d1747fe'],
    [second, '12877ddf8474955c07dd9f102fd04c23e4d3e53ec5c6f380d36d6e0ecb9b7de2']
  ]) {
    assert.equal(Object.keys(table).length, 69);
    assert.equal(digest(JSON.stringify(table)), expected);
    assert.ok(Object.isFrozen(table));
    assert.ok(Object.values(table).every(Object.isFrozen));
  }
});

test('pass 3 verifies current source bytes without self-admission, transferred QA or 1:1 approval', () => {
  const rows = entries();
  assert.ok(Object.isFrozen(receipts));
  for (const path of ['scripts/audit-dlc-avp-2004-20261125.mjs',
    'scripts/verify-bibles-continuation-pass3-20261202.mjs',
    'scripts/verify-dlc-audit-succession.mjs']) {
    assert.ok(!Object.hasOwn(receipts, path), 'An audit must not certify its own proof machinery: ' + path);
  }
  for (const [path, receipt] of rows) {
    assert.ok(Object.isFrozen(receipt));
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    for (const hash of Object.values(receipt)) {
      assert.match(hash, /^[a-f0-9]{64}$/);
      assert.notEqual(hash, '0'.repeat(64));
    }
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, path);
    assert.equal(digest(readSource(path)), reviewedNext(path, receipt.currentSha256), 'Current bytes differ from the composed frozen receipts: ' + path);
  }
  assert.deepEqual(verify(readSource), { successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0 });
});

test('pass 3 accepts only the exact published predecessor and rejects forged or repeated single-link ancestry', () => {
  for (const [path, receipt] of entries()) {
    const predecessor = second[path] || first[path];
    if (predecessor) assert.equal(receipt.previousSha256, predecessor.currentSha256, path);
    assert.equal(reviewed(path, receipt.previousSha256), reviewedNext(path, receipt.currentSha256), path);
    assert.throws(() => reviewed(path, '0'.repeat(64)), /Broken second-pass-to-bibles-pass-3/);
    const forged = (receipt.previousSha256[0] === 'a' ? 'b' : 'a') + receipt.previousSha256.slice(1);
    assert.throws(() => reviewed(path, forged), /Broken second-pass-to-bibles-pass-3/);
    assert.throws(() => reviewed(path, receipt.currentSha256), /Broken second-pass-to-bibles-pass-3/);
    if (second[path]) assert.equal(reviewedFromFirst(path, second[path].previousSha256), reviewedNext(path, receipt.currentSha256), path);
    if (first[path]) assert.equal(reviewedFromMain(path, first[path].previousSha256), reviewedNext(path, receipt.currentSha256), path);
  }
  assert.equal(reviewed('src/unlisted.js', 'historical'), 'historical');
});

test('pass 3 detects changed or missing real worker and player source bytes', () => {
  entries();
  for (const target of ['sw.js', 'src/player-costume-parts-v165.js']) {
    assert.ok(receipts[target], 'The continuation must pin this changed runtime source: ' + target);
    for (const changed of [Buffer.from(''), Buffer.concat([readSource(target), Buffer.from('\n/* unreviewed */')])]) {
      assert.throws(() => verify(path => path === target ? changed : readSource(path)),
        /Unreviewed bibles pass 3 source bytes/);
    }
  }
});

test('runtime views traverse all three historical bible endpoints to the latest reviewed bytes, preserve inputs and stay idempotent', () => {
  const rows = entries();
  for (const [path, receipt] of rows) {
    const endpoints = new Set([receipt.previousSha256, receipt.currentSha256,
      ...[first[path], second[path]].filter(Boolean).flatMap(row => [row.previousSha256, row.currentSha256])]);
    const expected = { [path]: reviewedNext(path, receipt.currentSha256) };
    for (const endpoint of endpoints) {
      const input = Object.freeze({ [path]: endpoint });
      const result = runtimeView(input);
      assert.deepEqual(result, expected, 'Exact runtime endpoint must reach pass 3: ' + path);
      assert.deepEqual(input, { [path]: endpoint });
      assert.ok(Object.isFrozen(result));
      assert.deepEqual(runtimeView(result), expected, 'Runtime view must be idempotent: ' + path);
    }
    assert.throws(() => runtimeView({ [path]: '0'.repeat(64) }), { code: 'ERR_ASSERTION' });
  }
  const mixed = { 'src/unlisted.js': 'historical', ...Object.fromEntries(rows.map(([path, receipt]) =>
    [path, first[path]?.previousSha256 || second[path]?.previousSha256 || receipt.previousSha256])) };
  const expected = { 'src/unlisted.js': 'historical', ...Object.fromEntries(rows.map(([path, receipt]) => [path, reviewedNext(path, receipt.currentSha256)])) };
  assert.deepEqual(runtimeView(mixed), expected);
  assert.deepEqual(runtimeView(expected), expected);
  assert.deepEqual(runtimeView({ 'src/unlisted.js': 'historical' }), { 'src/unlisted.js': 'historical' });
});
