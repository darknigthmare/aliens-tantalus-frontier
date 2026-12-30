import {reviewedCurrentPostPasse12Bytes20270102} from './post-passe12-recovery-20261205.mjs';
// V188 — owner decision LC-3 (2026-11-28): the reviewed link that admits campaigns after Fiorina
// (scripts/audit-campaigns-after-fiorina-v188.mjs) without rewriting the historical Fiorina receipt.
// Fixtures: the live CAMPAIGNS catalogue and exact historical source witnesses. Injections: mutated copies of the
// catalogue (structuredClone) and a reader that flips one byte of a pinned source.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, CONTENT_TARGETS, validateContent } from '../src/content.js';
import { ADDED_CAMPAIGNS_V188 } from '../src/added-missions-catalog-v188.js';
import { ANNEX_CATALOG_V188 } from '../src/annex-missions-v188.js';
import { WORLD_MISSION_CATALOG_V188 } from '../src/world-missions-v188.js';
import { TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188, TANTALUS_CAMPAIGN_COUNT_V188, projectCampaignsAfterFiorinaV188,
  projectTantalusHistoricalCampaignsV188, campaignDeclarationDigestV188 } from '../scripts/audit-campaigns-after-fiorina-v188.mjs';
import { projectFiorinaHistoricalCampaignsV188, FIORINA_HISTORICAL_CAMPAIGNS_V188, verifyTantalusFiorinaV188 } from '../scripts/audit-tantalus-priorities-v188.mjs';

const read = path => reviewedCurrentPostPasse12Bytes20270102(path, readFileSync(new URL('../' + path, import.meta.url)));

test('link: the catalogue is the 527 historical rows, then exactly the reviewed added missions, in order', () => {
  const link = TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188;
  assert.equal(link.previousCount, FIORINA_HISTORICAL_CAMPAIGNS_V188.currentCount);
  assert.equal(CAMPAIGNS.length, TANTALUS_CAMPAIGN_COUNT_V188);
  assert.equal(CONTENT_TARGETS.campaigns, CAMPAIGNS.length);
  assert.equal(validateContent().ok, true);
  assert.deepEqual(link.successors.map(row => row.id), [...ADDED_CAMPAIGNS_V188, ...ANNEX_CATALOG_V188, ...WORLD_MISSION_CATALOG_V188].map(entry => entry.id));
  assert.ok(link.successors.some(row => row.id === 'story-quai-nord'));
  for (const [index, entry] of [...ADDED_CAMPAIGNS_V188, ...ANNEX_CATALOG_V188, ...WORLD_MISSION_CATALOG_V188].entries()) assert.equal(CAMPAIGNS[527 + index], entry);
  const prefix = projectCampaignsAfterFiorinaV188(CAMPAIGNS);
  assert.equal(prefix.length, 527); assert.ok(Object.isFrozen(prefix));
  assert.ok(prefix.every((campaign, index) => campaign === CAMPAIGNS[index]));
  assert.equal(projectTantalusHistoricalCampaignsV188(CAMPAIGNS).length, 526);
  assert.ok(Object.isFrozen(link) && Object.isFrozen(link.successors) && link.successors.every(Object.isFrozen));
});

test('link: the historical receipt is untouched and still rejects the extended catalogue on its own', () => {
  assert.throws(() => projectFiorinaHistoricalCampaignsV188(CAMPAIGNS), /Fiorina adds exactly one historical campaign/);
  assert.equal(FIORINA_HISTORICAL_CAMPAIGNS_V188.currentCount, 527);
  assert.equal(FIORINA_HISTORICAL_CAMPAIGNS_V188.campaignId, 'special-alien3-fiorina-161');
  // Mutations of the historical rows are still the old receipt's to reject.
  for (const [reason, mutate] of [
    ['changed Fiorina objective', rows => { rows[526].objective += ' unreviewed'; }],
    ['changed historical row', rows => { rows[0].id = rows[1].id; }]
  ]) {
    const rows = structuredClone(CAMPAIGNS); mutate(rows);
    assert.throws(() => projectTantalusHistoricalCampaignsV188(rows), undefined, reason);
  }
});

test('link: rejects unreviewed, reordered, missing, duplicated or deceptive successors', () => {
  for (const [reason, mutate] of [
    ['changed declaration', rows => { rows[527].objective += ' unreviewed'; }],
    ['extra field', rows => { rows[527].unreviewed = true; }],
    ['hidden field', rows => { Object.defineProperty(rows[527], 'hidden', { value: true }); }],
    ['accessor', rows => { const year = rows[527].year; Object.defineProperty(rows[527], 'year', { get: () => year, enumerable: true }); }],
    ['non-JSON value', rows => { rows[527].year = Infinity; }],
    ['unreviewed addition', rows => { rows.push({ ...rows[527], id: 'unreviewed-campaign' }); }],
    ['missing successor', rows => { rows.pop(); }],
    ['duplicate identity', rows => { rows[527] = { ...rows[527], id: rows[0].id }; }],
    ['successor before Fiorina', rows => { [rows[526], rows[527]] = [rows[527], rows[526]]; }],
    ['changed prototype', rows => { Object.setPrototypeOf(rows[527], { unreviewed: true }); }]
  ]) {
    const rows = structuredClone(CAMPAIGNS); mutate(rows);
    assert.throws(() => projectCampaignsAfterFiorinaV188(rows), undefined, reason);
  }
  if (CAMPAIGNS.length > 528) {
    const rows = structuredClone(CAMPAIGNS); [rows[527], rows[528]] = [rows[528], rows[527]];
    assert.throws(() => projectCampaignsAfterFiorinaV188(rows), /Reviewed successor position/);
  }
  assert.equal(campaignDeclarationDigestV188(structuredClone(CAMPAIGNS[527])), TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188.successors[0].sha256);
});

test('link: the byte receipts of the historical chain still reject mutated source bytes', () => {
  assert.equal(verifyTantalusFiorinaV188(read).historicalResultsTransferred, false);
  for (const path of ['src/content.js', 'src/special-operations-v131.js']) {
    const mutated = p => { const bytes = Buffer.from(read(p)); if (p === path) bytes[bytes.length - 1] ^= 1; return bytes; };
    assert.throws(() => verifyTantalusFiorinaV188(mutated), /Unreviewed inherited Fiorina bytes|Broken|digest/, path);
  }
});
