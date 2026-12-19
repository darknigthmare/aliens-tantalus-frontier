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
const name = 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_PASS23_QA_SUCCESSORS_20261214;
const game = audit.BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass23-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass24-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS24_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS24_20261214.xlsx';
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

test('PASS24 preserves both PASS23 links, 59 successor tables, 36 inverse blocks and sixteen prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS24_BASELINE_20261214, '305503edb82039d5a943f4e13918205e30092c62');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  assert.equal(sha(prior), '78b790e2c17b120756099ef80d95e2d75190254fd510d6e6c6f8b5c914e2424a');
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), 'fef9d2fa46ff7deb5ed36e8303aa6b425f4e4cc445af61cc37c0daa6b5540825');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  assert.equal(sha(publishedRecovery), '17a234bfa991660ceade556d416345e38e0ce68822ca6323e5b64697abf54b4b');
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 36);
  assert.equal(sha(oldRecovery), '03f73082aa3ad6f0164ff3ad3036429f91126f2635b848e06293c38ea5450df5');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 59);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    'cf2b904d04d103e611ce95a0e0fa7398df3ee88943c82debe49423730bcf8a10');
  assert.equal(audit.BIBLES_PASS23_QA_BASELINE_20261214, 'cd885f0a1feaddb8f667b93984dd1eb5f64d9d53');
  assert.equal(Object.keys(game).length, 37);
  assert.equal(sha(JSON.stringify(game)), 'a539381a764d965e96fc4f722363b0472370481251dd7e70375efda7bb04673b');
  assert.equal(Object.keys(previous).length, 21);
  assert.equal(sha(JSON.stringify(previous)), '971e334157c053f7bb91ffc62f9ba679e548a77480004ded9927c988fa3288fd');
  for (const [path, original] of [
    // The QA follow-up changed the checks but retained the published game bytes.
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '22ee13cc646f59c50b16708e7f39db64e31591c9678ea4202979bb10b5fca1a5'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', 'ec87f7c24d8d1f89c903b4ad0788ef0e32f6d4b5b3e6422c3c2729114384fd74'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', 'b73a047116c4c730d7e175ed15ee440c206e7940ffadc217695d4c9df383a234'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', 'e076e23623188215bdae33f7acd6b8a804c40813ccad5211eafa59e3fa2eeb34'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '27920d6796427ea8482209069e5f0dd116f02636a8bf73b921d0a2cb8619f9e5'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', '1e41fbc53895e61773cafc0dd3e70426da1d55c2d7d91a32cd5fda11af0218e8'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', '8b20ddee8c3cae18079d6de04bab8ec8b05929c1a20ea29a2d7183af8a52c0af'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', 'bd178c8e2efa7b8b915312785dea16599770666d96a973521d8525ef9f41b6d8'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', '72ce5030a2f87ba75725b8f0d766eb73212856b67857b71e8f463b7387a5c1f4'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', '3ed001fdf9fe6025a82ea2ed8f37efa0c5b9a64b950e5aaaee438ba006b9153a'],
    ['scripts/verify-bibles-continuation-pass18-20261214.mjs', '6ad7a0b2a5c3f91a2b288324ccac311a5785b5effd05d91694b9f230bad71780'],
    ['scripts/verify-bibles-continuation-pass19-20261214.mjs', 'e877fc218c64e2d6be0fcba6e672ef17a166e359f01f6344c90e6dfea7bbe360'],
    ['scripts/verify-bibles-continuation-pass20-20261214.mjs', 'cb78a1dcace53067dda62ed05f562d63c7dce29121a08445d5a94f5c0cb174d6'],
    ['scripts/verify-bibles-continuation-pass21-20261214.mjs', '5e8ad2a0c40fab907d0a373be8e3241660b6a7cfd5b3dc82ff8513522bc85873'],
    ['scripts/verify-bibles-continuation-pass22-20261214.mjs', 'eb97661d2e3bac4f59433ec8e50b3a852b40233eecc3560bceda4c8538af6d84'],
    [priorTest, 'af4c9c63fef6f7202f1ae25de68e8316dc44df51b522b0e8adc2f463f27b5add']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS24 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 40);
  assert.equal(sha(JSON.stringify(receipts)), '4ea351387335a4a0a8b75719400a224207b724fb51250059cf2c4d41398df02f');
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
    const endpoint = previous[path] ?? game[path];
    if (endpoint) assert.equal(previousSha256, endpoint.currentSha256, path);
    const bytes = read(path);
    assert.equal(sha(bytes), latest(path, currentSha256), path);
    const published = laterNames.some(link => Object.hasOwn(audit[link], path)) ? inverse(path, bytes, currentSha256) : bytes;
    assert.equal(sha(published), currentSha256, path);
    assert.equal(sha(inverse(path, bytes, previousSha256)), previousSha256, path);
    const forged = Buffer.concat([bytes, Buffer.from('\n')]);
    assert.throws(() => inverse(path, forged, previousSha256), /Unreviewed post-passe-12 bytes/);
  }
  assert.deepEqual(audit.verifyBiblesContinuationPass24_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass24_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 24 source bytes/);
});

test('PASS24 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass24Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-23-to-bibles-pass-24/);
    }
    const starts = [previousSha256, currentSha256];
    for (const prior of [game[path], previous[path]]) {
      if (!prior) continue;
      const earlier = prior.previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-23-to-bibles-pass-24/);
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

test('PASS24 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'scripts/completion-pass24.mjs',
    'scripts/verify-completion-pass24.mjs',
    'scripts/verify-mer-edition-pass24-20261214.mjs',
    'scripts/verify-mer-rack-pass24.mjs',
    'scripts/verify-mer-audio-note-pass24.mjs',
    'scripts/verify-mer-cadence-pass24.mjs',
    'scripts/verify-mer-gallery-pass24.mjs',
    'scripts/qa-mer-gallery-pass24.py',
    'scripts/qa-mer-rack-pass24.py',
    'scripts/qa-mer-audio-note-pass24.py',
    'scripts/qa-mer-cadence-pass24.py',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_21.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_21.json',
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

test('PASS24 includes historical dashboards, crew, campaign walks, music and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass24'];
  assert.ok(command.startsWith('node --test '));
  const packagePath = 'package.json';
  const published = inverse(packagePath, read(packagePath), receipts[packagePath].currentSha256);
  assert.equal(sha(published), receipts[packagePath].currentSha256);
  assert.equal(JSON.parse(published).scripts['stats:bibles'], 'node scripts/completion-pass24.mjs');
  assert.equal(scripts['stats:bibles:pass24'], 'node scripts/completion-pass24.mjs');
  assert.equal(scripts['stats:bibles:pass19'], 'node scripts/completion-pass19.mjs');
  assert.equal(scripts['stats:bibles:pass20'], 'node scripts/completion-pass20.mjs');
  assert.equal(scripts['stats:bibles:pass21'], 'node scripts/completion-pass21.mjs');
  assert.equal(scripts['stats:bibles:pass22'], 'node scripts/completion-pass22.mjs');
  assert.equal(scripts['stats:bibles:pass23'], 'node scripts/completion-pass23.mjs');
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass24-20261214.mjs',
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

test('PASS24 restores the published PASS19 to PASS23 dashboards from their historical sources', async () => {
  const versions = [
    ['19', '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e'],
    ['20', 'f908ddc9d8ef16d38deb3b60ba7121f239d57a1c42360371a64ff4ddd7d4b65f'],
    ['21', '9e43536db179b3e889531548aa4d693becd3ba1cb775d0b2ffd86f3572cf3a4c'],
    ['22', '8e957b95eaa336288b39c179b4ac602bc78f47ffa8a01f2febbd8904b9b90413'],
    ['23', '70461369d9fc814e9c23745d1095e26ef3933bf0d084300b9fcbc1baa5741bc9']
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

test('PASS24 pins new source files separately from successors of existing files', () => {
  const additions = {
    'dlc/sea-of-sorrows-visual/sprites/decor/audio-tranquillizer.png': '73a36f7cbc823685cac8084a7f6ac71e524aeb7ec2764b051801f3292ec137c5',
    'dlc/sea-of-sorrows-visual/sprites/equipment/armory-rack-stocked.png': '4deee77c26a313bfacad7222d968b3c5eccd9733f7718261fe5bbfa85e6a98f4',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_21.json': 'f5efa0a3e2ce985fd9c0149f422fef9cd9d7283eb436e8ddd5a1e45374d2212a',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_21.json': 'ff96057beeff2738745ed93b136d7a641d5dfc202b59acc48d3ac859a0a9888b',
    'scripts/completion-pass24.mjs': '3a3894f2ab414d74d82982a5b8c85e75019678b90b789583beccf6b09d5073ef',
    'scripts/qa-mer-audio-note-pass24.py': 'fc47e8829f80211c31bbd6852f8c7aa7499554cadd2e78e56ab5460ce20a0959',
    'scripts/qa-mer-cadence-pass24.py': '71477de8b38605fb2988f9137281e878f8fa191b9bc3a15123265efdc4e99c33',
    'scripts/qa-mer-gallery-pass24.py': '8e9fc18b242a544081ab4d42824e4036ad5ee7d1420cd3ac0348d1f902c3477e',
    'scripts/qa-mer-rack-pass24.py': '3b94bfbd50ff3e7cd48baedaeaf1d763c468303b896c136b7f98e19a2af0f7d9',
    'scripts/verify-completion-pass24.mjs': 'a2927faf5674fa1e47e7c20e4874241e5890b47a416157a7739f22004a8acddf',
    'scripts/verify-mer-audio-note-pass24.mjs': '55bb94e523c3b5f5cca25cb819c9a6ced9a2bd4fa38c23eb782ae976cacd0ce0',
    'scripts/verify-mer-cadence-pass24.mjs': 'e7f83fe9fc1f1129d4622e41a1a0fb72b8f2ed6e7f5fd7b27ec6b7176fd0e6e8',
    'scripts/verify-mer-edition-pass24-20261214.mjs': '3a52ac7fccd2dc3fbbc81eae797a6d9370dff280b249ef88e849bd2ac4b92dc3',
    'scripts/verify-mer-gallery-pass24.mjs': '4da5f566bcb2be88e6ed75d2ea9d7838bac564e1b1b63407bb00764d51a81c35',
    'scripts/verify-mer-rack-pass24.mjs': '832f9cd2ff3c6640e00652011e3dc852bf14fa5a01dbf84643d3c59586aa6635'
  };
  assert.ok(Object.keys(additions).length > 0);
  for (const [path, digest] of Object.entries(additions)) {
    assert.ok(!Object.hasOwn(receipts, path), path);
    assert.equal(sha(read(path)), audit.reviewedPostPasse12Tail20261205(path, digest), path);
  }
});

test('PASS24 reproduces all fifteen published dashboard exports without rewriting the archives', async () => {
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

test('PASS24 checks the earlier work ledger against the exact published bytes', () => {
  const path = 'docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json';
  const original = '49aa6610da70075f2d644cc6276a84a2b5c6a961ad35e8fa940c99ca849bbe7c';
  assert.equal(receipts[path].previousSha256, original);
  const bytes = read(path);
  const earlier = JSON.parse(inverse(path, bytes, original));
  const current = JSON.parse(latest(path, receipts[path].currentSha256) === receipts[path].currentSha256
    ? bytes : inverse(path, bytes, receipts[path].currentSha256));
  const [archive, ...history] = current.editionHistory;
  assert.equal(archive.version, '0.10.20');
  assert.equal(archive.publishedCommit, audit.BIBLES_CONTINUATION_PASS24_BASELINE_20261214);
  assert.deepEqual(archive.currentWorkLedger, earlier.currentWorkLedger);
  assert.deepEqual(archive.currentEdition, earlier.currentEdition);
  assert.deepEqual(archive.currentEditionAssetIndex, earlier.currentEditionAssetIndex);
  assert.deepEqual(archive.currentSourceReview, earlier.currentSourceReview);
  assert.deepEqual(archive.verificationForThisDocument, earlier.verificationForThisDocument);
  assert.deepEqual(history, earlier.editionHistory);
});

test('PASS24 admits each new Sea PNG exactly once and preserves every earlier sprite', () => {
  const spritePath = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
  const published = 'a7b75453a03cb0256d92cd6a8e09ef58997f927e366c58e0e601819e887acd07';
  const bytes = read(spritePath);
  const old = JSON.parse(inverse(spritePath, bytes, published)).assets;
  const catalog = JSON.parse(latest(spritePath, receipts[spritePath].currentSha256) === receipts[spritePath].currentSha256
    ? bytes : inverse(spritePath, bytes, receipts[spritePath].currentSha256)).assets;
  const generation = JSON.parse(read('docs/mer-des-chagrins-20261126/GENERATION_0_10_21.json'));
  assert.equal(generation.parentCommit, audit.BIBLES_CONTINUATION_PASS24_BASELINE_20261214);
  assert.equal(generation.canonicalOneToOneCertified, false);
  assert.equal(generation.pixelEditing, false);
  assert.equal(old.length, 272);
  assert.equal(catalog.length, old.length + generation.assets.length);
  const current = new Map(catalog.map(asset => [asset.path, asset]));
  assert.equal(current.size, catalog.length);
  const seen = new Set(old.map(asset => asset.sha256));
  for (const asset of old) {
    const row = current.get(asset.path);
    assert.equal(row.id, asset.id, asset.path);
    assert.equal(row.sha256, asset.sha256, asset.path);
    current.delete(asset.path);
  }
  for (const { id, path, sha256, sizeBytes, width, height } of generation.assets) {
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
});
