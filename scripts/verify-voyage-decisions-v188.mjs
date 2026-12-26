// V188 spec 015 — owner decisions of 2026-11-28 on the voyage: V-1 (a new game starts above Cocyte), V-5 (the
// stowaway becomes a ship NPC with a crew quest, or writes once after being put ashore) and the phone star chart
// (pinch and drag on the same chart as the desktop). Landing sites (V-7) have their own suite,
// scripts/verify-landing-sites-v188.mjs. Fixtures: createDefaultSave with the onboarding marked done (as the
// voyage suite does); a mid-route wake forced through `voyageV188.forceWake` (the declared dev field). Hub and
// chart inputs are driven through the production mixin and the production pointer handler on a fake host.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { WORLDS } from '../src/content.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { inspectSaveSlotV78 } from '../src/save-profile-v78.js';
import { getJumpReadinessV115, getShipWorldIdV116 } from '../src/galaxy-jump-v115.js';
import { confirmVoyageV188, departVoyageV188, arriveVoyageV188, completeWakeAboardV188, resolveWakeChoiceV188, normalizeVoyageV188, voyageStateV188 } from '../src/voyage-v188.js';
import { deliverTravelMessagesV188, travelMessagesListV188, normalizeTravelMessagesV188 } from '../src/travel-messages-v188.js';
import { VOYAGE_STOWAWAY_QUEST_V188, VOYAGE_STOWAWAY_ID_V188, VOYAGE_STOWAWAY_NPC_V188, stowawayAboardV188, voyageStowawayV188 } from '../src/voyage-stowaway-v188.js';
import { crewQuestActionsV188, acceptCrewQuestV188, crewQuestStepV188, answerCrewQuestStepV188, crewQuestDoneV188, crewQuestsSnapshotV188, crewQuestNotesV188 } from '../src/crew-quests-v188.js';
import { driftContractsV188, pressingContractsV188, pressingReportLinesV188, applyPressingContractResultV188, pressingMarkV188 } from '../src/contract-drift-v188.js';
import { withHubVoyageV188 } from '../src/hub-voyage-v188.js';
import { bindChartInputV188, createChartViewV188 } from '../src/star-map-view-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import { buildDevSessionV188, DEV_PROFILE_KEY_V188 } from '../devtools/dev-fixtures-v188.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const COCYTE = 'world-05-lethe', ACHERON = 'world-01-acheron-lv-426', NACRE = 'world-31-nacre-7';
const world = id => WORLDS.find(entry => entry.id === id);
function ready() {
  const save = createDefaultSave(1);
  save.createdAt = 1700000000000; save.needsPlayerCreationV84 = false;
  save.galaxy.unlockedWorldIds = [...new Set([...save.galaxy.unlockedWorldIds, NACRE])];
  return save;
}

// —— V-1 ——
test('V-1: a new game orbits Cocyte, the first jump to Acheron stays possible, older saves keep their orbit', () => {
  const fresh = createDefaultSave(1);
  assert.equal(fresh.galaxy.shipWorldIdV116, COCYTE); assert.equal(getShipWorldIdV116(fresh), COCYTE);
  assert.equal(fresh.worldId, WORLDS[0].id, 'the selected theatre is unchanged; only the orbit moves');
  assert.equal(migrateSave(JSON.parse(JSON.stringify(fresh)), 1).galaxy.shipWorldIdV116, COCYTE);
  const save = ready(), readiness = getJumpReadinessV115(save, world(ACHERON), WORLDS);
  assert.deepEqual(readiness.reasons, [], 'Cocyte → Acheron is a jump the player can confirm');
  assert.ok(readiness.fuel > 0);
  // An existing save is never moved: its own orbit, or (older still) its theatre.
  const old = JSON.parse(JSON.stringify(createDefaultSave(1))); old.galaxy.shipWorldIdV116 = ACHERON;
  assert.equal(migrateSave(old, 1).galaxy.shipWorldIdV116, ACHERON);
  const older = JSON.parse(JSON.stringify(createDefaultSave(1))); delete older.galaxy.shipWorldIdV116; older.worldId = ACHERON;
  assert.equal(migrateSave(older, 1).galaxy.shipWorldIdV116, ACHERON);
  assert.equal(inspectSaveSlotV78(JSON.stringify(migrateSave(fresh, 1))).status, 'ready');
});

// —— V-5 ——
function wake(save, choice) {
  save.voyageV188 = { ...voyageStateV188(save), forceWake: 'stowaway' };
  confirmVoyageV188(save, world(NACRE), WORLDS);
  assert.equal(departVoyageV188(save, WORLDS).status, 'wake');
  assert.equal(completeWakeAboardV188(save), true);
  resolveWakeChoiceV188(save, choice);
  return arriveVoyageV188(save, WORLDS, 1800000000000);
}
test('V-5: entered on the manifest, the stowaway stays aboard and offers a short crew quest through the quest rules', () => {
  const save = ready();
  assert.equal(stowawayAboardV188(save), false);
  assert.equal(crewQuestActionsV188(save, VOYAGE_STOWAWAY_ID_V188).length, 0, 'no quest before the wake');
  assert.equal(wake(save, 'enlist').status, 'arrived');
  assert.deepEqual(voyageStowawayV188(save), { fate: 'aboard', day: voyageStowawayV188(save).day, jump: 0, worldId: null, messaged: false });
  assert.equal(stowawayAboardV188(migrateSave(JSON.parse(JSON.stringify(save)), 1)), true, 'kept across a reload');
  assert.equal(crewQuestActionsV188(save, VOYAGE_STOWAWAY_ID_V188)[0].action, 'accept');
  assert.equal(acceptCrewQuestV188(save, VOYAGE_STOWAWAY_QUEST_V188.id), true);
  assert.equal(crewQuestStepV188(save, VOYAGE_STOWAWAY_QUEST_V188.id, 'en').total, 2);
  const research = save.galaxy.resources.research;
  assert.equal(answerCrewQuestStepV188(save, 'ship-stowaway', 'customs').correct, false, 'a wrong reading costs nothing');
  assert.equal(answerCrewQuestStepV188(save, 'ship-stowaway', 'asphodele').done, false);
  const last = answerCrewQuestStepV188(save, 'ship-stowaway', 'inside', 'en');
  assert.equal(last.done, true); assert.match(last.completion, /QZ17 dossier/);
  assert.equal(save.galaxy.resources.research, research + 3, '[PROPOSÉ] research paid once');
  assert.equal(crewQuestDoneV188(save, 'ship-stowaway'), true);
  assert.equal(crewQuestsSnapshotV188(save, 'fr').find(entry => entry.id === 'ship-stowaway').status, 'done');
  assert.ok(crewQuestNotesV188(save, 'fr').some(note => /Ilan Varga/.test(note)));
  for (const lang of ['fr', 'en']) for (const field of ['title', 'where', 'offer', 'completion']) assert.ok(VOYAGE_STOWAWAY_QUEST_V188[field][lang], `${field}.${lang}`);
});
test('V-5: confined, he is put ashore at the next stop and writes once, on a later trip', () => {
  const save = ready(), first = wake(save, 'confine');
  assert.equal(first.status, 'arrived');
  const ashore = voyageStowawayV188(save);
  assert.equal(ashore.fate, 'ashore'); assert.equal(ashore.worldId, NACRE); assert.equal(ashore.jump, 1);
  assert.equal(deliverTravelMessagesV188(save, first).some(message => message.kind === 'stowaway'), false, 'not on the trip that set him ashore');
  assert.equal(crewQuestActionsV188(save, VOYAGE_STOWAWAY_ID_V188).length, 0, 'no quest: he is not aboard');
  // A later trip: back to Cocyte.
  confirmVoyageV188(save, world(COCYTE), WORLDS);
  assert.equal(departVoyageV188(save, WORLDS).status, 'asleep');
  const second = arriveVoyageV188(save, WORLDS, 1800001000000);
  const added = deliverTravelMessagesV188(save, second);
  const letter = added.find(message => message.kind === 'stowaway');
  assert.ok(letter); assert.equal(letter.worldId, NACRE); assert.equal(letter.values.ashore, ashore.day);
  assert.equal(voyageStowawayV188(save).messaged, true);
  const text = travelMessagesListV188(save, 'en', id => world(id)?.name || id).find(entry => entry.kind === 'stowaway');
  assert.match(text.from, /Ilan Varga/); assert.match(text.body, new RegExp(`day ${ashore.day}`));
  assert.ok(travelMessagesListV188(save, 'fr', id => id).find(entry => entry.kind === 'stowaway').body.startsWith('« Message du jour'));
  assert.ok(normalizeTravelMessagesV188(JSON.parse(JSON.stringify(save.travelMessagesV188))).messages.some(message => message.kind === 'stowaway' && message.values.ashore === ashore.day));
  // Once only.
  confirmVoyageV188(save, world(NACRE), WORLDS); departVoyageV188(save, WORLDS);
  assert.equal(deliverTravelMessagesV188(save, arriveVoyageV188(save, WORLDS, 1800002000000)).some(message => message.kind === 'stowaway'), false);
  // Additive normalisation: unknown fates and forged fields drop.
  assert.equal(normalizeVoyageV188({ stowaway: { fate: 'king' } }).stowaway, null);
  assert.deepEqual(normalizeVoyageV188({ stowaway: { fate: 'aboard', worldId: NACRE, messaged: true, day: 3, jump: 2 } }).stowaway, { fate: 'aboard', day: 3, jump: 2, worldId: null, messaged: false });
  assert.equal(normalizeVoyageV188({}).stowaway, null);
});
test('V-5: aboard, the hub offers him in the vehicle bay (E reports the contact; the slot is drawn with primitives)', () => {
  class Base { nearestInteraction() { return null; } interact() { this.base = true; } drawInteractionProp() { return 'base'; } update() {} drawPlayer() {} currentRoom() { return { id: this.room }; } }
  const Hub = withHubVoyageV188(Base), hub = new Hub(), actions = [];
  Object.assign(hub, { running: true, room: VOYAGE_STOWAWAY_NPC_V188.roomId, state: { deck: VOYAGE_STOWAWAY_NPC_V188.deck }, onAction: action => actions.push(action),
    player: { x: VOYAGE_STOWAWAY_NPC_V188.x - 10, w: 40, h: 92, alive: true } });
  hub.setVoyageStateV188({ stowawayAboard: false });
  assert.equal(hub.voyageContactV188(), null);
  hub.setVoyageStateV188({ stowawayAboard: true, labels: { stowaway: 'E : PARLER À ILAN VARGA' } });
  assert.equal(hub.nearestInteraction().action, 'voyage:stowaway'); assert.equal(hub.nearestInteraction().description, 'E : PARLER À ILAN VARGA');
  hub.interact(); assert.equal(actions[0].action, 'voyage:stowaway');
  const calls = []; const ctx = new Proxy({}, { get: (_, key) => (...args) => calls.push(key), set: () => true });
  hub.drawInteractionProp(ctx, { id: VOYAGE_STOWAWAY_NPC_V188.roomId });
  assert.ok(calls.includes('fillRect') && calls.includes('fillText'));
  const ui = read('src/voyage-ui-v188.js');
  assert.match(ui, /if \(interaction\?\.action === 'voyage:stowaway'\) \{ openStowaway\(\); return true; \}/);
  assert.match(ui, /acceptCrewQuestV188\(candidate, quest\.id\)/); assert.match(ui, /answerCrewQuestStepV188\(candidate, quest\.id/);
});

// —— Phone chart ——
test('phone: the same chart with pinch and drag; the tap that ends a gesture selects nothing; keyboard and wheel unchanged', () => {
  const css = read('styles.css');
  assert.doesNotMatch(css, /\.star-chart-canvas-v188, \.chart-controls-v188, \.chart-help-v188, \.landmark-node-v188 \{ display: none; \}/);
  assert.doesNotMatch(css, /left: calc\(\(var\(--cell-col/, 'no snapped grid: the chart positions on phones too');
  assert.match(css, /\.star-map \{ touch-action: none; cursor: grab; \}/); assert.doesNotMatch(css, /\.star-map \{ touch-action: auto; cursor: auto; \}/);
  assert.match(css, /\.chart-controls-v188 \.button \{ min-width: 44px; min-height: 44px;/);
  assert.match(css, /galaxy-layout\.world-sheet-open-v188 #world-detail \{/, 'the bottom sheet stays');
  // Production pointer handler on a fake host.
  const listeners = {}, host = { dataset: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 520 }),
    addEventListener: (name, fn) => { listeners[name] = fn; }, removeEventListener: () => {} };
  const view = createChartViewV188(), size = () => ({ W: 390, H: 520 }); let changes = 0;
  bindChartInputV188(host, { view: () => view, size, changed: () => changes++ });
  const p = (id, x, y, extra = {}) => ({ pointerId: id, clientX: x, clientY: y, pointerType: 'touch', target: { closest: () => null }, preventDefault() {}, ...extra });
  const scale0 = view.scale;
  listeners.pointerdown(p(1, 100, 200)); listeners.pointerdown(p(2, 200, 200));
  listeners.pointermove(p(2, 260, 200)); listeners.pointermove(p(1, 60, 200));
  assert.ok(view.scale > scale0, 'two fingers apart zoom in');
  listeners.pointerup(p(1, 60, 200)); listeners.pointerup(p(2, 260, 200));
  const cx = view.cx; listeners.pointerdown(p(3, 200, 200)); listeners.pointermove(p(3, 260, 200));
  assert.notEqual(view.cx, cx, 'one finger pans'); listeners.pointerup(p(3, 260, 200));
  let stopped = 0; listeners.click({ preventDefault() {}, stopPropagation() { stopped++; } });
  assert.equal(stopped, 1, 'the tap ending the drag does not reach the world button');
  listeners.click({ preventDefault() {}, stopPropagation() { stopped++; } });
  assert.equal(stopped, 1, 'the next tap selects normally');
  const scale1 = view.scale; listeners.keydown({ key: '+', target: { closest: () => null }, preventDefault() {} });
  assert.ok(view.scale > scale1, 'keyboard zoom unchanged');
  assert.ok(changes > 0);
});

// —— Dev launcher ——
test('dev launcher: the stowaway aboard and ashore, and the landing sites, through the rules; devtools keeps nine files', () => {
  assert.equal(readdirSync(new URL('../devtools/', import.meta.url)).length, 9);
  const catalog = buildDevCatalogV188(), entry = id => catalog.find(item => item.id === id);
  const aboard = buildDevSessionV188(entry('voyage-stowaway-aboard')), aboardSave = JSON.parse(aboard.storage[DEV_PROFILE_KEY_V188]);
  assert.equal(aboardSave.voyageV188.stowaway.fate, 'aboard'); assert.equal(aboardSave.hub.roomId, 'vehicle-bay');
  assert.ok(aboard.injections.includes('voyage-wake-forced'));
  const ashore = buildDevSessionV188(entry('voyage-stowaway-ashore')), ashoreSave = JSON.parse(ashore.storage[DEV_PROFILE_KEY_V188]);
  assert.equal(ashoreSave.voyageV188.stowaway.fate, 'ashore'); assert.ok(ashoreSave.travelMessagesV188.messages.some(message => message.kind === 'stowaway'));
  assert.ok(ashore.injections.includes('travel-messages-delivered'));
  for (const [id, campaignId, site] of [['voyage-landing-contract', 'colony-l-murs', 'aire'], ['voyage-landing-planet', 'colony-a-balise', 'plateau'],
    ['voyage-landing-ship', 'station-c-conduits', 'sas-arriere'], ['voyage-landing-c1', 'colony-c1', 'aire']]) {
    const session = buildDevSessionV188(entry(id)), save = JSON.parse(session.storage[DEV_PROFILE_KEY_V188]);
    assert.equal(save.voyageV188.landingSites[campaignId], site, id); assert.equal(save.strategy.plannedCampaignId, campaignId);
    assert.ok(session.injections.includes('landing-site-chosen'));
  }
});

// —— T025: local contracts during a trip ——
test('T025: a trip makes an available local contract pressing, once per jump; answering it pays once', () => {
  const save = ready(), arrive = (jumps, days) => { save.voyageV188 = normalizeVoyageV188({ ...save.voyageV188, jumps, lastArrival: { jumpAt: 1, originId: COCYTE, destinationId: NACRE, departDay: 1, arriveDay: 1 + days, days, ly: 7, kind: 'sector' } }); return driftContractsV188(save); };
  assert.equal(arrive(1, 11), false, 'no local contract is open before C1');
  save.galaxy.completedCampaignIds.push('colony-c1');
  assert.equal(arrive(2, 1), false, 'a transfer inside a system changes nothing');
  assert.equal(arrive(3, 11), true); assert.equal(driftContractsV188(save), false, 'once per arrival');
  const [id] = pressingContractsV188(save); assert.ok(id); assert.equal(pressingContractsV188(save).length, 1);
  assert.match(pressingReportLinesV188(save, 'fr')[0], /Demande pressante/); assert.match(pressingReportLinesV188(save, 'en')[0], /Pressing request/);
  assert.doesNotMatch(pressingReportLinesV188(save, 'en')[0], /PURGE DU|RONDE|SCELLER/); assert.ok(pressingMarkV188(save, id, 'fr'));
  assert.deepEqual(pressingContractsV188(migrateSave(JSON.parse(JSON.stringify(save)), 1)), [id], 'kept by the save');
  const stability = save.galaxy.worldState[COCYTE].stability = 40;
  assert.equal(applyPressingContractResultV188(save, { success: false, campaignId: id }), null);
  assert.ok(applyPressingContractResultV188(save, { success: true, campaignId: id })); assert.ok(save.galaxy.worldState[COCYTE].stability > stability);
  assert.equal(applyPressingContractResultV188(save, { success: true, campaignId: id }), null, 'paid once');
  assert.equal(arrive(4, 20), true); const second = pressingContractsV188(save); assert.ok(second.length >= 1);
  assert.equal(arrive(5, 11), true); assert.ok(pressingReportLinesV188(save, 'fr').some(line => /autre équipe/.test(line))); assert.ok(!pressingContractsV188(save).some(key => second.includes(key)));
});
