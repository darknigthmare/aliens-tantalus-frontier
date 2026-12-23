// V188 spec 016 — the annex campaigns 2-5 walked through their own rules: unlocking, call, arcs, locks, decisions,
// crises, endings, passengers, quests, messages, panel, UI, cinematics. Fixtures: devtools/dev-fixtures-v188.js (the
// game's launch gates and result functions; jumps topped up with fuel; missions are completed, not played: they are
// played in verify-annex-missions-v188.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDevSaveV188, devAnnexWalkV188, devCompleteCampaignV188 } from '../devtools/dev-fixtures-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import * as A from '../src/annex-campaigns-v188.js';
import { ANNEX_CAMPAIGNS_V188, ANNEX_MISSIONS_V188, annexMissionPairsV188 } from '../src/annex-missions-v188.js';
import { ANNEX_WORLDS_V188, ANNEX_WORLD_PAIRS_V188 } from '../src/annex-worlds-v188.js';
import { ANNEX_CINEMATICS_V188, ANNEX_CINEMATIC_IDS_V188, ANNEX_CALL_CINEMATICS_V188, ANNEX_SCENE_IDS_V188, drawAnnexSceneV188 } from '../src/annex-cinematics-v188.js';
import { AnnexSceneLoaderV188 } from '../src/annex-scene-plates-v188.js';
import { CINEMATICS_V188 } from '../src/story-cinematics-v188.js';
import { ANNEX_CREW_QUESTS_V188 } from '../src/annex-crew-quests-v188.js';
import { acceptCrewQuestV188, answerCrewQuestStepV188, applyCrewQuestOperationResultV188, crewQuestActionsV188, turnInCrewQuestV188 } from '../src/crew-quests-v188.js';
import { createAnnexCampaignsUiV188 } from '../src/annex-campaigns-ui-v188.js';
import { queensWorldHiddenV188 } from '../src/side-campaign-queens-v188.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { WORLDS } from '../src/content.js';
import { landingSiteCatalogueV188 } from '../src/landing-sites-v188.js';
import { travelMessagesListV188, pushCampaignTravelMessageV188 } from '../src/travel-messages-v188.js';
import { autoTranslateV185, loadCatalogV185, registerCatalogPairsV188 } from '../src/i18n-auto-v185.js';
import { setLanguageV185 } from '../src/i18n-v185.js';
import { createHubCrisis } from '../src/world-crisis-core.js';

const clone = value => structuredClone(value), ledger = () => ({ completed: [], injections: new Set() });
const recipe = buildDevCatalogV188().find(entry => entry.id === 'annex-fever-call').launch;
const base = buildDevSaveV188({ ...recipe, annex: null }).save;
const walk = (id, until, choices) => devAnnexWalkV188(clone(base), ledger(), id, until, choices);
const readScenes = save => { for (let guard = 0; guard < 12; guard += 1) { const beat = A.annexBeatV188(save, 'fr'); if (beat?.kind !== 'scene') return; A.settleAnnexBeatV188(save, beat); } };
const both = (text, where) => { assert.ok(text?.fr && text?.en, where); assert.notEqual(text.fr.length, 0); };

test('nothing opens before its time: Act V, then the first side campaign, then the number of campaigns the bible asks for', () => {
  const fresh = createDefaultSave(1);
  assert.equal(A.annexCallDueV188(fresh), null);
  for (const def of ANNEX_CAMPAIGNS_V188) { assert.equal(A.annexUnlockedV188(fresh, def.id), false); assert.equal(A.annexLockV188(fresh, def.missions[0].id).reason, 'main'); }
  assert.deepEqual(A.filterAnnexCampaignsV188(fresh, ANNEX_MISSIONS_V188.map(entry => entry.catalog)), []);
  assert.deepEqual(ANNEX_CAMPAIGNS_V188.map(def => A.annexUnlockedV188(base, def.id)), [true, true, false, false], 'fever and synth follow the Season of Queens');
  const noQueens = clone(base); noQueens.sideCampaignsV188 = null; assert.equal(A.annexCallDueV188(noQueens), null, 'the first call is answered first');
});

test('one call at a time, a few days apart, filed in the message journal, and the world leaves the shadows with its arc', () => {
  const save = clone(base), clemence = WORLDS.find(world => world.id === 'world-71-clemence');
  assert.equal(queensWorldHiddenV188(save, clemence), true);
  save.clock.day += 1; const early = A.annexCallDueV188(save);
  save.clock.day += 3; assert.ok(A.annexCallDueV188(save), 'due after the gap'); assert.ok(early === null || early === 'fever');
  const id = A.annexCallDueV188(save), message = A.receiveAnnexCallV188(save);
  assert.equal(pushCampaignTravelMessageV188(save, message) !== false, true);
  const text = A.annexMessageTextV188(message); both(text.from, 'from'); both(text.body, 'body');
  assert.ok(travelMessagesListV188(save, 'fr').some(entry => JSON.stringify(entry).includes(text.from.fr)));
  assert.equal(A.annexCallDueV188(save), null, 'no second call while one waits');
  assert.equal(A.annexLockV188(save, `${id}-1-1-pluie`)?.reason, 'call');
  assert.equal(A.acceptAnnexCallV188(save, id), true); assert.equal(A.acceptAnnexCallV188(save, id), false, 'once');
  const late = walk('fever', 'fever-2-1-arrimage'); assert.equal(queensWorldHiddenV188(late, clemence), false);
});

const outcomes = ANNEX_CAMPAIGNS_V188.flatMap(def => Object.keys(def.ending.options).map(ending => [def, ending]));
for (const [def, ending] of outcomes) test(`${def.id}: the « ${ending} » ending is reachable, paid once and survives a reload`, () => {
  const extra = def.id === 'bench' ? { annexRecords: {} } : {};
  const save = walk(def.id, def.ending.fromResult ? def.ending.after : 'ending', { ...extra, hiveEnding: ending });
  if (def.id === 'bench') for (const id of ['bench-a-cages', 'bench-a-bishop']) if (!A.annexLockV188(save, id)) devCompleteCampaignV188(save, id, ledger());
  readScenes(save);
  if (def.ending.fromResult) devCompleteCampaignV188(save, def.ending.after, ledger(), { hiveEnding: ending });
  else {
    const beat = A.annexBeatV188(save, 'fr'); assert.equal(beat.kind, 'ending');
    const option = def.ending.options[ending];
    if (option.when && !beat.options.some(entry => entry.id === ending)) {
      assert.match(beat.text, new RegExp(option.why.fr.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 'a closed option says why'); assert.equal(A.settleAnnexBeatV188(save, beat, ending).ok, false);
      return;
    }
    assert.equal(A.settleAnnexBeatV188(save, beat, ending).ok, true); assert.equal(A.settleAnnexBeatV188(save, beat, ending).ok, false, 'once');
  }
  assert.equal(A.annexStateV188(save, def.id).ending, ending);
  const last = []; for (let guard = 0; guard < 12; guard += 1) { const beat = A.annexBeatV188(save, 'fr'); if (!beat || beat.campaign !== def.id) break; last.push(beat); assert.equal(A.settleAnnexBeatV188(save, beat, beat.options[0].id).ok, true); }
  const film = last.find(beat => beat.id === 'ending'); assert.ok(film?.text); assert.equal(film.cinematic, def.ending.options[ending].cinematic);
  for (const lang of ['fr', 'en']) assert.ok(A.annexSnapshotV188(save, lang).find(view => view.id === def.id).notes.some(note => note.includes(def.ending.options[ending].title[lang])));
  const again = migrateSave(JSON.parse(JSON.stringify(save))); assert.deepEqual(again.annexCampaignsV188, save.annexCampaignsV188);
  const crisis = def.crises.find(entry => entry.when(A.annexStateV188(save, def.id)));
  assert.equal(A.annexCompleteV188(save, def.id), !crisis, crisis ? 'the crisis it causes comes first' : 'complete');
  if (crisis) {
    const notice = A.syncAnnexCrisesV188(save, createHubCrisis); both(notice.notice, crisis.id); assert.equal(save.hub.activeCrisis.id, notice.crisisId);
    assert.equal(A.resolveAnnexCrisisV188(save, notice.crisisId, 'resolved'), true); assert.equal(A.resolveAnnexCrisisV188(save, notice.crisisId, 'resolved'), false);
    assert.equal(A.annexCompleteV188(save, def.id), true);
  }
});

test('the full file opens the ICC ending of the Test Bench', () => {
  const save = clone(base); for (const id of ['synth', 'builders', 'bench']) devAnnexWalkV188(save, ledger(), id, id === 'bench' ? 'ending' : 'complete', { annexRecords: { 'bench-3-5-halloran': { halloran: 'arrest' } } }); const before = A.annexEvidenceV188(save).count;
  assert.ok(before >= 1 && before <= A.ANNEX_CAMPAIGN_RULES_V188.evidenceTotal);
  for (const [id, missions] of Object.entries({ synth: ['synth-a-hyperdyne'], builders: ['builders-a-viret'], fever: ['fever-a-moreau'], bench: ['bench-a-cages'] })) save.annexCampaignsV188.campaigns[id].done.push(...missions); // injection: side missions marked done
  assert.ok(A.annexEvidenceV188(save).count > before); readScenes(save);
  const beat = A.annexBeatV188(save, 'en'), open = beat.options.map(entry => entry.id); assert.ok(open.includes('file'), open.join()); assert.equal(A.settleAnnexBeatV188(save, beat, 'file').ok, true);
});

test('locks: orbit, order, arc, decision; a replay or a mission out of turn records nothing', () => {
  const save = walk('fever', 'fever-1-2-triage');
  assert.equal(A.annexLockV188(save, 'fever-1-3-reservoirs').reason, 'previous'); assert.equal(A.annexLockV188(save, 'fever-1-1-pluie').reason, 'done'); assert.equal(A.annexLockV188(save, 'fever-2-1-arrimage').reason, 'arc');
  assert.equal(A.applyAnnexOperationResultV188(save, { success: true, campaignId: 'fever-1-4-cavite' }), null); assert.equal(A.applyAnnexOperationResultV188(save, { success: true, campaignId: 'fever-1-1-pluie' }), null);
  assert.equal(A.applyAnnexOperationResultV188(save, { success: false, campaignId: 'fever-1-2-triage' }), null);
  save.galaxy.shipWorldIdV116 = 'world-05-lethe'; const lock = A.annexLockV188(save, 'fever-1-2-triage'); assert.equal(lock.reason, 'orbit'); both(lock.text, 'orbit');
  for (const chapter of A.ANNEX_CHAPTER_IDS_V188) assert.equal(A.annexLockV188(createDefaultSave(1), chapter), null, `${chapter} stays open (RN-8)`);
});

test('infected colonists let aboard at the triage hatch into a crisis; careful sorting avoids it', () => {
  const careless = walk('fever', 'fever-1-3-reservoirs', { annexRecords: { 'fever-1-2-triage': { infected: 2 } } }), careful = walk('fever', 'fever-1-3-reservoirs', { annexRecords: { 'fever-1-2-triage': { infected: 0 } } });
  assert.ok(careless.annexCampaignsV188.campaigns.fever.crises.boarded); assert.equal(careful.annexCampaignsV188.campaigns.fever.crises.boarded, undefined);
});

test('the colony post leaves one early dose after Noor’s treatment, once, before Moreau’s protocol', () => {
  const save = walk('fever', 'fever-1-3-reservoirs'), before = save.annexCampaignsV188.treatments, done = save.annexCampaignsV188.campaigns.fever.done;
  assert.equal(before, done.includes('fever-a-noor') ? 1 : 0);
  if (!done.includes('fever-a-noor')) A.applyAnnexOperationResultV188(save, { success: true, campaignId: 'fever-a-noor' });
  assert.equal(save.annexCampaignsV188.treatments, 1); A.applyAnnexOperationResultV188(save, { success: true, campaignId: 'fever-a-noor' }); assert.equal(save.annexCampaignsV188.treatments, 1);
});

test('a hostile or damaged save field never grants anything', () => {
  for (const raw of [null, 7, [], { campaigns: 'x' }, { treatments: 1e9, campaigns: { fever: { phase: 'done', done: ['fever-3-4-reseau'], ending: 'fire' } } }, { campaigns: { bench: { phase: 'accepted', ending: 'file', done: [], passenger: 'aboard', scenesSeen: ['ending'] } } }]) {
    const state = A.normalizeAnnexCampaignsV188(raw); assert.ok(state.treatments <= A.ANNEX_CAMPAIGN_RULES_V188.treatmentsMax);
    for (const entry of Object.values(state.campaigns)) { assert.equal(entry.ending, null); assert.equal(entry.passenger, null); }
    assert.deepEqual(A.normalizeAnnexCampaignsV188(state), state, 'stable');
  }
  const old = createDefaultSave(1); delete old.annexCampaignsV188; assert.deepEqual(migrateSave(old).annexCampaignsV188, A.createAnnexCampaignsV188());
});

test('passengers: their gift is paid at each successful operation, only when they came aboard', () => {
  const save = walk('fever', 'fever-2-4-coeur'), state = A.annexStateV188(save, 'fever'); assert.equal(state.passenger, 'aboard');
  const before = save.galaxy.resources.medical; A.applyAnnexOperationResultV188(save, { success: true, campaignId: 'autre' }); assert.equal(save.galaxy.resources.medical, before + 1);
  A.applyAnnexOperationResultV188(save, { success: false, campaignId: 'autre' }); assert.equal(save.galaxy.resources.medical, before + 1);
});

test('the twelve quests are offered at their moment, finish, and remember a decision', () => {
  const save = clone(base); assert.equal(ANNEX_CREW_QUESTS_V188.length, 12);
  for (const quest of ANNEX_CREW_QUESTS_V188) assert.equal(quest.available(save), false, `${quest.id} waits`);
  for (const id of ['synth', 'builders', 'bench']) devAnnexWalkV188(save, ledger(), id, 'complete', { annex: { isolation: 'partial', echoa: 'convince' } });
  for (const id of ['synth-a-bishop', 'fever-a-park', 'builders-a-david', 'bench-a-bishop']) { const campaign = A.annexCampaignOfV188(id); if (!save.annexCampaignsV188.campaigns[campaign].done.includes(id)) save.annexCampaignsV188.campaigns[campaign].done.push(id); } // injection: side missions marked done
  for (const quest of ANNEX_CREW_QUESTS_V188) for (const [index] of (quest.steps || [0]).at(-1).options?.filter(option => option.correct).entries() || [[0]]) {
    const copy = clone(save); for (const key of ['title', 'offer', 'where', 'after', 'completion']) both(quest[key], `${quest.id}.${key}`);
    assert.ok(copy.crew.some(member => member.id === quest.crewId), quest.crewId);
    assert.ok(crewQuestActionsV188(copy, quest.crewId, 'en').some(entry => entry.id === quest.id && entry.action === 'accept'), quest.id); assert.equal(acceptCrewQuestV188(copy, quest.id), true);
    if (quest.kind === 'components') { for (let i = 0; i < quest.components; i += 1) applyCrewQuestOperationResultV188(copy, { success: true, worldId: 'world-32-khepri-forge' }); assert.equal(turnInCrewQuestV188(copy, quest.id).ok, true); continue; }
    let result; for (const step of quest.steps) { both(step.prompt, quest.id); both(step.explain, quest.id); const right = step.options.filter(option => option.correct); result = answerCrewQuestStepV188(copy, quest.id, (step === quest.steps.at(-1) ? right[index] : right[0]).id, 'fr'); assert.equal(result.correct, true); }
    assert.equal(result.done, true); if (quest.completionFor) assert.notEqual(result.completion, quest.completion.fr, `${quest.id} answers the decision`);
  }
});

test('every cinematic named by a campaign exists, is bilingual and draws; every dialog picture draws', () => {
  const calls = []; const gradient = { addColorStop() {} };
  const ctx = new Proxy({}, { get: (target, key) => key in target ? target[key] : /Gradient$/.test(String(key)) ? () => gradient : key === 'measureText' ? () => ({ width: 1 }) : (...args) => { calls.push([key, args]); }, set: (target, key, value) => { target[key] = value; return true; } });
  const named = new Set([...Object.values(ANNEX_CALL_CINEMATICS_V188), 'cin-mire-interrompu']); // the last one: return of the archives (§26.1), annex-campaigns-ui-v188.js
  for (const def of ANNEX_CAMPAIGNS_V188) { Object.values(def.cinematics).forEach(id => named.add(id)); def.choices.forEach(choice => choice.cinematic && named.add(choice.cinematic)); Object.values(def.ending.options).forEach(option => named.add(option.cinematic)); }
  assert.deepEqual([...named].sort(), [...ANNEX_CINEMATIC_IDS_V188].sort(), 'none missing, none orphaned');
  for (const id of ANNEX_CINEMATIC_IDS_V188) { assert.equal(CINEMATICS_V188[id], ANNEX_CINEMATICS_V188[id]); for (const shot of CINEMATICS_V188[id].shots) { if (shot.caption) both(shot.caption, id); if (shot.line) both(shot.line.text, id); if (shot.kind === 'annex-shot') assert.ok(ANNEX_SCENE_IDS_V188.includes(shot.scene), shot.scene); } }
  for (const scene of ANNEX_SCENE_IDS_V188) for (const progress of [0, .5, 1]) { calls.length = 0; assert.equal(drawAnnexSceneV188(ctx, scene, progress, 1), true); assert.ok(calls.length > (progress ? 12 : 3), scene); for (const [key, args] of calls) for (const value of args) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${scene} ${String(key)}`); }
  const loader = new AnnexSceneLoaderV188({ ImageCtor: class { complete = true; naturalWidth = 1774; naturalHeight = 887; } }); for (const art of new Set(ANNEX_CAMPAIGNS_V188.flatMap(def => [def.art, def.ending.art, ...def.choices.map(choice => choice.art), ...def.missions.map(entry => entry.art)]).filter(Boolean))) { const slot = `annex-${art}`; loader.preload([slot]); calls.length = 0; assert.equal(loader.draw(ctx, slot, 640, 280), true); assert.ok(calls.some(([key]) => key === 'drawImage'), art); }
});

test('the English screens have a translation for every name and text of the campaigns and worlds', async () => {
  registerCatalogPairsV188([...ANNEX_WORLD_PAIRS_V188, ...annexMissionPairsV188()]); await loadCatalogV185(); setLanguageV185('en');
  for (const mission of ANNEX_MISSIONS_V188) { assert.equal(autoTranslateV185(mission.catalog.name), mission.nameEn); assert.equal(autoTranslateV185(mission.catalog.summary), mission.summary.en); assert.deepEqual(landingSiteCatalogueV188(mission.catalog), [], 'one staged arrival'); }
  for (const world of ANNEX_WORLDS_V188) assert.ok(ANNEX_WORLD_PAIRS_V188.some(([fr]) => fr === world.description), world.id);
  setLanguageV185('fr');
});

test('the briefing table: call, « later », accept, return scene; the panel lists what the player knows', async () => {
  class Node { constructor(tag) { this.tag = tag; this.dataset = {}; this.children = []; this.listeners = {}; } append(...nodes) { this.children.push(...nodes); } replaceChildren(...nodes) { this.children = nodes; } addEventListener(type, run) { this.listeners[type] = run; } get all() { return [this, ...this.children.flatMap(child => child.all)]; } }
  let save = clone(base), dialog = null, films = []; save.clock.day += 6;
  const ui = createAnnexCampaignsUiV188({ document: { createElement: tag => new Node(tag) }, save: () => save, language: () => 'fr', commitCandidate: mutate => { const candidate = clone(save), result = mutate(candidate); if (result === false) return false; save = candidate; return result ?? true; },
    openDialog: options => { dialog = options; return { dialog: null }; }, playCinematic: async id => { films.push(id); return true; }, pushMessage: pushCampaignTravelMessageV188, createCrisis: createHubCrisis, fuelTo: () => 12, daysTo: () => 9, toast() {}, renderAll() {} });
  const settle = () => new Promise(resolve => setTimeout(resolve, 0)), close = () => { const { onClose } = dialog; dialog = null; onClose(); };
  const host = new Node('section'); ui.render(host); assert.equal(host.all.filter(node => node.dataset.annexCampaignV188).length, 4);
  assert.equal(ui.onView(), true); await settle(); assert.deepEqual(films, ['cin-cf-01']); assert.match(dialog.text, /9 jours, 12 de carburant/);
  dialog.onChoose('later'); close(); assert.equal(ui.onView(), false, 'later: it does not insist'); ui.render(host);
  const button = host.all.find(node => node.dataset.annexCallV188); button.listeners.click(); assert.ok(dialog); assert.ok(dialog.onChoose('accept').text); close();
  assert.equal(A.annexStateV188(save, 'fever').phase, 'accepted'); assert.equal(ui.onView(), false);
  save = walk('fever', 'arrival'); assert.equal(ui.onView(), true); assert.equal(dialog.slot.startsWith('annex-'), true); assert.ok(save.annexCampaignsV188.campaigns.fever.scenesSeen.includes('arrival-1'), 'recorded before it shows'); close();
  ui.render(host); assert.ok(host.all.some(node => node.dataset.annexStepV188 === 'fever-1-1-pluie'));
});
