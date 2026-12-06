// V188 — campaign combat, lot B item 5: squad orders in the story chapters (bible §1.3 rule 6, §9.1).
// Before this lot the V132 guard refused every `special-*` id, Act I (QZ-17) included although three AI marines are
// deployed there; C1-C4, S1-S4 and Act V ids were already admitted. Browser check after the change (Chromium, dev
// launcher, 2026-11-28, scripts/qa-combat-campaign-v188.mjs): orders applied in Act I, C1-C4, S1-S4, act5-port-walls and
// act5-evacuation; no dock in QZ-18, C-12, the Black Cocoon (solo by their sheet) and the two Act V race missions.
// Fixtures: production GameEngine in Node (engine-host-v188.mjs); the crew is the default save's first four members.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { createDefaultSave } from '../src/save.js';
import { SQUAD_STORY_CHAPTERS_V188, squadStoryChapterV188, SQUAD_ORDERS_V132 } from '../src/squad-doctrine-v132.js';
import { hordeDirectorEligibleV132, HORDE_DIRECTOR_V132, STORY_PRESSURE_V188, STORY_PRESSURE_CHAPTERS_V188, hordeWaveSizeV188,
  storyEntranceClosedV188, validateHordeDirectorV132 } from '../src/horde-director-v132.js';
import { fixture, tick } from './engine-host-v188.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const campaign = id => CAMPAIGNS.find(entry => entry.id === id);
const crew = () => createDefaultSave(1).crew.slice(0, 4).map(member => ({ ...member, status: 'active' }));

async function mission(id, extra = {}) {
  const item = campaign(id), world = WORLDS.find(entry => entry.id === item.worldId) || WORLDS[0];
  const options = { world, campaign: item, crew: crew(), seed: 7, levelSeeds: LEVEL_SEEDS, ...extra };
  options.missionLevel = buildMissionLevelV52({ ...options, templateId: item.templateId || 'ship-interior-vertical', levelSeeds: LEVEL_SEEDS });
  return fixture({ campaign: item, seed: 7, options, keepEnemies: true });
}

test('the story chapters that deploy a squad are listed; the solo and vehicle chapters are not', () => {
  assert.deepEqual([...SQUAD_STORY_CHAPTERS_V188], ['special-narrative-qz17']);
  assert.equal(squadStoryChapterV188('special-narrative-qz17'), true);
  for (const id of ['special-archive-relay', 'special-apc-convoy', 'special-c12-horde', 'special-black-cocoon', 'special-cargo-brutal', '', null, undefined])
    assert.equal(squadStoryChapterV188(id), false, String(id));
  const source = read('src/squad-doctrine-v132.js');
  assert.match(source, /squadStoryChapterV188\(options\.campaign\?\.id\)\s*\|\| !options\.campaign\?\.specialOperationId && !String\(options\.campaign\?\.id \|\| ''\)\.startsWith\('special-'\)/,
    'every other special operation keeps the V132 guard');
});

test('Act I (QZ-17): the squad doctrine is live, the orders dock has a model, an order is applied and saved', async () => {
  const { engine, events } = await mission('special-narrative-qz17');
  assert.equal(engine.squadDoctrineEnabledV132, true, 'squad orders enabled in Act I');
  const state = engine.squadDoctrineV132; assert.ok(state, 'doctrine state built at start');
  assert.ok(state.roster.length >= 2, 'the deployed marines are on the roster');
  engine.configureMissionSquad?.(); // the fixture drops the squad actors; rebuild them as start() does
  engine.insertionGraceV188 = null;
  const model = engine.getSquadCommandModelV132();
  assert.ok(model, 'the dock model exists: the HUD button is shown (app.js hides it without a model)');
  assert.deepEqual(model.orders.map(order => order.id), SQUAD_ORDERS_V132.map(order => order.id));
  tick(engine, .3);
  const hold = engine.performSquadActionV132('order', 'hold');
  assert.equal(hold.applied, true, hold.reason); assert.equal(engine.squadDoctrineV132.teams.alpha.order, 'hold'); assert.equal(engine.squadDoctrineV132.teams.bravo.order, 'hold');
  assert.ok(events.some(event => event.type === 'squad-command-v132' && event.action === 'order' && event.value === 'hold'));
  assert.equal(engine.performSquadActionV132('formation', 'column').applied, true);
  assert.equal(engine.performSquadActionV132('order', 'follow').applied, true);
  assert.equal(engine.squadDoctrineV132.telemetry.orders, 2);
  assert.equal(engine.openSquadCommandV132(), true); assert.ok(events.some(event => event.type === 'squad-command-open-v132'));
  // Additive save: the doctrine travels with the mission resume state, as in a generic mission.
  const resume = engine.captureResumeState();
  assert.equal(resume.squadDoctrineV132?.schema, 132); assert.equal(resume.squadDoctrineV132.formation, 'column');
  engine.stop();
});

// Owner decision of 2026-11-28 (CB-1 extended): Act I also gets the rear entries and the horde director. Its written
// encounters stay the backbone: the rules are tested below (STORY_PRESSURE_V188, horde-director-v132.js).
test('Act I (QZ-17): rear entries only outside the insertion radius, the depth hold and the zones of its written beats', async () => {
  const { engine } = await mission('special-narrative-qz17');
  assert.equal(engine.insertionSafeZoneV188, null, 'authored positions kept (owner decision of 2026-11-15)');
  assert.ok(engine.insertionGraceV188, 'the 4 s grace still applies');
  const closed = Object.fromEntries(engine.rearEntrancesForTacticsV130().map(entry => [entry.id, engine.storyEntranceClosedV188(entry)]));
  assert.equal(closed['ship-cargo-rear-v130'], 'depth-hold', 'the cargo-hold doorway keeps the hold staging');
  assert.equal(closed['ship-service-rear-v130'], 'written-beat', 'the cargo zone waits for its decompression beat');
  assert.equal(closed['ship-bridge-rear-v130'], 'written-beat', 'the bridge waits for its ambush beat');
  assert.equal(closed['ship-crew-rear-v130'], null, 'the habitation deck is open');
  const moved = engine.enemies.filter(enemy => enemy.rearEntryV130);
  // Owner decision Q-R1 (2026-12-05): Act I draws from its approved list. With it, the only awake written creature
  // level with the open entrance (habitation deck) is a parasite, which never takes a rear entry (enemy-tactics-v130.js
  // `mobile`): no creature is moved on this seed (open question CB-1-b in QUESTIONS_PROPRIETAIRE_V188.md). The rules
  // below still hold for any creature that is moved.
  if (!moved.length) {
    const open = engine.rearEntrancesForTacticsV130().find(entry => entry.id === 'ship-crew-rear-v130');
    const level = engine.enemies.filter(enemy => enemy.levelSpawnId === 'ship-dock-patrol' && Math.abs(enemy.y + enemy.h - open.floorY) < 45);
    assert.ok(level.length && level.every(enemy => /facehugger/.test(enemy.id)), 'only a parasite is level with the open entrance');
  }
  const spawn = engine.missionLevelRuntime.anchors.spawn;
  for (const enemy of moved) {
    const entrance = engine.rearEntrancesForTacticsV130().find(entry => entry.id === enemy.rearEntryV130.entranceId);
    assert.equal(engine.storyEntranceClosedV188(entrance), null, enemy.id);
    assert.ok(Math.hypot(entrance.x + entrance.w / 2 - spawn.x, entrance.floorY - spawn.y) >= STORY_PRESSURE_V188.safeRadius);
    assert.equal(enemy.levelSpawnId, 'ship-dock-patrol', 'only an awake written patrol, never a creature of an armed beat');
  }
  const tactics = read('src/enemy-tactics-v130.js');
  assert.match(tactics, /storyPressureChapterV188\(this\.campaign\?\.id\) \|\| !this\.campaign\?\.specialOperationId/, 'only the listed story chapter is admitted');
  engine.stop();
});

test('Act I (QZ-17): the horde director runs at the register rate and never inside a written beat or the grace', async () => {
  assert.deepEqual([...STORY_PRESSURE_CHAPTERS_V188], ['special-narrative-qz17']);
  assert.equal(hordeDirectorEligibleV132({ campaign: campaign('special-narrative-qz17') }), true);
  for (const id of ['special-archive-relay', 'special-apc-convoy', 'special-c12-horde', 'special-black-cocoon', 'special-cargo-brutal'])
    if (campaign(id)) assert.equal(hordeDirectorEligibleV132({ campaign: campaign(id) }), false, `${id}: unchanged`);
  assert.equal(hordeWaveSizeV188(campaign('special-narrative-qz17')), 5, 'Horror ×0.5 of the 10-creature wave');
  assert.equal(hordeWaveSizeV188(CAMPAIGNS[0]), HORDE_DIRECTOR_V132.waveSize, 'generic missions keep their wave');
  const { engine, events } = await mission('special-narrative-qz17');
  const state = engine.hordeDirectorV132; assert.ok(state, 'configured on the ship template');
  assert.equal(state.waveSize, 5); assert.equal(engine.missionRegisterV188, 'horror');
  // Pure rules of the beats: pending and running close a zone, a resolved beat opens it again.
  const entrance = { x: 2481, y: 388, w: 76, h: 116, floorY: 504, zoneId: 'ship-command' };
  assert.equal(storyEntranceClosedV188(entrance, { beats: [{ zoneId: 'ship-command', state: 'pending' }] }), 'written-beat');
  assert.equal(storyEntranceClosedV188(entrance, { beats: [{ zoneId: 'ship-command', state: 'resolved' }] }), null);
  assert.equal(storyEntranceClosedV188(entrance, { insertion: { x: 2500, y: 504 } }), 'insertion');
  // A running beat holds the wave: no warning while the bridge ambush is on, then it comes.
  engine.squadActors = []; engine.player.invulnerable = 1e9;
  Object.assign(engine.player, { x: 2300, y: 504 - engine.player.h, grounded: true });
  for (const enemy of engine.enemies) { enemy.alive = false; enemy.dormant = true; } // injection: the written creatures are out of the way
  const bridge = engine.missionLevelSpawns.get('ship-command-wave');
  Object.assign(bridge, { active: true, activatedAt: 0 }); // injection: the bridge ambush has just fired
  state.nextWave = state.elapsed = 60; state.firstWarningAt = Math.min(state.firstWarningAt, 60); state.phase = state.eventSelected ? 'waiting' : 'exhausted';
  if (state.eventSelected) {
    engine.mission.elapsed = 5; // the beat fired 5 s ago (< 20 s)
    assert.ok(engine.writtenBeatsV188().some(beat => beat.id === 'ship-command-wave' && beat.state === 'running'));
    tick(engine, 1); assert.equal(events.some(event => event.type === 'horde-warning-v132'), false, 'no wave inside a running beat');
    assert.ok(state.blocked >= 1);
  }
  engine.stop();
  // Grace: the director never warns while the 4 s insertion grace runs (first wave at 45 s or later in any case).
  assert.ok(HORDE_DIRECTOR_V132.firstWaveRange[0] > 4);
  // Save: the smaller wave travels with the resume state and is validated against the chapter.
  const run = await mission('special-narrative-qz17');
  const resume = run.engine.captureResumeState();
  assert.equal(resume.hordeDirectorV132.waveSize, 5);
  const context = run.engine.hordeContextV132(resume);
  assert.equal(validateHordeDirectorV132(resume.hordeDirectorV132, context).valid, true);
  assert.equal(validateHordeDirectorV132({ ...resume.hordeDirectorV132, waveSize: 10 }, context).valid, false, 'a forged wave size is refused');
  assert.equal(validateHordeDirectorV132({ ...resume.hordeDirectorV132, waveSize: 4 }, context).valid, false);
  run.engine.stop();
});

test('Act I (QZ-17): a full horde wave is delivered through an open rear entry, five creatures at the horror rate', async () => {
  const { engine, events } = await mission('special-narrative-qz17', { seed: 9 });
  const state = engine.hordeDirectorV132; assert.equal(state.eventSelected, true, 'seed 9 selects the event');
  engine.squadActors = []; engine.player.invulnerable = 1e9;
  tick(engine, 5);
  // Injections: the marine is placed on the habitation deck; the written creatures are removed so the tension director
  // stays in its build phase (a peak would hold the wave, as designed).
  Object.assign(engine.player, { x: 2300, y: 504 - engine.player.h, grounded: true });
  for (const enemy of engine.enemies) if (!enemy.hordeV132) { enemy.alive = false; enemy.dormant = true; }
  tick(engine, 110);
  const warning = events.find(event => event.type === 'horde-warning-v132');
  assert.ok(warning, 'a wave is announced');
  assert.ok(warning.entrances.every(entry => engine.storyEntranceClosedV188(entry) === null), 'through an open entrance only');
  assert.equal(events.filter(event => event.type === 'horde-delivery-v132' && event.wave === 1).length, 5, 'five creatures in the first wave');
  assert.equal(state.waveSize, 5);
  engine.stop();
});

test('the other special operations keep the guard; a generic mission and the dedicated levels keep their orders', async () => {
  // A special operation that is not a listed story chapter, with the same crew: orders stay off.
  const cargo = campaign('special-cargo-brutal');
  if (cargo) { const run = await mission('special-cargo-brutal'); assert.equal(run.engine.squadDoctrineEnabledV132, false); run.engine.stop(); }
  const generic = await mission(CAMPAIGNS[0].id);
  assert.equal(generic.engine.squadDoctrineEnabledV132, true); generic.engine.stop();
  for (const id of ['colony-c1', 'station-s1']) {
    const run = await mission(id);
    assert.equal(run.engine.squadDoctrineEnabledV132, true, id); assert.ok(run.engine.squadDoctrineV132, id);
    run.engine.stop();
  }
});

test('without a second marine the doctrine stays off, in Act I as elsewhere', async () => {
  const { engine } = await mission('special-narrative-qz17', { crew: [] });
  assert.equal(engine.squadDoctrineEnabledV132, false); assert.equal(engine.getSquadCommandModelV132(), null);
  engine.stop();
});
