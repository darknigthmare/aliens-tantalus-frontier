import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { MISSION_ART_PASS10 } from '../src/mission-art-pass10.js';

const folder = 'assets/story/mission-pass10';
const pins = Object.freeze({
  'aft-quay': '40d7c0f08dbb22ddf53932221b5c2e3205ec46d98ddc4dbd4ec74a6e8f273bb0',
  'access-frame': 'f0e800cd6c074874a2e0a17ef84d4aaf4579ae04cac650a756d4efdd2d4f8dd5',
  'north-quay': 'ae858067dcf902641bfb7736d04940ebf5e39596ee96a38f68818e11deeafb1c',
  'stretcher': '688612e73f4830ab383fecfc0185d89fabbfd6795a669bd8e40e884c20c9b282',
  'shuttle': 'b9da69e82eb280d719d55b02c9f2112fdf69a116894b1e75e204f22bc8be77b5',
  'basin': '772d8bb53a24e1fd192c260c2ba129aaa1754db799df23c93e2bfd5f09c91c4e',
  'transport': '682b3346f2dfeb2541c8d67aa874194d8be8c697efa3f005e69965d523f4d805',
  'unloading': '7664d153537fb02bf6e8425380058160c69f7b809bb99735bd3c27c4e657ee03',
  'spokes': '4e9a4e4387d92ab7f6737bb4b2a8eb3f9a0f530c568741e89ca2d3ffe138e65b',
});
export const PUBLIC_MISSION_ART_PASS10 = Object.freeze(Object.keys(pins).map(name => folder + '/' + name + '.png'));
const publicFiles = ['src/mission-art-pass10.js', ...PUBLIC_MISSION_ART_PASS10];
const privateFiles = [
  'scripts/public-mission-art-pass10.mjs', 'scripts/verify-mission-art-pass10.mjs',
  'docs/development/MISSION_ART_PASS10_20261212.json'
];

export function publicMissionArtPathAdmissionPass10(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(s => !s || s === '.' || s === '..')) return false;
  if (path === folder) return directory;
  if (publicFiles.includes(path)) return !directory;
  if (privateFiles.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/mission-pass10|src\/mission-art-pass10|scripts\/(?:public|verify)-mission-art-pass10|docs\/development\/MISSION_ART_PASS10)/i.test(path)) return false;
  return null;
}

export async function verifyPublicMissionArtPass10(root, { strict = false } = {}) {
  async function regular(path) {
    let full = root;
    for (const part of path.split('/')) {
      assert.ok((await lstat(full)).isDirectory(), full);
      full = join(full, part);
    }
    assert.ok((await lstat(full)).isFile(), path);
    return readFile(full);
  }
  assert.deepEqual(Object.keys(MISSION_ART_PASS10).sort(), Object.keys(pins).sort());
  for (const [key, sha] of Object.entries(pins)) {
    const path = folder + '/' + key + '.png', record = MISSION_ART_PASS10[key];
    assert.equal(record.path, '/' + path);
    const bytes = await regular(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [record.width, record.height, 8, ['shuttle', 'transport', 'unloading'].includes(key) ? 6 : 2, 0, 0, 0], path);
  }
  if (strict) assert.deepEqual((await readdir(join(root, folder))).sort(), Object.keys(pins).map(key => key + '.png').sort());
  for (const path of [publicFiles[0], 'src/added-cinematics-v188.js', 'src/story-cinematics-v188.js']) {
    assert.ok((await regular(path)).equals(await readFile(new URL('../' + path, import.meta.url))), path);
  }
  return { originals: Object.keys(pins).length, approved1to1: 0 };
}
