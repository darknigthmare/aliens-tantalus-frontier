// V188 — campaign combat, lot A: the mission register drives combat (bible §0.3, §55.4, §56.4).
// 1. the tension director paces the written phases (colony C1-C4, station S1-S4, Act III convoy, Act IV hold)
//    and the register multipliers 0.5 / 0.8 / 1.2 are consumed as a rate;
// 2. register resource rule: scarce ammunition in Horror, plentiful with resupply in Action, shown to the player;
// 3. custom difficulty: 50-150 % bounds with a safe migration, alert frequency, "no false alarms".
// Fixtures: the production GameEngine in Node (scripts/engine-host-v188.mjs), real generated levels.
// Injections (declared in each test): tension phase/intensity written directly, enemies placed by the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS, WEAPONS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { migrateSave } from '../src/save.js';
import { fixture, tick } from './engine-host-v188.mjs';
import { MISSION_REGISTER_PROFILES_V188, REGISTER_RESOURCES_V188, registerAmmoFactorV188, registerResourceLineV188,
  resolveMissionRegisterV188 } from '../src/mission-register-v188.js';
import { AUTHORED_PACING_V188, authoredSpawnGateV188, authoredSpawnPaceV188, createAuthoredPacingV188, createTensionStateV188,
  pickFalseEchoSourceV188, TENSION_DIRECTOR_V188 } from '../src/tension-director-v188.js';
import { CUSTOM_DIFFICULTY_BOUNDS_V188, CUSTOM_DIFFICULTY_LEGACY_BOUNDS_V188, DEFAULT_CUSTOM_DIFFICULTY_V188, normalizeCustomDifficultyV188,
  customRewardMultiplierV188, buildCustomDifficultyV188 } from '../src/run-options-v188.js';
import { buildObjectivePanelV188 } from '../src/mission-objective-panel-v188.js';
import { COLONY_MAIN_MISSIONS_V188 } from '../src/colony-missions-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const campaign = id => CAMPAIGNS.find(entry => entry.id === id);

async function level(id, extra = {}) {
  const item = campaign(id); assert.ok(item, id);
  const world = WORLDS.find(entry => entry.id === item.worldId) || WORLDS[0];
  const options = { world, campaign: item, weapon: WEAPONS[0], equipment: [], crew: [], seed: 4242, ...extra };
  options.missionLevel = buildMissionLevelV52({ ...options, templateId: item.templateId || 'ship-interior-vertical', levelSeeds: LEVEL_SEEDS });
  const result = await fixture({ campaign: item, seed: 4242, options, keepEnemies: true });
  result.engine.player.invulnerable = 1e9;
  return result;
}

// —— 1. Director ——
test('pure gate: build allows, peak and relax defer, the hold cap lets one spawn through, calm never spawns', () => {
  for (const register of ['horror', 'tension', 'action']) {
    const tension = createTensionStateV188(register), pacing = createAuthoredPacingV188();
    assert.deepEqual(authoredSpawnGateV188(tension, pacing, 0), { allowed: true, reason: 'build' });
    tension.phase = 'peak';
    assert.equal(authoredSpawnGateV188(tension, pacing, 10).allowed, false);
    const cap = MISSION_REGISTER_PROFILES_V188[register].relaxSeconds + AUTHORED_PACING_V188.holdCapExtra;
    assert.equal(authoredSpawnGateV188(tension, pacing, 10 + cap - .1).allowed, false, 'still held just under the cap');
    assert.deepEqual(authoredSpawnGateV188(tension, pacing, 10 + cap), { allowed: true, reason: 'hold-cap' });
    assert.equal(authoredSpawnGateV188(tension, pacing, 10 + cap + 1).allowed, false, 'the cap restarts');
    tension.phase = 'relax';
    assert.equal(authoredSpawnGateV188(tension, pacing, 10 + cap + 2).reason, 'relax');
    tension.phase = 'build';
    assert.equal(authoredSpawnGateV188(tension, pacing, 99).allowed, true); assert.equal(pacing.heldSince, null);
    assert.equal(pacing.released, 1); assert.ok(pacing.deferred >= 3);
  }
  assert.deepEqual(authoredSpawnGateV188(createTensionStateV188('calm'), createAuthoredPacingV188(), 0), { allowed: false, reason: 'calm' });
  assert.equal(authoredSpawnGateV188(null, null, 0).allowed, true, 'no director, no gate');
});

test('the register multipliers of the bible are consumed as a rate, with the custom alert frequency', () => {
  assert.equal(authoredSpawnPaceV188('horror'), .5); assert.equal(authoredSpawnPaceV188('tension'), .8);
  assert.equal(authoredSpawnPaceV188('action'), 1.2); assert.equal(authoredSpawnPaceV188('calm'), 0);
  assert.ok(Math.abs(authoredSpawnPaceV188('action', 1.5) - 1.8) < 1e-9); assert.equal(authoredSpawnPaceV188('horror', .5), .25);
  assert.equal(authoredSpawnPaceV188('horror', .1), AUTHORED_PACING_V188.minPace, 'bounded');
  assert.equal(authoredSpawnPaceV188('tension', NaN), .8);
});

test('C1 (Action): a written phase spawns in build, is deferred in a peak, and its interval follows the register', async () => {
  const { engine, events } = await level('colony-c1');
  assert.equal(engine.missionRegisterV188, 'action'); assert.ok(engine.colonyLevelV188, 'dedicated C1 level');
  const runtime = engine.colonyLevelV188.runtime, plan = { key: 'test-plan', total: 3, maxAlive: 3, interval: 9, first: 0, side: 'east', y: engine.colonyLevelV188.places.floorY };
  engine.enemies = [];
  // Injection: the marine is placed on the street where the level's own placement rule has a free spot 940 px east.
  const deck = engine.colonyDeckV188(plan.y), p = engine.player;
  const spot = Array.from({ length: 80 }, (_, n) => deck.x0 + 60 + n * 50).find(x => x + 940 < deck.x1 && deck.supported(x) && deck.supported(x + 940) && !deck.closedBetween(x, x + 940));
  assert.ok(Number.isFinite(spot), 'a street stretch of 940 px without a closed door');
  Object.assign(p, { x: spot - p.w / 2, y: plan.y - p.h, grounded: true });
  // Injection: the tension phase is written directly; the plan is a test plan on the real street deck.
  engine.tensionV188.phase = 'peak'; engine.tensionV188.intensity = 90;
  engine.updateColonySpawnsV188(plan, .1);
  assert.equal(runtime.spawned, 0, 'no creature during a peak'); assert.equal(runtime.nextSpawnAt, runtime.phaseElapsed + 2, 'retried 2 s later');
  assert.ok(events.some(event => event.type === 'tension-spawn-held-v188' && event.phase === 'peak'));
  engine.tensionV188.phase = 'build'; engine.tensionV188.intensity = 0; runtime.nextSpawnAt = runtime.phaseElapsed;
  engine.updateColonySpawnsV188(plan, .1);
  assert.equal(runtime.spawned, 1, 'spawns in build');
  assert.ok(Math.abs(runtime.nextSpawnAt - runtime.phaseElapsed - 9 / 1.2) < 1e-9, 'Action: the 9 s interval becomes 7.5 s');
  const spawned = engine.enemies.at(-1), marine = engine.player.x + engine.player.w / 2;
  assert.ok(Math.abs(spawned.x + spawned.w / 2 - marine) >= 900 - 1, 'the 900 px safe zone of the level is kept');
  assert.equal(spawned.colonyGraceV188, 4, 'the 4 s grace of the level is kept');
  // A scripted plan (the authored peak of the weld) ignores the director and keeps its interval.
  engine.tensionV188.phase = 'peak'; runtime.nextSpawnAt = runtime.phaseElapsed;
  engine.updateColonySpawnsV188({ ...plan, scripted: true }, .1);
  assert.equal(runtime.spawned, 2); assert.ok(Math.abs(runtime.nextSpawnAt - runtime.phaseElapsed - 9) < 1e-9);
  engine.stop();
});

test('the written peaks and ambushes of C1/C2 and S1/S2/S4 are marked scripted; the other plans are paced', () => {
  const colony = read('src/colony-mission-levels-v188.js'), station = read('src/station-mission-levels-v188.js');
  for (const key of ['weld-b-peak', 'ducts-ambush', 'nest-wake']) assert.match(colony, new RegExp(`key: '${key}'[^}]*scripted: true`), key);
  for (const key of ['salvagers', "wake'", 'nest-wake']) assert.match(station, new RegExp(`key: '${key.replace("'", "'")}[^}]*scripted: true`), key);
  for (const key of ['contain', 'evacuate', 'weld-a', 'surge']) assert.doesNotMatch(colony, new RegExp(`key: '${key}'[^}]*scripted`), key);
  for (const key of ['ring-stalker', 'control', 'sectors', 'routing', 'confined', 'pursuit', 'pressure', 'hold']) assert.doesNotMatch(station, new RegExp(`key: '${key}'[^}]*scripted`), key);
  // Both levels ask the director before a creature appears, and keep their own safe zone and checkpoints.
  for (const source of [colony, station]) {
    assert.match(source, /authoredSpawnAllowedV188\?\.\(plan\.scripted === true\) === false/);
    assert.match(source, /authoredSpawnIntervalV188\?\.\(plan\.interval, plan\.scripted === true\) \?\? plan\.interval/);
  }
});

test('S1 (Horror): the stalker interval doubles and a relax defers the next creature', async () => {
  const { engine } = await level('station-s1');
  assert.equal(engine.missionRegisterV188, 'horror'); assert.ok(engine.stationLevelV188, 'dedicated S1 level');
  const level1 = engine.stationLevelV188, runtime = level1.runtime, plan = { key: 'test', total: 2, maxAlive: 2, interval: 25, first: 0, side: 'east', y: level1.places.decks.low };
  // Injection: the marine is put on the plan's deck so the level's own placement rule can answer.
  const deck = engine.platforms.filter(entry => Math.abs(entry.y - plan.y) < 2 && entry.kind !== 'lift').sort((a, b) => b.w - a.w)[0];
  Object.assign(engine.player, { x: deck.x + 60, y: deck.y - engine.player.h, grounded: true });
  engine.enemies = []; engine.tensionV188.phase = 'relax'; engine.tensionV188.relaxRemaining = 30;
  engine.updateStationSpawnsV188(plan);
  assert.equal(runtime.spawned, 0, 'guaranteed calm: no creature during the relax');
  engine.tensionV188.phase = 'build'; runtime.nextSpawnAt = runtime.phaseElapsed;
  engine.updateStationSpawnsV188(plan);
  if (runtime.spawned === 1) assert.ok(Math.abs(runtime.nextSpawnAt - runtime.phaseElapsed - 50) < 1e-9, 'Horror: 25 s becomes 50 s');
  else assert.equal(runtime.nextSpawnAt, runtime.phaseElapsed + 1, 'no free spot on this deck: the level retries by its own rule');
  engine.stop();
});

test('Act III convoy and Act IV hold: the road waves and the hold waves follow the director', async () => {
  const { engine } = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'action' } });
  // Injection: the chapter states are minimal stand-ins; the inner chapter spawners are stubbed on the prototype chain
  // just under the director, so only the director's own decision is measured.
  let proto = Object.getPrototypeOf(engine);
  while (proto && !Object.hasOwn(proto.constructor, 'tensionDirectorRuntimeV188')) proto = Object.getPrototypeOf(proto);
  const inner = Object.getPrototypeOf(proto), apc = inner.spawnApcConvoyWaveV121, cocoon = inner.spawnBlackCocoonWaveV121;
  let calls = 0; inner.spawnApcConvoyWaveV121 = () => { calls++; return 2; }; inner.spawnBlackCocoonWaveV121 = () => { calls++; return 2; };
  try {
    engine.apcConvoyV121 = { elapsed: 40, nextWaveAt: 49 };
    assert.equal(engine.spawnApcConvoyWaveV121(), 2); assert.equal(calls, 1);
    assert.ok(Math.abs(engine.apcConvoyV121.nextWaveAt - (40 + 9 / 1.2)) < 1e-9, 'Action: a road wave every 7.5 s instead of 9 s');
    engine.tensionV188.phase = 'peak';
    assert.equal(engine.spawnApcConvoyWaveV121(), 0); assert.equal(calls, 1, 'no wave during a peak');
    assert.equal(engine.apcConvoyV121.nextWaveAt, 42, 'retried 2 s later');
    engine.missionRegisterV188 = 'horror'; engine.tensionV188 = createTensionStateV188('horror'); engine.authoredPacingV188 = createAuthoredPacingV188();
    engine.blackCocoonV121 = { extractionElapsed: 24, nextWaveAt: 48, wavesSpawned: 1 };
    assert.equal(engine.spawnBlackCocoonWaveV121(), 2);
    assert.equal(engine.blackCocoonV121.nextWaveAt, 72, 'Horror: the next hold wave after 48 s instead of 24 s');
    engine.tensionV188.phase = 'relax'; engine.blackCocoonV121 = { extractionElapsed: 50, nextWaveAt: 96, wavesSpawned: 2 };
    assert.equal(engine.spawnBlackCocoonWaveV121(), 0);
    assert.deepEqual(engine.blackCocoonV121, { extractionElapsed: 50, nextWaveAt: 52, wavesSpawned: 1 }, 'the deferred wave is given back to the chapter counter');
  } finally { inner.spawnApcConvoyWaveV121 = apc; inner.spawnBlackCocoonWaveV121 = cocoon; }
  engine.stop();
});

test('generic horde: the cooldown between two waves follows the pace once; the first warning keeps its 45 s rule', async () => {
  const { engine } = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'horror' } });
  const original = engine.hordeDirectorV132;
  engine.hordeDirectorV132 = { phase: 'cooldown', wave: 1, elapsed: 100, nextWave: 154, firstWarningAt: 45 };
  engine.paceHordeCooldownV188();
  assert.equal(engine.hordeDirectorV132.nextWave, 208, 'Horror: 54 s becomes 108 s');
  engine.paceHordeCooldownV188(); assert.equal(engine.hordeDirectorV132.nextWave, 208, 'once per wave');
  assert.equal(engine.captureResumeState().tensionPacingV188.hordeWave, 1, 'the paced wave is saved with the mission');
  engine.hordeDirectorV132 = { phase: 'waiting', wave: 0, elapsed: 0, nextWave: 45, firstWarningAt: 45 };
  engine.paceHordeCooldownV188(); assert.equal(engine.hordeDirectorV132.nextWave, 45, 'never before 45 s');
  engine.hordeDirectorV132 = original; engine.stop();
});

test('a hull hit on the ridden vehicle raises the tension at half weight', async () => {
  const { engine } = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'action' } });
  engine.vehicle = { ...(engine.vehicle || {}), active: true, destroyed: false, hull: 100, maxHull: 100 }; engine.player.inVehicle = true;
  engine.pendingDamageV188 = 0; engine.damageVehicle(20, 'enemy');
  assert.equal(engine.vehicle.hull, 80); assert.equal(engine.pendingDamageV188, 20 * AUTHORED_PACING_V188.vehicleDamageWeight);
  engine.player.inVehicle = false; engine.pendingDamageV188 = 0; engine.damageVehicle(20, 'enemy');
  assert.equal(engine.pendingDamageV188, 0, 'an empty vehicle does not raise the marine’s tension');
  engine.stop();
});

test('registers of the story missions: every dedicated level and chapter resolves to a register of the bible', () => {
  const expected = { 'special-narrative-qz17': 'horror', 'special-archive-relay': 'tension', 'special-apc-convoy': 'action', 'special-c12-horde': 'tension',
    'special-black-cocoon': 'horror', 'colony-c1': 'action', 'colony-c2': 'tension', 'colony-c3': 'horror', 'colony-c4': 'tension',
    'station-s1': 'horror', 'station-s2': 'tension', 'station-s3': 'horror', 'station-s4': 'action' };
  for (const [id, register] of Object.entries(expected)) assert.equal(resolveMissionRegisterV188(campaign(id)), register, id);
  assert.ok(COLONY_MAIN_MISSIONS_V188.length >= 4);
});

// —— False echoes tied to a real source (§56.4) ——
test('a false echo is carried by a real vent, door or machine in the 300-600 px band, else placed towards the nearest one', () => {
  const origin = { x: 1000, y: 500 }, random = () => .5;
  const sources = [{ id: 'vent-a', source: 'ventilation', x: 1400, y: 500 }, { id: 'door-far', source: 'porte', x: 2400, y: 500 }, { id: 'bad', source: 'plante', x: 1350, y: 500 }];
  const inBand = pickFalseEchoSourceV188({ origin, sources, random });
  assert.deepEqual({ id: inBand.id, source: inBand.source, x: inBand.x, anchored: inBand.anchored }, { id: 'vent-a', source: 'ventilation', x: 1400, anchored: true });
  const towards = pickFalseEchoSourceV188({ origin, sources: [sources[1]], random });
  assert.equal(towards.anchored, false); assert.equal(towards.source, 'porte'); assert.equal(towards.x, 1000 + 450, 'placed in the band, in the door’s direction');
  assert.equal(pickFalseEchoSourceV188({ origin, sources: [], random }), null, 'no real source: the caller keeps the free placement');
  // origin-13: a radius 30 % shorter keeps only the sources within 300-510 px.
  const narrow = pickFalseEchoSourceV188({ origin, sources: [{ id: 'm', source: 'machine', x: 1550, y: 500 }], random, radiusScale: .7 });
  assert.equal(narrow.anchored, false); assert.ok(narrow.distance <= 300 + 300 * .7);
  assert.deepEqual([...TENSION_DIRECTOR_V188.falseEchoSources], ['ventilation', 'porte', 'machine']);
});

test('production engine: the echo of a horror mission names a real object of the level', async () => {
  const { engine, events } = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'horror' } });
  const real = engine.falseEchoSourcesV188();
  assert.ok(real.length > 0, 'the generated ship has vents, doors or lifts');
  engine.nextFalseEchoAtV188 = engine.mission.elapsed + .05; engine.lastRealContactAtV188 = -100;
  tick(engine, .2);
  const echo = engine.falseEchoV188; assert.ok(echo, 'false echo scheduled');
  const source = real.find(entry => entry.id === echo.sourceId);
  assert.ok(source, 'the echo carries the id of a real object'); assert.equal(echo.source, source.source);
  if (echo.anchored) { assert.equal(echo.x, source.x); assert.equal(echo.y, source.y); }
  else assert.equal(Math.sign(echo.x - (engine.player.x + engine.player.w / 2)) || 1, Math.sign(source.x - (engine.player.x + engine.player.w / 2)) || 1);
  assert.ok(events.some(event => event.type === 'false-echo-v188' && event.sourceId === echo.sourceId));
  engine.stop();
});

// —— 2. Resources ——
test('register resource rule: Horror −30 % (−15 % in Story), Action +20 % with resupply, custom setting multiplied', () => {
  assert.deepEqual({ ...REGISTER_RESOURCES_V188.horror }, { ammoFound: .7, ammoFoundStory: .85, resupplyMagazines: 0, level: 'scarce' });
  assert.equal(registerAmmoFactorV188('horror'), .7); assert.equal(registerAmmoFactorV188('horror', { difficultyId: 'story' }), .85);
  assert.equal(registerAmmoFactorV188('horror', { difficultyId: 'nightmare' }), .7);
  assert.equal(registerAmmoFactorV188('action'), 1.2); assert.equal(registerAmmoFactorV188('tension'), 1); assert.equal(registerAmmoFactorV188('calm'), 1);
  assert.equal(registerAmmoFactorV188('horror', { difficultyId: 'custom', customAmmoFound: 1.5 }), 1.05);
  assert.equal(registerAmmoFactorV188('bogus'), 1, 'unknown register: tension');
  assert.equal(registerResourceLineV188('horror'), 'Munitions : rares (−30 % trouvées)');
  assert.equal(registerResourceLineV188('action'), 'Munitions : abondantes (+20 % trouvées) · ravitaillement à chaque checkpoint');
  assert.equal(registerResourceLineV188('tension'), 'Munitions : normales');
  assert.equal(registerResourceLineV188('horror', { language: 'en' }), 'Ammunition: scarce (−30% found)');
  assert.equal(registerResourceLineV188('action', { language: 'en' }), 'Ammunition: plentiful (+20% found) · resupply at each checkpoint');
});

test('the objective panel shows the resource rule under the register (pause and M)', () => {
  const model = buildObjectivePanelV188({ register: 'horror', resources: registerResourceLineV188('horror') });
  assert.match(model.footer, /Horreur/); assert.equal(model.resources, 'Munitions : rares (−30 % trouvées)');
  assert.equal(buildObjectivePanelV188({ register: 'tension' }).resources, '');
});

test('production engine, Horror: crates and enemy drops give 30 % less, the loadout is untouched, the rule is announced', async () => {
  const reference = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'tension' } });
  const { engine, events } = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'horror' } });
  assert.equal(engine.player.ammo, reference.engine.player.ammo, 'same magazine at insertion');
  assert.equal(engine.player.ammoReserve, reference.engine.player.ammoReserve, 'same reserve at insertion: never a hidden penalty');
  reference.engine.stop();
  assert.equal(engine.resourceFactorV188, .7);
  assert.ok(events.some(event => event.type === 'register-resources-v188' && event.factor === .7), 'announced at insertion');
  assert.equal(engine.objectivePanelModelV188().resources, 'Munitions : rares (−30 % trouvées)');
  const crate = { id: 'c', type: 'ammo', amount: 30, used: false }, before = engine.player.ammoReserve;
  engine.collectSupply(engine.player, crate);
  assert.equal(crate.amount, 21); assert.equal(engine.player.ammoReserve, before + 21);
  engine.collectSupply(engine.player, crate); assert.equal(crate.amount, 21, 'a crate is scaled once');
  const medkit = { id: 'm', type: 'medkit', amount: 1, used: false }; engine.collectSupply(engine.player, medkit); assert.equal(medkit.amount, 1, 'only ammunition');
  const enemy = { id: 'drop', x: 900, y: 500, w: 40, h: 60, alive: true, health: 1, reward: 10, isBoss: false };
  engine.random = () => 0; engine.enemies = [enemy]; engine.defeatEnemy(enemy);
  assert.equal(engine.drops.find(drop => drop.id === 'ammo-drop').amount, 6, '8 × 0.7 rounded');
  assert.deepEqual({ crates: engine.resourceStatsV188.scaledCrates, drops: engine.resourceStatsV188.scaledDrops }, { crates: 1, drops: 1 });
  engine.stop();
});

test('production engine, Action: +20 % found and one magazine at each new checkpoint after the insertion, once per checkpoint', async () => {
  const { engine, events } = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'action' } });
  const p = engine.player, start = p.ammoReserve;
  engine.setCheckpoint('insertion-test', p.x, p.y);
  assert.equal(p.ammoReserve, start, 'no resupply at the insertion (mission time under 1 s)');
  tick(engine, 1.2);
  engine.setCheckpoint('phase-2', p.x, p.y);
  assert.equal(p.ammoReserve, start + p.magazineSize, 'one magazine');
  assert.ok(events.some(event => event.type === 'register-resupply-v188' && event.checkpoint === 'phase-2' && event.rounds === p.magazineSize));
  engine.setCheckpoint('phase-2', p.x, p.y); assert.equal(p.ammoReserve, start + p.magazineSize, 'a checkpoint resupplies once');
  assert.deepEqual(engine.captureResumeState().registerResupplyV188, ['phase-2'], 'saved with the mission');
  const crate = { id: 'c', type: 'ammo', amount: 30, used: false }; engine.collectSupply(p, crate); assert.equal(crate.amount, 36);
  engine.stop();
  const tension = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'tension' } });
  tick(tension.engine, 1.2); const reserve = tension.engine.player.ammoReserve;
  tension.engine.setCheckpoint('phase-2', tension.engine.player.x, tension.engine.player.y);
  assert.equal(tension.engine.player.ammoReserve, reserve, 'Tension: no resupply'); assert.equal(tension.engine.objectivePanelModelV188().resources, 'Munitions : normales');
  tension.engine.stop();
});

// —— 3. Custom difficulty ——
test('bounds are 50-150 % (speed 80-125 %); stored values are migrated safely', () => {
  for (const [key, [low, high]] of Object.entries(CUSTOM_DIFFICULTY_BOUNDS_V188)) {
    assert.deepEqual([low, high], key === 'enemySpeed' ? [.8, 1.25] : [.5, 1.5], key);
    assert.ok(CUSTOM_DIFFICULTY_LEGACY_BOUNDS_V188[key][0] <= low && CUSTOM_DIFFICULTY_LEGACY_BOUNDS_V188[key][1] >= high);
  }
  // A value a former version accepted (up to 200 %) keeps its direction: nearest bound.
  assert.equal(normalizeCustomDifficultyV188({ enemyHealth: 2 }).enemyHealth, 1.5);
  assert.equal(normalizeCustomDifficultyV188({ ammoFound: 1.75 }).ammoFound, 1.5);
  assert.equal(normalizeCustomDifficultyV188({ alertFrequency: .5 }).alertFrequency, .5);
  // Never valid, non-numeric or wrong type: standard.
  for (const bad of [9, -1, 0, .2, 'x', null, undefined, NaN, Infinity, true, '', {}, []]) assert.equal(normalizeCustomDifficultyV188({ enemyDamage: bad }).enemyDamage, 1, String(bad));
  assert.equal(normalizeCustomDifficultyV188({ enemySpeed: 2 }).enemySpeed, 1, 'speed never accepted 200 %');
  assert.deepEqual(normalizeCustomDifficultyV188(null), DEFAULT_CUSTOM_DIFFICULTY_V188);
  const migrated = migrateSave({ schema: 52, settings: { difficulty: 'custom', customDifficultyV188: { enemyHealth: 2, spawnMultiplier: 1.8, ammoFound: .5, alertFrequency: 7, noFalseAlarms: true } } }).settings.customDifficultyV188;
  assert.deepEqual(migrated, { enemyHealth: 1.5, enemyDamage: 1, enemySpeed: 1, spawnMultiplier: 1.5, ammoFound: .5, alertFrequency: 1, noFalseAlarms: true });
  assert.equal(migrateSave({ schema: 52 }).settings.customDifficultyV188.noFalseAlarms, false, 'older saves: false echoes stay on');
  assert.equal(migrateSave({ schema: 52, settings: { customDifficultyV188: { noFalseAlarms: 'yes' } } }).settings.customDifficultyV188.noFalseAlarms, false);
});

test('the reward follows the challenge and ignores the accessibility switch', () => {
  assert.equal(customRewardMultiplierV188({ noFalseAlarms: true }), 1);
  assert.equal(customRewardMultiplierV188({ enemyHealth: 1.5, noFalseAlarms: true }), customRewardMultiplierV188({ enemyHealth: 1.5 }));
  assert.ok(customRewardMultiplierV188({ alertFrequency: 1.5 }) > 1); assert.ok(customRewardMultiplierV188({ ammoFound: 1.5 }) < 1);
  assert.equal(buildCustomDifficultyV188({ noFalseAlarms: true }).noFalseAlarms, true);
});

test('production engine: "no false alarms" switches the echoes off; alert frequency reaches echoes, hordes and written phases', async () => {
  const quiet = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'horror' }, options: { difficulty: 'custom', customDifficultyV188: { noFalseAlarms: true } } });
  assert.equal(quiet.engine.falseEchoesDisabledV188, true);
  quiet.engine.nextFalseEchoAtV188 = quiet.engine.mission.elapsed + .05; quiet.engine.lastRealContactAtV188 = -100;
  tick(quiet.engine, 1);
  assert.equal(quiet.engine.falseEchoV188, null); assert.equal(quiet.events.some(event => event.type === 'false-echo-v188'), false);
  quiet.engine.stop();
  const standard = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'horror' }, options: { difficulty: 'custom', customDifficultyV188: { noFalseAlarms: false } } });
  assert.equal(standard.engine.falseEchoesDisabledV188, false); standard.engine.stop();
  const frequent = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'tension' }, options: { difficulty: 'custom', customDifficultyV188: { alertFrequency: 1.5 } } });
  const engine = frequent.engine;
  assert.equal(engine.alertFrequencyV188, 1.5); assert.ok(Math.abs(engine.authoredSpawnPaceV188() - 1.2) < 1e-9, '0.8 × 1.5');
  assert.ok(Math.abs(engine.authoredSpawnIntervalV188(12) - 10) < 1e-9, 'a 12 s written interval becomes 10 s');
  assert.equal(engine.authoredSpawnIntervalV188(12, true), 12, 'scripted plans keep theirs');
  const original = engine.hordeDirectorV132; engine.hordeDirectorV132 = { phase: 'cooldown', wave: 2, elapsed: 0, nextWave: 54 };
  engine.paceHordeCooldownV188(); assert.ok(Math.abs(engine.hordeDirectorV132.nextWave - 45) < 1e-9, 'a 54 s horde cooldown becomes 45 s');
  engine.hordeDirectorV132 = original; engine.stop();
});

test('settings: the sliders stop at 150 %, the switch exists and is saved through the same normaliser', () => {
  const html = read('index.html'), app = read('src/app.js');
  for (const key of ['enemyHealth', 'enemyDamage', 'spawnMultiplier', 'ammoFound', 'alertFrequency'])
    assert.match(html, new RegExp(`id="setting-custom-${key}-v188" type="range" min="0\\.5" max="1\\.5"`), key);
  assert.match(html, /id="setting-custom-enemySpeed-v188" type="range" min="0\.8" max="1\.25"/);
  assert.match(html, /id="setting-custom-noFalseAlarms-v188" type="checkbox"> Sans fausses alertes du détecteur/);
  assert.match(app, /normalizeCustomDifficultyV188\(\{ \.\.\.saveSystem\.data\.settings\.customDifficultyV188, noFalseAlarms: event\.target\.checked === true \}\)/);
  assert.match(app, /byId\('setting-custom-noFalseAlarms-v188'\)\.checked = saveSystem\.data\.settings\.customDifficultyV188\?\.noFalseAlarms === true/);
});
