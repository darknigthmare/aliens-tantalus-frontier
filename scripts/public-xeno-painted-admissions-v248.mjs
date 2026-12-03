import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V248 } from '../src/xeno-trials-painted-atlas-v248.js';

// Exact generated source PNGs only. New files, subdirectories and symlinks do
// not inherit admission from this root. Image cells are verified by art tests.
export const XENO_PAINTED_PNGS_V248 = Object.freeze({
  "assets/openai/xeno-trials-v248/humanoid/darwin-era-cultist-light-low-contact-atlas-v248.png": {
    "sha256": "fab09fbc3fec7873cff57890fdeefc94535b2c83ac28f22fcc33f4a192fffe89",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v248/humanoid/wy-commando-heavy-aa-contact-atlas-v248.png": {
    "sha256": "6b34480b4f86df4f53a6be7ad4c1285a3fc8cf709fe6ec8b11df568240ada6e3",
    "width": 1254,
    "height": 1254
  },
  "assets/openai/xeno-trials-v248/retries/crusher-acm-low-triplet-v248.png": {
    "sha256": "0ebd55ae18aaa3dd876bc8269536609df2b503701380828151e15be8556cb647",
    "width": 1024,
    "height": 1536
  },
  "assets/openai/xeno-trials-v248/retries/warrior-low-aa-passive-atlas-v248.png": {
    "sha256": "8304753d9168706ab6e1eb8672bda4bd43f2bae3c937b2c444e94e496d6b5bde",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png": {
    "sha256": "3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v248/synth/synth-enforcer-light-evade-atlas-v248.png": {
    "sha256": "12591e8dd2f0ae186a4b7a5c95005c23bc3aca57f9b56e9e6b48f98119df51e6",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v248/synth/synth-heavy-aa-passive-atlas-v248.png": {
    "sha256": "af762b64d6521f27bc71dc04dcb06820d5bd913d2ad417469e7009b130ea3427",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v248/xeno/big-chap-low-evade-atlas-v248.png": {
    "sha256": "2e54a302f31ab0d317d7009a6c42430f9150749914b847c938272c6864584508",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v248/xeno/blight-heavy-low-contact-atlas-v248.png": {
    "sha256": "86cc05dbc07d60bd533cfdef0de5bd83674243be3dfd7c134437dc4beb98dc54",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v248/xeno/drive-acm-boiler-heavy-evade-atlas-v248.png": {
    "sha256": "99a2f267c5f6532b40a42d52b3b52e37f385fd548308b54f174e9a518805c692",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v248/xeno/drive-afe-prowler-heavy-evade-atlas-v248.png": {
    "sha256": "93f6b907ddb6a4f2a57c38504010e7b9ce3c51018c39578e020e199d3c368f20",
    "width": 1536,
    "height": 1024
  },
  "assets/openai/xeno-trials-v248/xeno/gorilla-anti-air-passive-atlas-v248.png": {
    "sha256": "549a0c9fe9571b21b5c0a8a1b1fab484abef0870df304c21bdb22fbbb5f505bf",
    "width": 1536,
    "height": 1024
  }
});
const rootDirectory = 'assets/openai/xeno-trials-v248';
const directories = new Set([rootDirectory, ...Object.keys(XENO_PAINTED_PNGS_V248).map(path => path.slice(0, path.lastIndexOf('/')))]);
export function publicXenoPaintedAdmissionV248(path, { directory = false } = {}) {
  if (path === rootDirectory || path.startsWith(rootDirectory + '/'))
    return directory ? directories.has(path) : Object.hasOwn(XENO_PAINTED_PNGS_V248, path);
  return null;
}
export async function verifyXenoPaintedAdmissionsV248(root) {
  assert.deepEqual([...new Set(XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V248.map(frame => frame.path.slice(1)))].sort(), Object.keys(XENO_PAINTED_PNGS_V248).sort(), 'Admitted V248 PNGs must equal the actual painted registry');
  for (const [path, receipt] of Object.entries(XENO_PAINTED_PNGS_V248)) {
    const absolute = join(root, path), stat = await lstat(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink(), 'Painted source must be a regular file: ' + path);
    const bytes = await readFile(absolute);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid painted PNG: ' + path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), receipt.sha256, 'Unreviewed painted source: ' + path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [receipt.width, receipt.height], 'Painted dimensions: ' + path);
  }
  return Object.freeze({ revision: 248, files: Object.keys(XENO_PAINTED_PNGS_V248).length, canonExact: false });
}
