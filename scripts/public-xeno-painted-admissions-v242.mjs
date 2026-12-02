import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V242 } from '../src/xeno-trials-painted-atlas-v242.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V242 = Object.freeze({
  "assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png": {
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b",
    "width": 1237,
    "height": 1271
  },
  "assets/openai/xeno-trials-v242/humanoid/engineer-biosuit-light-select-atlas-v242.png": {
    "sha256": "89b79aa0a7880d4b1eac52ab3f997ddccbe31692629f4cbb53c9d8baa90a774d",
    "width": 1263,
    "height": 1246
  },
  "assets/openai/xeno-trials-v242/humanoid/guardian-presentations-guard-atlas-v242.png": {
    "sha256": "7ea583c8ad2087520024e20e3e9852de5fc7650801bacb5732bf54cf4af83043",
    "width": 1230,
    "height": 1278
  },
  "assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png": {
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904",
    "width": 1247,
    "height": 1261
  },
  "assets/openai/xeno-trials-v242/research/blight-light-atlas-v242.png": {
    "sha256": "4a085ad7682c6de0697e297fb1f5031a0756ea6a26b0a5ad3f820a153792b8c8",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v242/research/gorilla-low-atlas-v242.png": {
    "sha256": "f3ee6b0234cbb74cd0ecb52ac46c076b9d7efa48388f75d0bfd35b702416ace8",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v242/research/rhino-low-atlas-v242.png": {
    "sha256": "1d0ba6ae1ff1013786b59d0190cb3a8aca9fb7387f84c1ccf4f6242632fe55d6",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v242/research/stalker-light-atlas-v242.png": {
    "sha256": "ecc10d854b1a8df31ea0078326f76864cb2d58743d17400e2c4ef88e30517c89",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v242/synth/synth-containment-presentation-guard.png": {
    "sha256": "82d5d0a93d8cd6a842d36a2eba092d29104cc7502de64a25b30586f19d15c1d8",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png": {
    "sha256": "9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v242/synth/synth-incinerator-presentation-guard.png": {
    "sha256": "dae26b60106af11b61b26381a4f297b6ac349d37ec6d20b66e9eca2918e96b38",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v242/synth/working-joe-standard-presentation-guard.png": {
    "sha256": "a2d86a82451207d44e7879b22817ffec8d521e2c98a7d31f52bd2c8cfeaa7402",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v242/xeno/boiler-presentations-guard-atlas-v242.png": {
    "sha256": "0508cb1f33f8540dec4caeff4aa0be01a92b285584afa8e11d3e27cd5559cd29",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v242/xeno/burster-low-select-atlas-v242.png": {
    "sha256": "266bff7acfa1377bf9ac1ebcae63581dccde8e00a3c2829248dbe590714c06d3",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v242/xeno/chrysalis-low-select-atlas-v242.png": {
    "sha256": "7d26fe49d9bff710a9610f6bb7373a3b7880f49b98655226dcf58faa597d9990",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v242/xeno/smasher-low-select-atlas-v242.png": {
    "sha256": "0f8f437afa6f118d31f96c2c2ef2001cdfea38fd8b223ba0167365f14453e546",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v242';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V242).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV242(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V242, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV242(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V242.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V242).sort(), 'Admitted V242 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V242)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 242, files: Object.keys(XENO_PAINTED_PNGS_V242).length, canonExact: false });
}
