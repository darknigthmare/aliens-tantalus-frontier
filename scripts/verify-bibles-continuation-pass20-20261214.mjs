import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { collectReleaseTestsV143 } from './test-release-v143.mjs';
import { createBuildAssetFilter } from './build-asset-filter.mjs';
import * as audit from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 as inverse } from './post-passe12-recovery-20261205.mjs';
import { isPublicDistributionPathV86 as admit, isPublicDistributionTextV86 } from './verify-public-release-v86.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const name = 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass19-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass20-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS20_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS20_20261214.xlsx';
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

test('PASS20 preserves the complete PASS19 terminal, 54 successor tables, 31 inverse blocks and twelve prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS20_BASELINE_20261214, '6c18a54a4be4e7b45da5ffc3885c7b2ee399666d');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), 'b1bc718ac42dfbcac59dd92183ccfe08795b699fd53f4597d33c19908def6fb4');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 31);
  assert.equal(sha(oldRecovery), 'cd078abd528b3971717d45ad1de6ac761b0e641d38d9ac047771b925c6e5733e');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 54);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    'c71aa260574589f8ad67977977eb8b65a09807289536d9ac7cafd546bebbec95');
  assert.equal(Object.keys(previous).length, 64);
  assert.equal(sha(JSON.stringify(previous)), 'e6abb4a90a4685443b0b13fbb01a85372099756c820127997851a09f4fbe55c3');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '3e70ae19ea62eefae551868ab9c82982aa5d61ce063110fcfc276ed437c2dd15'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '2fcd80229c445e10f71311fe28541083817ad4cf23f0e9ef48d96ca8e0ee1fc1'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '7e4123048390d316b1bb24c2ee6f850151f5eec36af55b9adb85a4647dd6cefa'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', '2f122d475ed7328c794aa30b40e0f6ef8a3ce0b8b0ac3400e4047f87f04b99bf'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '835b41178c6de7874bc33bfc3217849776b52979f5fbf445c573266304d71e7b'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', '606f33826686a273bfa78c84ed1abcf6c7e3359c02e07aa69e42fa891a1fd325'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', '416e24b0ae44ac398a5c63a0c30167b887ff3781966526e89601df3e7f8a93f4'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', 'f75ab61aab3abe9daba4ebec7b1967e7eb944a63e1e828622c2b945641124294'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', 'e246adc14d437b39a565b9d88b41e21afb023ef375cedfc3161ca747c0cac9db'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', '8cd83ddc6b7c49c04c4262c0a2a59893e0b96e837bec2da5311948b60ffe3b40'],
    ['scripts/verify-bibles-continuation-pass18-20261214.mjs', '976d2ce91a2a02035b46492511b0b5f22f52893fce4bd65e5a408c06a62e9cf1'],
    [priorTest, '822c87e9a934b836b27920666bedb7511dd45e8e7131374d58bd9dfdf1daab84']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS20 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 54);
  assert.equal(sha(JSON.stringify(receipts)), '204d4f9333257f3a71f5c3bfa80c4cd8c973efc0cf4696505aed0665c9697913');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass20_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass20_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 20 source bytes/);
});

test('PASS20 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass20Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-19-to-bibles-pass-20/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-19-to-bibles-pass-20/);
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

test('PASS20 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/COVENANT_PASS20_20261214.json',
    'docs/development/PLAYER_ENSEMBLES_PASS20_20261214.json',
    'scripts/completion-pass20.mjs',
    'scripts/verify-completion-pass20.mjs',
    'scripts/verify-mer-archives-pass20-20261214.mjs',
    'scripts/verify-covenant-controls-pass20.mjs',
    'scripts/qa-covenant-controls-pass20.py',
    'scripts/qa-player-ensembles-pass20.py',
    'scripts/verify-player-ensembles-pass20.mjs',
    'modules/alien-earth/v12/tests/relays-pass20.test.mjs',
    'scripts/qa-earth-relays-pass20-20261214.py',
    'docs/development/alien-earth-v12/PASS20_20261214.json',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_18.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_18.json',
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

test('PASS20 includes the historical dashboard, crew, relay and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass20'];
  assert.ok(command.startsWith('node --test '));
  const packagePath = 'package.json';
  const published = inverse(packagePath, read(packagePath), receipts[packagePath].currentSha256);
  assert.equal(sha(published), receipts[packagePath].currentSha256);
  assert.equal(JSON.parse(published).scripts['stats:bibles'], 'node scripts/completion-pass20.mjs');
  assert.equal(scripts['stats:bibles:pass20'], 'node scripts/completion-pass20.mjs');
  assert.equal(scripts['stats:bibles:pass19'], 'node scripts/completion-pass19.mjs');
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass20-20261214.mjs',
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

test('PASS20 allows only the reviewed crew comparison module in the build and source filters', () => {
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of [
    'src/player-ensembles-pass20.js',
  ]) {
    assert.equal(filter(resolve(path)), true, path);
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), true, path);
    assert.equal(admit(path, { directory: true }), false, path);
    for (const adjacent of [path.replace(/(\.[^.]+)$/, '-extra$1'), path + '.png', path.toUpperCase()]) {
      assert.equal(filter(resolve(adjacent)), false, adjacent);
      assert.equal(admit(adjacent), false, adjacent);
      assert.equal(admit(adjacent, { built: true }), false, adjacent);
    }
  }
});

test('PASS20 keeps the complete PASS19 statistics reproducible from their source records', async () => {
  const { completion } = await import('./completion-pass19.mjs');
  const published = read('docs/development/BIBLES_CONTINUATION_PASS19_20261214.json');
  assert.equal(sha(published), '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e');
  const expected = JSON.parse(published).completion;
  assert.equal(expected.rows.length, 29);
  assert.deepEqual(completion(), expected);
});

test('PASS20 requires a unique baseline edition and preserves the previous Sea comparison by default', async () => {
  const { seaCoverage } = await import('./completion-pass19.mjs');
  const closed = 'resolved-for-declared-scope';
  const phase = status => ({ items: [{ id: 'a', entryId: 'room', status }] });
  const older = { version: '0.10.16', currentWorkLedger: phase('open') };
  const previous = { version: '0.10.17', currentWorkLedger: phase(closed) };
  const sea = {
    editionHistory: [previous, older],
    currentWorkLedger: phase(closed),
    entries: [{ id: 'room', missingWork: [{ id: 'a', domain: 'visual' }] }]
  };
  const original = JSON.stringify(sea);
  assert.deepEqual(seaCoverage(sea), seaCoverage(sea, older.version));
  assert.equal(seaCoverage(sea).rows[0].delta, 1);
  assert.equal(seaCoverage(sea, previous.version).rows[0].delta, 0);
  assert.deepEqual(seaCoverage(sea, previous.version).transitions, []);
  assert.throws(() => seaCoverage(sea, '0.10.9'), /Édition absente ou dupliquée/);
  assert.throws(() => seaCoverage({ ...sea, editionHistory: [previous, previous] }, previous.version),
    /Édition absente ou dupliquée/);
  assert.equal(JSON.stringify(sea), original);
});

test('PASS20 keeps new Sea artwork available without admitting alternate filenames', () => {
  const media = [
    'dlc/sea-of-sorrows-visual/sprites/characters/silas-archive-1.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/silas-archive-2.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/muller-archive-1.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/muller-archive-2.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/dave-archive-1.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/dave-archive-2.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/pritchett-archive-1.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/pritchett-archive-2.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/manning-archive-1.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/manning-archive-2.png',
  ];
  const fingerprints = new Set();
  for (const path of media) {
    const bytes = read(path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
    assert.ok([2, 6].includes(bytes[25]), path);
    fingerprints.add(sha(bytes));
    for (const built of [true, false]) {
      assert.equal(admit(path, { built }), true, path);
      assert.equal(admit(path, { directory: true, built }), false, path);
      assert.equal(admit(path.replace(/\.png$/, '-copy.png'), { built }), false, path);
    }
  }
  assert.equal(fingerprints.size, media.length);
});

test('PASS20 exposes Earth relays only through the public runtime and preserves the exact source media', () => {
  const files = [
    'assets/raster-v12/arthur-relay.png',
    'assets/raster-v12/atom-relay.png',
    'assets/raster-v12/boy-relay.png',
    'assets/raster-v12/chibuzo-relay.png',
    'assets/raster-v12/clem-relay.png',
    'assets/raster-v12/curly-relay.png',
    'assets/raster-v12/curly-neverland-relay.png',
    'assets/raster-v12/joe-relay.png',
    'assets/raster-v12/kirsh-relay.png',
    'assets/raster-v12/malachite-relay.png',
    'assets/raster-v12/morrow-relay.png',
    'assets/raster-v12/nibs-relay.png',
    'assets/raster-v12/petrovich-relay.png',
    'assets/raster-v12/rahim-relay.png',
    'assets/raster-v12/rashidi-relay.png',
    'assets/raster-v12/shmuel-relay.png',
    'assets/raster-v12/siberian-relay.png',
    'assets/raster-v12/slightly-relay.png',
    'assets/raster-v12/smee-relay.png',
    'assets/raster-v12/sullivan-relay.png',
    'assets/raster-v12/sylvia-relay.png',
    'assets/raster-v12/teng-relay.png',
    'assets/raster-v12/tootles-relay.png',
    'assets/raster-v12/yutani-relay.png',
    'assets/raster-v12/zaveri-relay.png',
    'src/alien-earth-relays-pass20.js',
    'src/alien-earth-relay-art-pass20.js',
  ];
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
    if (file.endsWith('.png')) {
      const bytes = read(source);
      assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', source);
      assert.equal(bytes[25], 6, source);
    } else {
      assert.ok(read(source).length > 0, source);
    }
  }
});

test('PASS20 preserves each archived Earth entry or its declared derivative', async () => {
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
