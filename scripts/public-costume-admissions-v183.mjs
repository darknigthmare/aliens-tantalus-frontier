import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAYER_COSTUME_PART_ASSETS_V183, PLAYER_COSTUME_OUTFITS_V183 } from '../src/player-costume-parts-v183.js';

const root = 'assets/openai/sprites/player/costume-parts-v183';
export const PUBLIC_COSTUME_ASSET_PATHS_V183 = Object.freeze([
  `${root}/prometheus-expedition/upper.png`, `${root}/prometheus-expedition/legs.png`,
  `${root}/covenant-expedition/upper.png`, `${root}/covenant-expedition/legs.png`
]);
export const PUBLIC_COSTUME_RUNTIME_PATHS_V183 = Object.freeze(['src/player-costume-parts-v183.js']);
const files = new Set(PUBLIC_COSTUME_ASSET_PATHS_V183);
const directories = new Set([root, `${root}/prometheus-expedition`, `${root}/covenant-expedition`]);
const sourceHashes = [
  'de96cf653a1342ca239c8985faf982300f26250151576f0d79f99afc7d600781',
  'afc7c9a361e84766bbc0c9a93db948349c667f227d66c2e922992df85eda8fb0',
  'eb6beca991f51fe732e243639517c8d431b4c0a438f306ca855a9c9e79dcba11',
  '5c455f06df00555287267d2a6047e9dd3f0d2be55fe87ea6317967cc3cc138b5'
];

export function publicCostumePathAdmissionV183(path, { directory = false } = {}) {
  if (typeof path !== 'string' || path.startsWith('/') || path.includes('\\')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/')) return directory ? directories.has(path) : files.has(path);
  if (PUBLIC_COSTUME_RUNTIME_PATHS_V183.includes(path)) return !directory;
  return null;
}

export async function verifyPublicCostumeAdmissionsV183(projectRoot, { strict = false } = {}) {
  assert.equal(PLAYER_COSTUME_OUTFITS_V183.length, 2);
  assert.deepEqual(PLAYER_COSTUME_PART_ASSETS_V183.map(asset => asset.path.slice(1)), PUBLIC_COSTUME_ASSET_PATHS_V183);
  for (const [index, asset] of PLAYER_COSTUME_PART_ASSETS_V183.entries()) {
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
        assert.equal(publicCostumePathAdmissionV183(path, { directory: entry.isDirectory() }), true, path);
        if (entry.isDirectory()) await walk(path);
      }
    };
    await walk(root);
  }
  return { ok: true, modularOutfits: 2, nativePartAtlases: 4, approved1to1: 0 };
}
