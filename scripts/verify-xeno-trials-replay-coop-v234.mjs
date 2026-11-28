import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, releaseXenoTrialsControlsV150,
  setXenoTrialsPausedV96, getXenoTrialsSnapshotV96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V234 } from '../src/xeno-trials-coop-v234.js';
import { createXenoTrialsReplayRecorderV232, createXenoTrialsReplayPlayerV232,
  verifyXenoTrialsReplayV232, hashXenoTrialsReplayStateV232 } from '../src/xeno-trials-replay-v232.js';
import { beginXenoTrialsV96, createXenoTrialsProgressV96, checkpointXenoTrialsV186,
  checkpointXenoTrialsDuelV197, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { buildXenoTrialsCoopConfigV234 } from '../src/xeno-trials-coop-ui-v234.js';

const selection = { player: 'warrior::', partner: 'runner::', protocolId: XENO_TRIALS_COOP_PROTOCOLS_V234[0].id, seed: 234 };

test('owned cooperative preparation produces a recordable canonical native horde, including its longer clock', () => {
  const profile = createXenoTrialsProgressV96(), before = JSON.stringify(profile);
  const config = buildXenoTrialsCoopConfigV234(selection, profile); assert.ok(config);
  assert.equal(buildXenoTrialsCoopConfigV234({ ...selection, partner: 'queen::' }, profile), null);
  assert.equal(buildXenoTrialsCoopConfigV234({ ...selection, seed: -1 }, profile), null);
  assert.equal(JSON.stringify(profile), before);
  const match = createXenoTrialsMatchV96(config), recorder = createXenoTrialsReplayRecorderV232(match);
  assert.ok(recorder); assert.ok(match.config.roundSeconds > 180);
  for (let i = 0; i < 240; i++) {
    const p1 = { right: i < 60, light: i % 30 < 2 }, p2 = { left: i < 30, heavy: i % 60 < 2 };
    recorder.beforeStep(match, 1 / 120, p1, p2); stepXenoTrialsMatchV96(match, 1 / 120, p1, p2); recorder.afterStep(match);
  }
  assert.equal(match.partnerInputSourceV234, 'direct');
  const record = recorder.finish(match); assert.ok(record); assert.equal(verifyXenoTrialsReplayV232(record).valid, true);
  const player = createXenoTrialsReplayPlayerV232(record); player.seek(record.operations);
  assert.equal(player.getDigest(), hashXenoTrialsReplayStateV232(match));
  assert.equal(player.getState().replayV232.rewardEligible, false);
});

test('both cooperative release owners and pause mutations remain deterministic through an archive', () => {
  const match = createXenoTrialsMatchV96(buildXenoTrialsCoopConfigV234(selection, createXenoTrialsProgressV96()));
  const recorder = createXenoTrialsReplayRecorderV232(match); assert.ok(recorder);
  for (let i = 0; i < 60; i++) {
    const p1 = { right: true }, p2 = { jump: i < 3, left: true };
    recorder.beforeStep(match, 1 / 120, p1, p2); stepXenoTrialsMatchV96(match, 1 / 120, p1, p2); recorder.afterStep(match);
  }
  for (const side of ['player', 'opponent']) {
    assert.equal(releaseXenoTrialsControlsV150(match, side, {}), true); recorder.recordRelease(match, side, {});
  }
  assert.equal(setXenoTrialsPausedV96(match, true), true); recorder.recordPause(match, true);
  assert.equal(setXenoTrialsPausedV96(match, false), true); recorder.recordPause(match, false);
  recorder.beforeStep(match, 1 / 120, {}, {}); stepXenoTrialsMatchV96(match, 1 / 120, {}, {}); recorder.afterStep(match);
  const record = recorder.finish(match); assert.ok(record); assert.equal(verifyXenoTrialsReplayV232(record).valid, true);
});

test('cooperative matches cannot open, settle or replace a campaign progression ticket', () => {
  const profile = createXenoTrialsProgressV96(), config = buildXenoTrialsCoopConfigV234(selection, profile);
  assert.equal(beginXenoTrialsV96(profile, config).applied, false);
  const begun = beginXenoTrialsV96(profile, { playerId: 'warrior', opponentId: 'runner' });
  const match = createXenoTrialsMatchV96({ ...config, matchId: begun.config.matchId, seed: begun.config.seed });
  stepXenoTrialsMatchV96(match, .25, {}, {}); const snapshot = getXenoTrialsSnapshotV96(match);
  assert.equal(checkpointXenoTrialsV186(begun.state, snapshot).applied, false);
  assert.equal(checkpointXenoTrialsDuelV197(begun.state, snapshot).applied, false);
  assert.equal(settleXenoTrialsV96(begun.state, { completed: true, coopV234: {}, ...begun.config }).applied, false);
});
