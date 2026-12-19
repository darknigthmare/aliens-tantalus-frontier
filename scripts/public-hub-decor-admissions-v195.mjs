/** Closed admission for the Tantalus scenery production. The image pins are
 * independent of the runtime descriptors; neither a generated image nor an
 * admitted PNG is a claim of artistic identity with the franchise. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { HUB_DECOR_STATION_ASSETS_V195 } from '../src/hub-decor-stations-v195.js';
import { HUB_DECOR_MACHINERY_ASSETS_V195 } from '../src/hub-decor-machinery-v195.js';
import { HUB_DECOR_ENVELOPE_ASSETS_V195 } from '../src/hub-decor-envelopes-v195.js';
import { HUB_DECOR_VEHICLE_ASSETS_V195 } from '../src/hub-decor-vehicles-v195.js';
import { HUB_DECOR_SMALL_FURNITURE_ASSETS_V195 } from '../src/hub-decor-small-furniture-v195.js';
import { HUB_DECOR_PUBLIC_PINS_V194 } from './public-hub-decor-admissions-v194.mjs';

const root = 'assets/openai/hub/fidelity-v195';
const docRoot = 'docs/development/tantalus-fidelity-v195';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const pin = (name, width, height, bytes, sha256) => Object.freeze({ path: `${root}/${name}.png`, width, height, bytes, sha256 });
export const HUB_DECOR_PUBLIC_PINS_V195 = Object.freeze([
  pin('habitat-lining', 1774, 887, 2404559, '6bd006c438b01a59451b5b461dd47774a220e74ff4922b5d57f482f82d461ca5'),
  pin('machinery-habitat', 2172, 724, 1612001, 'e6519a039619db863fc109b71a7224b25b7d16a02016e91051f9b0705e6dc89b'),
  pin('machinery-industrial', 2172, 724, 1774258, '4ba9c38f1b4b4dfb99dfd0ada1ab8658aa219e9db7fafbc1be24bbbd78c2b27e'),
  pin('machinery-utility-oblique', 2172, 724, 1688367, '1cf5c0bdadefc09fb02720fc0dd2609b1657dd771028cbd1372239d3d880a09c'),
  pin('machinery-utility', 2172, 724, 1594727, '7ebef603974e3d528bbe92e7d1fe7067abb655494f2e4998bf3fb564946b8e11'),
  pin('small-furniture', 2172, 724, 1005635, '8afc0bf0f1fc5ab8320745557403ae6027d70589856a8f074b9f032eb859d336'),
  pin('stations-autopsy', 1536, 1024, 1488737, '8d2cc7aadf751b473d67c97fb315d524349ea257a852b440dad1e8b7f6dfb894'),
  pin('stations-clinical', 1536, 1024, 1403283, 'eb35c84eb9ac047ecfc664d7d3229a9059e49a1ec23fcdd12c88ed0a0a7a5690'),
  pin('stations-command', 1536, 1024, 2198184, '6f9c46a28eec9f2dfa9362bc6a6615dfbc27ff470e6cdac41737ae779642e23b'),
  pin('stations-systems', 1905, 825, 2171819, '7d89ddd95b7a13406e4b3e24941029ac302e994918c9cef8a97f8296b8637138')
]);
/** Existing image bytes, newly registered for the hub. This does not revise
 * the historical V115 catalogue's runtimeIntegrated flag. */
export const HUB_DECOR_RETAINED_VEHICLE_PINS_V195 = Object.freeze([
  Object.freeze({ path: 'assets/dlc/aliens-1986/v115/vehicles/ud4l-landed-right.png', width: 1920, height: 819,
    bytes: 1297810, sha256: 'ae4ad902554e91c3991ee6fd14ca577a31093222d82a2fb43db602b058b44b94' }),
  Object.freeze({ path: 'assets/act5/v188/m577-side-corrected.png', width: 2172, height: 724,
    bytes: 2064185, sha256: '55d8bc21f48c11e21cff3d7eeeff9395896e1e1ca4efd03fd44d98232b47553e' })
]);
export const HUB_DECOR_SOURCE_PATHS_V195 = Object.freeze([
  'scripts/public-hub-decor-admissions-v195.mjs', 'scripts/verify-hub-decor-admission-v195.mjs',
  'scripts/verify-hub-decor-stations-v195.mjs', 'scripts/verify-hub-decor-machinery-v195.mjs',
  'scripts/verify-tantalus-envelopes-v195.mjs', 'scripts/verify-tantalus-interior-layout-v195.mjs',
  'scripts/verify-tantalus-interior-runtime-v195.mjs', 'scripts/qa-tantalus-interior-v195.mjs',
  'scripts/verify-hub-decor-vehicles-v195.mjs', 'scripts/verify-hub-decor-small-furniture-v195.mjs',
  `${docRoot}/README.md`, `${docRoot}/stations.json`, `${docRoot}/machinery.json`,
  `${docRoot}/envelopes.json`, `${docRoot}/level-design.json`, `${docRoot}/coverage.json`, `${docRoot}/coverage.md`,
  `${docRoot}/vehicles.json`, `${docRoot}/small-furniture.json`
]);
export const HUB_DECOR_RUNTIME_PATHS_V195 = Object.freeze([
  'src/hub-decor-stations-v195.js', 'src/hub-decor-machinery-v195.js', 'src/hub-decor-envelopes-v195.js',
  'src/tantalus-interior-layout-v195.js', 'src/tantalus-interior-runtime-v195.js',
  'src/hub-decor-vehicles-v195.js', 'src/hub-decor-small-furniture-v195.js'
]);
const descriptors = () => [...HUB_DECOR_STATION_ASSETS_V195, ...HUB_DECOR_MACHINERY_ASSETS_V195, ...HUB_DECOR_ENVELOPE_ASSETS_V195,
  ...HUB_DECOR_VEHICLE_ASSETS_V195, ...HUB_DECOR_SMALL_FURNITURE_ASSETS_V195];
const newDescriptors = () => descriptors().filter(asset => asset.path.startsWith('/' + root + '/'));

export function publicHubDecorPathAdmissionV195(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.startsWith('/')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === root || path.startsWith(root + '/'))
    return directory ? path === root : HUB_DECOR_PUBLIC_PINS_V195.some(pin => pin.path === path);
  if (HUB_DECOR_RETAINED_VEHICLE_PINS_V195.some(pin => pin.path === path)) return !directory;
  if (path === docRoot || path.startsWith(docRoot + '/'))
    return !built && (directory ? path === docRoot : HUB_DECOR_SOURCE_PATHS_V195.includes(path));
  if (HUB_DECOR_SOURCE_PATHS_V195.includes(path)) return !directory && !built;
  // An almost matching version folder must not fall through the old generic
  // asset allowance. Later versions require their own explicit admission.
  if (/^assets\/openai\/hub\/fidelity-v195(?:[^0-9]|$)/i.test(path)) return false;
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
export async function verifyPublicHubDecorV195(projectRoot, { strict = false } = {}) {
  assert.equal((await lstat(projectRoot)).isSymbolicLink(), false, 'Linked scenery project root');
  assert.deepEqual(newDescriptors().map(asset => asset.path.replace(/^\//, '')).sort(),
    HUB_DECOR_PUBLIC_PINS_V195.map(pin => pin.path).sort(), 'Scenery runtime and independent admissions differ');
  for (const pin of HUB_DECOR_PUBLIC_PINS_V195) {
    const descriptor = newDescriptors().find(asset => asset.path === '/' + pin.path);
    assert.deepEqual([descriptor.width, descriptor.height], [pin.width, pin.height], pin.path);
    if (descriptor.bytes !== undefined) assert.equal(descriptor.bytes, pin.bytes, `Scenery runtime byte count differs: ${pin.path}`);
    assert.equal(descriptor.sha256, pin.sha256, `Scenery runtime fingerprint differs: ${pin.path}`);
    assert.equal(descriptor.exact, false, `Admission cannot declare franchise identity: ${pin.path}`);
    const bytes = await readFile(await regularPath(projectRoot, pin.path));
    assert.equal(bytes.length, pin.bytes, `Changed scenery size: ${pin.path}`);
    assert.equal(sha(bytes), pin.sha256, `Changed scenery pixels: ${pin.path}`);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', pin.path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [pin.width, pin.height], pin.path);
    assert.deepEqual([...bytes.subarray(24, 29)], [8, 6, 0, 0, 0], `Expected RGBA8 scenery: ${pin.path}`);
  }
  for (const asset of descriptors().filter(asset => !asset.path.startsWith('/' + root + '/'))) {
    const prior = [...HUB_DECOR_PUBLIC_PINS_V194, ...HUB_DECOR_RETAINED_VEHICLE_PINS_V195].find(pin => '/' + pin.path === asset.path);
    assert.ok(prior, `Unreviewed retained scenery descriptor: ${asset.path}`);
    assert.deepEqual([asset.width, asset.height, asset.sha256, asset.exact], [prior.width, prior.height, prior.sha256, false], asset.path);
    const bytes = await readFile(await regularPath(projectRoot, prior.path));
    if (prior.bytes !== undefined) assert.equal(bytes.length, prior.bytes, asset.path);
    if (asset.canonExact !== undefined) assert.equal(asset.canonExact, false, asset.path);
    assert.equal(sha(bytes), prior.sha256, asset.path);
  }
  for (const path of HUB_DECOR_RUNTIME_PATHS_V195) {
    const bytes = await readFile(await regularPath(projectRoot, path));
    assert.equal(sha(bytes), sha(await readFile(new URL('../' + path, import.meta.url))),
      `Changed scenery runtime copy: ${path}`);
  }
  if (strict) for (const entry of await readdir(join(projectRoot, root), { withFileTypes: true })) {
    assert.equal(entry.isSymbolicLink(), false, `Linked scenery entry: ${entry.name}`);
    assert.equal(entry.isFile(), true, `Unexpected scenery directory: ${entry.name}`);
    assert.equal(publicHubDecorPathAdmissionV195(`${root}/${entry.name}`), true,
      `Unreviewed scenery entry: ${entry.name}`);
  }
  return { sceneryPngs: HUB_DECOR_PUBLIC_PINS_V195.length, approved1to1: 0 };
}
