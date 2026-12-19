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
const name = 'BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass16-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass17-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS17_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS17_20261214.xlsx';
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

test('PASS17 preserves the complete PASS16 terminal, 51 successor tables, 28 inverse blocks and nine prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS17_BASELINE_20261214, '4a171aa42d14544370e9baa804eaf24bf2f4c680');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), 'b15c5e13222eb42cd17a57a5291e445643133c06e6f5ce2accb42a6b15c38a3f');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 28);
  assert.equal(sha(oldRecovery), '8d331bb60c3d57975174fd06ecd6170a6533620457329ad889a4662d1e560845');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 51);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '99434b8e82afdb4cb95b3313df310425726ad72d0bcc38863bd34477255312d9');
  assert.equal(Object.keys(previous).length, 71);
  assert.equal(sha(JSON.stringify(previous)), 'dccbe7e405f2c5ba50f899b88bba2634fbc25602d2e2b38b718ce2b13915efd3');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', 'c747b8be6febaf55f3d8e7a1413a64cce1cda2982647afba2e678d55ffcfd6f6'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', 'be02fa2eebf234b98fa52d5b7f80927007658376c6c268c9edb68ceaac16882f'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '5ca32c0bb4404780e87cedd8f6a20806439d08e40d0e17d85ca729699de5717f'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', '0d968555aa1929e322b70eff0102a8bc2acae890609ca0fe0439e17509fb0fd5'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '347904ed77da7a523212aa0099abd8deb44d258af628beffe0f78f502e7d18f6'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', '01950778e36709e74369aa95357904f16cd1f33865577b83eee53adaf249c622'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', 'f255c2eac685d674c50de4b373424c77fabb5b21e90178edfdd26c8e1c28e9eb'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', '55587a0a8a1dbdc5a5eb898ce978c4c9e0fa2d38718a1242579bb0465dcac8c3'],
    [priorTest, '4ec699ac18b1775170bf69efc2a2ef9c01b2297df7b01244adf0d3b38c08daf7']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS17 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 69);
  assert.equal(sha(JSON.stringify(receipts)), '7680658783ff68667650f04172080d166d3c2757f5b203c7b3b987b4849f35f0');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass17_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass17_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 17 source bytes/);
});

test('PASS17 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass17Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-16-to-bibles-pass-17/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-16-to-bibles-pass-17/);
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

test('PASS17 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/FRONTS_PASS17_20261214.json',
    'docs/development/PLAYER_ENSEMBLES_PASS17_20261214.json',
    'docs/development/COVENANT_PASS17_20261214.json',
    'scripts/public-campaign-art-pass17.mjs',
    'scripts/verify-fronts-pass17.mjs',
    'scripts/qa-fronts-pass17.py',
    'scripts/verify-mer-machines-pass17-20261214.mjs',
    'scripts/verify-player-ensembles-pass17.mjs',
    'scripts/qa-player-ensembles-pass17.py',
    'scripts/verify-covenant-landscapes-pass17.mjs',
    'scripts/qa-covenant-landscapes-pass17.py',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_15.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_15.json',
    'modules/alien-earth/v12/tests/strides-pass17.test.mjs',
    'scripts/qa-earth-strides-pass17-20261214.py',
    'docs/development/alien-earth-v12/PASS17_20261214.json',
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

test('PASS17 includes the campaign, movement, machinery and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass17'];
  assert.ok(command.startsWith('node --test '));
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass17-20261214.mjs',
    'scripts/verify-covenant-landscapes-pass17.mjs',
    'scripts/verify-covenant-integration-v011.mjs',
    'scripts/verify-covenant-sprites-v011.mjs',
    'scripts/verify-player-ensembles-pass17.mjs',
    'scripts/verify-fronts-pass16.mjs',
    'scripts/verify-fronts-pass17.mjs',
    'scripts/verify-mer-machines-pass17-20261214.mjs',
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

test('PASS17 allows only the reviewed campaign modules and atlas names in the build and source filters', () => {
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of [
    'src/nacre-wrecks-pass17.js',
    'src/nacre-wrecks-ui-pass17.js',
    'assets/abyss/pass17/trawler-east.png',
    'assets/abyss/pass17/wheelhouse.png',
    'assets/abyss/pass17/hold.png',
    'assets/story/covenant-pass17/aqueduct.png',
    'assets/story/covenant-pass17/burning.png',
    'assets/story/covenant-pass17/forest.png',
    'assets/story/covenant-pass17/garden.png',
    'assets/story/covenant-pass17/juggernaut.png',
    'assets/story/covenant-pass17/lifter.png',
    'assets/story/covenant-pass17/necropolis.png',
    'assets/story/covenant-pass17/pilot.png',
    'assets/story/covenant-pass17/plaza.png',
    'assets/story/covenant-pass17/ravine.png',
    'assets/story/covenant-pass17/reeds.png',
    'assets/story/covenant-pass17/sporehollow.png',
    'assets/story/covenant-pass17/surveyblind.png',
    'assets/story/covenant-pass17/wheat.png',
    'assets/story/covenant-pass17/windfall.png',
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

test('PASS17 checks the exact PNGs in every new campaign folder and never transfers editorial approval', async () => {
  const { PUBLIC_CAMPAIGN_ART_PASS17: files, CAMPAIGN_ART_FOLDERS_PASS17: folders,
    verifyPublicCampaignArtPass17: verify } = await import('./public-campaign-art-pass17.mjs');
  const reviewed = [
    'assets/abyss/pass17/hold.png',
    'assets/abyss/pass17/trawler-east.png',
    'assets/abyss/pass17/wheelhouse.png',
    'assets/story/covenant-pass17/aqueduct.png',
    'assets/story/covenant-pass17/burning.png',
    'assets/story/covenant-pass17/forest.png',
    'assets/story/covenant-pass17/garden.png',
    'assets/story/covenant-pass17/juggernaut.png',
    'assets/story/covenant-pass17/lifter.png',
    'assets/story/covenant-pass17/necropolis.png',
    'assets/story/covenant-pass17/pilot.png',
    'assets/story/covenant-pass17/plaza.png',
    'assets/story/covenant-pass17/ravine.png',
    'assets/story/covenant-pass17/reeds.png',
    'assets/story/covenant-pass17/sporehollow.png',
    'assets/story/covenant-pass17/surveyblind.png',
    'assets/story/covenant-pass17/wheat.png',
    'assets/story/covenant-pass17/windfall.png',
  ];
  assert.deepEqual(files, reviewed);
  assert.equal(new Set(files.map(path => sha(read(path)))).size, files.length);
  assert.deepEqual(await verify(process.cwd(), { strict: true }), { originals: reviewed.length, approved1to1: 0 });
  const filter = createBuildAssetFilter(process.cwd());
  for (const folder of folders) {
    assert.equal(filter(resolve(folder)), true, folder);
    for (const built of [false, true]) {
      assert.equal(admit(folder, { built }), false, folder);
      assert.equal(admit(folder, { built, directory: true }), true, folder);
      for (const path of [folder + '/draft.png', folder + '/nested/name.png', folder.toUpperCase(), folder + '-copy']) {
        assert.equal(filter(resolve(path)), false, path);
        assert.equal(admit(path, { built }), false, path);
        assert.equal(admit(path, { built, directory: true }), false, path);
      }
    }
  }
});

test('PASS17 rejects a PNG replacement and a stray file in a new campaign folder', async context => {
  const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { PUBLIC_CAMPAIGN_ART_PASS17: files, CAMPAIGN_ART_FOLDERS_PASS17: folders,
    verifyPublicCampaignArtPass17: verify } = await import('./public-campaign-art-pass17.mjs');
  const root = await mkdtemp(resolve(tmpdir(), 'tantalus-pass17-'));
  context.after(() => rm(root, { recursive: true, force: true }));
  for (const folder of folders) await mkdir(resolve(root, folder), { recursive: true });
  for (const file of files) await writeFile(resolve(root, file), read(file));
  assert.equal((await verify(root, { strict: true })).originals, files.length);
  await writeFile(resolve(root, files[0]), read(files[1]));
  await assert.rejects(verify(root, { strict: true }), { code: 'ERR_ASSERTION' });
  await writeFile(resolve(root, files[0]), read(files[0]));
  await writeFile(resolve(root, folders.at(-1), 'draft.txt'), '');
  await assert.rejects(verify(root, { strict: true }), { code: 'ERR_ASSERTION' });
});

test('PASS17 preserves every signature in the two earlier Nacre scenes, including the shared save layer', () => {
  const receipt = JSON.parse(read('docs/development/FRONTS_PASS16_20261214.json'));
  assert.equal(Object.keys(receipt.sha256).length, 9);
  for (const [path, original] of Object.entries(receipt.sha256)) {
    const bytes = read(path);
    const changed = Object.hasOwn(receipts, path);
    if (changed) assert.equal(receipts[path].previousSha256, original, path);
    assert.equal(sha(bytes), audit.reviewedPostPasse12Tail20261205(path, original), path);
    assert.equal(sha(sha(bytes) === original ? bytes : inverse(path, bytes, original)), original, path);
  }
});

test('PASS17 keeps new River and Sea sprites available without admitting alternate filenames', () => {
  const media = [
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-sneak1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-sneak2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-sneak3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-sneak4-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-sneak3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-sneak4-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-sneak3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-sneak4-right.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/drill-rotor.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/reel-rotor.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/hoist-drive-rotor.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/winch-rotor.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/generator-rotor.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/pump-rotor.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/valve-rotor.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/survey-flag.png',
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

test('PASS17 exposes Earth strides only through the public runtime and preserves the exact source media', () => {
  const files = [
    'assets/raster-v12/wendy-walk-left.png',
    'assets/raster-v12/wendy-walk-right.png',
    'assets/raster-v12/wendy-run-left.png',
    'assets/raster-v12/wendy-run-right.png',
    'src/alien-earth-strides-pass17.js',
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

test('PASS17 preserves each archived Earth entry or its declared derivative', async () => {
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
