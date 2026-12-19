import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as audit from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 as inverse } from './post-passe12-recovery-20261205.mjs';
import { isPublicDistributionPathV86 as admit, isPublicDistributionTextV86 } from './verify-public-release-v86.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const name = 'BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213', 'BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213', 'BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213', 'BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass9-20261212.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass10-20261212.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS10_20261212.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS10_20261212.xlsx';
const rows = Object.entries(receipts);

function stripNewBlock(source, kind, link = name) {
  const marker = tag => '// ' + tag + ' POST-PASSE-12 ' + kind + ' ' + link;
  const start = marker('BEGIN'), end = marker('END');
  assert.equal(source.split(start).length, 2, kind);
  assert.equal(source.split(end).length, 2, kind);
  const first = source.lastIndexOf('\n', source.indexOf(start)) + 1;
  assert.equal(source.slice(first, source.indexOf(start)).trim(), '');
  const stop = source.indexOf(end) + end.length;
  assert.ok(stop > first);
  const terminator = kind === 'RECOVERY' ? '\n' : '\n\n';
  assert.equal(source.slice(stop, stop + terminator.length), terminator);
  return source.slice(0, first) + source.slice(stop + terminator.length);
}

test('PASS10 preserves the complete PASS9 terminal, 44 successor tables, 21 inverse blocks and both prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS10_BASELINE_20261212, '695292b0b45f84976a671886de3a30040c90da38');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), 'e6597e072194f9aa9744730c2fff240f39060e3ebd1d31da129662d486202112');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 21);
  assert.equal(sha(oldRecovery), '2789ba17ecc7846443aa867457247873917ccc785fbe2cc51d41ad5c6e360c32');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 44);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '5a0828c9d77c19b5a0508be1ec01fc664ff28cdc1499ef2eba7a6618ab0b1edb');
  assert.equal(Object.keys(previous).length, 75);
  assert.equal(sha(JSON.stringify(previous)), '279afd473932e8380b3b32b9b860956accd1684d4e3475270edde93854c29298');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '7f5d4cb3c81ddad256b5bdd68fbd3d23bde95b255f1ad1e1ce3d385250e35f3f'],
    [priorTest, '1b76858119a1edeaeb7efd8f9495c16364a4ab03be15da94bd2f30b9c94f6383']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS10 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 66);
  assert.equal(sha(JSON.stringify(receipts)), 'a53eb6a9f36c5537d79dc525fe06f987f68a47cec272dfcb305e9c165bf51fdd');
  for (const path of [terminal, recovery, currentTest, report, workbook]) assert.ok(!Object.hasOwn(receipts, path), path);
  for (const [path, receipt] of rows) {
    assert.ok(Object.isFrozen(receipt));
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    for (const digest of Object.values(receipt)) {
      assert.match(digest, /^[a-f0-9]{64}$/);
      assert.notEqual(digest, '0'.repeat(64));
    }
    const { previousSha256, currentSha256 } = receipt;
    assert.notEqual(previousSha256, currentSha256, path);
    if (Object.hasOwn(previous, path)) assert.equal(previousSha256, previous[path].currentSha256, path);
    const bytes = read(path);
    assert.equal(sha(bytes), latest(path, currentSha256), path);
    const published = laterNames.some(link => Object.hasOwn(audit[link], path)) ? inverse(path, bytes, currentSha256) : bytes;
    assert.equal(sha(published), currentSha256, path);
    assert.equal(sha(inverse(path, bytes, previousSha256)), previousSha256, path);
    const forged = Buffer.concat([bytes, Buffer.from('\n')]);
    assert.throws(() => inverse(path, forged, previousSha256), /Unreviewed post-passe-12 bytes/);
  }
  assert.deepEqual(audit.verifyBiblesContinuationPass10_20261212(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass10_20261212(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 10 source bytes/);
});

test('PASS10 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass10Digest20261212;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-9-to-bibles-pass-10/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-9-to-bibles-pass-10/);
      starts.push(earlier);
    }
    for (const digest of starts) {
      const input = Object.freeze({ [path]: digest }), output = runtime(input);
      assert.deepEqual(input, { [path]: digest });
      assert.deepEqual(output, { [path]: latest(path, currentSha256) }, path);
      assert.ok(Object.isFrozen(output));
      assert.deepEqual(runtime(output), output);
    }
    assert.throws(() => runtime({ [path]: forged }), { code: 'ERR_ASSERTION' });
  }
  assert.equal(step('src/unlisted.js', 'unlisted'), 'unlisted');
  assert.deepEqual(runtime({ 'src/unlisted.js': 'unlisted' }), { 'src/unlisted.js': 'unlisted' });
});

test('PASS10 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'scripts/verify-mission-art-pass10.mjs', 'scripts/verify-music-pass10.mjs',
    'scripts/public-mission-art-pass10.mjs', 'scripts/public-hive-world-nucleus-pass10.mjs',
    'scripts/compose-music-pass10.py', 'scripts/qa-earth-rooms-pass10-20261212.py',
    'docs/development/MISSION_ART_PASS10_20261212.json',
    'docs/development/HIVE_WORLD_ART_PASS10_20261212.json',
    'docs/development/MUSIC_PASS10_20261212.json',
    'docs/development/alien-earth-v12/PASS10_20261212.json'
  ];
  for (const path of sourceOnly) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
    assert.equal(admit(path, { directory: true }), false, path);
    assert.equal(admit(path.replace('PASS10', 'PASS010').replace('pass10', 'pass010')), false, path);
  }
  for (const path of [terminal, recovery, priorTest, currentTest]) {
    assert.equal(isPublicDistributionTextV86(read(path).toString('utf8')), true, path);
  }
});

test('PASS10 keeps DLC source paths, runtime media and production studies separate', () => {
  const sources = ['GENERATION', 'VALIDATION'].map(name => 'docs/mer-des-chagrins-20261126/' + name + '_0_10_8.json');
  const media = ['medical', 'office', 'decon', 'power', 'relay', 'workshop']
    .map(name => 'dlc/sea-of-sorrows-visual/sprites/backdrop/' + name + '.png');
  const river = 'dlc/fleuve-de-la-douleur/visual-v1/';
  for (const name of ['pad', 'airlock', 'concourse', 'mess', 'records', 'pump', 'wash', 'garage']) {
    sources.push(river + 'bible/production/' + name + '-study-v1.png');
  }
  for (const name of ['barrier', 'bolt-panel', 'pipe-elbow', 'duct-junction', 'kitchen-hood', 'chain-hoist', 'window', 'shower']) {
    media.push(river + 'assets/prop-' + name + '.png');
  }
  for (let room = 1; room <= 8; room++) {
    const path = 'alien-earth/v12/assets/raster-v12/room-r0' + room + '.png';
    sources.push('modules/' + path);
    media.push('dlc/' + path);
  }
  for (const path of [...sources, ...media]) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), media.includes(path), path);
    const adjacent = path.replace(/(.[^.]+)$/, '-extra$1');
    assert.equal(admit(adjacent), false, path);
    assert.equal(admit(adjacent, { built: true }), false, path);
  }
});
