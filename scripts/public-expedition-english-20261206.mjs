/** The expeditions in English (owner decision 2026-12-06, RM-5-b-3), additive admission.
 *
 * The reviewed expedition files keep their bytes and their own admissions. This module admits, by exact path and exact
 * bytes, the English copies derived from them by scripts/build-expedition-english-v188.mjs (reviewed tables
 * scripts/expedition-english-<id>-v188.json; `--check` rebuilds them byte for byte). They live under their own
 * directory, dlc/expedition-english/<id>/, so no pinned directory gains a member. The host voice layer
 * (src/dlc-voice-v188.js) opens them when the game is saved in English. The builder and its tables stay source-only.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, lstat, mkdir, readFile, readdir } from 'node:fs/promises';
import { dirname, join, posix, resolve } from 'node:path';

export const EXPEDITION_ENGLISH_ROOT_20261206 = 'dlc/expedition-english';
// BEGIN EXPEDITION ENGLISH FILES (regenerated from the builder's outputs; one block per translated expedition)
export const EXPEDITION_ENGLISH_PUBLIC_FILES_20261206 = Object.freeze([
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/index.html', bytes: 4165, sha256: 'a34e63a03f2b92941fd41c56e532cb86c4e3174c0446692ea9fb50a112fcc1cc' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-containment-art-v5.js', bytes: 3113, sha256: 'fba61333db095d39ce2dd95c316f75f0ab8a7a2bceb30eb5d7815863f2e80096' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-containment-v5.js', bytes: 12708, sha256: '12cc3da7f56efef48d97e377f8121a5f66a6d3f0d6d9ca6fa0e9f066d55ed655' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-core.js', bytes: 60380, sha256: 'dd6a4a8e2cdd060949ac90384f509e775762c0a1fae5247a3b425608d355197d' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-data.js', bytes: 474518, sha256: '925057128dac44b6250e91ab92cd718d9464100956d4ac386d6765e09a44cfa5' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-ducts-art-v7.js', bytes: 7189, sha256: '7c2b4e755412f4c45687f6a303a6f7f454335fae911a67b8c0d6817e4b095d04' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-ducts-v7.js', bytes: 9130, sha256: '8171a3c3136abe2579465f09fb4116fd8297aaafbaa2b68275b163bb6d00b575' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-fidelity-v10.js', bytes: 6752, sha256: '27086ef025ceb3c317a16b069a2518c75efc2951774ea06f2000164b7f869e22' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-fidelity-v11.js', bytes: 2159, sha256: '99c9fbc548b223dd44be1b632dc7d606ed9ca810353378a87310ef97a57ca9b5' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-investigations-v8.js', bytes: 9725, sha256: 'f1198440eb23ebdcdcb0f67c4dde0d36ba9fe68795ff43160002b95c9a5dc299' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-raster-v12.js', bytes: 28113, sha256: 'ac4c6338408f5279f6a629a6a732e720a649d7aa8a51ba74d25eb90d639ce2fa' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-reference-art-v10.js', bytes: 11995, sha256: '5dd9cf67eb69ea4e1268ec75a507931910005ec98bee7239aa0fad86e6b58333' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-reference-art-v11.js', bytes: 5528, sha256: '4dc8905279245dc18ec9e386efc0b991296633760f93d178765132b2f88ba6cd' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-renderer.js', bytes: 30051, sha256: '8f3b9cf35433d00cf078cb4db2f4bc637a1dbf41c0e42d63a8aac4161ca5b96c' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-scenery-v2.js', bytes: 12710, sha256: '61e7c4c6cea307384bb9c6c6e14192303d0963bf72ce7f42606ca6350cd511d7' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-scenery-v3.js', bytes: 3861, sha256: '4e8be1d90063c56092eae95b0bf832af634355f7fc5e4157fd979098c0d03c07' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-scenery-v4.js', bytes: 5751, sha256: '771e04fe87cd4ea23543fa85a0a22d673eed168a94f4d0850f81cc8e1f5d289f' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-security-art-v9.js', bytes: 3675, sha256: 'b78cf334b27d07480a4385806426148e5ab5accf9a81c968079469b1649aa6cb' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-security-v9.js', bytes: 11453, sha256: '5fe06cca1279094f869553b48490a2dee4159bbca186fd45c2b0350cd8b59bb1' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-sensors-art-v6.js', bytes: 1468, sha256: 'd469956d079f61c1584dc0dbd1fa88a36ebc4d36e3fd1efe44349c2060a1816f' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-sensors-v6.js', bytes: 16792, sha256: 'b8bf3b0f05ef0cbdd9e0baf7e3353fccd5232ab5528e1dd65363c2127badafca' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-services-v4.js', bytes: 14756, sha256: 'e136311c37c57198f53245bb85933536e657771c3067e34c20961057ea645c55' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-storage-v2.js', bytes: 988, sha256: '149c8b4e8796b9c1fced25b0e161673d731f8e87564d42d885a1a4afa944c157' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-earth/src/alien-earth-ui.js', bytes: 88094, sha256: 'a11e941fd1cde328fc40f4f08f971e8f025d5a8e6ccfb7b5859568018e78bcbf' }),
  Object.freeze({ path: 'dlc/expedition-english/alien-isolation/game.html', bytes: 1084609, sha256: '86751975bc14dafab49e9eea0a5f7c9a1e898fd95c3a3861e11e7d751d2ad862' }),
  Object.freeze({ path: 'dlc/expedition-english/aliens-1986/game.html', bytes: 1455983, sha256: 'ba6ddffb0a1b7251c7948f0d3966a22e9a00e6b18cbffe81e01b1659d6259354' }),
  Object.freeze({ path: 'dlc/expedition-english/avp-2004/index.html', bytes: 6066619, sha256: 'a201ae17bd3ee63a6817cd7aa5533796bc68b9e42d32e4bb2f064762936fcb6f' }),
  Object.freeze({ path: 'dlc/expedition-english/covenant/index.html', bytes: 1076174, sha256: 'ece9008d963e23c4f51e58edbd01a378e008a6a79ffd8fe5a6737b095cbf0589' }),
  Object.freeze({ path: 'dlc/expedition-english/fleuve-de-la-douleur/JOUER.html', bytes: 951785, sha256: 'dc9331eb87d29bb647a73c2433f7215bbd74c487851cd13687247952037479c0' }),
  Object.freeze({ path: 'dlc/expedition-english/hors-des-ombres/index.html', bytes: 583, sha256: '8283d15df8cd164bff255d252c29a6bf98e28a41d1db1003cd61f8bac285ed3c' }),
  Object.freeze({ path: 'dlc/expedition-english/hors-des-ombres/src/oth-data.js', bytes: 460075, sha256: '598a3ca801e9d4c1479191e66b0fe0a48aa6df8df1a90304478edc5cb9316d94' }),
  Object.freeze({ path: 'dlc/expedition-english/hors-des-ombres/src/oth-engine.js', bytes: 92697, sha256: '414e5eee03a510d75c67bf4a19a782cc7d9b83df94c081c01927693c73fd90c7' }),
  Object.freeze({ path: 'dlc/expedition-english/hors-des-ombres/src/oth-render.js', bytes: 70342, sha256: '3e07982d6d3b112b0c87f44460b2c2cf47fbe8433fb86ea42c519a15b4a05f4f' }),
  Object.freeze({ path: 'dlc/expedition-english/hors-des-ombres/src/oth-ui.js', bytes: 62534, sha256: '1d4e318df32ba15be3d406e78eb1a93032a2610b313240b11a174dbc628cb923' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/galerie.html', bytes: 7997, sha256: 'e5a29ab68e49e643315bf34c9fc218c0f766004d8a4826fd4e4aa904289851cb' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/index.html', bytes: 7406, sha256: 'ac3270670fb9011a222263ca28763b2b0e45920b597eee2bcff10ac93ccce740' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/premier-releve.html', bytes: 6999, sha256: 'c442a0547f417a817cfda84f32ec04e86ee9af9e3986e5db11a4fb73212253f9' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/src/controls.js', bytes: 2093, sha256: 'bab7db32af0cf0f45d604d16c2e52efd9fe55683d27571f936e16c174e4d1b8a' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/src/core.js', bytes: 87460, sha256: '9064ec53d7776de675c2918f40e378a768ded7e5b96d9633b8b84997d003364a' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/src/data.js', bytes: 239077, sha256: '53b7ec6d619d1b2bcd0566bfa56531811effbc72bcad567a5738a96b36ada21a' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/src/main.js', bytes: 79060, sha256: '4098d29f3e16e10d8456cefcaf1d6b00f984339b6d8c1bc067704da20168b757' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/src/render.js', bytes: 38371, sha256: 'c97f95fa1d56042b21282287019d59fc4d906cd00fb37af487e2e0c19c0e4f7d' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/src/soundscape.js', bytes: 12297, sha256: 'a1167fa2cd44f1e7f371eacb06c4cba596055c986ac1a64bedc3bc857431fbaf' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/src/support.js', bytes: 7158, sha256: 'ad4649155a56053f59f65b65160848dd7c98dcdbc4b3058dd9ec364078c363d4' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/src/tactics-art.js', bytes: 6612, sha256: 'bb575d78801e03f7caf7e2f54b7c4ea8526a94d6e1d492cc6ad2908f29e5dcb0' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/src/world-art.js', bytes: 27315, sha256: 'b9bf0c8ed45d714d0b7eb7d6b0deea4136e14d3cb3397ab9b5472ba73bf877db' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/visual/art-pack.js', bytes: 61982, sha256: 'f891e4c647663836ff20246dd84036e783ff129e7158388f31341e66dee332be' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/visual/equipment-ui.js', bytes: 5707, sha256: '4a1b87998436ea339c05c364d7696c5a4c05a8b6a62b98a658ee9bc5cc41b589' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/visual/gallery.js', bytes: 5991, sha256: '9426eaeedbc907399d08db80b61d214b786230efc8edebbca67d93bcb6eaf425' }),
  Object.freeze({ path: 'dlc/expedition-english/mer-des-chagrins/visual/png-renderer.js', bytes: 47281, sha256: '16c984cd1ca188d2e20b7c683001e62b04b39032f895e1dcef667f030ef75e7d' })
]);
// END EXPEDITION ENGLISH FILES
export const EXPEDITION_ENGLISH_SOURCE_ONLY_20261206 = Object.freeze([
  'scripts/public-expedition-english-20261206.mjs',
  'scripts/build-expedition-english-v188.mjs',
  'scripts/expedition-english-aliens-1986-v188.json',
  'scripts/expedition-english-avp-2004-v188.json',
  'scripts/expedition-english-alien-isolation-v188.json',
  'scripts/expedition-english-covenant-v188.json',
  'scripts/expedition-english-alien-earth-v188.json',
  'scripts/expedition-english-fleuve-de-la-douleur-v188.json',
  'scripts/expedition-english-hors-des-ombres-v188.json',
  'scripts/expedition-english-mer-des-chagrins-v188.json',
  'scripts/verify-review-decisions-e-20261206-v188.mjs',
  // Review E, Q-IF-4-d: the additive successor that runs the published depot suites on the reviewed mission bytes.
  'scripts/verify-depot-ditch-reviewed-20261206-v188.mjs'
]);
// The V132 source review keeps the published 2026-12-06 receipts intact. Only this
// exact Aliens English delivery advances; all other paths and bytes retain their receipt.
const ALIENS_1986_ENGLISH_DELIVERY_V132 = Object.freeze({
  path: 'dlc/expedition-english/aliens-1986/game.html', bytes: 1465766,
  sha256: 'd2d98f6d58d8fa8a082174c7c594ad2d8fc2e25c6a342a39707aa7f8985651a5'
});
export const EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132 = Object.freeze(
  EXPEDITION_ENGLISH_PUBLIC_FILES_20261206.map(row => row.path === ALIENS_1986_ENGLISH_DELIVERY_V132.path
    ? ALIENS_1986_ENGLISH_DELIVERY_V132 : row)
);
const files = new Map(EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.map(row => [row.path, row]));
const directories = new Set();
for (const row of EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132) {
  for (let dir = posix.dirname(row.path); dir.startsWith(EXPEDITION_ENGLISH_ROOT_20261206); dir = posix.dirname(dir)) directories.add(dir);
}
directories.add(EXPEDITION_ENGLISH_ROOT_20261206);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

/** null outside this delivery; the English copies (source and build) and their directories; the tooling in source only. */
export function expeditionEnglishPathAdmission20261206(path, { directory = false, built = false } = {}) {
  if (EXPEDITION_ENGLISH_SOURCE_ONLY_20261206.includes(path)) return !directory && !built;
  if (directories.has(path)) return directory;
  if (typeof path === 'string' && path.startsWith(EXPEDITION_ENGLISH_ROOT_20261206 + '/')) return !directory && files.has(path);
  return null;
}

async function exact(root, row) {
  const content = await readFile(join(resolve(root), row.path));
  assert.equal(content.length, row.bytes, 'Changed expedition English size: ' + row.path);
  assert.equal(sha256(content), row.sha256, 'Changed expedition English bytes: ' + row.path);
  return content;
}

export async function copyExpeditionEnglishPublicFiles20261206(root, output) {
  for (const row of EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132) {
    await exact(root, row);
    await mkdir(dirname(join(resolve(output), row.path)), { recursive: true });
    await copyFile(join(resolve(root), row.path), join(resolve(output), row.path));
  }
  return EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.length;
}

async function walk(root, relative, out) {
  const stat = await lstat(join(root, relative));
  assert.ok(!stat.isSymbolicLink(), 'symlink: ' + relative);
  if (stat.isDirectory()) { for (const name of (await readdir(join(root, relative))).sort()) await walk(root, posix.join(relative, name), out); }
  else out.push(relative);
}

/** Source or build: exactly the admitted files, with their bytes, no other member, no symbolic link. */
export async function verifyExpeditionEnglish20261206(root) {
  const base = resolve(root), found = [];
  try { await lstat(join(base, EXPEDITION_ENGLISH_ROOT_20261206)); }
  catch { assert.equal(EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.length, 0, 'The expedition English directory is missing.'); return { ok: true, files: 0 }; }
  await walk(base, EXPEDITION_ENGLISH_ROOT_20261206, found);
  assert.deepEqual(found.sort(), EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.map(row => row.path).sort(), 'Unapproved expedition English member.');
  for (const row of EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132) await exact(root, row);
  return { ok: true, files: EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.length };
}
