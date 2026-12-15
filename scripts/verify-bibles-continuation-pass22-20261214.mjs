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
const name = 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass21-20261214.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass22-20261214.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS22_20261214.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS22_20261214.xlsx';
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

test('PASS22 preserves the complete PASS21 terminal, 56 successor tables, 33 inverse blocks and fourteen prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS22_BASELINE_20261214, '780e8df9415522a14d7917710eb7aa5dcf9be6f0');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), 'e052c375442b1b3fea19d96be4fff644fbb33456c8c9bdfdd7480b61a25b7a0c');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 33);
  assert.equal(sha(oldRecovery), '75a87e46d912dc4d82545945647b34d333b44ed30178573b00a32bc5d4384a5c');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 56);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '14b59ac22bfd902be2fe2a006bd8fedb3c36f5a3e0d3dbbef5e75ff3cdea8fc4');
  assert.equal(Object.keys(previous).length, 45);
  assert.equal(sha(JSON.stringify(previous)), 'ca76409450f35496bd9427a947ca92df6acb67296e4ffdf4973ed3a1d236771b');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '63f4609477140215ad1893e4d85e88938b77dc179592a108ccbea930875ce2ea'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '8242c17cc36b384f53a18bc07c401adfcfec35ba2b5498052a30be1eb3bfa51b'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', 'd5a7c18bf6d139d091a206cd058efccad23f233835e49ffe8517d2c3427b210d'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', '17cdae0ab45cfb332ea05f944bc32897f306d9f9496c864be7650f8a62e5b9ca'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '105c8330ee1bcbf933867c15c3f2f46a5b2d9abbfbb99dc4008274732c6190b7'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', 'c264ad194d200164e730ec27009fe0348a340ad73f5f9163c67da5cc74e1625d'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', 'c57777e31a6ee64544a30d2f93831af2d725d42609bbc81a55c5cd54c304c3bd'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', '76836ef003f79848249464f92d6f341728290c541a83116f5d891503c50d20b5'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', '3a0f53907ce916c4b56bb0300fd1af3b2d05a7b54b688ab6b8e60d79c81d8618'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', '2997057f165d1ccec3e19e6864e6e3d56c5cdbbff0846edeed721d8e79f5f0d4'],
    ['scripts/verify-bibles-continuation-pass18-20261214.mjs', '81e73a67db7d20719769670a4432f23d5948aec9fb2c7598c74234d0d2669d5f'],
    ['scripts/verify-bibles-continuation-pass19-20261214.mjs', 'f3c6c2f00ee03d67aa90ef3e39257a803cce2d1e91689389c6cd852dfa8ed404'],
    ['scripts/verify-bibles-continuation-pass20-20261214.mjs', '4cf5dab50520e3a33203e5301fa1febb87c4b796be85cd27add938b2cb0a1bc6'],
    [priorTest, '021e05e5ed1a2c57510dcea727162cd4b4feaf0d8fc591e1bad99d56cec56abd']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS22 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 38);
  assert.equal(sha(JSON.stringify(receipts)), '56a3d46c963bf8a440d2f4a553a7ae765fba63cb8988905f3ede08961acb96ed');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass22_20261214(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass22_20261214(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 22 source bytes/);
});

test('PASS22 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass22Digest20261214;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-21-to-bibles-pass-22/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-21-to-bibles-pass-22/);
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

test('PASS22 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'scripts/completion-pass22.mjs',
    'scripts/verify-completion-pass22.mjs',
    'scripts/verify-mer-portrait-pass22-20261214.mjs',
    'docs/development/AUDIO_PASS22_20261214.json',
    'modules/alien-earth/v12/tests/walks-pass22.test.mjs',
    'scripts/qa-earth-walks-pass22-20261214.py',
    'docs/development/alien-earth-v12/PASS22_20261214.json',
    'scripts/qa-mer-portrait-pass22-20261214.py',
    'docs/mer-des-chagrins-20261126/PASS22_20261214.json',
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

test('PASS22 includes historical dashboards, crew, campaign walks, music and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261214:pass22'];
  assert.ok(command.startsWith('node --test '));
  const packagePath = 'package.json';
  const published = inverse(packagePath, read(packagePath), receipts[packagePath].currentSha256);
  assert.equal(sha(published), receipts[packagePath].currentSha256);
  assert.equal(JSON.parse(published).scripts['stats:bibles'], 'node scripts/completion-pass22.mjs');
  assert.equal(scripts['stats:bibles:pass22'], 'node scripts/completion-pass22.mjs');
  assert.equal(scripts['stats:bibles:pass19'], 'node scripts/completion-pass19.mjs');
  assert.equal(scripts['stats:bibles:pass20'], 'node scripts/completion-pass20.mjs');
  assert.equal(scripts['stats:bibles:pass21'], 'node scripts/completion-pass21.mjs');
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass22-20261214.mjs',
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
    'scripts/verify-mer-portrait-pass22-20261214.mjs',
    'scripts/verify-audio-lifecycle-v162.mjs',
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

test('PASS22 restores the published PASS19, PASS20 and PASS21 dashboards from their historical sources', async () => {
  const versions = [
    ['19', '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e'],
    ['20', 'f908ddc9d8ef16d38deb3b60ba7121f239d57a1c42360371a64ff4ddd7d4b65f'],
    ['21', '9e43536db179b3e889531548aa4d693becd3ba1cb775d0b2ffd86f3572cf3a4c']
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

test('PASS22 exposes the Earth guide and rendering modules only through their designated runtime paths', () => {
  const files = ['src/alien-earth-guides-pass21.js', 'src/alien-earth-raster-v12.js', 'src/alien-earth-renderer.js'];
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
    assert.ok(read(source).length > 0, source);
  }
});

test('PASS22 keeps all 197 published Earth images byte-identical while the campaign changes', () => {
  const { assets } = JSON.parse(read('docs/development/alien-earth-v12/manifest.json'));
  assert.equal(assets.length, 197);
  const rows = assets.map(({ path, sha256 }) => [path, sha256]).sort();
  assert.equal(sha(JSON.stringify(rows)), 'b3ba11101a6365e26a45ecb2be46c0bb9aef717b406afbceb4b9a0b4ea9af015');
  for (const [path, expected] of rows) assert.equal(sha(read(path)), expected, path);
});

test('PASS22 preserves each archived Earth entry or its declared derivative', async () => {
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

test('PASS22 pins new source files separately from successors of existing files', () => {
  const additions = {
    'docs/development/AUDIO_PASS22_20261214.json': '3f4c9c496550a5766564bce42ee7cbe5a3445518dc6a56d4fe5e82bb39a06d64',
    'docs/development/alien-earth-v12/PASS22_20261214.json': 'bdc7ff58b49f96cdfbb371575ed19a1e5d5121cc5a86d04a560138b43a31ee94',
    'docs/mer-des-chagrins-20261126/PASS22_20261214.json': '0872a314cfac40a729fe02f8d37cc330324c08bcb354477395439fa63d0acb14',
    'modules/alien-earth/v12/tests/walks-pass22.test.mjs': '7bc61e093b0859031f8fbe216d29d1fc84470275906ae21bb5aa6b1664ffc871',
    'scripts/completion-pass22.mjs': 'e8da9f9df0aeabda2cbee32ae41ec29e86a07159d43a4ff2df09f31cd0b01226',
    'scripts/qa-earth-walks-pass22-20261214.py': '4edad5406de5de5a26ac5588621ee2c5114851097113ef13d6a6564dfc28c11d',
    'scripts/qa-mer-portrait-pass22-20261214.py': 'db23b88bb1d9e4dc4d1cb71ea63a0babeac8ffe130c6caad6fb45f6f7a92a2c1',
    'scripts/verify-completion-pass22.mjs': 'ff72fb844fb672350b711d07b571cfab159aa196e3d132e541f9f0a82eb793b0',
    'scripts/verify-mer-portrait-pass22-20261214.mjs': '33eb56791e64d95597ef11fc52044cea1e860fbb67426ad654f3874af343ab53'
  };
  assert.ok(Object.keys(additions).length > 0);
  for (const [path, digest] of Object.entries(additions)) {
    assert.ok(!Object.hasOwn(receipts, path), path);
    assert.equal(sha(read(path)), audit.reviewedPostPasse12Tail20261205(path, digest), path);
  }
});

test('PASS22 fills the four campaign walk gaps with existing Earth sheets, independently of terminal portraits', async () => {
  const readEarth = pass => JSON.parse(read('docs/development/alien-earth-v12/PASS' + pass + '_20261214.json'));
  const prior = readEarth(21);
  const next = readEarth(22);
  assert.equal(next.baselineCommit, audit.BIBLES_CONTINUATION_PASS22_BASELINE_20261214);
  for (const key of ['totalPngs', 'pngBytes', 'humanCostumes', 'fieldOutfits', 'campaignFieldOutfits',
    'campaignPhysicalOutfits', 'campaignTransmissions', 'animatedTerminalPortraits']) {
    assert.equal(next[key], prior[key], key);
  }
  const { EARTH_GUIDES_V21: guides, EARTH_SPEAKER_WALKS_V22: walks } =
    await import('../modules/alien-earth/v12/src/alien-earth-guides-pass21.js');
  const existing = ['wendy', 'joe', ...guides.map(guide => guide.role)];
  assert.equal(existing.length, 22);
  assert.equal(existing.length, prior.campaignWalkCostumes);
  const missing = prior.relays.map(row => row.costume).filter(costume => !existing.includes(costume));
  assert.deepEqual(missing.sort(), ['arthur', 'boy', 'curly-neverland', 'sylvia']);
  assert.deepEqual(walks.map(walk => walk.costume).sort(), missing);
  const inventory = JSON.parse(read('docs/development/alien-earth-v12/manifest.json'));
  for (const { costume, sheet } of walks) {
    const entry = inventory.assets.find(row => row.id === sheet);
    assert.equal(sheet, costume + '-relay');
    assert.equal(entry.kind, 'cycle');
    assert.equal(entry.frames.length, 8);
    assert.equal(sha(read(entry.path)), entry.sha256);
  }
  assert.equal(new Set([...existing, ...missing]).size, next.campaignWalkCostumes);
  assert.equal(next.campaignWalkCostumes, 26);
  assert.equal(next.campaignPhysicalOutfits + next.campaignTransmissions, next.campaignWalkCostumes);
});

test('PASS22 reproduces all nine published dashboard exports without rewriting the archives', async () => {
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
