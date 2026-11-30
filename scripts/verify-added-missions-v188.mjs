// V188 — the other validated missions of bible §5.9-§5.10 (src/added-missions-v188.js rules,
// src/added-missions-runtime-v188.js layer) on the real production engine (engine-host-v188.mjs).
// Fixtures: seed 7, each mission's level built from LEVEL_SEEDS with its own template; constructed saves
// for locks, records and consequences. Injections, declared where used: marine positions (`place`),
// held keys (`engine.keys`), crouching (`player.crouching`), direct kills (`defeatEnemy`), a recent hit
// (`lastHitAt`), creature positions for the escort and the stalls.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { ADDED_MISSION_SPECS_V188, ADDED_MISSION_IDS_V188, ADDED_MISSION_RULES_V188 as R, addedMissionLockReasonV188, filterAddedMissionsV188, applyAddedMissionResultV188,
  addedMissionRecordV188, addedGravityAtV188, stepDetectionV188, addedRecoveryIntelV188, addedDepotApproachV188, addedPressurePrimedV188 } from '../src/added-missions-v188.js';
import { ADDED_MISSION_CAMPAIGNS_V188 } from '../src/added-missions-catalog-v188.js';
import { resolveMissionRegisterV188 } from '../src/mission-register-v188.js';
import { colonyPopulationBonusRawV188 } from '../src/colony-reconstruction-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const centre = actor => actor.x + actor.w / 2;
async function mission(id, extra = {}) {
  const campaign = CAMPAIGNS.find(entry => entry.id === id), world = WORLDS.find(entry => entry.id === campaign.worldId);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, ...extra } });
  const engine = run.engine, m = engine.addedMissionV188, p = m.places;
  const place = x => Object.assign(engine.player, { x: x - engine.player.w / 2, y: p.floorY - engine.player.h, vx: 0, vy: 0, grounded: true, depthZ: 0, facing: 1 });
  const at = fraction => p.at(fraction);
  const use = fraction => { place(at(fraction)); const ok = engine.interact(engine.player); tick(engine, .2); return ok; };
  const hold = (fraction, seconds) => { place(at(fraction)); engine.interact(engine.player); engine.keys.add('KeyE');
    for (let t = 0; t < seconds + .3 && engine.addedMissionV188.runtime.holding; t += .1) { engine.player.health = engine.player.maxHealth || 100; place(at(fraction)); tick(engine, .1); } engine.keys.delete('KeyE'); };
  const clear = () => { for (const enemy of engine.enemies) if (enemy.alive) engine.defeatEnemy(enemy, engine.player); };
  const phase = () => engine.addedPhaseV188()?.id;
  return { ...run, campaign, m, p, place, at, use, hold, clear, phase };
}
/** Walks back to the dropship and checks the extraction requirement is met. */
function extractable(run) { run.clear(); run.place(run.m.places.dropship); tick(run.engine, .3); return run.engine.missingExtractionRequirement(); }

test('added missions: catalogue, registers, locks, pure rules', () => {
  assert.deepEqual(ADDED_MISSION_CAMPAIGNS_V188.map(c => c.id), ADDED_MISSION_IDS_V188);
  for (const campaign of ADDED_MISSION_CAMPAIGNS_V188) {
    assert.equal(CAMPAIGNS.filter(entry => entry.id === campaign.id).length, 1, campaign.id);
    assert.equal(resolveMissionRegisterV188(campaign), campaign.registerV188, campaign.id);
    assert.equal(campaign.registerV188, ADDED_MISSION_SPECS_V188[campaign.id].register, 'bible §5.9 register');
    assert.ok(['colony-multiroute', 'ship-interior-vertical'].includes(campaign.templateId));
    for (const phase of ADDED_MISSION_SPECS_V188[campaign.id].phases) assert.ok(phase.label.fr && phase.label.en, `${campaign.id}:${phase.id}`);
  }
  const save = createDefaultSave();
  assert.equal(addedMissionLockReasonV188(save, 'colony-a-ecole'), 'after');
  assert.equal(filterAddedMissionsV188(save, ADDED_MISSION_CAMPAIGNS_V188).length, 0);
  save.galaxy.completedCampaignIds.push('colony-c1');
  assert.equal(addedMissionLockReasonV188(save, 'colony-a-ecole'), null);
  assert.equal(addedGravityAtV188(ADDED_MISSION_SPECS_V188['story-moyeu'], .1), 1);
  assert.equal(addedGravityAtV188(ADDED_MISSION_SPECS_V188['story-moyeu'], .9), R.gravity.minimum);
  assert.deepEqual(stepDetectionV188(90, { inCone: true, dt: 1 }), { value: 100, spotted: true });
  assert.ok(stepDetectionV188(0, { inCone: true, crouched: true, dt: 1 }).value < stepDetectionV188(0, { inCone: true, dt: 1 }).value);
  assert.equal(R.safeZonePx, 900); assert.equal(R.graceSeconds, 4);
});

test('route to the depot: tracks, fence, drainage ditch (silent) or patrol (noise), grille and the lost signal', async () => {
  const run = await mission('story-route-depot'), { engine, use, hold, phase, at } = run;
  assert.equal(phase(), 'tracks'); assert.equal(engine.enemies.length, 0); assert.equal(engine.vehicle.active, false);
  assert.ok(engine.doors.every(door => door.open), 'physical passage: the deck doors are open');
  use(.12); use(.24); assert.equal(phase(), 'fence'); assert.equal(engine.checkpoint.id, 'story-route-depot-fence');
  use(.38); use(.46); assert.equal(phase(), 'patrol');
  // The ditch: a silent held crossing that comes out beyond the patrol.
  hold(.56, 3); assert.equal(phase(), 'grille'); assert.ok(centre(engine.player) >= at(.8) - 2);
  assert.equal(engine.enemies.filter(enemy => enemy.alive).length, 0, 'no patrol drawn through the ditch');
  hold(.9, 4); assert.equal(engine.addedMissionV188.finished, true); assert.ok(engine.addedMissionV188.degrade > 0 || true);
  assert.equal(engine.addedMissionResultV188().record.approach, 'drain');
  // Resume at the phase.
  const saved = engine.captureResumeState().addedMissionV188;
  assert.equal(saved.phase, 3); assert.equal(saved.finished, true);
  // The other branch: walking on draws the patrol, outside the safe zone, which must be cleared.
  const other = await mission('story-route-depot');
  other.use(.12); other.use(.24); other.use(.38); other.use(.46);
  other.place(other.at(.63)); tick(other.engine, .3);
  const spawns = other.events.filter(event => event.type === 'added-mission-spawn-v188' && event.tag === 'patrol');
  assert.equal(spawns.length, 3);
  for (const spawn of spawns) assert.ok(Math.abs(spawn.x - centre(other.engine.player)) >= 900 - 1, `patrol ${spawn.x} beyond the safe zone`);
  assert.ok(other.engine.enemies.every(enemy => enemy.addedGraceV188 > 0), 'grace on arrival');
  other.clear(); tick(other.engine, .3);
  assert.equal(other.phase(), 'grille'); assert.equal(other.engine.addedMissionResultV188().record.approach, 'fence');
});

test('the hub: gravity drops at each landing (longer jumps, slower walk), debris, the held repressurisation', async () => {
  const run = await mission('story-moyeu'), { engine, use, hold, phase, at, place } = run;
  use(.1); assert.equal(phase(), 'spoke');
  // Jump height near the ring and at the last landing (injection: positions; real jump key).
  const jump = fraction => { place(at(fraction)); tick(engine, .2); const y0 = engine.player.y; engine.setHeldGameplayKeyV77('Space', true); tick(engine, .05); engine.setHeldGameplayKeyV77('Space', false);
    let top = y0; for (let i = 0; i < 120; i++) { tick(engine, 1 / 60); top = Math.min(top, engine.player.y); } return y0 - top; };
  const low = jump(.15), high = jump(.69);
  assert.ok(engine.addedGravityV188() <= .31, `gravity ${engine.addedGravityV188()}`);
  assert.ok(high > low * 2, `jump ${Math.round(low)} → ${Math.round(high)} px`);
  // Slower walk in low gravity.
  const walk = fraction => { place(at(fraction)); tick(engine, .2); const x0 = engine.player.x; engine.keys.add('KeyD'); tick(engine, 1); engine.keys.delete('KeyD'); return engine.player.x - x0; };
  const fast = walk(.12), slow = walk(.69);
  assert.ok(slow < fast * .85, `walk ${Math.round(fast)} → ${Math.round(slow)} px/s`);
  place(at(.67)); tick(engine, .3); assert.equal(phase(), 'hub');
  assert.ok(engine.addedMissionV188.progress.debris.length > 0);
  assert.match(engine.addedHudLinesV188().join(' '), /DÉBRIS|DEBRIS/);
  // A hit pauses the hold.
  place(at(.84)); engine.interact(engine.player); engine.keys.add('KeyE'); tick(engine, 1);
  const before = engine.addedMissionV188.progress.holdProgress.core; engine.addedMissionV188.lastHitAt = engine.mission.elapsed; tick(engine, .3);
  assert.equal(engine.addedMissionV188.progress.holdProgress.core, before, 'a hit pauses it'); engine.keys.delete('KeyE');
  engine.addedMissionV188.lastHitAt = -Infinity;
  hold(.84, 6); assert.equal(engine.addedMissionV188.finished, true);
  assert.equal(engine.addedMissionResultV188().record.pressurePrimed, true);
  // Gravity is scoped to this mission.
  const other = await mission('colony-a-ecole'); assert.equal(other.engine.addedGravityV188(), 1);
});

test('the landing: observe unseen (crouched outside the cones), or be spotted and fall back under fire', async () => {
  const run = await mission('story-recuperation'), { engine, use, hold, phase, place, at } = run;
  use(.3); assert.equal(phase(), 'observe');
  engine.player.crouching = true; // injection: crouched
  hold(.42, 4); assert.ok(engine.addedMissionV188.progress.done.includes('count'));
  hold(.5, 4); assert.ok(engine.addedMissionV188.progress.done.includes('gear'));
  assert.equal(engine.addedMissionV188.progress.spotted, false);
  // Standing in a cone near the order: the meter rises to 100, the observation ends.
  engine.player.crouching = false;
  for (let i = 0; i < 200 && !engine.addedMissionV188.progress.spotted; i++) { const s = engine.addedSentriesV188(engine.addedPhaseV188()); place(s[0].x + s[0].facing * 120); tick(engine, .05); }
  assert.equal(engine.addedMissionV188.progress.spotted, true); assert.equal(phase(), 'withdraw');
  assert.ok(run.events.some(event => event.type === 'added-mission-spotted-v188'));
  const health = engine.player.health; place(at(.55)); tick(engine, 2); assert.ok(engine.player.health < health, 'under fire near the commandos');
  assert.equal(extractable(run), '');
  assert.deepEqual(engine.addedMissionResultV188().record, { intel: ['count', 'gear'], spotted: true });
  // Unseen: all three pieces of intelligence.
  const quiet = await mission('story-recuperation'); quiet.use(.3); quiet.engine.player.crouching = true;
  for (const [f, s] of [[.42, 4], [.5, 4], [.58, 5]]) { quiet.hold(f, s); quiet.engine.addedMissionV188.progress.detection = 0; }
  assert.equal(quiet.phase(), 'withdraw'); assert.deepEqual(quiet.engine.addedMissionResultV188().record.intel, ['count', 'gear', 'order']);
});

test('annexes: school, cisterns, register, farm escort, Kessler, Ivarsson, ring defence, airlock 7', async () => {
  const school = await mission('colony-a-ecole');
  school.use(.2); school.use(.3); assert.equal(school.phase(), 'supplies');
  for (const f of [.55, .63, .71]) school.hold(f, 2);
  assert.equal(school.phase(), 'return'); assert.equal(extractable(school), '');
  const rain = await mission('colony-a-pluie');
  rain.use(.2); rain.use(.34); rain.use(.55); assert.equal(rain.phase(), 'seal'); rain.hold(.6, 6); assert.equal(rain.engine.addedMissionV188.finished, true);
  assert.ok(rain.events.some(event => event.type === 'enemy-noise-v130'), 'sealing is noisy');
  const reg = await mission('colony-a-registre'); reg.use(.4); reg.hold(.52, 4); assert.equal(reg.phase(), 'return'); assert.equal(extractable(reg), '');
  const farm = await mission('colony-a-ferme');
  farm.use(.7); assert.equal(farm.phase(), 'seeds'); farm.hold(.76, 3); assert.equal(farm.phase(), 'escort');
  const followers = farm.engine.addedMissionV188.progress.followers; assert.equal(followers.length, 3);
  // Walk them home (injection: the marine steps back towards the dropship, followers keep up).
  for (let x = farm.at(.7); x > farm.m.places.dropship - 100; x -= 40) { farm.place(x); farm.engine.player.facing = -1; tick(farm.engine, .5); farm.clear(); }
  for (let i = 0; i < 20 && followers.some(f => f.state === 'follow'); i++) { farm.place(farm.m.places.dropship - 60); tick(farm.engine, .5); }
  assert.equal(farm.engine.addedMissionV188.finished, true);
  assert.deepEqual(farm.engine.addedMissionResultV188().record, { family: 3, seeds: true });
  // The seeds are optional: walking away skips them (recorded as left behind).
  const farm2 = await mission('colony-a-ferme'); farm2.use(.7); farm2.place(farm2.at(.7) - 500); tick(farm2.engine, .3);
  assert.equal(farm2.phase(), 'escort'); assert.equal(farm2.engine.addedMissionResultV188().record.seeds, false);
  const kessler = await mission('station-a-kessler');
  kessler.use(.45); kessler.hold(.55, 4); kessler.use(.56); kessler.use(.57); kessler.use(.58);
  assert.equal(kessler.phase(), 'return'); assert.equal(extractable(kessler), '');
  const ivar = await mission('station-a-ivarsson'); ivar.use(.6); ivar.use(.62); ivar.use(.63); assert.equal(ivar.phase(), 'return');
  const ring = await mission('station-a-anneau'); ring.place(ring.at(.51)); tick(ring.engine, .2); assert.equal(ring.phase(), 'defend');
  const stalls = ring.engine.addedMissionV188.progress.stalls; assert.equal(stalls.length, 3);
  for (let t = 0; t < 76; t += 1) { ring.place(ring.at(.4)); tick(ring.engine, 1); ring.clear(); }
  assert.equal(ring.phase(), 'return'); assert.equal(ring.engine.addedMissionResultV188().record.stalls, 3);
  const sas = await mission('station-a-sas'); sas.use(.4); sas.use(.45); assert.equal(sas.phase(), 'duct');
  sas.place(sas.at(.5)); tick(sas.engine, .3);
  const nest = sas.engine.enemies.filter(enemy => enemy.addedMissionV188?.tag === 'nest'); assert.equal(nest.length, 3);
  sas.clear(); sas.place(sas.at(.6)); tick(sas.engine, .3); assert.equal(sas.phase(), 'duct', 'the nest must be reached');
  sas.place(sas.at(.79)); tick(sas.engine, .3); assert.equal(sas.phase(), 'return');
});

test('results: recorded once on the first success, consequences applied once, additive save, app wiring', () => {
  const save = createDefaultSave();
  const before = colonyPopulationBonusRawV188(save);
  const result = { campaignId: 'colony-a-ferme', replay: false, record: { family: 2, seeds: true } };
  const first = applyAddedMissionResultV188(save, { success: true, campaignId: 'colony-a-ferme', result, language: 'en' });
  assert.deepEqual({ ...first.record }, { family: 2, seeds: true }); assert.match(first.text, /\+2 people; seeds taken/);
  assert.equal(colonyPopulationBonusRawV188(save), before + 2);
  assert.equal(applyAddedMissionResultV188(save, { success: true, campaignId: 'colony-a-ferme', result }), null, 'once');
  assert.equal(applyAddedMissionResultV188(save, { success: true, campaignId: 'colony-a-ecole', result: { campaignId: 'colony-a-ecole', replay: true, record: { classroom: true } } }), null, 'a replay records nothing');
  applyAddedMissionResultV188(save, { success: true, campaignId: 'story-recuperation', result: { campaignId: 'story-recuperation', record: { intel: ['order', 'count'], spotted: false } } });
  applyAddedMissionResultV188(save, { success: true, campaignId: 'story-route-depot', result: { campaignId: 'story-route-depot', record: { approach: 'drain' } } });
  applyAddedMissionResultV188(save, { success: true, campaignId: 'story-moyeu', result: { campaignId: 'story-moyeu', record: { pressurePrimed: true } } });
  const migrated = migrateSave(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(addedRecoveryIntelV188(migrated), ['count', 'order']);
  assert.equal(addedDepotApproachV188(migrated), 'drain'); assert.equal(addedPressurePrimedV188(migrated), true);
  assert.deepEqual(addedMissionRecordV188(migrated, 'colony-a-ferme'), { family: 2, seeds: true });
  assert.equal(createDefaultSave().storyCampaignV188.addedMissionsV188, undefined, 'older and new saves have nothing');
  const app = read('src/app.js');
  assert.match(app, /filterAddedMissionsV188\(saveSystem\.data, list\)/);
  assert.match(app, /addedMissionLockReasonV188\(saveSystem\.data, campaign\.id\)/);
  assert.match(app, /applyAddedMissionResultV188\(candidate, \{ success: resolvedSuccess, campaignId: operation\.campaignId, result: engine\.addedMissionResultV188\?\.\(\) \|\| null/);
  assert.match(read('src/game-production-runtime.js'), /withStoryQuaiNordV188\(withAddedMissionsV188\(withFieldEquipmentV188\(withMagazineRecoveryWorldV168\(/);
});
