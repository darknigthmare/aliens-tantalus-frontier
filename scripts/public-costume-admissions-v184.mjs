import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAYER_COSTUME_PART_ASSETS_V184, PLAYER_COSTUME_OUTFITS_V184 } from '../src/player-costume-parts-v184.js';

const root = 'assets/openai/sprites/player/costume-parts-v184';
export const PUBLIC_COSTUME_ASSET_PATHS_V184 = Object.freeze([
  `${root}/nostromo-dallas-compression/upper.png`, `${root}/nostromo-dallas-compression/legs.png`,
  `${root}/nostromo-ripley-compression/upper.png`, `${root}/nostromo-ripley-compression/legs.png`
]);
export const PUBLIC_COSTUME_RUNTIME_PATHS_V184 = Object.freeze(['src/player-costume-parts-v184.js']);
const files = new Set(PUBLIC_COSTUME_ASSET_PATHS_V184);
const directories = new Set([root, `${root}/nostromo-dallas-compression`, `${root}/nostromo-ripley-compression`]);
const sourceHashes = [
  '6f97d44b5104cb493baa100e315854d0367c102e4424b699cca984f6053f8d7e',
  '2537003595d326484f4d77529f4bde26445930dbd6a7db383565cd7da5181981',
  'fae1a162e380c1fb94759e236fa46ab84e3bc421b2d91a762dd7c6ca0f8244b9',
  'd55b5557476ceacf0c631162bc9bcc75ed6f345e8928ebb7d4746079ee4d7266'
];

export function publicCostumePathAdmissionV184(path, { directory = false } = {}) {
  if (typeof path !== 'string' || path.startsWith('/') || path.includes('\\')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/')) return directory ? directories.has(path) : files.has(path);
  if (PUBLIC_COSTUME_RUNTIME_PATHS_V184.includes(path)) return !directory;
  return null;
}

export async function verifyPublicCostumeAdmissionsV184(projectRoot, { strict = false } = {}) {
  assert.equal(PLAYER_COSTUME_OUTFITS_V184.length, 2);
  assert.deepEqual(PLAYER_COSTUME_PART_ASSETS_V184.map(asset => asset.path.slice(1)), PUBLIC_COSTUME_ASSET_PATHS_V184);
  for (const [index, asset] of PLAYER_COSTUME_PART_ASSETS_V184.entries()) {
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
        assert.equal(publicCostumePathAdmissionV184(path, { directory: entry.isDirectory() }), true, path);
        if (entry.isDirectory()) await walk(path);
      }
    };
    await walk(root);
  }
  return { ok: true, modularOutfits: 2, nativePartAtlases: 4, approved1to1: 0 };
}
