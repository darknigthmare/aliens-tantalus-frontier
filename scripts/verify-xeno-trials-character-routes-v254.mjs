import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_CHARACTER_ROUTES_V253 as prior } from '../src/xeno-trials-character-routes-v253.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V254 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V254 as shifts,
  XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V254 as branch, getXenoTrialsCharacterRouteViewV254 as view,
  normalizeXenoTrialsCharacterRouteClearsV254 as normalize, resolveXenoTrialsCharacterRouteChapterV254 as resolve
} from '../src/xeno-trials-character-routes-v254.js';
import { settleXenoTrialsActivityV254 as settle } from '../src/xeno-trials-character-route-modes-v254.js';
import { displayXenoTrialsRouteEntryV231 as card, renderXenoTrialsCharacterRouteStoryV231 as story } from '../src/xeno-trials-character-route-ui-v231.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, XENO_TRIALS_STAGES_V96 as stages,
  XENO_TRIALS_FACTIONS_V96 as factions } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin,
  normalizeXenoTrialsProgressV96 as load, abandonXenoTrialsV96 as abandon } from '../src/xeno-trials-progress-v96.js';
import { createStandaloneTrialsStore } from '../src/xeno-trials-standalone-save.js';
import { verifyRoutePicker, verifyNativeRoute } from './xeno-trials-character-route-test-host.mjs';

const key = 'characterRoutesClearedV254';
const ticket = chapter => ({ activityV119: { branch, id: chapter.id }, playerId: chapter.forcedPlayerId });

test('ORSAY adds eight models and four mirrored handovers to the first 58 routes', () => {
  assert.equal(routes.length, 66);
  for (const [i, old] of prior.entries()) assert.equal(routes[i], old);
  for (const field of ['id', 'fighterId']) assert.equal(new Set(routes.map(route => route[field])).size, 66);
  assert.equal(new Set(routes.flatMap(route => route.chapters.map(entry => entry.id))).size, 264);
  const entries = shifts.flatMap(route => route.chapters);
  assert.equal(entries.length, 32);
  for (const field of ['title', 'titleEn', 'opponentId']) assert.equal(new Set(entries.map(entry => entry[field])).size, 32);
  assert.equal(new Set(entries.map(entry => entry.stageId)).size, 28);
  assert.equal(new Set(entries.map(entry => JSON.stringify(entry.rules))).size, 8);
  const zones = ['xt179-colony-security', 'xt179-logistics', 'xt193-salvage-cradle', 'xt254-orsay'];
  for (const [i, stage] of zones.entries()) {
    const [night, office] = shifts.slice(i * 2, i * 2 + 2);
    const a = night.chapters[3], b = office.chapters[3];
    assert.equal(a.stageId, stage);
    assert.equal(b.stageId, stage);
    assert.equal(a.opponentId, office.fighterId);
    assert.equal(b.opponentId, night.fighterId);
    assert.deepEqual(a.rules, b.rules);
    assert.equal(a.supervisor, b.supervisor);
    assert.equal(a.supervisorEn, b.supervisorEn);
  }
  for (const route of shifts) {
    assert.ok(fighters.some(f => f.id === route.fighterId));
    assert.ok(Object.isFrozen(route) && Object.isFrozen(route.chapters));
    assert.equal(route.chapters.length, 4);
    assert.ok(route.chapters.some(entry => entry.rules.goal === 'survive'));
    for (const [i, entry] of route.chapters.entries()) {
      assert.ok(Object.isFrozen(entry) && Object.isFrozen(entry.rules));
      assert.equal(entry.id, `xt254-${route.id}-${i + 1}`);
      assert.equal(entry.forcedPlayerId, route.fighterId);
      assert.notEqual(entry.opponentId, route.fighterId);
      assert.ok(stages.some(stage => stage.id === entry.stageId));
      assert.ok(fighters.some(f => f.id === entry.opponentId));
      assert.ok(factions.some(f => f.id === entry.factionId && f.roster.includes(entry.opponentId)), entry.id);
    }
  }
});

test('all 66 choices preserve their model, arena and opponent through a saved ticket', () => {
  verifyRoutePicker(routes, { prefixOnly: true });
});

test('the two sides of a handover keep separate FR and EN logs without revealing the other side', () => {
  for (const [index, route] of shifts.entries()) {
    const rival = shifts[index ^ 1];
    assert.ok(route.prologue.includes('ORSAY') && route.prologueEn.includes('ORSAY'));
    for (const language of ['fr', 'en']) {
      const text = (entry, field) => entry[field + (language === 'en' ? 'En' : '')];
      for (let count = 0; count <= route.chapters.length; count++) {
        const modes = { [key]: { [route.id]: route.chapters.slice(0, count).map(entry => entry.id) } };
        const current = view(route.id, modes), html = story(current, language);
        assert.equal(view(rival.id, modes).clearedCount, 0);
        assert.ok(html.includes(text(route, 'label')) && html.includes(text(route, 'prologue')));
        assert.equal(html.includes(text(route, 'epilogue')), count === 4);
        assert.ok(!html.includes(text(rival, 'epilogue')));
        for (const [i, entry] of current.chapters.entries()) {
          assert.equal(html.includes(text(entry, 'event')), i < count);
          const visible = card(entry, language);
          if (i > count) {
            assert.equal(resolve(entry.id, modes), null);
            assert.equal(visible.opponentId, null);
            assert.equal(visible.stageId, null);
            assert.equal(visible.event, '');
          } else {
            assert.deepEqual(resolve(entry.id, modes), entry);
            for (const field of ['title', 'briefing', 'event', 'act', 'supervisor']) {
              assert.notEqual(entry[field], entry[field + 'En']);
              assert.equal(visible[field], text(entry, field));
            }
          }
        }
      }
    }
  }
});

test('a stolen badge, crossed appointment or abandoned shift grants no rights', () => {
  const profile = fresh();
  assert.equal(Object.hasOwn(load(profile).modesV119, key), false);
  for (const [i, route] of shifts.entries()) {
    const [first, second, third] = route.chapters, rival = shifts[i ^ 1];
    assert.equal(begin(profile, { playerId: route.fighterId }).reason, 'fighter-locked');
    assert.equal(begin(profile, ticket(second)).applied, false);
    const started = begin(profile, ticket(first));
    assert.ok(started.applied);
    for (const swapped of [second, rival.chapters[0]]) {
      const pending = { ...started.state.pending, config: { ...started.config, activityV119: ticket(swapped).activityV119 } };
      assert.equal(load({ ...started.state, pending }).pending, null);
    }
    assert.deepEqual(normalize({ [route.id]: [first.id, third.id], [rival.id]: [first.id] }), { [route.id]: [first.id] });
    assert.deepEqual(normalize(Object.create({ [route.id]: [first.id] })), {});
    const cancelled = abandon(started.state);
    assert.deepEqual(cancelled.state.unlocked, profile.unlocked);
    assert.equal(cancelled.state.credits, profile.credits);
    assert.equal(view(route.id, cancelled.state.modesV119).clearedCount, 0);
  }
});

test('crediting earlier routes preserves ORSAY and rejecting a broken shift file leaves the entire profile intact', () => {
  // Settlement and storage fixtures only. Each of the eight full CPU runs follows below.
  const [first, second, third] = shifts[0].chapters;
  const pay = (modes, entry, winner = 'player') => settle(modes, ticket(entry), { winner });
  const opened = pay(fresh().modesV119, first);
  const old = prior.at(-1).chapters[0], older = prior.at(-9).chapters[0];
  const archived = pay(opened.modes, old), paid = pay(archived.modes, older);
  assert.deepEqual(paid.modes[key], { [first.routeId]: [first.id] });
  assert.deepEqual(paid.modes.characterRoutesClearedV253, { [old.routeId]: [old.id] });
  assert.deepEqual(paid.modes.characterRoutesClearedV252, { [older.routeId]: [older.id] });
  for (const receipt of [pay(paid.modes, second, 'opponent'), pay(paid.modes, first), pay(paid.modes, third)]) {
    assert.deepEqual(receipt.modes, paid.modes);
    assert.equal(receipt.receipt.bonus, 0);
    assert.equal(receipt.receipt.unlockId, null);
  }
  const progressed = pay(paid.modes, second).modes;
  assert.deepEqual(progressed.characterRoutesClearedV253, paid.modes.characterRoutesClearedV253);
  assert.deepEqual(progressed.characterRoutesClearedV252, paid.modes.characterRoutesClearedV252);
  let raw = null;
  const store = createStandaloneTrialsStore({ getItem: () => raw, setItem: (_, file) => { raw = file; } });
  store.commitProgress({ ...fresh(), modesV119: progressed });
  const original = store.exportBackup(), crossed = JSON.parse(original);
  crossed.progress.modesV119[key][first.routeId][1] = shifts[1].chapters[1].id;
  assert.throws(() => store.importBackup(JSON.stringify(crossed)), /profile-incompatible/);
  assert.equal(store.exportBackup(), original);
});

for (const route of shifts) test(route.id + ' · earn all shifts from four CPU duels with individual file resumes', () => {
  verifyNativeRoute(route, view, key, { replayFinale: route === shifts[0] });
});
