import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAYER_COSTUME_PART_ASSETS_V180, PLAYER_COSTUME_OUTFITS_V180 } from '../src/player-costume-parts-v180.js';

const root = 'assets/openai/sprites/player/costume-parts-v180';
export const PUBLIC_COSTUME_ASSET_PATHS_V180 = Object.freeze([
  `${root}/fury-ripley/upper.png`, `${root}/fury-ripley/legs.png`,
  `${root}/ripley8/upper.png`, `${root}/ripley8/legs.png`
]);
export const PUBLIC_COSTUME_RUNTIME_PATHS_V180 = Object.freeze(['src/player-costume-parts-v180.js']);
const files = new Set(PUBLIC_COSTUME_ASSET_PATHS_V180);
const directories = new Set([root, `${root}/fury-ripley`, `${root}/ripley8`]);
const sourceHashes = [
  'dda3965a207d89649ee39b6a0c17aedb822f8d46510e962e5c30625e4dbf13ca',
  'b5e2a93e80e951298e078e96dfd5ab930836cfbcadfe14b4c45782b81cbdee1a',
  'dac0f5d3aa8a88ec6267d11ce207c9b91f993eeb26acf02db2c76d0f9013754a',
  '205b979e02a524222c627c4137e2ea1ecf3a49220deb0564d61f9eb4feda8004'
];

export function publicCostumePathAdmissionV180(path, { directory = false } = {}) {
  if (typeof path !== 'string' || path.startsWith('/') || path.includes('\\')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/')) return directory ? directories.has(path) : files.has(path);
  if (PUBLIC_COSTUME_RUNTIME_PATHS_V180.includes(path)) return !directory;
  return null;
}

export async function verifyPublicCostumeAdmissionsV180(projectRoot, { strict = false } = {}) {
  assert.equal(PLAYER_COSTUME_OUTFITS_V180.length, 2);
  assert.deepEqual(PLAYER_COSTUME_PART_ASSETS_V180.map(asset => asset.path.slice(1)), PUBLIC_COSTUME_ASSET_PATHS_V180);
  for (const [index, asset] of PLAYER_COSTUME_PART_ASSETS_V180.entries()) {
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
        assert.equal(publicCostumePathAdmissionV180(path, { directory: entry.isDirectory() }), true, path);
        if (entry.isDirectory()) await walk(path);
      }
    };
    await walk(root);
  }
  return { ok: true, modularOutfits: 2, nativePartAtlases: 4, approved1to1: 0 };
}
