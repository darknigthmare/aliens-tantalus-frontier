import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createXenoTrialsAudioV189, XENO_TRIALS_AUDIO_LIMITS_V189 as limits } from '../src/xeno-trials-audio-v189.js';
import { getXenoTrialsWaveV255 as wave, getXenoTrialsRoomV255 as room, getXenoTrialsRailCueV255 as train,
  getXenoTrialsSoundV255 as sound } from '../src/xeno-trials-soundscape-v255.js';
import { getXenoTrialsImpactV255 } from '../src/xeno-trials-impact-v255.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, getXenoTrialsSnapshotV96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_STAGES_V96, XENO_TRIALS_FIGHTERS_V96 } from '../src/xeno-trials-data-v96.js';

// Only the sink and clock are substitutes. The waveform, dispatch, mix and
// graph lifetime are production code. The last test also steps the engine.
function sink() {
  const nodes = [], buffers = [];
  const param = () => ({ value: 1, setValueAtTime(n) { this.value = n; },
    linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  function node() {
    const value = { connect(to) { this.target = to; return to; }, disconnect() { this.target = null; } };
    nodes.push(value); return value;
  }
  const source = () => Object.assign(node(), { start() { this.started = true; }, stop() { this.stopped = true; } });
  return { nodes, buffers, currentTime: 0, state: 'running', destination: {},
    createGain: () => Object.assign(node(), { gain: param() }),
    createStereoPanner: () => Object.assign(node(), { pan: param() }),
    createOscillator: () => Object.assign(source(), { frequency: param() }),
    createBufferSource() {
      const result = Object.assign(source(), { playbackRate: param() });
      buffers.push(result); return result;
    },
    createBuffer(channels, length, sampleRate) {
      assert.equal(channels, 1); assert.equal(sampleRate, 24000);
      const data = new Float32Array(length);
      return { duration: length / sampleRate, getChannelData: () => data };
    }
  };
}
function packet(stageId = 'reactor-ring', settings = {}) {
  const ctx = sink(), audio = createXenoTrialsAudioV189({ audioContext: ctx, ...settings });
  const state = { config: { stageId, matchId: 'resonance', seed: 42 }, serial: 0, tick: 0, events: [], phase: 'active',
    fighters: [{ id: 'warrior', x: 750, y: 0, hp: 100, side: 'player' }, { id: 'synth', x: 910, y: 0, hp: 100, side: 'opponent' }] };
  const step = (ticks, events = [], options = {}) => {
    state.tick += ticks; ctx.currentTime += ticks / 120;
    state.events = events.map(e => ({ ...e, tick: state.tick, id: ++state.serial }));
    audio.observeState(state, options);
    return audio.getState();
  };
  step(0);
  return { audio, state, ctx, step };
}
const digest = data => createHash('sha256').update(data).digest('hex');
function checkPcm(data) {
  assert.ok(data.every(Number.isFinite));
  let peak = 0;
  for (const sample of data) peak = Math.max(peak, Math.abs(sample));
  assert.ok(peak > .005 && peak <= .8, String(peak));
  assert.equal(Math.abs(data[0]), 0);
  return digest(data);
}

test('V255 six independent contact materials, two weights, identical seeded output across contexts and bounded cache', () => {
  const ctx = sink(), hashes = new Set();
  const families = new Set(XENO_TRIALS_FIGHTERS_V96.map(f => f.family));
  for (const family of families) for (const heavy of [true, false]) {
    const recipe = { cue: 'hit', family, heavy }, pcm = wave(ctx, recipe);
    assert.equal(wave(ctx, recipe), pcm);
    const data = pcm.getChannelData(0);
    assert.equal(Math.abs(data.at(-1)), 0);
    hashes.add(checkPcm(data));
    assert.equal(digest(data), digest(wave(sink(), recipe).getChannelData(0)));
  }
  assert.equal(hashes.size, 12);
  const first = wave(ctx, { cue: 'hit', family: 'human', heavy: true });
  for (const cue of ['evade', 'land', 'light', 'heavy', 'special', 'hurt', 'clasp', 'acid', 'burst'])
    for (const family of families) checkPcm(wave(ctx, { cue, family }).getChannelData(0));
  assert.notEqual(wave(ctx, { cue: 'hit', family: 'human', heavy: true }), first);
});

test('V255 seven stage beds are loopable and never accumulate on stage transfer or exit', () => {
  const rooms = new Set(XENO_TRIALS_STAGES_V96.map(s => room(s.id)));
  assert.equal(rooms.size, 7);
  const { ctx, step, audio } = packet();
  const hashes = new Set();
  for (const id of ['reactor-ring', 'xt254-orsay', 'tantalus-bridge', 'planet-surface', 'hive-vault', 'tantalus-cargo', 'containment-deck']) {
    const view = step(4, [], { stageId: id });
    assert.equal(view.resonanceV255.room, room(id));
    assert.equal(view.activeVoices, 1);
    const live = ctx.buffers.filter(n => !n.stopped);
    assert.equal(live.length, 1); assert.ok(live[0].loop);
    const data = live[0].buffer.getChannelData(0);
    hashes.add(checkPcm(data));
    assert.ok(Math.abs(data.at(-1)) < .0012);
  }
  assert.equal(hashes.size, 7);
  audio.stop(); assert.ok(ctx.nodes.every(n => !n.target));
});

test('V255 Orsay signal, ten wheel pairs and exhaust follow the clock in both directions with no catch-up', () => {
  const { audio, step } = packet('xt254-orsay');
  const passes = [[], []];
  for (let tick = 4; tick <= 4320; tick += 4) {
    const view = step(4);
    const cue = train(tick - 4, tick);
    if (cue?.cue === 'axle') passes[Math.floor(tick / 2160)].push(view.resonanceV255.last.pan);
  }
  const { counts } = audio.getState();
  assert.equal(counts.beacon, 4); assert.equal(counts.axle, 20); assert.equal(counts.steam, 2);
  assert.equal(passes[0].length, 10); assert.deepEqual(passes[0], passes[1].map(n => -n));
  assert.ok(passes[0][0] < 0 && passes[0][9] > 0);
  assert.equal(train(0, 540), null);
  audio.stop();
  for (const skip of ['mute', 'reduced', 'pause', 'blur', 'seek']) {
    const { step, audio, state } = packet('xt254-orsay');
    step(230);
    if (skip === 'mute') audio.setEnabled(false);
    if (skip === 'pause') audio.pause();
    step(skip === 'seek' ? 40 : 12, [], { reducedMotion: skip === 'reduced', focused: skip !== 'blur' });
    audio.setEnabled(true); audio.resume(state);
    assert.equal(step(2).counts.beacon, 0, skip);
  }
});

test('V255 tactical listening removes scenery, lowers ordinary contacts and preserves the timing and gain of parries', () => {
  const { ctx, step, audio } = packet('xt254-orsay');
  assert.equal(audio.getState().humActive, true);
  const hit = [{ type: 'hit', damage: 11, side: 'opponent' }];
  step(18, hit);
  assert.equal(ctx.buffers.at(-1).target.gain.value, 1);
  audio.pause(); assert.equal(audio.setTacticalMix(true), true);
  assert.ok(ctx.nodes.every(n => !n.target));
  audio.resume();
  const view = step(20, hit);
  assert.equal(view.humActive, false);
  assert.equal(ctx.buffers.at(-1).target.gain.value, .42);
  step(15, [{ type: 'parry-v208', side: 'player' }]);
  assert.equal(ctx.buffers.at(-1).target.gain.value, 1);
  for (let i = 0; i < 190; i++) step(4);
  assert.equal(audio.getState().counts.beacon, 0); assert.equal(audio.getState().activeVoices, 0);
  audio.setTacticalMix(false);
  assert.equal(step(1).humActive, true);
  audio.stop(); assert.equal(audio.setTacticalMix(true), false);
});

test('V255 separate defense, movement, tag and horde signals. Rejection and interrupted holds are silent', () => {
  const { step, audio, state, ctx } = packet();
  for (const [event, cue] of [
    [{ type: 'parry-v208' }, 'parry'], [{ type: 'attack', kind: 'super-riposte' }, 'riposte'],
    [{ type: 'get-up-v211' }, 'evade'], [{ type: 'grapple-start-v153' }, 'clasp'],
    [{ type: 'grapple-end-v153', reason: 'countered' }, 'breakout'], [{ type: 'tag-change-v232' }, 'tag'],
    [{ type: 'assist-start-v232' }, 'assist'], [{ type: 'acid-contact-v152' }, 'acid'],
    [{ type: 'synth-detonation' }, 'burst'], [{ type: 'horde-formation-v254' }, 'shatter'],
    [{ type: 'horde-airflow-warning-v255', gate: 'left' }, 'pressure'],
    [{ type: 'horde-airflow-v255', gate: 'right', mode: 'push' }, 'push'],
    [{ type: 'horde-airflow-v255', gate: 'left', mode: 'pull' }, 'pull'],
    [{ type: 'horde-airflow-v255', mode: 'neutral' }, 'vent']
  ]) {
    const view = step(70, [event]);
    assert.equal(view.counts[cue], 1, cue);
    if (event.gate) assert.equal(Math.sign(view.resonanceV255.last.pan), event.gate === 'left' ? -1 : 1);
    if (cue === 'push' || cue === 'pull') assert.equal(ctx.buffers.at(-1).target.target.pan.value, view.resonanceV255.last.pan);
    audio.observeState(state); assert.equal(audio.getState().counts[cue], 1);
  }
  const before = audio.getState().emittedCues;
  assert.equal(step(150, [{ type: 'grapple-end-v153', reason: 'interrupted' }, { type: 'assist-denied-v232' },
    { type: 'tag-cancel-v232' }]).emittedCues, before);
  state.fighters[0].y = 20; step(4); state.fighters[0].y = 0;
  assert.equal(step(4).counts.land, 1); assert.equal(step(4).counts.land, 1);
  audio.stop(); assert.ok(ctx.nodes.every(n => !n.target));
});

test('V255 warnings and terminal result take precedence over crowds. PCM and stereo are optional', () => {
  for (const unavailable of [false, true]) {
    const { step, audio, ctx, state } = packet();
    if (unavailable) { ctx.createBufferSource = undefined; ctx.createStereoPanner = undefined; }
    const alerts = [{ type: 'horde-airflow-warning-v255', gate: 'right' }, { type: 'parry-v208' }];
    const rush = [{ type: 'attack', kind: 'heavy' }, ...Array(40).fill({ type: 'hit', side: 'opponent', damage: 4 })];
    const first = step(10, [...rush, ...alerts]);
    assert.equal(first.counts.pressure, 1); assert.equal(first.counts.parry, 1);
    assert.equal(first.emittedCues, limits.maxCuesPerObservation);
    for (let i = 0; i < 65; i++) assert.ok(step(1, rush).activeVoices <= limits.maxVoices);
    state.phase = 'match-over'; state.result = { completed: true, winner: 'player' };
    const last = step(1, [...rush, { type: 'match-end', winner: 'player' }]);
    assert.equal(last.counts.victory, 1); assert.ok(last.emittedCues <= limits.maxCuesPerSecond);
    audio.stop(); assert.ok(ctx.nodes.every(n => !n.target));
  }
});

test('V255 native heavy hit shares pre-push contact and projected side with the FX. No simulation mutation', () => {
  const match = createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'runner', matchId: 'read-contact', seed: 255, introSeconds: 0 });
  const context = sink(), audio = createXenoTrialsAudioV189({ audioContext: context });
  let contacts = 0;
  audio.observeState(match);
  for (let t = 0; t < 720 && !contacts; t++) {
    stepXenoTrialsMatchV96(match, 1 / 120, { right: true, heavy: t % 86 === 0 }, {});
    const copy = getXenoTrialsSnapshotV96(match), before = JSON.stringify(copy);
    context.currentTime += 1 / 120;
    const camera = { center: 900, zoom: .7 };
    audio.observeState(copy, { camera });
    assert.equal(JSON.stringify(getXenoTrialsSnapshotV96(match)), before);
    const hit = copy.events.find(e => e.type === 'hit' && e.tick === copy.tick);
    if (!hit) continue;
    const point = getXenoTrialsImpactV255(hit), mix = sound('hit', hit, copy, camera);
    assert.equal(point.kind, 'heavy');
    assert.equal(mix.heavy, true); assert.equal(mix.family, 'xenomorph');
    assert.equal(mix.pan, (point.x - camera.center) * camera.zoom / 500 * .72);
    assert.equal(context.buffers.at(-1).target.target.pan.value, mix.pan);
    assert.equal(audio.getState().resonanceV255.last.cue, 'hit');
    contacts++;
  }
  assert.equal(contacts, 1); audio.stop();
});

test('V255 steps require actual travel in either direction, never a held input at a wall or an arena change', () => {
  const { audio, state, step } = packet();
  const p = state.fighters[0];
  p.previousInput = { right: true };
  for (let i = 0; i < 8; i++) step(8);
  assert.equal(audio.getState().counts.step, 0);
  for (let i = 0; i < 4; i++) { p.x += 17; step(8); }
  assert.equal(audio.getState().counts.step, 1);
  p.previousInput = { left: true };
  for (let i = 0; i < 4; i++) { p.x -= 17; step(8); }
  assert.equal(audio.getState().counts.step, 2);
  p.x = -350; step(12);
  for (let i = 0; i < 4; i++) { p.x -= 17; step(8, [], { stageId: 'hive-vault' }); }
  assert.equal(audio.getState().counts.step, 2);
  audio.setTacticalMix(true);
  for (let i = 0; i < 30; i++) { p.x -= 13; step(8); }
  assert.equal(audio.getState().counts.step, 2);
  audio.stop();
});

test('V255 the wind-up, block, parry, break and vent signals have distinct audible envelopes', () => {
  const ctx = sink();
  const cues = ['light', 'heavy', 'special', 'block', 'parry', 'guardBreak', 'breakout', 'shatter', 'pull', 'push', 'vent'];
  const digests = cues.map(cue => checkPcm(wave(ctx, { cue }).getChannelData(0)));
  assert.equal(new Set(digests).size, cues.length);
});
