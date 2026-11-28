// Regression tests for the browser playthrough of 2026-11-28
// (docs/development/PLAYTHROUGH_V188_20261128.md): each test pins a defect found on the
// real page from a new game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDefaultSave, beginOperation, resolveOperation } from '../src/save.js';
import { CAMPAIGNS, WORLDS } from '../src/content.js';
import { deriveStoryCampaignV188, storyChapterDoneV188, STORY_ACT_ONE_CAMPAIGN_ID_V188, STORY_RELAY_CAMPAIGN_ID_V188 } from '../src/story-campaign-v188.js';

const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const fnBody = name => { const start = app.indexOf(`function ${name}(`); assert.ok(start >= 0, name); return app.slice(start, app.indexOf('\n}\n', start) + 2); };
// The real app.js helper, evaluated with its dependencies.
const resolver = save => new Function('saveSystem', 'CAMPAIGNS', 'storyStateV188', 'deriveStoryCampaignV188', 'storyChapterDoneV188',
  `${fnBody('resolveOperationPlanV188')}; return resolveOperationPlanV188;`)({ data: save }, CAMPAIGNS, () => deriveStoryCampaignV188(save), deriveStoryCampaignV188, storyChapterDoneV188);
const quayDone = save => {
  save.needsPlayerCreationV84 = false;
  if (save.onboardingV84) save.onboardingV84.phase = 'complete';
  save.openingV88 = { ...(save.openingV88 || {}), phase: 'ready' };
  save.portMeridienV90 = { schema: 90, phase: 'complete', revision: 9, freight: 'medical', x: 2310, y: 532, facing: 1, climbing: false, z: 0,
    civiliansX: [2100, 2155, 2210], following: false, receipt: 'port-meridien:quai-des-vivants:v90' };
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

// Found right after: QZ-17 done, the plan still held QZ-17 and « CONTINUER / DÉPLOYER » relaunched the finished
// chapter while the briefing objective asked for QZ-18. A plan left on a finished main-line chapter now gives way.
test('operation plan: « CONTINUER / DÉPLOYER » skips a finished main-line chapter left in the plan', () => {
  const save = quayDone(createDefaultSave());
  save.strategy.plannedCampaignId = STORY_ACT_ONE_CAMPAIGN_ID_V188;
  const qz17 = CAMPAIGNS.find(entry => entry.id === STORY_ACT_ONE_CAMPAIGN_ID_V188);
  assert.equal(beginOperation(save, qz17, WORLDS.find(world => world.id === qz17.worldId)).ok, true);
  resolveOperation(save, { success: true, kills: 3 });
  assert.equal(storyChapterDoneV188(save, STORY_ACT_ONE_CAMPAIGN_ID_V188), true);
  assert.equal(save.strategy.plannedCampaignId, STORY_ACT_ONE_CAMPAIGN_ID_V188, 'the plan view keeps the finished chapter and its return');
  assert.equal(resolver(save)().campaign.id, STORY_ACT_ONE_CAMPAIGN_ID_V188);
  assert.equal(resolver(save)({ continueStory: true }).campaign.id, STORY_RELAY_CAMPAIGN_ID_V188, 'the hero button goes to QZ-18');
  // A repeatable operation is not a main-line chapter: the hero button keeps the player's plan.
  save.galaxy.completedCampaignIds.push('pair-005-frontier'); save.strategy.plannedCampaignId = 'pair-005-frontier';
  assert.equal(storyChapterDoneV188(save, 'pair-005-frontier'), false);
  assert.equal(resolver(save)({ continueStory: true }).campaign.id, 'pair-005-frontier');
});

test('operation plan: the plan renderer and the hero launch share the same choice', () => {
  const render = fnBody('renderOperationPlan'), launch = fnBody('launchCampaign');
  assert.match(render, /resolveOperationPlanV188\(\)/);
  assert.match(render, /if \(planPersistV188\) saveSystem\.data\.strategy\.plannedCampaignId = campaign\.id;/);
  assert.doesNotMatch(render, /\n  saveSystem\.data\.strategy\.plannedCampaignId = campaign\.id;/);
  assert.match(launch, /resolveOperationPlanV188\(\{ continueStory: true \}\)\.campaign/);
});

// Found in QZ-17 (« Soutes dépressurisées »): crossing the vacuum strip drains the oxygen to 0 and
// records `lastHazard = 'vacuum'`. Oxygen only regenerated while lastHazard was not 'vacuum', and
// nothing cleared it once the marine left the strip: far from the breach the marine kept losing
// 8 HP every 0.72 s until downed, and a checkpoint restart (power node, x 2510) died again the
// same way — a death loop. Oxygen now refills whenever the marine is out of every active vacuum.
test('vacuum: once out of the breach the oxygen refills and the marine stops suffocating (QZ-17)', async () => {
  const { fixture, tick } = await import('./engine-host-v188.mjs');
  const { CAMPAIGNS: list, WORLDS } = await import('../src/content.js');
  const entry = list.find(candidate => candidate.id === 'special-narrative-qz17');
  const world = WORLDS.find(candidate => candidate.id === entry.worldId) || WORLDS[0];
  const { engine } = await fixture({ campaign: entry, options: { world } });
  // The host fixture clears the hazards: the QZ-17 strip seen on the real page (x 1324, y 848, 195 × 20) is restored.
  const vacuum = { id: 'qz17-breach', kind: 'vacuum', x: 1324, y: 848, w: 195, h: 20, active: true };
  engine.hazards = [vacuum];
  engine.enemies = []; engine.hostileProjectiles = [];
  // Inside the strip: oxygen drains.
  Object.assign(engine.player, { x: vacuum.x + vacuum.w / 2 - engine.player.w / 2, y: vacuum.y + vacuum.h - engine.player.h + 10, vx: 0, vy: 0 });
  engine.player.health = 1e6; engine.player.maxHealth = 1e6;
  for (let i = 0; i < 400 && engine.environmentStatus.oxygen > 0; i++) { engine.player.x = vacuum.x + vacuum.w / 2 - engine.player.w / 2; tick(engine, 0.05); }
  assert.equal(engine.environmentStatus.oxygen, 0, 'the breach empties the oxygen');
  assert.equal(engine.environmentStatus.lastHazard, 'vacuum');
  // Out of the strip (power node checkpoint, far to the right): no more suffocation, oxygen refills.
  engine.player.maxHealth = 100; engine.player.health = 55;
  Object.assign(engine.player, { x: vacuum.x + vacuum.w + 900, vx: 0, vy: 0 });
  tick(engine, 4);
  assert.equal(engine.player.health, 55, 'no vacuum damage away from the breach');
  assert.ok(engine.environmentStatus.oxygen > 0, 'oxygen refills away from the breach');
  assert.equal(engine.mission.state, 'active');
});

// Found at the pod after « CONFIRMER LE SAUT » (spec 015): standing at the cryo bay capsule, E lay the
// marine down but no prompt was drawn (« CAISSON PRÊT · SAUT CONFIRMÉ » above the pod, an empty prompt
// line). The hub only draws a station prompt for a contact of priority 100 or more
// (hubInteractionChoiceV188, hub-v52-runtime.js); the voyage contacts (pod, navigation table, mid-route
// search) carried no priority. They now carry the opening contact's priority and their own bounds.
test('voyage contacts: the pod, the navigation table and the wake search draw their prompt', async () => {
  const { withHubVoyageV188, VOYAGE_POD_V188, VOYAGE_NAV_TABLE_V188, VOYAGE_SEARCH_CONTACT_V188 } = await import('../src/hub-voyage-v188.js');
  const v52 = readFileSync(new URL('../src/hub-v52-runtime.js', import.meta.url), 'utf8');
  assert.match(v52, /const strong = Number\(physical\?\.interactionPriority \|\| 0\) >= 100;/, 'the hub prompt rule this test mirrors');
  // The real rule of hub-v52-runtime.js statusPrompt(), with no crew member in reach.
  class Base { statusPrompt() { return 'E — ENTRER DANS SOUTE · LOGISTIQUE'; } nearestInteraction() { return null; } nearestHubNpc() { return null; } currentRoom() { return { id: this.roomId }; }
    hubPrompt() { const physical = this.nearestInteraction(); const strong = Number(physical?.interactionPriority || 0) >= 100; return strong ? `E — ${physical.description}` : this.statusPrompt(); } }
  const Hub = withHubVoyageV188(Base), hub = new Hub();
  Object.assign(hub, { running: true, player: { alive: true, x: 0, w: 44 }, state: { deck: 0 }, roomId: 'cryo-bay' });
  hub.setVoyageStateV188({ podArmed: true, searchActive: true, labels: { table: 'Table de navigation : tracer une route', podArmed: 'S’allonger dans votre caisson d’hypersommeil', search: 'Fouiller la baie' } });
  for (const [spot, text] of [[VOYAGE_POD_V188, /S’allonger dans votre caisson/], [VOYAGE_NAV_TABLE_V188, /Table de navigation/], [VOYAGE_SEARCH_CONTACT_V188, /Fouiller la baie/]]) {
    hub.state.deck = spot.deck; hub.roomId = spot.roomId; hub.player.x = spot.x + spot.w / 2 - 22;
    const contact = hub.nearestInteraction();
    assert.ok(contact.interactionPriority >= 100, `${spot.roomId}: priority station`);
    assert.ok(contact.interactionBounds && contact.interactionBounds.x <= hub.player.x + 22 && contact.interactionBounds.x + contact.interactionBounds.w >= hub.player.x + 22, `${spot.roomId}: bounds around the contact`);
    assert.match(hub.hubPrompt(), text, `${spot.roomId}: prompt drawn`);
    // The prompt line follows E: the annex door next to the stowaway spot no longer takes the line.
    assert.match(hub.statusPrompt(), text, `${spot.roomId}: status prompt`);
  }
});

// Found when rerunning qa-combat-campaign-v188 (squad): the launcher entry « main-act3-convoy » timed out. Its
// fixture leaves the M577 manifest unsigned (only a completed convoy signs it), so launchCampaign opened the manifest
// dialog and returned false; the dev session waited for an insertion that never came. It now signs the default
// manifest with the dialog's own confirm button, as a player would.
test('dev launcher: the Act III convoy entry signs the M577 manifest dialog instead of waiting on it', () => {
  const session = readFileSync(new URL('../devtools/dev-session-v188.js', import.meta.url), 'utf8');
  const ui = readFileSync(new URL('../src/m577-manifest-ui-v188.js', import.meta.url), 'utf8');
  assert.match(ui, /data-m577-confirm/);
  assert.match(session, /document\.querySelector\('dialog\[open\] \[data-m577-confirm\]'\)/);
  assert.match(session, /if \(manifestConfirm\) manifestConfirm\.click\(\);/);
});
