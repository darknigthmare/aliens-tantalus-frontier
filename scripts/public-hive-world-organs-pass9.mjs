import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { HIVE_WORLD_ORGANS_PASS9 } from '../src/hive-world-organs-pass9.js';

const root = 'assets/story/hive-world-pass9';
const expected = Object.freeze({
  'ganglion-depleted': ['b345e292ea9d6bd44b06edf3b1c1ee4693ff355dc1f16d1df259517ee7d171fc', [388, 336, 495, 572]],
  'lung-depleted': ['5bd49f0c94be69b02bc7a82a171b9e5bec5acfb1d2d7375c677382f2116d44c0', [378, 329, 499, 582]],
  'lung-intact': ['fcfe13dcd79c1b1d1edb874abdb1a9ff435f7d022a81f4959d7dbbcaf4c8d052', [382, 332, 496, 577]],
  'nucleus': ['109199ce041851ceba729b657aef60f641ef2572e01aaf73cdb445501975aa75', [86, 176, 1070, 869]],
  'stomach-depleted': ['2ce1d5e41a911a4b9a8793c701f2432e6f4b6ae7e88fc1517fdbbad3360a8539', [387, 335, 490, 576]],
  'stomach-intact': ['eba1de7d1a5248e56f8f589fa3d173e5f5455afa61561535222286ca9c316e1c', [390, 336, 486, 574]],
  'ventricle-depleted': ['dc9c06f63bf5fa024f9ee163381c8f63788fd1e9059250da85a785b96962a1dc', [386, 337, 500, 569]],
  'ventricle-intact': ['44013bd010f3c88b4d6d76ec4723f8ac6e347bad1919adbcf7d86f1b07e8259e', [389, 338, 495, 568]],
});
export const PUBLIC_HIVE_WORLD_ORGANS_MEDIA_PASS9 = Object.freeze(Object.keys(expected).map(id => root + '/' + id + '.png'));
export const PUBLIC_HIVE_WORLD_ORGANS_MODULES_PASS9 = Object.freeze(['src/hive-world-organs-pass9.js']);
export const PUBLIC_HIVE_WORLD_ORGANS_SOURCE_PASS9 = Object.freeze([
  'scripts/public-hive-world-organs-pass9.mjs', 'docs/development/HIVE_WORLD_ORGANS_PASS9_20261212.json'
]);

export function publicHiveWorldOrgansPathAdmissionPass9(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path)
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/'))
    return directory ? path === root : PUBLIC_HIVE_WORLD_ORGANS_MEDIA_PASS9.includes(path);
  if (PUBLIC_HIVE_WORLD_ORGANS_MODULES_PASS9.includes(path)) return !directory;
  if (PUBLIC_HIVE_WORLD_ORGANS_SOURCE_PASS9.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/hive-world-pass9|src\/hive-world-organs-pass9|scripts\/public-hive-world-organs-pass9|docs\/development\/HIVE_WORLD_ORGANS_PASS9_20261212)(?:[^a-z0-9]|$)/i.test(path)) return false;
  return null;
}

export async function verifyPublicHiveWorldOrgansPass9(projectRoot, { strict = false } = {}) {
  assert.equal((await lstat(projectRoot)).isSymbolicLink(), false, 'Linked project root');
  async function regular(path) {
    let current = projectRoot;
    const parts = path.split('/');
    for (const [index, part] of parts.entries()) {
      current = join(current, part);
      const stat = await lstat(current);
      assert.equal(stat.isSymbolicLink(), false, path);
      assert.equal(index === parts.length - 1 ? stat.isFile() : stat.isDirectory(), true, path);
    }
    return readFile(current);
  }
  assert.deepEqual(Object.keys(HIVE_WORLD_ORGANS_PASS9).sort(), Object.keys(expected).sort());
  for (const [id, [sha256, rect]] of Object.entries(expected)) {
    const art = HIVE_WORLD_ORGANS_PASS9[id], path = root + '/' + id + '.png';
    assert.equal(art.path, '/' + path);
    assert.equal(art.imageKey, 'tr0:' + id + ':pass9');
    assert.equal(art.canonExact, false);
    assert.equal(art.sha256, sha256);
    assert.deepEqual(art.sourceRect, rect);
    assert.deepEqual(art.pivot, id === 'nucleus' ? [424, 857] : [rect[2] / 2, rect[3] / 2]);
    assert.deepEqual([art.width, art.height], id === 'nucleus' ? [1290, 1219] : [1254, 1254]);
    const bytes = await regular(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [art.width, art.height, 8, 6, 0, 0, 0]);
  }
  for (const path of PUBLIC_HIVE_WORLD_ORGANS_MODULES_PASS9)
    assert.deepEqual(await regular(path), await readFile(new URL('../' + path, import.meta.url)), path);
  if (strict) for (const entry of await readdir(join(projectRoot, root), { withFileTypes: true })) {
    assert.equal(entry.isSymbolicLink(), false);
    assert.equal(entry.isFile(), true);
    assert.equal(publicHiveWorldOrgansPathAdmissionPass9(root + '/' + entry.name), true);
  }
  return { newOriginalPngs: 8, intactOrgans: 3, depletedOrgans: 4, nucleus: 1, approved1to1: 0 };
}
