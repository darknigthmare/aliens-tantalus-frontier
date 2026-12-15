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
const name = 'BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213';
const receipts = audit[name];
const laterNames = ['BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215', 'BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214', 'BIBLES_PASS23_QA_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214', 'BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213', 'BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213'];
const latest = (path, digest) => audit.reviewedPostPasse12Tail20261205(path, digest);
const previous = audit.BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212;
const terminal = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const recovery = 'scripts/post-passe12-recovery-20261205.mjs';
const priorTest = 'scripts/verify-bibles-continuation-pass11-20261212.mjs';
const currentTest = 'scripts/verify-bibles-continuation-pass12-20261213.mjs';
const report = 'docs/development/BIBLES_CONTINUATION_PASS12_20261213.json';
const workbook = 'docs/development/TANTALUS_SUIVI_BIBLES_PASS12_20261213.xlsx';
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

test('PASS12 preserves the complete PASS11 terminal, 46 successor tables, 23 inverse blocks and four prior tests', () => {
  assert.equal(audit.BIBLES_CONTINUATION_PASS12_BASELINE_20261213, 'dc1c5bd65e9596fdfc84a2844027613a00bb96b9');
  let prior = read(terminal).toString('utf8');
  for (const link of laterNames) {
    for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind, link);
    prior = prior.replace(', ' + link + '];', '];');
  }
  for (const kind of ['LINK', 'CHAIN CHECK', 'RUNTIME CHECK']) prior = stripNewBlock(prior, kind);
  assert.equal(sha(prior.replace(', ' + name + '];', '];')), '5f0dc25a9c4289765bab9b58a224b25da0e6d67b3dd271ce43d8fea2c04181dd');
  const publishedRecovery = laterNames.reduce((text, link) => stripNewBlock(text, 'RECOVERY', link), read(recovery).toString('utf8'));
  const oldRecovery = stripNewBlock(publishedRecovery, 'RECOVERY');
  assert.equal((oldRecovery.match(/^\/\/ BEGIN POST-PASSE-12 RECOVERY /gm) || []).length, 23);
  assert.equal(sha(oldRecovery), 'e0a71966f2b11c30a53e7fbaefeb4427886d7eaf986ba421717fc7895fcc93bb');
  const oldTables = Object.keys(audit).filter(key => key !== name && !laterNames.includes(key) && typeof audit[key] === 'object');
  assert.equal(oldTables.filter(key => key.includes('SUCCESSORS_')).length, 46);
  assert.equal(sha(JSON.stringify(oldTables.map(key => [key, audit[key], Object.isFrozen(audit[key])]))),
    '95e1bb900ce29ccef7823c53d33ed4d47f7f761a7c2fb6fe8234f1b627e5c6eb');
  assert.equal(Object.keys(previous).length, 72);
  assert.equal(sha(JSON.stringify(previous)), 'd64ae16569c0bb37628548ea71cae02ffd422a9c6ce31ad89055616434780622');
  for (const [path, original] of [
    ['scripts/verify-bibles-continuation-pass8-20261210.mjs', 'e09c79283285f5e6db24ac41a401b9bd27670713f93f866333d60833704d3d0f'],
    ['scripts/verify-bibles-continuation-pass9-20261212.mjs', '65e339ab782bedd7a988bb233933bd1de33b0ba67e23d72b270ccd73d8370666'],
    ['scripts/verify-bibles-continuation-pass10-20261212.mjs', '32dc9b9e658e2063f66ed7f1cd991b958f0bc5a1a86fc00989efec2fb062b52b'],
    [priorTest, '39c7cd1b892040b2d935b0584cfc4a78e796d3505b37ab92e33ce1ceaf2806d1']
  ]) {
    assert.equal(receipts[path].previousSha256, original);
    assert.equal(sha(inverse(path, read(path), original)), original);
  }
});

test('PASS12 checks current bytes and exact inverses independently of Git, with no transfer of artistic approval', () => {
  assert.ok(Object.isFrozen(receipts));
  assert.equal(rows.length, 76);
  assert.equal(sha(JSON.stringify(receipts)), '68e679d648ca4433c6783036e033577799c098f85d4d7e6cc1473fda13cd3729');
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
  assert.deepEqual(audit.verifyBiblesContinuationPass12_20261213(), {
    successors: rows.length, historicalEvidenceTransferred: false, approved1to1: 0
  });
  const tampered = rows.at(-1)[0];
  assert.throws(() => audit.verifyBiblesContinuationPass12_20261213(path => path === tampered ? Buffer.from('tampered') : read(path)),
    /Unreviewed bibles pass 12 source bytes/);
});

test('PASS12 rejects forged, repeated and skipped predecessors but keeps immutable runtime views resumable', () => {
  const step = audit.reviewedBiblesContinuationPass12Digest20261213;
  const runtime = audit.avpHostRuntimeSources20261125;
  for (const [path, { previousSha256, currentSha256 }] of rows) {
    assert.equal(step(path, previousSha256), currentSha256, path);
    const forged = (previousSha256[0] === '0' ? '1' : '0') + previousSha256.slice(1);
    for (const bad of [forged, currentSha256, '0'.repeat(64)]) {
      assert.throws(() => step(path, bad), /Broken pass-11-to-bibles-pass-12/);
    }
    const starts = [previousSha256, currentSha256];
    if (Object.hasOwn(previous, path)) {
      const earlier = previous[path].previousSha256;
      assert.throws(() => step(path, earlier), /Broken pass-11-to-bibles-pass-12/);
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

test('PASS12 excludes reports, workbooks and test scripts from the game distribution', () => {
  assert.equal(admit('scripts', { directory: true }), true);
  assert.equal(admit('scripts', { directory: true, built: true }), false);
  for (const path of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs', 'scripts/verify-audit-v143.mjs']) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
  }
  const sourceOnly = [
    currentTest, report, workbook,
    'docs/development/PLAYER_ENSEMBLES_PASS12_20261213.json',
    'docs/development/MUSIC_PASS12_20261213.json',
    'docs/development/COVENANT_SURFACE_PASS12_20261213.json',
    'scripts/verify-music-pass12.mjs',
    'scripts/verify-player-ensembles-pass12.mjs',
    'scripts/verify-mer-routes-pass12-20261213.mjs',
    'scripts/verify-covenant-passages-pass12.mjs',
    'scripts/qa-player-ensembles-pass12.py',
    'scripts/compose-music-pass12.py',
    'scripts/qa-music-pass12.py',
    'docs/development/alien-earth-v12/PASS12_20261213.json',
    'scripts/qa-earth-records-pass12-20261213.py',
    'modules/alien-earth/v12/tests/records-pass12.test.mjs',
    'docs/mer-des-chagrins-20261126/GENERATION_0_10_10.json',
    'docs/mer-des-chagrins-20261126/VALIDATION_0_10_10.json',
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

test('PASS12 includes the music, equipment, route and DLC checks in the release runner', () => {
  const scripts = JSON.parse(read('package.json')).scripts;
  const command = scripts['test:bibles:continuation:20261213:pass12'];
  assert.ok(command.startsWith('node --test '));
  const members = command.slice('node --test '.length).split(/\s+/);
  const released = collectReleaseTestsV143(scripts);
  for (const testFile of [
    'scripts/verify-bibles-continuation-pass12-20261213.mjs',
    'scripts/verify-music-pass12.mjs',
    'scripts/verify-player-ensembles-pass12.mjs',
    'scripts/verify-mer-routes-pass12-20261213.mjs',
    'scripts/verify-covenant-passages-pass12.mjs',
    'scripts/verify-river-of-pain-integration.mjs',
    'scripts/verify-river-of-pain-sprites.mjs',
    'scripts/verify-covenant-integration-v011.mjs',
    'scripts/verify-covenant-sprites-v011.mjs',
    'modules/alien-earth/v12/tests/*.test.mjs',
  ]) {
    assert.equal(members.filter(path => path === testFile).length, 1, testFile);
    const file = testFile.replace('*.test.mjs', 'records-pass12.test.mjs');
    assert.equal(released.filter(path => path === file).length, 1, file);
    assert.ok(read(file).length > 0, file);
  }
});

test('PASS12 limits the offline score module and audio paths to the reviewed names', () => {
  const themes = [
    'mission', 'inquiry', 'contact', 'convoy', 'colony', 'siege', 'asphodel',
    'cassius', 'orbital', 'depot', 'relay', 'freight', 'survivors', 'deep',
    'queens', 'synthetics', 'choir', 'builders', 'sleeper', 'fever', 'company',
    'titan', 'archives', 'legacy', 'hearing', 'reserve',
  ];
  const filter = createBuildAssetFilter(process.cwd());
  const folder = 'assets/audio/music';
  assert.equal(admit(folder, { directory: true, built: true }), true);
  assert.equal(filter(resolve(folder)), true);
  assert.equal(new Set(themes).size, 26);
  const music = themes.map(id => folder + '/' + id + '.webm');
  for (const path of ['src/music-score-pass12.js', ...music]) {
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

test('PASS12 packages only reviewed files at the public DLC paths', () => {
  const media = [
    'dlc/sea-of-sorrows-visual/sprites/backdrop/home.png',
    'dlc/sea-of-sorrows-visual/sprites/backdrop/ship.png',
    'dlc/sea-of-sorrows-visual/sprites/backdrop/armory.png',
    'dlc/sea-of-sorrows-visual/sprites/backdrop/derelict.png',
    'dlc/sea-of-sorrows-visual/sprites/backdrop/alien.png',
    'dlc/sea-of-sorrows-visual/sprites/backdrop/ossuary.png',
    'dlc/sea-of-sorrows-visual/sprites/backdrop/silica.png',
    'dlc/sea-of-sorrows-visual/sprites/backdrop/hive.png',
    'dlc/sea-of-sorrows-visual/sprites/backdrop/stairs.png',
    'dlc/sea-of-sorrows-visual/sprites/backdrop/queen.png',
  ];
  const earth = [
    'src/alien-earth-records-pass12.js',
    'assets/raster-v12/sullivan-idle.png',
    'assets/raster-v12/field-xeno-maginot.png',
    'assets/raster-v12/field-xeno-neverland.png',
    'assets/raster-v12/field-eye-caged.png',
    'assets/raster-v12/field-eye-host.png',
    'assets/raster-v12/facehugger-left.png',
    'assets/raster-v12/fly-left.png',
    'assets/raster-v12/orchid-opening.png',
  ];
  for (const suffix of earth) {
    const path = 'modules/alien-earth/v12/' + suffix;
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
    media.push('dlc/alien-earth/v12/' + suffix);
  }
  for (const path of media) {
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), true, path);
    const adjacent = path.replace(/(\.[^.]+)$/, '-extra$1');
    assert.equal(admit(adjacent), false, adjacent);
    assert.equal(admit(adjacent, { built: true }), false, adjacent);
  }
});

test('PASS12 keeps the River production studies private and their playable copies byte-identical', () => {
  const base = 'dlc/fleuve-de-la-douleur/visual-v1/';
  const rooms = [
    'briefing', 'jorden', 'power', 'road', 'plateau', 'derelict',
    'processor6', 'approach', 'lift', 'hive', 'coolant', 'vent_hab',
    'vent_med', 'vent_survey', 'refuge', 'hangar', 'shuttle', 'relay',
    'clinic_store', 'pantry', 'biomed', 'aerial', 'workshop', 'drain',
    'nest', 'armory', 'derelict_gallery', 'pilot_chamber', 'egg_vault', 'med',
    'greenhouse',
  ];
  const documentary = [
    'salvage-bay', 'salvage-shuttle', 'orbital-medical',
    'dropship-arrival', 'salvage-flight-deck', 'earth',
    'sheet-mineraux', 'sheet-ateliers', 'sheet-habitats',
    'sheet-postes', 'sheet-passages', 'sheet-soins',
    'sheet-recoins', 'sheet-lampes', 'sheet-machines',
    'sheet-indices', 'sheet-signes', 'sheet-secours',
    'sheet-transports', 'sheet-canot',
  ];
  const studyPath = name => base + 'bible/production/' + name + '-study-v1.png';
  for (const name of documentary) {
    const path = studyPath(name);
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), false, path);
    assert.equal(admit(path.replace('.png', '-extra.png')), false, path);
    assert.ok(read(path).length > 0, path);
  }
  const aliases = new Map([['med', 'medlab'], ['derelict', 'derelict-threshold']]);
  const digests = new Set();
  for (const room of rooms) {
    const study = studyPath(aliases.get(room) ?? room.replaceAll('_', '-'));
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
  assert.equal(digests.size, 31);
});

test('PASS12 publishes the individual reviewed River prop PNGs', () => {
  const props = [
    'tractor', 'shuttle', 'rock', 'rock-fragment', 'survey-stake', 'screen',
    'map', 'radio-mast', 'hab-door', 'door-plaque', 'drawing', 'toy',
    'photo', 'tray', 'tools', 'pallet', 'transformer', 'coil',
    'tower', 'cocoon', 'trace-mark', 'blanket', 'ration', 'seat',
    'planter', 'sign', 'panel',
  ];
  const digests = new Set();
  for (const prop of props) {
    const stem = 'dlc/fleuve-de-la-douleur/visual-v1/assets/prop-' + prop;
    const path = stem + '.png';
    assert.equal(admit(path), true, path);
    assert.equal(admit(path, { built: true }), true, path);
    assert.equal(admit(stem + '-extra.png'), false, path);
    assert.equal(admit(stem + '-extra.png', { built: true }), false, path);
    digests.add(sha(read(path)));
  }
  assert.equal(digests.size, 27);
});
