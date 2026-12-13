import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { storyDossierV188 } from '../src/story-dossier-v188.js';
import { ARCHIVE_RELAY_DOCUMENT_IDS_V122 } from '../src/archive-relay-state-v122.js';
import { ArchiveRelayReaderV122 } from '../src/archive-relay-ui-v122.js';
import { WORLD_PASS13, frontViewPass13, normalizeFrontsPass13, emptyFrontsPass13, decideFrontPass13 } from '../src/fronts-pass13.js';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
function initial(full = false) {
  const save = createDefaultSave();
  save.galaxy.unlockedWorldIds.push(...Object.values(WORLD_PASS13));
  if (full) {
    save.galaxy.completedCampaignIds.push('colony-a-quai', 'station-s2', 'special-black-cocoon');
    for (const id of ['qz17-pda-loading-chief', 'qz17-email-logistics-denial']) save.narrativeArchives.discovered[id] = { id };
    save.storyCampaignV188.interlude = { phase: 'resolved', crisisId: 'crisis-test', outcome: 'destroyed' };
    save.storyCampaignV188.cinematicsSeen.push('cin-20-rook');
    save.archiveRelayArchivesV122.case = { operationId: 'operation-33-special-archive-relay', verdict: 'delayed-distress',
      documentIds: [...ARCHIVE_RELAY_DOCUMENT_IDS_V122], completedDay: 3, completedHour: 8 };
  }
  return migrateSave(save);
}

function act(save, front, ...ids) {
  for (const id of ids) {
    const previous = structuredClone(save.frontsPass13);
    const next = decideFrontPass13(save, front, id);
    assert(next, id + ' rejected in ' + frontViewPass13(save, front).step);
    assert.deepEqual(save.frontsPass13, previous);
    save.frontsPass13 = next;
    assert.deepEqual(normalizeFrontsPass13(save), next);
  }
  return frontViewPass13(save, front);
}
const dock = (save, ...ids) => act(save, 'gateway', ...ids);
const field = (save, ...ids) => act(save, 'reserve', ...ids);

test('PASS13: both operations require their actual destination, a free deployment and no voyage or crisis', () => {
  const save = createDefaultSave();
  for (const id of ['gateway', 'reserve', 'constructor', '__proto__']) assert.equal(decideFrontPass13(save, id, 'written'), null);
  delete save.frontsPass13;
  assert.deepEqual(migrateSave(save).frontsPass13, emptyFrontsPass13());
  for (const mutate of [
    s => s.strategy.currentOperation = { id: 'operation-1' }, s => s.voyageV188.transit = {},
    s => s.voyageV188.pending = {}, s => s.galaxy.jumpV116 = { phase: 'charging' },
    s => s.hub.activeCrisis = { id: 'flood', resolved: false }
  ]) {
    const blocked = initial(); mutate(blocked);
    assert.equal(decideFrontPass13(blocked, 'gateway', 'written'), null);
    assert.equal(decideFrontPass13(blocked, 'reserve', 'markers'), null);
  }
});

test('PASS13: the civil escort reads the two existing witnesses, minutes and exposure change the outcome', () => {
  const save = initial();
  assert.equal(decideFrontPass13(save, 'gateway', 'wren'), null);
  assert.equal(decideFrontPass13(save, 'gateway', 'rask'), null);
  save.sideCampaignsV188.queens.done.push('queens-a-rask');
  const embarked = dock(save, 'rask');
  assert.equal(embarked.witness, 'Tobiah Rask');
  assert.equal(embarked.id, 'active-gateway-2');
  for (const [route, entrance, delivered] of [
    ['lift', 'main', false], ['lift', 'private', true], ['freight', 'main', true], ['freight', 'private', false]
  ]) {
    const v = dock(structuredClone(save), route, entrance);
    assert.equal(v.id, 'active-gateway-1');
    assert.equal(v.delivered, delivered);
    assert.equal(v.score, 'hearing');
  }
});

test('PASS13: ICC hearing accepts only held, unused exhibits and resumes the interrupted answer after migration', () => {
  let save = initial(true);
  const before = storyDossierV188(save), world = structuredClone(save.galaxy);
  assert.equal(before.count, 6);
  dock(save, 'wren', 'freight', 'main');
  assert.equal(decideFrontPass13(save, 'gateway', 'written-order'), null);
  dock(save, 'pda-email');
  save = migrateSave(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(frontViewPass13(save, 'gateway').choices.map(c => c.id), ['accuse', 'compare']);
  dock(save, 'compare');
  assert.equal(decideFrontPass13(save, 'gateway', 'pda-email'), null);
  const v = dock(save, 'priority-1843', 'queue', 'cassius-orders', 'instruction');
  assert.equal(v.verdict, 'inquiry'); assert.equal(v.admitted, 3); assert(v.done);
  assert.deepEqual(save.galaxy, world);
  assert.deepEqual(storyDossierV188(save), before);
  assert.equal(frontViewPass13(migrateSave(save), 'gateway', 'en').verdict, v.verdict);
  assert.equal(decideFrontPass13(save, 'gateway', 'retry'), null);
  assert.equal(dock(save, 'again').started, false);
  assert.deepEqual(save.frontsPass13.inventory, []);
});

test('PASS13: deferral, preservation and inquiry require different evidence and legal replies', () => {
  const poor = initial();
  dock(poor, 'written');
  poor.galaxy.completedCampaignIds.push('colony-a-quai');
  assert.equal(decideFrontPass13(poor, 'gateway', 'wren-testimony'), null, 'later discoveries require a new filing');
  const written = ['reserve', 'queue', 'reserve', 'instruction'];
  assert.equal(dock(poor, 'reserve', 'compare', ...written).verdict, 'deferred');
  assert.equal(dock(poor, 'again', 'wren', 'lift', 'private', 'wren-testimony', 'compare', ...written).verdict, 'audit');
  assert.equal(dock(initial(true), 'written', 'priority-1843', 'compare', 'bishop-directive', 'queue',
    'cassius-orders', 'rumour').admitted, 0);
  assert.equal(dock(initial(true), 'written', 'pda-email', 'compare', 'priority-1843', 'queue',
    'bishop-directive', 'rumour').verdict, 'audit');
});

test('PASS13: marked paths, untouched gallery and the fragment pursuit lead to distinct outcomes', () => {
  const save = initial();
  assert.equal(field(save, 'markers', 'rope', 'notch').id, 'avp-hunt-2');
  const clean = field(structuredClone(save), 'leave');
  assert.equal(clean.id, 'avp-hunt-3'); assert.equal(clean.sample, false); assert.equal(clean.limit, 7);
  assert.equal(field(save, 'sample', 'bridge', 'motor').retryAt, 4);
  assert.equal(field(save, 'retry').step, 'La traque');
  assert.equal(decideFrontPass13(save, 'reserve', 'leave'), null);
  assert.equal(field(save, 'shaft', 'motor').sample, true);
  const risky = initial();
  assert.equal(field(risky, 'call', 'rope', 'bars', 'sample', 'bridge', 'ladder').limit, 6);
});

test('PASS13: the elder appears once per evacuation, departure and withdrawal alter the tide budget', () => {
  const save = initial();
  field(save, 'markers', 'rope', 'notch', 'leave');
  const visit = field(save, 'send');
  assert(visit.guard); assert.equal(visit.pressure, 0);
  assert.match(visit.body, /Garde du Seuil/);
  const friendly = migrateSave(structuredClone(save));
  assert.equal(field(friendly, 'send', 'send', 'send').done, true);
  assert.equal(field(save, 'drive-off').withdrew, true);
  assert.equal(decideFrontPass13(save, 'reserve', 'drive-off'), null);
  assert.equal(field(save, 'send', 'send').retryAt, 4);
  const next = field(save, 'retry', 'send', 'drive-off', 'send', 'seal', 'send', 'seal', 'send');
  assert.equal(next.done, true); assert.equal(next.groups, 4); assert.equal(next.turns, 7);
  assert.equal(field(save, 'again').id, 'avp-hunt-1');
});

test('PASS13: forged results, foreign keys and damaged journals never grant a completion or erase the other front', () => {
  const save = initial();
  const damaged = { schema: 13, done: true, inventory: ['pda-email'], gateway: ['written', 'pda-email', 'compare'],
    reserve: ['markers', 'rope', '__proto__', ...Array(500).fill('send')] };
  const safe = normalizeFrontsPass13(save, damaged);
  assert.deepEqual(safe, { schema: 13, inventory: [], gateway: ['written'], reserve: ['markers', 'rope'] });
  save.frontsPass13 = safe;
  assert.equal(field(save, 'notch', 'leave', 'seal', 'seal', 'seal', 'seal', 'seal', 'seal', 'seal').retryAt, 4);
  assert.deepEqual(save.frontsPass13.gateway, ['written']);
  for (const f of [null, undefined, {}, 1, 'constructor', [], { schema: 13, reserve: [null] }])
    assert.deepEqual(normalizeFrontsPass13(initial(), f), emptyFrontsPass13());
});

test('PASS13: QZ-18 analysis takes M-07 and releases it without an obsolete mission restart', () => {
  const events = [];
  const el = () => ({ setAttribute() {}, addEventListener() {}, removeEventListener() {}, append() {},
    focus() {}, replaceChildren() {}, contains: () => false, getAttribute: () => null });
  const engine = { running: true, paused: false, archiveRelayReaderTerminalV122: 'analysis',
    canArchiveRelayReadV122: () => true, getArchiveRelayReaderV122: terminal => ({ terminal, documents: [], decisions: [] }) };
  const reader = new ArchiveRelayReaderV122({ engine, canvas: el(), documentRef: { body: el(), createElement: el },
    onAnalysis: (...args) => events.push(args) });
  assert.equal(reader.open('freight'), false);
  assert(reader.open('analysis')); assert(reader.open('analysis')); assert(reader.close());
  assert(reader.open('analysis')); assert(reader.close({ resume: false, restoreFocus: false }));
  engine.archiveRelayReaderTerminalV122 = 'pda';
  assert(reader.open('pda')); reader.close();
  assert.deepEqual(events, [[true, true], [false, true], [true, true], [false, false]]);
  const app = read('src/app.js');
  assert.match(app, /\['cin-qz17-retour', 'cin-20', 'cin-20-rook'\].*'inquiry'/);
  assert.match(app, /audio\.restoreMoodV188\(beforeAnalysis\)/);
  assert.match(app, /saveSystem\.commit\(\{ frontsPass13 \}\)/);
  assert.match(app, /ownsTimelineV84\(owner\) && !saveSystem\.recoveryNeeded/);
});

test('PASS13: five mission IDs and the three existing music slots remain traceable in the receipt', () => {
  const receipt = JSON.parse(read('docs/development/FRONTS_PASS13_20261213.json'));
  const history = JSON.parse(read('docs/development/MUSIC_PASS12_20261213.json'));
  const bible = read('docs/narrative/CAMPAGNE_PRINCIPALE.md');
  const missions = receipt.scenes.filter(s => /^(active-gateway|avp-hunt)-/.test(s.id));
  assert.deepEqual(missions.map(s => s.id).sort(),
    ['active-gateway-1', 'active-gateway-2', 'avp-hunt-1', 'avp-hunt-2', 'avp-hunt-3']);
  assert.equal(new Set(receipt.scenes.map(s => s.id)).size, receipt.scenes.length);
  for (const scene of receipt.scenes) {
    assert.equal(history.tracks[scene.score].id, scene.track);
    assert(receipt.tracks[scene.track].sceneIds.includes(scene.id));
    if (missions.includes(scene)) assert(bible.includes('`' + scene.id + '`'), scene.id);
  }
  for (const language of ['fr', 'en']) {
    const save = initial(true);
    const gateway = frontViewPass13(save, 'gateway', language);
    assert.equal(gateway.score, 'inquiry');
    assert(gateway.choices.some(c => c.id === 'wren'));
    const field = frontViewPass13(save, 'reserve', language);
    assert.equal(field.score, 'reserve');
    assert.equal(field.title, language === 'fr' ? 'La réserve' : 'The reserve');
  }
});
