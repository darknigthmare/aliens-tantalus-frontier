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
const name = 'BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass17-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass18-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS18_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS18_20261214.xlsx';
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

test('PASS18 preserves the complete PASS17 terminal, 52 successor tables, 29 inverse blocks and ten prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS18_BASELINE_20261214, '9f72a6bfc655f2bec3d70d606c4a020e79d8817f');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '18ee1e80f8e283d9130c5f97f16d2e2e56c649f2fcb7b4a56a67b1214c417d85');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 29);
  assert.equal(sha(oldRecovery), '42e983217d0c16db895a98e30f5f85488133f0a936acadbcd0150c08381be469');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 52);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '557ff598650efe8058859f2e5fbd01f606fbb416da88b6d5a2c8764513a761db');
  assert.equal(Object.keys(previous).length, 69);
  assert.equal(sha(JSON.stringify(previous)), '7680658783ff68667650f04172080d166d3c2757f5b203c7b3b987b4849f35f0');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '0ebbf8bc8b73d341d2912266cecf1fb04e4a88f48ef92ff47bd8551451e663e2'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', 'e0346cb76c90a9a02ce34d654c29d144a55df59ad21c16bb97ad280db2836e18'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '404116a22bbd3cbf6b530445fa7295d74356307d64c6dfe407d51b337649b869'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', '225a52359b34527b798131b8a70415fcfd2335a55b87c1dad1fa81b19ed654ed'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '34e8bf59af2fcd03b50b1424d45fa956ed69a59baef3af0289d0f06a9b30792c'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', 'c9de609244942c2b49c4df82ef839fd8b83c006cc3d5a9ad02e7e0b9d10b57b1'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', 'e741b6c1d05b48c519615d819988cc869ba184b8d0796b7469cf2b4934fbcedd'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', 'd688501e7d59169b7c6c1fbcc3043e37f5f9ad3d90edfa73674de2785c14fd41'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', 'bc94eb4a05915f6703f917ab6caf3b54f3312a87204532e6eb1b4106037fb6fc'],
    [priorTest, '9a68da959f094884ded13cd79b3f50cab9d51ca17bc28651d4dbe078bcdd9e33']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS18 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 69);
  assert.equal(sha(JSON.stringify(receipts)), 'e44b77ea28854d027b3cae74aebfd28c0271d146d55a863d27bab8eaae824c19');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass18_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass18_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 18 source bytes/);
});

test('PASS18 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass18Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-17-to-bibles-pass-18/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-17-to-bibles-pass-18/);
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

test('PASS18 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/FRONTS_PASS18_20261214.json',
    'docs/development/COVENANT_PASS18_20261214.json',
    'docs/development/PLAYER_ENSEMBLES_PASS18_20261214.json',
    'scripts/public-campaign-art-pass18.mjs',
    'scripts/verify-mer-gestures-pass18-20261214.mjs',
    'scripts/verify-fronts-pass18.mjs',
    'scripts/qa-fronts-pass18.py',
    'scripts/verify-covenant-interiors-pass18.mjs',
    'scripts/qa-covenant-interiors-pass18.py',
    'scripts/public-player-ensembles-pass18.mjs',
    'scripts/verify-player-ensembles-pass18.mjs',
    'scripts/qa-player-ensembles-pass18.py',
    'modules/alien-earth/v12/tests/gestures-pass18.test.mjs',
    'scripts/qa-earth-gestures-pass18-20261214.py',
    'docs/development/alien-earth-v12/PASS18_20261214.json',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_16.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_16.json',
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

test('PASS18 includes the campaign, crew, gestures and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass18'];
  assert.ok(command.startsWith('node --test '));
  assert.equal(scripts['test:fronts:pass18'], 'node --test scripts/verify-fronts-pass18.mjs');
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass18-20261214.mjs',
    'scripts/verify-player-ensembles-pass18.mjs',
    'scripts/verify-squad-motion-rig-v188.mjs',
    'scripts/verify-covenant-interiors-pass18.mjs',
    'scripts/verify-covenant-landscapes-pass17.mjs',
    'scripts/verify-covenant-integration-v011.mjs',
    'scripts/verify-covenant-sprites-v011.mjs',
    'scripts/verify-fronts-pass16.mjs',
    'scripts/verify-fronts-pass17.mjs',
    'scripts/verify-fronts-pass18.mjs',
    'scripts/verify-mer-gestures-pass18-20261214.mjs',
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

test('PASS18 allows only the reviewed campaign modules and atlas names in the build and source filters', () => {
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of [
    'src/nacre-lighthouse-pass18.js',
    'src/nacre-lighthouse-ui-pass18.js',
    'src/squad-crew-profiles-pass18.js',
    'assets/abyss/pass18/lighthouse.png',
    'assets/abyss/pass18/channel.png',
    'assets/abyss/pass18/pier.png',
    'assets/abyss/pass18/lifeboat.png',
    'assets/story/covenant-pass18/bridge.png',
    'assets/story/covenant-pass18/cabin.png',
    'assets/story/covenant-pass18/cargo.png',
    'assets/story/covenant-pass18/catacomb.png',
    'assets/story/covenant-pass18/cistern.png',
    'assets/story/covenant-pass18/colonistvault.png',
    'assets/story/covenant-pass18/comms.png',
    'assets/story/covenant-pass18/coolantduct.png',
    'assets/story/covenant-pass18/coolantwalk.png',
    'assets/story/covenant-pass18/corridor.png',
    'assets/story/covenant-pass18/court.png',
    'assets/story/covenant-pass18/cryo.png',
    'assets/story/covenant-pass18/crypt.png',
    'assets/story/covenant-pass18/davidquarters.png',
    'assets/story/covenant-pass18/effigybasin.png',
    'assets/story/covenant-pass18/embryos.png',
    'assets/story/covenant-pass18/evaclocker.png',
    'assets/story/covenant-pass18/evaprep.png',
    'assets/story/covenant-pass18/filterduct.png',
    'assets/story/covenant-pass18/freightduct.png',
    'assets/story/covenant-pass18/funeralairlock.png',
    'assets/story/covenant-pass18/gallery.png',
    'assets/story/covenant-pass18/infirmary.png',
    'assets/story/covenant-pass18/landercockpit.png',
    'assets/story/covenant-pass18/landerhold.png',
    'assets/story/covenant-pass18/landermed.png',
    'assets/story/covenant-pass18/medlander.png',
    'assets/story/covenant-pass18/musicroom.png',
    'assets/story/covenant-pass18/nave.png',
    'assets/story/covenant-pass18/relay.png',
    'assets/story/covenant-pass18/reliquary.png',
    'assets/story/covenant-pass18/returncryo.png',
    'assets/story/covenant-pass18/sailaccess.png',
    'assets/story/covenant-pass18/service.png',
    'assets/story/covenant-pass18/shaw.png',
    'assets/story/covenant-pass18/sluiceworks.png',
    'assets/story/covenant-pass18/stores.png',
    'assets/story/covenant-pass18/undercroft.png',
    'assets/story/covenant-pass18/washroom.png',
    'assets/story/covenant-pass18/whiteroom.png',
    'assets/story/covenant-pass18/workshop.png',
    'assets/story/ensembles-pass18/crew-01.png',
    'assets/story/ensembles-pass18/crew-02.png',
    'assets/story/ensembles-pass18/crew-03.png',
    'assets/story/ensembles-pass18/crew-04.png',
    'assets/story/ensembles-pass18/jackets-01.png',
    'assets/story/ensembles-pass18/jackets-02.png',
    'assets/story/ensembles-pass18/jackets-03.png',
    'assets/story/ensembles-pass18/jackets-04.png',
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

test('PASS18 checks the exact PNGs in every new campaign folder and never transfers editorial approval', async () => {
  const { PUBLIC_CAMPAIGN_ART_PASS18: files, CAMPAIGN_ART_FOLDERS_PASS18: folders,
    verifyPublicCampaignArtPass18: verify } = await import('./public-campaign-art-pass18.mjs');
  const reviewed = [
    'assets/abyss/pass18/channel.png',
    'assets/abyss/pass18/lifeboat.png',
    'assets/abyss/pass18/lighthouse.png',
    'assets/abyss/pass18/pier.png',
    'assets/story/covenant-pass18/bridge.png',
    'assets/story/covenant-pass18/cabin.png',
    'assets/story/covenant-pass18/cargo.png',
    'assets/story/covenant-pass18/catacomb.png',
    'assets/story/covenant-pass18/cistern.png',
    'assets/story/covenant-pass18/colonistvault.png',
    'assets/story/covenant-pass18/comms.png',
    'assets/story/covenant-pass18/coolantduct.png',
    'assets/story/covenant-pass18/coolantwalk.png',
    'assets/story/covenant-pass18/corridor.png',
    'assets/story/covenant-pass18/court.png',
    'assets/story/covenant-pass18/cryo.png',
    'assets/story/covenant-pass18/crypt.png',
    'assets/story/covenant-pass18/davidquarters.png',
    'assets/story/covenant-pass18/effigybasin.png',
    'assets/story/covenant-pass18/embryos.png',
    'assets/story/covenant-pass18/evaclocker.png',
    'assets/story/covenant-pass18/evaprep.png',
    'assets/story/covenant-pass18/filterduct.png',
    'assets/story/covenant-pass18/freightduct.png',
    'assets/story/covenant-pass18/funeralairlock.png',
    'assets/story/covenant-pass18/gallery.png',
    'assets/story/covenant-pass18/infirmary.png',
    'assets/story/covenant-pass18/landercockpit.png',
    'assets/story/covenant-pass18/landerhold.png',
    'assets/story/covenant-pass18/landermed.png',
    'assets/story/covenant-pass18/medlander.png',
    'assets/story/covenant-pass18/musicroom.png',
    'assets/story/covenant-pass18/nave.png',
    'assets/story/covenant-pass18/relay.png',
    'assets/story/covenant-pass18/reliquary.png',
    'assets/story/covenant-pass18/returncryo.png',
    'assets/story/covenant-pass18/sailaccess.png',
    'assets/story/covenant-pass18/service.png',
    'assets/story/covenant-pass18/shaw.png',
    'assets/story/covenant-pass18/sluiceworks.png',
    'assets/story/covenant-pass18/stores.png',
    'assets/story/covenant-pass18/undercroft.png',
    'assets/story/covenant-pass18/washroom.png',
    'assets/story/covenant-pass18/whiteroom.png',
    'assets/story/covenant-pass18/workshop.png',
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

test('PASS18 separates the four lighthouse images from the independently reviewed crew sheets', async () => {
  const { verifyPublicPlayerEnsemblesPass18: verifyCrew } = await import('./public-player-ensembles-pass18.mjs');
  const { PUBLIC_CAMPAIGN_ART_PASS18: campaign } = await import('./public-campaign-art-pass18.mjs');
  const lighthouse = campaign.filter(path => path.startsWith('assets/abyss/pass18/'));
  assert.deepEqual(lighthouse, [
    'assets/abyss/pass18/channel.png',
    'assets/abyss/pass18/lifeboat.png',
    'assets/abyss/pass18/lighthouse.png',
    'assets/abyss/pass18/pier.png',
  ]);
  assert.deepEqual(await verifyCrew(process.cwd(), { strict: true }), { originals: 8, approved1to1: 0 });
  const crew = [
    'assets/story/ensembles-pass18/crew-01.png',
    'assets/story/ensembles-pass18/crew-02.png',
    'assets/story/ensembles-pass18/crew-03.png',
    'assets/story/ensembles-pass18/crew-04.png',
    'assets/story/ensembles-pass18/jackets-01.png',
    'assets/story/ensembles-pass18/jackets-02.png',
    'assets/story/ensembles-pass18/jackets-03.png',
    'assets/story/ensembles-pass18/jackets-04.png',
  ];
  const distinct = new Set([...campaign, ...crew].map(path => sha(read(path))));
  assert.equal(distinct.size, campaign.length + crew.length);
});

test('PASS18 matches the public campaign list to every new Covenant interior', async () => {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const { rooms } = require('../modules/covenant/dlc/covenant/content.js');
  const { LANDSCAPES, INTERIORS } = require('../modules/covenant/dlc/covenant/sprite-registry-v011.js');
  const { PUBLIC_CAMPAIGN_ART_PASS18: campaign } = await import('./public-campaign-art-pass18.mjs');
  const expected = rooms.map(room => room.id).filter(id => !Object.hasOwn(LANDSCAPES, id) && id !== 'landing').sort();
  assert.equal(expected.length, 41);
  assert.deepEqual(Object.keys(INTERIORS).sort(), expected);
  const interiors = campaign.filter(path => path.startsWith('assets/story/covenant-pass18/'));
  assert.deepEqual(interiors, expected.map(id => 'assets/story/covenant-pass18/' + id + '.png'));
  for (const room of expected) {
    const entry = INTERIORS[room];
    const path = 'assets/story/covenant-pass18/' + room + '.png';
    assert.equal(entry.path, '/' + path, room);
    assert.equal(entry.room, room);
    assert.equal(entry.sha256, sha(read(path)), room);
  }
});

test('PASS18 rejects a PNG replacement and a stray file in a new campaign folder', async context => {
  const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { PUBLIC_CAMPAIGN_ART_PASS18: files, CAMPAIGN_ART_FOLDERS_PASS18: folders,
    verifyPublicCampaignArtPass18: verify } = await import('./public-campaign-art-pass18.mjs');
  const root = await mkdtemp(resolve(tmpdir(), 'tantalus-pass18-'));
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

test('PASS18 preserves every signature in the two earlier Nacre scenes, including the shared save layer', () => {
  const source = read('docs/development/FRONTS_PASS17_20261214.json');
  assert.equal(sha(source), 'c6d2f01f1865b4c44661aafa85b59bbf6bf8e10e0f5eb65a1cac9edb97ba76da');
  const receipt = JSON.parse(source);
  assert.equal(Object.keys(receipt.sha256).length, 11);
  for (const [path, original] of Object.entries(receipt.sha256)) {
    const bytes = read(path);
    const changed = Object.hasOwn(receipts, path);
    if (changed) assert.equal(receipts[path].previousSha256, original, path);
    assert.equal(sha(bytes), audit.reviewedPostPasse12Tail20261205(path, original), path);
    assert.equal(sha(sha(bytes) === original ? bytes : inverse(path, bytes, original)), original, path);
  }
});

test('PASS18 keeps new River and Sea sprites available without admitting alternate filenames', () => {
  const media = [
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-run1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-run2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-run3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/anne-run4-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-run1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-run2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-run3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-run4-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-run1-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-run2-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-run3-right.png',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/newt-late-run4-right.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-filter.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-medical-rising.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-medical-seated.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-medkit.png',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-tracker.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/audio-chair.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/audio-crawler.png',
    'dlc/sea-of-sorrows-visual/sprites/decor/audio-hood.png',
    'dlc/sea-of-sorrows-visual/sprites/parasites/normal-inhale.png',
    'dlc/sea-of-sorrows-visual/sprites/parasites/royal-inhale.png',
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

test('PASS18 exposes Earth gestures only through the public runtime and preserves the exact source media', () => {
  const files = [
    'assets/raster-v12/wendy-crouch-left.png',
    'assets/raster-v12/wendy-crouch-right.png',
    'assets/raster-v12/sylvia-gesture-left.png',
    'assets/raster-v12/sylvia-gesture-right.png',
    'assets/raster-v12/arthur-gesture-left.png',
    'assets/raster-v12/arthur-gesture-right.png',
    'assets/raster-v12/curly-neverland-gesture-left.png',
    'assets/raster-v12/curly-neverland-gesture-right.png',
    'assets/raster-v12/boy-gesture-left.png',
    'assets/raster-v12/boy-gesture-right.png',
    'src/alien-earth-gestures-pass18.js',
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

test('PASS18 preserves each archived Earth entry or its declared derivative', async () => {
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
