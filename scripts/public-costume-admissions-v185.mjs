import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAYER_COSTUME_PART_ASSETS_V185, PLAYER_COSTUME_OUTFITS_V185 } from '../src/player-costume-parts-v185.js';

const root = 'assets/openai/sprites/player/costume-parts-v185';
const slugs = Object.freeze(['rain-pressure', 'romulus-hazmat']);
export const PUBLIC_COSTUME_ASSET_PATHS_V185 = Object.freeze([
  `${root}/rain-pressure/upper.png`, `${root}/rain-pressure/legs.png`,
  `${root}/romulus-hazmat/upper.png`, `${root}/romulus-hazmat/legs.png`
]);
export const PUBLIC_COSTUME_RUNTIME_PATHS_V185 = Object.freeze(['src/player-costume-parts-v185.js']);
export const PUBLIC_COSTUME_SOURCE_PATHS_V185 = Object.freeze([
  'scripts/public-costume-admissions-v185.mjs', 'scripts/verify-costume-parts-v185.mjs',
  'scripts/qa-costume-parts-v185.py', 'docs/development/COSTUMES_V185.json'
]);
const files = new Set(PUBLIC_COSTUME_ASSET_PATHS_V185);
const directories = new Set([root, ...slugs.map(slug => `${root}/${slug}`)]);
const sourceHashes = Object.freeze([
  '033969bf9508ee270294de5fba3ce1091c04b83dbd2fa1961428a4ff5198591f',
  'd8c37e9e443eec53af25b670d61264124bda6f76a7c9ed5464576a3e401593a4',
  'a529549939ff24ba89af394762879d23c01a9284f7d509fa486cb46403d01a55',
  'ab35a0f9a940a02c2b58096b3c15b5381949f7dcdf7a0e9ea5913973bd09c855'
]);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

export function publicCostumePathAdmissionV185(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.startsWith('/')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/')) return directory ? directories.has(path) : files.has(path);
  if (PUBLIC_COSTUME_RUNTIME_PATHS_V185.includes(path)) return !directory;
  if (PUBLIC_COSTUME_SOURCE_PATHS_V185.includes(path)) return !directory && !built;
  // Similar names must not fall through to the generic PNG/JS admission.
  if (/^assets\/openai\/sprites\/player\/costume-parts-v185(?:[^0-9]|$)/i.test(path)
    || /^src\/player-costume-parts-v185(?:[^0-9]|$)/i.test(path)) return false;
  return null;
}

export async function verifyPublicCostumeAdmissionsV185(projectRoot, { strict = false } = {}) {
  const projectStat = await lstat(projectRoot);
  assert.equal(projectStat.isSymbolicLink(), false, 'Linked costume project root');
  assert.equal(projectStat.isDirectory(), true, 'Costume project root must be a directory');
  assert.deepEqual(PLAYER_COSTUME_OUTFITS_V185.map(outfit => [outfit.slug, outfit.id, outfit.costumeId]),
    slugs.map(slug => [slug, `outfit-${slug}-v185`, `franchise-${slug}`]));
  assert.deepEqual(PLAYER_COSTUME_PART_ASSETS_V185.map(asset => asset.path),
    PUBLIC_COSTUME_ASSET_PATHS_V185.map(path => '/' + path));
  const regularInput = async path => {
    let current = projectRoot;
    const parts = path.split('/');
    for (const [index, part] of parts.entries()) {
      current = join(current, part);
      const stat = await lstat(current);
      assert.equal(stat.isSymbolicLink(), false, `Linked costume input: ${path}`);
      assert.equal(index === parts.length - 1 ? stat.isFile() : stat.isDirectory(), true, path);
    }
    return current;
  };
  for (const [index, asset] of PLAYER_COSTUME_PART_ASSETS_V185.entries()) {
    const slug = slugs[Math.floor(index / 2)], part = index % 2 ? 'legs' : 'upper';
    assert.equal(Object.isFrozen(asset), true);
    assert.equal(asset.id, `player.echo9.costume-parts-v185.${slug}.${part}`);
    assert.equal(asset.imageKey, `playerCostumePartsV185:${slug}:${part}`);
    assert.equal(asset.kind, `costume-${part}-parts`);
    assert.equal(asset.rigType, 'echo9');
    assert.deepEqual([asset.width, asset.height, asset.sourceWidth, asset.sourceHeight], [1254, 1254, 1254, 1254]);
    assert.equal(asset.sourceFacing, 1);
    assert.equal(asset.exact, false);
    assert.equal(asset.pixelEditsAfterGeneration, false);
    assert.equal(asset.sha256, sourceHashes[index]);
    const bytes = await readFile(await regularInput(PUBLIC_COSTUME_ASSET_PATHS_V185[index]));
    assert.equal(sha(bytes), sourceHashes[index]);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.toString('ascii', 12, 16), 'IHDR');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1254, 1254]);
    assert.deepEqual([...bytes.subarray(24, 29)], [8, 6, 0, 0, 0]);
  }
  for (const path of PUBLIC_COSTUME_RUNTIME_PATHS_V185) {
    const bytes = await readFile(await regularInput(path));
    assert.equal(sha(bytes), sha(await readFile(new URL('../' + path, import.meta.url))), `Costume runtime bytes differ: ${path}`);
  }
  if (strict) {
    const walk = async folder => {
      for (const entry of await readdir(join(projectRoot, folder), { withFileTypes: true })) {
        const path = `${folder}/${entry.name}`;
        assert.equal(entry.isSymbolicLink(), false, `Linked costume input: ${path}`);
        assert.equal(publicCostumePathAdmissionV185(path, { directory: entry.isDirectory() }), true, path);
        if (entry.isDirectory()) await walk(path);
      }
    };
    await walk(root);
  }
  return { ok: true, modularOutfits: 2, nativePartAtlases: 4, approved1to1: 0 };
}
