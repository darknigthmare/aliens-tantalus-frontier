import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V250 } from '../src/xeno-trials-painted-atlas-v250.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V250 = Object.freeze({
  "assets/openai/xeno-trials-v250/humanoid/drive-engineer-chair-suit-low-evade-atlas-v250.png": {
    "sha256": "99eb7707a2d566318d64a2a090a77d269385d97b066e73037cff806de16dd8a6",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/humanoid/engineer-armorsuit-heavy-guard-atlas-v250.png": {
    "sha256": "a337991bc74adbafa07d62eb20fc44692bec883174c706c8fa8989656f8fc74d",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/humanoid/engineer-battlesuit-heavy-guard-atlas-v250.png": {
    "sha256": "6545cc01ea7ffa0375a1042fa675c2046ff5dde9324628a0692becc1f6b278d4",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/humanoid/engineer-respirator-low-guard-atlas-v250.png": {
    "sha256": "e9c3a77d29af8978a3caaee2a9ad329bb35afc43eaa28663ccd3cb9587efd605",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/retries/big-chap-anti-air-low-atlas-v250.png": {
    "sha256": "4203c7c59bfc0e31da41ee58b2d933628e43859b068726175ec5485a0fe0c74d",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/retries/deacon-low-evade-atlas-v250.png": {
    "sha256": "c356a5ff5f13ffe99bb4c97ebe17976643d884f855d785451bd157657fdba4e2",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/synth/combat-synthetic-avp2-heavy-guard-atlas-v250.png": {
    "sha256": "ac2fb7548e0e173a9dbefe23ff384e749d23fb7b7b5bfba53d25b19777ff7ca2",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/synth/david-pack270926-light-guard-atlas-v250.png": {
    "sha256": "1d9ef6cd7a2eda3004c4a52e700387d8bc91b3edfa5518c3f47ad67428f49ee8",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/synth/hazard-joe-low-guard-atlas-v250.png": {
    "sha256": "0f84f0f9fb01912441496276600f8750f1c6cac4513c3abd40946c0502d213ef",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/synth/synth-warden-anti-air-low-atlas-v250.png": {
    "sha256": "98d8dbf7e002bdc9a78b5f5fe6002ab46db54c180eae2f9b0c887b18dad19ced",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/xeno/drive-acm-crusher-low-evade-atlas-v250.png": {
    "sha256": "5efe74a74600e0f4cc6e671ff9e6de1f381d7292b8894fa13d460899b9578234",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/xeno/mantis-low-guard-atlas-v250.png": {
    "sha256": "049e5997e87f53cee591bf798338edd3dcdfc902f20be117722b9c69827d3d38",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/xeno/panther-low-guard-atlas-v250.png": {
    "sha256": "3dad04445f4283ae9d62879391287279ba048ff6f32fda44db55cd0970474276",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v250/xeno/xenoborg-anti-air-guard-atlas-v250.png": {
    "sha256": "db517e5019a9108900c8104a597c2b876b1b81e3feb581646ee1b8a0abe449b8",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v250';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V250).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV250(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V250, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV250(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V250.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V250).sort(), 'Admitted V250 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V250)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 250, files: Object.keys(XENO_PAINTED_PNGS_V250).length, canonExact: false });
}
