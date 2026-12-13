import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_CHARACTER_ROUTES_V251 as prior } from '../src/xeno-trials-character-routes-v251.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V252 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V252 as convoy,
  XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V252 as branch, getXenoTrialsCharacterRouteViewV252 as view,
  normalizeXenoTrialsCharacterRouteClearsV252 as normalize } from '../src/xeno-trials-character-routes-v252.js';
import { settleXenoTrialsActivityV252 as settle } from '../src/xeno-trials-character-route-modes-v252.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, XENO_TRIALS_STAGES_V96 as stages,
  XENO_TRIALS_FACTIONS_V96 as factions } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin,
  normalizeXenoTrialsProgressV96 as load, abandonXenoTrialsV96 as abandon } from '../src/xeno-trials-progress-v96.js';
import { verifyRoutePicker, verifyNativeRoute } from './xeno-trials-character-route-test-host.mjs';

const key = 'characterRoutesClearedV252', activity = entry => ({ branch, id: entry.id });

test('eight separately registered Atlas models have bilingual story beats, attached stages and varied native rules', () => {
  assert.equal(routes.length, 50);
  for (const [index, route] of prior.entries()) assert.equal(routes[index], route);
  assert.equal(new Set(routes.map(route => route.id)).size, 50);
  assert.equal(new Set(routes.map(route => route.fighterId)).size, 50);
  assert.equal(new Set(routes.flatMap(route => route.chapters.map(entry => entry.id))).size, 200);
  assert.equal(convoy.length, 8);
  const orders = new Set();
  for (const route of convoy) {
    assert.ok(fighters.some(fighter => fighter.id === route.fighterId));
    assert.ok(Object.isFrozen(route) && Object.isFrozen(route.chapters));
    for (const field of ['prologue', 'epilogue', 'label', 'supervisor']) {
      assert.ok(route[field] && route[field + 'En']);
      assert.notEqual(route[field], route[field + 'En']);
    }
    assert.equal(new Set(route.chapters.map(entry => entry.stageId)).size, 4);
    assert.equal(new Set(route.chapters.map(entry => entry.opponentId)).size, 4);
    assert.ok(route.chapters.some(entry => entry.rules.goal === 'survive'));
    orders.add(JSON.stringify(route.chapters.map(entry => entry.rules)));
    for (const entry of route.chapters) {
      assert.ok(stages.some(stage => stage.id === entry.stageId));
      assert.ok(fighters.some(fighter => fighter.id === entry.opponentId));
      assert.ok(factions.some(faction => faction.id === entry.factionId && faction.roster.includes(entry.opponentId)), entry.id);
      assert.notEqual(entry.opponentId, route.fighterId);
      assert.ok(entry.id.length <= 64 && Object.isFrozen(entry.rules) && Object.isFrozen(entry));
      for (const name of ['title', 'briefing', 'event']) {
        assert.ok(entry[name] && entry[name + 'En']);
        assert.notEqual(entry[name], entry[name + 'En']);
      }
    }
  }
  assert.equal(orders.size, convoy.length);
});

test('the fifty route options match their actual borrowed fighter, opponent, stage and pending duel after reload', () => {
  verifyRoutePicker(routes, { prefixOnly: true });
});

test('convoy progress cannot be borrowed from another case or fabricated from a later reading', () => {
  const [first, second] = convoy, [one, two, three] = first.chapters;
  assert.deepEqual(normalize({ [first.id]: [three.id], [second.id]: [one.id] }), {});
  assert.deepEqual(normalize({ [first.id]: [one.id, three.id, two.id] }), { [first.id]: [one.id] });
  assert.deepEqual(normalize(Object.create({ [first.id]: [one.id] })), {});
  for (const route of convoy) {
    const profile = fresh(), [open, sealed] = route.chapters;
    assert.equal(Object.hasOwn(load(profile).modesV119, key), false);
    assert.equal(begin(profile, { playerId: route.fighterId }).reason, 'fighter-locked');
    assert.equal(begin(profile, { playerId: route.fighterId, activityV119: activity(sealed) }).applied, false);
    const ticket = begin(profile, { playerId: route.fighterId, activityV119: activity(open) });
    assert.ok(ticket.applied);
    const forged = { ...ticket.config, activityV119: activity(sealed) };
    assert.equal(load({ ...ticket.state, pending: { ...ticket.state.pending, config: forged } }).pending, null);
    const cancelled = abandon(ticket.state);
    assert.deepEqual(cancelled.state.unlocked, profile.unlocked);
    assert.equal(cancelled.state.credits, profile.credits);
    assert.equal(view(route.id, cancelled.state.modesV119).clearedCount, 0);
  }
});

test('older and current dossiers retain each other across settlement, with no duplicate finale award', () => {
  // Pure settlement fixtures only. The native games below use earned readings.
  const route = convoy[0], old = prior.at(-1);
  const value = { ...fresh().modesV119, [key]: { [route.id]: route.chapters.slice(0, 3).map(entry => entry.id) } };
  const win = (modes, chapter) => settle(modes, { activityV119: activity(chapter) }, { winner: 'player' });
  const previous = win(value, old.chapters[0]);
  assert.deepEqual(previous.modes[key], value[key]);
  const last = win(previous.modes, route.chapters[3]);
  assert.deepEqual(last.modes.characterRoutesClearedV251, { [old.id]: [old.chapters[0].id] });
  assert.equal(last.receipt.unlockId, route.fighterId);
  assert.equal(last.receipt.bonus, route.chapters[3].reward);
  const repeated = win(last.modes, route.chapters[3]);
  assert.deepEqual(repeated.modes, last.modes);
  assert.equal(repeated.receipt.bonus, 0);
  assert.equal(repeated.receipt.unlockId, null);
  assert.equal(value[key][route.id].length, 3);
});

for (const route of convoy) test(route.id + ' · earn four readings with CPU duels and standalone file resumes', () => {
  verifyNativeRoute(route, view, key, { replayFinale: route === convoy[0] });
});
