/** Alien: Blackout public delivery (owner decision 2026-12-06, RM-7), additive successor of
 * scripts/public-alien-blackout-admissions-20261125.mjs.
 *
 * The 2026-11-25 module is published on main and keeps its bytes: its 78 recovery records stay the
 * source receipt. This successor adds one source file (the host return frame
 * dlc/alien-blackout/expedition.html) and lets a build ship exactly two pinned files: that frame and the
 * reviewed playable page dlc/alien-blackout/index.html (same pinned bytes as its recovery record).
 * Everything else under the Blackout roots stays source-only.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, lstat, mkdir, readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  ALIEN_BLACKOUT_ROOTS_20261125, ALIEN_BLACKOUT_RECOVERY_FILES_20261125, ALIEN_BLACKOUT_TOOLING_20261125,
  publicAlienBlackoutPathAdmission20261125,
} from './public-alien-blackout-admissions-20261125.mjs';

export const ALIEN_BLACKOUT_PUBLIC_FILES_20261206 = Object.freeze([
  Object.freeze({ path: 'dlc/alien-blackout/expedition.html', bytes: 4937,
    sha256: '94d05664c163189dac63dbeca5e27d91a84db711c1866d5e434afb685c2abd25' }),
  ALIEN_BLACKOUT_RECOVERY_FILES_20261125.find(row => row.path === 'dlc/alien-blackout/index.html'),
]);
export const ALIEN_BLACKOUT_TOOLING_20261206 = Object.freeze([
  ...ALIEN_BLACKOUT_TOOLING_20261125,
  'scripts/public-alien-blackout-admissions-20261206.mjs',
]);
const publicFiles = new Map(ALIEN_BLACKOUT_PUBLIC_FILES_20261206.map(row => [row.path, row]));
const files = new Map([...ALIEN_BLACKOUT_RECOVERY_FILES_20261125, ...ALIEN_BLACKOUT_PUBLIC_FILES_20261206].map(row => [row.path, row]));
const directories = new Set();
for (const { path } of files.values()) {
  const segments = path.split('/');
  for (let index = 2; index < segments.length; index++) directories.add(segments.slice(0, index).join('/'));
}
const inRoot = path => ALIEN_BLACKOUT_ROOTS_20261125.some(root => path === root || path.startsWith(root + '/'));

/** null outside the Blackout roots; source: exact records plus the return frame; built: the two public files. */
export function publicAlienBlackoutPathAdmission20261206(path, { directory = false, built = false } = {}) {
  if (ALIEN_BLACKOUT_TOOLING_20261206.includes(path)) return !directory && !built;
  if (typeof path !== 'string' || !inRoot(path)) return publicAlienBlackoutPathAdmission20261125(path, { directory, built });
  if (built) return directory ? path === 'dlc/alien-blackout' : publicFiles.has(path);
  return directory ? directories.has(path) : files.has(path);
}

export function alienBlackoutFile20261206(path) {
  return files.get(path) || null;
}

export async function copyAlienBlackoutPublicFiles20261206(root, output) {
  await mkdir(join(resolve(output), 'dlc', 'alien-blackout'), { recursive: true });
  for (const { path, bytes, sha256 } of ALIEN_BLACKOUT_PUBLIC_FILES_20261206) {
    const content = await readFile(join(resolve(root), path));
    assert.equal(content.length, bytes, 'Changed Alien: Blackout public size: ' + path);
    assert.equal(createHash('sha256').update(content).digest('hex'), sha256, 'Changed Alien: Blackout public bytes: ' + path);
    await copyFile(join(resolve(root), path), join(resolve(output), path));
  }
  return ALIEN_BLACKOUT_PUBLIC_FILES_20261206.length;
}

/** Source: every pinned file (78 records + the return frame) has its exact bytes and no member is added.
 * Built: only the two public files are present (exact bytes); the other roots are absent. */
export async function verifyAlienBlackoutRecovery20261206(root, { built = false } = {}) {
  const base = resolve(root);
  if (built) {
    let entries = [];
    try { entries = await readdir(join(base, 'dlc/alien-blackout'), { withFileTypes: true }); }
    catch (error) { if (error?.code !== 'ENOENT') throw error; }
    let shipped = 0;
    for (const entry of entries) {
      const path = 'dlc/alien-blackout/' + entry.name, expected = publicFiles.get(path);
      assert.ok(expected && entry.isFile() && !entry.isSymbolicLink(), 'Alien: Blackout member not admitted in a build: ' + path);
      const bytes = await readFile(join(base, path));
      assert.equal(bytes.length, expected.bytes, 'Changed Alien: Blackout public size: ' + path);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), expected.sha256, 'Changed Alien: Blackout public bytes: ' + path);
      shipped++;
    }
    assert.ok(shipped === 0 || shipped === publicFiles.size, 'Incomplete Alien: Blackout public delivery');
    for (const top of ALIEN_BLACKOUT_ROOTS_20261125.filter(top => top !== 'dlc/alien-blackout')) {
      try { await lstat(join(base, top)); }
      catch (error) { if (error?.code === 'ENOENT') continue; throw error; }
      throw new Error('Alien: Blackout recovery must not be present in a built distribution: ' + top);
    }
    return { ok: true, built: true, files: shipped };
  }
  const seen = new Set();
  async function walk(relative) {
    let entries;
    try { entries = await readdir(join(base, relative), { withFileTypes: true }); }
    catch (error) { if (error?.code === 'ENOENT') return; throw error; }
    for (const entry of entries) {
      const path = relative + '/' + entry.name;
      assert.equal(entry.isSymbolicLink(), false, 'Alien: Blackout recovery symlink: ' + path);
      if (entry.isDirectory()) {
        assert.ok(directories.has(path), 'Unapproved Alien: Blackout recovery directory: ' + path);
        await walk(path); continue;
      }
      const expected = files.get(path);
      assert.ok(expected && entry.isFile(), 'Unapproved Alien: Blackout recovery member: ' + path);
      const bytes = await readFile(join(base, path));
      assert.equal(bytes.length, expected.bytes, 'Changed Alien: Blackout recovery size: ' + path);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), expected.sha256, 'Changed Alien: Blackout recovery bytes: ' + path);
      seen.add(path);
    }
  }
  for (const top of ALIEN_BLACKOUT_ROOTS_20261125) await walk(top);
  for (const path of files.keys()) assert.ok(seen.has(path), 'Missing Alien: Blackout recovery member: ' + path);
  return { ok: true, built: false, files: seen.size };
}
