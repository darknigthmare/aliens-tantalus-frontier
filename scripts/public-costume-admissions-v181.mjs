import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAYER_COSTUME_PART_ASSETS_V181, PLAYER_COSTUME_OUTFITS_V181 } from '../src/player-costume-parts-v181.js';

const root = 'assets/openai/sprites/player/costume-parts-v181';
export const PUBLIC_COSTUME_ASSET_PATHS_V181 = Object.freeze([
  `${root}/andy-coveralls/upper.png`, `${root}/andy-coveralls/legs.png`,
  `${root}/navarro-jacket/upper.png`, `${root}/navarro-jacket/legs.png`
]);
export const PUBLIC_COSTUME_RUNTIME_PATHS_V181 = Object.freeze(['src/player-costume-parts-v181.js']);
const files = new Set(PUBLIC_COSTUME_ASSET_PATHS_V181);
const directories = new Set([root, `${root}/andy-coveralls`, `${root}/navarro-jacket`]);
const sourceHashes = [
  'db6fafcd5c321041572a2cea6bba112c0079ab493bcebc0f06099f577d6acf8c',
  '74dc7152c48a583fe76eea0663cfd81b8ca2b0080bf25c19eea75d0613fe0ffa',
  'b1e016b352797b3423b3a46005e398f3a65bcb278bb3dc0bbdd95d6944e134cd',
  '46269215106236b7766f5b1dd87b16c31410ed9a4aac56f23801174d1b0a1a92'
];

export function publicCostumePathAdmissionV181(path, { directory = false } = {}) {
  if (typeof path !== 'string' || path.startsWith('/') || path.includes('\\')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/')) return directory ? directories.has(path) : files.has(path);
  if (PUBLIC_COSTUME_RUNTIME_PATHS_V181.includes(path)) return !directory;
  return null;
}

export async function verifyPublicCostumeAdmissionsV181(projectRoot, { strict = false } = {}) {
  assert.equal(PLAYER_COSTUME_OUTFITS_V181.length, 2);
  assert.deepEqual(PLAYER_COSTUME_PART_ASSETS_V181.map(asset => asset.path.slice(1)), PUBLIC_COSTUME_ASSET_PATHS_V181);
  for (const [index, asset] of PLAYER_COSTUME_PART_ASSETS_V181.entries()) {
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
        assert.equal(publicCostumePathAdmissionV181(path, { directory: entry.isDirectory() }), true, path);
        if (entry.isDirectory()) await walk(path);
      }
    };
    await walk(root);
  }
  return { ok: true, modularOutfits: 2, nativePartAtlases: 4, approved1to1: 0 };
}
