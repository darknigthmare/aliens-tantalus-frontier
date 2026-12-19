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
const name = 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass26-20261215.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass27-20261215.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS27_20261215.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS27_20261215.xlsx';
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

test('PASS27 preserves the published PASS26 sources, 62 successor tables, 39 inverse blocks and nineteen prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS27_BASELINE_20261215, 'f00403fbb2a1fa42fbca68bd60bc02da033062d9');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  assert.equal(sha(prior), '32e2701f2e374becbf6054cfd304acb3c895d5d5adb5f7f632673a74bd5e7044');
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '72c40d8a16508be41a5e20a9c44d639cc80a56b53b543dd14bc4e5bd70bf4a8f');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  assert.equal(sha(publishedRecovery), 'f7f8490f73c61d75196036313ea2e75c711e49a4ad71cca26bcec1a0ba2d57ae');
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 39);
  assert.equal(sha(oldRecovery), '247cfbe3965d48c0b434b5131f35cddc4ac45843d9621aabc2132eab453e9963');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 62);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    'b4a1b51b82fb7586acdd95da26e5a97f4828b1c28c891c440321c2924794870e');
  assert.equal(audit.BIBLES_CONTINUATION_PASS26_BASELINE_20261215, '0d37f37fe72997dc2fb9bad21cce218146956715');
  assert.equal(Object.keys(previous).length, 42);
  assert.equal(sha(JSON.stringify(previous)), 'b754e45626856d2f6d5974d9764ab9b785a76a3a137183f09622cf206c429a89');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '20e1c73b4fc1c4dd293279ee656b4e02c61f9691df91a158b8f53e069da9f968'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '35a5eb3b54c62d7c374101f22767b731fbd196a708da804aed95cba905f2dc0d'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '0bddf33e97c9a0cc00a0340e977821ea5169994f1229f07884b6398c08cac050'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', 'fa1fa5e289ba7145b4bddd3f3e94a0d104f611375f02cbaea1aa728c265518e1'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '52619e5e9810ceb94ff236cc73f86b0c53047d529178516bd68819f21967213b'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', 'd335373d65998facc98eb8a371c2db1d7ee498564faf81a1b539d92bca4c81ad'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', 'a2bb52aecb92ab77160522f07f5fb859c69b7ba63ff9a121cc025a9dabed336f'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', 'd49c6d1a3c7a52a7babbd3acfbcfbc7916cad2dc38a5d9c0e954b5e7e0a899e0'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', 'ba90c8b8ef789a92ce512eb6d9610baea01951a5766652202a9c90d85884de2f'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', '86b4c70d19c3dca09ec31d4307f623d8f561d678a1e7ae598e707c71f7f688d4'],
    ['scripts/verify-bibles-continuation-pass18-20261214.mjs', 'e9b1cf513398ab174a31222ce36213140948648b6a2de84bf60f4aa93a985aed'],
    ['scripts/verify-bibles-continuation-pass19-20261214.mjs', 'aafb7b3fcd181cbb2bcaf8ad844111881a59dec3ec4f95b84f00d31d9ea83db9'],
    ['scripts/verify-bibles-continuation-pass20-20261214.mjs', '65e446faeec96d8498c48cd2306aedc9ef9ee32bac943cc475157cd522520561'],
    ['scripts/verify-bibles-continuation-pass21-20261214.mjs', 'e306efc7af5ac8724d3460cf884ece91fb64bb86b284518f37ea7b98fec4ba4f'],
    ['scripts/verify-bibles-continuation-pass22-20261214.mjs', 'a121934eb84b376e15379f5d4fa50dd3aaede99dc17f3014419383cee33f5e55'],
    ['scripts/verify-bibles-continuation-pass23-20261214.mjs', '4111aa32dc2308cdfa5efd42b7b948eee53f8d8edf8de0c40bf410f7ff1604b7'],
    ['scripts/verify-bibles-continuation-pass24-20261214.mjs', '04d1fd2a4d91a7e29c2dd113a762f9c83bec0f64553bc157a8dd70e008435b91'],
    ['scripts/verify-bibles-continuation-pass25-20261215.mjs', '5dfdc8790d364dde5c62b2693176998e053b9f5e162121c7d33775cd4766ebbd'],
    [priorTest, 'ffc373bb4c69652fd0c716b15d0b85d75af5a7880b14cbed889b793ed503e8b1'],
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS27 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 47);
  assert.equal(sha(JSON.stringify(receipts)), '6b1355fc71ae5e9429793ab30a9f49e2ec9fcca07e386ccd97dd8dd86ddf9b71');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass27_20261215(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass27_20261215(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 27 source bytes/);
});

test('PASS27 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass27Digest20261215;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-26-to-bibles-pass-27/);
    }
    const starts = [previousSha256, currentSha256];
    if (previous[path]) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-26-to-bibles-pass-27/);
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

test('PASS27 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_23.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_23.json',
    'scripts/completion-pass27.mjs',
    'scripts/mer-encounters-pass27.cjs',
    'scripts/qa-mer-creatures-pass27.py',
    'scripts/qa-mer-galerie-pass27.py',
    'scripts/qa-mer-motion-pass27.py',
    'scripts/verify-completion-pass27.mjs',
    'scripts/verify-mer-creatures-pass27.mjs',
    'scripts/verify-mer-edition-pass27-20261215.mjs',
    'scripts/verify-mer-galerie-pass27.mjs',
    'scripts/verify-mer-motion-pass27.mjs',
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

test('PASS27 includes historical dashboards, crew, campaign walks, music and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261215:pass27'];
  assert.ok(command.startsWith('node --test '));
  const packagePath = 'package.json';
  const published = inverse(packagePath, read(packagePath), receipts[packagePath].currentSha256);
  assert.equal(sha(published), receipts[packagePath].currentSha256);
  assert.equal(JSON.parse(published).scripts['stats:bibles'], 'node scripts/completion-pass27.mjs');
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
    'scripts/verify-bibles-continuation-pass27-20261215.mjs',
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

test('PASS27 restores the published PASS19 to PASS26 dashboards from their historical sources', async () => {
  const versions = [
    ['19', '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e'],
    ['20', 'f908ddc9d8ef16d38deb3b60ba7121f239d57a1c42360371a64ff4ddd7d4b65f'],
    ['21', '9e43536db179b3e889531548aa4d693becd3ba1cb775d0b2ffd86f3572cf3a4c'],
    ['22', '8e957b95eaa336288b39c179b4ac602bc78f47ffa8a01f2febbd8904b9b90413'],
    ['23', '70461369d9fc814e9c23745d1095e26ef3933bf0d084300b9fcbc1baa5741bc9'],
    ['24', '2bb4625be06f3ca34d5d6f95be5e08876ceab974b25ef4272858879c78cd4f06'],
    ['25', '6101b51c7aac3d4a88f08042fa702afc5860729946ff67dac171e38a8245e84d'],
    ['26', 'a3ad93a72d5502e7a9e267958a0d949118b074d3feac4f8b1f3b5c10cc04f059']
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

test('PASS27 pins new source files separately from successors of existing files', () => {
  const additions = {
    'dlc/sea-of-sorrows-visual/sprites/creatures/adult-fold.png': '259aa603f50c69b76d2cb76cbda6ee9d4026689c84ff7bb9a45e18ea8249bf07',
    'dlc/sea-of-sorrows-visual/sprites/creatures/adult-reach.png': '88d6b8c469bbbd6fcc08083d5ee42e7dd0864af3d66726957abbddf2d33cb6e8',
    'dlc/sea-of-sorrows-visual/sprites/creatures/adult-ready.png': '62d8f2a15830b762a3871fbc1e9b442c578e9d4bfa1ce1bad931d09c2641af88',
    'dlc/sea-of-sorrows-visual/sprites/creatures/adult-step-2.png': '1a20ac405a670299902673c29947b0ae4a6e23e80d275d919c32d969b670b278',
    'dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-fold.png': '76e1f80b9150e2288ca6fb535dafa76c098b48a58675ab811ff928758fc7b40e',
    'dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-reach.png': '5f044e0f6ede6c6393c81ddfd26aa786b663eb28108373eeda79f31e7390ee19',
    'dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-ready.png': '4da61d77ea32e7e39de11f794d81ce065ee817d2e343c220411bec8bb6323dc5',
    'dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-step-1.png': '7f0329545b46a6b45be2b0c64e3f29ab58093c3e98e2c70a7c0c8de8eea95cba',
    'dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-step-2.png': '1d1723773eb80e496bebc0f642a883d9ae3b1b336bd9c53570d2e6fb35b194c6',
    'dlc/sea-of-sorrows-visual/sprites/creatures/queen-fold.png': '7ed0990002e42d72172cd41618de16fa58c38929ddc205ae85e18da5e7968900',
    'dlc/sea-of-sorrows-visual/sprites/creatures/queen-reach.png': '63a6be37bc28004e531ec7768ce9fd252b9356609214a27d6343ac59f5df321e',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_23.json': 'b21fd270d1fd6533879286630655bdd2d2f160b589f8e42074f84fb00e5b9ba8',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_23.json': '022f52b56c61c8d3c94e59058f1dd7d4b73d4c7a75899dff1a7d167357ea3b11',
    'scripts/completion-pass27.mjs': '861aa5fe4d7ff379d99e57334e8b340434d8bc24c90ff69f20e00781e5938022',
    'scripts/mer-encounters-pass27.cjs': 'f60a4d4b1cb1e1b7df1476b20d9f6c97c08f5b47b3fdd03ef3de394c545a6fd9',
    'scripts/qa-mer-creatures-pass27.py': '49a4593211edf319cf1fcf70876645cb1aad5db5f65f0105d40a884ebf0da725',
    'scripts/qa-mer-galerie-pass27.py': 'ab6cadb648520eda5550aeebf28d029654203d4d8acf25ba89ebc4dd6257725f',
    'scripts/qa-mer-motion-pass27.py': 'ed15a79197ee77255d68118aef26078d4269966aa700f36b1c885de2cb89fb76',
    'scripts/verify-completion-pass27.mjs': 'e97d742383bb89f4bf5184aa923e1ddb8c619fe5a9262243485c3585d63252dd',
    'scripts/verify-mer-creatures-pass27.mjs': '2d2e8ea8d347b4f7df59de2c8b2791b511d25418a84d949b9431dede800efe7b',
    'scripts/verify-mer-edition-pass27-20261215.mjs': '5343a8ea3f85e0a3d139cfc94be4addc9c221a281e668533fad65f3cfa927f58',
    'scripts/verify-mer-galerie-pass27.mjs': 'fac4dc923db5c7aaa745d7721cbcbc42f979ec5e373a5b81ecf32934ff503331',
    'scripts/verify-mer-motion-pass27.mjs': 'e1ad5d4875a1d4b8f77cda31c1fd06c001f726f23b1043ca44e7a35b5a83b414',
  };
  assert.ok(Object.keys(additions).length > 0);
  for (const [path, digest] of Object.entries(additions)) {
    assert.ok(!Object.hasOwn(receipts, path), path);
    assert.equal(sha(read(path)), audit.reviewedPostPasse12Tail20261205(path, digest), path);
  }
});

test('PASS27 reproduces all twenty-four published dashboard exports without rewriting the archives', async () => {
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




test('PASS27 restores the published Sea ledger and traces each change to its previous evidence', () => {
  const path = 'docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json';
  const original = 'ec43c9ffb8c88df381728f679d0bcbabe47cc508f5d369372618bfa52437fdad';
  assert.equal(receipts[path].previousSha256, original);
  const bytes = read(path);
  const earlier = JSON.parse(inverse(path, bytes, original));
  const current = JSON.parse(latest(path, receipts[path].currentSha256) === receipts[path].currentSha256
    ? bytes : inverse(path, bytes, receipts[path].currentSha256));
  const [archive, ...history] = current.editionHistory;
  assert.equal(archive.version, '0.10.22');
  assert.equal(archive.publishedCommit, audit.BIBLES_CONTINUATION_PASS27_BASELINE_20261215);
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
  assert.equal(pending.length, 39);
  const resolvedNow = [];
  assert.equal(current.currentEdition.version, '0.10.23');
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
    assert.equal(row.status, resolved, row.id);
    resolvedNow.push(row.id);
  }
  assert.deepEqual(resolvedNow.sort(), [
    'MER-PERS-adult-W02', 'MER-PERS-captureAdult-W02', 'MER-PERS-facehugger-W01', 'MER-PERS-queen-W02'
  ]);
  assert.equal(updated.filter(row => row.status !== resolved).length, pending.length - resolvedNow.length);
  assert.equal(current.currentEdition.canonicalOneToOneCertified, false);
});

test('PASS27 reconciles Sea image paths and hashes against the preceding manifest and the generation record', () => {
  const spritePath = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
  const published = '99bae3ff0746ee83b367d6722e39d0d2d93637501585fd2e93531968f14801db';
  assert.equal(receipts[spritePath].previousSha256, published);
  const bytes = read(spritePath);
  const old = JSON.parse(inverse(spritePath, bytes, published)).assets;
  const catalog = JSON.parse(latest(spritePath, receipts[spritePath].currentSha256) === receipts[spritePath].currentSha256
    ? bytes : inverse(spritePath, bytes, receipts[spritePath].currentSha256)).assets;
  const generation = JSON.parse(read('docs/mer-des-chagrins-20261126/GENERATION_0_10_23.json'));
  assert.equal(generation.parentCommit, audit.BIBLES_CONTINUATION_PASS27_BASELINE_20261215);
  assert.equal(generation.canonicalOneToOneCertified, false);
  assert.equal(generation.pixelEditing, false);
  assert.equal(old.length, 276);
  assert.equal(generation.assets.length, 11);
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
  const checked = new Set();
  for (const asset of generation.assets) {
    const { id, path, sha256, sizeBytes, width, height, referenceSourcePath, referenceSha256 } = asset;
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
  assert.equal(checked.size, 4);
});
