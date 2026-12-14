import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as STEP,
  setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { createXenoTrialsPracticeV207 } from '../src/xeno-trials-practice-v207.js';
import { getXenoTrialsSandboxConfigV208 } from '../src/xeno-trials-practice-v208.js';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { createXenoTrialsLabPressureV256 } from '../src/xeno-trials-lab-pressure-v256.js';
import { describeXenoTrialsPressureAttemptV256 as describe, getXenoTrialsLabPressureHudV256 as hud,
  renderXenoTrialsLabPressureV256 as render } from '../src/xeno-trials-lab-pressure-ui-v256.js';

const settings = { playerId: 'warrior', opponentId: 'warrior', behavior: 'idle', readySupers: true, roundSeconds: 120 };
function lab(playerId = settings.playerId) {
  const options = { ...settings, playerId };
  const match = createXenoTrialsMatchV96({ ...getXenoTrialsSandboxConfigV208(options), introSeconds: 0 });
  const practice = createXenoTrialsPracticeV207('sandbox', match, options);
  const pressure = createXenoTrialsLabPressureV256(match);
  const [player, dummy] = match.fighters;
  function tick(input = {}) {
    const previous = match.tick;
    stepXenoTrialsMatchV96(match, STEP, input, pressure.beforeStep() ?? practice.opponentInput(input));
    pressure.afterStep();
    practice.observe(input, previous !== match.tick);
  }
  function until(condition, controls = () => ({})) {
    for (let n = 0; n < 600; n++) {
      if (condition()) return;
      tick(controls());
    }
    assert.fail(JSON.stringify(pressure.view()));
  }
  function open() {
    until(() => !player.attack && !dummy.stun && gap(player, dummy) <= 4, () => ({ right: true }));
    tick({ light: true });
    until(() => pressure.view().current);
  }
  function attempt(mode, delay, follow) {
    assert.ok(pressure.configure(mode, delay));
    open();
    const number = pressure.view().current.number;
    until(() => pressure.view().history[0]?.number === number, () => player.attack ? {} : follow);
    return pressure.view().history[0];
  }
  return { match, pressure, tick, until, open, attempt };
}

test('native steps identify the first opening and distinguish a low bypass from a late guard', () => {
  const low = { crouch: true, light: true };
  const guarded = lab().attempt('crouch', 12, low);
  assert.equal(guarded.outcome, 'blocked');
  assert.equal(guarded.hits, 1);
  assert.equal(guarded.damage, 14);
  assert.equal(guarded.contactDamage, 1);
  assert.equal(guarded.openingTick - guarded.lastHitTick, 16);
  assert.equal(guarded.responseTick - guarded.openingTick, 12);
  assert.equal(guarded.freeTicks, guarded.endTick - guarded.openingTick + 1);
  const bypass = lab().attempt('stand', 0, low);
  assert.equal(bypass.outcome, 'through');
  assert.equal(bypass.responseTick, bypass.openingTick);
  assert.equal(bypass.contactDamage, 17);
  const delayed = lab().attempt('stand', 36, { light: true });
  assert.equal(delayed.outcome, 'delayed');
  assert.equal(delayed.responseTick, null);
  assert.equal(delayed.freeTicks, 30);
});

test('the light reply must actually launch and can land, get blocked, be interrupted or trade', () => {
  const light = { light: true };
  const landed = lab().attempt('light', 0, light);
  assert.equal(landed.outcome, 'counter-hit');
  assert.equal(landed.contactDamage, 14);
  assert.equal(landed.freeTicks, 1);
  assert.equal(landed.responseTick, landed.openingTick);
  const blocked = lab().attempt('light', 12, { guard: true });
  assert.equal(blocked.outcome, 'counter-block');
  assert.equal(blocked.freeTicks, 13);
  assert.equal(lab().attempt('light', 24, light).outcome, 'interrupted');
  assert.equal(lab().attempt('light', 36, { heavy: true }).outcome, 'mixed');
});

test('multi-hit projectiles count an actual three-hit string before recovery, excluding residue', () => {
  function volley(control, mode = 'crouch') {
    const h = lab('drive-v123-fte-pathogen-queen-right-v13');
    assert.ok(h.pressure.configure(mode, 0));
    h.tick(control);
    h.until(() => h.pressure.view().history.length);
    return h.pressure.view().history[0];
  }
  const row = volley({ super: true });
  assert.equal(row.hits, 3);
  assert.equal(row.damage, 39);
  assert.equal(row.outcome, 'blocked');
  assert.equal(row.freeTicks, 12);
  const standing = volley({ super: true }, 'stand');
  assert.equal(standing.hits, 3);
  assert.equal(standing.damage, 39);
  assert.equal(standing.outcome, 'blocked');
  assert.equal(standing.openingTick, row.openingTick);
  assert.equal(standing.freeTicks, 8);
  assert.equal(row.endTick - standing.endTick, 4, 'the same volley contacts the standing guard earlier');
  const residue = volley({ special: true });
  assert.equal(residue.outcome, 'mixed');
  assert.equal(residue.hits, 3);
  assert.equal(residue.damage, 45);
});

test('off is transparent, pauses and unaccepted steps never spend delay, discontinuities discard a reading', () => {
  const { pressure: p, match, tick, open, until } = lab();
  assert.equal(p.beforeStep(), undefined);
  assert.equal(p.view().rewardEligible, false);
  assert.equal(hud(p.view()), null);
  for (const pair of [['guard', 0], ['light', -1], ['light', '6'], ['stand', NaN], ['off', 120]])
    assert.equal(p.configure(...pair), false);
  assert.ok(p.configure('crouch', 24));
  open();
  until(() => p.view().current.freeTicks === 6);
  const snapshot = p.view();
  p.beforeStep();
  p.afterStep();
  p.afterStep();
  setXenoTrialsPausedV96(match, true);
  tick();
  assert.deepEqual(p.view(), snapshot);
  setXenoTrialsPausedV96(match, false);
  tick();
  assert.equal(p.view().current.freeTicks, 7);
  stepXenoTrialsMatchV96(match, STEP, {}, {});
  tick();
  assert.equal(p.view().current, null);
  assert.deepEqual(p.view().history, []);
});

test('one-second guard rearms, last five readings are detached, clear keeps settings and match intact', () => {
  const { pressure: p, attempt, match } = lab();
  for (let n = 0; n < 6; n++) {
    const row = attempt('stand', 6, {});
    assert.equal(row.outcome, 'unanswered');
    assert.equal(row.endTick - row.responseTick + 1, 120);
  }
  const view = p.view();
  assert.deepEqual(view.history.map(row => row.number), [6, 5, 4, 3, 2]);
  view.history[0].hits = 800;
  assert.equal(p.view().history[0].hits, 1);
  const before = JSON.stringify(match);
  p.reset();
  assert.equal(JSON.stringify(match), before);
  assert.equal(p.view().mode, 'stand');
  assert.equal(p.view().delayTicks, 6);
  assert.equal(p.view().history.length, 0);
});

test('English and French HUD, controls and results identify the current reaction only', () => {
  const { pressure: p, attempt } = lab();
  const row = attempt('stand', 12, { light: true });
  assert.match(hud(p.view(), 'en').cue, /Follow-up blocked · Opening 30 steps/);
  assert.match(hud(p.view(), 'fr').cue, /Suite bloquée · Ouverture 30 pas/);
  assert.match(describe(row, 'en'), /Standing guard \+12 · 1 hit · 14 HP · Recovery \+16/);
  assert.match(describe(row, 'fr'), /Garde debout \+12 · 1 coup · 14 PV · Reprise \+16/);
  assert.match(render('en'), /12 steps · 100 ms/);
  assert.match(render('fr'), /36 pas · 300 ms/);
  p.configure('light', 0);
  assert.equal(hud(p.view(), 'fr').cue, 'Cible prête');
  assert.equal(hud(p.view(), 'en').cue, 'Target ready');
  assert.equal(p.view().history.length, 1);
});

// Only the host clock, empty gamepad list, image decoding, canvas and DOM are
// doubles. Each accepted input, pause and saved sequence uses the public runtime.
async function runtimeLab(t, sandbox = true) {
  const node = { addEventListener() {}, removeEventListener() {} };
  const document = { ...node, hidden: false, hasFocus: () => true };
  const gradient = () => ({ addColorStop() {} });
  const context = new Proxy({ globalAlpha: 1, measureText: () => ({ width: 32 }),
    createLinearGradient: gradient, createRadialGradient: gradient }, { get: (target, key) => target[key] ?? (() => {}) });
  const canvas = { ...node, tagName: 'CANVAS', ownerDocument: document, width: 800, height: 600, getContext: () => context,
    closest: () => null, setAttribute() {}, focus() { document.activeElement = this; } };
  canvas.focus();
  let now = 0, serial = 0;
  const queue = new Map(), writes = [], rewards = [];
  const runtime = createXenoTrialsRuntimeV96({
    window: node, document, canvas, controlsRoot: canvas, getGamepads: () => [], audioEnabled: false,
    config: sandbox ? { ...getXenoTrialsSandboxConfigV208(settings), introSeconds: 0 }
      : { playerId: 'warrior', opponentId: 'runner', introSeconds: 0 },
    ...(sandbox ? { practiceV207: 'sandbox', practiceSandboxV208: settings } : {}),
    labOwnerV238: 'pressure-lab', onLabSequenceBankV238(bank) { writes.push(bank); return true; },
    loadImage: async src => ({ complete: true, naturalWidth: 1024, naturalHeight: 1024, src }),
    requestAnimationFrame(fn) { queue.set(++serial, fn); return serial; },
    cancelAnimationFrame(id) { queue.delete(id); },
    onResult: value => rewards.push(value), onCheckpoint: value => rewards.push(value)
  });
  t.after(() => runtime.stop());
  function until(condition) {
    for (let i = 0; i < 1000; i++) {
      if (condition(runtime.getState())) return;
      now += 1000 / 120;
      const callbacks = [...queue.values()];
      queue.clear();
      for (const fn of callbacks) fn(now);
    }
    assert.fail('Runtime did not reach expected phase ' + JSON.stringify(runtime.getState().presentation));
  }
  assert.equal(await runtime.start(), true);
  runtime.skipSequence();
  until(state => sandbox ? state.tick >= 4 : !state.presentation.blocksSimulation);
  return { runtime, until, writes, rewards };
}

test('free lab routes native live inputs and single-frame guard through the same probe, keeps recording separate', async t => {
  const { runtime: r, until, writes, rewards } = await runtimeLab(t);
  const state = () => r.getState();
  assert.equal(r.setLabPressureV256('crouch', 6), false);
  assert.equal(r.pause(), true);
  assert.ok(r.setLabPressureV256('crouch', 6));
  assert.ok(r.labSequenceActionV238('record', { slot: 0 }));
  assert.ok(r.resume());
  r.setInput('right', true);
  until(s => gap(...s.fighters) <= 6);
  r.setInput('right', false);
  r.setInput('light', true);
  until(s => s.labPressureV256.current);
  r.setInput('light', false);
  assert.equal(r.clearLabPressureV256(), false);
  assert.ok(r.pause());
  const start = state().tick;
  assert.ok(r.labSequenceActionV238('stop'));
  assert.ok(r.labSequenceActionV238('commit'));
  assert.equal(writes.length, 1);
  assert.equal(r.labSequenceActionV238('play', { slot: 0 }), false);
  for (let n = 0; n < 26; n++) assert.ok(r.stepLabFrameV236());
  const guarded = state();
  assert.equal(guarded.tick, start + 26);
  assert.equal(guarded.paused, true);
  assert.equal(guarded.fighters[1].guard, true);
  const { openingTick, responseTick } = guarded.labPressureV256.current;
  assert.equal(responseTick - openingTick, 6);
  r.resume();
  until(s => s.tick >= guarded.tick + 3);
  r.pause();
  assert.ok(r.stepLabFrameV236());
  assert.equal(state().fighters[1].guard, true);
  const before = state();
  assert.ok(r.clearLabPressureV256());
  assert.equal(state().labPressureV256.current, null);
  assert.deepEqual(state().fighters, before.fighters);
  assert.ok(r.setLabPressureV256('off', 0));
  assert.ok(r.labSequenceActionV238('play', { slot: 0 }));
  assert.equal(r.setLabPressureV256('stand', 0), false);
  assert.ok(r.labSequenceActionV238('stop-play'));
  assert.ok(r.setLabPressureV256('light', 0));
  r.stop();
  assert.equal(r.setLabPressureV256('stand', 12), false);
  assert.equal(r.clearLabPressureV256(), false);
  assert.equal(writes.length, 1);
  assert.deepEqual(rewards, []);
});

test('a standard match has no probe, including while paused', async t => {
  const { runtime } = await runtimeLab(t, false);
  assert.ok(runtime.pause());
  assert.equal(Object.hasOwn(runtime.getState(), 'labPressureV256'), false);
  assert.equal(runtime.setLabPressureV256('stand', 0), false);
  assert.equal(runtime.clearLabPressureV256(), false);
});
