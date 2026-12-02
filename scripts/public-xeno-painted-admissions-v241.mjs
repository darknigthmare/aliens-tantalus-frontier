import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V241 } from '../src/xeno-trials-painted-atlas-v241.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V241 = Object.freeze({
  "assets/openai/xeno-trials-v241/research/blight-combat-atlas-v241.png": {
    "sha256": "a2d240ffe21fbc19d971babbedc3f1ac4847170d1d651d5ee1f24fe5c8bee0f3",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v241/research/neomorph-combat-atlas-v241.png": {
    "sha256": "0a9b59bdd9f8fc2e0f575757491755c20e96c9085e50c9919b58e5f7b62477e7",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v241/research/prowler-combat-atlas-v241.png": {
    "sha256": "34bff067a52256bd2212010beb79c477c41b981c4f52c1a082af02e238f8d1d8",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v241/research/spitter-combat-atlas-v241.png": {
    "sha256": "d2e93aed89a9457d5351ac0fadf7c5b6c60ddcd94a613f826173f8301d504923",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v241/synth/combat-synth-presentation-guard.png": {
    "sha256": "8f3866d7090f596b37eecbbb00cb7a85ec947229cf38cb291d745e781ad92597",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v241/synth/synth-guard-presentation-low.png": {
    "sha256": "1096b3ca5ead748ce5361212938da5e0620301c5da2b51a7a2c9cd809c47179b",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png": {
    "sha256": "93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v241/synth/synth-trooper-presentation-low.png": {
    "sha256": "74d54d29cf506fcca2ec751049d9d692be141f29745d522df4519deef86cbb2d",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v241/xeno/ravager-presentations-low-atlas-v241.png": {
    "sha256": "b5432e9869e7b4bae418cda460a5f4edbf4cf7747e87d008019a2b6849cf9818",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v241/xeno/razor-claws-presentations-guard-atlas-v241.png": {
    "sha256": "4ffef64636530c066b90bb85b990982858c8bfcc178a5d4000b01cf62e40a5e1",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v241/xeno/royal-guard-presentations-guard-atlas-v241.png": {
    "sha256": "e26d51df6d43b2cd082481f39be58608aa9f56867f15ba1686a4cbbf7b3ae1a5",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v241/xeno/runner-low-anti-air-atlas-v241.png": {
    "sha256": "bba3c1eb4dce8e429845518b596e30ee7352e5c4e20176f9c22eb0c9c16b9c50",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v241';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V241).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV241(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V241, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV241(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V241.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V241).sort(), 'Admitted V241 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V241)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 241, files: Object.keys(XENO_PAINTED_PNGS_V241).length, canonExact: false });
}
