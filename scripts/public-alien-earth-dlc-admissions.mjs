import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readFile, readdir, lstat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const EARTH_MODULE_ROOT_V12 = 'modules/alien-earth/v12';
export const EARTH_RUNTIME_ROOT_V12 = 'dlc/alien-earth/v12';
export const EARTH_RECOVERY_V11 = 'modules/alien-earth/RECOVERY_V11.json';
export const EARTH_RECOVERY_SHA256_V11 = 'e19aa945cb860e57503e41e81c019bb91b40e33198042ebec5c3308d387d199d';
export const EARTH_ARCHIVE_SHA256_V11 = 'c6402939c7e3085609b191848f710cd2efe84c5bfe6547a2cf95ca39494c38f3';
export const EARTH_JS_FILES_V12 = Object.freeze([
  'src/alien-earth-containment-art-v5.js', 'src/alien-earth-containment-v5.js',
  'src/alien-earth-core.js', 'src/alien-earth-data.js', 'src/alien-earth-ducts-art-v7.js',
  'src/alien-earth-ducts-v7.js', 'src/alien-earth-fidelity-v10.js', 'src/alien-earth-fidelity-v11.js',
  'src/alien-earth-english-v12.js', 'src/alien-earth-investigations-v8.js', 'src/alien-earth-raster-v12.js',
  'src/alien-earth-relay-art-pass20.js',
  'src/alien-earth-guides-pass21.js',
  'src/alien-earth-relays-pass20.js',
  'src/alien-earth-signals-pass19.js',
  'src/alien-earth-gestures-pass18.js',
  'src/alien-earth-strides-pass17.js',
  'src/alien-earth-cycles-pass14.js',
  'src/alien-earth-cycles-pass13.js',
  'src/alien-earth-records-pass12.js',
  'src/alien-earth-reference-art-v10.js', 'src/alien-earth-reference-art-v11.js',
  'src/alien-earth-renderer.js', 'src/alien-earth-scenery-v2.js', 'src/alien-earth-scenery-v3.js',
  'src/alien-earth-scenery-v4.js', 'src/alien-earth-security-art-v9.js', 'src/alien-earth-security-v9.js',
  'src/alien-earth-sensors-art-v6.js', 'src/alien-earth-sensors-v6.js',
  'src/alien-earth-services-v4.js', 'src/alien-earth-storage-v2.js', 'src/alien-earth-ui.js',
  'src/dlc-voice-v188.js', 'src/dlc-voice-texts-v188.js',
]);
// Closed runtime admission: files must exist and match the checked-out source.
export const EARTH_RASTER_FILES_V12 = Object.freeze([
  'assets/raster-v12/cycle-leap-left.png',
  'assets/raster-v12/cycle-leap-right.png',
  'assets/raster-v12/cycle-maginot-left.png',
  'assets/raster-v12/cycle-maginot-right.png',
  'assets/raster-v12/cycle-neverland-left.png',
  'assets/raster-v12/cycle-neverland-right.png',
  'assets/raster-v12/cycle-swell-left.png',
  'assets/raster-v12/cycle-swell-right.png',
  'assets/raster-v12/cycle-tick-left.png',
  'assets/raster-v12/cycle-tick-right.png',
  'assets/raster-v12/earth-day.png',
  'assets/raster-v12/earth-night.png',
  'assets/raster-v12/vehicle-ambulance.png',
  'assets/raster-v12/vehicle-launch.png',
  'assets/raster-v12/kirsh-signal.png',
  'assets/raster-v12/siberian-signal.png',
  'assets/raster-v12/curly-signal.png',
  'assets/raster-v12/nibs-signal.png',
  'assets/raster-v12/smee-signal.png',
  'assets/raster-v12/slightly-signal.png',
  'assets/raster-v12/clem-signal.png',
  'assets/raster-v12/teng-signal.png',
  'assets/raster-v12/petrovich-signal.png',
  'assets/raster-v12/morrow-signal.png',
  'assets/raster-v12/yutani-signal.png',
  'assets/raster-v12/rashidi-signal.png',
  'assets/raster-v12/tootles-signal.png',
  'assets/raster-v12/rahim-signal.png',
  'assets/raster-v12/chibuzo-signal.png',
  'assets/raster-v12/sullivan-signal.png',
  'assets/raster-v12/zaveri-signal.png',
  'assets/raster-v12/shmuel-signal.png',
  'assets/raster-v12/malachite-signal.png',
  'assets/raster-v12/atom-signal.png',
  'assets/raster-v12/kirsh-relay.png',
  'assets/raster-v12/siberian-relay.png',
  'assets/raster-v12/curly-relay.png',
  'assets/raster-v12/nibs-relay.png',
  'assets/raster-v12/smee-relay.png',
  'assets/raster-v12/slightly-relay.png',
  'assets/raster-v12/clem-relay.png',
  'assets/raster-v12/teng-relay.png',
  'assets/raster-v12/petrovich-relay.png',
  'assets/raster-v12/morrow-relay.png',
  'assets/raster-v12/yutani-relay.png',
  'assets/raster-v12/rashidi-relay.png',
  'assets/raster-v12/tootles-relay.png',
  'assets/raster-v12/rahim-relay.png',
  'assets/raster-v12/chibuzo-relay.png',
  'assets/raster-v12/sullivan-relay.png',
  'assets/raster-v12/zaveri-relay.png',
  'assets/raster-v12/shmuel-relay.png',
  'assets/raster-v12/malachite-relay.png',
  'assets/raster-v12/atom-relay.png',
  'assets/raster-v12/joe-relay.png',
  'assets/raster-v12/arthur-relay.png',
  'assets/raster-v12/sylvia-relay.png',
  'assets/raster-v12/curly-neverland-relay.png',
  'assets/raster-v12/boy-relay.png',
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
  'assets/raster-v12/wendy-walk-left.png',
  'assets/raster-v12/wendy-walk-right.png',
  'assets/raster-v12/wendy-run-left.png',
  'assets/raster-v12/wendy-run-right.png',
  'assets/raster-v12/cycle-bloom.png',
  'assets/raster-v12/cycle-crawl-left.png',
  'assets/raster-v12/cycle-crawl-right.png',
  'assets/raster-v12/cycle-flight-left.png',
  'assets/raster-v12/cycle-flight-right.png',
  'assets/raster-v12/cycle-host-left.png',
  'assets/raster-v12/cycle-host-right.png',
  'assets/raster-v12/cycle-observation.png',
  'assets/raster-v12/facehugger-left.png',
  'assets/raster-v12/fly-left.png',
  'assets/raster-v12/orchid-opening.png',
  'assets/raster-v12/sullivan-idle.png',
  'assets/raster-v12/field-xeno-maginot.png',
  'assets/raster-v12/field-xeno-neverland.png',
  'assets/raster-v12/field-eye-caged.png',
  'assets/raster-v12/field-eye-host.png',
  'assets/raster-v12/mcsx.png', 'assets/raster-v12/species19-adult.png',
  'assets/raster-v12/facehugger-rest.png', 'assets/raster-v12/fly-hover.png',
  'assets/raster-v12/orchid-closed.png', 'assets/raster-v12/orchid-open.png',
  'assets/raster-v12/joe-mcsx-idle.png', 'assets/raster-v12/arthur-idle.png',
  'assets/raster-v12/wendy-idle.png', 'assets/raster-v12/kirsh-idle.png',
  'assets/raster-v12/curly-idle.png', 'assets/raster-v12/nibs-idle.png',
  'assets/raster-v12/curly-neverland-idle.png',
  'assets/raster-v12/morrow-idle.png', 'assets/raster-v12/sylvia-idle.png',
  'assets/raster-v12/boy-idle.png',
  'assets/raster-v12/smee-idle.png', 'assets/raster-v12/slightly-idle.png',
  'assets/raster-v12/tootles-idle.png',
  'assets/raster-v12/siberian-idle.png', 'assets/raster-v12/rashidi-idle.png',
  'assets/raster-v12/atom-idle.png',
  'assets/raster-v12/yutani-idle.png', 'assets/raster-v12/zaveri-idle.png',
  'assets/raster-v12/rahim-idle.png',
  'assets/raster-v12/clem-idle.png', 'assets/raster-v12/teng-idle.png',
  'assets/raster-v12/chibuzo-idle.png', 'assets/raster-v12/malachite-idle.png',
  'assets/raster-v12/shmuel-idle.png',
  'assets/raster-v12/petrovich-idle.png',
  'assets/raster-v12/zoo-cylinder.png', 'assets/raster-v12/zoo-console.png',
  'assets/raster-v12/zoo-lab-table.png', 'assets/raster-v12/zoo-cabinet.png',
  'assets/raster-v12/zoo-wall-light.png',
  'assets/raster-v12/zoo-wall-light-off.png',
  'assets/raster-v12/zoo-pipette.png',
  'assets/raster-v12/room-r01.png', 'assets/raster-v12/room-r02.png',
  'assets/raster-v12/room-r03.png', 'assets/raster-v12/room-r04.png',
  'assets/raster-v12/room-r05.png', 'assets/raster-v12/room-r06.png',
  'assets/raster-v12/room-r07.png', 'assets/raster-v12/room-r08.png',
  'assets/raster-v12/room-r09.png', 'assets/raster-v12/room-r10.png',
  'assets/raster-v12/room-r11.png', 'assets/raster-v12/room-r12.png',
  'assets/raster-v12/room-r13.png', 'assets/raster-v12/room-r14.png',
  'assets/raster-v12/room-r15.png', 'assets/raster-v12/room-r16.png',
  'assets/raster-v12/room-r17.png', 'assets/raster-v12/room-r18.png',
  'assets/raster-v12/room-r19.png', 'assets/raster-v12/room-r20.png',
  'assets/raster-v12/room-r21.png', 'assets/raster-v12/room-r22.png',
  'assets/raster-v12/room-r23.png', 'assets/raster-v12/room-r24.png',
  'assets/raster-v12/room-r25.png', 'assets/raster-v12/room-r26.png',
  'assets/raster-v12/room-r27.png', 'assets/raster-v12/room-r28.png',
  'assets/raster-v12/room-r29.png', 'assets/raster-v12/room-r30.png',
  'assets/raster-v12/room-r31.png', 'assets/raster-v12/room-r32.png',
  'assets/raster-v12/room-r33.png', 'assets/raster-v12/room-r34.png',
  'assets/raster-v12/room-r35.png', 'assets/raster-v12/room-r36.png',
  'assets/raster-v12/room-r37.png', 'assets/raster-v12/room-r38.png',
  'assets/raster-v12/room-r39.png', 'assets/raster-v12/room-r40.png',
  'assets/raster-v12/room-r41.png', 'assets/raster-v12/room-r42.png',
  'assets/raster-v12/room-r43.png', 'assets/raster-v12/room-r44.png',
  'assets/raster-v12/room-r45.png', 'assets/raster-v12/room-r46.png',
  'assets/raster-v12/room-r47.png', 'assets/raster-v12/room-r48.png',
  'assets/raster-v12/room-r49.png', 'assets/raster-v12/room-r50.png',
  'assets/raster-v12/room-r51.png', 'assets/raster-v12/room-r52.png',
  'assets/raster-v12/room-r53.png', 'assets/raster-v12/room-r54.png',
  'assets/raster-v12/room-r55.png', 'assets/raster-v12/room-r56.png',
  'assets/raster-v12/room-r57.png', 'assets/raster-v12/room-r58.png',
  'assets/raster-v12/room-r59.png', 'assets/raster-v12/room-r60.png',
  'assets/raster-v12/room-r61.png', 'assets/raster-v12/room-r62.png',
  'assets/raster-v12/room-r63.png', 'assets/raster-v12/room-r64.png',
  'assets/raster-v12/room-r65.png', 'assets/raster-v12/room-r66.png',
  'assets/raster-v12/room-r67.png', 'assets/raster-v12/room-r68.png',
  'assets/raster-v12/room-r69.png', 'assets/raster-v12/room-r70.png',
]);
export const EARTH_RUNTIME_FILES_V12 = Object.freeze(['index.html', 'earth.css', ...EARTH_JS_FILES_V12, ...EARTH_RASTER_FILES_V12]);
export const EARTH_CHANGED_ORIGINALS_V12 = Object.freeze([
  'index.html', 'earth.css', 'package.json', 'scripts/build.mjs', 'src/alien-earth-ui.js',
  'src/alien-earth-renderer.js', 'src/alien-earth-reference-art-v10.js', 'src/alien-earth-reference-art-v11.js',
]);
export const EARTH_SOURCE_ONLY_V12 = Object.freeze([
  EARTH_RECOVERY_V11,
  'scripts/build-alien-earth-dlc.mjs', 'scripts/public-alien-earth-dlc-admissions.mjs',
  'scripts/verify-alien-earth-integration-v12.mjs', 'scripts/qa-alien-earth-integration-v12.py',
  'scripts/qa-earth-walks-pass22-20261214.py',
  'scripts/qa-earth-guides-pass21-20261214.py',
  'scripts/qa-earth-relays-pass20-20261214.py',
  'scripts/qa-earth-signals-pass19-20261214.py',
  'scripts/qa-earth-gestures-pass18-20261214.py',
  'scripts/qa-earth-strides-pass17-20261214.py',
  'scripts/qa-earth-transfers-pass16-20261214.py',
  'scripts/qa-earth-atlas-pass15-20261214.py',
  'scripts/qa-earth-cycles-pass14-20261213.py',
  'scripts/qa-earth-cycles-pass13-20261213.py',
  'scripts/qa-earth-records-pass12-20261213.py',
  'scripts/qa-earth-english-pass11-20261212.py',
  'scripts/qa-earth-creatures-pass8-20261210.py', 'scripts/qa-earth-rooms-pass10-20261212.py',
  '.github/workflows/alien-earth-dlc.yml',
  'docs/development/ALIEN_EARTH_GITHUB_INTEGRATION_V12.md',
  'docs/development/alien-earth-v12/README.md', 'docs/development/alien-earth-v12/BIBLE.md',
  'docs/development/alien-earth-v12/CONTINUATION.md', 'docs/development/alien-earth-v12/manifest.json',
  'docs/development/alien-earth-v12/references.md', 'docs/development/alien-earth-v12/generation-ledger.json',
  'docs/development/alien-earth-v12/index.html', 'docs/development/alien-earth-v12/inventory.json',
  'docs/development/alien-earth-v12/PASS8_20261210.json', 'docs/development/alien-earth-v12/PASS10_20261212.json',
  'docs/development/alien-earth-v12/PASS22_20261214.json',
  'docs/development/alien-earth-v12/PASS21_20261214.json',
  'docs/development/alien-earth-v12/PASS20_20261214.json',
  'docs/development/alien-earth-v12/PASS19_20261214.json',
  'docs/development/alien-earth-v12/PASS18_20261214.json',
  'docs/development/alien-earth-v12/PASS17_20261214.json',
  'docs/development/alien-earth-v12/PASS16_20261214.json',
  'docs/development/alien-earth-v12/PASS15_20261214.json',
  'docs/development/alien-earth-v12/PASS14_20261213.json',
  'docs/development/alien-earth-v12/PASS13_20261213.json',
  'docs/development/alien-earth-v12/PASS12_20261213.json',
  'docs/development/alien-earth-v12/PASS11_20261212.json',
  'docs/development/alien-earth-v12/ENGLISH_PASS11_20261212.json',
  'docs/development/alien-earth-v12/qa/browser-report.json',
  'docs/development/alien-earth-v12/qa/test-report.json',
  'docs/development/alien-earth-v12/qa/raster-review.png',
  'docs/development/alien-earth-v12/qa/zoo-room.png',
  'docs/development/alien-earth-v12/qa/title-menu.png',
  EARTH_MODULE_ROOT_V12 + '/tests/lifecycle-v12.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/tests/raster-v12.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/tests/walks-pass22.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/tests/guides-pass21.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/tests/relays-pass20.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/tests/signals-pass19.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/tests/gestures-pass18.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-relay-art-pass20.js',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-guides-pass21.js',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-relays-pass20.js',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-signals-pass19.js',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-gestures-pass18.js',
  EARTH_MODULE_ROOT_V12 + '/tests/strides-pass17.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-strides-pass17.js',
  EARTH_MODULE_ROOT_V12 + '/tests/atlas-pass15.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/tests/cycles-pass14.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-cycles-pass14.js',
  EARTH_MODULE_ROOT_V12 + '/tests/cycles-pass13.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-cycles-pass13.js',
  EARTH_MODULE_ROOT_V12 + '/tests/records-pass12.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-records-pass12.js',
  EARTH_MODULE_ROOT_V12 + '/tests/english-v12.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-english-v12.js',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-raster-v12.js',
  EARTH_MODULE_ROOT_V12 + '/src/dlc-voice-v188.js',
  EARTH_MODULE_ROOT_V12 + '/src/dlc-voice-texts-v188.js',
]);
const checkoutRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const valid = path => typeof path === 'string' && path && !/[\\\x00-\x1f]/.test(path)
  && !path.startsWith('/') && path.split('/').every(p => p && p !== '.' && p !== '..');
const parents = files => new Set(files.flatMap(path => path.split('/').slice(0, -1).map((_, i) => path.split('/').slice(0, i + 1).join('/'))));
let recovery;
export function reviewedEarthRecoveryV11() {
  if (recovery) return recovery;
  const bytes = readFileSync(join(checkoutRoot, EARTH_RECOVERY_V11));
  assert.equal(sha(bytes), EARTH_RECOVERY_SHA256_V11, 'Unreviewed Earth recovery manifest');
  const data = JSON.parse(bytes);
  assert.equal(data.schemaVersion, 1); assert.equal(data.sourceArchive.sha256, EARTH_ARCHIVE_SHA256_V11);
  assert.equal(data.sourceArchive.bytes, 23895722); assert.equal(data.fileCount, 180); assert.equal(data.files.length, 180);
  const files = new Map();
  for (const entry of data.files) {
    assert.ok(valid(entry.path)); assert.match(entry.sha256, /^[a-f0-9]{64}$/);
    assert.ok(Number.isSafeInteger(entry.bytes) && entry.bytes >= 0);
    const path = EARTH_MODULE_ROOT_V12 + '/' + entry.path;
    assert.equal(files.has(path), false); files.set(path, Object.freeze({ ...entry, path }));
  }
  recovery = { files, directories: parents([...files.keys()]) }; return recovery;
}
export function earthRecoveryFileV11(path) {
  if (!valid(path) || !path.startsWith(EARTH_MODULE_ROOT_V12 + '/')) return null;
  const relative = path.slice(EARTH_MODULE_ROOT_V12.length + 1);
  if (EARTH_CHANGED_ORIGINALS_V12.includes(relative)) return null;
  return reviewedEarthRecoveryV11().files.get(path) || null;
}
export function publicEarthDlcPathAdmissionV12(path, { directory = false, built = false } = {}) {
  if (!valid(path)) return false;
  const runtime = EARTH_RUNTIME_FILES_V12.map(file => EARTH_RUNTIME_ROOT_V12 + '/' + file);
  const runtimeDirs = parents(runtime);
  if (runtime.includes(path)) return !directory;
  if (path === 'dlc/alien-earth' || path === EARTH_RUNTIME_ROOT_V12 || path.startsWith(EARTH_RUNTIME_ROOT_V12 + '/'))
    return directory && runtimeDirs.has(path);
  if (path.startsWith('dlc/alien-earth/')) return false;
  if (EARTH_SOURCE_ONLY_V12.includes(path)) return !built && !directory;
  if (path === 'docs/development/alien-earth-v12') return !built && directory;
  if (path.startsWith('docs/development/alien-earth-v12/')) return !built && directory && parents(EARTH_SOURCE_ONLY_V12).has(path);
  if (path !== 'modules/alien-earth' && !path.startsWith('modules/alien-earth/')) return null;
  if (built) return false;
  const sourceFiles = [...reviewedEarthRecoveryV11().files.keys(), ...EARTH_SOURCE_ONLY_V12,
    ...EARTH_RASTER_FILES_V12.map(file => EARTH_MODULE_ROOT_V12 + '/' + file)];
  return directory ? parents(sourceFiles).has(path) : sourceFiles.includes(path);
}
export async function verifyEarthDlcV12(root, { built = false } = {}) {
  const files = [], tree = built ? EARTH_RUNTIME_ROOT_V12 : EARTH_MODULE_ROOT_V12;
  async function walk(relative) {
    const info = await lstat(join(root, relative)); assert.equal(info.isSymbolicLink(), false, 'Earth symlink: ' + relative);
    assert.equal(publicEarthDlcPathAdmissionV12(relative, { built, directory: info.isDirectory() }), true, 'Unapproved Earth path: ' + relative);
    if (info.isDirectory()) { for (const name of (await readdir(join(root, relative))).sort()) await walk(relative + '/' + name); }
    else {
      assert.ok(info.isFile()); files.push(relative);
      const original = !built && earthRecoveryFileV11(relative);
      if (original) { const bytes = await readFile(join(root, relative)); assert.equal(bytes.length, original.bytes); assert.equal(sha(bytes), original.sha256, 'Changed historical Earth source: ' + relative); }
    }
  }
  await walk(tree);
  // PASS14 appends the motion plate styles to the recovered V11 stylesheet.
  // Check the archived prefix and the entire derivative in both distributions.
  const originalCss = reviewedEarthRecoveryV11().files.get(EARTH_MODULE_ROOT_V12 + '/earth.css');
  const css = await readFile(join(root, tree, 'earth.css'));
  assert.equal(sha(css.subarray(0, originalCss.bytes)), originalCss.sha256, 'Changed recovered Earth stylesheet');
  assert.equal(css.subarray(0, 30976).length, 30976, 'Changed PASS14 Earth stylesheet size');
  assert.equal(sha(css.subarray(0, 30976)), '7bda7aa27732a5ca26c2abeae247ff242df5806f634e2ae042251f228025061d',
    'Changed PASS14 Earth stylesheet');
  assert.equal(css.length, 32041, 'Changed PASS20 Earth stylesheet size');
  assert.equal(sha(css), '73d49d612fd581d1622e8efe7973364ec9d13dc03bac7aad01ec1d08f276a7bc', 'Changed PASS20 Earth stylesheet');
  const expected = built ? EARTH_RUNTIME_FILES_V12.map(path => EARTH_RUNTIME_ROOT_V12 + '/' + path)
    : [...reviewedEarthRecoveryV11().files.keys(), ...EARTH_SOURCE_ONLY_V12.filter(path => path.startsWith(EARTH_MODULE_ROOT_V12 + '/')),
      ...EARTH_RASTER_FILES_V12.map(path => EARTH_MODULE_ROOT_V12 + '/' + path)];
  assert.deepEqual(files.sort(), [...new Set(expected)].sort(), 'Incomplete Earth package');
  for (const name of ['dlc-voice-v188.js', 'dlc-voice-texts-v188.js']) {
    const local = join(root, tree, 'src', name);
    const canonical = join(built ? checkoutRoot : root, 'src', name);
    assert.deepEqual(await readFile(local), await readFile(canonical), 'Earth expedition voice copy diverged: ' + name);
  }
  if (built) {
    for (const path of files) {
      const relative = path.slice(EARTH_RUNTIME_ROOT_V12.length + 1);
      assert.deepEqual(await readFile(join(root, path)), await readFile(join(checkoutRoot, EARTH_MODULE_ROOT_V12, relative)), 'Earth derivative mismatch: ' + path);
    }
  }
  return { files: files.length, built, saveNamespace: 'atf.dlc.alien-earth.s1.profile-1' };
}
