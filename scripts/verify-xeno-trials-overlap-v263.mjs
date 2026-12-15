import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsLegacyStrikeV263 } from '../src/xeno-trials-poses-v209.js';
import { XENO_TRIALS_PAINTED_FRAMES_V263 as frames } from '../src/xeno-trials-painted-atlas-v263.js';

// The runtime, camera, input owners and match clock run unmodified. Only the
// DOM, controlled RAF, image decoder and canvas are synchronous test doubles.
function emitter(fields = {}) {
  const listeners = new Map();
  return Object.assign(fields, {
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    emit(type, fields) {
      const event = { type, ...fields, isTrusted: true, preventDefault() { this.defaultPrevented = true; }, stopPropagation() {} };
      for (const fn of [...listeners.get(type) || []]) fn(event);
    }
  });
}
const images = new Map();
function image(path) {
  if (!images.has(path)) {
    const bytes = readFileSync(new URL(`..${path}`, import.meta.url));
    assert.equal(bytes.toString('ascii', 1, 4), 'PNG', path);
    images.set(path, { src: path, complete: true, naturalWidth: bytes.readUInt32BE(16), naturalHeight: bytes.readUInt32BE(20) });
  }
  return images.get(path);
}
async function duel(t, playerId, opponentId, paths, failed = new Set()) {
  const window = emitter(), document = emitter({ hidden: false, hasFocus: () => true });
  const queue = new Map(), draws = [], stack = [], transforms = [], loaded = new Set();
  let now = 0, serial = 0;
  const gradient = () => ({ addColorStop() {} });
  const context = new Proxy({
    globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    createLinearGradient: gradient, createRadialGradient: gradient,
    save() { stack.push(this.globalAlpha); }, restore() { this.globalAlpha = stack.pop(); },
    translate(x, y) { transforms.push(['translate', x, y]); }, scale(x, y) { transforms.push(['scale', x, y]); },
    drawImage(texture, ...args) {
      if (paths.has(texture?.src)) draws.push({ path: texture.src, args, transforms: transforms.slice(-2) });
    }
  }, { get: (target, key) => target[key] ?? (() => {}) });
  const canvas = emitter({ tagName: 'CANVAS', width: 1000, height: 560, ownerDocument: document,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 560 }),
    getContext: () => context, closest: () => null, setAttribute() {}, focus() { document.activeElement = this; } });
  canvas.focus();
  const required = new Set([...paths, ...[playerId, opponentId].map(id => getXenoTrialsArtV96(id).path)]);
  const runtime = createXenoTrialsRuntimeV96({
    window, document, canvas, controlsRoot: emitter({ contains: node => node === canvas }),
    config: { playerId, opponentId, seed: 263, introSeconds: 0, stageId: 'containment-deck',
      roundSeconds: 180, roundsToWin: 1, exhibitionV232: { mode: 'duel', controls: 'local', assists: false } },
    audioEnabled: false, reducedMotion: false, recordReplayV232: false, getGamepads: () => [],
    requestAnimationFrame(fn) { queue.set(++serial, fn); return serial; }, cancelAnimationFrame: id => queue.delete(id),
    // Restrict optional loads to the competing textures. A missing scenery
    // layer cannot mask a missing combat asset.
    async loadImage(path) {
      if (!required.has(path) || failed.has(path)) return null;
      const texture = image(path); loaded.add(path); return texture;
    }
  });
  t.after(() => runtime.stop());
  // Advance introductions and approach in 200 ms batches. Observe every
  // rendered attack and guard frame at 60 Hz, with native fixed steps.
  function tick(ms = 1000 / 60) {
    // Discard the last RAF, unlike a cumulative draw log which could allow a
    // good frame to hide a later double paint at the same animation phase.
    draws.length = transforms.length = 0;
    now += ms;
    const pending = [...queue.values()]; queue.clear();
    assert.ok(pending.length);
    for (const callback of pending) callback(now);
    assert.equal(stack.length, 0);
    return runtime.getState();
  }
  const key = (code, down = true) => window.emit(down ? 'keydown' : 'keyup', { code, target: canvas });
  assert.equal(await runtime.start(), true);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(loaded, new Set([...required].filter(path => !failed.has(path))));
  runtime.skipSequence();
  let state = tick(200);
  for (let n = 0; n < 600 && state.presentation.blocksSimulation; n++) state = tick(200);
  assert.equal(state.presentation.blocksSimulation, false);
  assert.equal(tick().phase, 'active');
  return { key, tick, draws };
}

const phases = ['windup', 'contact', 'recovery'];
const keys = [
  { light: 'KeyJ', heavy: 'KeyK', low: 'KeyJ', crouch: 'KeyC', 'anti-air': 'KeyU', jump: 'KeyZ' },
  { light: 'Numpad1', heavy: 'Numpad2', low: 'Numpad1', crouch: 'Numpad7', 'anti-air': 'Numpad9', jump: 'ArrowUp' }
];
function painted(frame, actor, view, draw) {
  const pose = view.poseV240;
  assert.ok(pose && !view.poseV209, frame.id);
  assert.equal(pose.fighterId, actor.id);
  assert.equal(frame.profileId, getXenoTrialsArtV96(actor.id, actor.variant).profileId);
  assert.equal(pose.path, frame.path);
  assert.equal(pose.phase, frame.phase);
  assert.deepEqual(pose.sourceRect, frame.sourceRect);
  assert.equal(pose.support[1], 450 - actor.y);
  const scale = getXenoTrialsRenderMetricsV110(actor.id, actor.variant).visibleHeight / frame.statureHeight;
  const flip = (actor.attack?.facing ?? actor.facing) === frame.sourceFacing ? 1 : -1;
  const [, , w, h] = frame.sourceRect;
  assert.deepEqual(draw, { path: frame.path, transforms: [['translate', ...pose.support], ['scale', flip, 1]],
    args: [...frame.sourceRect, -frame.rootX * scale, -frame.rootY * scale, w * scale, h * scale] }, frame.id);
}

async function strike(t, id, action, index, failNew = false) {
  const rows = phases.map(phase => frames.find(f => f.fighterId === id && f.action === action && f.phase === phase));
  const legacy = getXenoTrialsLegacyStrikeV263({ id }, getXenoTrialsArtV96(id), action);
  if (id === 'grid') {
    assert.deepEqual(rows.map(f => f.visualRevision), [262, 262, 246]);
    assert.deepEqual(legacy.map(f => f?.phase ?? null), ['windup', 'contact', null]);
  } else assert.deepEqual(rows.map(f => f.visualRevision), [263, 263, 263]);
  const paths = new Set([...rows, ...(legacy || [])].filter(Boolean).map(f => f.path));
  const unavailable = failNew ? new Set(rows.map(f => f.path)) : new Set();
  const h = await duel(t, index ? 'runner' : id, index ? id : 'runner', paths, unavailable);
  h.key('KeyD'); h.key('ArrowLeft');
  let state = h.tick(200);
  for (let n = 0; n < 300 && getXenoTrialsBodyGapV105(...state.fighters) > 10; n++) state = h.tick(200);
  assert.ok(getXenoTrialsBodyGapV105(...state.fighters) <= 10);
  h.key('KeyD', false); h.key('ArrowLeft', false);
  const before = state.fighters[1 - index].hp;
  const spec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(id), action, XENO_TRIALS_ATTACKS_V96[action]);
  const seen = new Set();
  let airborneHit = false;
  const input = keys[index], jump = keys[1 - index].jump;
  if (action === 'low') h.key(input.crouch);
  h.key(input[action]);
  for (let n = 0; n < 150; n++) {
    if (action === 'anti-air' && n === 3) h.key(jump);
    state = h.tick();
    if (n === 1) {
      h.key(input[action], false);
      if (action === 'low') h.key(input.crouch, false);
    }
    if (action === 'anti-air' && n === 4) h.key(jump, false);
    const actor = state.fighters[index], attack = actor.attack;
    if (!attack) {
      assert.equal(h.draws.length, 0);
      if (seen.size) break;
      continue;
    }
    assert.equal(attack.kind, action);
    if (attack.hit && state.fighters[1 - index].y > 0) airborneHit = true;
    assert.equal(attack.facing, index ? -1 : 1);
    const k = attack.age < spec.startup ? 0 : attack.age < spec.startup + spec.active ? 1 : 2;
    const row = rows[k], view = state.rigViewsV154.find(v => v.side === actor.side);
    seen.add(phases[k]);
    const old = legacy?.[k];
    assert.equal(h.draws.length, failNew && !old ? 0 : 1, row.id);
    if (!failNew) painted(row, actor, view, h.draws[0]);
    else if (old) {
      const [left, top, right, bottom] = old.bounds;
      assert.ok(view.poseV209 && !view.poseV240);
      assert.equal(view.poseV209.phase, phases[k]);
      assert.equal(h.draws[0].path, old.path);
      assert.deepEqual(h.draws[0].args.slice(0, 4), [left, top, right - left, bottom - top]);
      assert.deepEqual(h.draws[0].transforms.at(-1), ['scale', attack.facing, 1]);
    } else assert.ok(!view?.poseV209 && !view?.poseV240);
  }
  assert.deepEqual([...seen], phases);
  if (action === 'anti-air') assert.ok(airborneHit, 'The defender must actually jump into the anti-air.');
  assert.ok(state.fighters[1 - index].hp < before, `${id} ${action} must land`);
  return state.fighters.map(actor => [actor.hp, actor.stats.hits, actor.x, actor.y]);
}
for (const [index, side] of ['P1', 'P2'].entries()) {
  test(`Grid ${side} draws each light key exactly once and falls back to V209 only where painted`, async t => {
    const modern = await strike(t, 'grid', 'light', index);
    const fallback = await strike(t, 'grid', 'light', index, true);
    assert.deepEqual(fallback, modern);
  });
  for (const [id, action] of [['mire-v209-deacon', 'anti-air'], ['xenoborg', 'low'], ['prowler', 'light'], ['prowler', 'heavy']]) {
    test(`V263 ${id} ${side} keyboard ${action} renders every native phase`, async t => { await strike(t, id, action, index); });
  }
}
test('V263 mirrored guards at once, then release both keyboard inputs', async t => {
  const id = 'armored-joe', row = frames.find(f => f.fighterId === id && f.kind === 'guard');
  assert.equal(row.visualRevision, 263);
  const h = await duel(t, id, id, new Set([row.path]));
  h.key('KeyS'); h.key('ArrowDown');
  h.tick(); const state = h.tick();
  assert.equal(h.draws.length, 2);
  for (const actor of state.fighters) {
    assert.ok(actor.guard);
    const view = state.rigViewsV154.find(v => v.side === actor.side);
    const draw = h.draws.find(d => d.transforms[0][1] === view.poseV240.support[0]);
    painted(row, actor, view, draw);
  }
  h.key('KeyS', false); h.key('ArrowDown', false);
  h.tick(); assert.ok(h.tick().fighters.every(actor => !actor.guard));
  assert.equal(h.draws.length, 0);
});
