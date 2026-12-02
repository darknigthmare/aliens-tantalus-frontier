import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V244 } from '../src/xeno-trials-painted-atlas-v244.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V244 = Object.freeze({
  "assets/openai/xeno-trials-v244/humanoid/engineer-biosuit-heavy-low-windup-atlas-v244.png": {
    "sha256": "0f25f011388ee6f6a9bc880b1ef06b711132a234b332404d7fa5761b676d0cfe",
    "width": 1268,
    "height": 1241
  },
  "assets/openai/xeno-trials-v244/retries/grid-presentations-guard-v244.png": {
    "sha256": "cae356468729099262e171dbd508ad5036c2e02504d1864955c9001f3125d638",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v244/synth/synth-containment-anti-air-low-windup.png": {
    "sha256": "eab5a7b1aeab2ac410fc5e960226be36a696fc41de4ec400d579e5366e6996d1",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v244/synth/synth-incinerator-heavy-low-recovery.png": {
    "sha256": "31f661622e55269d70b833e3cf93a421ca41f6509e27d62b5be7211f7223bdd9",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v244/synth/working-joe-standard-heavy-low-recovery.png": {
    "sha256": "5969081e375c8082ff65ac8fe03627abad9225e1d9833537eee083953c80e717",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v244/xeno/boiler-anti-air-low-atlas-v244.png": {
    "sha256": "e3d4eda5c211f96bea42250e826752adad5304481ee4cb5a638149f069e396c8",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v244/xeno/rhino-anti-air-passive-atlas-v244.png": {
    "sha256": "329668c215acd85c8149cdcc0fd615acd0af20fed122712afbc219634690a709",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v244/xeno/six-lineage-anti-air-low-atlas-v244.png": {
    "sha256": "20497428c563b50c5dfb4d59575fa81031e24bb015bc7ddd20c270f7b155ab18",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v244/xeno/stalker-heavy-intro-atlas-v244.png": {
    "sha256": "5f541f5d26bebe03d535030099d55817abbf750d8dc099b7a59a85236decb882",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v244';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V244).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV244(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V244, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV244(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V244.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V244).sort(), 'Admitted V244 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V244)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 244, files: Object.keys(XENO_PAINTED_PNGS_V244).length, canonExact: false });
}
