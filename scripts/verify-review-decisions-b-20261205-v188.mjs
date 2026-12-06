// V188 — owner decisions of 2026-12-05 (review B: levels, cinematics, player screens). One block per decision:
//  1. CIN-A — 10–15 s intros for the eight annexes, after the landing;     2. cinematics wait for the dropship landing;
//  3. CIN-50 — no reprise cut, Act IV replays the full CIN-50 once (CIN-B option C, interpretation recorded in
//     docs/development/QUESTIONS_PROPRIETAIRE_V188.md);                    4. C1 — a visible ambient vent outside the depth
//     section, through which the Rampant comes and goes;                   5. Kappa — the hold waves climb the approach the
//     player scouted;                                                       6. Act IV depot — examinable cradles, cocoons and
//     recorder; the dossier piece comes from examining them (Q-IF-3);      7. « La route du dépôt » drawn as a rainy exterior
//     behind named slots (Q-IF-4);                                          8. RM-5 — production notes off the player screens;
//  9. RM-4 — the Yautja weapons leave the main armory (owned ones stay);  10. French leftovers; 11. RM-6 — star chart
//     labels, Zeta pile-up, backwards clock; 12. IF-12 — no version number in the profile line; 13. IF-14 — the S1 crank.
// Fixtures: the production GameEngine in Node (scripts/engine-host-v188.mjs) on each mission's own level (LEVEL_SEEDS,
// seed 7) and minimal saves built here. Declared injections (named where used): the player teleported next to an
// interactive object or far from a vent, health kept full, the Black Cocoon state advanced to the hold, enemies cleared
// before a wave, the mission clock moved past the ambient Rampant's first spawn. Values marked [PROPOSÉ] in the sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, WEAPONS, ENEMIES, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { buildBlackCocoonLevelV121 } from '../src/black-cocoon-runtime-v121.js';
import { CINEMATICS_V188, CINEMATIC_IDS_V188, cinematicDurationV188 } from '../src/story-cinematics-v188.js';
import { ADDED_ANNEX_INTRO_CINEMATICS_V188, ADDED_CINEMATIC_TRIGGERS_V188, addedMissionStartCinematicV188, act4Cin50PlanV188,
  ACT4_CIN50_REPLAY_MARKER_V188 } from '../src/added-cinematics-v188.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { markStoryCinematicSeenV188, normalizeStoryCampaignV188 } from '../src/story-campaign-v188.js';
import { CRAWLER_AMBIENT_EXTRA_VENTS_V188, CRAWLER_AMBIENT_LEAVE_V188, crawlerAmbientExtraVentV188 } from '../src/crawler-caste-v188.js';
import { DEPOT_EXHIBITS_V188, DEPOT_EXHIBIT_IDS_V188, depotRevealHeldV188, openDepotRevealV188, markDepotExhibitExaminedV188,
  normalizeDepotRevealV188, drawDepotExhibitV188 } from '../src/act4-depot-exhibits-v188.js';
import { storyDossierV188 } from '../src/story-dossier-v188.js';
import { ROUTE_DEPOT_EXTERIOR_SLOTS_V188, ROUTE_DEPOT_EXTERIOR_SOURCES_V188, isRouteDepotExteriorV188, drawRouteDepotBackdropV188,
  drawRouteDepotGroundV188, drawRouteDepotRainV188 } from '../src/route-depot-exterior-v188.js';
import { missionDeploymentLogV188 } from '../src/mission-deployment-log-v188.js';
import { PROVISIONAL_PLAQUE_LABEL_V188, PROVISIONAL_PLAQUE_PLAYER_LABEL_V188 } from '../src/weapon-provisional-plaque-v188.js';
import { CHART_LANDMARKS_V188, landmarkCardV188, landmarkLogV188 } from '../src/star-chart-v188.js';
import { isYautjaWeaponV188, armoryListsWeaponV188, armorySellsWeaponV188, YAUTJA_ARMORY_LOCK_V188 } from '../src/armory-yautja-gate-v188.js';
import { playerCatalogNameV110, playerEquipmentNameV188 } from '../src/player-surfaces-v110.js';
import { playerCanonicalNameV188 } from '../src/catalog-ui-v62.js';
import { JUMP_CHARGE_MS_V116, getJumpProgressV116, jumpClockAheadV188, rebaseJumpClockV188 } from '../src/galaxy-jump-v115.js';
import { STATION_S1_CRANK_CLEARANCE_V188 } from '../src/station-mission-levels-v188.js';
import { EN_CATALOG_V185, EN_PATTERNS_V185 } from '../src/i18n-en-catalog-v185.js';
import * as CATALOG from '../src/i18n-en-catalog-v185.js';
import { autoTranslateV185, useCatalogV185 } from '../src/i18n-auto-v185.js';
import { currentLanguageV185, setLanguageV185 } from '../src/i18n-v185.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const app = read('src/app.js');
const campaignOf = id => CAMPAIGNS.find(entry => entry.id === id);
const worldOf = campaign => WORLDS.find(world => world.id === campaign.worldId);
const feetX = actor => actor.x + actor.w / 2;
const listen = engine => { const events = [], previous = engine.onEvent; engine.onEvent = event => { events.push(event); return previous?.(event); }; return events; };
async function mission(id, save, { keepEnemies = false } = {}) {
  const campaign = campaignOf(id), world = worldOf(campaign);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  return fixture({ campaign, seed: 7, keepEnemies, options: { world, missionLevel, narrativeArchiveSave: save } });
}
async function depot(save) {
  const campaign = campaignOf('special-black-cocoon'), world = worldOf(campaign);
  const missionLevel = buildBlackCocoonLevelV121({ campaign, world, levelSeeds: LEVEL_SEEDS });
  return fixture({ campaign, seed: 7, keepEnemies: false, options: { world, missionLevel, narrativeArchiveSave: save, enemyCatalog: ENEMIES } });
}
function english(run) {
  const previous = currentLanguageV185();
  useCatalogV185(CATALOG);
  setLanguageV185('en', { document: null, storage: null, persist: false });
  try { return run(text => autoTranslateV185(text)); } finally { setLanguageV185(previous, { document: null, storage: null, persist: false }); }
}
function recorder() {
  const calls = [];
  const ctx = new Proxy({ measureText: value => ({ width: String(value).length * 7 }), createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }) }, { get: (object, key) => key in object ? object[key] : (...args) => calls.push(key) });
  return { ctx, calls };
}

// ---------------------------------------------------------------- 1. CIN-A
test('CIN-A: the eight annexes open on a 10–15 s bilingual intro, once, not on a resumed mission', () => {
  const annexes = ['colony-a-ecole', 'colony-a-pluie', 'colony-a-registre', 'colony-a-ferme', 'station-a-kessler', 'station-a-ivarsson', 'station-a-anneau', 'station-a-sas'];
  assert.deepEqual(Object.keys(ADDED_ANNEX_INTRO_CINEMATICS_V188), annexes);
  for (const campaignId of annexes) {
    assert.ok(campaignOf(campaignId), `${campaignId} is a campaign`);
    const id = ADDED_ANNEX_INTRO_CINEMATICS_V188[campaignId];
    assert.ok(CINEMATIC_IDS_V188.includes(id), id);
    const seconds = cinematicDurationV188(id);
    assert.ok(seconds >= 10 && seconds <= 15, `${id}: ${seconds} s`);
    assert.ok(CINEMATICS_V188[id].title.fr && CINEMATICS_V188[id].title.en, `${id} title`);
    assert.deepEqual(ADDED_CINEMATIC_TRIGGERS_V188[id], { campaignId, when: 'start' });
    assert.equal(addedMissionStartCinematicV188(campaignId), id);
    assert.equal(addedMissionStartCinematicV188(campaignId, { seen: [id] }), null, `${id} plays once`);
    assert.equal(addedMissionStartCinematicV188(campaignId, { resumed: true }), null, `${id}: not on a resume`);
  }
});

// ---------------------------------------------------------------- 2. landing first
test('cinematics keep waiting for the dropship landing (deferred to the handover, then played)', () => {
  assert.match(app, /if \(activeView === 'play' && engine\.running && engine\.dropshipHandoverBlocksV188\?\.\(\)\) \{\n\s+deferredCinematicV188\?\.resolve\('replaced'\);\n\s+return new Promise\(resolve => \{ deferredCinematicV188 = \{ id, options: \{ once, record, context \}, resolve \}; \}\);/);
  assert.match(app, /insertion-handover-complete-v188/);
  // The annex intros go through the same entry point as every mission-start cinematic.
  assert.match(app, /addedMissionStartCinematicV188\(/);
});

// ---------------------------------------------------------------- 3. CIN-50
test('CIN-50: the reprise cut is gone; Act IV replays the full CIN-50 once, legacy saves included', () => {
  assert.ok(!CINEMATIC_IDS_V188.includes('cin-50-court'));
  assert.equal(CINEMATICS_V188['cin-50-court'], undefined);
  assert.equal(cinematicDurationV188('cin-50'), 35);
  assert.deepEqual(act4Cin50PlanV188({ seen: [] }), { id: 'cin-50', replay: false, marker: null }, 'never seen: it plays as itself');
  assert.deepEqual(act4Cin50PlanV188({ seen: ['cin-50'] }), { id: 'cin-50', replay: true, marker: ACT4_CIN50_REPLAY_MARKER_V188 });
  assert.equal(act4Cin50PlanV188({ seen: ['cin-50', ACT4_CIN50_REPLAY_MARKER_V188] }), null, 'once');
  assert.equal(act4Cin50PlanV188({ seen: ['cin-50', 'cin-50-court'] }), null, 'a save that saw the former reprise does not replay it again');
  assert.deepEqual(ADDED_CINEMATIC_TRIGGERS_V188[ACT4_CIN50_REPLAY_MARKER_V188], { campaignId: 'special-black-cocoon', when: 'start', afterSeen: 'cin-50', plays: 'cin-50', replay: true });
  // The marker is an additive seen flag that survives migration; the seen list holds every cinematic.
  const save = createDefaultSave();
  assert.ok(markStoryCinematicSeenV188(save, 'cin-50'));
  assert.ok(markStoryCinematicSeenV188(save, ACT4_CIN50_REPLAY_MARKER_V188));
  assert.deepEqual(migrateSave(structuredClone(save)).storyCampaignV188.cinematicsSeen.slice(-2), ['cin-50', ACT4_CIN50_REPLAY_MARKER_V188]);
  const crowded = normalizeStoryCampaignV188({ cinematicsSeen: CINEMATIC_IDS_V188 });
  assert.equal(crowded.cinematicsSeen.length, CINEMATIC_IDS_V188.length, 'the seen list is not truncated below the number of cinematics');
});

// ---------------------------------------------------------------- 4. C1 vent
test('C1: the ambient Rampant comes out of a visible vent outside the depth section, and goes back into it', async () => {
  const spec = CRAWLER_AMBIENT_EXTRA_VENTS_V188['colony-c1'];
  assert.equal(spec.id, 'colony-c1-ambient-vent');
  const run = await mission('colony-c1', { colonyMissionsV188: { grue: null } });
  const { engine } = run, events = listen(engine);
  const section = engine.missionDepthSectionV188;
  const vent = engine.crawlerAmbientVentsV188().find(entry => entry.id === spec.id);
  assert.ok(vent, 'the C1 vent exists');
  assert.deepEqual(vent, crawlerAmbientExtraVentV188('colony-c1', section, engine.platforms));
  assert.ok(vent.x + vent.w <= section.x0 - spec.clearance + 1, 'outside the depth section');
  assert.ok(engine.platforms.some(p => Math.abs(p.y - section.floorY) < 6 && p.x <= vent.x && p.x + p.w >= vent.x + vent.w), 'standing on the floor');
  assert.equal(crawlerAmbientExtraVentV188('colony-c2', section, engine.platforms), null, 'only C1 gets the extra vent');
  // Injection: the player far east, the mission clock past the first spawn, only ambient enemies kept.
  Object.assign(engine.player, { x: 2600, y: section.floorY - engine.player.h, vx: 0, vy: 0 }); engine.player.depthZ = 0;
  engine.enemies = engine.enemies.filter(enemy => enemy.crawlerAmbientV188);
  engine.mission.elapsed = 61; engine.insertionGraceV188 = null;
  for (let i = 0; i < 40 && !events.some(e => e.type === 'crawler-ambient-spawn-v188'); i++) { engine.player.health = 100; tick(engine, .05); }
  const spawn = events.find(e => e.type === 'crawler-ambient-spawn-v188');
  assert.ok(spawn, 'a Rampant came out');
  assert.equal(spawn.vent ?? spawn.ventId, spec.id, JSON.stringify(spawn));
  let left = null;
  const limit = (CRAWLER_AMBIENT_LEAVE_V188.noContactSeconds + 20) / .05;
  for (let i = 0; i < limit && !left; i++) { engine.player.health = 100; engine.player.x = 4600; tick(engine, .05); left = events.find(e => e.type === 'crawler-ambient-leave-v188'); }
  assert.ok(left, 'it went back into its vent');
  assert.ok(!engine.enemies.some(enemy => enemy.crawlerAmbientV188 && enemy.alive), 'and left the level');
  engine.stop?.();
});

// ---------------------------------------------------------------- 5. Kappa
test('Kappa: the hold waves come up the approach the player scouted', async () => {
  const feet = {}, KIND = { drain: 'ditch', fence: 'industrial-ladder' };
  for (const approach of ['drain', 'fence']) {
    const run = await depot({ storyCampaignV188: { addedMissionsV188: { 'story-route-depot': { approach } } } });
    const { engine } = run, events = listen(engine), s = engine.blackCocoonV121;
    // Injection: the Black Cocoon state advanced to the hold at the second beacon, enemies cleared.
    Object.assign(s, { freed: true, equipmentRecovered: true, relayContact: true, power: 'battery', battery: true, route: approach === 'drain' ? 'cooling' : 'industrial',
      surfaceReached: true, deltaAbandoned: true, phase: 'hold', beacons: [true, true], extractionElapsed: 0, nextWaveAt: 0, wavesSpawned: 0 });
    engine.syncBlackCocoonWorldV121();
    const beacon = engine.blackCocoonPropsV121.beacon2;
    Object.assign(engine.player, { x: beacon.x - engine.player.w / 2, y: beacon.groundY - engine.player.h, vx: 0, vy: 0 });
    engine.enemies = [];
    const foot = engine.addedDepotWaveFootV188();
    assert.ok(foot && foot.approach === KIND[approach], `${approach}: a foot on the scouted approach (${JSON.stringify(foot)})`);
    feet[approach] = foot.x;
    for (let i = 0; i < 200 && !engine.enemies.some(enemy => enemy.alive); i++) { engine.player.health = 100; tick(engine, .05); }
    const wave = events.find(e => e.type === 'black-cocoon-wave');
    assert.equal(wave?.approach, KIND[approach]);
    const first = engine.enemies.filter(enemy => enemy.alive);
    assert.ok(first.length && first.every(enemy => Math.abs(feetX(enemy) - foot.x) <= 120), `${approach}: spawned at the foot of the ladder`);
    let surfaced = false;
    for (let i = 0; i < 300 && !surfaced; i++) { engine.player.health = 100; engine.player.armor = 100; tick(engine, .05); surfaced = engine.enemies.some(enemy => enemy.alive && enemy.y + enemy.h <= beacon.groundY + 6); }
    assert.ok(surfaced, `${approach}: the wave climbs to the surface`);
    engine.stop?.();
  }
  assert.notEqual(feet.drain, feet.fence, 'each approach has its own ladder');
});

// ---------------------------------------------------------------- 6. Act IV depot
test('Act IV depot: cradles, recorder and cocoons are examinable; the dossier piece comes from examining all three', async () => {
  assert.deepEqual(DEPOT_EXHIBIT_IDS_V188, ['qz17-cradles', 'asphodele-recorder', 'human-cocoons']);
  for (const exhibit of DEPOT_EXHIBITS_V188) assert.ok(exhibit.prompt.fr && exhibit.prompt.en && exhibit.text.fr && exhibit.text.en && exhibit.slot, exhibit.id);
  assert.match(DEPOT_EXHIBITS_V188.find(e => e.id === 'human-cocoons').text.fr, /Port-Méridien, QZ-18/);
  const run = await depot({ storyCampaignV188: {} });
  const { engine } = run, events = listen(engine);
  Object.assign(engine.blackCocoonV121, { freed: true, phase: 'equipment' }); // injection: the squad freed from the cocoons
  for (const exhibit of engine.depotExhibitsV188) {
    Object.assign(engine.player, { x: exhibit.x - engine.player.w / 2, y: exhibit.groundY - engine.player.h, vx: 0, vy: 0 }); // injection: placed at the exhibit
    tick(engine, .05);
    assert.equal(engine.getInteractionPrompt(), DEPOT_EXHIBITS_V188.find(e => e.id === exhibit.id).prompt.fr);
    engine.interact(engine.player);
    assert.equal(exhibit.examined, true, exhibit.id);
  }
  const examined = events.filter(e => e.type === 'depot-exhibit-examined-v188');
  assert.deepEqual(examined.map(e => e.id), DEPOT_EXHIBIT_IDS_V188);
  assert.deepEqual(examined.map(e => e.all), [false, false, true]);
  const { ctx, calls } = recorder();
  for (const exhibit of engine.depotExhibitsV188) assert.notEqual(drawDepotExhibitV188(ctx, exhibit), false);
  assert.ok(calls.length > 20, 'drawn in Canvas primitives');
  engine.stop?.();
  // The save: the piece is held only once the three are examined; a legacy save that completed Act IV keeps it.
  const save = createDefaultSave();
  const held = () => storyDossierV188(save).pieces.find(piece => piece.id === 'depot-cradles')?.held === true;
  assert.ok(openDepotRevealV188(save));
  assert.equal(held(), false);
  for (const [index, id] of DEPOT_EXHIBIT_IDS_V188.entries()) { markDepotExhibitExaminedV188(save, id); assert.equal(depotRevealHeldV188(save), index === 2, id); }
  assert.equal(held(), true);
  assert.deepEqual(migrateSave(structuredClone(save)).storyCampaignV188.depotRevealV188, normalizeDepotRevealV188(save.storyCampaignV188.depotRevealV188));
  const legacy = createDefaultSave();
  legacy.galaxy.completedCampaignIds = [...(legacy.galaxy.completedCampaignIds || []), 'special-black-cocoon'];
  assert.equal(depotRevealHeldV188(legacy), true, 'legacy rule: Act IV completed before the exhibits existed');
});

// ---------------------------------------------------------------- 7. depot road exterior
test('La route du dépôt: a rainy exterior drawn in Canvas behind named slots; no interior pipes', async () => {
  assert.deepEqual(ROUTE_DEPOT_EXTERIOR_SLOTS_V188, ['route-depot-ext-sky', 'route-depot-ext-depot', 'route-depot-ext-fence', 'route-depot-ext-ground', 'route-depot-ext-rain']);
  assert.ok(isRouteDepotExteriorV188('story-route-depot'));
  assert.ok(!isRouteDepotExteriorV188('story-quai-nord'));
  assert.match(ROUTE_DEPOT_EXTERIOR_SOURCES_V188, /Documenté/); assert.match(ROUTE_DEPOT_EXTERIOR_SOURCES_V188, /Adapté/);
  assert.doesNotMatch(ROUTE_DEPOT_EXTERIOR_SOURCES_V188, /1:1/);
  for (const reducedMotion of [false, true]) {
    const { ctx, calls } = recorder();
    drawRouteDepotBackdropV188(ctx, { cameraX: 400, time: 3, reducedMotion });
    drawRouteDepotGroundV188(ctx, { x: 0, y: 600, w: 900, h: 40 }, { time: 3, reducedMotion });
    drawRouteDepotRainV188(ctx, { cameraX: 400, time: 3, reducedMotion });
    assert.ok(calls.length > 30, `drawn (${reducedMotion ? 'reduced motion' : 'motion'})`);
  }
  const run = await mission('story-route-depot', {});
  assert.ok(run.engine.routeDepotExteriorV188(), 'the runtime switches the mission to the exterior');
  for (const method of ['drawMaintenancePipes', 'drawCeilingCables', 'drawForegroundPipes']) assert.equal(run.engine[method]?.(recorder().ctx), 0, `${method}: no interior pipes outside`);
  run.engine.stop?.();
});

// ---------------------------------------------------------------- 8. RM-5
test('RM-5: the player screens speak in the universe voice; production notes stay in developer mode', () => {
  // Mission log: no « alliés IA physiques », no sprite sheets.
  for (const [count, line] of [[0, 'ESCOUADE DÉPLOYÉE · aucun marine en appui'], [1, 'ESCOUADE DÉPLOYÉE · 1 marine en appui'], [4, 'ESCOUADE DÉPLOYÉE · 4 marines en appui']])
    assert.equal(missionDeploymentLogV188({}, count), line);
  assert.doesNotMatch(app, /alliés IA physiques/);
  // Armory plate: the player reads the armory's schematic; the production label is developer only.
  assert.equal(PROVISIONAL_PLAQUE_PLAYER_LABEL_V188, 'SCHÉMA DE L’ARMURERIE');
  assert.match(PROVISIONAL_PLAQUE_LABEL_V188, /provisoire/i);
  const plaque = read('src/weapon-provisional-plaque-v188.js');
  assert.match(plaque, /caption\.textContent = developer \? PROVISIONAL_PLAQUE_LABEL_V188 : PROVISIONAL_PLAQUE_PLAYER_LABEL_V188/);
  // Catalogue: illustration notes, sources, policy, appearances, canon source rows, credits, base references are gated.
  const catalog = read('src/catalog-ui-v62.js');
  assert.match(catalog, /const production = Boolean\(this\.developerModeV110\);/);
  for (const gate of [/if \(production && record\.visual\?\.illustrationNote\)/, /if \(production && record\.catalogPolicyV105\?\.note\)/, /if \(production && appearances/,
    /if \(production\) appendDefinitionRows\(this\.document, canonData, record\.canonFacts\.source/, /if \(!technical && !dossier\?\.sourceWork && !weapon\?\.work\) return;/, /const sources = technical \? \[/,
    /'AUCUNE IMAGE AUX ARCHIVES'/, /Modèle référencé à l’armurerie du Tantalus\./]) assert.match(catalog, gate);
  assert.match(app, /sourcePanel\.innerHTML = developerModeV110 \? renderWeaponFidelityDossiersV170\(\) : '';/);
  assert.equal(playerCanonicalNameV188('Flamethrower (Nostromo, Alien 1979)'), 'Flamethrower (Nostromo)', 'no film citation on the model line');
  assert.equal(playerCanonicalNameV188('M41A Pulse Rifle'), 'M41A Pulse Rifle');
  // Landmarks: a navigation record, not a fidelity card; the card stays the documentation record.
  for (const mark of CHART_LANDMARKS_V188) for (const language of ['fr', 'en']) {
    const log = landmarkLogV188(mark.id, language);
    assert.ok(log.log.length > 40, `${mark.id} ${language}`);
    assert.doesNotMatch(`${log.status} ${log.log}`, /1:1|\(\d{4}\)|ADAPTATION|DOCUMENT|À DÉFINIR|TO DEFINE|\[À VÉRIFIER\]|\[TO VERIFY\]/, `${mark.id} ${language}`);
    assert.ok(landmarkCardV188(mark.id, language).source, 'the sourced card is kept');
  }
  const voyage = read('src/voyage-ui-v188.js');
  assert.match(voyage, /const card = landmarkLogV188\(id, lang\(\)\);/);
  assert.doesNotMatch(voyage, /card\.labels\.adapted/);
  // Archive dialogs without a picture no longer keep an empty frame.
  assert.match(read('src/content-gap-ui-v188.js'), /\} else \{ canvas\.hidden = true; canvas\.style\.display = 'none'; \}/);
});

// ---------------------------------------------------------------- 9. RM-4
test('RM-4: the Yautja weapons leave the main armory; a weapon already owned stays owned and listed', () => {
  const yautja = WEAPONS.filter(isYautjaWeaponV188);
  assert.ok(yautja.length >= 4, 'plasma rifle, combi-stick, smart disc, wrist blades');
  const save = createDefaultSave();
  for (const weapon of yautja) { assert.equal(armoryListsWeaponV188(weapon, save), false, weapon.id); assert.equal(armorySellsWeaponV188(weapon), false); }
  save.strategy.inventory.weaponIds.push(yautja[0].id);
  assert.equal(armoryListsWeaponV188(yautja[0], save), true, 'owned: still listed');
  const human = WEAPONS.find(weapon => !isYautjaWeaponV188(weapon));
  assert.ok(armoryListsWeaponV188(human, createDefaultSave()) && armorySellsWeaponV188(human));
  assert.match(app, /if \(!owned && kind === 'weapon' && !armorySellsWeaponV188\(item\)\) return \[\{ id: 'yautja-locked', label: YAUTJA_ARMORY_LOCK_V188\.label, disabled: true,/);
  assert.match(app, /if \(catalog === 'weapons' && !armoryListsWeaponV188\(WEAPONS\.find\(entry => entry\.id === record\.id\), saveSystem\.data\)\) return false;/);
  assert.match(app, /if \(kind === 'weapon' && !armorySellsWeaponV188\(procured\)\) toast\(YAUTJA_ARMORY_LOCK_V188\.title\);/);
  english(en => { assert.equal(en(YAUTJA_ARMORY_LOCK_V188.label), 'YAUTJA ARCHIVE · NOT ISSUED'); assert.notEqual(en(YAUTJA_ARMORY_LOCK_V188.title), YAUTJA_ARMORY_LOCK_V188.title); });
});

// ---------------------------------------------------------------- 10. French leftovers
test('French screens: bestiary filters, « — altéré », issue kit names and survivor plurals; English kept by the catalogue', () => {
  const html = read('index.html');
  const filter = html.match(/<select id="biology-filter">(.*?)<\/select>/)[1];
  assert.equal(filter, '<option value="all">Toutes biologies</option><option value="xenomorph">Xénomorphes</option><option value="hybrid">Hybrides</option><option value="pathogen">Pathogènes</option><option value="synthetic">Synthétiques</option><option value="human">Humains</option><option value="engineer">Ingénieurs</option><option value="fauna">Faune</option>');
  assert.equal(playerCatalogNameV110('Praetorian — Altered'), 'Praetorian — altéré');
  assert.equal(playerCatalogNameV110('Warrior'), 'Warrior');
  assert.equal(playerEquipmentNameV188('Motion Tracker'), 'Détecteur de mouvement');
  assert.equal(playerEquipmentNameV188('Medkit'), 'Kit médical');
  assert.equal(playerEquipmentNameV188('Medkit', 'en'), 'Medkit');
  assert.equal(playerEquipmentNameV188('Flashlight'), 'Flashlight');
  assert.match(app, /playerEquipmentNameV188\(EQUIPMENT\.find\(\(entry\) => entry\.id === id\)\?\.name \|\| id, currentLanguageV185\(\)\)/);
  assert.match(read('src/placeables-ui-v86.js'), /\$\{escape\(playerEquipmentNameV188\(item\.name, model\.language \|\| globalThis\.document\?\.documentElement\?\.lang \|\| 'fr'\)\)\}/, 'mission equipment bar');
  const quay = read('src/story-quai-nord-v188.js');
  assert.doesNotMatch(quay, /\$\{count\} survivant\(s\)/);
  assert.match(quay, /count === 1 \? 'Chambre froide ouverte : 1 survivant\. Le ramener au dropship\.' : count \? `Chambre froide ouverte : \$\{count\} survivants\./);
  english(en => {
    for (const [fr, expected] of [['Pathogènes', 'Pathogens'], ['Xénomorphes', 'Xenomorphs'], ['Praetorian — altéré', 'Praetorian — Altered'], ['Kit médical', 'Medkit'],
      ['Détecteur de mouvement', 'Motion tracker'], ['Chambre froide ouverte : 1 survivant. Le ramener au dropship.', 'Cold room open: 1 survivor. Bring them to the dropship.'],
      ['Chambre froide ouverte : 4 survivants. Les ramener au dropship.', 'Cold room open: 4 survivors. Bring them to the dropship.'],
      ['ESCOUADE DÉPLOYÉE · 3 marines en appui', 'SQUAD DEPLOYED · 3 marines in support'], ['AUCUNE IMAGE AUX ARCHIVES', 'NO IMAGE IN THE ARCHIVES'],
      ['SCHÉMA DE L’ARMURERIE', 'ARMORY SCHEMATIC'], ['Profil 1 · 4 opérations · LOCAL', 'Profile 1 · 4 operations · LOCAL']]) assert.equal(en(fr), expected, fr);
  });
  assert.ok(EN_CATALOG_V185['Pathogènes'] && EN_PATTERNS_V185['{0} — altéré']);
});

// ---------------------------------------------------------------- 11. RM-6
test('RM-6: chart labels use the base place name, one per place; landmarks on a world do not pile up; the countdown survives a backwards clock', () => {
  assert.match(app, /function chartPlaceNameV188\(name\) \{ return String\(name \|\| ''\)\.split\(\/\\s\+—\\s\+\/\)\[0\]; \}/);
  assert.match(app, /<span class="world-node-name-v188" data-world-full-name-v188="\$\{escapeHtml\(world\.name\)\}"\$\{labelledV188 \? '' : ' hidden'\}>\$\{escapeHtml\(chartPlaceNameV188\(world\.name\)\)\}/);
  assert.match(app, /aria-label="\$\{escapeHtml\(world\.name\)\}/, 'the full name stays on the button');
  assert.match(read('src/voyage-ui-v188.js'), /node\.dataset\.landmarkOnWorldV188 = 'true'/);
  assert.match(read('styles.css'), /\.landmark-node-v188\[data-landmark-on-world-v188\] span \{ display: none; \}/);
  // A charge stored by a clock 177 years ahead (dev fixture at 2204) reads at most 8 s, then restarts at « now ».
  const worlds = WORLDS.slice(0, 2), ahead = Date.UTC(2204, 0, 1, 6), now = Date.UTC(2026, 11, 5, 12);
  const save = { galaxy: { jumpV116: { schema: 116, phase: 'charging', originWorldId: worlds[0].id, destinationId: worlds[1].id, startedAt: ahead, readyAt: ahead + JUMP_CHARGE_MS_V116 } } };
  const progress = getJumpProgressV116(save, worlds, now);
  assert.equal(progress.remainingMs, JUMP_CHARGE_MS_V116);
  assert.ok(Math.ceil(progress.remainingMs / 1000) <= 8, 'no « T−5587790279 s »');
  assert.ok(jumpClockAheadV188(save, worlds, now));
  assert.equal(rebaseJumpClockV188(save, worlds, now), true);
  assert.deepEqual([save.galaxy.jumpV116.startedAt, save.galaxy.jumpV116.readyAt, save.galaxy.jumpV116.destinationId], [now, now + JUMP_CHARGE_MS_V116, worlds[1].id]);
  assert.equal(getJumpProgressV116(save, worlds, now + JUMP_CHARGE_MS_V116).remainingMs, 0, 'it then arrives normally');
  assert.equal(rebaseJumpClockV188(save, worlds, now + 1000), false, 'a normal charge is left alone');
  assert.match(app, /if \(rebaseJumpClockV188\(saveSystem\.data, WORLDS\)\) \{/);
});

// ---------------------------------------------------------------- 12. IF-12
test('IF-12: the profile line carries no version number', () => {
  const line = app.match(/byId\('save-state'\)\.textContent = `([^\n]*)`;/)[1];
  assert.doesNotMatch(line, /RELEASE\.version/);
  assert.match(line, /^Profil \$\{saveSystem\.profile\} · \$\{number\(saveSystem\.data\.statistics\.campaigns\)\} opérations · /);
  assert.ok(EN_PATTERNS_V185['Profil {0} · {1} opérations · {2}']);
});

// ---------------------------------------------------------------- 13. IF-14
test('IF-14: the S1 crank is reachable and its prompt wins over the nearby pickup', async () => {
  const run = await mission('station-s1', { stationV188: { introHeard: true, cassius: 'rewrite', scenesSeen: [] } });
  const { engine } = run, places = engine.stationLevelV188.places, crank = places.crank;
  for (const cover of engine.covers || []) assert.ok(cover.x + cover.w <= crank.x - STATION_S1_CRANK_CLEARANCE_V188 || cover.x >= (places.x.dockDoor ?? crank.x + 70), `cover ${cover.id} clear of the crank strip`);
  for (const dx of [-70, -50, -30, 0]) {
    // Injection: the player placed at the crank's floor, dx px west of it.
    Object.assign(engine.player, { x: crank.x + dx - engine.player.w / 2, y: crank.y - engine.player.h, vx: 0, vy: 0 }); engine.player.depthZ = 0;
    tick(engine, .05);
    assert.match(engine.getInteractionPrompt() || '', /CYCLER LE SAS À LA MANIVELLE/, `${dx} px`);
  }
  // Walked from the drop point with the real input path (jumping the low cover on the way, west of the cleared strip),
  // the player comes up against the sealed bulkhead within reach of the crank, standing on the floor.
  Object.assign(engine.player, { x: places.x.drop, y: crank.y - engine.player.h, vx: 0, vy: 0 }); engine.player.depthZ = 0;
  engine.setHeldGameplayKeyV77('KeyD', true);
  let still = 0;
  for (let i = 0; i < 400 && still < 10; i++) {
    engine.player.health = 100;
    const before = engine.player.x;
    tick(engine, .05);
    const stuck = Math.abs(engine.player.x - before) < .5 && engine.player.grounded;
    if (stuck && feetX(engine.player) < crank.x - STATION_S1_CRANK_CLEARANCE_V188) { engine.setHeldGameplayKeyV77('Space', true); tick(engine, .1); engine.setHeldGameplayKeyV77('Space', false); }
    still = stuck ? still + 1 : 0;
  }
  engine.setHeldGameplayKeyV77('KeyD', false);
  tick(engine, .3);
  assert.ok(feetX(engine.player) >= crank.x - 40 && engine.player.grounded, `walked to ${Math.round(feetX(engine.player))}`);
  assert.ok(Math.abs(engine.player.y + engine.player.h - crank.y) < 4, 'on the crank floor');
  assert.match(engine.getInteractionPrompt() || '', /CYCLER LE SAS À LA MANIVELLE/);
  engine.stop?.();
});
