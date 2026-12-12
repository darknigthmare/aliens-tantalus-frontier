import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { DEPOT_MEDIA_PASS9, DEPOT_FRAMES_PASS9 } from '../src/route-depot-art-pass9.js';

const folder = 'assets/story/route-depot-pass9';
const pins = Object.freeze({
  cart: '8c0eb5a7e2ca0775d5d14dce12d7b653396706d8ac311d710176980e685f7c9c',
  truck: 'e0a11d0384c970b52769c7ac41b9236e5175d7726b88857c2e839a9991bb92db',
  crawler: '5835e959c59d08e96b6f6107d715ef15d0424379dd4d9277b42e76ec03abeeb6',
  pipe: '25dc335c9f6c7cdbee6eacd9b1f6cd639ade48daae426691e664b562eea87ebe',
  ladder: 'bf404a409c2a122686ef087da31bb342ee20503b9fea611543a86e2c4c2f90d8',
  pylon: 'f5f560e08bff2d106cde3add61074839e12712feaf68b50c97f9ff3bab8b8594',
  gate: '4ca614c230b024ca8849271438d4a040158d21d559466cdea7eb2070a254b03b',
  culvert: 'f84ab7aa6972c2ec60e84b25121211352eae8b063a560599c2df59e1b99f60a5',
  horizon: 'e663621121a5585af70d86deee08b718a61a8b89a27787deef7dbeccb05a8f62',
  verge: '8dc4f732494920bf13d507e55c3dc51dee4593418cce29a8221add3a9bade817',
  road: '256d88a0713e2554cb0d94ceb404e33a7a981ad550ab4781517ed386960259c1',
  drain: 'e06d916d6248c83a748f6be473d61b0c04700e3437bb6730c3314a9de797cb32',
});
const publicFiles = ['src/route-depot-art-pass9.js', ...Object.keys(pins).map(name => folder + '/' + name + '.png')];
const privateFiles = [
  'scripts/public-route-depot-art-pass9.mjs', 'scripts/verify-route-depot-art-pass9.mjs',
  'docs/development/ROUTE_DEPOT_ART_PASS9_20261212.json'
];

export function publicRouteDepotArtPathAdmissionPass9(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(s => !s || s === '.' || s === '..')) return false;
  if (path === folder) return directory;
  if (publicFiles.includes(path)) return !directory;
  if (privateFiles.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/route-depot-pass9|src\/route-depot-art-pass9|scripts\/(?:public|verify)-route-depot-art-pass9|docs\/development\/ROUTE_DEPOT_ART_PASS9)/i.test(path)) return false;
  return null;
}

export async function verifyPublicRouteDepotArtPass9(root, { strict = false } = {}) {
  async function regular(path) {
    let full = root;
    for (const part of path.split('/')) {
      assert.ok((await lstat(full)).isDirectory(), full);
      full = join(full, part);
    }
    assert.ok((await lstat(full)).isFile(), path);
    return readFile(full);
  }
  assert.deepEqual(Object.keys(DEPOT_MEDIA_PASS9).sort(), Object.keys(pins).sort());
  for (const [key, sha] of Object.entries(pins)) {
    const path = folder + '/' + key + '.png', record = DEPOT_MEDIA_PASS9[key];
    assert.equal(record.path, '/' + path);
    const bytes = await regular(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [record.width, record.height, 8, ['horizon', 'road', 'drain'].includes(key) ? 2 : 6, 0, 0, 0], path);
  }
  for (const [name, [key, x, y, w, h]] of Object.entries(DEPOT_FRAMES_PASS9)) {
    const image = DEPOT_MEDIA_PASS9[key];
    assert.ok([x, y, w, h].every(Number.isInteger) && x >= 0 && y >= 0 && w > 0 && h > 0 &&
      x + w <= image.width && y + h <= image.height, name);
  }
  if (strict) assert.deepEqual((await readdir(join(root, folder))).sort(), Object.keys(pins).map(key => key + '.png').sort());
  const module = publicFiles[0];
  assert.ok((await regular(module)).equals(await readFile(new URL('../' + module, import.meta.url))), module);
  return { originals: Object.keys(pins).length, approved1to1: 0 };
}
