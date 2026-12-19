/** Closed admission for the Tantalus scenery production. The image pins are
 * independent of the runtime descriptors; neither a generated image nor an
 * admitted PNG is a claim of artistic identity with the franchise. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { HUB_DECOR_ASSETS_V194 } from '../src/tantalus-decor-runtime-v194.js';

const root = 'assets/openai/hub/fidelity-v194';
const docRoot = 'docs/development/tantalus-fidelity-v194';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const pin = (name, width, height, sha256) => Object.freeze({ path: `${root}/${name}.png`, width, height, sha256 });
export const HUB_DECOR_PUBLIC_PINS_V194 = Object.freeze([
  pin('circulation-kit', 1536, 1024, 'd68a8335c96a8aa87e456d5a191b89ff7da4971c83530c98570ef35b825c4526'),
  pin('floor-kit', 1536, 1024, '1e331b2b3c03617864a10f4ebbf125122e59939248936f57f8d31463094c58b1'),
  pin('furnishings-cryo', 2172, 724, '774ab4f59eb9f0d5f43bc60db3fda6cf19df641159297e61f6006a2b8ce00cb4'),
  pin('furnishings-cryo-open', 2172, 724, '10231dd3c5f3474fdb7a231cd394f5a38181e14ae76768890c2cd01e024878b8'),
  pin('furnishings-rest', 1983, 793, '73e93f4508de4b3ed61ef6c7b44f51047a3e53cee84e3c46ae107b53cf9f2474'),
  pin('furnishings-service', 2172, 724, 'd1c0b28976ccc7f379f1745b4e34cd50609fce79396307a723b735acb3c33239'),
  pin('inboard-doors', 1415, 1111, '55163bc42abddde3565cca4340ab971ebd2856f1980e79aa50185df15f61786a'),
  pin('maintenance-hatches', 1466, 1073, '2616c489f8282672d4b5a94202641cacdf420b51320ef0e7dc3cd55cf3152113'),
  pin('sevastopol-services', 1254, 1254, 'ead8b90f16de85d39e60cbb6de1bbaa6605f77ed3ce8271f6b68ff41b6795af3'),
  pin('torrens-walls', 1774, 887, '7b323e897b9889a93e5cc0be700725d8bdbfadf4f625556d78b4c4b09d66f07d')
]);
export const HUB_DECOR_SOURCE_PATHS_V194 = Object.freeze([
  'scripts/public-hub-decor-admissions-v194.mjs',
  'scripts/verify-hub-decor-admission-v194.mjs',
  'scripts/verify-hub-decor-surfaces-v194.mjs',
  'scripts/verify-hub-decor-passages-v194.mjs',
  'scripts/verify-hub-decor-furnishings-v194.mjs',
  'scripts/verify-hub-decor-services-v194.mjs',
  'scripts/verify-hub-decor-vents-v194.mjs',
  'scripts/verify-hub-decor-fittings-v194.mjs',
  'scripts/verify-hub-decor-equipment-v194.mjs',
  'scripts/verify-hub-decor-identity-v194.mjs',
  'scripts/verify-hub-decor-cryo-v194.mjs',
  'scripts/verify-hub-decor-runtime-v194.mjs',
  'scripts/qa-tantalus-decor-v194.mjs',
  `${docRoot}/README.md`, `${docRoot}/walls.json`, `${docRoot}/surfaces.json`,
  `${docRoot}/passages.json`, `${docRoot}/furnishings.json`, `${docRoot}/services.json`, `${docRoot}/vents.json`,
  `${docRoot}/fittings.json`, `${docRoot}/equipment.json`, `${docRoot}/identity.json`,
  `${docRoot}/cryo.json`,
  `${docRoot}/coverage.json`, `${docRoot}/coverage.md`
]);
export const HUB_DECOR_RUNTIME_PATHS_V194 = Object.freeze([
  'src/tantalus-decor-runtime-v194.js', 'src/hub-decor-walls-v194.js',
  'src/hub-decor-surfaces-v194.js', 'src/hub-decor-passages-v194.js',
  'src/hub-decor-furnishings-v194.js', 'src/hub-decor-services-v194.js', 'src/hub-decor-vents-v194.js',
  'src/hub-decor-fittings-v194.js', 'src/hub-decor-equipment-v194.js', 'src/hub-decor-identity-v194.js',
  'src/hub-decor-cryo-v194.js'
]);

export function publicHubDecorPathAdmissionV194(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.startsWith('/')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/'))
    return directory ? path === root : HUB_DECOR_PUBLIC_PINS_V194.some(pin => pin.path === path);
  if (path === docRoot || path.startsWith(docRoot + '/'))
    return !built && (directory ? path === docRoot : HUB_DECOR_SOURCE_PATHS_V194.includes(path));
  if (HUB_DECOR_SOURCE_PATHS_V194.includes(path)) return !directory && !built;
  // An almost matching version folder must not fall through the old generic
  // asset allowance. Later versions require their own explicit admission.
  if (/^assets\/openai\/hub\/fidelity-v194(?:[^0-9]|$)/i.test(path)) return false;
  return null;
}

async function regularPath(projectRoot, path) {
  let current = projectRoot;
  const parts = path.split('/');
  for (const [index, part] of parts.entries()) {
    current = join(current, part);
    const stat = await lstat(current);
    assert.equal(stat.isSymbolicLink(), false, `Linked scenery input: ${path}`);
    assert.equal(index === parts.length - 1 ? stat.isFile() : stat.isDirectory(), true, path);
  }
  return current;
}

/** Verifies every admitted image even if a particular fixture did not draw it.
 * Runtime use, placement and visual comparison have separate render receipts. */
export async function verifyPublicHubDecorV194(projectRoot, { strict = false } = {}) {
  assert.equal((await lstat(projectRoot)).isSymbolicLink(), false, 'Linked scenery project root');
  assert.deepEqual(HUB_DECOR_ASSETS_V194.map(asset => asset.path.replace(/^\//, '')).sort(),
    HUB_DECOR_PUBLIC_PINS_V194.map(pin => pin.path).sort(), 'Scenery runtime and independent admissions differ');
  for (const pin of HUB_DECOR_PUBLIC_PINS_V194) {
    const descriptor = HUB_DECOR_ASSETS_V194.find(asset => asset.path === '/' + pin.path);
    assert.deepEqual([descriptor.width, descriptor.height], [pin.width, pin.height], pin.path);
    assert.equal(descriptor.sha256, pin.sha256, `Scenery runtime fingerprint differs: ${pin.path}`);
    assert.equal(descriptor.exact, false, `Admission cannot declare franchise identity: ${pin.path}`);
    const bytes = await readFile(await regularPath(projectRoot, pin.path));
    assert.equal(sha(bytes), pin.sha256, `Changed scenery pixels: ${pin.path}`);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', pin.path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [pin.width, pin.height], pin.path);
    assert.deepEqual([...bytes.subarray(24, 29)], [8, 6, 0, 0, 0], `Expected RGBA8 scenery: ${pin.path}`);
  }
  for (const path of HUB_DECOR_RUNTIME_PATHS_V194) {
    const bytes = await readFile(await regularPath(projectRoot, path));
    assert.equal(sha(bytes), sha(await readFile(new URL('../' + path, import.meta.url))),
      `Changed scenery runtime copy: ${path}`);
  }
  if (strict) for (const entry of await readdir(join(projectRoot, root), { withFileTypes: true })) {
    assert.equal(entry.isSymbolicLink(), false, `Linked scenery entry: ${entry.name}`);
    assert.equal(entry.isFile(), true, `Unexpected scenery directory: ${entry.name}`);
    assert.equal(publicHubDecorPathAdmissionV194(`${root}/${entry.name}`), true,
      `Unreviewed scenery entry: ${entry.name}`);
  }
  return { sceneryPngs: HUB_DECOR_PUBLIC_PINS_V194.length, approved1to1: 0 };
}
