// Additive successor of the published V156-V159 audit continuation suites
// (scripts/verify-audit-continuation-v156.mjs ... -v159.mjs, byte-identical to
// origin/main). Those suites reviewed the Xeno Trials roster of exactly 189
// fighters through a live import of src/xeno-trials-data-v96.js. The V207-V250
// content port appends 13 recruits (XENO_TRIALS_RECRUITS_V230) to that export,
// so the historical suites run here, unchanged, with that one import resolved
// to the reviewed bytes: the live module with the XENO_TRIALS_V250_PORT tail
// link stripped (exact inverse edits, both digests checked). The V251 tail
// is peeled first; a narrow catalogue-count view removes only the22 new IDs.
// Every other import stays live. The tests below tie the two views together: the live
// roster is the reviewed 189 fighters, unchanged, followed by the 13 recruits.
// Source-only: it never ships in the playable build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { createHash } from 'node:crypto';
import { stripPostPasse12Links20261205 } from './post-passe12-recovery-20261205.mjs';
import { XENO_TRIALS_V250_PORT_SUCCESSORS_20261206 as port } from './audit-dlc-avp-2004-20261125.mjs';
import { readFileSync } from 'node:fs';

const path = 'src/xeno-trials-data-v96.js';
const dataUrl = new URL('../' + path, import.meta.url).href;
const query = '?reviewed-before-xeno-trials-v250-port';
const catalogUrl = new URL('../src/catalog-runtime-v62.js', import.meta.url).href;
const catalogQuery = '?reviewed-catalogue-before-reference-v251';
const referenceUrl = new URL('../src/enemy-reference-variants-v251.js', import.meta.url).href;
const catalogSource = `import assert from 'node:assert/strict';
export * from '${catalogUrl}';
import { CATALOG_COUNTS_V62 as counts, CATALOG_RECORDS_V62 as records } from '${catalogUrl}';
import { ENEMY_REFERENCE_VARIANTS_V251 as additions } from '${referenceUrl}';
const ids=new Set(additions.map(row=>row.id)), added=records.filter(row=>ids.has(row.id));
assert.equal(added.length,22);assert.ok(added.every(row=>row.catalog==='enemies'));
export const CATALOG_COUNTS_V62=Object.freeze({...counts,total:counts.total-added.length,enemies:counts.enemies-added.length});`;
const historical = ['v156', 'v157', 'v158', 'v159']
  .map(lot => new URL(`./verify-audit-continuation-${lot}.mjs`, import.meta.url).href);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const live = readFileSync(new URL('../' + path, import.meta.url));
const receipt = port[path];
const portView = stripPostPasse12Links20261205(path, live, receipt.currentSha256);
assert.equal(sha(portView), receipt.currentSha256, 'Unreviewed V250 roster bytes: ' + path);
const reviewed = stripPostPasse12Links20261205(path, live, receipt.previousSha256);
assert.equal(sha(reviewed), receipt.previousSha256);

const hooks = `
let data;
export function initialize(value) { data = value; }
export async function resolve(specifier, context, next) {
  const result = await next(specifier, context);
  if (result.url === data.dataUrl && data.historical.includes(context.parentURL)) return { ...result, url: data.dataUrl + data.query };
  if (result.url === data.catalogUrl && data.historical.includes(context.parentURL)) return { ...result, url: data.catalogUrl + data.catalogQuery };
  return result;
}
export async function load(url, context, next) {
  if (url === data.dataUrl + data.query) return { format: 'module', source: data.source, shortCircuit: true };
  if (url === data.catalogUrl + data.catalogQuery) return { format: 'module', source: data.catalogSource, shortCircuit: true };
  return next(url, context);
}`;
register('data:text/javascript,' + encodeURIComponent(hooks),
  { data: { dataUrl, query, historical, source: reviewed.toString('utf8'), catalogUrl, catalogQuery, catalogSource } });

const reviewedModule = await import(dataUrl + query);
const liveModule = await import(dataUrl);
const { XENO_TRIALS_RECRUITS_V230 } = await import('../src/xeno-trials-recruits-v230.js');
const { XENO_TRIALS_REFERENCE_VARIANTS_V251 } = await import('../src/enemy-reference-variants-v251.js');

test('the reviewed roster view is the exact pre-port bytes and lists 189 fighters', () => {
  assert.equal(sha(reviewed), '35187237611c078a13f9710c72e8d211fce5db1be63e45d7f4b17f4904f3bb7d');
  assert.equal(reviewedModule.XENO_TRIALS_FIGHTERS_V96.length, 189);
  assert.equal(new Set(reviewedModule.XENO_TRIALS_FIGHTERS_V96.map(f => f.id)).size, 189);
  const progress = JSON.parse(readFileSync(new URL('../docs/forge/xeno-trials/progress-v159.json', import.meta.url)));
  assert.deepEqual(progress.rosterIds, reviewedModule.XENO_TRIALS_FIGHTERS_V96.map(f => f.id));
});

test('the live roster keeps the 189 reviewed fighters unchanged and preserves the 13 V230 recruits and appends the22 V251 references', () => {
  const before = reviewedModule.XENO_TRIALS_FIGHTERS_V96, after = liveModule.XENO_TRIALS_FIGHTERS_V96;
  assert.equal(after.length, 224);
  assert.equal(XENO_TRIALS_RECRUITS_V230.length, 13);
  assert.deepEqual(JSON.parse(JSON.stringify(after.slice(0, 189))), JSON.parse(JSON.stringify(before)));
  assert.deepEqual(after.slice(189,202).map(f => f.id), XENO_TRIALS_RECRUITS_V230.map(f => f.id));
  assert.deepEqual(after.slice(202).map(f => f.id), XENO_TRIALS_REFERENCE_VARIANTS_V251.map(f => f.id));
  for (const f of XENO_TRIALS_RECRUITS_V230) assert.equal(reviewedModule.getXenoTrialsFighterV96(f.id), null, f.id);
});

// The historical suites, byte-identical, with their roster import resolved to the reviewed view.
for (const url of historical) await import(url);
