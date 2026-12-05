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
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, ENEMIES, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { buildBlackCocoonLevelV121 } from '../src/black-cocoon-runtime-v121.js';
import { ADDED_DEPOT_COVER_PROPS_V188, ADDED_DEPOT_COVER_RULES_V188, ADDED_DEPOT_COVER_LINES_V188, addedDepotCoverV188 } from '../src/added-missions-runtime-v188.js';
import { CRAWLER_CASTE_V188, crawlerAmbientTotalV188 } from '../src/crawler-caste-v188.js';
import { resolveMissionRegisterV188 } from '../src/mission-register-v188.js';
import { resolveHumanAtlasGeometryV133 } from '../src/human-visual-contract-v133.js';
import { HUB_CREW_SMARTGUN_SIGHT_V188, hubCrewSmartgunHeadV188, drawHubCrewSmartgunSightV188, drawHubCrewNpcWithSightV188, squadCrewIdentityPainterV188, SQUAD_CREW_LIKENESS_V188 } from '../src/squad-crew-likeness-v188.js';
import { smartgunHeadSightGeometryV188, M56_HEAD_SIGHT_SLOT_V188 } from '../src/held-grip-styles-v188.js';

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
  // C1 (Action, 3 allowed): its whole port corridor is a depth-hold section (x 320-4770) holding every vent, so the LD-7
  // rule « never inside or above a depth hold » keeps it at none — unchanged by LD-7b (owner question LD-7c).
  const c1 = await launch('colony-c1');
  assert.equal(c1.engine.crawlerAmbientV188.total, 3);
  assert.equal(runAmbient(c1, 100).spawns.length, 0);
  assert.ok(c1.engine.missionDepthSectionV188.x0 < Math.min(...c1.engine.vents.map(vent => vent.x)));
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
