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
const name = 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass24-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass25-20261215.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS25_20261215.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS25_20261215.xlsx';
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

test('PASS25 preserves the published PASS24 sources, 60 successor tables, 37 inverse blocks and seventeen prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS25_BASELINE_20261215, '6bf49e217a431994c44e5ae1771ba79a31555b0c');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  assert.equal(sha(prior), '6ccf61b61415355b4df083e63c09cb797291de42b951184f8eb2c60c48616879');
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '78b790e2c17b120756099ef80d95e2d75190254fd510d6e6c6f8b5c914e2424a');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  assert.equal(sha(publishedRecovery), 'a92e82c6f58816d7aa4f2f6b284fb7a34fe8ad628348cdf844ccd55864c367bf');
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 37);
  assert.equal(sha(oldRecovery), '17a234bfa991660ceade556d416345e38e0ce68822ca6323e5b64697abf54b4b');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 60);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '2b99d735318313c696ad6d129ebfe1e7a367b555572624f2a5e5708f09ee469c');
  assert.equal(audit.BIBLES_CONTINUATION_PASS24_BASELINE_20261214, '305503edb82039d5a943f4e13918205e30092c62');
  assert.equal(Object.keys(previous).length, 40);
  assert.equal(sha(JSON.stringify(previous)), '4ea351387335a4a0a8b75719400a224207b724fb51250059cf2c4d41398df02f');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '4b4779434954d9971455531ec85904bad08d0929c5cb8f696a9a36290ddba3a1'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '24a4017a96cdfcdf8154da4659d016ad75071f5fe682c29f9d98afc44fbcf82d'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '40e47661bd865846bc9fa5dd489510bf44bca5bd675c55459af4ad3a8d8ea7a8'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', 'b78cb0096cf56cf7ed371f6c58c68ce728d0144c51563b1436931cadad8076ba'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '2c728cbb2ff5a79e7e16155cf3f4268a5f36dee428f8478d756af50bc69e50b8'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', 'd5ecc1d36d2e66b9c8e2bdae8505af214af0888e8fa4139c5633388a932f8698'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', '36825fc22490d33b452cdd12279acfe94e246e7b179c6fbabd08793f0f605215'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', 'b72eb22df9d3954cc2a76a568aacd8f9988118d4db97105dca925ffa3cbe09b0'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', '6a310684f4a6e3fc0f8e8f0ae9f5f7d6e9b9c7fbbe214b13a798531f7344ab57'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', '455a08c84290a76c606481779fd01372eeb9d70e0961dd4aa586bbb1d50ee9f6'],
    ['scripts/verify-bibles-continuation-pass18-20261214.mjs', 'fa5188593d40dc1f2d336309a21f97d5ee0b63a4d8ba45d2816f9119d789f68d'],
    ['scripts/verify-bibles-continuation-pass19-20261214.mjs', 'ae94f784c7a826098286f887e9c4cc5035f2ffe8e5b2d07ee589527451ebb9e4'],
    ['scripts/verify-bibles-continuation-pass20-20261214.mjs', '070ddccd6170bd7b0468f381e6667fbaecb08bbe208f2c83681e1dae05530152'],
    ['scripts/verify-bibles-continuation-pass21-20261214.mjs', '6d8e50b0a9e31653effd5ff23e6b8d3340a93a9c20c9177da01bac940b1a63ef'],
    ['scripts/verify-bibles-continuation-pass22-20261214.mjs', 'd86ad962ccbc6565093f8777ef2319bb05e007ce8ff6cf969b244ba761043ec8'],
    ['scripts/verify-bibles-continuation-pass23-20261214.mjs', '3e2d174e90cc120790b914ca4352737fdedd5d9bca006ed5c3bab42300c55213'],
    [priorTest, '752f3ef96f0545c167c62b3cfee6141515c973b56a31bd6eda838ee1f3dd5b8a'],
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS25 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 51);
  assert.equal(sha(JSON.stringify(receipts)), 'da70285b9660eba0a89abc869598b6e175423c63a7d95181364e31c4bb57de06');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass25_20261215(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass25_20261215(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 25 source bytes/);
});

test('PASS25 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass25Digest20261215;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-24-to-bibles-pass-25/);
    }
    const starts = [previousSha256, currentSha256];
    if (previous[path]) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-24-to-bibles-pass-25/);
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

test('PASS25 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/PLAYER_ENSEMBLES_PASS25_20261215.json',
    'docs/development/RIVER_PROPS_PASS25_20261215.json',
    'scripts/completion-pass25.mjs',
    'scripts/qa-player-ensembles-pass25.py',
    'scripts/qa-river-props-pass25.py',
    'scripts/verify-completion-pass25.mjs',
    'scripts/verify-player-ensembles-pass25.mjs',
    'scripts/verify-river-props-pass25.mjs',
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

test('PASS25 includes historical dashboards, crew, campaign walks, music and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261215:pass25'];
  assert.ok(command.startsWith('node --test '));
  const packagePath = 'package.json';
  const published = inverse(packagePath, read(packagePath), receipts[packagePath].currentSha256);
  assert.equal(sha(published), receipts[packagePath].currentSha256);
  assert.equal(JSON.parse(published).scripts['stats:bibles'], 'node scripts/completion-pass25.mjs');
  assert.equal(scripts['stats:bibles:pass25'], 'node scripts/completion-pass25.mjs');
  assert.equal(scripts['stats:bibles:pass24'], 'node scripts/completion-pass24.mjs');
  assert.equal(scripts['stats:bibles:pass19'], 'node scripts/completion-pass19.mjs');
  assert.equal(scripts['stats:bibles:pass20'], 'node scripts/completion-pass20.mjs');
  assert.equal(scripts['stats:bibles:pass21'], 'node scripts/completion-pass21.mjs');
  assert.equal(scripts['stats:bibles:pass22'], 'node scripts/completion-pass22.mjs');
  assert.equal(scripts['stats:bibles:pass23'], 'node scripts/completion-pass23.mjs');
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass25-20261215.mjs',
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
    'scripts/verify-xeno-trials-capture-v163.mjs',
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

test('PASS25 restores the published PASS19 to PASS24 dashboards from their historical sources', async () => {
  const versions = [
    ['19', '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e'],
    ['20', 'f908ddc9d8ef16d38deb3b60ba7121f239d57a1c42360371a64ff4ddd7d4b65f'],
    ['21', '9e43536db179b3e889531548aa4d693becd3ba1cb775d0b2ffd86f3572cf3a4c'],
    ['22', '8e957b95eaa336288b39c179b4ac602bc78f47ffa8a01f2febbd8904b9b90413'],
    ['23', '70461369d9fc814e9c23745d1095e26ef3933bf0d084300b9fcbc1baa5741bc9'],
    ['24', '2bb4625be06f3ca34d5d6f95be5e08876ceab974b25ef4272858879c78cd4f06']
  ];
  for (const [version, digest] of versions) {
    const source = read('docs/development/BIBLES_CONTINUATION_PASS' + version + '_20261214.json');
    assert.equal(sha(source), digest);
    const expected = JSON.parse(source).completion;
    assert.equal(expected.rows.length, 29);
    const { completion } = await import('./completion-pass' + version + '.mjs');
    assert.deepEqual(completion(), expected);
  }
});

test('PASS25 pins new source files separately from successors of existing files', () => {
  const additions = {
    'dlc/fleuve-de-la-douleur/visual-v1/assets/prop-briefing-case.png': '43514e32524cc380b15b1d2020b2cc38adc5b0d44cc469592dc4dc000f275071',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/prop-briefing-shelf.png': '28fc411ec020f74183178fd9bc6a56c4e738fb8648bef47c61705b9e364f0bc2',
    'dlc/fleuve-de-la-douleur/visual-v1/assets/prop-storage-cabinet.png': '55998982e5282713be96404c7a37654e83ffb4636e2ea80acd469913b71901c8',
    'docs/development/PLAYER_ENSEMBLES_PASS25_20261215.json': '91cac72ce114a8d3ff5ff6c3be5497f84630d6936db626bdb7d2d32adb5dc45c',
    'docs/development/RIVER_PROPS_PASS25_20261215.json': '4f190fdfa4cf74f5348e99074bc5cf86de834fab74704e9f28af5b04e16cb8ef',
    'scripts/completion-pass25.mjs': 'e5c70b6c177a3a6aab4e03c22aa5a63201bb85b2d65328af0de27f6ca733c12c',
    'scripts/qa-player-ensembles-pass25.py': '9b30b8981e0070f19958bab3ac7e269d5a9b7bc78373256da1506eea2b737262',
    'scripts/qa-river-props-pass25.py': '791e86d44121f1500e047c031b16006f073f61abf87ee0b47b5104a3a1dab573',
    'scripts/verify-completion-pass25.mjs': '2b229ac087a952aeb72467150ed52996d4fc2a7e2e10225a6526d8f16c2a7242',
    'scripts/verify-player-ensembles-pass25.mjs': '09060f9698a9dddb387170cae8b1ba5be887ef19b6ee3237a7785248ee4d408a',
    'scripts/verify-river-props-pass25.mjs': 'b59dded9683d64e02ec878ab0ebf690a961672fa17d10fb9ca33f98adb762118',
  };
  assert.ok(Object.keys(additions).length > 0);
  for (const [path, digest] of Object.entries(additions)) {
    assert.ok(!Object.hasOwn(receipts, path), path);
    assert.equal(sha(read(path)), audit.reviewedPostPasse12Tail20261205(path, digest), path);
  }
});

test('PASS25 reproduces all eighteen published dashboard exports without rewriting the archives', async () => {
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


const river = 'dlc/fleuve-de-la-douleur/visual-v1/';
const earlier = path => JSON.parse(inverse(path, read(path), receipts[path].previousSha256));
const cargo = ['prop-briefing-case', 'prop-briefing-shelf', 'prop-storage-cabinet'];

test('PASS25 preserves all 190 Fleuve images and verifies the three additional transparent originals', () => {
  const indexPath = 'scripts/river-of-pain-manifest.json';
  const old = earlier(indexPath), index = JSON.parse(read(indexPath));
  assert.equal(index.visualManifest, river + 'sprite-manifest.json');
  assert.equal(sha(read(index.visualManifest)), index.visualManifestSha256);
  assert.equal(old.visualAssets.length, 190);
  assert.equal(index.visualAssets.length, 193);
  const files = new Map(index.visualAssets.map(row => [row.path, row.sha256]));
  assert.equal(files.size, index.visualAssets.length);
  const catalog = JSON.parse(read(index.visualManifest)).assets;
  assert.equal(catalog.length, files.size);
  assert.equal(new Set(catalog.map(row => row.file)).size, files.size);
  for (const { file, sha256 } of catalog) {
    assert.equal(files.get(river + file), sha256, file);
    assert.equal(sha(read(river + file)), sha256, file);
  }
  for (const { path, sha256 } of old.visualAssets) {
    assert.equal(files.get(path), sha256, path);
    files.delete(path);
  }
  assert.equal(files.size, cargo.length);
  const seen = new Set(old.visualAssets.map(row => row.sha256));
  for (const key of cargo) {
    const path = river + 'assets/' + key + '.png';
    const bytes = read(path);
    assert.equal(files.get(path), sha(bytes), key);
    assert.ok(!seen.has(sha(bytes)), key);
    seen.add(sha(bytes));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes[25], 6);
    for (const built of [true, false]) {
      assert.ok(admit(path, { built }));
      assert.ok(!admit(path, { directory: true, built }));
      assert.ok(!admit(path.replace('.png', '-copy.png'), { built }));
    }
  }
});

test('PASS25 closes only the three missing room props and retains the six original placements', () => {
  const path = river + 'bible/BIBLE_FLEUVE_DOULEUR.json';
  const old = earlier(path), current = JSON.parse(read(path));
  const byId = new Map(current.records.map(row => [row.id, row]));
  assert.equal(old.records.length, 279);
  assert.equal(current.records.length, old.records.length);
  assert.equal(byId.size, old.records.length);
  const covers = row => row.assetIds.length || row.productionAssets.some(asset => asset.relation === 'subject');
  const additions = [], placements = new Set();
  for (const row of old.records) {
    const updated = byId.get(row.id);
    assert.equal(updated.category, row.category);
    if (covers(row)) {
      assert.ok(covers(updated), row.id);
    } else if (covers(updated)) {
      assert.equal(row.category, 'props');
      // Render offsets are allowed for labels and light sources. The engine
      // retains the same six room anchors and their collision behaviour.
      const { allowedDecorativeIds, decorativeMounts = [], ...anchors } = updated.placement;
      assert.deepEqual({ ...anchors, allowedDecorativeIds: [] }, row.placement);
      assert.deepEqual(allowedDecorativeIds, anchors.instances.map(item => item.id));
      for (const item of anchors.instances) assert.equal(item.collidable, false);
      assert.equal(new Set(decorativeMounts.map(item => item.id)).size, decorativeMounts.length);
      for (const mount of decorativeMounts) {
        assert.ok(anchors.instances.some(item => item.id === mount.id && item.room === mount.room));
        assert.ok(Number.isFinite(mount.dx) && Number.isFinite(mount.dy));
      }
      assert.equal(updated.assets.length, 1);
      const asset = updated.assets[0];
      assert.equal(asset.validation.visualComparison, 'not_certified');
      assert.equal(asset.sha256, sha(read(asset.file)));
      additions.push(asset.file);
      for (const placement of row.placement.instances) placements.add(placement.room + '/' + placement.id);
    }
  }
  assert.deepEqual(additions.sort(), cargo.map(key => river + 'assets/' + key + '.png'));
  assert.equal(placements.size, 6);
  for (const [data, total, inGame] of [[old, 268, 92], [current, 271, 95]]) {
    const props = data.records.filter(row => row.category === 'props');
    assert.equal(data.records.filter(covers).length, total);
    assert.equal(data.summary.recordsWithDedicatedPng, total);
    assert.equal(data.summary.confirmed1to1Records, 0);
    assert.equal(props.length, 112);
    assert.equal(props.filter(row => row.assetIds.length).length, inGame);
    assert.equal(props.filter(covers).length, inGame + 17);
  }
});
