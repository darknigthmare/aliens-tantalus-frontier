import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAYER_COSTUME_PART_ASSETS_V187, COSTUME_APPEARANCE_ITEMS_V187,
  COSTUME_DOCUMENTED_GARMENTS_V187 } from '../src/player-costume-parts-v187.js';

const root = 'assets/openai/sprites/player/costume-parts-v187';
export const PUBLIC_COSTUME_ASSET_PATHS_V187 = Object.freeze([`${root}/walter-board-upper/upper.png`, `${root}/lancer-production-sculpt/upper.png`, `${root}/lancer-production-sculpt/legs.png`]);
export const PUBLIC_COSTUME_RUNTIME_PATHS_V187 = Object.freeze(['src/player-costume-parts-v187.js']);
export const PUBLIC_COSTUME_SOURCE_PATHS_V187 = Object.freeze([
  'scripts/public-costume-admissions-v187.mjs', 'scripts/verify-costume-parts-v187.mjs',
  'scripts/qa-costume-parts-v187.py', 'docs/development/COSTUMES_V187.json'
]);
const directories = new Set([root, `${root}/walter-board-upper`, `${root}/lancer-production-sculpt`]);
const sourceHashes = Object.freeze(['480b8b4facf48b20a07e38c3c6bc727cbd8cb29ae596fcf10c569ddcec919aaf', 'dc0eef6993ae78fde40851cfa61caa515eac19f131a66cc61aed2cb019c32775', '57f8f7be9d5d8e0f50b26ecd7f0efdb490684ced9ade6ad7f5ca1847eb75c3b8']);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
export function publicCostumePathAdmissionV187(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.startsWith('/')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/')) return directory ? directories.has(path) : PUBLIC_COSTUME_ASSET_PATHS_V187.includes(path);
  if (PUBLIC_COSTUME_RUNTIME_PATHS_V187.includes(path)) return !directory;
  if (PUBLIC_COSTUME_SOURCE_PATHS_V187.includes(path)) return !directory && !built;
  if (/^assets\/openai\/sprites\/player\/costume-parts-v187(?:[^0-9]|$)/i.test(path)
    || /^src\/player-costume-parts-v187(?:[^0-9]|$)/i.test(path)
    || /^scripts\/(?:public-costume-admissions|verify-costume-parts|qa-costume-parts)-v187(?:[^0-9]|$)/i.test(path)
    || /^docs\/development\/COSTUMES_V187(?:[^0-9]|$)/i.test(path)) return false;
  return null;
}
export async function verifyPublicCostumeAdmissionsV187(projectRoot, { strict = false } = {}) {
  assert.equal((await lstat(projectRoot)).isSymbolicLink(), false);
  assert.deepEqual(COSTUME_DOCUMENTED_GARMENTS_V187.map(garment => [garment.costumeId, garment.completeUniform, garment.exact]), [['franchise-walter', false, false], ['documented-lancer-production-sculpt-v187', false, false]]);
  assert.deepEqual(COSTUME_APPEARANCE_ITEMS_V187.map(item => [item.id, item.slot]), [
    ['torso-walter-board-upper-v187', 'torso'], ['arms-walter-board-upper-v187', 'arms'], ['torso-lancer-production-sculpt-v187', 'torso'], ['arms-lancer-production-sculpt-v187', 'arms'], ['legs-lancer-production-sculpt-v187', 'legs'], ['helmet-lancer-production-sculpt-v187', 'helmet']
  ]);
  for (const item of COSTUME_APPEARANCE_ITEMS_V187) {
    assert.equal(item.cosmeticOnly, true); assert.equal(item.exact, false);
    assert.ok(['documented-upper-garment-only', 'documented-production-sculpt-shape-render-colors'].includes(item.referenceScope));
  }
  assert.equal(PLAYER_COSTUME_PART_ASSETS_V187.length, 3);
  const regularInput = async path => {
    let current = projectRoot; const parts = path.split('/');
    for (const [index, part] of parts.entries()) {
      current = join(current, part); const stat = await lstat(current);
      assert.equal(stat.isSymbolicLink(), false, `Linked costume input: ${path}`);
      assert.equal(index === parts.length - 1 ? stat.isFile() : stat.isDirectory(), true, path);
    }
    return current;
  };
  for (const [index, asset] of PLAYER_COSTUME_PART_ASSETS_V187.entries()) {
    assert.equal(asset.path, '/' + PUBLIC_COSTUME_ASSET_PATHS_V187[index]); assert.equal(asset.sha256, sourceHashes[index]);
    assert.equal(asset.exact, false); assert.equal(asset.pixelEditsAfterGeneration, false);
    const bytes = await readFile(await regularInput(PUBLIC_COSTUME_ASSET_PATHS_V187[index]));
    assert.equal(sha(bytes), sourceHashes[index]); assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)], [1254, 1254, 8, 6, 0, 0, 0]);
  }
  for (const path of PUBLIC_COSTUME_RUNTIME_PATHS_V187)
    assert.equal(sha(await readFile(await regularInput(path))), sha(await readFile(new URL('../' + path, import.meta.url))), path);
  if (strict) {
    const walk = async folder => {
      for (const entry of await readdir(join(projectRoot, folder), { withFileTypes: true })) {
        const path = `${folder}/${entry.name}`;
        assert.equal(entry.isSymbolicLink(), false, path);
        assert.equal(publicCostumePathAdmissionV187(path, { directory: entry.isDirectory() }), true, path);
        if (entry.isDirectory()) await walk(path);
      }
    };
    await walk(root);
  }
  return { ok: true, nativePartAtlases: 3, documentedGarments: 2, cosmeticItems: 6, completeUniformsAdded: 0, approved1to1: 0 };
}
