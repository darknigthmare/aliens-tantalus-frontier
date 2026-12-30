import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_REFERENCE_ASSETS_V251 as sources } from '../src/xeno-reference-assets-v251.js';
import { XENO_REFERENCE_ANIMATION_DATA_V252 as atlases } from '../src/xeno-reference-animation-data-v252.js';

export const PUBLIC_REFERENCE_MOTION_ROOT_V252 = 'assets/openai/sprites/reference-motion-v252';
export const PUBLIC_REFERENCE_MOTION_PATHS_V252 = Object.freeze(sources.map(source => `${PUBLIC_REFERENCE_MOTION_ROOT_V252}/${source.slug}.png`));
export const REFERENCE_PRODUCTION_SOURCE_ONLY_V252 = new Set([
  'scripts/public-xeno-reference-production-v252.mjs',
  'scripts/audit-xeno-reference-production-v252.mjs',
  'scripts/verify-xeno-reference-production-v252.mjs',
  'scripts/verify-xeno-reference-production-provenance-v252.mjs',
  'scripts/verify-xeno-reference-animation-v252.mjs',
  'scripts/verify-xeno-reference-animation-runtime-v252.mjs',
  'scripts/verify-xeno-reference-motion-bounds-v252.mjs',
  'scripts/verify-xeno-operation-camera-v252.mjs',
  'scripts/fixtures/xeno-reference-legacy-v251.json',
  'scripts/verify-xeno-air-combat-v252.mjs',
  'scripts/verify-xeno-reference-escape-v252.mjs',
  'scripts/measure-reference-balance-v252.mjs',
  'scripts/qa-xeno-reference-escape-v252.mjs',
  'scripts/qa-xeno-reference-animation-v252.mjs',
  'scripts/qa-xeno-operation-camera-v252.mjs',
  'docs/forge/xeno-trials/reference-production-v252.json',
  'docs/forge/xeno-trials/reference-escape-v252.json',
  'docs/forge/xeno-trials/reference-balance-v252.json'
]);
const paths = new Set(PUBLIC_REFERENCE_MOTION_PATHS_V252);

export function publicReferenceProductionPathAdmissionV252(path, { directory = false, built = false } = {}) {
  if (typeof path !== 'string') return null;
  if (REFERENCE_PRODUCTION_SOURCE_ONLY_V252.has(path)) return !directory && !built;
  if (path !== PUBLIC_REFERENCE_MOTION_ROOT_V252 && !path.startsWith(PUBLIC_REFERENCE_MOTION_ROOT_V252 + '/')) return null;
  return directory ? path === PUBLIC_REFERENCE_MOTION_ROOT_V252 : paths.has(path);
}

/** Only the complete measured atlas set may enter either public package. */
export async function verifyReferenceProductionAdmissionsV252(root) {
  assert.equal(sources.length, 22);
  assert.equal(atlases.length, 22);
  assert.deepEqual(new Set(atlases.map(row => row.path.slice(1))), paths);
  assert.equal(new Set(atlases.map(row => row.sha256)).size, 22);
  for (const source of sources) {
    const row = atlases.find(row => row.slug === source.slug);
    assert.equal(row.profileId, `pose-v${source.series}-${source.slug}`);
    assert.equal(row.sourcePoseSha256, source.sha256);
    assert.equal(row.sourceFacing, source.sourceFacing);
    assert.equal(row.path, `/${PUBLIC_REFERENCE_MOTION_ROOT_V252}/${source.slug}.png`);
    assert.match(row.sha256, /^[a-f0-9]{64}$/);
    assert.equal(row.frames.length, 4);
    const bytes = await readFile(join(root, row.path.slice(1)));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), row.sha256, row.slug);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [row.sourceWidth, row.sourceHeight]);
    assert.ok(row.sourceWidth > 0 && row.sourceHeight > 0 && row.sourceWidth * row.sourceHeight <= 16777216);
  }
  return { atlases: 22, poses: 88, sourceOnlyFiles: REFERENCE_PRODUCTION_SOURCE_ONLY_V252.size };
}
