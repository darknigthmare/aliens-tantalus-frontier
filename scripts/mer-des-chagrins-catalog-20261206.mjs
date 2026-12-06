/** Expeditions catalogue (dlc/index.html) after the owner decision of 2026-12-06 (RM-5-b: the page speaks in
 * the universe's voice, FR/EN, fan-work notice moved to the credits). Additive successor of
 * MER_CATALOG_20261125 in scripts/mer-des-chagrins-admission-20261125.mjs, which is published on main and keeps
 * its bytes. Callers pass `catalog: MER_CATALOG_20261206` to the Mer functions instead of the default.
 */
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { MER_CATALOG_20261125, verifyMerDesChagrinsImport20261125 } from './mer-des-chagrins-admission-20261125.mjs';

export const MER_CATALOG_SUCCESSORS_20261206 = Object.freeze({
  'dlc/index.html': Object.freeze({
    previousSha256: 'c45eb662f43c4af95e0a3e274ab38d43bb0946f81debe3747ed7c731b998f262',
    currentSha256: 'bf93468895f8a25978ad82e9908dc393ec026610a273b5752394875fb3349b8c',
  }),
});
export const MER_CATALOG_20261206 = Object.freeze({
  path: 'dlc/index.html', sizeBytes: 9018, sha256: MER_CATALOG_SUCCESSORS_20261206['dlc/index.html'].currentSha256,
});
assert.equal(MER_CATALOG_20261206.path, MER_CATALOG_20261125.path);
assert.equal(MER_CATALOG_SUCCESSORS_20261206[MER_CATALOG_20261125.path].previousSha256, MER_CATALOG_20261125.sha256,
  'The 2026-12-06 catalogue must succeed the published 2026-11-25 pin.');

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(JSON.stringify(await verifyMerDesChagrinsImport20261125(process.cwd(), {
    built: process.argv.includes('--built'), catalog: MER_CATALOG_20261206,
  }), null, 2));
}
