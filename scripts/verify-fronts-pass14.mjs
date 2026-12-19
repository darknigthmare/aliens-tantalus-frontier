import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { frontViewPass13, decideFrontPass13 } from '../src/fronts-pass13.js';
import { EXPEDITIONS_PASS14 as routes, decideFrontPass14 as decide, frontViewPass14 as view,
  normalizeFrontsPass14 as normalize, emptyFrontsPass14, endingStatePass14 } from '../src/fronts-pass14.js';
import { expeditionsPass14 as ui } from '../src/fronts-ui-pass14.js';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const legacy = ['acheron', 'fury', 'sevastopol'];
const names = Object.keys(routes);
function profile() {
  const save = createDefaultSave();
  save.storyCampaignV188.act5 = { schema: 188, phase: 'complete', decision: { option: 'hold', ending: 'freight-first' } };
  save.galaxy.unlockedWorldIds.push(...Object.values(routes).map(r => r.world), 'world-17-gateway-station');
  save.strategy.insertionSeenWorldIdsV188 = legacy.map(k => routes[k].world);
  save.sideCampaignsV188.queens = { phase: 'accepted', callDay: 1, acceptedDay: 1, arrivedDay: 1,
    done: ['queens-1-1-quai', 'queens-1-2-bassins'] };
  return migrateSave(save);
}

function action(s, front, command) {
  const old = structuredClone(s.frontsPass14);
  const next = decide(s, front, command);
  assert(next, front + ' unexpected ' + command);
  assert.deepEqual(s.frontsPass14, old);
  s.frontsPass14 = next;
  assert.deepEqual(normalize(s), next);
  return view(s, front);
}

const paths = {
  reef: 'tmttt mtmll lmttt nest', clemence: 'mlll ttmlm lmmt names mmlmt',
  directive: 'save mttt lmttt ttml lmmtt loyal rescue attuned attuned attuned ttmlmm coexistence',
  builders: 'lmmt llmm ttmml ttmll escort lmmt mttmm mtmlm ttmll lmttt erase',
  transport: 'mmlm lmttt tttmm read asphodel ttmlm',
  acheron: 'llmmt tmmt tmlmt icc', fury: 'ttmll mttmm sealed', sevastopol: 'llmmm ttmm embark'
};
const lanes = { t: 'top', m: 'mid', l: 'low' };
const commands = path => path.split(' ').flatMap(word => /^[tml]+$/.test(word) ? [...word].map(c => lanes[c]) : word);
function play(s, front, path = paths[front]) {
  const scenes = new Set();
  for (const id of commands(path)) {
    const en = view(s, front, 'en');
    assert(!en.lock && !en.failed, en.body);
    assert(en.choices.some(c => c.id === id), id + ' in ' + en.id);
    scenes.add(en.id);
    action(s, front, id);
  }
  const result = view(s, front);
  if (path === paths[front]) {
    assert(result.done);
    assert.deepEqual([...scenes], routes[front].scenes.map(x => x.id));
  }
  return result;
}

test('PASS14 access follows credits, the pools, travel, orbital visits and branch progress', () => {
  const old = createDefaultSave();
  delete old.frontsPass14;
  assert.deepEqual(migrateSave(old).frontsPass14, emptyFrontsPass14());
  for (const id of names) {
    assert.match(view(old, id).lock, /Acte V/);
    assert.equal(decide(old, id, commands(paths[id])[0]), null);
  }
  const s = profile();
  s.sideCampaignsV188.queens.done.length = 0;
  assert.match(view(s, 'reef').lock, /bassins/);
  s.frontsPass14 = emptyFrontsPass14();
  s.strategy.insertionSeenWorldIdsV188 = [];
  assert.match(view(s, 'fury').lock, /orbite/);
  s.galaxy.shipWorldIdV116 = routes.fury.world;
  s.frontsPass14 = normalize(s);
  s.galaxy.shipWorldIdV116 = routes.acheron.world;
  assert.equal(view(s, 'fury').lock, '');
  assert.equal(view(s, 'acheron').lock, '');
  s.voyageV188.log.push({ kind: 'arrive', b: routes.sevastopol.world });
  assert.equal(view(s, 'sevastopol').lock, '');
  assert.equal(decide(s, 'directive', 'save'), null);
  s.sideCampaignsV188.queens.scenesSeen = ['campaign-debrief'];
  assert.equal(view(s, 'directive').lock, '');
  assert.match(view(s, 'builders').lock, /Clémence/);
  assert.match(view(s, 'transport').lock, /trois/);
  for (const alter of [
    o => o.strategy.currentOperation = { id: 'current' }, o => o.voyageV188.transit = {}, o => o.voyageV188.pending = {},
    o => o.galaxy.jumpV116 = { phase: 'charging' }, o => o.hub.activeCrisis = { id: 'wake', resolved: false },
    o => o.galaxy.unlockedWorldIds = []
  ]) {
    const changed = structuredClone(s);
    alter(changed);
    assert.equal(decide(changed, 'clemence', 'mid'), null);
  }
});

test('PASS14 all 167 orders reach all 34 scenes and survive normal save migration in both languages', () => {
  let s = profile();
  const record = structuredClone(s.galaxy.completedCampaignIds), resources = structuredClone(s.galaxy.resources);
  let orders = 0;
  for (const front of names) {
    assert.equal(view(s, front).lock, '');
    const v = play(s, front);
    assert.equal(v.accepted, commands(paths[front]).length);
    orders += v.accepted;
    s = migrateSave(JSON.parse(JSON.stringify(s)));
    assert.deepEqual(view(s, front), v);
    assert.equal(view(s, front, 'en').done, true);
    assert.notEqual(view(s, front, 'en').body, v.body);
    assert.deepEqual(s.frontsPass14.reports[front], commands(paths[front]));
  }
  assert.equal(orders, 167);
  assert.deepEqual(s.galaxy.completedCampaignIds, record);
  assert.deepEqual(s.galaxy.resources, resources);
  assert.equal(Object.keys(s.frontsPass14.reports).length, 8);
});

test('PASS14 chart physics, missed objectives, hull depletion, repair and isolated retry', () => {
  const s = profile();
  play(s, 'fury');
  play(s, 'clemence', 'mlll ttmlm');
  const checkpoint = structuredClone(s.frontsPass14);
  const failure = action(s, 'clemence', 'top');
  assert(failure.failed);
  assert.equal(decide(s, 'clemence', 'mid'), null);
  assert.equal(view(migrateSave(s), 'clemence').failed, true);
  action(s, 'clemence', 'retry');
  assert.deepEqual(s.frontsPass14, checkpoint);
  assert.equal(decide(s, 'clemence', 'retry'), null);
  const lost = play(s, 'reef', 'lt');
  assert(lost.failed && lost.board.reserve === 0);
  action(s, 'reef', 'retry');
  const ward = profile();
  action(ward, 'clemence', 'mid');
  assert.equal(action(ward, 'clemence', 'top').board.reserve, 1);
  assert.equal(action(ward, 'clemence', 'mid').board.reserve, 2);
  assert.equal(view(s, 'fury').done, true);
});

test('PASS14 only a complete hospital extraction opens Szabo, testimony survives a replay', () => {
  let s = profile();
  assert.equal(decideFrontPass13(s, 'gateway', 'szabo'), null);
  play(s, 'clemence', 'mlll ttmlm lmmt seal');
  assert.equal(decideFrontPass13(s, 'gateway', 'szabo'), null);
  play(s, 'clemence', 'mmlmt');
  for (const choice of ['szabo', 'freight', 'main']) s.frontsPass13 = decideFrontPass13(s, 'gateway', choice);
  assert.equal(frontViewPass13(s, 'gateway').witness, 'Dr Hana Szabo');
  action(s, 'clemence', 'again');
  s = migrateSave(s);
  assert(frontViewPass13(s, 'gateway').delivered);
  assert(!view(s, 'clemence').started);
  assert.equal(view(s, 'directive').lock, '');
  assert(view(s, 'builders').lock);
});

test('PASS14 invalid action suffixes, false reports and premature endings give no credit', () => {
  const s = profile();
  const raw = { schema: 14, reports: { clemence: ['names'], directive: commands(paths.directive), builders: ['erase'] },
    journals: { clemence: ['mid', 'again', ...commands(paths.clemence)], reef: [null], transport: commands(paths.transport) } };
  const cleaned = normalize(s, raw);
  assert.deepEqual(cleaned.reports, {});
  assert.deepEqual(cleaned.journals, { clemence: ['mid'] });
  assert.deepEqual(normalize(s, { schema: 14, reports: { clemence: Array(5000).fill('low') } }).reports, {});
  assert.deepEqual(normalize(s, { schema: 99, journals: { reef: ['top'] } }).journals, {});
  for (const id of ['constructor', '__proto__', 'unknown']) {
    assert.equal(view(s, id), null);
    assert.equal(decide(s, id, 'top'), null);
  }
});

test('PASS14 Murmure honours V131 eligibility for all four conclusions and the actual boss phase', () => {
  const s = profile();
  play(s, 'clemence');
  play(s, 'directive', 'save mttt lmttt ttml lmmtt');
  assert.equal(view(s, 'directive').score, 'choir');
  for (const [path, available] of [
    ['loyal rescue attuned attuned attuned', ['coexistence', 'sacrifice']],
    ['silent copy attuned attuned attuned', ['crown', 'sacrifice']],
    ['loyal rescue severed severed attuned', ['severance', 'sacrifice']],
    ['silent rescue attuned severed attuned', ['sacrifice']]
  ]) {
    const branch = structuredClone(s);
    const pylons = play(branch, 'directive', path);
    assert.deepEqual(endingStatePass14(pylons.flags).endings, []);
    assert.equal(decide(branch, 'directive', 'coexistence'), null);
    const debate = play(branch, 'directive', 'ttmlmm');
    assert.deepEqual(debate.choices.map(c => c.id), available);
    for (const id of available) assert(action(structuredClone(branch), 'directive', id).done);
  }
});

test('PASS14 the three Hiéron conclusions require the proper mission route and Viret report', () => {
  const s = profile();
  play(s, 'clemence'); play(s, 'directive');
  const enter = 'lmmt llmm ttmml ttmll ';
  for (const option of ['refuse', 'escort']) {
    const branch = structuredClone(s);
    const temple = play(branch, 'builders', enter + option + ' lmmt mttmm mtmlm');
    assert.equal(temple.score, 'sleeper');
    const choice = play(branch, 'builders', 'ttmll lmttt');
    assert.equal(choice.choices.length, option === 'escort' ? 3 : 2);
    if (option === 'refuse') assert.equal(decide(branch, 'builders', 'give'), null);
    for (const { id } of choice.choices) {
      const fork = structuredClone(branch);
      assert(action(fork, 'builders', id).done);
      assert.equal(view(fork, 'transport').lock, '');
    }
  }
});

test('PASS14 touch, keyboard and text alternatives expose the same chart, orders and live counts', () => {
  const s = profile();
  assert.deepEqual(Object.values(ui.shortcuts), Object.values(lanes));
  const first = ui.view(s, 'reef', 'en');
  assert.match(first.chartText, /Column 1, beacon, clear, danger/);
  assert.equal(first.board.lane, 1);
  action(s, 'reef', ui.shortcuts.ArrowUp);
  assert.equal(ui.view(s, 'reef', 'fr').board.collected, 1);
  assert.match(ui.view(s, 'reef', 'fr').chartText, /Colonne 2/);
  const app = read('src/app.js');
  assert.match(app, /saveSystem\.commit\(\{ frontsPass14 \}\)/);
  assert.match(app, /expeditionsPass14\.scores\.includes\(audio\.scene\)/);
});

test('PASS14 every musical destination, canonical legacy ID and chart is traceable', () => {
  const report = JSON.parse(read('docs/development/FRONTS_PASS14_20261213.json'));
  const library = JSON.parse(read('docs/development/MUSIC_PASS12_20261213.json')).tracks;
  const bible = read('docs/narrative/CAMPAGNE_PRINCIPALE.md');
  const scenes = Object.values(routes).flatMap(r => r.scenes);
  assert.equal(scenes.length, 34);
  assert.equal(new Set(scenes.map(s => s.id)).size, 34);
  assert.deepEqual(scenes.map(s => s.id), report.scenes.map(s => s.id));
  assert.deepEqual(ui.scores.sort(), Object.values(report.tracks).map(t => t.score).sort());
  assert.equal(ui.scores.length, 8);
  let count = 0;
  for (const s of scenes) {
    const row = report.scenes.find(r => r.id === s.id);
    assert.equal(s.title[0], row.title);
    assert.equal(s.score, row.score);
    assert.equal(library[s.score].id, row.track);
    assert(report.tracks[row.track].sceneIds.includes(s.id));
    assert(row.gap && row.placement);
    if (s.id.startsWith('legacy-')) assert(bible.includes('`' + s.id + '`'));
    for (const step of s.steps) {
      if (!step.columns) continue;
      count++;
      for (const c of step.columns) assert.match(c, /^[.#*+]{3}$/);
      assert(step.columns.filter(c => c.includes('*')).length >= step.target);
    }
  }
  assert.equal(count, 32);
});

test('PASS14 alternate rescues, logs, rerouting and archives change the saved debrief', () => {
  const s = profile();
  for (const [front, replacements] of Object.entries({
    reef: { nest: 'wake' }, clemence: { names: 'seal' }, directive: { save: 'stay' },
    builders: { erase: 'keep' }, transport: { read: 'release', asphodel: 'colony' },
    acheron: { icc: 'crew' }, fury: { sealed: 'anonymous' }, sevastopol: { embark: 'log' }
  })) {
    const alternate = structuredClone(s);
    const text = play(s, front).body;
    const path = paths[front].split(' ').map(p => replacements[p] || p).join(' ');
    const result = play(alternate, front, path);
    assert(result.done);
    assert.notEqual(text, result.body);
    assert.deepEqual(view(migrateSave(alternate), front), result);
  }
});

test('PASS14 all 32 layouts are distinct and every map and outcome can draw without changing a choice', () => {
  const layouts = new Set();
  for (const route of Object.values(routes)) for (const scene of route.scenes)
    for (const step of scene.steps) if (step.columns) layouts.add(step.columns.join(' '));
  assert.equal(layouts.size, 32);
  let fills = 0;
  const ctx = { beginPath() {}, stroke() {}, arc() {}, fill() {}, lineTo() {}, moveTo() {}, save() {}, restore() {},
    closePath() {}, clip() {}, rect() {}, translate() {}, strokeRect() {}, fillRect() { fills++; },
    createLinearGradient() { return { addColorStop() {} }; } };
  const s = profile();
  function render(route) {
    const v = ui.view(s, route, 'en');
    const before = structuredClone(v);
    fills = 0;
    ui.draw({ getContext: () => ctx }, v);
    assert(fills > 100);
    assert.deepEqual(v, before);
  }
  for (const front of names) {
    for (const command of commands(paths[front])) {
      render(front);
      s.frontsPass14 = decide(s, front, command);
    }
    render(front);
  }
});
