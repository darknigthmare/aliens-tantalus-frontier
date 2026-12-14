import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { XENO_TRIALS_ACCENTS_V257 as motifs, getXenoTrialsAccentSoundV257 as tune,
  getXenoTrialsAccentWaveV257 as wave } from '../src/xeno-trials-accents-v257.js';
import { createXenoTrialsAudioV189 as controller, XENO_TRIALS_AUDIO_LIMITS_V189 as limits } from '../src/xeno-trials-audio-v189.js';
import { getXenoTrialsSoundV255 as spatial } from '../src/xeno-trials-soundscape-v255.js';
import { XENO_TRIALS_FIGHTERS_V96 as roster } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRiposteV208 } from '../src/xeno-trials-ripostes-v208.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  XENO_TRIALS_STEP_V96 as STEP, getXenoTrialsSnapshotV96 as snapshot } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { createXenoTrialsPracticeV207 } from '../src/xeno-trials-practice-v207.js';
import { getXenoTrialsSandboxConfigV208 } from '../src/xeno-trials-practice-v208.js';
import { beginXenoTrialsV96 as begin, createXenoTrialsProgressV96 as profile } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_CLASH_V233 as clash } from '../src/xeno-trials-clash-v233.js';
import { XENO_TRIALS_HORDE_ECHO_V257 as programs, getXenoTrialsHordeEchoV257 as echo } from '../src/xeno-trials-horde-echo-v257.js';

// Only the host clock and output are doubles. Keep the actual graph, automation
// commands and PCM, including the path used when optional nodes are unavailable.
function sink(tonesOnly = false) {
  const nodes = [], sources = [];
  function param() {
    return { value: 1, changes: [], cancelScheduledValues(at) { this.changes.push(['cancel', at]); },
      setValueAtTime(n, at) { this.changes.push(['set', n, at]); this.value = n; },
      linearRampToValueAtTime(n, at) { this.changes.push(['ramp', n, at]); },
      exponentialRampToValueAtTime(n, at) { this.changes.push(['exp', n, at]); } };
  }
  function node(props) {
    const n = { ...props, connect(target) { this.target = target; }, disconnect() { this.target = null; } };
    nodes.push(n); return n;
  }
  function source(props) {
    const n = node({ ...props, start(at) { this.startedAt = at; }, stop(at) { this.stoppedAt = at; } });
    sources.push(n); return n;
  }
  return { state: 'running', currentTime: 0, nodes, sources, destination: {},
    createGain: () => node({ gain: param() }), createOscillator: () => source({ frequency: param() }),
    ...(!tonesOnly && {
      createStereoPanner: () => node({ pan: param() }),
      createBufferSource: () => source({ playbackRate: param() }),
      createBuffer(channels, length, rate) {
        assert.equal(channels, 1); assert.equal(rate, 24000);
        const data = new Float32Array(length);
        return { duration: length / rate, getChannelData: () => data };
      }
    }) };
}
const digest = data => createHash('sha256').update(data).digest('hex');
const actor = { side: 'player', id: 'warrior', hp: 200, x: 330, y: 0 };
function packets({ tones = false, ...settings } = {}) {
  const ctx = sink(tones);
  const state = { tick: 0, serial: 0, phase: 'active', round: 1, fighters: [actor],
    config: { stageId: 'reactor-ring', matchId: 'accents', seed: 257 } };
  const audio = controller({ audioContext: ctx, ambience: false, ...settings });
  const send = (delta, events = [], options = {}) => {
    state.tick += delta; ctx.currentTime += delta * STEP;
    state.events = events.map(e => ({ tick: state.tick, ...e, id: ++state.serial }));
    audio.observeState(state, options);
    return audio.getState();
  };
  send(0);
  return { ctx, audio, state, send };
}

const warning = { type: 'horde-echo-warning-v257', wave: 1, x: 300, side: 'right', startTick: 181, endTick: 481 };
const open = { type: 'horde-echo-open-v257', wave: 1, x: 300, side: 'right' };
const receipt = outcome => ({ type: 'horde-echo-v257', outcome, wave: 1, x: 720, side: 'right',
  stamina: outcome === 'locked' ? 17 : outcome === 'drained' ? -12 : 0, held: outcome === 'locked' ? 243 : 0 });
const intercept = { type: 'horde-echo-intercept-v257', count: 3, wave: 1, x: 645 };
const echoCues = [[warning, 'echoWarning'], [open, 'echoOpen'], [intercept, 'echoIntercept'],
  [receipt('locked'), 'echoLocked'], [receipt('evaded'), 'echoEvaded'], [receipt('drained'), 'echoDrained']];

test('V257 • 31 deterministic waveforms, bounded transients and cache across all six materials', () => {
  const a = sink(), b = sink(), hashes = new Set(), families = new Set(roster.map(f => f.family));
  const buffers = new Set();
  assert.equal(families.size, 6);
  assert.equal(Object.keys(motifs).length, 16);
  for (const cue of Object.keys(motifs)) for (const family of families) {
    const spec = { cue, family }, pcm = wave(a, spec), other = wave(b, spec);
    assert.equal(wave(a, spec), pcm);
    assert.notEqual(pcm, other);
    assert.ok(pcm.duration > .1 && pcm.duration <= .55);
    buffers.add(pcm);
    const samples = pcm.getChannelData(0);
    assert.ok(samples.every(n => Number.isFinite(n) && Math.abs(n) < .216));
    assert.ok(samples.some(n => Math.abs(n) > .09));
    assert.equal(Math.abs(samples[0]) + Math.abs(samples.at(-1)), 0);
    const hash = digest(samples);
    assert.equal(digest(other.getChannelData(0)), hash);
    hashes.add(hash);
  }
  assert.equal(hashes.size, 31);
  assert.equal(buffers.size, 31);
  assert.equal(wave(a, { cue: 'unknown' }), null);
  assert.ok(limits.maxVoices * .216 * .26 < .45, 'headroom for eight simultaneous accents on a full effects bus');
});

test('V257 • the roster uses each actor’s own counter timing, force and material', () => {
  const settings = new Set();
  assert.equal(roster.length, 202);
  for (const f of roster) {
    assert.ok(getXenoTrialsRiposteV208(f));
    const state = { fighters: [{ ...actor, id: f.id }] };
    const event = { type: 'attack', kind: 'super-riposte', side: 'player' };
    const launch = tune(spatial('riposte', event, state), event, state);
    const guard = tune(spatial('parry', event, state), event, state);
    assert.equal(guard.rate, launch.rate);
    assert.equal(guard.family, f.family);
    assert.ok(launch.rate >= .8 && launch.rate <= 1.2);
    settings.add(launch.family + '/' + launch.rate);
  }
  assert.ok(settings.size >= 140);
});

test('V257 • six Echo cues route individually in PCM, mono fallback and tactical mix', () => {
  for (const tones of [false, true]) for (const tacticalMix of [false, true]) {
    const { ctx, audio, send, state } = packets({ tones, tacticalMix });
    for (const [event, cue] of echoCues) {
      const view = send(140, [event]);
      const source = ctx.sources.at(-1);
      assert.equal(view.counts[cue], 1);
      assert.equal(view.resonanceV255.last.cue, cue);
      assert.equal(Boolean(source.frequency), tones);
      assert.equal(source.startedAt, ctx.currentTime);
      if (!tones) assert.equal(source.target.gain.value, 1);
      audio.observeState(state);
      assert.equal(audio.getState().counts[cue], 1);
    }
    const ignored = send(150, [receipt('cancelled'), { ...intercept, count: 0 }]);
    assert.equal(ignored.emittedCues, 6);
    audio.stop();
    assert.ok(ctx.nodes.every(n => !n.target));
  }
});

test('V257 • camera anchors the signal independent of sweep direction, including a centered start', () => {
  const { ctx, audio, send } = packets();
  for (const cue of [warning, open]) for (const side of ['right', 'left']) {
    for (const x of [720, 600, 340]) {
      const view = send(150, [{ ...cue, x, side }], { camera: { center: 600, zoom: 1.5 } });
      const source = ctx.sources.at(-1), pan = source.target.target.pan;
      const initial = (x - 600) * 1.5 / 500 * .72;
      assert.equal(view.resonanceV255.last.pan, initial);
      assert.equal(pan.changes[0][1], initial);
      const [op, end, at] = pan.changes.at(-1);
      assert.equal(op, 'ramp');
      assert.equal(Math.sign(end - initial), side === 'left' ? -1 : 1);
      assert.ok(Math.abs(end) <= .8);
      assert.equal(at, ctx.currentTime + source.buffer.duration);
    }
  }
  audio.stop();
});

test('V257 • sliding budget reserves a defensive answer, Echo and final verdict under crowd load', () => {
  const rush = [{ type: 'attack', kind: 'heavy' }, { type: 'block' },
    ...Array.from({ length: 40 }, () => ({ type: 'hit', damage: 7, side: 'opponent' }))];
  for (const tones of [false, true]) {
    const { ctx, audio, state, send } = packets({ tones, ambience: true });
    const recent = [];
    let previous = 0;
    for (let tick = 1; tick <= 240; tick++) {
      const rows = [...rush];
      if (tick === 90 || tick === 210) rows.push({ type: 'parry-v208', side: 'player' });
      if (tick === 95) rows.push(warning);
      if (tick === 235) rows.push(open);
      if (tick === 240) {
        state.phase = 'match-over'; state.result = { completed: true, winner: 'player' };
        rows.push({ type: 'match-end', winner: 'player' });
      }
      const view = send(1, rows), count = view.emittedCues - previous;
      assert.ok(count <= limits.maxCuesPerObservation);
      assert.ok(view.activeVoices <= limits.maxVoices);
      recent.push(count); if (recent.length > limits.ticksPerSecond) recent.shift();
      const sum = recent.reduce((a, b) => a + b, 0);
      assert.equal(view.accentsV257.recentCues, sum);
      assert.ok(sum <= limits.maxCuesPerSecond);
      previous = view.emittedCues;
    }
    const view = audio.getState();
    for (const key of ['echoWarning', 'echoOpen', 'victory']) assert.equal(view.counts[key], 1, key);
    assert.equal(view.counts.parry, 2);
    assert.ok(view.suppressedCues > 9000);
    audio.stop();
    assert.ok(ctx.nodes.every(n => !n.target));
  }
});

test('V257 • an admitted alert lowers existing effects, preserving their individual gain and releasing the submix', () => {
  const { ctx, send, audio } = packets();
  send(1, [{ type: 'hit', side: 'opponent', damage: 9 }]);
  const localGain = ctx.sources[0].target, background = localGain.target;
  assert.equal(localGain.gain.value, 1);
  assert.equal(send(1, [open]).accentsV257.backgroundReduced, true);
  const alert = ctx.sources.at(-1);
  assert.equal(alert.target.gain.value, 1);
  assert.notEqual(alert.target.target, background);
  const ramps = background.gain.changes.filter(row => row[0] === 'ramp');
  assert.deepEqual(ramps.map(row => row[1]), [.39, 1]);
  assert.ok(ramps[1][2] > ramps[0][2]);
  assert.equal(send(35).accentsV257.backgroundReduced, false);
  audio.stop();
  assert.ok(ctx.nodes.every(n => !n.target));
});

test('V257 • stale, blurred, muted and primed alerts cannot catch up after a pause or seek', () => {
  const { send, audio, state } = packets();
  send(1, [warning], { focused: false });
  audio.setEnabled(false); send(180, [open]); audio.setEnabled(true);
  audio.pause(); send(300, [receipt('locked')]); audio.resume(state);
  send(90, [{ ...warning, tick: 481 }]);
  audio.observeState({ ...state, tick: 1, events: [warning] });
  assert.equal(audio.getState().emittedCues, 0);
  assert.equal(audio.getState().activeVoices, 0);
  assert.equal(send(1, [warning]).counts.echoWarning, 1);
  audio.pause();
  state.tick = 1;
  state.serial = 0;
  state.events = [];
  audio.resume(state);
  assert.equal(audio.getState().accentsV257.recentCues, 0);
  assert.equal(send(1, [warning]).counts.echoWarning, 2);
  audio.stop();
});

// Integration below uses the native event ring from ordinary controls. Observe
// engine snapshots too, so the detached replay presentation must retain the
// pre-push contact metadata needed to distinguish a landed counter.
function run(t, match, practice) {
  const ctx = sink(), audio = controller({ audioContext: ctx, initialSnapshot: match });
  t.after(() => { audio.stop(); assert.ok(ctx.nodes.every(n => !n.target)); });
  const counts = () => audio.getState().counts;
  function tick(a = {}, b = {}) {
    step(match, STEP, a, match.hordeV180 ? undefined : b);
    practice?.observe(a, true);
    ctx.currentTime += STEP;
    const fresh = match.events.at(-1)?.tick === match.tick;
    if (fresh) {
      const state = snapshot(match), before = JSON.stringify(state);
      audio.observeState(state);
      assert.equal(JSON.stringify(state), before);
    } else audio.observeState(match);
  }
  function until(check, a, b, limit = 500) {
    for (let n = 0; n < limit && !check(); n++) tick(a, b);
    assert.ok(check(), 'expected simulation state before tick ' + match.tick);
  }
  return { tick, until, counts, audio };
}

test('V257 • actual counters distinguish parry, wind-up and impact, including a guarded response', t => {
  const options = { playerId: 'drive-v123-fte-pathogen-queen-right-v13', opponentId: 'runner',
    behavior: 'idle', readySupers: true };
  for (const guard of [false, true]) {
    const m = create({ ...getXenoTrialsSandboxConfigV208(options), introSeconds: 0 });
    const { until, tick, counts } = run(t, m, createXenoTrialsPracticeV207('sandbox', m, options));
    until(() => gap(...m.fighters) <= 12, { right: true });
    tick({}, { light: true });
    for (let n = 0; n < 7; n++) tick();
    until(() => m.fighters[0].parryV208?.openingId, { parry: true }, {}, 8);
    assert.equal(counts().parry, 1);
    assert.equal(counts().riposte, 0);
    tick({ guard: true, super: true });
    assert.equal(counts().riposte, 1);
    assert.equal(counts().riposteHit, 0);
    until(() => m.fighters[0].stats.hits === 1, {}, { guard }, 65);
    assert.equal(counts().riposteHit, guard ? 0 : 1);
    assert.equal(counts().block, guard ? 1 : 0);
    assert.equal(counts().hit, 0, 'a confirmed answer must not double-trigger the stock contact sound');
  }
});

test('V257 • native ground and air clashes signal engagement, timing and neutral release', t => {
  for (const jump of [false, true]) for (const tie of [false, true]) {
    const m = create({ introSeconds: 0, playerId: 'warrior', opponentId: 'warrior',
      exhibitionV232: { mode: 'duel', controls: 'local', playerTeam: [{ id: 'warrior' }], opponentTeam: [{ id: 'warrior' }],
        clashV233: { mode: 'timing', airHeavyV237: true } } });
    const { until, tick, counts } = run(t, m);
    until(() => gap(...m.fighters) <= 18, { right: true }, { left: true });
    tick();
    tick({ jump, heavy: true }, { jump, heavy: true });
    until(() => m.clashV233.active, {}, {}, 90);
    assert.equal(counts().clashAir, Number(jump));
    assert.equal(counts().clashGround, Number(!jump));
    for (let n = 0; n <= clash.maximumTicks && m.clashV233.active; n++) {
      const next = m.clashV233.active.elapsedTicks + 1;
      tick({ light: next === clash.targetTick }, { light: next === clash.targetTick + (tie ? 0 : 20) });
    }
    assert.equal(m.clashV233.lastResult.reason, tie ? 'tie' : 'timing');
    assert.equal(counts().clashTie, Number(tie));
    assert.equal(counts().clashResolve, Number(!tie));
  }
});

test('V257 • only the native intermediate verdict plays a round cue, never the terminal round', t => {
  for (const winner of ['player', 'opponent', 'draw']) {
    const draw = winner === 'draw', left = winner === 'player';
    const m = create({ introSeconds: 0, roundsToWin: 2, roundSeconds: 15, holdRoundTransition: true,
      playerId: 'warrior', opponentId: 'warrior', rulesV119: { initialHp: 1 } });
    const { tick, until, counts } = run(t, m);
    if (!draw) {
      until(() => gap(...m.fighters) <= 15, { right: true }, { left: true });
      tick({ heavy: left }, { heavy: !left });
    }
    until(() => m.phase === 'round-over', {}, {}, 1810);
    assert.equal(m.roundWinner, winner);
    assert.equal(counts().roundWin, Number(left));
    assert.equal(counts().roundLoss, Number(!draw && !left));
    assert.equal(counts().roundDraw, Number(draw));
    assert.equal(counts().victory + counts().defeat + counts().draw, 0);
  }
  const m = create({ playerId: 'warrior', opponentId: 'runner', introSeconds: 0, roundsToWin: 1,
    rulesV119: { initialHp: 1 } });
  const { tick, until, counts } = run(t, m);
  until(() => gap(...m.fighters) <= 15, { right: true }, { left: true });
  tick({ heavy: true });
  until(() => m.phase === 'match-over');
  assert.equal(counts().victory, 1);
  assert.equal(counts().roundWin, 0);
});

test('V257 • interruption, controller loss and conflicting verdicts cannot signal success', () => {
  const { send, audio, state } = packets();
  state.phase = 'round-over'; state.roundWinner = 'player'; state.roundReason = 'time';
  const result = send(1, [
    { type: 'clash-end-v233', reason: 'interrupted' }, { type: 'clash-end-v233', reason: 'pause' },
    { type: 'clash-end-v233', reason: 'controller-change' },
    { type: 'round-end', winner: 'opponent', reason: 'time', round: 1 },
    { type: 'round-end', winner: 'player', reason: 'time', round: 2 },
    { type: 'round-end', winner: 'player', reason: 'ko', round: 1 }
  ]);
  assert.equal(result.emittedCues, 0);
  audio.stop();
});

test('V257 • the three native Echo contracts warn, open and report the actual return at the beacon', t => {
  assert.equal(programs.length, 3);
  for (const { id } of programs) {
    const opened = begin(profile(), { playerId: 'warrior', activityV119: { branch: 'horde', id } });
    assert.equal(opened.applied, true);
    const m = create({ ...opened.config, introSeconds: 0 });
    const { tick, until, counts } = run(t, m);
    tick();
    const signal = m.events.find(e => e.type === warning.type);
    assert.ok(signal);
    assert.equal(counts().echoWarning, 1);
    until(() => m.tick === signal.startTick - 1);
    assert.equal(counts().echoOpen, 0);
    tick();
    assert.equal(counts().echoOpen, 1);
    until(() => m.tick === signal.endTick - 1);
    assert.equal(counts().echoEvaded + counts().echoLocked + counts().echoDrained, 0);
    tick();
    const result = m.events.find(e => e.type === 'horde-echo-v257');
    assert.equal(result.outcome, 'evaded');
    assert.equal(counts().echoEvaded, 1);
    assert.equal(counts().echoLocked + counts().echoDrained, 0);
  }
});


test('V257 • following the scan and waiting at its destination produce different live signals', t => {
  for (const follow of [true, false]) {
    const opened = begin(profile(), { playerId: 'warrior', activityV119: { branch: 'horde', id: programs[0].id } });
    assert.ok(opened.applied);
    const m = create({ ...opened.config, introSeconds: 0 });
    const { tick, counts } = run(t, m);
    tick();
    const { endTick } = m.events.find(e => e.type === warning.type);
    while (m.phase === 'active' && m.tick < endTick) {
      const view = echo(m), x = follow ? view.x : view.destination;
      const dx = x - m.fighters[0].x;
      tick({ left: dx < -8, right: dx > 8 });
    }
    const result = m.events.find(e => e.type === 'horde-echo-v257');
    assert.equal(result.outcome, follow ? 'locked' : 'drained');
    assert.equal(counts().echoLocked, Number(follow));
    assert.equal(counts().echoDrained, Number(!follow));
    assert.equal(counts().echoEvaded, 0);
  }
});

test('V257 • a live deflection in Archives remains audible over a full crowd at 20 observations per second', t => {
  const opened = begin(profile(), { playerId: 'warrior', activityV119: { branch: 'horde', id: programs[1].id } });
  assert.ok(opened.applied);
  const m = create({ ...opened.config, introSeconds: 0 });
  const ctx = sink(), audio = controller({ audioContext: ctx, initialSnapshot: m });
  t.after(() => audio.stop());
  let intercepted = false;
  // Lead the westbound strip in wave one, complete its charge and engage
  // the nearest survivor while the field catches a real hostile projectile.
  while (m.tick < 585 && !m.result) {
    const [player, ...others] = m.fighters;
    const view = echo(m), lead = view?.remaining && view.progress < 1;
    const nearest = others.sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
    const x = lead ? view.x - 450 : nearest?.x;
    const margin = lead ? 10 : 0;
    step(m, STEP, { left: x < player.x - margin, right: x > player.x + margin,
      heavy: m.tick % 54 === 0, light: m.tick % 54 === 27 });
    if (m.events.some(e => e.tick === m.tick && e.type === intercept.type && e.count > 0)) intercepted = true;
    if (m.tick % 6 === 0) {
      ctx.currentTime = m.tick * STEP;
      audio.observeState(m);
      if (intercepted) break;
    }
  }
  assert.ok(intercepted);
  assert.equal(audio.getState().counts.echoLocked, 1);
  assert.equal(audio.getState().counts.echoIntercept, 1);
});
