/** Additive visual successor. All 78 recovery records retain their immutable bytes. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, lstat, mkdir, readFile, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { ALIEN_BLACKOUT_RECOVERY_FILES_20261125, ALIEN_BLACKOUT_ROOTS_20261125 } from './public-alien-blackout-admissions-20261125.mjs';
import { ALIEN_BLACKOUT_TOOLING_20261206 } from './public-alien-blackout-admissions-20261206.mjs';
import { deriveBlackoutArtPass8 } from './build-alien-blackout-art-pass8.mjs';

export const ALIEN_BLACKOUT_PUBLIC_ART_PASS8 = Object.freeze([
  ALIEN_BLACKOUT_RECOVERY_FILES_20261125.find(r => r.path === 'dlc/alien-blackout/index.html'),
  Object.freeze({ path: 'dlc/alien-blackout/expedition.html', bytes: 4944, sha256: 'b32d6c153ff420b7e9d5aea8c4cfac238f8beeb5917d90a3b5f1ec8deaf77c68' }),
  Object.freeze({ path: 'dlc/alien-blackout/visual-pass8.html', bytes: 604153, sha256: '5d023627378d8a2e94be816c93ce6c6ee3fcc1b64e1b487a7024228ae2c82aff' }),
  Object.freeze({ path: 'dlc/alien-blackout/visual-pass8-en.html', bytes: 584835, sha256: 'df1c4c1ba1b3cd7b0e61101d330f9f36167fa87ece1a3edfd52b3d29ffed544b' }),
  Object.freeze({ path: 'dlc/alien-blackout/art-pass8/screenwide.png', bytes: 1322988, sha256: 'c211d51179eb82baca37ce95989a0d4ec5147206c5340e92fc148f3d7842e6c3', width: 1122, height: 1402 }),
]);
export const ALIEN_BLACKOUT_ART_SOURCE_ONLY_PASS8 = Object.freeze([
  ...ALIEN_BLACKOUT_TOOLING_20261206,
  'scripts/build-alien-blackout-art-pass8.mjs',
  'scripts/public-alien-blackout-art-pass8.mjs',
  'scripts/verify-alien-blackout-art-pass8.mjs',
  'scripts/qa-alien-blackout-art-pass8.py',
  'docs/development/ALIEN_BLACKOUT_ART_PASS8_20261210.json',
]);
const publicFiles = new Map(ALIEN_BLACKOUT_PUBLIC_ART_PASS8.map(r => [r.path, r]));
const sourceFiles = new Map([...ALIEN_BLACKOUT_RECOVERY_FILES_20261125, ...ALIEN_BLACKOUT_PUBLIC_ART_PASS8].map(r => [r.path, r]));
const directories = rows => {
  const found = new Set(ALIEN_BLACKOUT_ROOTS_20261125);
  for (const { path } of rows) {
    const parts = path.split('/');
    for (let i = 2; i < parts.length; i++) found.add(parts.slice(0, i).join('/'));
  }
  return found;
};
const sourceDirectories = directories(sourceFiles.values());
const publicDirectories = directories(publicFiles.values());
const inRoot = path => typeof path === 'string' && ALIEN_BLACKOUT_ROOTS_20261125.some(r => path === r || path.startsWith(r + '/'));

export function publicAlienBlackoutArtPathAdmissionPass8(path, { directory = false, built = false } = {}) {
  if (ALIEN_BLACKOUT_ART_SOURCE_ONLY_PASS8.includes(path)) return !directory && !built;
  if (!inRoot(path)) return null;
  if (typeof path !== 'string' || path.includes('\\') || path.split('/').some(p => !p || p === '.' || p === '..')) return false;
  const files = built ? publicFiles : sourceFiles, dirs = built ? publicDirectories : sourceDirectories;
  if (built && (path === 'docs/alien-blackout' || path.startsWith('docs/alien-blackout/') || path === 'modules/alien-blackout' || path.startsWith('modules/alien-blackout/'))) return false;
  return directory ? dirs.has(path) : files.has(path);
}

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function pin(base, row) {
  const parts = row.path.split('/');
  for (let i = 1; i <= parts.length; i++) {
    const stat = await lstat(join(base, ...parts.slice(0, i)));
    assert.equal(stat.isSymbolicLink(), false, 'Blackout symbolic path: ' + row.path);
  }
  const bytes = await readFile(join(base, row.path));
  assert.equal(bytes.length, row.bytes, 'Blackout changed size: ' + row.path);
  assert.equal(sha(bytes), row.sha256, 'Blackout changed bytes: ' + row.path);
  if (row.width) {
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), row.width); assert.equal(bytes.readUInt32BE(20), row.height);
    assert.equal(bytes[24], 8); assert.equal(bytes[25], 6, 'The sprite needs RGBA');
  }
  return bytes;
}

export async function verifyAlienBlackoutArtPass8(root, { built = false } = {}) {
  const base = resolve(root), expected = built ? publicFiles : sourceFiles, seen = new Set();
  const rootStat = await lstat(base);
  assert.ok(rootStat.isDirectory() && !rootStat.isSymbolicLink(), 'Blackout symbolic or non-directory root');
  async function walk(path) {
    let stat;
    try { stat = await lstat(join(base, path)); } catch (e) { if (e.code === 'ENOENT') return; throw e; }
    assert.equal(stat.isSymbolicLink(), false, 'Blackout symbolic member: ' + path);
    if (stat.isDirectory()) {
      assert.equal(publicAlienBlackoutArtPathAdmissionPass8(path, { built, directory: true }), true, 'Blackout unapproved directory: ' + path);
      for (const child of await readdir(join(base, path))) await walk(path + '/' + child);
    } else {
      assert.equal(stat.isFile(), true); const row = expected.get(path);
      assert.ok(row, 'Blackout unapproved file: ' + path); await pin(base, row); seen.add(path);
    }
  }
  for (const path of ALIEN_BLACKOUT_ROOTS_20261125) await walk(path);
  if (built) {
    assert.ok(seen.size === 0 || seen.size === expected.size, 'Blackout incomplete public art delivery');
    for (const path of ALIEN_BLACKOUT_ART_SOURCE_ONLY_PASS8) {
      try { await lstat(join(base, path)); } catch (e) { if (e.code === 'ENOENT') continue; throw e; }
      throw new Error('Blackout source-only tooling leaked: ' + path);
    }
  } else {
    for (const path of expected.keys()) assert.ok(seen.has(path), 'Blackout missing source record: ' + path);
    const source = await readFile(join(base, 'dlc/alien-blackout/index.html'));
    assert.deepEqual(await readFile(join(base, 'dlc/alien-blackout/visual-pass8.html')), deriveBlackoutArtPass8(source));
    assert.deepEqual(await readFile(join(base, 'dlc/alien-blackout/visual-pass8-en.html')), deriveBlackoutArtPass8(await readFile(join(base, 'dlc/expedition-voice/alien-blackout-en.html')), { english: true }));
  }
  return { ok: true, built, files: seen.size, recoveredFiles: built ? 0 : ALIEN_BLACKOUT_RECOVERY_FILES_20261125.length, generatedSprites: seen.size ? 1 : 0 };
}

export async function copyAlienBlackoutPublicArtPass8(root, output) {
  const base = resolve(root), destination = resolve(output);
  await mkdir(destination, { recursive: true });
  const sourceStat = await lstat(base), destinationStat = await lstat(destination);
  assert.ok(sourceStat.isDirectory() && !sourceStat.isSymbolicLink(), 'Blackout symbolic source root');
  assert.ok(destinationStat.isDirectory() && !destinationStat.isSymbolicLink(), 'Blackout symbolic output root');
  for (const row of ALIEN_BLACKOUT_PUBLIC_ART_PASS8) {
    await pin(base, row);
    const path = join(destination, row.path);
    await mkdir(dirname(path), { recursive: true });
    const parts = row.path.split('/');
    for (let i = 1; i < parts.length; i++) assert.equal((await lstat(join(destination, ...parts.slice(0, i)))).isSymbolicLink(), false, 'Blackout symbolic output');
    try { assert.equal((await lstat(path)).isSymbolicLink(), false, 'Blackout symbolic output file'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    await copyFile(join(base, row.path), path);
  }
  return ALIEN_BLACKOUT_PUBLIC_ART_PASS8.length;
}
