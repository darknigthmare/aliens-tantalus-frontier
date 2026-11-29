import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  releaseXenoTrialsControlsV150 as release, setXenoTrialsPausedV96 as pause,
  getXenoTrialsSnapshotV96 as snapshot } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V235 as protocols, getXenoTrialsCoopViewV235 as view } from '../src/xeno-trials-coop-v235.js';
import { getXenoTrialsCoopActorsV234 as actors } from '../src/xeno-trials-coop-v234.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { buildXenoTrialsCoopConfigV235 as configFor } from '../src/xeno-trials-coop-ui-v235.js';
import { createXenoTrialsReplayRecorderV232 as recorderFor, createXenoTrialsReplayPlayerV232 as playerFor,
  verifyXenoTrialsReplayV232 as verify, normalizeXenoTrialsReplayV232 as normalize,
  hashXenoTrialsReplayStateV232 as hash } from '../src/xeno-trials-replay-v232.js';
import { createXenoTrialsProgressV96 as profileFor, beginXenoTrialsV96 as begin,
  checkpointXenoTrialsV186, checkpointXenoTrialsDuelV197, settleXenoTrialsV96 as settle } from '../src/xeno-trials-progress-v96.js';

const selection = id => ({ player: 'warrior::', partner: 'runner::', protocolId: id, seed: 235 });
const advance = (match, recorder, p1, p2) => {
  assert.equal(recorder.beforeStep(match, 1 / 120, p1, p2), true);
  step(match, 1 / 120, p1, p2); assert.equal(recorder.afterStep(match), true);
};

test('all eighty owned cooperative configurations retain their canonical protocol clocks in native archives', () => {
  const profile = profileFor(), before = JSON.stringify(profile);
  for (const protocol of protocols) {
    const match = create(configFor(selection(protocol.id), profile)), recorder = recorderFor(match); assert.ok(recorder);
    assert.equal(match.config.roundSeconds, protocol.roundSeconds);
    for (let tick = 0; tick < 12; tick++) advance(match, recorder, { right: tick < 4 }, { left: tick < 6 });
    const record = recorder.finish(match); assert.ok(record, protocol.id);
    assert.equal(record.config.roundSeconds, protocol.roundSeconds); assert.equal(record.config.coopV234.protocolId, protocol.id);
    assert.equal(verify(record).valid, true, protocol.id);
    const player = playerFor(record); assert.equal(player.seek(record.operations), true); assert.equal(player.getDigest(), hash(match));
    assert.equal(player.getState().replayV232.rewardEligible, false);
  }
  assert.equal(JSON.stringify(profile), before);
  assert.equal(Math.max(...protocols.map(entry => entry.roundSeconds)), 600);
});

test('a full cooperative finale records both legal streams, boss telegraphs, shared result and pause/rearm without state injection', () => {
  // Declared ownership fixture only: two operators own the already registered
  // Queen. No HP, resource, position, wave, CPU, clock, hit or result is injected.
  const profile = profileFor(); profile.unlocked.push('queen');
  const config = configFor({ ...selection('xth186-incoming-1'), player: 'queen::', partner: 'queen::' }, profile);
  const match = create(config), recorder = recorderFor(match); assert.ok(recorder);
  let interrupted = false;
  for (let tick = 0; tick < 120 * 400 && !match.result; tick++) {
    if (!interrupted && view(match).bossFinaleV186.phase === 'active') {
      interrupted = true; assert.equal(pause(match, true), true); assert.equal(recorder.recordPause(match, true), true);
      for (const side of ['player', 'opponent']) {
        assert.equal(release(match, side, {}), true); assert.equal(recorder.recordRelease(match, side, {}), true);
      }
      assert.equal(pause(match, false), true); assert.equal(recorder.recordPause(match, false), true);
    }
    const { player, partner, enemies } = actors(match);
    const orders = [player, partner].map((actor, index) => {
      const target = [...enemies].sort((a, b) => Math.abs(a.x - actor.x) - Math.abs(b.x - actor.x))[0];
      const move = target && gap(actor, target) > 8;
      return { left: Boolean(move && target.x < actor.x), right: Boolean(move && target.x > actor.x),
        heavy: tick % 150 === index * 50, light: tick % 150 === 90 + index * 20,
        special: tick % 960 === index * 180, super: tick % 1440 === index * 180 };
    });
    advance(match, recorder, ...orders);
  }
  assert.equal(interrupted, true); assert.equal(match.result?.winner, 'player');
  assert.equal(match.result.hordeV180.bossFinaleV186.defeated, true);
  assert.ok(match.events.some(event => event.type === 'horde-boss-telegraph-v186'));
  const record = recorder.finish(match); assert.ok(record); assert.equal(record.complete, true);
  assert.equal(verify(record).valid, true);
  const player = playerFor(record);
  assert.equal(player.seek(record.operations), true); assert.equal(player.getDigest(), hash(match));
  assert.equal(player.getVerdict().rewardEligible, false); assert.equal(player.getVerdict().hordeV180.bossFinaleV186.defeated, true);
  assert.equal(player.seek(0), true); assert.equal(player.getState().hordeV180.wave, 1);
  assert.equal(player.seek(record.operations), true); assert.equal(player.getDigest(), hash(match));
});

test('forged long clocks and mixed mode/boss identifiers are rejected rather than widening ordinary duels', () => {
  const match = create(configFor(selection('xth186-incoming-5'), profileFor())), recorder = recorderFor(match);
  advance(match, recorder, {}, {}); const record = recorder.finish(match); assert.ok(record);
  assert.equal(record.config.roundSeconds, 600); assert.ok(normalize(record));
  for (const mutate of [r => { r.config.roundSeconds = 601; }, r => { r.config.coopV234.protocolId = 'xth186-incoming-1'; },
    r => { r.config.hordeV180.protocolId = 'xth180-incoming-5'; }, r => { r.config.exhibitionV232 = {}; },
    r => { r.config.coopV234.partnerVariant = 'invented'; }, r => { delete r.config.coopV234; }]) {
    const forged = structuredClone(record); mutate(forged); assert.equal(normalize(forged), null);
  }
  const ordinary = create({ introSeconds: 0 }), duelRecorder = recorderFor(ordinary); assert.ok(duelRecorder);
  advance(ordinary, duelRecorder, {}, null); const duel = duelRecorder.finish(ordinary);
  duel.config.roundSeconds = 600; assert.equal(normalize(duel), null);
});

test('a cooperative finale never opens or replaces a campaign evaluation or persistent checkpoint', () => {
  const profile = profileFor(), config = configFor(selection('xth186-incoming-1'), profile);
  assert.equal(begin(profile, config).applied, false);
  const ticket = begin(profile, { playerId: 'warrior', opponentId: 'runner' }); assert.equal(ticket.applied, true);
  const match = create({ ...config, matchId: ticket.config.matchId, seed: ticket.config.seed }); step(match, 1 / 120, {}, {});
  assert.equal(checkpointXenoTrialsV186(ticket.state, snapshot(match)).applied, false);
  assert.equal(checkpointXenoTrialsDuelV197(ticket.state, snapshot(match)).applied, false);
  assert.equal(settle(ticket.state, { ...ticket.config, completed: true, coopV234: config.coopV234 }).applied, false);
  assert.ok(ticket.state.pending); assert.equal(profile.pending, null);
});
