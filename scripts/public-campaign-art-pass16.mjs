import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join, posix } from 'node:path';

const originals = new Map([
  ['assets/abyss/pass16/nacre-depths.png', ['e33b671d5b6848c9e7b10998d644cb0ebbfea4c3e46a94aadb3aa03f4630e27f', 1672, 941, 2]],
  ['assets/abyss/pass16/nacre-trawler.png', ['46d77fcd444649537865877e023209b22b71d90c490f65385769aea1554ec295', 2172, 724, 6]],
  ['assets/story/aliens1986-pass16/frame-breached.png', ['74c739555e9bb3577a77e839be05b1738870f3e5cc7d3af0c295ce30078cb1f2', 1024, 1536, 6]],
  ['assets/story/aliens1986-pass16/frame-reverse.png', ['4d61d517167ed9a0d9373e53c7093680dbf246fbf574a2a6a0b47bc13c145d16', 1024, 1536, 6]],
  ['assets/story/aliens1986-pass16/rail-breached.png', ['c56d2a97b39fc170c3527988ee89dc50a963da7880824e81538d74ac9822577a', 1024, 1536, 6]],
  ['assets/story/aliens1986-pass16/rail-damaged.png', ['b1d405c8a9571f21051d4bcbab065ce146000db38d887cbc3aa60c2050012c5c', 1024, 1536, 6]],
  ['assets/story/aliens1986-pass16/rail-intact.png', ['be86962ac44c7e0e6d07d60a5aa4a7e72d5d84dc46c457b18ab641fb00f953fa', 1024, 1536, 6]],
  ['assets/story/aliens1986-pass16/rail-reinforced.png', ['b2f3dc2b64754542bd21193be6f8f92d4af41297fc90bfaaa998177e33677cde', 1024, 1536, 6]],
  ['assets/story/aliens1986-pass16/reverse-breached.png', ['70d3e216f70f9b9983e56c187214aa68abd830c19f4ccb196911ae4342f3d1eb', 1024, 1536, 6]],
  ['assets/story/aliens1986-pass16/reverse-damaged.png', ['bd9b08fb8fd194c0151c051a717f3201c1a1aa7cc8d6ef27d71977a1fd52d629', 1024, 1536, 6]],
  ['assets/story/aliens1986-pass16/reverse-reinforced.png', ['984da845f6df5ade58bed3d526bc439b8262cd1845435e3cd1045f47479dcd8f', 1024, 1536, 6]]
]);
export const PUBLIC_CAMPAIGN_ART_PASS16 = Object.freeze([...originals.keys()]);
export const CAMPAIGN_ART_FOLDERS_PASS16 = Object.freeze([...new Set(PUBLIC_CAMPAIGN_ART_PASS16.map(path => posix.dirname(path)))]);

export function publicCampaignArtPathAdmissionPass16(path, { directory = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (originals.has(path)) return !directory;
  if (CAMPAIGN_ART_FOLDERS_PASS16.includes(path)) return directory;
  if (CAMPAIGN_ART_FOLDERS_PASS16.some(folder => path.toLowerCase().startsWith(folder))) return false;
  return null;
}

export async function verifyPublicCampaignArtPass16(root, { strict = false } = {}) {
  for (const folder of CAMPAIGN_ART_FOLDERS_PASS16) {
    let directory = root;
    for (const part of folder.split('/')) {
      directory = join(directory, part);
      assert.ok((await lstat(directory)).isDirectory(), directory);
    }
    if (strict) {
      const names = PUBLIC_CAMPAIGN_ART_PASS16.filter(path => posix.dirname(path) === folder).map(path => posix.basename(path));
      assert.deepEqual((await readdir(directory)).sort(), names.sort(), folder);
    }
  }
  for (const [path, [sha256, width, height, kind]] of originals) {
    const file = join(root, path);
    assert.ok((await lstat(file)).isFile(), path);
    const bytes = await readFile(file);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [width, height, 8, kind, 0, 0, 0], path);
  }
  return { originals: originals.size, approved1to1: 0 };
}
