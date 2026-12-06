import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, releaseXenoTrialsControlsV150 as release } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsProgressV96 as profileFor } from '../src/xeno-trials-progress-v96.js';
import { buildXenoTrialsCoopConfigV235 as configFor } from '../src/xeno-trials-coop-ui-v235.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V235 as protocols, getXenoTrialsCoopViewV235 as view } from '../src/xeno-trials-coop-v235.js';
import { getXenoTrialsCoopActorsV234 as actors } from '../src/xeno-trials-coop-v234.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { createXenoTrialsReplayRecorderV232 as recorderFor, hashXenoTrialsReplayStateV232 as hash,
  normalizeXenoTrialsReplayV232 as normalizeReplay, verifyXenoTrialsReplayV232 as verify } from '../src/xeno-trials-replay-v232.js';
import { XENO_TRIALS_COOP_CHECKPOINT_STORAGE_KEY_V236 as KEY, XENO_TRIALS_COOP_CHECKPOINT_LIMITS_V236 as LIMITS,
  saveXenoTrialsCoopCheckpointV236 as save, loadXenoTrialsCoopCheckpointV236 as load,
  removeXenoTrialsCoopCheckpointV236 as remove, resumeXenoTrialsCoopCheckpointV236 as resume,
  normalizeXenoTrialsCoopCheckpointV236 as normalize } from '../src/xeno-trials-coop-checkpoint-v236.js';

// Fixtures: in-memory localStorage and, for the boss test only, ownership of the
// already registered Queen. Combat always runs through native buttons; no HP,
// meter, position, spawn, brain, RNG, clock, result or snapshot is injected.
const dt = 1 / 120, OWNER = 'campaign:timeline-236';
const memory = () => {
  const data = new Map();
  return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};
const advance = (match, recorder, p1 = {}, p2 = {}) => {
  assert.equal(recorder.beforeStep(match, dt, p1, p2), true);
  step(match, dt, p1, p2); assert.equal(recorder.afterStep(match), true);
};
const setPause = (match, recorder, value) => {
  assert.equal(pause(match, value), true); assert.equal(recorder.recordPause(match, value), true);
};
const pauseCapture = (match, recorder) => {
  setPause(match, recorder, true);
  for (const side of ['player', 'opponent']) {
    assert.equal(release(match, side, {}), true); assert.equal(recorder.recordRelease(match, side, {}), true);
  }
  return recorder.capture();
};
function fixture({ profile = profileFor(), protocolId = 'xth180-incoming-1', player = 'warrior::', partner = 'runner::', ticks = 61 } = {}) {
  const match = create(configFor({ player, partner, protocolId, seed: 236 }, profile)), recorder = recorderFor(match);
  assert.ok(recorder);
  for (let tick = 0; tick < ticks; tick++) advance(match, recorder, { right: tick < 27 }, { left: tick < 31 });
  return { profile, match, recorder, replay: pauseCapture(match, recorder) };
}
const sorted = value => Array.isArray(value) ? value.map(sorted) : value !== null && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])])) : value;
const reseal = value => {
  value.id = 'xtr232-' + createHash('sha256').update(JSON.stringify(sorted([
    value.sourceHash, value.config, value.runs, value.checks, value.finalHash,
  ]))).digest('hex').slice(0, 24);
  return value;
};

test('a paused two-port checkpoint saves separately and reloads without touching campaign progression', () => {
  const { profile, match, replay } = fixture(), before = JSON.stringify(profile), storage = memory();
  const saved = save(storage, OWNER, profile, replay); assert.equal(saved.saved, true);
  assert.deepEqual([...storage.data.keys()], [KEY]); assert.equal(JSON.stringify(profile), before);
  const loaded = load(storage, OWNER, profile); assert.equal(loaded.reason, null);
  assert.deepEqual(loaded.checkpoint, saved.checkpoint);
  const live = resume(loaded.checkpoint, OWNER, profile); assert.ok(live);
  assert.equal(hash(live.match), hash(match)); assert.equal(live.match.paused, true);
  assert.equal(live.match.replayV232, undefined); assert.deepEqual(live.recorder.capture(), replay);
  assert.equal(live.match.fighters[1].instanceIdV180, 'coop-p2');
  assert.equal(live.match.fighters[1].side, 'player'); assert.equal(view(live.match).friendlyFire, false);
});

test('the continued cooperative match and final logical archive equal the uninterrupted native match', () => {
  const { profile, match, recorder, replay } = fixture(), storage = memory();
  assert.equal(save(storage, OWNER, profile, replay).saved, true);
  const live = resume(load(storage, OWNER, profile).checkpoint, OWNER, profile); assert.ok(live);
  setPause(match, recorder, false); setPause(live.match, live.recorder, false);
  for (let tick = 0; tick < 1200 && !match.result; tick++) {
    const p1 = { right: tick % 150 < 100, light: tick % 73 === 0, heavy: tick % 159 === 0 },
      p2 = { left: tick % 180 < 80, guard: tick % 180 > 120, special: tick % 310 === 0 };
    advance(match, recorder, p1, p2); advance(live.match, live.recorder, p1, p2);
  }
  assert.equal(hash(live.match), hash(match));
  const archive = live.recorder.finish(); assert.deepEqual(archive, recorder.finish());
  assert.equal(verify(archive).valid, true); assert.equal(JSON.stringify(profile), JSON.stringify(profileFor()));
});

test('all eighty authored protocols admit paused checkpoints with their exact canonical clocks', () => {
  const profile = profileFor(), before = JSON.stringify(profile), storage = memory();
  for (const protocol of protocols) {
    const { replay, match } = fixture({ profile, protocolId: protocol.id, ticks: 2 });
    const saved = save(storage, OWNER, profile, replay); assert.equal(saved.saved, true, protocol.id);
    const loaded = load(storage, OWNER, profile); assert.equal(loaded.checkpoint.replay.config.roundSeconds, protocol.roundSeconds);
    const live = resume(loaded.checkpoint, OWNER, profile); assert.ok(live, protocol.id);
    assert.equal(hash(live.match), hash(match));
  }
  assert.equal(JSON.stringify(profile), before); assert.equal(JSON.parse(storage.getItem(KEY)).checkpoints.length, 1);
});

test('native boss arrival, telegraphs and the shared win survive save/reload and recorder continuation', () => {
  const profile = profileFor(); profile.unlocked.push('queen');
  const before = JSON.stringify(profile), storage = memory();
  const match = create(configFor({ player: 'queen::', partner: 'queen::', protocolId: 'xth186-incoming-1', seed: 236 }, profile));
  const recorder = recorderFor(match); let tick = 0;
  const orders = () => {
    const { player, partner, enemies } = actors(match);
    return [player, partner].map((actor, index) => {
      const target = [...enemies].sort((a, b) => Math.abs(a.x - actor.x) - Math.abs(b.x - actor.x))[0];
      const move = target && gap(actor, target) > 8;
      return { left: Boolean(move && target.x < actor.x), right: Boolean(move && target.x > actor.x),
        heavy: tick % 150 === index * 50, light: tick % 150 === 90 + index * 20,
        special: tick % 960 === index * 180, super: tick % 1440 === index * 180 };
    });
  };
  for (; tick < 120 * 120 && view(match).bossFinaleV186.phase !== 'active' && !match.result; tick++)
    advance(match, recorder, ...orders());
  assert.equal(view(match).bossFinaleV186.phase, 'active');
  const boss = view(match).bossFinaleV186;
  assert.equal(save(storage, OWNER, profile, pauseCapture(match, recorder)).saved, true);
  const live = resume(load(storage, OWNER, profile).checkpoint, OWNER, profile); assert.ok(live);
  assert.deepEqual(view(live.match).bossFinaleV186, boss);
  setPause(match, recorder, false); setPause(live.match, live.recorder, false);
  let telegraph = false;
  for (; tick < 120 * 400 && !match.result; tick++) {
    const buttons = orders(); advance(match, recorder, ...buttons); advance(live.match, live.recorder, ...buttons);
    telegraph ||= match.events.some(event => event.type === 'horde-boss-telegraph-v186');
  }
  assert.equal(match.result?.winner, 'player'); assert.equal(telegraph, true);
  assert.equal(match.result.hordeV180.bossFinaleV186.defeated, true);
  assert.equal(hash(live.match), hash(match)); assert.deepEqual(live.recorder.finish(), recorder.finish());
  assert.equal(JSON.stringify(profile), before);
});

test('a naturally eliminated second operator stays eliminated after native reconstruction', () => {
  const profile = profileFor(), match = create(configFor({ player: 'warrior::', partner: 'runner::', protocolId: 'xth180-incoming-1', seed: 236 }, profile));
  const recorder = recorderFor(match);
  for (let tick = 0; tick < 120 * 100 && view(match).alive === 2 && !match.result; tick++) advance(match, recorder, {}, {});
  assert.equal(view(match).alive, 1); assert.equal(actors(match).partner.hp, 0); assert.ok(actors(match).player.hp > 0);
  const storage = memory(); assert.equal(save(storage, OWNER, profile, pauseCapture(match, recorder)).saved, true);
  const live = resume(load(storage, OWNER, profile).checkpoint, OWNER, profile); assert.ok(live);
  assert.equal(actors(live.match).partner.hp, 0); assert.equal(actors(live.match).partner.eliminatedV234, true);
  setPause(match, recorder, false); setPause(live.match, live.recorder, false);
  for (let tick = 0; tick < 60 && !match.result; tick++) {
    const p1 = { guard: true }, p2 = { right: true, light: true, special: true, super: true };
    advance(match, recorder, p1, p2); advance(live.match, live.recorder, p1, p2);
  }
  assert.equal(actors(live.match).partner.hp, 0); assert.equal(hash(live.match), hash(match));
});

test('owner boundaries, current ownership and exact variants reject borrowed or stale identities', () => {
  const { profile, replay } = fixture(), storage = memory(); assert.equal(save(storage, OWNER, profile, replay).saved, true);
  const checkpoint = load(storage, OWNER, profile).checkpoint;
  assert.equal(load(storage, 'another:timeline', profile).reason, 'checkpoint-missing');
  assert.equal(resume(checkpoint, 'another:timeline', profile), null);
  assert.equal(normalize(checkpoint, '', profile), null); assert.equal(save(storage, '../owner', profile, replay).reason, 'checkpoint-owner');
  for (const missing of ['warrior', 'runner']) {
    const locked = { ...profile, unlocked: profile.unlocked.filter(id => id !== missing) };
    assert.equal(load(storage, OWNER, locked).reason, 'checkpoint-invalid');
    assert.equal(resume(checkpoint, OWNER, locked), null); assert.equal(save(storage, OWNER, locked, replay).saved, false);
  }
  const variant = structuredClone(checkpoint); variant.replay.config.coopV234.partnerVariant = 'invented';
  assert.equal(normalize(variant, OWNER, profile), null); assert.equal(resume(variant, OWNER, profile), null);
});

test('full native verification rejects re-sealed malicious state proofs and preserves the previous checkpoint', () => {
  const { profile, replay } = fixture(), storage = memory(); assert.equal(save(storage, OWNER, profile, replay).saved, true);
  const before = storage.getItem(KEY), forged = structuredClone(replay);
  forged.finalHash = '0'.repeat(64); forged.checks.at(-1)[1] = forged.finalHash; reseal(forged);
  assert.ok(normalizeReplay(forged));
  assert.equal(save(storage, OWNER, profile, forged).reason, 'checkpoint-unverified');
  assert.equal(resume({ version: 236, ownerId: OWNER, replay: forged }, OWNER, profile), null);
  assert.equal(storage.getItem(KEY), before);
});

test('unpaused archives, CPU streams, ordinary duels and terminal co-op sessions cannot become checkpoints', () => {
  const profile = profileFor(), storage = memory();
  const match = create(configFor({ player: 'warrior::', partner: 'runner::', protocolId: 'xth180-incoming-1', seed: 236 }, profile)), recorder = recorderFor(match);
  advance(match, recorder, {}, {});
  assert.equal(save(storage, OWNER, profile, recorder.capture()).reason, 'checkpoint-unverified');
  const cpuStream = create(configFor({ player: 'warrior::', partner: 'runner::', protocolId: 'xth180-incoming-1', seed: 236 }, profile)), cpuRecorder = recorderFor(cpuStream);
  assert.equal(cpuRecorder.beforeStep(cpuStream, dt, {}, null), true); step(cpuStream, dt, {}, null); cpuRecorder.afterStep(cpuStream);
  assert.equal(save(storage, OWNER, profile, pauseCapture(cpuStream, cpuRecorder)).reason, 'checkpoint-invalid');
  const duel = create({ introSeconds: 0 }), duelRecorder = recorderFor(duel); advance(duel, duelRecorder, {}, {});
  assert.equal(save(storage, OWNER, profile, pauseCapture(duel, duelRecorder)).reason, 'checkpoint-invalid');
  setPause(match, recorder, false);
  for (let tick = 0; tick < 120 * 100 && !match.result; tick++) advance(match, recorder, {}, {});
  assert.ok(match.result); assert.equal(save(storage, OWNER, profile, recorder.capture()).reason, 'checkpoint-invalid');
});

test('four owner slots are bounded, never evict another owner and can be explicitly removed', () => {
  const { profile, replay } = fixture({ ticks: 2 }), storage = memory();
  for (let index = 0; index < LIMITS.owners; index++) assert.equal(save(storage, `owner:${index}`, profile, replay).saved, true);
  const before = storage.getItem(KEY);
  assert.equal(save(storage, 'owner:overflow', profile, replay).reason, 'archive-full'); assert.equal(storage.getItem(KEY), before);
  assert.equal(remove(storage, 'owner:absent').reason, 'checkpoint-missing');
  assert.equal(remove(storage, 'owner:1').removed, true);
  assert.ok(load(storage, 'owner:0', profile).checkpoint); assert.equal(load(storage, 'owner:1', profile).reason, 'checkpoint-missing');
  assert.equal(save(storage, 'owner:overflow', profile, replay).saved, true);
});

test('quota and denied storage report failure without changing an earlier session or campaign state', () => {
  const { profile, replay } = fixture(), storage = memory(); assert.equal(save(storage, OWNER, profile, replay).saved, true);
  const before = storage.getItem(KEY), beforeProfile = JSON.stringify(profile);
  const denied = { getItem: storage.getItem, setItem() { throw new Error('quota'); } };
  assert.equal(save(denied, OWNER, profile, replay).reason, 'storage-unavailable');
  assert.equal(remove(denied, OWNER).reason, 'storage-unavailable'); assert.equal(storage.getItem(KEY), before);
  assert.equal(load({ getItem() { throw new Error('denied'); } }, OWNER, profile).reason, 'storage-unavailable');
  assert.equal(load(null, OWNER, profile).reason, 'storage-unavailable'); assert.equal(JSON.stringify(profile), beforeProfile);
});

test('a source-incompatible session remains recoverable as stored bytes until its owner explicitly erases it', () => {
  const { profile, replay } = fixture(), storage = memory(), old = structuredClone(replay); old.sourceHash = 'f'.repeat(64);
  const raw = JSON.stringify({ version: 236, checkpoints: [{ version: 236, ownerId: OWNER, replay: old }] });
  storage.setItem(KEY, raw);
  assert.equal(load(storage, OWNER, profile).reason, 'checkpoint-source'); assert.equal(storage.getItem(KEY), raw);
  assert.equal(save(storage, OWNER, profile, replay).reason, 'checkpoint-source'); assert.equal(storage.getItem(KEY), raw);
  assert.equal(remove(storage, 'other-owner').removed, false); assert.equal(storage.getItem(KEY), raw);
  assert.equal(remove(storage, OWNER).removed, true); assert.equal(save(storage, OWNER, profile, replay).saved, true);
});

test('unknown archive fields, duplicate owners and oversized storage are rejected without repair writes', () => {
  const { profile, replay } = fixture({ ticks: 2 }), checkpoint = { version: 236, ownerId: OWNER, replay };
  for (const raw of [JSON.stringify({ version: 236, checkpoints: [checkpoint], invented: true }),
    JSON.stringify({ version: 236, checkpoints: [checkpoint, checkpoint] }), '{malformed', 'x'.repeat(LIMITS.bytes + 1)]) {
    const storage = memory(); storage.setItem(KEY, raw);
    assert.equal(load(storage, OWNER, profile).reason, 'archive-invalid');
    assert.equal(save(storage, OWNER, profile, replay).reason, 'archive-invalid'); assert.equal(storage.getItem(KEY), raw);
  }
});
