import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const folder = 'assets/story/ensembles-pass14';
const pins = Object.freeze({
  'boiler-legs': '6d33567063fc5bd73a80044e9d64943534c126f011c67e063d09dd7e37c1c4db',
  'boiler-upper': '588703e38356cbddf77516b06d0ec1e10b69edf5b6bf01b17fff1f41489812f0',
  'relay-legs': '24b957bf714994bb17cedc30cab2d88fb6a868fc50a15b23755b75eaf2af2a37',
  'relay-upper': '6b4de81421383cce3e5fc41a2389c7f9e49b2a235461c890a084d3c8008b97b5',
  'rescue-legs': '13925b98de3e0d9eb26c910cd2e5b8d32254c3b97aed1b6c37b98ed1038ba49b',
  'rescue-upper': 'c875310af2dbe98ef49a32e05e3fe6d532e2053d3017089d5b2330bac4a14f99',
  'survey-legs': 'ece8438131fa7974868cd6c1390c91aa3c68756ef2bb325a46ce0ad61eca1c2f',
  'survey-upper': '8eebf638e671b3ed0c9ad29bbe5f2974dc2e70d87070526f197530e7cad68ecc'
});
export const PUBLIC_PLAYER_ENSEMBLES_PASS14 = Object.freeze(Object.keys(pins).map(name => folder + '/' + name + '.png'));
const publicFiles = ['src/player-ensembles-pass14.js', ...PUBLIC_PLAYER_ENSEMBLES_PASS14];
const privateFiles = [
  'scripts/public-player-ensembles-pass14.mjs', 'scripts/verify-player-ensembles-pass14.mjs', 'scripts/qa-player-ensembles-pass14.py',
  'docs/development/PLAYER_ENSEMBLES_PASS14_20261213.json'
];

export function publicPlayerEnsemblesPathAdmissionPass14(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(s => !s || s === '.' || s === '..')) return false;
  if (path === folder) return directory;
  if (publicFiles.includes(path)) return !directory;
  if (privateFiles.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/ensembles-pass14|src\/player-ensembles-pass14|scripts\/(?:public|verify|qa)-player-ensembles-pass14|docs\/development\/PLAYER_ENSEMBLES_PASS14)/i.test(path)) return false;
  return null;
}

export async function verifyPublicPlayerEnsemblesPass14(root, { strict = false } = {}) {
  async function regular(path) {
    let full = root;
    for (const part of path.split('/')) {
      assert.ok((await lstat(full)).isDirectory(), full);
      full = join(full, part);
    }
    assert.ok((await lstat(full)).isFile(), path);
    return readFile(full);
  }
  for (const [key, sha] of Object.entries(pins)) {
    const path = folder + '/' + key + '.png';
    const bytes = await regular(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [1254, 1254, 8, 6, 0, 0, 0], path);
  }
  if (strict) assert.deepEqual((await readdir(join(root, folder))).sort(), Object.keys(pins).map(key => key + '.png').sort());
  for (const path of [publicFiles[0], 'src/player-appearance-v126.js', 'src/player-costume-parts-v165.js', 'src/player-modular-rig-v126.js', 'src/costume-ui-v119.js', 'src/player-appearance-ui-v126.js']) {
    assert.ok((await regular(path)).equals(await readFile(new URL('../' + path, import.meta.url))), path);
  }
  return { originals: Object.keys(pins).length, approved1to1: 0 };
}
