import { reviewedCurrentPostPasse12Bytes20270102 } from './post-passe12-recovery-20261205.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  BIBLES_CONTINUATION_SUCCESSORS_20261202 as first,
  BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202 as second,
  BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202 as third,
  BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203 as fourth,
  BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203 as fifth,
  BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203 as sixth,
  BIBLES_CONTINUATION_PASS7_BASELINE_20261203 as baseline,
  BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203 as receipts,
  reviewedBiblesContinuationDigest20261202 as reviewedFromMain,
  reviewedBiblesContinuationPass2Digest20261202 as reviewedFromFirst,
  reviewedBiblesContinuationPass3Digest20261202 as reviewedFromSecond,
  reviewedBiblesContinuationPass4Digest20261203 as reviewedFromThird,
  reviewedBiblesContinuationPass5Digest20261203 as reviewedFromFourth,
  reviewedBiblesContinuationPass6Digest20261203 as reviewedFromFifth,
  reviewedBiblesContinuationPass7Digest20261203 as reviewed,
  verifyBiblesContinuationPass7_20261203 as verify,
  avpHostRuntimeSources20261125 as runtimeView
} from './audit-dlc-avp-2004-20261125.mjs';
import { reviewedPostPasse12Tail20261205 } from './audit-dlc-avp-2004-20261125.mjs';
// 2026-12-05 join into the Tantalus line: pass 7 ends in the shared post-passe-12
// tail, so a pass 7 endpoint continues to the exact joined bytes (often itself).
const viaTail = (path, value) => reviewedPostPasse12Tail20261205(path, value);

const digest = value => createHash('sha256').update(value).digest('hex');
const readSource = path => reviewedCurrentPostPasse12Bytes20270102(path, readFileSync(new URL('../' + path, import.meta.url)));
const entries = () => {
  const rows = Object.entries(receipts);
  assert.ok(rows.length > 0, 'Pass 7 must freeze its real source successors before verification.');
  return rows;
};

test('pass 7 pins the published sixth pass and preserves all six historical tables byte for byte', () => {
  assert.equal(baseline, 'a2066f8015412aee1cf33b98c02e26e300399d1c');
  for (const [table, count, expected] of [
    [first, 69, '41c92786a0b440f7539ccd9346889d4bc967ef04a5761d231df0a7e38d1747fe'],
    [second, 69, '12877ddf8474955c07dd9f102fd04c23e4d3e53ec5c6f380d36d6e0ecb9b7de2'],
    [third, 72, '47121b270dd40f8d3ea38cf84c0ddee4679e2707aac50307b0c2917fb51814e5'],
    [fourth, 71, 'f3c9be3924d8e7c15c3e2a030544c96dbd1c1b41b3f3c554e3044f658d8332c5'],
    [fifth, 70, '3886d4cc52a63c4b122ffd858bd4cf96ad18e3f7683427a407d8e5adf58992b9'],
    [sixth, 65, '415259ef747dec24d2d50a76311df6cc0ac75af373e7383ee4ccb3b46c60f2a3']
  ]) {
    assert.equal(Object.keys(table).length, count);
    assert.equal(digest(JSON.stringify(table)), expected);
    assert.ok(Object.isFrozen(table));
    assert.ok(Object.values(table).every(Object.isFrozen));
  }
});

test('pass 7 verifies current bytes without self-admission, transferred execution evidence or 1:1 approval', () => {
  const rows = entries();
  assert.ok(Object.isFrozen(receipts));
  for (const path of ['scripts/audit-dlc-avp-2004-20261125.mjs',
    'scripts/verify-bibles-continuation-pass7-20261203.mjs',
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
    assert.equal(digest(readSource(path)), viaTail(path, receipt.currentSha256), 'Current bytes differ from the frozen receipt: ' + path);
  }
  assert.deepEqual(verify(readSource), { successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0 });
});

test('pass 7 requires the exact published predecessor and rejects forged, older and repeated single-link ancestry', () => {
  for (const [path, receipt] of entries()) {
    const predecessor = sixth[path] || fifth[path] || fourth[path] || third[path] || second[path] || first[path];
    if (predecessor) {
      assert.equal(receipt.previousSha256, predecessor.currentSha256, path);
      assert.throws(() => reviewed(path, predecessor.previousSha256), /Broken sixth-pass-to-bibles-pass-7/);
    }
    assert.equal(reviewed(path, receipt.previousSha256), viaTail(path, receipt.currentSha256), path);
    assert.throws(() => reviewed(path, '0'.repeat(64)), /Broken sixth-pass-to-bibles-pass-7/);
    const forged = (receipt.previousSha256[0] === 'a' ? 'b' : 'a') + receipt.previousSha256.slice(1);
    assert.throws(() => reviewed(path, forged), /Broken sixth-pass-to-bibles-pass-7/);
    assert.throws(() => reviewed(path, receipt.currentSha256), /Broken sixth-pass-to-bibles-pass-7/);
    if (sixth[path]) assert.equal(reviewedFromFifth(path, sixth[path].previousSha256), viaTail(path, receipt.currentSha256), path);
    if (fifth[path]) assert.equal(reviewedFromFourth(path, fifth[path].previousSha256), viaTail(path, receipt.currentSha256), path);
    if (fourth[path]) assert.equal(reviewedFromThird(path, fourth[path].previousSha256), viaTail(path, receipt.currentSha256), path);
    if (third[path]) assert.equal(reviewedFromSecond(path, third[path].previousSha256), viaTail(path, receipt.currentSha256), path);
    if (second[path]) assert.equal(reviewedFromFirst(path, second[path].previousSha256), viaTail(path, receipt.currentSha256), path);
    if (first[path]) assert.equal(reviewedFromMain(path, first[path].previousSha256), viaTail(path, receipt.currentSha256), path);
  }
  for (const path of ['src/unlisted.js', '__proto__', 'constructor'])
    assert.equal(reviewed(path, 'historical'), 'historical');
});

test('pass 7 detects missing and changed real worker and player source bytes', () => {
  entries();
  for (const target of ['sw.js', 'src/player-costume-parts-v165.js']) {
    assert.ok(receipts[target], 'The continuation must pin this changed runtime source: ' + target);
    for (const changed of [Buffer.from(''), Buffer.concat([readSource(target), Buffer.from('\n/* unreviewed */')])]) {
      assert.throws(() => verify(path => path === target ? changed : readSource(path)),
        /Unreviewed bibles pass 7 source bytes/);
    }
  }
});

test('runtime views traverse all seven exact bible endpoints, preserve inputs and remain idempotent', () => {
  const rows = entries();
  for (const [path, receipt] of rows) {
    const endpoints = new Set([receipt.previousSha256, receipt.currentSha256,
      ...[first[path], second[path], third[path], fourth[path], fifth[path], sixth[path]].filter(Boolean).flatMap(row => [row.previousSha256, row.currentSha256])]);
    const expected = { [path]: viaTail(path, receipt.currentSha256) };
    for (const endpoint of endpoints) {
      const input = Object.freeze({ [path]: endpoint });
      const result = runtimeView(input);
      assert.deepEqual(result, expected, 'Exact runtime endpoint must reach pass 7: ' + path);
      assert.deepEqual(input, { [path]: endpoint });
      assert.ok(Object.isFrozen(result));
      assert.deepEqual(runtimeView(result), expected, 'Runtime view must be idempotent: ' + path);
    }
    assert.throws(() => runtimeView({ [path]: '0'.repeat(64) }), { code: 'ERR_ASSERTION' });
  }
  const mixed = { 'src/unlisted.js': 'historical', ...Object.fromEntries(rows.map(([path, receipt]) =>
    [path, first[path]?.previousSha256 || second[path]?.previousSha256 || third[path]?.previousSha256 || fourth[path]?.previousSha256 || fifth[path]?.previousSha256 || sixth[path]?.previousSha256 || receipt.previousSha256])) };
  const expected = { 'src/unlisted.js': 'historical', ...Object.fromEntries(rows.map(([path, receipt]) => [path, viaTail(path, receipt.currentSha256)])) };
  assert.deepEqual(runtimeView(mixed), expected);
  assert.deepEqual(runtimeView(expected), expected);
  assert.deepEqual(runtimeView({ 'src/unlisted.js': 'historical' }), { 'src/unlisted.js': 'historical' });
});
