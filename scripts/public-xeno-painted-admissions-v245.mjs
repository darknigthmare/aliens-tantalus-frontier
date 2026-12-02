import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V245 } from '../src/xeno-trials-painted-atlas-v245.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V245 = Object.freeze({
  "assets/openai/xeno-trials-v245/humanoid/engineer-biosuit-anti-air-low-recovery-atlas-v245.png": {
    "sha256": "84665858e5a1a7eeafe8dadb0e09cd2b8cfbf03e191503295e31c70c19aed538",
    "width": 1263,
    "height": 1245
  },
  "assets/openai/xeno-trials-v245/humanoid/guardian-light-low-contact-atlas-v245.png": {
    "sha256": "0d89f3885846014fa2bf9d6f67d21e922faeff081148d9c4d77401ad23d9770d",
    "width": 1300,
    "height": 1210
  },
  "assets/openai/xeno-trials-v245/retries/gorilla-presentations-guard-v245.png": {
    "sha256": "76673948b3f069b13a49c28aae80caa502d20a5a06e2a766e4db0dd88dbfda37",
    "width": 2172,
    "height": 724
  },
  "assets/openai/xeno-trials-v245/retries/predalien-avpr-heavy-low-atlas-v245.png": {
    "sha256": "3a581ebba712eb476b435a4e4a312aadf66e4ad4fdb0a6748e6080376f469ee8",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v245/retries/scorched-anti-air-low-atlas-v245.png": {
    "sha256": "f2cb59dafdfd7701257e24311887fb202082a78d5436afb7fc33aef509ec29ae",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v245/synth/synth-containment-heavy-low-recovery.png": {
    "sha256": "ae912c848b089360464ba300e92c7af1da5778c9c2a4321a8a24b03033ff1689",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v245/synth/synth-incinerator-anti-air-low-windup.png": {
    "sha256": "a292102cd9a86e6fb19ca2e25a642d1de5a36139880942a38ab477c4cd305d0d",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v245/synth/working-joe-standard-anti-air-low-windup.png": {
    "sha256": "655cd42b1c1774c02b45f2cb9321619185ab2c240bacd8e4c5d446942deb590e",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v245/xeno/boiler-low-passive-atlas-v245.png": {
    "sha256": "c91a192b5443a63b7227bee8da9f70b2dc86c4edf99fcf28b0af6a7e3e2f079e",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v245/xeno/razor-claws-anti-air-low-atlas-v245.png": {
    "sha256": "b9b98e3b555f95a11b50375bfcaf99cc3bf881d400c2ac21a1156d842aa00a86",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v245/xeno/royal-guard-anti-air-low-atlas-v245.png": {
    "sha256": "71814d2d187a1571d74719a63819e5af37c3c440dda1d49e3a92e94d9bacf3c6",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v245/xeno/six-heavy-low-windup-atlas-v245.png": {
    "sha256": "71275f3ff1af20929984bd8526b956dcac6318fc921e53033e814c76572314ff",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v245/xeno/stalker-anti-air-victory-atlas-v245.png": {
    "sha256": "97d83dfb48575b51fd0795b0a95ee9579213ade1a0df06e4fc5b5ff0ff27892b",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v245';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V245).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV245(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V245, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV245(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V245.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V245).sort(), 'Admitted V245 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V245)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 245, files: Object.keys(XENO_PAINTED_PNGS_V245).length, canonExact: false });
}
