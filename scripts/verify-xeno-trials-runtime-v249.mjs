import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { createXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V249 as frames, XENO_TRIALS_NORMAL_ADDITIONAL_PAINTED_FRAMES_V249 as normalFrames, XENO_TRIALS_PAINTED_FRAMES_V249 as cumulativeFrames, getXenoTrialsPaintedEntriesV249,
  getXenoTrialsPaintedNativePoseV249, getXenoTrialsPaintedFighterEnvelopeV249 } from '../src/xeno-trials-painted-atlas-v249.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';

// Production runtime, native engine and UI selection owner. Declared host
// doubles: DOM event/focus emitter, controlled 120 Hz RAF, Canvas paint spies,
// real PNG/WebP header dimensions, and no gamepads/audio. All positive combat
// and verdict tests use physical key streams from ordinary spawns/full native
// resources. No live HP, position, meter, attack clock, result, pose or tick is
// injected. Initial match configurations and host doubles are the only fixtures.
// This is host integration evidence, not Chromium or physical-device play.
const copy = value => JSON.parse(JSON.stringify(value));
const flush = () => new Promise(resolve => setImmediate(resolve));
function emitter(extra = {}) {
  const listeners = new Map();
  return Object.assign({
    addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    emit(type, fields = {}) {
      const event = { type, isTrusted: true, defaultPrevented: false,
        preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...fields };
      for (const fn of [...listeners.get(type) || []]) fn(event);
      return event;
    }, count: () => [...listeners.values()].reduce((sum, set) => sum + set.size, 0)
  }, extra);
}
const imageSizes = new Map();
function decoded(path) {
  if (!imageSizes.has(path)) {
    const bytes = readFileSync(new URL(`..${path}`, import.meta.url));
    let naturalWidth, naturalHeight;
    if (bytes.subarray(1, 4).toString() === 'PNG') {
      naturalWidth = bytes.readUInt32BE(16); naturalHeight = bytes.readUInt32BE(20);
    } else {
      const kind = bytes.toString('ascii', 12, 16);
      if (kind === 'VP8X') { naturalWidth = bytes.readUIntLE(24, 3) + 1; naturalHeight = bytes.readUIntLE(27, 3) + 1; }
      else if (kind === 'VP8L') {
        const bits = bytes.readUInt32LE(21); naturalWidth = (bits & 0x3fff) + 1; naturalHeight = ((bits >>> 14) & 0x3fff) + 1;
      } else if (kind === 'VP8 ') {
        naturalWidth = bytes.readUInt16LE(26) & 0x3fff; naturalHeight = bytes.readUInt16LE(28) & 0x3fff;
      } else throw new Error(`Undecoded production image: ${path}`);
    }
    imageSizes.set(path, { naturalWidth, naturalHeight, complete: true, src: path });
  }
  return imageSizes.get(path);
}
function paintContext() {
  const draws = [], transforms = [], stack = [], drawKeys = new Set(), drawPaths = new Set();
  const context = new Proxy({ globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
    save() { stack.push(this.globalAlpha); }, restore() { this.globalAlpha = stack.pop(); },
    translate(...args) { transforms.push(['translate', ...args]); }, scale(...args) { transforms.push(['scale', ...args]); },
    drawImage(image, ...args) {
      const draw = { path: image?.src, args, transformTail: transforms.slice(-2).map(row => [...row]) };
      assert.ok(draws.length < 4096 && transforms.length < 4096, 'Canvas spy remains bounded within one host frame');
      draws.push(draw); drawKeys.add(JSON.stringify(draw)); drawPaths.add(draw.path);
    }
  }, { get: (target, key) => target[key] ?? (() => {}) });
  const resetFrame = () => { draws.length = 0; transforms.length = 0; drawKeys.clear(); };
  return { context, draws, transforms, stack, drawKeys, drawPaths, resetFrame };
}
const config = (playerId = 'warrior', opponentId = 'runner') => ({ playerId, opponentId,
  seed: 249, introSeconds: 0, stageId: 'containment-deck', roundsToWin: 1, roundSeconds: 180,
  exhibitionV232: { mode: 'duel', controls: 'local', assists: false } });
function host(options = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true,
    hasFocus() { return this.focused; }, documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), loaded = new Set(), results = [], paint = paintContext();
  let serial = 0, now = 0;
  const canvas = emitter({ tagName: 'CANVAS', width: 1000, height: 560, ownerDocument: document,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 560 }),
    getContext: () => paint.context, closest: () => null, setAttribute() {}, focus() { document.activeElement = this; } });
  document.activeElement = canvas;
  const root = emitter({ contains: target => target === canvas });
  const requestAnimationFrame = fn => { queue.set(++serial, fn); return serial; };
  const cancelAnimationFrame = id => queue.delete(id);
  Object.assign(window, { requestAnimationFrame, cancelAnimationFrame, navigator: { getGamepads: () => [] },
    Image: class {
      set src(path) {
        try { Object.assign(this, decoded(path)); queueMicrotask(() => this.onload?.()); }
        catch (error) { queueMicrotask(() => this.onerror?.(error)); }
      }
    } });
  const runtime = createXenoTrialsRuntimeV96({ canvas, window, document, controlsRoot: root,
    config: config(), audioEnabled: false, reducedMotion: false, recordReplayV232: false,
    loadImage: async path => {
      loaded.add(path);
      if (options.failPainted && path.startsWith('/assets/openai/xeno-trials-v249/')) throw new Error('Declared optional painted PNG failure');
      return decoded(path);
    }, getGamepads: () => [], requestAnimationFrame, cancelAnimationFrame,
    onResult: result => results.push(result), ...options });
  const h = { runtime, window, document, canvas, root, queue, loaded, results, ...paint,
    state: () => runtime.getState(),
    frames(count = 1) { for (let i = 0; i < count; i++) {
      // Exact crop assertions consume this RAF's paint commands. Keep only
      // those commands and a bounded lifetime set of used texture paths;
      // retaining every old floor tile during a real full-HP KO is unnecessary.
      paint.resetFrame();
      now += 1000 / 120; const pending = [...queue.values()]; queue.clear(); pending.forEach(fn => fn(now));
    } },
    key(code, down = true) { return window.emit(down ? 'keydown' : 'keyup', { code, target: canvas }); },
    tap(code) { h.key(code); h.key(code, false); },
    async start(skip = true) {
      assert.equal(await runtime.start(), true); await flush();
      if (skip) {
        runtime.skipSequence(); let budget = 1200;
        while (h.state().presentation.blocksSimulation && budget-- > 0) h.frames();
        assert.ok(budget > 0, 'bounded native presentation'); h.frames(3);
      }
      return h;
    }
  };
  return h;
}
const receipts = state => state.rigViewsV154.map(view => view.poseV240).filter(Boolean);
const playerReceipt = h => receipts(h.state()).find(receipt => receipt.fighterId === h.state().fighters[0].id);
function moveClose(h, gap = 12) {
  let budget = 1200; h.key('KeyD');
  try { while (h.state().phase === 'active' && getXenoTrialsBodyGapV105(...h.state().fighters) > gap && budget-- > 0) h.frames(); }
  finally { h.key('KeyD', false); }
  assert.ok(budget > 0, 'bounded physical approach');
}
function nativeState(state) {
  const initial = createXenoTrialsMatchV96(state.config);
  return Object.fromEntries(Object.keys(initial).filter(key => key !== 'paused').map(key => [key, state[key]]));
}
function assertProjection(receipt, frame, actor, state = null) {
  assert.equal(receipt.path, frame.path); assert.deepEqual(receipt.sourceRect, frame.sourceRect);
  assert.equal(receipt.fighterId, actor.id); assert.equal(receipt.variant, actor.variant ?? null);
  assert.equal(receipt.canonExact, false); assert.equal(receipt.support[1], 450 - actor.y);
  const metrics = getXenoTrialsRenderMetricsV110(actor.id, actor.variant);
  const scale = metrics.visibleHeight / frame.statureHeight;
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
  near(receipt.bounds.top, receipt.support[1] + (frame.alphaBounds[1] - frame.rootY) * scale);
  near(receipt.bounds.bottom, receipt.support[1] + (frame.alphaBounds[3] - frame.rootY) * scale);
  const flip = (actor.attack?.facing ?? actor.facing) === frame.sourceFacing ? 1 : -1;
  const edges = [frame.alphaBounds[0], frame.alphaBounds[2]].map(x => receipt.support[0] + (x - frame.rootX) * scale * flip);
  near(receipt.bounds.left, Math.min(...edges)); near(receipt.bounds.right, Math.max(...edges));
  if (state) {
    const { zoom, center } = state.cameraV119;
    assert.ok(Number.isFinite(zoom) && zoom > 0 && Number.isFinite(center));
    const screen = { left: 500 + (receipt.bounds.left - center) * zoom,
      right: 500 + (receipt.bounds.right - center) * zoom,
      top: 560 * .81 + (receipt.bounds.top - 450) * zoom,
      bottom: 560 * .81 + (receipt.bounds.bottom - 450) * zoom };
    assert.ok(screen.left >= -1 && screen.right <= 1001 && screen.top >= -1 && screen.bottom <= 561,
      `The actual painted silhouette must fit the native camera: ${JSON.stringify({ screen,
        actor: { id: actor.id, side: actor.side, x: actor.x, y: actor.y, facing: actor.facing,
          evade: actor.movesetV207?.evade }, camera: state.cameraV119, frame: frame.id, receipt })}`);
  }
  const supports = frame.supports || [];
  if (supports.length) {
    assert.ok(supports.some(([, y]) => Math.abs(y - frame.rootY) <= 4), 'At least one anatomical support must meet the native floor');
    assert.ok(supports.every(([, y]) => y <= frame.rootY + 3), 'A lifted trailing foot is valid; a support below the floor is not');
  }
}


// Closed effective admissions:36 normal and12 retry cells. BigChap and
// independent Deacon requests yielded no drawing and remain open.
const NORMAL_PLAN = Object.freeze([
  {
    "id": "queen",
    "profile": "castes-film_queen_aliens_1986",
    "states": [
      "low.windup",
      "low.contact",
      "low.recovery",
      "evade"
    ]
  },
  {
    "id": "crusher-acm",
    "profile": "castes-game_acm_crusher",
    "states": [
      "anti-air.windup",
      "anti-air.contact",
      "anti-air.recovery",
      "evade"
    ]
  },
  {
    "id": "drive-v123-afe-prowler",
    "profile": "pose-v123-drive-afe-prowler",
    "states": [
      "low.windup",
      "low.contact",
      "low.recovery",
      "guard"
    ]
  },
  {
    "id": "drive-v123-acm-boiler",
    "profile": "pose-v123-drive-acm-boiler",
    "states": [
      "low.windup",
      "low.contact",
      "low.recovery",
      "guard"
    ]
  },
  {
    "id": "synth-detonator",
    "profile": "pose-v110-afe-synth-detonator",
    "states": [
      "anti-air.windup",
      "anti-air.recovery",
      "low",
      "evade"
    ]
  },
  {
    "id": "synth-sniper",
    "profile": "pose-v94-afe-synth-sniper",
    "states": [
      "low.windup",
      "low.contact",
      "low.recovery",
      "guard"
    ]
  },
  {
    "id": "import-joe-classic",
    "profile": "pose-v103-import-synth-workingjoe-classic",
    "states": [
      "heavy.windup",
      "heavy.contact",
      "heavy.recovery",
      "guard"
    ]
  },
  {
    "id": "dd-darwin-era-cultist",
    "profile": "pose-v118-dd-darwin-era-cultist",
    "states": [
      "low.windup",
      "low.recovery",
      "low",
      "evade"
    ]
  },
  {
    "id": "import-wy-apesuit",
    "profile": "pose-v106-import-wy-apesuit",
    "states": [
      "light.windup",
      "light.contact",
      "light.recovery",
      "guard"
    ]
  }
]);
const RETRY_PLAN = Object.freeze([
  {
    "id": "mire-v210-scorched",
    "profile": "design-v210-scorched",
    "states": [
      "low.windup",
      "low.recovery",
      "heavy.contact",
      "evade"
    ]
  },
  {
    "id": "mire-v210-predalien-avpr",
    "profile": "design-v210-predalien-avpr",
    "states": [
      "low.windup",
      "low.recovery",
      "light.contact",
      "anti-air.contact"
    ]
  },
  {
    "id": "grid",
    "profile": "castes-film_grid_avp_2004",
    "states": [
      "low.windup",
      "low.contact",
      "low.recovery",
      "evade"
    ]
  }
]);
const PLAN = Object.freeze([...NORMAL_PLAN, ...RETRY_PLAN]);
const observed = new Set(), readOnlyObserved = new Set();
// Exact earlier cells interleaved by the accepted native attack clock.
// They must be drawn but must never increase the V249 witness count.
const INHERITED_PHASES = Object.freeze({
  "synth-detonator:anti-air": [
    {
      "phase": "contact",
      "id": "v248-synth-detonator-anti-air-contact",
      "path": "/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png",
      "sha256": "3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011",
      "sourceRect": [
        768,
        474,
        768,
        550
      ]
    }
  ],
  "dd-darwin-era-cultist:low": [
    {
      "phase": "contact",
      "id": "v248-darwin-cultist-low-contact",
      "path": "/assets/openai/xeno-trials-v248/humanoid/darwin-era-cultist-light-low-contact-atlas-v248.png",
      "sha256": "fab09fbc3fec7873cff57890fdeefc94535b2c83ac28f22fcc33f4a192fffe89",
      "sourceRect": [
        620,
        615,
        634,
        639
      ]
    }
  ],
  "mire-v210-scorched:low": [
    {
      "phase": "contact",
      "id": "v245-retry-scorched-low-contact",
      "path": "/assets/openai/xeno-trials-v245/retries/scorched-anti-air-low-atlas-v245.png",
      "sha256": "f2cb59dafdfd7701257e24311887fb202082a78d5436afb7fc33aef509ec29ae",
      "sourceRect": [
        768,
        512,
        768,
        512
      ]
    }
  ],
  "mire-v210-predalien-avpr:low": [
    {
      "phase": "contact",
      "id": "v245-retry-predalien-avpr-low-contact",
      "path": "/assets/openai/xeno-trials-v245/retries/predalien-avpr-heavy-low-atlas-v245.png",
      "sha256": "3a581ebba712eb476b435a4e4a312aadf66e4ad4fdb0a6748e6080376f469ee8",
      "sourceRect": [
        768,
        512,
        768,
        512
      ]
    }
  ]
});
const frameFor = (id, kind, phase = null, pool = frames) => pool.find(row => row.fighterId === id
  && (phase ? row.action === kind && row.phase === phase : row.kind === kind));
const isAdditional = receipt => receipt?.path?.startsWith('/assets/openai/xeno-trials-v249/');
function exactNativeDraw(h, receipt, frame, actor) {
  const scale = getXenoTrialsRenderMetricsV110(actor.id, actor.variant).visibleHeight / frame.statureHeight;
  const flip = (actor.attack?.facing ?? actor.facing) === frame.sourceFacing ? 1 : -1;
  const [sx, sy, width, height] = frame.sourceRect;
  const draw = { path: frame.path, args: [sx, sy, width, height,
    -frame.rootX * scale, -frame.rootY * scale, width * scale, height * scale],
  transformTail: [['translate', ...receipt.support], ['scale', flip, 1]] };
  assert.ok(h.drawKeys.has(JSON.stringify(draw)), `Canvas must consume the exact crop, pivot and facing of ${frame.id}`);
  if (frame.visualRevision === 249) observed.add(frame.id);
}
function assertNativeFrame(h, receipt, frame, state, side = 'player') {
  const actor = state.fighters.find(row => row.side === side);
  assertProjection(receipt, frame, actor, state); exactNativeDraw(h, receipt, frame, actor);
  if (frame.visualRevision === 249) {
    assert.ok(receipt.bounds.bottom + actor.y >= 449 && receipt.bounds.bottom + actor.y <= 455,
      'V244 floor policy keeps the real painted silhouette at its anatomical support');
  }
  if (!readOnlyObserved.has(frame.id)) {
    // These are snapshots earned by ordinary inputs, never state reinjections.
    // Querying an authored pose or its camera envelope cannot advance combat.
    const before = copy(state), live = copy(nativeState(h.state()));
    const art = getXenoTrialsArtV96(actor.id, actor.variant);
    const spec = actor.attack && getXenoTrialsAttackV147(getXenoTrialsFighterV96(actor.id), actor.attack.kind,
      XENO_TRIALS_ATTACKS_V96[actor.attack.kind]);
    for (let repeat = 0; repeat < 2; repeat++) {
      assert.ok(getXenoTrialsPaintedEntriesV249(actor, art).some(row => row.id === frame.id));
      getXenoTrialsPaintedFighterEnvelopeV249(actor, art, getXenoTrialsRenderMetricsV110(actor.id, actor.variant).visibleHeight);
      if (!['intro', 'victory'].includes(frame.kind)) {
        assert.equal(getXenoTrialsPaintedNativePoseV249(actor, art, { spec, phase: state.phase })?.id, frame.id);
      }
    }
    assert.deepEqual(state, before); assert.deepEqual(nativeState(h.state()), live);
    readOnlyObserved.add(frame.id);
  }
}
function attackPhase(actor) {
  const attack = actor.attack;
  const spec = attack && getXenoTrialsAttackV147(getXenoTrialsFighterV96(actor.id), attack.kind,
    XENO_TRIALS_ATTACKS_V96[attack.kind]);
  assert.ok(attack && spec, 'A drawn action must still have its accepted native attack clock');
  return attack.age < spec.startup ? 'windup' : attack.age < spec.startup + spec.active ? 'contact' : 'recovery';
}
function actionInput(h, kind) {
  if (kind === 'low') h.key('KeyC');
  h.tap({ light: 'KeyJ', heavy: 'KeyK', low: 'KeyJ', 'anti-air': 'KeyU' }[kind]);
}
function assertFullSpawn(h) {
  assert.equal(h.state().tick > 0, true);
  for (const actor of h.state().fighters) {
    const fighter = getXenoTrialsFighterV96(actor.id);
    assert.equal(actor.hp, fighter.hp, `${actor.id}: unmodified ordinary full-HP spawn`);
    assert.equal(actor.stamina, fighter.stamina ?? 100);
  }
  assert.equal(h.state().result, null);
}
const attackPlans = PLAN.flatMap(subject => [...new Set(subject.states.filter(key => key.includes('.'))
  .map(key => key.split('.')[0]))].map(action => ({ ...subject, action,
  phases: subject.states.filter(key => key.startsWith(`${action}.`)).map(key => key.split('.')[1]) })));
const guardModels = PLAN.filter(subject => subject.states.includes('guard')).map(subject => subject.id);
const lowModels = PLAN.filter(subject => subject.states.includes('low')).map(subject => subject.id);
const evadeModels = PLAN.filter(subject => subject.states.includes('evade')).map(subject => subject.id);
const presentationModels = PLAN.filter(subject => subject.states.includes('intro') || subject.states.includes('victory'));
const selectionModels = PLAN.filter(subject => subject.states.includes('select')).map(subject => subject.id);

for (const { id, action, phases } of attackPlans) test(`${id}: physical ${action} earns one ordinary native hit and the exact new crops in the fitted camera`, async t => {
  const h = host({ config: config(id, 'runner') }); t.after(() => h.runtime.stop()); await h.start(); assertFullSpawn(h);
  moveClose(h, 10); const before = h.state().fighters[1].hp, serial = h.state().serial;
  actionInput(h, action);
  if (action === 'anti-air') { h.frames(6); h.tap('ArrowUp'); }
  const seen = new Set(), nativePhases = new Set(), inheritedSeen = new Set();
  const inherited = INHERITED_PHASES[`${id}:${action}`] || []; let witnessedHit = false;
  for (let n = 0; n < 180; n++) {
    h.frames(); if (action === 'low' && n === 1) h.key('KeyC', false);
    const state = h.state(), actor = state.fighters[0], receipt = playerReceipt(h);
    if (actor.attack?.kind === action) nativePhases.add(attackPhase(actor));
    if (isAdditional(receipt) && receipt.action === action) {
      assert.equal(receipt.phase, attackPhase(actor)); assert.ok(phases.includes(receipt.phase));
      const frame = frameFor(id, action, receipt.phase); assert.ok(frame);
      assertNativeFrame(h, receipt, frame, state); seen.add(receipt.phase);
    }
    for (const previous of inherited) if (receipt?.action === action && receipt.phase === previous.phase) {
      const frame = frameFor(id, action, previous.phase, cumulativeFrames);
      assert.ok(frame); assert.equal(frame.id, previous.id); assert.equal(frame.path, previous.path); assert.equal(frame.sha256, previous.sha256);
      assert.deepEqual(frame.sourceRect, previous.sourceRect); assert.equal(attackPhase(actor), previous.phase);
      assertNativeFrame(h, receipt, frame, state); inheritedSeen.add(previous.id);
    }
    if (!witnessedHit && actor.attack?.kind === action && actor.attack.hit
      && state.events.some(row => row.id > serial && row.type === 'hit' && row.attacker === 'player'
        && row.side === 'opponent' && row.damage > 0)) {
      if (action === 'anti-air') assert.ok(state.fighters[1].y > 0, 'Anti-air contact meets an opponent launched by its real jump key');
      witnessedHit = true;
    }
  }
  assert.deepEqual(seen, new Set(phases)); assert.deepEqual(nativePhases, new Set(['windup', 'contact', 'recovery']));
  assert.deepEqual(inheritedSeen, new Set(inherited.map(frame => frame.id)), 'Earlier exact phase cells remain real draws without recounting them');
  assert.equal(witnessedHit, true); assert.ok(h.state().fighters[1].hp < before); assert.ok(h.state().fighters[0].stats.hits > 0);
  assert.deepEqual(h.state().events.filter(row => row.type === 'attack' && row.side === 'player').map(row => row.kind), [action]);
  assert.equal(h.stack.length, 0, 'Atlas and legacy crouch transforms remain balanced');
});

for (const id of guardModels) test(`${id}: native guards on both local sides preserve mirrored crops, feet and camera`, async t => {
  const h = host({ config: config(id, id) }); t.after(() => h.runtime.stop()); await h.start(); assertFullSpawn(h);
  const frame = frameFor(id, 'guard'); assert.ok(frame);
  const hp = h.state().fighters.map(actor => actor.hp); h.key('KeyS'); h.key('ArrowDown'); h.frames(6);
  const state = h.state();
  for (const actor of state.fighters) {
    assert.equal(actor.guard, true);
    const receipt = state.rigViewsV154.find(view => view.side === actor.side)?.poseV240;
    assert.equal(receipt?.kind, 'guard'); assertNativeFrame(h, receipt, frame, state, actor.side);
  }
  assert.deepEqual(state.fighters.map(actor => actor.hp), hp); assert.equal(state.fighters[0].facing, -state.fighters[1].facing);
  assert.equal(h.stack.length, 0); h.key('KeyS', false); h.key('ArrowDown', false); h.frames(4);
  assert.ok(h.state().fighters.every(actor => !actor.guard));
  assert.ok(receipts(h.state()).every(receipt => !isAdditional(receipt) || receipt.kind !== 'guard'));
});
for (const id of lowModels) test(`${id}: held crouch draws its passive low on both sides without becoming an attack`, async t => {
  const h = host({ config: config(id, id) }); t.after(() => h.runtime.stop()); await h.start(); assertFullSpawn(h);
  const frame = frameFor(id, 'low'); assert.ok(frame && !frame.action);
  const hp = h.state().fighters.map(actor => actor.hp), serial = h.state().serial;
  h.key('KeyC'); h.key('Numpad7'); h.frames(6); const state = h.state();
  for (const actor of state.fighters) {
    assert.equal(actor.movesetV207.low, true); assert.equal(actor.attack, null);
    const receipt = state.rigViewsV154.find(view => view.side === actor.side)?.poseV240;
    assert.equal(receipt?.kind, 'low'); assert.equal(receipt.action, null); assertNativeFrame(h, receipt, frame, state, actor.side);
  }
  assert.deepEqual(state.fighters.map(actor => actor.hp), hp);
  assert.equal(state.events.some(row => row.id > serial && row.type === 'attack'), false);
  h.key('KeyC', false); h.key('Numpad7', false); h.frames(4);
  assert.ok(h.state().fighters.every(actor => !actor.movesetV207.low));
  assert.ok(receipts(h.state()).every(receipt => !isAdditional(receipt) || receipt.kind !== 'low'));
  assert.equal(h.stack.length, 0);
});
for (const id of evadeModels) test(`${id}: real evade keys on both facing sides move native bodies and consume the distinct evade cell`, async t => {
  const h = host({ config: config(id, id) }); t.after(() => h.runtime.stop()); await h.start(); assertFullSpawn(h);
  const frame = frameFor(id, 'evade'); assert.ok(frame && !frame.action);
  const before = h.state().fighters.map(actor => ({ x: actor.x, hp: actor.hp, stamina: actor.stamina }));
  h.tap('ShiftLeft'); h.tap('Numpad8'); const seen = new Set();
  for (let n = 0; n < 36; n++) {
    h.frames(); const state = h.state();
    for (const actor of state.fighters) if (actor.movesetV207?.evade) {
      const receipt = state.rigViewsV154.find(view => view.side === actor.side)?.poseV240;
      assert.equal(actor.attack, null); assert.equal(receipt?.kind, 'evade'); assertNativeFrame(h, receipt, frame, state, actor.side);
      seen.add(actor.side);
    }
  }
  assert.deepEqual(seen, new Set(['player', 'opponent']));
  for (let n = 0; n < 2; n++) {
    const actor = h.state().fighters[n]; assert.notEqual(actor.x, before[n].x);
    assert.equal(actor.hp, before[n].hp); assert.ok(actor.stamina < before[n].stamina); assert.equal(actor.movesetV207.evade, null);
  }
  assert.equal(h.stack.length, 0);
});

for (const { id, states } of PLAN) test(`${id}: absent optional V249 PNG preserves native HP, stats, timing and movement for its authored inputs`, async t => {
  const good = host({ config: config(id, 'runner') }), failed = host({ config: config(id, 'runner'), failPainted: true });
  t.after(() => { good.runtime.stop(); failed.runtime.stop(); });
  await good.start(); await failed.start(); assertFullSpawn(good); assertFullSpawn(failed);
  const both = [good, failed], seen = new Set(), step = (count = 1) => {
    for (let n = 0; n < count; n++) {
      both.forEach(h => h.frames()); assert.deepEqual(nativeState(good.state()), nativeState(failed.state()));
      assert.equal(good.state().presentation.phase, failed.state().presentation.phase);
      assert.equal(good.state().presentation.blocksSimulation, failed.state().presentation.blocksSimulation);
      for (const receipt of receipts(good.state())) if (isAdditional(receipt)) {
        const frame = frames.find(row => row.fighterId === receipt.fighterId && row.path === receipt.path
          && JSON.stringify(row.sourceRect) === JSON.stringify(receipt.sourceRect));
        assert.ok(frame); seen.add(frame.id);
      }
      assert.ok(receipts(failed.state()).every(receipt => !isAdditional(receipt)));
    }
  };
  const actions = [...new Set(states.filter(key => key.includes('.')).map(key => key.split('.')[0]))];
  for (const action of actions) {
    both.forEach(h => h.key('KeyD')); let approach = 1200;
    while (getXenoTrialsBodyGapV105(...good.state().fighters) > 10 && approach-- > 0) step();
    both.forEach(h => h.key('KeyD', false)); assert.ok(approach > 0);
    const hp = good.state().fighters[1].hp; both.forEach(h => actionInput(h, action));
    if (action === 'anti-air') { step(6); both.forEach(h => h.tap('ArrowUp')); }
    for (let n = 0; n < 180; n++) { step(); if (action === 'low' && n === 1) both.forEach(h => h.key('KeyC', false)); }
    assert.ok(good.state().fighters[1].hp < hp, `${action}: ordinary contact changes native HP`);
    for (const frame of frames.filter(row => row.fighterId === id && row.action === action))
      assert.ok(seen.has(frame.id), `${frame.id}: good crop is consumed while the paired optional image is absent`);
  }
  if (states.includes('low')) {
    both.forEach(h => h.key('KeyC')); step(12);
    assert.ok(seen.has(frameFor(id, 'low').id)); assert.equal(playerReceipt(good)?.kind, 'low'); assert.equal(playerReceipt(good)?.action, null);
    both.forEach(h => h.key('KeyC', false)); step(4);
  }
  if (states.includes('guard')) { both.forEach(h => h.key('KeyS')); step(12); assert.ok(seen.has(frameFor(id, 'guard').id)); assert.equal(playerReceipt(good)?.kind, 'guard'); both.forEach(h => h.key('KeyS', false)); step(4); }
  if (states.includes('evade')) { both.forEach(h => h.tap('ShiftLeft')); step(40); assert.ok(seen.has(frameFor(id, 'evade').id)); }
  assert.equal(good.state().result, null);
  assert.deepEqual([...seen].sort(), frames.filter(frame => frame.fighterId === id).map(frame => frame.id).sort());
  assert.ok([...failed.drawPaths].every(path => !path?.startsWith('/assets/openai/xeno-trials-v249/')));
  const neutral = getXenoTrialsArtV96(id);
  assert.ok(failed.loaded.has(neutral.path)); assert.ok(failed.drawPaths.has(neutral.path));
  assert.equal(good.stack.length, 0); assert.equal(failed.stack.length, 0);
});

test('focus loss freezes the accepted anti-air and releases held inputs; reduced motion and stop preserve native state ownership', async t => {
  const id = 'synth-detonator', h = host({ config: config(id, 'runner') }), reduced = host({ config: config(id, 'runner'), reducedMotion: true });
  t.after(() => { h.runtime.stop(); reduced.runtime.stop(); }); await h.start(); await reduced.start();
  for (const owner of [h, reduced]) { owner.key('KeyU'); owner.frames(4); }
  assert.equal(playerReceipt(h)?.action, 'anti-air'); assert.equal(isAdditional(playerReceipt(h)), true);
  assert.ok(receipts(reduced.state()).every(receipt => !isAdditional(receipt)));
  const before = h.state(); h.window.emit('blur'); const paused = h.state(); assert.equal(paused.paused, true);
  assert.equal(paused.tick, before.tick); assert.equal(paused.fighters[0].hp, before.fighters[0].hp);
  assert.deepEqual(paused.fighters[0].attack, before.fighters[0].attack); assert.equal(paused.fighters[0].movesetV207.held, 0);
  const frozen = nativeState(paused); h.frames(20); assert.deepEqual(nativeState(h.state()), frozen);
  assert.equal(h.runtime.resume(), true); h.key('KeyU', false); reduced.key('KeyU', false); h.frames(20); reduced.frames(20);
  h.tap('KeyP'); assert.equal(h.state().paused, true);
  const keyboardPaused = copy(nativeState(h.state())); h.frames(20);
  assert.deepEqual(nativeState(h.state()), keyboardPaused);
  h.tap('KeyP'); assert.equal(h.state().paused, false); h.frames(20);
  h.document.hidden = true; h.document.emit('visibilitychange'); assert.equal(h.state().paused, true);
  const hidden = copy(nativeState(h.state())); h.frames(12); assert.deepEqual(nativeState(h.state()), hidden);
  h.document.hidden = false; h.document.emit('visibilitychange'); assert.equal(h.runtime.resume(), true);
  assert.deepEqual(h.state().fighters[0].stats, reduced.state().fighters[0].stats); assert.equal(h.state().fighters[0].hp, reduced.state().fighters[0].hp);
  h.runtime.stop(); assert.equal(h.queue.size, 0); assert.equal(h.window.count(), 0); assert.equal(h.document.count(), 0);
  const stopped = nativeState(h.state()); h.tap('KeyK'); h.frames(20); assert.deepEqual(nativeState(h.state()), stopped);
});

test('exact native identities reject variant and neutral-edition borrowing without changing their snapshots', () => {
  for (const { id } of PLAN) {
    // Initial engine configuration is a declared fixture. It supplies ordinary
    // resources, and these isolated admission probes never enter a runtime.
    const fighter = createXenoTrialsMatchV96(config(id, 'runner')).fighters[0];
    const art = getXenoTrialsArtV96(id), before = copy(fighter), source = copy(art);
    const added = (actor, neutral) => getXenoTrialsPaintedEntriesV249(actor, neutral).filter(frame => frame.visualRevision === 249);
    assert.equal(added(fighter, art).length, frames.filter(frame => frame.fighterId === id).length);
    for (const bad of [{ ...art, profileId: 'other' }, { ...art, path: '/assets/other.png' },
      { ...art, sha256: '0'.repeat(64) }, { ...art, sourceWidth: art.sourceWidth + 1 },
      { ...art, sourceHeight: art.sourceHeight + 1 }, { ...art, sourceFacing: -art.sourceFacing },
      { ...art, sourceRectV209: [1, 0, art.sourceWidth - 1, art.sourceHeight] }]) assert.equal(added(fighter, bad).length, 0);
    assert.equal(added({ ...fighter, variant: 'purple' }, art).length, 0);
    assert.deepEqual(fighter, before); assert.deepEqual(art, source);
  }
});

test('all forty-eight admitted V249 cells need their own accepted native crop witness', () => {
  assert.equal(NORMAL_PLAN.length, 9);
  assert.ok(frames.every(frame => !['mire-v209-bigchap', 'mire-v209-deacon'].includes(frame.fighterId)));
  assert.equal(RETRY_PLAN.length, 3);
  assert.equal(normalFrames.length, 36); assert.equal(frames.length, 48);
  assert.equal(new Set(frames.map(frame => frame.path)).size, 12);
  assert.equal(frames.filter(frame => frame.action).length, 35);
  assert.equal(normalFrames.filter(frame => frame.action).length, 25);
  assert.equal(frames.filter(frame => ['select', 'intro', 'victory'].includes(frame.kind)).length, 0);
  assert.equal(frames.filter(frame => frame.kind === 'guard').length, 5);
  assert.equal(frames.filter(frame => frame.kind === 'low' && !frame.action).length, 2);
  assert.equal(frames.filter(frame => frame.kind === 'evade').length, 6);
  assert.equal(attackPlans.length, 15);
  assert.equal(attackPlans.filter(row => row.phases.length === 3).length, 8);
  assert.equal(attackPlans.filter(row => row.phases.length < 3).length, 7);
  const expectedNormal = NORMAL_PLAN.reduce((sum, subject) => sum + subject.states.length, 0);
  const expectedCount = PLAN.reduce((sum, subject) => sum + subject.states.length, 0);
  assert.equal(normalFrames.length, expectedNormal); assert.equal(frames.length, expectedCount);
  assert.equal(new Set(frames.map(frame => frame.id)).size, expectedCount);
  assert.equal(new Set(frames.map(frame => frame.fighterId)).size, PLAN.length);
  assert.deepEqual(selectionModels, []); assert.deepEqual(presentationModels, []); assert.equal(guardModels.length, 5);
  assert.equal(Object.values(INHERITED_PHASES).flat().length, 4);
  for (const subject of PLAN) {
    const rows = frames.filter(frame => frame.fighterId === subject.id);
    assert.equal(rows.length, subject.states.length); assert.ok(rows.every(frame => frame.profileId === subject.profile && frame.variant === null));
    assert.deepEqual(rows.map(frame => frame.action ? `${frame.action}.${frame.phase}` : frame.kind).sort(), [...subject.states].sort());
  }
  assert.deepEqual([...observed].sort(), frames.map(frame => frame.id).sort(),
    'Each newly admitted cell counts once only after the actual runtime consumes its accepted crop');
  assert.deepEqual([...readOnlyObserved].filter(id => frames.some(frame => frame.id === id)).sort(),
    frames.map(frame => frame.id).sort(),
    'Every native witness also survives repeated read-only projection without advancing combat');
});
