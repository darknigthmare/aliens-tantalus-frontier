/** Expedition voice delivery (owner decisions 2026-12-06: RM-5-b-2, RM-7-b, RM-7-c), additive admission.
 *
 * The pinned expedition pages keep their bytes and their own admissions. This module admits, by exact path and exact
 * bytes, the two public files of the host voice layer's directory:
 *   - dlc/expedition-voice/index.html          the host frame (opens a pinned expedition page unchanged);
 *   - dlc/expedition-voice/alien-blackout-en.html  Alien: Blackout in English, derived from the reviewed page by
 *     scripts/build-alien-blackout-english-v188.mjs (rebuild check: `--check`).
 * The layer itself (src/dlc-voice-v188.js, src/dlc-voice-texts-v188.js) is admitted with the other src modules.
 * The builder and its reviewed table stay source-only.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, lstat, mkdir, readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const EXPEDITION_VOICE_ROOT_20261206 = 'dlc/expedition-voice';
export const EXPEDITION_VOICE_PUBLIC_FILES_20261206 = Object.freeze([
  Object.freeze({ path: 'dlc/expedition-voice/index.html', bytes: 1148, sha256: '9bff9acb4aa949b8b4f90702b797b1fcb503c498a88d355ade1eb52fecc88e16' }),
  Object.freeze({ path: 'dlc/expedition-voice/alien-blackout-en.html', bytes: 584483, sha256: 'b4628dd601dd78dcd9c1436e8a778009686c1608acc42039c97e2b6c4b010de0' })
]);
export const EXPEDITION_VOICE_SOURCE_ONLY_20261206 = Object.freeze([
  'scripts/public-expedition-voice-20261206.mjs',
  'scripts/build-alien-blackout-english-v188.mjs',
  'scripts/alien-blackout-english-v188.json'
]);
const files = new Map(EXPEDITION_VOICE_PUBLIC_FILES_20261206.map(row => [row.path, row]));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

/** null outside this delivery; the two pages (source and build) and their directory; the tooling in source only. */
export function expeditionVoicePathAdmission20261206(path, { directory = false, built = false } = {}) {
  if (EXPEDITION_VOICE_SOURCE_ONLY_20261206.includes(path)) return !directory && !built;
  if (path === EXPEDITION_VOICE_ROOT_20261206) return directory;
  if (typeof path === 'string' && path.startsWith(EXPEDITION_VOICE_ROOT_20261206 + '/')) return !directory && files.has(path);
  return null;
}

async function exact(root, row) {
  const content = await readFile(join(resolve(root), row.path));
  assert.equal(content.length, row.bytes, 'Changed expedition voice size: ' + row.path);
  assert.equal(sha256(content), row.sha256, 'Changed expedition voice bytes: ' + row.path);
  return content;
}

export async function copyExpeditionVoicePublicFiles20261206(root, output) {
  await mkdir(join(resolve(output), EXPEDITION_VOICE_ROOT_20261206), { recursive: true });
  for (const row of EXPEDITION_VOICE_PUBLIC_FILES_20261206) {
    await exact(root, row);
    await copyFile(join(resolve(root), row.path), join(resolve(output), row.path));
  }
  return EXPEDITION_VOICE_PUBLIC_FILES_20261206.length;
}

/** Source or build: exactly the admitted files, with their bytes, no other member, no symbolic link. */
export async function verifyExpeditionVoice20261206(root) {
  const directory = join(resolve(root), EXPEDITION_VOICE_ROOT_20261206);
  const stat = await lstat(directory);
  assert.ok(stat.isDirectory() && !stat.isSymbolicLink(), 'The expedition voice directory must be a real directory.');
  const names = (await readdir(directory)).sort();
  assert.deepEqual(names, EXPEDITION_VOICE_PUBLIC_FILES_20261206.map(row => row.path.slice(EXPEDITION_VOICE_ROOT_20261206.length + 1)).sort(),
    'Unapproved expedition voice member.');
  for (const row of EXPEDITION_VOICE_PUBLIC_FILES_20261206) {
    assert.ok(!(await lstat(join(resolve(root), row.path))).isSymbolicLink(), 'symlink: ' + row.path);
    await exact(root, row);
  }
  return { ok: true, files: EXPEDITION_VOICE_PUBLIC_FILES_20261206.length };
}
