// Regression tests for the owner decisions of 2026-11-29 on the remaining defects of the browser
// playthrough of 2026-11-28 (docs/development/PLAYTHROUGH_V188_20261128.md, R1-R6, R8 and the
// « touche 2 · Medkit » report). Declared injections: positions set on the marine (`player.x/y`), the
// narrative ledger filled by its own functions, `jumpBuffer` set to press Space on a chosen frame.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDefaultSave, migrateSave, beginOperation, resolveOperation, assignCrewMember, treatCrewMember } from '../src/save.js';
import { CAMPAIGNS, WORLDS, WEAPONS, ENEMIES, LEVEL_SEEDS, CREW } from '../src/content.js';
import { STORY_CREW_IDS_V188, storyCrewMemberV188, spareCrewMemberV188, recordScriptedCrewDeathV188, crewConvalescingV188,
  squadAvailabilityV188, squadUnavailableMessageV188, storyCrewRestoredNoticeV188, acknowledgeStoryCrewRestoredV188,
  GRAVE_WOUND_CONVALESCENCE_DAYS_V188 } from '../src/run-options-v188.js';
import { createRecruitmentV85 } from '../src/crew-recruitment-v85.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { GameEngine } from '../src/game-production-runtime.js';
import { host, prepare, tick } from './engine-host-v188.mjs';
import { QZ17_STRIP_V188, QZ17_VERDICT_AT_CONSOLE_V188, QZ17_VERDICT_PENDING_V188 } from '../src/qz17-end-access-v188.js';
import { createNarrativeArchivesV68, discoverNarrativeCollectableV68, markNarrativeCollectableReadV68,
  NARRATIVE_COLLECTABLES_V68, recordNarrativeDecisionV68 } from '../src/narrative-collectables-v68.js';
import { simulateGalaxy } from '../src/world-crisis.js';
import { TRAVEL_INFESTATION_RATE_V188 } from '../src/galaxy-travel-v188.js';
import { MissionInsertionUiV62 } from '../src/mission-insertion-ui-v62.js';
import { createMissionInsertionV62 } from '../src/mission-insertion-v62.js';
import { HubGame as HubV51 } from '../src/hub-v51-runtime.js';
import { HUB_DECKS } from '../src/hub-game.js';
import { PlaceablesDockV86 } from '../src/placeables-ui-v86.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const app = read('src/app.js');
const fnBody = name => { const start = app.indexOf(`function ${name}(`); assert.ok(start >= 0, name); return app.slice(start, app.indexOf('\n}\n', start) + 2); };

// —— R1 · story characters are not killed in combat ——
test('R1: the story roster is exactly the CREW catalogue; recruits are not story characters', () => {
  assert.deepEqual([...STORY_CREW_IDS_V188].sort(), CREW.map(member => member.id).sort());
  const save = createDefaultSave();
  assert.ok(save.crew.filter(member => STORY_CREW_IDS_V188.includes(member.id)).every(storyCrewMemberV188));
  const profile = createRecruitmentV85().candidates[0];
  assert.equal(storyCrewMemberV188({ id: profile.id, recruitV85: profile }), false);
});

test('R1: with permadeath on, a story character falls gravely wounded; a recruit dies; a scripted choice is the only story death', () => {
  const save = createDefaultSave(); save.settings.crewPermadeathV188 = true;
  const velez = save.crew.find(member => member.id === 'crew-02-tamsin-velez'); velez.health = 0;
  assert.equal(spareCrewMemberV188(save, velez, { operationId: 'op-1' }), true);
  assert.equal(velez.status, 'injured'); assert.ok(velez.health >= 1);
  assert.equal(velez.injuries.at(-1).convalescenceUntilDay, save.clock.day + GRAVE_WOUND_CONVALESCENCE_DAYS_V188);
  const profile = createRecruitmentV85().candidates[0];
  assert.equal(spareCrewMemberV188(save, { id: profile.id, recruitV85: profile, health: 0 }), false, 'a recruit stays mortal');
  assert.equal(recordScriptedCrewDeathV188(save, velez, {}), false, 'no choice id, no death');
  assert.equal(recordScriptedCrewDeathV188(save, velez, { choiceId: 'written-choice' }), true);
  assert.equal(velez.status, 'deceased'); assert.equal(save.memorial.at(-1).reason, 'scripted-choice');
  // The in-mission casualty event uses the same rule.
  assert.match(app, /spareCrewMemberV188\(saveSystem\.data, lost, \{ operationId: casualtyOperation\?\.id \|\| null \}\)/);
});

test('R1: a failed operation leaves the story lead convalescent; the convalescence keeps it off the squad', () => {
  const save = createDefaultSave(); save.needsPlayerCreationV84 = false; save.settings.crewPermadeathV188 = true;
  const campaign = CAMPAIGNS.find(entry => entry.id === 'special-archive-relay');
  const { operation } = beginOperation(save, campaign, WORLDS.find(world => world.id === campaign.worldId) || WORLDS[0]);
  const lead = save.crew.find(member => operation.crewIds.includes(member.id));
  lead.health = 5;
  assert.equal(resolveOperation(save, { success: false, reason: 'failure' }).ok, true);
  assert.equal(lead.status, 'injured'); assert.equal(save.memorial.some(entry => entry.crewId === lead.id), false);
  assert.equal(crewConvalescingV188(lead, save.clock.day), true);
  save.strategy.selectedCrewIds = save.strategy.selectedCrewIds.filter(id => id !== lead.id).concat(save.crew.find(m => m.status === 'active' && !save.strategy.selectedCrewIds.includes(m.id)).id);
  assert.throws(() => assignCrewMember(save, lead.id), /inapte/);
  save.galaxy.resources.medical = 9; lead.health = 50; treatCrewMember(save, lead.id);
  assert.equal(lead.status, 'injured', 'treatment does not shorten a grave wound');
});

function fallenSave() {
  const save = createDefaultSave();
  const [velez, kwan, okafor, rook] = ['crew-02-tamsin-velez', 'crew-03-idris-kwan', 'crew-04-noor-okafor', 'crew-06-rook'].map(id => save.crew.find(member => member.id === id));
  for (const member of [velez, kwan, okafor, rook]) { member.status = 'deceased'; member.health = 0; }
  save.memorial.push({ crewId: velez.id, day: 3, campaignId: 'special-narrative-qz17', operationId: 'operation-4', reason: 'squad-lost' },
    { crewId: kwan.id, day: 3, campaignId: 'special-narrative-qz17', operationId: 'operation-4', reason: 'squad-lost' },
    { crewId: okafor.id, day: 3, campaignId: 'special-narrative-qz17', reason: 'scripted-choice', choiceId: 'written-choice' });
  return save; // Rook: deceased with no memorial record (cause unknown).
}

test('R1: an older save gets back the story characters killed in combat, once, with a notice; scripted and unexplained deaths stay', () => {
  const migrated = migrateSave(fallenSave());
  const by = id => migrated.crew.find(member => member.id === id);
  for (const id of ['crew-02-tamsin-velez', 'crew-03-idris-kwan']) {
    assert.equal(by(id).status, 'injured', id); assert.ok(by(id).health >= 1);
    assert.equal(by(id).injuries.at(-1).type, 'grave-wound'); assert.equal(crewConvalescingV188(by(id), migrated.clock.day), true);
    assert.equal(migrated.memorial.some(entry => entry.crewId === id), false, 'no longer on the memorial');
  }
  assert.equal(by('crew-04-noor-okafor').status, 'deceased', 'a scripted death is kept');
  assert.equal(by('crew-06-rook').status, 'deceased', 'a death the memorial does not explain is not silently undone');
  assert.deepEqual(migrated.storyCrewRestoredV188.entries.map(entry => entry.crewId), ['crew-02-tamsin-velez', 'crew-03-idris-kwan']);
  assert.equal(migrated.storyCrewRestoredV188.noticeRead, false);
  assert.match(migrated.strategy.log[0].title, /Registre Echo-9 corrigé/);
  const fr = storyCrewRestoredNoticeV188(migrated.storyCrewRestoredV188, 'fr', id => CREW.find(c => c.id === id).name);
  const en = storyCrewRestoredNoticeV188(migrated.storyCrewRestoredV188, 'en', id => CREW.find(c => c.id === id).name);
  assert.match(fr, /Tamsin Velez, Idris Kwan ont survécu/); assert.match(en, /Recruits stay mortal/);
  // A second load changes nothing more; reading the notice closes it for good.
  const again = migrateSave(structuredClone(migrated));
  assert.deepEqual(again.crew.map(m => m.status), migrated.crew.map(m => m.status));
  assert.equal(again.storyCrewRestoredV188.entries.length, 2); assert.equal(again.strategy.log.filter(e => /Registre Echo-9/.test(e.title)).length, 1);
  acknowledgeStoryCrewRestoredV188(again); assert.equal(migrateSave(again).storyCrewRestoredV188.noticeRead, true);
  assert.equal(createDefaultSave().storyCrewRestoredV188.noticeRead, true, 'a new game has nothing to explain');
});

test('R1: the hero button and the Echo-9 strip say who is convalescent and who Echo-9 can field', () => {
  const save = migrateSave(fallenSave());
  save.strategy.selectedCrewIds = ['crew-02-tamsin-velez', 'crew-03-idris-kwan'];
  const availability = squadAvailabilityV188(save, member => CREW.find(entry => entry.id === member.id)?.name || member.id);
  assert.equal(availability.ready.length, 0);
  assert.deepEqual(availability.convalescent.map(entry => entry.id), ['crew-02-tamsin-velez', 'crew-03-idris-kwan']);
  assert.ok(availability.reserve.some(entry => entry.id === 'crew-01-mara-vega'));
  const fr = squadUnavailableMessageV188(availability, 'fr'), en = squadUnavailableMessageV188(availability, 'en');
  assert.match(fr, /En convalescence : Tamsin Velez \(jour \d+\), Idris Kwan/); assert.match(fr, /Disponibles à Echo-9 : .*Affectez-les dans Echo-9/);
  assert.match(en, /Convalescent: Tamsin Velez \(day \d+\)/); assert.match(en, /Available at Echo-9/);
  // launchCampaign answers with this message before the save layer's bare refusal.
  const launch = fnBody('launchCampaign');
  assert.ok(launch.indexOf('squadAvailabilityNowV188().ready.length') < launch.indexOf('beginOperation(saveSystem.data, campaign, world)'));
  assert.match(read('src/echo9-ui-v110.js'), /ESCOUADE À RECOMPOSER/);
  assert.match(read('src/echo9-ui-v110.js'), /data-v85-action="story-crew-notice"/);
  assert.match(app, /'story-crew-notice': \(save\) => acknowledgeStoryCrewRestoredV188\(save\)/);
});

// —— R2 / R3 · QZ-17 end of level, on the level the application builds ——
const QZ17 = CAMPAIGNS.find(entry => entry.id === 'special-narrative-qz17');
async function qz17({ archives = null } = {}) {
  const world = WORLDS.find(entry => entry.id === QZ17.worldId);
  const missionLevel = buildMissionLevelV52({ campaign: QZ17, world, levelSeeds: LEVEL_SEEDS, variant: 0 });
  const browser = host(), events = [];
  const engine = new GameEngine(browser.canvas, { onEvent: event => events.push(event) });
  engine.start({ world, campaign: QZ17, weapon: WEAPONS[0], enemyCatalog: ENEMIES, equipment: [], crew: [], seed: missionLevel.levelSeed.seed, missionLevel,
    ...(archives ? { narrativeArchives: archives } : {}) });
  await prepare(engine);
  engine.enemies = []; engine.squadActors = []; engine.coopEnabled = false;
  const p = engine.player;
  const place = (x, floor = 868) => { Object.assign(p, { x, y: floor - p.h, vx: 0, vy: 0, grounded: true, climbing: false, health: p.maxHealth, actionClock: 0, hazardClock: 0 }); };
  return { engine, events, p, place, ...browser };
}
const hits = (events, from) => events.slice(from).filter(event => event.type === 'hazard-effect').length;

test('R3: the service ladder lands on the locked side of the aft bulkhead and nothing passes above the door', async () => {
  const { engine, place, p } = await qz17();
  const aft = engine.doors.find(door => door.id === 'aft-bulkhead'), frame = engine.getDoorRenderState(aft, { open: false });
  const ladder = engine.ladders.find(entry => entry.id === 'ship-e13');
  assert.equal(QZ17.worldId, 'world-05-lethe');
  assert.ok(ladder.x + ladder.w <= frame.x, `ladder ${ladder.x} west of the bulkhead frame ${frame.x}`);
  const landing = engine.platforms.find(entry => entry.id === 'ship-e13-from-approach');
  assert.ok(landing.x + landing.w <= frame.x + 1, 'the upper landing stops at the bulkhead');
  const wall = engine.closedDoorColliders().find(entry => entry.id === 'qz17-aft-bulkhead-wall-v188');
  assert.ok(wall && wall.y <= 200 && wall.y + wall.h >= frame.y, 'the bulkhead wall rises from the door to above the upper deck');
  aft.open = true; aft.progress = 1;
  assert.ok(engine.closedDoorColliders().includes(wall) || engine.closedDoorColliders().some(entry => entry.id === wall.id), 'the wall stays when the door is open');
  aft.open = false; aft.progress = 0;
  for (const run of [{ jump: false }, { jump: true }]) {
    place(3600, 504); engine.keys.add('KeyD'); tick(engine, .15); if (run.jump) p.jumpBuffer = .14; tick(engine, 2.5); engine.keys.delete('KeyD');
    assert.ok(p.x + p.w <= frame.x + 1, `${run.jump ? 'running jump' : 'walk'} off the upper deck stays west (${Math.round(p.x)})`);
  }
  // The level still connects: down the moved ladder to the aft corridor floor.
  place(ladder.x, 504); p.climbing = true; p.ladderId = ladder.id; engine.keys.add('KeyS'); tick(engine, 3); engine.keys.delete('KeyS');
  assert.ok(Math.abs(p.y + p.h - 868) < 2 && p.x + p.w <= frame.x + 1, 'the ladder leads to the floor on the locked side');
  engine.stop();
});

test('R2: the strip is narrowed with a safe floor before the outer airlock; a timed running jump clears it, walking does not', async () => {
  const { engine, events, place, p } = await qz17();
  const strip = engine.hazards.find(hazard => hazard.id === 'ship-hazard-seed'), outer = engine.doors.find(door => door.id === 'outer-airlock');
  const outerFrame = engine.getDoorRenderState(outer, { open: false });
  assert.equal(strip.kind, 'electrical'); assert.equal(strip.active, true); assert.equal(strip.w, QZ17_STRIP_V188.width);
  assert.ok(outerFrame.x - (strip.x + strip.w) >= p.w + 40, 'room to stand before the airlock frame');
  // From the safe floor the airlock handle is in reach.
  place(outerFrame.x - p.w);
  assert.ok(p.x + 6 >= strip.x + strip.w, 'standing off the strip');
  assert.ok(Math.abs(p.x + p.w / 2 - (outer.x + outer.w / 2)) < engine.doorInteractionReachV188(outer, p), 'and within reach of the outer airlock');
  let from = events.length;
  place(4000); engine.keys.add('KeyD'); let jumped = false;
  for (let i = 0; i < 150; i++) { if (!jumped && p.x + p.w - 6 >= strip.x - 20) { p.jumpBuffer = .14; jumped = true; } tick(engine, 1 / 60); }
  engine.keys.delete('KeyD');
  assert.equal(hits(events, from), 0, 'timed running jump: no shock'); assert.ok(p.x > strip.x + strip.w, 'landed past the strip');
  from = events.length; place(4000); engine.keys.add('KeyD'); tick(engine, 2); engine.keys.delete('KeyD');
  assert.ok(hits(events, from) >= 1, 'walking onto the live strip shocks'); assert.ok(p.x < strip.x + strip.w, 'and stops the marine on it');
  engine.stop();
});

test('R2: the breaker cuts the arc for a few seconds, readable on the prompt, with sound and caption cues, then the arc returns', async () => {
  const { engine, events, place, p } = await qz17();
  const cues = []; engine.audio = { cue: id => cues.push(id), ui() {} };
  const access = engine.getSnapshot().qz17EndAccessV188, strip = engine.hazards.find(hazard => hazard.id === 'ship-hazard-seed');
  assert.ok(access.breaker.x + access.breaker.w < strip.x, 'the breaker stands before the strip');
  place(access.breaker.x - 4);
  assert.match(engine.getInteractionPrompt(), new RegExp(`COUPER L’ARC · ${QZ17_STRIP_V188.breakerSeconds} s`));
  assert.equal(engine.interact(), true);
  assert.match(engine.getInteractionPrompt(), /ARC COUPÉ · COURANT DANS \d s/);
  assert.equal(engine.getSnapshot().qz17EndAccessV188.strip.cut, true);
  assert.deepEqual(events.filter(event => event.type === 'qz17-strip-power-v188').map(event => event.state), ['cut']);
  const from = events.length; engine.keys.add('KeyD'); tick(engine, 2.2); engine.keys.delete('KeyD');
  assert.equal(hits(events, from), 0, 'the dead strip is crossed on foot'); assert.ok(p.x > strip.x + strip.w);
  assert.equal(strip.active, true, 'the stored hazard state is untouched (resume keeps the strip live)');
  tick(engine, QZ17_STRIP_V188.breakerSeconds);
  assert.equal(engine.getSnapshot().qz17EndAccessV188.strip.cut, false);
  assert.deepEqual(events.filter(event => event.type === 'qz17-strip-power-v188').map(event => event.state), ['cut', 'live']);
  assert.deepEqual(cues.filter(id => !id.startsWith('step-')), ['door-close', 'alarm-countdown'], 'breaker thrown, then the warning before the power returns');
  const back = events.length; place(4000); engine.keys.add('KeyD'); tick(engine, 2); engine.keys.delete('KeyD');
  assert.ok(hits(events, back) >= 1, 'the arc is live again');
  engine.stop();
});

test('R3: the transit console gives the verdict on site; « EXTRACTION DISPONIBLE » only after it; the Archives share the ledger', async () => {
  const { engine, events, place } = await qz17();
  // Declared injection: the other objectives of the level are marked done (power, route, archive; no boss left).
  Object.assign(engine.mission.objectives, { power: true, route: true, boss: true, archive: true });
  if (engine.archiveTerminal) engine.archiveTerminal.recovered = true;
  const consoleRect = engine.getSnapshot().qz17EndAccessV188.console, aft = engine.doors.find(door => door.id === 'aft-bulkhead');
  assert.ok(consoleRect.x + consoleRect.w < engine.getDoorRenderState(aft, { open: false }).x, 'on the locked side of the bulkhead');
  place(consoleRect.x);
  assert.match(engine.getInteractionPrompt(), /CONSOLE DE TRANSIT — PREUVES QZ-17 INCOMPLÈTES \(0\/4\)/);
  assert.notEqual(engine.objectiveProgressText(), 'EXTRACTION DISPONIBLE');
  const save = { narrativeArchives: createNarrativeArchivesV68() };
  for (const entry of NARRATIVE_COLLECTABLES_V68) { discoverNarrativeCollectableV68(save, entry.id); markNarrativeCollectableReadV68(save, entry.id); }
  engine.setNarrativeArchivesV68(save.narrativeArchives);
  assert.equal(engine.getSnapshot().qz17EndAccessV188.verdict, 'pending');
  assert.match(engine.getInteractionPrompt(), /RENDRE LE VERDICT D’ITINÉRAIRE QZ-17/);
  assert.equal(engine.doorRequirement(aft), QZ17_VERDICT_AT_CONSOLE_V188);
  assert.equal(engine.missingExtractionRequirement(), QZ17_VERDICT_PENDING_V188);
  assert.equal(engine.objectiveProgressText(), QZ17_VERDICT_PENDING_V188, 'the HUD asks for the verdict');
  const from = events.length; assert.equal(engine.interact(), true);
  assert.deepEqual(events.slice(from).filter(event => event.type === 'archive-reader-open').map(event => event.source), ['qz17-transit-console-v188']);
  // The reader records the decision in the same ledger as the Archives screen (app: onDecision → setNarrativeArchivesV68).
  assert.equal(recordNarrativeDecisionV68(save, 'secure-quarantine-evidence').applied, true);
  engine.setNarrativeArchivesV68(save.narrativeArchives);
  assert.equal(engine.getSnapshot().qz17EndAccessV188.verdict, 'recorded');
  assert.equal(engine.missingExtractionRequirement(), '');
  assert.equal(aft.open, true, 'the quarantine verdict opens the bulkhead');
  assert.match(engine.getInteractionPrompt(), /VERDICT ENREGISTRÉ/);
  assert.match(fnBody('narrativeArchivesUiOptionsV68'), /engine\.setNarrativeArchivesV68\?\.\(saveSystem\.data\.narrativeArchives\)/);
  engine.stop();
});

test('R2/R3: the end-of-level changes stay on QZ-17; other ship missions keep the template', async () => {
  const other = CAMPAIGNS.find(entry => entry.id !== QZ17.id && entry.worldId === QZ17.worldId) || CAMPAIGNS.find(entry => entry.id !== QZ17.id);
  const world = WORLDS.find(entry => entry.id === other.worldId) || WORLDS[0];
  const missionLevel = buildMissionLevelV52({ campaign: other, world, levelSeeds: LEVEL_SEEDS, templateId: 'ship-interior-vertical', variant: 0 });
  const browser = host(), engine = new GameEngine(browser.canvas, { onEvent() {} });
  engine.start({ world, campaign: other, weapon: WEAPONS[0], enemyCatalog: ENEMIES, equipment: [], crew: [], seed: missionLevel.levelSeed.seed, missionLevel });
  await prepare(engine);
  assert.equal(engine.qz17EndAccessV188, null);
  const aft = engine.doors.find(door => door.id === 'aft-bulkhead'), ladder = engine.ladders.find(entry => entry.id === 'ship-e13');
  assert.ok(ladder.x + ladder.w > engine.getDoorRenderState(aft, { open: false }).x, 'the template ladder is where it was');
  assert.equal(engine.closedDoorColliders().some(entry => entry.id === 'qz17-aft-bulkhead-wall-v188'), false);
  engine.stop();
});

// —— R8 · the infestation of the worlds grows half as fast during a trip ——
test('R8: the trip halves the infestation growth, a decline is not slowed, the arrival summary is kept', () => {
  assert.equal(TRAVEL_INFESTATION_RATE_V188, .5);
  const save = createDefaultSave();
  const normal = simulateGalaxy(save, { hours: 96, advanceClock: true });
  const trip = simulateGalaxy(save, { hours: 96, advanceClock: true, infestationRateV188: TRAVEL_INFESTATION_RATE_V188 });
  let compared = 0;
  for (const [id, before] of Object.entries(save.galaxy.worldState)) {
    const a = normal.save.galaxy.worldState[id].infestation - before.infestation, b = trip.save.galaxy.worldState[id].infestation - before.infestation;
    if (a > 1 && normal.save.galaxy.worldState[id].infestation < 100) { assert.ok(b < a, `${id}: ${b} < ${a}`); compared += 1; }
  }
  assert.ok(compared > 0);
  assert.match(fnBody('runTimedMutation'), /simulateElapsed\(before, travelV188 \? \{ infestationRateV188: TRAVEL_INFESTATION_RATE_V188 \} : \{\}\)/);
  assert.match(app, /runTimedMutation: \(mutation, message\) => runTimedMutation\(mutation, message, \{ travelV188: true \}\)/);
  assert.match(app, /\}, undefined, \{ duringTransitV116: true, travelV188: true \}\);/);
  assert.match(read('src/voyage-v188.js'), /before, reportSeen: false/, 'the arrival summary keeps its before/after record');
});

// —— R4 · the insertion panel keeps its buttons between progress ticks ——
function fakeDocument() {
  const document = { activeElement: null, addEventListener() {}, removeEventListener() {} };
  const matches = (node, selector) => {
    if (selector.startsWith('.')) return node.className.split(/\s+/u).includes(selector.slice(1));
    const attribute = selector.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/u);
    if (attribute) {
      const key = attribute[1].replace(/^data-/, '').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const value = attribute[1].startsWith('data-') ? node.dataset[key] : node.attributes[attribute[1]];
      return value !== undefined && (attribute[2] === undefined || value === attribute[2]);
    }
    return node.tagName.toLowerCase() === selector;
  };
  document.createElement = tag => {
    const node = { tagName: tag.toUpperCase(), ownerDocument: document, children: [], dataset: {}, attributes: {}, className: '', ownText: '', listeners: {},
      style: { values: {}, setProperty(key, value) { this.values[key] = String(value); }, getPropertyValue(key) { return this.values[key] || ''; } },
      append(...children) { this.children.push(...children); }, replaceChildren(...children) { this.children = [...children]; },
      setAttribute(key, value) { this.attributes[key] = String(value); }, getAttribute(key) { return this.attributes[key] ?? null; }, removeAttribute(key) { delete this.attributes[key]; },
      addEventListener(type, handler) { (this.listeners[type] ||= []).push(handler); }, removeEventListener() {},
      contains(target) { return target === this || this.children.some(child => child.contains(target)); },
      querySelectorAll(selector) { return this.children.flatMap(child => [...(matches(child, selector) ? [child] : []), ...child.querySelectorAll(selector)]); },
      querySelector(selector) { return this.querySelectorAll(selector)[0] || null; } };
    node.classList = { add(name) { node.className += ' ' + name; }, remove() {}, contains(name) { return node.className.split(/\s+/u).includes(name); } };
    Object.defineProperty(node, 'textContent', { get() { return this.ownText + this.children.map(child => child.textContent).join(''); }, set(value) { this.ownText = String(value); this.children = []; } });
    return node;
  };
  document.body = document.createElement('body');
  const root = document.createElement('div'); document.body.append(root);
  return { document, root };
}

test('R4: a progress tick updates the insertion panel in place; a phase change still rebuilds it', () => {
  const { root } = fakeDocument();
  const campaign = CAMPAIGNS.find(entry => entry.id === QZ17.id), world = WORLDS.find(entry => entry.id === campaign.worldId);
  const state = createMissionInsertionV62({ operation: { id: 'operation-1-qz17', campaignId: campaign.id, worldId: world.id }, campaign, world });
  const ui = new MissionInsertionUiV62({ root, state, autoProgress: false, now: () => 1000 });
  const button = () => root.querySelector('[data-insertion-action="advance"]');
  const first = button(), bar = root.querySelector('.mission-insertion-v62__progress'), before = bar.dataset.progress;
  for (let n = 0; n < 4; n++) ui.tick(250);
  assert.equal(button(), first, 'the advance button is the same node across ticks: a press and its release meet the same button');
  assert.notEqual(root.querySelector('.mission-insertion-v62__progress').dataset.progress, before, 'the progress moved');
  const phase = ui.state.currentPhaseId; ui.advance();
  assert.notEqual(ui.state.currentPhaseId, phase); assert.notEqual(button(), first, 'a new phase renders its own controls');
  ui.destroy();
});

// —— R5 · hub crises spawn on the deck they recorded ——
test('R5: an ordinary crisis spawns on its recorded deck and room; the Interlude keeps its own deck-2 binding', () => {
  const recorded = new Function('HUB_DECKS', `${fnBody('hubCrisisRecordedDeckV188')}; return hubCrisisRecordedDeckV188;`)(HUB_DECKS);
  assert.equal(recorded({ id: 'crisis-med', kind: 'pathogen', deck: 1, roomId: 'medical' }), 'recorded');
  assert.equal(recorded({ id: 'crisis-x', deck: 1, roomId: 'reactor' }), false, 'a room of another deck is not a recorded place');
  assert.match(app, /hubEngine\.crisisDeckBoundV188 = crisis => interludeCrisisDeckBoundV188\(saveSystem\.data, crisis\) \|\| hubCrisisRecordedDeckV188\(crisis\);/);
  const hub = Object.create(HubV51.prototype);
  Object.assign(hub, { enemies: [], projectiles: [], floorY: 600, state: { deck: 0 }, crisisDeckBoundV188: recorded });
  hub.configureCrisis({ id: 'crisis-med', kind: 'pathogen', count: 3, deck: 1, roomId: 'medical', resolved: false });
  assert.equal(hub.enemies.length, 0, 'nothing on the marine’s deck (briefing, deck 0)');
  assert.deepEqual(hub.crisisHeldThreatsV188(), { count: 3, deck: 1 });
  assert.equal(hub.crisis.deckV188, undefined, 'the Interlude hunt does not start for an ordinary crisis');
  hub.state.deck = 1; hub.syncCrisisDeckV188();
  assert.equal(hub.enemies.length, 3, 'the threats are on the recorded deck');
  assert.match(fnBody('heldThreatsReadoutV188'), /HUB_DECKS\[held\?\.deck\]\?\.name/);
});

// —— R6 · a pending jump is in the hub objective panel ——
test('R6: the hub objective panel puts the confirmed jump (or the wake en route) first', () => {
  const objective = new Function('standaloneContext', 'voyageUiV188', 'voyageInTransitV188', 'saveSystem',
    `${fnBody('hubVoyageObjectiveV188')}; return hubVoyageObjectiveV188;`);
  const make = (voyage, transit) => objective(null, { hubObjective: () => voyage }, () => transit, { data: {} });
  assert.equal(make('Saut confirmé vers Cocyte.', false)({ story: 'QZ-18 · Le dernier relais' }), 'Saut confirmé vers Cocyte. · QZ-18 · Le dernier relais');
  assert.equal(make('Réveil en cours de route : brèche.', true)({ story: 'QZ-18' }), 'Réveil en cours de route : brèche.');
  assert.equal(make('', false)({ story: 'QZ-18' }), '');
  assert.equal(make('Saut confirmé.', false)({ story: 'QZ-18', blocked: true }), '', 'the prologue objectives keep the panel');
  assert.match(app, /if \(voyageObjectiveV188\) byId\('hub-onboarding-objective-v84'\)\.textContent = voyageObjectiveV188;/);
});

// —— « Touche 2 · Medkit 6/6 » : the dock numbered its items without a key ——
test('medkit key: keys 1-9 use the numbered dock items through the button path; the hive and APC menus keep their digits', () => {
  const clicks = [], errors = [];
  const button = (id, disabled = false) => ({ dataset: { useEquipment: id }, disabled, title: disabled ? 'Santé déjà au maximum.' : '', click() { clicks.push(id); } });
  const buttons = [button('equipment-tracker'), button('equipment-medkit')];
  const dock = Object.create(PlaceablesDockV86.prototype);
  Object.assign(dock, { engine: { running: true, paused: false, mission: { state: 'active' } }, onError: message => errors.push(message), render() {},
    root: { closest: () => ({ classList: { contains: () => true } }), querySelectorAll: () => buttons } });
  const key = code => dock.handleHotkeyV188({ code, target: { tagName: 'CANVAS' }, preventDefault() {} });
  assert.equal(key('Digit2'), true); assert.deepEqual(clicks, ['equipment-medkit']);
  assert.equal(key('Digit3'), false, 'no third item');
  buttons[1].disabled = true; buttons[1].title = 'Santé déjà au maximum.';
  assert.equal(key('Digit2'), false); assert.deepEqual(errors, ['Santé déjà au maximum.'], 'a disabled item says why');
  dock.engine.isHiveMissionV131 = () => true; assert.equal(key('Digit1'), false);
  assert.equal(dock.handleHotkeyV188({ code: 'Digit1', target: { tagName: 'INPUT' } }), false);
  assert.match(read('src/placeables-ui-v86.js'), /\$\{index \+ 1\}\. \$\{escape\(playerEquipmentNameV188\(item\.name, /, 'the numbers the keys follow are the dock labels');
});
