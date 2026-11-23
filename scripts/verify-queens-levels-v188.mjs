// V188 — dedicated levels of « La Saison des Reines », arcs 2 and 3 (src/queens-mission-levels-v188.js, spec 011 T106).
// Real production engine (engine-host-v188.mjs) on the generated templates of the six missions.
// Fixtures: seed 7, levels built from LEVEL_SEEDS, the whole enemy catalogue (the app hands the lineage roster; the
// level looks its castes up by id). The template roster is removed by the layer itself.
// Injections are declared where used: marine positions (`place`), held keys (`engine.keys`), a recent hit
// (`lastHitAt`), cleared or killed enemies (`clear`, `kill`), set gauges and clocks (`vibration`, `convoy.x`,
// `softClock`, `gustClock`, `alert.clock`, noise added through the level's own `addQueensNoiseV188`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { useCatalogV185, autoTranslateV185 } from '../src/i18n-auto-v185.js';
import { setLanguageV185 } from '../src/i18n-v185.js';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { EN_CATALOG_V185, EN_PATTERNS_V185 } from '../src/i18n-en-catalog-v185.js';
import { QUEENS_LEVEL_IDS_V188, QUEENS_LEVEL_PHASES_V188, QUEENS_LEVEL_RULES_V188 as R, QUEENS_LEVEL_TEXT_V188, QUEENS_LEVEL_UI_V188, QUEENS_ZONE_LABELS_V188,
  QUEENS_EYRIE_DEPTH_ID_V188, isQueensLevelCampaignV188, queensEchoSidesV188, queensEchoContactsV188, stepQueensVibrationV188, stepQueensNoiseV188,
  queensNoiseCrossingsV188, queensShotNoiseV188, queensAccessV188, queensZoneLabelV188, queensLevelPhaseIdsV188, QUEENS_LEVEL_CASTES_V188, QUEENS_LEVEL_CASTE_IDS_V188 } from '../src/queens-mission-levels-v188.js';
import { QUEENS_LEVEL_ART_SLOTS_V188, QUEENS_LEVEL_ART_FILES_PRESENT_V188, drawQueensLevelSlotV188 } from '../src/queens-level-art-v188.js';
import { queensRouteDeckV188, queensRouteOfV188 } from '../src/queens-level-places-v188.js';
import { QUEENS_ARC2_MISSIONS_V188, QUEENS_ARC3_MISSIONS_V188, queensEncounterIdsV188 } from '../src/side-campaign-queens-v188.js';
import { resolveDepthHoldDefinitionV188 } from '../src/depth-hold-sections-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const campaignOf = id => CAMPAIGNS.find(entry => entry.id === id);
const worldOf = campaign => WORLDS.find(world => world.id === campaign.worldId) || WORLDS[0];
const centre = actor => actor.x + actor.w / 2, feet = actor => actor.y + actor.h;
const UI = key => QUEENS_LEVEL_UI_V188[key].fr, TX = key => QUEENS_LEVEL_TEXT_V188[key].fr;
const fill = (text, ...values) => values.reduce((out, value, index) => out.replace(`{${index}}`, String(value)), text);

async function level(id, extra = {}) {
  const campaign = campaignOf(id), world = worldOf(campaign);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, ...extra } });
  const engine = run.engine, places = engine.queensLevelV188?.places;
  const ground = (x, route = 'surface') => queensRouteDeckV188(engine, route)?.floorAt(x);
  // Injection: the marine stands at x on a floor (planet levels: the floor of a route at x).
  const place = (x, y) => Object.assign(engine.player, { x: x - engine.player.w / 2, y: (y ?? places.floorY ?? places.decks?.low ?? ground(x)) - engine.player.h, vx: 0, vy: 0, grounded: true, depthZ: 0, facing: 1, crouching: false });
  const on = (x, route = 'surface') => place(x, queensRouteDeckV188(engine, route)?.floorAt(x, engine.player.w / 2));
  const hold = seconds => { engine.keys.add('KeyE'); tick(engine, seconds); engine.keys.delete('KeyE'); };
  const use = () => { const done = engine.interact(engine.player); tick(engine, .7); return done; };
  const spawned = () => engine.enemies.filter(enemy => enemy.queensLevelSpawnV188);
  // Injections: enemies removed, or killed where the level counts the kills.
  const clear = () => { engine.enemies = []; engine.queensLevelV188.lastHitAt = -Infinity; };
  const kill = () => { for (const enemy of engine.enemies) { enemy.alive = false; enemy.health = 0; } };
  return { ...run, campaign, world, places, place, on, ground, hold, use, clear, kill, spawned, progress: () => engine.queensLevelV188.progress, phase: () => engine.queensPhaseIdV188() };
}
const extract = run => {
  const { engine } = run;
  run.clear(); run.place(engine.objective.x + engine.objective.w / 2, engine.objective.y + engine.objective.h);
  assert.equal(engine.getInteractionPrompt(), 'E  CONFIRMER L’EXTRACTION'); run.use();
  assert.equal(engine.mission.state, 'complete');
};
const safe = (engine, enemy) => Math.abs(centre(enemy) - centre(engine.player)) >= R.safeZonePx;

test('queens levels: data, ids, objectives and guards', () => {
  const own = [...QUEENS_ARC2_MISSIONS_V188, ...QUEENS_ARC3_MISSIONS_V188];
  assert.deepEqual(QUEENS_LEVEL_IDS_V188, own.map(entry => entry.id), 'the six missions the campaign owns in arcs 2 and 3');
  assert.deepEqual(own.map(entry => [entry.id, entry.templateId, entry.objective]), [
    ['queens-2-1-relais', 'colony-multiroute', 'defend the colony'], ['queens-2-2-sol', 'planet-exterior', 'escort a colony convoy'],
    ['queens-2-4-aire', 'planet-exterior', 'track an apex specimen'], ['queens-2-5-carte', 'ship-interior-vertical', 'recover black-box data'],
    ['queens-3-1-peau', 'planet-exterior', 'navigate the vent network'], ['queens-3-2-ombelle', 'ship-interior-vertical', 'recover black-box data']]);
  for (const id of QUEENS_LEVEL_IDS_V188) {
    assert.ok(isQueensLevelCampaignV188(id));
    assert.equal(QUEENS_LEVEL_PHASES_V188[id].at(-1).id, 'extract');
    for (const phase of QUEENS_LEVEL_PHASES_V188[id]) assert.ok(phase.label.fr && phase.label.en, `${id}:${phase.id}`);
  }
  for (const other of ['queens-1-1-quai', 'queens-a-mineurs', 'queens-l-galerie', 'queens-a-ombelle', 'special-broodstorm-v131', 'station-s1', 'colony-c1']) assert.equal(isQueensLevelCampaignV188(other), false, other);
  assert.equal(R.safeZonePx, 900); assert.equal(R.graceSeconds, 4); assert.equal(R.pxPerMetre, 51); assert.deepEqual(R.marine, { w: 44, h: 92 });
  // The castes the levels ask for are the lineage rosters the app hands to the engine (side-campaign-queens-v188.js).
  assert.deepEqual(queensEncounterIdsV188('queens-2-2-sol'), ['enemy-004-drone-big-chap', 'enemy-009-crusher', 'enemy-016-burster']);
  assert.ok(['enemy-006-runner', 'enemy-010-spitter', 'enemy-008-queen'].every(id => queensEncounterIdsV188('queens-2-4-aire').includes(id)));
  assert.deepEqual(queensEncounterIdsV188('queens-3-1-peau'), ['enemy-004-drone-big-chap', 'enemy-007-praetorian']);
  for (const id of QUEENS_LEVEL_IDS_V188) for (const kind of QUEENS_LEVEL_CASTES_V188[id]) assert.ok(queensEncounterIdsV188(id).includes(QUEENS_LEVEL_CASTE_IDS_V188[kind]), `${id}: ${kind} is of its lineage`);
});

test('queens levels: pure rules (echo sides and contacts, vibration gauge, noise level and thresholds)', () => {
  for (const seed of [1, 2, 7, 12, 99, 1321]) {
    const sides = queensEchoSidesV188(seed);
    assert.equal(sides.length, 3); assert.deepEqual(sides, queensEchoSidesV188(seed), 'the same seed gives the same sides');
    assert.ok(sides.includes('east') && sides.includes('west'), `seed ${seed}: both sides occur`);
  }
  // The pack returns on every sweep and comes closer; the echo shows on even sweeps only and keeps its distance.
  const at = (elapsed, sweepCycle) => queensEchoContactsV188({ side: 'east', elapsed, sweepCycle, relayX: 2000, floorY: 636 });
  assert.deepEqual(at(0, 0).map(entry => [entry.kind, entry.x]), [['pack', 2860], ['echo', 1360]]);
  assert.deepEqual(at(7, 1).map(entry => entry.kind), ['pack'], 'odd sweep: no echo');
  assert.ok(at(7, 1)[0].x < at(0, 0)[0].x && at(14, 2)[0].x === 2520, 'the pack comes closer');
  assert.equal(at(14, 2)[1].x, at(0, 0)[1].x, 'the echo does not move');
  assert.equal(queensEchoContactsV188({ side: 'west', elapsed: 0, sweepCycle: 0, relayX: 2000 })[0].x, 1140, 'the west pack is west of the relay');
  // Vibrations: up while rolling on soft rock, down while halted on a slab, unchanged otherwise.
  assert.equal(stepQueensVibrationV188(0, { rolling: true, onSlab: false, dt: 5 }), .5);
  assert.equal(stepQueensVibrationV188(.5, { rolling: true, onSlab: true, dt: 5 }), .5, 'rolling over a slab does not shed them');
  assert.equal(stepQueensVibrationV188(.5, { rolling: false, onSlab: false, dt: 5 }), .5, 'halting on soft rock does not shed them');
  assert.equal(stepQueensVibrationV188(.5, { rolling: false, onSlab: true, dt: 1 }), .25);
  assert.equal(stepQueensVibrationV188(.9, { rolling: true, onSlab: false, dt: 9 }), 1);
  // The longest soft stretch must be passable in one go from an empty gauge (checked on the level below).
  // Noise.
  assert.equal(queensShotNoiseV188(780, 1), 14); assert.ok(Math.abs(queensShotNoiseV188(780, .4) - 5.6) < 1e-9);
  let noise = stepQueensNoiseV188({ level: 0, quiet: 9 }, { added: 30, dt: .1 }); assert.deepEqual(noise, { level: 30, quiet: 0 });
  noise = stepQueensNoiseV188(noise, { added: 0, dt: 1 }); assert.equal(noise.level, 30, 'no decay before the quiet delay');
  noise = stepQueensNoiseV188(noise, { added: 0, dt: 1 }); assert.equal(noise.level, 25);
  assert.equal(stepQueensNoiseV188({ level: 95, quiet: 0 }, { added: 30 }).level, 100);
  assert.deepEqual(queensNoiseCrossingsV188(30, 75, {}), ['stir', 'wake']);
  assert.deepEqual(queensNoiseCrossingsV188(30, 100, { stir: false }), ['wake', 'alert']);
  assert.deepEqual(queensNoiseCrossingsV188(45, 60, {}), []);
});

test('the six levels: generic encounter replaced, squad on foot, places named, depth only where declared', async () => {
  for (const id of QUEENS_LEVEL_IDS_V188) {
    const run = await level(id), { engine } = run;
    assert.ok(engine.queensLevelV188, id); assert.equal(engine.colonyLevelV188 || engine.stationLevelV188 || null, null);
    assert.equal(engine.enemies.length, 0, `${id}: template roster removed`);
    for (const event of engine.missionLevelEvents.values()) assert.equal(event.triggered, true);
    assert.equal(engine.vehicle?.active || false, false, `${id}: no M577`);
    assert.equal(engine.getSnapshot().queensLevelV188.vehicleStowed, true);
    const expected = id === 'queens-2-4-aire' ? QUEENS_EYRIE_DEPTH_ID_V188 : run.campaign.templateId === 'ship-interior-vertical' ? 'freighter-cargo-hold' : null;
    assert.equal(engine.missionDepthSectionV188?.id || null, expected, `${id}: depth section`);
    assert.equal(resolveDepthHoldDefinitionV188({ campaign: run.campaign, world: run.world })?.id || null, expected);
    for (const zone of engine.missionLevelRuntime.biomeZones) {
      assert.equal(zone.label, queensZoneLabelV188(id, zone.id, 'fr'), `${id}: ${zone.id}`);
      assert.equal(EN_CATALOG_V185[zone.label], queensZoneLabelV188(id, zone.id, 'en'), `EN: ${zone.label}`);
    }
    assert.equal(engine.phaseLabel(), QUEENS_LEVEL_PHASES_V188[id][0].label.fr.toUpperCase());
    assert.deepEqual(engine.objectivePanelContentV188('en').steps.map(step => step.label), QUEENS_LEVEL_PHASES_V188[id].map(phase => phase.label.en));
    assert.ok(engine.missingExtractionRequirement(), `${id}: extraction closed at the start`);
    tick(engine, 1); engine.drawWorld(run.ctx); engine.drawForgeNpcsV158(run.ctx); engine.drawHud(run.ctx); engine.drawForeground(run.ctx);
    assert.equal(run.stack.length, 0, 'balanced canvas state');
  }
});

test('2.1 « Relais Gorge-Seize »: the tracker shows the pack and its echo; the right shutter thins the pack', async () => {
  const run = await level('queens-2-1-relais'), { engine, places, place, use, events } = run, pr = run.progress;
  assert.deepEqual(pr().sides, [...queensEchoSidesV188(7)]);
  assert.equal(places.doors.west.open && places.doors.east.open, true, 'both shutters stand open');
  place(places.foreman.x); assert.equal(engine.getInteractionPrompt(), UI('talkForeman')); use();
  assert.equal(run.phase(), 'alerts'); assert.equal(engine.checkpoint.id, 'queens-2-1-relais-alerts');
  assert.equal(engine.queensLevelV188.message.text, TX('echoRule'), 'the foreman states the rule');
  tick(engine, 1); assert.equal(engine.nextFalseEchoAtV188, Infinity, 'no random false echo of the tension director here');
  for (let index = 0; index < 3; index += 1) {
    const side = pr().sides[index], other = side === 'east' ? 'west' : 'east', dir = side === 'east' ? 1 : -1;
    place(places.relay.x);
    for (let guard = 0; pr().alert.stage !== 'approach' && guard < 100; guard += 1) tick(engine, .2);
    assert.equal(pr().alert.stage, 'approach'); assert.equal(pr().alert.index, index);
    assert.equal(engine.queensHudLinesV188()[2], UI('hudEchoRule'));
    // The tracker (Q): contacts of the level, read through the real tracker model.
    engine.player.facing = dir; engine.tracker.cooldown = 0; engine.tracker.energy = 100;
    assert.ok(engine.activateTracker(engine.player), 'tracker raised');
    const seen = [];
    for (let step = 0; step < 4; step += 1) {
      tick(engine, step ? 1.25 : .3);
      const cycle = engine.motionTrackerStateV160.sweepCycle, contacts = engine.motionTrackerSnapshotV160().contacts.filter(entry => entry.queensEchoV188);
      seen.push({ cycle, pack: contacts.find(entry => entry.queensEchoV188 === 'pack'), echo: contacts.find(entry => entry.queensEchoV188 === 'echo') });
    }
    assert.deepEqual(seen.map(entry => entry.cycle), [0, 1, 2, 3]);
    assert.ok(seen.every(entry => entry.pack), 'the pack returns on every sweep');
    assert.deepEqual(seen.map(entry => Boolean(entry.echo)), [true, false, true, false], 'the echo skips one sweep in two');
    assert.ok(seen[3].pack.distance < seen[0].pack.distance - 50, 'the pack comes closer');
    assert.ok(Math.abs(seen[2].echo.distance - seen[0].echo.distance) < 1, 'the echo keeps its distance');
    assert.equal(Math.sign(seen[0].pack.x - places.relay.x), dir); assert.equal(Math.sign(seen[0].echo.x - places.relay.x), -dir);
    assert.ok(engine.tracker.contacts.some(entry => entry.id === 'queens-pack-v188'), 'the HUD contacts carry it');
    // Alert 1: the right shutter. Alert 2: the echo's shutter. Alert 3: none.
    const choice = [side, other, null][index];
    if (choice) {
      place(places.relay.x + (choice === 'west' ? -30 : 30)); assert.equal(engine.getInteractionPrompt(), UI(choice === 'west' ? 'lowerWest' : 'lowerEast')); use();
      const door = places.doors[choice];
      assert.equal(door.open, false); assert.equal(engine.doorRequirement(door), UI('lockShutter'));
    }
    place(places.relay.x);
    if (index === 0) {
      // Physical: the lowered shutter stops a walk.
      const door = places.doors[side]; place(door.x - dir * 140); engine.keys.add(dir > 0 ? 'KeyD' : 'KeyA'); tick(engine, 2); engine.keys.delete(dir > 0 ? 'KeyD' : 'KeyA');
      assert.ok(dir > 0 ? centre(engine.player) < door.x : centre(engine.player) > door.x + door.w, 'stopped by the shutter');
      place(places.relay.x);
    }
    for (let guard = 0; pr().alert.stage === 'approach' && guard < 100; guard += 1) tick(engine, .2);
    assert.equal(pr().reads[index], index === 0);
    if (index === 0) { assert.equal(pr().alert.stage, 'dig'); assert.equal(run.spawned().length, 0, 'the pack is held behind the shutter'); tick(engine, R.echo.digSeconds + .1); }
    assert.equal(pr().alert.stage, 'wave');
    assert.equal(places.doors.west.open && places.doors.east.open, true, 'the shutters are open again');
    tick(engine, 6);
    const pack = run.spawned();
    assert.equal(pack.length, index === 0 ? R.echo.thinnedWave : R.echo.fullWave, `alert ${index + 1}: pack size`);
    for (const enemy of pack) { assert.equal(Math.sign(centre(enemy) - places.relay.x), dir, 'from its real side'); assert.ok(Math.abs(centre(enemy) - places.relay.x) >= R.safeZonePx); }
    run.kill(); tick(engine, .3); run.clear();
  }
  assert.deepEqual(pr().reads, [true, false, false]);
  assert.equal(run.phase(), 'extract'); assert.equal(engine.checkpoint.id, 'queens-2-1-relais-extract');
  assert.ok(events.some(event => event.type === 'objective-action' && event.action === 'queens-level-2-1-relais'));
  assert.deepEqual(engine.queensLevelResultV188().reads, [true, false, false]);
  assert.equal(queensAccessV188(engine).extraction, true);
  extract(run);
});

test('2.1: a spawned pack waits its grace; a marine close to the shutter pushes the pack further out', async () => {
  const run = await level('queens-2-1-relais'), { engine, places, place, use } = run, pr = run.progress;
  place(places.foreman.x); use();
  const side = pr().sides[0], dir = side === 'east' ? 1 : -1, door = places.doors[side];
  // Injection: the alert is at the end of its approach, the marine stands by the open shutter of the real side.
  Object.assign(pr().alert, { stage: 'approach', clock: R.echo.approachSeconds - .05 }); place(door.x - dir * 200); tick(engine, .2);
  const first = run.spawned()[0];
  assert.ok(first && safe(engine, first), 'still behind the safe zone');
  const x = first.x; tick(engine, 2); assert.equal(first.x, x, 'grace: it does not move'); assert.ok(first.queensGraceV188 > 0);
  tick(engine, 2.5); assert.equal(first.queensGraceV188, 0);
});

test('2.2 « Le sol qui s’ouvre »: slabs, vibration gauge, breach under the convoy, breach under the squad', async () => {
  const run = await level('queens-2-2-sol'), { engine, places, on, use, events } = run, pr = run.progress;
  // The longest soft stretch is passable in one go from an empty gauge.
  const gaps = places.slabs.slice(1).map((slab, index) => slab.x0 - places.slabs[index].x1);
  assert.ok(Math.max(...gaps) / R.ground.speed < R.ground.fillSeconds, `longest soft stretch ${Math.max(...gaps)} px`);
  assert.ok(places.slabs.every(slab => engine.queensOnSlabV188((slab.x0 + slab.x1) / 2)));
  on(places.lead.x); assert.equal(engine.getInteractionPrompt(), UI('talkLead')); use();
  assert.equal(run.phase(), 'crossing'); assert.equal(engine.checkpoint.id, 'queens-2-2-sol-crossing'); assert.equal(pr().convoy.moving, true);
  // The convoy only rolls with its escort.
  const x0 = pr().convoy.x; on(x0 + 60); tick(engine, 2); assert.ok(Math.abs(pr().convoy.x - x0 - 2 * R.ground.speed) < 2);
  on(x0 + 1200); tick(engine, 2); assert.ok(Math.abs(pr().convoy.x - x0 - 2 * R.ground.speed) < 2, 'too far: it waits'); assert.ok(engine.queensHudLinesV188().includes(UI('hudEscort')));
  on(pr().convoy.x + 60, 'ridge'); tick(engine, 1); assert.ok(Math.abs(pr().convoy.x - x0 - 2 * R.ground.speed) < 2, 'an escort on the ledges above does not count');
  // Injection: the marine walks beside the hauler, the squad's own soft-rock clock cleared (it is tested further down).
  const escort = () => { engine.queensLevelV188.runtime.softClock = 0; on(pr().convoy.x + 100); };
  // Inside the insertion safe zone nothing rises.
  on(pr().convoy.x); assert.ok(pr().convoy.x < places.safeUntil); tick(engine, 1); assert.equal(pr().vibration, 0);
  // Injection: the convoy is on soft rock beyond the safe zone. Rolling raises the gauge; halting holds it.
  const soft = places.slabs[1].x1 + 60; pr().convoy.x = soft; escort(); tick(engine, 2);
  assert.ok(pr().vibration > .15 && pr().vibration < .25); assert.equal(engine.queensHudLinesV188()[1], UI('hudSoft'));
  on(pr().convoy.x); assert.equal(engine.getInteractionPrompt(), UI('haltConvoy')); use(); assert.equal(pr().convoy.moving, false);
  escort(); const held = pr().vibration; tick(engine, 2); assert.equal(pr().vibration, held, 'halted on soft rock: the gauge holds');
  // Injection: halted on a slab, the gauge drops.
  pr().convoy.x = (places.slabs[2].x0 + places.slabs[2].x1) / 2; tick(engine, 1);
  assert.ok(pr().vibration < held - .2); assert.equal(engine.queensHudLinesV188()[1], UI('hudSlab'));
  // Injection: gauge almost full on soft rock, far from a slab → warning, then the breach opens under the hauler.
  pr().convoy.x = places.slabs[2].x1 + 200; pr().vibration = .995; pr().convoy.moving = true; escort(); tick(engine, .3);
  assert.deepEqual(engine.getSnapshot().queensLevelV188.tremors.map(entry => entry.target), ['convoy']);
  assert.equal(engine.queensLevelV188.message.text, TX('tremorConvoy'));
  tick(engine, R.ground.warnSeconds);
  assert.equal(pr().convoy.integrity, R.ground.integrity - 1); assert.equal(pr().convoy.moving, false); assert.equal(pr().vibration, 0);
  assert.equal(pr().breaches.length, 1); assert.ok(Math.abs(pr().breaches[0].x - pr().convoy.x) < 2, 'the breach is under the hauler');
  const out = run.spawned(); assert.equal(out.length, R.ground.convoyBurrowers);
  for (const enemy of out) { assert.ok(Math.abs(centre(enemy) - pr().breaches[0].x) < 120, 'they climb out of the breach'); assert.ok(enemy.queensGraceV188 > 0, 'and wait their grace'); }
  assert.ok(out.every(enemy => ['drone', 'burster', 'crusher'].includes(enemy.queensKindV188)), 'burrowing lineage');
  run.clear();
  // Injection: gauge almost full just before a slab → the hauler reaches the slab in time, the slab holds.
  pr().convoy.x = places.slabs[3].x0 - 60; pr().vibration = .995; pr().convoy.moving = true; escort(); tick(engine, .3 + R.ground.warnSeconds);
  assert.equal(pr().slabSaves, 1); assert.equal(pr().convoy.integrity, R.ground.integrity - 1); assert.equal(run.spawned().length, 0);
  tick(engine, 1);
  assert.equal(run.phase(), 'gorge', 'the fourth slab is the halfway point'); assert.equal(engine.checkpoint.id, 'queens-2-2-sol-gorge');
  // The squad: lingering on soft rock calls a breach under the marine; stepping away avoids the damage.
  pr().convoy.moving = false; const softX = places.slabs[3].x1 + 180; on(softX); tick(engine, R.ground.squadSoftSeconds + .2);
  assert.deepEqual(engine.getSnapshot().queensLevelV188.tremors.map(entry => entry.target), ['squad']);
  const health = engine.player.health + (engine.player.armor || 0);
  on(places.slabs[3].x1 - 40); tick(engine, R.ground.warnSeconds + .1);
  assert.equal(engine.player.health + (engine.player.armor || 0), health, 'away from the breach: no damage');
  assert.equal(pr().breaches.at(-1).target, 'squad'); assert.equal(run.spawned().length, R.ground.squadBurrowers);
  run.clear();
  // Staying on the spot is paid for.
  on(softX + 220); tick(engine, R.ground.squadSoftSeconds + R.ground.warnSeconds + .4);
  assert.ok(engine.player.health + (engine.player.armor || 0) < health, 'the breach hurts whoever stands on it');
  assert.ok(events.filter(event => event.type === 'queens-breach-v188').length >= 3);
  run.clear();
  // On a slab the squad is never dug under.
  on((places.slabs[3].x0 + places.slabs[3].x1) / 2); tick(engine, R.ground.squadSoftSeconds * 2); assert.equal(engine.getSnapshot().queensLevelV188.tremors.length, 0);
  // Injection: the convoy is at the gate of the cave town.
  pr().convoy.x = places.town - 20; pr().convoy.moving = true; pr().vibration = 0; on(places.town - 60); tick(engine, 1);
  assert.equal(run.phase(), 'extract'); assert.equal(engine.checkpoint.id, 'queens-2-2-sol-extract');
  assert.equal(engine.queensLevelResultV188().convoyIntegrity, R.ground.integrity - 1);
  extract(run);
});

test('2.2: a convoy that loses its three plates is lost', async () => {
  const run = await level('queens-2-2-sol'), { engine, places, on, use } = run, pr = run.progress;
  on(places.lead.x); use();
  for (let hit = 0; hit < R.ground.integrity; hit += 1) {
    // Injection: gauge full on soft rock, three times.
    run.clear(); pr().convoy.x = places.slabs[1].x1 + 200 + hit * 10; pr().vibration = 1; pr().convoy.moving = true; engine.queensLevelV188.runtime.softClock = 0; on(pr().convoy.x + 100); tick(engine, R.ground.warnSeconds + .3);
  }
  assert.equal(pr().convoy.integrity, 0); assert.equal(engine.mission.state, 'failed');
});

test('2.4 « La Reine volante »: trace, ledges (dives, gusts, falls, nests), the Queen on her eyrie in depth, descent', async () => {
  const run = await level('queens-2-4-aire'), { engine, places, on, hold, events } = run, pr = run.progress;
  const ladders = () => engine.ladders.map(entry => entry.id);
  // Access: the east face of the needle has no hold until the Queen is down.
  assert.equal(ladders().includes('planet-e12'), false, 'physical: no ladder on the east face');
  assert.deepEqual(engine.getSnapshot().queensLevelV188.barredEdges, ['planet-e12']);
  assert.ok(queensAccessV188(engine).reached.includes('planet-ridge-c'), 'logical: the eyrie is reached by the ledges');
  assert.equal(engine.missingExtractionRequirement(), UI('missTrace'));
  // Trace: two readings of the real tracker.
  on(places.drop + 60); tick(engine, .5);
  for (let pulse = 0; pulse < 2; pulse += 1) { engine.tracker.cooldown = 0; engine.tracker.energy = 100; assert.ok(engine.activateTracker(engine.player)); tick(engine, 1); if (!pulse) assert.equal(engine.queensHudLinesV188()[0], fill(UI('hudTrace'), 1)); }
  assert.equal(run.phase(), 'ledges'); assert.equal(engine.checkpoint.id, 'queens-2-4-aire-ledges');
  // Gliders land in dives, behind the safe zone, and gather themselves before acting.
  on(places.start.x, 'ridge'); for (let guard = 0; !run.spawned().length && guard < 120; guard += 1) tick(engine, .1);
  const diver = run.spawned()[0];
  assert.ok(diver?.queensDiveV188, 'a glider is diving'); assert.ok(['runner', 'spitter'].includes(diver.queensKindV188));
  assert.ok(Math.abs(diver.queensDiveV188.landX + diver.w / 2 - centre(engine.player)) >= R.safeZonePx, 'landing point behind the safe zone');
  assert.ok(feet(diver) < diver.queensDiveV188.landFeet - 100, 'it comes from above the ledge');
  tick(engine, R.eyrie.diveSeconds + .1); assert.equal(diver.queensDiveV188, null); assert.ok(Math.abs(feet(diver) - run.ground(centre(diver), 'ridge')) < 16, 'landed on the ledge (within one terrain step)');
  assert.ok(diver.queensGraceV188 > 0); run.clear();
  // Gusts: a warning, then a push for whoever stands upright; crouching holds.
  engine.queensLevelV188.runtime.gustClock = R.eyrie.gustEvery - R.eyrie.gustWarn - .05; on(places.nodes.ridgeA.x - 60, 'ridge'); tick(engine, .2);
  assert.equal(engine.getSnapshot().queensLevelV188.gust.warning, true); assert.equal(engine.queensHudLinesV188().at(-1), fill(UI('hudGust'), 2));
  const direction = engine.getSnapshot().queensLevelV188.gust.direction, before = centre(engine.player);
  tick(engine, R.eyrie.gustWarn + 1);
  assert.ok((centre(engine.player) - before) * direction > 80, 'pushed along the ledge');
  tick(engine, R.eyrie.gustSeconds); assert.equal(engine.getSnapshot().queensLevelV188.gust, null);
  engine.queensLevelV188.runtime.gustClock = R.eyrie.gustEvery - .05; on(places.nodes.ridgeA.x - 60, 'ridge'); engine.keys.add('KeyS'); tick(engine, .4);
  const braced = centre(engine.player); tick(engine, 1.5); engine.keys.delete('KeyS');
  assert.ok(Math.abs(centre(engine.player) - braced) < 4, 'crouched: the gust does not move the marine'); run.clear();
  // A fall from the ledge is paid for (injection: the marine is put on the canyon floor right after standing on the ledge).
  engine.queensLevelV188.runtime.gust = null; engine.queensLevelV188.runtime.gustClock = 0;
  on(places.nodes.ridgeA.x, 'ridge'); tick(engine, .2); const health = engine.player.health + (engine.player.armor || 0);
  on(places.nodes.ridgeA.x); tick(engine, .2);
  assert.equal(pr().falls, 1); assert.ok(engine.player.health + (engine.player.armor || 0) < health); assert.equal(engine.queensLevelV188.message.text, TX('fall'));
  // Three nests, burnt with a held E; a hit pauses without resetting.
  for (const [index, nest] of places.nests.entries()) {
    run.clear(); engine.queensLevelV188.runtime.gustClock = 0; on(nest.x, 'ridge'); assert.equal(engine.getInteractionPrompt(), UI('burnNest'));
    engine.interact(engine.player); hold(2); const half = pr().nests[nest.id]; assert.ok(half > .4 && half < .6);
    if (!index) { engine.queensLevelV188.lastHitAt = engine.mission.elapsed; hold(.4); assert.equal(pr().nests[nest.id], half, 'a hit pauses'); engine.queensLevelV188.lastHitAt = -Infinity; }
    hold(2.3); assert.equal(pr().nests[nest.id], 1);
  }
  assert.equal(run.phase(), 'eyrie'); assert.equal(engine.checkpoint.id, 'queens-2-4-aire-eyrie');
  // The eyrie: a depth section; the Queen swoops down behind the safe zone, as the boss.
  const section = engine.missionDepthSectionV188;
  assert.equal(section.id, QUEENS_EYRIE_DEPTH_ID_V188); assert.equal(section.x0, places.arena.x0); assert.equal(section.x1, places.arena.x1); assert.equal(section.floorY, places.arena.y);
  run.clear(); engine.queensLevelV188.runtime.gustClock = 0; on(places.eyrieGate + 20, 'ridge'); tick(engine, .2);
  const queen = engine.enemies.find(enemy => enemy.queensQueenV188);
  assert.ok(queen && queen.isBoss, 'the Queen is the boss'); assert.equal(pr().queen, 'spawned'); assert.equal(queen.queensKindV188, 'queen');
  assert.ok(queen.queensDiveV188.landX + queen.w / 2 - centre(engine.player) >= R.safeZonePx, 'she lands behind the safe zone');
  assert.equal(engine.missingExtractionRequirement(), UI('missQueen'));
  tick(engine, R.eyrie.diveSeconds + .2); assert.ok(Math.abs(feet(queen) - places.arena.y) < 6, 'she lands on the eyrie');
  assert.ok(centre(queen) > section.x0 && centre(queen) < section.x1, 'inside the depth section');
  // The marine moves in depth on the eyrie (S), not on the ledges.
  on(places.arena.x0 + 200, 'ridge'); engine.player.y = places.arena.y - engine.player.h; engine.keys.add('KeyS'); tick(engine, .4); engine.keys.delete('KeyS');
  assert.ok((engine.player.depthZ || 0) < 0, 'depth lane on the eyrie');
  // Injection: the Queen is killed.
  queen.alive = false; queen.health = 0; tick(engine, .2);
  assert.equal(pr().queen, 'dead'); assert.equal(run.phase(), 'extract'); assert.equal(engine.checkpoint.id, 'queens-2-4-aire-extract');
  assert.ok(events.some(event => event.type === 'queens-flying-queen-down-v188'));
  // Round trip: the descent line is the template ladder, back in place; the eyrie now joins the gate below.
  assert.equal(ladders().includes('planet-e12'), true); assert.deepEqual(engine.getSnapshot().queensLevelV188.barredEdges, []);
  assert.equal(queensAccessV188(engine).extraction, true);
  extract(run);
});

test('2.5 « La carte des lignées »: two breakers, the flight register, the way out', async () => {
  const run = await level('queens-2-5-carte'), { engine, places, place, hold, use } = run, pr = run.progress;
  const walkEast = (x, y, seconds = 3) => { place(x, y); engine.keys.add('KeyD'); tick(engine, seconds); engine.keys.delete('KeyD'); return centre(engine.player); };
  assert.equal(engine.doorRequirement(places.doors.cargo), UI('lockTower'));
  assert.ok(walkEast(places.doors.cargo.x - 200, places.decks.low) < places.doors.cargo.x, 'physical: the store bulkhead has no power');
  assert.equal(queensAccessV188(engine).reached.includes('ship-shaft-low'), false);
  for (const [index, breaker] of places.breakers.entries()) {
    run.clear(); place(breaker.x, breaker.y); assert.equal(engine.getInteractionPrompt(), UI('resetBreaker')); use();
    assert.equal(engine.queensHudLinesV188()[0] === fill(UI('hudBreakers'), 1), index === 0);
  }
  assert.equal(run.phase(), 'registry'); assert.equal(engine.checkpoint.id, 'queens-2-5-carte-registry'); assert.equal(engine.mission.objectives.power, true);
  assert.equal(engine.doorRequirement(places.doors.cargo), ''); assert.equal(engine.doorRequirement(places.doors.aft), UI('lockRegistry'));
  place(places.registry.x, places.registry.y); assert.equal(engine.getInteractionPrompt(), UI('copyRegistry')); engine.interact(engine.player); hold(1);
  tick(engine, 3); assert.ok(run.spawned().length >= 1, 'copying wakes what sleeps in the tower');
  for (const enemy of run.spawned()) assert.ok(safe(engine, enemy) && enemy.queensGraceV188 >= 0);
  run.clear(); engine.interact(engine.player); hold(4.2);
  assert.equal(pr().registry, 1); assert.equal(run.phase(), 'extract'); assert.equal(engine.archiveTerminal.recovered, true); assert.equal(engine.mission.objectives.archive, true);
  assert.equal(engine.queensLevelV188.message.text, TX('registryDone'));
  assert.equal(engine.doorRequirement(places.doors.aft), ''); assert.equal(queensAccessV188(engine).extraction, true);
  extract(run);
});

test('3.1 « Atterrissage sur la peau »: the noise alert (steps, shots, membranes, cutting), quiet routes, thresholds', async () => {
  const run = await level('queens-3-1-peau'), { engine, places, on, hold, use, events } = run, pr = run.progress;
  const noise = () => engine.queensLevelV188.noise;
  const walk = (key, seconds, crouch = false) => { engine.keys.add(key); if (crouch) engine.keys.add('KeyS'); tick(engine, seconds); engine.keys.delete(key); engine.keys.delete('KeyS'); };
  assert.equal(engine.queensHudLinesV188()[0], fill(UI('hudNoise'), 0));
  // Crouched movement is silent; upright movement is not.
  on(places.drop + 80); walk('KeyD', 2, true); assert.equal(noise().level, 0, 'crouched: silent'); assert.ok(centre(engine.player) > places.drop + 150, 'and the marine did move');
  on(places.drop + 80); walk('KeyD', 2); const stepped = noise().level; assert.ok(stepped > 8 && stepped < 16, `upright: ${stepped}`);
  // Silence brings it down after a moment.
  tick(engine, R.noise.quietAfter + 2); assert.ok(noise().level < stepped - 5);
  noise().level = 0;
  // A real shot is heard.
  engine.player.ammo = Math.max(engine.player.ammo, 5); engine.player.fireClock = 0; engine.fire(engine.player); tick(engine, .1);
  assert.ok(noise().level >= 10, `a shot: ${noise().level}`);
  // The crust vents muffle; the gain shows on the HUD.
  noise().level = 0; on(places.nodes.caveB.x, 'cave'); assert.equal(queensRouteOfV188(engine, engine.player), 'cave'); tick(engine, .1);
  assert.equal(engine.getSnapshot().queensLevelV188.noise.gain, R.noise.caveGain); assert.ok(engine.queensHudLinesV188().includes(UI('hudQuiet')));
  engine.emitEnemyNoiseV130(engine.player, 780, 'gunshot'); tick(engine, .05); assert.ok(Math.abs(noise().level - R.noise.shot * R.noise.caveGain) < .5, 'a shot in the vents counts for less');
  // A membrane rings once when stepped on; the bone ridge above it and the vents below it avoid it.
  noise().level = 0; noise().quiet = 0; const membrane = places.membranes[0], mx = (membrane.x0 + membrane.x1) / 2;
  on(mx, 'ridge'); tick(engine, .3); assert.equal(noise().level, 0, 'bone ridge: no membrane');
  on(mx, 'cave'); tick(engine, .3); assert.equal(noise().level, 0, 'crust vents: no membrane');
  on(mx); tick(engine, .1); assert.ok(noise().level >= R.noise.membrane - 1, 'the membrane rings'); assert.equal(engine.queensLevelV188.message.text, TX('membrane'));
  const rung = noise().level; tick(engine, .5); assert.ok(noise().level <= rung, 'once per crossing');
  assert.ok(places.membranes.every(entry => !['ridge', 'cave'].some(route => { const deck = queensRouteDeckV188(engine, route), floor = deck.floorAt((entry.x0 + entry.x1) / 2); return floor !== null && Math.abs(floor - run.ground((entry.x0 + entry.x1) / 2)) < 40; })),
    'no membrane lies within reach of the two quiet routes');
  // Thresholds. Injection: noise added through the level's own channel.
  noise().level = 0; on(places.nodes.surfaceA.x); run.clear();
  engine.addQueensNoiseV188(R.noise.stir + 2); tick(engine, .1);
  assert.equal(engine.queensLevelV188.message.text, TX('noiseStir')); tick(engine, 1.5);
  assert.equal(run.spawned().length, 1, 'stir: one comes'); assert.ok(safe(engine, run.spawned()[0])); assert.ok(run.spawned()[0].queensGraceV188 > 0);
  engine.addQueensNoiseV188(R.noise.wake - R.noise.stir); tick(engine, 5);
  assert.equal(run.spawned().length, 4, 'wake: three more'); assert.ok(run.spawned().every(enemy => safe(engine, enemy)));
  run.clear(); engine.addQueensNoiseV188(100); tick(engine, .1);
  assert.equal(noise().level, 100); assert.equal(engine.getSnapshot().queensLevelV188.noise.alert, true); assert.equal(pr().alerts, 1);
  assert.equal(engine.queensHudLinesV188()[0], fill(UI('hudNoiseAlert'), R.noise.alertSeconds));
  tick(engine, 3); assert.ok(run.spawned().some(enemy => enemy.queensKindV188 === 'praetorian'), 'alert: a Praetorian leads the hive');
  // The alert lasts while the noise is up, then its own time in silence; the hive goes back to sleep.
  run.clear(); for (let guard = 0; noise().alertClock > 0 && guard < 80; guard += 1) { tick(engine, 1); run.clear(); }
  assert.equal(noise().alertClock, 0); assert.ok(events.some(event => event.type === 'queens-noise-calm-v188')); assert.ok(noise().level < R.noise.stir);
  assert.equal(pr().noisePeak, 100);
  // The marker, then the hatch: cutting the resin is noisy.
  run.clear(); noise().level = 0; on(places.marker.x); assert.equal(engine.getInteractionPrompt(), UI('readMarker')); use();
  assert.equal(run.phase(), 'hatch'); assert.equal(engine.checkpoint.id, 'queens-3-1-peau-hatch');
  on(places.hatch.x); assert.equal(engine.getInteractionPrompt(), UI('cutHatch')); engine.interact(engine.player); hold(R.holds.hatch + .2);
  assert.equal(pr().hatch, 1); assert.ok(noise().level > 20, `cutting: ${noise().level}`);
  assert.equal(run.phase(), 'extract'); assert.equal(engine.checkpoint.id, 'queens-3-1-peau-extract');
  assert.ok(events.some(event => event.type === 'objective-action' && event.action === 'queens-level-3-1-peau'));
  extract(run);
});

test('3.2 « Base Ombelle »: resin, emergency power, journals, shipping registers, under the same noise alert', async () => {
  const run = await level('queens-3-2-ombelle'), { engine, places, place, hold, use } = run, pr = run.progress;
  const noise = () => engine.queensLevelV188.noise;
  assert.equal(engine.getSnapshot().queensLevelV188.noise.gain, R.noise.interiorGain);
  assert.equal(engine.doorRequirement(places.doors.dock), UI('lockResin'));
  place(places.doors.dock.x - 200, places.decks.low); engine.keys.add('KeyD'); tick(engine, 3); engine.keys.delete('KeyD');
  assert.ok(centre(engine.player) < places.doors.dock.x, 'physical: the airlock is under resin');
  assert.equal(queensAccessV188(engine).reached.includes('ship-cargo'), false, 'logical: nothing beyond the resin on the low deck');
  place(places.resin.x, places.resin.y); assert.equal(engine.getInteractionPrompt(), UI('cutResin')); engine.interact(engine.player); hold(R.holds.resin + .2);
  assert.equal(run.phase(), 'power'); assert.equal(places.doors.dock.open, true); assert.ok(noise().level > 15, 'cutting resin is heard');
  assert.equal(engine.doorRequirement(places.doors.cargo), UI('lockPower'));
  run.clear(); noise().level = 0; place(places.power.x, places.power.y);
  // The cargo dock of the template is a depth hold: the panel is worked from the rail. The power panel stands outside it.
  assert.equal(engine.getInteractionPrompt(), UI('restorePower')); engine.interact(engine.player); hold(R.holds.power + .2);
  assert.equal(run.phase(), 'journals'); assert.equal(engine.mission.objectives.power, true); assert.equal(noise().level, 0, 'a switch is silent');
  for (const [index, journal] of places.journals.entries()) {
    place(journal.x, journal.y); assert.equal(engine.getInteractionPrompt(), UI('readJournal')); use();
    if (index < 2) assert.equal(engine.queensHudLinesV188()[0], fill(UI('hudJournals'), index + 1));
  }
  assert.equal(run.phase(), 'registers'); assert.equal(engine.checkpoint.id, 'queens-3-2-ombelle-registers'); assert.equal(engine.doorRequirement(places.doors.aft), UI('lockRegisters'));
  // The alert works inside too. Injection: noise through the level's channel.
  place(places.registers.x, places.registers.y); engine.addQueensNoiseV188(R.noise.stir + 1); tick(engine, 2);
  assert.equal(run.spawned().length, 1); assert.ok(safe(engine, run.spawned()[0]));
  run.clear(); engine.interact(engine.player); hold(R.holds.registers + .2);
  assert.equal(run.phase(), 'extract'); assert.equal(engine.archiveTerminal.recovered, true); assert.equal(engine.queensLevelV188.message.text, TX('registersDone'));
  assert.equal(queensAccessV188(engine).extraction, true);
  extract(run);
});

test('queens levels: one checkpoint per phase on a real floor; resume and retry land there with the phase as it began', async () => {
  for (const id of QUEENS_LEVEL_IDS_V188) {
    const run = await level(id), { engine, events } = run, ids = queensLevelPhaseIdsV188(id);
    for (let index = 1; index < ids.length; index += 1) {
      assert.equal(engine.advanceQueensPhaseV188(), true);
      assert.equal(engine.checkpoint.id, `${id}-${ids[index]}`);
      assert.ok(events.some(event => event.type === 'checkpoint' && event.checkpoint === `${id}-${ids[index]}`), `${id}: checkpoint event ${ids[index]}`);
      // Arrival point: a marine put at the checkpoint stands there.
      Object.assign(engine.player, { x: engine.checkpoint.x, y: engine.checkpoint.y, vx: 0, vy: 0 }); run.clear(); tick(engine, .6);
      assert.ok(Math.abs(engine.player.y - engine.checkpoint.y) < 6 && Math.abs(engine.player.x - engine.checkpoint.x) < 6, `${id}:${ids[index]} checkpoint on a floor`);
      const saved = engine.captureResumeState();
      assert.equal(saved.queensLevelV188.phase, index); assert.equal(saved.queensLevelV188.checkpoint, `${id}-${ids[index]}`);
      if (index === 1 || index === ids.length - 1) {
        const resumed = await level(id, { resumeState: saved });
        assert.equal(resumed.engine.lastResumeResult.applied, true, `${id}:${ids[index]} resume applied`);
        assert.equal(resumed.phase(), ids[index]); assert.equal(resumed.engine.checkpoint.id, `${id}-${ids[index]}`);
        assert.ok(Math.abs(resumed.engine.player.x - engine.checkpoint.x) < 2, 'the marine resumes at the phase checkpoint');
        assert.deepEqual(resumed.engine.getSnapshot().queensLevelV188.progress, saved.queensLevelV188.progress, 'the phase as it began');
        assert.equal(resumed.engine.missingExtractionRequirement(), index === ids.length - 1 ? '' : engine.missingExtractionRequirement());
      }
    }
    assert.equal(engine.advanceQueensPhaseV188(), false);
    // A checkpoint of the template does not replace the level's.
    const kept = engine.checkpoint.id; engine.setCheckpoint('extraction-walkway', 4000, 300); assert.equal(engine.checkpoint.id, kept);
  }
  // Retry: progress made inside a phase is dropped, the phase starts again.
  const run = await level('queens-2-2-sol'), { engine, places, on, use } = run, pr = run.progress;
  on(places.lead.x); use(); const began = places.convoyStart;
  pr().convoy.x = began + 500; pr().convoy.integrity = 1; pr().breaches.push({ x: 1500, target: 'convoy' });
  engine.failMission('marine-a-terre'); assert.equal(engine.restartFromCheckpoint(), true);
  assert.equal(run.phase(), 'crossing'); assert.equal(pr().convoy.x, began); assert.equal(pr().convoy.integrity, R.ground.integrity); assert.equal(pr().breaches.length, 0);
  assert.equal(pr().convoy.moving, false, 'the hauler waits for the order');
  // 2.4: a retry on the eyrie brings the Queen back and keeps the east face closed.
  const eyrie = await level('queens-2-4-aire'); eyrie.engine.advanceQueensPhaseV188(); eyrie.engine.advanceQueensPhaseV188();
  eyrie.on(eyrie.places.eyrieGate + 20, 'ridge'); tick(eyrie.engine, .2); assert.equal(eyrie.progress().queen, 'spawned');
  eyrie.engine.failMission('marine-a-terre'); assert.equal(eyrie.engine.restartFromCheckpoint(), true);
  assert.equal(eyrie.progress().queen, null); assert.equal(eyrie.spawned().length, 0); assert.equal(eyrie.engine.ladders.some(entry => entry.id === 'planet-e12'), false);
  // 3.1: a retry starts the phase in silence.
  const skin = await level('queens-3-1-peau'); skin.engine.advanceQueensPhaseV188(); skin.engine.addQueensNoiseV188(100); tick(skin.engine, .2);
  skin.engine.failMission('marine-a-terre'); assert.equal(skin.engine.restartFromCheckpoint(), true);
  assert.equal(skin.engine.queensLevelV188.noise.level, 0); assert.equal(skin.engine.queensLevelV188.noise.alertClock, 0);
});

test('queens levels: other missions keep their behaviour; composition, offline shell, art slots, dev launcher, translations', async () => {
  for (const id of ['queens-a-mineurs', 'queens-l-falaise', 'queens-1-1-quai', 'queens-a-ombelle']) {
    const campaign = campaignOf(id), world = worldOf(campaign);
    const other = await fixture({ campaign, seed: 7, options: { world, missionLevel: buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS }) } });
    assert.equal(other.engine.queensLevelV188, null, id); assert.ok(other.engine.spawnedEnemiesV188.length > 0, `${id}: generic roster kept`);
  }
  const runtime = read('src/game-production-runtime.js');
  assert.match(runtime, /withTensionDirectorV188\(withQueensMissionLevelsV188\(withArbiterCampaignRuntimeV190\(/);
  assert.match(runtime, /withMissionObjectivePanelV188\(withStationMissionLevelsV188\(withTensionDirectorV188\(/);
  const sw = read('sw.js');
  for (const file of ['/src/queens-mission-levels-v188.js', '/src/queens-level-places-v188.js', '/src/queens-level-art-v188.js']) assert.ok(sw.includes(`'${file}'`), file);
  // Art: named placeholder slots only; no image was produced.
  assert.deepEqual(QUEENS_LEVEL_ART_FILES_PRESENT_V188, []);
  assert.equal(new Set(QUEENS_LEVEL_ART_SLOTS_V188.map(entry => entry.id)).size, QUEENS_LEVEL_ART_SLOTS_V188.length);
  const { ctx, stack } = (await level('queens-2-1-relais'));
  for (const slot of QUEENS_LEVEL_ART_SLOTS_V188) {
    assert.equal(slot.status, 'placeholder'); assert.ok(['documented', 'adapted', 'to-define'].includes(slot.fidelity));
    assert.equal(existsSync(new URL('..' + slot.path, import.meta.url)), false, `${slot.id}: no image committed`);
    assert.equal(drawQueensLevelSlotV188(ctx, slot.id, 100, 600, { time: 1, progress: .5 }), 'primitive');
  }
  assert.equal(stack.length, 0);
  assert.throws(() => drawQueensLevelSlotV188(ctx, 'queens-unknown', 0, 0));
  // Dev launcher: one entry per phase checkpoint of the six levels, in the existing files.
  const catalog = buildDevCatalogV188();
  for (const id of QUEENS_LEVEL_IDS_V188) for (const [index, phase] of QUEENS_LEVEL_PHASES_V188[id].entries()) {
    const entry = catalog.find(item => item.id === `checkpoint-${id}-${phase.id}`);
    assert.ok(entry, `dev entry ${id}:${phase.id}`); assert.deepEqual(entry.launch.phase, { system: 'queens', index, id: phase.id });
  }
  // Translations: every drawn French string has its reviewed English, as written in the level.
  useCatalogV185({ EN_CATALOG_V185, EN_PATTERNS_V185 }); setLanguageV185('en', { document: null, storage: null, persist: false });
  try {
    const pairs = [...Object.values(QUEENS_LEVEL_TEXT_V188), ...Object.values(QUEENS_LEVEL_UI_V188), ...Object.values(QUEENS_LEVEL_PHASES_V188).flat().map(phase => phase.label),
      ...Object.values(QUEENS_ZONE_LABELS_V188).flatMap(zones => Object.values(zones))];
    for (const pair of pairs) {
      const sample = (text) => fill(text, 2, 40);
      assert.equal(autoTranslateV185(sample(pair.fr)), sample(pair.en), pair.fr);
    }
    for (const phase of Object.values(QUEENS_LEVEL_PHASES_V188).flat()) assert.equal(autoTranslateV185(phase.label.fr.toUpperCase()), phase.label.en.toUpperCase(), `phase label: ${phase.label.fr}`);
  } finally { setLanguageV185('fr', { document: null, storage: null, persist: false }); }
  const pkg = JSON.parse(read('package.json'));
  assert.ok(Object.values(pkg.scripts).some(script => script.includes('scripts/verify-queens-levels-v188.mjs')), 'suite wired into package.json');
});
