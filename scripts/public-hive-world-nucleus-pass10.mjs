import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { HIVE_WORLD_NUCLEUS_PASS10, HIVE_WORLD_GUARDS_PASS10 } from '../src/hive-world-nucleus-pass10.js';

const root = 'assets/story/hive-world-pass10';
const expected = Object.freeze({
  'nucleus-2': ['89df461f242a7789e7cdd7a2cda8039fb51380954551992b972c5f9b841f55b1', [85, 172, 1067, 874], [425, 862], 850],
  'nucleus-3': ['4cca8518168696f115e8bb91b95e95bc935ba441067f641eb3da3b5f3b147803', [84, 165, 1074, 880], [422, 868], 856],
  'nucleus-spent': ['ccc34886a2330d95a261e5ef1cee135fd6fb352f15ac494faae9ae5cf560278e', [85, 490, 1071, 468], [426, 456], 845],
  guard: ['b136c7b7b241600779f4f7bfa084422b09c1b87db6a2225b0d63091d5f96a7b9', [133, 252, 1015, 745], [407, 733], 721, 1330, 1182],
  reinforcement: ['cf55d9b11053bcc1c736b068b24728ba48f97523c043add7f1c59f3e41eddadb', [136, 253, 1013, 738], [406, 726], 714, 1330, 1182]
});
export const PUBLIC_HIVE_WORLD_NUCLEUS_MEDIA_PASS10 = Object.freeze(Object.keys(expected).map(id => root + '/' + id + '.png'));
export const PUBLIC_HIVE_WORLD_NUCLEUS_MODULES_PASS10 = Object.freeze(['src/hive-world-nucleus-pass10.js']);
export const PUBLIC_HIVE_WORLD_NUCLEUS_SOURCE_PASS10 = Object.freeze([
  'scripts/public-hive-world-nucleus-pass10.mjs', 'docs/development/HIVE_WORLD_ART_PASS10_20261212.json'
]);

export function publicHiveWorldNucleusPathAdmissionPass10(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path)
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/'))
    return directory ? path === root : PUBLIC_HIVE_WORLD_NUCLEUS_MEDIA_PASS10.includes(path);
  if (PUBLIC_HIVE_WORLD_NUCLEUS_MODULES_PASS10.includes(path)) return !directory;
  if (PUBLIC_HIVE_WORLD_NUCLEUS_SOURCE_PASS10.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/hive-world-pass10|src\/hive-world-nucleus-pass10|scripts\/public-hive-world-nucleus-pass10|docs\/development\/HIVE_WORLD_ART_PASS10_20261212)(?:[^a-z0-9]|$)/i.test(path)) return false;
  return null;
}

export async function verifyPublicHiveWorldNucleusPass10(projectRoot, { strict = false } = {}) {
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
  const sprites = { ...HIVE_WORLD_NUCLEUS_PASS10, ...HIVE_WORLD_GUARDS_PASS10 };
  assert.deepEqual(Object.keys(sprites).sort(), Object.keys(expected).sort());
  for (const [id, [sha256, rect, pivot, liveHeight, width = 1290, height = 1219]] of Object.entries(expected)) {
    const art = sprites[id], path = root + '/' + id + '.png';
    assert.equal(art.path, '/' + path);
    assert.equal(art.imageKey, 'tr0:' + id + ':pass10');
    assert.equal(art.canonExact, false);
    assert.equal(art.sha256, sha256);
    assert.deepEqual(art.sourceRect, rect);
    assert.deepEqual(art.pivot, pivot);
    assert.deepEqual([art.width, art.height], [width, height]);
    assert.equal(art.scale, (id.startsWith('nucleus') ? 205.8 : 60.9) / liveHeight);
    assert.ok(rect[0] >= 0 && rect[1] >= 0 && rect[0] + rect[2] <= art.width && rect[1] + rect[3] <= art.height);
    const bytes = await regular(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [art.width, art.height, 8, 6, 0, 0, 0]);
  }
  for (const path of PUBLIC_HIVE_WORLD_NUCLEUS_MODULES_PASS10)
    assert.deepEqual(await regular(path), await readFile(new URL('../' + path, import.meta.url)), path);
  if (strict) for (const entry of await readdir(join(projectRoot, root), { withFileTypes: true })) {
    assert.equal(entry.isSymbolicLink(), false);
    assert.equal(entry.isFile(), true);
    assert.equal(publicHiveWorldNucleusPathAdmissionPass10(root + '/' + entry.name), true);
  }
  return { newOriginalPngs: 5, livePhasesAdded: 2, spentShells: 1, guardVariants: 2, approved1to1: 0 };
}
