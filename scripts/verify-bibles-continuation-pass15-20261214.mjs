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
const name = 'BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass14-20261213.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass15-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS15_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS15_20261214.xlsx';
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

test('PASS15 preserves the complete PASS14 terminal, 49 successor tables, 26 inverse blocks and seven prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS15_BASELINE_20261214, '01a642cd8296fdb555ad423077921cc8fed1d742');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), 'a5837d548627da2d8b89fcc2c6d33d19aef06f37a134c2bb5d610cb9ad26319b');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 26);
  assert.equal(sha(oldRecovery), '63f910b32d0a640ba0ad8c41fff1e7a6413c600bbf3f8272bde7e01441a13790');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 49);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '6c4ac7ba7152943a4498cda5c4ecc16063499feb8a04f9fc3422b3313875b52d');
  assert.equal(Object.keys(previous).length, 71);
  assert.equal(sha(JSON.stringify(previous)), 'b4b0ae63f5c6ddc8b571557f4c64affa1a96515d22ba2e0ffc098de103c3a1d5');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '1fc4f691d3c4ca8d13eb1efe4c31290da3e21599dd3ebcac3001b7d1abd773e6'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '0207ef9a69c0925a1110cb0d2f4c16affe8d445ea1333e55595d823051262987'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', 'c1d6b6aaa49825f76c16c9779a58152e13e9bd6fcd9f0a312243eefd5ad621d7'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', '512f5095f4facfe8535b53d8a315eb5be625f80166cf0f4d89a658f1bd537714'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '34989b057f06545ee0d3ddbc8615a509f61ef71b8089834842140b05d321cc15'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', '05d50271252db723a444368bdabd6ef5d832a5067e4a978269bb9febc10241b2'],
    [priorTest, '3343afffcdb201dce4820f2046c2c84478475456c3f43ac8d99a81752ca39573']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS15 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 76);
  assert.equal(sha(JSON.stringify(receipts)), '211e9f89af812546c4b687a41572baca0006cf9c11340451f536bb3c35363498');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass15_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass15_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 15 source bytes/);
});

test('PASS15 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass15Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-14-to-bibles-pass-15/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-14-to-bibles-pass-15/);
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

test('PASS15 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/PLAYER_ENSEMBLES_PASS15_20261214.json',
    'docs/development/FRONTS_PASS15_20261214.json',
    'docs/development/COVENANT_PASS15_20261214.json',
    'scripts/verify-mer-dialogues-pass15-20261214.mjs',
    'scripts/verify-fronts-pass15.mjs',
    'scripts/qa-fronts-pass15.py',
    'scripts/public-covenant-crew-pass15.mjs',
    'scripts/verify-covenant-crew-pass15.mjs',
    'scripts/qa-covenant-crew-pass15.py',
    'scripts/qa-earth-atlas-pass15-20261214.py',
    'docs/development/alien-earth-v12/PASS15_20261214.json',
    'modules/alien-earth/v12/tests/atlas-pass15.test.mjs',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_13.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_13.json',
    'scripts/public-player-ensembles-pass15.mjs',
    'scripts/verify-player-ensembles-pass15.mjs',
    'scripts/qa-player-ensembles-pass15.py',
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

test('PASS15 includes the campaign, equipment, route and DLC checks in the release runner', () => {
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass15'];
  assert.ok(command.startsWith('node --test '));
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass15-20261214.mjs',
    'scripts/verify-covenant-crew-pass15.mjs',
    'scripts/verify-covenant-integration-v011.mjs',
    'scripts/verify-covenant-sprites-v011.mjs',
    'scripts/verify-fronts-pass15.mjs',
    'scripts/verify-player-ensembles-pass15.mjs',
    'scripts/verify-mer-dialogues-pass15-20261214.mjs',
    'scripts/verify-river-of-pain-integration.mjs',
    'scripts/verify-river-of-pain-sprites.mjs',
    'modules/alien-earth/v12/tests/*.test.mjs',
  ]) {
    assert.equal(members.filter(path => path === testFile).length, 1, testFile);
    const file = testFile.replace('*.test.mjs', 'atlas-pass15.test.mjs');
    assert.equal(released.filter(path => path === file).length, 1, file);
    assert.ok(read(file).length > 0, file);
  }
});

test('PASS15 allows only the reviewed campaign modules and atlas names in the build and source filters', () => {
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of [
    'src/fronts-pass15.js',
    'src/fronts-ui-pass15.js',
    'src/nacre-pursuit-pass15.js',
    'src/nacre-pursuit-ui-pass15.js',
    'src/player-ensembles-pass15.js',
    'assets/story/ensembles-pass15/survey-head.png',
    'assets/story/ensembles-pass15/boiler-head.png',
    'assets/story/ensembles-pass15/rescue-head.png',
    'assets/story/ensembles-pass15/relay-head.png',
    'assets/story/covenant-pass15/ankor.png',
    'assets/story/covenant-pass15/bridge-station.png',
    'assets/story/covenant-pass15/care-bed.png',
    'assets/story/covenant-pass15/cole.png',
    'assets/story/covenant-pass15/descent-table.png',
    'assets/story/covenant-pass15/hallett.png',
    'assets/story/covenant-pass15/ledward.png',
    'assets/story/covenant-pass15/lope.png',
    'assets/story/covenant-pass15/pilot-console.png',
    'assets/story/covenant-pass15/rosenthal.png',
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

test('PASS15 verifies exact Covenant and crew artwork without promoting the production studies', async () => {
  const { verifyPublicCovenantCrewPass15 } = await import('./public-covenant-crew-pass15.mjs');
  const { verifyPublicPlayerEnsemblesPass15 } = await import('./public-player-ensembles-pass15.mjs');
  const root = resolve(process.cwd());
  assert.deepEqual(await verifyPublicCovenantCrewPass15(root, { strict: true }), { originals: 10, approved1to1: 0 });
  assert.deepEqual(await verifyPublicPlayerEnsemblesPass15(root, { strict: true }), { originals: 4, approved1to1: 0 });
});

test('PASS15 refuses a damaged Covenant sheet or an additional file in a release folder', async context => {
  const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { PUBLIC_COVENANT_CREW_PASS15: sheets, verifyPublicCovenantCrewPass15: verify } =
    await import('./public-covenant-crew-pass15.mjs');
  const root = await mkdtemp(resolve(tmpdir(), 'tantalus-pass15-'));
  context.after(() => rm(root, { recursive: true, force: true }));
  const directory = resolve(root, 'assets/story/covenant-pass15');
  await mkdir(directory, { recursive: true });
  for (const path of sheets) await writeFile(resolve(root, path), '');
  await assert.rejects(verify(root, { strict: true }), { code: 'ERR_ASSERTION' });
  for (const path of sheets) await writeFile(resolve(root, path), read(path));
  assert.equal((await verify(root, { strict: true })).originals, sheets.length);
  await writeFile(resolve(directory, 'draft.txt'), '');
  await assert.rejects(verify(root, { strict: true }), { code: 'ERR_ASSERTION' });
});

test('PASS15 preserves the exact V015 sources for the four newly distributed fixtures', () => {
  const historical = [
    ['assets/openai/sprites/alien-covenant-v015/prop-console-covenant-bridge.png', '2658b50c49273fc947eb6886feb6876d76f935bf262952daa10a807d1c15e84d'],
    ['assets/openai/sprites/alien-covenant-v015/prop-holotable-covenant-bridge.png', 'e5dee7cebc33fe1418f7bc045d48b98b3e1dd4ae65f0d1cc50912ccf6d81dd71'],
    ['assets/openai/sprites/alien-covenant-v015/prop-console-lander-main.png', 'febd03250f501a6e8875f5b585c8408ffc9a4c6f4ab883b9f0592530582e955d'],
    ['assets/openai/sprites/alien-covenant-v015/prop-medbay-table.png', 'af4940ea7ee371ffcbf22d0d48e9ae2600ad18254b9015e1429d78053b47cfd0'],
  ];
  for (const [path, digest] of historical) {
    assert.equal(sha(read(path)), digest, path);
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), true, path);
    assert.equal(admit(path, { built: true, directory: true }), false, path);
    assert.equal(admit(path.replace('.png', '-other.png'), { built: true }), false, path);
  }
});

test('PASS15 packages only reviewed files at the public DLC paths', () => {
  const media = [
    'dlc/sea-of-sorrows-visual/sprites/characters/rand-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/bronson-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/badejo-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/carlyle-physician-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/harriman-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/medic-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/rollins-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/adams-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/elway-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/cho-dialogue.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/cherbourg-dialogue.png',
  ];
  const earth = [
    'assets/raster-v12/vehicle-launch.png',
    'assets/raster-v12/vehicle-ambulance.png',
    'assets/raster-v12/earth-day.png',
    'assets/raster-v12/earth-night.png',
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

test('PASS15 keeps the reviewed River walk frames available without admitting alternate filenames', () => {
  const active = [
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-walk1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-walk2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-walk3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-walk4-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-walk1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-walk2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-walk3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-walk4-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/brackett-walk1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/brackett-walk2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/brackett-walk3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/brackett-walk4-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/paris-walk1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/paris-walk2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/paris-walk3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/paris-walk4-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-crouch-right.png',
  ];
  const fingerprints = new Set();
  for (const path of active) {
    const bytes = read(path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
    assert.equal(bytes[25], 6, path);
    fingerprints.add(sha(bytes));
    for (const built of [true, false]) {
      assert.equal(admit(path, { built }), true, path);
      assert.equal(admit(path, { directory: true, built }), false, path);
      assert.equal(admit(path.replace(/\.png$/, '-copy.png'), { built }), false, path);
    }
  }
  assert.equal(fingerprints.size, active.length);
});

test('PASS15 preserves each archived Earth entry or its declared derivative', async () => {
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
