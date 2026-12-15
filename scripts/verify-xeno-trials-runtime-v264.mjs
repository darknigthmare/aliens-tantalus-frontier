import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V264 as frames } from '../src/xeno-trials-painted-atlas-v264.js';

// The arena and Commands use separate canvases. Track their actual crops,
// translations and reflections independently of the runtime's pose receipts.
function surface(width, height) {
  const canvas = { width, height }, draws = [], stack = [], transforms = [];
  const gradient = () => ({ addColorStop() {} });
  const context = new Proxy({
    canvas, globalAlpha: 1, measureText: text => ({ width: String(text).length * 7 }),
    createLinearGradient: gradient, createRadialGradient: gradient,
    save() { stack.push(this.globalAlpha); }, restore() { this.globalAlpha = stack.pop(); },
    translate(x, y) { transforms.push(['translate', x, y]); }, scale(x, y) { transforms.push(['scale', x, y]); },
    drawImage(texture, ...args) { draws.push({ path: texture?.src, args, transforms: transforms.slice(-4) }); }
  }, { get: (target, key) => target[key] ?? (() => {}) });
  return { canvas, context, draws, stack, reset() { draws.length = transforms.length = 0; } };
}
const images = new Map();
function png(path) {
  if (!images.has(path)) {
    const bytes = readFileSync(new URL(`..${path}`, import.meta.url));
    assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a', path);
    images.set(path, { src: path, complete: true, naturalWidth: bytes.readUInt32BE(16), naturalHeight: bytes.readUInt32BE(20) });
  }
  return images.get(path);
}
async function duel(t, id, slot, sheet, fallback) {
  const arena = surface(1000, 560), window = new EventTarget();
  const document = Object.assign(new EventTarget(), { hidden: false, hasFocus: () => true });
  const canvas = Object.assign(new EventTarget(), arena.canvas, { tagName: 'CANVAS', ownerDocument: document,
    getContext: () => arena.context, closest: () => null, setAttribute() {}, focus() { document.activeElement = this; },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 560 }) });
  canvas.focus();
  const queue = new Map(), requests = [], loaded = new Set(), errors = [];
  let serial = 0, now = 0;
  const runtime = createXenoTrialsRuntimeV96({
    window, document, canvas, controlsRoot: Object.assign(new EventTarget(), { contains: node => node === canvas }),
    config: { playerId: slot ? 'runner' : id, opponentId: slot ? id : 'runner', seed: 264,
      introSeconds: 0, stageId: 'containment-deck', roundsToWin: 1, roundSeconds: 180,
      exhibitionV232: { mode: 'duel', controls: 'local', assists: false } },
    audioEnabled: false, reducedMotion: false, recordReplayV232: false, getGamepads: () => [],
    requestAnimationFrame(fn) { queue.set(++serial, fn); return serial; }, cancelAnimationFrame: key => queue.delete(key),
    async loadImage(path) {
      requests.push(path);
      if (fallback && path === sheet) throw new Error('Deliberate loss of the V264 combat sheet');
      try { const texture = png(path); loaded.add(path); return texture; }
      catch (error) { errors.push(error.message); throw error; }
    }
  });
  // The game accepts optional art failures. No unplanned omission is valid here.
  t.after(() => { runtime.stop(); assert.deepEqual(errors, []); });
  function tick(ms = 1000 / 60) {
    arena.reset(); now += ms;
    const pending = [...queue.values()]; queue.clear();
    assert.ok(pending.length);
    for (const callback of pending) callback(now);
    assert.equal(arena.stack.length, 0);
    return runtime.getState();
  }
  function key(code, down = true) {
    const event = new Event(down ? 'keydown' : 'keyup', { cancelable: true });
    Object.defineProperties(event, { code: { value: code }, target: { value: canvas } });
    window.dispatchEvent(event);
  }
  assert.equal(await runtime.start(), true);
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(requests.includes(sheet));
  assert.equal(loaded.has(sheet), !fallback);
  runtime.skipSequence();
  let state = tick(200);
  for (let n = 0; n < 600 && state.presentation.blocksSimulation; n++) state = tick(200);
  assert.equal(state.presentation.blocksSimulation, false);
  assert.equal(tick().phase, 'active');
  return { key, tick, runtime, arena, requests, queue };
}

const phases = ['windup', 'contact', 'recovery'];
const keys = [
  { light: 'KeyJ', heavy: 'KeyK', low: 'KeyJ', crouch: 'KeyC', 'anti-air': 'KeyU', jump: 'KeyZ' },
  { light: 'Numpad1', heavy: 'Numpad2', low: 'Numpad1', crouch: 'Numpad7', 'anti-air': 'Numpad9', jump: 'ArrowUp' }
];
function assertDraw(draw, frame, actor, origin) {
  const scale = getXenoTrialsRenderMetricsV110(actor.id, actor.variant).visibleHeight / frame.statureHeight;
  const flip = actor.attack.facing === frame.sourceFacing ? 1 : -1;
  const [, , w, h] = frame.sourceRect;
  assert.equal(draw.path, frame.path);
  assert.deepEqual(draw.args, [...frame.sourceRect, -frame.rootX * scale, -frame.rootY * scale, w * scale, h * scale]);
  assert.deepEqual(draw.transforms.slice(-2), [['translate', ...origin], ['scale', flip, 1]]);
}

// Pause on the first active frame. Scrubbing the illustration must neither
// advance the native attack nor paint on the arena or schedule another frame.
function inspect(h, slot, kind, spec, rows, fallback) {
  const { runtime, arena, key, requests, queue } = h;
  const escape = () => { key('Escape'); key('Escape', false); };
  assert.equal(runtime.inspectMotionV264(slot, kind), null);
  escape();
  const paused = runtime.getState(), actor = paused.fighters[slot], preview = surface(720, 312);
  assert.ok(paused.paused && actor.attack?.kind === kind);
  const before = structuredClone(paused), counts = () => [arena.draws.length, requests.length, ...queue.keys()];
  const jobs = counts();
  assert.equal(runtime.inspectMotionV264(2, kind), null);
  assert.equal(runtime.inspectMotionV264(slot, 'invalid'), null);
  const motion = runtime.inspectMotionV264(slot, kind);
  const times = [spec.startup, spec.active, spec.recovery].map(n => Math.round(n * 1000));
  assert.equal(motion.illustrated, !fallback);
  assert.deepEqual(motion.times, times);
  assert.equal(motion.duration, times.reduce((sum, n) => sum + n));
  assert.equal(motion.cost, spec.cost);
  for (const ms of [-1, motion.duration, NaN]) {
    assert.equal(motion.phaseAt(ms), -1);
    assert.equal(motion.draw(preview.context, ms), null);
  }
  assert.equal(preview.draws.length, 0);
  let projection;
  for (const k of [2, 0, 1]) {
    const start = times.slice(0, k).reduce((sum, n) => sum + n, 0);
    for (const ms of [start, start + times[k] - 1]) {
      preview.reset();
      assert.equal(motion.phaseAt(ms), k);
      const receipt = motion.draw(preview.context, ms);
      assert.equal(preview.stack.length, 0);
      assert.equal(preview.draws.length, 1);
      const [draw] = preview.draws;
      if (fallback) {
        assert.deepEqual(receipt, { reference: true });
        const art = getXenoTrialsArtV96(actor.id, actor.variant);
        assert.equal(draw.path, art.path);
        assert.deepEqual(draw.args.slice(0, 4), [0, 0, art.sourceWidth, art.sourceHeight]);
      } else {
        assert.equal(receipt.poseV240.phase, phases[k]);
        assertDraw(draw, rows[k], actor, [0, 0]);
        assert.equal(draw.transforms.length, 4);
        projection ??= draw.transforms.slice(0, 2);
        assert.deepEqual(draw.transforms.slice(0, 2), projection);
      }
    }
  }
  assert.deepEqual(counts(), jobs);
  assert.deepEqual(runtime.getState(), before);
  escape();
  assert.equal(runtime.inspectMotionV264(slot, kind), null);
  assert.equal(runtime.getState().paused, false);
}

async function play(t, id, kind, slot, fallback = false) {
  const rows = phases.map(phase => frames.find(f => f.fighterId === id && f.action === kind && f.phase === phase));
  const sheet = rows[0].path;
  assert.ok(rows.every(f => f.path === sheet && f.profileId === getXenoTrialsArtV96(id).profileId));
  const h = await duel(t, id, slot, sheet, fallback);
  h.key('KeyD'); h.key('ArrowLeft');
  let state = h.tick(200);
  for (let n = 0; n < 30 && getXenoTrialsBodyGapV105(...state.fighters) > 10; n++) state = h.tick(200);
  assert.ok(getXenoTrialsBodyGapV105(...state.fighters) <= 10);
  h.key('KeyD', false); h.key('ArrowLeft', false);
  const initialHP = state.fighters[1 - slot].hp;
  const input = keys[slot], jump = keys[1 - slot].jump;
  const spec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(id), kind, XENO_TRIALS_ATTACKS_V96[kind]);
  const seen = new Set(), trajectory = [];
  let airborneHit = false;
  if (kind === 'low') h.key(input.crouch);
  h.key(input[kind]);
  for (let n = 0; n < 120; n++) {
    if (kind === 'anti-air' && n === 3) h.key(jump);
    state = h.tick();
    if (n === 1) {
      h.key(input[kind], false);
      if (kind === 'low') h.key(input.crouch, false);
    }
    if (kind === 'anti-air' && n === 4) h.key(jump, false);
    const actor = state.fighters[slot], attack = actor.attack;
    const draws = h.arena.draws.filter(d => d.path === sheet);
    trajectory.push([state.tick, ...state.fighters.map(a => [a.hp, a.x, a.y, a.attack?.age, a.stats.hits])]);
    if (!attack) {
      assert.equal(draws.length, 0);
      if (seen.size) break;
      continue;
    }
    assert.equal(attack.kind, kind);
    assert.equal(attack.facing, slot ? -1 : 1);
    if (attack.hit && state.fighters[1 - slot].y > 0) airborneHit = true;
    const k = attack.age < spec.startup ? 0 : attack.age < spec.startup + spec.active ? 1 : 2;
    const view = state.rigViewsV154.find(v => v.side === actor.side);
    assert.equal(draws.length, fallback ? 0 : 1, rows[k].id);
    if (!fallback) {
      assert.equal(view.poseV240.phase, phases[k]);
      assert.equal(view.poseV240.support[1], 450 - actor.y);
      assertDraw(draws[0], rows[k], actor, view.poseV240.support);
    } else {
      assert.ok(!view?.poseV240);
      assert.ok(h.arena.draws.some(draw => draw.path === getXenoTrialsArtV96(id).path));
    }
    if (k === 1 && !seen.has(k)) inspect(h, slot, kind, spec, rows, fallback);
    seen.add(k);
  }
  assert.deepEqual([...seen], [0, 1, 2]);
  assert.equal(state.fighters[slot].attack, null);
  assert.ok(state.fighters[1 - slot].hp < initialHP);
  if (kind === 'anti-air') assert.ok(airborneHit);
  return trajectory;
}

for (const slot of [0, 1]) {
  for (const [id, kind] of [['import-engineer-wararmor', 'light'], ['import-engineer-woman', 'heavy'],
    ['import-green-alien-king', 'light'], ['import-alien-king-from-alien-extemrination', 'low'],
    ['import-xeno-kingrogue', 'low'], ['import-xeno-spacejokeygiant', 'anti-air']]) {
    const fallback = kind === 'heavy';
    test(`V264 P${slot + 1} ${id} ${kind} in play and pause${fallback ? ' with and without the sheet' : ''}`, async t => {
      const baseline = await play(t, id, kind, slot);
      if (fallback) assert.deepEqual(await play(t, id, kind, slot, true), baseline);
    });
  }
}
