import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, releaseXenoTrialsControlsV150 as release } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsProgressV96 as profileFor, beginXenoTrialsV96 as begin,
  settleXenoTrialsV96 as settle } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_HORDE_BOARD_V257 as board } from '../src/xeno-trials-horde-v180.js';
import { getXenoTrialsCoopActorsV234 as actors } from '../src/xeno-trials-coop-v234.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V235 as previous } from '../src/xeno-trials-coop-v235.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V261 as protocols, normalizeXenoTrialsCoopV261 as normalize,
  getXenoTrialsCoopViewV261 as view } from '../src/xeno-trials-coop-v261.js';
import { buildXenoTrialsCoopConfigV261 as configFor, renderXenoTrialsCoopFormV261 as render } from '../src/xeno-trials-coop-ui-v261.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { createXenoTrialsReplayRecorderV232 as recorderFor, createXenoTrialsReplayPlayerV232 as playerFor,
  hashXenoTrialsReplayStateV232 as hash, verifyXenoTrialsReplayV232 as verify } from '../src/xeno-trials-replay-v232.js';
import { saveXenoTrialsCoopCheckpointV236 as save, loadXenoTrialsCoopCheckpointV236 as load,
  resumeXenoTrialsCoopCheckpointV236 as resume } from '../src/xeno-trials-coop-checkpoint-v236.js';

const dt = 1 / 120, owner = 'campaign:duo-261';
const additions = board.filter(row => !previous.some(old => old.id === row.id));
const selection = protocolId => ({ player: 'warrior::', partner: 'runner::', protocolId, seed: 261 });

test('the two-operator menu exposes the whole board once and retains the first 80 selections', () => {
  assert.equal(previous.length, 80);
  assert.deepEqual(protocols.slice(0, previous.length), previous);
  assert.equal(protocols.length, 97);
  assert.equal(additions.length, 17);
  assert.equal(protocols.filter(row => row.bossFinaleV186).length, 41);
  assert.equal(additions.reduce((n, row) => n + row.waves.length, 0), 53);
  assert.equal(additions.reduce((n, row) => n + row.totalEnemies, 0), 337);
  const ids = board.map(row => row.id).sort();
  assert.deepEqual(protocols.map(row => row.id).sort(), ids);
  for (const language of ['fr', 'en']) {
    const html = render(profileFor(), selection('xth257-archive-link'), {}, language);
    const options = html.match(/<select[^>]*data-xt-coop="protocolId"[^>]*>([\s\S]*?)<\/select>/)?.[1];
    assert.ok(options);
    assert.deepEqual([...options.matchAll(/<option[^>]*value="([^"]+)"/g)].map(match => match[1]).sort(), ids);
    assert.match(options, /value="xth257-archive-link" selected/);
    assert.match(html, /data-xt-coop-resume disabled/);
  }
});

test('all free protocols start with their authored arena, clock, wave size and weak HP for enemies only', () => {
  const profile = profileFor(), before = structuredClone(profile);
  for (const row of protocols) {
    const config = configFor(selection(row.id), profile);
    assert.ok(config, row.id);
    assert.deepEqual(normalize(config), config.coopV234);
    const match = create(config), state = match.hordeV180;
    const { player, partner, enemies } = actors(match);
    assert.equal(match.config.stageId, row.stageId);
    assert.equal(match.config.difficulty, row.difficulty);
    assert.equal(match.config.roundSeconds, row.roundSeconds);
    assert.equal(match.config.roundsToWin, 1);
    assert.equal(state.protocolId, row.id);
    assert.equal(state.waveCount, row.waves.length);
    assert.equal(state.totalEnemies, row.totalEnemies);
    assert.equal(Boolean(state.cadenceV256), Boolean(row.beatsV256));
    assert.equal(Boolean(state.echoV257), Boolean(row.echoV257));
    assert.equal(Boolean(state.bossFinaleV186), Boolean(row.bossFinaleV186));
    assert.equal(view(match).bossFinaleV186?.fighterId, row.bossFinaleV186?.fighterId);
    assert.equal(view(match).bossFinaleV186?.maxHp, row.bossFinaleV186?.hp);
    assert.deepEqual([player.controlSideV234, partner.controlSideV234], ['player', 'opponent']);
    assert.deepEqual([player.side, partner.side], ['player', 'player']);
    assert.equal(view(match).friendlyFire, false);
    assert.equal(view(match).alive, 2);
    assert.equal(enemies.length, row.waves[0].concurrent);
    assert.ok(enemies.every(enemy => enemy.hp === row.waves[0].hp && enemy.hp === enemy.maxHpV180
      && enemy.hp < player.hp && enemy.hp < partner.hp));
  }
  assert.deepEqual(profile, before);
});

test('locked partners, unknown protocols, invalid seeds and mixed modes stay outside cooperative play', () => {
  const profile = profileFor(), selected = selection('xth221-hangar-watch');
  for (const invalid of [{ player: 'queen::' }, { partner: 'queen::' }, { partner: 'runner::invented' },
    { protocolId: 'xth261-missing' }, { seed: 0 }, { seed: 0x100000000 }, { seed: 1.5 }]) {
    assert.equal(configFor({ ...selected, ...invalid }, profile), null);
  }
  const config = configFor(selected, profile);
  for (const key of ['activityV119', 'operationV188', 'exhibitionV232', 'practice', 'training', 'resumeSnapshot', 'resumeDuelSnapshot'])
    assert.equal(normalize({ ...config, [key]: {} }), null, key);
  for (const invalid of [{ protocolId: 'xth261-missing' }, { partnerId: 'missing' }, { partnerVariant: 'missing' }])
    assert.equal(normalize({ ...config, coopV234: { ...config.coopV234, ...invalid } }), null);
  assert.equal(begin(profile, config).applied, false);
});

// The storage adapter is the only fixture. Combat, inputs and replays use the native engine.
function advance(match, recorder, p1, p2) {
  assert.ok(recorder.beforeStep(match, dt, p1, p2));
  step(match, dt, p1, p2);
  assert.ok(recorder.afterStep(match));
}
function verifyReplay(match, recorder) {
  const record = recorder.finish(match);
  assert.ok(record);
  assert.equal(record.complete, Boolean(match.result));
  assert.ok(verify(record).valid, match.coopV234.protocolId);
  const viewer = playerFor(record);
  assert.ok(viewer.seek(record.operations));
  assert.equal(viewer.getDigest(), hash(match));
  assert.equal(viewer.getState().replayV232.rewardEligible, false);
  if (record.complete) assert.equal(viewer.getVerdict().rewardEligible, false);
}

function resumePair(match, recorder, profile) {
  const data = new Map(), storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  assert.ok(pause(match, true)); assert.ok(recorder.recordPause(match, true));
  for (const side of ['player', 'opponent']) {
    assert.ok(release(match, side, {})); assert.ok(recorder.recordRelease(match, side, {}));
  }
  const replay = recorder.capture();
  assert.ok(save(storage, owner, profile, replay).saved, match.coopV234.protocolId);
  const { checkpoint } = load(storage, owner, profile);
  assert.ok(checkpoint);
  assert.equal(resume(checkpoint, 'campaign:other', profile), null);
  assert.equal(resume(checkpoint, owner, { ...profile, unlocked: ['warrior'] }), null);
  const forged = structuredClone(checkpoint);
  forged.replay.config.coopV234.protocolId = 'xth180-incoming-1';
  assert.equal(resume(forged, owner, profile), null);
  const live = resume(checkpoint, owner, profile);
  assert.ok(live, match.coopV234.protocolId);
  assert.equal(live.match.paused, true);
  assert.equal(hash(live.match), hash(match));
  assert.deepEqual(live.match.hordeV180, match.hordeV180);
  assert.deepEqual(live.match.fighters.map(actor => actor.stamina), match.fighters.map(actor => actor.stamina));
  assert.deepEqual(live.recorder.capture(), replay);
  assert.ok(pause(live.match, false)); assert.ok(live.recorder.recordPause(live.match, false));
  return live;
}

test('close-range strikes through either friendly hurtbox cause no damage in both directions', () => {
  for (const [id, index] of [['xth256-dock-pulse', 0], ['xth256-core-pulse', 1]]) {
    const match = create(configFor(selection(id), profileFor()));
    const { player, partner } = actors(match), allies = [player, partner];
    const before = allies.map(actor => actor.hp);
    for (let i = 0; i < 60 && gap(player, partner) > 1; i++) step(match, dt, { right: true }, { left: true });
    let inRange = 0;
    for (let i = 0; i < 96; i++) {
      step(match, dt, { heavy: true }, { heavy: true });
      const source = allies[index], target = allies[1 - index];
      if (source.attack && gap(player, partner) <= 1 && Math.sign(target.x - source.x) === source.facing) inRange++;
    }
    assert.ok(inRange > 0, id);
    assert.equal(allies[index].attack, null);
    assert.deepEqual(allies.map(actor => actor.hp), before);
    assert.equal(view(match).stats.damage, 0);
  }
});

function orders(match, tick) {
  const { player, partner, enemies } = actors(match);
  return [player, partner].map((actor, i) => {
    const target = [...enemies].sort((a, b) => Math.abs(a.x - actor.x) - Math.abs(b.x - actor.x))[0];
    const move = target && gap(actor, target) > 8;
    return { left: Boolean(move && target.x < actor.x), right: Boolean(move && target.x > actor.x),
      heavy: tick % 150 === i * 50, light: tick % 150 === 90 + i * 20,
      special: tick % 960 === i * 180, super: tick % 1440 === i * 180 };
  });
}

test('both ports survive owner-only checkpoints and clear all 17 additions with verified reward-free replays', () => {
  const profile = profileFor(), before = structuredClone(profile);
  for (const row of additions) {
    let match = create(configFor(selection(row.id), profile)), recorder = recorderFor(match);
    const contacts = new Set(), restored = new Set();
    for (let tick = 0; tick < row.roundSeconds * 120 + 1 && !match.result; tick++) {
      const { cadenceV256: beat, echoV257: echo } = match.hordeV180;
      // Save inside active objectives as well as during the opening.
      const point = tick === 20 ? 'start'
        : echo?.held > 0 ? 'scan'
        : beat?.openedTick && !restored.has('open') ? 'open'
        : beat?.pairs ? 'pair'
        : row.bossFinaleV186 && view(match).bossFinaleV186.phase === 'active' ? 'boss' : null;
      if (point && !restored.has(point)) {
        ({ match, recorder } = resumePair(match, recorder, profile));
        restored.add(point);
      }
      for (const enemy of actors(match).enemies) contacts.add(enemy.instanceIdV180);
      advance(match, recorder, ...orders(match, tick));
    }
    assert.ok(restored.has('start'));
    if (row.beatsV256) assert.ok(restored.has('open') && restored.has('pair'), row.id);
    if (row.echoV257) assert.ok(restored.has('scan'), row.id);
    if (row.bossFinaleV186) assert.ok(restored.has('boss'), row.id);
    const result = match.result;
    assert.equal(result?.winner, 'player', row.id);
    assert.equal(result.reason, 'coop-cleared');
    assert.equal(contacts.size, row.totalEnemies);
    assert.equal(result.hordeV180.wavesCleared, row.waves.length);
    assert.equal(result.hordeV180.kills, row.totalEnemies);
    if (row.bossFinaleV186) assert.equal(result.hordeV180.bossFinaleV186.defeated, true);
    const team = result.coopV234.players;
    assert.deepEqual(team.map(p => p.instanceId), ['player', 'coop-p2']);
    assert.ok(team.every(p => p.stats.hits > 0 && p.stats.damage > 0));
    for (const stat of ['hits', 'damage']) assert.equal(result.playerStats[stat], team[0].stats[stat] + team[1].stats[stat]);
    assert.equal(result.coopV234.friendlyFire, false);
    assert.equal(match.events.filter(event => event.type === 'match-end').length, 1);
    assert.equal(settle(profile, result).applied, false);
    verifyReplay(match, recorder);
  }
  assert.deepEqual(profile, before);
});

test('the first KO leaves a survivor in control and a second KO ends the team run without a payout', () => {
  const profile = profileFor(), match = create(configFor(selection('xth257-extraction-link'), profile));
  const recorder = recorderFor(match);
  let solo = false;
  for (let tick = 0; tick < match.config.roundSeconds * 120 + 1 && !match.result; tick++) {
    const { player, partner } = actors(match);
    const eliminated = [player, partner].find(actor => actor.eliminatedV234);
    if (eliminated) {
      solo = true;
      assert.equal(view(match).alive, 1);
      assert.equal(eliminated.hp, 0);
      assert.equal(eliminated.attack, null);
    }
    advance(match, recorder, { heavy: eliminated === player }, { heavy: eliminated === partner });
  }
  assert.ok(solo);
  assert.equal(match.result?.winner, 'opponent');
  assert.equal(match.result.reason, 'coop-ko');
  assert.equal(view(match).alive, 0);
  assert.equal(match.events.filter(event => event.type === 'match-end').length, 1);
  assert.equal(settle(profile, match.result).applied, false);
  verifyReplay(match, recorder);
});

test('a cooperative clear cannot consume the paid ticket even with the same protocol, seed and match ID', () => {
  const profile = profileFor(), id = 'xth213-airlock-relay';
  const ticket = begin(profile, { playerId: 'warrior', activityV119: { branch: 'horde', id } });
  assert.ok(ticket.applied);
  const before = structuredClone(ticket.state);
  const config = configFor({ ...selection(id), seed: ticket.config.seed }, profile);
  const match = create({ ...config, matchId: ticket.config.matchId });
  for (let tick = 0; tick < match.config.roundSeconds * 120 + 1 && !match.result; tick++)
    step(match, dt, ...orders(match, tick));
  assert.equal(match.result?.winner, 'player');
  assert.equal(match.result.hordeV180.protocolId, ticket.config.hordeV180.protocolId);
  for (const key of ['playerId', 'opponentId', 'stageId', 'factionId', 'difficulty', 'seed', 'matchId'])
    assert.equal(match.result[key], ticket.config[key], key);
  const receipt = settle(ticket.state, match.result);
  assert.equal(receipt.applied, false);
  assert.deepEqual(receipt.state, before);
});
