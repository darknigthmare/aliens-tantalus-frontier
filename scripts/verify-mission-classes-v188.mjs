// V188 — owner decision A of 2026-11-28: mission classes (Archive MIRE / annexes) and the
// archive reward (src/mission-classes-v188.js; table docs/development/MISSION_CLASSES_V188.md).
// Fixtures: the live CAMPAIGNS and WORLDS catalogues; constructed saves (createDefaultSave, migrateSave).
// Injections: none (pure rules); the app wiring is checked on its source text.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, WORLDS } from '../src/content.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { classifyMissionV188, missionClassCountsV188, campaignMatchesFilterV188, MIRE_FAITHFUL_CAMPAIGNS_V188, MIRE_ARCHIVE_REWARD_V188,
  applyMireArchiveRewardV188, mireArchiveRewardedV188, mireArchiveIsolatedV188, normalizeMireArchivesV188, missionClassLabelV188,
  mireArchivePlanNoticeV188, mireArchiveRewardTextV188 } from '../src/mission-classes-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('classes: every campaign gets exactly one class; the faithful archives are Fiorina, Nostromo and the six chapters of Hadley’s Hope', () => {
  const counts = missionClassCountsV188(CAMPAIGNS, WORLDS);
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), CAMPAIGNS.length);
  assert.equal(counts['mire-faithful'], 8);
  assert.deepEqual(CAMPAIGNS.filter(c => classifyMissionV188(c, WORLDS).classId === 'mire-faithful').map(c => c.id).sort(), Object.keys(MIRE_FAITHFUL_CAMPAIGNS_V188).sort());
  // The 206 generated MIRE reconstructions (original cast: the player's squad) become annexes; ids and modes are kept.
  const generated = CAMPAIGNS.filter(c => c.mode === 'MIRE');
  assert.equal(generated.length, 206);
  assert.ok(generated.every(c => classifyMissionV188(c, WORLDS).classId === 'annex-archive' && /^pair-\d{3}-mire$/.test(c.id)));
  // Alien Resurrection (2381) echoes and the two franchise worlds whose work is after 2204 are prequels.
  for (const c of CAMPAIGNS.filter(entry => classifyMissionV188(entry, WORLDS).classId === 'annex-prequel'))
    assert.ok(c.source === 'Alien Resurrection' || ['world-20-lv-1201', 'world-14-usm-auriga', 'world-52-lv-1201-drift', 'world-46-usm-auriga-colony'].includes(c.worldId), c.id);
  // Project missions stay campaign missions (main story, colony, station, Queens, Arbiter).
  for (const id of ['colony-c1', 'special-narrative-qz17', 'special-archive-relay', 'act5-port-walls'])
    assert.equal(classifyMissionV188(CAMPAIGNS.find(c => c.id === id), WORLDS).classId, 'campaign', id);
  assert.equal(classifyMissionV188('special-alien3-fiorina-161').classId, 'mire-faithful');
  assert.equal(missionClassLabelV188('annex-archive', 'en'), 'SIDE MISSION · ORIGINAL ARCHIVE');
});

test('classes: the operations filter keeps its values; MIRE = faithful archives, class:annex = annexes', () => {
  const by = filter => CAMPAIGNS.filter(c => campaignMatchesFilterV188(c, filter, WORLDS));
  assert.equal(by('all').length, CAMPAIGNS.length);
  assert.deepEqual(by('MIRE').map(c => c.id).sort(), Object.keys(MIRE_FAITHFUL_CAMPAIGNS_V188).sort());
  const annex = by('class:annex');
  assert.equal(annex.length, CAMPAIGNS.filter(c => classifyMissionV188(c, WORLDS).classId.startsWith('annex-')).length);
  assert.deepEqual(by('FRONTIER').map(c => c.id), CAMPAIGNS.filter(c => c.mode === 'FRONTIER').map(c => c.id));
});

test('reward: paid once on the first success of a faithful archive, nothing for annexes, failures or replays', () => {
  const save = createDefaultSave();
  const before = { ...save.galaxy.resources };
  assert.equal(applyMireArchiveRewardV188(save, { success: false, campaignId: 'special-alien3-fiorina-161' }), null);
  assert.equal(applyMireArchiveRewardV188(save, { success: true, campaignId: 'pair-001-mire' }), null, 'an annex has no archive reward');
  const paid = applyMireArchiveRewardV188(save, { success: true, campaignId: 'special-alien3-fiorina-161' });
  assert.deepEqual({ ...paid }, { campaignId: 'special-alien3-fiorina-161', ...MIRE_ARCHIVE_REWARD_V188 });
  assert.equal(save.galaxy.resources.credits, before.credits + MIRE_ARCHIVE_REWARD_V188.credits);
  assert.equal(save.galaxy.resources.research, before.research + MIRE_ARCHIVE_REWARD_V188.research);
  assert.equal(applyMireArchiveRewardV188(save, { success: true, campaignId: 'special-alien3-fiorina-161' }), null, 'once');
  assert.equal(save.galaxy.resources.credits, before.credits + MIRE_ARCHIVE_REWARD_V188.credits);
  // Only the reward travels: the record holds two numbers, no other archive state.
  assert.deepEqual(Object.keys(save.storyCampaignV188.mireArchivesV188['special-alien3-fiorina-161']).sort(), ['credits', 'research']);
  assert.match(mireArchiveRewardTextV188(paid, 'fr'), /Fiorina 161/);
  assert.match(mireArchivePlanNoticeV188(save, 'special-alien3-fiorina-161', 'en'), /already filed/);
  assert.match(mireArchivePlanNoticeV188(createDefaultSave(), 'special-nostromo-v131', 'fr'), /Première réussite : \+300 crédits/);
  assert.equal(mireArchivePlanNoticeV188(save, 'pair-001-mire'), '');
  assert.equal(mireArchiveIsolatedV188('special-nostromo-v131'), true);
  assert.equal(mireArchiveIsolatedV188('pair-001-mire'), false);
});

test('saves: the record is additive, survives migration, and older saves are unchanged', () => {
  const old = createDefaultSave();
  assert.equal(old.storyCampaignV188.mireArchivesV188, undefined);
  assert.equal(migrateSave(JSON.parse(JSON.stringify(old))).storyCampaignV188.mireArchivesV188, undefined);
  const save = createDefaultSave();
  applyMireArchiveRewardV188(save, { success: true, campaignId: 'special-nostromo-v131' });
  const migrated = migrateSave(JSON.parse(JSON.stringify(save)));
  assert.equal(mireArchiveRewardedV188(migrated, 'special-nostromo-v131'), true);
  assert.equal(mireArchiveRewardedV188(migrated, 'special-alien3-fiorina-161'), false);
  assert.equal(normalizeMireArchivesV188({ 'not-an-archive': { credits: 1, research: 1 } }), null);
  assert.equal(normalizeMireArchivesV188([]), null);
});

test('app: faithful archives skip the world, colony and crew-quest consequences; the filter and labels are wired', () => {
  const app = read('src/app.js');
  assert.match(app, /if \(campaign && world && !mireIsolatedV188\) applyCampaignConsequence\(/);
  assert.match(app, /const colonyChangeV188 = mireIsolatedV188 \? null : applyColonyOperationResultV188\(/);
  assert.match(app, /const questChangeV188 = mireIsolatedV188 \? \[\] : applyCrewQuestOperationResultV188\(/);
  assert.match(app, /applyMireArchiveRewardV188\(candidate, \{ success: resolvedSuccess, campaignId: operation\.campaignId \}\)/);
  assert.match(app, /campaignMatchesFilterV188\(campaign, mode, WORLDS\)/);
  assert.match(app, /data-mission-class-v188=/);
  // The archive's own operation path is untouched (resume and the native Fiorina receipt).
  assert.match(app, /const outcome = resolveOperation\(candidate, \{/);
});
