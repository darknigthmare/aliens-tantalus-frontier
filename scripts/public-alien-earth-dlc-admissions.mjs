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
  'src/alien-earth-investigations-v8.js', 'src/alien-earth-raster-v12.js',
  'src/alien-earth-reference-art-v10.js', 'src/alien-earth-reference-art-v11.js',
  'src/alien-earth-renderer.js', 'src/alien-earth-scenery-v2.js', 'src/alien-earth-scenery-v3.js',
  'src/alien-earth-scenery-v4.js', 'src/alien-earth-security-art-v9.js', 'src/alien-earth-security-v9.js',
  'src/alien-earth-sensors-art-v6.js', 'src/alien-earth-sensors-v6.js',
  'src/alien-earth-services-v4.js', 'src/alien-earth-storage-v2.js', 'src/alien-earth-ui.js',
]);
// Closed runtime admission: files must exist and match the checked-out source.
export const EARTH_RASTER_FILES_V12 = Object.freeze([
  'assets/raster-v12/mcsx.png', 'assets/raster-v12/species19-adult.png',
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
]);
// Existing host presentation dependencies carried inside the scoped module.
// Closed bytes: this is not an admission of the surrounding src/assets trees.
export const EARTH_SHARED_SUPPORTS_V12 = Object.freeze([
  Object.freeze({ source: 'src/dlc-voice-texts-v188.js', path: 'src/dlc-voice-texts-v188.js',
    bytes: 28298, sha256: '13edc7b6f9715ed68450270f676b092e56fb298fb1fae548e2e586bc899667b9' }),
  Object.freeze({ source: 'src/dlc-voice-v188.js', path: 'src/dlc-voice-v188.js',
    bytes: 16859, sha256: '3cb0213ba0369b93d3bdabe6d8755d315a0e51e6ea2a636582867f4ab6505efe' }),
  Object.freeze({ source: 'assets/openai/pwa/tantalus-frontier-icon-192-v68.png', path: 'assets/openai/pwa/tantalus-frontier-icon-192-v68.png',
    bytes: 45917, sha256: '9560b727c011e7d49de746a5994af342e2a6f3ab8dc58aa92bf680cefbe7e689' }),
]);
export const EARTH_RUNTIME_FILES_V12 = Object.freeze(['index.html', 'earth.css', ...EARTH_JS_FILES_V12, ...EARTH_RASTER_FILES_V12]);
// Exact already-reviewed English copies; no new translation or source changes.
export const EARTH_ENGLISH_OUTPUTS_V12 = Object.freeze([
  Object.freeze({"source":"dlc/expedition-english/alien-earth/index.html","path":"dlc/expedition-english/alien-earth/index.html","bytes":4165,"sha256":"a34e63a03f2b92941fd41c56e532cb86c4e3174c0446692ea9fb50a112fcc1cc"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-containment-art-v5.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-containment-art-v5.js","bytes":3113,"sha256":"fba61333db095d39ce2dd95c316f75f0ab8a7a2bceb30eb5d7815863f2e80096"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-containment-v5.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-containment-v5.js","bytes":12708,"sha256":"12cc3da7f56efef48d97e377f8121a5f66a6d3f0d6d9ca6fa0e9f066d55ed655"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-core.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-core.js","bytes":60380,"sha256":"dd6a4a8e2cdd060949ac90384f509e775762c0a1fae5247a3b425608d355197d"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-data.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-data.js","bytes":474518,"sha256":"925057128dac44b6250e91ab92cd718d9464100956d4ac386d6765e09a44cfa5"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-ducts-art-v7.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-ducts-art-v7.js","bytes":7189,"sha256":"7c2b4e755412f4c45687f6a303a6f7f454335fae911a67b8c0d6817e4b095d04"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-ducts-v7.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-ducts-v7.js","bytes":9130,"sha256":"8171a3c3136abe2579465f09fb4116fd8297aaafbaa2b68275b163bb6d00b575"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-fidelity-v10.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-fidelity-v10.js","bytes":6752,"sha256":"27086ef025ceb3c317a16b069a2518c75efc2951774ea06f2000164b7f869e22"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-fidelity-v11.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-fidelity-v11.js","bytes":2159,"sha256":"99c9fbc548b223dd44be1b632dc7d606ed9ca810353378a87310ef97a57ca9b5"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-investigations-v8.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-investigations-v8.js","bytes":9725,"sha256":"f1198440eb23ebdcdcb0f67c4dde0d36ba9fe68795ff43160002b95c9a5dc299"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-raster-v12.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-raster-v12.js","bytes":28113,"sha256":"ac4c6338408f5279f6a629a6a732e720a649d7aa8a51ba74d25eb90d639ce2fa"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-reference-art-v10.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-reference-art-v10.js","bytes":11995,"sha256":"5dd9cf67eb69ea4e1268ec75a507931910005ec98bee7239aa0fad86e6b58333"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-reference-art-v11.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-reference-art-v11.js","bytes":5528,"sha256":"4dc8905279245dc18ec9e386efc0b991296633760f93d178765132b2f88ba6cd"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-renderer.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-renderer.js","bytes":30051,"sha256":"8f3b9cf35433d00cf078cb4db2f4bc637a1dbf41c0e42d63a8aac4161ca5b96c"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-scenery-v2.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-scenery-v2.js","bytes":12710,"sha256":"61e7c4c6cea307384bb9c6c6e14192303d0963bf72ce7f42606ca6350cd511d7"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-scenery-v3.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-scenery-v3.js","bytes":3861,"sha256":"4e8be1d90063c56092eae95b0bf832af634355f7fc5e4157fd979098c0d03c07"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-scenery-v4.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-scenery-v4.js","bytes":5751,"sha256":"771e04fe87cd4ea23543fa85a0a22d673eed168a94f4d0850f81cc8e1f5d289f"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-security-art-v9.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-security-art-v9.js","bytes":3675,"sha256":"b78cf334b27d07480a4385806426148e5ab5accf9a81c968079469b1649aa6cb"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-security-v9.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-security-v9.js","bytes":11453,"sha256":"5fe06cca1279094f869553b48490a2dee4159bbca186fd45c2b0350cd8b59bb1"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-sensors-art-v6.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-sensors-art-v6.js","bytes":1468,"sha256":"d469956d079f61c1584dc0dbd1fa88a36ebc4d36e3fd1efe44349c2060a1816f"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-sensors-v6.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-sensors-v6.js","bytes":16792,"sha256":"b8bf3b0f05ef0cbdd9e0baf7e3353fccd5232ab5528e1dd65363c2127badafca"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-services-v4.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-services-v4.js","bytes":14756,"sha256":"e136311c37c57198f53245bb85933536e657771c3067e34c20961057ea645c55"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-storage-v2.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-storage-v2.js","bytes":988,"sha256":"149c8b4e8796b9c1fced25b0e161673d731f8e87564d42d885a1a4afa944c157"}),
  Object.freeze({"source":"dlc/expedition-english/alien-earth/src/alien-earth-ui.js","path":"dlc/expedition-english/alien-earth/src/alien-earth-ui.js","bytes":88094,"sha256":"a11e941fd1cde328fc40f4f08f971e8f025d5a8e6ccfb7b5859568018e78bcbf"}),
]);
export const EARTH_SCOPED_FILES_V12 = Object.freeze([
  ...EARTH_RUNTIME_FILES_V12.map(path => EARTH_RUNTIME_ROOT_V12 + '/' + path),
  ...EARTH_SHARED_SUPPORTS_V12.map(file => file.path), ...EARTH_ENGLISH_OUTPUTS_V12.map(file => file.path),
]);

/** Read exactly the three shared inputs, rejecting links and changed bytes. */
async function readPinnedEarthInputsV12(root, records) {
  const files = new Map();
  for (const file of records) {
    const parts = file.source.split('/');
    for (let i = 1; i <= parts.length; i++) {
      const info = await lstat(join(root, ...parts.slice(0, i)));
      assert.equal(info.isSymbolicLink(), false, 'Earth support symlink: ' + file.source);
      assert.ok(i === parts.length ? info.isFile() : info.isDirectory(), 'Earth support is not a regular file: ' + file.source);
    }
    const bytes = await readFile(join(root, file.source));
    assert.equal(bytes.length, file.bytes, 'Earth support size mismatch: ' + file.source);
    assert.equal(sha(bytes), file.sha256, 'Earth support SHA mismatch: ' + file.source);
    files.set(file.path, bytes);
  }
  return files;
}
export const readEarthSharedSupportsV12 = root => readPinnedEarthInputsV12(root, EARTH_SHARED_SUPPORTS_V12);
export const readEarthEnglishOutputsV12 = root => readPinnedEarthInputsV12(root, EARTH_ENGLISH_OUTPUTS_V12);
export const EARTH_CHANGED_ORIGINALS_V12 = Object.freeze([
  'index.html', 'package.json', 'scripts/build.mjs', 'src/alien-earth-ui.js',
  'src/alien-earth-renderer.js', 'src/alien-earth-reference-art-v10.js', 'src/alien-earth-reference-art-v11.js',
]);
export const EARTH_SOURCE_ONLY_V12 = Object.freeze([
  EARTH_RECOVERY_V11,
  'scripts/build-alien-earth-dlc.mjs', 'scripts/public-alien-earth-dlc-admissions.mjs',
  'scripts/verify-alien-earth-integration-v12.mjs', 'scripts/qa-alien-earth-integration-v12.py',
  '.github/workflows/alien-earth-dlc.yml',
  'docs/development/ALIEN_EARTH_GITHUB_INTEGRATION_V12.md',
  'docs/development/alien-earth-v12/README.md', 'docs/development/alien-earth-v12/BIBLE.md',
  'docs/development/alien-earth-v12/CONTINUATION.md', 'docs/development/alien-earth-v12/manifest.json',
  'docs/development/alien-earth-v12/references.md', 'docs/development/alien-earth-v12/generation-ledger.json',
  'docs/development/alien-earth-v12/index.html', 'docs/development/alien-earth-v12/inventory.json',
  'docs/development/alien-earth-v12/qa/browser-report.json',
  'docs/development/alien-earth-v12/qa/test-report.json',
  'docs/development/alien-earth-v12/qa/raster-review.png',
  'docs/development/alien-earth-v12/qa/zoo-room.png',
  'docs/development/alien-earth-v12/qa/title-menu.png',
  EARTH_MODULE_ROOT_V12 + '/tests/lifecycle-v12.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/tests/raster-v12.test.mjs',
  EARTH_MODULE_ROOT_V12 + '/src/alien-earth-raster-v12.js',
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
  await readEarthSharedSupportsV12(root);
  await readEarthEnglishOutputsV12(root);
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
  const expected = built ? EARTH_RUNTIME_FILES_V12.map(path => EARTH_RUNTIME_ROOT_V12 + '/' + path)
    : [...reviewedEarthRecoveryV11().files.keys(), ...EARTH_SOURCE_ONLY_V12.filter(path => path.startsWith(EARTH_MODULE_ROOT_V12 + '/')),
      ...EARTH_RASTER_FILES_V12.map(path => EARTH_MODULE_ROOT_V12 + '/' + path)];
  assert.deepEqual(files.sort(), [...new Set(expected)].sort(), 'Incomplete Earth package');
  if (built) {
    for (const path of files) {
      const relative = path.slice(EARTH_RUNTIME_ROOT_V12.length + 1);
      assert.deepEqual(await readFile(join(root, path)), await readFile(join(checkoutRoot, EARTH_MODULE_ROOT_V12, relative)), 'Earth derivative mismatch: ' + path);
    }
  }
  return { files: files.length, built, saveNamespace: 'atf.dlc.alien-earth.s1.profile-1' };
}
