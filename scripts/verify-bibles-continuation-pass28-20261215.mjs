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
const name = 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass27-20261215.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass28-20261215.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS28_20261215.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS28_20261215.xlsx';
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

test('PASS28 preserves the published PASS27 sources, 63 successor tables, 40 inverse blocks and twenty prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS28_BASELINE_20261215, 'e276bc6abd28a598b2f005a534ed986200bf7e91');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  assert.equal(sha(prior), '21680be28fca76d8433f309129c57600c00387ac848b61d5dd560c99e564bc25');
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '32e2701f2e374becbf6054cfd304acb3c895d5d5adb5f7f632673a74bd5e7044');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  assert.equal(sha(publishedRecovery), '763fbcd005f4a2527ae34fd2ce9007825d3b34c8ffc3fd71b94887b02f77e7d1');
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 40);
  assert.equal(sha(oldRecovery), 'f7f8490f73c61d75196036313ea2e75c711e49a4ad71cca26bcec1a0ba2d57ae');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 63);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '5432aa940a70979d3fb1226bae06849bdc59a4890d110595f4a6d5d61011acd7');
  assert.equal(audit.BIBLES_CONTINUATION_PASS27_BASELINE_20261215, 'f00403fbb2a1fa42fbca68bd60bc02da033062d9');
  assert.equal(Object.keys(previous).length, 47);
  assert.equal(sha(JSON.stringify(previous)), '6b1355fc71ae5e9429793ab30a9f49e2ec9fcca07e386ccd97dd8dd86ddf9b71');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '477e4bae087c0163882c959964df80c03420490068fe9dec244bed449fae5168'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '05224b9487d9a28b08664d6223e118ce185ab1caf319c1efcab9656b5e386120'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '4c3c8856629a5b6459483035ad4c5a91e73b4756743bb445e576c46b82086ccb'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', '242b44ff24e910ce38ee47d092502b5ac7f0688fa71f579ef15f31adf95ec904'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', 'b9c2a00bfa4504fa1960e0534c4d1928672a3a646d217bf7bd5a241211d3b09c'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', '2400b365b00132cc8b9899b709c6bfe251a6b49fa7690bbc3bcd289a101db2a8'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', '589d331b8086d29e4a5ada2ec3cd0347a0fce8f6aa02e7f56cbb4bc1d3ac36dd'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', '495554cbd75d7611929db207ee88cb036fe8e6b4c60d7fffadd081b4fdc50489'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', '9c843f1361166c096a98dff18b6f02f0ba1647f9ac122b417c2ca3647d154c9d'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', '91ff7b81a20cb9ca73c1768d4ec800f821f5f4a2ffbf937a080b2e086b84b982'],
    ['scripts/verify-bibles-continuation-pass18-20261214.mjs', '9dc4b7628448c83b0d8fe441b8e2dd7b2a0a74de25f0317388f33f5cb6e17e58'],
    ['scripts/verify-bibles-continuation-pass19-20261214.mjs', '8c8f148cc9426c377cb26f48fd83462e5a161e679acf7c2b2c33c87c0eb4a8e0'],
    ['scripts/verify-bibles-continuation-pass20-20261214.mjs', '5e0317a5f3ad53d1160507007815f9b7211a7b2e2d2dbed2a214027435d9f36e'],
    ['scripts/verify-bibles-continuation-pass21-20261214.mjs', '72f5e08c5907ddcdae1716ba96cffdb7133f7ca2d762b2cd7ea1f13b561e9704'],
    ['scripts/verify-bibles-continuation-pass22-20261214.mjs', 'cff0f1235fbe7500f7164f11b6c7003ba29f09597c29c72e429b2194312957b9'],
    ['scripts/verify-bibles-continuation-pass23-20261214.mjs', 'dc9fbd0cb7492707c08799eb3b97546a69f57b2b899307dd404dbfa21670bcaa'],
    ['scripts/verify-bibles-continuation-pass24-20261214.mjs', '62557a4b8ebebdc9599a0c7a66b3f5347addc8687596994f8a99c375df217e10'],
    ['scripts/verify-bibles-continuation-pass25-20261215.mjs', '315f97618ced0fcc4b36a1f5c29fb607bd30bd1c93515f5a4fdaac84e5feddad'],
    ['scripts/verify-bibles-continuation-pass26-20261215.mjs', 'b8ef24a1ad591b6542235434104865ba9ed9a44138f96bd25107b86b24ddc624'],
    [priorTest, 'a09f2f0d62bbbf3e6d89bced6814e447ba49926b12c277f655af3e58fff33078'],
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS28 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 45);
  assert.equal(sha(JSON.stringify(receipts)), '5163c0c497732943422300121ad4551c9e205a268eb620737b21b304b7b23d88');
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
    const endpoint = previous[path];
    if (endpoint) assert.equal(previousSha256, endpoint.currentSha256, path);
    const bytes = read(path);
    assert.equal(sha(bytes), latest(path, currentSha256), path);
    const published = laterNames.some(link => Object.hasOwn(audit[link], path)) ? inverse(path, bytes, currentSha256) : bytes;
    assert.equal(sha(published), currentSha256, path);
    assert.equal(sha(inverse(path, bytes, previousSha256)), previousSha256, path);
    const forged = Buffer.concat([bytes, Buffer.from('\n')]);
    assert.throws(() => inverse(path, forged, previousSha256), /Unreviewed post-passe-12 bytes/);
  }
  assert.deepEqual(audit.verifyBiblesContinuationPass28_20261215(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass28_20261215(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 28 source bytes/);
});

test('PASS28 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass28Digest20261215;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-27-to-bibles-pass-28/);
    }
    const starts = [previousSha256, currentSha256];
    if (previous[path]) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-27-to-bibles-pass-28/);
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

test('PASS28 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_24.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_24.json',
    'scripts/completion-pass28.mjs',
    'scripts/qa-mer-brood-pass28.py',
    'scripts/qa-mer-decker-pass28.py',
    'scripts/qa-mer-feedback-pass28.py',
    'scripts/qa-mer-galerie-pass28.py',
    'scripts/verify-completion-pass28.mjs',
    'scripts/verify-mer-brood-pass28.mjs',
    'scripts/verify-mer-decker-pass28.mjs',
    'scripts/verify-mer-edition-pass28-20261215.mjs',
    'scripts/verify-mer-feedback-pass28.mjs',
    'scripts/verify-mer-galerie-pass28.mjs',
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

test('PASS28 includes historical dashboards, crew, campaign walks, music and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261215:pass28'];
  assert.ok(command.startsWith('node --test '));
  const packagePath = 'package.json';
  const published = inverse(packagePath, read(packagePath), receipts[packagePath].currentSha256);
  assert.equal(sha(published), receipts[packagePath].currentSha256);
  assert.equal(JSON.parse(published).scripts['stats:bibles'], 'node scripts/completion-pass28.mjs');
  assert.equal(scripts['stats:bibles:pass28'], 'node scripts/completion-pass28.mjs');
  assert.equal(scripts['stats:bibles:pass27'], 'node scripts/completion-pass27.mjs');
  assert.equal(scripts['stats:bibles:pass26'], 'node scripts/completion-pass26.mjs');
  assert.equal(scripts['stats:bibles:pass25'], 'node scripts/completion-pass25.mjs');
  assert.equal(scripts['stats:bibles:pass24'], 'node scripts/completion-pass24.mjs');
  assert.equal(scripts['stats:bibles:pass19'], 'node scripts/completion-pass19.mjs');
  assert.equal(scripts['stats:bibles:pass20'], 'node scripts/completion-pass20.mjs');
  assert.equal(scripts['stats:bibles:pass21'], 'node scripts/completion-pass21.mjs');
  assert.equal(scripts['stats:bibles:pass22'], 'node scripts/completion-pass22.mjs');
  assert.equal(scripts['stats:bibles:pass23'], 'node scripts/completion-pass23.mjs');
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  const expected = [
    'scripts/verify-bibles-continuation-pass28-20261215.mjs',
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
    'scripts/verify-completion-pass22.mjs',
    'scripts/verify-audio-lifecycle-v162.mjs',
    'scripts/verify-mer-portrait-pass22-20261214.mjs',
    'scripts/verify-completion-pass23.mjs',
    'scripts/verify-mer-effects-pass23-20261214.mjs',
    'scripts/verify-mer-edition-pass23-20261214.mjs',
    'scripts/verify-mer-personnel-pass23-20261214.mjs',
    'scripts/verify-completion-pass24.mjs',
    'scripts/verify-mer-edition-pass24-20261214.mjs',
    'scripts/verify-mer-rack-pass24.mjs',
    'scripts/verify-mer-audio-note-pass24.mjs',
    'scripts/verify-mer-cadence-pass24.mjs',
    'scripts/verify-mer-gallery-pass24.mjs',
    'scripts/verify-completion-pass25.mjs',
    'scripts/verify-river-props-pass25.mjs',
    'scripts/verify-player-ensembles-pass25.mjs',
    'scripts/verify-completion-pass26.mjs',
    'scripts/verify-mer-edition-pass26-20261215.mjs',
    'scripts/verify-mer-chantier-pass26.mjs',
    'scripts/verify-mer-feedback-pass26.mjs',
    'scripts/verify-mer-galerie-pass26.mjs',
    'scripts/verify-mer-sources-pass26.mjs',
    'scripts/verify-completion-pass27.mjs',
    'scripts/verify-mer-edition-pass27-20261215.mjs',
    'scripts/verify-mer-creatures-pass27.mjs',
    'scripts/verify-mer-motion-pass27.mjs',
    'scripts/verify-mer-galerie-pass27.mjs',
    'scripts/verify-completion-pass28.mjs',
    'scripts/verify-mer-edition-pass28-20261215.mjs',
    'scripts/verify-mer-brood-pass28.mjs',
    'scripts/verify-mer-decker-pass28.mjs',
    'scripts/verify-mer-galerie-pass28.mjs',
    'scripts/verify-mer-feedback-pass28.mjs',
    'scripts/verify-xeno-trials-capture-v163.mjs',
    'modules/alien-earth/v12/tests/*.test.mjs',
  ];
  assert.deepEqual(members, expected);
  assert.equal(new Set(members).size, members.length);
  for (const testFile of members) {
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

test('PASS28 restores the published PASS19 to PASS27 dashboards from their historical sources', async () => {
  const versions = [
    ['19', '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e'],
    ['20', 'f908ddc9d8ef16d38deb3b60ba7121f239d57a1c42360371a64ff4ddd7d4b65f'],
    ['21', '9e43536db179b3e889531548aa4d693becd3ba1cb775d0b2ffd86f3572cf3a4c'],
    ['22', '8e957b95eaa336288b39c179b4ac602bc78f47ffa8a01f2febbd8904b9b90413'],
    ['23', '70461369d9fc814e9c23745d1095e26ef3933bf0d084300b9fcbc1baa5741bc9'],
    ['24', '2bb4625be06f3ca34d5d6f95be5e08876ceab974b25ef4272858879c78cd4f06'],
    ['25', '6101b51c7aac3d4a88f08042fa702afc5860729946ff67dac171e38a8245e84d'],
    ['26', 'a3ad93a72d5502e7a9e267958a0d949118b074d3feac4f8b1f3b5c10cc04f059'],
    ['27', '4badb8a29a3ec3de5961d3364177b5f70fbb0d6afb9b713158dd1e2ce620bc5a']
  ];
  for (const [version, digest] of versions) {
    const date = Number(version) >= 25 ? '20261215' : '20261214';
    const source = read('docs/development/BIBLES_CONTINUATION_PASS' + version + '_' + date + '.json');
    assert.equal(sha(source), digest);
    const expected = JSON.parse(source).completion;
    assert.equal(expected.rows.length, 29);
    const { completion } = await import('./completion-pass' + version + '.mjs');
    assert.deepEqual(completion(), expected);
  }
});

test('PASS28 pins new source files separately from successors of existing files', () => {
  const additions = {
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-interact-lift.png': '40ff7b208499e8226b98af8cdf55817f363fc57e99d9cd718d003b61967a1ebd',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-interact-reach.png': '933b304e5cddcd4b0edddec2c2deafd19083aea76361a6d98b5a15486989a5fd',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-run-a.png': '518ee12fbdc68ae36a5b23b2ca164b6e8a2f4d7622b185fbdc351ee82eae0285',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-run-b.png': '47728715db2a5f7904b45458ce6522c21a4748ae4c3e82087141d6b00caafb87',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-run-pass-a.png': '4b8ac0cd84cd836216591a1974f4b97492205c4fb983b9e2c56ce46add55447d',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-run-pass-b.png': '6971405f0309cd7fb62a66733ed4f500667126b4ea79c5a3fdd479f08939c637',
    'dlc/sea-of-sorrows-visual/sprites/organic/egg-open.png': '2a073b4b76f5a63ba1a77c532defacdc7de46dcbd61e4d21c3d2d883f526ba96',
    'dlc/sea-of-sorrows-visual/sprites/organic/egg-opening.png': 'd735cd03c6f25c803d835c3b415b8b9bc5e9525e7b364c0e1afd18fb0206bcee',
    'dlc/sea-of-sorrows-visual/sprites/organic/egg-tense.png': '731d64cb7e11eebc479380989239a6b5dde4647e85dd9b2bb9feecbc972a083d',
    'dlc/sea-of-sorrows-visual/src/brood-feedback.js': '010498167fe6c7ab43cd1b69e7a19d8b512e19a498ee6949c6a6b6c93c88e302',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_24.json': '2232abc216ceb3f20441c14aa5bab046fc407c870ae6fd0c4aad8e5a169f28db',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_24.json': 'c271576c7487542c4bd44bbe366e67f7c3c471d489cd4b59cd0e8b90da6bf48c',
    'scripts/completion-pass28.mjs': '334f534a3cc92f4a5a7383f1567c482c019274e4e80f01f81c41a6c6bba2bd9a',
    'scripts/qa-mer-brood-pass28.py': 'bdc49a1c68605e4cb3d2206beee5237fd405f926c24f69814f4f33373738fc69',
    'scripts/qa-mer-decker-pass28.py': 'c2272a4f37340c60317828fa4d2a516b579308fce350bf2609c87eba8715a08b',
    'scripts/qa-mer-feedback-pass28.py': '1df58e5675812ab72caf3c002d654717345ec9ffedab8469bd9701824bd861f8',
    'scripts/qa-mer-galerie-pass28.py': 'f245b9a98d9a7ab24f6dc28973e562b20bd11247c258921e8d8131c17341b40f',
    'scripts/verify-completion-pass28.mjs': 'fede445c11694e73265a66df0ba87d6ad19fe48f5025cacb191ca9892dd7b60c',
    'scripts/verify-mer-brood-pass28.mjs': 'dd5cecf75b80812baf2942e21c6fb8f2dbf34508c6140556ada4d89c49417439',
    'scripts/verify-mer-decker-pass28.mjs': 'f48c468b9cbaed776327cb20404913bcd9d4a412507daee4a9f4e2f239fcf5af',
    'scripts/verify-mer-edition-pass28-20261215.mjs': '845c1d9222c13b2571329fac3cc1a2b7e73eec8475c39281165cbc5a05038048',
    'scripts/verify-mer-feedback-pass28.mjs': 'd6c626269128d95fcba13101c84caa72c2545a03a68fc7e222595a475c2a7838',
    'scripts/verify-mer-galerie-pass28.mjs': 'f3a3bfd73c6dc2d12d5c58b6fef0ceb9e0f04a34f4e71e468b2cea0f36b8a0b7',
  };
  assert.ok(Object.keys(additions).length > 0);
  for (const [path, digest] of Object.entries(additions)) {
    assert.ok(!Object.hasOwn(receipts, path), path);
    assert.equal(sha(read(path)), audit.reviewedPostPasse12Tail20261205(path, digest), path);
  }
});

test('PASS28 reproduces all twenty-seven published dashboard exports without rewriting the archives', async () => {
  const { execFileSync } = await import('node:child_process');
  const { fileURLToPath } = await import('node:url');
  const snapshots = [
    ['19',
      '27779214a4c56b87ad098307935f6d76fcf3c2b18894cf3ffafd83c951fed409',
      'f68d4a27e6fcb160a7d683c635a71f57eac54c4f2dbde19f6cbaa1f069d5428b',
      '849c6eaf9a2245b63fd3028967f18812b7565f58372122447f88069441fa9619'],
    ['20',
      '74b7148a90b7e166c7ebc7a2063929c1c25d01d2c79852999aa29db74f70d65c',
      '3fc1d9fdd6634ff935f0ed950673f01a1be9a5d458be36883ad033ed467e6a38',
      'e44937598bef043ef801ed232d23183da20416384a0b2d5c8aa2c7b1109c273f'],
    ['21',
      '5b88af42f23dabe5846d9819588ab15ac17194d9a809f9a2eb493b7c9e3d5c3f',
      'a923e0d206fd388a0834872e2e6c108f3041e63175d238068c0dac256f6b6a44',
      '769d8d168a15b20c8513553d5ab7f1d12c17393b40d960dfe91590c932702f06'],
    ['22',
      'fd56c3cee398aa7d19e7103b1adfdce6883efad47bf3a3adb70ef6e3367e8f82',
      'b70ddfd714393a93154048567b61a75655d2f45448980bc37edade0140afab21',
      '98dd277aa1fca1c3777c0122ecdc405673eea10949573d2d43af277989f0508c'],
    ['23',
      '53cc1bc4b2c67dc0a4eef66795ff6ed60b0a8882ad953460ba0c02ac10f5dedb',
      'b0520b4212be6f2107b79828273cea3bd9e7f6de35ba35c65438510721db399e',
      '52bc79768528f998f595ca31af8f75dfa78ded37b14551c4fabdff7a6e65297b'],
    ['24',
      '940b425d59cf6a1c912e2e374cc9ed1faa06802db82d2e0738f0b858e02e50f6',
      '62a0915d92ac43bac42fc95518c428bcaf3a586f1ba237ffd147e1c8a5ab9cab',
      '05894727cbcd0642d698da615533777eebc5827e204ca790c48a5a10c46c2ba3'],
    ['25',
      '52e3187e4e4822aeb9dafc8ac8749581c9485686eb03ee9a16e2c79cd1562703',
      'f6f8de82d1a42878651f12f2d923a8c3a5ced66a72322f2e8772f6220fef59ae',
      '0efa803c2fc5af8c1f2c11d0f3d75d51e469b838ed45a410c34efb0d7d17b970'],
    ['26',
      '0d0a0f6269365f66918f1713128047ffce9c35f19b1a412fedb3ee4186da6ffc',
      '8752b8575705ddc37d98d6d83b83f7cd92515118d2d4e89586811085cf37669b',
      '10889c79f48a1b7623f2f269e0d6142008e628386f28dd1f47297c2080931ada'],
    ['27',
      '01b0c327f4dce0ccb37fe7b2a2bdf71ff90da96e8986de7393af9b768aa7d576',
      'd5be70d22a499d71ae6aca5003824ebc20a8c65346c9e697426a32d277b65dc2',
      '08e5ca081c1573fd14bf8749204139b244c57a3470dd3b6ff6b2281e91eee24c'],
  ];
  const env = { ...process.env, NO_COLOR: '1' };
  delete env.FORCE_COLOR;
  for (const [version, text, html, json] of snapshots) {
    const script = fileURLToPath(new URL('./completion-pass' + version + '.mjs', import.meta.url));
    for (const [format, digest] of [['', text], ['--html', html], ['--json', json]]) {
      const bytes = execFileSync(process.execPath, format ? [script, format] : [script], { env });
      assert.equal(sha(bytes), digest, 'PASS' + version + ' ' + (format || 'text'));
    }
  }
});

test('PASS28 restores the published Sea ledger and traces each change to its previous evidence', () => {
  const path = 'docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json';
  const original = '038d44d52022f9701cec4c383b88dbbcb9ea50ddc81e3da817d8cf4dc883915e';
  assert.equal(receipts[path].previousSha256, original);
  const bytes = read(path);
  const earlier = JSON.parse(inverse(path, bytes, original));
  const current = JSON.parse(latest(path, receipts[path].currentSha256) === receipts[path].currentSha256
    ? bytes : inverse(path, bytes, receipts[path].currentSha256));
  const [archive, ...history] = current.editionHistory;
  assert.equal(archive.version, '0.10.23');
  assert.equal(archive.publishedCommit, audit.BIBLES_CONTINUATION_PASS28_BASELINE_20261215);
  for (const key of ['currentWorkLedger', 'currentEdition', 'currentEditionAssetIndex',
    'currentSourceReview', 'verificationForThisDocument']) {
    assert.deepEqual(archive[key], earlier[key], key);
  }
  assert.deepEqual(history, earlier.editionHistory);
  const old = earlier.currentWorkLedger.items;
  const updated = current.currentWorkLedger.items;
  assert.equal(old.length, 576);
  assert.deepEqual(updated.map(item => item.id), old.map(item => item.id));
  const resolved = 'resolved-for-declared-scope';
  const pending = old.filter(row => row.status !== resolved);
  assert.equal(pending.length, 35);
  const resolvedNow = [], stillPartial = [];
  assert.equal(current.currentEdition.version, '0.10.24');
  for (const [index, row] of updated.entries()) {
    const prior = old[index];
    if (row.evidenceVersion !== current.currentEdition.version) {
      assert.deepEqual(row, prior, row.id);
      continue;
    }
    assert.equal(row.entryId, prior.entryId, row.id);
    assert.notEqual(prior.status, resolved, row.id);
    const { evidenceHistory = [], ...last } = prior;
    assert.deepEqual(row.evidenceHistory, [...evidenceHistory, last], row.id);
    if (row.id === 'MER-PERS-decker-W02') {
      assert.equal(prior.status, 'partially-implemented');
      assert.equal(row.status, prior.status);
      assert.notEqual(row.note, prior.note);
      stillPartial.push(row.id);
    } else {
      assert.equal(prior.status, 'open', row.id);
      assert.equal(row.status, resolved, row.id);
      resolvedNow.push(row.id);
    }
  }
  assert.deepEqual(resolvedNow, ['MER-PERS-egg-W02']);
  assert.deepEqual(stillPartial, ['MER-PERS-decker-W02']);
  assert.equal(updated.filter(row => row.status !== resolved).length, pending.length - resolvedNow.length);
  assert.equal(current.currentEdition.canonicalOneToOneCertified, false);
});

test('PASS28 reconciles Sea image paths and hashes against the preceding manifest and the generation record', () => {
  const spritePath = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
  const published = '60a54b9cc4de34195207a1f56d8a90f435cfae3fcab4ac2a2f79c07f68c475ee';
  assert.equal(receipts[spritePath].previousSha256, published);
  const bytes = read(spritePath);
  const old = JSON.parse(inverse(spritePath, bytes, published)).assets;
  const catalog = JSON.parse(latest(spritePath, receipts[spritePath].currentSha256) === receipts[spritePath].currentSha256
    ? bytes : inverse(spritePath, bytes, receipts[spritePath].currentSha256)).assets;
  const generation = JSON.parse(read('docs/mer-des-chagrins-20261126/GENERATION_0_10_24.json'));
  assert.equal(generation.parentCommit, audit.BIBLES_CONTINUATION_PASS28_BASELINE_20261215);
  assert.equal(generation.canonicalOneToOneCertified, false);
  assert.equal(generation.pixelEditing, false);
  assert.equal(old.length, 287);
  assert.equal(generation.assets.length, 9);
  assert.equal(catalog.length, old.length + generation.assets.length);
  const current = new Map(catalog.map(asset => [asset.path, asset]));
  assert.equal(current.size, catalog.length);
  const seen = new Set(old.map(asset => asset.sha256));
  const references = new Map(old.map(asset => [asset.path, asset.sha256]));
  assert.equal(references.size, old.length);
  assert.equal(seen.size, old.length);
  for (const asset of old) {
    const row = current.get(asset.path);
    for (const key of ['id', 'sha256', 'sizeBytes', 'width', 'height', 'gitBlobSha']) {
      assert.equal(row[key], asset[key], asset.path + ' ' + key);
    }
    current.delete(asset.path);
  }
  const sources = new Map([
    ['organic/egg', ['tense', 'opening', 'open'].map(pose => 'organic/egg-' + pose)],
    ['characters/decker-walk-a', ['a', 'pass-a', 'pass-b'].map(pose => 'characters/decker-run-' + pose)],
    ['characters/decker-walk-b', ['characters/decker-run-b']],
    ['characters/decker', ['lift', 'reach'].map(pose => 'characters/decker-interact-' + pose)]
  ].flatMap(([source, ids]) => ids.map(id => [id, 'dlc/sea-of-sorrows-visual/sprites/' + source + '.png'])));
  const checked = new Set();
  for (const asset of generation.assets) {
    const { id, path, sha256, sizeBytes, width, height, referenceSourcePath, referenceSha256 } = asset;
    assert.equal(sources.get(id), referenceSourcePath, id);
    assert.ok(sources.delete(id), id);
    assert.ok(references.has(referenceSourcePath), referenceSourcePath);
    assert.equal(references.get(referenceSourcePath), referenceSha256, path);
    if (!checked.has(referenceSourcePath)) {
      assert.equal(sha(read(referenceSourcePath)), referenceSha256, referenceSourcePath);
      checked.add(referenceSourcePath);
    }
    assert.equal(asset.originalBytesPreserved, true, path);
    assert.equal(asset.mode, 'RGBA', path);
    const row = current.get(path);
    assert.equal(row.id, id, path);
    assert.equal(row.sha256, sha256, path);
    const png = read(path);
    assert.equal(sha(png), sha256, path);
    assert.equal(seen.has(sha256), false, path);
    seen.add(sha256);
    assert.equal(png.byteLength, sizeBytes, path);
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[25]], [width, height, 6], path);
    for (const built of [true, false]) {
      assert.equal(admit(path, { built }), true, path);
      assert.equal(admit(path, { directory: true, built }), false, path);
      assert.equal(admit(path.replace(/\.png$/, '-copy.png'), { built }), false, path);
    }
    current.delete(path);
  }
  assert.equal(current.size, 0);
  assert.equal(sources.size, 0);
  assert.equal(checked.size, 4);
});

test('PASS28 preserves the public boundary of all 308 previous Sea runtime entries', () => {
  const root = 'dlc/sea-of-sorrows-visual/';
  const manifest = root + 'RUNTIME_MANIFEST.json';
  const original = 'ad1013e2a39c0443c4e5bfdddc6b66a058d17e37dbaf7231273f82373ebb8ee4';
  assert.equal(receipts[manifest].previousSha256, original);
  const bytes = read(manifest);
  const before = JSON.parse(inverse(manifest, bytes, original));
  const after = JSON.parse(latest(manifest, receipts[manifest].currentSha256) === receipts[manifest].currentSha256
    ? bytes : inverse(manifest, bytes, receipts[manifest].currentSha256));
  assert.equal(before.revision, '0.10.23');
  assert.equal(after.revision, '0.10.24');
  assert.equal(after.originalRuntimeTree, before.originalRuntimeTree);
  const items = new Map(after.files.map(item => [item.path, item]));
  assert.equal(items.size, after.files.length);
  assert.equal(before.files.length, 308);
  for (const { path, public: shipped, sha256 } of before.files) {
    const entry = items.get(path);
    assert.equal(entry.public, shipped, path);
    assert.equal(admit(path, { built: true }), shipped, path);
    const change = receipts[path];
    if (change) {
      assert.equal(change.previousSha256, sha256, path);
      assert.equal(change.currentSha256, entry.sha256, path);
    } else {
      assert.equal(sha256, entry.sha256, path);
    }
    items.delete(path);
  }
  const generation = JSON.parse(read('docs/mer-des-chagrins-20261126/GENERATION_0_10_24.json'));
  const [unused] = generation.supersededCandidates;
  assert.equal(generation.supersededCandidates.length, 1);
  assert.equal(unused.id, 'characters/decker-run-b');
  assert.equal(unused.admitted, false);
  assert.equal(unused.sha256, '3e577823b623dfe3e765ff0564ab9048e81db8e681e045844f2bc6b58a3339fd');
  assert.ok(!after.files.some(entry => entry.sha256 === unused.sha256));
  assert.equal(generation.admittedPngs, generation.assets.length);
  assert.equal(generation.successfulImageCalls, generation.admittedPngs + generation.supersededCandidates.length);
  const feedback = root + 'src/brood-feedback.js';
  assert.deepEqual([...items.keys()].sort(), [feedback, ...generation.assets.map(item => item.path)].sort());
  for (const [path, entry] of items) {
    const source = read(path);
    const data = latest(path, entry.sha256) === entry.sha256 ? source : inverse(path, source, entry.sha256);
    assert.equal(entry.public, true, path);
    assert.equal(entry.sizeBytes, data.length, path);
    assert.equal(entry.sha256, sha(data), path);
    for (const built of [true, false]) assert.equal(admit(path, { built }), true, path);
  }
  assert.equal(admit(root + 'src/brood-feedback-copy.js', { built: true }), false);
});
