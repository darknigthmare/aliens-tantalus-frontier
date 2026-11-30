// V188 — owner decision V-7b of 2026-11-29: a second, purpose-built entry for the dedicated levels where it is
// credible: S4 « Le hub Asphodèle » by the aft service airlock (ship-extraction node, docking collar) and 2.1
// « Relais Gorge-Seize » by the east flight platform (colony-extraction node, UD-4L ramp, east storm shutter).
// The other dedicated levels keep one site, with their reason (LANDING_SINGLE_SITE_REASONS_V188).
// Checklist (AGENTS.md, levels): logical access (locks unchanged), physical passage (the marine walks from the
// site to the first objective with real held keys), arrival (spawn and insertion checkpoint at the site), round
// trip (walk back to the site, extraction reachable), resume (phase checkpoint restored with the site option),
// safe zone 900 px and 4 s grace for every authored spawn, one checkpoint per phase.
// Fixtures: each mission's level from LEVEL_SEEDS (seed 7), the site option from landingSiteRuntimeV188, a save
// with CASSIUS kept (S4). Injections, declared where used: held keys (KeyA/KeyD/KeyE through engine.keys), enemies
// removed before a held interaction (`clear`), the hold timer of S4 run out, health kept full while walking.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { landingSiteCatalogueV188, landingSiteRuntimeV188, landingSingleSiteReasonV188, LANDING_SINGLE_SITE_REASONS_V188 } from '../src/landing-sites-v188.js';
import { STATION_LEVEL_IDS_V188 } from '../src/station-mission-levels-v188.js';
import { QUEENS_LEVEL_IDS_V188 } from '../src/queens-mission-levels-v188.js';
import { COLONY_LEVEL_IDS_V188 } from '../src/colony-mission-levels-v188.js';

const campaignOf = id => CAMPAIGNS.find(entry => entry.id === id);
const worldOf = campaign => WORLDS.find(world => world.id === campaign.worldId);
const feetX = actor => actor.x + actor.w / 2;
const SAVE = { stationV188: { introHeard: true, cassius: 'rewrite', scenesSeen: [] }, colonyMissionsV188: { grue: null } };
const SECOND_ROUND = Object.freeze(['special-narrative-qz17', 'queens-3-1-peau', 'station-s2']);
const ENTRIES = Object.freeze({ 'station-s4': Object.freeze({ site: 'sas-arriere', node: 'ship-extraction', entry: 'airlock' }),
  'queens-2-1-relais': Object.freeze({ site: 'aire', node: 'colony-extraction', entry: 'ramp' }) });

async function launch(id, { resumeState } = {}) {
  const campaign = campaignOf(id), world = worldOf(campaign), missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const option = landingSiteRuntimeV188(campaign, missionLevel, ENTRIES[id].site);
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, landingSiteV188: option, narrativeArchiveSave: SAVE, resumeState } });
  return { ...run, option, missionLevel, level: () => run.engine.stationLevelV188 || run.engine.queensLevelV188 };
}
/** Walks with a held direction key until `done()` (real input through engine.keys); returns the seconds taken or null. */
function walk(run, key, done, { seconds = 60, spawnType } = {}) {
  const { engine, events } = run;
  let seen = events.length;
  engine.setHeldGameplayKeyV77(key, true);
  try {
    for (let t = 0; t < seconds; t += .1) {
      engine.player.health = engine.player.maxHealth || 100; // injection: the walk tests passage, not combat
      const before = engine.player.x;
      tick(engine, .1);
      // A closed door that stops the marine is opened the way a player does: E at the door (« ACTIONNER LA PORTE »).
      if (Math.abs(engine.player.x - before) < .5 && /PORTE/.test(engine.getInteractionPrompt?.() || '')) { engine.interact(engine.player); run.doorsOpened = (run.doorsOpened || 0) + 1; tick(engine, 1.2); }
      // Low cover in the way: a jump, through the keyboard path of the engine (setHeldGameplayKeyV77, Space pressed then released).
      else if (Math.abs(engine.player.x - before) < .5 && engine.player.grounded) { engine.setHeldGameplayKeyV77('Space', true); tick(engine, .1); engine.setHeldGameplayKeyV77('Space', false); run.jumps = (run.jumps || 0) + 1; }
      for (const event of events.slice(seen)) if (event.type === spawnType) assert.ok(Math.abs(event.x - feetX(engine.player)) >= 900 - 25, `spawn at ${event.x}, marine at ${Math.round(feetX(engine.player))}`);
      seen = events.length;
      if (done()) return Math.round(t * 10) / 10;
    }
    run.stuckAt = Math.round(feetX(engine.player)); run.stuckPrompt = engine.getInteractionPrompt?.();
    return null;
  } finally { engine.setHeldGameplayKeyV77(key, false); }
}

test('V-7b policy: S4 and 2.1 offer two sites with their own wording; every other dedicated level keeps one, with its reason', () => {
  for (const [id, entry] of Object.entries(ENTRIES)) {
    const sites = landingSiteCatalogueV188(campaignOf(id));
    assert.deepEqual(sites.map(site => site.id).slice(1), [entry.site], id);
    assert.equal(sites[1].nodeId, entry.node); assert.equal(sites[1].entry, entry.entry);
    for (const site of sites) assert.ok(site.name.fr && site.name.en && site.note.fr && site.note.en, `${id}:${site.id}`);
    assert.equal(landingSingleSiteReasonV188(id), null, `${id}: no single-site reason any more`);
  }
  for (const id of [...COLONY_LEVEL_IDS_V188, ...STATION_LEVEL_IDS_V188, ...QUEENS_LEVEL_IDS_V188, 'special-narrative-qz17'].filter(id => !['colony-c1', 'colony-c3', ...Object.keys(ENTRIES), ...SECOND_ROUND].includes(id))) {
    assert.equal(landingSiteCatalogueV188(campaignOf(id)).length, 0, id);
    assert.ok(LANDING_SINGLE_SITE_REASONS_V188[id]?.fr && LANDING_SINGLE_SITE_REASONS_V188[id]?.en, `${id}: reason`);
  }
  // V-7d / V-7e (2026-11-29, scripts/verify-owner-decisions-20261129b-v188.mjs): QZ-17, 3.1 and S2 have a second site now.
  for (const id of SECOND_ROUND) assert.equal(landingSingleSiteReasonV188(id), null, id);
});

test('V-7b S4 by the aft service airlock: arrival, docking collar, passage to the nest, phases, round trip to the quay, resume', async () => {
  const run = await launch('station-s4'), { engine, events } = run, level = run.level(), p = level.places;
  // Arrival: on the site node, insertion checkpoint there, the level at its first phase, nothing hostile within 900 px.
  assert.equal(engine.landingSiteV188.siteId, 'sas-arriere');
  assert.ok(Math.abs(feetX(engine.player) - 4920) <= 2 && engine.player.y + engine.player.h === p.decks.low);
  assert.equal(engine.checkpoint.id, 'insertion'); assert.equal(engine.stationPhaseIdV188(), 'nest');
  assert.deepEqual(engine.enemies.filter(e => e.alive && Math.abs(e.x - engine.player.x) < 900), []);
  // Logical access: the outer airlock and the aft bulkhead stand open for S4, the dock is the level's own.
  assert.equal(engine.doorRequirement?.(p.doors.outer) || null, null); assert.equal(engine.doorRequirement?.(p.doors.aft) || null, null);
  // Physical passage: walk west on the low deck, through the outer airlock and the aft bulkhead, under the nest.
  const towardsNest = walk(run, 'KeyA', () => feetX(engine.player) < p.nest.x, { spawnType: 'station-level-spawn-v188' });
  assert.ok(towardsNest !== null && towardsNest < 30, `walked to the nest in ${towardsNest} s (stuck at ${run.stuckAt}: ${run.stuckPrompt})`);
  // Phase 1 (nest) is held on the mid deck, as from the bow; its checkpoint is written at the next phase start.
  engine.enemies = []; level.lastHitAt = -Infinity;
  Object.assign(engine.player, { x: p.nest.x - engine.player.w / 2, y: p.decks.mid - engine.player.h, vx: 0, vy: 0, grounded: true });
  engine.interact(engine.player); engine.keys.add('KeyE'); tick(engine, 5.3); engine.keys.delete('KeyE');
  assert.equal(engine.stationPhaseIdV188(), 'pressure'); assert.equal(engine.checkpoint.id, 'station-s4-pressure');
  // Resume with the same site option: the phase checkpoint wins over the site.
  const saved = engine.captureResumeState();
  const resumed = await launch('station-s4', { resumeState: saved });
  assert.equal(resumed.engine.stationPhaseIdV188(), 'pressure'); assert.equal(resumed.engine.checkpoint.id, 'station-s4-pressure');
  assert.ok(Math.abs(resumed.engine.player.x - engine.checkpoint.x) < 2, 'resumed at the phase checkpoint, not at the airlock');
  // Round trip: back on the low deck, the squad walks east to the airlock it came in by, then the quay is reached west.
  Object.assign(engine.player, { x: p.nest.x - engine.player.w / 2, y: p.decks.low - engine.player.h, vx: 0, vy: 0, grounded: true });
  assert.ok(walk(run, 'KeyD', () => feetX(engine.player) > 4880, { spawnType: 'station-level-spawn-v188' }) !== null, 'back to the aft airlock');
  assert.ok(walk(run, 'KeyA', () => feetX(engine.player) < p.hold.x, { seconds: 90, spawnType: 'station-level-spawn-v188' }) !== null, 'the quay to hold is reachable');
  assert.ok(engine.objective.x < p.doors.dock.x, 'the extraction stays at the quay where the technical team docks');
  assert.ok(events.some(event => event.type === 'station-level-phase-v188' && event.phase === 'pressure'));
});

test('V-7b 2.1 by the east flight platform: arrival on the ramp, in through the east shutter, relay, round trip to Orlov, resume', async () => {
  const run = await launch('queens-2-1-relais'), { engine } = run, level = run.level(), p = level.places;
  assert.equal(engine.landingSiteV188.siteId, 'aire');
  assert.ok(Math.abs(feetX(engine.player) - p.extraction) <= 2 && engine.player.y + engine.player.h === p.floorY);
  assert.equal(engine.checkpoint.id, 'insertion'); assert.equal(engine.queensPhaseIdV188(), 'miners');
  assert.equal(p.doors.east.open && p.doors.west.open, true, 'both shutters stand open before the alerts');
  assert.deepEqual(engine.enemies.filter(e => e.alive && Math.abs(e.x - engine.player.x) < 900), []);
  // Physical passage through the east shutter to the foreman, with a held key.
  const toForeman = walk(run, 'KeyA', () => feetX(engine.player) < p.foreman.x + 20, { spawnType: 'queens-level-spawn-v188' });
  assert.ok(toForeman !== null && toForeman < 40, `walked to the miners in ${toForeman} s (stuck at ${run.stuckAt}: ${run.stuckPrompt})`);
  Object.assign(engine.player, { x: p.foreman.x - engine.player.w / 2, vx: 0 });
  engine.interact(engine.player); tick(engine, .7);
  assert.equal(engine.queensPhaseIdV188(), 'alerts'); assert.equal(engine.checkpoint.id, 'queens-2-1-relais-alerts');
  const resumed = await launch('queens-2-1-relais', { resumeState: engine.captureResumeState() });
  assert.equal(resumed.engine.queensPhaseIdV188(), 'alerts'); assert.equal(resumed.engine.checkpoint.id, 'queens-2-1-relais-alerts');
  assert.ok(Math.abs(resumed.engine.player.x - engine.checkpoint.x) < 2, 'resumed at the relay, not on the platform');
  // Round trip: the extraction is Orlov's dropship on the platform the squad landed on.
  assert.ok(Math.abs(engine.objective.x + engine.objective.w / 2 - p.extraction) <= 2);
  engine.enemies = [];
  assert.ok(walk(run, 'KeyD', () => feetX(engine.player) > p.extraction - 40, { spawnType: 'queens-level-spawn-v188' }) !== null, 'back to the platform through the east shutter');
});

test('V-7b the entry is seen and used: the docking collar at the aft airlock (S4), the UD-4L on the flight platform (2.1)', async () => {
  for (const [id, placeType] of [['station-s4', 'space'], ['queens-2-1-relais', 'atmosphere']]) {
    const campaign = campaignOf(id), world = worldOf(campaign), missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
    const option = landingSiteRuntimeV188(campaign, missionLevel, ENTRIES[id].site);
    const { engine } = await fixture({ campaign, seed: 7, options: { world, missionLevel, landingSiteV188: option, narrativeArchiveSave: SAVE, operationId: `op-${id}`,
      insertionHandoverV188: { mode: 'foot', placeType, dropshipId: 'ud4l', short: false } } });
    const node = engine.missionLevelRuntime.graph.nodes.find(entry => entry.id === option.nodeId), final = { x: feetX(engine.player), y: engine.player.y + engine.player.h };
    tick(engine, .1);
    const seq = engine.handoverV188;
    assert.ok(seq?.kind === 'insertion', `${id}: the handover plays at the site`);
    if (placeType === 'space') assert.ok(Math.abs(seq.collar.x + 96 - node.x) <= 2, 'the docking collar on the aft airlock');
    else assert.ok(seq.ship && Math.abs(seq.groundY - node.y) <= 1, 'the dropship settles on the flight platform');
    tick(engine, seq.controlAt - seq.t + .05);
    assert.equal(seq.blocking, false);
    assert.deepEqual({ x: feetX(engine.player), y: engine.player.y + engine.player.h }, final, `${id}: control given on the site`);
  }
});
