import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const folder = 'assets/story/ensembles-pass11';
const pins = Object.freeze({
  'liaison-legs': '88ce8c41524897c7595c840159cd0cef6a2953d59902849c82bf6e70bde98841',
  'liaison-upper': 'cbd7589b61a04111d5697f59759938f87eff21a8ad197c43e034d9a235d09773',
  'specialist-legs': '0ee49a6a8bf5fc912919fa6b7e66eb71f8f00deae90f45e26f62ae52cd8d6cd9',
  'specialist-upper': 'a23a9ea8e69cad475ad73f3e8b409a04ecc000588ad5684ecdc6866709faca75',
  'technician-legs': '04f3e0040e630794169d844f7a3e5e4cba475c27528d06577338b9ee6660379f',
  'technician-upper': '21b1c3b51f2c1285ec021f8c72395c67b51ae3ab8030df66f09a2e2ac0229e9e',
  'watch-legs': 'dd13db928eae22fa4ac03919c20910f5dca67cdfbb00b832b40135e9d4f68544',
});
export const PUBLIC_PLAYER_ENSEMBLES_PASS11 = Object.freeze(Object.keys(pins).map(name => folder + '/' + name + '.png'));
const publicFiles = ['src/player-ensembles-pass11.js', ...PUBLIC_PLAYER_ENSEMBLES_PASS11];
const privateFiles = [
  'scripts/public-player-ensembles-pass11.mjs', 'scripts/verify-player-ensembles-pass11.mjs', 'scripts/qa-player-ensembles-pass11.py',
  'docs/development/PLAYER_ENSEMBLES_PASS11_20261212.json'
];

export function publicPlayerEnsemblesPathAdmissionPass11(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(s => !s || s === '.' || s === '..')) return false;
  if (path === folder) return directory;
  if (publicFiles.includes(path)) return !directory;
  if (privateFiles.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/ensembles-pass11|src\/player-ensembles-pass11|scripts\/(?:public|verify|qa)-player-ensembles-pass11|docs\/development\/PLAYER_ENSEMBLES_PASS11)/i.test(path)) return false;
  return null;
}

export async function verifyPublicPlayerEnsemblesPass11(root, { strict = false } = {}) {
  async function regular(path) {
    let full = root;
    for (const part of path.split('/')) {
      assert.ok((await lstat(full)).isDirectory(), full);
      full = join(full, part);
    }
    assert.ok((await lstat(full)).isFile(), path);
    return readFile(full);
  }
  for (const [key, sha] of Object.entries(pins)) {
    const path = folder + '/' + key + '.png';
    const bytes = await regular(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [1254, 1254, 8, 6, 0, 0, 0], path);
  }
  if (strict) assert.deepEqual((await readdir(join(root, folder))).sort(), Object.keys(pins).map(key => key + '.png').sort());
  for (const path of [publicFiles[0], 'src/player-appearance-v126.js', 'src/player-costume-parts-v165.js', 'src/costume-ui-v119.js', 'src/player-appearance-ui-v126.js']) {
    assert.ok((await regular(path)).equals(await readFile(new URL('../' + path, import.meta.url))), path);
  }
  return { originals: Object.keys(pins).length, approved1to1: 0 };
}
