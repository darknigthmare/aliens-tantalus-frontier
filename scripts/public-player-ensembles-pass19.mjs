import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const folder = 'assets/story/ensembles-pass19';
const pins = Object.freeze({
  'arms-01': Object.freeze(['f9430181e2fa8201a12e72a837e0e9208d6f0b6552e7939066bf35539bec5c85', 1254, 1254]),
  'arms-02': Object.freeze(['5b1f6da4e116a4e3805a40ef18826c1bb62bd0b64901d1739d3908fecbdad0a8', 1254, 1254]),
  'arms-03': Object.freeze(['63433f8f669438eb0d527c714a9b40766a3688f7a780d1099f3de6590ce483ed', 1254, 1254]),
  'arms-04': Object.freeze(['7334bf84b2978c5109bba6aed631770d0e6fe6896cc448410d40f867b6892437', 1254, 1254]),
  'legs-01': Object.freeze(['2f456a16e750f446c82f8cd624f65c9de03f4d93f5ce51c5af3f060db3947bdf', 1086, 1448]),
  'legs-02': Object.freeze(['3eff6a9ef0ec77f9cec5eada4501d3edc87d9d5ebc7e7ab8b8a407362e75a3f9', 1086, 1448]),
  'legs-03': Object.freeze(['6ab6263fa0e950048adde29ec8fa549cd8ca309f92714174553c9d2dbff14ada', 1086, 1448]),
  'legs-04': Object.freeze(['9c98f1aa5e949375f7337d1c651abea2879ece44ce7b2c0ac485b7055687a9d1', 1086, 1448])
});
export const PUBLIC_PLAYER_ENSEMBLES_PASS19 = Object.freeze(Object.keys(pins).map(name => folder + '/' + name + '.png'));
const publicFiles = ['src/squad-crew-limbs-pass19.js', ...PUBLIC_PLAYER_ENSEMBLES_PASS19];
const privateFiles = [
  'scripts/public-player-ensembles-pass19.mjs', 'scripts/verify-player-ensembles-pass19.mjs', 'scripts/qa-player-ensembles-pass19.py',
  'docs/development/PLAYER_ENSEMBLES_PASS19_20261214.json'
];

export function publicPlayerEnsemblesPathAdmissionPass19(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(s => !s || s === '.' || s === '..')) return false;
  if (path === folder) return directory;
  if (publicFiles.includes(path)) return !directory;
  if (privateFiles.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/ensembles-pass19|src\/squad-crew-limbs-pass19|scripts\/(?:public|verify|qa)-player-ensembles-pass19|docs\/development\/PLAYER_ENSEMBLES_PASS19)/i.test(path)) return false;
  return null;
}

export async function verifyPublicPlayerEnsemblesPass19(root, { strict = false } = {}) {
  async function regular(path) {
    let full = root;
    for (const part of path.split('/')) {
      assert.ok((await lstat(full)).isDirectory(), full);
      full = join(full, part);
    }
    assert.ok((await lstat(full)).isFile(), path);
    return readFile(full);
  }
  for (const [key, [sha, width, height]] of Object.entries(pins)) {
    const path = folder + '/' + key + '.png';
    const bytes = await regular(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [width, height, 8, 6, 0, 0, 0], path);
  }
  if (strict) assert.deepEqual((await readdir(join(root, folder))).sort(), Object.keys(pins).map(key => key + '.png').sort());
  for (const path of [publicFiles[0], 'src/squad-crew-likeness-v188.js', 'src/player-modular-rig-v126.js']) {
    assert.ok((await regular(path)).equals(await readFile(new URL('../' + path, import.meta.url))), path);
  }
  return { originals: Object.keys(pins).length, approved1to1: 0 };
}
