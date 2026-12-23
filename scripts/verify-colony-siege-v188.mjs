// V188 — campaign combat lot C: the siege of C5 « La nuit des murs » (act5-port-walls) and the Act V
// evacuation (act5-evacuation), src/colony-siege-v188.js, on the real production engine
// (engine-host-v188.mjs) and the generated colony template.
// Fixtures: seed 7, levels built from LEVEL_SEEDS; `colonySiegeV188` launch setups built by
// colonySiegeSetupV188 from constructed saves (declared below). Injections, declared where used:
// marine positions (`place`), held keys (`engine.keys`), marine health refills, a recent hit
// (`lastHitAt`), direct kills (`defeatEnemy`) and creature positions at the wall.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { COLONY_SIEGE_IDS_V188, COLONY_SIEGE_PHASES_V188, COLONY_SIEGE_RULES_V188, colonySiegeSetupV188, colonySiegeDefenceV188,
  stepBreachV188, colonySiegeGateSpawnXV188, isColonySiegeCampaignV188 } from '../src/colony-siege-v188.js';
import { applyAct5SiegeResultV188, act5RollCallV188, act5EndingSummaryV188, act5EpilogueV188, act5SiegeV188, act5CreatureTakenV188,
  ACT5_CAMPAIGNS_V188 } from '../src/story-act5-v188.js';
import { normalizeAct5V188 } from '../src/story-act5-state-v188.js';
import { applyColonyC5LaunchV188, colonyC5LaunchBonusV188 } from '../src/colony-missions-v188.js';
import { EN_CATALOG_V185, EN_PATTERNS_V185 } from '../src/i18n-en-catalog-v185.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const R = COLONY_SIEGE_RULES_V188;
const centre = actor => actor.x + actor.w / 2;

/** Fixture save: Act V decided on `option`, walls validated at `walls`, advisors as given, the creature captured or not. */
function act5Save({ option = 'hold', walls = 0, advantages = [], captured = false, done = [] } = {}) {
  const save = createDefaultSave();
  save.colonyV188 = { sites: { walls: { invested: walls, validated: walls } } };
  save.storyCampaignV188 = { ...save.storyCampaignV188, m577Manifest: { containers: 1, colonists: 4, resolved: true },
    interlude: captured ? { phase: 'resolved', crisisId: 'crisis-interlude', outcome: 'captured' } : null,
    act5: { schema: 188, phase: 'final', decision: { option, ending: option === 'cede' ? 'freight-first' : option === 'transmit' ? 'relay-speaks' : 'living-without-proof',
      decidedBy: 'echo-9', dossierCount: 5, recoveryAttempt: option === 'hold' && captured }, advantages, bridge: 'freight' } };
  save.galaxy.completedCampaignIds.push(...done);
  return save;
}
async function siege(id, setup, extra = {}) {
  const campaign = CAMPAIGNS.find(entry => entry.id === id), world = WORLDS.find(entry => entry.id === campaign.worldId) || WORLDS[0];
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, colonySiegeV188: setup, ...extra } });
  const engine = run.engine, places = engine.colonySiegeV188?.places;
  const place = (x, facing = 1) => Object.assign(engine.player, { x: x - engine.player.w / 2, y: places.floorY - engine.player.h, vx: 0, vy: 0, grounded: true, depthZ: 0, facing });
  const use = () => { const done = engine.interact(engine.player); tick(engine, .7); return done; };
  const hold = seconds => { engine.keys.add('KeyE'); tick(engine, seconds); engine.keys.delete('KeyE'); };
  return { ...run, campaign, places, place, use, hold, progress: () => engine.colonySiegeV188.progress };
}
// Injection: the marine stays alive (health refilled) while the written waves run.
// With `kill`, creatures that came inside the wall or reached the wall face are shot down (injection: direct kills), as a marine would.
function runUntil(engine, predicate, seconds = 400, step = .5, { kill = false } = {}) {
  for (let t = 0; t < seconds && !predicate() && engine.mission.state === 'active'; t += step) {
    engine.player.health = engine.player.maxHealth || 100; engine.player.downed = false;
    if (kill) for (const enemy of engine.enemies) if (enemy.alive && enemy.colonySiegeV188 && !(enemy.colonySiegeGraceV188 > 0) && (enemy.colonySiegeV188.side === 'in' || enemy.colonySiegeClawSeenV188)) engine.defeatEnemy(enemy, engine.player);
    if (kill) for (const enemy of engine.enemies) if (enemy.colonySiegeClawV188) enemy.colonySiegeClawSeenV188 = true;
    tick(engine, step);
  }
  return predicate();
}

test('siege: ids, phases, rules and the launch setup read from the save', () => {
  assert.deepEqual(COLONY_SIEGE_IDS_V188, ['act5-port-walls', 'act5-evacuation']);
  for (const id of COLONY_SIEGE_IDS_V188) {
    assert.ok(isColonySiegeCampaignV188(id) && ACT5_CAMPAIGNS_V188.some(entry => entry.id === id && entry.templateId === 'colony-multiroute'), id);
    for (const phase of COLONY_SIEGE_PHASES_V188[id]) assert.ok(phase.label.fr && phase.label.en, `${id}:${phase.id}`);
  }
  assert.equal(isColonySiegeCampaignV188('colony-c1'), false); assert.equal(isColonySiegeCampaignV188('colony-l-murs'), false, 'the wall round contract keeps its template');
  assert.equal(R.safeZonePx, 900); assert.equal(R.graceSeconds, 4); assert.equal(R.pxPerMetre, 51);
  // Walls level and Sanaa's turrets become real defence [PROPOSÉ]; the launch bonuses are retired (LC-1, 2026-11-28).
  assert.deepEqual(colonySiegeDefenceV188({ wallsLevel: 0 }), { breachMax: 60, sentries: 1, belts: 3 });
  assert.deepEqual(colonySiegeDefenceV188({ wallsLevel: 3, turrets: true }), { breachMax: 120, sentries: 5, belts: 5 });
  assert.deepEqual(colonyC5LaunchBonusV188(3), { level: 3, ammo: 120, armour: 60 });
  const hold = colonySiegeSetupV188(act5Save({ walls: 2, advantages: ['turrets'], captured: true }), 'act5-port-walls');
  assert.equal(hold.wallsLevel, 2); assert.equal(hold.turrets, true); assert.equal(hold.recoveryAttempt, true); assert.equal(hold.sentries, 3); assert.equal(hold.breachMax, 100);
  assert.equal(colonySiegeSetupV188(act5Save({ option: 'transmit', captured: true }), 'act5-port-walls').recoveryAttempt, false, 'only the Hold line triggers the recovery');
  assert.equal(colonySiegeSetupV188(act5Save({ captured: true, done: ['act5-port-walls'] }), 'act5-port-walls').recoveryAttempt, false, 'a replay has no story effect');
  assert.equal(colonySiegeSetupV188(act5Save({ option: 'cede' }), 'act5-evacuation').recoveryAttempt, false);
  assert.equal(colonySiegeSetupV188(act5Save(), 'colony-c1'), null);
  // Owner decision LC-1 (2026-11-28): no walls bonus at launch, and no +120 from Sanaa in the two siege missions.
  const save = act5Save({ walls: 1, advantages: ['turrets'] }); save.player.ammo = { primary: 10 };
  assert.equal(applyColonyC5LaunchV188(save, 'act5-port-walls').ammo, 0); assert.equal(save.player.ammo.primary, 10);
  assert.equal(applyColonyC5LaunchV188(save, 'act5-port-walls').level, 1, 'the level is still reported');
});

test('siege: pure rules (breach step, gate spawn outside the wall and the safe zone)', () => {
  let step = stepBreachV188({ integrity: 4, max: 100, breached: false }, { clawing: 2, dt: 1 });
  assert.deepEqual(step, { integrity: 0, breached: true, event: 'breached' });
  step = stepBreachV188({ integrity: 40, max: 100, breached: true }, { repairing: true, dt: .5 });
  assert.equal(step.breached, false); assert.equal(step.event, 'sealed', 'a repaired breach above half closes again');
  step = stepBreachV188({ integrity: 30, max: 100, breached: true }, { repairing: true, clawing: 1, dt: .5 });
  assert.equal(step.breached, true); assert.equal(step.integrity, 39, 'clawing and repair add up');
  const x = colonySiegeGateSpawnXV188({ marines: [{ x: 2900 }], wallX: 3099, streetEnd: 5005 });
  assert.ok(x - 2900 >= 900 && x > 3099 + 500);
  assert.equal(colonySiegeGateSpawnXV188({ marines: [{ x: 4400 }], wallX: 3099, streetEnd: 5005 }), null, 'no room: no spawn');
});

test('siege C5: written layer on the colony template, sentries from the portable sentry runtime, waves held at the wall, resume at the phase', async () => {
  const setup = colonySiegeSetupV188(act5Save({ walls: 1 }), 'act5-port-walls');
  const run = await siege('act5-port-walls', setup), { engine, places, place, use, hold, events } = run, pr = run.progress;
  assert.equal(engine.colonySiegePhaseIdV188(), 'prepare'); assert.equal(engine.enemies.length, 0); assert.equal(engine.vehicle.active, false, 'the M577 stays at the quay');
  assert.ok(engine.hordeDirectorV132 === undefined || engine.hordeDirectorV132 === null || engine.hordeDirectorV132.phase === 'exhausted' || engine.hordeDirectorV132.disabled !== false, 'no generic horde');
  assert.ok(places.north < places.shelter && places.shelter < places.wallX, 'north breach, shelter, east gate');
  assert.ok(places.wallX - places.north >= 900 + 400, 'the two breach points are far apart');
  assert.equal(engine.missingExtractionRequirement(), 'LE MUR DOIT TENIR JUSQU’À L’AUBE');
  assert.equal(pr().carried, 1); assert.equal(pr().breaches[0].max, 80);
  // A sentry: deployed on the street inside the wall, a real V86 placeable sentry (cone, ammo, health).
  place(places.wallX + 20); tick(engine, .2); assert.ok(centre(engine.player) < places.wallX, 'the wall stops the marine');
  place(places.wallX - 700); assert.equal(engine.getInteractionPrompt(), 'E  DÉPLOYER UNE SENTINELLE ICI (1)'); use();
  const [sentry] = engine.colonySiegeSentryInstancesV188();
  assert.equal(sentry.catalogId, 'equipment-020-portable-sentry'); assert.equal(sentry.kind, 'sentry'); assert.equal(sentry.status, 'deployed');
  assert.equal(sentry.ammo, 150); assert.equal(sentry.facing, 1);
  assert.equal(engine.colonySiegePhaseIdV188(), 'dusk', 'the last sentry mounted starts the night');
  assert.equal(engine.checkpoint.id, 'act5-port-walls-dusk');
  // Pivot, then back.
  place(centre(sentry)); assert.match(engine.getInteractionPrompt(), /PIVOTER LA SENTINELLE/); use(); assert.equal(sentry.facing, -1); use(); assert.equal(sentry.facing, 1);
  // The first wave: spawns outside the wall, at least 900 px from the marine, 4 s grace; held at the wall face.
  place(places.wallX - 200);
  assert.ok(runUntil(engine, () => events.some(event => event.type === 'colony-siege-spawn-v188'), 40, .25));
  const spawn = events.find(event => event.type === 'colony-siege-spawn-v188'), enemy = engine.enemies.find(item => item.id === spawn.enemyId);
  assert.ok(spawn.x > places.wallX && Math.abs(spawn.x - centre(engine.player)) >= 900, `spawn at ${spawn.x}`);
  const x0 = enemy.x; tick(engine, 2); assert.equal(enemy.x, x0, 'frozen during the grace');
  // Injection: the creature reaches the wall; it is held there and claws the gate.
  tick(engine, 2.1); enemy.health = enemy.maxHealth = 99999; // injection: a creature the sentry cannot kill during the check
  Object.assign(enemy, { x: places.wallX - 80 }); tick(engine, .5);
  assert.ok(enemy.x >= places.wallX + R.breach.face - .01, 'held at the wall face'); const clawed = pr().breaches[0].integrity;
  assert.ok(clawed < 80, 'the gate is clawed');
  // Repair from inside (held E), paused by a hit, never reset.
  for (const other of engine.enemies) engine.defeatEnemy(other, engine.player);
  engine.enemies = engine.enemies.filter(item => item.alive);
  place(places.wallX - 40); assert.match(engine.getInteractionPrompt(), /RENFORCER LA PORTE EST/); engine.interact(engine.player);
  engine.colonySiegeV188.lastHitAt = engine.mission.elapsed; hold(.3); // injection: a hit
  assert.equal(Math.round(pr().breaches[0].integrity * 10), Math.round(clawed * 10), 'a hit pauses the repair');
  engine.colonySiegeV188.lastHitAt = -Infinity; hold(1); assert.ok(pr().breaches[0].integrity > clawed);
  // Resume: the phase snapshot holds one sentry (its state at the phase start) and lands at the checkpoint.
  const saved = engine.captureResumeState();
  assert.equal(saved.colonySiegeV188.phase, 1); assert.equal(saved.colonySiegeV188.progress.sentries.length, 1);
  const resumed = await siege('act5-port-walls', setup, { resumeState: saved });
  assert.equal(resumed.engine.lastResumeResult.applied, true); assert.equal(resumed.engine.colonySiegePhaseIdV188(), 'dusk');
  assert.equal(resumed.engine.colonySiegeSentryInstancesV188().length, 1, 'the sentry comes back on the wall');
  assert.ok(Math.abs(centre(resumed.engine.player) - (places.wallX - 320)) < 2);
  // Retry: no live siege spawn survives, the sentry is rebuilt from the snapshot.
  engine.failMission('marine-a-terre'); assert.equal(engine.restartFromCheckpoint(), true);
  assert.ok(!engine.enemies.some(item => item.colonySiegeV188)); assert.equal(engine.colonySiegeSentryInstancesV188().length, 1);
  assert.equal(engine.colonySiegeSentryInstancesV188()[0].ammo, 150);
});

test('siege C5: breach, north breach behind the wall, ammo belts, sentry repair, flares, the recovery attempt, dawn and the record', async () => {
  const save = act5Save({ walls: 0, captured: true });
  const setup = colonySiegeSetupV188(save, 'act5-port-walls');
  const run = await siege('act5-port-walls', setup), { engine, places, place, use, hold, events } = run, pr = run.progress;
  assert.ok(pr().recovery?.due);
  place(places.wallX - 700); use();
  const [sentry] = engine.colonySiegeSentryInstancesV188();
  // The gate breaks under the claws: creatures pass, the breach is announced and counted.
  pr().breaches[0].integrity = 1; // injection: a gate almost broken
  place(places.wallX - 600);
  assert.ok(runUntil(engine, () => pr().breaches[0].breached, 60, .25), 'the gate gives way');
  assert.equal(pr().breachEvents, 1); assert.ok(events.some(event => event.type === 'colony-siege-breached-v188' && event.breach === 'gate'));
  // Repaired above half: it closes again.
  for (const enemy of engine.enemies) engine.defeatEnemy(enemy, engine.player);
  place(places.wallX - 40); engine.interact(engine.player); engine.colonySiegeV188.lastHitAt = -Infinity; hold(2.2);
  assert.equal(pr().breaches[0].breached, false);
  // Ammunition: a belt from the crate reloads a sentry; the repair rebuilds a destroyed one.
  sentry.ammo = 12; place(places.crate); assert.match(engine.getInteractionPrompt(), /BANDE DE MUNITIONS \(3\)/); use();
  place(centre(sentry)); assert.match(engine.getInteractionPrompt(), /RECHARGER LA SENTINELLE · 12\/150/); use(); assert.equal(sentry.ammo, 150); assert.equal(pr().belts, 2);
  engine.damagePlaceableV86(sentry.instanceId, 500); assert.equal(sentry.status, 'destroyed');
  place(centre(sentry)); assert.match(engine.getInteractionPrompt(), /REMONTER LA SENTINELLE/); engine.interact(engine.player); hold(3.2);
  assert.equal(sentry.status, 'deployed'); assert.equal(sentry.health, sentry.maxHealth);
  // A flare over the depot road.
  place(places.flares); assert.match(engine.getInteractionPrompt(), /FUSÉE ÉCLAIRANTE \(3\)/); use();
  assert.equal(pr().flares, 2); assert.ok(pr().flare.x > places.wallX);
  // Dusk ends; the north phase gathers creatures behind the north wall; they never come through within 900 px of a marine.
  for (const enemy of engine.enemies) engine.defeatEnemy(enemy, engine.player);
  place(places.wallX - 300);
  assert.ok(runUntil(engine, () => engine.colonySiegePhaseIdV188() === 'north', 300));
  assert.equal(engine.checkpoint.id, 'act5-port-walls-north');
  assert.ok(runUntil(engine, () => pr().breaches[1].pending > 0, 60, .25), 'gathering behind the north wall');
  pr().breaches[1].integrity = 1; place(places.north + 300);
  assert.ok(runUntil(engine, () => pr().breaches[1].breached, 30, .25));
  tick(engine, 3); assert.ok(!engine.enemies.some(enemy => enemy.alive && enemy.colonySiegeV188?.side === 'in' && Math.abs(centre(enemy) - places.north) < 10), 'held while a marine is within 900 px');
  place(places.wallX - 100); tick(engine, 2);
  const through = engine.enemies.find(enemy => enemy.alive && Math.abs(centre(enemy) - places.north) < 60);
  assert.ok(through, 'they come through once the marine is far'); assert.ok(through.colonySiegeGraceV188 > 0);
  // Creatures in the shelter cost colonists (losses recorded).
  Object.assign(through, { x: places.shelter - through.w / 2, colonySiegeGraceV188: 0 }); through.speed = 0;
  for (let i = 0; i < 10; i++) { through.x = places.shelter - through.w / 2; tick(engine, .5); }
  assert.ok(pr().losses >= 1, 'a creature in the shelter costs colonists');
  // Finish the north phase, then the last wave with the recovery attempt aboard the Tantalus.
  assert.ok(runUntil(engine, () => engine.colonySiegePhaseIdV188() === 'last', 400, .5, { kill: true }));
  assert.ok(pr().recovery.started); assert.match(engine.colonySiegeHudLinesV188().join(' '), /LABORATOIRE DU TANTALUS/);
  place(places.link); assert.match(engine.getInteractionPrompt(), /VERROUILLER LE LABORATOIRE DU TANTALUS/); engine.interact(engine.player);
  engine.colonySiegeV188.lastHitAt = -Infinity;
  for (let i = 0; i < 30 && !pr().recovery.result; i++) { engine.player.health = 100; engine.colonySiegeV188.lastHitAt = -Infinity; hold(.2); }
  assert.equal(pr().recovery.result, 'repelled');
  assert.ok(runUntil(engine, () => engine.colonySiegePhaseIdV188() === 'dawn', 500, .5, { kill: true }));
  assert.equal(engine.missingExtractionRequirement(), ''); assert.equal(engine.objectiveState.complete, true);
  assert.ok(Math.abs(engine.objective.x + 34 - places.quay) < 2, 'dawn: extraction at the quay');
  const result = engine.colonySiegeResultV188();
  assert.equal(result.recovery, 'repelled'); assert.ok(result.losses >= 1); assert.equal(result.breaches >= 2, true);
  // The record is additive and read by the roll call, the ending and the epilogue.
  const before = act5RollCallV188(save);
  assert.ok(applyAct5SiegeResultV188(save, { success: true, campaignId: 'act5-port-walls', result }));
  assert.equal(act5SiegeV188(save).losses, result.losses); assert.equal(act5RollCallV188(save), Math.max(0, before - result.losses));
  assert.equal(applyAct5SiegeResultV188(save, { success: true, campaignId: 'act5-port-walls', result }), null, 'once');
  assert.equal(act5CreatureTakenV188(save), false);
  assert.deepEqual(normalizeAct5V188(JSON.parse(JSON.stringify(save.storyCampaignV188.act5))).siegeV188, save.storyCampaignV188.act5.siegeV188);
  assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(save))).storyCampaignV188.act5.siegeV188, save.storyCampaignV188.act5.siegeV188, 'kept through migration');
});

test('siege C5: an unlocked laboratory loses the creature; ending and epilogue say so; older saves are unchanged', () => {
  const save = act5Save({ captured: true });
  const result = { campaignId: 'act5-port-walls', losses: 2, breaches: 1, sentriesLost: 0, recovery: 'taken' };
  assert.equal(applyAct5SiegeResultV188(save, { success: false, campaignId: 'act5-port-walls', result }), null);
  assert.equal(applyAct5SiegeResultV188(save, { success: true, campaignId: 'act5-port-walls', result: { ...result, replay: true } }), null, 'a replay records nothing');
  assert.equal(applyAct5SiegeResultV188(save, { success: true, campaignId: 'act5-port-walls', result }).recovery, 'taken');
  assert.equal(act5CreatureTakenV188(save), true);
  save.storyCampaignV188.act5.phase = 'epilogue';
  assert.match(act5EndingSummaryV188(save, 'fr').lines.join(' '), /emporte la créature/);
  assert.match(act5EndingSummaryV188(save, 'en').lines.join(' '), /takes the creature away/);
  assert.match(act5EpilogueV188(save, 'fr').find(fact => fact.id === 'creature').text, /cellule du laboratoire est vide/);
  // An older save (no siegeV188): the previous texts and roll call.
  const old = act5Save({ captured: true }); old.storyCampaignV188.act5.phase = 'epilogue';
  assert.match(act5EndingSummaryV188(old, 'fr').lines.join(' '), /L’équipage la repousse/);
  assert.equal(act5SiegeV188(old), null);
  assert.equal(act5RollCallV188(old), 4 + 4, 'M577 colonists + late colonists, nothing removed');
  // Transmit line: no recovery recorded even if the creature was captured.
  const transmit = act5Save({ option: 'transmit', captured: true });
  assert.equal(applyAct5SiegeResultV188(transmit, { success: true, campaignId: 'act5-port-walls', result }).recovery, null);
  // The evacuation belongs to the Cede line only.
  assert.equal(applyAct5SiegeResultV188(act5Save({ option: 'hold' }), { success: true, campaignId: 'act5-evacuation', result: { ...result, campaignId: 'act5-evacuation' } }), null);
});

test('evacuation: three columns walk to the boarding zone, halt before a creature, board while the zone is clear, losses counted', async () => {
  const save = act5Save({ option: 'cede', advantages: ['turrets'] });
  const setup = colonySiegeSetupV188(save, 'act5-evacuation');
  const run = await siege('act5-evacuation', setup), { engine, places, place, use, events } = run, pr = run.progress;
  assert.equal(engine.colonySiegePhaseIdV188(), 'column-1'); assert.equal(pr().carried, 3); assert.equal(pr().civilians.length, 12);
  assert.ok(Math.abs(engine.objective.x + 34 - places.zone.x1) < 2, 'the last departure stands at the boarding zone');
  assert.equal(engine.missingExtractionRequirement(), 'DERNIER DÉPART NON EMBARQUÉ');
  place(places.shelter); assert.equal(engine.getInteractionPrompt(), 'E  DONNER LE DÉPART DE LA COLONNE 1/3'); use();
  assert.deepEqual(pr().civilians.filter(entry => entry.group === 1).map(entry => entry.state), ['walk', 'walk', 'walk', 'walk']);
  // A creature just ahead of the column halts it (injection: a creature placed 150 px ahead, out of its grace).
  const lead = pr().civilians[0];
  const enemy = engine.spawnColonySiegeEnemyV188('drone', lead.x + 150, { side: 'in', plan: 'column-1-road' });
  enemy.colonySiegeGraceV188 = 0; enemy.speed = 0; tick(engine, .3);
  assert.ok(pr().civilians.some(entry => entry.state === 'halt')); assert.equal(engine.colonySiegeHudLinesV188()[1], 'COLONNE 1 · ARRÊTÉE');
  // In reach, it takes a colonist.
  enemy.x = lead.x - enemy.w / 2; tick(engine, .2);
  assert.equal(pr().losses, 1); assert.ok(events.some(event => event.type === 'colony-siege-loss-v188'));
  engine.defeatEnemy(enemy, engine.player);
  // Escort the column (the marine walks with it), then hold the zone while it boards.
  for (let i = 0; i < 200 && engine.colonySiegePhaseIdV188() === 'column-1'; i++) {
    const walking = pr().civilians.filter(entry => entry.group === 1 && ['walk', 'halt'].includes(entry.state));
    place(walking.length ? Math.max(...walking.map(entry => entry.x)) + 120 : places.zone.x0);
    for (const other of engine.enemies) if (other.alive && Math.abs(centre(other) - centre(engine.player)) < 1200) engine.defeatEnemy(other, engine.player);
    engine.player.health = 100; tick(engine, .5);
  }
  assert.equal(engine.colonySiegePhaseIdV188(), 'board-1'); assert.equal(engine.checkpoint.id, 'act5-evacuation-board-1');
  place(places.zone.x0 - 100);
  for (let i = 0; i < 300 && engine.colonySiegePhaseIdV188() === 'board-1'; i++) {
    for (const other of engine.enemies) if (other.alive && other.colonySiegeGraceV188 <= 0) engine.defeatEnemy(other, engine.player);
    engine.player.health = 100; tick(engine, .5);
  }
  assert.equal(engine.colonySiegePhaseIdV188(), 'column-2'); assert.equal(pr().departures, 1); assert.equal(pr().boarded, 3);
  // The remaining columns, then the last departure.
  for (const group of [2, 3]) {
    place(places.shelter); use();
    for (let i = 0; i < 600 && engine.colonySiegePhaseIdV188() !== (group === 3 ? 'extract' : `column-${group + 1}`); i++) {
      const walking = pr().civilians.filter(entry => entry.group === group && ['walk', 'halt'].includes(entry.state));
      place(walking.length ? Math.max(...walking.map(entry => entry.x)) + 120 : places.zone.x0 - 100);
      for (const other of engine.enemies) if (other.alive && other.colonySiegeGraceV188 <= 0) engine.defeatEnemy(other, engine.player);
      engine.player.health = 100; tick(engine, .5);
    }
  }
  assert.equal(engine.colonySiegePhaseIdV188(), 'extract'); assert.equal(pr().departures, 3); assert.equal(pr().boarded, 11);
  assert.equal(engine.missingExtractionRequirement(), '');
  for (const event of events.filter(entry => entry.type === 'colony-siege-spawn-v188')) assert.ok(event.x >= places.drop + 200);
  const result = engine.colonySiegeResultV188();
  assert.equal(result.losses, 1); assert.equal(result.boarded, 11); assert.equal(result.recovery, null);
  assert.equal(applyAct5SiegeResultV188(save, { success: true, campaignId: 'act5-evacuation', result }).losses, 1);
});

test('siege: chain position, admission, catalogue and dev launcher', () => {
  const runtime = read('src/game-production-runtime.js');
  assert.match(runtime, /withArbiterCampaignRuntimeV190\(withColonySiegeV188\((?:withZeroGravityV188\()?withAnnexMissionsV188\(withStoryQuaiNordV188\(withAddedMissionsV188\(withFieldEquipmentV188\(withMagazineRecoveryWorldV168\(/);
  assert.match(runtime, /withFootstepCuesV188\(withColonyMissionLevelsV188\(withMissionObjectivePanelV188\(/, 'pinned adjacencies kept');
  assert.match(runtime, /withTensionDirectorV188\(withQueensMissionLevelsV188\(withArbiterCampaignRuntimeV190\(/);
  assert.match(read('sw.js'), /'\/src\/colony-siege-v188\.js'/);
  assert.match(read('src/app.js'), /colonySiegeV188: colonySiegeSetupV188\(saveSystem\.data, campaign\.id\)/);
  assert.match(read('src/app.js'), /applyAct5SiegeResultV188\(candidate, \{ success: resolvedSuccess, campaignId: operation\.campaignId, result: engine\.colonySiegeResultV188\?\.\(\) \|\| null \}\)/);
  for (const text of ['Monter les sentinelles sur le mur', 'Tenir la porte est', 'E  TIRER UNE FUSÉE ÉCLAIRANTE ({0})', 'PORTE EST {0} % · BRÈCHE NORD {1} %',
    'E  DONNER LE DÉPART DE LA COLONNE {0}/3', 'EMBARQUEMENT SUSPENDU · ZONE MENACÉE', 'LE MUR DOIT TENIR JUSQU’À L’AUBE'])
    assert.ok(EN_CATALOG_V185[text] || EN_PATTERNS_V185[text], `EN: ${text}`);
  const dev = read('devtools/dev-catalog-v188.js');
  assert.match(dev, /act5-port-walls/); assert.match(dev, /act5-evacuation/);
});
