import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_NEW_CHARACTER_ROUTES_V253 as routes } from '../src/xeno-trials-character-routes-v253.js';
import { createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as normalize } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96 as start, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt } from '../src/xeno-trials-engine-v96.js';
import { normalizeXenoTrialsRecorderV253 as restore, sealXenoTrialsRecorderV253 as seal,
  readXenoTrialsRecorderV253 as read, sampleXenoTrialsRecorderV253 as sample } from '../src/xeno-trials-recorder-v253.js';
import { getXenoTrialsRecorderMatchV253 as draft, renderXenoTrialsRecorderV253 as render,
  renderXenoTrialsTunerV253 as tune } from '../src/xeno-trials-recorder-ui-v253.js';
import { terminal } from './xeno-trials-character-route-test-host.mjs';
import { createStandaloneTrialsStore as open } from '../src/xeno-trials-standalone-save.js';
import { migrateSave } from '../src/save.js';

// Synthetic receipts exercise migration and rejection independently of the
// earned CPU campaign in verify-xeno-trials-character-routes-v253.mjs.
const keys = { roll: 10, med: 5, delay: 7, seal: 3 };
const picks = ['0','1','0','1'];
function collected() {
  const data = fresh();
  data.modesV119.characterRoutesClearedV253 = Object.fromEntries(routes.map(r => [r.id, r.chapters.map(c => c.id)]));
  data.unlocked = [...new Set([...data.unlocked, ...routes.map(r => r.fighterId)])];
  return data;
}
const completed = () => ({ ...collected(), recorderV253: { ...keys } });

test('the empty recorder points to the right lead in each pair without revealing findings or the final crew', () => {
  const data = fresh();
  assert.deepEqual(read(data).stations.map(row => row.lead), ['commando-dd','newborn-resurrection','space-jockey','rogue-king']);
  assert.doesNotMatch(render(data), /data-rec-slot|data-rec-offset|Dernier départ|virement/);
  assert.match(render(data, 'en'), /Twelve empty seats/);
  assert.equal(restore(keys, data), null);
  assert.equal(seal(data, 'roll', keys.roll).applied, false);
  assert.equal(draft(data, picks, 'cpu'), null);
  const partial = collected();
  partial.modesV119.characterRoutesClearedV253['commando-dd'].length = 1;
  partial.modesV119.characterRoutesClearedV253['jerri-first'].length = 3;
  assert.equal(read(partial).stations[0].lead, 'jerri-first');
  assert.equal(read(partial).stations[0].count, 4);
  assert.equal(seal(partial, 'roll', keys.roll).applied, false);
});

test('each tape is a distinct circular shift with only one match and twelve accessible digits per clock', () => {
  const data = collected();
  for (const row of read(data).stations) {
    const valid = [];
    for (let offset = 0; offset < 12; offset++) {
      const signal = sample(row.id, offset);
      assert.equal(signal.reference.length, 12);
      assert.equal(signal.tape.length, 12);
      if (signal.aligned) valid.push(offset);
      assert.equal(signal.aligned, signal.matches === 12);
      assert.equal(signal.aligned, seal(data, row.id, offset).applied);
      const html = tune(row, offset, 'fr', false);
      assert.equal((html.match(/data-level=/g) ?? []).length, 24);
      assert.equal(html.includes('data-rec-action="seal" disabled'), !signal.aligned);
      assert.ok(html.includes([...signal.tape].join(' ')));
    }
    assert.deepEqual(valid, [keys[row.id]]);
    for (const bad of [-1, 12, 3.25, '3', null, NaN, Infinity]) assert.equal(sample(row.id, bad), null);
  }
  for (const id of ['__proto__','length','roll ',{},'constructor']) assert.equal(sample(id, 0), null);
});

test('seals commute, reject repeat claims and never touch credits, ledger, XP or rights', () => {
  const data = collected(), original = structuredClone(data);
  let current = data;
  for (const id of ['med','roll','seal','delay']) {
    assert.equal(draft(current, picks, 'local'), null);
    const next = seal(current, id, keys[id]);
    assert.equal(next.applied, true);
    assert.equal(seal(next.state, id, keys[id]).applied, false);
    current = normalize(next.state);
  }
  assert.deepEqual(data, original);
  assert.deepEqual(current, normalize(completed()));
  assert.equal(read(current).complete, true);
  assert.match(render(current), /Dernier départ/);
  assert.match(render(current, 'en'), /Last departure/);
  assert.doesNotMatch(render(current, 'en'), /Dernier départ|Suivre la piste|SCELLÉ/);
});

test('a lost chapter or authorization invalidates only the affected evidence, pending runs suspend controls', () => {
  for (const route of routes) {
    const p = completed();
    p.unlocked = p.unlocked.filter(id => id !== route.fighterId);
    assert.equal(read(p).count, 3);
    assert.equal(draft(p, picks, 'cpu'), null);
    const q = completed();
    q.modesV119.characterRoutesClearedV253[route.id].splice(1,1);
    assert.equal(read(normalize(q)).count, 3);
    assert.equal(draft(q, picks, 'cpu'), null);
  }
  for (const status of [{ pending: {} }, { modesV119: { ...completed().modesV119, challengeRun: {} } }]) {
    assert.equal(seal({ ...collected(), ...status }, 'roll', 10).applied, false);
    assert.equal(draft({ ...completed(), ...status }, picks, 'local'), null);
    assert.match(render({ ...completed(), ...status }), /data-rec-action="cpu" disabled/);
  }
});

test('both games retain the seals across real migrations, backups and storage failures', () => {
  const state = completed();
  const migrated = migrateSave({ xenoTrialsV96: state });
  assert.deepEqual(migrateSave(migrated).xenoTrialsV96.recorderV253, keys);
  assert.equal(normalize(fresh()).recorderV253, undefined);
  let raw = null, fail = false;
  const storage = { getItem: () => raw, setItem: (_, value) => { if (fail) throw Error('full'); raw = value; } };
  const store = open(storage);
  store.commitProgress(collected());
  const original = raw;
  fail = true;
  assert.throws(() => store.commitProgress(state));
  assert.equal(original, raw);
  assert.equal(read(store.progress()).count, 0);
  fail = false;
  store.commitProgress(state);
  const backup = store.exportBackup();
  const restored = open(storage);
  restored.importBackup(backup);
  assert.equal(read(restored.progress()).complete, true);
  for (const invalid of [{...keys, roll: 0}, {...keys, unknown: 9}, ['roll'], null, {...keys, seal:'3'}]) {
    const broken = JSON.parse(backup);
    broken.progress.recorderV253 = invalid;
    assert.throws(() => restored.importBackup(JSON.stringify(broken)), /profile-incompatible/);
    assert.equal(restored.exportBackup(), backup);
  }
});

test('sixteen line-ups take native inputs against CPU or a local opponent without a campaign ticket', () => {
  const data = completed(), original = structuredClone(data), lineups = new Set();
  for (let i = 0; i < 16; i++) {
    const selection = i.toString(2).padStart(4, '0').split('');
    for (const controls of ['local', 'cpu']) {
      const config = draft(data, selection, controls);
      const { playerTeam, opponentTeam, clashV233 } = config.exhibitionV232;
      assert.equal(config.activityV119, undefined);
      assert.equal(config.exhibitionV232.controls, controls);
      assert.equal(clashV233.mode, 'timing');
      assert.equal(config.exhibitionV232.assists, true);
      const ids = [...playerTeam,...opponentTeam].map(row => row.id);
      lineups.add(ids.join('/'));
      assert.equal(new Set(ids).size, 4);
      const duel = start(config), x = duel.fighters[0].x;
      for (let n = 0; n < 25; n++) step(duel, dt, { right: true }, controls === 'local' ? {left:true} : null);
      assert.ok(duel.fighters[0].x > x);
      assert.equal(duel.config.stageId, 'tantalus-cargo');
    }
  }
  assert.equal(lineups.size, 16);
  for (const invalid of [null, [], [0,0,0,0], ['2',...picks.slice(1)], [...picks, '1'], new Array(4)]) {
    assert.equal(draft(data, invalid, 'cpu'), null);
  }
  assert.equal(draft(data, picks, 'online'), null);
  assert.deepEqual(data, original);
});

test('the controller opens the current lead only on a live route screen', async () => {
  const {ui, el} = terminal(fresh());
  const follow = { dataset: { recAction: 'follow' }, closest: () => ({ dataset: { recStation: 'med' } }) };
  assert.equal(await ui.recorderActionV253(follow), false);
  ui.chooseBranchV119('character-routes');
  const panel = el('recorder');
  panel.open = true;
  ui.canCommit = () => false;
  assert.equal(await ui.recorderActionV253(follow), false);
  ui.canCommit = () => true;
  assert.equal(await ui.recorderActionV253(follow), true);
  assert.equal(el('character-route-select').value, 'newborn-resurrection');
  assert.equal(panel.open, false);
});

test('sealing one clock preserves a second adjustment and retries failed storage without a false success notice', async () => {
  const data = collected(), {ui,el} = terminal(data);
  ui.chooseBranchV119('character-routes');
  const panel = el('recorder');
  panel.open = true;
  let attempts = 0;
  ui.onCommit = next => {
    if (++attempts === 1) throw Error('quota');
    Object.assign(data, next);
  };
  const notice = { textContent: '' }, draft = { innerHTML: '' };
  panel.querySelector = selector => {
    if (selector === '.xt-rec-notice') return notice;
    if (selector === '[data-rec-station="med"] [data-rec-offset]') return { dataset: { recOffset: '4' } };
    if (selector === '[data-rec-station="med"] .xt-rec-tuner') return draft;
    return null;
  };
  const card = { dataset: {recStation:'roll'}, querySelector: () => ({ dataset:{recOffset:'10'} }) };
  const button = { dataset:{recAction:'seal'}, closest: () => card };
  assert.equal(await ui.recorderActionV253(button), false);
  assert.match(notice.textContent, /Échec/);
  assert.equal(data.recorderV253, undefined);
  assert.equal(await ui.recorderActionV253(button), true);
  assert.match(notice.textContent, /Preuve conservée/);
  assert.deepEqual(data.recorderV253, { roll: 10 });
  assert.match(draft.innerHTML, /data-rec-offset="4"/);
  assert.equal(await ui.recorderActionV253(button), false);
  assert.equal(attempts, 2);
});
