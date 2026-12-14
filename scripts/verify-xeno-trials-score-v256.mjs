import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { XENO_TRIALS_FIGHTERS_V96 as roster, XENO_TRIALS_STAGES_V96 as stages } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackStyleV147 } from '../src/xeno-trials-signatures-v147.js';
import { getXenoTrialsSoundV255 as sound, getXenoTrialsRoomV255 as room, getXenoTrialsWaveV255 as wave } from '../src/xeno-trials-soundscape-v255.js';
import { getXenoTrialsArrangementV256 as chart, getXenoTrialsBarNotesV256 as notes,
  createXenoTrialsScoreV256 } from '../src/xeno-trials-score-v256.js';
import { createXenoTrialsAudioV189 } from '../src/xeno-trials-audio-v189.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';

// Audio clock, sink and settings are test doubles. Instrument and movement
// buffers are synthesized natively. No oscillator or PCM output is stubbed in.
function sink() {
  const nodes = [], sources = [], buffers = [];
  const param = () => ({ value: 1, setTargetAtTime(n) { this.value = n; }, setValueAtTime(n) { this.value = n; },
    linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  function node() {
    const value = { context, connect(to) { this.target = to; return to; }, disconnect() { this.target = null; } };
    nodes.push(value); return value;
  }
  function source() {
    const value = Object.assign(node(), { playbackRate: param(), frequency: param(),
      start(at) { this.at = at; }, stop() { this.stopped = true; } });
    sources.push(value); return value;
  }
  const context = { nodes, sources, buffers, currentTime: 0, state: 'running', destination: {},
    createGain: () => Object.assign(node(), { gain: param() }),
    createStereoPanner: () => Object.assign(node(), { pan: param() }),
    createOscillator: source, createBufferSource: source,
    createBuffer(channels, length, hz) {
      assert.equal(channels, 1);
      const data = new Float32Array(length);
      buffers.push(data); return { duration: length / hz, getChannelData: () => data };
    }
  };
  return context;
}
function packet() {
  const context = sink();
  const director = { context, master: context.createGain(), volumes: { master: 1, music: .6, effects: .8 }, enabled: true };
  const audio = createXenoTrialsAudioV189({ audioDirector: director, scoreMode: 'adaptive' });
  const state = { config: { matchId: 'score', seed: 0, stageId: 'hive-vault' }, serial: 0, tick: 0,
    phase: 'active', fighters: [{ id: 'warrior', side: 'player', hp: 180, y: 0, x: 250 }], events: [] };
  const step = (ticks, events = [], options) => {
    state.tick += ticks; context.currentTime += ticks / 120;
    state.events = events.map(type => ({ type, tick: state.tick, id: ++state.serial }));
    audio.observeState(state, options); return audio.getState();
  };
  return { context, audio, state, step, director };
}
function checkBuffer(pcm) {
  assert.ok(pcm.every(v => Number.isFinite(v) && Math.abs(v) <= 1));
  assert.ok(pcm.some(v => Math.abs(v) > .01));
  assert.ok(Math.abs(pcm[0]) < .001 && Math.abs(pcm.at(-1)) < .001);
}
test('Cadence • all arenas have distinct, repeating arrangements with three densities and seven original themes', () => {
  const themes = new Set(), versions = new Set();
  for (const { id } of stages) {
    const part = chart(id, room(id));
    const sizes = [];
    for (let tension = 0; tension < 3; tension++) {
      const phrase = Array.from({ length: 128 }, (_, i) => notes(part, i, tension));
      assert.deepEqual(phrase[3], notes(part, 131, tension));
      sizes.push(phrase.flat().length);
      if (tension === 2) versions.add(JSON.stringify([part.bpm, phrase]));
    }
    assert.ok(sizes[0] < sizes[1] && sizes[1] < sizes[2]);
    themes.add(part.title[0]);
    assert.equal(chart(id, room(id), true).bpm, 120);
  }
  assert.equal(themes.size, 7);
  assert.equal(versions.size, stages.length);
  assert.equal(32 * 60 / chart('xt254-orsay', 'rail').bpm, 18);
});
test('Cadence • full phrase with jitter, bounded sources, five reusable instruments, one clock and no leaks', () => {
  const ctx = sink(), score = createXenoTrialsScoreV256();
  const args = { stageId: 'reactor-ring', room: 'furnace', cadence: true, level: .8, intensity: 2 };
  let count = 0;
  for (let tick = 0; tick <= 1920; tick += 6) {
    ctx.currentTime = tick / 120;
    score.observe(ctx, { ...args, tick });
    score.observe(ctx, { ...args, tick });
    count = Math.max(score.state().activeVoices, count);
    assert.ok(count <= 14);
  }
  assert.equal(ctx.buffers.length, 5);
  ctx.buffers.forEach(checkBuffer);
  assert.equal(score.state().played, Array.from({ length: 129 }, (_, i) => notes(chart(args.stageId, 'furnace', true), i, 2)).flat().length);
  const before = score.state().played;
  ctx.currentTime += 900;
  score.observe(ctx, { ...args, tick: 1921 });
  assert.ok(score.state().played - before <= 5);
  score.silence();
  assert.ok(ctx.nodes.every(n => !n.target));
});
test('Cadence • music-only playback ignores effects mute, respects master, pause, focus and global shutdown', async () => {
  const { audio, director, step, context } = packet();
  director.volumes.effects = 0;
  assert.equal(await audio.unlock({ type: 'keydown', isTrusted: true }), true);
  const start = step(0);
  assert.equal(start.activeVoices, 0); assert.ok(start.scoreV256.activeVoices > 0);
  const first = context.sources.slice();
  audio.pause();
  assert.ok(first.every(source => source.stopped && !source.target));
  audio.resume();
  assert.ok(step(2).scoreV256.active);
  assert.equal(step(1, [], { focused: false }).scoreV256.active, false);
  director.volumes.master = 0;
  assert.equal(step(2).scoreV256.active, false);
  director.volumes.master = 1;
  assert.ok(step(6).scoreV256.active);
  director.enabled = false;
  assert.equal(step(1).scoreV256.active, false);
  audio.stop(); assert.equal(context.state, 'running');
  assert.ok(context.nodes.every(n => !n.target));
});
test('Cadence • tempo, crisis, pressure, alert ducking, change of stage and session listening modes', () => {
  const { audio, state, step, director, context } = packet();
  const first = step(0).scoreV256;
  assert.equal(first.intensity, 0);
  state.round = 2;
  assert.equal(step(3).scoreV256.intensity, 1);
  state.fighters[0].hp = 32;
  const alert = step(2, ['horde-airflow-warning-v255']).scoreV256;
  assert.equal(alert.intensity, 2); assert.ok(alert.ducked && alert.volume < first.volume);
  step(24); assert.equal(step(24).scoreV256.ducked, false);
  state.fighters[0].hp = 180;
  state.hordeV180 = { wave: 1, cadenceV256: { openedTick: 40 } };
  const pair = step(1, ['horde-cadence-start-v256']);
  assert.equal(pair.scoreV256.bpm, 120); assert.equal(pair.scoreV256.intensity, 2); assert.equal(pair.counts.pairStart, 1);
  const win = step(24, ['horde-cadence-start-v256', 'horde-cadence-v256']);
  assert.equal(win.counts.pairStart, 1); assert.equal(win.counts.pair, 1);
  assert.equal(audio.setScoreMode('bad'), false);
  audio.setScoreMode('calm'); assert.equal(step(1).scoreV256.intensity, 0);
  delete state.hordeV180;
  state.stageLinksV239 = { currentStageId: 'xt254-orsay' };
  assert.equal(step(1).scoreV256.stageId, 'xt254-orsay');
  audio.setTacticalMix(true);
  assert.ok(step(1).scoreV256.volume < first.volume);
  audio.setScoreMode('off');
  assert.equal(step(1).scoreV256.active, false);
  assert.ok(step(1, ['parry-v208']).counts.parry);
  audio.setScoreMode('adaptive'); director.volumes.music = 0;
  assert.equal(step(2).scoreV256.active, false);
  director.volumes.music = 1; assert.ok(step(2).scoreV256.active);
  state.phase = 'match-over'; assert.equal(step(1).scoreV256.active, false);
  audio.stop(); assert.ok(context.nodes.every(n => !n.target));
});
test('Cadence • 202 profiles route their actual special, alternate and super style into bounded PCM', () => {
  const context = sink(), styles = new Map();
  for (const def of roster) {
    for (const kind of ['special', 'signature-2', 'signature-3', 'super']) {
      const sample = sound(kind === 'super' ? 'super' : 'special', { side: 'player', kind, id: 1 },
        { fighters: [{ id: def.id, side: 'player', x: 200 }] });
      assert.equal(sample.style, getXenoTrialsAttackStyleV147(def, kind));
      assert.ok(Number.isFinite(sample.rate) && sample.rate > .5 && sample.rate < 1.6);
      if (!styles.has(sample.style)) {
        const pcm = wave(context, { cue: 'special', style: sample.style, family: 'human' }).getChannelData(0);
        checkBuffer(pcm);
        styles.set(sample.style, createHash('sha256').update(pcm).digest('hex'));
      }
    }
  }
  assert.equal(roster.length, 202); assert.equal(styles.size, 17);
  assert.equal(new Set(styles.values()).size, styles.size);
  for (const cue of ['brake', 'jump', 'super', 'pairStart', 'pair']) checkBuffer(wave(context, { cue }).getChannelData(0));
});
test('Cadence • native steps, braking, jumping and landing sound once at the observed contact even across combined frames', () => {
  const match = createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'warrior', stageId: 'tantalus-cargo',
    matchId: 'cadence-steps', introSeconds: 0, seed: 4 });
  const { audio, context } = packet();
  audio.observeState(match);
  for (let i = 0; i < 213; i++) {
    stepXenoTrialsMatchV96(match, 1 / 120, { right: i < 50, jump: i === 79 }, {});
    context.currentTime += 1 / 120;
    if (i % 4 === 3) { audio.observeState(match); audio.observeState(match); }
  }
  for (const cue of ['step','brake','jump','land']) assert.equal(audio.getState().counts[cue], 1, cue);
  audio.stop();
});
test('Cadence • Web Audio allocation failures disconnect the partial graph and leave gameplay available', () => {
  const { audio, context, step } = packet();
  context.createBuffer = () => { throw new Error('no buffer'); };
  const view = step(0); assert.equal(view.scoreV256.active, false); assert.ok(view.humActive);
  audio.stop();
  assert.ok(context.nodes.every(node => !node.target));
});
test('Cadence • audio diagnostics round-trip before unlock and after effects, including the train without a fighter', () => {
  const { audio, step, state } = packet();
  const check = () => assert.deepEqual(JSON.parse(JSON.stringify(audio.getState())), audio.getState());
  check();
  state.config.stageId = 'xt254-orsay';
  state.tick = 239;
  step(0); step(2); check();
  assert.equal(audio.getState().counts.beacon, 1);
  step(1, ['parry-v208']); check();
  audio.stop(); check();
});
