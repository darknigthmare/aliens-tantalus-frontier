import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { createBuildAssetFilter } from './build-asset-filter.mjs';
import * as audit from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 as inverse } from './post-passe12-recovery-20261205.mjs';
import { isPublicDistributionPathV86 as admit, isPublicDistributionTextV86 } from './verify-public-release-v86.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const name = 'BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213', 'BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213', 'BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass10-20261212.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass11-20261212.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS11_20261212.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS11_20261212.xlsx';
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

test('PASS11 preserves the complete PASS10 terminal, 45 successor tables, 22 inverse blocks and three prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS11_BASELINE_20261212, '493b85fbddcadd60f26a05cfbe117aaa3adaf92d');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), 'd541b496ad60a1d6e5c012654630ee3d58a4e0611b5499e5336d3361b6aa5db0');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 22);
  assert.equal(sha(oldRecovery), 'db7b47ce9612718d9be33172d7fab4381709e2601c30d5f0e6508bdbbe4dcede');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 45);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    'f0d991fd04de02ae27e2b940583d86a4adf83d93917f0fe8c774458d16098d11');
  assert.equal(Object.keys(previous).length, 66);
  assert.equal(sha(JSON.stringify(previous)), 'a53eb6a9f36c5537d79dc525fe06f987f68a47cec272dfcb305e9c165bf51fdd');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '41f91f36488104b254af7fe4e05f931080e31e59447f21935866b762cca5c564'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '76cbeb66985ef776f222c885fa0037de4facb7bb818b5749021cacd4fe86159c'],
    [priorTest, '7c19361e8026230e28402c9796e0124902826fa553d3230a9d0236c9a9410b51']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS11 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 72);
  assert.equal(sha(JSON.stringify(receipts)), 'd64ae16569c0bb37628548ea71cae02ffd422a9c6ce31ad89055616434780622');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass11_20261212(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass11_20261212(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 11 source bytes/);
});

test('PASS11 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass11Digest20261212;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-10-to-bibles-pass-11/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-10-to-bibles-pass-11/);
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

test('PASS11 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'scripts/verify-route-depot-crossing-pass11.mjs', 'scripts/verify-music-pass11.mjs',
    'scripts/public-player-ensembles-pass11.mjs', 'scripts/verify-player-ensembles-pass11.mjs',
    'scripts/compose-music-pass11.py', 'scripts/qa-player-ensembles-pass11.py',
    'scripts/qa-earth-english-pass11-20261212.py',
    'docs/development/alien-earth-v12/ENGLISH_PASS11_20261212.json',
    'docs/development/ROUTE_DEPOT_CROSSING_PASS11_20261212.json',
    'docs/development/PLAYER_ENSEMBLES_PASS11_20261212.json',
    'docs/development/MUSIC_PASS11_20261212.json',
    'docs/development/alien-earth-v12/PASS11_20261212.json'
  ];
  for (const path of sourceOnly) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
    assert.equal(admit(path, { directory: true }), false, path);
    assert.equal(admit(path.replace('PASS11', 'PASS011').replace('pass11', 'pass011')), false, path);
  }
  for (const path of [terminal, recovery, priorTest, currentTest]) {
    assert.equal(isPublicDistributionTextV86(read(path).toString('utf8')), true, path);
  }
});

test('PASS11 admits only the reviewed modules, music and extended DLC paths', () => {
  const sources = [
    'modules/alien-earth/v12/tests/english-v12.test.mjs',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_9.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_9.json'
  ];
  const media = ['src/route-depot-crossing-pass11.js', 'src/player-ensembles-pass11.js',
    ...['alert', 'travel', 'briefing'].map(id => 'assets/audio/music/' + id + '.webm'),
    ...['watch', 'liaison', 'specialist', 'technician'].map(id => 'assets/story/ensembles-pass11/' + id + '-legs.png'),
    ...['liaison', 'specialist', 'technician'].map(id => 'assets/story/ensembles-pass11/' + id + '-upper.png'),
    ...['sand', 'camp', 'ruins', 'bridge', 'lift', 'hangar'].map(id => 'dlc/sea-of-sorrows-visual/sprites/backdrop/' + id + '.png')];
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of media.filter(path => path.startsWith('src/') || path.startsWith('assets/story/'))) {
    assert.equal(filter(resolve(path)), true, path);
    for (const adjacent of [path.replace('.js', '-extra.js').replace('.png', '-extra.png'), path + '.js', path.toUpperCase()]) {
      assert.equal(filter(resolve(adjacent)), false, adjacent);
      assert.equal(admit(adjacent), false, adjacent);
      assert.equal(admit(adjacent, { built: true }), false, adjacent);
    }
  }
  const earth = ['src/alien-earth-english-v12.js'];
  for (let room = 9; room <= 70; room++) {
    earth.push('assets/raster-v12/room-r' + String(room).padStart(2, '0') + '.png');
  }
  for (const path of earth) {
    sources.push('modules/alien-earth/v12/' + path);
    media.push('dlc/alien-earth/v12/' + path);
  }
  for (const path of [...sources, ...media]) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), media.includes(path), path);
    const adjacent = path.replace(/(\.[^.]+)$/, '-extra$1');
    assert.equal(admit(adjacent), false, adjacent);
    assert.equal(admit(adjacent, { built: true }), false, adjacent);
  }
});

test('PASS11 distributes only the sixteen reviewed River backdrops, byte-identical to their source studies', () => {
  const base = 'dlc/fleuve-de-la-douleur/visual-v1/';
  const rooms = [
    'pad', 'airlock', 'concourse', 'mess', 'records', 'pump', 'wash', 'garage',
    'ops', 'hab', 'recreation', 'isolation', 'science', 'survey', 'stores', 'service'
  ];
  const digests = new Set();
  for (const room of rooms) {
    const study = base + 'bible/production/' + room + '-study-v1.png';
    const plane = base + 'planes/' + room + '.png';
    assert.equal(admit(study), true, study);
    assert.equal(admit(study, { built: true }), false, study);
    assert.equal(admit(plane), true, plane);
    assert.equal(admit(plane, { built: true }), true, plane);
    assert.equal(admit(base + 'planes/' + room + '-extra.png'), false);
    assert.equal(admit(base + 'planes/' + room + '-extra.png', { built: true }), false);
    const digest = sha(read(study));
    assert.equal(sha(read(plane)), digest, room);
    digests.add(digest);
  }
  assert.equal(digests.size, 16);
});
