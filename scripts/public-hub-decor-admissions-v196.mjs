/** A separate, closed image and tooling admission for V196. Earlier image
 * families and their historical receipts keep their exact original bytes. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { HUB_DECOR_SERVICE_FLOOR_ASSETS_V196 } from '../src/hub-decor-service-floor-v196.js';
import { HUB_TANTALUS_STRUCTURE_ASSETS_V196 } from '../src/tantalus-structure-materials-v196.js';
import { HUB_DECOR_INSTRUMENT_ASSETS_V196 } from '../src/hub-decor-instruments-v196.js';
import { HUB_EVACUATION_ASSETS_V196 } from '../src/hub-evacuation-bay-v196.js';

const root = 'assets/openai/hub/fidelity-v196';
const docRoot = 'docs/development/tantalus-fidelity-v196';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const pin = (name, width, height, bytes, sha256) => Object.freeze({ path: `${root}/${name}.png`, width, height, bytes, sha256 });
export const HUB_DECOR_PUBLIC_PINS_V196 = Object.freeze([
  pin('service-floor', 1774, 887, 2475729, 'b71c16cc42531df6deaa78dbb5ab4a5ca4403850ca50c4afbe2fc743816fad5f'),
  pin('instrument-housings', 2172, 724, 1603516, 'ac547a8ddf34e7b1f2bb4c440d7e49190743205e01f8afc6c0571b3c4ca60025'),
  pin('structure-strips', 2172, 724, 2658797, '94cd8958bee41969a3ecd03b38305ad06f4f68c8f0560d2823d06736c1232182'),
  pin('evacuation-open', 1611, 976, 2457335, 'c05eadf4345498adf6f9772d67a2953a0521ee41fce83f0fda4eb8463a3e4f31'),
  pin('evacuation-closed', 1611, 976, 2717284, 'c01454c3a6078935ccac75dd3cb0fe60da231306d03c30f9ad9aacc17cc53941')
]);
export const HUB_DECOR_RETAINED_PINS_V196 = Object.freeze([
  Object.freeze({ path: 'assets/openai/hub/fidelity-v194/floor-kit.png', width: 1536, height: 1024,
    bytes: 2221136, sha256: '1e331b2b3c03617864a10f4ebbf125122e59939248936f57f8d31463094c58b1' })
]);
export const HUB_DECOR_SOURCE_PATHS_V196 = Object.freeze([
  'scripts/public-hub-decor-admissions-v196.mjs', 'scripts/verify-hub-decor-admission-v196.mjs',
  'scripts/verify-hub-decor-service-floor-v196.mjs', 'scripts/verify-tantalus-structure-v196.mjs',
  'scripts/verify-tantalus-level-layout-v196.mjs', 'scripts/verify-tantalus-level-runtime-v196.mjs',
  'scripts/verify-hub-hangar-access-v196.mjs', 'scripts/qa-tantalus-interior-v196.mjs',
  'scripts/verify-hub-decor-instruments-v196.mjs',
  'scripts/verify-hub-evacuation-bay-v196.mjs',
  `${docRoot}/README.md`, `${docRoot}/service-floor.json`, `${docRoot}/structure.json`,
  `${docRoot}/level-design.json`, `${docRoot}/coverage.json`, `${docRoot}/coverage.md`, `${docRoot}/instruments.json`,
  `${docRoot}/evacuation.json`, `${docRoot}/booth-access.json`
]);
export const HUB_DECOR_RUNTIME_PATHS_V196 = Object.freeze([
  'src/hub-decor-service-floor-v196.js', 'src/tantalus-structure-materials-v196.js',
  'src/tantalus-level-layout-v196.js', 'src/hub-hangar-access-v196.js',
  'src/tantalus-level-design-runtime-v196.js', 'src/hub-decor-instruments-v196.js', 'src/hub-evacuation-bay-v196.js'
]);
const descriptors = () => [...HUB_DECOR_SERVICE_FLOOR_ASSETS_V196, ...HUB_TANTALUS_STRUCTURE_ASSETS_V196,
  ...HUB_DECOR_INSTRUMENT_ASSETS_V196, ...HUB_EVACUATION_ASSETS_V196];

export function publicHubDecorPathAdmissionV196(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.startsWith('/')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/'))
    return directory ? path === root : HUB_DECOR_PUBLIC_PINS_V196.some(pin => pin.path === path);
  if (path === docRoot || path.startsWith(docRoot + '/'))
    return !built && (directory ? path === docRoot : HUB_DECOR_SOURCE_PATHS_V196.includes(path));
  if (HUB_DECOR_SOURCE_PATHS_V196.includes(path)) return !directory && !built;
  if (/^assets\/openai\/hub\/fidelity-v196(?:[^0-9]|$)/i.test(path)) return false;
  return null;
}
async function regularPath(projectRoot, path) {
  let current = projectRoot;
  const parts = path.split('/');
  for (const [index, part] of parts.entries()) {
    current = join(current, part); const stat = await lstat(current);
    assert.equal(stat.isSymbolicLink(), false, `Linked scenery input: ${path}`);
    assert.equal(index === parts.length - 1 ? stat.isFile() : stat.isDirectory(), true, path);
  }
  return current;
}
async function verifyImage(projectRoot, pin) {
  const bytes = await readFile(await regularPath(projectRoot, pin.path));
  assert.equal(bytes.length, pin.bytes, `Changed scenery size: ${pin.path}`);
  assert.equal(sha(bytes), pin.sha256, `Changed scenery pixels: ${pin.path}`);
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', pin.path);
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [pin.width, pin.height], pin.path);
  assert.deepEqual([...bytes.subarray(24, 29)], [8, 6, 0, 0, 0], `Expected RGBA8 scenery: ${pin.path}`);
}
export async function verifyPublicHubDecorV196(projectRoot, { strict = false } = {}) {
  assert.equal((await lstat(projectRoot)).isSymbolicLink(), false, 'Linked scenery project root');
  const assets = descriptors();
  assert.deepEqual(assets.map(asset => asset.path.replace(/^\//, '')).sort(),
    HUB_DECOR_PUBLIC_PINS_V196.map(pin => pin.path).sort(), 'V196 runtime and independent image admissions differ');
  for (const pin of HUB_DECOR_PUBLIC_PINS_V196) {
    const asset = assets.find(asset => asset.path === '/' + pin.path);
    assert.deepEqual([asset.width, asset.height, asset.bytes, asset.sha256, asset.exact, asset.canonExact],
      [pin.width, pin.height, pin.bytes, pin.sha256, false, false], pin.path);
    await verifyImage(projectRoot, pin);
  }
  for (const pin of HUB_DECOR_RETAINED_PINS_V196) await verifyImage(projectRoot, pin);
  for (const path of HUB_DECOR_RUNTIME_PATHS_V196)
    assert.equal(sha(await readFile(await regularPath(projectRoot, path))),
      sha(await readFile(new URL('../' + path, import.meta.url))), `Changed V196 runtime copy: ${path}`);
  if (strict) for (const entry of await readdir(join(projectRoot, root), { withFileTypes: true })) {
    assert.equal(entry.isSymbolicLink(), false, entry.name);
    assert.equal(entry.isFile(), true, `Unexpected V196 directory: ${entry.name}`);
    assert.equal(publicHubDecorPathAdmissionV196(`${root}/${entry.name}`), true, `Unreviewed V196 entry: ${entry.name}`);
  }
  return { newSceneryPngs: HUB_DECOR_PUBLIC_PINS_V196.length, retainedSceneryPngs: HUB_DECOR_RETAINED_PINS_V196.length,
    runtimeCopies: HUB_DECOR_RUNTIME_PATHS_V196.length, approvedFranchise1to1: 0 };
}
