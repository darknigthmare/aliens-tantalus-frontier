import { createXenoTrialsFinisherV207, activateXenoTrialsFinisherV207, advanceXenoTrialsFinisherV207, getXenoTrialsFinisherViewV207 } from '../src/xeno-trials-finishers-v207.js';
import { getXenoTrialsIsolationFixturesV211, drawXenoTrialsNeutralFinisherV211 } from '../src/xeno-trials-finishers-v211.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96,
  releaseXenoTrialsControlsV150, getXenoTrialsSnapshotV96, nextXenoTrialsRoundV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyBoundsV105, getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { XENO_TRIALS_STAGE_LINKS_V239 as RULES, getXenoTrialsStageLinksViewV239,
  getXenoTrialsCurrentStageV239, canXenoTrialsStageLinksConfigV239,
  getXenoTrialsStageLinkSilhouetteV239 } from '../src/xeno-trials-stage-links-v239.js';
import { createXenoTrialsReplayRecorderV232, createXenoTrialsReplayPlayerV232,
  hashXenoTrialsReplayStateV232 } from '../src/xeno-trials-replay-v232.js';

const DT = 1 / 120;
const copy = value => JSON.parse(JSON.stringify(value));
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const config = extra => ({ playerId: 'warrior', opponentId: 'runner', seed: 239, stageId: 'containment-deck',
  introSeconds: 0, roundSeconds: 180, roundsToWin: 2, holdRoundTransition: true,
  exhibitionV232: { mode: 'duel', controls: 'local', stageLinksV239: true }, ...extra });

// Every successful passage starts at the ordinary native spawns. Bodies walk
// into the actual bay via left/right controls; no position, HP, gauge, native
// result or transition callback is injected. Malformed detached objects below
// are rejection fixtures only, never stepped as a successful journey.
function fixture(extra = {}, record = false) {
  const match = createXenoTrialsMatchV96(config(extra));
  const recorder = record ? createXenoTrialsReplayRecorderV232(match) : null;
  if (record) assert.ok(recorder);
  const step = (a = {}, b = {}, dt = DT) => {
    if (recorder) assert.equal(recorder.beforeStep(match, dt, a, b), true);
    stepXenoTrialsMatchV96(match, dt, a, b);
    if (recorder) assert.equal(recorder.afterStep(match), true);
  };
  const advance = (n, a = {}, b = {}) => { for (let i = 0; i < n; i++) step(a, b); };
  const walk = (slot, center) => {
    let budget = 2400;
    while (Math.abs(getXenoTrialsBodyBoundsV105(match.fighters[slot]).center - center) > 3) {
      assert.ok(budget-- > 0, 'native walk must reach its physical destination');
      const direction = getXenoTrialsBodyBoundsV105(match.fighters[slot]).center < center ? { right: true } : { left: true };
      step(slot ? {} : direction, slot ? direction : {});
      assert.equal(match.phase, 'active');
    }
    step();
  };
  const approach = () => {
    while (match.phase === 'intro') step();
    if (getXenoTrialsCurrentStageV239(match) === 'containment-deck') { walk(1, 1465); walk(0, 1370); }
    else { walk(0, -430); walk(1, -335); }
    assert.equal(getXenoTrialsStageLinksViewV239(match).ready, true);
  };
  const pass = () => { step({ interact: true }, { interact: true }); assert.ok(match.stageLinksV239.transit); advance(RULES.transitTicks); };
  return { match, recorder, step, advance, walk, approach, pass };
}
function possessions(match) {
  return match.fighters.map(({ id, variant, y, vy, facing, hp, stamina, superMeterV148, stats }) =>
    ({ id, variant, y, vy, facing, hp, stamina, superMeterV148, stats: copy(stats) }));
}

test('two legacy duel traces remain byte-identical to the pre-edit V238 engine', () => {
  // Original engine read from d4fbb4c74767aa7b7b4b7f49f66ca21e1acfc2e8; all
  // dependencies resolve to the same admitted native modules, no link option.
  for (const [stageId, expected] of [['containment-deck', '2fa5c47a47bb35bf5fd207abbf9456f67cf54b1bffad8895e8fe9de85da8675a'],
    ['tantalus-cargo', '503b32b5dc3ad448a12d593d0f4f4673593faa64b5f98cbe5c5d82a7c19b63b3']]) {
    const match = createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'runner', seed: 239, stageId,
      introSeconds: 0, roundSeconds: 180, exhibitionV232: { mode: 'duel', controls: 'local' } });
    for (let i = 0; i < 480; i++) stepXenoTrialsMatchV96(match, DT,
      i < 60 ? { right: true } : i === 70 ? { heavy: true } : i === 250 ? { jump: true, light: true } : {},
      i < 60 ? { left: true } : i === 70 ? { heavy: true } : {});
    assert.equal(hash(match), expected);
  }
});

test('only an explicit true original-sector local duel admits the passage', () => {
  assert.equal(canXenoTrialsStageLinksConfigV239(fixture().match.config), true);
  for (const value of [false, null, 'true', 1, {}]) {
    const supplied = config(); supplied.exhibitionV232.stageLinksV239 = value;
    assert.equal(createXenoTrialsMatchV96(supplied).stageLinksV239, undefined);
  }
  for (const extra of [{ stageId: 'reactor-ring' }, { stageId: 'bogus' }, { stageId: undefined },
    { exhibitionV232: { mode: 'duel', controls: 'cpu', stageLinksV239: true } },
    { exhibitionV232: { mode: 'duel', controls: 'local', stageLinksV239: true, assists: true } },
    { exhibitionV232: { mode: 'duel', controls: 'local', stageLinksV239: true, clashV233: { mode: 'timing' } } },
    { activityV119: { branch: 'on-demand', id: 'custom' } }, { practiceV232: true }, { coopV234: {} }]) {
    assert.equal(createXenoTrialsMatchV96(config(extra)).stageLinksV239, undefined);
  }
  assert.equal(RULES.canonExact, false);
});

test('remote interaction and a single nearby body cannot remotely move either actor', () => {
  const f = fixture();
  f.step({ interact: true }, { interact: true }); assert.equal(f.match.stageLinksV239.transit, null);
  f.step(); f.walk(1, 1465);
  f.step({ interact: true }, { interact: true });
  assert.equal(f.match.stageLinksV239.transit, null);
  assert.equal(getXenoTrialsStageLinksViewV239(f.match).reason, 'proximity');
  assert.equal(f.match.stageLinksV239.passes, 0);
});

test('tails outside the aperture are refused even when both smaller pushboxes fit', () => {
  const f = fixture(); f.walk(1, 1530); f.walk(0, 1270);
  const portal = getXenoTrialsStageLinksViewV239(f.match).portal;
  assert.ok(f.match.fighters.every(actor => {
    const body = getXenoTrialsBodyBoundsV105(actor);
    return body.left >= portal.bounds.left && body.right <= portal.bounds.right;
  }));
  assert.ok(f.match.fighters.some(actor => {
    const silhouette = getXenoTrialsStageLinkSilhouetteV239(actor);
    return silhouette.left < portal.bounds.left || silhouette.right > portal.bounds.right;
  }));
  f.step({ interact: true }, { interact: true });
  assert.equal(f.match.stageLinksV239.transit, null);
  assert.equal(getXenoTrialsStageLinksViewV239(f.match).reason, 'proximity');
});

test('two genuine native walks, two fresh approvals and the finite corridor reach the reciprocal sector', () => {
  const f = fixture(); f.approach();
  const view = getXenoTrialsStageLinksViewV239(f.match), portal = view.portal;
  assert.deepEqual(view.silhouettes.map(({ side, id, ...bounds }) => bounds),
    f.match.fighters.map(getXenoTrialsStageLinkSilhouetteV239));
  for (const actor of f.match.fighters) {
    const silhouette = getXenoTrialsStageLinkSilhouetteV239(actor);
    assert.ok(silhouette.left >= portal.bounds.left && silhouette.right <= portal.bounds.right);
    assert.ok(silhouette.top <= portal.bounds.top);
  }
  const before = f.match.fighters.map(actor => actor.x), held = possessions(f.match), remaining = f.match.timeRemaining;
  f.step({ interact: true }); assert.deepEqual(f.match.stageLinksV239.approvals, { player: f.match.tick, opponent: null });
  f.advance(30); f.step({}, { interact: true }); assert.ok(f.match.stageLinksV239.transit);
  const frozen = possessions(f.match), clock = f.match.timeRemaining;
  f.advance(RULES.transitTicks - 1);
  assert.equal(getXenoTrialsCurrentStageV239(f.match), 'containment-deck');
  assert.deepEqual(f.match.fighters.map(actor => actor.x), before);
  f.step();
  assert.equal(getXenoTrialsCurrentStageV239(f.match), 'tantalus-cargo');
  assert.deepEqual(f.match.fighters.map(actor => actor.x), before.map(x => x - 1800));
  assert.deepEqual(possessions(f.match), frozen);
  assert.equal(f.match.timeRemaining, clock); assert.ok(remaining > clock);
  assert.deepEqual(held.map(x => x.hp), possessions(f.match).map(x => x.hp));
  assert.equal(f.match.config.stageId, 'containment-deck');
  assert.equal(f.match.events.filter(event => event.type === 'stage-link-arrive-v239').length, 1);
  assert.equal(f.match.stageLinksV239.passes, 1);
});

test('the reciprocal door returns the same bodies and spacing without resetting combat', () => {
  const f = fixture(); f.approach();
  const pivots = f.match.fighters.map(actor => actor.x), resources = possessions(f.match);
  f.pass(); f.advance(RULES.cooldownTicks + 1); f.pass();
  assert.equal(getXenoTrialsCurrentStageV239(f.match), 'containment-deck');
  assert.deepEqual(f.match.fighters.map(actor => actor.x), pivots);
  assert.equal(f.match.stageLinksV239.passes, 2);
  assert.deepEqual(possessions(f.match), resources);
});

test('starting in cargo admits the physical reverse journey from its ordinary spawns', () => {
  const f = fixture({ stageId: 'tantalus-cargo' }); f.approach();
  const before = f.match.fighters.map(actor => actor.x); f.pass();
  assert.equal(getXenoTrialsCurrentStageV239(f.match), 'containment-deck');
  assert.deepEqual(f.match.fighters.map(actor => actor.x), before.map(x => x + 1800));
  assert.equal(f.match.config.stageId, 'tantalus-cargo');
});

test('an expired operator approval cannot be reused by the other operator', () => {
  const f = fixture(); f.approach(); f.step({ interact: true }); f.advance(RULES.consentTicks + 1);
  f.step({}, { interact: true }); assert.equal(f.match.stageLinksV239.transit, null);
  assert.equal(f.match.stageLinksV239.approvals.player, null);
  f.step({ interact: true }); assert.ok(f.match.stageLinksV239.transit);
});

test('interaction held before reaching the bay does not become a fresh local consent there', () => {
  const f = fixture(); f.step({ interact: true }, { interact: true });
  let budget = 2400;
  while (getXenoTrialsBodyBoundsV105(f.match.fighters[1]).center < 1465 - 3) {
    assert.ok(budget-- > 0); f.step({ interact: true }, { interact: true, right: true });
  }
  while (getXenoTrialsBodyBoundsV105(f.match.fighters[0]).center < 1370 - 3) {
    assert.ok(budget-- > 0); f.step({ interact: true, right: true }, { interact: true });
  }
  f.advance(20, { interact: true }, { interact: true });
  assert.equal(f.match.stageLinksV239.transit, null);
  f.step(); f.pass(); assert.equal(f.match.stageLinksV239.passes, 1);
});

test('a held return request cannot bypass the finite cooldown or physical neutral', () => {
  const f = fixture(); f.approach(); f.step({ interact: true }, { interact: true });
  f.advance(RULES.transitTicks + RULES.cooldownTicks + 5, { interact: true }, { interact: true });
  assert.equal(f.match.stageLinksV239.passes, 1); assert.equal(f.match.stageLinksV239.transit, null);
  f.step(); f.pass(); assert.equal(f.match.stageLinksV239.passes, 2);
});

test('jumping, a new strike or a new guard cannot share a tick with doorway admission', () => {
  for (const action of ['jump', 'light', 'heavy', 'guard', 'parry', 'evade']) {
    const f = fixture(); f.approach();
    f.step({ interact: true, [action]: true }, { interact: true });
    assert.equal(f.match.stageLinksV239.transit, null, action);
    assert.equal(f.match.stageLinksV239.passes, 0, action);
    f.advance(180); assert.equal(f.match.stageLinksV239.transit, null, action);
  }
});

test('leaving the shared physical bay withdraws the first operator approval', () => {
  const f = fixture(); f.approach(); f.step({ interact: true }); f.walk(1, 1750);
  assert.equal(f.match.stageLinksV239.approvals.player, null);
  f.walk(1, 1465); f.step({}, { interact: true }); assert.equal(f.match.stageLinksV239.transit, null);
  f.step({ interact: true }); assert.ok(f.match.stageLinksV239.transit);
});

test('an unfinished absolute parry cooldown cannot be accelerated by entering the finite corridor', () => {
  const f = fixture(); f.approach(); f.step({ parry: true }); f.advance(9);
  assert.ok(f.match.fighters[0].parryV208.readyTick > f.match.tick);
  f.step({ interact: true }, { interact: true });
  assert.equal(f.match.stageLinksV239.transit, null);
  assert.equal(getXenoTrialsStageLinksViewV239(f.match).reason, 'action');
  f.advance(36); f.pass();
  assert.equal(f.match.stageLinksV239.passes, 1);
});

test('pause freezes a pending transit exactly and requires neutral before a subsequent return', () => {
  const f = fixture(); f.approach(); f.step({ interact: true }, { interact: true }); f.advance(7);
  setXenoTrialsPausedV96(f.match, true);
  const frozen = JSON.stringify(f.match); f.advance(200, { heavy: true, interact: true }, { interact: true });
  assert.equal(JSON.stringify(f.match), frozen);
  setXenoTrialsPausedV96(f.match, false); f.advance(RULES.transitTicks - 7);
  assert.equal(f.match.stageLinksV239.passes, 1);
  f.advance(RULES.cooldownTicks + 5, { interact: true }, { interact: true });
  assert.equal(f.match.stageLinksV239.passes, 1);
  releaseXenoTrialsControlsV150(f.match, 'player'); releaseXenoTrialsControlsV150(f.match, 'opponent');
  f.pass(); assert.equal(f.match.stageLinksV239.passes, 2);
});

test('pause cancels half-consent and held pause-screen interactions cannot complete it', () => {
  const f = fixture(); f.approach(); f.step({ interact: true }); setXenoTrialsPausedV96(f.match, true);
  assert.deepEqual(f.match.stageLinksV239.approvals, { player: null, opponent: null });
  setXenoTrialsPausedV96(f.match, false); f.advance(20, { interact: true }, { interact: true });
  assert.equal(f.match.stageLinksV239.transit, null);
  f.step(); f.pass(); assert.equal(f.match.stageLinksV239.passes, 1);
});

test('attacks attempted during the corridor remain blocked after arrival until their actual release', () => {
  const f = fixture(); f.approach(); f.step({ interact: true }, { interact: true });
  f.advance(RULES.transitTicks + 20, { heavy: true }, { heavy: true });
  assert.ok(f.match.fighters.every(actor => !actor.attack));
  assert.equal(f.match.events.filter(event => event.type === 'attack').length, 0);
  f.step(); f.step({ heavy: true });
  assert.equal(f.match.fighters[0].attack?.kind, 'heavy');
});

test('CPU fallback and detached malformed scopes never admit a local passage', () => {
  const f = fixture(); f.approach();
  stepXenoTrialsMatchV96(f.match, DT, { interact: true }, null);
  assert.equal(f.match.stageLinksV239.transit, null);
  assert.equal(getXenoTrialsStageLinksViewV239(f.match).reason, 'local');
  for (const extra of [{ activityV119: { branch: 'campaign', id: 'not-free' } }, { hordeV180: {} },
    { coopV234: {} }, { operationV188: {} }, { exhibitionV232: { mode: 'tag', controls: 'local', stageLinksV239: true } }]) {
    assert.equal(canXenoTrialsStageLinksConfigV239({ ...copy(f.match.config), ...extra }), false);
  }
});

test('snapshot JSON resumes the actual in-flight native passage with no duplicate arrival or gains', () => {
  const f = fixture(); f.approach(); f.step({ interact: true }, { interact: true }); f.advance(11);
  const restored = getXenoTrialsSnapshotV96(f.match);
  assert.notEqual(restored, f.match);
  for (let tick = 0; tick < 50; tick++) { f.step(); stepXenoTrialsMatchV96(restored, DT, {}, {}); }
  assert.deepEqual(restored, f.match);
  assert.equal(restored.stageLinksV239.passes, 1);
  assert.equal(restored.events.filter(event => event.type === 'stage-link-arrive-v239').length, 1);
});

test('equal 30/60/120 Hz native commands finish the same tick-owned passage', () => {
  const f = fixture(); f.approach();
  const start = getXenoTrialsSnapshotV96(f.match), end = [];
  for (const dt of [1 / 30, 1 / 60, 1 / 120]) {
    const match = copy(start);
    stepXenoTrialsMatchV96(match, DT, { interact: true }, { interact: true });
    for (let tick = 0; tick < 120; tick += Math.round(dt / DT)) stepXenoTrialsMatchV96(match, dt, {}, {});
    end.push(hashXenoTrialsReplayStateV232(match));
  }
  assert.equal(new Set(end).size, 1);
});

test('native damage and a full combat verdict remain authoritative across the sector journey', () => {
  const f = fixture({ roundsToWin: 1 });
  let budget = 400;
  while (getXenoTrialsBodyGapV105(...f.match.fighters) > 16) { assert.ok(budget-- > 0); f.step({ right: true }, { left: true }); }
  f.step({ light: true }); f.advance(90);
  assert.ok(f.match.fighters[1].stats.damage === 0 && f.match.fighters[0].stats.damage > 0);
  f.approach(); const earned = possessions(f.match); f.pass();
  assert.deepEqual(possessions(f.match), earned);
  budget = 400;
  while (getXenoTrialsBodyGapV105(...f.match.fighters) > 15) { assert.ok(budget-- > 0); f.step({ right: true }, { left: true }); }
  for (let strike = 0; strike < 100 && f.match.phase === 'active'; strike++) {
    budget = 400;
    while (getXenoTrialsBodyGapV105(...f.match.fighters) > 15 && f.match.phase === 'active') {
      assert.ok(budget-- > 0); f.step({ right: true }, { left: true });
    }
    f.step(); f.step({ heavy: true }); f.advance(110);
  }
  assert.equal(f.match.phase, 'match-over'); assert.equal(f.match.result.winner, 'player');
  assert.equal(f.match.result.stageId, 'containment-deck');
  assert.equal(getXenoTrialsCurrentStageV239(f.match), 'tantalus-cargo');
  assert.equal(f.match.events.filter(event => event.type === 'match-end').length, 1);
});

test('a new native round restores the selected sector and original spawn convention', () => {
  const f = fixture({ roundSeconds: 15 }); f.approach(); f.pass();
  let budget = 2000;
  while (f.match.phase === 'active') { assert.ok(budget-- > 0); f.step(); }
  assert.equal(f.match.phase, 'round-over'); assert.equal(nextXenoTrialsRoundV96(f.match), true);
  assert.equal(getXenoTrialsCurrentStageV239(f.match), 'containment-deck');
  assert.equal(f.match.stageLinksV239.passes, 1); assert.equal(f.match.stageLinksV239.transit, null);
  assert.deepEqual(f.match.fighters.map(actor => actor.x), [310, 690]);
});

test('strict replay records and reloads the genuinely walked round trip without a sector injection', () => {
  const f = fixture({}, true); f.approach(); f.pass(); f.advance(RULES.cooldownTicks + 1); f.pass();
  const replay = f.recorder.finish(), player = createXenoTrialsReplayPlayerV232(replay);
  assert.ok(player, 'strict serialized config must admit only the same opt-in original-sector duel');
  assert.equal(player.seek(replay.operations), true);
  assert.equal(player.getView().issue, null);
  assert.equal(player.getView().verified, true);
  assert.equal(player.getDigest(), hashXenoTrialsReplayStateV232(f.match));
  assert.equal(player.getState().stageLinksV239.passes, 2);
});

// V239 composition: fixture selection follows the physically reached sector;
// verdict provenance remains the immutable original match stage.
for (const origin of ['containment-deck', 'tantalus-cargo']) {
  test(`native passage ${origin} reaches, defeats and activates the destination fixture without changing the verdict`, () => {
    // Normal one-HP initial rule only; no later position, HP, gauge or result
    // injection. Every walk, passage and KO comes from the public engine.
    const f = fixture({ stageId: origin, roundsToWin: 1, rulesV119: { initialHp: 1, noSpecial: true } });
    f.approach(); f.pass();
    const destination = getXenoTrialsCurrentStageV239(f.match);
    const destinationFixtures = getXenoTrialsIsolationFixturesV211(destination);
    const anchor = destinationFixtures[0].x;
    if (f.match.fighters[1].x > anchor) { f.walk(0, anchor - 260); f.walk(1, anchor - 20); }
    else f.walk(1, anchor - 20);
    let budget = 2400;
    while (getXenoTrialsBodyGapV105(f.match.fighters[0], f.match.fighters[1], 1) > 6) {
      assert.ok(budget-- > 0); f.step({ right: true });
    }
    while (f.match.phase === 'active') { assert.ok(budget-- > 0); f.step({ light: f.match.tick % 3 === 0 }); }
    assert.equal(f.match.phase, 'match-over'); assert.equal(f.match.result.winner, 'player');
    assert.equal(f.match.config.stageId, origin); assert.equal(f.match.result.stageId, origin);
    const before = JSON.stringify(f.match);
    const offer = createXenoTrialsFinisherV207(f.match, new Map(), false, true);
    const candidate = [offer, ...offer.alternatives].find(value => value.lock.fixture);
    assert.ok(candidate); assert.ok(destinationFixtures.includes(candidate.lock.fixture));
    assert.ok(candidate.lock.fixture.id.startsWith(destination));
    const activated = activateXenoTrialsFinisherV207(offer, candidate.id);
    const held = advanceXenoTrialsFinisherV207(activated, activated.timing.approachMs + 1);
    // Canvas command fixture validates draw coordinates, not browser pixels.
    const ctx = new Proxy({ globalAlpha: 1 }, { get: (target, key) => key in target ? target[key] : () => {},
      set: (target, key, value) => (target[key] = value, true) });
    const effect = drawXenoTrialsNeutralFinisherV211(ctx, destination, getXenoTrialsFinisherViewV207(held), false);
    assert.equal(effect.fixtureId, candidate.lock.fixture.id); assert.equal(effect.contact, true);
    assert.equal(effect.left, candidate.lock.fixture.left); assert.equal(effect.right, candidate.lock.fixture.right);
    assert.equal(JSON.stringify(f.match), before);
  });
}

// Detached terminal projections below test admission/identity only. They are
// explicitly not player journeys or earned combat receipts.
function terminalFinisherProjectionV239(origin, destination, x, targetId = 'defender') {
  const match = createXenoTrialsMatchV96(config({ stageId: origin, opponentId: targetId, roundsToWin: 1 }));
  match.phase = 'match-over'; match.fighters[0].x = x - 190; match.fighters[0].facing = 1;
  match.fighters[1].x = x; match.fighters[1].hp = 0;
  match.stageLinksV239.currentStageId = destination; match.stageLinksV239.passes = 1;
  match.result = { completed: true, winner: 'player', reason: 'ko', stageId: origin,
    matchId: match.config.matchId, durationTicks: match.tick,
    playerId: match.fighters[0].id, opponentId: match.fighters[1].id };
  return match;
}

test('detached destination cross-scan projections use the exact visible fixture objects in both directions', () => {
  const ctx = new Proxy({ globalAlpha: 1 }, { get: (target, key) => key in target ? target[key] : () => {},
    set: (target, key, value) => (target[key] = value, true) });
  for (const [origin, destination] of [['containment-deck', 'tantalus-cargo'], ['tantalus-cargo', 'containment-deck']]) {
    let found = false;
    for (let x = 450; x < 650 && !found; x++) {
      const match = terminalFinisherProjectionV239(origin, destination, x);
      const before = JSON.stringify(match);
      const offer = createXenoTrialsFinisherV207(match, new Map(), false, true);
      const crossScan = [offer, ...offer.alternatives].find(value => value.lock.crossScanV222);
      if (!crossScan) continue;
      const visible = getXenoTrialsIsolationFixturesV211(destination);
      assert.ok(crossScan.lock.crossScanV222.fixtures.every(value => visible.includes(value)));
      const playing = activateXenoTrialsFinisherV207(offer, crossScan.id);
      const held = advanceXenoTrialsFinisherV207(playing, playing.timing.approachMs + 1);
      const drawn = drawXenoTrialsNeutralFinisherV211(ctx, destination, getXenoTrialsFinisherViewV207(held), false);
      assert.ok(drawn); assert.deepEqual(drawn.crossScanV222.fixtureIds, visible.map(value => value.id));
      assert.equal(JSON.stringify(match), before); found = true;
    }
    assert.equal(found, true);
  }
});

test('detached isolation projections select and draw the exact destination fixture in both directions', () => {
  const ctx = new Proxy({ globalAlpha: 1 }, { get: (target, key) => key in target ? target[key] : () => {},
    set: (target, key, value) => (target[key] = value, true) });
  for (const [origin, destination] of [['containment-deck', 'tantalus-cargo'], ['tantalus-cargo', 'containment-deck']]) {
    const match = terminalFinisherProjectionV239(origin, destination, 400, 'runner');
    const before = JSON.stringify(match);
    const offer = createXenoTrialsFinisherV207(match, new Map(), false, true);
    const candidate = [offer, ...offer.alternatives].find(value => value.lock.fixture);
    assert.ok(candidate); assert.ok(getXenoTrialsIsolationFixturesV211(destination).includes(candidate.lock.fixture));
    const active = activateXenoTrialsFinisherV207(offer, candidate.id);
    const held = advanceXenoTrialsFinisherV207(active, active.timing.approachMs + 1);
    const drawn = drawXenoTrialsNeutralFinisherV211(ctx, destination, getXenoTrialsFinisherViewV207(held), false);
    assert.ok(drawn); assert.equal(drawn.fixtureId, candidate.lock.fixture.id);
    assert.equal(drawn.left, candidate.lock.fixture.left); assert.equal(drawn.right, candidate.lock.fixture.right);
    assert.equal(JSON.stringify(match), before);
  }
});

test('detached destination fixture admission preserves the original verdict-stage guard', () => {
  const match = terminalFinisherProjectionV239('containment-deck', 'tantalus-cargo', 400, 'runner');
  const valid = createXenoTrialsFinisherV207(match, new Map(), false, true);
  assert.ok(valid.alternatives.some(candidate => candidate.lock.fixture?.id.startsWith('tantalus-cargo')));
  // Negative tampering fixture only: borrowing the destination as provenance
  // must not authorize any stage fixture or neutral verdict control.
  match.result.stageId = 'tantalus-cargo';
  assert.equal(createXenoTrialsFinisherV207(match, new Map(), false, true), null);
});
