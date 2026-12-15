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
const name = 'BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass13-20261213.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass14-20261213.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS14_20261213.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS14_20261213.xlsx';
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

test('PASS14 preserves the complete PASS13 terminal, 48 successor tables, 25 inverse blocks and six prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS14_BASELINE_20261213, '94cb829c938c4e5ef81c62ca14fa2d7f96999aae');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), 'e11cba72787a09864d5c625d113bda32d53151dac9d5a1156d42a6e91af61049');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 25);
  assert.equal(sha(oldRecovery), '336b4831171f9993a7ed96eaa97d200a10874474c0cbcf31b76faef2afcc03b6');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 48);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    'a616709ff03956a72f22c3c0ebce8e01a369ef7a472f4b6f4669080130564bf1');
  assert.equal(Object.keys(previous).length, 73);
  assert.equal(sha(JSON.stringify(previous)), 'ef702e8cd53d2dab5ac44c699441a82a249f15f3a538cc427dd596e92a195390');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', 'fa0d0e4c113ed1fa8bba1fa5e3ac80de33003ee04faf7be48282cf76f77bad67'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', 'a1faefb4a9903261913e7c133ac8c8bb0eb565064868c7ca5af9f1a74c31ce5c'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '10d03feac3e13ed4199f91fdfb4257e8e601cdf76be8942713566b78d24b1f22'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', 'c421588c65fd96b7ebc0df53db58977251ff3589194cc17bb416d4b83b9da6cb'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '25e141d920760a78d00a80a1faaedf21d6579008e3d487af4a9f11d2eea3457d'],
    [priorTest, '3031bd8a086608f85bdf42ebbc4335a14aa17f2e9d0718c2e0aeb0f782ada3f0']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS14 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 71);
  assert.equal(sha(JSON.stringify(receipts)), 'b4b0ae63f5c6ddc8b571557f4c64affa1a96515d22ba2e0ffc098de103c3a1d5');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass14_20261213(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass14_20261213(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 14 source bytes/);
});

test('PASS14 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass14Digest20261213;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-13-to-bibles-pass-14/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-13-to-bibles-pass-14/);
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

test('PASS14 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/PLAYER_ENSEMBLES_PASS14_20261213.json',
    'docs/development/FRONTS_PASS14_20261213.json',
    'docs/development/COVENANT_PASS14_20261213.json',
    'scripts/verify-mer-passages-pass14-20261213.mjs',
    'scripts/verify-fronts-pass14.mjs',
    'scripts/qa-fronts-pass14.py',
    'scripts/public-covenant-fauna-pass14.mjs',
    'scripts/verify-covenant-fauna-pass14.mjs',
    'scripts/qa-covenant-fauna-pass14.py',
    'scripts/qa-earth-cycles-pass14-20261213.py',
    'docs/development/alien-earth-v12/PASS14_20261213.json',
    'modules/alien-earth/v12/tests/cycles-pass14.test.mjs',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_12.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_12.json',
    'scripts/public-player-ensembles-pass14.mjs',
    'scripts/verify-player-ensembles-pass14.mjs',
    'scripts/qa-player-ensembles-pass14.py',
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

test('PASS14 includes the campaign, equipment, route and DLC checks in the release runner', () => {
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261213:pass14'];
  assert.ok(command.startsWith('node --test '));
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass14-20261213.mjs',
    'scripts/verify-covenant-fauna-pass14.mjs',
    'scripts/verify-covenant-integration-v011.mjs',
    'scripts/verify-covenant-sprites-v011.mjs',
    'scripts/verify-fronts-pass14.mjs',
    'scripts/verify-player-ensembles-pass14.mjs',
    'scripts/verify-mer-passages-pass14-20261213.mjs',
    'scripts/verify-river-of-pain-integration.mjs',
    'scripts/verify-river-of-pain-sprites.mjs',
    'modules/alien-earth/v12/tests/*.test.mjs',
  ]) {
    assert.equal(members.filter(path => path === testFile).length, 1, testFile);
    const file = testFile.replace('*.test.mjs', 'cycles-pass14.test.mjs');
    assert.equal(released.filter(path => path === file).length, 1, file);
    assert.ok(read(file).length > 0, file);
  }
});

test('PASS14 allows only the reviewed campaign modules and atlas names in the build and source filters', () => {
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of [
    'src/fronts-pass14.js',
    'src/fronts-ui-pass14.js',
    'src/player-ensembles-pass14.js',
    'assets/story/ensembles-pass14/survey-upper.png',
    'assets/story/ensembles-pass14/survey-legs.png',
    'assets/story/ensembles-pass14/boiler-upper.png',
    'assets/story/ensembles-pass14/boiler-legs.png',
    'assets/story/ensembles-pass14/rescue-upper.png',
    'assets/story/ensembles-pass14/rescue-legs.png',
    'assets/story/ensembles-pass14/relay-upper.png',
    'assets/story/ensembles-pass14/relay-legs.png',
    'assets/story/covenant-pass14/iris-0.png',
    'assets/story/covenant-pass14/iris-25.png',
    'assets/story/covenant-pass14/iris-50.png',
    'assets/story/covenant-pass14/iris-75.png',
    'assets/story/covenant-pass14/iris-100.png',
    'assets/story/covenant-pass14/neomorph-move.png',
    'assets/story/covenant-pass14/neomorph-idle.png',
    'assets/story/covenant-pass14/facehugger-move.png',
    'assets/story/covenant-pass14/facehugger-idle.png',
    'assets/story/covenant-pass14/protomorph-move.png',
    'assets/story/covenant-pass14/protomorph-idle.png',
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

test('PASS14 verifies exact Covenant and crew artwork without promoting the production studies', async () => {
  const { verifyPublicCovenantFaunaPass14 } = await import('./public-covenant-fauna-pass14.mjs');
  const { verifyPublicPlayerEnsemblesPass14 } = await import('./public-player-ensembles-pass14.mjs');
  const root = resolve(process.cwd());
  assert.deepEqual(await verifyPublicCovenantFaunaPass14(root, { strict: true }), { originals: 11, approved1to1: 0 });
  assert.deepEqual(await verifyPublicPlayerEnsemblesPass14(root, { strict: true }), { originals: 8, approved1to1: 0 });
});

test('PASS14 refuses a damaged Covenant sheet or an additional file in a release folder', async context => {
  const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { PUBLIC_COVENANT_FAUNA_PASS14: sheets, verifyPublicCovenantFaunaPass14: verify } =
    await import('./public-covenant-fauna-pass14.mjs');
  const root = await mkdtemp(resolve(tmpdir(), 'tantalus-pass14-'));
  context.after(() => rm(root, { recursive: true, force: true }));
  const directory = resolve(root, 'assets/story/covenant-pass14');
  await mkdir(directory, { recursive: true });
  for (const path of sheets) await writeFile(resolve(root, path), '');
  await assert.rejects(verify(root, { strict: true }), { code: 'ERR_ASSERTION' });
  for (const path of sheets) await writeFile(resolve(root, path), read(path));
  assert.equal((await verify(root, { strict: true })).originals, sheets.length);
  await writeFile(resolve(directory, 'draft.txt'), '');
  await assert.rejects(verify(root, { strict: true }), { code: 'ERR_ASSERTION' });
});

test('PASS14 packages only reviewed files at the public DLC paths', () => {
  const media = [
    'dlc/sea-of-sorrows-visual/sprites/planets/earth-orbital.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/tram.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/carlyle.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/contractual.png',
    'dlc/sea-of-sorrows-visual/sprites/equipment/shutter-closed.png',
    'dlc/sea-of-sorrows-visual/sprites/equipment/shutter-broken.png',
  ];
  const earth = [
    'src/alien-earth-cycles-pass14.js',
    'assets/raster-v12/cycle-tick-left.png',
    'assets/raster-v12/cycle-tick-right.png',
    'assets/raster-v12/cycle-maginot-left.png',
    'assets/raster-v12/cycle-maginot-right.png',
    'assets/raster-v12/cycle-neverland-left.png',
    'assets/raster-v12/cycle-neverland-right.png',
    'assets/raster-v12/cycle-leap-left.png',
    'assets/raster-v12/cycle-leap-right.png',
    'assets/raster-v12/cycle-swell-left.png',
    'assets/raster-v12/cycle-swell-right.png',
  ];
  for (const suffix of earth) {
    const path = 'modules/alien-earth/v12/' + suffix;
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
    media.push('dlc/alien-earth/v12/' + suffix);
  }
  for (const path of media) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), true, path);
    const adjacent = path.replace(/(\.[^.]+)$/, '-extra$1');
    assert.equal(admit(adjacent), false, adjacent);
    assert.equal(admit(adjacent, { built: true }), false, adjacent);
  }
});

test('PASS14 publishes the seven River portraits while keeping their study records source-only', () => {
  const base = 'dlc/fleuve-de-la-douleur/visual-v1/';
  const portraits = [
    'prospection', 'garnison', 'quart', 'recherche',
    'arrivees', 'recuperation', 'equipage',
  ];
  assert.equal(portraits.length, 7);
  const originals = new Set();
  for (const subject of portraits) {
    const sheet = base + 'portraits/' + subject + '.png';
    const study = base + 'bible/production/portraits-' + subject + '-study-v1.png';
    assert.equal(sha(read(sheet)), sha(read(study)), subject);
    originals.add(sha(read(study)));
    for (const file of [sheet, study]) {
      assert.equal(admit(file), true, file);
      assert.equal(admit(file, { built: true }), file === sheet, file);
      assert.equal(admit(file, { directory: true }), false, file);
      assert.equal(admit(file.replace(/\.png$/, '-copy.png')), false, file);
      assert.equal(admit(file.replace(/\.png$/, '-copy.png'), { built: true }), false, file);
    }
  }
  assert.equal(originals.size, portraits.length);
});
