import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V246 } from '../src/xeno-trials-painted-atlas-v246.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V246 = Object.freeze({
  "assets/openai/xeno-trials-v246/humanoid/guardian-heavy-low-windup-atlas-v246.png": {
    "sha256": "5cbdc0d31900a7ca63573505dc8380b8c1a9ddbf2507cd9b6b6f016d44693329",
    "width": 1300,
    "height": 1210
  },
  "assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png": {
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    "width": 1261,
    "height": 1247
  },
  "assets/openai/xeno-trials-v246/retries/grid-anti-air-light-recovery-atlas-v246.png": {
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v246/retries/queen-presentations-low-atlas-v246.png": {
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v246/synth/combat-synth-low-aa-bookends.png": {
    "sha256": "a09a3f32d1e3ec7d7ef78295916e8f2eec3cc9cd55425896e033ac870a711930",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png": {
    "sha256": "8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png": {
    "sha256": "b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v246/xeno/neomorph-anti-air-passive-atlas-v246.png": {
    "sha256": "0a46d0bfbfd4553dccf0c62eedc3f9b9b91d22fd26a654114359876430b6b3bf",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v246/xeno/razor-claws-low-passive-atlas-v246.png": {
    "sha256": "79072c0851e5322d80acf540ef78fa279bcb0126d612dc36b8793bfbb2f5e27e",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v246/xeno/royal-guard-low-passive-atlas-v246.png": {
    "sha256": "32acfc2197b5013797264c9eed886208682af666cabe3548199c014fc9f586ec",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v246/xeno/six-light-low-recovery-atlas-v246.png": {
    "sha256": "664e569a6999fa46898970804e65832fbc91be7bfdb0b21ed7ddf95b6d071005",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v246/xeno/stalker-low-guard-atlas-v246.png": {
    "sha256": "d1d5222a276b16710e74b3ba80d8766475759ed530d5f6066272d7798e5d8fae",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v246';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V246).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV246(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V246, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV246(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V246.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V246).sort(), 'Admitted V246 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V246)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 246, files: Object.keys(XENO_PAINTED_PNGS_V246).length, canonExact: false });
}
