// Spec 019 — Port-Méridien between two missions, the « Libre » tier and its convoy, the redacted file of origin 20.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDevSaveV188 } from '../devtools/dev-fixtures-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { COLONY_SITE_IDS_V188, COLONY_WORLD_ID_V188 } from '../src/colony-reconstruction-v188.js';
import { COLONY_EVENTS_V188, COLONY_EVENT_EVERY_V188, COLONY_CONVOY_REWARD_V188, ORIGIN_FILE_CHOICES_V188, advanceColonyLifeV188, answerColonyEventV188, chooseOriginFileV188, colonyCallLineV188,
  colonyConvoyDueV188, colonyFreeV188, colonyLifeSnapshotV188, normalizeColonyLifeV188, originFileSnapshotV188, welcomeColonyConvoyV188 } from '../src/colony-life-v188.js';
import { ACT5_ORIGIN_RETURN_LINES_V188 } from '../src/story-act5-v188.js';

const sites = level => ({ schema: 188, sites: Object.fromEntries(COLONY_SITE_IDS_V188.map(id => [id, { invested: level, validated: level }])) });
const open = (level = 1) => { const save = createDefaultSave(1); save.galaxy.completedCampaignIds = ['special-archive-relay']; save.colonyV188 = sites(level); save.galaxy.resources.credits = 5000; save.galaxy.resources.alloy = 500; return save; };
const entries = new Map(buildDevCatalogV188().map(entry => [entry.id, entry])), dev = id => buildDevSaveV188(entries.get(id).launch).save;

test('the six events of bible §43.3, two answers each, FR and EN', () => {
  assert.deepEqual(COLONY_EVENTS_V188.map(entry => entry.id), ['processor', 'refugees', 'intrusion', 'storm', 'agent', 'feast']);
  for (const entry of COLONY_EVENTS_V188) {
    assert.equal(entry.answers.length, 2);
    for (const text of [entry.title, entry.text, ...entry.answers.flatMap(option => [option.label, option.said])]) assert.ok(text.fr && text.en && text.fr !== text.en, entry.id);
    assert.ok(entry.answers.some(option => !Object.keys(option.cost).length), `${entry.id}: one answer is always affordable`);
    assert.match(colonyCallLineV188(entry.id), /Commandement/);
  }
  assert.equal(colonyCallLineV188(null), '');
});

test('a call every second operation, never two at once, never the same twice', () => {
  const closed = createDefaultSave(1); assert.equal(advanceColonyLifeV188(closed), null); assert.equal(closed.colonyLifeV188.operations, 0, 'not before the reconstruction opens');
  const save = open(3); save.galaxy.completedCampaignIds.push('colony-c1', 'special-c12-horde'); const seen = [];
  for (let operation = 1; operation <= 20; operation += 1) {
    const arrived = advanceColonyLifeV188(save);
    if (arrived) { assert.equal(operation % COLONY_EVENT_EVERY_V188, 0); assert.equal(advanceColonyLifeV188(save), null, 'one at a time'); seen.push(arrived.id);
      assert.ok(answerColonyEventV188(save, arrived.answers[0].id)); assert.equal(answerColonyEventV188(save, arrived.answers[0].id), null, 'answered once'); }
  }
  assert.deepEqual(seen, COLONY_EVENTS_V188.map(entry => entry.id)); assert.equal(colonyLifeSnapshotV188(save).past.length, 6);
  assert.deepEqual(migrateSave(structuredClone(save)).colonyLifeV188, save.colonyLifeV188);
  const early = open(0); for (let i = 0; i < 6; i += 1) assert.equal(advanceColonyLifeV188(early), null, 'no site, no event');
});

test('answers: cost paid, effect applied, refused without the means or during a mission', () => {
  const save = open(); save.colonyLifeV188 = { ...save.colonyLifeV188, pending: 'processor' }; const world = save.galaxy.worldState[COLONY_WORLD_ID_V188]; world.stability = 50;
  save.galaxy.resources.alloy = 3; assert.equal(answerColonyEventV188(save, 'parts'), null); assert.deepEqual(colonyLifeSnapshotV188(save).pending.options.map(option => option.blocked), [true, false]);
  save.galaxy.resources.alloy = 20; const operation = save.strategy.currentOperation; save.strategy.currentOperation = { id: 'x' }; assert.equal(answerColonyEventV188(save, 'parts'), null); save.strategy.currentOperation = operation;
  assert.ok(answerColonyEventV188(save, 'parts')); assert.deepEqual([save.galaxy.resources.alloy, world.stability], [5, 53]);
  save.colonyLifeV188.pending = 'refugees'; const people = save.colonyMissionsV188?.population || 0; answerColonyEventV188(save, 'isolate'); assert.equal(save.colonyMissionsV188.population, people + 3);
  assert.equal(normalizeColonyLifeV188({ pending: 'nope', answers: { storm: 'nope' }, origin: 'origin-02', operations: -4 }).pending, null);
});

test('« Libre »: seven sites at level 3 and « Le relais parle »; the convoy comes once', () => {
  const save = dev('life-free-convoy'); assert.equal(colonyFreeV188(save), true); assert.equal(colonyConvoyDueV188(save), true);
  const other = structuredClone(save); other.storyCampaignV188.act5.decision.ending = 'freight-first'; assert.equal(colonyFreeV188(other), false);
  const unfinished = structuredClone(save); unfinished.colonyV188.sites.docks.validated = 2; assert.equal(colonyFreeV188(unfinished), false);
  const credits = save.galaxy.resources.credits; assert.equal(welcomeColonyConvoyV188(save), true); assert.equal(save.galaxy.resources.credits, credits + COLONY_CONVOY_REWARD_V188.credits);
  assert.equal(welcomeColonyConvoyV188(save), false); assert.equal(colonyLifeSnapshotV188(migrateSave(save)).convoyDone, true);
});

test('redacted file: origin 20 only, three fragments, then one choice that unlocks its Return line', () => {
  const save = dev('life-port-call'); assert.deepEqual(originFileSnapshotV188(save).rows.map(row => row.done), [true, true, false]); assert.equal(originFileSnapshotV188(save).options.length, 0); assert.equal(chooseOriginFileV188(save, 'origin-06'), false);
  assert.equal(originFileSnapshotV188(createDefaultSave(1)), null, 'hidden before the first fragment');
  const over = dev('life-free-convoy'); assert.deepEqual(originFileSnapshotV188(over).options.map(option => option.id), [...ORIGIN_FILE_CHOICES_V188]);
  const other = structuredClone(over); other.player.originV188 = 'origin-05'; assert.equal(originFileSnapshotV188(other), null);
  const origin = over.player.originV188; assert.equal(chooseOriginFileV188(over, 'origin-06'), true); assert.equal(chooseOriginFileV188(over, 'origin-01'), false, 'once');
  assert.ok(originFileSnapshotV188(over, 'en').chosen.includes(ACT5_ORIGIN_RETURN_LINES_V188['origin-06'].en)); assert.equal(over.player.originV188, origin, 'no ability is gained');
});

test('wiring: result transaction, Command table, service worker', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8'), sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const text of ['advanceColonyLifeV188(candidate)', 'colonyCallLineV188(outcome.colonyCallV188', 'colonyLifePartsV188(lang)', 'renderOriginFileV188();']) assert.ok(app.includes(text), text);
  assert.ok(sw.includes("'/src/colony-life-v188.js'"));
});
