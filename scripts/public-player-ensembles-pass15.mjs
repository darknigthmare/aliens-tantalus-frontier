import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const folder = 'assets/story/ensembles-pass15';
const pins = Object.freeze({
  'boiler-head': '7560a827bc9e7d5920dcb1b7245124ae60a566c9de8488a9d9b08bbfafd2326d',
  'relay-head': '0adef10f05899dfa0fa28d11fe398cada5633ef13b17602d5b87426bccdf57eb',
  'rescue-head': 'c209b8b01ec9189b9778e73a09aea61514f29dacb6e1770fa6d9dff380f9d2de',
  'survey-head': 'db2f0fddf17656e14343a198c3d2ae820d55a49164154a9736e215ce2619f306'
});
export const PUBLIC_PLAYER_ENSEMBLES_PASS15 = Object.freeze(Object.keys(pins).map(name => folder + '/' + name + '.png'));
const publicFiles = ['src/player-ensembles-pass15.js', ...PUBLIC_PLAYER_ENSEMBLES_PASS15];
const privateFiles = [
  'scripts/public-player-ensembles-pass15.mjs', 'scripts/verify-player-ensembles-pass15.mjs', 'scripts/qa-player-ensembles-pass15.py',
  'docs/development/PLAYER_ENSEMBLES_PASS15_20261214.json'
];

export function publicPlayerEnsemblesPathAdmissionPass15(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(s => !s || s === '.' || s === '..')) return false;
  if (path === folder) return directory;
  if (publicFiles.includes(path)) return !directory;
  if (privateFiles.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/ensembles-pass15|src\/player-ensembles-pass15|scripts\/(?:public|verify|qa)-player-ensembles-pass15|docs\/development\/PLAYER_ENSEMBLES_PASS15)/i.test(path)) return false;
  return null;
}

export async function verifyPublicPlayerEnsemblesPass15(root, { strict = false } = {}) {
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
  for (const path of [publicFiles[0], 'src/player-appearance-v126.js', 'src/player-appearance-preview-v126.js', 'src/player-costume-parts-v165.js', 'src/player-modular-rig-v126.js', 'src/costume-ui-v119.js', 'src/player-appearance-ui-v126.js']) {
    assert.ok((await regular(path)).equals(await readFile(new URL('../' + path, import.meta.url))), path);
  }
  return { originals: Object.keys(pins).length, approved1to1: 0 };
}
