import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { XENO_TRIALS_CHARACTER_ROUTES_V235 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V235 as additions,
  getXenoTrialsCharacterRouteViewV235 as board, normalizeXenoTrialsCharacterRouteClearsV235 as normalizeClears,
  resolveXenoTrialsCharacterRouteChapterV235 as chapterById } from '../src/xeno-trials-character-routes-v235.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V234 as previousRoutes,
  getXenoTrialsCharacterRouteViewV234 as previousBoard } from '../src/xeno-trials-character-routes-v234.js';
import { XENO_TRIALS_BIG_CHAP_ROUTE_V231 as legacyRoute } from '../src/xeno-trials-character-routes-v231.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, XENO_TRIALS_STAGES_V96 as stages,
  XENO_TRIALS_FACTIONS_V96 as factions, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_BRANCHES_V119, XENO_TRIALS_CAMPAIGN_V119,
  resolveXenoTrialsActivityV119 } from '../src/xeno-trials-modes-v119.js';
import { abandonXenoTrialsV96, beginXenoTrialsV96, checkpointXenoTrialsDuelV197,
  createXenoTrialsProgressV96, getXenoTrialsUnlockCostV96, normalizeXenoTrialsProgressV96,
  settleXenoTrialsV96, unlockXenoTrialsFighterV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, nextXenoTrialsRoundV96, setXenoTrialsPausedV96,
  stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { canUseXenoTrialsCharacterRouteFighterV231 as canUse,
  displayXenoTrialsRouteEntryV231 as display,
  renderXenoTrialsCharacterRouteStoryV231 as story } from '../src/xeno-trials-character-route-ui-v231.js';

const branch = 'character-routes';
const activity = chapter => ({ branch, id: chapter.id });
const reload = state => normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(state)));
const begin = (state, route, index, patch = {}) => beginXenoTrialsV96(state,
  { playerId: route.fighterId, activityV119: activity(route.chapters[index]), ...patch });
const start = config => createXenoTrialsMatchV96({ ...config, introSeconds: 0, holdRoundTransition: true });
const view = (route, state) => board(route.id, state.modesV119);
const strategies = {
  'arachnoid-capcom': [{ heavy: true }, { heavy: true }, { heavyOnly: true, heavyPeriod: 11 }, { heavyOnly: true, heavyPeriod: 7, heavyRange: 90, signature2: true, super: true }],
  'synth-trooper-afe': [{}, {}, {}, { special: true }],
  'combat-synthetic-avp2': [{}, {}, {}, { special: true }],
  'engineer-prometheus-biosuit': [{}, {}, {}, { special: true }]
};

function pressToward(driver, target, tick, strategy = {}) {
  const gap = getXenoTrialsBodyGapV105(driver, target), distance = strategy.distance || 0;
  return { left: target.x < driver.x && gap > distance, right: target.x > driver.x && gap > distance,
    light: !strategy.heavyOnly && gap <= 38 && tick % 3 === 0,
    heavy: strategy.heavy === true && gap < 50 && tick % 91 === 0
      || strategy.heavyOnly === true && gap < (strategy.heavyRange || 100) && tick % (strategy.heavyPeriod || 3) === 0,
    special: strategy.special === true && gap < 120 && tick % 90 === 0,
    super: strategy.super === true && gap < 180 && tick % 17 === 0,
    signature2: strategy.signature2 === true && gap < 100 && tick % 7 === 0,
    jump: strategy.jump === true && tick % 80 === 0 };
}
function stepMatch(match, { cpu = false, driver = 'player', strategy } = {}) {
  if (match.phase === 'round-over') {
    if (match.phaseTime <= 0) nextXenoTrialsRoundV96(match);
    stepXenoTrialsMatchV96(match, STEP, {}, cpu ? null : {}); return;
  }
  const [player, opponent] = match.fighters;
  stepXenoTrialsMatchV96(match, STEP,
    driver === 'player' ? pressToward(player, opponent, match.tick, strategy) : {},
    cpu ? null : driver === 'opponent' ? pressToward(opponent, player, match.tick, strategy) : {});
}
/** Native configuration and ordinary controls only: no actor position, HP,
 * stamina, damage, clock, AI choice, result or progression receipt is injected.
 * Neutral direct rivals are explicitly limited to economy/idempotence fixtures. */
function finish(match, options = {}) {
  if (match.paused) setXenoTrialsPausedV96(match, false);
  for (let tick = 0; tick < 120 * 190 && !match.result; tick++) stepMatch(match, options);
  assert.ok(match.result?.completed, match.config.activityV119.id);
  return match.result;
}

test('fourteen routes preserve ten historical objects and add four exact existing identities with localized chapters', () => {
  assert.equal(fighters.length, 202); assert.equal(stages.length, 131);
  assert.equal(XENO_TRIALS_CAMPAIGN_V119.length, 19);
  assert.equal(XENO_TRIALS_BRANCHES_V119.filter(entry => entry.id === branch).length, 1);
  assert.equal(routes.length, 14); assert.equal(routes.reduce((count, r) => count + r.chapters.length, 0), 56);
  for (const [index, route] of previousRoutes.entries()) {
    assert.equal(routes[index], route); assert.deepEqual(board(route.id), previousBoard(route.id));
  }
  for (const [file, sha] of [
    ['xeno-trials-character-routes-v231.js', 'c4b0dd8b9674d73d0f20437b6e0df09074356b9e1ff0d79a9bbeb433ccb8589f'],
    ['xeno-trials-character-routes-v232.js', 'dd068e3919136f4cdf151299e7974030fe87880b0fed88e371a9d8c985557f0b'],
    ['xeno-trials-character-routes-v233.js', '6079acefed5538bf84367a33bd8d2382f06fbd68f7840d7b2c285d09a80ad0fb'],
    ['xeno-trials-character-routes-v234.js', '876721ddb20aecb92e0d56ffed9956f398e3c410ce40064623dd00402e4dcc03']
  ]) assert.equal(createHash('sha256').update(readFileSync(new URL('../src/' + file, import.meta.url))).digest('hex'), sha);
  assert.deepEqual(additions.map(r => [r.id, r.fighterId]), [
    ['arachnoid-capcom', 'arachnoid'], ['synth-trooper-afe', 'synth-trooper'],
    ['combat-synthetic-avp2', 'drive-v123-game-combat-synthetic-avp2'],
    ['engineer-prometheus-biosuit', 'drive-v123-creature-prometheus-engineer-biosuit']]);
  assert.deepEqual(additions.map(r => r.startsUnlocked === true), [true, false, false, false]);
  const ids = new Set(previousRoutes.flatMap(route => route.chapters.map(chapter => chapter.id)));
  for (const route of additions) {
    const actor = getXenoTrialsFighterV96(route.fighterId);
    assert.ok(actor); assert.equal(route.canonStatus, 'original-tantalus-simulation');
    assert.ok(route.sourceUrls.length && route.sourceUrls.every(url => /^https:\/\//.test(url)));
    assert.ok(route.prologue && route.prologueEn && route.epilogue && route.epilogueEn);
    assert.equal(route.chapters.length, 4); assert.equal(route.chapters[1].opponentId, route.chapters[3].opponentId);
    assert.equal(route.chapters[2].rules.goal, 'survive');
    assert.deepEqual(route.chapters.map(c => c.unlockId ?? null), [null, null, null, route.fighterId]);
    for (const chapter of route.chapters) {
      assert.ok(!ids.has(chapter.id)); ids.add(chapter.id);
      assert.ok(chapter.id.startsWith('xt235-' + route.id + '-'));
      assert.equal(chapter.forcedPlayerId, actor.id); assert.equal(chapter.branch, branch);
      assert.ok(chapter.title && chapter.titleEn && chapter.briefing && chapter.briefingEn && chapter.event && chapter.eventEn);
      assert.equal(chapter.canonStatus, route.canonStatus);
      assert.ok(getXenoTrialsFighterV96(chapter.opponentId));
      assert.ok(factions.find(f => f.id === chapter.factionId).roster.includes(chapter.opponentId));
      const stage = stages.find(s => s.id === chapter.stageId);
      assert.ok(stage.backdrop); assert.equal(stage.sourceWork, route.sourceWork);
    }
  }
  assert.equal(ids.size, 56);
  const unarmed = getXenoTrialsFighterV96(additions[2].fighterId);
  assert.equal(unarmed.combatWeapon, null); assert.equal(unarmed.special, 'ram');
  assert.match(unarmed.label, /désarmée.*Altered/);
  assert.match(getXenoTrialsFighterV96(additions[3].fighterId).label, /biologique.*Altered/);
  for (const id of [null, {}, '__proto__', 'xt235-arachnoid-capcom-0', 'xt235-synth-trooper-afe-5', 'xt235-combat-synthetic-avp2-1-forged'])
    assert.equal(chapterById(id), null);
  assert.equal(board('unknown'), null);
});

test('V235 route mappings preserve four earlier namespaces and accept only contiguous own prefixes', () => {
  const fresh = createXenoTrialsProgressV96(), [arachnoid, trooper, combat, engineer] = additions;
  for (const version of [231, 232, 233, 234, 235])
    assert.equal(Object.hasOwn(reload(fresh).modesV119, 'characterRoutesClearedV' + version), false);
  const saved = reload({ ...fresh, modesV119: { ...fresh.modesV119,
    characterRoutesClearedV231: [legacyRoute.chapters[0].id],
    characterRoutesClearedV232: { neomorph: previousRoutes[1].chapters.slice(0, 2).map(c => c.id) },
    characterRoutesClearedV233: { 'predalien-avpr': previousRoutes[4].chapters.slice(0, 3).map(c => c.id) },
    characterRoutesClearedV234: { 'runner-alien3': previousRoutes[8].chapters.map(c => c.id) },
    characterRoutesClearedV235: {
      'arachnoid-capcom': [arachnoid.chapters[2].id, arachnoid.chapters[0].id, arachnoid.chapters[0].id, trooper.chapters[0].id],
      'synth-trooper-afe': trooper.chapters.slice(0, 2).map(c => c.id),
      'combat-synthetic-avp2': [combat.chapters[2].id],
      'engineer-prometheus-biosuit': engineer.chapters.map(c => c.id),
      'runner-alien3': previousRoutes[8].chapters.map(c => c.id), unknown: ['unknown']
    } } });
  assert.deepEqual(saved.modesV119.characterRoutesClearedV231, [legacyRoute.chapters[0].id]);
  assert.deepEqual(saved.modesV119.characterRoutesClearedV232, { neomorph: previousRoutes[1].chapters.slice(0, 2).map(c => c.id) });
  assert.deepEqual(saved.modesV119.characterRoutesClearedV233, { 'predalien-avpr': previousRoutes[4].chapters.slice(0, 3).map(c => c.id) });
  assert.deepEqual(saved.modesV119.characterRoutesClearedV234, { 'runner-alien3': previousRoutes[8].chapters.map(c => c.id) });
  assert.deepEqual(saved.modesV119.characterRoutesClearedV235, {
    'arachnoid-capcom': [arachnoid.chapters[0].id], 'synth-trooper-afe': trooper.chapters.slice(0, 2).map(c => c.id),
    'engineer-prometheus-biosuit': engineer.chapters.map(c => c.id) });
  for (const route of previousRoutes) assert.deepEqual(board(route.id, saved.modesV119), previousBoard(route.id, saved.modesV119));
  assert.deepEqual(normalizeClears(Object.create({ 'arachnoid-capcom': arachnoid.chapters.map(c => c.id) })), {});
  for (const malformed of [null, [], 'synth-trooper-afe', { 'synth-trooper-afe': {} }]) assert.deepEqual(normalizeClears(malformed), {});
  for (const route of additions) {
    assert.deepEqual(view(route, fresh).chapters.map(c => c.open), [true, false, false, false]);
    assert.equal(chapterById(route.chapters[1].id, fresh.modesV119), null);
    assert.equal(resolveXenoTrialsActivityV119({ branch: 'campaign', id: route.chapters[0].id }, fresh.modesV119), null);
    assert.equal(resolveXenoTrialsActivityV119({ ...activity(route.chapters[0]), reward: 999999, forcedPlayerId: 'queen' }, fresh.modesV119).reward,
      route.chapters[0].reward);
  }
});

test('four authentic V231 saves and their 90 native steps remain byte-identical without a V235 field', () => {
  const bytes = readFileSync(new URL('./fixtures/xeno-trials-character-route-v231.json', import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), '0c39c616014303207ad7f4dcee4c5fbc9141bde7904897b91a29c051a23453fb');
  const fixture = JSON.parse(bytes); assert.equal(fixture.fixtures.length, 4);
  for (const entry of fixture.fixtures) {
    const saved = reload(entry.state); assert.deepEqual(saved, entry.state);
    assert.equal(Object.hasOwn(saved.modesV119, 'characterRoutesClearedV235'), false);
    const live = structuredClone(saved.pending.duelCheckpointV197.snapshot); setXenoTrialsPausedV96(live, false);
    for (let tick = 0; tick < 90; tick++) stepXenoTrialsMatchV96(live, STEP, { right: tick < 45, light: tick % 3 === 0 });
    assert.equal(createHash('sha256').update(JSON.stringify(live)).digest('hex'), entry.nativeAfter90Sha256);
    assert.equal(checkpointXenoTrialsDuelV197(saved, live).applied, true);
  }
});

for (const route of additions) {
  test(route.id + ': strict actor loan and canonical ticket reject locked, cross-route and forged chapters', () => {
    const fresh = createXenoTrialsProgressV96();
    assert.equal(begin(fresh, route, 1).applied, false);
    assert.equal(begin(fresh, route, 0, { playerId: 'warrior' }).reason, 'activity-unavailable');
    const ordinary = beginXenoTrialsV96(fresh, { playerId: route.fighterId, activityV119: { branch: 'on-demand', id: route.chapters[0].id } });
    assert.equal(ordinary.applied, route.startsUnlocked === true);
    if (!route.startsUnlocked) assert.equal(ordinary.reason, 'fighter-locked');
    const issued = begin(fresh, route, 0, { opponentId: 'queen', stageId: 'hive-vault', difficulty: 'hard' });
    assert.equal(issued.applied, true); assert.equal(issued.config.playerId, route.fighterId);
    assert.equal(issued.config.opponentId, route.chapters[0].opponentId); assert.equal(issued.config.stageId, route.chapters[0].stageId);
    assert.equal(issued.config.difficulty, 'easy'); assert.equal(issued.config.rulesV119.noSpecial, true);
    assert.equal(issued.state.unlocked.includes(route.fighterId), route.startsUnlocked === true);
    assert.equal(begin(issued.state, route, 0).reason, 'pending-duel');
    assert.deepEqual(reload(issued.state).pending.config, issued.config);
    const other = additions.find(entry => entry !== route);
    for (const patch of [{ playerId: other.fighterId }, { opponentId: 'queen' }, { stageId: 'hive-vault' },
      { activityV119: activity(other.chapters[0]) }, { activityV119: activity(route.chapters[2]) },
      { activityV119: { branch: 'campaign', id: route.chapters[0].id } },
      { activityV119: { branch: 'invented-route', id: route.chapters[0].id } }])
      assert.equal(reload({ ...issued.state, pending: { ...issued.state.pending, config: { ...issued.config, ...patch } } }).pending, null);
    const run = { id: 'hunter-pack', bout: 1, playerId: 'warrior' };
    assert.equal(begin({ ...fresh, modesV119: { ...fresh.modesV119, challengeRun: run } }, route, 0).reason, 'activity-unavailable');
    assert.equal(reload({ ...issued.state, modesV119: { ...issued.state.modesV119, challengeRun: run } }).pending, null);
  });

  test(route.id + ': four native CPU victories and checkpoints pay once and retain the exact identity', () => {
    let state = createXenoTrialsProgressV96(), beforeFinal;
    for (const [index, chapter] of route.chapters.entries()) {
      assert.equal(state.unlocked.includes(route.fighterId), route.startsUnlocked === true);
      if (index === 3) beforeFinal = reload(state);
      const issued = begin(reload(state), route, index); assert.equal(issued.applied, true);
      assert.equal(issued.config.seed, 96001 + index);
      const match = start(issued.config), options = { cpu: true, strategy: strategies[route.id][index] };
      for (let tick = 0; tick < 30; tick++) stepMatch(match, options);
      const parked = checkpointXenoTrialsDuelV197(issued.state, match); assert.equal(parked.applied, true, parked.reason);
      const saved = reload(parked.state), checkpoint = saved.pending.duelCheckpointV197;
      assert.equal(checkpoint.snapshot.tick, match.tick); assert.equal(checkpoint.snapshot.fighters[0].id, route.fighterId);
      assert.deepEqual(checkpoint.snapshot.config.activityV119, activity(chapter));
      const resumed = structuredClone(checkpoint.snapshot), verdict = finish(resumed, options);
      assert.equal(verdict.winner, 'player', chapter.id); assert.equal(resumed.opponentInputSourceV163, 'cpu');
      assert.ok(resumed.ai.decisions > 0); assert.ok(verdict.playerStats.damage > 0); assert.equal(verdict.wins.player, 2);
      if (index === 0) assert.equal(verdict.playerStats.specials, 0);
      if (route.id === 'arachnoid-capcom' && index === 3) {
        assert.ok(verdict.playerStats.specials > 0); assert.ok(verdict.playerStats.supersV148 > 0);
      }
      for (const patch of [{ activityV119: { branch: 'campaign', id: chapter.id } },
        { rulesV119: { ...verdict.rulesV119, noSpecial: !verdict.rulesV119.noSpecial } }, { stageId: 'hive-vault' },
        { durationTicks: match.tick - 1 }]) assert.equal(settleXenoTrialsV96(saved, { ...verdict, ...patch }).applied, false);
      const paid = settleXenoTrialsV96(saved, verdict); assert.equal(paid.applied, true);
      assert.equal(paid.receipt.modeReward.bonus, chapter.reward);
      assert.equal(paid.receipt.modeReward.unlockId, route.startsUnlocked ? null : chapter.unlockId ?? null);
      assert.equal(paid.receipt.credits, [80, 100, 100, 130][index] + chapter.reward);
      assert.equal(paid.state.unlocked.includes(route.fighterId), route.startsUnlocked === true || index === 3);
      assert.equal(settleXenoTrialsV96(paid.state, verdict).applied, false);
      assert.equal(view(route, reload(paid.state)).clearedCount, index + 1);
      assert.deepEqual(paid.state.modesV119.campaignCleared, []);
      for (const version of [231, 232, 233, 234]) assert.equal(Object.hasOwn(paid.state.modesV119, 'characterRoutesClearedV' + version), false);
      assert.deepEqual(Object.keys(paid.state.modesV119.characterRoutesClearedV235), [route.id]);
      state = paid.state;
    }
    assert.equal(state.credits, 1340); assert.equal(state.xp, 330);
    assert.equal(view(route, state).completed, true); assert.equal(view(route, state).nextChapterId, null);
    assert.equal(state.unlocked.filter(id => id === route.fighterId).length, 1);
    assert.deepEqual(state.unlocked, route.startsUnlocked ? ['warrior', 'runner', 'arachnoid']
      : ['warrior', 'runner', 'arachnoid', route.fighterId]);
    assert.equal(beginXenoTrialsV96(reload(state), { playerId: route.fighterId, activityV119: { branch: 'on-demand', id: 'on-demand' } }).applied, true);
    for (const language of ['fr', 'en']) {
      const markup = story(view(route, state), language);
      assert.ok(markup.includes(language === 'en' ? route.epilogueEn : route.epilogue));
      assert.match(markup, language === 'en' ? /Permanent MIRE authorization/ : /Autorisation permanente MIRE/);
      assert.equal((markup.match(/<li>/g) || []).length, 4);
    }
    for (const other of additions.filter(entry => entry !== route)) assert.equal(view(other, state).clearedCount, 0);
    if (route.startsUnlocked) {
      const duplicate = unlockXenoTrialsFighterV96(beforeFinal, route.fighterId); assert.equal(duplicate.applied, false);
      assert.deepEqual(duplicate.state.unlocked, beforeFinal.unlocked); assert.equal(duplicate.state.credits, beforeFinal.credits);
    } else {
      const cost = getXenoTrialsUnlockCostV96(route.fighterId), bought = unlockXenoTrialsFighterV96(beforeFinal, route.fighterId);
      assert.equal(bought.applied, true); assert.equal(bought.state.credits, beforeFinal.credits - cost);
      const owned = begin(reload(bought.state), route, 3), paid = settleXenoTrialsV96(owned.state, finish(start(owned.config)));
      assert.equal(paid.applied, true); assert.equal(paid.receipt.modeReward.unlockId, null);
      assert.equal(paid.state.credits, state.credits - cost); assert.equal(paid.state.unlocked.filter(id => id === route.fighterId).length, 1);
    }
    for (const index of [0, 3]) {
      const repeated = begin(reload(state), route, index), paid = settleXenoTrialsV96(repeated.state, finish(start(repeated.config)));
      assert.equal(paid.applied, true); assert.equal(paid.receipt.modeReward.bonus, 0); assert.equal(paid.receipt.modeReward.unlockId, null);
      assert.equal(paid.receipt.credits, index === 0 ? 80 : 130); assert.equal(view(route, paid.state).clearedCount, 4);
    }
  });

  test(route.id + ': native loss, abandonment and sealed stories preserve authorization and old route fields', () => {
    const fresh = createXenoTrialsProgressV96(), issued = begin(fresh, route, 0);
    const lost = settleXenoTrialsV96(issued.state, finish(start(issued.config), { driver: 'opponent' }));
    assert.equal(lost.applied, true); assert.equal(lost.receipt.winner, 'opponent'); assert.equal(lost.receipt.modeReward.bonus, 0);
    assert.equal(view(route, lost.state).clearedCount, 0);
    const abandoned = abandonXenoTrialsV96(begin(lost.state, route, 0).state); assert.equal(abandoned.applied, true);
    assert.equal(view(route, reload(abandoned.state)).nextChapterId, route.chapters[0].id);
    assert.equal(abandoned.state.unlocked.includes(route.fighterId), route.startsUnlocked === true);
    const current = view(route, fresh); assert.equal(canUse(fresh, route.fighterId, current.chapters[0]), true);
    assert.equal(canUse(fresh, route.fighterId, current.chapters[1]), route.startsUnlocked === true);
    const foreign = additions.find(entry => entry !== route && !entry.startsUnlocked);
    assert.equal(canUse(fresh, foreign.fighterId, { ...current.chapters[0], forcedPlayerId: foreign.fighterId }), false);
    for (const language of ['fr', 'en']) {
      const markup = story(current, language); assert.ok(markup.includes(language === 'en' ? route.prologueEn : route.prologue));
      assert.ok(!markup.includes(language === 'en' ? route.epilogueEn : route.epilogue));
      assert.ok(!markup.includes(language === 'en' ? route.chapters[1].eventEn : route.chapters[1].event));
      if (route.startsUnlocked) {
        assert.match(markup, language === 'en' ? /already authorized/ : /déjà autorisé/);
        assert.doesNotMatch(markup, language === 'en' ? /on loan/ : /est prêté/);
      }
      const sealed = display(current.chapters[1], language);
      assert.equal(sealed.opponentId, null); assert.equal(sealed.stageId, null); assert.equal(sealed.event, '');
      assert.notEqual(sealed.title, route.chapters[1].title);
    }
  });
}

test('Arachnoid Purple follows every native CPU chapter without palette replacement or a second acquisition', () => {
  const route = additions[0]; let state = createXenoTrialsProgressV96();
  assert.deepEqual(getXenoTrialsFighterV96(route.fighterId).variants, ['grey', 'purple']);
  for (let index = 0; index < route.chapters.length; index++) {
    const issued = begin(state, route, index, { playerVariant: 'purple' }); assert.equal(issued.applied, true);
    assert.equal(issued.config.playerVariant, 'purple');
    const match = start(issued.config), result = finish(match, { cpu: true, strategy: strategies[route.id][index] });
    assert.equal(result.winner, 'player'); assert.equal(match.fighters[0].variant, 'purple');
    const paid = settleXenoTrialsV96(issued.state, result); assert.equal(paid.applied, true);
    assert.equal(paid.receipt.modeReward.unlockId, null); state = reload(paid.state);
  }
  assert.equal(view(route, state).clearedCount, 4); assert.deepEqual(state.unlocked, ['warrior', 'runner', 'arachnoid']);
});
