import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { XENO_TRIALS_CHARACTER_ROUTES_V245 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V245 as additions,
  getXenoTrialsCharacterRouteViewV245 as board, normalizeXenoTrialsCharacterRouteClearsV245 as normalizeClears,
  resolveXenoTrialsCharacterRouteChapterV245 as chapterById } from '../src/xeno-trials-character-routes-v245.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V244 as previousRoutes,
  getXenoTrialsCharacterRouteViewV244 as previousBoard } from '../src/xeno-trials-character-routes-v244.js';
import { settleXenoTrialsActivityV244 as previousSettlement } from '../src/xeno-trials-character-route-modes-v244.js';
import { normalizeXenoTrialsModesProgressV245 as normalizeModes, resolveXenoTrialsActivityV245 as resolveActivity,
  settleXenoTrialsActivityV245 as settleActivity } from '../src/xeno-trials-character-route-modes-v245.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, XENO_TRIALS_STAGES_V96 as stages,
  XENO_TRIALS_FACTIONS_V96 as factions, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_BRANCHES_V119, XENO_TRIALS_CAMPAIGN_V119 } from '../src/xeno-trials-modes-v119.js';
import { abandonXenoTrialsV96, beginXenoTrialsV96, checkpointXenoTrialsDuelV197,
  createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, nextXenoTrialsRoundV96, setXenoTrialsPausedV96,
  stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsParryViewV208 } from '../src/xeno-trials-defense-v208.js';
import { createXenoTrialsDuelCheckpointV197 } from '../src/xeno-trials-duel-checkpoint-v197.js';
import { canUseXenoTrialsCharacterRouteFighterV231 as canUse,
  displayXenoTrialsRouteEntryV231 as display, renderXenoTrialsCharacterRouteStoryV231 as story } from '../src/xeno-trials-character-route-ui-v231.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';

const branch = 'character-routes', saveKey = 'characterRoutesClearedV245';
const copy = value => JSON.parse(JSON.stringify(value));
const reload = state => normalizeXenoTrialsProgressV96(copy(state));
const activity = chapter => ({ branch, id: chapter.id });
const begin = (state, route, index, patch = {}) => beginXenoTrialsV96(state,
  { playerId: route.fighterId, activityV119: activity(route.chapters[index]), ...patch });
const view = (route, state) => board(route.id, state.modesV119);
const nativeProofs = [], completed = new Map();

// Real V96 engine, CPU and logical input controls in a Node host, not browser
// or physical-device evidence. Presentation countdown is omitted in this host.
// No local-P2 override, HP/resource/position/clock,
// AI decision, verdict, chapter-clear or reward is injected after match start.
function start(config) {
  const match = createXenoTrialsMatchV96({ ...config, introSeconds: 0, holdRoundTransition: true });
  assert.equal(config.rulesV119.initialHp, null);
  for (const fighter of match.fighters) assert.equal(fighter.hp, getXenoTrialsFighterV96(fighter.id).hp);
  return match;
}
function stepMatch(match, idle = false) {
  if (match.phase === 'round-over') {
    if (match.phaseTime <= 0) nextXenoTrialsRoundV96(match);
    stepXenoTrialsMatchV96(match, STEP, {}, null); return;
  }
  const [player, opponent] = match.fighters, gap = getXenoTrialsBodyGapV105(player, opponent);
  // All choices are consumable production controls: J/K strikes, L pulse,
  // Space jump and V parry. Timed defense reads the visible opposing gesture;
  // no AI decision or private outcome is changed by this logical-input host.
  const crossingApproach = player.id === 'royal-guard' && match.config.difficulty === 'hard';
  const controls = {
    left: opponent.x < player.x && gap > 0, right: opponent.x > player.x && gap > 0,
    light: gap <= 38 && match.tick % 3 === 0,
    jump: crossingApproach && gap > 55 && match.tick % 90 === 0,
    special: player.id === 'synth-heavy' && match.config.difficulty === 'hard' && gap < 380 && match.tick % 120 === 0
  };
  const defensive = player.id === 'razor-claws' && opponent.id === 'smasher'
    || player.id === 'boiler' && match.config.rulesV119.goal === 'survive';
  if (defensive) {
    const gesture = opponent.attack;
    const spec = gesture && getXenoTrialsAttackV147(getXenoTrialsFighterV96(opponent.id), gesture.kind, XENO_TRIALS_ATTACKS_V96[gesture.kind]);
    const threat = Boolean(gesture && !gesture.hit && spec && gesture.age < spec.startup + spec.active);
    const timed = threat && gesture.age >= spec.startup - .05 && gesture.age < spec.startup + .02;
    controls.parry = gap < 120 && timed;
    controls.crouch = threat && gesture.kind === 'low';
    controls.light = gap < 60 && match.tick % 3 === 0 && !threat && player.stamina > 28;
    controls.heavy = gap < 80 && getXenoTrialsParryViewV208(match, player).openingTicks > 0 && match.tick % 3 === 0;
  }
  stepXenoTrialsMatchV96(match, STEP, idle ? {} : controls, null);
}
function finish(match, idle = false) {
  if (match.paused) setXenoTrialsPausedV96(match, false);
  for (let tick = 0; tick < 120 * 190 && !match.result; tick++) stepMatch(match, idle);
  assert.ok(match.result?.completed, match.config.activityV119.id);
  assert.equal(match.opponentInputSourceV163, 'cpu'); assert.ok(match.ai.decisions > 0);
  return match.result;
}
function saveRetry(initial, verdict) {
  let state = reload(initial), fail = true, attempts = 0;
  const elements = new Map(), ui = Object.create(XenoTrialsUiV96.prototype);
  Object.assign(ui, { active: true, generation: 1, unsavedResult: null, canCommit: () => true,
    getProgress: () => state, render() {},
    onCommit(value) { attempts++; if (fail) throw Error('test storage unavailable'); state = reload(value); },
    el(key) { if (!elements.has(key)) elements.set(key, { hidden: true, textContent: '' }); return elements.get(key); }
  });
  const before = copy(state);
  assert.equal(ui.finish(verdict), false); assert.deepEqual(state, before);
  assert.equal(ui.unsavedResult, verdict); assert.equal(ui.el('retry-save').hidden, false);
  fail = false; assert.equal(ui.finish(ui.unsavedResult), true); assert.equal(attempts, 2);
  assert.equal(ui.unsavedResult, null); assert.equal(ui.el('retry-save').hidden, true);
  const paid = copy(state); assert.equal(ui.finish(verdict), false); assert.deepEqual(state, paid);
  return state;
}

test('34 routes retain all 28 historical objects and add six exact existing models / 24 authored chapters', () => {
  assert.equal(fighters.length, 202); assert.equal(stages.length, 131);
  assert.equal(XENO_TRIALS_CAMPAIGN_V119.length, 19);
  assert.equal(XENO_TRIALS_BRANCHES_V119.filter(entry => entry.id === branch).length, 1);
  assert.equal(routes.length, 34); assert.equal(routes.flatMap(route => route.chapters).length, 136);
  for (const [index, route] of previousRoutes.entries()) {
    assert.equal(routes[index], route); assert.deepEqual(board(route.id), previousBoard(route.id));
  }
  assert.deepEqual(additions.map(route => [route.id, route.fighterId]), [
    ['royal-guard-capcom', 'royal-guard'], ['razor-claws-capcom', 'razor-claws'], ['boiler-acm', 'boiler'],
    ['ravager-extinction', 'ravager'], ['synth-heavy-afe', 'synth-heavy'], ['synth-enforcer-afe', 'synth-enforcer']]);
  const ids = new Set(previousRoutes.flatMap(route => route.chapters.map(chapter => chapter.id)));
  for (const route of additions) {
    assert.ok(Object.isFrozen(route)); assert.ok(Object.isFrozen(route.chapters));
    assert.equal(previousRoutes.some(entry => entry.fighterId === route.fighterId), false);
    assert.equal(route.canonStatus, 'original-tantalus-simulation'); assert.equal(route.startsUnlocked, undefined);
    assert.ok(route.sourceUrls.length && route.sourceUrls.every(url => /^https:\/\//.test(url)));
    assert.match(route.prologue, /clandestin/); assert.match(route.prologue, /Weyland-Yutani/);
    assert.ok(route.prologueEn && route.epilogue && route.epilogueEn);
    assert.deepEqual(route.chapters.map(chapter => chapter.unlockId ?? null), [null, null, null, route.fighterId]);
    assert.equal(route.chapters[1].opponentId, route.chapters[3].opponentId);
    for (const [index, chapter] of route.chapters.entries()) {
      assert.equal(chapter.id, 'xt245-' + route.id + '-' + (index + 1));
      assert.equal(ids.has(chapter.id), false); ids.add(chapter.id);
      assert.equal(chapter.forcedPlayerId, route.fighterId); assert.equal(chapter.branch, branch);
      assert.ok(Object.isFrozen(chapter) && Object.isFrozen(chapter.rules));
      for (const key of ['title', 'briefing', 'event', 'act', 'supervisor']) assert.ok(chapter[key] && chapter[key + 'En']);
      assert.ok(getXenoTrialsFighterV96(chapter.opponentId));
      assert.ok(factions.find(faction => faction.id === chapter.factionId).roster.includes(chapter.opponentId));
      assert.ok(stages.find(stage => stage.id === chapter.stageId).backdrop);
      assert.equal(Object.hasOwn(chapter.rules, 'initialHp'), false);
    }
  }
  assert.equal(ids.size, 136);
  for (const id of [null, {}, '__proto__', 'xt245-boiler-acm-0', 'xt245-royal-guard-capcom-5', 'xt245-razor-claws-capcom-1-forged'])
    assert.equal(chapterById(id), null);
  assert.equal(board('unknown'), null);
});

test('V245 clears accept only own contiguous prefixes and retain every historical save namespace', () => {
  const fresh = createXenoTrialsProgressV96(); assert.deepEqual(fresh.unlocked, ['warrior', 'runner', 'arachnoid']);
  assert.equal(Object.hasOwn(reload(fresh).modesV119, saveKey), false);
  const previous = previousRoutes.at(-1), [first, second, third] = additions;
  const historical = {
    characterRoutesClearedV238: { [previousRoutes[21].id]: previousRoutes[21].chapters.slice(0, 2).map(chapter => chapter.id) },
    characterRoutesClearedV244: { [previous.id]: previous.chapters.slice(0, 2).map(chapter => chapter.id) }
  };
  const saved = reload({ ...fresh, modesV119: { ...fresh.modesV119, ...historical, [saveKey]: {
    [first.id]: [first.chapters[2].id, first.chapters[0].id, first.chapters[0].id, second.chapters[1].id],
    [second.id]: second.chapters.slice(0, 2).map(chapter => chapter.id), [third.id]: [third.chapters[2].id], unknown: ['unknown']
  } } });
  assert.deepEqual(saved.modesV119.characterRoutesClearedV238, historical.characterRoutesClearedV238);
  assert.deepEqual(saved.modesV119.characterRoutesClearedV244, historical.characterRoutesClearedV244);
  assert.deepEqual(saved.modesV119[saveKey], { [first.id]: [first.chapters[0].id], [second.id]: second.chapters.slice(0, 2).map(chapter => chapter.id) });
  for (const route of previousRoutes) assert.deepEqual(board(route.id, saved.modesV119), previousBoard(route.id, saved.modesV119));
  assert.deepEqual(normalizeClears(Object.create({ [first.id]: first.chapters.map(chapter => chapter.id) })), {});
  for (const bad of [null, [], 'burster', { [first.id]: {} }]) assert.deepEqual(normalizeClears(bad), {});
  assert.deepEqual(normalizeModes(saved.modesV119), saved.modesV119);
});

test('four authentic V231 profile fixtures remain byte-equivalent without a V245 save field', () => {
  const bytes = readFileSync(new URL('./fixtures/xeno-trials-character-route-v231.json', import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), '0c39c616014303207ad7f4dcee4c5fbc9141bde7904897b91a29c051a23453fb');
  for (const fixture of JSON.parse(bytes).fixtures) assert.deepEqual(reload(fixture.state), fixture.state);
});

test('official loan admission rejects sealed, ordinary-roster, cross-route and forged pending configurations', () => {
  for (const route of additions) {
    const fresh = createXenoTrialsProgressV96(), other = additions.find(entry => entry !== route);
    assert.equal(begin(fresh, route, 1).applied, false);
    assert.equal(begin(fresh, route, 0, { playerId: 'warrior' }).reason, 'activity-unavailable');
    assert.equal(beginXenoTrialsV96(fresh, { playerId: route.fighterId }).reason, 'fighter-locked');
    const issued = begin(fresh, route, 0, { opponentId: 'queen', stageId: 'hive-vault', difficulty: 'hard' });
    assert.equal(issued.applied, true); assert.equal(issued.config.opponentId, route.chapters[0].opponentId);
    assert.equal(issued.config.stageId, route.chapters[0].stageId); assert.equal(issued.config.difficulty, 'easy');
    assert.equal(issued.config.rulesV119.noSpecial, true); assert.equal(issued.state.unlocked.includes(route.fighterId), false);
    assert.equal(begin(issued.state, route, 0).reason, 'pending-duel');
    for (const patch of [{ playerId: other.fighterId }, { opponentId: 'queen' }, { stageId: 'hive-vault' },
      { activityV119: activity(other.chapters[0]) }, { activityV119: activity(route.chapters[2]) },
      { activityV119: { branch: 'campaign', id: route.chapters[0].id } }])
      assert.equal(reload({ ...issued.state, pending: { ...issued.state.pending, config: { ...issued.config, ...patch } } }).pending, null);
    assert.equal(resolveActivity({ branch: 'campaign', id: route.chapters[0].id }, fresh.modesV119), null);
    assert.equal(resolveActivity({ ...activity(route.chapters[0]), reward: 999999, forcedPlayerId: 'queen' }, fresh.modesV119).reward, 120);
    const challengeRun = { id: 'hunter-pack', bout: 1, playerId: 'warrior' };
    assert.equal(begin({ ...fresh, modesV119: { ...fresh.modesV119, challengeRun } }, route, 0).reason, 'activity-unavailable');
  }
});

test('production UI selects the six exact open chapters and keeps all sealed dossiers hidden', () => {
  for (const route of additions) {
    const state = createXenoTrialsProgressV96(), ui = Object.create(XenoTrialsUiV96.prototype);
    const fields = Object.fromEntries(['factionId', 'stageId', 'difficulty'].map(key => [key, { value: '' }]));
    Object.assign(ui, { active: true, unsavedResult: null, branchV119: branch, state: () => state,
      isRunning: () => false, archiveAccessV207: () => ({ available: true }), form: { elements: fields },
      updateOpponents(id) { this.opponent = id; }, render() {} });
    assert.equal(ui.chooseActivityV119(route.chapters[0].id), true);
    assert.equal(ui.selected, route.fighterId); assert.equal(ui.opponent, route.chapters[0].opponentId);
    assert.equal(fields.stageId.value, route.chapters[0].stageId); assert.equal(ui.selectionStep, 'fighters');
    assert.equal(ui.chooseActivityV119(route.chapters[1].id), false);
    const current = view(route, state);
    assert.equal(canUse(state, route.fighterId, current.chapters[0]), true);
    assert.equal(canUse(state, route.fighterId, current.chapters[1]), false);
    const other = additions.find(entry => entry !== route);
    assert.equal(canUse(state, other.fighterId, { ...current.chapters[0], forcedPlayerId: other.fighterId }), false);
    for (const language of ['fr', 'en']) {
      const markup = story(current, language), sealed = display(current.chapters[1], language);
      assert.ok(markup.includes(language === 'en' ? route.prologueEn : route.prologue));
      assert.ok(!markup.includes(language === 'en' ? route.epilogueEn : route.epilogue));
      assert.ok(!markup.includes(language === 'en' ? route.chapters[1].eventEn : route.chapters[1].event));
      assert.equal(sealed.opponentId, null); assert.equal(sealed.stageId, null); assert.equal(sealed.event, '');
    }
  }
});

test('V245 delegates through V244 and preserves both namespaces around legacy, V244 and ordinary settlements', () => {
  const route = additions[0], old = previousRoutes[0].chapters[0], v244 = previousRoutes.at(-1);
  const value = { ...createXenoTrialsProgressV96().modesV119,
    characterRoutesClearedV244: { [v244.id]: [v244.chapters[0].id] },
    [saveKey]: { [route.id]: [route.chapters[0].id] } };
  // Pure extension comparisons only, not played matches or accepted V96 receipts.
  for (const reference of [activity(old), activity(v244.chapters[1]), { branch: 'on-demand', id: 'on-demand' },
    { branch: 'campaign', id: XENO_TRIALS_CAMPAIGN_V119[0].id }]) {
    const expected = previousSettlement(value, { activityV119: reference }, { winner: 'player' });
    const actual = settleActivity(value, { activityV119: reference }, { winner: 'player' });
    assert.deepEqual(actual.receipt, expected.receipt);
    assert.deepEqual(actual.modes, { ...expected.modes, [saveKey]: value[saveKey] });
    assert.ok(actual.modes.characterRoutesClearedV244);
    assert.deepEqual(reload({ ...createXenoTrialsProgressV96(), modesV119: actual.modes }).modesV119, actual.modes);
  }
  assert.deepEqual(settleActivity(value, { activityV119: activity(route.chapters[1]) }, { winner: 'opponent' }).modes, normalizeModes(value));
  const recent = settleActivity(value, { activityV119: activity(route.chapters[1]) }, { winner: 'player' });
  assert.deepEqual(recent.modes.characterRoutesClearedV244, value.characterRoutesClearedV244);
  assert.deepEqual(recent.modes[saveKey][route.id], route.chapters.slice(0, 2).map(chapter => chapter.id));
  assert.deepEqual(reload({ ...createXenoTrialsProgressV96(), modesV119: recent.modes }).modesV119, recent.modes);
});

for (const route of additions) {
  test(route.id + ': four complete native CPU encounters, checkpoint reloads and final save retry', () => {
    let state = createXenoTrialsProgressV96();
    assert.deepEqual(state.unlocked, ['warrior', 'runner', 'arachnoid']);
    for (const [index, chapter] of route.chapters.entries()) {
      const alreadyOwned = state.unlocked.includes(route.fighterId), issued = begin(reload(state), route, index);
      assert.equal(alreadyOwned, false);
      assert.equal(issued.applied, true); assert.equal(issued.config.seed, 96001 + index);
      assert.equal(issued.config.exhibitionV232, undefined); assert.equal(issued.config.coopV234, undefined);
      const initial = start(issued.config), startHp = initial.fighters.map(fighter => fighter.hp);
      for (let tick = 0; tick < 60; tick++) stepMatch(initial);
      const parked = checkpointXenoTrialsDuelV197(issued.state, initial); assert.equal(parked.applied, true, parked.reason);
      assert.equal(parked.state.credits, issued.state.credits); assert.equal(parked.state.xp, issued.state.xp);
      const saved = reload(parked.state), checkpoint = saved.pending.duelCheckpointV197;
      assert.equal(checkpoint.snapshot.tick, initial.tick); assert.deepEqual(checkpoint.snapshot.config.activityV119, activity(chapter));
      const validated = createXenoTrialsDuelCheckpointV197(checkpoint.snapshot, saved.pending.config); assert.ok(validated);
      const resumed = validated.snapshot; assert.deepEqual(resumed, checkpoint.snapshot);
      const verdict = finish(resumed);
      assert.equal(verdict.winner, 'player', chapter.id); assert.equal(verdict.wins.player, 2);
      assert.ok(verdict.playerStats.hits > 0 && verdict.playerStats.damage > 0);
      if (index === 0) assert.equal(verdict.playerStats.specials, 0);
      if (route.fighterId === 'razor-claws' && [1, 3].includes(index)
        || route.fighterId === 'boiler' && index === 2) assert.ok(verdict.playerStats.blocks > 0);
      if (route.fighterId === 'synth-heavy' && index === 3) assert.ok(verdict.playerStats.specials > 0);
      for (const patch of [{ activityV119: { branch: 'campaign', id: chapter.id } }, { stageId: 'hive-vault' },
        { rulesV119: { ...verdict.rulesV119, noSpecial: !verdict.rulesV119.noSpecial } }, { durationTicks: initial.tick - 1 }])
        assert.equal(settleXenoTrialsV96(saved, { ...verdict, ...patch }).applied, false);
      const transaction = settleXenoTrialsV96(saved, verdict); assert.equal(transaction.applied, true);
      assert.equal(transaction.receipt.modeReward.bonus, chapter.reward);
      assert.equal(transaction.receipt.modeReward.dossierId, chapter.opponentId);
      assert.equal(transaction.receipt.modeReward.unlockId, index === 3 && !alreadyOwned ? route.fighterId : null);
      assert.equal(transaction.receipt.credits, [80, 100, 100, 130][index] + chapter.reward);
      state = index === 3 ? saveRetry(saved, verdict) : reload(transaction.state);
      assert.deepEqual(state, reload(transaction.state));
      assert.equal(settleXenoTrialsV96(state, verdict).applied, false);
      assert.equal(view(route, state).clearedCount, index + 1);
      assert.equal(state.unlocked.includes(route.fighterId), index === 3 || alreadyOwned);
      assert.deepEqual(Object.keys(state.modesV119[saveKey]), [route.id]);
      assert.ok(state.modesV119.dossiers.includes(chapter.opponentId));
      assert.equal(state.modesV119.dossiers.filter(id => id === chapter.opponentId).length, 1);
      for (const version of [231, 232, 233, 234, 235, 236, 238, 244]) assert.equal(Object.hasOwn(state.modesV119, 'characterRoutesClearedV' + version), false);
      // Separate economy-cap unit fork of the authentic native receipt. It
      // neither drives a match nor alters the saved route being played above.
      const saturated = settleXenoTrialsV96({ ...saved, credits: 999999, xp: 999999 }, verdict);
      assert.equal(saturated.state.credits, 1000000); assert.equal(saturated.state.xp, 1000000);
      nativeProofs.push({ kind: 'route-chapter', routeId: route.id, chapterId: chapter.id,
        playerId: route.fighterId, opponentId: issued.config.opponentId, stageId: issued.config.stageId,
        difficulty: issued.config.difficulty, seed: issued.config.seed, startHp,
        checkpointTick: checkpoint.snapshot.tick, restoredTick: validated.tick,
        durationTicks: verdict.durationTicks, winner: verdict.winner, reason: verdict.reason,
        wins: verdict.wins, playerStats: verdict.playerStats, opponentStats: resumed.fighters[1].stats,
        cpuDecisions: resumed.ai.decisions, inputSource: resumed.opponentInputSourceV163,
        recentNativeParries: resumed.events.filter(event => event.type === 'parry-v208' && event.side === 'player'),
        temporaryLoan: !alreadyOwned, savedRetry: index === 3, receipt: transaction.receipt,
        clears: state.modesV119[saveKey][route.id], unlocked: [...state.unlocked] });
    }
    assert.equal(state.credits, 1340); assert.equal(state.xp, 330);
    assert.equal(state.wins, 4); assert.equal(state.ledger.length, 4); assert.equal(state.pending, null);
    assert.deepEqual(state.unlocked, ['warrior', 'runner', 'arachnoid', route.fighterId]);
    assert.equal(state.unlocked.filter(id => id === route.fighterId).length, 1);
    assert.equal(view(route, state).completed, true); assert.equal(view(route, state).nextChapterId, null);
    for (const other of additions.filter(entry => entry !== route)) assert.equal(view(other, state).clearedCount, 0);
    for (const language of ['fr', 'en']) {
      const markup = story(view(route, state), language);
      assert.ok(markup.includes(language === 'en' ? route.epilogueEn : route.epilogue));
      assert.equal((markup.match(/<li>/g) || []).length, 4);
    }
    completed.set(route.id, state);
  });
}

test('a genuine idle-player CPU defeat and abandonment keep the route loan sealed and pay no chapter reward', () => {
  const route = additions[1], fresh = createXenoTrialsProgressV96(), issued = begin(fresh, route, 0);
  const match = start(issued.config), verdict = finish(match, true);
  assert.equal(verdict.winner, 'opponent'); assert.ok(match.fighters[1].stats.damage > 0);
  const lost = settleXenoTrialsV96(issued.state, verdict); assert.equal(lost.applied, true);
  assert.equal(lost.receipt.modeReward.bonus, 0); assert.equal(lost.receipt.modeReward.unlockId, null);
  assert.equal(lost.state.credits, fresh.credits + 15); assert.equal(lost.state.xp, 10);
  assert.equal(view(route, lost.state).clearedCount, 0); assert.equal(lost.state.unlocked.includes(route.fighterId), false);
  const retry = begin(reload(lost.state), route, 0); assert.equal(retry.applied, true);
  const abandoned = abandonXenoTrialsV96(retry.state); assert.equal(abandoned.applied, true);
  assert.equal(abandoned.state.credits, lost.state.credits); assert.equal(abandoned.state.xp, lost.state.xp);
  assert.equal(view(route, reload(abandoned.state)).nextChapterId, route.chapters[0].id);
  assert.equal(abandoned.state.ledger.at(-1).winner, 'abandoned'); assert.equal(abandoned.state.ledger.at(-1).credits, 0);
  nativeProofs.push({ kind: 'native-defeat', routeId: route.id, chapterId: route.chapters[0].id,
    winner: verdict.winner, reason: verdict.reason, durationTicks: verdict.durationTicks,
    inputSource: match.opponentInputSourceV163, cpuDecisions: match.ai.decisions,
    opponentStats: match.fighters[1].stats, receipt: lost.receipt, abandonedWithoutEconomy: true });
});

test('a real already-owned finale replay pays only the existing hard base reward and cannot duplicate the identity', () => {
  const route = additions[0], state = completed.get(route.id); assert.ok(state);
  const issued = begin(reload(state), route, 3), match = start(issued.config), verdict = finish(match);
  assert.equal(verdict.winner, 'player');
  const paid = settleXenoTrialsV96(issued.state, verdict); assert.equal(paid.applied, true);
  assert.equal(paid.receipt.modeReward.bonus, 0); assert.equal(paid.receipt.modeReward.unlockId, null);
  assert.equal(paid.receipt.credits, 130); assert.equal(paid.receipt.xp, 110);
  assert.equal(view(route, paid.state).clearedCount, 4); assert.deepEqual(paid.state.unlocked, state.unlocked);
  assert.equal(settleXenoTrialsV96(paid.state, verdict).applied, false);
  nativeProofs.push({ kind: 'native-replay', routeId: route.id, chapterId: route.chapters[3].id,
    winner: verdict.winner, durationTicks: verdict.durationTicks, inputSource: match.opponentInputSourceV163,
    cpuDecisions: match.ai.decisions, playerStats: verdict.playerStats, receipt: paid.receipt });
});

after(() => {
  if (process.env.XENO_TRIALS_ROUTE_RECEIPT) writeFileSync(process.env.XENO_TRIALS_ROUTE_RECEIPT,
    JSON.stringify({ revision: 245, host: 'Node V96 engine / production progression and UI methods; DOM and failing storage are declared host doubles',
      normalHp: true, cpuOnly: true, postStartGameplayMutations: false, routeCount: completed.size,
      primaryEncounters: nativeProofs.filter(proof => proof.kind === 'route-chapter').length, expectedPrimaryEncounters: 24,
      additionalNativeEncounters: ['idle CPU defeat', 'already-owned finale replay'], proofs: nativeProofs }, null, 2) + '\n');
});

