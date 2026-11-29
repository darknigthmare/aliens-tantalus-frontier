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
    { id: 'story-quai-nord', sha256: '73a6d564a5d30a8657ddddadd4ce523f521ab276ac2a18df746f2b425fb3b57a' },
    { id: 'story-route-depot', sha256: '00bdb2cbf50f91f91122260f073e23921131ff4481053c96bf5b847ff45a95d4' },
    { id: 'story-moyeu', sha256: 'ae90ed461b1d760ad37e9d6c0fe166605f1ecd6ae648ef3b8b4a80bd0ebf297c' },
    { id: 'story-recuperation', sha256: 'e0800e343ff2132bd1bf5ae286214d8c4d19cecd157f38c5aeab8f1b6f4da314' },
    { id: 'colony-a-ecole', sha256: 'c698a1817987e9f33cde762b49d61a3d3fdf0ccc74e4f1dfe767e7ec51707c25' },
    { id: 'colony-a-pluie', sha256: 'b85d1fe5783b4f1e22786acdd0b20ac5350eaebdf8dad0b865a99959ea44ab02' },
    { id: 'colony-a-registre', sha256: '2c5472b5799d9539396bb6ba8e9911039178fe7a0a8c9fffca341c56eaef4c6d' },
    { id: 'colony-a-ferme', sha256: 'cde1ac717b7a8d4ad889635106e3d77bfdcc4beb3ca6eefd3e83624751497da7' },
    { id: 'station-a-kessler', sha256: '5ba3d83c94623fc3ac70dcfffd5f97c2363098b834306b9328448dc9199c0322' },
    { id: 'station-a-ivarsson', sha256: 'ceddd5161bd0ae0261cb34df155cd20a822d82cb1f7609215748d2b4dccf6090' },
    { id: 'station-a-anneau', sha256: '670b0aab3c318b0a1900c94260aa018445f550d3d6e3d3a42ba2dfd0d57d17e9' },
    { id: 'station-a-sas', sha256: '861789b891dc348aa055c0d8375b79e07bd9a0c32ecedc7fd84fe569d736ae1e' }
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
