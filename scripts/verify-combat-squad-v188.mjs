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
import { hordeDirectorEligibleV132 } from '../src/horde-director-v132.js';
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

test('Act I keeps its written encounters: no rear vent entry, no generic horde wave, grace only', async () => {
  const { engine } = await mission('special-narrative-qz17');
  assert.equal(engine.enemies.some(enemy => enemy.rearEntryV130), false, 'no enemy was moved to a rear vent entry');
  assert.equal(hordeDirectorEligibleV132({ campaign: campaign('special-narrative-qz17') }, engine), false);
  assert.equal(engine.hordeDirectorV132 || null, null);
  assert.equal(engine.insertionSafeZoneV188, null, 'authored positions kept (owner decision of 2026-11-15)');
  assert.ok(engine.insertionGraceV188, 'the 4 s grace still applies');
  const tactics = read('src/enemy-tactics-v130.js');
  assert.match(tactics, /!\/\^\(special-\|qa-\|editor-\)\/\.test\(this\.campaign\?\.id \|\| ''\)\) this\.deployRearEntrancesV130\(\)/, 'rear entries stay off in every special chapter');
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
