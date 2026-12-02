import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V243 } from '../src/xeno-trials-painted-atlas-v243.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V243 = Object.freeze({
  "assets/openai/xeno-trials-v243/humanoid/engineer-biosuit-presentations-guard-low-atlas-v243.png": {
    "sha256": "d055a40d990a4000b3ae4d6026b3248a473a440abec643fe65c9314437a633f6",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v243/retries/big-chap-presentations-guard-v243.png": {
    "sha256": "ee885015fe7c2aa54fe3aa6ef3cf50b10d155bf0b87fb9e3fd08db444846da18",
    "width": 1261,
    "height": 1247
  },
  "assets/openai/xeno-trials-v243/retries/crusher-acm-presentations-low-v243.png": {
    "sha256": "b0e17bc9380721ec3a48e647e156dcd316d33cfd83c1a184a197e95f8a4ad451",
    "width": 1774,
    "height": 887
  },
  "assets/openai/xeno-trials-v243/retries/predalien-avpr-passive-v243.png": {
    "sha256": "cc985431d466d13d0f03eeac12cc19f6db957e182160fa3357cb29c4e6013fd8",
    "width": 2172,
    "height": 724
  },
  "assets/openai/xeno-trials-v243/retries/scorched-presentations-guard-v243.png": {
    "sha256": "cbe56984ea1f42b12c7093676627b46a7314ec769e9ee37100515b126a887cab",
    "width": 1262,
    "height": 1246
  },
  "assets/openai/xeno-trials-v243/retries/specimen-six-line-presentations-guard-v243.png": {
    "sha256": "e0760bab3b30469f7fcae8c0d02edaace0f486850bcd0c5ff32ef615dcdd071d",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v243/synth/synth-containment-light-low.png": {
    "sha256": "4e04e4e2dfd76ce7c70231e94b21d9516eafc13638524eb863537fd530cec3a8",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v243/synth/synth-incinerator-light-low.png": {
    "sha256": "893edc0984baf6dd8f72eb3d0750a1a1926565a2c56d521fff6e89c3d8ed47ed",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v243/synth/working-joe-standard-light-low.png": {
    "sha256": "a854915d56e61ca0099ea569965271b2bb0bc17cfaa57815a0e9e21c61a2132b",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v243/xeno/burster-anti-air-intro-atlas-v243.png": {
    "sha256": "20c6246dd1792fcdcc8a04e97896ce1b5fceffdd80400efffb06094f369bdf06",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v243/xeno/chrysalis-anti-air-intro-atlas-v243.png": {
    "sha256": "4be35c3dce8fd8e936a9373700d51efea348fcee80663f2ca235d8913dfd3540",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v243/xeno/rhino-presentations-guard-anti-air-atlas-v243.png": {
    "sha256": "c7f6d6ff0adba1635c188025f7a8aebca3e7e2ba7e931f405794eb91a2f0159f",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v243/xeno/smasher-anti-air-intro-atlas-v243.png": {
    "sha256": "d60b128b9f6c66a56ce59bedae06d51f41bdd1b9afb1e90d7e01c8326b8f7785",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v243';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V243).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV243(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V243, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV243(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V243.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V243).sort(), 'Admitted V243 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V243)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 243, files: Object.keys(XENO_PAINTED_PNGS_V243).length, canonExact: false });
}
