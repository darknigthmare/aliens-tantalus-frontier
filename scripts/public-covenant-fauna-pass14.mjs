import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const folder = 'assets/story/covenant-pass14';
const atlas = new Map([
  ['iris-0.png', ['91dc697d31b553cf3174cd7d65056a943c39f7a475de68e16bccdf4c5f2100c3', 1254, 1254, 6]],
  ['iris-25.png', ['d53319ce99d2c82be976ee6084ec03437338f00dd8b06953d4073dcdc5016fe3', 1254, 1254, 6]],
  ['iris-50.png', ['0482111599cb554cc76d7dc3b9d76e781dd8c0d3d77ffe7e4f6af19210a52634', 1254, 1254, 6]],
  ['iris-75.png', ['d6a02cec128eddb46fb65c8ca4f3243cf9c4bb14103da9d0024f408f97b4753b', 1254, 1254, 6]],
  ['iris-100.png', ['3a7bd9417ea3a95fd334f73fa9a17ddfdc016a4d14efd1304dd9a044db8be465', 1254, 1254, 6]],
  ['neomorph-move.png', ['ce25180d25b9ff220c0f37467567ad91f40965c05e054a7345f8b1262e7a805f', 1254, 1254, 6]],
  ['neomorph-idle.png', ['67d9412696b1038c6d02a1fd5ef24c8d02cf9181669d7431b85c74e805d1bdc9', 1254, 1254, 6]],
  ['facehugger-move.png', ['d77fc21f2dc912d06a7f32775c9670f49aa45e9d925e920df27c9a6974927ced', 1536, 1024, 6]],
  ['facehugger-idle.png', ['c9c88ee93168b16e166b629c30381a85bab1714dc7279b66a2dc34e0d473f63c', 1536, 1024, 6]],
  ['protomorph-move.png', ['c74223a09fdcf80daffb2a221003c65ad19f55c3f3f6669f17681e0b32af4573', 1254, 1254, 6]],
  ['protomorph-idle.png', ['ce2bcdab8a1286bdda54a6254e21d6b43c32f468b599496150eecdae6155b406', 1254, 1254, 6]]
]);
export const PUBLIC_COVENANT_FAUNA_PASS14 = Object.freeze([...atlas.keys()].map(name => folder + '/' + name));

export function publicCovenantFaunaPathAdmissionPass14(path, { directory = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === folder) return directory;
  if (PUBLIC_COVENANT_FAUNA_PASS14.includes(path)) return !directory;
  if (/^assets\/story\/covenant-pass14/i.test(path)) return false;
  return null;
}

export async function verifyPublicCovenantFaunaPass14(root, { strict = false } = {}) {
  let directory = root;
  for (const part of folder.split('/')) {
    directory = join(directory, part);
    assert.ok((await lstat(directory)).isDirectory(), directory);
  }
  if (strict) assert.deepEqual((await readdir(directory)).sort(), [...atlas.keys()].sort());
  for (const [name, [digest, width, height, kind]] of atlas) {
    const path = join(directory, name);
    assert.ok((await lstat(path)).isFile(), path);
    const bytes = await readFile(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, name);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', name);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [width, height, 8, kind, 0, 0, 0], name);
  }
  return { originals: atlas.size, approved1to1: 0 };
}
