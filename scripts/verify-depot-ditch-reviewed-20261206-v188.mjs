// Additive successor of two published suites, for the owner decision of 2026-12-06 (review E, Q-IF-4-d): on
// « La route du dépôt » only the playable ditch remains; the held (E) crossing that teleported to the exit is gone.
//
// scripts/verify-added-missions-v188.mjs and scripts/verify-review-decisions-c-20261206-v188.mjs (byte-identical to
// their published versions) reach the ditch through that held crossing (`hold(.56, 3)`). They run here, unchanged,
// with one module resolved to its reviewed bytes: src/added-missions-v188.js as published, i.e. the live module with
// the Q-IF-4-d edit inverted (exact inverse edit, both digests checked). The runtime layer stays live: it still knows
// how to hold a timed choice, and offers a choice only when its step declares a duration, which the live route no
// longer does. The live behaviour (no held crossing; `approach = drain` only by walking the trench) is checked by
// scripts/verify-review-decisions-e-20261206-v188.mjs and scripts/verify-review-decisions-d-20261206-v188.mjs.
// Same module-hook pattern as scripts/verify-audit-continuation-roster-v250.mjs. Source-only: it never ships.
//
//   node --test scripts/verify-depot-ditch-reviewed-20261206-v188.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const path = 'src/added-missions-v188.js';
const dataUrl = new URL('../' + path, import.meta.url).href;
const query = '?reviewed-before-q-if-4-d';
const historical = ['./verify-added-missions-v188.mjs', './verify-review-decisions-c-20261206-v188.mjs']
  .map(file => new URL(file, import.meta.url).href);
const sha = text => createHash('sha256').update(text).digest('hex');

/** The Q-IF-4-d edit, as [reviewed, live] pairs; the live bytes and the reviewed bytes are both pinned. */
export const DEPOT_DITCH_EDIT_20261206 = Object.freeze({
  path,
  liveSha256: '3d733a206e0c8af3137a067e651317fc53431e6221ac2e6c8048a9455ddfcad8',
  reviewedSha256: '461c9ca6680437009ce93a4e0222b972c03aebb7f264c6c554957408917b55c9',
  pairs: Object.freeze([[
    "        step('choice', 'approach', .56, t('E (MAINTENIR)  PASSER PAR LE FOSSÉ DE DRAINAGE', 'E (HOLD)  TAKE THE DRAINAGE DITCH'), t('Le fossé passe sous la patrouille.', 'The ditch runs under the patrol.'),\n" +
    "          { seconds: 3, beyond: .62, exitAt: .8, patrol: 3, values: Object.freeze({ hold: 'drain', beyond: 'fence' }) })]),",
    "        // Q-IF-4-d (owner decision 2026-12-06): no held crossing; the drain value comes only from the playable trench.\n" +
    "        step('choice', 'approach', .56, t('DESCENDRE DANS LE FOSSÉ DE DRAINAGE', 'GO DOWN INTO THE DRAINAGE DITCH'), t('Le fossé passe sous la patrouille.', 'The ditch runs under the patrol.'),\n" +
    "          { beyond: .62, exitAt: .8, patrol: 3, values: Object.freeze({ hold: 'drain', beyond: 'fence' }) })]),"]])
});

/** Live bytes → reviewed bytes, each digest checked; throws on any unreviewed change. */
export function reviewedDepotMissionsSource20261206(live) {
  assert.equal(sha(live), DEPOT_DITCH_EDIT_20261206.liveSha256, 'Unreviewed live bytes: ' + path);
  let text = live;
  for (const [reviewed, current] of DEPOT_DITCH_EDIT_20261206.pairs) {
    assert.equal(text.split(current).length, 2, 'the Q-IF-4-d edit occurs once');
    text = text.replace(current, () => reviewed);
  }
  assert.equal(sha(text), DEPOT_DITCH_EDIT_20261206.reviewedSha256, 'the reviewed view is the published bytes');
  return text;
}

const live = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const reviewed = reviewedDepotMissionsSource20261206(live);

// Every resolution of the module in this process (the historical suites and the engine layers they load) gets the
// reviewed view; this file imports nothing that reaches it before the hook is registered.
const hooks = `
let data;
export function initialize(value) { data = value; }
export async function resolve(specifier, context, next) {
  const result = await next(specifier, context);
  if (result.url === data.dataUrl) return { ...result, url: data.dataUrl + data.query };
  return result;
}
export async function load(url, context, next) {
  if (url === data.dataUrl + data.query) return { format: 'module', source: data.source, shortCircuit: true };
  return next(url, context);
}`;
register('data:text/javascript,' + encodeURIComponent(hooks), { data: { dataUrl, query, source: reviewed } });

test('Q-IF-4-d: the reviewed view is the published bytes; the live module differs only by the removed held crossing', async () => {
  assert.equal(sha(reviewed), DEPOT_DITCH_EDIT_20261206.reviewedSha256);
  assert.match(reviewed, /E \(MAINTENIR\) {2}PASSER PAR LE FOSSÉ DE DRAINAGE/);
  assert.doesNotMatch(live, /PASSER PAR LE FOSSÉ|seconds: 3, beyond/);
  const { ADDED_MISSION_SPECS_V188 } = await import(dataUrl);
  const approach = ADDED_MISSION_SPECS_V188['story-route-depot'].phases.flatMap(phase => phase.steps).find(step => step.key === 'approach');
  assert.equal(approach.seconds, 3, 'the historical suites see the reviewed held crossing');
});

// The historical suites, byte-identical, with that one module resolved to the reviewed view.
for (const url of historical) await import(url);
