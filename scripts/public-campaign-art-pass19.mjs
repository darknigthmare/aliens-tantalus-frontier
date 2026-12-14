import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join, posix } from 'node:path';

const originals = new Map([
  ['assets/abyss/pass19/basins.png', ['2a28224e1d10817e7542dc238657e2e3d86d4061fc89cc014b05868b0aacd39d', 1942, 809, 2]],
  ['assets/abyss/pass19/laboratory.png', ['97bb305c3b213446933949ab6820b50451952e0bedfb28ff4174fdab81689117', 1942, 809, 2]],
  ['assets/abyss/pass19/net.png', ['c099cc57dd47fdbc18c59c84f940e5774900e60d4b2fc79dd98e5db5aba531cd', 1254, 1254, 6]]
]);
export const PUBLIC_CAMPAIGN_ART_PASS19 = Object.freeze([...originals.keys()]);
export const CAMPAIGN_ART_FOLDERS_PASS19 = Object.freeze([...new Set(PUBLIC_CAMPAIGN_ART_PASS19.map(path => posix.dirname(path)))]);

export function publicCampaignArtPathAdmissionPass19(path, { directory = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (originals.has(path)) return !directory;
  if (CAMPAIGN_ART_FOLDERS_PASS19.includes(path)) return directory;
  if (CAMPAIGN_ART_FOLDERS_PASS19.some(folder => path.toLowerCase().startsWith(folder))) return false;
  return null;
}

export async function verifyPublicCampaignArtPass19(root, { strict = false } = {}) {
  for (const folder of CAMPAIGN_ART_FOLDERS_PASS19) {
    let directory = root;
    for (const part of folder.split('/')) {
      directory = join(directory, part);
      assert.ok((await lstat(directory)).isDirectory(), directory);
    }
    if (strict) {
      const names = PUBLIC_CAMPAIGN_ART_PASS19.filter(path => posix.dirname(path) === folder).map(path => posix.basename(path));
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
