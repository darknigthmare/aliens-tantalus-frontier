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
const name = 'BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass12-20261213.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass13-20261213.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS13_20261213.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS13_20261213.xlsx';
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

test('PASS13 preserves the complete PASS12 terminal, 47 successor tables, 24 inverse blocks and five prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS13_BASELINE_20261213, '7ccd51b0d2272a255bdb2c9e5514a17f5617aff7');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '28f212dc360fcc3fdcdacd653ef70acb0fa331a423f426593b2b3beee2b7e333');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 24);
  assert.equal(sha(oldRecovery), '49c9da236480e15be97cf3975a1fb8d29fbaa284422add825cb352e01a47bea9');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 47);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    'dd94120f9faa4cd9ef34a642542d54339522905e6a240c3dbaca8069f684188d');
  assert.equal(Object.keys(previous).length, 76);
  assert.equal(sha(JSON.stringify(previous)), '68e679d648ca4433c6783036e033577799c098f85d4d7e6cc1473fda13cd3729');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', 'f169b031ca284ac30f4b381539e065c1131ea88068dcc2e4dce2bf5323016f00'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', 'b3636e57284a04a18efc834513a06f323ce45243e9477dea3d98bcb11beddb5b'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '39cc121f37017506d125a6e46af169adf27582ea3ebff83d29f5b2a55146ad33'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', '5a59b755640ebb91fee59168b694667fb5dd24b5cc3805200a97e4c42c85486f'],
    [priorTest, '8d219a146c8736938a57f2de446e8a1d88ef2281313b261084f103948609e4a9']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS13 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 73);
  assert.equal(sha(JSON.stringify(receipts)), 'ef702e8cd53d2dab5ac44c699441a82a249f15f3a538cc427dd596e92a195390');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass13_20261213(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass13_20261213(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 13 source bytes/);
});

test('PASS13 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass13Digest20261213;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-12-to-bibles-pass-13/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-12-to-bibles-pass-13/);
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

test('PASS13 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/COVENANT_PASS13_20261213.json',
    'docs/development/FRONTS_PASS13_20261213.json',
    'scripts/verify-mer-scenes-pass13-20261213.mjs',
    'scripts/verify-fronts-pass13.mjs',
    'scripts/verify-covenant-cycles-pass13.mjs',
    'scripts/qa-fronts-pass13.py',
    'scripts/qa-covenant-cycles-pass13.py',
    'scripts/public-covenant-cycles-pass13.mjs',
    'docs/development/PLAYER_ENSEMBLES_PASS13_20261213.json',
    'scripts/qa-earth-cycles-pass13-20261213.py',
    'docs/development/alien-earth-v12/PASS13_20261213.json',
    'modules/alien-earth/v12/tests/cycles-pass13.test.mjs',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_11.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_11.json',
    'scripts/public-player-ensembles-pass13.mjs',
    'scripts/verify-player-ensembles-pass13.mjs',
    'scripts/qa-player-ensembles-pass13.py',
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

test('PASS13 includes the campaign, equipment, route and DLC checks in the release runner', () => {
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261213:pass13'];
  assert.ok(command.startsWith('node --test '));
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass13-20261213.mjs',
    'scripts/verify-fronts-pass13.mjs',
    'scripts/verify-player-ensembles-pass13.mjs',
    'scripts/verify-covenant-cycles-pass13.mjs',
    'scripts/verify-river-of-pain-integration.mjs',
    'scripts/verify-river-of-pain-sprites.mjs',
    'scripts/verify-mer-scenes-pass13-20261213.mjs',
    'scripts/verify-covenant-integration-v011.mjs',
    'scripts/verify-covenant-sprites-v011.mjs',
    'modules/alien-earth/v12/tests/*.test.mjs',
  ]) {
    assert.equal(members.filter(path => path === testFile).length, 1, testFile);
    const file = testFile.replace('*.test.mjs', 'cycles-pass13.test.mjs');
    assert.equal(released.filter(path => path === file).length, 1, file);
    assert.ok(read(file).length > 0, file);
  }
});

test('PASS13 allows only the reviewed campaign modules and atlas names in the build and source filters', () => {
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of [
    'src/fronts-pass13.js',
    'src/fronts-ui-pass13.js',
    'src/player-ensembles-pass13.js',
    'assets/story/ensembles-pass13/packs.png',
    'assets/story/ensembles-pass13/steward-upper.png',
    'assets/story/ensembles-pass13/steward-legs.png',
    'assets/story/covenant-pass13/daniels-run.png',
    'assets/story/covenant-pass13/daniels-work-run.png',
    'assets/story/covenant-pass13/daniels-eva-run.png',
    'assets/story/covenant-pass13/david-young-run.png',
    'assets/story/covenant-pass13/david-walk.png',
    'assets/story/covenant-pass13/lope-walk.png',
    'assets/story/covenant-pass13/hallett-walk.png',
    'assets/story/covenant-pass13/ankor-walk.png',
    'assets/story/covenant-pass13/rosenthal-walk.png',
    'assets/story/covenant-pass13/ledward-walk.png',
    'assets/story/covenant-pass13/cole-walk.png',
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

test('PASS13 verifies exact Covenant and crew artwork without promoting the production studies', async () => {
  const { verifyPublicCovenantCyclesPass13 } = await import('./public-covenant-cycles-pass13.mjs');
  const { verifyPublicPlayerEnsemblesPass13 } = await import('./public-player-ensembles-pass13.mjs');
  const root = resolve(process.cwd());
  assert.deepEqual(await verifyPublicCovenantCyclesPass13(root, { strict: true }), { originals: 11, approved1to1: 0 });
  assert.deepEqual(await verifyPublicPlayerEnsemblesPass13(root, { strict: true }), { originals: 3, approved1to1: 0 });
});

test('PASS13 packages only reviewed files at the public DLC paths', () => {
  const media = [
    'dlc/sea-of-sorrows-visual/sprites/terrain/home.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/ship.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/armory.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/derelict.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/alien.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/ossuary.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/stairs.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/queen.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/camp.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/ruins.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/bridge.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/lift.png',
    'dlc/sea-of-sorrows-visual/sprites/terrain/hangar.png',
  ];
  const earth = [
    'src/alien-earth-cycles-pass13.js',
    'assets/raster-v12/cycle-host-left.png',
    'assets/raster-v12/cycle-host-right.png',
    'assets/raster-v12/cycle-crawl-left.png',
    'assets/raster-v12/cycle-crawl-right.png',
    'assets/raster-v12/cycle-flight-left.png',
    'assets/raster-v12/cycle-flight-right.png',
    'assets/raster-v12/cycle-observation.png',
    'assets/raster-v12/cycle-bloom.png',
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

test('PASS13 keeps the River costume studies and exact historical references in the source bible', () => {
  const folder = 'dlc/fleuve-de-la-douleur/visual-v1/bible/production/';
  const studies = [
    'costume-otto-finch-study-v1.png', 'costume-curtis-finch-study-v1.png',
    'costume-coughlin-study-v1.png', 'costume-stamovich-study-v1.png',
    'costume-marvin-draper-study-v1.png', 'costume-yousseff-study-v1.png',
    'costume-reese-study-v1.png', 'costume-hidalgo-study-v1.png',
    'costume-monet-study-v1.png', 'costume-tressa-study-v1.png',
    'costume-jernigan-study-v1.png', 'costume-landers-study-v1.png',
    'costume-fleet-study-v1.png', 'costume-moore-study-v1.png',
  ];
  const references = [
    ['reference-ripley-v115.png', 'assets/dlc/aliens-1986/v115/variants/ripley-gateway.png'],
    ['reference-burke-v115.png', 'assets/dlc/aliens-1986/v115/characters/burke-idle-right.png'],
    ['reference-p5000-v115.png', 'assets/dlc/aliens-1986/v115/vehicles/p5000-right.png'],
  ];
  assert.equal(studies.length, 14);
  assert.equal(references.length, 3);
  for (const [file, source] of references) assert.equal(sha(read(folder + file)), sha(read(source)), file);
  for (const file of [...studies, ...references.map(([name]) => name)]) {
    const path = folder + file;
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
    assert.equal(admit(path, { directory: true }), false, path);
    assert.equal(admit(path.replace(/\.png$/, '-copy.png')), false, path);
  }
  assert.equal(new Set(studies.map(name => sha(read(folder + name)))).size, studies.length);
});
