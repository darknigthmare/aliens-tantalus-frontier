/** V188 — owner decision LC-3 (2026-11-28): reviewed campaigns admitted after Fiorina.
 *
 * The historical receipt `FIORINA_HISTORICAL_CAMPAIGNS_V188`
 * (scripts/audit-tantalus-priorities-v188.mjs, unchanged) pins the catalogue
 * at 527 campaigns with `special-alien3-fiorina-161` last. This link does not
 * rewrite it. It reviews, by exact declaration digest and position, each
 * campaign appended after Fiorina, then hands the historical receipt the
 * exact 527-row prefix it was written for, so every earlier verifier keeps
 * applying its own original checks to the same objects.
 *
 * Same discipline as the upstream links: frozen data, exact digests of the
 * canonical JSON declaration, fixed positions, unique identities, no hidden or
 * accessor fields, and the predecessor projection called unmodified. A new
 * campaign needs its own reviewed row here (appended, never reordered).
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { projectFiorinaHistoricalCampaignsV188, FIORINA_HISTORICAL_CAMPAIGNS_V188 } from './audit-tantalus-priorities-v188.mjs';

const sha = text => createHash('sha256').update(text).digest('hex');
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};

/** Canonical JSON of a declaration: plain objects and arrays only, sorted keys, no accessor, hole or hidden field. */
export function canonicalCampaignDeclarationV188(value) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') { assert.ok(Number.isFinite(value), 'Campaign declarations accept only finite JSON numbers'); return value; }
  assert.equal(typeof value, 'object', 'Campaign declarations accept only JSON data');
  if (Array.isArray(value)) {
    assert.equal(Object.getPrototypeOf(value), Array.prototype, 'Campaign declarations require plain arrays');
    assert.deepEqual(Reflect.ownKeys(value), [...Array.from({ length: value.length }, (_, index) => String(index)), 'length'], 'Campaign arrays cannot have holes or extra fields');
    for (let index = 0; index < value.length; index++)
      assert.ok(Object.hasOwn(Object.getOwnPropertyDescriptor(value, index), 'value'), 'Campaign declarations cannot use accessors');
    return Array.from(value, canonicalCampaignDeclarationV188);
  }
  assert.equal(Object.getPrototypeOf(value), Object.prototype, 'Campaign declarations require plain objects');
  assert.equal(Reflect.ownKeys(value).length, Object.keys(value).length, 'Campaign declarations cannot hide fields');
  return Object.fromEntries(Object.keys(value).sort().map(key => {
    assert.ok(Object.hasOwn(Object.getOwnPropertyDescriptor(value, key), 'value'), 'Campaign declarations cannot use accessors');
    return [key, canonicalCampaignDeclarationV188(value[key])];
  }));
}
export const campaignDeclarationDigestV188 = campaign => sha(JSON.stringify(canonicalCampaignDeclarationV188(campaign)));

// BEGIN REVIEWED CAMPAIGNS AFTER FIORINA
export const TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188 = freeze({
  baseline: '52ee2fa112ade2e41c60b1db6e66de903b06ab75',
  predecessor: 'FIORINA_HISTORICAL_CAMPAIGNS_V188',
  anchorCampaignId: 'special-alien3-fiorina-161',
  previousCount: 527,
  successors: [
    { id: 'story-quai-nord', sha256: '73a6d564a5d30a8657ddddadd4ce523f521ab276ac2a18df746f2b425fb3b57a' }
  ]
});
// END REVIEWED CAMPAIGNS AFTER FIORINA

export const TANTALUS_CAMPAIGN_COUNT_V188 = TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188.previousCount + TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188.successors.length;

/** Checks the reviewed rows after Fiorina and returns the exact historical prefix (same objects, frozen). */
export function projectCampaignsAfterFiorinaV188(campaigns) {
  const link = TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188;
  assert.equal(link.previousCount, FIORINA_HISTORICAL_CAMPAIGNS_V188.currentCount, 'The link starts where the Fiorina receipt ends');
  assert.equal(link.anchorCampaignId, FIORINA_HISTORICAL_CAMPAIGNS_V188.campaignId, 'The link is anchored on the reviewed Fiorina campaign');
  assert.ok(Array.isArray(campaigns), 'Campaign projection requires campaign rows');
  assert.equal(campaigns.length, TANTALUS_CAMPAIGN_COUNT_V188, 'Only reviewed campaigns can follow Fiorina');
  assert.equal(campaigns[link.previousCount - 1]?.id, link.anchorCampaignId, 'Fiorina keeps its reviewed position before the successors');
  assert.equal(new Set(campaigns.map(campaign => campaign?.id)).size, campaigns.length, 'Campaign identities must be unique');
  link.successors.forEach((row, index) => {
    const campaign = campaigns[link.previousCount + index];
    assert.equal(campaign?.id, row.id, 'Reviewed successor position: ' + row.id);
    assert.equal(campaignDeclarationDigestV188(campaign), row.sha256, 'Unreviewed campaign declaration: ' + row.id);
  });
  return Object.freeze(campaigns.slice(0, link.previousCount));
}
/** The full chain: reviewed successors, then the unchanged historical Fiorina receipt (526 original rows). */
export const projectTantalusHistoricalCampaignsV188 = campaigns => projectFiorinaHistoricalCampaignsV188(projectCampaignsAfterFiorinaV188(campaigns));
