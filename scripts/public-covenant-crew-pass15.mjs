import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const folder = 'assets/story/covenant-pass15';
const atlas = new Map([
  ['ankor.png', ['15625baf9f690b94e96e8b441a3286d4bd95cfdc9e28d7f4ef5c134422486dee', 1254, 1254, 2]],
  ['bridge-station.png', ['652be9ff1817a9d9b725bfff2e18af8b55e6ab269adbcd8550428050661d7ed5', 1536, 1024, 6]],
  ['care-bed.png', ['34d1285b579af07b761844ff67934f5bf15c5db83790020e05521080a586876a', 1536, 1024, 6]],
  ['cole.png', ['1735a0f97736ac4b7587fa5c45cf9c0040c36f35aaceb03c9b2ff7779be2e51f', 1254, 1254, 2]],
  ['descent-table.png', ['02f1dbba7e563a5bebbdec10d0d92d25022e09b0da07f3183e83bbe9ef32f921', 1536, 1024, 6]],
  ['hallett.png', ['68733fa1cbd3d7d77f2fe4a327f681f2dcefe58fe992d0d470deca29f38ea858', 1254, 1254, 2]],
  ['ledward.png', ['e0d5eff20bc9dcfd2a084b49504be860d7ce1667131834c9952ecd43180816a2', 1254, 1254, 2]],
  ['lope.png', ['21e9c13e3212872d297e3e862da7c17c338133cea2d8e6880da0777ce7bd0d7b', 1254, 1254, 2]],
  ['pilot-console.png', ['c90296e88c4ecbdceadfc581c75a4a56458cfa5f9236c47b1c558033df47c497', 1536, 1024, 6]],
  ['rosenthal.png', ['63bf26deba5d588c41f6821fbffdeaa527bfbeac9b2061f0a14718ce905fbd44', 1254, 1254, 2]]
]);
export const PUBLIC_COVENANT_CREW_PASS15 = Object.freeze([...atlas.keys()].map(name => folder + '/' + name));

export function publicCovenantCrewPathAdmissionPass15(path, { directory = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === folder) return directory;
  if (PUBLIC_COVENANT_CREW_PASS15.includes(path)) return !directory;
  if (/^assets\/story\/covenant-pass15/i.test(path)) return false;
  return null;
}

export async function verifyPublicCovenantCrewPass15(root, { strict = false } = {}) {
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
