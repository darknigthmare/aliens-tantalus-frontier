import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_PAINTED_ASSETS_V240 } from '../src/xeno-trials-painted-atlas-v240.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V240 = Object.freeze({
  "assets/openai/xeno-trials-v240/research/neomorph-presentation-atlas-v240.png": {
    "sha256": "ac040a692c81182c55b7cdbc3b0f9903b6c3ce088e4c17c2ee961a1d69a6b280",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v240/research/prowler-presentation-atlas-v240.png": {
    "sha256": "74602166e619f55233e7d641b8cf7f7bfa938fb1b4cb68c7f47ad79aa9df4258",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v240/research/spitter-presentation-atlas-v240.png": {
    "sha256": "f635c6de54e353174dd6c946a4529a6c146984ae6fe417d162421231d8566592",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v240/synth/combat-synth-actions.png": {
    "sha256": "527eaae7aef8c1dbe0d4dd86077855a867dcc196777c40504eb74c2af2aaa0f7",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v240/synth/synth-guard-actions.png": {
    "sha256": "d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png": {
    "sha256": "2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v240/xeno/praetorian-avp-light-intro-atlas.png": {
    "sha256": "f7e69b5a8d35106e1c0530d82c162645ea2234814a4970d25cdd1b753af1f7bb",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v240/xeno/runner-light-select-atlas.png": {
    "sha256": "20e7c03332f33a1d2c823bd3bcb72906dddbbb06fc84d1fb6f109cc11ac85c6c",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v240/xeno/warrior-light-victory-atlas.png": {
    "sha256": "6338e38aa43b7b729b7072cf7839710adf50661fdaa019bab9b97190e5f0e176",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v240';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V240).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV240(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V240, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV240(root) {
  assert.deepEqual([...XENO_TRIALS_PAINTED_ASSETS_V240].map(path => path.slice(1)).sort(), Object.keys(XENO_PAINTED_PNGS_V240).sort(), 'Admitted V240 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V240)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 240, files: Object.keys(XENO_PAINTED_PNGS_V240).length, canonExact: false });
}
