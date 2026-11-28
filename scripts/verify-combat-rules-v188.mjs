// V188 — campaign combat, lot B item 6: origins 02, 13, 14, 15 on their real effects, the grave-wound
// convalescence, the heavy-weapon ban of `colony-a-abri`, the prowler cap of the depth holds (Q35).
// (The false echoes tied to a real source are covered by verify-combat-register-v188.mjs.)
// Fixtures: production GameEngine in Node (engine-host-v188.mjs), default save (createDefaultSave).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS, WEAPONS, ENEMIES } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { createDefaultSave, advanceStrategicClock, treatCrewMember, executeStrategicAction, COMMAND_ACTIONS, missingStrategicCosts } from '../src/save.js';
import { ORIGINS_V188, spareCrewMemberV188, crewConvalescenceDayV188, crewConvalescingV188, releaseConvalescentCrewV188,
  GRAVE_WOUND_CONVALESCENCE_DAYS_V188 } from '../src/run-options-v188.js';
import { MISSION_LOADOUT_RULES_V188, isHeavyWeaponV188, missionLoadoutVerdictV188 } from '../src/mission-register-v188.js';
import { stepPanicV188, COLONY_LEVEL_RULES_V188 } from '../src/colony-mission-levels-v188.js';
import { PROWLER_HOLD_CAP_V188, ENEMY_DEPTH_SPREAD_V188 } from '../src/mission-depth-v188.js';
import { ENEMY_BEHAVIOR_PROFILES_V119 } from '../src/enemy-behavior-registry-v119.js';
import { TENSION_DIRECTOR_V188 } from '../src/tension-director-v188.js';
import { fixture, tick } from './engine-host-v188.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const campaign = id => CAMPAIGNS.find(entry => entry.id === id);
const weapon = pattern => WEAPONS.find(entry => pattern.test(entry.name));

// —— Origins ——
test('origin-02 acts on the real C3 panic gauge: the rise is 25 % slower, the decay is unchanged', () => {
  const rules = COLONY_LEVEL_RULES_V188.panic;
  const base = stepPanicV188(0, { aimingAtCivilian: true, dt: 1 }).panic, calm = stepPanicV188(0, { aimingAtCivilian: true, dt: 1, riseScale: .75 }).panic;
  assert.equal(base, rules.aim); assert.equal(calm, rules.aim * .75);
  assert.equal(stepPanicV188(50, { dt: 1, riseScale: .75 }).panic, 50 - rules.decay, 'the decay is not scaled');
  assert.equal(stepPanicV188(0, { runningNearCivilian: true, dt: 1, riseScale: .75 }).panic, rules.run * .75);
  assert.equal(stepPanicV188(0, { aimingAtCivilian: true, dt: 1, riseScale: NaN }).panic, rules.aim, 'a bad scale is ignored');
  assert.equal(ORIGINS_V188.find(origin => origin.id === 'origin-02').value.civilianPanic, -.25);
  assert.match(read('src/colony-mission-levels-v188.js'), /riseScale: 1 \+ \(Number\(this\.originValueV188\?\.\('civilianPanic'\)\) \|\| 0\)/, 'the C3 level reads the origin');
});

test('origin-02 in the production C3 level: aiming at the rescued raises the gauge 25 % slower than without the origin', async () => {
  const measure = async originV188 => {
    const item = campaign('colony-c3'), world = WORLDS.find(entry => entry.id === item.worldId) || WORLDS[0];
    const options = { world, campaign: item, weapon: WEAPONS[0], equipment: [], crew: [], seed: 4242, originV188 };
    options.missionLevel = buildMissionLevelV52({ ...options, templateId: item.templateId, levelSeeds: LEVEL_SEEDS });
    const { engine } = await fixture({ campaign: item, seed: 4242, options });
    const level = engine.colonyLevelV188, pr = level.progress, p = engine.player; assert.ok(level, 'dedicated C3 level');
    // Injection: the scan phase (the queue of rescued), one of them moved 200 px in front of the marine; the aim key
    // (Shift, the real binding the level reads) is held for one second.
    engine.advanceColonyPhaseV188();
    assert.equal(engine.colonyPhaseIdV188(), 'scan');
    Object.assign(p, { y: level.places.floorY - p.h, grounded: true, facing: 1, vx: 0 });
    const civilian = pr.civilians.find(entry => !['noor', 'ward'].includes(entry.state)) || pr.civilians[0];
    civilian.state = 'queue'; civilian.x = p.x + p.w / 2 + 200; pr.panic = 0;
    engine.keys.add('ShiftLeft'); tick(engine, 1); engine.keys.delete('ShiftLeft');
    const panic = pr.panic; engine.stop(); return panic;
  };
  const without = await measure('origin-20'), guard = await measure('origin-02');
  assert.ok(without > 5, `the gauge rises when a rescued is aimed at (${without.toFixed(1)})`);
  assert.ok(Math.abs(guard / without - .75) < .02, `origin-02: ${guard.toFixed(2)} vs ${without.toFixed(2)} (ratio ${(guard / without).toFixed(3)})`);
});

test('origin-13: false echoes are identified and come from a radius 30 % shorter', async () => {
  const origin = ORIGINS_V188.find(entry => entry.id === 'origin-13');
  assert.deepEqual(origin.value, { falseEchoIdentified: true, falseEchoRadius: -.3 });
  assert.match(origin.ability.fr, /rayon −30 %/); assert.match(origin.ability.en, /radius −30%/);
  const relay = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'horror' }, options: { originV188: 'origin-13' } });
  assert.ok(Math.abs(relay.engine.falseEchoRadiusScaleV188() - .7) < 1e-9);
  const rules = TENSION_DIRECTOR_V188.falseEcho, limit = rules.minDistance + (rules.maxDistance - rules.minDistance) * .7;
  for (let n = 0; n < 12; n++) {
    relay.engine.falseEchoV188 = null; relay.engine.nextFalseEchoAtV188 = relay.engine.mission.elapsed + .01; relay.engine.lastRealContactAtV188 = -100;
    tick(relay.engine, .05);
    const echo = relay.engine.falseEchoV188; assert.ok(echo);
    const distance = Math.hypot(echo.x - (relay.engine.player.x + relay.engine.player.w / 2), echo.y - (relay.engine.player.y + relay.engine.player.h));
    assert.ok(distance <= limit + 1, `echo ${n} at ${distance.toFixed(0)} px, limit ${limit} px`);
    assert.equal(echo.revealed, true, 'identified at once');
  }
  relay.engine.stop();
  const other = await fixture({ campaign: { ...CAMPAIGNS[0], registerV188: 'horror' }, options: { originV188: 'origin-20' } });
  assert.equal(other.engine.falseEchoRadiusScaleV188(), 1); other.engine.stop();
});

test('origin-15: Echo-9 installs and folds a portable sentry 20 % faster; a trap keeps its time; origin-20 changes nothing', async () => {
  const mechanic = await fixture({ options: { originV188: 'origin-15' } }), engine = mechanic.engine, p = engine.player;
  // Injection: the placeable task the V86 runtime writes when a deployment is confirmed.
  const task = (kind, duration) => { const entry = { serial: 41, kind, type: 'deploy', duration, elapsed: 0 };
    engine.placeableTasksV86 = new Map([['player', entry]]); p.placeableActionV124 = { kind: 'deploy', serial: 41, duration, elapsed: 0, progress: 0 }; return entry; };
  const sentry = task('sentry', 2.5);
  assert.equal(engine.scaleSentryTaskV188(p), true);
  assert.ok(Math.abs(sentry.duration - 2.5 / 1.2) < 1e-9); assert.equal(p.placeableActionV124.duration, sentry.duration);
  assert.equal(engine.scaleSentryTaskV188(p), false, 'scaled once'); assert.ok(Math.abs(sentry.duration - 2.5 / 1.2) < 1e-9);
  const trap = task('cryo-trap', 1.5); assert.equal(engine.scaleSentryTaskV188(p), false); assert.equal(trap.duration, 1.5);
  const mate = { coop: true, placeableActionV124: { serial: 41 } }; task('sentry', 2.5);
  assert.equal(engine.scaleSentryTaskV188(mate), false, 'the ability belongs to Echo-9');
  const source = read('src/run-options-runtime-v188.js');
  assert.match(source, /confirmPlaceableV86\(actor = this\.player\) \{\s*const result = super\.confirmPlaceableV86\(actor\);\s*if \(result\) this\.scaleSentryTaskV188\(actor\);/);
  assert.match(source, /recoverPlaceableV86\(instanceId, actor = this\.player\) \{\s*const result = super\.recoverPlaceableV86\(instanceId, actor\);\s*if \(result\) this\.scaleSentryTaskV188\(actor\);/);
  engine.stop();
  const plain = await fixture({ options: { originV188: 'origin-20' } });
  plain.engine.placeableTasksV86 = new Map([['player', { serial: 7, kind: 'sentry', duration: 2.5 }]]); plain.engine.player.placeableActionV124 = { serial: 7, duration: 2.5 };
  assert.equal(plain.engine.scaleSentryTaskV188(plain.engine.player), false); plain.engine.stop();
});

// —— Convalescence (§55.5) ——
test('a grave wound keeps its member off duty until its convalescence day, whatever the care; then the clock releases it', () => {
  const save = createDefaultSave(1); save.needsPlayerCreationV84 = false; save.settings.crewPermadeathV188 = false;
  const member = save.crew.find(entry => entry.status === 'active'); member.health = 0;
  assert.equal(spareCrewMemberV188(save, member, { operationId: 'op-test' }), true);
  const until = save.clock.day + GRAVE_WOUND_CONVALESCENCE_DAYS_V188;
  assert.equal(crewConvalescenceDayV188(member), until); assert.equal(crewConvalescingV188(member, save.clock.day), true);
  // Care heals but does not shorten the convalescence (it used to return the member to duty at 70 health).
  save.galaxy.resources.medical = 20;
  for (let n = 0; n < 4 && save.clock.day < until; n++) treatCrewMember(save, member.id);
  assert.ok(member.health >= 70, 'treated'); assert.equal(member.status, 'injured', 'still convalescent');
  assert.match(save.strategy.log.at(-1)?.result || save.strategy.log[0]?.result || '', /convalescence jusqu’au jour \d+/, 'the treatment log says until when');
  // A crew rotation does not return a convalescent either.
  const rotation = COMMAND_ACTIONS.find(action => action.id === 'crew-rotation'); assert.ok(rotation);
  if (save.clock.day < until - 1) {
    assert.deepEqual(missingStrategicCosts(save, rotation.cost), [], 'the default save can pay a rotation');
    executeStrategicAction(save, rotation.id); assert.equal(member.status, 'injured', 'a rotation does not end a convalescence');
  }
  // The day comes: the strategic clock releases the healed convalescent.
  advanceStrategicClock(save, 24 * (until - save.clock.day) + .5);
  assert.ok(save.clock.day >= until); assert.equal(member.status, 'active'); assert.equal(crewConvalescingV188(member, save.clock.day), false);
  // Not healed yet: stays injured after the day, and the ordinary 70-health rule applies again.
  const second = save.crew.find(entry => entry.status === 'active' && entry.id !== member.id); second.health = 0;
  spareCrewMemberV188(save, second); const day = crewConvalescenceDayV188(second);
  advanceStrategicClock(save, 24 * (day - save.clock.day) + 1);
  assert.equal(second.status, 'injured', 'the day came but the wound is not healed'); assert.deepEqual(releaseConvalescentCrewV188(save), []);
  save.galaxy.resources.medical = 20; while (second.health < 70) treatCrewMember(save, second.id);
  assert.equal(second.status, 'active');
  // Members without a grave wound are never touched by the release.
  const other = save.crew.find(entry => entry.status === 'active' && ![member.id, second.id].includes(entry.id));
  other.status = 'injured'; other.health = 90; other.injuries = [{ type: 'mission-trauma', day: 1, severity: 10 }];
  advanceStrategicClock(save, 48); assert.equal(other.status, 'injured', 'an ordinary injury keeps its own rule');
  assert.equal(crewConvalescenceDayV188({ injuries: 'x' }), 0); assert.equal(crewConvalescingV188(null, 1), false);
});

// —— Heavy-weapon ban (§6.2) ——
test('heavy weapons are read from the weapon itself; the generated `heavy` tag is not an authority', () => {
  assert.equal(isHeavyWeaponV188(weapon(/^M41A Pulse Rifle$/)), false, 'the service rifle carries the generated tag and is not heavy');
  assert.ok(weapon(/^M41A Pulse Rifle$/).tags.includes('heavy'), 'the tag is a generated cycle');
  for (const pattern of [/^M56 Smartgun$/, /^M240 Incinerator Unit$/, /^M83 SADAR$/, /^M5 RPG$/, /^L59 Minigun$/, /^UA 571-C Sentry Gun$/, /^Heavy Pulse Rifle$/, /^M-92 Grenade Launcher$/])
    assert.equal(isHeavyWeaponV188(weapon(pattern)), true, String(pattern));
  for (const pattern of [/^M4A3 Service Pistol$/, /^VP70 Combat Pistol$/, /^M41A2 Pulse Rifle$/]) assert.equal(isHeavyWeaponV188(weapon(pattern)), false, String(pattern));
  assert.equal(isHeavyWeaponV188(null), false);
  assert.deepEqual(Object.keys(MISSION_LOADOUT_RULES_V188), ['colony-a-abri']);
  assert.match(campaign('colony-a-abri').description, /sans arme lourde au milieu des civils/, 'the rule of the mission sheet');
  const banned = missionLoadoutVerdictV188('colony-a-abri', weapon(/^M56 Smartgun$/));
  assert.deepEqual({ rule: banned.rule, allowed: banned.allowed, replacementId: banned.replacementId }, { rule: 'heavy', allowed: false, replacementId: 'weapon-001-m41a-pulse-rifle' });
  assert.ok(banned.notice.fr && banned.notice.en);
  assert.equal(missionLoadoutVerdictV188(campaign('colony-a-abri'), WEAPONS[0]).allowed, true);
  assert.deepEqual(missionLoadoutVerdictV188('colony-c1', weapon(/^M56 Smartgun$/)), { rule: null, allowed: true }, 'only the mission that states the rule');
});

test('production engine, colony-a-abri: a smartgun stays aboard, the M41A is issued, the swap is announced; the save is not touched', async () => {
  const item = campaign('colony-a-abri'), world = WORLDS.find(entry => entry.id === item.worldId) || WORLDS[0], smartgun = weapon(/^M56 Smartgun$/);
  const options = { world, campaign: item, weapon: smartgun, equipment: [], crew: [], seed: 31 };
  options.missionLevel = buildMissionLevelV52({ ...options, templateId: item.templateId, levelSeeds: LEVEL_SEEDS });
  const { engine, events } = await fixture({ campaign: item, seed: 31, options });
  assert.equal(engine.weaponRuntime?.id || engine.weapon?.id, 'weapon-001-m41a-pulse-rifle', 'the standard-issue rifle is in hand');
  assert.deepEqual({ rule: engine.loadoutSwapV188.rule, fromId: engine.loadoutSwapV188.fromId, toId: engine.loadoutSwapV188.toId },
    { rule: 'heavy', fromId: smartgun.id, toId: 'weapon-001-m41a-pulse-rifle' });
  assert.ok(events.some(event => event.type === 'mission-loadout-rule-v188' && event.fromId === smartgun.id), 'announced at insertion');
  assert.equal(options.weapon, smartgun, 'the caller’s loadout object is not rewritten');
  engine.stop();
  const light = await fixture({ campaign: item, seed: 31, options: { ...options, weapon: WEAPONS[0] } });
  assert.equal(light.engine.loadoutSwapV188, null); light.engine.stop();
  const elsewhere = await fixture({ options: { weapon: smartgun } });
  assert.equal(elsewhere.engine.loadoutSwapV188, null, 'a smartgun stays allowed in the other missions');
  assert.equal(elsewhere.engine.weaponRuntime?.id || elsewhere.engine.weapon?.id, smartgun.id); elsewhere.engine.stop();
  const app = read('src/app.js');
  assert.match(app, /const loadoutVerdictV188 = missionLoadoutVerdictV188\(campaign, weapon\);/);
  assert.match(app, /data-loadout-rule-v188=/); assert.match(app, /\$\{specialNotice\}\$\{loadoutNoticeV188\}/, 'shown in the operation plan');
});

// —— Prowler cap in depth holds (Q35) ——
test('depth hold: at most three prowlers act with their own timing; the others wait in the ordinary queue', async () => {
  assert.equal(PROWLER_HOLD_CAP_V188, 3);
  const { engine } = await fixture({ campaign: campaign('special-narrative-qz17'), seed: 7 });
  const section = engine.missionDepthSectionV188, p = engine.player; assert.ok(section, 'the QZ-17 cargo hold');
  // Injection: the marine and five prowlers on the hold floor (582 px wide), at increasing distance.
  Object.assign(p, { x: section.x0 + 120, y: section.floorY - p.h, grounded: true, depthZ: 0, alive: true });
  const prowler = (index, profile = ENEMY_BEHAVIOR_PROFILES_V119.ambusher) => ({ id: `prowler-${index}`, x: p.x + 160 + index * 55, y: section.floorY - 67, w: 38, h: 67,
    alive: true, dormant: false, alert: true, behaviorProfileV119: profile, staggerClock: 0, depthZ: 0 });
  engine.enemies = [0, 1, 2, 3, 4].map(index => prowler(index));
  engine.assignEnemyDepthSpreadV188(section);
  const spread = engine.enemies.map(enemy => enemy.depthSpreadV188);
  assert.deepEqual(spread.map(entry => entry.rank), [0, 1, 2, 3, 4]);
  assert.deepEqual(spread.slice(0, 3).map(entry => entry.engaged), [true, true, true], 'the three nearest keep their own timing');
  assert.deepEqual(spread.slice(3).map(entry => [entry.engaged, entry.hold]), [[true, false], [false, true]],
    'the fourth takes the single melee place of the hold, the fifth waits');
  assert.equal(engine.prowlersHeldV188, 2, 'two prowlers beyond the cap follow the ordinary rule');
  // The waiting prowler cannot close in under the hold distance (same rule as the other held enemies).
  const waiting = engine.enemies[4], before = p.x + p.w / 2 + ENEMY_DEPTH_SPREAD_V188.holdDistance - 20 - waiting.w / 2;
  waiting.x = before - 15; engine.holdEnemyDepthSpreadV188(waiting, before);
  assert.equal(waiting.x, before, 'held at 150 px');
  // Three prowlers or fewer: nothing changes (reference on the same scene).
  engine.enemies = [0, 1, 2].map(index => prowler(index)); engine.assignEnemyDepthSpreadV188(section);
  assert.equal(engine.prowlersHeldV188, 0); assert.ok(engine.enemies.every(enemy => enemy.depthSpreadV188.engaged && !enemy.depthSpreadV188.hold));
  // Runners keep their own timing whatever their number.
  engine.enemies = [0, 1, 2, 3, 4].map(index => prowler(index, ENEMY_BEHAVIOR_PROFILES_V119.runner)); engine.assignEnemyDepthSpreadV188(section);
  assert.equal(engine.prowlersHeldV188, 0); assert.ok(engine.enemies.every(enemy => enemy.depthSpreadV188.engaged));
  void ENEMIES; engine.stop();
});
