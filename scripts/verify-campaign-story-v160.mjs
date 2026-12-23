import { playerBriefV188 } from '../src/player-briefs-v188.js';
import { playerEquipmentNameV188 } from '../src/equipment-names-fr-v188.js';
import { colonyPreparationCrewV188 } from '../src/colony-mission-levels-v188.js';
import { missionLoadoutVerdictV188 } from '../src/mission-register-v188.js';
// V188 owner decision A: the operation plan names what a faithful MIRE archive brings back (renderOperationPlan).
import { mireArchivePlanNoticeV188, missionClassLabelV188, campaignMatchesFilterV188, classifyMissionV188 } from '../src/mission-classes-v188.js';
import test from 'node:test';
import { deriveStoryCampaignV188, markStoryDebriefSeenV188, markStoryCinematicSeenV188,
  normalizeStoryCampaignV188, interludeDueV188, STORY_RELAY_CAMPAIGN_ID_V188 } from '../src/story-campaign-v188.js';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { createContext, runInContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GameEngine } from '../src/game-production-runtime.js';
import { CAMPAIGNS, WORLDS, WEAPONS, ENEMIES, LEVEL_SEEDS } from '../src/content.js';
import { SaveSystem, createDefaultSave, beginOperation, resolveOperation, recordOperationResumeState, migrateSave } from '../src/save.js';
import { ARCHIVE_RELAY_CAMPAIGN_V122 as campaign, ARCHIVE_RELAY_DOCUMENT_IDS_V122, normalizeArchiveRelayArchiveV122 } from '../src/archive-relay-state-v122.js';
import { buildArchiveRelayLevelV122, ARCHIVE_RELAY_PROPS_V122 } from '../src/archive-relay-runtime-v122.js';
import { createMissionInsertionV62, applyMissionInsertionActionV62, getMissionInsertionReadReceiptV62,
  pauseMissionInsertionV62, resumeMissionInsertionV62 } from '../src/mission-insertion-v62.js';
import { getMissionInsertionUiModelV62, MissionInsertionUiV62 } from '../src/mission-insertion-ui-v62.js';
import { campaignInsertionStoryV160, chooseCampaignStoryProtocolV160, campaignStoryProtocolV160,
  applyCampaignStoryReturnV160, campaignStoryReturnV160, preserveCampaignStoryReturnV160, recordCampaignStoryReviewV160 } from '../src/campaign-story-v160.js';
import { applyCampaignConsequence } from '../src/campaign-consequences.js';
import { mountCampaignDebriefV160 } from '../src/campaign-story-ui-v160.js';
import { mountCampaignDebriefV161 } from '../src/campaign-convoy-story-ui-v161.js';
import { preserveConvoyReturnHistoryV162 } from '../src/campaign-convoy-history-v162.js';
import { mountConvoyReturnHistoryV162 } from '../src/campaign-convoy-history-ui-v162.js';
import { preserveLetheContinuityV163, recordLetheContinuityReviewV163 } from '../src/campaign-lethe-continuity-v163.js';
import { mountLetheContinuityV163 } from '../src/campaign-lethe-continuity-ui-v163.js';
import { getArbiterMissionV190 } from '../src/xeno-arbiter-campaign-v190.js';
import { mountArbiterDossierV190 } from '../src/xeno-arbiter-ui-v190.js';
import { FIORINA_CUTS_V114, isFiorinaCampaignV114, fiorinaCutForOperationV114 } from '../src/fiorina-campaign-v114.js';
import { hostV136 } from './forge-native-host-v136.mjs';
import { HUB_NPC_ANNEX_WORKPOST_ROUTE_DEFINITIONS_V165 } from '../src/npc-annex-workpost-routes-v165.js';
import { campaignObjectiveLabelV188 } from '../src/mission-objective-panel-v188.js';
import { InsertionCinematicPlayerV188, buildInsertionSequenceV188, insertionWorldProfileV188 } from '../src/insertion-cinematic-v188.js';
import { CinematicPlayerV188, CINEMATICS_V188 } from '../src/story-cinematics-v188.js';
import { cinematicReturnSceneV188 } from '../src/audio.js';
import { getCommandMissionsV110 } from '../src/player-surfaces-v110.js';
import { filterUnlockedCampaignsV188 } from '../src/station-asphodele-v188.js';
import { filterColonyCampaignsV188 } from '../src/colony-missions-v188.js';
import { filterQueensCampaignsV188 } from '../src/side-campaign-queens-v188.js';
import { filterAct5CampaignsV188, deriveStoryWithAct5V188 } from '../src/story-act5-v188.js';

const world = WORLDS.find(entry => entry.id === campaign.worldId);
const clone = value => structuredClone(value);
function storyDocument() {
  const document = { activeElement: null, focusCalls: [], addEventListener() {}, removeEventListener() {} };
  const dataKey = name => name.replace(/^data-/, '').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const matches = (node, selector) => {
    if (selector.startsWith('.')) return node.className.split(/\s+/u).includes(selector.slice(1));
    const attribute = selector.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/u);
    if (attribute) {
      const value = attribute[1].startsWith('data-') ? node.dataset[dataKey(attribute[1])] : node.attributes[attribute[1]];
      return value !== undefined && (attribute[2] === undefined || value === attribute[2]);
    }
    return node.tagName.toLowerCase() === selector;
  };
  document.createElement = tag => {
    const node = { tagName: tag.toUpperCase(), ownerDocument: document, parentNode: null,
      children: [], dataset: {}, attributes: {}, className: '', ownText: '',
      style: { values: {}, setProperty(key, value) { this.values[key] = String(value); }, getPropertyValue(key) { return this.values[key] || ''; } },
      append(...children) { for (const child of children) { child.parentNode = this; this.children.push(child); } },
      replaceChildren(...children) {
        if (this.children.some(child => child.contains(document.activeElement))) document.activeElement = document.body;
        this.children.forEach(child => { child.parentNode = null; }); this.children = []; this.ownText = ''; this.append(...children);
      },
      setAttribute(key, value) { this.attributes[key] = String(value); },
      getAttribute(key) { return this.attributes[key] ?? null; }, removeAttribute(key) { delete this.attributes[key]; },
      listeners: {},
      addEventListener(type, handler) { this.listeners[type] ??= []; this.listeners[type].push(handler); },
      removeEventListener(type, handler) { this.listeners[type] = (this.listeners[type] || []).filter(entry => entry !== handler); },
      click() { if (!this.disabled) for (const handler of this.listeners.click || []) handler({ target: this }); },
      focus(options) {
        if (this.disabled || !document.body?.contains(this)) return;
        document.activeElement = this; document.focusCalls.push({ node: this, options });
      },
      contains(target) { return target === this || this.children.some(child => child.contains(target)); },
      querySelectorAll(selector) { return this.children.flatMap(child => [...(matches(child, selector) ? [child] : []), ...child.querySelectorAll(selector)]); },
      querySelector(selector) { return this.querySelectorAll(selector)[0] || null; },
      remove() {
        if (this.contains(document.activeElement)) document.activeElement = document.body;
        if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(child => child !== this); this.parentNode = null;
      }
    };
    node.classList = { add(name) { node.className += ' ' + name; }, contains(name) { return node.className.split(/\s+/u).includes(name); } };
    Object.defineProperty(node, 'textContent', { get() { return this.ownText + this.children.map(child => child.textContent).join(''); },
      set(value) { this.ownText = String(value); this.children = []; } });
    return node;
  };
  document.body = document.createElement('body'); document.activeElement = document.body;
  const root = document.createElement('div'); document.body.append(root);
  return { document, root };
}
const insertion = (id = 'operation-1-special-archive-relay', extras = {}) => createMissionInsertionV62({
  operation: { id, campaignId: campaign.id, worldId: world.id }, campaign, world, ...extras });
const advance = state => {
  const result = applyMissionInsertionActionV62(state, state.phases[state.currentIndex].requiredAction, { now: state.updatedAt + 100 });
  assert.equal(result.ok, true); return result.state;
};
function completedInsertion(id, protocolId = 'technical-audit', extras = {}) {
  let state = insertion(id, extras); state = advance(state);
  if (protocolId) state = chooseCampaignStoryProtocolV160(state, protocolId).state;
  while (state.status !== 'completed') state = advance(state);
  return state;
}
function returnedFixture({ id = 'operation-1-special-archive-relay', protocolId = 'technical-audit', success = true } = {}) {
  const save = createDefaultSave(); save.needsPlayerCreationV84 = false;
  save.strategy.lastOperation = { id, campaignId: campaign.id, worldId: world.id, success,
    reason: success ? 'objective' : 'retreat', completedDay: 1, completedHour: 9,
    insertionState: completedInsertion(id, protocolId), flags: {} };
  if (success) save.archiveRelayArchivesV122 = { schema: 122, case: { id: 'qz18-last-relay', operationId: id,
    verdict: 'delayed-distress', documentIds: [...ARCHIVE_RELAY_DOCUMENT_IDS_V122], completedDay: 1, completedHour: 9 } };
  return save;
}
function position(engine, id) {
  const prop = ARCHIVE_RELAY_PROPS_V122[id];
  // An explicit semantic unit fixture, not a claim of a keyboard journey.
  Object.assign(engine.player, { x: prop.x - engine.player.w / 2, y: prop.groundY - engine.player.h,
    vx: 0, vy: 0, grounded: true, climbing: false });
}
function simulate(engine, seconds) { for (let time = 0; time < seconds; time += 1 / 60) engine.update(1 / 60); }
function readStation(engine, id) {
  position(engine, id); assert.equal(engine.interact(), true);
  for (const document of engine.getArchiveRelayReaderV122().documents) engine.markArchiveRelayReadV122(document.id);
  engine.closeArchiveRelayReaderV122();
}
async function nativeCompletedRun(protocolId) {
  const save = createDefaultSave(); save.needsPlayerCreationV84 = false;
  const { operation } = beginOperation(save, campaign, world);
  const level = buildArchiveRelayLevelV122({ campaign, world, levelSeeds: LEVEL_SEEDS, seed: 160 });
  Object.assign(operation, { levelSeedId: level.levelSeed.id, missionLevelSignature: level.signature,
    insertionState: completedInsertion(operation.id, protocolId, { mission: level }) });
  const host = hostV136(), events = [], engine = new GameEngine(host.canvas, { onEvent: event => events.push(event) });
  engine.start({ operationId: operation.id, campaign, world, missionLevel: level,
    levelSeed: level.levelSeed, weapon: WEAPONS[0], enemyCatalog: ENEMIES, equipment: [], crew: [], seed: 160 });
  for (let turn = 0; turn < 60; turn++) await Promise.resolve();
  readStation(engine, 'pda');
  position(engine, 'relay'); engine.keys.add('KeyE'); simulate(engine, 3.1); engine.keys.delete('KeyE');
  assert.equal(engine.archiveRelayV122.power, true);
  readStation(engine, 'engineering'); readStation(engine, 'security'); readStation(engine, 'freight');
  position(engine, 'freight'); engine.keys.add('KeyF'); simulate(engine, 4.1); engine.keys.delete('KeyF');
  assert.equal(engine.archiveRelayV122.restoredDraft, true); readStation(engine, 'freight');
  position(engine, 'analysis'); assert.equal(engine.interact(), true);
  assert.equal(engine.decideArchiveRelayV122('delayed-distress').applied, true); engine.closeArchiveRelayReaderV122();
  position(engine, 'extraction'); engine.keys.add('KeyE'); simulate(engine, 2.1); engine.keys.delete('KeyE');
  assert.equal(engine.archiveRelayV122.complete, true);
  const terminal = engine.captureResumeState(); assert.equal(recordOperationResumeState(save, terminal), true);
  const completion = events.find(event => event.type === 'mission-complete'); assert.ok(completion);
  const outcome = resolveOperation(save, { success: true, rewards: completion.rewards });
  assert.equal(outcome.ok, true, outcome.reason); assert.equal(outcome.success, true);
  engine.stop();
  return { save, outcome, terminal };
}

test('only the authored QZ-18 setting receives original transmissions, not historical MIRE or foreign worlds', () => {
  let state = insertion(); const scene = campaignInsertionStoryV160(state);
  assert.equal(scene.provenance, 'tantalus-project-original'); assert.equal(scene.canonExact, false);
  assert.match(scene.lines.map(line => line.text).join(' '), /pas une accusation/);
  state.campaignId = 'pair-001-mire'; assert.equal(campaignInsertionStoryV160(state), null);
  state = insertion(); state.worldId = 'world-01-acheron-lv-426'; assert.equal(campaignInsertionStoryV160(state), null);
});

test('preparation choice is explicit, detached, idempotent and rejected outside its active phase', () => {
  const first = insertion(), before = clone(first);
  assert.equal(chooseCampaignStoryProtocolV160(first, 'technical-audit').ok, false); assert.deepEqual(first, before);
  const prep = advance(first), chosen = chooseCampaignStoryProtocolV160(prep, 'technical-audit', { now: 500 });
  assert.equal(chosen.ok, true); assert.equal(chosen.changed, true); assert.equal(campaignStoryProtocolV160(prep), null);
  assert.equal(campaignStoryProtocolV160(chosen.state).id, 'technical-audit');
  assert.equal(chooseCampaignStoryProtocolV160(chosen.state, 'technical-audit').changed, false);
  assert.equal(chooseCampaignStoryProtocolV160(prep, 'forged').ok, false);
  const paused = pauseMissionInsertionV62(prep, { now: 600 }).state;
  assert.equal(chooseCampaignStoryProtocolV160(paused, 'crew-prevention').ok, false);
  const resumed = resumeMissionInsertionV62(paused, { now: 700 }).state;
  assert.equal(chooseCampaignStoryProtocolV160(resumed, 'crew-prevention').ok, true);
});

test('a foreign operation cannot lend its selected protocol to a new insertion', () => {
  const state = completedInsertion('operation-1-special-archive-relay');
  state.phases[1].payload.campaignStoryV160.operationId = 'operation-2-special-archive-relay';
  assert.equal(campaignStoryProtocolV160(state), null);
});

test('read receipts permit replay skip without inventing a protocol, an incident or a campaign victory', () => {
  const first = completedInsertion('operation-1-special-archive-relay'), receipt = getMissionInsertionReadReceiptV62(first);
  const replay = insertion('operation-2-special-archive-relay', { readReceipts: [receipt] });
  const skipped = applyMissionInsertionActionV62(replay, 'skip', { now: 100 }); assert.equal(skipped.ok, true);
  assert.equal(skipped.state.status, 'completed'); assert.equal(campaignStoryProtocolV160(skipped.state), null);
  const save = returnedFixture(); save.strategy.currentOperation = { id: replay.operationId };
  assert.equal(applyCampaignStoryReturnV160(save, campaign, { success: true }).applied, false);
});

test('QZ-18 approach and deployment wait for their complete reading duration before automatic continuation', () => {
  let state = advance(advance(insertion()));
  const instance = { state, destroyed: false,
    setPhaseProgress(value) { this.state = { ...this.state, phases: this.state.phases.map((phase, index) => index === this.state.currentIndex ? { ...phase, progress: value } : phase) }; return { ok: true }; },
    advance() { this.state = advance(this.state); return { ok: true }; } };
  MissionInsertionUiV62.prototype.tick.call(instance, 6500);
  assert.equal(instance.state.phases[instance.state.currentIndex].kind, 'approach');
  MissionInsertionUiV62.prototype.tick.call(instance, 30000);
  assert.equal(instance.state.phases[instance.state.currentIndex].kind, 'deployment');
});

test('deployment shots use the native QZ-18 scene contract, while briefing keeps the registered ship illustration', () => {
  let state = insertion();
  assert.equal(getMissionInsertionUiModelV62(state).storyScene, null);
  for (let step = 0; step < 3; step++) state = advance(state);
  const model = getMissionInsertionUiModelV62(state);
  assert.equal(model.storyScene.kind, 'native-qz18-scene'); assert.equal(model.storyScene.cameraX, 0);
  assert.equal(model.storyScene.width, 1280); assert.equal(model.storyScene.height, 720); assert.equal(model.media, null);
});

test('the real causal incident notice appears only while unresolved, never before it or in deployment after reload', () => {
  const mission = buildArchiveRelayLevelV122({ campaign, world, levelSeeds: LEVEL_SEEDS, seed: 160 });
  let state = insertion('operation-1-special-archive-relay', { mission });
  assert.deepEqual(state.phases.map(phase => phase.kind), ['briefing', 'preparation', 'approach', 'incident', 'deployment', 'player-control']);
  // Minimal document adapter exercises the real renderer, not a mirrored view
  // predicate. Mission phases and resolution come from the native state machine.
  const node = tagName => ({ tagName, dataset: {}, children: [], textContent: '',
    append(...children) { this.children.push(...children); } });
  const document = { createElement: node };
  const rendered = value => {
    const container = node('div');
    MissionInsertionUiV62.prototype.renderIncident.call({ document }, container, value);
    return container;
  };
  for (const kind of ['briefing', 'preparation', 'approach']) {
    assert.equal(state.phases[state.currentIndex].kind, kind);
    assert.equal(rendered(state).children.length, 0, kind + ' does not claim a suspended route');
    state = advance(state);
  }
  const notice = rendered(state);
  assert.equal(notice.children.length, 1);
  assert.equal(notice.children[0].dataset.incidentId, state.incident.id);
  assert.equal(notice.children[0].children[0].textContent, 'INCIDENT SUR LA ROUTE');
  assert.equal(rendered(pauseMissionInsertionV62(state).state).children.length, 1, 'pause does not pretend that the incident is resolved');
  state = advance(state);
  assert.equal(state.phases.find(phase => phase.kind === 'incident').status, 'complete');
  assert.equal(state.phases[state.currentIndex].kind, 'deployment');
  assert.equal(rendered(JSON.parse(JSON.stringify(state))).children.length, 0, 'saved deployment does not repeat the completed incident');
  state = advance(state);
  assert.equal(rendered(state).children.length, 0, 'player control does not repeat the incident');
});

test('both real native QZ-18 terminal results fund only their selected return protocol, once', async () => {
  for (const protocolId of ['technical-audit', 'crew-prevention']) {
    const { save } = await nativeCompletedRun(protocolId);
    preserveLetheContinuityV163(save);
    assert.equal(save.letheContinuityV163.chapters.relay.latestReturn.protocolId, protocolId,
      'The common Lethe dossier must retain the actual QZ-18 preparation selected before this native return.');
    const before = clone({ research: save.galaxy.resources.research, morale: save.hub.systems.morale });
    const applied = applyCampaignConsequence(save, campaign, world, { success: true }).storyReturn;
    assert.equal(applied.applied, true); assert.equal(applied.protocolId, protocolId);
    assert.equal(save.galaxy.resources.research - before.research, protocolId === 'technical-audit' ? 2 : 0);
    assert.equal(save.hub.systems.morale - before.morale, protocolId === 'crew-prevention' ? 2 : 0);
    const paid = clone(save); assert.equal(applyCampaignStoryReturnV160(save, campaign, { success: true }).applied, false);
    assert.deepEqual(save, paid);
    assert.equal(resolveOperation(save, { success: true }).ok, false); assert.deepEqual(save, paid);
    assert.equal(campaignStoryReturnV160(save).evidenceComplete, true);
  }
});

test('success text, previous dossiers, incomplete records, wrong worlds and skipped control cannot fund a return', () => {
  for (const mutate of [
    s => { s.archiveRelayArchivesV122.case.operationId = 'operation-2-special-archive-relay'; },
    s => { s.archiveRelayArchivesV122.case.documentIds.pop(); },
    s => { s.archiveRelayArchivesV122.case.verdict = 'clock-failure'; },
    s => { s.strategy.lastOperation.worldId = 'world-01-acheron-lv-426'; },
    s => { s.strategy.lastOperation.insertionState.controlGranted = false; },
    s => { s.strategy.lastOperation.insertionState = insertion(); },
    s => { s.strategy.lastOperation.success = false; },
    s => { s.strategy.currentOperation = { id: 'operation-2-special-archive-relay' }; }
  ]) {
    const save = returnedFixture(); mutate(save); const before = clone(save);
    assert.equal(applyCampaignStoryReturnV160(save, campaign, { success: true }).applied, false); assert.deepEqual(save, before);
  }
});

test('clamped return payments are recorded as their actual amount and survive reload without a second payment', () => {
  for (const protocolId of ['technical-audit', 'crew-prevention']) {
    const save = returnedFixture({ protocolId });
    if (protocolId === 'technical-audit') save.galaxy.resources.research = 999999998;
    else save.hub.systems.morale = 99;
    const result = applyCampaignStoryReturnV160(save, campaign, { success: true }); assert.equal(result.amount, 1);
    const reloaded = migrateSave(JSON.parse(JSON.stringify(save))), before = clone(reloaded);
    assert.match(campaignStoryReturnV160(reloaded).questions.find(topic => topic.id === 'return').answer, /plafond/);
    assert.equal(applyCampaignStoryReturnV160(reloaded, campaign, { success: true }).applied, false); assert.deepEqual(reloaded, before);
  }
});

test('reading records no payment, time, wound or inferred identity, remains idempotent and survives a full flag budget', () => {
  const save = returnedFixture(); applyCampaignStoryReturnV160(save, campaign, { success: true });
  save.strategy.lastOperation.flags = Object.fromEntries(Array.from({ length: 40 }, (_, i) => ['old-flag-' + i, true]));
  save.crew[0].injuries.push({ type: 'mission-trauma', day: 1, severity: 38 }); save.crew[0].health = 62;
  const protectedState = clone({ clock: save.clock, resources: save.galaxy.resources, systems: save.hub.systems, crew: save.crew });
  for (const topic of ['chronology', 'identity', 'return']) assert.equal(recordCampaignStoryReviewV160(save, save.strategy.lastOperation.id, topic).ok, true);
  const reloaded = migrateSave(JSON.parse(JSON.stringify(save)));
  assert.equal(campaignStoryReturnV160(reloaded).readingComplete, true);
  const before = clone(reloaded); assert.equal(recordCampaignStoryReviewV160(reloaded, reloaded.strategy.lastOperation.id, 'return').changed, false);
  assert.deepEqual(reloaded, before); assert.deepEqual({ clock: save.clock, resources: save.galaxy.resources, systems: save.hub.systems, crew: save.crew }, protectedState);
  assert.equal(applyCampaignStoryReturnV160(reloaded, campaign, { success: true }).applied, false);
  assert.match(campaignStoryReturnV160(reloaded).questions.find(topic => topic.id === 'identity').answer, /^Non\./);
});

test('native retreat preserves its wounded crew and old dossier without a protocol payment or a false success epilogue', () => {
  const save = createDefaultSave(); save.needsPlayerCreationV84 = false;
  const { operation } = beginOperation(save, campaign, world); operation.insertionState = completedInsertion(operation.id, 'crew-prevention');
  const outcome = resolveOperation(save, { success: false, reason: 'retreat' }); assert.equal(outcome.success, false);
  assert.ok(save.crew.some(member => member.injuries.length)); const before = clone(save);
  assert.equal(applyCampaignStoryReturnV160(save, campaign, { success: false }).applied, false);
  assert.equal(save.archiveRelayArchivesV122.lastReturnV160.success, false);
  const withoutHistoricalReturn = clone(save); delete withoutHistoricalReturn.archiveRelayArchivesV122.lastReturnV160;
  assert.deepEqual(withoutHistoricalReturn, before, 'only the compact failed return is archived; no wound, resource, clock or other field changes');
  const scene = campaignStoryReturnV160(save); assert.equal(scene.evidenceComplete, false); assert.equal(scene.status, 'RETRAITE ENREGISTRÉE');
  assert.match(scene.questions.find(topic => topic.id === 'return').answer, /blessures/);
  assert.equal(recordCampaignStoryReviewV160(save, 'operation-999-special-archive-relay', 'identity').ok, false);
});

test('malformed or legacy return metadata stays readable without granting a receipt or throwing', () => {
  const save = returnedFixture({ protocolId: null });
  save.strategy.lastOperation.insertionState.phases[1].payload.campaignStoryReturnV160 = {
    schema: 160, operationId: save.strategy.lastOperation.id, receipt: { operationId: save.strategy.lastOperation.id, amount: 2 },
    readTopics: ['identity', 'forged'], activeTopic: 'forged' };
  assert.equal(campaignStoryReturnV160(save).selectedTopic, 'return');
  assert.equal(applyCampaignStoryReturnV160(save, campaign, { success: true }).applied, false);
  save.strategy.lastOperation.insertionState = null;
  assert.equal(campaignStoryReturnV160(save).canPersistReview, false);
  assert.equal(recordCampaignStoryReviewV160(save, save.strategy.lastOperation.id, 'identity').reason, 'legacy-return-read-only');
});

test('PR15: the real QZ-18 return survives another resolved mission and JSON/save reload without another payment', async () => {
  const { save } = await nativeCompletedRun('technical-audit');
  applyCampaignConsequence(save, campaign, world, { success: true });
  const qz18Id = save.strategy.lastOperation.id;
  for (const topic of ['chronology', 'identity', 'return']) recordCampaignStoryReviewV160(save, qz18Id, topic);
  const other = CAMPAIGNS.find(entry => entry.id !== campaign.id && !entry.specialOperationId && save.galaxy.unlockedWorldIds.includes(entry.worldId));
  assert.ok(other); const otherWorld = WORLDS.find(entry => entry.id === other.worldId);
  assert.ok(beginOperation(save, other, otherWorld).operation);
  assert.equal(resolveOperation(save, { success: false, reason: 'retreat' }).ok, true);
  assert.equal(save.strategy.lastOperation.campaignId, other.id);
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const writer = new SaveSystem(storage); writer.newGame(1); writer.commit(JSON.parse(JSON.stringify(save)));
  const reader = new SaveSystem(storage), reloaded = reader.load(1);
  const story = campaignStoryReturnV160(reloaded);
  assert.ok(story, 'a later mission must not erase the conserved QZ-18 return');
  assert.equal(story.operationId, qz18Id); assert.equal(story.protocolLabel, 'Audit technique');
  assert.equal(story.evidenceComplete, true); assert.equal(story.readingComplete, true);
  const before = clone({ clock: reloaded.clock, galaxy: reloaded.galaxy, hub: reloaded.hub, crew: reloaded.crew, statistics: reloaded.statistics });
  assert.equal(recordCampaignStoryReviewV160(reloaded, qz18Id, 'identity').ok, true);
  reader.commit(reloaded);
  assert.equal(campaignStoryReturnV160(new SaveSystem(storage).load(1)).selectedTopic, 'identity');
  assert.deepEqual({ clock: reloaded.clock, galaxy: reloaded.galaxy, hub: reloaded.hub, crew: reloaded.crew, statistics: reloaded.statistics }, before);
  const paid = clone(reloaded); assert.equal(applyCampaignStoryReturnV160(reloaded, campaign, { success: true }).applied, false);
  assert.deepEqual(reloaded, paid);
});

test('PR15: each app-style reading transaction after SaveSystem normalization keeps the latest and durable ledgers equal', async () => {
  const { save } = await nativeCompletedRun('technical-audit');
  applyCampaignConsequence(save, campaign, world, { success: true });
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const system = new SaveSystem(storage); system.newGame(1); system.commit(save);
  const initial = clone(system.data), id = initial.strategy.lastOperation.id;
  assert.equal(initial.strategy.lastOperation.insertionState.phases.length, 6, 'the real QZ-18 insertion includes its native incident');
  const originalReturn = clone(initial.archiveRelayArchivesV122.lastReturnV160);
  const protectedFields = value => clone({ clock: value.clock, galaxy: value.galaxy, hub: value.hub, crew: value.crew,
    statistics: value.statistics, case: value.archiveRelayArchivesV122.case });
  const protectedBefore = protectedFields(initial), reads = [];
  for (const topic of ['chronology', 'identity', 'return', 'chronology', 'identity', 'return']) {
    const candidate = clone(system.data);
    const result = recordCampaignStoryReviewV160(candidate, id, topic);
    assert.equal(result.ok, true);
    if (result.changed) system.commit(candidate);
    // Same migration/commit performed by renderOperationPlan after onReview.
    const planCandidate = clone(system.data);
    if (preserveCampaignStoryReturnV160(planCandidate).changed) system.commit(planCandidate);
    if (!reads.includes(topic)) reads.push(topic);
    const expected = { ...originalReturn.ledger, readTopics: [...reads], activeTopic: topic };
    const latestLedger = system.data.strategy.lastOperation.insertionState.phases
      .find(phase => phase.kind === 'preparation').payload.campaignStoryReturnV160;
    assert.deepEqual(latestLedger, expected);
    assert.deepEqual(system.data.archiveRelayArchivesV122.lastReturnV160.ledger, expected,
      'the durable ledger must follow the actual committed reading, not retain its initial value');
    assert.deepEqual({ ...system.data.archiveRelayArchivesV122.lastReturnV160, ledger: originalReturn.ledger }, originalReturn);
    assert.deepEqual(protectedFields(system.data), protectedBefore);
  }
  const loaded = new SaveSystem(storage).load(1);
  assert.equal(campaignStoryReturnV160(loaded).readingComplete, true);
  assert.deepEqual(loaded.archiveRelayArchivesV122.lastReturnV160.ledger.readTopics, reads);
  assert.equal(applyCampaignStoryReturnV160(loaded, campaign, { success: true }).applied, false);
  assert.deepEqual(protectedFields(loaded), protectedBefore);
  const other = CAMPAIGNS.find(entry => entry.id !== campaign.id && !entry.specialOperationId && loaded.galaxy.unlockedWorldIds.includes(entry.worldId));
  assert.ok(beginOperation(loaded, other, WORLDS.find(entry => entry.id === other.worldId)).operation);
  assert.equal(resolveOperation(loaded, { success: false, reason: 'retreat' }).ok, true);
  const nextWriter = new SaveSystem(storage); nextWriter.load(1); nextWriter.commit(loaded);
  const afterOther = new SaveSystem(storage).load(1), otherProtected = protectedFields(afterOther);
  assert.equal(campaignStoryReturnV160(afterOther).operationId, id);
  assert.equal(campaignStoryReturnV160(afterOther).readingComplete, true);
  assert.equal(recordCampaignStoryReviewV160(afterOther, id, 'identity').ok, true);
  const finalWriter = new SaveSystem(storage); finalWriter.load(1); finalWriter.commit(afterOther);
  const finalLoad = new SaveSystem(storage).load(1);
  assert.equal(campaignStoryReturnV160(finalLoad).selectedTopic, 'identity');
  assert.deepEqual(finalLoad.archiveRelayArchivesV122.lastReturnV160.ledger.receipt, originalReturn.ledger.receipt);
  assert.deepEqual(protectedFields(finalLoad), otherProtected);
});

test('PR15: older QZ-18 saves acquire only a bounded durable return without another reward or an invented reading', () => {
  const save = returnedFixture(); applyCampaignStoryReturnV160(save, campaign, { success: true });
  delete save.archiveRelayArchivesV122.lastReturnV160;
  const before = clone(save);
  assert.equal(preserveCampaignStoryReturnV160(save).changed, true);
  const stored = save.archiveRelayArchivesV122.lastReturnV160;
  assert.deepEqual(Object.keys(stored), ['schema', 'operationId', 'campaignId', 'worldId', 'success', 'reason', 'completedDay', 'completedHour', 'protocolId', 'ledger']);
  assert.deepEqual(stored.ledger.readTopics, []); assert.equal(stored.ledger.receipt.amount, 2);
  const after = clone(save); delete after.archiveRelayArchivesV122.lastReturnV160; assert.deepEqual(after, before);
  assert.equal(preserveCampaignStoryReturnV160(save).changed, false);
  const legacy = returnedFixture({ protocolId: null }); legacy.strategy.lastOperation.insertionState = null;
  assert.equal(preserveCampaignStoryReturnV160(legacy).changed, true);
  legacy.strategy.lastOperation = null;
  const restored = migrateSave(JSON.parse(JSON.stringify(legacy)));
  assert.equal(campaignStoryReturnV160(restored).canPersistReview, false);
  assert.equal(campaignStoryReturnV160(restored).protocolLabel, 'Bilan standard');
  assert.deepEqual(normalizeArchiveRelayArchiveV122({ schema: 122, case: null }), { schema: 122, case: null });
});

test('PR15: missing normalized completion dates use only the validated same return or native legacy victory case', () => {
  const save = returnedFixture(); applyCampaignStoryReturnV160(save, campaign, { success: true });
  const normalized = migrateSave(JSON.parse(JSON.stringify(save)));
  assert.equal(normalized.strategy.lastOperation.insertionState.status, 'completed');
  assert.equal(normalized.strategy.lastOperation.insertionState.controlGranted, true);
  const legacy = clone(normalized); delete legacy.archiveRelayArchivesV122.lastReturnV160;
  const nativeDate = { completedDay: legacy.archiveRelayArchivesV122.case.completedDay, completedHour: legacy.archiveRelayArchivesV122.case.completedHour };
  const before = clone(legacy);
  assert.equal(preserveCampaignStoryReturnV160(legacy).changed, true);
  assert.equal(legacy.archiveRelayArchivesV122.lastReturnV160.completedDay, nativeDate.completedDay);
  assert.equal(legacy.archiveRelayArchivesV122.lastReturnV160.completedHour, nativeDate.completedHour);
  assert.deepEqual(legacy.archiveRelayArchivesV122.lastReturnV160.ledger.readTopics, []);
  const stripped = clone(legacy); delete stripped.archiveRelayArchivesV122.lastReturnV160;
  assert.deepEqual(stripped, before, 'the old native date does not pay, read, heal or advance anything');
  for (const mutate of [
    value => { value.archiveRelayArchivesV122.lastReturnV160.operationId = 'operation-2-special-archive-relay'; },
    value => { value.archiveRelayArchivesV122.lastReturnV160.success = false; },
    value => { delete value.archiveRelayArchivesV122.lastReturnV160; value.archiveRelayArchivesV122.case.operationId = 'operation-2-special-archive-relay'; },
    value => { delete value.archiveRelayArchivesV122.lastReturnV160; value.archiveRelayArchivesV122.case.documentIds.pop(); },
    value => { delete value.archiveRelayArchivesV122.lastReturnV160; value.strategy.lastOperation.success = false; }
  ]) {
    const bad = clone(normalized); mutate(bad); const unchanged = clone(bad);
    assert.equal(preserveCampaignStoryReturnV160(bad).changed, false);
    assert.deepEqual(bad, unchanged);
    assert.equal(recordCampaignStoryReviewV160(bad, bad.strategy.lastOperation.id, 'identity').ok, false);
    assert.deepEqual(bad, unchanged, 'a missing or foreign date cannot be invented by reading');
  }
});

test('PR15: a normalized legacy failure without a trustworthy completion date stays locally readable without a false saved reading', () => {
  const legacy = migrateSave(JSON.parse(JSON.stringify(returnedFixture({ success: false }))));
  const before = clone(legacy), { root } = storyDocument(); let writes = 0;
  const model = mountCampaignDebriefV160(root, { save: legacy, campaignId: campaign.id, onReview() { writes++; } });
  assert.equal(model.canPersistReview, false); assert.equal(model.canReview, true);
  const question = root.querySelector('[data-campaign-story-topic="identity"]');
  assert.equal(question.disabled, false); question.click();
  assert.equal(writes, 0, 'legacy consultation must not call the durable writer that would refuse its missing date');
  assert.equal(root.querySelector('[data-campaign-story-answer]').dataset.campaignStoryAnswer, 'identity');
  assert.match(root.querySelector('[data-campaign-story-answer]').textContent, /Aucune identification personnelle/u);
  assert.equal(recordCampaignStoryReviewV160(legacy, legacy.strategy.lastOperation.id, 'identity').reason, 'return-date-unavailable');
  assert.deepEqual(legacy, before);
});

test('PR15: durable return normalization rejects mismatched evidence, identities and protocol ownership and strips unrelated objects', () => {
  const save = returnedFixture(); applyCampaignStoryReturnV160(save, campaign, { success: true });
  const archive = save.archiveRelayArchivesV122;
  for (const mutate of [
    s => { s.lastReturnV160.operationId = 'operation-2-special-archive-relay'; },
    s => { s.lastReturnV160.operationId = [s.lastReturnV160.operationId]; },
    s => { s.lastReturnV160.campaignId = 'pair-001-mire'; },
    s => { s.lastReturnV160.worldId = 'world-01-acheron-lv-426'; },
    s => { s.lastReturnV160.protocolId = 'invented-protocol'; },
    s => { s.lastReturnV160.protocolId = ['technical-audit']; },
    s => { s.lastReturnV160.completedDay = Infinity; },
    s => { s.lastReturnV160.ledger.operationId = 'operation-2-special-archive-relay'; },
    s => { s.case.documentIds.pop(); },
    s => { s.case.verdict = 'clock-failure'; }
  ]) {
    const bad = clone(archive); mutate(bad);
    assert.equal(normalizeArchiveRelayArchiveV122(bad).lastReturnV160, undefined);
  }
  for (const mutate of [r => { r.key = 'morale'; }, r => { r.protocolId = 'crew-prevention'; },
    r => { r.operationId = 'operation-2-special-archive-relay'; }, r => { r.amount = 3; }]) {
    const bad = clone(archive); mutate(bad.lastReturnV160.ledger.receipt);
    assert.equal(normalizeArchiveRelayArchiveV122(bad).lastReturnV160.ledger.receipt, null);
  }
  const extras = clone(archive);
  Object.assign(extras.lastReturnV160, { actor: { x: 100 }, strategy: { serial: 9 }, insertionState: { updatedAt: 123 }, clock: { hour: 18 } });
  extras.lastReturnV160.ledger.readTopics = ['identity', 'identity', 'forged'];
  const normalized = normalizeArchiveRelayArchiveV122(extras).lastReturnV160;
  assert.deepEqual(Object.keys(normalized), Object.keys(archive.lastReturnV160));
  assert.deepEqual(normalized.ledger.readTopics, ['identity']);
});

test('PR15: a QZ-18 report is mounted only in its own displayed campaign plan', () => {
  const save = returnedFixture(); applyCampaignStoryReturnV160(save, campaign, { success: true });
  const { root } = storyDocument();
  assert.ok(mountCampaignDebriefV160(root, { save, campaignId: campaign.id, onReview() {} }));
  assert.ok(root.querySelector('[data-campaign-story-return]'));
  assert.equal(mountCampaignDebriefV160(root, { save, campaignId: 'pair-001-mire', onReview() {} }), null);
  assert.equal(root.querySelector('[data-campaign-story-return]'), null, 'switching campaign removes the unrelated report');
});

test('PR15: the actual app review callback restores focus to the replaced topic on first and repeated reading', () => {
  const values = new Map();
  const system = new SaveSystem({ getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) });
  const save = returnedFixture(); save.strategy.plannedCampaignId = campaign.id;
  applyCampaignStoryReturnV160(save, campaign, { success: true }); system.newGame(1); system.commit(save);
  const { document, root } = storyDocument(), accepted = [], errors = [], resets = [];
  let launch;
  // The plan's unrelated HTML is represented by its launch control. Replacing
  // it really detaches the mounted debrief and invalidates its active element.
  Object.defineProperty(root, 'innerHTML', { set() {
    root.replaceChildren(); resets.push(document.activeElement);
    launch = document.createElement('button'); root.append(launch);
  } });
  const dependencies = { saveSystem: system, deriveStoryCampaignV188, markStoryDebriefSeenV188, campaignObjectiveLabelV188, researchBonusRowV188: () => '', missionLoadoutVerdictV188, mireArchivePlanNoticeV188, missionClassLabelV188, colonyPreparationCrewV188, STORY_RELAY_CAMPAIGN_ID_V188, clone, preserveCampaignStoryReturnV160,
    // Supply the actual archive selectors used by the extracted production
    // renderer; its initial cut is explicit and this report remains QZ-18.
    FIORINA_CUTS_V114, isFiorinaCampaignV114, fiorinaCutForOperationV114, pendingFiorinaCutV114: 'theatrical',
    preserveConvoyReturnHistoryV162, mountConvoyReturnHistoryV162,
    preserveLetheContinuityV163, mountLetheContinuityV163, recordLetheContinuityReviewV163,
    getArbiterMissionV190, mountArbiterDossierV190,
    // The production dossier mounts alongside this legacy report. Its separate
    // navigation is outside this focus scenario and must never be exercised.
    planArbiterMissionV190() { assert.fail('Legacy QZ-18 reading cannot plan an ARBITER mission.'); },
    showView() { assert.fail('Legacy QZ-18 reading cannot open the Trials terminal.'); },
    CAMPAIGNS: [campaign], WORLDS: [world], WEAPONS: [], EQUIPMENT: [], VEHICLES: [], CREW: [],
    getOperationBrief: () => ({ crewIds: [], ready: true, risk: 0, hours: 0 }),
    resolveCrewDefinitionV85: member => member, getSpecialOperationByCampaignIdV67: () => null,
    isSoloSpecialOperationV131: () => true, getAlphaBravoStrategicRecoveryV69: () => ({ canAbandon: false }),
    APC_CONVOY_CAMPAIGN_V121: { id: 'other-convoy' }, BLACK_COCOON_CAMPAIGN_V121: { id: 'other-cocoon' },
    ARCHIVE_RELAY_CAMPAIGN_V122: campaign, escapeHtml: String, formatCost: () => '', playerEquipmentNameV188, playerBriefV188, developerModeV110: false, currentLanguageV185: () => 'fr',
    byId: id => id === 'operation-plan' ? root : id === 'operation-launch' ? launch : null,
    launchCampaign() {}, abandonBlockedOperationV69() {}, renderCommandMissionsV110() {}, annexNameV188: () => null, annexSettingNoteV188: () => null, ANNEX_NOSTROMO_SISTER_SHIP_V188: { place: '' }, addedOutcomePlanNoticeV188: () => null,
    mountCampaignDebriefV160, mountCampaignDebriefV161, recordCampaignStoryReviewV160(candidate, id, topic) {
      const result = recordCampaignStoryReviewV160(candidate, id, topic); accepted.push(result); return result;
    }, toast: message => errors.push(message) };
  // Execute the repository's complete renderer and callback, rather than a
  // mirrored onReview implementation or a source-pattern assertion.
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const start = app.indexOf('function renderOperationPlan() {');
  const end = app.indexOf('\nfunction procurementActionsV62(', start);
  assert.ok(start >= 0 && end > start);
  const render = new Function(...Object.keys(dependencies), `${app.slice(start, end)}; return renderOperationPlan;`)(...Object.values(dependencies));
  render();
  const protectedBefore = clone({ clock: system.data.clock, galaxy: system.data.galaxy, crew: system.data.crew });
  for (const changed of [true, false]) {
    const previous = root.querySelector('[data-campaign-story-topic="identity"]'); previous.focus();
    assert.equal(document.activeElement, previous); document.focusCalls.length = 0;
    previous.click();
    const replacement = root.querySelector('[data-campaign-story-topic="identity"]');
    assert.notEqual(replacement, previous); assert.equal(document.body.contains(previous), false);
    assert.equal(resets.at(-1), document.body, 'replacement must first invalidate the removed control focus');
    assert.equal(document.activeElement, replacement, 'the accepted callback must focus the newly mounted topic');
    assert.equal(document.body.contains(document.activeElement), true);
    assert.deepEqual(document.focusCalls, [{ node: replacement, options: { preventScroll: true } }]);
    assert.equal(accepted.at(-1).changed, changed);
    assert.equal(replacement.getAttribute('aria-pressed'), 'true'); assert.match(replacement.textContent, /RELU/u);
    assert.equal(root.querySelector('[data-campaign-story-answer]').dataset.campaignStoryAnswer, 'identity');
  }
  assert.deepEqual(errors, []);
  assert.deepEqual({ clock: system.data.clock, galaxy: system.data.galaxy, crew: system.data.crew }, protectedBefore);
});

test('PR15: ordinary insertions retain their actual phase hooks while authored dialogue remains distinct', () => {
  const { root } = storyDocument();
  const ordinary = insertion(); ordinary.campaignId = 'pair-001-mire';
  const ui = new MissionInsertionUiV62({ root, state: ordinary, autoProgress: false });
  assert.match(root.textContent, /CANAUX TACTIQUES/u);
  assert.doesNotMatch(root.textContent, /mission-insertion-phase-enter|LIAISONS OPÉRATIONNELLES/u, 'V188: no technical hook names on the player screen');
  assert.equal(root.querySelectorAll('[data-hook-channel]').length, ui.state.phases[0].hooks.length);
  const authored = storyDocument(); new MissionInsertionUiV62({ root: authored.root, state: insertion(), autoProgress: false });
  assert.match(authored.root.textContent, /Ramenez les relevés/u);
  assert.equal(authored.root.querySelectorAll('[data-hook-channel]').length, 0);
});

test('PR15: illustrated approach framing follows persisted phase progress through ticks, pause and reload', () => {
  const { root } = storyDocument();
  const state = advance(advance(insertion()));
  const ui = new MissionInsertionUiV62({ root, state, autoProgress: false, now: () => 1000,
    mediaRegistry: { approach: { id: 'registered-approach', src: '/registered-approach.png', type: 'image' } } });
  const frame = () => root.querySelector('.mission-insertion-v62__media');
  ui.setPhaseProgress(0.35);
  assert.equal(Number(frame().style.getPropertyValue('--story-shot-progress')), 0.35);
  const replaced = frame(); ui.tick(250);
  // Playthrough 2026-11-28 R4 (owner decision 2026-11-29): a progress tick updates the shot in place.
  assert.equal(frame(), replaced, 'a progress tick keeps the media element (and the buttons) in place');
  const progressed = ui.state.phases[ui.state.currentIndex].progress;
  assert.ok(progressed > 0.35);
  assert.equal(Number(frame().style.getPropertyValue('--story-shot-progress')), progressed);
  ui.pause(); const paused = Number(frame().style.getPropertyValue('--story-shot-progress'));
  ui.tick(1000); assert.equal(Number(frame().style.getPropertyValue('--story-shot-progress')), paused);
  const next = storyDocument(); const restored = new MissionInsertionUiV62({ root: next.root, state: JSON.parse(JSON.stringify(ui.serialize())), autoProgress: false, reducedMotion: true });
  assert.equal(Number(next.root.querySelector('.mission-insertion-v62__media').style.getPropertyValue('--story-shot-progress')), progressed);
  assert.equal(next.root.dataset.reducedMotion, 'true');
  const css = readFileSync(new URL('../mission-insertion-v62.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /@keyframes campaign-story-v160-shot/u);
  assert.match(css, /transform:\s*scale\(calc\(1\s*\+\s*0\.035\s*\*\s*var\(--story-shot-progress/u);
  assert.match(css, /\[data-reduced-motion='true'\][^{]*\{[^}]*transform:\s*none/u);
  assert.equal(restored.state.paused, true);
});

// Execute the actual pure Python QA predicates without importing its CLI or
// launching Chromium. These fixtures test the guard, not a browser journey.
const serviceClockOwners = [
  ['npcServiceRoutesV161', 'idris-engine', 'crew-03-idris-kwan'],
  ['npcServiceRoutesV161', 'leila-galley', 'crew-15-leila-s-rensen'],
  ['npcMedicalRouteV162', 'noor-morgue', 'crew-04-noor-okafor'],
  ['npcAnnexRoutesV163', 'maksim-arrival', 'crew-08-maksim-orlov'],
  ['npcAnnexRoutesV163', 'inez-bioforge', 'crew-09-inez-harlow'],
  ['npcAnnexRoutesV163', 'asha-refuge', 'crew-12-asha-mbaye'],
  ['npcAnnexRoutesV163', 'jun-water', 'crew-11-jun-park'],
  ['npcAnnexRoutesV163', 'mara-archives', 'crew-01-mara-vega'],
  ...HUB_NPC_ANNEX_WORKPOST_ROUTE_DEFINITIONS_V165.map(d => ['npcAnnexWorkpostRoutesV165', d.id, d.crewId])
];
function clockGuardFixture() {
  const returned = returnedFixture(); applyCampaignStoryReturnV160(returned, campaign, { success: true });
  preserveCampaignStoryReturnV160(returned);
  // Small guard fixtures keep the real return values at the mutation paths;
  // the separate native runtime tests above cover complete save round trips.
  const save = {
    clock: { hour: returned.clock.hour }, galaxy: { resources: { research: returned.galaxy.resources.research } },
    hub: { systems: { morale: returned.hub.systems.morale } },
    crew: [{ id: returned.crew[0].id, health: returned.crew[0].health }],
    statistics: { campaigns: returned.statistics.campaigns },
    archiveRelayArchivesV122: { lastReturnV160: { ledger: { receipt: {
      amount: returned.archiveRelayArchivesV122.lastReturnV160.ledger.receipt.amount
    } } } }
  };
  for (const [field, route, crewId] of serviceClockOwners) {
    save.hub[field] ??= { routes: {} };
    save.hub[field].routes[route] = { actor: { crewId, time: 10, roomId: 'fixture-station', x: 180, stage: 'service' } };
  }
  return save;
}
function checkQaServiceClocks(cases, extras = {}) {
  const source = fileURLToPath(new URL('./qa-campaign-story-v160.py', import.meta.url));
  const script = `import ast, copy, json, math, sys
from pathlib import Path
path = Path(sys.argv[1])
names = {'protected', 'protected_difference', 'service_clock_evidence', 'reload_failure_diagnostic'}
module = ast.Module(body=[node for node in ast.parse(path.read_text()).body
                         if isinstance(node, ast.FunctionDef) and node.name in names], type_ignores=[])
assert {node.name for node in module.body} == names
scope = {'json': json, 'math': math}
exec(compile(module, str(path), 'exec'), scope)
payload = json.loads(Path(sys.argv[2]).read_text())
results = []
for case in payload['cases']:
    evidence = scope['service_clock_evidence'](case['before'], case['after'], case['interval'])
    allowed = {row['path'] for row in evidence if row['accepted']}
    differences = scope['protected_difference'](scope['protected'](case['before']), scope['protected'](case['after']))
    unexpected = [row for row in differences if row['path'] not in allowed]
    results.append({'accepted': all(row['accepted'] for row in evidence) and not unexpected,
                    'evidence': evidence, 'allowedPaths': sorted(allowed), 'unexpected': unexpected})
numerical = []
if payload.get('numberCase'):
    baseline = payload['numberCase']
    assert all(row['accepted'] for row in scope['service_clock_evidence'](baseline['before'], baseline['after'], baseline['interval']))
    for number in [float('nan'), float('inf'), -float('inf')]:
        for target in ['before', 'after', 'interval']:
            case = copy.deepcopy(baseline)
            if target == 'interval': case[target] = number
            else: case[target]['hub']['npcAnnexWorkpostRoutesV165']['routes']['rook-cctv']['actor']['time'] = number
            rows = scope['service_clock_evidence'](case['before'], case['after'], case['interval'])
            numerical.append(all(row['accepted'] for row in rows))
Path(sys.argv[3]).write_text(json.dumps({'results': results, 'numerical': numerical,
                  'diagnostic': scope['reload_failure_diagnostic'](payload['diagnostic']) if payload.get('diagnostic') else None}))`;
  const directory = mkdtempSync(join(tmpdir(), 'campaign-clock-guard-'));
  const input = join(directory, 'input.json'), output = join(directory, 'output.json');
  try {
    writeFileSync(input, JSON.stringify({ cases, ...extras }));
    execFileSync('python3', ['-c', script, source, input, output], { stdio: 'inherit', timeout: 30000 });
    return JSON.parse(readFileSync(output, 'utf8'));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
const workpostActor = (save, id = 'rook-cctv') => save.hub.npcAnnexWorkpostRoutesV165.routes[id].actor;

async function driveNativeExtractionReturn({ cinematic = true, lastId = 'operation-native-return', success = true } = {}) {
  const { document } = storyDocument(), canvas = document.createElement('canvas'), button = document.createElement('button');
  const modes = new Set(['mission-mode']), clicks = [], gradient = { addColorStop() {} };
  const ctx = new Proxy({ measureText: text => ({ width: String(text).length * 7 }), createLinearGradient: () => gradient,
    createRadialGradient: () => gradient }, { get: (object, key) => object[key] || (() => {}) });
  const createElement = document.createElement;
  document.createElement = tag => { const node = createElement(tag); node.getContext = () => ctx; return node; };
  canvas.getClientRects = button.getClientRects = () => [{}];
  document.body.append(canvas, button);
  document.documentElement = { classList: { contains: value => modes.has(value) } };
  const overlay = () => document.body.querySelector('.insertion-cinematic-v188');
  const skip = () => overlay()?.querySelector('.insertion-skip-v188') || null;
  document.querySelector = selector => selector === '#game-canvas' ? canvas : selector === '#retreat-mission' ? button
    : selector.includes('.insertion-skip-v188') ? skip() : selector.includes('.insertion-cinematic-v188') ? overlay() : null;
  const save = returnedFixture({ id: lastId, success }); save.strategy.currentOperation = null;
  const before = JSON.stringify(save), engine = { running: true, mission: { state: 'complete' } };
  const context = createContext({ document, __ATF_GAME__: engine, __ATF_V51__: { saveSystem: { data: save } },
    getComputedStyle: () => ({ visibility: 'visible' }) });
  let now = 0, completed = null;
  const player = new InsertionCinematicPlayerV188({ document, now: () => now, requestFrame: () => {},
    assets: { preload() {}, image: () => null, draw() {} } });
  if (cinematic) {
    const sequence = buildInsertionSequenceV188({ direction: 'extraction', profile: insertionWorldProfileV188(world) });
    assert.ok(sequence.duration > 30, 'The full native extraction exceeds the old click budget.');
    void player.play(sequence).then(reason => { completed = reason; });
    skip().getClientRects = () => [{}];
  }
  const python = String.raw`
import ast,json,sys
from pathlib import Path
tree=ast.parse(Path(sys.argv[1]).read_text());now=0
def rpc(method,**data):
 global now
 print(json.dumps({'method':method,**data}),flush=True)
 response=json.loads(sys.stdin.readline());now=response['now']
 if response.get('error'):raise AssertionError(response['error'])
 return response.get('value')
class Clock:
 def monotonic(self):return now/1000
class Locator:
 def __init__(self,selector):self.selector=selector
 def is_visible(self):return rpc('visible',selector=self.selector)
 def click(self,**kwargs):return rpc('click',selector=self.selector,**kwargs)
class Page:
 def locator(self,selector):return Locator(selector)
 def evaluate(self,expression,arg=None):return rpc('evaluate',expression=expression,arg=arg)
 def wait_for_function(self,expression,arg=None,**kwargs):return rpc('wait',expression=expression,arg=arg,**kwargs)
helpers=[n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='return_after_native_extraction']
assert len(helpers)==1
scope={'time':Clock()};exec(compile(ast.Module(body=helpers,type_ignores=[]),sys.argv[1],'exec'),scope)
try:result={'ok':True,'evidence':scope['return_after_native_extraction'](Page(),'operation-native-return')}
except (AssertionError,TimeoutError) as error:result={'ok':False,'error':str(error)}
print(json.dumps({'method':'complete','result':result}),flush=True)
`;
  const source = fileURLToPath(new URL('./qa-campaign-story-v160.py', import.meta.url));
  const child = spawn('python3', ['-B', '-c', python, source], { stdio: ['pipe', 'pipe', 'pipe'] });
  let stderr = '', result; child.stderr.on('data', chunk => { stderr += chunk; });
  const done = new Promise(resolve => child.on('exit', code => resolve(code))), timer = setTimeout(() => child.kill('SIGKILL'), 10000);
  try {
    for await (const line of createInterface({ input: child.stdout })) {
      const request = JSON.parse(line); let value = null, error;
      if (request.method === 'complete') { result = request.result; continue; }
      try {
        if (request.method === 'evaluate' || request.method === 'wait') {
          value = runInContext('(' + request.expression + ')', context)(request.arg);
          if (request.method === 'wait' && !value) { now += request.timeout || 30000; throw Error('Native readiness was not satisfied within the existing budget.'); }
        } else if (request.method === 'visible') value = Boolean(document.querySelector(request.selector));
        else if (request.method === 'click') {
          if (request.selector === '#retreat-mission' && overlay()) {
            now += request.timeout || 30000; throw Error('Native extraction dialog intercepts the return click.');
          }
          const node = document.querySelector(request.selector); assert.ok(node, 'The public control exists.'); clicks.push(request.selector);
          if (node === button) modes.delete('mission-mode'); else node.onclick();
        } else throw Error('Unexpected driver operation: ' + request.method);
      } catch (caught) { error = caught.message; }
      child.stdin.write(JSON.stringify({ now, value, error }) + '\n');
    }
    assert.equal(await done, 0, stderr); assert.ok(result); assert.equal(JSON.stringify(save), before, 'UI return cannot mutate the receipt fixture.');
    return { result, clicks, completed, exited: !modes.has('mission-mode'), now };
  } finally { clearTimeout(timer); child.kill(); player.stop(); }
}

test('QA native extraction return uses the production skip before the visible return and preserves the receipt', async t => {
  for (const cinematic of [true, false]) {
    const observed = await driveNativeExtractionReturn({ cinematic });
    assert.equal(observed.result.ok, true, JSON.stringify(observed)); assert.equal(observed.exited, true);
    assert.deepEqual(observed.clicks, cinematic ? ['.insertion-cinematic-v188[data-direction="extraction"] .insertion-skip-v188', '#retreat-mission'] : ['#retreat-mission']);
    assert.equal(observed.completed, cinematic ? 'skipped' : null);
    assert.equal(observed.result.evidence.publicSkipUsed, cinematic);
    assert.ok(observed.now < 30000);
  }
  t.diagnostic('Actual Python helper and production InsertionCinematicPlayerV188; declared DOM/Canvas/clock host and terminal save fixture, not a browser journey.');
});

test('QA native extraction return refuses a foreign operation or failed result without clicking', async () => {
  for (const fixture of [{ lastId: 'operation-foreign' }, { success: false }]) {
    const observed = await driveNativeExtractionReturn({ cinematic: false, ...fixture });
    assert.equal(observed.result.ok, false); assert.deepEqual(observed.clicks, []); assert.equal(observed.exited, false);
  }
});

async function driveNativeReturnConsultation({ seen = [], alreadyDebriefed = false, foreignFilm = false,
  operationId = null } = {}) {
  const { save } = await nativeCompletedRun('technical-audit');
  const payment = applyCampaignConsequence(save, campaign, world, { success: true }).storyReturn;
  assert.equal(payment.applied, true); assert.equal(payment.amount, 2);
  save.strategy.plannedCampaignId = alreadyDebriefed ? 'special-narrative-qz17' : campaign.id;
  save.storyCampaignV188.cinematicsSeen = [...seen];
  if (alreadyDebriefed) markStoryDebriefSeenV188(save, campaign.id);
  const values = new Map(), system = new SaveSystem({ getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) });
  system.newGame(1); system.commit(save);
  const expectedOperationId = operationId || system.data.strategy.lastOperation.id;
  const protectedState = () => clone({ clock: system.data.clock, galaxy: system.data.galaxy, crew: system.data.crew,
    archive: system.data.archiveRelayArchivesV122, lastOperation: system.data.strategy.lastOperation,
    currentOperation: system.data.strategy.currentOperation });
  const before = protectedState(), { document, root } = storyDocument(), controls = new Map(), calls = [], gaps = [], errors = [];
  const gradient = { addColorStop() {} }, ctx = new Proxy({ measureText: text => ({ width: String(text).length * 7 }),
    createLinearGradient: () => gradient, createRadialGradient: () => gradient },
  { get: (object, key) => key in object ? object[key] : () => {} });
  const createElement = document.createElement;
  document.createElement = tag => {
    const node = createElement(tag); node.getContext = () => ctx;
    node.getClientRects = () => document.body.contains(node) && !node.hidden ? [{}] : [];
    return node;
  };
  root.getClientRects = () => [{}]; document.documentElement = { lang: 'fr' };
  const add = (id, tag = 'div', value = '') => {
    const node = document.createElement(tag); node.id = id; node.value = value;
    document.body.append(node); controls.set(id, node); return node;
  };
  controls.set('operation-plan', root);
  add('campaign-mode', 'select', 'all'); add('campaign-search', 'input'); add('campaign-list');
  const destination = add('command-world-v110', 'select', world.id), mission = add('command-mission-v110', 'select');
  add('command-mission-status-v110');
  for (const select of [destination, mission]) Object.defineProperty(select, 'innerHTML', {
    set(html) { select.optionValues = [...html.matchAll(/<option value="([^"]*)"/gu)].map(match => match[1]); }
  });
  Object.defineProperty(root, 'innerHTML', { set() {
    root.replaceChildren(); const launch = document.createElement('button');
    launch.id = 'operation-launch'; root.append(launch); controls.set(launch.id, launch);
  } });
  const overlays = () => document.body.querySelectorAll('.cinematic-v188');
  const lookup = selector => {
    if (selector === '[data-panel="command"].active #operation-launch') return controls.get('operation-launch');
    if (selector.startsWith('#')) return controls.get(selector.slice(1)) || null;
    if (selector.startsWith('.cinematic-v188')) {
      const title = selector.match(/\[aria-label="([^"]+)"\]/u)?.[1];
      const overlay = overlays().find(node => !title || node.getAttribute('aria-label') === title);
      return selector.endsWith('.cinematic-skip-v188') ? overlay?.querySelector('.cinematic-skip-v188') || null : overlay || null;
    }
    return document.body.querySelector(selector);
  };
  document.querySelector = lookup;
  let now = 0;
  const player = new CinematicPlayerV188({ document, now: () => now, requestFrame() {}, ImageCtor: null });
  const dependencies = { document, saveSystem: system, clone, deriveStoryCampaignV188, markStoryDebriefSeenV188,
    // The real archive branch coexists with the native two-film return chain.
    FIORINA_CUTS_V114, isFiorinaCampaignV114, fiorinaCutForOperationV114, pendingFiorinaCutV114: 'theatrical',
    markStoryCinematicSeenV188, normalizeStoryCampaignV188, interludeDueV188, STORY_RELAY_CAMPAIGN_ID_V188,
    CINEMATICS_V188, cinematicPlayerV188: player, cinematicReturnSceneV188,
    audio: { scene: 'command', stopMusic() {}, setMusicMoodV188() {}, restoreMoodV188() {} },
    viewAudioSceneV188: () => 'command', hubEngine: { running: false }, engine: { running: false },
    stationReturnOnViewV188: () => false, act5OnViewV188: () => false, colonyReturnOnViewV188: () => false, queensOnViewV188: () => false,
    renderHubStatus() {}, toast: message => errors.push(message),
    CAMPAIGNS: [campaign, CAMPAIGNS.find(entry => entry.id === 'special-narrative-qz17')], WORLDS,
    WEAPONS: [], EQUIPMENT: [], VEHICLES: [], CREW: [],
    getCommandMissionsV110,
    // Xeno Trials V190 (merged line): the ARBITER dossier mounts beside this report; it is never planned here.
    getArbiterMissionV190, mountArbiterDossierV190,
    planArbiterMissionV190() { assert.fail('The QZ-18 return consultation cannot plan an ARBITER mission.'); },
    unlockedCampaignsV188: list => filterQueensCampaignsV188(system.data, filterColonyCampaignsV188(system.data,
      filterAct5CampaignsV188(system.data, filterUnlockedCampaignsV188(system.data, list)))),
    storyStateV188: () => deriveStoryWithAct5V188(system.data, { language: 'fr' }),
    missionNameV188: entry => entry.name, annexNameV188: () => null, annexSettingNoteV188: () => null, ANNEX_NOSTROMO_SISTER_SHIP_V188: { place: '' }, addedOutcomePlanNoticeV188: () => null, addedWrenDetailV188: () => '', renderAddedOutcomesPanelV188() {}, renderSpecialOperationsV67() {}, relabelCampaignFiltersV188() {}, campaignMatchesFilterV188, classifyMissionV188,
    annexUiV188: { onView: () => false, render() {} }, renderColonyReconstructionV188() {}, renderStationFrontV188() {}, renderQueensPanelV188() {}, renderCrewQuestsPanelV188() {}, renderAct5PanelV188() {},
    preserveCampaignStoryReturnV160, preserveConvoyReturnHistoryV162, preserveLetheContinuityV163,
    mountCampaignDebriefV160, mountCampaignDebriefV161, mountConvoyReturnHistoryV162, mountLetheContinuityV163,
    recordCampaignStoryReviewV160, recordLetheContinuityReviewV163, campaignObjectiveLabelV188, researchBonusRowV188: () => '', missionLoadoutVerdictV188, mireArchivePlanNoticeV188, missionClassLabelV188, colonyPreparationCrewV188,
    getOperationBrief: () => ({ crewIds: [], ready: true, risk: 0, hours: 0 }), resolveCrewDefinitionV85: member => member,
    getSpecialOperationByCampaignIdV67: () => null, isSoloSpecialOperationV131: () => true,
    getAlphaBravoStrategicRecoveryV69: () => ({ canAbandon: false }),
    APC_CONVOY_CAMPAIGN_V121: { id: 'other-convoy' }, BLACK_COCOON_CAMPAIGN_V121: { id: 'other-cocoon' },
    ARCHIVE_RELAY_CAMPAIGN_V122: campaign, escapeHtml: String, formatCost: () => '', playerEquipmentNameV188, playerBriefV188, developerModeV110: false, currentLanguageV185: () => 'fr',
    byId: id => controls.get(id) || null,
    launchCampaign() { throw Error('This consultation must never launch a mission.'); }, abandonBlockedOperationV69() {}
  };
  // Execute the app's full return hook, Promise chain, plan/debrief renderers,
  // and native selector handlers. Only navigation, unrelated panels/brief
  // decoration, DOM/Canvas and the clock are represented by this declared host.
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const section = (start, end, offset = 0) => {
    const a = app.indexOf(start, offset), b = app.indexOf(end, a);
    assert.ok(a >= 0 && b > a); return app.slice(a, b);
  };
  const source = [
    section('function markStoryDebriefOnViewV188() {', '\n// V188 prologue cinematics'),
    section('function playStoryCinematicV188(', '\nfunction openPlayerCreatorV84('),
    section('function renderCommandMissionsV110() {', '\nfunction renderStrategy()'),
    section('function renderCampaigns() {', '\nfunction specialOperationStatusV67('),
    section('function renderOperationPlan() {', '\nfunction procurementActionsV62('),
    section("  byId('command-world-v110').onchange", "  globalThis.addEventListener('keydown'", app.indexOf('function bind() {'))
  ].join('\n');
  const native = new Function(...Object.keys(dependencies), `
    let activeView = 'command', creatorOwnerV84 = null, cinematicReturnV188 = null, interludeResumePendingV188 = false;
    ${source}
    return { markStoryDebriefOnViewV188, renderOperationPlan };
  `)(...Object.values(dependencies));
  native.renderOperationPlan();
  if (foreignFilm) void player.play('cin-01');
  const context = createContext({ document, __ATF_V51__: { saveSystem: system },
    getComputedStyle: () => ({ visibility: 'visible' }) });
  const python = String.raw`
import ast,json,sys
from pathlib import Path
tree=ast.parse(Path(sys.argv[1]).read_text());now=0
def rpc(method,**data):
 global now
 print(json.dumps({'method':method,**data}),flush=True)
 response=json.loads(sys.stdin.readline());now=response['now']
 if response.get('error'):raise TimeoutError(response['error'])
 return response.get('value')
class Clock:
 def monotonic(self):return now/1000
class Locator:
 def __init__(self,selector):self.selector=selector
 def is_visible(self):return rpc('visible',selector=self.selector)
 def click(self,**kwargs):return rpc('click',selector=self.selector,**kwargs)
 def select_option(self,value,**kwargs):return rpc('select',selector=self.selector,value=value,**kwargs)
 def wait_for(self,**kwargs):return rpc('locator_wait',selector=self.selector,**kwargs)
 def inner_text(self,**kwargs):return rpc('text',selector=self.selector,**kwargs)
class Page:
 def locator(self,selector):return Locator(selector)
 def evaluate(self,expression,arg=None):return rpc('evaluate',expression=expression,arg=arg)
 def wait_for_function(self,expression,arg=None,**kwargs):return rpc('wait',expression=expression,arg=arg,**kwargs)
def is_check(node,label):
 return isinstance(node,ast.Expr) and isinstance(node.value,ast.Call) and isinstance(node.value.func,ast.Name) and node.value.func.id=='check' and isinstance(node.value.args[0],ast.Constant) and node.value.args[0].value==label
start_label='the actual return aboard keeps the victory receipt and cannot repay it'
end_label='return dialogue distinguishes documented cause and unidentified author'
bodies=[node.body for node in ast.walk(tree) if hasattr(node,'body') and isinstance(node.body,list) and any(is_check(item,start_label) for item in node.body)]
assert len(bodies)==1
body=bodies[0];a=next(i for i,item in enumerate(body) if is_check(item,start_label));b=next(i for i,item in enumerate(body) if is_check(item,end_label))
helpers=[node for node in tree.body if isinstance(node,ast.FunctionDef) and node.name in ['open_plan','select_qz18_return_after_cinematics']]
checks=[]
def check(label,value):
 assert value,label
 checks.append(label)
scope={'time':Clock(),'page':Page(),'returned':{'id':sys.argv[2]},'report':{},'check':check,'open_view':lambda page,view:rpc('open_view',view=view)}
exec(compile(ast.Module(body=helpers,type_ignores=[]),sys.argv[1],'exec'),scope)
try:
 exec(compile(ast.Module(body=body[a+1:b+1],type_ignores=[]),sys.argv[1],'exec'),scope)
 result={'ok':True,'report':scope['report'],'checks':checks}
except (AssertionError,TimeoutError) as error:result={'ok':False,'error':str(error),'report':scope['report'],'checks':checks}
print(json.dumps({'method':'complete','result':result}),flush=True)
`;
  const qaSource = fileURLToPath(new URL('./qa-campaign-story-v160.py', import.meta.url));
  const child = spawn('python3', ['-B', '-c', python, qaSource, expectedOperationId], { stdio: ['pipe', 'pipe', 'pipe'] });
  let stderr = '', result; child.stderr.on('data', chunk => { stderr += chunk; });
  const done = new Promise(resolve => child.on('exit', code => resolve(code))), timer = setTimeout(() => child.kill('SIGKILL'), 10000);
  const flush = async () => { for (let n = 0; n < 8; n++) await Promise.resolve(); };
  try {
    for await (const line of createInterface({ input: child.stdout })) {
      const request = JSON.parse(line); let value = null, error;
      if (request.method === 'complete') { result = request.result; continue; }
      calls.push({ ...request, at: now, plan: system.data.strategy.plannedCampaignId,
        seen: [...system.data.storyCampaignV188.cinematicsSeen], overlays: overlays().map(node => node.getAttribute('aria-label')) });
      try {
        if (request.method === 'open_view') {
          assert.equal(request.view, 'command'); queueMicrotask(native.markStoryDebriefOnViewV188); await flush();
        } else if (request.method === 'evaluate' || request.method === 'wait') {
          const read = () => runInContext('(' + request.expression + ')', context)(request.arg);
          value = read(); if (request.method === 'wait' && !value) { await flush(); value = read(); }
          if (request.method === 'wait' && !value) throw Error('Native return readiness did not satisfy the shared budget.');
        } else {
          const node = lookup(request.selector);
          if (request.method === 'visible') value = Boolean(node?.getClientRects().length);
          else {
            if (!node?.getClientRects().length) throw Error('The requested native control or debrief is absent.');
            if (request.method === 'text') value = node.textContent;
            else if (request.method === 'locator_wait') assert.equal(request.state, 'visible');
            else if (request.method === 'click') {
              assert.equal(node, player.active?.overlay.querySelector('.cinematic-skip-v188'));
              node.onclick(); gaps.push({ overlays: overlays().length, seen: [...system.data.storyCampaignV188.cinematicsSeen] });
            } else if (request.method === 'select') {
              if (overlays().length) throw Error('A native cinematic still owns the public controls.');
              assert.ok(node.optionValues.includes(request.value)); assert.equal(node.disabled, false);
              node.value = request.value; node.onchange({ target: node });
            } else throw Error('Unexpected driver operation: ' + request.method);
          }
        }
      } catch (caught) { error = caught.message; now += request.timeout || 30000; }
      if (!error) now += 17; // Declared transport latency makes remaining-budget checks observable.
      child.stdin.write(JSON.stringify({ now, value, error }) + '\n');
    }
    assert.equal(await done, 0, stderr); assert.ok(result);
    assert.deepEqual(protectedState(), before, 'Films and plan consultation cannot pay, read, deploy or replace this native receipt.');
    assert.deepEqual(errors, []);
    return { result, calls, gaps, now, plan: system.data.strategy.plannedCampaignId,
      seen: [...system.data.storyCampaignV188.cinematicsSeen], overlayCount: overlays().length,
      panel: root.querySelector('[data-campaign-story-return]')?.textContent || null };
  } finally { clearTimeout(timer); child.kill(); player.stop(); await flush(); }
}

test('QA QZ-18 return consultation completes the native two-film chain before selecting its own durable report', async t => {
  for (const fixture of [{}, { seen: ['cin-20'] }, { seen: ['cin-20', 'cin-20-rook'], alreadyDebriefed: true }]) {
    const observed = await driveNativeReturnConsultation(fixture);
    assert.equal(observed.result.ok, true, JSON.stringify(observed));
    assert.equal(observed.plan, campaign.id); assert.equal(observed.overlayCount, 0);
    assert.deepEqual(observed.seen, ['cin-20', 'cin-20-rook']);
    assert.match(observed.panel, /l’identité de son auteur reste inconnue/u);
    const selections = observed.calls.filter(call => call.method === 'select');
    assert.deepEqual(selections.map(call => [call.selector, call.value]), [
      ['#command-world-v110', ''], ['#command-mission-v110', campaign.id]
    ]);
    assert.equal(selections[0].plan, 'special-narrative-qz17', 'The native recommendation must have advanced before the explicit consultation.');
    for (const selection of selections) {
      assert.deepEqual(selection.seen, ['cin-20', 'cin-20-rook']); assert.deepEqual(selection.overlays, []);
    }
    const clicked = observed.calls.filter(call => call.method === 'click');
    assert.equal(clicked.length, 2 - (fixture.seen?.length || 0));
    if (!fixture.seen?.length) assert.deepEqual(observed.gaps[0], { overlays: 0, seen: [] },
      'The real first skip has a transient empty overlay before its Promise commits and starts Rook.');
    const bounded = observed.calls.filter(call => call.timeout !== undefined);
    assert.ok(bounded.length >= 3);
    const deadline = bounded[0].at + bounded[0].timeout, enteredAt = observed.calls.find(call => call.method === 'evaluate').at;
    assert.ok(Math.abs(deadline - enteredAt - 30000) <= 1);
    assert.ok(bounded.every(call => call.timeout > 0 && call.at + call.timeout <= deadline + 1));
    assert.ok(observed.now < 30000);
  }
  t.diagnostic('Actual Python consultation block, native return from GameEngine, app Promise/selector/render functions and CinematicPlayer. Declared DOM/Canvas/clock/navigation host and unrelated panel decoration; not a Chromium journey.');
});

test('QA QZ-18 return consultation refuses a foreign receipt and times out without skipping a foreign film', async () => {
  for (const fixture of [{ operationId: 'operation-foreign' }, { foreignFilm: true, alreadyDebriefed: true }]) {
    const observed = await driveNativeReturnConsultation(fixture);
    assert.equal(observed.result.ok, false, JSON.stringify(observed));
    assert.deepEqual(observed.calls.filter(call => ['click', 'select'].includes(call.method)), []);
    assert.equal(observed.plan, 'special-narrative-qz17');
    if (fixture.foreignFilm) {
      assert.equal(observed.overlayCount, 1); assert.deepEqual(observed.seen, []);
      assert.ok(observed.now <= 30000 + 3 * 17, 'The absent expected film cannot renew the thirty-second consultation budget.');
    }
  }
});

test('gamedev QA reload: exact registered workpost clocks advance only within measured elapsed time', () => {
  assert.deepEqual(HUB_NPC_ANNEX_WORKPOST_ROUTE_DEFINITIONS_V165.map(d => [d.id, d.crewId]),
    [['rook-cctv', 'crew-06-rook'], ['tamsin-proving', 'crew-02-tamsin-velez']]);
  const before = clockGuardFixture();
  const cases = [0, .25, 1.5].map(delta => {
    const after = clone(before);
    for (const [field, route] of serviceClockOwners) after.hub[field].routes[route].actor.time += delta;
    return { before, after, interval: 1.5 };
  });
  for (const result of checkQaServiceClocks(cases).results) {
    assert.equal(result.accepted, true); assert.deepEqual(result.unexpected, []);
    assert.equal(result.evidence.length, 10, 'Preserve the eight original owners and the two registered workpost owners');
    assert.deepEqual(result.allowedPaths, serviceClockOwners.map(([field, route]) => `/hub/${field}/routes/${route}/actor/time`).sort());
  }
});

test('gamedev QA reload: changed identities, missing owners and invalid or excessive clocks are refused', () => {
  const before = clockGuardFixture();
  const mutate = [
    s => { workpostActor(s).crewId = 'crew-unknown'; },
    s => { workpostActor(s, 'tamsin-proving').crewId = 'crew-06-rook'; },
    s => { s.hub.npcAnnexWorkpostRoutesV165.routes['rook-cctv'].actor = null; },
    s => { delete s.hub.npcAnnexWorkpostRoutesV165.routes['tamsin-proving']; },
    ...[null, true, '10', 9, 11.5001].map(value => s => { workpostActor(s).time = value; }),
    s => { delete workpostActor(s).time; }
  ];
  const cases = mutate.map(change => { const after = clone(before); change(after); return { before, after, interval: 1.5 }; });
  for (const interval of [-1, null, true, '1.5']) cases.push({ before, after: clone(before), interval });
  const missingBefore = clone(before); missingBefore.hub.npcAnnexWorkpostRoutesV165.routes['rook-cctv'].actor = null;
  cases.push({ before: missingBefore, after: clone(before), interval: 1.5 });
  const wrongOwner = clone(before); workpostActor(wrongOwner).crewId = 'crew-unknown';
  cases.push({ before: wrongOwner, after: clone(wrongOwner), interval: 1.5 });
  const checked = checkQaServiceClocks(cases, { numberCase: { before, after: clone(before), interval: 1.5 } });
  assert.ok(checked.results.every(result => result.accepted === false && result.evidence.some(row => !row.accepted)),
    'The clock predicate itself must reject each case, even an unchanged but incorrect owner');
  assert.deepEqual(checked.numerical, Array(9).fill(false), 'NaN and infinities in either clock or the measured interval are rejected');
});

test('gamedev QA reload: clock allowances retain every physical route and campaign mutation in protected differences', () => {
  const before = clockGuardFixture();
  const mutations = [
    ['/hub/npcAnnexWorkpostRoutesV165/routes/rook-cctv/actor/x', s => { workpostActor(s).x += 1; }],
    ['/hub/npcAnnexWorkpostRoutesV165/routes/rook-cctv/actor/roomId', s => { workpostActor(s).roomId = 'cctv'; }],
    ['/hub/npcAnnexWorkpostRoutesV165/routes/tamsin-proving/actor/stage', s => { workpostActor(s, 'tamsin-proving').stage = 'walking'; }],
    ['/hub/npcAnnexWorkpostRoutesV165/routes/rook-cctv/nativeHandoff', s => { s.hub.npcAnnexWorkpostRoutesV165.routes['rook-cctv'].nativeHandoff = { observedTravel: true }; }],
    ['/galaxy/resources/research', s => { s.galaxy.resources.research += 1; }],
    ['/hub/systems/morale', s => { s.hub.systems.morale += 1; }],
    ['/crew/0/health', s => { s.crew[0].health -= 1; }],
    ['/clock/hour', s => { s.clock.hour += 1; }],
    ['/statistics/campaigns', s => { s.statistics.campaigns += 1; }],
    ['/archiveRelayArchivesV122/lastReturnV160/ledger/receipt/amount', s => { s.archiveRelayArchivesV122.lastReturnV160.ledger.receipt.amount += 1; }],
    ['/hub/npcAnnexWorkpostRoutesV165/routes/unknown-owner', s => { s.hub.npcAnnexWorkpostRoutesV165.routes['unknown-owner'] = { actor: { crewId: 'crew-06-rook', time: 10.25 } }; }]
  ];
  const cases = mutations.map(([, change]) => {
    const after = clone(before); workpostActor(after).time += .25; change(after);
    return { before, after, interval: 1.5 };
  });
  const results = checkQaServiceClocks(cases).results;
  results.forEach((result, index) => {
    assert.equal(result.accepted, false);
    assert.ok(result.unexpected.some(row => row.path === mutations[index][0]), mutations[index][0]);
  });
});

test('gamedev QA reload: CI diagnostics show bounded deltas without dumping protected snapshots', () => {
  const row = { path: '/hub/' + 'route'.repeat(70), before: { privateSnapshot: 'never copy this object' }, after: 'x'.repeat(500) };
  const diagnostic = { unexpectedDifferences: Array(30).fill(row),
    preciseSessionExceptions: Array(12).fill({ ...row, accepted: false }),
    ledgerBefore: { receipt: 2 }, ledgerAfter: { receipt: 3 },
    durableLedgersBefore: { receipt: 2 }, durableLedgersAfter: { receipt: 2 }, subjectsBefore: ['RELU'], subjectsAfter: ['RELU'] };
  const result = checkQaServiceClocks([], { diagnostic }).diagnostic;
  assert.equal(result.unexpectedDifferenceCount, 30); assert.equal(result.rejectedClockCount, 12);
  assert.equal(result.unexpectedDifferences.length, 6); assert.equal(result.rejectedClocks.length, 6);
  assert.equal(result.ledgerStable, false); assert.equal(result.durableLedgersStable, true); assert.equal(result.subjectsStable, true);
  for (const entry of [...result.unexpectedDifferences, ...result.rejectedClocks]) {
    assert.equal(entry.path.length, 180); assert.equal(entry.after.length, 120);
    assert.deepEqual(entry.before, { type: 'object', keys: 1 });
  }
  assert.ok(JSON.stringify(result).length < 5000);
  assert.doesNotMatch(JSON.stringify(result), /privateSnapshot|never copy this object/);
});
