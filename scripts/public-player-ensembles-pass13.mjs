import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const folder = 'assets/story/ensembles-pass13';
const pins = Object.freeze({
  'steward-legs': '83c92a8823bfc8df1d7875fa459a417e8cae3b9f27bcd4b35e39daaa1ade99bc',
  'steward-upper': '817a17e4fb6f4a5648e7be650d5c5f7400ea38d22f1d6c360a23068c5afec5dc',
  packs: '79817bf9bd906d4fef25348b43459753c7f3d1f7fa03e92a268c7492f54e4bbc'
});
export const PUBLIC_PLAYER_ENSEMBLES_PASS13 = Object.freeze(Object.keys(pins).map(name => folder + '/' + name + '.png'));
const publicFiles = ['src/player-ensembles-pass13.js', ...PUBLIC_PLAYER_ENSEMBLES_PASS13];
const privateFiles = [
  'scripts/public-player-ensembles-pass13.mjs', 'scripts/verify-player-ensembles-pass13.mjs', 'scripts/qa-player-ensembles-pass13.py',
  'docs/development/PLAYER_ENSEMBLES_PASS13_20261213.json'
];

export function publicPlayerEnsemblesPathAdmissionPass13(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(s => !s || s === '.' || s === '..')) return false;
  if (path === folder) return directory;
  if (publicFiles.includes(path)) return !directory;
  if (privateFiles.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/ensembles-pass13|src\/player-ensembles-pass13|scripts\/(?:public|verify|qa)-player-ensembles-pass13|docs\/development\/PLAYER_ENSEMBLES_PASS13)/i.test(path)) return false;
  return null;
}

export async function verifyPublicPlayerEnsemblesPass13(root, { strict = false } = {}) {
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
  for (const path of [publicFiles[0], 'src/player-appearance-v126.js', 'src/player-modular-rig-v126.js', 'src/player-appearance-preview-v126.js', 'src/costume-ui-v119.js', 'src/player-appearance-ui-v126.js']) {
    assert.ok((await regular(path)).equals(await readFile(new URL('../' + path, import.meta.url))), path);
  }
  return { originals: Object.keys(pins).length, approved1to1: 0 };
}
