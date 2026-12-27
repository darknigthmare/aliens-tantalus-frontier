import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_REFERENCE_ASSETS_V251 } from '../src/xeno-reference-assets-v251.js';

export const PUBLIC_XENO_REFERENCE_ROOT_V251 = 'assets/openai/sprites/reference-variants-v251';
export const PUBLIC_XENO_REFERENCE_PATHS_V251 = Object.freeze(XENO_REFERENCE_ASSETS_V251.map(asset => asset.path.slice(1)));
export const XENO_REFERENCE_SOURCE_ONLY_V251 = new Set([
  'scripts/public-xeno-reference-admissions-v251.mjs',
  'scripts/audit-xeno-reference-port-v251.mjs',
  'scripts/verify-xeno-reference-variants-v251.mjs',
  'scripts/verify-xeno-reference-compatibility-v251.mjs',
  'scripts/verify-xeno-reference-port-provenance-v251.mjs',
  'scripts/verify-xeno-flight-v251.mjs',
  'scripts/verify-xeno-flight-assists-v251.mjs',
  'scripts/verify-xeno-flight-stage-links-v251.mjs',
  'scripts/verify-bioforge-mobile-view-v251.mjs',
  'scripts/qa-bioforge-mobile-view-v251.mjs',
  'scripts/qa-xeno-reference-port-v251.mjs',
  'docs/forge/xeno-trials/reference-variants-v251.json'
]);
const files = new Set(PUBLIC_XENO_REFERENCE_PATHS_V251);

/** A bounded new asset family: an unknown sibling never inherits admission. */
export function publicXenoReferencePathAdmissionV251(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string') return null;
  if (XENO_REFERENCE_SOURCE_ONLY_V251.has(path)) return !directory && !built;
  if (path !== PUBLIC_XENO_REFERENCE_ROOT_V251 && !path.startsWith(PUBLIC_XENO_REFERENCE_ROOT_V251 + '/')) return null;
  return directory ? path === PUBLIC_XENO_REFERENCE_ROOT_V251 : files.has(path);
}

export async function verifyXenoReferenceAdmissionsV251(root) {
  assert.equal(XENO_REFERENCE_ASSETS_V251.length, 22);
  assert.equal(files.size, 22);
  const hashes = new Set();
  for (const asset of XENO_REFERENCE_ASSETS_V251) {
    assert.ok([194, 195].includes(asset.series));
    assert.equal(asset.path, `/${PUBLIC_XENO_REFERENCE_ROOT_V251}/${asset.slug}.png`);
    assert.match(asset.slug, /^[a-z0-9-]+$/);
    assert.match(asset.sha256, /^[a-f0-9]{64}$/);
    const bytes = await readFile(join(root, asset.path.slice(1)));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, asset.slug);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [asset.sourceWidth, asset.sourceHeight]);
    assert.ok(asset.sourceWidth > 0 && asset.sourceHeight > 0 && asset.sourceWidth * asset.sourceHeight <= 16777216);
    hashes.add(asset.sha256);
  }
  assert.equal(hashes.size, 22, 'Every supplied identity owns distinct native artwork.');
  return { runtimeSprites: 22, sourceOnlyFiles: XENO_REFERENCE_SOURCE_ONLY_V251.size };
}
