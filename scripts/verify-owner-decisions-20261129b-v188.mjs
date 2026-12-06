// V188 — owner decisions of 2026-11-29, second round: MD-4 (Act IV surface arrival by the scouted approach), MD-5 (the
// written order is also a piece of the QZ17 file for the quay hearing), MC-1b (the « Écho » missions get proper names),
// V-7d (QZ-17 rear entry by the maintenance duct), V-7e (3.1 by the plateau, S2 by the aft airlock), R1-a (Echo-9 strip:
// « disponibles » = the reserve), LD-6 (the « Rampant » stays a project caste, sources cited), LD-7 (the ambient Rampant
// of the colony and station chapters) and Q-M9 (the smartgunner's head-mounted sight). Values are [PROPOSÉ].
// Since 2026-12-05 it also carries, in the block at its end, the follow-ups MD-4b, LD-7b and Q-M9-b (see that block).
// Fixtures: the production GameEngine in Node (scripts/engine-host-v188.mjs) on each mission's own level (LEVEL_SEEDS,
// seed 7), the landing-site option from landingSiteRuntimeV188, minimal saves built here. Declared injections: held keys
// through engine.setHeldGameplayKeyV77 / engine.keys (real input path), health kept full while walking (passage, not
// combat), the Black Cocoon state advanced to « relay contacted » before the exit hold, a marine placed on a deck the
// walk does not cover (named where used), enemies cleared before a held interaction where named.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture, tick, prepare } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, WEAPONS, ENEMIES, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { buildBlackCocoonLevelV121 } from '../src/black-cocoon-runtime-v121.js';
import { landingSiteCatalogueV188, landingSiteRuntimeV188, landingSingleSiteReasonV188, LANDING_SINGLE_SITE_REASONS_V188 } from '../src/landing-sites-v188.js';
import { buildAnnexMissionNamesV188, buildEchoMissionNamesV188, bindAnnexMissionNamesV188, annexMissionNameV188, isRenamedEchoV188, annexPlaceNameV188 } from '../src/annex-mission-names-v188.js';
import { DOSSIER_PIECES_V188, storyDossierV188 } from '../src/story-dossier-v188.js';
import { HALLORAN_QUAY_AUDIENCE_V188 as H } from '../src/confrontation-entries-v188.js';
import { createConfrontationRunV188, confrontationWinnableV188, applyConfrontationMoveV188 } from '../src/confrontation-state-v188.js';
import { addedCouncilIntelV188 } from '../src/added-mission-outcomes-v188.js';
import { createDefaultSave } from '../src/save.js';
import { CRAWLER_CATALOG_ENTRY_V188, CRAWLER_CASTE_V188, crawlerAmbientChapterV188 } from '../src/crawler-caste-v188.js';
import { smartgunHeadSightGeometryV188, smartgunHeadFromRenderV188, drawSmartgunHeadSightV188, smartgunHeadSightProfileV188, M56_HEAD_SIGHT_SLOT_V188 } from '../src/held-grip-styles-v188.js';
import { resolveHeldWeaponProfileV125 } from '../src/held-weapon-profiles-v125.js';
import { squadCrewIdentityPainterV188, SQUAD_CREW_LIKENESS_V188 } from '../src/squad-crew-likeness-v188.js';
import { PLAYER_MODULAR_RIG_PARTS_V126 } from '../src/player-modular-rig-v126.js';
import { EN_CATALOG_V185, EN_PATTERNS_V185 } from '../src/i18n-en-catalog-v185.js';
import { autoTranslateV185, useCatalogV185 } from '../src/i18n-auto-v185.js';
import { currentLanguageV185, setLanguageV185 } from '../src/i18n-v185.js';
import { QZ17_REAR_ENTRY_V188 } from '../src/qz17-end-access-v188.js';
import { ADDED_DEPOT_COVER_PROPS_V188, ADDED_DEPOT_COVER_RULES_V188, ADDED_DEPOT_COVER_LINES_V188, addedDepotCoverV188 } from '../src/added-missions-runtime-v188.js';
import { crawlerAmbientTotalV188 } from '../src/crawler-caste-v188.js';
import { resolveMissionRegisterV188 } from '../src/mission-register-v188.js';
import { resolveHumanAtlasGeometryV133 } from '../src/human-visual-contract-v133.js';
import { HUB_CREW_SMARTGUN_SIGHT_V188, hubCrewSmartgunHeadV188, drawHubCrewSmartgunSightV188, drawHubCrewNpcWithSightV188 } from '../src/squad-crew-likeness-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const campaignOf = id => CAMPAIGNS.find(entry => entry.id === id);
const worldOf = campaign => WORLDS.find(world => world.id === campaign.worldId);
const feetX = actor => actor.x + actor.w / 2;
const SAVE = { stationV188: { introHeard: true, cassius: 'rewrite', scenesSeen: [] }, colonyMissionsV188: { grue: null } };

async function launch(id, site, { resumeState, save = SAVE } = {}) {
  const campaign = campaignOf(id), world = worldOf(campaign), missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const option = site ? landingSiteRuntimeV188(campaign, missionLevel, site) : null;
  const run = await fixture({ campaign, seed: 7, keepEnemies: true, options: { world, missionLevel, landingSiteV188: option, narrativeArchiveSave: save, resumeState } });
  return { ...run, option };
}
/** Walks with a held key until `done()`; opens a closed door with E, jumps low cover, cuts the QZ-17 arc where offered. */
function walk(run, key, done, { seconds = 60, spawnTypes = [], onPrompt = null } = {}) {
  const { engine, events } = run;
  let seen = events.length;
  engine.setHeldGameplayKeyV77(key, true);
  try {
    for (let t = 0; t < seconds; t += .1) {
      engine.player.health = engine.player.maxHealth || 100; // injection: the walk tests passage, not combat
      const before = engine.player.x;
      tick(engine, .1);
      const prompt = engine.getInteractionPrompt?.() || '';
      if (onPrompt?.(prompt)) continue;
      if (Math.abs(engine.player.x - before) < .5 && /PORTE/.test(prompt)) { engine.interact(engine.player); tick(engine, 1.2); }
      else if (Math.abs(engine.player.x - before) < .5 && engine.player.grounded) { engine.setHeldGameplayKeyV77('Space', true); tick(engine, .1); engine.setHeldGameplayKeyV77('Space', false); }
      for (const event of events.slice(seen)) if (spawnTypes.includes(event.type)) assert.ok(Math.abs(event.x - feetX(engine.player)) >= 900 - 25, `spawn at ${event.x}, marine at ${Math.round(feetX(engine.player))}`);
      seen = events.length;
      if (done()) return Math.round(t * 10) / 10;
    }
    run.stuckAt = Math.round(feetX(engine.player)); run.stuckPrompt = engine.getInteractionPrompt?.();
    return null;
  } finally { engine.setHeldGameplayKeyV77(key, false); }
}

// —— R1-a ——
test('R1-a: the Echo-9 strip counts as « disponibles » only the reserve members who can be assigned; the squad is counted apart', () => {
  const ui = read('src/echo9-ui-v110.js');
  assert.match(ui, /const ready = this\.model\.reserve\.filter\(member => member\.status === 'active'\)\.length;/);
  assert.match(ui, /\$\{this\.model\.active\.length\} affectés · \$\{ready\} disponibles en réserve/);
  const previous = currentLanguageV185();
  useCatalogV185({ EN_CATALOG_V185, EN_PATTERNS_V185 });
  setLanguageV185('en', { document: null, storage: null, persist: false });
  try { assert.equal(autoTranslateV185('4 affectés · 12 disponibles en réserve'), '4 assigned · 12 available in reserve'); }
  finally { setLanguageV185(previous, { document: null, storage: null, persist: false }); }
});

// —— MC-1b ——
const FORBIDDEN = /Adaptation|Simulation originale|Écho \d|\bAliens?\b|Prometheus|Covenant|Romulus|Resurrection|Isolation|Fireteam|Dark Descent|Colonial Marines|Predator|Ripley|Bishop|Hicks|Hudson|Vasquez|Newt|Burke|\{|\}|undefined|null/;
test('MC-1b: the 206 « Écho » missions read proper names (place, type, era), unique and distinct from the annexes; ids and catalogue names unchanged', () => {
  const echoes = CAMPAIGNS.filter(isRenamedEchoV188);
  assert.equal(echoes.length, 206);
  const annexes = buildAnnexMissionNamesV188(CAMPAIGNS, WORLDS), names = buildEchoMissionNamesV188(CAMPAIGNS, WORLDS, annexes);
  assert.deepEqual(Object.keys(names), echoes.map(campaign => campaign.id));
  assert.deepEqual(buildEchoMissionNamesV188(CAMPAIGNS, WORLDS, annexes), names, 'deterministic');
  for (const language of ['fr', 'en']) {
    const all = Object.values(names).map(entry => entry[language]), annexNames = new Set(Object.values(annexes).map(entry => entry[language]));
    assert.equal(new Set(all).size, 206, `${language}: unique`);
    assert.ok(all.every(name => !annexNames.has(name)), `${language}: never an annex name`);
    for (const name of all) { assert.doesNotMatch(name, FORBIDDEN, name); assert.ok(name.length <= 90, name); assert.doesNotMatch(name, /Écho de terrain|Field Echo/, 'no numbered last resort'); }
  }
  // RM-3 (2026-12-05): an echo hosted on a Nostromo world is set aboard the sister ship [PROPOSÉ] (annexPlaceNameV188).
  for (const campaign of echoes) assert.ok(names[campaign.id].fr.startsWith(`${annexPlaceNameV188(worldOf(campaign))} · `), campaign.id);
  assert.equal(campaignOf('pair-001-frontier').name, 'Acheron / LV-426 — Écho 001', 'catalogue declaration unchanged');
  assert.deepEqual(names['pair-001-frontier'], { fr: 'Acheron / LV-426 · Les retranchés de la zone de fret, 82 ans après', en: 'Acheron / LV-426 · Holdouts of the Freight Yard, 82 years on' });
  bindAnnexMissionNamesV188(CAMPAIGNS, WORLDS);
  assert.equal(annexMissionNameV188('pair-003-frontier', 'en'), names['pair-003-frontier'].en, 'the display layer reads echoes too');
  assert.equal(annexMissionNameV188('pair-001-mire', 'fr'), annexes['pair-001-mire'].fr, 'annex names unchanged');
});

// —— MD-5 ——
test('MD-5: the written order of « L’atterrissage » is a file piece presented at the quay hearing, and still lowers Vega’s threshold', () => {
  const save = createDefaultSave();
  assert.equal(storyDossierV188(save).pieces.find(piece => piece.id === 'written-order').held, false);
  save.storyCampaignV188.addedMissionsV188 = { 'story-recuperation': { intel: ['order'], spotted: false } };
  const dossier = storyDossierV188(save, 'en'), piece = dossier.pieces.find(entry => entry.id === 'written-order');
  assert.equal(piece.held, true); assert.equal(dossier.count, 1); assert.equal(dossier.total, 8); assert.match(piece.label, /Written order/);
  assert.equal(addedCouncilIntelV188(save).vegaThreshold, 50, 'the war council keeps its effect');
  assert.ok(H.pieces.includes('written-order'));
  const round = H.rounds.findIndex(entry => entry.counters['written-order'] === 'decisive');
  assert.equal(H.rounds[round].id, 'recovery'); assert.match(H.rounds[round].source.fr, /article/);
  // Counted like every piece: 4 pieces never win, any 5 can (checked over all 256 sets in verify-confrontation-v188).
  const four = ['pda-email', 'seal-or-cradle', 'priority-1843', 'written-order'], five = [...four, 'wren-testimony'];
  assert.equal(confrontationWinnableV188(H, createConfrontationRunV188(H), four), false);
  assert.equal(confrontationWinnableV188(H, createConfrontationRunV188(H), five), true);
  let run = createConfrontationRunV188(H);
  for (let index = 0; index < round; index++) run = applyConfrontationMoveV188(H, run, null, five).run;
  assert.equal(applyConfrontationMoveV188(H, run, 'written-order', five).result, 'decisive');
  assert.equal(DOSSIER_PIECES_V188.filter(entry => entry.id === 'written-order').length, 1);
});

// —— LD-6 ——
test('LD-6: the « Rampant » stays a project caste, marked so in the bestiary, with the franchise search and the nearest documented behaviours', () => {
  const entry = CRAWLER_CATALOG_ENTRY_V188;
  assert.equal(entry.fidelityV188.status, 'project-caste'); assert.equal(entry.fidelityV188.searchedOn, '2026-11-29');
  assert.ok(entry.fidelityV188.searched.some(item => /Alien RPG/.test(item)) && entry.fidelityV188.searched.some(item => /Dark Horse/.test(item)));
  assert.ok(entry.referencesV188.some(item => item.work === 'Aliens: Fireteam Elite (2021)' && /Prowler/.test(item.use)));
  for (const text of [entry.codexV188.fr.fidelity, entry.specializedBehaviorV89.adaptationNote]) assert.match(text, /^Caste du projet/);
  assert.match(entry.codexV188.en.fidelity, /^Project caste/);
  assert.equal(entry.codexV188.fr.name, 'Rampant'); assert.equal(entry.canonExact, false);
  assert.equal(EN_CATALOG_V185[entry.specializedBehaviorV89.adaptationNote], entry.codexV188.en.fidelity, 'reviewed EN of the bestiary note');
});

// —— LD-7 ——
test('LD-7: an ambient Rampant climbs out of a real vent in colony and station chapters: tension gate, safe zone, depth holds, written encounters unchanged', async () => {
  assert.deepEqual([...CRAWLER_CASTE_V188.ambient.chapters], ['colony-c1', 'colony-c2', 'colony-c3', 'colony-c4', 'station-s1', 'station-s2', 'station-s3', 'station-s4']);
  assert.equal(crawlerAmbientChapterV188('special-narrative-qz17'), false); assert.equal(crawlerAmbientChapterV188('pair-001-mire'), false);
  const run = await launch('station-s3'), { engine, events } = run;
  const written = engine.stationSpawnPlanV188?.();
  assert.ok(engine.crawlerAmbientV188, 'prepared (the level has vents)');
  for (let t = 0; t < 75; t++) { engine.player.health = 100; tick(engine, 1); }
  const spawned = events.filter(event => event.type === 'crawler-ambient-spawn-v188');
  assert.equal(spawned.length, 1);
  assert.ok(spawned[0].distance >= 900, `${spawned[0].distance} px from the marine`);
  const vent = engine.vents.find(entry => entry.id === spawned[0].ventId);
  assert.ok(vent && Math.abs(vent.x + vent.w / 2 - spawned[0].x) < 1, 'out of a real vent mouth');
  const crawler = engine.enemies.find(enemy => enemy.crawlerAmbientV188);
  assert.equal(crawler.stationLevelSpawnV188, undefined, 'not one of the phase spawns a phase counts');
  assert.deepEqual(engine.stationSpawnPlanV188?.(), written, 'the written encounter of the phase is unchanged');
  // Tension gate: a refused spawn is deferred, not forced. LD-7b (2026-12-05): S3 (Horror) now brings one in all; the
  // injection below allows a second so the gates can be observed (the 2026-12-05 block at the end of this file).
  engine.crawlerAmbientV188.total = 2;
  engine.crawlerAmbientV188.nextAt = 0; engine.enemies = engine.enemies.filter(enemy => !enemy.crawlerAmbientV188);
  const allowed = engine.authoredSpawnAllowedV188; engine.authoredSpawnAllowedV188 = () => false;
  tick(engine, .2); assert.equal(events.filter(event => event.type === 'crawler-ambient-spawn-v188').length, 1); assert.ok(engine.crawlerAmbientV188.held >= 1);
  engine.authoredSpawnAllowedV188 = allowed;
  // Safe zone: no vent beyond 900 px → nothing.
  const saved = engine.vents; engine.vents = saved.filter(entry => Math.abs(entry.x - engine.player.x) < 600); engine.crawlerAmbientV188.nextAt = 0;
  tick(engine, .2); assert.equal(events.filter(event => event.type === 'crawler-ambient-spawn-v188').length, 1); engine.vents = saved;
  // Resume: the count is kept.
  const resumed = await launch('station-s3', null, { resumeState: engine.captureResumeState() });
  assert.equal(resumed.engine.crawlerAmbientV188.spawned, 1);
  // Depth holds: no candidate inside or above a depth section; not in other chapters.
  engine.missionDepthSectionV188 = { x0: 0, x1: 99999, floorY: 868 }; engine.crawlerAmbientV188.nextAt = 0;
  assert.equal(engine.crawlerAmbientVentV188(), null);
  const qz17 = await launch('special-narrative-qz17'); assert.equal(qz17.engine.crawlerAmbientV188, null);
});

// —— Q-M9 ——
test('Q-M9: the smartgun sight, Canvas primitives behind its named slot: geometry, raised in the hub, painter option, no image', () => {
  assert.equal(smartgunHeadSightProfileV188(resolveHeldWeaponProfileV125('weapon-005-m56-smartgun')), true);
  assert.equal(smartgunHeadSightProfileV188(resolveHeldWeaponProfileV125('weapon-001-m41a-pulse-rifle')), false);
  const head = { ear: { x: 100, y: 50 }, nose: { x: 110, y: 51 }, facing: 1 };
  const lowered = smartgunHeadSightGeometryV188(head), raised = smartgunHeadSightGeometryV188(head, { raised: true });
  assert.equal(lowered.slot, M56_HEAD_SIGHT_SLOT_V188); assert.equal(lowered.status, 'awaiting-final-art');
  assert.ok(lowered.eyepiece.x > lowered.eye.x && Math.abs(lowered.eyepiece.y - lowered.eye.y) < 2, 'lowered: in front of the near eye');
  assert.ok(raised.eyepiece.y < lowered.eyepiece.y - 8, 'raised above the brow');
  const mirrored = smartgunHeadSightGeometryV188({ ear: { x: 100, y: 50 }, nose: { x: 90, y: 51 }, facing: -1 });
  assert.ok(mirrored.eyepiece.x < 92 && mirrored.eyepiece.y < 50, 'mirrored when facing left');
  const calls = []; let depth = 0;
  const ctx = new Proxy({ save() { depth++; }, restore() { depth--; } }, { get: (target, key) => key in target ? target[key] : (...args) => calls.push(key) });
  assert.equal(drawSmartgunHeadSightV188(ctx, lowered), true); assert.equal(depth, 0);
  assert.ok(calls.includes('arc') && calls.includes('stroke') && !calls.includes('drawImage'));
  assert.equal(drawSmartgunHeadSightV188(ctx, null), false); assert.equal(smartgunHeadSightGeometryV188({ ear: head.ear, nose: head.ear }), null);
  // From a drawn V126 head layer.
  const render = { facing: 1, layers: [{ id: 'bare-head', part: 'bare-head-upright', matrix: { a: .2, b: 0, c: 0, d: .2, e: 10, f: 20 } }] };
  const fromLayer = smartgunHeadFromRenderV188(render, PLAYER_MODULAR_RIG_PARTS_V126.head), part = PLAYER_MODULAR_RIG_PARTS_V126.head.upright;
  assert.deepEqual(fromLayer.ear, { x: 10 + part.ear.x * .2, y: 20 + part.ear.y * .2 });
  assert.equal(smartgunHeadFromRenderV188({ layers: [] }, PLAYER_MODULAR_RIG_PARTS_V126.head), null);
  // Sanaa's painter carries the sight only when she holds the M56 (the squad rig passes it); other mates never.
  const sanaa = SQUAD_CREW_LIKENESS_V188['crew-07-sanaa-doyle'];
  assert.equal(squadCrewIdentityPainterV188(sanaa, { headSight: true }).headSightV188, M56_HEAD_SIGHT_SLOT_V188);
  assert.equal(squadCrewIdentityPainterV188(sanaa).headSightV188, undefined);
  assert.match(read('src/squad-motion-rig-v188.js'), /squadCrewIdentityPainterV188\(squadRigLikenessV188\(member\), \{ headSight: rig\.pose\?\.gripStyleV188 === 'hip-harness' \}\)/);
  // The hub: the app sets the flag from the equipped weapon; the hub draws it raised.
  assert.match(read('src/app.js'), /hubEngine\.playerSmartgunSightV188 = hubSmartgunSightV188\(saveSystem\.data\.player\.weaponIds\);/);
  assert.match(read('src/player-appearance-hub-v126.js'), /hub\.playerSmartgunSightV188 === true[\s\S]{0,200}\{ raised: true \}/);
});

test('Q-M9: in mission the player with the M56 wears the lowered sight over the drawn head; other weapons draw none', async () => {
  for (const [id, expected] of [['weapon-005-m56-smartgun', true], ['weapon-001-m41a-pulse-rifle', false]]) {
    const { engine, ctx } = await fixture({ options: { weapon: WEAPONS.find(entry => entry.id === id) } });
    engine.enemies = []; engine.insertionGraceV188 = null;
    tick(engine, .5); await prepare(engine); tick(engine, .1);
    const render = engine.drawPlayerWeaponRigV125(ctx, engine.player);
    assert.ok(render?.drawn, id);
    const sight = engine.player.heldWeaponVisualV125.headSightV188;
    assert.equal(Boolean(sight), expected, id);
    if (sight) {
      assert.equal(sight.slot, M56_HEAD_SIGHT_SLOT_V188); assert.equal(sight.raised, false);
      const p = engine.player;
      assert.ok(sight.eyepiece.x > p.x - 20 && sight.eyepiece.x < p.x + p.w + 30 && sight.eyepiece.y > p.y - 10 && sight.eyepiece.y < p.y + p.h * .3, 'at the head');
    }
    engine.stop();
  }
});

// —— MD-4 ——
async function blackCocoon(approach) {
  const campaign = campaignOf('special-black-cocoon'), world = worldOf(campaign);
  const missionLevel = buildBlackCocoonLevelV121({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const save = approach ? { storyCampaignV188: { addedMissionsV188: { 'story-route-depot': { approach } } } } : {};
  const run = await fixture({ campaign, seed: 7, keepEnemies: true, options: { world, missionLevel, narrativeArchiveSave: save, enemyCatalog: ENEMIES } });
  return { ...run, campaign, world, missionLevel, save };
}
/** Injection: the state is advanced to « relay contacted » (freed, equipment, battery), then the exit is held with E. */
function openScoutedExit({ engine }, prop) {
  const s = engine.blackCocoonV121;
  Object.assign(s, { freed: true, equipmentRecovered: true, relayContact: true, power: 'battery', battery: true });
  engine.syncBlackCocoonWorldV121();
  const target = engine.blackCocoonPropsV121[prop];
  Object.assign(engine.player, { x: target.x - engine.player.w / 2, y: target.groundY - engine.player.h, vx: 0, vy: 0 });
  engine.keys.add('KeyE'); engine.interact(engine.player);
  for (let i = 0; i < 80 && !s.route; i++) { engine.player.health = 60; tick(engine, .1); }
  engine.keys.delete('KeyE');
  return s.route;
}
function climbTo(run, floorY) {
  const { engine } = run;
  engine.setHeldGameplayKeyV77('KeyW', true);
  for (let i = 0; i < 60 && (engine.player.climbing || engine.player.y + engine.player.h > floorY + 1); i++) tick(engine, .1);
  engine.setHeldGameplayKeyV77('KeyW', false);
}
test('MD-4 drain: the cooling valve drains the culvert; the squad climbs out by the ditch: arrival there, safe zone, grace, checkpoint, resume', async () => {
  const run = await blackCocoon('drain'), { engine, events } = run, s = engine.blackCocoonV121, arrival = engine.addedDepotArrivalV188;
  assert.equal(arrival.kind, 'ditch'); assert.equal(arrival.route, 'cooling');
  assert.ok(!engine.ladders.some(entry => entry.id === arrival.ladderId), 'the ditch ladder is shut while the culvert is flooded');
  assert.equal(openScoutedExit(run, 'cooling'), 'cooling');
  assert.ok(engine.ladders.some(entry => entry.id === arrival.ladderId), 'drained: the ditch ladder answers');
  assert.equal(engine.blackCocoonPropsV121.surface.x, arrival.x);
  // Physical passage: along the tunnel and the culvert (held D), up the ditch ladder (held W), onto the surface (held D).
  Object.assign(engine.player, { x: 3600, y: 570 - engine.player.h, vx: 0, vy: 0, grounded: true }); // injection: at the tunnel's east end
  assert.ok(walk(run, 'KeyD', () => feetX(engine.player) >= arrival.ladderX, { seconds: 10 }) !== null, `culvert (${run.stuckAt})`);
  climbTo(run, arrival.groundY);
  assert.equal(engine.player.y + engine.player.h, arrival.groundY, 'on the surface');
  assert.ok(walk(run, 'KeyD', () => s.surfaceReached, { seconds: 6 }) !== null, 'reached the arrival on foot');
  tick(engine, .1);
  const event = events.find(entry => entry.type === 'added-depot-arrival-v188');
  assert.equal(event.arrival, 'ditch');
  assert.ok(engine.insertionGraceV188?.surfaceArrivalV188 && engine.insertionGraceV188.remaining > 3, '4 s of grace');
  for (const enemy of engine.enemies.filter(entry => entry.alive && !entry.alert)) assert.ok(Math.abs(feetX(enemy) - arrival.x) >= 900, enemy.id);
  assert.ok(events.some(entry => entry.type === 'checkpoint' && entry.checkpoint === 'black-cocoon-surface'));
  const checkpoint = engine.blackCocoonCheckpointV121;
  assert.ok(Math.abs(checkpoint.player.x + engine.player.w / 2 - arrival.x) < 160, 'checkpoint at the ditch');
  const resumed = await fixture({ campaign: run.campaign, seed: 7, keepEnemies: true, options: { world: run.world, missionLevel: run.missionLevel, narrativeArchiveSave: run.save, enemyCatalog: ENEMIES, resumeState: checkpoint } });
  assert.equal(resumed.engine.blackCocoonV121.surfaceReached, true);
  assert.ok(Math.abs(feetX(resumed.engine.player) - feetX(engine.player)) < 200, 'resumed at the arrival');
  assert.equal(resumed.engine.addedDepotArrivalV188.applied, true, 'no second grace on a resume');
  // Round trip: Delta (east) and the extraction (Kappa) are reachable on the surface.
  assert.ok(walk(run, 'KeyD', () => feetX(engine.player) >= engine.blackCocoonPropsV121.delta.x, { seconds: 20 }) !== null, 'Delta reached');
});
test('MD-4 fence: the squad comes up the industrial ladder; the arrival is off its head; the other route keeps the original point', async () => {
  const run = await blackCocoon('fence'), { engine, events } = run, s = engine.blackCocoonV121, arrival = engine.addedDepotArrivalV188;
  assert.equal(arrival.kind, 'industrial-ladder');
  assert.equal(openScoutedExit(run, 'industrial'), 'industrial');
  const ladder = engine.ladders.find(entry => entry.id === 'colony-e19');
  Object.assign(engine.player, { x: ladder.x - engine.player.w / 2, y: 570 - engine.player.h, vx: 0, vy: 0, grounded: true }); // injection: at the ladder foot
  climbTo(run, 470);
  assert.ok(walk(run, 'KeyD', () => s.surfaceReached, { seconds: 6 }) !== null);
  tick(engine, .1);
  assert.equal(events.find(entry => entry.type === 'added-depot-arrival-v188')?.arrival, 'industrial-ladder');
  for (const enemy of engine.enemies.filter(entry => entry.alive && !entry.alert)) assert.ok(Math.abs(feetX(enemy) - arrival.x) >= 900, enemy.id);
  // The other route: the original surface point, no move.
  const other = await blackCocoon('fence');
  assert.equal(openScoutedExit(other, 'cooling'), 'cooling');
  assert.equal(other.engine.blackCocoonPropsV121.surface.x, other.engine.addedDepotArrivalV188.original.x);
  // Without the depot road: nothing changes.
  const none = await blackCocoon(null);
  assert.equal(none.engine.addedDepotArrivalV188, null); assert.equal(none.engine.blackCocoonPropsV121.surface.x, other.engine.addedDepotArrivalV188.original.x);
});

// —— V-7d / V-7e: policy ——
test('V-7d / V-7e: QZ-17, 3.1 and S2 offer a second site with their own wording; their single-site reasons are gone; CIN-10 and the board stay truthful', () => {
  for (const [id, site, node] of [['special-narrative-qz17', 'sas-arriere', 'ship-extraction'], ['queens-3-1-peau', 'plateau', 'planet-surface-b'], ['station-s2', 'sas-arriere', 'ship-extraction']]) {
    const sites = landingSiteCatalogueV188(campaignOf(id));
    assert.equal(sites.length, 2, id); assert.equal(sites[1].id, site); assert.equal(sites[1].nodeId, node);
    for (const entry of sites) assert.ok(entry.name.fr && entry.name.en && entry.note.fr && entry.note.en);
    assert.equal(landingSingleSiteReasonV188(id), null); assert.equal(LANDING_SINGLE_SITE_REASONS_V188[id], undefined);
  }
  assert.equal(landingSiteCatalogueV188(campaignOf('special-black-cocoon')).length, 0, 'other special operations keep their staged arrival');
  assert.match(read('src/story-cinematics-v188.js'), /Quatre accès\. Aucun ne répond à distance\./);
  const board = read('src/qz17-end-access-v188.js');
  assert.match(board, /AUCUN NE RÉPOND À DISTANCE/); assert.match(board, /id: 'maintenance', fr: 'CONDUIT DE MAINTENANCE', en: 'MAINTENANCE DUCT', override: true/);
});

// —— V-7d QZ-17 ——
test('V-7d QZ-17 by the aft quay: arrival, outer airlock and strip, manual override of the duct, emergence (safe zone, grace, checkpoint), resume, round trip', async () => {
  const run = await launch('special-narrative-qz17', 'sas-arriere'), { engine, events } = run, rear = engine.qz17EndAccessV188.rear;
  assert.equal(engine.landingSiteV188.siteId, 'sas-arriere');
  assert.ok(Math.abs(feetX(engine.player) - 4920) <= 2); assert.equal(engine.checkpoint.id, 'insertion');
  assert.deepEqual(engine.enemies.filter(e => e.alive && Math.abs(feetX(e) - feetX(engine.player)) < 900).map(e => e.id), []);
  assert.equal(rear.overridden, false);
  // Passage west: the outer airlock (E), the live strip (its quay-side panel, E), to the duct's aft mouth.
  const cut = prompt => { if (/COUPER L’ARC/.test(prompt) && !engine.qz17StripCutV188()) { engine.interact(engine.player); run.cut = true; return true; } return false; };
  assert.ok(walk(run, 'KeyA', () => feetX(engine.player) <= rear.aft.x + 30, { seconds: 30, onPrompt: cut }) !== null, `stuck at ${run.stuckAt}: ${run.stuckPrompt}`);
  assert.equal(run.cut, true, 'the arc was cut from the quay-side panel');
  assert.match(engine.getInteractionPrompt(), /MAINTENIR E  FORÇAGE MANUEL · CONDUIT DE MAINTENANCE/);
  engine.keys.add('KeyE'); engine.interact(engine.player); tick(engine, .8); engine.keys.delete('KeyE'); tick(engine, .2);
  assert.equal(rear.overridden, false, 'released early: not yet');
  engine.keys.add('KeyE'); engine.interact(engine.player); tick(engine, 2.1); engine.keys.delete('KeyE');
  assert.equal(rear.overridden, true); assert.match(engine.getInteractionPrompt(), /PASSER PAR LE CONDUIT/);
  engine.interact(engine.player); tick(engine, QZ17_REAR_ENTRY_V188.crawlSeconds + .2);
  assert.ok(Math.abs(feetX(engine.player) - rear.inner.x) < 60 && engine.player.y + engine.player.h === rear.inner.floorY, 'out at the inner mouth');
  assert.equal(engine.checkpoint.id, 'qz17-rear-duct'); assert.ok(engine.insertionGraceV188?.qz17RearDuctV188);
  const near = engine.enemies.filter(e => (e.alive || e.dormant) && !e.isBoss && Math.abs(feetX(e) - rear.inner.x) < 900);
  assert.deepEqual(near.map(e => e.id), [], 'the command wave waits beyond the safe zone');
  assert.ok(rear.moved.length >= 4);
  // Resume at the emergence, the override kept.
  const resumed = await launch('special-narrative-qz17', 'sas-arriere', { resumeState: engine.captureResumeState() });
  assert.ok(Math.abs(feetX(resumed.engine.player) - feetX(engine.player)) < 2); assert.equal(resumed.engine.qz17EndAccessV188.rear.overridden, true);
  // Round trip: back through the duct to the quay; the extraction there still asks for the verdict.
  tick(engine, 4.2);
  assert.match(engine.getInteractionPrompt(), /REPRENDRE LE CONDUIT/);
  engine.interact(engine.player); tick(engine, QZ17_REAR_ENTRY_V188.crawlSeconds + .2);
  assert.ok(Math.abs(feetX(engine.player) - rear.aft.x) < 60, 'back on the aft side');
  assert.match(engine.missingExtractionRequirement(), /VERDICT|PREUVES/);
  assert.ok(events.filter(e => e.type === 'qz17-rear-duct-v188' && e.state === 'exit').length === 2);
  // Default site: no rear entry.
  const bow = await launch('special-narrative-qz17'); assert.equal(bow.engine.qz17EndAccessV188.rear, null);
});

// —— V-7e 3.1 ——
test('V-7e 3.1 by the plateau: arrival, a noisy landing, one membrane fewer, the marker phase and its checkpoint, resume, round trip', async () => {
  const run = await launch('queens-3-1-peau', 'plateau'), { engine, events } = run, level = engine.queensLevelV188, p = level.places;
  assert.equal(engine.landingSiteV188.siteId, 'plateau'); assert.equal(engine.checkpoint.id, 'insertion');
  assert.ok(Math.abs(feetX(engine.player) - p.nodes.surfaceB.x) <= 2);
  assert.deepEqual(engine.enemies.filter(e => e.alive && Math.abs(feetX(e) - feetX(engine.player)) < 900).map(e => e.id), []);
  assert.ok(events.some(e => e.type === 'queens-plateau-landing-v188'));
  tick(engine, .2);
  assert.ok(level.noise.level >= 40, `noisy landing (${level.noise.level})`);
  // Passage east to the marker, crouched (real keys) so the walk adds little noise; spawns stay outside the safe zone.
  engine.setHeldGameplayKeyV77('KeyS', true);
  const reached = walk(run, 'KeyD', () => feetX(engine.player) >= p.marker.x - 20, { seconds: 90, spawnTypes: ['queens-level-spawn-v188'] });
  engine.setHeldGameplayKeyV77('KeyS', false);
  assert.ok(reached !== null, `marker reached (stuck ${run.stuckAt}: ${run.stuckPrompt})`);
  const rang = events.filter(e => e.type === 'queens-membrane-v188').map(e => e.membrane);
  assert.ok(!rang.includes('membrane-1'), 'the first membrane is behind the plateau');
  engine.enemies = []; // injection: the walk tests passage
  engine.interact(engine.player); tick(engine, .3);
  assert.equal(engine.queensPhaseIdV188(), 'hatch'); assert.equal(engine.checkpoint.id, 'queens-3-1-peau-hatch');
  const resumed = await launch('queens-3-1-peau', 'plateau', { resumeState: engine.captureResumeState() });
  assert.equal(resumed.engine.queensPhaseIdV188(), 'hatch');
  assert.ok(!resumed.events.some(e => e.type === 'queens-plateau-landing-v188'), 'no landing noise on a resume');
  assert.ok(walk(run, 'KeyA', () => feetX(engine.player) <= p.nodes.surfaceB.x + 20, { seconds: 60 }) !== null, 'back to the plateau');
  const valley = await launch('queens-3-1-peau'); assert.ok(!valley.events.some(e => e.type === 'queens-plateau-landing-v188'));
});

// —— V-7e S2 ——
test('V-7e S2 by the aft airlock: breakers reordered aft (same keys), passage, phases, reactor checkpoint, resume, round trip to the airlock', async () => {
  const run = await launch('station-s2', 'sas-arriere'), { engine, events } = run, level = engine.stationLevelV188, p = level.places;
  assert.equal(p.rearV188, true); assert.ok(Math.abs(feetX(engine.player) - 4920) <= 2); assert.equal(engine.stationPhaseIdV188(), 'sectors');
  assert.deepEqual(p.breakers.map(entry => entry.id), ['dock', 'ring', 'hull']);
  for (const breaker of p.breakers) {
    assert.ok(breaker.x > p.x.cargoDoor + 200, `${breaker.id}: east of the ring bulkhead`);
    assert.ok(engine.platforms.some(entry => !entry.lift && Math.abs(entry.y - breaker.y) < 1 && breaker.x >= entry.x && breaker.x <= entry.x + entry.w), `${breaker.id}: on a floor`);
    assert.ok(engine.ladders.every(entry => Math.abs(entry.x - breaker.x) > 60), `${breaker.id}: clear of the ladders`);
  }
  assert.equal(engine.stationSpawnPlanV188().side, 'west');
  // Passage: west on the low deck through the outer airlock and the aft bulkhead to the aft-deck breaker.
  const low = p.breakers[0];
  assert.ok(walk(run, 'KeyA', () => feetX(engine.player) <= low.x + 20, { seconds: 40, spawnTypes: ['station-level-spawn-v188'] }) !== null, `stuck ${run.stuckAt}: ${run.stuckPrompt}`);
  engine.interact(engine.player); tick(engine, .2);
  assert.equal(level.progress.breakers.dock, true);
  for (const breaker of p.breakers.slice(1)) { // injection: the marine is placed on the upper decks (ladder climbs are covered by the S2 suites)
    engine.enemies = []; Object.assign(engine.player, { x: breaker.x - engine.player.w / 2, y: breaker.y - engine.player.h, vx: 0, vy: 0, grounded: true });
    tick(engine, .1); engine.interact(engine.player); tick(engine, .2);
  }
  assert.equal(engine.stationPhaseIdV188(), 'reactor'); assert.equal(engine.checkpoint.id, 'station-s2-reactor');
  assert.ok(Math.abs(engine.checkpoint.x + engine.player.w / 2 - (p.reactor.x + 160)) < 2);
  const resumed = await launch('station-s2', 'sas-arriere', { resumeState: engine.captureResumeState() });
  assert.equal(resumed.engine.stationPhaseIdV188(), 'reactor'); assert.equal(resumed.engine.stationLevelV188.places.rearV188, true);
  // Round trip: from the reactor back east to the airlock the squad came in by (the extraction there).
  engine.enemies = [];
  Object.assign(engine.player, { x: p.reactor.x - engine.player.w / 2, y: p.decks.low - engine.player.h, vx: 0, vy: 0, grounded: true });
  assert.ok(walk(run, 'KeyD', () => feetX(engine.player) >= 4880, { seconds: 60 }) !== null, 'back to the aft airlock');
  assert.ok(Math.abs(engine.objective.x + engine.objective.w / 2 - 4920) < 60, 'the extraction is at the airlock');
  // Default site: the bow breakers.
  const bow = await launch('station-s2'); assert.equal(bow.engine.stationLevelV188.places.rearV188, undefined);
  assert.ok(events.some(e => e.type === 'station-level-phase-v188' && e.phase === 'reactor'));
});

// —— Owner decisions of 2026-12-05 (follow-ups of this round) ——
// V188 — owner decisions of 2026-12-05: MD-4b (in Act IV, Delta and Kappa follow the approach scouted on « La route du
// dépôt »: they cover the approach the squad takes), LD-7b (the ambient Rampant of C1-C4 and S1-S4 follows the mission
// register: Horror 1, Tension 2, Action 3, one alive at a time) and Q-M9-b (Sanaa Doyle's smartgun sight raised aboard,
// lowered in missions; the squad-rig switch-off path unchanged). Values are [PROPOSÉ].
// Fixtures: the production GameEngine in Node (scripts/engine-host-v188.mjs) on each mission's own level (LEVEL_SEEDS,
// seed 7), minimal saves built here; the hub atlas geometry from resolveHumanAtlasGeometryV133. Declared injections: held
// keys through engine.setHeldGameplayKeyV77 / engine.keys (real input path), health kept full while walking or holding
// (passage, not combat), the Black Cocoon state advanced to « relay contacted » before the exit hold, the marine placed at
// the tunnel's east end or the ladder foot (named where used), hostiles cleared before boarding, ambient Rampants killed
// once counted (to free the one-alive slot).
{
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const campaignOf = id => CAMPAIGNS.find(entry => entry.id === id);
const worldOf = campaign => WORLDS.find(world => world.id === campaign.worldId);
const feetX = actor => actor.x + actor.w / 2;

// —— MD-4b ——
async function blackCocoon(approach, { resumeState } = {}) {
  const campaign = campaignOf('special-black-cocoon'), world = worldOf(campaign);
  const missionLevel = buildBlackCocoonLevelV121({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const save = approach ? { storyCampaignV188: { addedMissionsV188: { 'story-route-depot': { approach } } } } : {};
  const run = await fixture({ campaign, seed: 7, keepEnemies: true, options: { world, missionLevel, narrativeArchiveSave: save, enemyCatalog: ENEMIES, resumeState } });
  const captions = [];
  const push = run.engine.pushCaption?.bind(run.engine);
  run.engine.pushCaption = (kind, text, ...rest) => { captions.push(text); return push?.(kind, text, ...rest); };
  return { ...run, campaign, world, missionLevel, save, captions };
}
/** Injection: the state is advanced to « relay contacted » (freed, equipment, battery), then the exit is held with E. */
function openExit({ engine }, prop) {
  const s = engine.blackCocoonV121;
  Object.assign(s, { freed: true, equipmentRecovered: true, relayContact: true, power: 'battery', battery: true });
  engine.syncBlackCocoonWorldV121();
  const target = engine.blackCocoonPropsV121[prop];
  Object.assign(engine.player, { x: target.x - engine.player.w / 2, y: target.groundY - engine.player.h, vx: 0, vy: 0 });
  engine.keys.add('KeyE'); engine.interact(engine.player);
  for (let i = 0; i < 80 && !s.route; i++) { engine.player.health = 60; tick(engine, .1); }
  engine.keys.delete('KeyE');
  return s.route;
}
function hold(engine, key, done, seconds) {
  engine.setHeldGameplayKeyV77(key, true);
  try {
    for (let t = 0; t < seconds; t += .1) {
      engine.player.health = 60; // injection: passage, not combat
      const before = engine.player.x;
      tick(engine, .1);
      if (done()) return true;
      if (Math.abs(engine.player.x - before) < .5 && engine.player.grounded && /^Key[AD]$/.test(key)) { engine.setHeldGameplayKeyV77('Space', true); tick(engine, .1); engine.setHeldGameplayKeyV77('Space', false); }
    }
    return false;
  } finally { engine.setHeldGameplayKeyV77(key, false); }
}
const walkTo = (engine, x, seconds = 30) => hold(engine, feetX(engine.player) < x ? 'KeyD' : 'KeyA', () => Math.abs(feetX(engine.player) - x) < 40, seconds);
function holdE(engine, done, seconds = 4) {
  engine.keys.add('KeyE'); engine.interact(engine.player);
  for (let t = 0; t < seconds && !done(); t += .1) { engine.player.health = 60; tick(engine, .1); }
  engine.keys.delete('KeyE');
  return done();
}
function climbOut(engine, floorY) {
  engine.setHeldGameplayKeyV77('KeyW', true);
  for (let i = 0; i < 60 && (engine.player.climbing || engine.player.y + engine.player.h > floorY + 1); i++) tick(engine, .1);
  engine.setHeldGameplayKeyV77('KeyW', false);
}
const positions = engine => Object.fromEntries(ADDED_DEPOT_COVER_PROPS_V188.map(key => [key, engine.blackCocoonPropsV121[key].x]));

test('MD-4b: the cover layout is anchored on the ladder of the approach — Kappa over it (hold zone takes in the ladder head), Delta beyond', () => {
  const ditch = addedDepotCoverV188({ kind: 'ditch', ladderX: 3902, x: 4062, groundY: 470 });
  const ladder = addedDepotCoverV188({ kind: 'industrial-ladder', x: 3655, groundY: 470 });
  for (const [cover, anchor, arrival] of [[ditch, 3902, 4062], [ladder, 3495, 3655]]) {
    assert.equal(cover.anchorX, anchor);
    assert.ok(cover.beacon1.x < cover.beacon2.x && cover.beacon2.x < cover.ramp.x && cover.ramp.x < cover.delta.x, 'arrival → Kappa → Delta on one deck');
    assert.ok(Math.abs(cover.beacon2.x - anchor) < 610 && Math.abs(cover.beacon2.x - arrival) < 610, 'the 610 px hold zone covers the ladder head and the arrival');
    assert.ok(cover.delta.x - arrival >= 450 && cover.delta.x <= ADDED_DEPOT_COVER_RULES_V188.deltaMaxX, 'Delta lies beyond, on the surface deck');
    for (const key of ADDED_DEPOT_COVER_PROPS_V188) assert.equal(cover[key].groundY, 470);
  }
  assert.notEqual(ditch.beacon2.x, ladder.beacon2.x, 'the two approaches give two layouts');
  assert.equal(addedDepotCoverV188(null), null);
  for (const kind of ['ditch', 'industrial-ladder']) for (const moment of ['arrival', 'delta']) {
    const line = ADDED_DEPOT_COVER_LINES_V188[kind][moment];
    assert.ok(line.fr && line.en && /Kappa/.test(line.fr) && /Kappa/.test(line.en), `${kind}/${moment}`);
  }
});

test('MD-4b drain: out by the ditch, Delta east, refused, back to Kappa over the ditch: lines, beacons, checkpoints, resume, hold, boarding', async () => {
  const run = await blackCocoon('drain'), { engine, events, captions } = run, s = engine.blackCocoonV121, arrival = engine.addedDepotArrivalV188;
  const cover = arrival.cover;
  assert.deepEqual(positions(engine), Object.fromEntries(ADDED_DEPOT_COVER_PROPS_V188.map(key => [key, arrival.original.cover[key].x])), 'before the exit is taken: the original layout');
  assert.equal(openExit(run, 'cooling'), 'cooling');
  assert.deepEqual(positions(engine), Object.fromEntries(ADDED_DEPOT_COVER_PROPS_V188.map(key => [key, cover[key].x])), 'the scouted exit taken: Delta and Kappa cover the ditch');
  Object.assign(engine.player, { x: 3600, y: 570 - engine.player.h, vx: 0, vy: 0, grounded: true }); // injection: the tunnel's east end
  assert.ok(hold(engine, 'KeyD', () => feetX(engine.player) >= arrival.ladderX, 10), 'culvert');
  climbOut(engine, arrival.groundY);
  assert.ok(hold(engine, 'KeyD', () => s.surfaceReached, 6), 'arrival');
  tick(engine, .1);
  assert.ok(captions.includes(ADDED_DEPOT_COVER_LINES_V188.ditch.arrival.fr), 'Harlow names the cover at the arrival');
  assert.equal(events.find(entry => entry.type === 'added-depot-arrival-v188')?.cover?.beacon2?.x, cover.beacon2.x);
  // Delta, east: real D, E.
  assert.ok(walkTo(engine, cover.delta.x), `Delta reached (${Math.round(feetX(engine.player))})`);
  assert.match(engine.getInteractionPrompt(), /DELTA/);
  engine.keys.add('KeyE'); engine.interact(engine.player); engine.keys.delete('KeyE'); tick(engine, .1);
  assert.equal(s.deltaAbandoned, true);
  assert.ok(captions.includes(ADDED_DEPOT_COVER_LINES_V188.ditch.delta.fr), 'the Delta line sends the squad back over the ditch');
  assert.ok(events.some(entry => entry.type === 'checkpoint' && entry.checkpoint === 'black-cocoon-delta'));
  // Back west to Kappa: both beacons, E held 2 s each.
  for (const key of ['beacon2', 'beacon1']) {
    assert.ok(walkTo(engine, engine.blackCocoonPropsV121[key].x), key);
    assert.ok(holdE(engine, () => s.beacons[key === 'beacon1' ? 0 : 1], 3), `${key} armed`);
  }
  assert.equal(s.phase, 'hold');
  const checkpoint = engine.blackCocoonCheckpointV121;
  assert.ok(Math.abs(checkpoint.player.x + engine.player.w / 2 - cover.beacon1.x) < 80, 'the beacons checkpoint is taken at Kappa over the ditch');
  // Resume from the checkpoint: the same layout (derived from the save and the route), phase « hold ».
  const resumed = await blackCocoon('drain', { resumeState: checkpoint });
  assert.equal(resumed.engine.blackCocoonV121.phase, 'hold');
  assert.deepEqual(positions(resumed.engine), positions(engine));
  assert.equal(resumed.engine.addedDepotArrivalV188.applied, true, 'no second arrival on a resume');
  assert.equal(resumed.captions.filter(text => /Harlow : vous sortez/.test(text)).length, 0);
  resumed.engine.stop();
  // The hold, in the zone over the ditch; waves come; then the ramp (hostiles cleared: injection).
  for (let t = 0; t < 95 && s.phase === 'hold'; t += .1) { engine.player.health = 60; tick(engine, .1); }
  assert.equal(s.phase, 'board');
  assert.ok(Math.abs(feetX(engine.player) - cover.beacon2.x) < 610);
  engine.enemies = engine.enemies.filter(enemy => !enemy.alive || false);
  assert.ok(walkTo(engine, cover.ramp.x), 'ramp');
  engine.enemies = [];
  engine.keys.add('KeyE'); engine.interact(engine.player); engine.keys.delete('KeyE'); tick(engine, .1);
  assert.equal(s.boarded, true);
  engine.stop();
});

test('MD-4b fence: up the industrial ladder, Delta east, back to Kappa by the ladder head; the other exit keeps the original layout', async () => {
  const run = await blackCocoon('fence'), { engine, captions } = run, s = engine.blackCocoonV121, arrival = engine.addedDepotArrivalV188, cover = arrival.cover;
  assert.equal(cover.anchorX, engine.blackCocoonColonyGeometryV121.ladders.find(entry => entry.id === 'colony-e19').x);
  assert.equal(openExit(run, 'industrial'), 'industrial');
  const ladder = engine.ladders.find(entry => entry.id === 'colony-e19');
  Object.assign(engine.player, { x: ladder.x - engine.player.w / 2, y: 570 - engine.player.h, vx: 0, vy: 0, grounded: true }); // injection: the ladder foot
  climbOut(engine, 470);
  assert.ok(hold(engine, 'KeyD', () => s.surfaceReached, 6));
  tick(engine, .1);
  assert.ok(captions.includes(ADDED_DEPOT_COVER_LINES_V188['industrial-ladder'].arrival.fr));
  assert.equal(engine.blackCocoonPropsV121.delta.x, cover.delta.x);
  assert.ok(walkTo(engine, cover.delta.x), 'Delta');
  engine.keys.add('KeyE'); engine.interact(engine.player); engine.keys.delete('KeyE'); tick(engine, .1);
  assert.equal(s.deltaAbandoned, true);
  assert.ok(captions.includes(ADDED_DEPOT_COVER_LINES_V188['industrial-ladder'].delta.fr));
  assert.ok(walkTo(engine, cover.beacon1.x), 'Kappa 1 by the ladder head');
  assert.ok(holdE(engine, () => s.beacons[0], 3));
  engine.stop();
  // The other exit (the valve after scouting the fence): the original surface point and layout, no line.
  const other = await blackCocoon('fence');
  assert.equal(openExit(other, 'cooling'), 'cooling');
  assert.deepEqual(positions(other.engine), Object.fromEntries(ADDED_DEPOT_COVER_PROPS_V188.map(key => [key, other.engine.addedDepotArrivalV188.original.cover[key].x])));
  other.engine.stop();
  // Without the depot road: the original layout of Act IV.
  const none = await blackCocoon(null);
  assert.equal(none.engine.addedDepotArrivalV188, null);
  assert.deepEqual(positions(none.engine), { delta: 4198, beacon1: 4570, beacon2: 4820, ramp: 4990 });
  none.engine.stop();
});

// —— LD-7b ——
async function launch(id, { resumeState } = {}) {
  const campaign = campaignOf(id), world = worldOf(campaign), missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const save = { stationV188: { introHeard: true, cassius: 'rewrite', scenesSeen: [] }, colonyMissionsV188: { grue: null } };
  return fixture({ campaign, seed: 7, keepEnemies: true, options: { world, missionLevel, narrativeArchiveSave: save, resumeState } });
}
/** Runs the mission clock; each ambient Rampant is killed once counted (injection) so the next may come. */
function runAmbient(run, seconds, { kill = true } = {}) {
  const { engine, events } = run, alive = [];
  for (let t = 0; t < seconds; t++) {
    engine.player.health = engine.player.maxHealth || 100;
    tick(engine, 1);
    const now = engine.enemies.filter(enemy => enemy.crawlerAmbientV188 && enemy.alive);
    alive.push(now.length);
    if (kill) for (const enemy of now) { enemy.alive = false; enemy.health = 0; }
  }
  return { spawns: events.filter(event => event.type === 'crawler-ambient-spawn-v188'), maxAlive: Math.max(0, ...alive) };
}

test('LD-7b: the per-mission number follows the register (Horror 1, Tension 2, Action 3, Calm 0); the other rules are unchanged', () => {
  assert.deepEqual({ ...CRAWLER_CASTE_V188.ambient.totalByRegister }, { horror: 1, tension: 2, action: 3, calm: 0 });
  assert.equal(CRAWLER_CASTE_V188.ambient.maxAlive, 1);
  assert.equal(CRAWLER_CASTE_V188.ambient.safeZone, 900);
  assert.equal(crawlerAmbientTotalV188('unknown'), CRAWLER_CASTE_V188.ambient.total);
  const expected = { 'colony-c1': 3, 'colony-c2': 2, 'colony-c3': 1, 'colony-c4': 2, 'station-s1': 1, 'station-s2': 2, 'station-s3': 1, 'station-s4': 3 };
  for (const [id, total] of Object.entries(expected)) assert.equal(crawlerAmbientTotalV188(resolveMissionRegisterV188(campaignOf(id))), total, id);
  // Same gates as LD-7: the tension director, the insertion grace, the depth holds (source of the rule).
  const source = read('src/caste-behaviors-v188.js');
  assert.match(source, /this\.insertionGraceActiveV188\?\.\(\)/);
  assert.match(source, /this\.authoredSpawnAllowedV188 && !this\.authoredSpawnAllowedV188\(false\)/);
  assert.match(source, /const section = this\.missionDepthSectionV188;/);
});

test('LD-7b Action (S4): three ambient Rampants, never two alive at once, each past 900 px; a resume keeps the count', async () => {
  const run = await launch('station-s4');
  assert.equal(run.engine.crawlerAmbientV188?.register, 'action'); assert.equal(run.engine.crawlerAmbientV188.total, 3);
  const { spawns, maxAlive } = runAmbient(run, 260);
  assert.equal(spawns.length, 3);
  assert.ok(maxAlive <= 1);
  for (const spawn of spawns) assert.ok(spawn.distance >= 900, `${spawn.distance}`);
  const resumed = await launch('station-s4', { resumeState: run.engine.captureResumeState() });
  assert.equal(resumed.engine.crawlerAmbientV188.spawned, 3);
  assert.equal(runAmbient(resumed, 120).spawns.length, 0, 'none after the third, resume included');
  run.engine.stop(); resumed.engine.stop();
  // C1 (Action, 3 allowed): its whole port corridor is a depth-hold section (x 320-4770) holding every vent of the level.
  // Owner decision 2026-12-05 (LD-7c answered): a visible ambient vent stands on the floor just west of the section;
  // while the squad is at the drop (within 900 px of it) nothing comes; the rest is in verify-review-decisions-b-20261205.
  const c1 = await launch('colony-c1');
  assert.equal(c1.engine.crawlerAmbientV188.total, 3);
  assert.equal(runAmbient(c1, 100).spawns.length, 0, 'the squad stands next to the new vent: the safe zone holds');
  assert.ok(c1.engine.missionDepthSectionV188.x0 < Math.min(...c1.engine.vents.map(vent => vent.x)));
  const extra = c1.engine.crawlerAmbientVentsV188();
  assert.equal(extra.length, 1); assert.ok(extra[0].x + extra[0].w <= c1.engine.missionDepthSectionV188.x0 - 60);
  c1.engine.stop();
});

test('LD-7b one alive at a time: while the Rampant lives the next waits (Tension, S2: two in all)', async () => {
  const run = await launch('station-s2');
  assert.equal(run.engine.crawlerAmbientV188?.total, 2);
  const kept = runAmbient(run, 200, { kill: false });
  assert.equal(kept.spawns.length, 1, 'the second is deferred while the first lives');
  for (const enemy of run.engine.enemies) if (enemy.crawlerAmbientV188) { enemy.alive = false; enemy.health = 0; }
  const after = runAmbient(run, 30);
  assert.equal(after.spawns.length, 2, 'then it comes');
  assert.equal(runAmbient(run, 200).spawns.length, 2, 'and no third');
  run.engine.stop();
});

test('LD-7b Horror (S3, C3): a single ambient Rampant per mission', async () => {
  for (const id of ['station-s3', 'colony-c3']) {
    const run = await launch(id);
    if (!run.engine.crawlerAmbientV188) { run.engine.stop(); continue; } // a level without vents has none (LD-7)
    assert.equal(run.engine.crawlerAmbientV188.total, 1, id);
    assert.equal(runAmbient(run, 260).spawns.length, 1, id);
    run.engine.stop();
  }
});

// —— Q-M9-b ——
const SANAA = 'crew-07-sanaa-doyle';
const atlasGeometry = (column, facing = 1, row = 1) => resolveHumanAtlasGeometryV133({ actor: { x: 1000, y: 532, w: 44, h: 92, facing },
  sheet: { path: '/assets/openai/sprites/normalized/npcs/sanaa-doyle-locomotion-sheet.png', sourceFacing: 1 }, column, row, surface: 'hub' });
function recorder() {
  const calls = []; let depth = 0;
  const ctx = new Proxy({ save() { depth++; calls.push('save'); }, restore() { depth--; calls.push('restore'); } }, { get: (target, key) => key in target ? target[key] : (...args) => calls.push([key, ...args.map(value => typeof value === 'number' ? Math.round(value * 100) / 100 : value)]),
    set: (target, key, value) => { calls.push([`${String(key)}=`, value]); return true; } });
  return { ctx, calls, depth: () => depth };
}

test('Q-M9-b hub: Sanaa’s sight is placed on her atlas head (ear behind the nose, both in the head of the drawn frame), mirrored, raised above the brow', () => {
  for (let row = 0; row < 4; row++) for (let column = 0; column < 4; column++) {
    const g = atlasGeometry(column, 1, row), head = hubCrewSmartgunHeadV188({ crewId: SANAA }, g);
    assert.ok(head, `${row}/${column}`);
    assert.ok(head.nose.x > head.ear.x && head.facing === 1);
    assert.ok(head.ear.y > g.visible.y && head.ear.y < g.visible.y + g.visible.height * .2, 'in the head band of the visible frame');
    const mirrored = hubCrewSmartgunHeadV188({ crewId: SANAA }, atlasGeometry(column, -1, row));
    assert.ok(mirrored.nose.x < mirrored.ear.x && mirrored.facing === -1);
    assert.ok(Math.abs((head.nose.x + mirrored.nose.x) / 2 - (1000 + 22)) < 1, 'mirrored about the pivot');
    const raised = smartgunHeadSightGeometryV188(head, { raised: true }), lowered = smartgunHeadSightGeometryV188(head);
    assert.ok(raised.eyepiece.y < lowered.eyepiece.y - 4, 'raised above the brow');
  }
  assert.equal(HUB_CREW_SMARTGUN_SIGHT_V188.crew[SANAA].noses.length, 16);
  // Another sheet (mission sheet), another crew member, a missing geometry: no head.
  const mission = resolveHumanAtlasGeometryV133({ actor: { x: 0, y: 0, w: 44, h: 92, facing: 1 }, sheet: { path: '/assets/openai/sprites/normalized/npcs/sanaa-doyle-mission-sheet.png', sourceFacing: 1 }, column: 0, row: 0, surface: 'hub' });
  assert.equal(hubCrewSmartgunHeadV188({ crewId: SANAA }, mission), null);
  assert.equal(hubCrewSmartgunHeadV188({ crewId: 'crew-01-mara-vega' }, atlasGeometry(0)), null);
  assert.equal(hubCrewSmartgunHeadV188({ crewId: SANAA }, null), null);
});

test('Q-M9-b hub: drawn raised over Sanaa only; the switch off (or another member) draws nothing and writes nothing', () => {
  const on = recorder(), npc = { crewId: SANAA };
  assert.equal(drawHubCrewSmartgunSightV188(on.ctx, npc, atlasGeometry(1)), true);
  assert.equal(on.depth(), 0); assert.ok(on.calls.some(call => call[0] === 'arc') && !on.calls.some(call => call[0] === 'drawImage'));
  assert.equal(npc.headSightV188.slot, M56_HEAD_SIGHT_SLOT_V188); assert.equal(npc.headSightV188.raised, true);
  for (const [subject, options] of [[{ crewId: SANAA }, { enabled: false }], [{ crewId: 'crew-05-bishop-9' }, {}]]) {
    const off = recorder();
    assert.equal(drawHubCrewSmartgunSightV188(off.ctx, subject, atlasGeometry(1), options), false);
    assert.deepEqual(off.calls, []); assert.equal('headSightV188' in subject, false);
  }
  // The hub step: the outermost hub layer (hub-asphodele-v188.js) wraps drawNpcLifeV136 for the deck and annex passes.
  const image = { complete: true, naturalWidth: 1024, naturalHeight: 1024 }, geometry = atlasGeometry(1);
  const step = (npc, settings, inherited = false) => { const r = recorder(); const hub = { npcRoutineContextV62: { save: { settings } } };
    return { result: drawHubCrewNpcWithSightV188(hub, r.ctx, image, npc, geometry, () => inherited), calls: r.calls }; };
  const sanaa = step({ crewId: SANAA }, {});
  assert.equal(sanaa.result, true, 'the atlas cell is drawn here, then the sight');
  assert.ok(sanaa.calls.findIndex(call => call[0] === 'drawImage') < sanaa.calls.findIndex(call => call[0] === 'arc'));
  for (const [label, subject] of [['switch off', step({ crewId: SANAA }, { squadRigV188: false })], ['another member', step({ crewId: 'crew-01-mara-vega' }, {})],
    ['inherited step drew (crossfade, clip)', step({ crewId: SANAA }, {}, true)]]) {
    assert.deepEqual(subject.calls, [], label);
  }
  assert.equal(step({ crewId: SANAA }, { squadRigV188: false }).result, false);
  assert.equal(step({ crewId: SANAA }, {}, true).result, true);
  assert.match(read('src/hub-asphodele-v188.js'), /drawNpcLifeV136\(ctx, image, npc, sample, geometry\) \{\s*return drawHubCrewNpcWithSightV188\(this, ctx, image, npc, geometry, \(\) => super\.drawNpcLifeV136\?\.\(ctx, image, npc, sample, geometry\) \|\| false\);/);
  // The two callers draw the atlas only when drawNpcLifeV136 returns false (unchanged files).
  assert.match(read('src/hub-v52-runtime.js'), /this\.drawNpcLifeV136\?\.\(ctx, sampleImage, npc, sample, human\) \|\| drawHumanAtlasV133\(ctx, sampleImage, human\)/);
  assert.match(read('src/npc-life-v136.js'), /this\.drawNpcLifeV136\(ctx, image, npc, sample, geometry\) \|\| drawHumanAtlasV133\(ctx, image, geometry\);/);
});

test('Q-M9-b missions: Sanaa’s sight stays lowered on the squad rig; the rig painter of before is unchanged; switch-off path untouched', () => {
  const sanaa = SQUAD_CREW_LIKENESS_V188[SANAA], geometry = { ear: { x: 100, y: 50 }, nose: { x: 110, y: 51 }, facing: 1, scale: .5 };
  const draw = options => { const r = recorder(); squadCrewIdentityPainterV188(sanaa, options).drawHead(r.ctx, geometry); return r.calls; };
  assert.deepEqual(draw({ headSight: true }), draw({ headSight: true, headSightRaised: false }), 'the mission (lowered) draw is the one of before');
  assert.notDeepEqual(draw({ headSight: true, headSightRaised: true }), draw({ headSight: true }));
  assert.deepEqual(draw({}), draw({ headSightRaised: true }), 'no sight without headSight');
  // The squad rig passes only `headSight` (lowered) and keeps the old path with the switch off.
  const rig = read('src/squad-motion-rig-v188.js');
  assert.match(rig, /squadCrewIdentityPainterV188\(squadRigLikenessV188\(member\), \{ headSight: rig\.pose\?\.gripStyleV188 === 'hip-harness' \}\)/);
  assert.doesNotMatch(rig, /headSightRaised/);
});
}
