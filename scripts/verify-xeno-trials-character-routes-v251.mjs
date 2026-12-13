import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_CHARACTER_ROUTES_V245 as prior } from '../src/xeno-trials-character-routes-v245.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V251 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V251 as additions,
  XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V251 as branch, getXenoTrialsCharacterRouteViewV251 as view,
  normalizeXenoTrialsCharacterRouteClearsV251 as normalize } from '../src/xeno-trials-character-routes-v251.js';
import { settleXenoTrialsActivityV251 } from '../src/xeno-trials-character-route-modes-v251.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, XENO_TRIALS_STAGES_V96 as stages,
  XENO_TRIALS_FACTIONS_V96 as factions } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin, settleXenoTrialsV96 as settle,
  normalizeXenoTrialsProgressV96 as load,
  abandonXenoTrialsV96 as abandon } from '../src/xeno-trials-progress-v96.js';
import { renderXenoTrialsCharacterRouteStoryV231 as story } from '../src/xeno-trials-character-route-ui-v231.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as step } from '../src/xeno-trials-engine-v96.js';
import { terminal, verifyRoutePicker, verifyNativeRoute } from './xeno-trials-character-route-test-host.mjs';

const activity = chapter => ({ branch, id: chapter.id });
const issue = (state, route, index) => begin(state,
  { playerId: route.fighterId, activityV119: activity(route.chapters[index]) });
const key = 'characterRoutesClearedV251';

test('Table Nine extends all previous dossiers with eight distinct registered models and authored FR/EN readings', () => {
  assert.equal(additions.length, 8);
  assert.equal(routes.length, 42);
  for (const [index, route] of prior.entries()) assert.equal(routes[index], route);
  assert.equal(new Set(routes.map(route => route.fighterId)).size, routes.length);
  assert.equal(new Set(routes.map(route => route.id)).size, routes.length);
  assert.equal(new Set(routes.flatMap(route => route.chapters.map(chapter => chapter.id))).size, 168);
  for (const route of additions) {
    assert.equal(route.chapters.length, 4);
    assert.ok(fighters.some(fighter => fighter.id === route.fighterId));
    assert.ok(Object.isFrozen(route) && Object.isFrozen(route.chapters));
    for (const chapter of route.chapters) {
      assert.ok(stages.some(stage => stage.id === chapter.stageId));
      assert.ok(fighters.some(fighter => fighter.id === chapter.opponentId));
      assert.notEqual(route.fighterId, chapter.opponentId);
      assert.ok(factions.some(faction => faction.id === chapter.factionId));
      assert.ok(Object.isFrozen(chapter) && Object.isFrozen(chapter.rules));
      assert.ok(chapter.id.length <= 64);
      for (const field of ['title', 'briefing', 'event']) {
        assert.ok(chapter[field] && chapter[field + 'En']);
        assert.notEqual(chapter[field], chapter[field + 'En']);
      }
    }
    for (const language of ['fr', 'en']) {
      const initial = story(view(route.id), language);
      assert.ok(initial.includes(language === 'fr' ? route.prologue : route.prologueEn));
      assert.ok(!initial.includes(language === 'fr' ? route.epilogue : route.epilogueEn));
    }
  }
});

test('only sequential first clears survive storage, without mixing the older namespaces or issuing a loan outside its duel', () => {
  const [route, other] = additions, previous = prior.at(-1), [first, second, third] = route.chapters;
  assert.deepEqual(normalize({ [route.id]: [second.id, first.id], [other.id]: [first.id] }), {});
  assert.deepEqual(normalize({ [route.id]: [first.id, third.id, second.id] }), { [route.id]: [first.id] });
  assert.deepEqual(normalize(Object.create({ [route.id]: [first.id] })), {});
  const profile = fresh();
  assert.equal(Object.hasOwn(load(profile).modesV119, key), false);
  assert.equal(issue(profile, route, 1).applied, false);
  assert.equal(begin(profile, { playerId: route.fighterId }).reason, 'fighter-locked');
  const issued = issue(profile, route, 0);
  assert.ok(issued.applied);
  assert.equal(load({ ...issued.state, pending: { ...issued.state.pending, config: {
    ...issued.config, activityV119: activity(other.chapters[0]) } } }).pending, null);
  const abandoned = abandon(issued.state);
  assert.deepEqual(abandoned.state.unlocked, profile.unlocked);
  assert.equal(abandoned.state.credits, profile.credits);
  assert.equal(Object.hasOwn(abandoned.state.modesV119, key), false);
  // Pure progression fixture, separate from the complete native runs below.
  const cleared = { [route.id]: [first.id] };
  const modes = { ...profile.modesV119, [key]: cleared };
  const old = settleXenoTrialsActivityV251(modes, { activityV119: activity(previous.chapters[0]) }, { winner: 'player' });
  assert.deepEqual(old.modes[key], cleared);
  assert.deepEqual(old.modes.characterRoutesClearedV245, { [previous.id]: [previous.chapters[0].id] });
  const current = settleXenoTrialsActivityV251(old.modes, { activityV119: activity(second) }, { winner: 'player' });
  assert.deepEqual(current.modes[key][route.id], [first.id, second.id]);
  assert.deepEqual(current.modes.characterRoutesClearedV245, old.modes.characterRoutesClearedV245);
  assert.deepEqual(modes[key][route.id], [first.id]);
});

test('all 42 Table Nine and older routes retain their picker order and exact selection after reload', () => {
  verifyRoutePicker(routes, { prefixOnly: true });
});

test('a model acquired elsewhere keeps its authorization before and after a route loss', () => {
  const route = additions[0], profile = fresh();
  profile.unlocked.push(route.fighterId); // Pre-existing ownership fixture.
  const { ui, el } = terminal(profile);
  assert.ok(ui.chooseBranchV119(branch));
  el('character-route-select').change({ target: { value: route.id } });
  assert.match(el('character-route-story').innerHTML, /déjà autorisé/);
  const issued = issue(profile, route, 0);
  const match = createXenoTrialsMatchV96({ ...issued.config, introSeconds: 0 });
  for (let i = 0; i < 120 * 190 && !match.result; i++) stepXenoTrialsMatchV96(match, step, {}, null);
  assert.equal(match.result?.winner, 'opponent');
  const lost = settle(issued.state, match.result);
  assert.ok(lost.applied);
  assert.equal(lost.receipt.modeReward.bonus, 0);
  assert.equal(lost.receipt.modeReward.unlockId, null);
  assert.deepEqual(lost.state.unlocked, profile.unlocked);
  assert.equal(view(route.id, lost.state.modesV119).clearedCount, 0);
});

for (const route of additions) test(route.id + ' · earn all four readings against the CPU through standalone save and resume', () => {
  verifyNativeRoute(route, view, key, { replayFinale: route === additions[0] });
});
