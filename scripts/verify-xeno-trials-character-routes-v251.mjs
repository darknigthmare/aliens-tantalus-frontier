import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_CHARACTER_ROUTES_V245 as prior } from '../src/xeno-trials-character-routes-v245.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V251 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V251 as additions,
  XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V251 as branch, getXenoTrialsCharacterRouteViewV251 as view,
  normalizeXenoTrialsCharacterRouteClearsV251 as normalize } from '../src/xeno-trials-character-routes-v251.js';
import { settleXenoTrialsActivityV251 } from '../src/xeno-trials-character-route-modes-v251.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, XENO_TRIALS_STAGES_V96 as stages,
  XENO_TRIALS_FACTIONS_V96 as factions, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin, settleXenoTrialsV96 as settle,
  normalizeXenoTrialsProgressV96 as load, checkpointXenoTrialsDuelV197 as park,
  abandonXenoTrialsV96 as abandon } from '../src/xeno-trials-progress-v96.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { renderXenoTrialsCharacterRouteStoryV231 as story } from '../src/xeno-trials-character-route-ui-v231.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, nextXenoTrialsRoundV96,
  setXenoTrialsPausedV96, XENO_TRIALS_STEP_V96 as step } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsParryViewV208 } from '../src/xeno-trials-defense-v208.js';
import { createStandaloneTrialsStore } from '../src/xeno-trials-standalone-save.js';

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

// The DOM is a test double. The constructor, select listener, rendering,
// activity selection, pending restoration and launch guards are production code.
function terminal(profile) {
  const nodes = new Map();
  function el(key) {
    if (!nodes.has(key)) nodes.set(key, { value: '', hidden: false, innerHTML: '', textContent: '',
      addEventListener(type, callback) { this[type] = callback; }, setAttribute() {}, focus() {} });
    return nodes.get(key);
  }
  el('form').elements = new Proxy({}, { get: (_, key) => el('form-' + String(key)) });
  const root = { ownerDocument: { hidden: false, hasFocus: () => true },
    querySelector: selector => el(selector.match(/data-xt="([^"]+)"/)?.[1] || 'super-control'),
    addEventListener() {}, setAttribute() {}, getAttribute() {}, removeAttribute() {} };
  class Ui extends XenoTrialsUiV96 {
    renderPreviews() {}
    render() {}
  }
  const ui = new Ui({ root, getProgress: () => profile, canCommit: () => true, onCommit() {}, onReturn() {} });
  ui.active = true;
  return { ui, el };
}

test('every route can be selected, its first reading opened and its exact pending selection restored on reload', () => {
  const { ui, el } = terminal(fresh());
  assert.ok(ui.chooseBranchV119(branch));
  ui.renderActivitiesV119(ui.state());
  const select = el('character-route-select');
  assert.deepEqual([...select.innerHTML.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]), routes.map(route => route.id));
  for (const route of routes) {
    const [first, second] = route.chapters;
    select.value = route.id;
    select.change({ target: select });
    assert.equal(select.value, route.id);
    assert.ok(el('character-route-story').innerHTML.includes(`data-xt-route-story="${route.id}"`));
    assert.ok(el('activity-board').innerHTML.includes(first.title));
    assert.ok(!el('activity-board').innerHTML.includes(second.title));
    assert.equal(ui.chooseActivityV119(second.id), false);
    assert.equal(ui.chooseActivityV119(first.id), true);
    assert.equal(ui.selected, route.fighterId);
    assert.equal(ui.form.elements.opponentId.value, first.opponentId);
    assert.ok(ui.form.elements.opponentId.innerHTML.includes(first.opponentId));
    assert.equal(ui.form.elements.stageId.value, first.stageId);
    assert.ok(ui.confirmFighters());
    assert.equal(ui.selectionStep, 'arena');
    const issued = issue(fresh(), route, 0);
    assert.ok(issued.applied);
    const restored = terminal(load(issued.state));
    restored.ui.restorePendingSelection();
    restored.ui.renderActivitiesV119(restored.ui.state());
    assert.equal(restored.el('character-route-select').value, route.id);
    assert.equal(restored.ui.selected, route.fighterId);
    assert.equal(restored.ui.form.elements.opponentId.value, first.opponentId);
  }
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

// Native engine against the CPU. Only the presentation countdown is omitted.
// No result, AI action, health, meter, position or chapter clear is injected.
function tick(match) {
  if (match.phase === 'round-over') {
    if (match.phaseTime <= 0) nextXenoTrialsRoundV96(match);
    stepXenoTrialsMatchV96(match, step, {}, null);
    return;
  }
  const [player, enemy] = match.fighters, gap = getXenoTrialsBodyGapV105(player, enemy);
  const gesture = enemy.attack;
  const spec = gesture && getXenoTrialsAttackV147(getXenoTrialsFighterV96(enemy.id), gesture.kind, XENO_TRIALS_ATTACKS_V96[gesture.kind]);
  const threat = gesture && !gesture.hit && spec && gesture.age < spec.startup + spec.active;
  const opening = getXenoTrialsParryViewV208(match, player).openingTicks > 0;
  const controls = { left: gap > 0 && enemy.x < player.x, right: gap > 0 && enemy.x > player.x,
    parry: !!threat && gap < 120 && gesture.age >= spec.startup - .05 && gesture.age < spec.startup + .02,
    crouch: !!threat && gesture.kind === 'low',
    heavy: opening && gap < 80 && match.tick % 3 === 0,
    light: !opening && !threat && player.stamina > 28 && gap <= 60 && match.tick % 3 === 0 };
  stepXenoTrialsMatchV96(match, step, controls, null);
}

function backupRoundTrip(state) {
  // Memory storage stands in for localStorage. Both serialization and import
  // use the actual standalone store, including its checkpoint validation.
  let raw = null;
  const storage = { getItem() { return raw; }, setItem(_, value) { raw = value; } };
  const store = createStandaloneTrialsStore(storage);
  store.commitProgress(state);
  const file = store.exportBackup();
  raw = null;
  const restored = createStandaloneTrialsStore(storage);
  restored.importBackup(file);
  return restored.progress();
}

for (const route of additions) test(route.id + ' · earn all four readings against the CPU through standalone save and resume', () => {
  let state = fresh();
  for (const [index, chapter] of route.chapters.entries()) {
    assert.equal(state.unlocked.includes(route.fighterId), false);
    assert.equal(view(route.id, state.modesV119).nextChapterId, chapter.id);
    const started = issue(state, route, index);
    assert.ok(started.applied, chapter.id);
    const match = createXenoTrialsMatchV96({ ...started.config, introSeconds: 0, holdRoundTransition: true });
    for (const fighter of match.fighters) assert.equal(fighter.hp, getXenoTrialsFighterV96(fighter.id).hp);
    for (let i = 0; i < 60; i++) tick(match);
    const parked = park(started.state, match);
    assert.ok(parked.applied, parked.reason);
    const saved = backupRoundTrip(parked.state), resumed = saved.pending.duelCheckpointV197.snapshot;
    assert.equal(resumed.tick, match.tick);
    assert.deepEqual(resumed.config.activityV119, activity(chapter));
    if (resumed.paused) setXenoTrialsPausedV96(resumed, false);
    for (let i = 0; i < 120 * 240 && !resumed.result; i++) tick(resumed);
    assert.ok(resumed.ai.decisions > 0);
    assert.equal(resumed.opponentInputSourceV163, 'cpu');
    const verdict = resumed.result;
    assert.equal(verdict?.winner, 'player', chapter.id);
    assert.equal(verdict.wins.player, 2);
    if (chapter.rules.noSpecial) assert.equal(verdict.playerStats.specials, 0);
    assert.equal(settle(saved, { ...verdict, stageId: 'hive-vault' }).applied, false);
    const paid = settle(saved, verdict);
    assert.ok(paid.applied);
    assert.equal(paid.receipt.modeReward.bonus, chapter.reward);
    assert.equal(paid.receipt.modeReward.unlockId, index === 3 ? route.fighterId : null);
    state = backupRoundTrip(paid.state);
    assert.equal(settle(state, verdict).applied, false);
    assert.equal(view(route.id, state.modesV119).clearedCount, index + 1);
    assert.deepEqual(state.modesV119[key][route.id], route.chapters.slice(0, index + 1).map(entry => entry.id));
  }
  assert.equal(state.credits, 1340);
  assert.equal(state.xp, 330);
  assert.deepEqual(state.unlocked, [...fresh().unlocked, route.fighterId]);
  const completed = view(route.id, state.modesV119);
  assert.ok(completed.completed);
  for (const language of ['fr', 'en']) {
    const markup = story(completed, language);
    assert.ok(markup.includes(language === 'fr' ? route.epilogue : route.epilogueEn));
    assert.equal((markup.match(/<li>/g) || []).length, 4);
  }
  if (route === additions[0]) {
    const replay = issue(state, route, 3);
    assert.ok(replay.applied);
    const match = createXenoTrialsMatchV96({ ...replay.config, introSeconds: 0, holdRoundTransition: true });
    for (let i = 0; i < 120 * 240 && !match.result; i++) tick(match);
    assert.equal(match.result?.winner, 'player');
    const repeat = settle(replay.state, match.result);
    assert.ok(repeat.applied);
    assert.equal(repeat.receipt.modeReward.bonus, 0);
    assert.equal(repeat.receipt.modeReward.unlockId, null);
    assert.equal(repeat.receipt.credits, 130);
    assert.deepEqual(repeat.state.unlocked, state.unlocked);
    assert.deepEqual(repeat.state.modesV119[key], state.modesV119[key]);
  }
});
