// Regression tests for the browser playthrough of 2026-11-28
// (docs/development/PLAYTHROUGH_V188_20261128.md): each test pins a defect found on the
// real page from a new game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDefaultSave } from '../src/save.js';
import { CAMPAIGNS } from '../src/content.js';
import { deriveStoryCampaignV188, STORY_ACT_ONE_CAMPAIGN_ID_V188 } from '../src/story-campaign-v188.js';

const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const fnBody = name => { const start = app.indexOf(`function ${name}(`); assert.ok(start >= 0, name); return app.slice(start, app.indexOf('\n}\n', start) + 2); };
// The real app.js helper, evaluated with its dependencies.
const resolver = save => new Function('saveSystem', 'CAMPAIGNS', 'storyStateV188', 'deriveStoryCampaignV188',
  `${fnBody('resolveOperationPlanV188')}; return resolveOperationPlanV188;`)({ data: save }, CAMPAIGNS, () => deriveStoryCampaignV188(save), deriveStoryCampaignV188);
const quayDone = save => {
  save.needsPlayerCreationV84 = false;
  if (save.onboardingV84) save.onboardingV84.phase = 'complete';
  save.openingV88 = { ...(save.openingV88 || {}), phase: 'ready' };
  save.portMeridienV90 = { schema: 90, phase: 'complete' };
  return save;
};

// Found after P-3 (« Préparer la suite des opérations »): the Command hero button « CONTINUER /
// DÉPLOYER » launched pair-001-frontier on Acheron instead of Act I. The operation plan, rendered
// during the prologue when the story recommends nothing yet, stored its last-resort fallback (the
// first campaign of an unlocked world) as the planned campaign; that stored plan then outranked the
// story recommendation (QZ-17) for the rest of the game.
test('operation plan: during the prologue the generic fallback is shown but not kept as the plan', () => {
  const save = createDefaultSave();
  assert.equal(save.strategy.plannedCampaignId, null);
  const choice = resolver(save)();
  assert.equal(choice.persist, false);
  assert.equal(choice.campaign.id, CAMPAIGNS.find(entry => save.galaxy.unlockedWorldIds.includes(entry.worldId)).id);
});

test('operation plan: once the quay is done, the plan and the hero button follow Act I', () => {
  const save = quayDone(createDefaultSave());
  const choice = resolver(save)();
  assert.equal(choice.campaign.id, STORY_ACT_ONE_CAMPAIGN_ID_V188);
  assert.equal(choice.persist, true);
});

test('operation plan: the player’s plan and the operation under way still come first', () => {
  const save = quayDone(createDefaultSave());
  save.strategy.plannedCampaignId = 'special-archive-relay';
  assert.equal(resolver(save)().campaign.id, 'special-archive-relay');
  save.strategy.plannedCampaignId = 'no-such-campaign';
  assert.equal(resolver(save)().campaign.id, STORY_ACT_ONE_CAMPAIGN_ID_V188);
});

test('operation plan: the plan renderer and the hero launch share the same choice', () => {
  const render = fnBody('renderOperationPlan'), launch = fnBody('launchCampaign');
  assert.match(render, /resolveOperationPlanV188\(\)/);
  assert.match(render, /if \(planPersistV188\) saveSystem\.data\.strategy\.plannedCampaignId = campaign\.id;/);
  assert.doesNotMatch(render, /\n  saveSystem\.data\.strategy\.plannedCampaignId = campaign\.id;/);
  assert.match(launch, /resolveOperationPlanV188\(\)\.campaign/);
});
