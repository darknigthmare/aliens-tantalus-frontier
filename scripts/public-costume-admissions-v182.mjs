import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAYER_COSTUME_PART_ASSETS_V182, PLAYER_COSTUME_OUTFITS_V182 } from '../src/player-costume-parts-v182.js';

const root = 'assets/openai/sprites/player/costume-parts-v182';
export const PUBLIC_COSTUME_ASSET_PATHS_V182 = Object.freeze([
  `${root}/fury-inmate/upper.png`, `${root}/fury-inmate/legs.png`,
  `${root}/betty-crew/upper.png`, `${root}/betty-crew/legs.png`
]);
export const PUBLIC_COSTUME_RUNTIME_PATHS_V182 = Object.freeze(['src/player-costume-parts-v182.js']);
const files = new Set(PUBLIC_COSTUME_ASSET_PATHS_V182);
const directories = new Set([root, `${root}/fury-inmate`, `${root}/betty-crew`]);
const sourceHashes = [
  '03eb59e8a951a2808e444ed16608b8e0c845f9ef1f30d57a2780c7ea6c398cb8',
  '790f51db56447228b0fbb3848e2e744c36d2670767aca76cb962edc91316eb65',
  'c8c97da72779567b1cb1d9343f3317b2877bb7b6fb19b4929a5f7f314aff72c8',
  '8560ceecbeec374f5a1649dd5e8a4abfcbe867a389a38ec0fd5da97eb8bbad8c'
];

export function publicCostumePathAdmissionV182(path, { directory = false } = {}) {
  if (typeof path !== 'string' || path.startsWith('/') || path.includes('\\')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/')) return directory ? directories.has(path) : files.has(path);
  if (PUBLIC_COSTUME_RUNTIME_PATHS_V182.includes(path)) return !directory;
  return null;
}

export async function verifyPublicCostumeAdmissionsV182(projectRoot, { strict = false } = {}) {
  assert.equal(PLAYER_COSTUME_OUTFITS_V182.length, 2);
  assert.deepEqual(PLAYER_COSTUME_PART_ASSETS_V182.map(asset => asset.path.slice(1)), PUBLIC_COSTUME_ASSET_PATHS_V182);
  for (const [index, asset] of PLAYER_COSTUME_PART_ASSETS_V182.entries()) {
    const path = asset.path.slice(1);
    let current = projectRoot;
    for (const [partIndex, part] of path.split('/').entries()) {
      current = join(current, part);
      const stat = await lstat(current);
      assert.equal(stat.isSymbolicLink(), false, `Linked costume input: ${path}`);
      assert.equal(partIndex === path.split('/').length - 1 ? stat.isFile() : stat.isDirectory(), true);
    }
    const bytes = await readFile(current);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sourceHashes[index]);
    assert.equal(asset.sha256, sourceHashes[index]);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1254, 1254]);
    assert.equal(bytes[24], 8); assert.equal(bytes[25], 6); assert.equal(bytes[28], 0);
  }
  if (strict) {
    const walk = async folder => {
      for (const entry of await readdir(join(projectRoot, folder), { withFileTypes: true })) {
        const path = `${folder}/${entry.name}`;
        assert.equal(entry.isSymbolicLink(), false);
        assert.equal(publicCostumePathAdmissionV182(path, { directory: entry.isDirectory() }), true, path);
        if (entry.isDirectory()) await walk(path);
      }
    };
    await walk(root);
  }
  return { ok: true, modularOutfits: 2, nativePartAtlases: 4, approved1to1: 0 };
}
