import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createDefaultSave, migrateSave, SaveSystem } from '../src/save.js';
import { frontViewPass13, decideFrontPass13 } from '../src/fronts-pass13.js';
import { EXPEDITIONS_PASS14 as routes, decideFrontPass14 } from '../src/fronts-pass14.js';
import { filePass15 as submit, returnsPass15 as list, frontExhibitsPass15 as exhibits,
  emptyFrontsPass15, divePatchPass15, pursuitLockPass15 } from '../src/fronts-pass15.js';
import { NACRE_STAGES_PASS15 as stages, NACRE_GATES_PASS15 as gates, NACRE_CURRENTS_PASS15 as drift,
  SPAN_PASS15, divePositionPass15 as position, diveStepPass15 as step, cleanDivePass15 } from '../src/nacre-pursuit-pass15.js';
import { storyDossierV188 } from '../src/story-dossier-v188.js';
import { MANTA_ART_V188 } from '../src/manta-art-v188.js';

const routeIds = Object.keys(routes);
const plans = {
  reef: 'tmttt mtmll lmttt nest', clemence: 'mlll ttmlm lmmt seal mmlmt',
  directive: 'save mttt lmttt ttml lmmtt loyal rescue attuned attuned attuned ttmlmm coexistence',
  builders: 'lmmt llmm ttmml ttmll escort lmmt mttmm mtmlm ttmll lmttt erase',
  transport: 'mmlm lmttt tttmm read colony ttmlm',
  acheron: 'llmmt tmmt tmlmt icc', fury: 'ttmll mttmm anonymous', sevastopol: 'llmmm ttmm embark'
};
const words = p => p.split(' ').flatMap(w => /^[tml]+$/.test(w) ? [...w].map(c => ({ t: 'top', m: 'mid', l: 'low' })[c]) : w);
const commands = gates.map((n, i) => n - drift[i]);
const COCYTE = 'world-05-lethe', NACRE = routes.reef.world;
function migratedReports(overrides = {}) {
  const s = createDefaultSave();
  delete s.frontsPass15;
  s.storyCampaignV188.act5 = { schema: 188, phase: 'complete', decision: { option: 'hold', ending: 'freight-first' } };
  s.galaxy.unlockedWorldIds.push(...Object.values(routes).map(r => r.world), 'world-17-gateway-station');
  s.strategy.insertionSeenWorldIdsV188 = ['world-01-acheron-lv-426', 'world-03-fiorina-161', 'world-04-sevastopol'];
  s.sideCampaignsV188.queens = { phase: 'accepted', callDay: 1, acceptedDay: 1, arrivedDay: 1,
    done: ['queens-1-1-quai', 'queens-1-2-bassins'] };
  // The historical resolver validates these orders, not a receipt flag.
  for (const key of routeIds) s.frontsPass14.reports[key] = words(overrides[key] || plans[key]);
  return migrateSave(s);
}
const file = (s, id) => {
  const patch = submit(s, id, s.frontsPass14.reports[id]);
  assert(patch, id);
  Object.assign(s, patch);
};
const useGateway = (s, ...ids) => {
  for (const id of ids) {
    const next = decideFrontPass13(s, 'gateway', id);
    assert(next, id);
    s.frontsPass13 = next;
  }
  return frontViewPass13(s, 'gateway');
};

test('PASS15 old slots keep receipts pending with no automatic payment or imported position', () => {
  const empty = createDefaultSave();
  delete empty.frontsPass15;
  assert.deepEqual(migrateSave(empty).frontsPass15, emptyFrontsPass15());
  const s = migratedReports();
  const original = structuredClone(s.galaxy.resources);
  assert.deepEqual(list(s).map(r => r.id), routeIds);
  assert(list(s).every(r => !r.filed));
  assert.deepEqual(s.galaxy.resources, original);
  for (const raw of [null, 7, {}, { schema: 15, filed: { transport: ['colony'], acheron: [1], bad: [] },
    dive: ['0'], firstDive: [1], quarantine: 80, position: 5 }]) {
    assert.deepEqual(migrateSave({ ...s, frontsPass15: raw }).frontsPass15, emptyFrontsPass15());
  }
  assert.deepEqual(list(migrateSave({ ...s, frontsPass14: { schema: 14, reports: { clemence: ['seal'] } } })), []);
  assert.deepEqual(exhibits(s), []);
});

test('PASS15 pending and filed reports use the same effects, credit once and preserve council decisions', () => {
  let s = migratedReports();
  const before = structuredClone(s), dossier = storyDossierV188(s);
  for (const row of list(s)) {
    assert(row.changes.length && row.effect.text);
    const old = structuredClone(s);
    const patch = submit(s, row.id, row.report);
    assert.deepEqual(s, old);
    s = migrateSave({ ...s, ...patch });
    assert.equal(submit(s, row.id, row.report), null);
  }
  assert.equal(s.galaxy.worldState[COCYTE].population, before.galaxy.worldState[COCYTE].population + 2000);
  assert.equal(s.galaxy.resources.medical, before.galaxy.resources.medical + 4);
  assert.equal(s.galaxy.resources.fuel, before.galaxy.resources.fuel + 7);
  assert.equal(s.galaxy.resources.research, before.galaxy.resources.research + 7);
  assert.equal(s.galaxy.resources.alloy, before.galaxy.resources.alloy + 6);
  assert.deepEqual(s.galaxy.completedCampaignIds, []);
  assert.deepEqual(storyDossierV188(s), dossier);
  assert.deepEqual(s.storyCampaignV188.act5, before.storyCampaignV188.act5);
  assert.deepEqual(list(s, 'en').filter(r => r.filed).map(r => r.id), routeIds);
  assert.equal(exhibits(s, 'en').length, 4);
});

test('PASS15 SaveSystem publishes a receipt and actual resources together even after a quota error', () => {
  const map = new Map(), storage = { fail: false, getItem: k => map.get(k) ?? null,
    setItem(k, v) { if (this.fail) throw new Error('quota'); map.set(k, String(v)); }, removeItem: k => map.delete(k) };
  const sys = new SaveSystem(storage);
  sys.newGame(1); sys.commit(migratedReports());
  const patch = submit(sys.data, 'reef', words(plans.reef)), old = sys.exportRawProfileV78();
  assert(patch);
  const fuel = sys.data.galaxy.resources.fuel;
  storage.fail = true;
  assert.throws(() => sys.commit(patch), { code: 'SAVE_WRITE_FAILED' });
  assert.equal(sys.exportRawProfileV78(), old);
  assert.equal(sys.data.galaxy.resources.fuel, fuel);
  assert.deepEqual(sys.data.frontsPass15.filed, {});
  storage.fail = false;
  sys.commit(patch);
  const restored = new SaveSystem(storage).load(1);
  assert.equal(restored.galaxy.resources.fuel, fuel + 2);
  assert.equal(submit(restored, 'reef', words(plans.reef)), null);
  sys.newGame(2);
  assert.deepEqual(sys.data.frontsPass15, emptyFrontsPass15());
});

test('PASS15 an altered order or busy ship cannot sign or dive, and replay cannot replace a filing', () => {
  const s = migratedReports();
  assert.equal(submit(s, 'reef', ['nest']), null);
  assert.equal(submit(s, 'constructor', []), null);
  for (const block of [
    b => b.strategy.currentOperation = { id: 'live' }, b => b.voyageV188.transit = {}, b => b.voyageV188.pending = {},
    b => b.hub.activeCrisis = { id: 'crisis', resolved: false }, b => b.galaxy.jumpV116 = { phase: 'charging' }
  ]) {
    const b = structuredClone(s);
    block(b);
    assert.equal(submit(b, 'reef', words(plans.reef)), null);
    assert.equal(divePatchPass15(b, commands[0], []), null);
  }
  file(s, 'fury');
  const signed = structuredClone(s.frontsPass15.filed.fury);
  for (const id of words(plans.fury.replace('anonymous', 'sealed'))) s.frontsPass14 = decideFrontPass14(s, 'fury', id);
  const newSlot = migrateSave(s);
  assert.notDeepEqual(newSlot.frontsPass14.reports.fury, signed);
  assert.deepEqual(newSlot.frontsPass15.filed.fury, signed);
  assert.equal(submit(newSlot, 'fury', newSlot.frontsPass14.reports.fury), null);
  assert.deepEqual(exhibits(newSlot).map(p => p.id), ['fury-inventory']);
});

test('PASS15 other choices affect different systems, with caps and no change to a deceased crew member', () => {
  const s = migratedReports({
    clemence: plans.clemence.replace('seal', 'names'), reef: plans.reef.replace('nest', 'wake'),
    directive: plans.directive.replace('loyal rescue', 'silent copy').replace('coexistence', 'crown'),
    builders: plans.builders.replace('erase', 'give'), transport: plans.transport.replace('read colony', 'release asphodel'),
    acheron: plans.acheron.replace('icc', 'crew'), fury: plans.fury.replace('anonymous', 'sealed'),
    sevastopol: plans.sevastopol.replace('embark', 'log')
  });
  const member = s.crew.find(m => m.id === 'crew-09-inez-harlow');
  member.status = 'deceased';
  const loyalty = member.loyalty;
  s.galaxy.worldState[COCYTE].quarantine = 98;
  const before = structuredClone(s.galaxy);
  for (const id of routeIds) file(s, id);
  assert.deepEqual(exhibits(s), []);
  assert.equal(s.crew.find(m => m.id === member.id).loyalty, loyalty);
  assert.equal(s.galaxy.worldState[COCYTE].quarantine, 100);
  assert.equal(s.galaxy.worldState[COCYTE].population, before.worldState[COCYTE].population);
  assert.equal(s.galaxy.resources.credits, before.resources.credits + 295);
  assert.equal(s.galaxy.resources.research, before.resources.research + 16);
  assert.equal(s.galaxy.worldState[routes.directive.world].stability, before.worldState[routes.directive.world].stability - 4);
});

test('PASS15 the registry freezes exhibits at opening and admits only the relevant response', () => {
  let s = migratedReports();
  useGateway(s, 'written');
  for (const name of routeIds) file(s, name);
  assert.equal(decideFrontPass13(s, 'gateway', 'transport-log'), null);
  useGateway(s, 'reserve', 'compare', 'reserve', 'queue', 'reserve', 'instruction', 'again');
  const hearing = useGateway(s, 'szabo', 'freight', 'main');
  assert.equal(hearing.choices.length, 5);
  useGateway(s, 'transport-log', 'compare');
  s = migrateSave(s);
  assert.equal(decideFrontPass13(s, 'gateway', 'transport-log'), null);
  const outcome = useGateway(s, 'acheron-beacons', 'queue', 'clemence-register', 'instruction');
  assert.equal(outcome.admitted, 3);
  assert.equal(outcome.verdict, 'audit');
  const reopened = useGateway(s, 'again', 'written', 'fury-inventory', 'compare', 'transport-log', 'queue');
  assert.equal(reopened.admitted, 1);
});

test('PASS15 MANTA follows a curved path with inertia, collision, missed gates and clean checkpoint recovery', () => {
  const s = migratedReports();
  assert.equal(pursuitLockPass15(s), '');
  assert(pursuitLockPass15(createDefaultSave()));
  const wrong = step([], 385);
  assert(wrong.hit && !wrong.success && wrong.frames.length < 121);
  assert.equal(divePatchPass15(s, 385, []), null);
  const missed = step([], 180);
  assert(!missed.hit && missed.missed && !missed.success);
  const run = step([], commands[0]);
  assert.equal(run.frames[0].pitch, 0);
  assert(run.frames.some(f => Math.abs(f.pitch) > .05));
  assert(Math.abs(run.frames.at(-1).pitch) < Number.EPSILON);
  assert.deepEqual(cleanDivePass15([commands[0], Infinity, 10]), [commands[0]]);
  for (const id of [NaN, 0, -1, 603, 32, '135', 135.5]) assert.equal(step([], id), null);
  assert.equal(divePatchPass15(s, commands[0], [45]), null);
  assert.equal(divePatchPass15(s, commands[0], null), null);
});

test('PASS15 all fifteen gates resume through disk migration and only the first crossing earns quarantine', () => {
  let s = migratedReports();
  const before = s.galaxy.worldState[NACRE].quarantine;
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) Object.assign(s, divePatchPass15(s, 'again', s.frontsPass15.dive));
    for (const [i, order] of commands.entries()) {
      const log = s.frontsPass15.dive, p = position(log), run = step(log, order);
      assert.equal(p.stage.id, stages[Math.floor(i / 5)].id);
      assert.equal(p.x, i * SPAN_PASS15);
      assert(run.success && run.frames.at(-1).y === gates[i]);
      const next = divePatchPass15(s, order, log);
      assert(next);
      s = migrateSave(JSON.parse(JSON.stringify({ ...s, ...next })));
      assert.equal(s.frontsPass15.dive.length, i + 1);
      assert.equal(s.galaxy.worldState[NACRE].quarantine, before + (attempt || i === 14 ? 4 : 0));
    }
    assert(position(s.frontsPass15.dive).done);
    assert.deepEqual(s.frontsPass15.firstDive, commands);
    assert.equal(divePatchPass15(s, 66, commands), null);
  }
});

test('PASS15 the reference hull and all eight reports remain traceable', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url));
  const receipt = JSON.parse(read('docs/development/FRONTS_PASS15_20261214.json'));
  const history = JSON.parse(read('docs/development/MUSIC_PASS12_20261213.json'));
  assert.deepEqual(Object.keys(receipt.routes), routeIds);
  assert.deepEqual(receipt.scenes.map(s => s.id), stages.map(s => s.id));
  for (const s of receipt.scenes) assert.equal(history.tracks[s.score].id, s.track);
  assert.equal(createHash('sha256').update(read(MANTA_ART_V188.path.slice(1))).digest('hex'), MANTA_ART_V188.sha256);
  assert.match(String(read('src/app.js')), /mountFrontsPass15/);
  assert.match(String(read('src/nacre-pursuit-ui-pass15.js')), /drawMantaArtV188/);
});
