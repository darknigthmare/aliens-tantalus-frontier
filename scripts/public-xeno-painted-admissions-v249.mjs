import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V249 } from '../src/xeno-trials-painted-atlas-v249.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V249 = Object.freeze({
  "assets/openai/xeno-trials-v249/humanoid/darwin-cultist-low-passive-atlas-v249.png": {
    "sha256": "f5d2b382cc6c824473455a3e225866207cad0fbae3048e540b75e7d4d9103b14",
    "width": 1263,
    "height": 1245
  },
  "assets/openai/xeno-trials-v249/humanoid/wy-ape-suit-light-guard-atlas-v249.png": {
    "sha256": "fc9aab08974272a2841723d3a9ee9ca77935edd0f2eeb835bf96fdcd361a1457",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v249/retries/grid-low-evade-atlas-v249.png": {
    "sha256": "0a33b1e1d8a3ff023b6520c7ba8cd3469583fa9234dc7606f73bec91c93b1990",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v249/retries/predalien-avpr-low-light-aa-atlas-v249.png": {
    "sha256": "e40bfafffc8c0cde864be5d779ea0850d2fd14d4479efadea5ebc22b9a98c257",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v249/retries/scorched-low-heavy-evade-atlas-v249.png": {
    "sha256": "dfb0f523f78055091e3baea20c1921773d74707d45a0ee475b055f21c11bf10b",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v249/synth/synth-detonator-anti-air-passive-atlas-v249.png": {
    "sha256": "69dc05dde1d11a7c46c75f40c91718a4dfdd8c26dad192aada87c62fa0d20c33",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v249/synth/synth-sniper-low-guard-atlas-v249.png": {
    "sha256": "79840e93011d7af980525e5848a704659787eead937b3e650cee34c5cca65cac",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v249/synth/working-joe-classic-heavy-guard-atlas-v249.png": {
    "sha256": "ef6cf15fc206e5f2c671ea01e4cea8d2a39ed0cf838c3f4d9f83bf7ff7235192",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v249/xeno/crusher-acm-anti-air-evade-atlas-v249.png": {
    "sha256": "fe061cd5356777333159f4e7e266a6d2f2dcdd9196b1a63e490cc0a3808a9612",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v249/xeno/drive-acm-boiler-low-guard-atlas-v249.png": {
    "sha256": "beab77621b3bb5eed890e0b919979647d71d56ee15a522db42c42473f85514eb",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v249/xeno/drive-afe-prowler-low-guard-atlas-v249.png": {
    "sha256": "8e9ef79c326ca87df038128d33f3854bc55f3ac79c390ca2792815057fdf8aef",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v249/xeno/queen-low-evade-atlas-v249.png": {
    "sha256": "aff3300ffc00c0ac6578f5e3be4b7efff6b01b829272179883749bbfa4abcd02",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v249';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V249).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV249(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V249, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV249(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V249.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V249).sort(), 'Admitted V249 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V249)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 249, files: Object.keys(XENO_PAINTED_PNGS_V249).length, canonExact: false });
}
