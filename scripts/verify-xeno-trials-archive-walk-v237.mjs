import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96,
  completeXenoTrialsPracticeV207, beginXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsPracticeV207, getXenoTrialsPracticeConfigV207 } from '../src/xeno-trials-practice-v207.js';
import { XENO_TRIALS_CAMPAIGN_V119 } from '../src/xeno-trials-modes-v119.js';
import { XENO_TRIALS_NEW_CHARACTER_ROUTES_V233 } from '../src/xeno-trials-character-routes-v233.js';
import { XENO_TRIALS_ARCHIVE_NODES_V234 as NODES, createXenoTrialsArchiveMapV234 as createMap,
  getXenoTrialsArchiveMapViewV234 as mapView, claimXenoTrialsArchiveFragmentV234 as claim,
  selectXenoTrialsArchiveNodeV234 as select, saveXenoTrialsArchiveMapV234 as save,
  loadXenoTrialsArchiveMapV234 as load } from '../src/xeno-trials-archive-map-v234.js';
import { XENO_TRIALS_ARCHIVE_WALK_V237 as RULES, createXenoTrialsArchiveWalkV237 as create,
  syncXenoTrialsArchiveWalkV237 as sync, getXenoTrialsArchiveWalkViewV237 as view,
  stepXenoTrialsArchiveWalkV237 as step } from '../src/xeno-trials-archive-walk-v237.js';
import { renderXenoTrialsArchiveWalkV237 as render, drawXenoTrialsArchiveWalkV237 as draw,
  createXenoTrialsArchiveWalkRuntimeV237 as runtimeFor } from '../src/xeno-trials-archive-walk-ui-v237.js';

const clone = value => JSON.parse(JSON.stringify(value));
const context = { ownerId: 'archive-walk-237-a' }, id = name => 'xam234-' + name;
function fixture(profile = createXenoTrialsProgressV96(), map = createMap(context)) {
  return { profile, map, state: create(map, profile, context), context };
}
function advance(f, controls, frames = 1, dt = RULES.step, accept = true) {
  let last;
  for (let index = 0; index < frames; index++) {
    last = step(f.state, dt, controls, f.map, f.profile, f.context);
    assert.ok(last.state, last.reason);
    f.state = last.action && !accept ? last.action.rejectedState : last.state;
    if (last.action && accept) f.map = last.action.transaction.state;
  }
  return last;
}
function walkTo(f, x) {
  const direction = Math.sign(x - f.state.x), controls = direction < 0 ? { left: true } : { right: true };
  for (let frame = 0; frame < 1000 && Math.abs(x - f.state.x) > RULES.speed * RULES.step; frame++) advance(f, controls);
  advance(f, {});
  assert.ok(Math.abs(x - f.state.x) <= RULES.speed * RULES.step + 1e-8, `${f.state.x} close to ${x}`);
}
function use(f) { advance(f, {}); return advance(f, { interact: true }); }
function pass(f, target) {
  const door = view(f.state, f.map, f.profile, f.context).doors.find(door => door.id === target);
  assert.ok(door); walkTo(f, door.x); const result = use(f);
  assert.equal(result.action?.kind, 'select', result.reason); assert.equal(f.map.selectedId, target);
}
function storageFixture() {
  const values = new Map(); return { values, getItem: key => values.get(key) ?? null,
    setItem(key, value) { values.set(key, value); } };
}
function nativePractice(lessonId, profile) {
  const match = createXenoTrialsMatchV96({ ...getXenoTrialsPracticeConfigV207(lessonId), introSeconds: 0 });
  const practice = createXenoTrialsPracticeV207(lessonId, match);
  function run(controls, frames) {
    for (let frame = 0; frame < frames && practice.active; frame++) {
      stepXenoTrialsMatchV96(match, RULES.step, controls, practice.opponentInput(controls)); practice.observe(controls, true);
    }
  }
  if (lessonId === 'distance') { run({ light: true }, 60); run({ right: true }, 220); run({ light: true }, 50); }
  else run({ guard: true }, 900);
  assert.equal(practice.view().state, 'complete'); assert.equal(match.result, null);
  return completeXenoTrialsPracticeV207(profile, lessonId).state;
}
function completedProfile() {
  // Declared historical-save fixture only for later graph doors, not a claim
  // that this suite played every campaign/horde/character route.
  const profile = createXenoTrialsProgressV96(); profile.practiceClearedV207 = ['distance', 'guard'];
  profile.modesV119.campaignCleared = XENO_TRIALS_CAMPAIGN_V119.map(entry => entry.id);
  profile.modesV119.characterRoutesClearedV233 = Object.fromEntries(XENO_TRIALS_NEW_CHARACTER_ROUTES_V233.map(route => [route.id, route.chapters.map(chapter => chapter.id)]));
  profile.modesV119.hordeCleared = ['xth180-incoming-1', 'xth191-arbiter-vault-1'];
  profile.modesV119.operationsCleared = ['xto188-escort-1', 'xto225-archive-handoff'];
  return normalizeXenoTrialsProgressV96(profile);
}
function collectedMap(profile) {
  let map = createMap(context);
  for (const node of NODES) {
    if (map.selectedId !== node.id) {
      const paths = [[map.selectedId]], seen = new Set([map.selectedId]), graph = mapView(map, profile, context);
      let route;
      while (paths.length) {
        const current = paths.shift(), at = current.at(-1);
        if (at === node.id) { route = current; break; }
        for (const link of graph.links) {
          const next = link.from === at ? link.to : link.to === at ? link.from : null;
          if (!next || seen.has(next) || !graph.nodes.find(entry => entry.id === next)?.entered) continue;
          seen.add(next); paths.push([...current, next]);
        }
      }
      assert.ok(route);
      for (const next of route.slice(1)) map = select(map, next, profile, context).state;
    }
    const transaction = claim(map, node.id, profile, context); assert.equal(transaction.applied, true); map = transaction.state;
  }
  return map;
}

test('twelve real archive channels produce exactly fourteen reciprocal physical passages and no new authority', () => {
  const profile = completedProfile(), full = collectedMap(profile), known = new Set(NODES.map(node => node.id)), passages = new Set();
  for (const node of NODES) {
    const map = { ...full, selectedId: node.id }, state = create(map, profile, context), room = view(state, map, profile, context);
    assert.equal(room.nodeId, node.id); assert.equal(room.player.x, RULES.consoleX);
    for (const door of room.doors) {
      assert.ok(known.has(door.id)); assert.equal(door.open, true);
      passages.add([node.id, door.id].sort().join('|'));
      const neighborMap = { ...map, selectedId: door.id };
      assert.ok(view(create(neighborMap, profile, context), neighborMap, profile, context).doors.some(back => back.id === node.id));
    }
    assert.equal(room.campaignRewards, false); assert.equal(room.persistentPosition, false);
  }
  assert.equal(passages.size, 14); assert.equal(known.size, 12);
});

test('all fourteen open links admit real walking in both directions with a clear reciprocal arrival', () => {
  const profile = completedProfile(), full = collectedMap(profile);
  const visited = new Set(); let passages = 0;
  for (const node of NODES) {
    const map = { ...full, selectedId: node.id }, f = fixture(profile, map);
    for (const door of view(f.state, f.map, f.profile, context).doors) {
      pass(f, door.id); passages++;
      assert.equal(view(f.state, f.map, f.profile, context).doors.some(entry => entry.near), false);
      visited.add([node.id, door.id].sort().join('|'));
      pass(f, node.id); passages++;
      assert.equal(view(f.state, f.map, f.profile, context).doors.some(entry => entry.near), false);
    }
  }
  assert.equal(visited.size, 14); assert.equal(passages, 56);
  assert.equal(full.claims.length, 12);
});

test('fresh physical movement reaches solid corridor bounds but cannot cross a sealed door or collect unearned lore', () => {
  const f = fixture(), before = clone(f.profile), originalMap = clone(f.map);
  assert.equal(use(f).reason, 'evidence-required');
  advance(f, { left: true }, 600); assert.equal(f.state.x, RULES.wallLeft + RULES.playerWidth / 2);
  walkTo(f, 120); assert.equal(use(f).reason, 'sealed-sector'); assert.equal(f.map.selectedId, id('orientation'));
  advance(f, { right: true }, 600); assert.equal(f.state.x, RULES.wallRight - RULES.playerWidth / 2);
  assert.deepEqual(f.map, originalMap); assert.deepEqual(f.profile, before);
});

test('real distance and guard completions lead to walking, collecting, reciprocal passage and persistent existing fragments', () => {
  const f = fixture(), before = clone(f.profile), storage = storageFixture();
  f.profile = nativePractice('distance', f.profile);
  assert.equal(use(f).action?.kind, 'claim'); assert.equal(save(storage, f.map, f.profile, context).saved, true);
  pass(f, id('garde')); assert.ok(Math.abs(f.state.x - 120) >= RULES.arrivalClearance);
  assert.equal(view(f.state, f.map, f.profile, context).doors.some(door => door.near), false);
  walkTo(f, RULES.consoleX); assert.equal(use(f).reason, 'evidence-required');
  f.profile = nativePractice('guard', f.profile); assert.equal(use(f).action?.kind, 'claim');
  assert.equal(save(storage, f.map, f.profile, context).saved, true);
  const restoredMap = load(storage, f.profile, context), restored = create(restoredMap, f.profile, context);
  assert.equal(restored.nodeId, id('garde')); assert.equal(restored.x, RULES.consoleX); assert.equal(restoredMap.claims.length, 2);
  pass(f, id('orientation')); assert.equal(f.map.claims.length, 2);
  for (const key of ['credits', 'xp', 'serial', 'unlocked', 'ledger', 'pending']) assert.deepEqual(f.profile[key], before[key]);
});

test('open links require the operator at the actual doorway and one fresh interaction, not a destination parameter', () => {
  const f = fixture(completedProfile()); assert.equal(use(f).action?.kind, 'claim');
  const far = advance(f, { interact: false }); assert.equal(far.action, null);
  const attempted = advance(f, { interact: true, destination: id('garde') });
  assert.equal(attempted.reason, 'already-collected'); assert.equal(f.map.selectedId, id('orientation'));
  walkTo(f, 120); advance(f, { interact: true }, 20); assert.equal(f.map.selectedId, id('garde'));
  assert.equal(f.map.claims.length, 1); const arrival = f.state.x;
  advance(f, { interact: true }, 20); assert.equal(f.map.selectedId, id('garde')); assert.equal(f.state.x, arrival);
});

test('host refusal keeps the previous physical room and exposes the same pure map transaction for retry', () => {
  const f = fixture(completedProfile()), before = clone(f.map); const denied = advance(f, { interact: true }, 1, 0, false);
  assert.equal(denied.action.kind, 'claim'); assert.equal(denied.action.transaction.applied, true);
  assert.deepEqual(f.map, before); assert.equal(f.state.nodeId, before.selectedId);
  advance(f, {}); assert.equal(advance(f, { interact: true }).action.kind, 'claim');
  walkTo(f, 120); const room = f.map.selectedId;
  assert.equal(advance(f, { interact: true }, 1, 0, false).action.kind, 'select');
  assert.equal(f.state.nodeId, room); assert.equal(f.map.selectedId, room);
});

test('physical fixed steps are equivalent across30/60/120Hz and drawing never changes simulation or progress', () => {
  const results = [];
  for (const hz of [30, 60, 120]) { const f = fixture(); advance(f, { right: true }, hz, 1 / hz); results.push(f.state); }
  for (const state of results) { assert.equal(state.tick, 120); assert.ok(Math.abs(state.x - 720) < 1e-8); assert.ok(Math.abs(state.distance - 220) < 1e-8); }
  const f = fixture(), before = JSON.stringify(f), room = view(f.state, f.map, f.profile, context);
  const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
  for (const width of [390, 844, 1440]) assert.equal(draw(ctx, room, { width: 1000, visibleWidth: width }), true);
  assert.equal(JSON.stringify(f), before);
});

test('unknown owners, tampered physical states, invalid time and a real pending evaluation fail without granting anything', () => {
  const f = fixture();
  assert.equal(create(f.map, f.profile, { ownerId: 'another' }), null);
  for (const change of [{ x: 5000 }, { facing: 0 }, { version: 234 }, { injected: true }, { tick: -.5 }, { accumulator: 1 }])
    assert.equal(step({ ...f.state, ...change }, RULES.step, {}, f.map, f.profile, context).state, null);
  for (const dt of [-1, NaN, Infinity, .251]) assert.equal(step(f.state, dt, {}, f.map, f.profile, context).reason, 'invalid-input');
  const profile = beginXenoTrialsV96(completedProfile(), { playerId: 'warrior', opponentId: 'runner' }).state;
  assert.ok(profile.pending); const before = clone(profile), at = create(f.map, profile, context);
  const blocked = step(at, .1, { left: true, interact: true }, f.map, profile, context);
  assert.equal(blocked.reason, 'evaluation-in-progress'); assert.equal(blocked.action, null);
  assert.equal(blocked.state.tick, at.tick); assert.equal(blocked.state.x, at.x);
  assert.deepEqual(profile, before); assert.deepEqual(f.map.claims, []);
});

test('unclaimed lore is absent from HTML while current room clues and accessible physical controls are available', () => {
  const f = fixture(), markup = render(f.map, f.profile, context);
  assert.match(markup, /data-xt-archive-walk-canvas/); assert.match(markup, /tabindex="0"/);
  for (const name of ['left', 'right', 'interact', 'pause', 'back', 'reader', 'status']) assert.match(markup, new RegExp('data-xt-archive-walk-' + name));
  for (const node of NODES) assert.ok(!markup.includes(node.text));
  assert.match(markup, /simulation MIRE originale/); assert.equal(Object.hasOwn(f.state, 'claims'), false);
});

function hostFixture({ profile = completedProfile(), width = 1000 } = {}) {
  // Declared DOM/RAF/Canvas/focus fixtures. These exercise the real walking
  // runtime and existing map transactions, not a Chromium rendering claim.
  const state = { profile, map: createMap(context), owner: context.ownerId, allowed: true,
    fail: false, dishonest: false, actions: [], exits: 0, evidence: [], now: 0, callbacks: new Map() };
  let nextFrame = 0;
  class Element {
    constructor(name, tagName = 'BUTTON') { this.name = name; this.tagName = tagName; this.listeners = new Map(); this.textContent = ''; this.innerHTML = ''; this.width = 1000; this.height = 450; this.disabled = false; }
    addEventListener(type, fn) { if (!this.listeners.has(type)) this.listeners.set(type, new Set()); this.listeners.get(type).add(fn); }
    removeEventListener(type, fn) { this.listeners.get(type)?.delete(fn); }
    dispatch(type, event = {}) { for (const fn of this.listeners.get(type) || []) fn({ target: this, preventDefault() {}, ...event }); }
    closest(selector) { return selector.includes(`[data-xt-archive-walk-${this.name}]`) ? this : null; }
    getBoundingClientRect() { return { width }; }
    setPointerCapture() {}
    focus() { doc.activeElement = this; }
  }
  const ctx = new Proxy({}, { get: () => () => {}, set: () => true }), elements = new Map();
  const doc = new Element('document', 'DOCUMENT'); doc.hidden = false; doc.hasFocus = () => true;
  const host = new Element('host', 'WINDOW'); host.document = doc; host.requestAnimationFrame = fn => { const id = ++nextFrame; state.callbacks.set(id, fn); return id; }; host.cancelAnimationFrame = id => state.callbacks.delete(id); doc.defaultView = host;
  const container = new Element('container', 'SECTION'); container.ownerDocument = doc;
  container.querySelector = selector => {
    const name = selector.match(/data-xt-archive-walk-([a-z]+)/)?.[1];
    if (!name) return null;
    if (!elements.has(name)) elements.set(name, new Element(name, name === 'canvas' ? 'CANVAS' : name === 'status' ? 'P' : 'BUTTON'));
    return elements.get(name);
  };
  container.contains = target => [...elements.values()].includes(target);
  const canvas = container.querySelector('[data-xt-archive-walk-canvas]'); canvas.getContext = () => ctx;
  const runtime = runtimeFor(container, { host, getMap: () => state.map, getProfile: () => state.profile,
    getOwnerId: () => state.owner, canAct: () => state.allowed,
    onAction(kind, target) {
      state.actions.push({ kind, target }); if (state.fail) return false;
      const transaction = (kind === 'select' ? select : claim)(state.map, target, state.profile, { ownerId: state.owner });
      if (!transaction.applied) return false;
      if (!state.dishonest) state.map = transaction.state;
      return true;
    }, onEvidence: activity => state.evidence.push(activity), onExit: () => state.exits++ });
  const node = name => container.querySelector(`[data-xt-archive-walk-${name}]`);
  function frames(count) { for (let i = 0; i < count; i++) { state.now += 1000 / 60; const entries = [...state.callbacks.entries()]; state.callbacks.clear(); for (const [, fn] of entries) fn(state.now); } }
  function key(type, code, target = canvas, extra = {}) { container.dispatch(type, { code, target, ...extra }); }
  function click(name, extra = {}) { container.dispatch('click', { target: node(name), detail: 1, ...extra }); }
  return { state, runtime, container, elements, host, doc, frames, key, click, node };
}

test('runtime keyboard walks to an open physical portal, passes it, and does not accept a heldEnter twice', () => {
  const f = hostFixture(); assert.equal(f.runtime.start(), true); assert.equal(f.runtime.start(), false);
  f.click('interact'); assert.equal(f.state.map.claims.length, 1);
  f.key('keydown', 'ArrowLeft'); f.frames(100); f.key('keyup', 'ArrowLeft');
  assert.ok(Math.abs(f.runtime.getState().x - 120) <= RULES.doorRadius);
  f.key('keydown', 'Enter'); f.frames(2); assert.equal(f.state.map.selectedId, id('garde'));
  f.frames(50); assert.equal(f.state.actions.length, 2); assert.equal(f.state.map.selectedId, id('garde'));
  f.key('keyup', 'Enter'); f.runtime.stop();
});

test('a quick keyboard interaction between two RAF frames is accepted once and holding cannot repeat it', () => {
  const f = hostFixture(); f.runtime.start();
  f.key('keydown', 'KeyE'); f.key('keyup', 'KeyE');
  assert.equal(f.state.map.claims.length, 1); assert.equal(f.state.actions.length, 1);
  f.key('keydown', 'KeyE'); f.frames(20); assert.equal(f.state.actions.length, 1);
  f.key('keyup', 'KeyE'); f.runtime.stop();
});

test('runtime requires a confirmed host transaction and leaves refused or dishonest claims uncollected', () => {
  for (const key of ['fail', 'dishonest']) {
    const f = hostFixture(); f.state[key] = true; f.runtime.start(); f.click('interact');
    assert.equal(f.state.map.claims.length, 0); assert.equal(f.runtime.getState().nodeId, id('orientation'));
    assert.match(f.node('status').textContent, /non conservée/);
    f.state[key] = false; f.click('interact'); assert.equal(f.state.map.claims.length, 1); f.runtime.stop();
  }
});

test('owner replacement or revoked host authority stops movement, listeners and writes immediately', () => {
  for (const change of [state => { state.owner = 'another-owner'; }, state => { state.allowed = false; }]) {
    const f = hostFixture(); f.runtime.start(); f.key('keydown', 'ArrowRight'); f.frames(5); const x = f.runtime.getState().x;
    change(f.state); f.frames(10); assert.equal(f.runtime.getState().stopped, true); assert.equal(f.runtime.getState().x, x);
    f.click('interact'); assert.equal(f.state.actions.length, 0); assert.equal(f.state.callbacks.size, 0);
    assert.equal([...f.container.listeners.values()].reduce((sum, rows) => sum + rows.size, 0), 0);
  }
});

test('touch holds are released independently oncancel, blur/focus pauses motion and resume needs a fresh press', () => {
  const f = hostFixture(); f.runtime.start();
  f.container.dispatch('pointerdown', { target: f.node('right'), pointerId: 1, button: 0 }); f.frames(10);
  const moved = f.runtime.getState().x; assert.ok(moved > 520);
  f.container.dispatch('pointerdown', { target: f.node('left'), pointerId: 2, button: 0 }); f.frames(10);
  assert.equal(f.runtime.getState().x, moved);
  f.container.dispatch('pointercancel', { target: f.node('left'), pointerId: 2 }); f.frames(5); assert.ok(f.runtime.getState().x > moved);
  f.host.dispatch('blur'); const paused = f.runtime.getState().x; f.frames(20); assert.equal(f.runtime.getState().x, paused); assert.equal(f.runtime.getState().paused, true);
  assert.equal(f.runtime.resume(), true); f.frames(10); assert.equal(f.runtime.getState().x, paused);
  f.key('keydown', 'ArrowLeft'); f.frames(5); assert.ok(f.runtime.getState().x < paused);
  f.key('keyup', 'ArrowLeft'); f.runtime.stop();
});

test('Escape and evidence use guarded host callbacks, while stop removes pending frames and every listener', () => {
  const f = hostFixture({ profile: createXenoTrialsProgressV96() }); f.runtime.start();
  f.click('evidence'); assert.deepEqual(f.state.evidence, [{ branch: 'practice', id: 'distance' }]);
  f.key('keydown', 'Escape'); assert.equal(f.state.exits, 1); f.key('keydown', 'Escape', undefined, { repeat: true }); assert.equal(f.state.exits, 1);
  f.runtime.stop(); const before = clone(f.state.map); f.click('interact'); f.frames(30);
  assert.deepEqual(f.state.map, before); assert.equal(f.state.callbacks.size, 0); assert.equal(f.runtime.start(), false);
  for (const element of [f.container, f.host, f.doc]) assert.equal([...element.listeners.values()].reduce((sum, rows) => sum + rows.size, 0), 0);
});

test('responsive viewport keeps world geometry and corridor bounds while rendering a narrower camera', () => {
  for (const width of [390, 844, 1440]) {
    const f = hostFixture({ width }); f.runtime.start(); const initial = f.runtime.getState();
    assert.equal(initial.x, 500); assert.equal(f.node('canvas').height, Math.round(1000 / Math.max(480, Math.min(1000, width)) * RULES.height));
    f.key('keydown', 'ArrowRight'); f.frames(200); f.key('keyup', 'ArrowRight');
    assert.equal(f.runtime.getState().x, RULES.wallRight - RULES.playerWidth / 2); f.runtime.stop();
  }
});

test('accessible movement activation uses ordinary physics and an initially hidden document starts paused', () => {
  const f = hostFixture(); f.runtime.start(); f.click('left', { detail: 0 });
  assert.ok(f.runtime.getState().x < 500); assert.equal(f.runtime.getState().tick, 15);
  f.click('right', { detail: 0 }); assert.ok(Math.abs(f.runtime.getState().x - 500) < 1e-9);
  f.runtime.stop();
  const hidden = hostFixture(); hidden.doc.hidden = true; hidden.runtime.start();
  assert.equal(hidden.runtime.getState().paused, true); assert.equal(hidden.state.callbacks.size, 0);
  assert.equal(hidden.node('pause').textContent, 'REPRENDRE LE PARCOURS');
  hidden.doc.hidden = false; assert.equal(hidden.runtime.resume(), true); hidden.frames(2);
  assert.equal(hidden.runtime.getState().x, 500); hidden.runtime.stop();
});
