import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsProgressV96, completeXenoTrialsPracticeV207, beginXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsPracticeV207, getXenoTrialsPracticeConfigV207 } from '../src/xeno-trials-practice-v207.js';
import { createXenoTrialsArchiveMapV234 as createMap, claimXenoTrialsArchiveFragmentV234 as claim,
  selectXenoTrialsArchiveNodeV234 as select, saveXenoTrialsArchiveMapV234 as save,
  loadXenoTrialsArchiveMapV234 as load, XENO_TRIALS_ARCHIVE_MAP_STORAGE_KEY_V234 as MAP_KEY } from '../src/xeno-trials-archive-map-v234.js';
import { XENO_TRIALS_ARCHIVE_WALK_V237 as WALK, createXenoTrialsArchiveWalkV237 as createWalk,
  stepXenoTrialsArchiveWalkV237 as stepWalk } from '../src/xeno-trials-archive-walk-v237.js';
import { createXenoTrialsArchiveWalkRuntimeV237 as runtime237 } from '../src/xeno-trials-archive-walk-ui-v237.js';
import { XENO_TRIALS_ARCHIVE_SURVEY_V238 as RULES, createXenoTrialsArchiveSurveyV238 as create,
  syncXenoTrialsArchiveSurveyV238 as sync, getXenoTrialsArchiveSurveyViewV238 as view,
  interactXenoTrialsArchiveSurveyV238 as interact } from '../src/xeno-trials-archive-survey-v238.js';
import { createXenoTrialsArchiveSurveyRuntimeV238 as runtime238,
  renderXenoTrialsArchiveSurveyV238 as render, drawXenoTrialsArchiveSurveyV238 as draw } from '../src/xeno-trials-archive-survey-ui-v238.js';

const copy = value => JSON.parse(JSON.stringify(value));
const context = { ownerId: 'archive-survey-238-a' }, id = name => 'xam234-' + name;
function nativePractice(lessonId, profile) {
  const match = createXenoTrialsMatchV96({ ...getXenoTrialsPracticeConfigV207(lessonId), introSeconds: 0 });
  const practice = createXenoTrialsPracticeV207(lessonId, match);
  const run = (controls, frames) => {
    for (let frame = 0; frame < frames && practice.active; frame++) {
      stepXenoTrialsMatchV96(match, WALK.step, controls, practice.opponentInput(controls)); practice.observe(controls, true);
    }
  };
  if (lessonId === 'distance') { run({ light: true }, 60); run({ right: true }, 220); run({ light: true }, 50); }
  else run({ guard: true }, 900);
  assert.equal(practice.view().state, 'complete'); assert.equal(match.result, null);
  return completeXenoTrialsPracticeV207(profile, lessonId).state;
}
function fixture(profile = createXenoTrialsProgressV96()) {
  const map = createMap(context), walk = createWalk(map, profile, context);
  return { profile, map, walk, survey: create(walk, map, profile, context) };
}
function walkTo(f, x) {
  for (let frame = 0; frame < 1000 && Math.abs(f.walk.x - x) > WALK.speed * WALK.step; frame++) {
    const next = stepWalk(f.walk, WALK.step, { [f.walk.x < x ? 'right' : 'left']: true }, f.map, f.profile, context);
    assert.ok(next.state); f.walk = next.state;
  }
  assert.ok(Math.abs(f.walk.x - x) <= WALK.speed * WALK.step + 1e-8);
  f.survey = sync(f.survey, f.walk, f.map, f.profile, context);
}
function use(f) {
  const result = interact(f.survey, f.walk, f.map, f.profile, context);
  if (result.state) f.survey = result.state;
  if (result.handled) return result;
  f.walk = stepWalk(f.walk, 0, { interact: false }, f.map, f.profile, context).state;
  const native = stepWalk(f.walk, 0, { interact: true }, f.map, f.profile, context);
  f.walk = native.state;
  if (native.action) f.map = native.action.transaction.state;
  f.survey = sync(f.survey, f.walk, f.map, f.profile, context);
  return native;
}
function surveyAll(f) {
  for (const name of view(f.survey, f.walk, f.map, f.profile, context).order) {
    const relay = view(f.survey, f.walk, f.map, f.profile, context).relays.find(item => item.id === name);
    walkTo(f, relay.x); assert.equal(use(f).reason, null);
  }
  walkTo(f, WALK.consoleX);
}

test('optional survey has three reachable original-MIRE relays, a visible ordered clue and no persistent reward namespace', () => {
  const f = fixture(), room = view(f.survey, f.walk, f.map, f.profile, context);
  assert.deepEqual(room.order, ['A', 'C', 'B']); assert.deepEqual(room.relays.map(item => item.x), [210, 390, 790]);
  for (const relay of room.relays) {
    assert.ok(relay.x - RULES.relayRadius > WALK.wallLeft + WALK.playerWidth / 2);
    assert.ok(relay.x + RULES.relayRadius < WALK.wallRight - WALK.playerWidth / 2);
    assert.ok(Math.abs(relay.x - WALK.consoleX) > WALK.consoleRadius + RULES.relayRadius);
    for (const door of [110, 120, 300, 700, 880, 890]) assert.ok(Math.abs(relay.x - door) > WALK.doorRadius + RULES.relayRadius);
  }
  assert.match(room.objective, /A → C → B/); assert.equal(room.persistentSurvey, false); assert.equal(room.storageVersion, 234);
  assert.equal(room.guidance, 'Prochain relais A : à gauche.');
  assert.equal(room.campaignRewards, false); assert.equal(room.canonStatus, 'original-tantalus-simulation');
});

test('the actual operator must reach each relay and a wrong physical relay resets the local order', () => {
  const f = fixture(), before = copy(f.profile);
  assert.equal(use(f).reason, 'survey-required'); assert.deepEqual(f.survey.scanned, []);
  walkTo(f, 390); assert.equal(use(f).reason, 'wrong-relay'); assert.equal(f.survey.attempts, 1);
  walkTo(f, 210); assert.equal(use(f).reason, null); assert.deepEqual(f.survey.scanned, ['A']);
  assert.equal(view(f.survey, f.walk, f.map, f.profile, context).guidance, 'Prochain relais C : à droite.');
  walkTo(f, 390); assert.equal(use(f).reason, 'wrong-relay'); assert.deepEqual(f.survey.scanned, []);
  surveyAll(f); assert.equal(view(f.survey, f.walk, f.map, f.profile, context).ready, true);
  assert.equal(use(f).reason, 'evidence-required'); assert.deepEqual(f.map.claims, []); assert.deepEqual(f.profile, before);
});

test('real Distance completion plus physical relay order yields only the existing fragment and reloadable collection', () => {
  const f = fixture(), before = copy(f.profile), values = new Map();
  f.profile = nativePractice('distance', f.profile); surveyAll(f);
  assert.equal(use(f).action?.kind, 'claim'); assert.deepEqual(f.map.claims, [id('orientation')]);
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  assert.equal(save(storage, f.map, f.profile, context).saved, true);
  const restored = load(storage, f.profile, context), walk = createWalk(restored, f.profile, context);
  const fresh = create(walk, restored, f.profile, context), restoredView = view(fresh, walk, restored, f.profile, context);
  assert.deepEqual(fresh.scanned, []); assert.equal(restoredView.status, 'archived'); assert.equal(restoredView.collected, true);
  assert.deepEqual([...values.keys()], [MAP_KEY]);
  for (const key of ['credits', 'xp', 'serial', 'unlocked', 'ledger', 'pending']) assert.deepEqual(f.profile[key], before[key]);
});

test('native Guard proof and reciprocal physical passage start the next room order without re-locking acquired fragments', () => {
  const f = fixture(nativePractice('distance', createXenoTrialsProgressV96()));
  surveyAll(f); assert.equal(use(f).action?.kind, 'claim');
  walkTo(f, 120); assert.equal(use(f).action?.kind, 'select'); assert.equal(f.map.selectedId, id('garde'));
  assert.equal(f.walk.x, 200); assert.deepEqual(f.survey.scanned, []);
  assert.deepEqual(view(f.survey, f.walk, f.map, f.profile, context).order, ['C', 'A', 'B']);
  f.profile = nativePractice('guard', f.profile); surveyAll(f); assert.equal(use(f).action?.kind, 'claim');
  walkTo(f, 120); assert.equal(use(f).action?.kind, 'select'); assert.equal(f.map.selectedId, id('orientation'));
  assert.equal(view(f.survey, f.walk, f.map, f.profile, context).status, 'archived');
  assert.deepEqual(f.map.claims, [id('orientation'), id('garde')]);
});

test('a relay parameter cannot select a distant relay and pending, paused, invalid or foreign state grants no survey', () => {
  const f = fixture();
  assert.equal(interact(f.survey, { ...f.walk, destination: 'A' }, f.map, f.profile, context).reason, 'survey-required');
  walkTo(f, 210);
  for (const flag of ['paused', 'stopped']) assert.equal(interact(f.survey, { ...f.walk, [flag]: true }, f.map, f.profile, context).reason, 'unavailable');
  assert.equal(create(f.walk, f.map, f.profile, { ownerId: 'foreign' }), null);
  for (const changed of [{ version: 237 }, { ownerId: 'foreign' }, { scanned: ['C'] }, { attempts: -.1 }, { injected: true }])
    assert.equal(view({ ...f.survey, ...changed }, f.walk, f.map, f.profile, context), null);
  const pending = beginXenoTrialsV96(f.profile, { playerId: 'warrior', opponentId: 'runner' }).state;
  assert.ok(pending.pending); assert.equal(interact(f.survey, f.walk, f.map, pending, context).reason, 'unavailable');
  assert.deepEqual(f.survey.scanned, []); assert.deepEqual(f.map.claims, []);
});

function hostFixture({ profile = nativePractice('distance', createXenoTrialsProgressV96()), mode = 'survey', width = 1000, hooks = {} } = {}) {
  // Explicit DOM, Canvas, RAF, focus and storage doubles. Movement and learning
  // use the real native modules. No fighter HP, result, profile proof or operator
  // position is injected. Chromium rendering is verified separately.
  const state = { profile, map: createMap(context), owner: context.ownerId, allowed: true, fail: false,
    dishonest: false, actions: [], values: new Map(), callbacks: new Map(), now: 0, exits: 0 };
  let serial = 0;
  class Element {
    constructor(name, tag = 'BUTTON') { this.name = name; this.tagName = tag; this.listeners = new Map(); this.textContent = ''; this.innerHTML = ''; this.width = 1000; this.height = 450; }
    addEventListener(type, fn) { if (!this.listeners.has(type)) this.listeners.set(type, new Set()); this.listeners.get(type).add(fn); }
    removeEventListener(type, fn) { this.listeners.get(type)?.delete(fn); }
    dispatch(type, event = {}) { const e = { target: this, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...event }; for (const fn of this.listeners.get(type) || []) fn(e); }
    closest(selector) { return selector.includes(`[data-xt-archive-walk-${this.name}]`) ? this : null; }
    getBoundingClientRect() { return { width }; }
    setPointerCapture() {}
    focus() { doc.activeElement = this; }
  }
  const canvasContext = new Proxy({}, { get: () => () => {}, set: () => true }), elements = new Map();
  const doc = new Element('document', 'DOCUMENT'); doc.hidden = false; doc.hasFocus = () => true;
  const host = new Element('host', 'WINDOW'); host.document = doc;
  host.requestAnimationFrame = fn => { const n = ++serial; state.callbacks.set(n, fn); return n; };
  host.cancelAnimationFrame = n => state.callbacks.delete(n); doc.defaultView = host;
  const container = new Element('container', 'SECTION'); container.ownerDocument = doc;
  container.querySelector = selector => {
    const name = selector.match(/data-xt-archive-(?:walk|survey)-([a-z]+)/)?.[1]; if (!name) return null;
    if (!elements.has(name)) elements.set(name, new Element(name, name === 'canvas' ? 'CANVAS' : 'BUTTON'));
    return elements.get(name);
  };
  container.contains = element => [...elements.values()].includes(element);
  const node = name => container.querySelector(`[data-xt-archive-walk-${name}]`);
  const canvas = node('canvas'); canvas.getContext = () => canvasContext;
  const storage = { getItem: key => state.values.get(key) ?? null, setItem(key, value) { if (state.fail) throw Error('quota'); state.values.set(key, value); } };
  const runtime = (mode === 'base' ? runtime237 : runtime238)(container, { ...hooks, host,
    getMap: () => state.map, getProfile: () => state.profile, getOwnerId: () => state.owner, canAct: () => state.allowed,
    onAction(kind, target) {
      state.actions.push({ kind, target });
      const next = (kind === 'claim' ? claim : select)(state.map, target, state.profile, { ownerId: state.owner });
      if (!next.applied || !save(storage, next.state, state.profile, { ownerId: state.owner }).saved) return false;
      if (!state.dishonest) state.map = next.state;
      return true;
    }, onExit: () => state.exits++ });
  function frames(count) {
    for (let i = 0; i < count; i++) { state.now += 1000 / 60; const pending = [...state.callbacks]; state.callbacks.clear(); for (const [,fn] of pending) fn(state.now); }
  }
  function key(type, code, extra = {}) { container.dispatch(type, { target: canvas, code, ...extra }); }
  function press() { key('keydown', 'KeyE'); key('keyup', 'KeyE'); }
  function walk(x) {
    const direction = runtime.getState().x < x ? 'ArrowRight' : 'ArrowLeft'; key('keydown', direction);
    for (let i = 0; i < 1000 && Math.abs(runtime.getState().x - x) > WALK.speed / 60 + 1e-8; i++) frames(1);
    key('keyup', direction); assert.ok(Math.abs(runtime.getState().x - x) <= WALK.speed / 60 + 1e-8);
  }
  function all() { for (const relayId of runtime.getState().surveyV238.order) { const relay = runtime.getState().surveyV238.relays.find(item => item.id === relayId); walk(relay.x); press(); } walk(500); }
  function click(name) { container.dispatch('click', { target: node(name), detail: 1 }); }
  return { state, runtime, host, doc, container, node, frames, key, press, walk, all, click, storage };
}

test('ordinary V237 walking still collects a natively earned fragment directly without any optional trial', () => {
  const f = hostFixture({ mode: 'base' }); f.runtime.start(); f.press();
  assert.deepEqual(f.state.map.claims, [id('orientation')]); assert.equal(f.runtime.getState().surveyV238, undefined); f.runtime.stop();
});

test('a complete real relay walk and a quick E tap between RAFs dispatch exactly one normal fragment transaction', () => {
  const f = hostFixture(); f.runtime.start(); f.press(); assert.equal(f.state.actions.length, 0);
  f.walk(210); f.key('keydown', 'KeyE'); f.frames(20); assert.deepEqual(f.runtime.getState().surveyV238.scanned, ['A']);
  f.key('keyup', 'KeyE'); f.walk(790); f.press(); f.walk(390); f.press(); f.walk(500);
  assert.equal(f.runtime.getState().surveyV238.ready, true); assert.equal(f.state.actions.length, 0);
  f.press(); assert.equal(f.state.actions.length, 1); assert.equal(f.state.actions[0].kind, 'claim');
  assert.deepEqual(f.state.map.claims, [id('orientation')]); assert.equal(f.runtime.getState().surveyV238.status, 'archived');
  assert.deepEqual([...f.state.values.keys()], [MAP_KEY]); f.runtime.stop();
});

test('quota refusal preserves the completed survey and prior collection bytes until a fresh successful console retry', () => {
  const f = hostFixture(); f.runtime.start(); f.all(); f.state.fail = true; const before = copy(f.state.map);
  f.press(); assert.deepEqual(f.state.map, before); assert.equal(f.state.values.size, 0); assert.equal(f.runtime.getState().surveyV238.ready, true);
  assert.match(f.node('status').textContent, /non conservée/); f.state.fail = false; f.press();
  assert.deepEqual(f.state.map.claims, [id('orientation')]); const bytes = f.state.values.get(MAP_KEY);
  f.walk(120); f.state.fail = true; f.press(); assert.equal(f.state.map.selectedId, id('orientation'));
  assert.equal(f.state.values.get(MAP_KEY), bytes); f.state.fail = false; f.press();
  assert.equal(f.state.map.selectedId, id('garde')); assert.equal(f.runtime.getState().x, 200);
  assert.deepEqual(f.runtime.getState().surveyV238.scanned, []); f.runtime.stop();
});

test('a dishonest host cannot expose a fragment and the already completed order remains retryable', () => {
  const f = hostFixture(); f.runtime.start(); f.all(); f.state.dishonest = true; f.press();
  assert.deepEqual(f.state.map.claims, []); assert.equal(f.runtime.getState().surveyV238.collected, false);
  assert.equal(f.runtime.getState().surveyV238.ready, true); f.state.dishonest = false; f.press();
  assert.deepEqual(f.state.map.claims, [id('orientation')]); f.runtime.stop();
});

test('pause, focus loss and owner changes never scan remotely or replay a held key on resume', () => {
  const f = hostFixture(); f.runtime.start(); f.walk(210); f.runtime.pause(); f.press();
  assert.deepEqual(f.runtime.getState().surveyV238.scanned, []); f.runtime.resume();
  f.frames(3); assert.deepEqual(f.runtime.getState().surveyV238.scanned, []); f.press();
  assert.deepEqual(f.runtime.getState().surveyV238.scanned, ['A']); f.walk(790); f.host.dispatch('blur'); f.press();
  assert.deepEqual(f.runtime.getState().surveyV238.scanned, ['A']); f.runtime.resume(); f.frames(2); f.press();
  assert.deepEqual(f.runtime.getState().surveyV238.scanned, ['A','C']);
  f.state.owner = 'another'; f.frames(2); assert.equal(f.runtime.getState().stopped, true); assert.equal(f.runtime.getState().surveyV238, null);
  assert.equal(f.state.actions.length, 0); assert.equal(f.state.callbacks.size, 0);
});

test('fresh-edge hooks receive detached moved coordinates and a changed owner stops before any adoption', () => {
  let calls = 0, f;
  f = hostFixture({ mode: 'base', hooks: { onInteract(payload) {
    calls++; assert.equal(payload.state.x, 500); payload.state.x = 9000; payload.view.player.x = -9000;
    return { handled: true, notice: 'DIAGNOSTIC LOCAL' };
  } } });
  f.runtime.start(); f.key('keydown', 'KeyE'); f.frames(30); assert.equal(calls, 1); assert.equal(f.runtime.getState().x, 500);
  assert.equal(f.state.actions.length, 0); assert.match(f.node('status').textContent, /DIAGNOSTIC LOCAL/); f.runtime.stop();
  let switched;
  switched = hostFixture({ mode: 'base', hooks: { onInteract() { switched.state.owner = 'changed-in-hook'; return { handled: true }; } } });
  switched.runtime.start(); switched.press(); assert.equal(switched.runtime.getState().stopped, true);
  assert.equal(switched.state.actions.length, 0); assert.equal(switched.state.callbacks.size, 0);
});

test('survey snapshots are detached observations and stop removes every native owner and late interaction', () => {
  const f = hostFixture(); f.runtime.start(); f.walk(210); f.press();
  const before = f.runtime.getState(), exposed = f.runtime.getState(); exposed.surveyV238.scanned.push('C'); exposed.surveyV238.relays[0].x = 9999; exposed.x = -10;
  assert.deepEqual(f.runtime.getState(), before); f.runtime.stop(); const claims = copy(f.state.map.claims); f.press(); f.frames(20);
  assert.deepEqual(f.state.map.claims, claims); assert.equal(f.state.callbacks.size, 0); assert.equal(f.runtime.start(), false);
  for (const node of [f.container, f.host, f.doc]) assert.equal([...node.listeners.values()].reduce((sum, set) => sum + set.size, 0), 0);
});

test('touch holds use real movement before relay activation and pointer cancellation releases the operator', () => {
  const f = hostFixture(); f.runtime.start(); f.container.dispatch('pointerdown', { target: f.node('left'), pointerId: 9, button: 0 });
  for (let i = 0; i < 1000 && f.runtime.getState().x > 215; i++) f.frames(1);
  f.container.dispatch('pointercancel', { pointerId: 9 }); const x = f.runtime.getState().x; f.frames(10); assert.equal(f.runtime.getState().x, x);
  f.click('interact'); assert.deepEqual(f.runtime.getState().surveyV238.scanned, ['A']); f.runtime.stop();
});

test('responsive drawing preserves physical state and context balance and markup keeps unclaimed fragment content absent', () => {
  const f = fixture(), before = JSON.stringify(f), goal = view(f.survey, f.walk, f.map, f.profile, context);
  for (const width of [390, 844, 1440]) {
    let depth = 0;
    const ctx = new Proxy({}, { get: (_, name) => name === 'save' ? () => depth++ : name === 'restore' ? () => depth-- : () => {}, set: () => true });
    assert.equal(draw(ctx, goal, { player: { x: f.walk.x } }, { width: 1000, visibleWidth: width }), true); assert.equal(depth, 0);
  }
  assert.equal(JSON.stringify(f), before); const markup = render(f.map, f.profile, context);
  assert.match(markup, /data-xt-archive-survey/); assert.match(markup, /facultative/); assert.match(markup, /data-xt-archive-survey-instruction/);
  assert.match(markup, /tabindex="0"/); assert.ok(!markup.includes('Le terminal conserve le premier étalonnage'));
});
