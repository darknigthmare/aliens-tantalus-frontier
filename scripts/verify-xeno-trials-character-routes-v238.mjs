import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { XENO_TRIALS_CHARACTER_ROUTES_V238 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V238 as additions,
  getXenoTrialsCharacterRouteViewV238 as board, normalizeXenoTrialsCharacterRouteClearsV238 as normalizeClears,
  resolveXenoTrialsCharacterRouteChapterV238 as chapterById } from '../src/xeno-trials-character-routes-v238.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V236 as previousRoutes,
  getXenoTrialsCharacterRouteViewV236 as previousBoard } from '../src/xeno-trials-character-routes-v236.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, XENO_TRIALS_STAGES_V96 as stages,
  XENO_TRIALS_FACTIONS_V96 as factions, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_BRANCHES_V119, XENO_TRIALS_CAMPAIGN_V119,
  resolveXenoTrialsActivityV119 } from '../src/xeno-trials-modes-v119.js';
import { abandonXenoTrialsV96, beginXenoTrialsV96, checkpointXenoTrialsDuelV197,
  createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96, settleXenoTrialsV96,
  unlockXenoTrialsFighterV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, nextXenoTrialsRoundV96, setXenoTrialsPausedV96,
  stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { canUseXenoTrialsCharacterRouteFighterV231 as canUse,
  displayXenoTrialsRouteEntryV231 as display,
  renderXenoTrialsCharacterRouteStoryV231 as story } from '../src/xeno-trials-character-route-ui-v231.js';

const branch = 'character-routes', saveKey = 'characterRoutesClearedV238';
const activity = chapter => ({ branch, id: chapter.id });
const reload = state => normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(state)));
const begin = (state, route, index, patch = {}) => beginXenoTrialsV96(state,
  { playerId: route.fighterId, activityV119: activity(route.chapters[index]), ...patch });
const start = config => createXenoTrialsMatchV96({ ...config, introSeconds: 0, holdRoundTransition: true });
const view = (route, state) => board(route.id, state.modesV119);

function pressToward(driver, target, tick) {
  const gap = getXenoTrialsBodyGapV105(driver, target);
  return { left: target.x < driver.x && gap > 0, right: target.x > driver.x && gap > 0,
    light: gap <= 38 && tick % 3 === 0 };
}
function stepMatch(match, { cpu = true, driver = 'player' } = {}) {
  if (match.phase === 'round-over') {
    if (match.phaseTime <= 0) nextXenoTrialsRoundV96(match);
    stepXenoTrialsMatchV96(match, STEP, {}, cpu ? null : {}); return;
  }
  const [player, opponent] = match.fighters;
  stepXenoTrialsMatchV96(match, STEP,
    driver === 'player' ? pressToward(player, opponent, match.tick) : {},
    cpu ? null : driver === 'opponent' ? pressToward(opponent, player, match.tick) : {});
}
/** The CPU wins below use issued tickets, real native AI and ordinary logical
 * movement/light controls. No HP, resources, positions, AI choice, timer,
 * outcome or chapter clear is injected. Paused checkpoints are captured via
 * the production API and resumed from the validated saved checkpoint. */
function finish(match, options = {}) {
  if (match.paused) setXenoTrialsPausedV96(match, false);
  for (let tick = 0; tick < 120 * 190 && !match.result; tick++) stepMatch(match, options);
  assert.ok(match.result?.completed, match.config.activityV119.id);
  return match.result;
}

test('twenty-two routes retain eighteen objects and add four exact existing identities with sixteen authored chapters', () => {
  assert.equal(fighters.length, 202); assert.equal(stages.length, 131);
  assert.equal(XENO_TRIALS_CAMPAIGN_V119.length, 19);
  assert.equal(XENO_TRIALS_BRANCHES_V119.filter(entry => entry.id === branch).length, 1);
  assert.equal(routes.length, 22); assert.equal(routes.reduce((sum, route) => sum + route.chapters.length, 0), 88);
  for (const [index, route] of previousRoutes.entries()) {
    assert.equal(routes[index], route); assert.deepEqual(board(route.id), previousBoard(route.id));
  }
  assert.deepEqual(additions.map(route => [route.id, route.fighterId]), [
    ['scorched-romulus', 'mire-v210-scorched'], ['blight-pathogen', 'mire-v209-blight'],
    ['praetorian-avp-classic', 'mire-v210-praetorian-avp'], ['praetorian-afe', 'mire-v210-praetorian-afe']]);
  const ids = new Set(previousRoutes.flatMap(route => route.chapters.map(chapter => chapter.id)));
  for (const route of additions) {
    const actor = getXenoTrialsFighterV96(route.fighterId); assert.ok(actor);
    assert.equal(previousRoutes.some(entry => entry.fighterId === route.fighterId), false);
    assert.equal(route.canonStatus, 'original-tantalus-simulation');
    assert.equal(route.startsUnlocked, undefined);
    assert.ok(route.sourceUrls.length && route.sourceUrls.every(url => /^https:\/\//.test(url)));
    assert.ok(route.prologue && route.prologueEn && route.epilogue && route.epilogueEn);
    assert.equal(route.chapters.length, 4);
    assert.equal(route.chapters[1].opponentId, route.chapters[3].opponentId);
    assert.deepEqual(route.chapters.map(chapter => chapter.unlockId ?? null), [null, null, null, route.fighterId]);
    assert.equal(route.chapters[0].rules.noSpecial, true);
    assert.equal(route.chapters[1].rules.specialLockSeconds, 20);
    assert.equal(route.chapters[2].rules.goal, 'survive');
    assert.equal(route.chapters[3].difficulty, 'hard');
    for (const [index, chapter] of route.chapters.entries()) {
      assert.equal(chapter.id, 'xt238-' + route.id + '-' + (index + 1));
      assert.equal(ids.has(chapter.id), false); ids.add(chapter.id);
      assert.equal(chapter.forcedPlayerId, actor.id); assert.equal(chapter.branch, branch);
      assert.ok(chapter.title && chapter.titleEn && chapter.briefing && chapter.briefingEn && chapter.event && chapter.eventEn);
      assert.ok(getXenoTrialsFighterV96(chapter.opponentId));
      assert.ok(factions.find(faction => faction.id === chapter.factionId).roster.includes(chapter.opponentId));
      const stage = stages.find(entry => entry.id === chapter.stageId); assert.ok(stage.backdrop);
      if (route.id === 'scorched-romulus') assert.equal(stage.sourceWork, route.sourceWork);
      else if (route.id !== 'praetorian-avp-classic') assert.equal(stage.sourceWork, 'Aliens: Fireteam Elite (2021)');
      else assert.equal(stage.sourceWork, undefined);
    }
  }
  assert.equal(ids.size, 88);
  for (const id of [null, {}, '__proto__', 'xt238-scorched-romulus-0', 'xt238-blight-pathogen-5', 'xt238-praetorian-afe-1-forged'])
    assert.equal(chapterById(id), null);
  assert.equal(board('unknown'), null);
});

test('V238 normalizes own contiguous prefixes while every earlier save namespace remains authoritative', () => {
  const fresh = createXenoTrialsProgressV96(), [scorched, blight, avp, afe] = additions;
  assert.equal(Object.hasOwn(reload(fresh).modesV119, saveKey), false);
  const historical = {
    characterRoutesClearedV231: [previousRoutes[0].chapters[0].id],
    characterRoutesClearedV232: { neomorph: previousRoutes[1].chapters.slice(0, 2).map(chapter => chapter.id) },
    characterRoutesClearedV233: { 'predalien-avpr': previousRoutes[4].chapters.slice(0, 3).map(chapter => chapter.id) },
    characterRoutesClearedV234: { 'runner-alien3': previousRoutes[8].chapters.map(chapter => chapter.id) },
    characterRoutesClearedV235: { 'synth-trooper-afe': previousRoutes[11].chapters.slice(0, 2).map(chapter => chapter.id) },
    characterRoutesClearedV236: { 'spitter-acm': previousRoutes[14].chapters.slice(0, 3).map(chapter => chapter.id) }
  };
  const saved = reload({ ...fresh, modesV119: { ...fresh.modesV119, ...historical, [saveKey]: {
    [scorched.id]: [scorched.chapters[2].id, scorched.chapters[0].id, scorched.chapters[0].id, afe.chapters[0].id],
    [blight.id]: blight.chapters.slice(0, 2).map(chapter => chapter.id),
    [avp.id]: [avp.chapters[2].id], [afe.id]: afe.chapters.map(chapter => chapter.id), unknown: ['unknown']
  } } });
  for (const [key, value] of Object.entries(historical)) assert.deepEqual(saved.modesV119[key], value);
  assert.deepEqual(saved.modesV119[saveKey], {
    [scorched.id]: [scorched.chapters[0].id], [blight.id]: blight.chapters.slice(0, 2).map(chapter => chapter.id),
    [afe.id]: afe.chapters.map(chapter => chapter.id) });
  for (const route of previousRoutes) assert.deepEqual(board(route.id, saved.modesV119), previousBoard(route.id, saved.modesV119));
  assert.deepEqual(normalizeClears(Object.create({ [scorched.id]: scorched.chapters.map(chapter => chapter.id) })), {});
  for (const malformed of [null, [], 'scorched-romulus', { [afe.id]: {} }]) assert.deepEqual(normalizeClears(malformed), {});
  for (const route of additions) {
    assert.deepEqual(view(route, fresh).chapters.map(chapter => chapter.open), [true, false, false, false]);
    assert.equal(chapterById(route.chapters[1].id, fresh.modesV119), null);
    assert.equal(resolveXenoTrialsActivityV119({ branch: 'campaign', id: route.chapters[0].id }, fresh.modesV119), null);
    assert.equal(resolveXenoTrialsActivityV119({ ...activity(route.chapters[0]), reward: 999999, forcedPlayerId: 'queen' }, fresh.modesV119).reward, route.chapters[0].reward);
  }
});

test('four authentic historical V231 saves stay byte-equivalent without a new V238 field', () => {
  const bytes = readFileSync(new URL('./fixtures/xeno-trials-character-route-v231.json', import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), '0c39c616014303207ad7f4dcee4c5fbc9141bde7904897b91a29c051a23453fb');
  const historical = JSON.parse(bytes); assert.equal(historical.fixtures.length, 4);
  for (const entry of historical.fixtures) {
    const saved = reload(entry.state); assert.deepEqual(saved, entry.state);
    assert.equal(Object.hasOwn(saved.modesV119, saveKey), false);
  }
});

for (const route of additions) {
  test(route.id + ': open authored loans reject cross-route and forged pending tickets', () => {
    const fresh = createXenoTrialsProgressV96();
    assert.equal(begin(fresh, route, 1).applied, false);
    assert.equal(begin(fresh, route, 0, { playerId: 'warrior' }).reason, 'activity-unavailable');
    assert.equal(beginXenoTrialsV96(fresh, { playerId: route.fighterId }).reason, 'fighter-locked');
    const issued = begin(fresh, route, 0, { opponentId: 'queen', stageId: 'hive-vault', difficulty: 'hard' });
    assert.equal(issued.applied, true); assert.equal(issued.config.playerId, route.fighterId);
    assert.equal(issued.config.opponentId, route.chapters[0].opponentId);
    assert.equal(issued.config.stageId, route.chapters[0].stageId);
    assert.equal(issued.config.difficulty, 'easy'); assert.equal(issued.config.rulesV119.noSpecial, true);
    assert.equal(issued.state.unlocked.includes(route.fighterId), false);
    assert.equal(begin(issued.state, route, 0).reason, 'pending-duel');
    assert.deepEqual(reload(issued.state).pending.config, issued.config);
    const other = additions.find(entry => entry !== route);
    for (const patch of [{ playerId: other.fighterId }, { opponentId: 'queen' }, { stageId: 'hive-vault' },
      { activityV119: activity(other.chapters[0]) }, { activityV119: activity(route.chapters[2]) },
      { activityV119: { branch: 'campaign', id: route.chapters[0].id } },
      { activityV119: { branch: 'invented-route', id: route.chapters[0].id } }])
      assert.equal(reload({ ...issued.state, pending: { ...issued.state.pending, config: { ...issued.config, ...patch } } }).pending, null);
    const challengeRun = { id: 'hunter-pack', bout: 1, playerId: 'warrior' };
    assert.equal(begin({ ...fresh, modesV119: { ...fresh.modesV119, challengeRun } }, route, 0).reason, 'activity-unavailable');
  });

  test(route.id + ': four native CPU victories survive checkpoints and grant only the exact model once', () => {
    let state = createXenoTrialsProgressV96(), beforeFinal;
    for (const [index, chapter] of route.chapters.entries()) {
      assert.equal(state.unlocked.includes(route.fighterId), false);
      if (index === 3) beforeFinal = reload(state);
      const issued = begin(reload(state), route, index); assert.equal(issued.applied, true);
      assert.equal(issued.config.seed, 96001 + index);
      const match = start(issued.config);
      for (let tick = 0; tick < 30; tick++) stepMatch(match);
      const parked = checkpointXenoTrialsDuelV197(issued.state, match); assert.equal(parked.applied, true, parked.reason);
      const saved = reload(parked.state), checkpoint = saved.pending.duelCheckpointV197;
      assert.equal(checkpoint.snapshot.tick, match.tick); assert.equal(checkpoint.snapshot.fighters[0].id, route.fighterId);
      assert.deepEqual(checkpoint.snapshot.config.activityV119, activity(chapter));
      const resumed = structuredClone(checkpoint.snapshot), verdict = finish(resumed);
      assert.equal(verdict.winner, 'player', chapter.id); assert.equal(resumed.opponentInputSourceV163, 'cpu');
      assert.ok(resumed.ai.decisions > 0); assert.ok(verdict.playerStats.damage > 0); assert.equal(verdict.wins.player, 2);
      if (index === 0) assert.equal(verdict.playerStats.specials, 0);
      for (const patch of [{ activityV119: { branch: 'campaign', id: chapter.id } },
        { rulesV119: { ...verdict.rulesV119, noSpecial: !verdict.rulesV119.noSpecial } },
        { stageId: 'hive-vault' }, { durationTicks: match.tick - 1 }])
        assert.equal(settleXenoTrialsV96(saved, { ...verdict, ...patch }).applied, false);
      const paid = settleXenoTrialsV96(saved, verdict); assert.equal(paid.applied, true);
      assert.equal(paid.receipt.modeReward.bonus, chapter.reward);
      assert.equal(paid.receipt.modeReward.unlockId, chapter.unlockId ?? null);
      assert.equal(paid.receipt.credits, [80, 100, 100, 130][index] + chapter.reward);
      assert.equal(paid.state.unlocked.includes(route.fighterId), index === 3);
      assert.equal(settleXenoTrialsV96(paid.state, verdict).applied, false);
      assert.equal(view(route, reload(paid.state)).clearedCount, index + 1);
      assert.deepEqual(paid.state.modesV119.campaignCleared, []);
      for (const version of [231, 232, 233, 234, 235, 236])
        assert.equal(Object.hasOwn(paid.state.modesV119, 'characterRoutesClearedV' + version), false);
      assert.deepEqual(Object.keys(paid.state.modesV119[saveKey]), [route.id]);
      state = paid.state;
    }
    assert.equal(state.credits, 1340); assert.equal(state.xp, 330);
    assert.equal(view(route, state).completed, true); assert.equal(view(route, state).nextChapterId, null);
    assert.deepEqual(state.unlocked, ['warrior', 'runner', 'arachnoid', route.fighterId]);
    for (const language of ['fr', 'en']) {
      const markup = story(view(route, state), language);
      const specimen = (language === 'en' ? route.labelEn : route.label).split(' · ')[0];
      assert.ok(markup.includes(language === 'en' ? route.epilogueEn : route.epilogue));
      assert.ok(markup.includes(language === 'en'
        ? `Permanent MIRE authorization. ${specimen} is available in the roster.`
        : `Autorisation permanente MIRE. ${specimen} est disponible dans le registre.`));
      assert.equal((markup.match(/<li>/g) || []).length, 4);
    }
    for (const other of additions.filter(entry => entry !== route)) {
      assert.equal(view(other, state).clearedCount, 0);
      assert.equal(state.unlocked.includes(other.fighterId), false);
    }
    const owned = unlockXenoTrialsFighterV96(beforeFinal, route.fighterId); assert.equal(owned.applied, true);
    const ownedTicket = begin(reload(owned.state), route, 3);
    const ownedPaid = settleXenoTrialsV96(ownedTicket.state, finish(start(ownedTicket.config)));
    assert.equal(ownedPaid.applied, true); assert.equal(ownedPaid.receipt.modeReward.unlockId, null);
    assert.equal(ownedPaid.state.unlocked.filter(id => id === route.fighterId).length, 1);
    const repeated = begin(reload(state), route, 0);
    const repeatedPaid = settleXenoTrialsV96(repeated.state, finish(start(repeated.config)));
    assert.equal(repeatedPaid.applied, true); assert.equal(repeatedPaid.receipt.modeReward.bonus, 0);
    assert.equal(repeatedPaid.receipt.modeReward.unlockId, null); assert.equal(repeatedPaid.receipt.credits, 80);
    assert.equal(view(route, repeatedPaid.state).clearedCount, 4);
  });

  test(route.id + ': a native controlled loss and abandonment cannot reveal sealed chapters or retain the loan', () => {
    // A declared local opposing-input stream isolates loss settlement here.
    // These losses are separate from the genuine CPU victories above.
    const fresh = createXenoTrialsProgressV96(), issued = begin(fresh, route, 0);
    const lost = settleXenoTrialsV96(issued.state, finish(start(issued.config), { cpu: false, driver: 'opponent' }));
    assert.equal(lost.applied, true); assert.equal(lost.receipt.winner, 'opponent');
    assert.equal(lost.receipt.modeReward.bonus, 0); assert.equal(view(route, lost.state).clearedCount, 0);
    const abandoned = abandonXenoTrialsV96(begin(lost.state, route, 0).state); assert.equal(abandoned.applied, true);
    assert.equal(view(route, reload(abandoned.state)).nextChapterId, route.chapters[0].id);
    assert.equal(abandoned.state.unlocked.includes(route.fighterId), false);
    const current = view(route, fresh); assert.equal(canUse(fresh, route.fighterId, current.chapters[0]), true);
    assert.equal(canUse(fresh, route.fighterId, current.chapters[1]), false);
    const foreign = additions.find(entry => entry !== route);
    assert.equal(canUse(fresh, foreign.fighterId, { ...current.chapters[0], forcedPlayerId: foreign.fighterId }), false);
    for (const language of ['fr', 'en']) {
      const markup = story(current, language);
      assert.ok(markup.includes(language === 'en' ? route.prologueEn : route.prologue));
      assert.ok(!markup.includes(language === 'en' ? route.epilogueEn : route.epilogue));
      assert.ok(!markup.includes(language === 'en' ? route.chapters[1].eventEn : route.chapters[1].event));
      const sealed = display(current.chapters[1], language);
      assert.equal(sealed.opponentId, null); assert.equal(sealed.stageId, null); assert.equal(sealed.event, '');
      assert.notEqual(sealed.title, route.chapters[1].title);
    }
  });
}
