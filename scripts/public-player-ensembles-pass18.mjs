import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const folder = 'assets/story/ensembles-pass18';
const pins = Object.freeze({
  'crew-01': '38db67aa9982f7dab9811eae944e7704448e8e1da3c95fe915ad709b2abd070c',
  'crew-02': '5b78ae206ab33d3642a13b99051304583c4f83b09748ae592d6ec8481260a218',
  'crew-03': 'e9cd46bfd02e3cdeb002a49cd2b85b3a42838c369d8792c4fe6d3034f969981f',
  'crew-04': 'ea92ab794a80547ead7114b96296764c26bbd6ca8e5dc54657e9412fb91c9838',
  'jackets-01': '145baa884d55d33f590eb4c05ab01c36e7e1a83057c7edad873321e19cf726bf',
  'jackets-02': '2530ed41ecdae5eff84f4a93b893ee005bd95d5e553f2a8e8739cfb5d9bc1349',
  'jackets-03': '39bc086fb1a0b0afbbfc919bfdef8e906bdd6a12381fa14deec4ff2cf061f7dd',
  'jackets-04': 'bc1c39d10f30468c497ca06c3ccd5852975a0d4de6db774a02af68da729553d2'
});
export const PUBLIC_PLAYER_ENSEMBLES_PASS18 = Object.freeze(Object.keys(pins).map(name => folder + '/' + name + '.png'));
const publicFiles = ['src/squad-crew-profiles-pass18.js', ...PUBLIC_PLAYER_ENSEMBLES_PASS18];
const privateFiles = [
  'scripts/public-player-ensembles-pass18.mjs', 'scripts/verify-player-ensembles-pass18.mjs', 'scripts/qa-player-ensembles-pass18.py',
  'docs/development/PLAYER_ENSEMBLES_PASS18_20261214.json'
];

export function publicPlayerEnsemblesPathAdmissionPass18(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(s => !s || s === '.' || s === '..')) return false;
  if (path === folder) return directory;
  if (publicFiles.includes(path)) return !directory;
  if (privateFiles.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/ensembles-pass18|src\/squad-crew-profiles-pass18|scripts\/(?:public|verify|qa)-player-ensembles-pass18|docs\/development\/PLAYER_ENSEMBLES_PASS18)/i.test(path)) return false;
  return null;
}

export async function verifyPublicPlayerEnsemblesPass18(root, { strict = false } = {}) {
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
  for (const path of [publicFiles[0], 'src/squad-crew-likeness-v188.js', 'src/squad-motion-rig-v188.js']) {
    assert.ok((await regular(path)).equals(await readFile(new URL('../' + path, import.meta.url))), path);
  }
  return { originals: Object.keys(pins).length, approved1to1: 0 };
}
