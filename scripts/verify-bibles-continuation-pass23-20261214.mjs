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
const name = 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass22-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass23-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS23_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS23_20261214.xlsx';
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

test('PASS23 preserves the complete PASS22 terminal, 57 successor tables, 34 inverse blocks and fifteen prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS23_BASELINE_20261214, '41a1f07184c3d79f42addbb9c81969a4e33b39ed');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  assert.equal(sha(prior), '786d5af938a6031572faee249f2c99b80293386e6e2750f9adbb527b668e708e');
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '1e5e8a89bec36520febef34e40bdb0c5b487532710d729ece4776642c869d0e4');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  assert.equal(sha(publishedRecovery), 'e190ebf1d1cfcf483b3c7bca345aab7fb8da5df37a3dbbc6ad787065b61bfa66');
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 34);
  assert.equal(sha(oldRecovery), '347a580eb63ade6f5be000308f4523dd16ef9512d64842ef1df53d54fec1831a');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 57);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '5f7f1aaf005fa1f03aed4c9eebdae3c5ca800b627658af5f14f0a7fff0e1609d');
  assert.equal(Object.keys(previous).length, 38);
  assert.equal(sha(JSON.stringify(previous)), '56a3d46c963bf8a440d2f4a553a7ae765fba63cb8988905f3ede08961acb96ed');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', 'ad7bb1235badd2a2795f505acf207f49c923cd456fb04ffb39b61058d59657e6'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '9b94aba605f0ac385c21c1c697df8bd83ba47a2606a5908f8bd4f42e6fcc9e0c'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '2b865f768e230f30b40d5201c83cf015f8ed23fe8c29fae679c8ceec2b1fb2d0'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', 'f1addb8300ff975801b44679f58331b3c6abffd0d3e8feaf9dd8ebd3a5670a70'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', 'afc956ef69d3be0c3bcb9370eec0c0743170604d86a9a08cf819b2aeb99d5aa6'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', 'dfa43be89b5046e945da7ba4fdaa7d368871fafc87a574f11f483d7faabc0cc6'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', '678260a65b92179a8dced64bdb4973b15c7087b69f0ca7883056aee8d4e99737'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', 'fc5ea7efff143de2d4ce523375100e6934fb49f75ec0e1ab879f6c2fbf691a2d'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', 'ccfeaf75b899f07efe660645a96bb6c1e4472d75d73211e253796e757d8dfc1c'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', 'c614e1903a11c4afd4c6e2b01a98bd2197c63f58bbdb9f588aa1459c703b54aa'],
    ['scripts/verify-bibles-continuation-pass18-20261214.mjs', '3bb0f70dd6981ba9dd66629289647db378726e36b0b0c181b723df0636888808'],
    ['scripts/verify-bibles-continuation-pass19-20261214.mjs', '4e34d5cc3382a1a2ab61e29e1b0777e39af9dcdcd62fe79f16c58548626e3cc2'],
    ['scripts/verify-bibles-continuation-pass20-20261214.mjs', '5ef0d7be398d1722511500d7044acc2d2d9a409179d96cd0f483b9c24dbe2a50'],
    ['scripts/verify-bibles-continuation-pass21-20261214.mjs', '8ec9c6a9f4f67382b2ec4cdab03033216a03ce0ed697c44b883816e0bbe79448'],
    [priorTest, '946b7ba4adb2c8da162b193d00fa392f746b2fe66398dbfa479fdf56a26e269f']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS23 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 37);
  assert.equal(sha(JSON.stringify(receipts)), 'a539381a764d965e96fc4f722363b0472370481251dd7e70375efda7bb04673b');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass23_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass23_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 23 source bytes/);
});

test('PASS23 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass23Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-22-to-bibles-pass-23/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-22-to-bibles-pass-23/);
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

test('PASS23 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'scripts/completion-pass23.mjs',
    'scripts/verify-completion-pass23.mjs',
    'scripts/verify-mer-effects-pass23-20261214.mjs',
    'scripts/verify-mer-edition-pass23-20261214.mjs',
    'scripts/verify-mer-personnel-pass23-20261214.mjs',
    'scripts/qa-mer-effects-pass23-20261214.py',
    'scripts/qa-mer-personnel-pass23-20261214.py',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_20.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_20.json',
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

test('PASS23 includes historical dashboards, crew, campaign walks, music and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass23'];
  assert.ok(command.startsWith('node --test '));
  const packagePath = 'package.json';
  const published = inverse(packagePath, read(packagePath), receipts[packagePath].currentSha256);
  assert.equal(sha(published), receipts[packagePath].currentSha256);
  assert.equal(JSON.parse(published).scripts['stats:bibles'], 'node scripts/completion-pass23.mjs');
  assert.equal(scripts['stats:bibles:pass23'], 'node scripts/completion-pass23.mjs');
  assert.equal(scripts['stats:bibles:pass19'], 'node scripts/completion-pass19.mjs');
  assert.equal(scripts['stats:bibles:pass20'], 'node scripts/completion-pass20.mjs');
  assert.equal(scripts['stats:bibles:pass21'], 'node scripts/completion-pass21.mjs');
  assert.equal(scripts['stats:bibles:pass22'], 'node scripts/completion-pass22.mjs');
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass23-20261214.mjs',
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

test('PASS23 restores the published PASS19 to PASS22 dashboards from their historical sources', async () => {
  const versions = [
    ['19', '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e'],
    ['20', 'f908ddc9d8ef16d38deb3b60ba7121f239d57a1c42360371a64ff4ddd7d4b65f'],
    ['21', '9e43536db179b3e889531548aa4d693becd3ba1cb775d0b2ffd86f3572cf3a4c'],
    ['22', '8e957b95eaa336288b39c179b4ac602bc78f47ffa8a01f2febbd8904b9b90413']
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

test('PASS23 pins new source files separately from successors of existing files', () => {
  const additions = {
    'dlc/sea-of-sorrows-visual/sprites/characters/worker.png': '6ede7ce167833e57b0567fd17b6724c6e01c966a74f533aa106e82f19d76cc2e',
    'dlc/sea-of-sorrows-visual/sprites/effects/flame-fade.png': 'a82ba41e9009e83d2378d73ed7ea41fd0d5738572689bf611129794f81dfecfa',
    'dlc/sea-of-sorrows-visual/sprites/effects/flame-rise.png': 'ba39e1541334738ff0eb5d1152178d40fd08dabf1c495f4bffd0350ae26cea77',
    'dlc/sea-of-sorrows-visual/sprites/effects/foam-fade.png': '27bf14c5c94049e3864b1377ba10cd5c113b565a81ffd7672cd93d32da69df3c',
    'dlc/sea-of-sorrows-visual/sprites/effects/foam-rise.png': '0b3fd0331d6e806a218a0385499ac25c5398f2909290750477b36eb629481f10',
    'dlc/sea-of-sorrows-visual/sprites/effects/impact-fade.png': '05b31eb15c00f3e036e8d10cf92c51c24830458f83ec3901d570422b3b114d68',
    'dlc/sea-of-sorrows-visual/sprites/effects/impact-rise.png': 'faaadcac9ba1654bae2803eff6ed40e71a7d4b1027f2ee4d875ad3dfcb8d48d3',
    'dlc/sea-of-sorrows-visual/sprites/effects/muzzle-fade.png': '26b43f59480b0b37da777e1b7ba003ab142a15aec2298eb3f86a6182bc61851d',
    'dlc/sea-of-sorrows-visual/sprites/effects/muzzle-rise.png': 'a1ac91f6158dc75865783ee18b794a62e738f8297d710a9e920ecbc04ba3abc0',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_20.json': 'bd876685117fcb66e82fc8b2a6b3e42dd6d44033874fdccef1c2b0c4158b5162',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_20.json': 'a8750b1ea909401ed2d755a9bd888928e17e2b028fa34acfc5e5e4dc6f7a7486',
    'scripts/completion-pass23.mjs': '6ef7f85a5fe8351fc42c5b5da625f0b558d1ec73289c880618289d3b18ce6255',
    'scripts/qa-mer-effects-pass23-20261214.py': '98bf1b0ce2db432066856195d3ca244e5ce4a743a739a40c87018cd38f56e355',
    'scripts/qa-mer-personnel-pass23-20261214.py': '364715c9a0bf9fc2f558b6daeba1726a9c61d3e6a9ed94248f59a5c2cb02fc1f',
    'scripts/verify-completion-pass23.mjs': 'cc2f443fe5d8b9dc529fdf94c4c336370e7afafc51a4c70de6882c9f6554a8e4',
    'scripts/verify-mer-edition-pass23-20261214.mjs': '4c980d3fb0b0a94d2fc1a9ded0d1c758d190f2ecf93046bfa835d0e145aeee2e',
    'scripts/verify-mer-effects-pass23-20261214.mjs': 'ac1942a29b02579c5a927a88f0cf17b89cb0dc072c184fbbe07b41cb8b28c5e5',
    'scripts/verify-mer-personnel-pass23-20261214.mjs': 'aa3bc79dd1cc52f080e5c20f8160e1ad3d4c35b8c478b3876755bdef2561124e'
  };
  assert.ok(Object.keys(additions).length > 0);
  for (const [path, digest] of Object.entries(additions)) {
    assert.ok(!Object.hasOwn(receipts, path), path);
    assert.equal(sha(read(path)), audit.reviewedPostPasse12Tail20261205(path, digest), path);
  }
});

test('PASS23 reproduces all twelve published dashboard exports without rewriting the archives', async () => {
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

test('PASS23 checks the earlier work ledger against the exact published bytes', () => {
  const path = 'docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json';
  const original = 'c784e066e59ac07804d3bebbcc172847e5ba5422129692e8d9633443a9503835';
  assert.equal(receipts[path].previousSha256, original);
  const bytes = read(path);
  const earlier = JSON.parse(inverse(path, bytes, original));
  const current = JSON.parse(inverse(path, bytes, receipts[path].currentSha256));
  const [archive, ...history] = current.editionHistory;
  assert.equal(archive.version, '0.10.19');
  assert.equal(archive.publishedCommit, audit.BIBLES_CONTINUATION_PASS23_BASELINE_20261214);
  assert.deepEqual(archive.currentWorkLedger, earlier.currentWorkLedger);
  assert.deepEqual(archive.currentEdition, earlier.currentEdition);
  assert.deepEqual(archive.currentEditionAssetIndex, earlier.currentEditionAssetIndex);
  assert.deepEqual(archive.currentSourceReview, earlier.currentSourceReview);
  assert.deepEqual(archive.verificationForThisDocument, earlier.verificationForThisDocument);
  assert.deepEqual(history, earlier.editionHistory);
});

test('PASS23 admits each new Sea PNG exactly once and preserves every earlier sprite', () => {
  const spritePath = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
  const published = 'ee6a51b29f33a890e41214745a5e3c653297efdf67d72e9f581d5a1ba4ed1e88';
  const bytes = read(spritePath);
  const old = JSON.parse(inverse(spritePath, bytes, published)).assets;
  const catalog = JSON.parse(inverse(spritePath, bytes, receipts[spritePath].currentSha256)).assets;
  const generation = JSON.parse(read('docs/mer-des-chagrins-20261126/GENERATION_0_10_20.json'));
  assert.equal(generation.parentCommit, audit.BIBLES_CONTINUATION_PASS23_BASELINE_20261214);
  assert.equal(generation.canonicalOneToOneCertified, false);
  assert.equal(generation.pixelEditing, false);
  assert.equal(old.length, 263);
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

test('PASS23 QA changes preserve each original and reject altered or out-of-order source bytes', () => {
  const followup = audit.BIBLES_PASS23_QA_SUCCESSORS_20261214;
  assert.equal(audit.BIBLES_PASS23_QA_BASELINE_20261214, 'cd885f0a1feaddb8f667b93984dd1eb5f64d9d53');
  const expected = {
    'scripts/i18n-tantalus-xeno-merge-v188.mjs': '52264f6c7caaed7c0f11ef7b6b2ad2fa5a954f0248fa4e46a879a9e73e579cef',
    'scripts/qa-campaign-convoy-history-v162.py': '4c7733592f7a9b152d6584e9c01caa5a088216e1ba975139bddfd819edb3285c',
    'scripts/qa-campaign-convoy-v161.py': '670ee9b2bc7befc7de22088f87857ca4d04a8e84fee364a8e38f98d20c5b8619',
    'scripts/qa-covenant-v011.py': '19b8a26f913e807e09331f42470b73a4ce91de460fe7f4a19079c1ced09b998c',
    'scripts/qa-fiorina-native-v114.mjs': '5bf5fb5c0dd04c72ef1e804f204a027fcfb25f2656a5d3ea973e338d06f58ead',
    'scripts/verify-bibles-continuation-pass10-20261212.mjs': '755349775a18999f5a77436520147c14f85f6f596c67ea0d873941ee8694e4d9',
    'scripts/verify-bibles-continuation-pass11-20261212.mjs': '751d2bf3d616d54232dfe7fc6ddeb626bd5519b5e7b29f9b74aa80742590b8ad',
    'scripts/verify-bibles-continuation-pass12-20261213.mjs': '68fa2f957d8da160784f5f576f0eda7253b4baf3b5ecea524cf54991a29e929b',
    'scripts/verify-bibles-continuation-pass13-20261213.mjs': 'b5f3a8220d0fc007ae34864fddeba5379165411edf5dd79077bd1f9d7f56215e',
    'scripts/verify-bibles-continuation-pass14-20261213.mjs': '12ca5d8e5b9107bf3ee94eb5896a8c4eef40a2cffff519fbec701a16f1257d26',
    'scripts/verify-bibles-continuation-pass15-20261214.mjs': '003d3d22e2724f816ecfec4c4745ace1e4c4162f779f82918871132571d3c62e',
    'scripts/verify-bibles-continuation-pass16-20261214.mjs': '223254b00ab1e27da8f38e27c4d405e37a567fa6e19e3ff519c51780dee697ff',
    'scripts/verify-bibles-continuation-pass17-20261214.mjs': '664ef7c9e586f161a187b2d0958102be7487ce717fe8c23c7cf0537113a4ed7a',
    'scripts/verify-bibles-continuation-pass18-20261214.mjs': '53533c136905940f3ff95103edbfdd58613ad8ead7b90321bc79cd6677b8aa60',
    'scripts/verify-bibles-continuation-pass19-20261214.mjs': '385c8e8c9f2301f9082045ff988e4e084302808629efdc86907d7e8f682e48be',
    'scripts/verify-bibles-continuation-pass20-20261214.mjs': '06f1855ed679038510e18954a597f2be60fafd62f638429ff17f5ab4049716fa',
    'scripts/verify-bibles-continuation-pass21-20261214.mjs': '71f120910ab03ce0fcdc8f9cadb39a3b83a12d1161c681ac12583139d60b4a70',
    'scripts/verify-bibles-continuation-pass22-20261214.mjs': '09e11135066bf237bd5079a452c1e2f4619840c3ab425cd7df14ea0dd8633635',
    'scripts/verify-bibles-continuation-pass23-20261214.mjs': 'f6786b76f495ee2e8ab75456b0e4aa90fa8de2e6e80ca6db7d44fda164d29e05',
    'scripts/verify-bibles-continuation-pass8-20261210.mjs': '610a95527cb45458b0fbeb64d73bbc775d7a28ce8d9947dce10b586283de43da',
    'scripts/verify-bibles-continuation-pass9-20261212.mjs': 'd3a22c9bbff43c3d5148e645fd76ceeb6d061c27b4066e79b3740db5c94f9981'
  };
  assert.deepEqual(Object.keys(followup), Object.keys(expected));
  for (const [path, original] of Object.entries(expected)) {
    const { previousSha256, currentSha256 } = followup[path];
    assert.equal(previousSha256, original, path);
    const step = audit.reviewedBiblesPass23QADigest20261214;
    assert.equal(step(path, original), currentSha256, path);
    assert.throws(() => step(path, currentSha256), /Broken PASS23 QA/);
    const bytes = read(path);
    assert.equal(sha(bytes), latest(path, currentSha256), path);
    assert.equal(sha(inverse(path, bytes, original)), original, path);
    assert.throws(() => inverse(path, Buffer.concat([bytes, Buffer.from('!')]), original), /Unreviewed post-passe-12 bytes/);
  }
});
