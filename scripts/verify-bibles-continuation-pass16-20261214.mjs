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
const name = 'BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass15-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass16-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS16_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS16_20261214.xlsx';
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

test('PASS16 preserves the complete PASS15 terminal, 50 successor tables, 27 inverse blocks and eight prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS16_BASELINE_20261214, 'e957f9c65c995e5800f94db4f5f1f4335ecf099e');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '8f1d22251721da3cd4524fb452e900241f180da00066b2eb0df60eb88a808248');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 27);
  assert.equal(sha(oldRecovery), '95b6ed2d4433ea9d446fc1d926a4e71370fff43678753187dc03092d36dcd454');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 50);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '0536cfc58421b429aedc6b47b088e433b277d577f2e581126a70052fa1d6d5eb');
  assert.equal(Object.keys(previous).length, 76);
  assert.equal(sha(JSON.stringify(previous)), '211e9f89af812546c4b687a41572baca0006cf9c11340451f536bb3c35363498');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '2a1124ad128189b87f9daf08696eb2cfc3b9e27567342bcd31dc801d6a1b8fb3'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', 'a39239969b81f6f1180d1b261c630968871076f66142650b546568e8339d50b2'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '403660ef66b73bb11f553772ab9c34eef5d9fe39bd602995dc331865d97782fc'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', 'c333aa4ba539aef1495d858b0e075dac97d815ae7333bb331d2c88bb38ee9637'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', 'fe8776e3b69c76d83a828a773a2e2eb7f3a3b3876f427b3dbbd54d0a3f4c9f73'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', 'f442529d19e7accfc1ef8721128d87c24ea1f009380a6f2c8278a51dfc83402f'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', '44c4bda27d990184b1877573c1a80dd1715d24abd06cf3f0015ee153b5d15fe0'],
    [priorTest, 'bec077df2353f8e0fef9464682aa873ec28391ec6cdfde82f08944c741999ad9']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS16 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 71);
  assert.equal(sha(JSON.stringify(receipts)), 'dccbe7e405f2c5ba50f899b88bba2634fbc25602d2e2b38b718ce2b13915efd3');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass16_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass16_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 16 source bytes/);
});

test('PASS16 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass16Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-15-to-bibles-pass-16/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-15-to-bibles-pass-16/);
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

test('PASS16 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/PLAYER_ENSEMBLES_PASS16_20261214.json',
    'docs/development/FRONTS_PASS16_20261214.json',
    'scripts/verify-player-ensembles-pass16.mjs',
    'scripts/qa-player-ensembles-pass16.py',
    'scripts/verify-fronts-pass16.mjs',
    'scripts/qa-fronts-pass16.py',
    'scripts/verify-mer-escort-pass16-20261214.mjs',
    'scripts/public-campaign-art-pass16.mjs',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_14.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_14.json',
    'scripts/qa-earth-transfers-pass16-20261214.py',
    'docs/development/alien-earth-v12/PASS16_20261214.json',
    'modules/aliens-1986/v132/raster-frames-v132.mjs',
    'docs/development/ALIENS1986_FRAMES_PASS16.json',
    'docs/development/ALIENS1986_PASS16_20261214.json',
    'scripts/verify-aliens1986-frames-pass16.mjs',
    'scripts/qa-aliens1986-frames-pass16.py',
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

test('PASS16 includes the campaign, equipment, escort and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass16'];
  assert.ok(command.startsWith('node --test '));
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass16-20261214.mjs',
    'scripts/verify-aliens1986-frames-pass16.mjs',
    'scripts/verify-player-ensembles-pass16.mjs',
    'scripts/verify-fronts-pass16.mjs',
    'scripts/verify-mer-escort-pass16-20261214.mjs',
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

test('PASS16 allows only the reviewed campaign modules and atlas names in the build and source filters', () => {
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of [
    'src/nacre-depths-pass16.js',
    'src/nacre-depths-ui-pass16.js',
    'assets/abyss/pass16/nacre-depths.png',
    'assets/abyss/pass16/nacre-trawler.png',
    'assets/story/aliens1986-pass16/frame-breached.png',
    'assets/story/aliens1986-pass16/frame-reverse.png',
    'assets/story/aliens1986-pass16/rail-breached.png',
    'assets/story/aliens1986-pass16/rail-damaged.png',
    'assets/story/aliens1986-pass16/rail-intact.png',
    'assets/story/aliens1986-pass16/rail-reinforced.png',
    'assets/story/aliens1986-pass16/reverse-breached.png',
    'assets/story/aliens1986-pass16/reverse-damaged.png',
    'assets/story/aliens1986-pass16/reverse-reinforced.png',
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

test('PASS16 checks the exact PNGs in every new campaign folder and never transfers editorial approval', async () => {
  const { PUBLIC_CAMPAIGN_ART_PASS16: files, CAMPAIGN_ART_FOLDERS_PASS16: folders,
    verifyPublicCampaignArtPass16: verify } = await import('./public-campaign-art-pass16.mjs');
  const reviewed = [
    'assets/abyss/pass16/nacre-depths.png',
    'assets/abyss/pass16/nacre-trawler.png',
    'assets/story/aliens1986-pass16/frame-breached.png',
    'assets/story/aliens1986-pass16/frame-reverse.png',
    'assets/story/aliens1986-pass16/rail-breached.png',
    'assets/story/aliens1986-pass16/rail-damaged.png',
    'assets/story/aliens1986-pass16/rail-intact.png',
    'assets/story/aliens1986-pass16/rail-reinforced.png',
    'assets/story/aliens1986-pass16/reverse-breached.png',
    'assets/story/aliens1986-pass16/reverse-damaged.png',
    'assets/story/aliens1986-pass16/reverse-reinforced.png',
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

test('PASS16 rejects a PNG replacement and a stray file in a new campaign folder', async context => {
  const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { PUBLIC_CAMPAIGN_ART_PASS16: files, CAMPAIGN_ART_FOLDERS_PASS16: folders,
    verifyPublicCampaignArtPass16: verify } = await import('./public-campaign-art-pass16.mjs');
  const root = await mkdtemp(resolve(tmpdir(), 'tantalus-pass16-'));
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

test('PASS16 preserves the original Aliens runtime used to derive the public presentation', () => {
  const file = 'dlc/aliens-1986/game.html';
  assert.equal(sha(read(file)), '9f1b902e7546dff18867d9b0d1cb638bc9d256863654be5e2e74bc5cb301548d');
});

test('PASS16 keeps new River and Sea sprites available without admitting alternate filenames', () => {
  const media = [
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-crouch-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-idle-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-sneak1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-sneak2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-walk1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-walk2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-walk3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-walk4-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-sneak1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-sneak2-right.png',
    'dlc/sea-of-sorrows-visual/sprites/equipment/hazard-active.png',
    'dlc/sea-of-sorrows-visual/sprites/equipment/hazard-safe.png',
    'dlc/sea-of-sorrows-visual/sprites/equipment/hazard-stopped.png',
    'dlc/sea-of-sorrows-visual/sprites/equipment/hazard-warning.png',
    'dlc/sea-of-sorrows-visual/sprites/stretchers/brake.png',
    'dlc/sea-of-sorrows-visual/sprites/stretchers/dock.png',
    'dlc/sea-of-sorrows-visual/sprites/stretchers/hub.png',
    'dlc/sea-of-sorrows-visual/sprites/stretchers/service.png',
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

test('PASS16 preserves each archived Earth entry or its declared derivative', async () => {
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
