import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { ANNEX_ART_PASS9 } from '../src/added-cinematics-v188.js';
import { SAVE_TERMINAL_ART_PASS9 } from '../src/tension-director-v188.js';

const root = 'assets/story/annex-pass9';
const expected = Object.freeze({
  'airlock-7': '417688bc54eaa65704c1f1e90922f6fd4c591655b6eb69247d10e7b84af63079',
  'cisterns': 'da34c457cbaa969cc0151160f8afd2f94f406fc3d7117085d905cafaeffce01c',
  'classroom': 'c2cfc43f90ad124fc66e0092b1b38a1579e84aac49a5734874c87f4b39107b21',
  'echo8-hold': 'c14d923938a2f3555226e8dadeeb57299ff8ed65e077efa388d78648dc655e12',
  'greenhouses': 'd2ab6f222192a9144540457d37e08fce8a4e99bd9b5206f5f3110b5b89adbc74',
  'grue': 'f944e41e70ea17f7f7aa939bc2789a4d7377d9555a55107a6e6c553c727e8ac3',
  'harbour-office': '6fc9e6c4956dd5ae984c55fe37652bb88ef1f87b5204b7488c2e6cd07a8e7203',
  'ring-market': 'da2b4e5e2f573d70df985f75a4927f3a91ab33aca6af4b53110dd9692b8af94e',
  'save-terminal': 'd3285cf435f842a73e8a90bc3f338790695ad6626fa45cf949d22eac2b17cef8',
  'sealed-office': '6a751220b3d0fb9c4ce7b290269cec0265a79993f01df036e4504718b951fae3'
});
export const PUBLIC_ANNEX_ART_PASS9 = Object.freeze(Object.keys(expected).map(name => root + '/' + name + '.png'));
const privateFiles = ['scripts/public-annex-art-pass9.mjs', 'docs/development/ANNEX_ART_PASS9_20261212.json'];

export function publicAnnexArtPathAdmissionPass9(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/')) return directory ? path === root : PUBLIC_ANNEX_ART_PASS9.includes(path);
  if (privateFiles.includes(path)) return !directory && !built;
  if (/^(?:assets\/story\/annex-pass9|scripts\/public-annex-art-pass9|docs\/development\/ANNEX_ART_PASS9_20261212)(?:[^a-z0-9]|$)/i.test(path)) return false;
  return null;
}

export async function verifyPublicAnnexArtPass9(projectRoot, { strict = false } = {}) {
  assert.equal((await lstat(projectRoot)).isSymbolicLink(), false, 'Linked project root');
  const hash = data => createHash('sha256').update(data).digest('hex');
  async function regular(path) {
    let current = projectRoot;
    const parts = path.split('/');
    for (const [index, part] of parts.entries()) {
      current = join(current, part);
      const stat = await lstat(current);
      assert.equal(stat.isSymbolicLink(), false, path);
      assert.equal(index === parts.length - 1 ? stat.isFile() : stat.isDirectory(), true, path);
    }
    return readFile(current);
  }
  assert.equal(Object.keys(ANNEX_ART_PASS9).length + 1, PUBLIC_ANNEX_ART_PASS9.length);
  for (const [name, digest] of Object.entries(expected)) {
    const path = root + '/' + name + '.png';
    const art = name === 'save-terminal' ? SAVE_TERMINAL_ART_PASS9 : ANNEX_ART_PASS9[name === 'grue' ? name : 'annex-' + name];
    assert.equal(art.path, '/' + path);
    const bytes = await regular(path);
    assert.equal(hash(bytes), digest, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [art.width, art.height, 8, name === 'grue' || name === 'save-terminal' ? 6 : 2, 0, 0, 0], path);
  }
  for (const path of ['src/added-cinematics-v188.js', 'src/story-cinematics-v188.js', 'src/tension-director-v188.js'])
    assert.equal(hash(await regular(path)), hash(await readFile(new URL('../' + path, import.meta.url))), path);
  if (strict) for (const item of await readdir(join(projectRoot, root), { withFileTypes: true })) {
    assert.equal(item.isFile(), true, item.name);
    assert.equal(publicAnnexArtPathAdmissionPass9(root + '/' + item.name), true, item.name);
  }
  return { newOriginalPngs: 10, scenes: 8, portraits: 1, saveTerminals: 1, approved1to1: 0 };
}
