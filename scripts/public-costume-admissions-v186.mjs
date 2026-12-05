import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAYER_COSTUME_PART_ASSETS_V186, PLAYER_COSTUME_OUTFITS_V186,
  COSTUME_APPEARANCE_ITEMS_V186, COSTUME_APPEARANCE_PRESETS_V186 } from '../src/player-costume-parts-v186.js';

const root = 'assets/openai/sprites/player/costume-parts-v186';
const slugs = Object.freeze(['fireteam-ape-mk3', 'dark-descent-marine']);
export const PUBLIC_COSTUME_ASSET_PATHS_V186 = Object.freeze([
  `${root}/fireteam-ape-mk3/upper.png`, `${root}/fireteam-ape-mk3/legs.png`,
  `${root}/dark-descent-marine/upper.png`, `${root}/dark-descent-marine/legs.png`
]);
export const PUBLIC_COSTUME_RUNTIME_PATHS_V186 = Object.freeze(['src/player-costume-parts-v186.js']);
export const PUBLIC_COSTUME_SOURCE_PATHS_V186 = Object.freeze([
  'scripts/public-costume-admissions-v186.mjs', 'scripts/verify-costume-parts-v186.mjs',
  'scripts/qa-costume-parts-v186.py', 'docs/development/COSTUMES_V186.json'
]);
const files = new Set(PUBLIC_COSTUME_ASSET_PATHS_V186);
const directories = new Set([root, ...slugs.map(slug => `${root}/${slug}`)]);
const sourceHashes = Object.freeze([
  '04e8ac88bcdaf157b2fcff599796826a0aee0adc3e903cc584e20219aea5de43',
  '98c633e10ce8f801792c31ada5ae7af59818616f7be7c83fd5e320a006976f5b',
  'f84e70ffcd88c2cd0da19f7811939ee9693017402033cb064701c69b222f183b',
  'f607a831af8ccd54821c7d1f749882925f65db727b4c50e18b8a3e390d109f3c'
]);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

export function publicCostumePathAdmissionV186(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.startsWith('/')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/')) return directory ? directories.has(path) : files.has(path);
  if (PUBLIC_COSTUME_RUNTIME_PATHS_V186.includes(path)) return !directory;
  if (PUBLIC_COSTUME_SOURCE_PATHS_V186.includes(path)) return !directory && !built;
  // Similar names must not fall through to the generic PNG/JS admission.
  if (/^assets\/openai\/sprites\/player\/costume-parts-v186(?:[^0-9]|$)/i.test(path)
    || /^src\/player-costume-parts-v186(?:[^0-9]|$)/i.test(path)
    || /^scripts\/(?:public-costume-admissions|verify-costume-parts|qa-costume-parts)-v186(?:[^0-9]|$)/i.test(path)
    || /^docs\/development\/COSTUMES_V186(?:[^0-9]|$)/i.test(path)) return false;
  return null;
}

export async function verifyPublicCostumeAdmissionsV186(projectRoot, { strict = false } = {}) {
  const projectStat = await lstat(projectRoot);
  assert.equal(projectStat.isSymbolicLink(), false, 'Linked costume project root');
  assert.equal(projectStat.isDirectory(), true, 'Costume project root must be a directory');
  assert.deepEqual(PLAYER_COSTUME_OUTFITS_V186.map(outfit => [outfit.slug, outfit.id, outfit.costumeId]),
    slugs.map(slug => [slug, `outfit-${slug}-v186`, `franchise-${slug}`]));
  for (const [index, outfit] of PLAYER_COSTUME_OUTFITS_V186.entries()) {
    const slug = slugs[index];
    assert.equal(Object.isFrozen(outfit), true);
    assert.equal(outfit.exact, false);
    assert.equal(outfit.cosmeticOnly, true);
    assert.equal(outfit.runtimeMode, 'separated-echo9-parts');
    assert.equal(outfit.collection, 'franchise-modular-v186');
    assert.equal(outfit.referenceStage, ['production-model', 'preproduction-concept'][index]);
    assert.deepEqual(outfit.slots, { helmet: `helmet-${slug}-v186`, mask: null,
      torso: `torso-${slug}-v186`, arms: `arms-${slug}-v186`, legs: `legs-${slug}-v186`, back: null });
  }
  const expectedItems = slugs.flatMap(slug => ['torso', 'arms', 'legs', 'helmet']
    .map(slot => [`${slot}-${slug}-v186`, slot]));
  assert.deepEqual(COSTUME_APPEARANCE_ITEMS_V186.map(item => [item.id, item.slot]), expectedItems);
  for (const item of COSTUME_APPEARANCE_ITEMS_V186) {
    assert.equal(Object.isFrozen(item), true);
    assert.equal(item.rigType, 'echo9');
    assert.equal(item.cosmeticOnly, true);
    assert.equal(item.exact, false);
  }
  assert.deepEqual(COSTUME_APPEARANCE_PRESETS_V186.map(preset => preset.id),
    PLAYER_COSTUME_OUTFITS_V186.map(outfit => outfit.id));
  for (const [index, preset] of COSTUME_APPEARANCE_PRESETS_V186.entries()) {
    assert.equal(Object.isFrozen(preset), true);
    assert.equal(preset.cosmeticOnly, true);
    assert.equal(preset.exact, false);
    assert.deepEqual(preset.slots, PLAYER_COSTUME_OUTFITS_V186[index].slots);
  }
  assert.deepEqual(PLAYER_COSTUME_PART_ASSETS_V186.map(asset => asset.path),
    PUBLIC_COSTUME_ASSET_PATHS_V186.map(path => '/' + path));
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
  for (const [index, asset] of PLAYER_COSTUME_PART_ASSETS_V186.entries()) {
    const slug = slugs[Math.floor(index / 2)], part = index % 2 ? 'legs' : 'upper';
    assert.equal(Object.isFrozen(asset), true);
    assert.equal(asset.id, `player.echo9.costume-parts-v186.${slug}.${part}`);
    assert.equal(asset.imageKey, `playerCostumePartsV186:${slug}:${part}`);
    assert.equal(asset.kind, `costume-${part}-parts`);
    assert.equal(asset.rigType, 'echo9');
    assert.deepEqual([asset.width, asset.height, asset.sourceWidth, asset.sourceHeight], [1254, 1254, 1254, 1254]);
    assert.equal(asset.sourceFacing, 1);
    assert.equal(asset.exact, false);
    assert.equal(asset.pixelEditsAfterGeneration, false);
    assert.equal(asset.sha256, sourceHashes[index]);
    const bytes = await readFile(await regularInput(PUBLIC_COSTUME_ASSET_PATHS_V186[index]));
    assert.equal(sha(bytes), sourceHashes[index]);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.toString('ascii', 12, 16), 'IHDR');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1254, 1254]);
    assert.deepEqual([...bytes.subarray(24, 29)], [8, 6, 0, 0, 0]);
  }
  for (const path of PUBLIC_COSTUME_RUNTIME_PATHS_V186) {
    const bytes = await readFile(await regularInput(path));
    assert.equal(sha(bytes), sha(await readFile(new URL('../' + path, import.meta.url))), `Costume runtime bytes differ: ${path}`);
  }
  if (strict) {
    const walk = async folder => {
      for (const entry of await readdir(join(projectRoot, folder), { withFileTypes: true })) {
        const path = `${folder}/${entry.name}`;
        assert.equal(entry.isSymbolicLink(), false, `Linked costume input: ${path}`);
        assert.equal(publicCostumePathAdmissionV186(path, { directory: entry.isDirectory() }), true, path);
        if (entry.isDirectory()) await walk(path);
      }
    };
    await walk(root);
  }
  return { ok: true, modularOutfits: 2, nativePartAtlases: 4, approved1to1: 0 };
}
