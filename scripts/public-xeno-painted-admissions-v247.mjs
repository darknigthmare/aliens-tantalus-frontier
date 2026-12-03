import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V247 } from '../src/xeno-trials-painted-atlas-v247.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V247 = Object.freeze({
  "assets/openai/xeno-trials-v247/humanoid/guardian-low-recovery-anti-air-atlas-v247.png": {
    "sha256": "3e70fb04a2940c3aecd050f69f96c53bd7ebe6c7047b5e81751444090644c57f",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png": {
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v247/retries/deacon-presentations-guard-atlas-v247.png": {
    "sha256": "d090c74fac63165ebcf8d3891d0dfa3d9509b3ae2e6a2ecb1a1e28cdeb007eb0",
    "width": 1246,
    "height": 1263
  },
  "assets/openai/xeno-trials-v247/retries/gorilla-anti-air-contact-v247.png": {
    "sha256": "7d1d38fe0f64c05d6ac222825a82b77168281534f8f5a29890a3556a8c21fe88",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png": {
    "sha256": "9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v247/synth/synth-guard-low-aa-bookends-v247.png": {
    "sha256": "15a596c9548bdf39dc0f06449691af0caf46a6567c2699ed045b9f554e254ba2",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v247/synth/synth-trooper-low-aa-bookends-v247.png": {
    "sha256": "ee5725d5541c1adb7e7ccd2ef23ef7df7672315ae5f63e1688fd10d6ad8a84d5",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v247/xeno/blight-anti-air-passive-atlas-v247.png": {
    "sha256": "79461ee26bfc1bea63506df866ba4288a64ea203950496ddd1fa642786271469",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v247/xeno/drive-acm-crusher-heavy-guard-atlas-v247.png": {
    "sha256": "c22c54ee1300c5453ec670ea83768b49ed7ef388c2369f26811fccf0312d8f32",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v247/xeno/ravager-low-passive-atlas-v247.png": {
    "sha256": "400f96e8d2b20496733a652384e341b2aabd7d0837ac3de3392a1c10bbaa6b2a",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v247/xeno/runner-anti-air-passive-atlas-v247.png": {
    "sha256": "19222d3f6d7900f2d757a7954b7505583cc0944f0bc67dfac065e909177a6ad4",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v247/xeno/scorched-light-low-atlas-v247.png": {
    "sha256": "371be78759bc3541a3437e8d9b49dff3de309ef01c1fb7b6ec0c94aefdf18be9",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v247';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V247).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV247(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V247, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV247(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V247.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V247).sort(), 'Admitted V247 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V247)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 247, files: Object.keys(XENO_PAINTED_PNGS_V247).length, canonExact: false });
}
