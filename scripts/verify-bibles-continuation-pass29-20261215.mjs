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
const name = 'BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215';
const receipts = audit[name];
const previous = audit.BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass28-20261215.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass29-20261215.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS29_20261215.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS29_20261215.xlsx';
const rows = Object.entries(receipts);

function stripNewBlock(source, kind) {
  const marker = tag => '// ' + tag + ' POST-PASSE-12 ' + kind + ' ' + name;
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

test('PASS29 preserves the published PASS28 sources, 64 successor tables, 41 inverse blocks and twenty-one prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS29_BASELINE_20261215, '6a34213d720a29b429d72488dee18e5fabbe63d1');
  let prior = read(terminal).toString('utf8');
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '21680be28fca76d8433f309129c57600c00387ac848b61d5dd560c99e564bc25');
  const oldRecovery = stripNewBlock(read(recovery).toString('utf8'), 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 41);
  assert.equal(sha(oldRecovery), '763fbcd005f4a2527ae34fd2ce9007825d3b34c8ffc3fd71b94887b02f77e7d1');
  const oldTables = Object.keys(audit).filter(key => key !== name && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 64);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    'b642c9e4503f7ddf6fc9ce8526c65575d843845f23e1b1608dc725962c8f3972');
  assert.equal(audit.BIBLES_CONTINUATION_PASS28_BASELINE_20261215, 'e276bc6abd28a598b2f005a534ed986200bf7e91');
  assert.equal(Object.keys(previous).length, 45);
  assert.equal(sha(JSON.stringify(previous)), '5163c0c497732943422300121ad4551c9e205a268eb620737b21b304b7b23d88');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', '2af9c5bcbdc9da0c33c2ba7dd9e3963572deb0949d651977aaea4ad484e7edb6'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', 'f18b78f0cf30d33851534966e30e3098e2e8f82f7938570edc456c12b4594ae6'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '9d0635fabbedd11e1937fbbdf1a41dcdc69e256ebccb94245839f2018f7cab2e'],
    ['scripts/verify-bibles-continuation-pass11-20261212.mjs', '55dd47b11f92f52a486b6c20960451edcea03da6bd55b620b37e458fd8117560'],
    ['scripts/verify-bibles-continuation-pass12-20261213.mjs', '59184e02b1747721dd51c697c3818f79489755b72dba549b5d518f7fa0920a42'],
    ['scripts/verify-bibles-continuation-pass13-20261213.mjs', 'e8dd856619a4b1da1ff4e772d471da383824a12914a4062704684be6fb61168c'],
    ['scripts/verify-bibles-continuation-pass14-20261213.mjs', '748f488837cc8119b64116412d85e70acf07c199f4453b5e599003a178433250'],
    ['scripts/verify-bibles-continuation-pass15-20261214.mjs', 'c72413cefa10b4a8cfeb8de986dbe04ca0bc29cadee4f61efe7222d8e1c73404'],
    ['scripts/verify-bibles-continuation-pass16-20261214.mjs', '3fadec53643781246cb2b9a7b86389dc4844d25ce80444a41fe338fa5eadf4d2'],
    ['scripts/verify-bibles-continuation-pass17-20261214.mjs', '27c8f7460d658ceffa280972883dd6435ec541c6a3b2ac9e67d15ca55f4514b6'],
    ['scripts/verify-bibles-continuation-pass18-20261214.mjs', '7dd144c3f8acba3ae3e385f666cf5b07f197268d0ec551a6d46836082018b7c2'],
    ['scripts/verify-bibles-continuation-pass19-20261214.mjs', 'd2c63d08a802bc67d13c654e6072e1daed0516dfd955302ca2745612cedb184b'],
    ['scripts/verify-bibles-continuation-pass20-20261214.mjs', '14d27d227754f8c60db03cec1971f6dac7bf5abcd0f31913a61288dfa3242568'],
    ['scripts/verify-bibles-continuation-pass21-20261214.mjs', '22285de6d88f5139ad5205fe84869e5a1b5a90d8573b035c9c28155cbfbe2694'],
    ['scripts/verify-bibles-continuation-pass22-20261214.mjs', '6ce5190745bd82fa91bbb2cc714d9a0a415eae32fa797566fc892c1565403f37'],
    ['scripts/verify-bibles-continuation-pass23-20261214.mjs', '39e6fb567b49b2334e6545e8e51babb50254a13a920c7775280d44704e079069'],
    ['scripts/verify-bibles-continuation-pass24-20261214.mjs', 'e99d9faf22f107eb1600484f053ce875003fc584ae45c38c897a75cd49e4f495'],
    ['scripts/verify-bibles-continuation-pass25-20261215.mjs', '1df1f2dcd31e7b5cc4ee99a5264d3d7fb71a68cfa57e46fd4c437166a4b6689f'],
    ['scripts/verify-bibles-continuation-pass26-20261215.mjs', '28cc735ef2a8858ffa0e544bbcc936235890d247041037048fee0aab416fbf23'],
    ['scripts/verify-bibles-continuation-pass27-20261215.mjs', '6c85a85adc9b8774519fd49a8528f35ac43c854954f7cd192a9058e65a82d650'],
    [priorTest, 'b07883bf75cf524684b355719bb6f39ecf39551b956da8ca98c1227c010f6819'],
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS29 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 49);
  assert.equal(sha(JSON.stringify(receipts)), '4f8b0fe5873cc71961822c611378ed8f12bc54806c7f226b295bf2d71456a8ab');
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
    assert.equal(sha(bytes), currentSha256, path);
    assert.equal(sha(inverse(path, bytes, previousSha256)), previousSha256, path);
    const forged = Buffer.concat([bytes, Buffer.from('\n')]);
    assert.throws(() => inverse(path, forged, previousSha256), /Unreviewed post-passe-12 bytes/);
  }
  assert.deepEqual(audit.verifyBiblesContinuationPass29_20261215(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass29_20261215(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 29 source bytes/);
});

test('PASS29 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass29Digest20261215;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-28-to-bibles-pass-29/);
    }
    const starts = [previousSha256, currentSha256];
    if (previous[path]) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-28-to-bibles-pass-29/);
      starts.push(earlier);
    }
    for (const digest of starts) {
      const input = Object.freeze({ [path]: digest }), output = runtime(input);
      assert.deepEqual(input, { [path]: digest });
      assert.deepEqual(output, { [path]: currentSha256 }, path);
      assert.ok(Object.isFrozen(output));
      assert.deepEqual(runtime(output), output);
    }
    assert.throws(() => runtime({ [path]: forged }), { code: 'ERR_ASSERTION' });
  }
  assert.equal(step('src/unlisted.js', 'unlisted'), 'unlisted');
  assert.deepEqual(runtime({ 'src/unlisted.js': 'unlisted' }), { 'src/unlisted.js': 'unlisted' });
});

test('PASS29 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_25.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_25.json',
    'scripts/completion-pass29.mjs',
    'scripts/qa-mer-cross-pass29.py',
    'scripts/qa-mer-doors-pass29.py',
    'scripts/qa-mer-galerie-pass29.py',
    'scripts/verify-completion-pass29.mjs',
    'scripts/verify-mer-cross-pass29.mjs',
    'scripts/verify-mer-doors-pass29.mjs',
    'scripts/verify-mer-edition-pass29-20261215.mjs',
    'scripts/verify-mer-galerie-pass29.mjs',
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

test('PASS29 includes historical dashboards, crew, campaign walks, music and DLC checks in the release runner', async () => {
  const { readdir } = await import('node:fs/promises');
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261215:pass29'];
  assert.ok(command.startsWith('node --test '));
  assert.equal(scripts['stats:bibles'], 'node scripts/completion-pass29.mjs');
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
    'scripts/verify-bibles-continuation-pass29-20261215.mjs',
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
    'scripts/verify-completion-pass29.mjs',
    'scripts/verify-mer-edition-pass29-20261215.mjs',
    'scripts/verify-mer-cross-pass29.mjs',
    'scripts/verify-mer-galerie-pass29.mjs',
    'scripts/verify-mer-doors-pass29.mjs',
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

test('PASS29 restores the published PASS19 to PASS28 dashboards from their historical sources', async () => {
  const versions = [
    ['19', '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e'],
    ['20', 'f908ddc9d8ef16d38deb3b60ba7121f239d57a1c42360371a64ff4ddd7d4b65f'],
    ['21', '9e43536db179b3e889531548aa4d693becd3ba1cb775d0b2ffd86f3572cf3a4c'],
    ['22', '8e957b95eaa336288b39c179b4ac602bc78f47ffa8a01f2febbd8904b9b90413'],
    ['23', '70461369d9fc814e9c23745d1095e26ef3933bf0d084300b9fcbc1baa5741bc9'],
    ['24', '2bb4625be06f3ca34d5d6f95be5e08876ceab974b25ef4272858879c78cd4f06'],
    ['25', '6101b51c7aac3d4a88f08042fa702afc5860729946ff67dac171e38a8245e84d'],
    ['26', 'a3ad93a72d5502e7a9e267958a0d949118b074d3feac4f8b1f3b5c10cc04f059'],
    ['27', '4badb8a29a3ec3de5961d3364177b5f70fbb0d6afb9b713158dd1e2ce620bc5a'],
    ['28', '11c4b9d82a82b5a7036322b08604d86cab70d8b5abb6574f07f087bf2860a322']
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

test('PASS29 pins new source files separately from successors of existing files', () => {
  const additions = {
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-cross-land.png': '680de59e2041299469a0ed117b36747762d7ee5f401a1ab52be987d1a55990bf',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-cross-lift.png': 'd32a74a8afa1ab8133551739f74869530a93563bd821fb35bf7c7f366f29431e',
    'dlc/sea-of-sorrows-visual/sprites/characters/decker-cross-stride.png': '8e208f2fb7da74bcf8a8a50de4c30c89c61f2c19dd4f5d0f6e1759a991d097c1',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_25.json': '20c989ce322881d5c07d927a96cede5696d8796fe7b61271f2f5cf5983bbb664',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_25.json': 'd3078ee3738ea032e08b3222cce4eac817c20331d4cd9ca8903f773325e5ced1',
    'scripts/completion-pass29.mjs': '98ba45717cdb0af710f3ec969bb5e9ba4ef815bc1a23a50d151b0c8c6050eda3',
    'scripts/qa-mer-cross-pass29.py': '18ce836c182c7b88777c90bee2a5cf2d61a38213a89d37db210f840e8e0e4533',
    'scripts/qa-mer-doors-pass29.py': '8f90e37391767c4a1549d5589f7ae79be1d7fce126c42d870c0be69d2ede28df',
    'scripts/qa-mer-galerie-pass29.py': 'd61af0d6e2653b2df1f5a6aab3f7ff85ceefed168e0c9b6b051ebdbe8f650751',
    'scripts/verify-completion-pass29.mjs': '85749a0869f98b090d8296140dca3a0a8ae742edbc8af9e2dc2fa7c23e380466',
    'scripts/verify-mer-cross-pass29.mjs': 'fe4fd112c965287101d5234fd3989c4cf666c90decf3b285294f2725ebbe5972',
    'scripts/verify-mer-doors-pass29.mjs': 'cc1441eb034ba44287400fe7be2e1b91d7b8cfe332b7b68c265000190bddc7f4',
    'scripts/verify-mer-edition-pass29-20261215.mjs': '6339bf12d455fe23aa28c62c5385c9cd10efde2b5038833e95b3da43427fc3b9',
    'scripts/verify-mer-galerie-pass29.mjs': '82046ca02b5265faed67407a4f1fecc6ac0d5483cd98752d780ab8fa88660679',
  };
  assert.ok(Object.keys(additions).length > 0);
  for (const [path, digest] of Object.entries(additions)) {
    assert.ok(!Object.hasOwn(receipts, path), path);
    assert.equal(sha(read(path)), audit.reviewedPostPasse12Tail20261205(path, digest), path);
  }
});

test('PASS29 reproduces all thirty published dashboard exports without rewriting the archives', async () => {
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
    ['28',
      'fab53ce47f6bb97e11edb0cbe130c82b75b4bdf3e1cd4a6201a6248d9f7b4051',
      '549690130766c0280f5c7d786c1d902afe284372715cd3380949a260af819af5',
      'e432d3678fd79bc11a9632c3fb086fb2e55fa3c38870467f00bbe4868a359163'],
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

test('PASS29 restores the published Sea ledger and traces each change to its previous evidence', () => {
  const path = 'docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json';
  const original = '4e95ee0864069dee4fd696b09f14b0e51672ff20e82cb8164e19a5ff120d0302';
  assert.equal(receipts[path].previousSha256, original);
  const bytes = read(path);
  const earlier = JSON.parse(inverse(path, bytes, original));
  const current = JSON.parse(bytes);
  const [archive, ...history] = current.editionHistory;
  assert.equal(archive.version, '0.10.24');
  assert.equal(archive.publishedCommit, audit.BIBLES_CONTINUATION_PASS29_BASELINE_20261215);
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
  assert.equal(pending.length, 34);
  const revised = [];
  assert.equal(current.currentEdition.version, '0.10.25');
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
    assert.equal(prior.status, 'partially-implemented', row.id);
    assert.equal(row.status, prior.status, row.id);
    assert.notEqual(row.note, prior.note, row.id);
    revised.push(row.id);
  }
  assert.deepEqual(revised.sort(), [
    'MER-LIEU-s37-W04', 'MER-PERS-decker-W02', 'MER-PERS-parasite-normal-W01',
    'MER-PERS-parasite-royal-W01', 'MER-PLANETE-earth-W02', 'MER-PLANETE-lv178-W02'
  ]);
  assert.equal(updated.filter(row => row.status !== resolved).length, pending.length);
  const actor = updated.find(row => row.id === 'MER-PERS-decker-W02');
  assert.deepEqual([...actor.assetIds].sort(), ['land', 'lift', 'stride'].map(pose => 'characters/decker-cross-' + pose));
  assert.equal(current.currentEdition.canonicalOneToOneCertified, false);
});

test('PASS29 reconciles Sea image paths and hashes against the preceding manifest and the generation record', () => {
  const spritePath = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
  const published = 'bc3d582246617c0e919c16b7141b67c9e74af75b34428db7d748dbdf5d552a9b';
  assert.equal(receipts[spritePath].previousSha256, published);
  const bytes = read(spritePath);
  const old = JSON.parse(inverse(spritePath, bytes, published)).assets;
  const catalog = JSON.parse(bytes).assets;
  const generation = JSON.parse(read('docs/mer-des-chagrins-20261126/GENERATION_0_10_25.json'));
  assert.equal(generation.parentCommit, audit.BIBLES_CONTINUATION_PASS29_BASELINE_20261215);
  assert.equal(generation.canonicalOneToOneCertified, false);
  assert.equal(generation.pixelEditing, false);
  assert.equal(old.length, 296);
  assert.equal(generation.assets.length, 3);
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
  const sources = new Set(['lift', 'stride', 'land'].map(pose => 'characters/decker-cross-' + pose));
  const checked = new Set();
  for (const asset of generation.assets) {
    const { id, path, sha256, sizeBytes, width, height, referenceSourcePath, referenceSha256 } = asset;
    assert.equal(referenceSourcePath, 'dlc/sea-of-sorrows-visual/sprites/characters/decker-walk-a.png', id);
    assert.equal(path, 'dlc/sea-of-sorrows-visual/sprites/' + id + '.png', id);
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
  assert.equal(checked.size, 1);
});

test('PASS29 preserves the public boundary of all 318 previous Sea runtime entries', () => {
  const root = 'dlc/sea-of-sorrows-visual/';
  const manifest = root + 'RUNTIME_MANIFEST.json';
  const original = '440e4c0bc61c7a0fc6e06c8203f311225c318a67b4dcee9d0f6f226a777c0074';
  assert.equal(receipts[manifest].previousSha256, original);
  const bytes = read(manifest);
  const before = JSON.parse(inverse(manifest, bytes, original));
  const after = JSON.parse(bytes);
  assert.equal(before.revision, '0.10.24');
  assert.equal(after.revision, '0.10.25');
  assert.equal(after.originalRuntimeTree, before.originalRuntimeTree);
  const items = new Map(after.files.map(item => [item.path, item]));
  assert.equal(items.size, after.files.length);
  assert.equal(before.files.length, 318);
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
  const generation = JSON.parse(read('docs/mer-des-chagrins-20261126/GENERATION_0_10_25.json'));
  const priorGeneration = JSON.parse(read('docs/mer-des-chagrins-20261126/GENERATION_0_10_24.json'));
  const excluded = [...priorGeneration.supersededCandidates, ...generation.supersededCandidates];
  assert.ok(excluded.length > 0);
  for (const item of excluded) {
    assert.equal(item.admitted, false, item.id);
    assert.ok(!after.files.some(entry => entry.sha256 === item.sha256), item.id);
  }
  assert.equal(generation.admittedPngs, generation.assets.length);
  assert.equal(generation.successfulImageCalls, generation.admittedPngs + generation.supersededCandidates.length);
  assert.deepEqual([...items.keys()].sort(), generation.assets.map(item => item.path).sort());
  for (const [path, entry] of items) {
    const data = read(path);
    assert.equal(entry.public, true, path);
    assert.equal(entry.sizeBytes, data.length, path);
    assert.equal(entry.sha256, sha(data), path);
    for (const built of [true, false]) assert.equal(admit(path, { built }), true, path);
  }
  for (const name of ['equipment-ui.js', 'equipment-ui.css']) {
    const path = root + 'src/' + name;
    assert.ok(Object.hasOwn(receipts, path), path);
    assert.equal(admit(path, { built: true }), true, path);
    assert.equal(admit(root + 'src/copy-' + name, { built: true }), false, path);
  }
});

test('PASS29 maps the 59 published campaign links to the checked directions and civil arrivals', () => {
  const validation = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_25.json'));
  const campaign = 'dlc/sea-of-sorrows/data/campaign.json';
  const core = 'dlc/sea-of-sorrows/src/core.js';
  const data = read(campaign);
  assert.equal(sha(data), '9e6a975031967dc2a18709f24e6cc23523c2418c827c8af6ac09a63e6a0bddf0');
  assert.equal(sha(read(core)), '987dfd21417803619c2dfbe655f9daba090684d88a27ae3f406cf7988fb7001d');
  assert.equal(validation.parentCommit, audit.BIBLES_CONTINUATION_PASS29_BASELINE_20261215);
  assert.equal(validation.originalCampaignChanged, false);
  const { rooms, edges } = JSON.parse(data);
  assert.equal(rooms.length, 50);
  assert.equal(edges.length, 59);
  const expected = new Map();
  for (const edge of edges) {
    expected.set(edge.id + '-a', [edge.a, edge.b]);
    if (edge.bidirectional) expected.set(edge.id + '-b', [edge.b, edge.a]);
  }
  assert.equal(expected.size, 113);
  const portals = new Map();
  for (const room of rooms) {
    for (const door of room.doors) {
      assert.deepEqual(expected.get(door.id), [room.id, door.to], door.id);
      assert.ok(!portals.has(door.id), door.id);
      portals.set(door.id, door.portal);
    }
  }
  assert.equal(portals.size, expected.size);
  const { cross, doors } = validation;
  for (const mode of ['HYBRID', 'CLASSIC']) {
    const pending = new Map(expected);
    for (const { id, room, to, mount, type } of doors.modes[mode].doors) {
      assert.deepEqual(pending.get(id), [room, to], id);
      assert.equal(mount, portals.get(id).mount, id);
      assert.equal(type, portals.get(id).type, id);
      pending.delete(id);
    }
    assert.equal(pending.size, 0, mode);
    const arrivals = cross.cases.filter(row => row.mode === mode);
    assert.equal(arrivals.length, 12, mode);
    assert.equal(new Set(arrivals.map(row => row.id)).size, arrivals.length);
    for (const { id, from, to } of arrivals) {
      assert.deepEqual(expected.get(id), [from, to], id);
      assert.notEqual(to, 's03', id);
    }
  }
});
