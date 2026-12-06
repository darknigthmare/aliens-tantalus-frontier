import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsBodyGapV105, getXenoTrialsBodyBoundsV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsIsolationFixturesV211 } from '../src/xeno-trials-finishers-v211.js';
import { createXenoTrialsReplayRecorderV232, createXenoTrialsReplayPlayerV232,
  hashXenoTrialsReplayStateV232 } from '../src/xeno-trials-replay-v232.js';
import { XENO_TRIALS_TEAM_FINISHER_V238 as rules, getXenoTrialsTeamFinisherReadinessV238,
  createXenoTrialsTeamFinisherV238, confirmXenoTrialsTeamFinisherV238,
  advanceXenoTrialsTeamFinisherV238, pauseXenoTrialsTeamFinisherV238,
  skipXenoTrialsTeamFinisherV238, getXenoTrialsTeamFinisherStateV238,
  getXenoTrialsTeamFinisherViewV238, drawXenoTrialsTeamFinisherLinksV238 } from '../src/xeno-trials-team-finisher-v238.js';

// Successful fixtures earn every HP loss, hit, gauge and terminal team verdict
// through ordinary native logical inputs. No HP, meter, callback, pose or
// position is injected. Rejection cases mutate detached copies of that genuine
// terminal match only; those malformed objects are never stepped as successes.
const copy = value => JSON.parse(JSON.stringify(value));
function nativeWin({ winner = 'player', reverse = false, stageId = 'containment-deck', target = 'warrior', record = false } = {}) {
  const ids = reverse ? ['synth-guard', 'combat-synth'] : ['combat-synth', 'synth-guard'];
  const opposition = target === 'runner' ? ['warrior', 'runner'] : ['runner', 'warrior'];
  const playerTeam = (winner === 'player' ? ids : opposition).map(id => ({ id }));
  const opponentTeam = (winner === 'opponent' ? ids : opposition).map(id => ({ id }));
  const match = createXenoTrialsMatchV96({ seed: 238, introSeconds: 0, roundsToWin: 1, roundSeconds: 180,
    stageId, exhibitionV232: { mode: 'tag', controls: 'local', assists: false, playerTeam, opponentTeam } });
  const recorder = record ? createXenoTrialsReplayRecorderV232(match) : null;
  const slot = winner === 'player' ? 0 : 1, sign = slot ? -1 : 1;
  const step = (own = {}, other = {}) => {
    const [a, b] = slot ? [other, own] : [own, other];
    if (recorder) assert.equal(recorder.beforeStep(match, 1 / 120, a, b), true);
    stepXenoTrialsMatchV96(match, 1 / 120, a, b);
    if (recorder) assert.equal(recorder.afterStep(match), true);
  };
  let budget = 18000, requests = 0;
  const advance = (n, own = {}, other = {}) => { while (n-- > 0 && match.phase !== 'match-over') { assert.ok(budget-- > 0); step(own, other); } };
  while (match.phase !== 'active') advance(1);
  const fixture = getXenoTrialsIsolationFixturesV211(stageId)[slot ? 0 : 1];
  // The last native knockback must end inside the real fixed stage fixture.
  // Repositioning is exclusively the opposing player's physical left/right.
  const desired = fixture.x - (slot ? 5 : 25);
  for (let attempt = 0; attempt < 60 && match.phase === 'active'; attempt++) {
    let enemy = match.fighters[1 - slot];
    while (enemy.hp > 0 && enemy.x > desired + 1 && match.phase === 'active') advance(1, {}, { left: true });
    while (enemy.hp > 0 && enemy.x < desired - 2 && match.phase === 'active') advance(1, {}, { right: true });
    while (match.phase === 'active' && getXenoTrialsBodyGapV105(match.fighters[slot], match.fighters[1 - slot], sign) > 65)
      advance(1, sign > 0 ? { right: true } : { left: true });
    if (match.phase !== 'active') break;
    advance(1, { heavy: true }); requests++;
    advance(110);
  }
  assert.equal(match.phase, 'match-over'); assert.equal(match.result.winner, winner); assert.equal(match.result.reason, 'ko');
  assert.ok(match.tagV232.teams[winner].members.every(member => member.hp > 0));
  assert.ok(match.tagV232.teams[winner === 'player' ? 'opponent' : 'player'].members.every(member => member.hp === 0));
  return { match, recorder, replay: recorder?.finish(), requests };
}
const terminal = nativeWin().match;
const accepted = () => {
  let value = createXenoTrialsTeamFinisherV238(terminal);
  assert.ok(value); value = confirmXenoTrialsTeamFinisherV238(value, 'player');
  return confirmXenoTrialsTeamFinisherV238(value, 'opponent');
};

test('a genuine full-HP tag KO offers a distinct post-verdict team procedure without changing the result', () => {
  const before = JSON.stringify(terminal), ready = getXenoTrialsTeamFinisherReadinessV238(terminal);
  assert.equal(ready.ready, true); assert.equal(ready.fixtureId, 'containment-deck-mire-isolation-2');
  assert.equal(terminal.result.playerStats.hits, 15); assert.equal(terminal.result.playerStats.damage, 400);
  assert.equal(terminal.tagV232.teams.player.members[0].hp, getXenoTrialsFighterV96('combat-synth').hp);
  assert.equal(terminal.tagV232.teams.player.members[1].hp, getXenoTrialsFighterV96('synth-guard').hp);
  const sequence = createXenoTrialsTeamFinisherV238(terminal);
  assert.equal(sequence.phase, 'offered'); assert.equal(sequence.activated, false);
  assert.equal(getXenoTrialsTeamFinisherViewV238(sequence), null);
  assert.equal(JSON.stringify(terminal), before);
  assert.equal(rules.rewardEligible, false); assert.equal(rules.canonExact, false); assert.equal(rules.newPaintedChoreography, false);
});

test('both exact synthetic orders and either local winner use their original identities and body pivots', () => {
  for (const winner of ['player', 'opponent']) for (const reverse of [false, true]) {
    const { match } = nativeWin({ winner, reverse }), before = JSON.stringify(match);
    const ready = getXenoTrialsTeamFinisherReadinessV238(match); assert.equal(ready.ready, true, JSON.stringify(ready));
    let sequence = createXenoTrialsTeamFinisherV238(match);
    sequence = confirmXenoTrialsTeamFinisherV238(sequence, 'opponent');
    sequence = confirmXenoTrialsTeamFinisherV238(sequence, 'player');
    const view = getXenoTrialsTeamFinisherViewV238(sequence), team = match.tagV232.teams[winner];
    assert.deepEqual(view.actors.map(row => row.fighter.id), [team.members[team.activeIndex].id, team.members[1 - team.activeIndex].id]);
    for (const row of view.actors) {
      const actual = team.members.find(member => member.instanceIdV232 === row.fighter.instanceIdV232);
      assert.deepEqual(row.fighter, actual); assert.equal(row.x, actual.x); assert.equal(row.y, actual.y);
      assert.equal(row.moving, false);
    }
    assert.equal(JSON.stringify(match), before);
  }
});

test('three authored hardware stages and both target identities are reached by native HP-normal play', () => {
  for (const stageId of ['containment-deck', 'tantalus-cargo', 'xt198-sevastopol-synthetic-line']) {
    const { match } = nativeWin({ stageId });
    const ready = getXenoTrialsTeamFinisherReadinessV238(match); assert.equal(ready.ready, true, JSON.stringify(ready));
    assert.ok(ready.fixtureId.startsWith(stageId));
  }
  const { match } = nativeWin({ target: 'runner' });
  assert.equal(getXenoTrialsTeamFinisherReadinessV238(match).ready, true);
  assert.equal(match.result.playerStats.damage, 400);
});

test('two separate approvals are required and neither repeated nor duplicate presses can manufacture consent', () => {
  const offered = createXenoTrialsTeamFinisherV238(terminal), original = JSON.stringify(offered);
  assert.equal(confirmXenoTrialsTeamFinisherV238(offered, 'player', { repeat: true }), offered);
  assert.equal(confirmXenoTrialsTeamFinisherV238(offered, 'invented'), offered);
  const one = confirmXenoTrialsTeamFinisherV238(offered, 'player');
  assert.equal(one.phase, 'offered'); assert.equal(one.confirmed.opponent, false);
  assert.equal(confirmXenoTrialsTeamFinisherV238(one, 'player'), one);
  assert.equal(getXenoTrialsTeamFinisherViewV238(one), null);
  const both = confirmXenoTrialsTeamFinisherV238(one, 'opponent');
  assert.equal(both.phase, 'playing'); assert.equal(both.durationMs, 1750);
  assert.deepEqual(both.confirmed, { player: true, opponent: true });
  assert.equal(JSON.stringify(offered), original);
});

test('global offer and second-operator windows expire once without renewing the accepted result', () => {
  const before = JSON.stringify(terminal);
  let value = createXenoTrialsTeamFinisherV238(terminal);
  value = advanceXenoTrialsTeamFinisherV238(value, 3600); assert.equal(value.phase, 'declined'); assert.equal(value.reason, 'offer-timeout');
  assert.equal(confirmXenoTrialsTeamFinisherV238(value, 'opponent'), value);
  value = createXenoTrialsTeamFinisherV238(terminal);
  value = advanceXenoTrialsTeamFinisherV238(value, 700);
  value = confirmXenoTrialsTeamFinisherV238(value, 'player');
  value = advanceXenoTrialsTeamFinisherV238(value, 1499);
  assert.equal(getXenoTrialsTeamFinisherStateV238(value).confirmationRemainingMs, 1);
  assert.equal(confirmXenoTrialsTeamFinisherV238(value, 'player'), value);
  value = advanceXenoTrialsTeamFinisherV238(value, 1); assert.equal(value.phase, 'declined'); assert.equal(value.reason, 'confirmation-timeout');
  assert.equal(confirmXenoTrialsTeamFinisherV238(value, 'opponent'), value);
  value = advanceXenoTrialsTeamFinisherV238(createXenoTrialsTeamFinisherV238(terminal), 3500);
  value = confirmXenoTrialsTeamFinisherV238(value, 'opponent');
  assert.equal(getXenoTrialsTeamFinisherStateV238(value).remainingMs, 100, 'late first approval never extends the offer');
  assert.equal(JSON.stringify(terminal), before);
});

test('pause rejects commands, freezes both clocks and permits the same bounded native presentation on return', () => {
  let value = confirmXenoTrialsTeamFinisherV238(createXenoTrialsTeamFinisherV238(terminal), 'player');
  value = pauseXenoTrialsTeamFinisherV238(value, true);
  assert.equal(confirmXenoTrialsTeamFinisherV238(value, 'opponent'), value);
  assert.equal(advanceXenoTrialsTeamFinisherV238(value, 9000), value); assert.equal(skipXenoTrialsTeamFinisherV238(value), value);
  value = pauseXenoTrialsTeamFinisherV238(value, false); value = confirmXenoTrialsTeamFinisherV238(value, 'opponent');
  value = advanceXenoTrialsTeamFinisherV238(value, 500);
  assert.equal(getXenoTrialsTeamFinisherViewV238(value).contact, true);
  value = pauseXenoTrialsTeamFinisherV238(value, true);
  assert.equal(advanceXenoTrialsTeamFinisherV238(value, 1000), value);
  assert.equal(value.elapsedMs, 500);
  value = pauseXenoTrialsTeamFinisherV238(value, false); value = advanceXenoTrialsTeamFinisherV238(value, 1250);
  assert.equal(value.phase, 'complete'); assert.equal(getXenoTrialsTeamFinisherViewV238(value), null);
});

test('skip declines an offer or ends an activated scene without falsely activating a fallback or a reward', () => {
  const before = JSON.stringify(terminal);
  const declined = skipXenoTrialsTeamFinisherV238(createXenoTrialsTeamFinisherV238(terminal));
  assert.equal(declined.phase, 'declined'); assert.equal(declined.activated, false); assert.equal(declined.skipped, true);
  const ended = skipXenoTrialsTeamFinisherV238(accepted());
  assert.equal(ended.phase, 'complete'); assert.equal(ended.activated, true); assert.equal(ended.skipped, true);
  assert.equal(getXenoTrialsTeamFinisherStateV238(ended).rewardEligible, false);
  assert.equal(JSON.stringify(terminal), before);
});

test('live/round/draw/time/replay/practice/campaign and foreign operators cannot produce a team offer', () => {
  for (const mutate of [m => { m.phase = 'active'; }, m => { m.phase = 'round-over'; }, m => { m.paused = true; },
    m => { m.result.winner = 'draw'; }, m => { m.result.reason = 'time'; }, m => { m.result.completed = false; },
    m => { m.result.durationTicks--; }, m => { m.result.matchId = 'other'; }, m => { m.result.stageId = 'other'; },
    m => { m.result.playerVariant = 'purple'; }, m => { m.result.winner = 'opponent'; },
    m => { m.config.activityV119 = { branch: 'campaign' }; }, m => { m.replayV232 = {}; },
    m => { m.config.replayV232 = {}; }, m => { m.takeoverV237 = {}; }, m => { m.config.practiceV207 = true; },
    m => { m.coopV234 = {}; }, m => { m.config.exhibitionV232.controls = 'cpu'; },
    m => { m.config.exhibitionV232.mode = 'duel'; }]) {
    const match = copy(terminal); mutate(match); const before = JSON.stringify(match);
    assert.equal(createXenoTrialsTeamFinisherV238(match), null);
    assert.equal(JSON.stringify(match), before);
  }
  assert.equal(createXenoTrialsTeamFinisherV238(terminal, { reducedMotion: true }), null);
});

test('a KO partner, living opposing reserve or altered identity never becomes a resurrected participant', () => {
  for (const mutate of [m => { m.tagV232.teams.player.members[1].hp = 0; },
    m => { m.tagV232.teams.opponent.members[0].hp = 1; },
    m => { m.tagV232.teams.player.members[1].variant = 'wrong-edition'; },
    m => { m.tagV232.teams.player.members[1].id = 'warrior'; m.config.exhibitionV232.playerTeam[1].id = 'warrior'; },
    m => { m.tagV232.teams.player.members[1].instanceIdV232 = 'player-0'; },
    m => { m.tagV232.teams.player.members[1].hp = Infinity; },
    m => { m.tagV232.teams.player.transition = { stage: 'out' }; },
    m => { m.fighters[0].hp--; }]) {
    const match = copy(terminal); mutate(match);
    assert.equal(createXenoTrialsTeamFinisherV238(match), null);
  }
});

test('a true unsupported stage, airborne body or missing real fixture falls back without fabricated positioning', () => {
  for (const mutate of [m => { m.config.stageId = m.result.stageId = 'hive-vault'; },
    m => { m.fighters[1].y = m.tagV232.teams.opponent.members[1].y = 20; },
    m => { m.tagV232.teams.player.members[1].x = m.fighters[0].x; },
    m => { m.fighters[1].x = m.tagV232.teams.opponent.members[1].x = 1000; },
    m => { m.fighters[0].guard = m.tagV232.teams.player.members[0].guard = true; },
    m => { m.tagV232.teams.player.members[1].facing = -1; },
    m => { m.tagV232.teams.player.members[1].attack = { kind: 'heavy' }; }]) {
    const match = copy(terminal); mutate(match); const before = JSON.stringify(match);
    assert.equal(createXenoTrialsTeamFinisherV238(match), null); assert.equal(JSON.stringify(match), before);
  }
});

test('drawing uses both detached true body origins and the admitted hardware, with no new canonical pose claim', () => {
  const before = JSON.stringify(terminal); let sequence = advanceXenoTrialsTeamFinisherV238(accepted(), 600);
  const state = getXenoTrialsTeamFinisherStateV238(sequence), view = getXenoTrialsTeamFinisherViewV238(sequence);
  assert.equal(state.participantMotion, 'stationary-native-terminal-pivots');
  assert.equal(view.neutralView.lock.fixture, getXenoTrialsIsolationFixturesV211('containment-deck')[1]);
  const lines = [], context = { globalAlpha: 1, save() {}, restore() {}, beginPath() {}, moveTo(x,y) { lines.push(['from',x,y]); },
    lineTo(x,y) { lines.push(['to',x,y]); }, stroke() {} };
  const receipt = drawXenoTrialsTeamFinisherLinksV238(context, view);
  assert.deepEqual(receipt.participantInstanceIds, ['player-0', 'player-1']); assert.equal(lines.length, 4);
  view.actors.forEach((actor,index) => {
    const body = getXenoTrialsBodyBoundsV105(actor.fighter);
    assert.deepEqual(lines[index*2], ['from',body.center,450-body.top*.78]);
    actor.fighter.hp = 0;
  });
  state.confirmed.player = false;
  assert.equal(getXenoTrialsTeamFinisherStateV238(sequence).confirmed.player, true);
  assert.ok(getXenoTrialsTeamFinisherViewV238(sequence).actors.every(actor => actor.fighter.hp > 0));
  assert.equal(drawXenoTrialsTeamFinisherLinksV238(context, view, { reducedMotion: true }), null);
  assert.equal(JSON.stringify(terminal), before);
});

test('terminal clock operations are rate independent, bounded and independent from native replay bytes', () => {
  const { match, replay } = nativeWin({ record: true }), digest = hashXenoTrialsReplayStateV232(match), replayBefore = JSON.stringify(replay);
  const player = createXenoTrialsReplayPlayerV232(replay); assert.ok(player); assert.equal(player.seek(replay.operations), true);
  assert.equal(player.getDigest(), digest);
  for (const rate of [30,60,120]) {
    let sequence = createXenoTrialsTeamFinisherV238(match);
    sequence = confirmXenoTrialsTeamFinisherV238(sequence, 'player'); sequence = confirmXenoTrialsTeamFinisherV238(sequence, 'opponent');
    for (let i=0;i<rate*2;i++) sequence = advanceXenoTrialsTeamFinisherV238(sequence, 1000/rate);
    assert.equal(sequence.phase, 'complete'); assert.equal(sequence.elapsedMs, rules.durationMs);
    assert.equal(hashXenoTrialsReplayStateV232(match), digest); assert.equal(JSON.stringify(replay), replayBefore);
  }
  for (const value of [0,-1,NaN,Infinity]) { const sequence = accepted(); assert.equal(advanceXenoTrialsTeamFinisherV238(sequence,value),sequence); }
});
