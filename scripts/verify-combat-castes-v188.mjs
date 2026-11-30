// V188 — campaign combat, lot B item 4: caste behaviours for the Warrior and the Spitter (Q50 default), the Carrier
// that carries and releases facehuggers, a consumer for the registry's `packBehavior`, ceiling drones in Act I.
// Fixtures: the production GameEngine in Node (scripts/engine-host-v188.mjs) on the generated ship level; a real
// spawned enemy actor is re-profiled and placed by the test (declared injection, as verify-caste-behaviors-v188.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, ENEMIES, WORLDS, WEAPONS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { ENEMY_BEHAVIOR_PROFILES_V119, resolveEnemyBehaviorV119 } from '../src/enemy-behavior-registry-v119.js';
import { CASTE_BEHAVIORS_V188, CEILING_STORY_CHAPTERS_V188, PACK_BEHAVIORS_V188, casteBehaviorIdV188, isCarrierCasteV188,
  spitterRangesV188, carrierReleaseVerdictV188, isBoilerCasteV188, isPraetorianCasteV188 } from '../src/caste-behaviors-v188.js';
import { fixture, tick } from './engine-host-v188.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const catalog = id => ENEMIES.find(entry => entry.id === id);

import { isEnemyBatchCombatV66 } from '../src/enemy-batch-combat-v66.js';
const WARRIOR = 'enemy-005-warrior', SPITTER = 'enemy-010-spitter', REEF_SPITTER = 'enemy-028-reef-spitter', CARRIER = 'enemy-012-carrier', DRONE = 'enemy-004-drone-big-chap';
/** The street of the generated colony template, the marine at its west end, and real catalogue creatures created by
 * the engine's own `createEnemy` (profile, behaviour, body) and placed on the street by the test. */
async function arena(catalogIds, offsets, extra = {}) {
  const options = { world: WORLDS[0], campaign: CAMPAIGNS[0], weapon: WEAPONS[0], seed: 1321 };
  const missionLevel = buildMissionLevelV52({ ...options, templateId: 'colony-multiroute', levelSeeds: LEVEL_SEEDS });
  const { engine, events } = await fixture({ options: { missionLevel } });
  // Injection: the street of the level is made of short contiguous slabs (a caste step stays on its slab); one slab
  // spanning the same street line is added so a surge or a retreat can be measured over its whole length.
  const p = engine.player, lines = new Map();
  for (const entry of engine.platforms.filter(entry => !entry.lift && entry.w > 0)) {
    const line = lines.get(entry.y) || { y: entry.y, x0: Infinity, x1: -Infinity }; line.x0 = Math.min(line.x0, entry.x); line.x1 = Math.max(line.x1, entry.x + entry.w); lines.set(entry.y, line);
  }
  const street = [...lines.values()].sort((a, b) => (b.x1 - b.x0) - (a.x1 - a.x0))[0];
  assert.ok(street && street.x1 - street.x0 >= 1600, 'a real street line of at least 1600 px');
  const floor = { id: 'caste-test-street', x: street.x0 + 200, y: street.y, w: 1400, h: 24 };
  engine.platforms.push(floor); engine.walls = []; engine.doors = []; engine.covers = [];
  Object.assign(p, { x: floor.x + 4, y: floor.y - p.h, grounded: true, facing: 1, alive: true, invulnerable: 99 });
  const enemies = catalogIds.map((id, index) => {
    const source = catalog(id); assert.ok(source, id);
    const enemy = engine.createEnemy(source, 800 + index, p.x + offsets[index], floor.y, { boss: false, keyCarrier: false });
    return Object.assign(enemy, { alert: true, revealed: 30, grounded: true, facing: -1 });
  });
  engine.enemies = enemies;
  // Injection: the 4 s insertion grace is ended (it holds every enemy still); one test below keeps it on purpose.
  if (!extra.keepGrace) engine.insertionGraceV188 = null;
  return { engine, events, enemies, p, floor };
}

test('admissibility first: warrior by its registry pack rule, spitter only if it really spits, carrier by identity', () => {
  const warrior = ENEMY_BEHAVIOR_PROFILES_V119.warrior, acid = ENEMY_BEHAVIOR_PROFILES_V119.acid;
  assert.equal(casteBehaviorIdV188({ behaviorProfileV119: warrior }), 'warrior');
  assert.equal(casteBehaviorIdV188({ behaviorProfileV119: { ...warrior, packBehavior: 'independent' } }), null, 'no pack rule, no pack behaviour');
  assert.equal(casteBehaviorIdV188({ behaviorProfileV119: warrior, isBoss: true }), null);
  assert.equal(casteBehaviorIdV188({ behaviorProfileV119: warrior, hordeV132: true }), null);
  assert.equal(casteBehaviorIdV188({ behaviorProfileV119: acid, behavior: 'spitter' }), 'spitter');
  assert.match(read('src/caste-behaviors-v188.js'), /enemy\.behavior === 'spitter' && !isEnemyBatchCombatV66\(enemy\)/, 'a specialised contract is checked before the common rule');
  assert.equal(casteBehaviorIdV188({ behaviorProfileV119: acid, behavior: 'hunter' }), null, 'an acid profile that does not spit in this runtime keeps its base AI');
  const carrier = resolveEnemyBehaviorV119(catalog('enemy-012-carrier'));
  assert.equal(carrier.id, 'guardian', 'the registry mapping is unchanged (Xeno Trials reads it)'); assert.equal(carrier.biologicalBase || 'Carrier', 'Carrier');
  assert.equal(isCarrierCasteV188({ behaviorProfileV119: carrier }), true); assert.equal(casteBehaviorIdV188({ behaviorProfileV119: carrier }), 'carrier');
  const praetorian = resolveEnemyBehaviorV119(catalog('enemy-007-praetorian'));
  assert.equal(praetorian.id, 'guardian'); assert.equal(isCarrierCasteV188({ behaviorProfileV119: praetorian }), false, 'a Praetorian is a guardian, not a carrier');
  assert.equal(casteBehaviorIdV188({ behaviorProfileV119: praetorian }), 'praetorian', 'lot D: the Praetorian has its own caste behaviour');
  assert.equal(casteBehaviorIdV188({ behaviorProfileV119: carrier, isBoss: true }), null);
  // The exact catalogue profiles the campaign spawns.
  assert.equal(resolveEnemyBehaviorV119(catalog('enemy-005-warrior')).packBehavior, 'pressure-coordination');
  assert.equal(resolveEnemyBehaviorV119(catalog('enemy-010-spitter')).id, 'acid');
});

test('packBehavior is not a dead field: every value of the registry has a declared consumer or a declared absence', () => {
  const values = new Set(Object.values(ENEMY_BEHAVIOR_PROFILES_V119).map(profile => profile.packBehavior));
  for (const value of values) assert.ok(Object.hasOwn(PACK_BEHAVIORS_V188, value), `packBehavior "${value}" has no entry in PACK_BEHAVIORS_V188`);
  assert.deepEqual(Object.keys(PACK_BEHAVIORS_V188).sort(), [...values].sort(), 'no stale entry');
  assert.equal(PACK_BEHAVIORS_V188['pressure-coordination'].consumer, 'warrior-surge');
  const source = read('src/caste-behaviors-v188.js');
  assert.match(source, /PACK_BEHAVIORS_V188\[profile\.packBehavior\]\?\.consumer === 'warrior-surge'/, 'the campaign runtime reads the field');
  assert.equal(PACK_BEHAVIORS_V188.independent.consumer, null);
});

test('every new caste has its abilities and its franchise references in the module, without a 1:1 claim', () => {
  const source = read('src/caste-behaviors-v188.js');
  assert.match(source, /warrior \| Aliens \(1986\)/); assert.match(source, /spitter \| Aliens: Colonial Marines \(2013\), Aliens: Fireteam Elite \(2021\)/);
  assert.match(source, /carrier \| Aliens versus Predator: Extinction \(2003\)/);
  assert.match(source, /no 1:1 claim; documented \/ adapted \/ to define/); assert.match(source, /\[PROPOSÉ\]/);
  assert.doesNotMatch(source.replace(/no 1:1 claim/g, ''), /1:1/);
});

test('production engine: a warrior that is hit calls its pack; the mates surge, a lone warrior does not', async () => {
  const { engine, events, enemies } = await arena([WARRIOR, WARRIOR, WARRIOR], [420, 560, 700]);
  const [caller, mate, other] = enemies;
  tick(engine, .1);
  assert.equal(engine.casteStatsV188?.warrior || 0, 0, 'nothing before a strike or a hit');
  const before = mate.x; caller.hurtClock = .4; // injection: the hit clock the weapon runtime sets
  tick(engine, 1 / 60);
  assert.equal(mate.casteV188.mode, 'surge'); assert.equal(other.casteV188.mode, 'surge');
  assert.equal(caller.casteV188?.mode === 'surge', false, 'the one that is hit calls, it does not surge itself');
  assert.equal(engine.casteStatsV188.warrior, 2);
  assert.ok(events.some(event => event.type === 'caste-pack-surge-v188' && event.callerId === caller.id && event.reason === 'hit' && event.called === 2));
  // Measured on the same scene: the surge covers more ground than the base step.
  const reference = await arena([WARRIOR], [560]);
  const lone = reference.enemies[0], loneBefore = lone.x; tick(reference.engine, .5);
  tick(engine, .5 - 1 / 60);
  const surged = Math.abs(mate.x - before), base = Math.abs(lone.x - loneBefore);
  assert.ok(base > 0, 'the base AI closes in'); assert.ok(surged > base * 1.15, `surge ${surged.toFixed(1)} px vs base ${base.toFixed(1)} px`);
  assert.equal(reference.engine.casteStatsV188?.warrior || 0, 0, 'a lone warrior has no pack');
  reference.engine.stop();
  tick(engine, .6); assert.equal(mate.casteV188.mode, 'idle', 'the surge lasts 0.8 s');
  caller.hurtClock = 0; tick(engine, 1 / 60); caller.hurtClock = .4; tick(engine, 1 / 60);
  assert.equal(mate.casteV188.mode, 'idle', 'no second surge inside the 4 s cooldown');
  engine.stop();
});

test('production engine: the insertion grace under the layer holds a surging warrior still', async () => {
  const { engine, enemies } = await arena([WARRIOR, WARRIOR], [420, 560], { keepGrace: true });
  assert.equal(engine.insertionGraceActiveV188(), true);
  tick(engine, 1 / 60); // the creature scale settles the body box on the first frame
  const before = enemies[1].x; enemies[0].hurtClock = .4; tick(engine, .5);
  assert.equal(enemies[1].casteV188.mode, 'surge', 'the pack is called');
  assert.equal(enemies[1].x, before, 'but no enemy closes the distance during the 4 s grace');
  engine.stop();
});

test('production engine: the pack is local — another floor or more than 520 px away does not answer', async () => {
  const { engine, enemies, floor } = await arena([WARRIOR, WARRIOR, WARRIOR], [300, 300 + CASTE_BEHAVIORS_V188.warrior.packRadius + 80, 380]);
  const [caller, far, upstairs] = enemies;
  upstairs.y = floor.y - upstairs.h - 200; upstairs.grounded = false; // injection: another level of the ship
  assert.deepEqual(engine.warriorPackV188(caller), []);
  caller.hurtClock = .4; tick(engine, 1 / 60);
  assert.notEqual(far.casteV188?.mode, 'surge'); assert.notEqual(upstairs.casteV188?.mode, 'surge');
  engine.stop();
});

test('production engine: a spitter holds its line at range and backs off when the marine closes in', async () => {
  const ranges = spitterRangesV188({ behaviorProfileV119: ENEMY_BEHAVIOR_PROFILES_V119.acid });
  assert.deepEqual(ranges, { preferred: 290, minimum: 150 }, 'registry preferred range, this layer’s floor for the minimum');
  // The exact Spitter keeps its own specialised contract (180-480 px): this layer leaves it alone.
  const exact = await arena([SPITTER], [90]);
  assert.equal(isEnemyBatchCombatV66(exact.enemies[0]), true); assert.equal(casteBehaviorIdV188(exact.enemies[0]), null);
  tick(exact.engine, .5); assert.equal(exact.enemies[0].casteV188, undefined);
  exact.engine.stop();
  // A spitting caste without a contract (Reef Spitter): it spits in this runtime and gets the layer's discipline.
  const hold = await arena([REEF_SPITTER], [260]);
  assert.equal(hold.enemies[0].behavior, 'spitter'); assert.equal(isEnemyBatchCombatV66(hold.enemies[0]), false);
  assert.equal(casteBehaviorIdV188(hold.enemies[0]), 'spitter');
  hold.enemies[0].rangedClock = 99; // injection: no spit during the measure
  tick(hold.engine, 1 / 60); const start = hold.enemies[0].x; tick(hold.engine, 1.5);
  assert.equal(hold.enemies[0].x, start, 'inside 150-290 px it does not close in');
  assert.equal(hold.enemies[0].casteV188.holding, true);
  hold.engine.stop();
  // Reference, same scene, the layer's rule switched off (the caste id is not resolved): the base AI walks in.
  const reference = await arena([REEF_SPITTER], [260]);
  reference.enemies[0].rangedClock = 99; reference.enemies[0].hordeV132 = true; // injection: horde actors are never driven by this layer
  tick(reference.engine, 1 / 60); const referenceStart = reference.enemies[0].x; tick(reference.engine, 1.5);
  assert.ok(reference.enemies[0].x < referenceStart - 60, `without the rule it closes in (${(referenceStart - reference.enemies[0].x).toFixed(0)} px)`);
  reference.engine.stop();
  const close = await arena([REEF_SPITTER], [90]);
  const spitter = close.enemies[0]; spitter.rangedClock = 99;
  tick(close.engine, 1 / 60); const from = spitter.x; tick(close.engine, .5);
  assert.equal(spitter.casteV188.mode, 'backoff'); assert.ok(spitter.x > from + 30, 'gives ground, away from the marine');
  assert.equal(spitter.facing, -1, 'still facing the marine');
  assert.equal(close.engine.casteStatsV188.spitter, 1);
  assert.ok(close.events.some(event => event.type === 'caste-spitter-backoff-v188'));
  tick(close.engine, 1); assert.equal(spitter.casteV188.mode, 'idle', 'at most 1.2 s');
  const after = spitter.x; close.p.x = spitter.x + spitter.w / 2 - 90 - close.p.w / 2; tick(close.engine, .3);
  assert.ok(spitter.x <= after + 1, 'cooldown: the marine can corner it');
  close.engine.stop();
  // Same scene without the layer's rule (an acid profile that does not spit): the base AI alone.
  const melee = await arena([REEF_SPITTER], [90]);
  melee.enemies[0].behavior = 'hunter'; tick(melee.engine, .3);
  assert.equal(melee.enemies[0].casteV188, undefined, 'an acid profile without the spit keeps its base AI');
  melee.engine.stop();
});

test('carrier release verdict: range 150-420 px, cooldown, live cap, grace, awareness', () => {
  const ok = { remaining: 3, distance: 300, clock: 0, live: 0, grace: false, aware: true };
  assert.equal(carrierReleaseVerdictV188(ok), 'release');
  assert.equal(carrierReleaseVerdictV188({ ...ok, remaining: 0 }), 'empty');
  assert.equal(carrierReleaseVerdictV188({ ...ok, grace: true }), 'grace', 'never during the 4 s insertion grace');
  assert.equal(carrierReleaseVerdictV188({ ...ok, aware: false }), 'unaware');
  assert.equal(carrierReleaseVerdictV188({ ...ok, live: 4 }), 'cap');
  assert.equal(carrierReleaseVerdictV188({ ...ok, distance: 100 }), 'range'); assert.equal(carrierReleaseVerdictV188({ ...ok, distance: 500 }), 'range');
  assert.equal(carrierReleaseVerdictV188({ ...ok, clock: 2 }), 'cooldown');
  assert.deepEqual({ ...CASTE_BEHAVIORS_V188.carrier }, { brood: 3, releaseMin: 150, releaseMax: 420, firstRelease: 1.5, interval: 6, deathDrop: 2, maxLive: 4,
    broodProfileId: 'enemy-002-facehugger', serialBase: 700 });
});

test('production engine: a carrier releases real facehuggers one at a time, the rest drop when it dies, nothing during the grace', async () => {
  const { engine, events, enemies } = await arena([CARRIER], [300]);
  const carrier = enemies[0]; carrier.speed = 0; // injection: it stands still so the range stays 300 px
  assert.ok(engine.carrierBroodSourceV188(), 'the mission catalogue admits enemy-002-facehugger');
  assert.equal(engine.carrierRemainingV188(carrier), 3);
  engine.insertionGraceV188 = { remaining: 4, total: 4 }; tick(engine, 2); // injection: the grace of a fresh insertion
  assert.equal(engine.enemies.length, 1, 'no release during the insertion grace');
  tick(engine, 4);
  const brood = engine.enemies.filter(enemy => enemy.carrierBroodV188 === carrier.id);
  assert.equal(brood.length, 1, 'one facehugger after the first 1.5 s of awareness, the next 6 s later');
  assert.equal(engine.carrierRemainingV188(carrier), 2);
  const hugger = brood[0];
  assert.match(hugger.id, /^carrier-brood-v188:/); assert.equal(hugger.alert, true); assert.equal(hugger.reward, 0);
  assert.equal(resolveEnemyBehaviorV119(catalog('enemy-002-facehugger')).specializedRuntime, 'facehugger-combat-v65', 'its own specialised runtime drives it');
  assert.equal(casteBehaviorIdV188(hugger), null, 'this layer never drives the facehugger');
  assert.ok(Math.abs(hugger.y + hugger.h - (carrier.y + carrier.h)) < 4, 'on the carrier’s floor');
  assert.ok(events.some(event => event.type === 'carrier-release-v188' && event.reason === 'release' && event.remaining === 2));
  assert.equal(engine.casteStatsV188.carrier, 1);
  assert.deepEqual(engine.captureResumeState().casteBehaviorsV188.carrierReleases, { [carrier.id]: 1 }, 'saved: a resumed carrier does not start full again');
  // Death: at most two of the remaining ones drop.
  engine.defeatEnemy(carrier, engine.player);
  assert.equal(carrier.alive, false);
  assert.equal(engine.enemies.filter(enemy => enemy.carrierBroodV188 === carrier.id).length, 3, '1 released + 2 dropped');
  assert.equal(engine.carrierRemainingV188(carrier), 0);
  assert.ok(events.some(event => event.type === 'carrier-release-v188' && event.reason === 'death'));
  engine.stop();
});

test('production engine: the live cap holds; the brood comes from the content catalogue when the mission did not select a facehugger; authored encounters keep it', async () => {
  const { engine, enemies } = await arena([CARRIER, CARRIER], [280, 340]);
  enemies.forEach(enemy => { enemy.speed = 0; });
  tick(engine, 30);
  assert.ok(engine.carrierBroodLiveV188() <= CASTE_BEHAVIORS_V188.carrier.maxLive, 'never more than four alive at once');
  assert.ok(engine.enemies.filter(enemy => enemy.carrierBroodV188).length >= 4);
  engine.stop();
  // Injection: the mission's selected catalogue holds no facehugger (340 of the 368 campaigns that select a carrier).
  const bare = await arena([CARRIER], [300]);
  bare.engine.v52EnemyCatalog = []; bare.engine.objectiveEnemyCatalog = []; bare.enemies[0].speed = 0;
  assert.equal(bare.engine.carrierBroodSourceV188()?.id, 'enemy-002-facehugger', 'the carrier’s own cargo, from content.js');
  tick(bare.engine, 8);
  assert.ok(bare.engine.enemies.some(enemy => enemy.carrierBroodV188), 'it still releases');
  bare.engine.stop();
  // Injection: the same scene marked as a Forge playtest, an editor project, a hive-control mission.
  // (The hive flag is only read by the source lookup here: a fake hive state would not run the hive update.)
  const hive = await arena([CARRIER], [300]);
  hive.engine.v52EnemyCatalog = []; hive.engine.objectiveEnemyCatalog = []; hive.engine.isHiveMissionV131 = () => true;
  assert.equal(hive.engine.carrierBroodSourceV188(), null, 'hive-control mission'); delete hive.engine.isHiveMissionV131; hive.engine.stop();
  for (const mark of [engine => { engine.forgeSessionV141 = { project: {} }; }, engine => { engine.editorProjectKind = 'mission'; }]) {
    const authored = await arena([CARRIER], [300]);
    authored.engine.v52EnemyCatalog = []; authored.engine.objectiveEnemyCatalog = []; authored.enemies[0].speed = 0; mark(authored.engine);
    assert.equal(authored.engine.carrierBroodSourceV188(), null);
    tick(authored.engine, 8);
    assert.equal(authored.engine.enemies.length, 1); assert.equal(authored.engine.carrierRemainingV188(authored.enemies[0]), 3, 'authored encounters: the brood stays on its back');
    authored.engine.stop();
  }
});

test('drone: the marine’s lamp makes it back off from further away (« fuit la lumière »)', async () => {
  const dark = await arena([DRONE], [300]);
  tick(dark.engine, .3); assert.notEqual(dark.enemies[0].casteV188?.mode, 'retreat', '300 px is beyond the 240 px of a pointed weapon');
  dark.engine.stop();
  const lit = await arena([DRONE], [300]);
  lit.engine.stealthRuntime.lightBoost = .38; // injection: the value the field light writes (player-field-actions-v124.js)
  lit.p.fieldLightV124 = true; tick(lit.engine, .3);
  assert.equal(lit.enemies[0].casteV188.mode, 'retreat', 'lamp on: 240 × 1.5 = 360 px');
  lit.engine.stop();
});

test('ceiling drones: Act I is admitted among the story chapters; the other special chapters keep their staging', async () => {
  assert.deepEqual([...CEILING_STORY_CHAPTERS_V188], ['special-narrative-qz17']);
  const source = read('src/caste-behaviors-v188.js');
  assert.match(source, /campaignId\.startsWith\('special-'\) && !CEILING_STORY_CHAPTERS_V188\.includes\(campaignId\)/);
  for (const id of ['special-archive-relay', 'special-apc-convoy', 'special-c12-horde', 'special-black-cocoon']) {
    // Injection: the campaign id is written on a started generic engine (those chapters need their own level builders).
    const { engine } = await fixture({ keepEnemies: true }); engine.campaign = { ...engine.campaign, id };
    const drone = Object.assign({ id: 'd', x: 400, y: 400, w: 60, h: 118, alive: true, behaviorProfileV119: ENEMY_BEHAVIOR_PROFILES_V119.drone });
    engine.enemies = [drone]; engine.platforms = [{ x: 0, y: 518, w: 2000, h: 20 }, { x: 0, y: 200, w: 2000, h: 20 }];
    engine.attachCeilingDronesV188();
    assert.equal(drone.casteV188, undefined, id); engine.stop();
  }
  const { engine } = await fixture({ campaign: CAMPAIGNS.find(entry => entry.id === 'special-narrative-qz17'), seed: 7, keepEnemies: true });
  const drone = { id: 'd', x: 400, y: 400, w: 60, h: 118, alive: true, behaviorProfileV119: ENEMY_BEHAVIOR_PROFILES_V119.drone };
  // Injection: a drone under a platform 300 px above its floor, away from the depth hold.
  const section = engine.missionDepthSectionV188; assert.ok(section, 'QZ-17 has its cargo hold');
  const x = section.x1 + 400; drone.x = x;
  engine.enemies = [drone]; engine.platforms = [{ x: x - 300, y: 518, w: 900, h: 20 }, { x: x - 300, y: 130, w: 900, h: 20 }];
  engine.attachCeilingDronesV188();
  assert.equal(drone.casteV188?.mode, 'ceiling', 'Act I admits a ceiling drone'); assert.equal(drone.casteV188.floorY, 518);
  // Over the depth hold it goes back to its floor: the hold keeps its own staging.
  const inside = { id: 'e', x: (section.x0 + section.x1) / 2, y: section.floorY - 118, w: 60, h: 118, alive: true, behaviorProfileV119: ENEMY_BEHAVIOR_PROFILES_V119.drone,
    casteV188: { mode: 'ceiling', hangX: (section.x0 + section.x1) / 2, hangY: section.floorY - 400, floorY: section.floorY } };
  inside.y = inside.casteV188.hangY;
  assert.equal(engine.ceilingOverDepthHoldV188(inside), true);
  engine.stop();
});

// —— Lot D (owner decision of 2026-11-28): Boiler, Praetorian, Crawler (« Rampant »), Stalker (« Chasseur ») ——
// Same fixtures as above (the colony street, real catalogue creatures created by the engine's own `createEnemy`).
// Declared injections: squad marines are plain actor objects handed to `squadActors` (the fixture keeps none); a
// placed sentry is an instance object written in `placeablesV86.instances` (the deploy action needs a carried item);
// a platform is added over the street for the ceiling, a wall for the blocked charge; the vent tests use the ship level
// of `fixture()` and its real V62 vent network.
// « Rampant » is its own catalogue caste since the owner decision LD-1 of 2026-11-29 (the Lurker lines are ambushers again).
const BOILER = 'enemy-014-boiler', PRAETORIAN = 'enemy-007-praetorian', QUEEN = 'enemy-008-queen', LURKER = 'enemy-011-lurker', CRAWLER = 'enemy-572-crawler',
  REEF_STALKER = 'enemy-027-reef-stalker', CARAVAN_STALKER = 'enemy-034-caravan-stalker', BURSTER = 'enemy-016-burster', KORARI = 'enemy-050-korari-stalker';
const profileOf = id => ({ behaviorProfileV119: resolveEnemyBehaviorV119(catalog(id)), profileId: id, id: `${id}:0` });
const squadMate = (engine, x, floor, id) => ({ crewId: id, id, x, vx: 0, vy: 0, speed: 100, y: floor.y - 92, w: 44, h: 92, alive: true, downed: false, health: 100, maxHealth: 100,
  armor: 0, damageTaken: 0, facing: 1, grounded: true, fireClock: 1e9, profile: { range: 1, damage: 0, interval: 9 } }); // never fires

test('lot D admissibility: identity and registry profile together, never a specialised runtime, a boss, a horde actor or a non-xenomorph', () => {
  assert.equal(casteBehaviorIdV188(profileOf(BOILER)), 'boiler'); assert.equal(isBoilerCasteV188(profileOf('enemy-066-albino-boiler')), true);
  assert.equal(casteBehaviorIdV188(profileOf(BURSTER)), null, 'the Burster keeps burster-combat-v74');
  assert.equal(casteBehaviorIdV188(profileOf(PRAETORIAN)), 'praetorian'); assert.equal(isPraetorianCasteV188(profileOf(CARRIER)), false);
  assert.equal(casteBehaviorIdV188(profileOf(CARRIER)), 'carrier', 'the Carrier keeps its own rule');
  assert.equal(casteBehaviorIdV188(profileOf(CRAWLER)), 'crawler');
  assert.equal(casteBehaviorIdV188(profileOf(LURKER)), 'ambusher', 'LD-1: the Lurker keeps its own rule'); assert.equal(casteBehaviorIdV188(profileOf('enemy-033-arcology-lurker')), 'ambusher');
  assert.equal(casteBehaviorIdV188(profileOf('enemy-015-prowler')), 'ambusher', 'the exact Prowler keeps its specialised runtime and the ambusher rule');
  assert.equal(casteBehaviorIdV188(profileOf(REEF_STALKER)), 'stalker'); assert.equal(casteBehaviorIdV188(profileOf(CARAVAN_STALKER)), 'stalker');
  assert.notEqual(casteBehaviorIdV188(profileOf(KORARI)), 'stalker', 'Korari is fauna with its own batch contract');
  for (const id of [BOILER, PRAETORIAN, LURKER, REEF_STALKER, CRAWLER]) {
    assert.equal(casteBehaviorIdV188({ ...profileOf(id), isBoss: true }), null);
    // A horde crawler keeps its floor rule (lunge, vents); the other horde actors keep the V132 base AI.
    assert.equal(casteBehaviorIdV188({ ...profileOf(id), hordeV132: true }), id === CRAWLER ? 'crawler' : null);
  }
  // The registry is unchanged (Xeno Trials reads it): the identities are read, not remapped.
  assert.deepEqual([BOILER, PRAETORIAN, LURKER, REEF_STALKER, CARAVAN_STALKER].map(id => resolveEnemyBehaviorV119(catalog(id)).id), ['explosive', 'guardian', 'ambusher', 'ambusher', 'drone']);
  assert.equal(resolveEnemyBehaviorV119(catalog(CRAWLER)).id, 'ambusher', 'the new caste is read through one added registry identity');
  const counts = {}; for (const entry of ENEMIES) { const id = casteBehaviorIdV188({ behaviorProfileV119: resolveEnemyBehaviorV119(entry), profileId: entry.id, id: entry.id }); counts[id] = (counts[id] || 0) + 1; }
  assert.deepEqual([counts.boiler, counts.praetorian, counts.crawler, counts.stalker], [11, 11, 1, 22], 'every catalogue variant of the four lines, and only them');
  const source = read('src/caste-behaviors-v188.js');
  for (const caste of ['boiler', 'praetorian', 'crawler', 'stalker']) assert.ok(source.includes(`// | ${caste.padEnd(10)} |`), `${caste}: abilities and references documented`);
  assert.match(source, /Aliens: Colonial Marines \(2013\): a swollen caste/); assert.match(source, /Aliens versus Predator 2 \(2001\), Aliens vs\. Predator \(2010\)/);
  assert.match(source, /none: Reef Stalker and Caravan Stalker are project concept/);
});

test('production engine: a Boiler that bursts on contact splashes the other marines near it; dying from gunfire bursts too; never in the grace', async () => {
  const { engine, events, enemies, p, floor } = await arena([BOILER], [70]);
  const boiler = enemies[0], mate = squadMate(engine, p.x + 70, floor, 'mate-a');
  engine.squadActors = [mate]; p.invulnerable = 0; const before = { player: p.health, mate: mate.health };
  tick(engine, 3);
  const burst = events.find(event => event.type === 'caste-boiler-burst-v188');
  assert.equal(boiler.alive, false, 'the base AI detonated it on contact');
  assert.ok(burst && burst.reason === 'contact' && burst.hit >= 1, JSON.stringify(burst));
  assert.ok(mate.health < before.mate, 'the marine next to the target is splashed'); assert.ok(p.health < before.player, 'the target takes the base blast');
  engine.stop();
  const shot = await arena([BOILER], [110]);
  shot.enemies[0].speed = 0; shot.p.invulnerable = 0; const health = shot.p.health;
  shot.engine.applyEnemyDamage(shot.enemies[0], 9999, { owner: shot.p, kind: 'bullet' });
  assert.equal(shot.enemies[0].alive, false);
  const death = shot.events.find(event => event.type === 'caste-boiler-burst-v188');
  assert.equal(death?.reason, 'death'); assert.ok(shot.p.health < health, 'a Boiler shot at 110 px still splashes the marine');
  shot.engine.stop();
  const graced = await arena([BOILER], [110], { keepGrace: true });
  graced.p.invulnerable = 0; const h = graced.p.health; graced.engine.applyEnemyDamage(graced.enemies[0], 9999, { owner: graced.p, kind: 'bullet' });
  assert.equal(graced.p.health, h); assert.equal(graced.events.some(event => event.type === 'caste-boiler-burst-v188'), false, 'no burst during the 4 s grace');
  graced.engine.stop();
  const far = await arena([BOILER], [400]); far.enemies[0].speed = 0; far.p.invulnerable = 0; const hf = far.p.health;
  far.engine.applyEnemyDamage(far.enemies[0], 9999, { owner: far.p, kind: 'bullet' }); assert.equal(far.p.health, hf, 'beyond 130 px: nothing');
  far.engine.stop();
});

test('production engine: a Boiler walks toward the group, not the lone marine the base AI chases', async () => {
  const { engine, events, enemies, floor } = await arena([BOILER], [400]);
  const boiler = enemies[0]; tick(engine, 1 / 60); // the creature scale settles the body box on the first frame
  // The player alone on one side; two squad marines together on the other side.
  engine.squadActors = [squadMate(engine, boiler.x + 300, floor, 'mate-a'), squadMate(engine, boiler.x + 360, floor, 'mate-b')];
  const start = boiler.x;
  tick(engine, 1);
  assert.equal(engine.boilerGroupTargetV188(boiler)?.count, 2);
  assert.ok(boiler.x > start + 20, `it heads for the pair (${(boiler.x - start).toFixed(0)} px)`);
  assert.ok(events.some(event => event.type === 'caste-boiler-seek-v188' && event.group === 2));
  engine.stop();
  const lone = await arena([BOILER], [400]); const from = lone.enemies[0].x; tick(lone.engine, 1);
  assert.ok(lone.enemies[0].x < from, 'without a group it keeps the base approach'); assert.equal(lone.engine.boilerGroupTargetV188(lone.enemies[0]), null);
  lone.engine.stop();
});

test('production engine: a Praetorian telegraphs, charges further than its walk, hits once, and a wall stops it', async () => {
  const { engine, events, enemies, p } = await arena([PRAETORIAN], [320]);
  const praetorian = enemies[0]; tick(engine, 1 / 60); p.invulnerable = 0; const health = p.health; const start = praetorian.x;
  tick(engine, .3);
  assert.equal(praetorian.casteV188.mode, 'telegraph'); assert.equal(praetorian.x, start, 'still during the telegraph');
  assert.ok(events.some(event => event.type === 'caste-praetorian-charge-v188'));
  tick(engine, 1.2);
  assert.ok(start - praetorian.x > 150, `charged ${(start - praetorian.x).toFixed(0)} px`);
  assert.ok(p.health < health, 'the charge brought it into contact: the marine is hit (charge impact or the base strike that ends it)');
  const reference = await arena([PRAETORIAN], [320]); const ref = reference.enemies[0]; ref.hordeV132 = true; // injection: layer off for the reference
  const from = ref.x; tick(reference.engine, 1.5); assert.ok(from - ref.x < start - praetorian.x, 'the charge covers more ground than the base walk');
  reference.engine.stop(); engine.stop();
  const walled = await arena([PRAETORIAN], [320]);
  const wall = { id: 'test-wall', x: walled.p.x + 180, y: walled.floor.y - 200, w: 24, h: 200 }; walled.engine.walls = [wall];
  tick(walled.engine, 1.5);
  const body = walled.enemies[0]; assert.ok(body.x + body.w / 2 > wall.x + wall.w / 2, 'the wall stops the charge'); walled.engine.stop();
});

test('production engine: a Praetorian smashes a placed sentry in its way', async () => {
  const { engine, events, enemies, floor } = await arena([PRAETORIAN], [120]);
  const praetorian = enemies[0];
  const sentry = { instanceId: 'test-sentry', id: 'test-sentry', catalogId: 'equipment-020-portable-sentry', kind: 'sentry', name: 'Portable Sentry',
    onGround: true, status: 'deployed', health: 100, maxHealth: 100, x: praetorian.x - 74, y: floor.y - 70, w: 72, h: 70 };
  engine.placeablesV86 = { ...(engine.placeablesV86 || {}), instances: [sentry] };
  tick(engine, 3);
  assert.ok(sentry.health < 100, `struck (${sentry.health} HP left)`);
  assert.ok(events.some(event => event.type === 'caste-praetorian-break-v188' && event.instanceId === 'test-sentry'));
  assert.ok(engine.casteStatsV188.praetorianBreak >= 1);
  engine.stop();
});

test('production engine: a Praetorian keeps to its Queen until a marine comes near her', async () => {
  // The Queen within 900 px of the marine (further, the V62 vent AI takes her into the ducts); her guard 500 px from her.
  const { engine, events, enemies } = await arena([QUEEN, PRAETORIAN], [800, 300]);
  const [queen, praetorian] = enemies; queen.speed = 0; // injection: the queen stays put
  tick(engine, 2);
  assert.equal(praetorian.casteV188.guarding, queen.id);
  // It walks back toward her instead of the marine.
  assert.ok(praetorian.x + praetorian.w / 2 > enemies[1].spawnX + praetorian.w / 2 + 40, 'it heads back to its Queen instead of the marine');
  assert.ok(events.some(event => event.type === 'caste-praetorian-guard-v188'));
  assert.equal(engine.casteStatsV188.praetorianCharge || 0, 0, 'no charge away from its Queen');
  engine.stop();
});

test('production engine: every « Rampant » (Crawler) clings under a real platform, drops on the marine and strikes on landing', async () => {
  const { engine, events, enemies, p, floor } = await arena([CRAWLER, CRAWLER], [500, 700]);
  const ceiling = { id: 'test-ceiling', x: floor.x, y: floor.y - 360, w: floor.w, h: 20 }; engine.platforms.push(ceiling);
  tick(engine, 1 / 60); // the creature scale settles the body box on the first frame
  enemies.forEach(enemy => { delete enemy.casteV188; }); engine.attachCeilingDronesV188();
  assert.deepEqual(enemies.map(enemy => enemy.casteV188?.mode), ['ceiling', 'ceiling'], 'every crawler, not one in three');
  const lurker = enemies[0], hangY = lurker.y; p.invulnerable = 0;
  p.x = lurker.x + lurker.w / 2 - p.w / 2 + 80; const health = p.health; tick(engine, 2);
  assert.notEqual(lurker.casteV188.mode, 'ceiling'); assert.ok(lurker.y > hangY);
  assert.ok(events.some(event => event.type === 'caste-crawler-landing-v188'), 'it struck on landing'); assert.ok(p.health < health);
  engine.stop();
});

test('LD-1: a Lurker under the same ceiling keeps the « embusqué » rule of before lot D (still until 200 px, then a lunge)', async () => {
  const { engine, enemies, p, floor } = await arena([LURKER, WARRIOR], [500, 900]);
  engine.platforms.push({ id: 'test-ceiling', x: floor.x, y: floor.y - 360, w: floor.w, h: 20 });
  tick(engine, 1 / 60); enemies.forEach(enemy => { delete enemy.casteV188; }); engine.attachCeilingDronesV188();
  const lurker = enemies[0];
  assert.equal(casteBehaviorIdV188(lurker), 'ambusher'); assert.notEqual(lurker.casteV188?.mode, 'ceiling', 'no Lurker on a ceiling');
  const x = lurker.x; tick(engine, .5); assert.equal(lurker.x, x, 'still while the marine is far');
  p.x = lurker.x - 150; tick(engine, .3); assert.equal(lurker.casteV188.triggered, true, 'it lunges once the marine is close');
  engine.stop();
});

test('LD-1: the « Rampant » body is half the warrior’s height (59 / 118 px) and drawn on its Canvas placeholder slot', async () => {
  const { engine, enemies } = await arena([CRAWLER, WARRIOR], [500, 900]);
  tick(engine, 1 / 60);
  const [crawler, warrior] = enemies;
  assert.deepEqual([crawler.w, crawler.h], [60, 59]); assert.equal(warrior.h, 118); assert.equal(crawler.h / warrior.h, .5);
  assert.equal(crawler.artSlotV188, 'enemy.crawler.body.v188'); assert.equal(crawler.creatureScaleV188.exempt, true);
  const calls = []; const ctx = new Proxy({ save() {}, restore() {} }, { get: (target, key) => key in target ? target[key] : (...args) => calls.push(key) });
  engine.drawEnemy(ctx, crawler);
  assert.ok(calls.includes('beginPath') && calls.includes('ellipse') && !calls.includes('drawImage'), 'primitives only, no image');
  engine.stop();
});

test('production engine: a crawler far from its target takes a real vent; a watched stalker never closes in, then flanks through one', async () => {
  const { engine, events } = await fixture({ keepEnemies: true });
  const network = engine.missionVentNetworkV62; assert.ok(network?.entrances?.length, 'the ship level has a V62 vent network');
  const entrance = network.entrances[0], p = engine.player; engine.insertionGraceV188 = null;
  const floorY = entrance.worldPosition.y;
  const crawler = Object.assign(engine.createEnemy(catalog(CRAWLER), 900, entrance.worldPosition.x, floorY, { boss: false, keyCarrier: false }), { alert: true, revealed: 30, grounded: true });
  crawler.x = entrance.worldPosition.x - crawler.w / 2; crawler.y = floorY - crawler.h;
  engine.enemies = [crawler]; Object.assign(p, { x: entrance.worldPosition.x + 900, invulnerable: 99 });
  tick(engine, .2);
  assert.ok(crawler.ventTransit || events.some(event => event.type === 'caste-crawler-vent-v188'), 'it entered the vent network');
  engine.stop();
  const run = await fixture({ keepEnemies: true });
  const gate = run.engine.missionVentNetworkV62.entrances[0], q = run.engine.player; run.engine.insertionGraceV188 = null;
  const stalker = Object.assign(run.engine.createEnemy(catalog(REEF_STALKER), 901, gate.worldPosition.x, gate.worldPosition.y, { boss: false, keyCarrier: false }), { alert: true, revealed: 30, grounded: true });
  stalker.x = gate.worldPosition.x - stalker.w / 2; stalker.y = gate.worldPosition.y - stalker.h;
  run.engine.enemies = [stalker];
  Object.assign(q, { x: stalker.x - 330, y: gate.worldPosition.y - q.h, facing: 1, grounded: true, invulnerable: 99 });
  const start = Math.abs(stalker.x - q.x); tick(run.engine, .8);
  assert.equal(stalker.casteV188.mode, 'avoid'); assert.ok(Math.abs(stalker.x - q.x) >= start - 1, 'it does not walk into the marine’s facing');
  tick(run.engine, 1.2);
  assert.ok(stalker.ventTransit || run.events.some(event => event.type === 'caste-stalker-flank-v188'), 'after 1.5 s watched it flanks through the vent');
  run.engine.stop();
});

test('production engine: a stalker rushes a marine who turns his back, and its blow from behind hits harder', async () => {
  const { engine, events, enemies, p } = await arena([CARAVAN_STALKER], [460]);
  const stalker = enemies[0]; p.facing = -1; // the marine looks away from the stalker
  const reference = await arena([CARAVAN_STALKER], [460]); reference.enemies[0].hordeV132 = true; reference.p.facing = -1;
  tick(engine, 1 / 60); tick(reference.engine, 1 / 60);
  const a = stalker.x, b = reference.enemies[0].x; tick(engine, .3); tick(reference.engine, .3);
  assert.equal(stalker.casteV188.mode, 'rush'); assert.ok(a - stalker.x > (b - reference.enemies[0].x) * 1.2, 'it closes faster than the base AI');
  reference.engine.stop();
  // Injection: the strike itself is the base AI's; it is run through the layer's striker slot as during an update.
  p.invulnerable = 0; engine.casteStrikerV188 = stalker; const health = p.health; engine.damagePlayer(p, 20, { source: 'test' }); engine.casteStrikerV188 = null;
  const back = health - p.health; p.facing = 1; p.invulnerable = 0; engine.casteStrikerV188 = stalker; const h2 = p.health; engine.damagePlayer(p, 20, { source: 'test' }); engine.casteStrikerV188 = null;
  const front = h2 - p.health;
  assert.ok(back > front, `from behind ${back} > facing ${front}`); assert.ok(events.some(event => event.type === 'caste-stalker-back-strike-v188'));
  engine.stop();
});
