import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { collectReleaseTestsV143 } from './test-release-v143.mjs';
import * as audit from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 as inverse } from './post-passe12-recovery-20261205.mjs';
import { isPublicDistributionPathV86 as admit, isPublicDistributionTextV86 } from './verify-public-release-v86.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const name = 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass20-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass21-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS21_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS21_20261214.xlsx';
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

test('PASS21 preserves the complete PASS20 terminal, 55 successor tables, 32 inverse blocks and thirteen prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS21_BASELINE_20261214, '25b81eaf4da00b0fff03393de9a89b6f087933e2');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '1bf59e58a9a28dccc303ca35028a5788310ad0345058fb9f2cddc4cb8e489b83');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 32);
  assert.equal(sha(oldRecovery), '1818306cb578da3606556625bb6f4738f9e6a98c61e6c7580a95bc71c822affd');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 55);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '1f40d8f48314ee64bcf36a2866f85ae5f04c6d0e8c89b561e50a47c38c2370a7');
  assert.equal(Object.keys(previous).length, 54);
  assert.equal(sha(JSON.stringify(previous)), '204d4f9333257f3a71f5c3bfa80c4cd8c973efc0cf4696505aed0665c9697913');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '9ac7a0e3329a33151fb8d26daeb30e2fe755ea2b1fad81f69b7fffff755c4c92'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '766f15c1b0415b3478ad4cd188f5d3e5a1724c7a4c344f0ea8d47ad59bd1f0c3'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', 'b4090a37be3ea097dd3c9e3c0c8f1c4de76f2404ebd4703614df104230387e20'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', 'd6cfced7bc6ec97301c4e1f5dc179a33b105d2d00a073508e88adc4fb1655318'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '8dfcc723104311dc2f4bb5adccd5dfee7119b3f4fdefdbef65e0295e63db40f0'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', 'e523f925860ea5dd6cd2a1e83c2e038ec2293e88fc64be9a29ad55ac24d1f5a1'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', 'f12761d84a4bdf976a3481ec293f85e2f56d31bbfba302b2c392428d1198d1e8'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', 'ce4abf8ed451a175226338cca49a6b9674bf19d8e55743427389d0dff72e6f06'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', '81445a4e6e4e67278b2bb11c3b68560fcca2963f5115e559973401303dbf465d'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', 'fb033895c4316ebfd6d1a467c15631f7bef336ea470b773ef09c5ee16455d273'],
    ['scripts/verify-bibles-continuation-pass18-20261214.mjs', '804fded80b82ac4b54439bf627c79fc001c4dc2d37949dd92c36e62b4271bc65'],
    ['scripts/verify-bibles-continuation-pass19-20261214.mjs', 'f19a417211f58cca0c4ab8f9efcda348bea7998b8af1194966c983f983b24b7b'],
    [priorTest, '4d3606e22e0a5b1be14077ca378f0ec16a7d092ac030892ddc61b501b0704c4f']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS21 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 45);
  assert.equal(sha(JSON.stringify(receipts)), 'ca76409450f35496bd9427a947ca92df6acb67296e4ffdf4973ed3a1d236771b');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass21_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass21_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 21 source bytes/);
});

test('PASS21 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass21Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-20-to-bibles-pass-21/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-20-to-bibles-pass-21/);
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

test('PASS21 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'scripts/completion-pass21.mjs',
    'scripts/verify-completion-pass21.mjs',
    'scripts/verify-mer-creatures-pass21-20261214.mjs',
    'modules/alien-earth/v12/tests/guides-pass21.test.mjs',
    'scripts/qa-earth-guides-pass21-20261214.py',
    'docs/development/alien-earth-v12/PASS21_20261214.json',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_19.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_19.json',
  ];
  for (const path of sourceOnly) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
    assert.equal(admit(path, { directory: true }), false, path);
    const adjacent = path.replace(/(\.[^.]+)$/, '-extra$1');
    assert.equal(admit(adjacent), false, adjacent);
    assert.equal(admit(adjacent, { built: true }), false, adjacent);
  }
  for (const path of [terminal, recovery, priorTest, currentTest]) {
    assert.equal(isPublicDistributionTextV86(read(path).toString('utf8')), true, path);
  }
});

test('PASS21 includes both historical dashboards, crew, guides and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass21'];
  assert.ok(command.startsWith('node --test '));
  const packagePath = 'package.json';
  const published = inverse(packagePath, read(packagePath), receipts[packagePath].currentSha256);
  assert.equal(sha(published), receipts[packagePath].currentSha256);
  assert.equal(JSON.parse(published).scripts['stats:bibles'], 'node scripts/completion-pass21.mjs');
  assert.equal(scripts['stats:bibles:pass21'], 'node scripts/completion-pass21.mjs');
  assert.equal(scripts['stats:bibles:pass19'], 'node scripts/completion-pass19.mjs');
  assert.equal(scripts['stats:bibles:pass20'], 'node scripts/completion-pass20.mjs');
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass21-20261214.mjs',
    'scripts/verify-player-ensembles-pass20.mjs',
    'scripts/verify-player-ensembles-pass18.mjs',
    'scripts/verify-player-ensembles-pass19.mjs',
    'scripts/verify-completion-pass19.mjs',
    'scripts/verify-completion-pass20.mjs',
    'scripts/verify-mer-archives-pass20-20261214.mjs',
    'scripts/verify-covenant-controls-pass20.mjs',
    'scripts/verify-covenant-instruments-pass19.mjs',
    'scripts/verify-covenant-integration-v011.mjs',
    'scripts/verify-river-of-pain-integration.mjs',
    'scripts/verify-river-of-pain-sprites.mjs',
    'scripts/verify-completion-pass21.mjs',
    'scripts/verify-mer-creatures-pass21-20261214.mjs',
    'modules/alien-earth/v12/tests/*.test.mjs',
  ]) {
    assert.equal(members.filter(path => path === testFile).length, 1, testFile);
    const directory = testFile.slice(0, testFile.lastIndexOf('/'));
    const matches = testFile.endsWith('/*.test.mjs')
      ? (await readdir(directory)).filter(file => file.endsWith('.test.mjs')).map(file => directory + '/' + file)
      : [testFile];
    assert.ok(matches.length, testFile);
    for (const file of matches) {
      assert.equal(released.filter(path => path === file).length, 1, file);
      assert.ok(read(file).length > 0, file);
    }
  }
});

test('PASS21 restores the published PASS19 and PASS20 dashboards from their historical sources', async () => {
  const versions = [
    ['19', '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e'],
    ['20', 'f908ddc9d8ef16d38deb3b60ba7121f239d57a1c42360371a64ff4ddd7d4b65f']
  ];
  for (const [version, digest] of versions) {
    const source = read('docs/development/BIBLES_CONTINUATION_PASS' + version + '_20261214.json');
    assert.equal(sha(source), digest);
    const expected = JSON.parse(source).completion;
    assert.equal(expected.rows.length, 29);
    const { completion } = await import('./completion-pass' + version + '.mjs');
    assert.deepEqual(completion(), expected);
  }
});

test('PASS21 keeps new Sea artwork available without admitting alternate filenames', () => {
  const media = [
    'dlc/sea-of-sorrows-visual/sprites/corpses/adult.png',
    'dlc/sea-of-sorrows-visual/sprites/corpses/queen.png',
    'dlc/sea-of-sorrows-visual/sprites/creatures/adult-step-1.png',
    'dlc/sea-of-sorrows-visual/sprites/creatures/queen-step-1.png',
    'dlc/sea-of-sorrows-visual/sprites/creatures/queen-step-2.png',
    'dlc/sea-of-sorrows-visual/sprites/effects/acid-fade.png',
    'dlc/sea-of-sorrows-visual/sprites/effects/acid-rise.png',
    'dlc/sea-of-sorrows-visual/sprites/effects/spark-fade.png',
    'dlc/sea-of-sorrows-visual/sprites/effects/spark-rise.png',
    'dlc/sea-of-sorrows-visual/sprites/creatures/adult.png',
  ];
  const inventory = read('docs/mer-des-chagrins-20261126/GENERATION_0_10_19.json');
  assert.equal(sha(inventory), '49c2fe45f28c465cd6f81f131a65ab475d4f7afcd2d76676ac095ca9941f3a2e');
  const ledger = JSON.parse(inventory);
  const reused = new Map([
    ['dlc/sea-of-sorrows-visual/sprites/creatures/adult.png', 'dlc/fleuve-de-la-douleur/visual-v1/assets/adult-idle-right.png']
  ]);
  assert.equal(ledger.version, '0.10.19');
  assert.equal(ledger.admittedPngs, media.length);
  assert.equal(ledger.newOriginalPngs, media.length - reused.size);
  assert.deepEqual(ledger.assets.map(row => row.path).sort(), [...media].sort());
  const fingerprints = new Set();
  for (const path of media) {
    const bytes = read(path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
    assert.ok([2, 6].includes(bytes[25]), path);
    const entry = ledger.assets.find(row => row.path === path);
    assert.equal(entry.sha256, sha(bytes), path);
    assert.equal(entry.sizeBytes, bytes.length, path);
    assert.equal(entry.width, bytes.readUInt32BE(16), path);
    assert.equal(entry.height, bytes.readUInt32BE(20), path);
    assert.equal(entry.reused, reused.has(path), path);
    assert.equal(entry.provenance, entry.reused ? 'project-reuse' : 'imagegen-new-source', path);
    assert.equal(sha(read(entry.referenceSourcePath)), entry.referenceSha256, path);
    if (entry.reused) {
      assert.equal(entry.referenceSourcePath, reused.get(path), path);
      assert.deepEqual(bytes, read(reused.get(path)), path);
    } else {
      assert.notEqual(entry.sha256, entry.referenceSha256, path);
    }
    fingerprints.add(entry.sha256);
    for (const built of [true, false]) {
      assert.equal(admit(path, { built }), true, path);
      assert.equal(admit(path, { directory: true, built }), false, path);
      assert.equal(admit(path.replace(/\.png$/, '-copy.png'), { built }), false, path);
    }
  }
  assert.equal(fingerprints.size, media.length);
});

test('PASS21 exposes the Earth guide module only through its designated runtime path', () => {
  const files = ['src/alien-earth-guides-pass21.js'];
  for (const file of files) {
    const source = 'modules/alien-earth/v12/' + file;
    const target = 'dlc/alien-earth/v12/' + file;
    assert.equal(admit(source), true, source);
    assert.equal(admit(source, { built: true }), false, source);
    assert.equal(admit(target, { built: true }), true, target);
    for (const path of [source, target]) {
      assert.equal(admit(path, { directory: true, built: path === target }), false, path);
      assert.equal(admit(path.replace(/(\.[^.]+)$/, '-copy$1'), { built: path === target }), false, path);
    }
    assert.ok(read(source).length > 0, source);
  }
});

test('PASS21 keeps all 197 published Earth images byte-identical while the campaign changes', () => {
  const { assets } = JSON.parse(read('docs/development/alien-earth-v12/manifest.json'));
  assert.equal(assets.length, 197);
  const rows = assets.map(({ path, sha256 }) => [path, sha256]).sort();
  assert.equal(sha(JSON.stringify(rows)), 'b3ba11101a6365e26a45ecb2be46c0bb9aef717b406afbceb4b9a0b4ea9af015');
  for (const [path, expected] of rows) assert.equal(sha(read(path)), expected, path);
});

test('PASS21 preserves each archived Earth entry or its declared derivative', async () => {
  const { earthRecoveryFileV11, reviewedEarthRecoveryV11 } = await import('./public-alien-earth-dlc-admissions.mjs');
  const records = reviewedEarthRecoveryV11().files;
  assert.equal(records.size, 180);
  let intact = 0;
  for (const [path, meta] of records) {
    const bytes = read(path);
    const matches = bytes.length === meta.bytes && sha(bytes) === meta.sha256;
    assert.equal(!!earthRecoveryFileV11(path), matches, path);
    if (matches) intact++;
  }
  assert.equal(intact, 172);
});
