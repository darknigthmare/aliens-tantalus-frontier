// V188 spec 016 — every mission of the annex campaigns 2-5 played from arrival to extraction in the production engine
// (real templates, real spawns, real interactions). Injections declared: positions of the marine, contacts removed or
// boss health emptied by the test (`clear`), and no picture beyond the shipped bitmaps' dimensions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tick } from './engine-host-v188.mjs';
import { annexRun, playMission, playStep } from './annex-play-v188.mjs';
import { CAMPAIGNS, WORLDS, ENEMIES, validateContent } from '../src/content.js';
import { ANNEX_CAMPAIGNS_V188, ANNEX_MISSIONS_V188, ANNEX_RULES_V188, annexTriageQueueV188, annexTriageRecordV188, stepAnnexExposureV188 } from '../src/annex-missions-v188.js';

const world = id => WORLDS.find(entry => entry.id === id);

test('the catalogue: 94 missions appended together, bilingual, on known worlds, with valid templates and creatures', () => {
  assert.deepEqual(validateContent().failures, []);
  assert.deepEqual(CAMPAIGNS.filter(entry => entry.annexCampaignV188).map(entry => entry.id), ANNEX_MISSIONS_V188.map(entry => entry.id));
  const enemies = new Set(ENEMIES.map(entry => entry.id)), walk = (value, path) => {
    if (typeof value !== 'object' || !value) return;
    if ('fr' in value && 'en' in value) { assert.ok(path.endsWith('.label') || path.endsWith('.message') || (value.fr && value.en), path); assert.equal(Boolean(value.fr), Boolean(value.en), path); assert.notEqual(value.fr.includes('|'), true, path); }
    for (const [key, item] of Object.entries(value)) if (typeof item !== 'function') walk(item, `${path}.${key}`);
  };
  for (const campaign of ANNEX_CAMPAIGNS_V188) walk(campaign, campaign.id);
  for (const mission of ANNEX_MISSIONS_V188) {
    assert.ok(world(mission.worldId), mission.id);
    for (const id of [...mission.roster, ...mission.phases.flatMap(phase => phase.steps.map(step => step.enemyId).filter(Boolean))]) assert.ok(enemies.has(id), `${mission.id}: ${id}`);
    const keys = mission.phases.flatMap(phase => phase.steps.map(step => step.key)); assert.equal(new Set(keys).size, keys.length, `${mission.id}: unique step keys`);
    assert.equal(mission.phases.at(-1).steps.length, 0, `${mission.id}: ends with the way back`);
  }
});

// `ATF_ANNEX_SHARD=1/4` plays one part of the list (the parts are independent and can run side by side).
const [shard, shards] = (process.env.ATF_ANNEX_SHARD || '1/1').split('/').map(Number);
for (const [index, mission] of ANNEX_MISSIONS_V188.entries()) if (index % shards === shard - 1) test(`${mission.id} is playable from arrival to extraction`, async () => {
  const run = await annexRun(mission.id); run.option = 0;
  const result = playMission(run); assert.equal(result.finished, true); assert.equal(result.campaignId, mission.id);
});
