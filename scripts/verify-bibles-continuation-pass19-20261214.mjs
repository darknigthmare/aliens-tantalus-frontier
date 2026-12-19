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
const name = 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass18-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass19-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS19_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS19_20261214.xlsx';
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

test('PASS19 preserves the complete PASS18 terminal, 53 successor tables, 30 inverse blocks and eleven prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS19_BASELINE_20261214, 'f2938f2ec61bc28d3ebfdc778c9f9daf1301f228');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), 'a35a3fce5f426d417d1ca0159bf49a1bc4d765c027ba3e5bbcd8f4a7f44b4047');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 30);
  assert.equal(sha(oldRecovery), 'f999ce48e9b4f158c090303f7a1dfc3b67e57a6343ea47b142be2fa965d8f0b8');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 53);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    'e9886d09aa85629afa9506c5058907423e566265d5cb019a1389ba10cdb21325');
  assert.equal(Object.keys(previous).length, 69);
  assert.equal(sha(JSON.stringify(previous)), 'e44b77ea28854d027b3cae74aebfd28c0271d146d55a863d27bab8eaae824c19');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '6bbec411aa0fc7ee6660da81b3ec8be67332ac56f179c8c23d7dafb0e732f30e'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', 'eeb29117959b5da212f3b1953b31cc02e9a64b0bcb7c95a0f98b97845b5c1ac5'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '7144f67d2cc00b6d00479b149475187d8e0ba02334854389ed6803ab778dfaba'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', '5d45046a5a3a7816331ea3c4a162ba03a0e2d2593e18ae5d641f0cba341adf7c'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '4477018601cd5597d7b5a21fc3f8e3e6234045e91325d979967f041c93b0c892'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', '99ae655bfffd29e148c00742a5713eb4e513764375fb3c93aabf07905aae01be'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', '35ee6b984e40c29f204664634eae9dd6dc043adcd81c6d9cf7e259721bd073f5'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', 'fadc512ad2f2f4718cc2193eced497bf8477f9e6a025ed338f3d77cbf4264714'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', '8ee8310d2b1557a47acedb42a527b9d0b6fecf723258421635147ae71ba0864a'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', '29ef0e94574e316052a9206b512c395367b801c04dc6c033d8e80f17be034550'],
    [priorTest, '5bad2eddc219518d435532cad725fb3f07d136112c9043b1d64bd851fe96aef3']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS19 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 64);
  assert.equal(sha(JSON.stringify(receipts)), 'e6abb4a90a4685443b0b13fbb01a85372099756c820127997851a09f4fbe55c3');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass19_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass19_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 19 source bytes/);
});

test('PASS19 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass19Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-18-to-bibles-pass-19/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-18-to-bibles-pass-19/);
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

test('PASS19 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/PLAYER_ENSEMBLES_PASS19_20261214.json',
    'docs/development/COVENANT_PASS19_20261214.json',
    'docs/development/FRONTS_PASS19_20261214.json',
    'scripts/public-campaign-art-pass19.mjs',
    'scripts/completion-pass19.mjs',
    'scripts/verify-completion-pass19.mjs',
    'scripts/public-player-ensembles-pass19.mjs',
    'scripts/verify-player-ensembles-pass19.mjs',
    'scripts/qa-player-ensembles-pass19.py',
    'scripts/verify-covenant-instruments-pass19.mjs',
    'scripts/qa-covenant-instruments-pass19.py',
    'scripts/verify-fronts-pass19.mjs',
    'scripts/qa-fronts-pass19.py',
    'scripts/verify-mer-voyages-pass19-20261214.mjs',
    'modules/alien-earth/v12/tests/signals-pass19.test.mjs',
    'scripts/qa-earth-signals-pass19-20261214.py',
    'docs/development/alien-earth-v12/PASS19_20261214.json',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_17.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_17.json',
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

test('PASS19 includes the campaign, crew, signals and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass19'];
  assert.ok(command.startsWith('node --test '));
  const packagePath = 'package.json';
  const published = inverse(packagePath, read(packagePath), receipts[packagePath].currentSha256);
  assert.equal(sha(published), receipts[packagePath].currentSha256);
  assert.equal(JSON.parse(published).scripts['stats:bibles'], 'node scripts/completion-pass19.mjs');
  assert.equal(scripts['stats:bibles:pass19'], 'node scripts/completion-pass19.mjs');
  assert.equal(scripts['test:fronts:pass19'], 'node --test scripts/verify-fronts-pass19.mjs');
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass19-20261214.mjs',
    'scripts/verify-mer-voyages-pass19-20261214.mjs',
    'scripts/verify-fronts-pass16.mjs',
    'scripts/verify-fronts-pass17.mjs',
    'scripts/verify-fronts-pass18.mjs',
    'scripts/verify-fronts-pass19.mjs',
    'scripts/verify-covenant-instruments-pass19.mjs',
    'scripts/verify-covenant-interiors-pass18.mjs',
    'scripts/verify-covenant-landscapes-pass17.mjs',
    'scripts/verify-covenant-integration-v011.mjs',
    'scripts/verify-covenant-sprites-v011.mjs',
    'scripts/verify-player-ensembles-pass18.mjs',
    'scripts/verify-player-ensembles-pass19.mjs',
    'scripts/verify-squad-motion-rig-v188.mjs',
    'scripts/verify-completion-pass19.mjs',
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

test('PASS19 allows only the reviewed campaign modules and atlas names in the build and source filters', () => {
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of [
    'src/nacre-pools-pass19.js',
    'src/nacre-pools-ui-pass19.js',
    'src/squad-crew-limbs-pass19.js',
    'assets/abyss/pass19/basins.png',
    'assets/abyss/pass19/laboratory.png',
    'assets/abyss/pass19/net.png',
    'assets/story/ensembles-pass19/arms-01.png',
    'assets/story/ensembles-pass19/arms-02.png',
    'assets/story/ensembles-pass19/arms-03.png',
    'assets/story/ensembles-pass19/arms-04.png',
    'assets/story/ensembles-pass19/legs-01.png',
    'assets/story/ensembles-pass19/legs-02.png',
    'assets/story/ensembles-pass19/legs-03.png',
    'assets/story/ensembles-pass19/legs-04.png',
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

test('PASS19 checks the exact PNGs in every new campaign folder and never transfers editorial approval', async () => {
  const { PUBLIC_CAMPAIGN_ART_PASS19: files, CAMPAIGN_ART_FOLDERS_PASS19: folders,
    verifyPublicCampaignArtPass19: verify } = await import('./public-campaign-art-pass19.mjs');
  const reviewed = [
    'assets/abyss/pass19/basins.png',
    'assets/abyss/pass19/laboratory.png',
    'assets/abyss/pass19/net.png',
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

test('PASS19 separates the three basin images from the independently reviewed crew sheets', async () => {
  const { verifyPublicPlayerEnsemblesPass19: verifyCrew } = await import('./public-player-ensembles-pass19.mjs');
  const { PUBLIC_CAMPAIGN_ART_PASS19: campaign } = await import('./public-campaign-art-pass19.mjs');
  const basins = campaign.filter(path => path.startsWith('assets/abyss/pass19/'));
  assert.deepEqual(basins, [
    'assets/abyss/pass19/basins.png',
    'assets/abyss/pass19/laboratory.png',
    'assets/abyss/pass19/net.png',
  ]);
  assert.deepEqual(await verifyCrew(process.cwd(), { strict: true }), { originals: 8, approved1to1: 0 });
  const crew = [
    'assets/story/ensembles-pass19/arms-01.png',
    'assets/story/ensembles-pass19/arms-02.png',
    'assets/story/ensembles-pass19/arms-03.png',
    'assets/story/ensembles-pass19/arms-04.png',
    'assets/story/ensembles-pass19/legs-01.png',
    'assets/story/ensembles-pass19/legs-02.png',
    'assets/story/ensembles-pass19/legs-03.png',
    'assets/story/ensembles-pass19/legs-04.png',
  ];
  const distinct = new Set([...campaign, ...crew].map(path => sha(read(path))));
  assert.equal(distinct.size, campaign.length + crew.length);
});

test('PASS19 embeds the exploration HUD exactly once in the River standalone and keeps its source private', () => {
  const path = 'dlc/fleuve-de-la-douleur/visual-v1/exploration-hud.js';
  const standalone = 'dlc/fleuve-de-la-douleur/visual-v1/JOUER.html';
  const filter = createBuildAssetFilter(process.cwd());
  assert.equal(filter(resolve(path)), false, path);
  assert.equal(admit(path), true, path);
  assert.equal(admit(path, { built: true }), false, path);
  assert.equal(admit(standalone, { built: true }), true, standalone);
  const source = read(path).toString('utf8');
  const html = read(standalone).toString('utf8');
  assert.ok(source.length);
  const marker = '<script data-rop-visual="exploration-hud">';
  const script = source.replace(/<\/script/gi, '<\\/script');
  assert.equal(html.split(marker).length, 2);
  assert.ok(html.includes(marker + '\n' + script + '\n</script>\n'));
  for (const built of [true, false]) {
    assert.equal(admit(path, { directory: true, built }), false);
    assert.equal(admit(path.replace('hud.js','hud-copy.js'), { built }), false);
  }
});

test('PASS19 rejects a PNG replacement and a stray file in a new campaign folder', async context => {
  const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { PUBLIC_CAMPAIGN_ART_PASS19: files, CAMPAIGN_ART_FOLDERS_PASS19: folders,
    verifyPublicCampaignArtPass19: verify } = await import('./public-campaign-art-pass19.mjs');
  const root = await mkdtemp(resolve(tmpdir(), 'tantalus-pass19-'));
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

test('PASS19 preserves every signature in the three earlier Nacre scenes, including the shared save layer', () => {
  const source = read('docs/development/FRONTS_PASS18_20261214.json');
  assert.equal(sha(source), '928a98a8372ee3a4eecedcbb7e32e9b8f3572b41ba22df5b662025d70de549cc');
  const receipt = JSON.parse(source);
  assert.equal(Object.keys(receipt.sha256).length, 12);
  for (const [path, original] of Object.entries(receipt.sha256)) {
    const bytes = read(path);
    const changed = Object.hasOwn(receipts, path);
    if (changed) assert.equal(receipts[path].previousSha256, original, path);
    assert.equal(sha(bytes), audit.reviewedPostPasse12Tail20261205(path, original), path);
    assert.equal(sha(sha(bytes) === original ? bytes : inverse(path, bytes, original)), original, path);
  }
});

test('PASS19 keeps new Sea artwork available without admitting alternate filenames', () => {
  const media = [
    'dlc/sea-of-sorrows-visual/sprites/decor/carlyle-section.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/contractual-section.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/shuttle-section.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/shuttle-flight.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/shuttle-descent.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/hull-section.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/audio-kiangya.png',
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

test('PASS19 exposes Earth signals only through the public runtime and preserves the exact source media', () => {
  const files = [
    'assets/raster-v12/atom-signal.png',
    'assets/raster-v12/chibuzo-signal.png',
    'assets/raster-v12/clem-signal.png',
    'assets/raster-v12/curly-signal.png',
    'assets/raster-v12/kirsh-signal.png',
    'assets/raster-v12/malachite-signal.png',
    'assets/raster-v12/morrow-signal.png',
    'assets/raster-v12/nibs-signal.png',
    'assets/raster-v12/petrovich-signal.png',
    'assets/raster-v12/rahim-signal.png',
    'assets/raster-v12/rashidi-signal.png',
    'assets/raster-v12/shmuel-signal.png',
    'assets/raster-v12/siberian-signal.png',
    'assets/raster-v12/slightly-signal.png',
    'assets/raster-v12/smee-signal.png',
    'assets/raster-v12/sullivan-signal.png',
    'assets/raster-v12/teng-signal.png',
    'assets/raster-v12/tootles-signal.png',
    'assets/raster-v12/yutani-signal.png',
    'assets/raster-v12/zaveri-signal.png',
    'src/alien-earth-signals-pass19.js',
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

test('PASS19 preserves each archived Earth entry or its declared derivative', async () => {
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
