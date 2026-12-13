import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const folder = 'assets/story/covenant-pass13';
const cycles = new Map([
  ['daniels-run.png', ['345e38371eff637d459ecdb90b4ca9949f213e606de68c42c916cddc023201ab', 1536, 1024]],
  ['daniels-work-run.png', ['8bc4fb4e7f3dc1597f4337142af81fffc896569d44b2fa4cbc34e4c072cdefe3', 1536, 1024]],
  ['daniels-eva-run.png', ['4bb907be364308c94391d2b7c530794c44c70d5452a94e58b3ee9c28311d2daa', 1536, 1024]],
  ['david-young-run.png', ['7bf0970485c0c8dae702cf3ba458af21555bea515532f668e345bfe6cbef99dd', 1536, 1024]],
  ['david-walk.png', ['9ad90a43af33fe0655607250d961f78f3b9f4e8f3dd48ad74fd54ac14077b108', 1536, 1024]],
  ['lope-walk.png', ['67d4f6ded22a928da966875402f09f61077d489320bb36435d4e5416fb48f2c9', 1536, 1024]],
  ['hallett-walk.png', ['2affef17ea64f8c202eee3d65aa2d12aa36badcedf18b04281d61e4e36fa6c62', 1536, 1024]],
  ['ankor-walk.png', ['019c626d3af706e41889158d85eaa23b571bf37b3b9800e7d6b62671c8504089', 1536, 1024]],
  ['rosenthal-walk.png', ['2688251eb568439cbeefd8f06fc1810b2ee34ef3399fc0adca50541bc16c752c', 1536, 1024]],
  ['ledward-walk.png', ['d4e103a73ef19fa70aca7c3495eb7b176f8558fb4474bce35bf14fb5dc28ba0f', 1536, 1024]],
  ['cole-walk.png', ['883e3404f9e6bd44c713b0893118ca265e1fe2330c78b3e49327fed01dd0fbcb', 1536, 1024]]
]);
export const PUBLIC_COVENANT_CYCLES_PASS13 = Object.freeze([...cycles.keys()].map(name => folder + '/' + name));

export function publicCovenantCyclesPathAdmissionPass13(path, { directory = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === folder) return directory;
  if (PUBLIC_COVENANT_CYCLES_PASS13.includes(path)) return !directory;
  if (/^assets\/story\/covenant-pass13/i.test(path)) return false;
  return null;
}

export async function verifyPublicCovenantCyclesPass13(root, { strict = false } = {}) {
  let directory = root;
  for (const part of folder.split('/')) {
    directory = join(directory, part);
    assert.ok((await lstat(directory)).isDirectory(), directory);
  }
  if (strict) assert.deepEqual((await readdir(directory)).sort(), [...cycles.keys()].sort());
  for (const [name, [digest, width, height]] of cycles) {
    const path = join(directory, name);
    assert.ok((await lstat(path)).isFile(), path);
    const bytes = await readFile(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, name);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', name);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [width, height, 8, 6, 0, 0, 0], name);
  }
  return { originals: cycles.size, approved1to1: 0 };
}
