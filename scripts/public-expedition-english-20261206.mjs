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
  Object.freeze({ path: 'dlc/expedition-english/alien-isolation/game.html', bytes: 1084609, sha256: '86751975bc14dafab49e9eea0a5f7c9a1e898fd95c3a3861e11e7d751d2ad862' }),
  Object.freeze({ path: 'dlc/expedition-english/aliens-1986/game.html', bytes: 1455983, sha256: 'ba6ddffb0a1b7251c7948f0d3966a22e9a00e6b18cbffe81e01b1659d6259354' }),
  Object.freeze({ path: 'dlc/expedition-english/avp-2004/index.html', bytes: 6066619, sha256: 'a201ae17bd3ee63a6817cd7aa5533796bc68b9e42d32e4bb2f064762936fcb6f' }),
  Object.freeze({ path: 'dlc/expedition-english/covenant/index.html', bytes: 1076174, sha256: 'ece9008d963e23c4f51e58edbd01a378e008a6a79ffd8fe5a6737b095cbf0589' })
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
const files = new Map(EXPEDITION_ENGLISH_PUBLIC_FILES_20261206.map(row => [row.path, row]));
const directories = new Set();
for (const row of EXPEDITION_ENGLISH_PUBLIC_FILES_20261206) {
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
  for (const row of EXPEDITION_ENGLISH_PUBLIC_FILES_20261206) {
    await exact(root, row);
    await mkdir(dirname(join(resolve(output), row.path)), { recursive: true });
    await copyFile(join(resolve(root), row.path), join(resolve(output), row.path));
  }
  return EXPEDITION_ENGLISH_PUBLIC_FILES_20261206.length;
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
  catch { assert.equal(EXPEDITION_ENGLISH_PUBLIC_FILES_20261206.length, 0, 'The expedition English directory is missing.'); return { ok: true, files: 0 }; }
  await walk(base, EXPEDITION_ENGLISH_ROOT_20261206, found);
  assert.deepEqual(found.sort(), EXPEDITION_ENGLISH_PUBLIC_FILES_20261206.map(row => row.path).sort(), 'Unapproved expedition English member.');
  for (const row of EXPEDITION_ENGLISH_PUBLIC_FILES_20261206) await exact(root, row);
  return { ok: true, files: EXPEDITION_ENGLISH_PUBLIC_FILES_20261206.length };
}
