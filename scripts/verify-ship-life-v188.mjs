// Spec 018 — life aboard, recruits, campaign rewards, new game +, collapsed TR-0, the time slept through.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDevSaveV188 } from '../devtools/dev-fixtures-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import { createDefaultSave, migrateSave, recruitCandidateV85, SaveSystem, advanceStrategicClock } from '../src/save.js';
import { CREW, CAMPAIGNS } from '../src/content.js';
import { CREW_QUESTS_ALL_V188, acceptCrewQuestV188, answerCrewQuestStepV188, crewQuestActionsV188, crewQuestHeldV188, crewQuestStepV188, crewQuestWatchHoursV188,
  crewQuestDoneV188, crewQuestNotesV188 } from '../src/crew-quests-v188.js';
import { SHIP_LIFE_QUESTS_V188, SHIP_MESS_GUESTS_V188 } from '../src/ship-life-quests-v188.js';
import { firstPoolProfileV188, recruitAboardV188 } from '../src/crew-enlist-v188.js';
import { applyShipLifeResultV188, campaignRewardsSnapshotV188, campaignRewardsV188, collapsedWorldV188, crewTimeLineV188, crewTimeRecordV188, navarreAboardV188,
  normalizeShipLifeV188, TR0_COLLAPSED_V188, wearHadalSuitV188 } from '../src/ship-life-v188.js';
import { AnnexSceneLoaderV188, SHIP_LIFE_SLOTS_V188 } from '../src/annex-scene-plates-v188.js';
import { applyNewGamePlusV188, newGamePlusCarryV188, normalizeNewGamePlusV188 } from '../src/new-game-plus-v188.js';
import { mireArchivesOpenV188, worldMissionLockV188 } from '../src/world-missions-state-v188.js';
import { withCampaignRewardsV188 } from '../src/campaign-rewards-runtime-v188.js';
import { GameEngine } from '../src/game-production-runtime.js';
import { QUEENS_TR0_WORLD_ID_V188 } from '../src/side-campaign-queens-v188.js';

const quest = id => CREW_QUESTS_ALL_V188.find(entry => entry.id === id);
const fresh = (...done) => { const save = createDefaultSave(1); save.galaxy.completedCampaignIds = done; save.clock = { day: 3, hour: 9 }; save.onboardingV84 = null; save.needsPlayerCreationV84 = false; return save; };
/** Plays a quest through its right answers until it ends or waits; returns the last result. */
function play(save, id, pick = null) {
  if (!save.crewQuestsV188.quests[id]) assert.equal(acceptCrewQuestV188(save, id), true, id);
  let result = null;
  for (let step; (step = crewQuestStepV188(save, id));) {
    const options = quest(id).steps[step.index].options;
    result = answerCrewQuestStepV188(save, id, pick && options.some(entry => entry.id === pick) ? pick : options.find(entry => entry.correct).id);
  }
  return result;
}
const ENTRIES = new Map(buildDevCatalogV188().map(entry => [entry.id, entry]));
const saves = new Map();
const dev = id => { if (!saves.has(id)) saves.set(id, buildDevSaveV188(ENTRIES.get(id).launch).save); return structuredClone(saves.get(id)); };

test('ten quests appended last: five threads of the ship, four recruits, Dr Navarre; FR and EN complete', () => {
  assert.deepEqual(CREW_QUESTS_ALL_V188.slice(-10), [...SHIP_LIFE_QUESTS_V188]);
  assert.deepEqual(SHIP_LIFE_QUESTS_V188.map(entry => entry.title.fr), ['Repas de relève', 'Le casier vide', 'Écoute de nuit', 'Inventaire contradictoire', 'Les plaques du M577',
    'Le même nom', 'Pas de blessé sans extraction', 'Sécurité embarquée', 'Itinéraires terrestres', 'Une couchette pour Navarre'], 'titles of bible §8.2 and §8.3');
  for (const entry of SHIP_LIFE_QUESTS_V188) {
    assert.ok(CREW.some(member => member.id === entry.crewId), entry.id);
    for (const text of [entry.title, entry.after, entry.where, entry.offer, entry.completion, ...entry.steps.flatMap(step => [step.prompt, step.explain, ...step.options.map(option => option.label)])]) {
      assert.ok(text.fr && text.en && text.fr !== text.en || text === entry.title || /^«?\s?[A-Z]/.test(text.fr), entry.id); assert.ok(!text.fr.includes('|') && !text.en.includes('|'));
    }
    for (const step of entry.steps) assert.ok(step.options.some(option => option.correct), entry.id);
  }
});

test('« Repas de relève »: four people on the same day, one service per act', () => {
  const save = fresh('colony-c1'), meet = count => { for (const member of save.crew.slice(0, count)) save.hub.dialogueMemory.entries[member.id] = { lastDay: save.clock.day, lastHour: 9 }; };
  assert.equal(acceptCrewQuestV188(save, 'ship-mess'), true);
  meet(SHIP_MESS_GUESTS_V188 - 1); assert.match(crewQuestHeldV188(save, 'ship-mess').text, /quatre couverts/);
  assert.equal(crewQuestActionsV188(save, 'crew-12-asha-mbaye').find(entry => entry.id === 'ship-mess').action, 'wait');
  assert.equal(answerCrewQuestStepV188(save, 'ship-mess', 'names').reason, 'gated');
  meet(SHIP_MESS_GUESTS_V188); play(save, 'ship-mess');
  assert.equal(save.crewQuestsV188.quests['ship-mess'].step, 1); assert.match(crewQuestHeldV188(save, 'ship-mess').text, /Un service par jour/);
  save.clock.day += 1; assert.match(crewQuestHeldV188(migrateSave(structuredClone(save)), 'ship-mess').text, /QZ-18/, 'the second service waits for Act II');
  save.galaxy.completedCampaignIds.push('special-archive-relay'); save.clock.day += 1;
  assert.match(crewQuestHeldV188(save, 'ship-mess', 'en').text, /four plates/, 'another day: they must be met again');
  meet(4); save.galaxy.completedCampaignIds.push('special-c12-horde'); play(save, 'ship-mess'); assert.equal(save.crewQuestsV188.quests['ship-mess'].step, 2, 'one a day');
  save.clock.day += 1; meet(4); play(save, 'ship-mess'); assert.equal(save.crewQuestsV188.quests['ship-mess'].step, 3);
  save.storyCampaignV188.act5 = { phase: 'complete' }; save.clock.day += 1; meet(4); const before = save.crew.map(member => member.stress = 40);
  assert.equal(play(save, 'ship-mess').done, true); assert.ok(before.length && save.crew.every(member => member.stress === 30));
});

test('« Le casier vide »: a clue per act, closed by S3', () => {
  assert.equal(quest('ship-cryo').available(fresh()), false); const save = fresh(); save.storyCampaignV188.cinematicsSeen.push('cin-02'); play(save, 'ship-cryo'); assert.equal(save.crewQuestsV188.quests['ship-cryo'].step, 1);
  save.storyCampaignV188.cinematicsSeen.push('cin-20-rook'); play(save, 'ship-cryo'); assert.equal(crewQuestDoneV188(save, 'ship-cryo'), false);
  save.galaxy.completedCampaignIds.push('station-s3'); assert.equal(play(save, 'ship-cryo').done, true);
  assert.ok(crewQuestNotesV188(migrateSave(structuredClone(save))).some(note => /six heures tenues/.test(note)), 'survives a reload');
});

test('« Écoute de nuit »: only during the 13:00 break; standing watch reaches it', () => {
  const save = fresh('special-archive-relay'); save.clock.hour = 21.5; acceptCrewQuestV188(save, 'ship-sensor');
  assert.equal(crewQuestHeldV188(save, 'ship-sensor').watch, true); assert.equal(crewQuestWatchHoursV188(save, 'ship-sensor'), 15.5);
  advanceStrategicClock(save, crewQuestWatchHoursV188(save, 'ship-sensor')); assert.deepEqual([save.clock.day, save.clock.hour], [4, 13]);
  assert.equal(crewQuestHeldV188(save, 'ship-sensor'), null); assert.equal(crewQuestWatchHoursV188(save, 'ship-sensor'), 0, 'no more waiting once it is time');
  assert.equal(play(save, 'ship-sensor').done, true); assert.ok(crewQuestNotesV188(save).some(note => /Lindqvist, Ines Aubertin et Teo/.test(note)));
});

test('recruits: each comes aboard once, free, when the front allows it; the paid pool still works', () => {
  const cases = [[1, 'recruit-rivet', ['special-archive-relay', 'station-s1']], [3, 'recruit-bastion', ['special-archive-relay']], [4, 'recruit-balise', ['colony-c1']]];
  for (const [serial, id, done] of cases) {
    assert.equal(quest(id).available(fresh()), false, `${id} waits for its front`);
    const save = fresh(...done), credits = save.galaxy.resources.credits, crew = save.crew.length;
    const outcome = play(save, id); assert.equal(outcome.reward.recruit, firstPoolProfileV188(save, serial).id);
    assert.deepEqual([save.crew.length, save.galaxy.resources.credits], [crew + 1, credits]);
    const loaded = migrateSave(structuredClone(save)); assert.equal(recruitAboardV188(loaded, serial), true, 'the dossier passes the validator of the saves');
    assert.equal(loaded.recruitmentV85.candidates.some(entry => entry.id === outcome.reward.recruit), false);
    assert.throws(() => recruitCandidateV85(loaded, outcome.reward.recruit), /absent/);
  }
  const hired = fresh('colony-c1'); hired.galaxy.resources.credits = 9999;
  const profile = firstPoolProfileV188(hired, 4); assert.equal(recruitCandidateV85(hired, profile.id).ok, true);
  const size = hired.crew.length; assert.equal(play(hired, 'recruit-balise').reward.recruit, null, 'already hired: the quest gives its context only'); assert.equal(hired.crew.length, size);
  assert.equal(quest('recruit-suture').available(fresh('colony-c1')), false);
  const restored = dev('life-mess'); assert.equal(play(restored, 'recruit-suture').done, true, 'Nadia Bensaïd at the Restored tier'); assert.equal(recruitAboardV188(restored, 2), true);
});

test('rewards of « La Saison des Reines »: nothing before the end, then by choice; Navarre works aboard', () => {
  assert.equal(campaignRewardsV188(fresh()), null); assert.equal(wearHadalSuitV188(fresh(), true), false); assert.equal(campaignRewardsSnapshotV188(fresh()), null);
  const save = dev('life-rewards'); assert.deepEqual(campaignRewardsV188(save), { antiQueen: .25, extractionSeconds: 8 });
  assert.equal(wearHadalSuitV188(save, true), true); assert.equal(campaignRewardsV188(save).hadalSuit, true); assert.equal(campaignRewardsSnapshotV188(save, 'en').lines.length, 3);
  const bishop = dev('queens-ending-bishop'); assert.equal(campaignRewardsV188(bishop).antiQueen, undefined, 'BISHOP-9 kept the specimen');
  assert.equal(quest('recruit-navarre').available(bishop), false, 'her notebooks were not brought back'); assert.equal(quest('recruit-navarre').available(save), true);
  const home = structuredClone(save), people = home.colonyMissionsV188.population; play(home, 'recruit-navarre', 'ashore'); assert.equal(navarreAboardV188(home), false); assert.equal(home.colonyMissionsV188.population, people + 2);
  play(save, 'recruit-navarre', 'aboard'); const research = save.galaxy.resources.research;
  applyShipLifeResultV188(save, { success: true }); applyShipLifeResultV188(save, { success: false }); assert.equal(save.galaxy.resources.research, research + 1);
});

test('TR-0 collapses once, after the campaign', () => {
  const early = fresh(); applyShipLifeResultV188(early, { success: true }); assert.equal(early.shipLifeV188.tr0Collapsed, false); assert.equal(collapsedWorldV188(early, QUEENS_TR0_WORLD_ID_V188), null);
  const save = dev('life-rewards'); save.shipLifeV188 = normalizeShipLifeV188(null);
  assert.equal(applyShipLifeResultV188(save, {}), true); const world = save.galaxy.worldState[QUEENS_TR0_WORLD_ID_V188];
  for (const [key, value] of Object.entries(TR0_COLLAPSED_V188)) assert.equal(world[key], value, key);
  assert.equal(applyShipLifeResultV188(save, {}), false); assert.match(collapsedWorldV188(save, QUEENS_TR0_WORLD_ID_V188).note.fr, /Ruche rouge est morte/); assert.equal(collapsedWorldV188(save, 'world-05-lethe'), null);
  assert.equal(migrateSave(structuredClone(save)).shipLifeV188.tr0Collapsed, true);
});

test('the time slept through: lines and sheets from thirty days on, synthetics apart', () => {
  assert.equal(crewTimeLineV188(fresh(), 'crew-06-rook'), null); assert.equal(crewTimeRecordV188(fresh(), 'crew-06-rook'), null);
  const save = dev('life-mess');
  for (const member of CREW) for (const language of ['fr', 'en']) { assert.match(crewTimeLineV188(save, member.id, language), /140/, member.id); assert.match(crewTimeRecordV188(save, member.id, language), /\d+ (jours|days)/); }
  assert.match(crewTimeRecordV188(save, 'crew-05-bishop-9'), /Ne vieillit pas/); assert.equal(crewTimeLineV188(save, 'recruit-v85-x'), null);
});

test('new game +: a new profile only, the finished save byte for byte intact', () => {
  assert.equal(newGamePlusCarryV188(fresh()), null, 'the campaign must be over');
  const cells = new Map(), storage = { getItem: key => cells.get(key) ?? null, setItem: (key, value) => cells.set(key, String(value)), removeItem: key => cells.delete(key) };
  const finished = dev('life-new-game-plus'); finished.player.originV188 = 'origin-14'; finished.player.appearanceV126 = { schema: 126, slots: {} };
  const system = new SaveSystem(storage); system.load(1); system.commit(finished); const original = cells.get(system.key(1));
  const carry = newGamePlusCarryV188(system.data, { archivesOpen: true }); assert.deepEqual([carry.from, carry.run, carry.origin, carry.archives], [1, 2, 'origin-14', true]);
  assert.equal(applyNewGamePlusV188(structuredClone(system.data), carry), false, 'never onto the finished profile');
  system.newPlayerTimelineV84({ name: 'Alex Rivera', callsign: 'ECHO' }, 2);
  const next = structuredClone(system.data); next.player.originV188 = carry.origin; assert.equal(applyNewGamePlusV188(next, carry), true); system.commit(next);
  assert.equal(cells.get(system.key(1)), original); assert.deepEqual(system.data.newGamePlusV188, { schema: 188, from: 1, run: 2, archives: true });
  assert.equal(mireArchivesOpenV188(system.data), true); assert.equal(mireArchivesOpenV188(fresh()), false);
  const archive = CAMPAIGNS.find(entry => entry.worldMissionV188?.group === 'archive' || /^orig-/.test(entry.id)); assert.notEqual(worldMissionLockV188(system.data, archive.id)?.reason, 'condition');
  assert.deepEqual([system.data.galaxy.completedCampaignIds, system.data.storyCampaignV188.act5?.phase ?? null], [[], null], 'the story starts again');
  assert.equal(normalizeNewGamePlusV188({ from: 9 }), null);
});

test('in a mission: rounds against queens, longer wait, marked roads, sealed suit', () => {
  class Base {
    start(options) { this.options = options; } applyEnemyDamage(enemy, damage) { return damage; } damageVehicle(amount) { return amount; }
    configureObjectiveRuntime() { this.objectiveRuntime = Object.freeze({ timeLimit: 60 }); } playerBodyPresentationContextV188() { return null; } playerWeaponSurfaceV125() { return 'mission'; }
    applyHazards() { return this.hazards.filter(hazard => hazard.active).map(hazard => hazard.kind); }
  }
  const engine = new (withCampaignRewardsV188(Base))(); engine.player = { x: 0, y: 0, w: 40, h: 90 }; engine.hazards = [{ kind: 'vacuum', active: true }, { kind: 'acid', active: true }];
  const queen = { behaviorProfileV119: { id: 'royal' } }, shot = { owner: engine.player };
  engine.start({}); engine.configureObjectiveRuntime(); assert.deepEqual([engine.applyEnemyDamage(queen, 10, shot), engine.damageVehicle(10), engine.objectiveRuntime.timeLimit, engine.applyHazards(engine.player).length], [10, 10, 60, 2]);
  engine.start({ campaignRewardsV188: { antiQueen: .25, extractionSeconds: 8, vehicleDamage: -.1, hadalSuit: true } }); engine.configureObjectiveRuntime();
  assert.deepEqual([engine.applyEnemyDamage(queen, 10, shot), engine.applyEnemyDamage({}, 10, shot), engine.applyEnemyDamage(queen, 10, { owner: {} }), engine.damageVehicle(10), engine.objectiveRuntime.timeLimit], [12.5, 10, 10, 9, 68]);
  assert.deepEqual(engine.applyHazards(engine.player), ['acid'], 'acid still burns'); assert.ok(engine.hazards.every(hazard => hazard.active), 'the strips are put back'); assert.equal(engine.applyHazards({}).length, 2);
  assert.equal(engine.playerBodyPresentationContextV188().kind, 'abyss-hadal'); assert.equal(GameEngine.campaignRewardsRuntimeV188, true);
});

test('wiring: launch option, result transaction, panel, creator, service worker; pictures draw', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8'), sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const text of ['campaignRewardsV188: campaignRewardsV188(saveSystem.data)', 'applyShipLifeResultV188(candidate', 'data.hadalSuitV188', 'openPlayerCreatorV84(slot.profile, carry)', 'collapsedWorldV188(saveSystem.data, world.id)']) assert.ok(app.includes(text) || app.includes(text.replace('data.', 'dataset.')), text);
  for (const file of ['crew-enlist-v188', 'ship-life-quests-v188', 'ship-life-v188', 'campaign-rewards-runtime-v188', 'new-game-plus-v188']) assert.ok(sw.includes(`'/src/${file}.js'`), file);
  const calls = []; const ctx = new Proxy({}, { get: (_, key) => key === 'drawImage' ? () => calls.push(1) : () => {}, set: () => true });
  const loader = new AnnexSceneLoaderV188({ ImageCtor: class { complete = true; naturalWidth = 1600; naturalHeight = 900; } });
  for (const slot of SHIP_LIFE_SLOTS_V188) { loader.preload([slot]); assert.equal(loader.draw(ctx, slot, 640, 280), true); assert.ok(SHIP_LIFE_QUESTS_V188.some(entry => entry.slot === slot), slot); }
  assert.equal(calls.length, SHIP_LIFE_SLOTS_V188.length);
});
