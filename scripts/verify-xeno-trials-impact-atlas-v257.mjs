import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { XENO_TRIALS_IMPACT_ROWS_V257 as rows, XENO_TRIALS_IMPACT_CELL_V257 as cell,
  XENO_TRIALS_IMPACT_PHASES_V257 as phases, bakeXenoTrialsImpactRowV257 as bake,
  warmXenoTrialsImpactAtlasV257 as warm } from '../src/xeno-trials-impact-atlas-v257.js';
import { drawXenoTrialsImpactFxV255 as draw } from '../src/xeno-trials-impact-fx-v255.js';
import { hashXenoTrialsReplayStateV232 as hash, createXenoTrialsReplayRecorderV232 as record,
  createXenoTrialsReplayPlayerV232 as replay } from '../src/xeno-trials-replay-v232.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt,
  getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsImpactV255 as contact } from '../src/xeno-trials-impact-v255.js';
const config = { playerId: 'import-blue-drone', opponentId: 'import-synth-jerri-2', introSeconds: 0,
  seed: 257, stageId: 'containment-deck', holdRoundTransition: true, roundSeconds: 180, roundsToWin: 1,
  exhibitionV232: { mode: 'duel', controls: 'local', assists: false } };
function practice(kind) {
  const playerId = ({ acid: 'spitter', pulse: 'synth-trooper', riposte: 'import-game-afe2-warden' })[kind] ?? config.playerId;
  const m = create({ ...config, playerId, opponentId: kind === 'riposte' ? 'runner' : config.opponentId });
  const advance = (a = {}, b = {}) => step(m, dt, a, b);
  for (let i = 0; i < 340 && gap(...m.fighters) > 10; i++) advance({ right: true });
  // Only the full-super meter prerequisite is injected. All inputs, including guard exhaustion, are native.
  if (kind === 'super' || kind === 'riposte') m.fighters[0].superMeterV148 = 100;
  if (kind === 'fracture') for (let i = 0; i < 5000 && m.fighters[1].stamina > 12; i++) advance({}, { guard: true });
  if (kind === 'riposte') {
    for (let i = 0; i < 20 && !m.fighters[0].parryV208?.openingId; i++) advance({ parry: i >= 7 }, { light: true });
    for (let i = 0; i < 90 && !m.events.some(e => e.type === 'hit'); i++) advance({ guard: true, super: true });
  } else {
    const action = ({ acid: 'special', pulse: 'special', air: 'antiAir', parry: 'light', fracture: 'heavy', block: 'heavy' })[kind] ?? kind;
    for (let i = 0; i < 130 && !m.events.some(contact); i++)
      advance(kind === 'low' ? { crouch: true, light: true } : { [action]: true },
        { parry: kind === 'parry' && i >= 7, guard: kind === 'block' || kind === 'fracture', jump: kind === 'air' });
  }
  return m;
}

const durations = { light: 18, low: 18, heavy: 28, special: 25, air: 25, super: 28, pulse: 18, acid: 21,
  block: 20, parry: 28, fracture: 34, riposte: 32 };

// Only the Canvas sink is simulated. It records the actual RGBA uploads,
// nearest-neighbour source rectangles, pivot, ordering and orientation.
function canvas() {
  const uploads = [], images = [], stack = [], queue = [];
  let allocations = 0, restored, fills = 0;
  const sheet = {
    getContext: () => ({
      createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
      putImageData(image, x, y) { uploads.push({ image, x, y }); }
    }),
    addEventListener(name, callback) { assert.equal(name, 'contextrestored'); restored = callback; }
  };
  const state = { globalAlpha: 1, imageSmoothingEnabled: true, fillStyle: '#333' };
  const owner = { createElement(name) { assert.equal(name, 'canvas'); allocations++; return sheet; } };
  const ctx = { ...state, canvas: { ownerDocument: owner },
    save() { stack.push(Object.fromEntries(Object.keys(state).map(k => [k, this[k]]))); },
    restore() { Object.assign(this, stack.pop()); },
    beginPath() {}, rect() {}, clip() {}, moveTo() {}, lineTo() {}, fill() { fills++; },
    translate(x, y) { this.x = x; this.y = y; this.rotation = 0; },
    scale(sx, sy) { this.direction = Math.sign(sx); assert.equal(Math.abs(sx), sy); },
    rotate(r) { this.rotation = r; },
    drawImage(source, u, v, w, h, x, y, dw, dh) {
      assert.equal(source, sheet);
      assert.equal(this.imageSmoothingEnabled, false);
      assert.deepEqual([w, h, x, y, dw, dh], [64, 64, -64, -64, 128, 128]);
      const row = rows[v / 64], frame = u / 64;
      assert.ok(Number.isInteger(frame) && frame >= 0 && frame < 8 && row);
      assert.ok(uploads.some(upload => upload.y === v));
      images.push({ row, frame, x: this.x, y: this.y, direction: this.direction, rotation: this.rotation, alpha: this.globalAlpha });
    }
  };
  return { ctx, sheet, uploads, images, owner, queue, restore: () => restored(),
    get allocations() { return allocations; }, get fills() { return fills; },
    paint(m, options) {
      images.length = 0;
      const count = draw(ctx, m, options);
      assert.equal(stack.length, 0);
      for (const [k, v] of Object.entries(state)) assert.equal(ctx[k], v);
      return count;
    }
  };
}

test('96 source cells have distinct silhouettes, open margins, a contact core and an eight-frame release', () => {
  assert.deepEqual(rows, Object.keys(durations));
  assert.equal(cell, 64); assert.equal(phases, 8);
  assert.throws(() => bake('constructor'), RangeError);
  const shapes = new Set();
  for (const name of rows) {
    const rgba = bake(name), counts = [];
    assert.equal(rgba.byteLength, 512 * 64 * 4);
    assert.deepEqual(rgba, bake(name));
    for (let f = 0; f < phases; f++) {
      const mask = new Uint8Array(4096);
      let count = 0, core = false;
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
        const i = 4 * (512 * y + x + f * 64);
        if (!rgba[i + 3]) {
          assert.equal(rgba[i] | rgba[i + 1] | rgba[i + 2], 0);
          continue;
        }
        assert.ok(x && y && x < 63 && y < 63);
        if (rgba[i + 3] === 255 && Math.abs(x - 32) <= 4 && Math.abs(y - 32) <= 4) core = true;
        mask[y * 64 + x] = 1; count++;
      }
      if (f <= 2) assert.ok(core, name + f);
      assert.ok(count > 30 && count < 1800, name + f);
      counts.push(count);
      shapes.add(createHash('sha256').update(mask).digest('hex'));
    }
    assert.ok(counts.at(-1) < Math.max(...counts.slice(1, 5)) * .6, name);
  }
  assert.equal(shapes.size, 96);
});

test('all twelve native contacts play their eight cells on the actual tick clock and reuse one sheet', () => {
  const c = canvas(), visited = new Set();
  for (const name of rows) {
    const m = practice(name), actor = contact(m.events.findLast(contact));
    assert.ok(actor, name);
    const before = hash(m), first = snapshot(m);
    for (let tick = 0; tick < durations[name]; tick++) {
      c.paint(m);
      const picture = c.images.at(-1);
      assert.equal(picture.row, name);
      assert.equal(picture.frame, Math.floor(tick * 8 / durations[name]));
      assert.equal(picture.x, actor.x); assert.equal(picture.y, 450 - actor.y);
      assert.equal(picture.direction, actor.direction);
      assert.equal(picture.rotation, name === 'air' ? -.85 : 0);
      visited.add(picture.row + '-' + picture.frame);
      step(m, dt, {}, {});
    }
    c.paint(m);
    assert.ok(!c.images.some(image => image.row === name));
    c.paint(first); assert.equal(hash(first), before);
    assert.equal(c.images.at(-1).frame, 0);
  }
  assert.equal(visited.size, 96);
  assert.equal(c.allocations, 1);
  assert.deepEqual([c.sheet.width, c.sheet.height], [512, 768]);
  assert.equal(c.uploads.length, 12);
  c.uploads.forEach(({ image, x, y }, i) => {
    assert.deepEqual([x, y, image.width, image.height], [0, i * 64, 512, 64]);
    assert.deepEqual(image.data, bake(rows[i]));
  });
});

test('no sprite sheets in comfort mode, outside a match or during transit, and allocation failures keep vector fallback', () => {
  const c = canvas(), m = practice('parry');
  warm(c.ctx);
  assert.equal(c.paint(m, { reducedMotion: true }), 1);
  assert.ok(c.fills > 0); assert.equal(c.images.length, 0);
  for (const patch of [{ phase: 'match-over' }, { stageLinksV239: { transit: {} } }, { round: 2 }])
    assert.equal(c.paint({ ...m, ...patch }), 0);
  assert.equal(c.allocations, 0);
  const previous = c.fills;
  c.sheet.getContext = () => { throw new Error('unavailable'); };
  for (let i = 0; i < 3; i++) { assert.equal(c.paint(m), 1); assert.equal(c.images.length, 0); }
  assert.equal(c.allocations, 1); assert.ok(c.fills > previous);
});

test('warming is idempotent, yields between rows, skips early contacts and restores lost pixels', () => {
  const c = canvas();
  // Explicit idle host fixture, distinct from the ordinary headless sink.
  class Context {}
  Object.setPrototypeOf(c.ctx, Context.prototype);
  c.owner.defaultView = { CanvasRenderingContext2D: Context, requestIdleCallback: fn => c.queue.push(fn) };
  warm(c.ctx); warm(c.ctx);
  assert.equal(c.queue.length, 1); assert.equal(c.uploads.length, 0);
  // A tight idle budget must not publish a partially painted row.
  c.queue.shift()({ timeRemaining: () => 1 });
  assert.equal(c.queue.length, 1); assert.equal(c.uploads.length, 0);
  const m = practice('parry');
  c.paint(m); assert.equal(c.uploads.length, 1);
  // A contact halfway through its own row resumes and commits that row.
  c.paint(practice('light')); assert.equal(c.uploads.length, 2);
  assert.deepEqual(c.uploads[1].image.data, bake('light'));
  c.queue.shift()(); assert.equal(c.uploads.length, 2);
  for (let i = 3; i <= 12; i++) {
    assert.equal(c.queue.length, 1);
    c.queue.shift()();
    assert.equal(c.uploads.length, i);
  }
  warm(c.ctx); assert.equal(c.queue.length, 0);
  assert.equal(new Set(c.uploads.map(u => u.y)).size, 12);
  c.restore(); c.paint(m);
  assert.equal(c.uploads.length, 13);
  assert.equal(c.uploads.at(-1).y, rows.indexOf('parry') * 64);
});

test('mirrored simultaneous contacts, pause and replay seeks preserve the same frame and verified tape', () => {
  const c = canvas(), m = create(config), recorder = record(m);
  function input(a = {}, b = {}) {
    assert.ok(recorder.beforeStep(m, dt, a, b)); step(m, dt, a, b); assert.ok(recorder.afterStep(m));
  }
  for (let i = 0; i < 340 && gap(...m.fighters) > 10; i++) input({ right: true });
  for (let i = 0; i < 30 && !m.events.some(contact); i++) input({ light: true }, { light: true });
  const hit = m.tick;
  for (let i = 0; i < 7; i++) input();
  assert.equal(c.paint(m), 2);
  const expected = c.images.slice();
  assert.deepEqual(expected.map(d => d.direction), [1, -1]);
  const stopped = snapshot(m);
  assert.ok(pause(stopped, true)); step(stopped, .2, {}, {});
  c.paint(stopped); assert.deepEqual(c.images, expected);
  for (let i = 0; i < 30; i++) input();
  const tape = recorder.finish(m), player = replay(JSON.parse(JSON.stringify(tape)));
  for (const tick of [hit + 7, hit - 1, hit + 7]) {
    assert.ok(player.seek(tick));
    c.paint(player.getState()); assert.deepEqual(c.images, tick > hit ? expected : []);
  }
  assert.ok(player.seek(tape.operations)); assert.ok(player.getView().verified);
  assert.equal(c.paint(player.getState()), 0);
});
