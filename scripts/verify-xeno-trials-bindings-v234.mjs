import assert from 'node:assert/strict';
import test from 'node:test';
import { XENO_TRIALS_BINDINGS_V234 as rules, XENO_TRIALS_BINDING_ACTIONS_V234 as actions,
  getXenoTrialsDefaultBindingsV234, validateXenoTrialsBindingsV234,
  loadXenoTrialsBindingsV234, saveXenoTrialsBindingsV234, resetXenoTrialsBindingsV234,
  getXenoTrialsPlayerKeysV234 } from '../src/xeno-trials-bindings-v234.js';
import { createXenoTrialsLocalInputV232, XENO_TRIALS_LOCAL_ACTIONS_V232,
  XENO_TRIALS_LOCAL_OPPONENT_KEYS_V232 } from '../src/xeno-trials-local-input-v232.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, releaseXenoTrialsControlsV150,
  setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';

// Explicit host doubles exercise the actual local controller and native engine.
// Storage is an isolated in-memory localStorage contract, not a game save.
const clone = value => JSON.parse(JSON.stringify(value));
function storage() {
  const values = new Map([['campaign-save-fixture', 'untouched']]);
  return { values, getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
}
function emitter() {
  const listeners = new Map();
  return { addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    emit(type, event) { for (const fn of [...listeners.get(type) || []]) fn(event); },
    count: () => [...listeners.values()].reduce((sum, entries) => sum + entries.size, 0) };
}
function fixture(options = {}) {
  const host = emitter(), canvas = { tagName: 'CANVAS' }, releases = [], pads = [];
  const state = { active: true, paused: false, focused: true, profile: options.profile ?? null };
  const document = { ...emitter(), hidden: false, activeElement: canvas, hasFocus: () => state.focused };
  const controller = createXenoTrialsLocalInputV232({ window: host, document, canvas,
    acceptsControls: () => state.active, isPaused: () => state.paused, readGamepads: () => pads,
    getBindingsV234: () => state.profile, onRelease: (...args) => releases.push(args), ...options });
  const key = (code, down = true, fields = {}) => {
    const event = { code, target: canvas, prevented: false,
      preventDefault() { this.prevented = true; }, ...fields };
    host.emit(down ? 'keydown' : 'keyup', event); return event;
  };
  return { host, canvas, document, controller, state, releases, pads, key };
}
const neutral = value => assert.ok(Object.values(value).every(held => held === false), JSON.stringify(value));
const freshCodes = ['KeyA', 'KeyB', 'KeyM', 'KeyN', 'KeyW', 'KeyX', 'KeyY',
  'Digit0', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9'];

test('defaults expose all 17 stable primary keys without sharing keys between players', () => {
  const profile = getXenoTrialsDefaultBindingsV234();
  assert.deepEqual(actions, XENO_TRIALS_LOCAL_ACTIONS_V232);
  assert.equal(actions.length, 17); assert.equal(profile.schema, 234);
  assert.deepEqual(profile.player, { left: 'KeyQ', right: 'KeyD', jump: 'KeyZ', guard: 'KeyS',
    light: 'KeyJ', heavy: 'KeyK', special: 'KeyL', super: 'KeyI', crouch: 'KeyC', evade: 'ShiftLeft',
    antiAir: 'KeyU', parry: 'KeyV', signature2: 'KeyH', signature3: 'KeyO', interact: 'KeyE', tag: 'KeyR', assist: 'KeyG' });
  assert.deepEqual(Object.fromEntries(actions.map(action => [profile.opponent[action], action])), XENO_TRIALS_LOCAL_OPPONENT_KEYS_V232);
  assert.equal(validateXenoTrialsBindingsV234(profile).valid, true);
  profile.player.light = 'Digit1';
  assert.equal(getXenoTrialsDefaultBindingsV234().player.light, 'KeyJ');
});

test('no preference retains the exact historical solo aliases and excludes every P2 arrow in local play', () => {
  const expected = { ArrowLeft: 'left', KeyQ: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyZ: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'guard', KeyS: 'guard',
    KeyC: 'crouch', ShiftLeft: 'evade', ShiftRight: 'evade', KeyU: 'antiAir', KeyV: 'parry', KeyH: 'signature2',
    KeyO: 'signature3', KeyJ: 'light', KeyK: 'heavy', KeyL: 'special', KeyI: 'super', KeyE: 'interact' };
  assert.deepEqual(getXenoTrialsPlayerKeysV234(null), expected);
  const local = getXenoTrialsPlayerKeysV234(undefined, { mode: 'local', team: true });
  for (const code of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) assert.equal(local[code], undefined);
  assert.equal(local.KeyA, 'left'); assert.equal(local.KeyW, 'jump'); assert.equal(local.Space, 'jump');
  assert.equal(local.ShiftRight, 'evade'); assert.equal(local.KeyR, 'tag'); assert.equal(local.KeyG, 'assist');
  assert.equal(Object.isFrozen(local), true);
  assert.deepEqual(getXenoTrialsPlayerKeysV234(null, { side: 'opponent', mode: 'local', team: true }), XENO_TRIALS_LOCAL_OPPONENT_KEYS_V232);
});

test('a customized profile maps every action once and disables the old unchosen aliases', () => {
  const profile = getXenoTrialsDefaultBindingsV234();
  profile.player = Object.fromEntries(actions.map((action, index) => [action, freshCodes[index]]));
  const before = clone(profile), keys = getXenoTrialsPlayerKeysV234(profile, { mode: 'local', team: true });
  assert.equal(Object.keys(keys).length, 17);
  for (const [index, action] of actions.entries()) assert.equal(keys[freshCodes[index]], action);
  assert.equal(keys.KeyJ, undefined); assert.equal(keys.KeyQ, undefined); assert.equal(keys.ShiftLeft, undefined);
  assert.deepEqual(profile, before);
  assert.throws(() => { keys.KeyQ = 'light'; }, TypeError);
});

test('duplicate, reserved and cross-local collisions are rejected with actionable details', () => {
  const duplicate = getXenoTrialsDefaultBindingsV234(); duplicate.player.light = duplicate.player.heavy;
  let checked = validateXenoTrialsBindingsV234(duplicate);
  assert.equal(checked.valid, false); assert.equal(checked.reason, 'duplicate');
  assert.deepEqual(checked.conflicts[0], { type: 'duplicate', side: 'player', action: 'heavy', code: 'KeyK', otherAction: 'light' });
  for (const code of rules.reservedCodes) {
    const profile = getXenoTrialsDefaultBindingsV234(); profile.player.light = code;
    checked = validateXenoTrialsBindingsV234(profile);
    assert.equal(checked.reason, 'reserved', code); assert.equal(checked.conflicts[0].code, code);
  }
  const shared = getXenoTrialsDefaultBindingsV234(); shared.player.light = 'Numpad1';
  assert.equal(validateXenoTrialsBindingsV234(shared).reason, 'shared');
  assert.equal(validateXenoTrialsBindingsV234(shared, { mode: 'solo' }).valid, true);
  assert.equal(saveXenoTrialsBindingsV234(storage(), shared).reason, 'shared', 'persisted preferences must remain safe for a later local match');
  assert.deepEqual(getXenoTrialsPlayerKeysV234(shared, { mode: 'local' }), {});
});

test('malformed imports, unknown fields and unsafe physical codes cannot become key maps', () => {
  for (const change of [profile => { profile.schema = 232; }, profile => { profile.extra = true; },
    profile => { profile.player.extra = 'KeyB'; }, profile => { delete profile.opponent.assist; },
    profile => { profile.player = []; }, profile => { profile.opponent = null; }]) {
    const profile = getXenoTrialsDefaultBindingsV234(); change(profile);
    assert.equal(validateXenoTrialsBindingsV234(profile).reason, 'schema');
  }
  for (const code of ['j', 'Keyj', 'KeyJ ', 'F12', 'ControlLeft', 'MetaRight', 'AltLeft', 'Unidentified', 'a'.repeat(200), null, 4, {}]) {
    const profile = getXenoTrialsDefaultBindingsV234(); profile.player.light = code;
    assert.equal(validateXenoTrialsBindingsV234(profile).reason, 'invalid-code', String(code));
    assert.deepEqual(getXenoTrialsPlayerKeysV234(profile, { mode: 'local' }), {});
  }
  assert.equal(validateXenoTrialsBindingsV234(null).reason, 'schema');
  assert.equal(validateXenoTrialsBindingsV234(getXenoTrialsDefaultBindingsV234(), { mode: 'unknown' }).reason, 'mode');
});

test('storage is separate, bounded, detached and reset restores the absent legacy path', () => {
  const db = storage(), baseline = [...db.values];
  assert.deepEqual(loadXenoTrialsBindingsV234(db), { profile: null, reason: null });
  assert.deepEqual([...db.values], baseline, 'reading defaults must not write a preference');
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.light = 'Digit1';
  const saved = saveXenoTrialsBindingsV234(db, profile);
  assert.equal(saved.saved, true); assert.deepEqual(loadXenoTrialsBindingsV234(db).profile, profile);
  saved.profile.player.light = 'Digit2'; profile.player.light = 'Digit3';
  assert.equal(loadXenoTrialsBindingsV234(db).profile.player.light, 'Digit1');
  assert.equal(db.values.get('campaign-save-fixture'), 'untouched');
  assert.equal(db.values.size, 2);
  assert.deepEqual(resetXenoTrialsBindingsV234(db), { saved: true, profile: null, reason: null });
  assert.deepEqual([...db.values], baseline);
  assert.deepEqual(loadXenoTrialsBindingsV234(db), { profile: null, reason: null });
});

test('oversized or corrupt storage never imports a partial profile or alters its source', () => {
  const db = storage(), valid = JSON.stringify(getXenoTrialsDefaultBindingsV234());
  db.values.set(rules.storageKey, valid.padEnd(rules.maximumCharacters, ' '));
  assert.equal(loadXenoTrialsBindingsV234(db).reason, null, 'the explicit size boundary is inclusive');
  for (const [raw, reason] of [[' '.repeat(rules.maximumCharacters + 1), 'size'], ['{', 'json'],
    ['null', 'schema'], ['[]', 'schema'], ['{"schema":234,"__proto__":{"polluted":true}}', 'schema']]) {
    db.values.set(rules.storageKey, raw); const before = [...db.values];
    assert.equal(loadXenoTrialsBindingsV234(db).reason, reason);
    assert.equal(loadXenoTrialsBindingsV234(db).profile, null);
    assert.deepEqual([...db.values], before);
  }
  assert.equal({}.polluted, undefined);
});

test('unavailable reads, failed writes and failed resets preserve the prior preference', () => {
  const db = storage(), profile = getXenoTrialsDefaultBindingsV234(); saveXenoTrialsBindingsV234(db, profile);
  const before = [...db.values], failed = { getItem: db.getItem,
    setItem() { throw new Error('quota'); }, removeItem() { throw new Error('denied'); } };
  profile.player.light = 'Digit1';
  assert.equal(saveXenoTrialsBindingsV234(failed, profile).reason, 'storage');
  assert.equal(resetXenoTrialsBindingsV234(failed).saved, false);
  assert.deepEqual([...db.values], before);
  assert.equal(loadXenoTrialsBindingsV234({ getItem() { throw new Error('denied'); } }).reason, 'storage');
  assert.equal(saveXenoTrialsBindingsV234(null, profile).saved, false);
  assert.equal(resetXenoTrialsBindingsV234(null).saved, false);
});

test('real local controller owns all customized P2 actions without sharing a P1 key or retaining old numpad aliases', t => {
  const profile = getXenoTrialsDefaultBindingsV234();
  profile.opponent = Object.fromEntries(actions.map((action, index) => [action, freshCodes[index]]));
  const f = fixture({ profile }); t.after(() => f.controller.stop());
  for (const [index, action] of actions.entries()) {
    const code = freshCodes[index];
    assert.equal(f.controller.ownsOpponentKey(code), true);
    assert.equal(f.key(code).prevented, true);
    assert.deepEqual(Object.entries(f.controller.getOpponentInput()).filter(([, held]) => held), [[action, true]]);
    neutral(f.controller.getPlayerInput()); f.key(code, false);
  }
  for (const code of Object.keys(XENO_TRIALS_LOCAL_OPPONENT_KEYS_V232)) {
    assert.equal(f.controller.ownsOpponentKey(code), false); assert.equal(f.key(code).prevented, false); f.key(code, false);
  }
  assert.equal(f.releases.some(([, , reason]) => reason === 'bindings-change'), false, 'unchanged profile reads must not manufacture releases');
});

test('custom team keys and physical rearming survive pause, focus, profile replacement and cleanup', t => {
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.tag = 'Digit8'; profile.player.assist = 'Digit9';
  profile.opponent.light = 'Digit7';
  const f = fixture({ profile }); t.after(() => f.controller.stop());
  assert.equal(f.controller.ownsKey('KeyR'), false); assert.equal(f.controller.ownsKey('KeyG'), false);
  f.key('Digit8'); f.key('Digit9');
  assert.equal(f.controller.getPlayerInput().tag, true); assert.equal(f.controller.getPlayerInput().assist, true);
  f.state.paused = true; f.controller.poll(); neutral(f.controller.getPlayerInput());
  f.state.paused = false; f.key('Digit8', true, { repeat: true }); neutral(f.controller.getPlayerInput());
  f.key('Digit8', false); f.key('Digit8'); assert.equal(f.controller.getPlayerInput().tag, true);
  f.key('Digit8', false); f.key('Digit9', false); f.key('Digit7');
  f.document.activeElement = { tagName: 'INPUT' }; f.document.emit('focusin', { target: f.document.activeElement });
  neutral(f.controller.getOpponentInput()); f.document.activeElement = f.canvas;
  f.key('Digit7', true, { repeat: true }); neutral(f.controller.getOpponentInput());
  f.key('Digit7', false); f.key('Digit7'); assert.equal(f.controller.getOpponentInput().light, true);
  f.state.profile = getXenoTrialsDefaultBindingsV234(); f.controller.poll();
  neutral(f.controller.getOpponentInput()); assert.ok(f.releases.some(([, , reason]) => reason === 'bindings-change'));
  f.key('Digit7', false); f.state.profile = profile; f.controller.poll(); f.key('Digit7');
  assert.equal(f.controller.getOpponentInput().light, true, 'old-owner keyup must clear its latch after remapping');
  f.controller.stop(); assert.equal(f.host.count(), 0); assert.equal(f.document.count(), 0);
  f.key('Digit7'); neutral(f.controller.getOpponentInput());
});

test('invalid dynamic preferences fail closed and CPU mode never claims a second keyboard owner', t => {
  const f = fixture(); t.after(() => f.controller.stop()); f.key('Numpad1');
  f.state.profile = { schema: 234 }; f.controller.poll();
  neutral(f.controller.getOpponentInput()); assert.equal(f.controller.ownsOpponentKey('Numpad1'), false);
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.tag = 'Digit8'; profile.opponent.light = 'Digit7';
  const cpu = fixture({ profile, opponentEnabled: false }); t.after(() => cpu.controller.stop());
  assert.equal(cpu.controller.ownsOpponentKey('Digit7'), false); assert.equal(cpu.key('Digit7').prevented, false);
  cpu.key('Digit8'); assert.equal(cpu.controller.getPlayerInput().tag, true); neutral(cpu.controller.getOpponentInput());
});

test('preference changes and reconnects keep standard pads neutral until their real physical release', t => {
  const f = fixture(); t.after(() => f.controller.stop());
  const pad = { index: 1, id: 'V234 declared standard pad', connected: true, mapping: 'standard',
    axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  f.pads.push(pad); f.controller.poll();
  pad.buttons[2] = { pressed: true, value: 1 }; f.controller.poll();
  assert.equal(f.controller.getOpponentInput().light, true);
  const profile = getXenoTrialsDefaultBindingsV234(); profile.opponent.light = 'Digit7';
  f.state.profile = profile; f.controller.poll(); neutral(f.controller.getOpponentInput());
  f.controller.poll(); neutral(f.controller.getOpponentInput());
  pad.buttons[2] = { pressed: false, value: 0 }; f.controller.poll();
  pad.buttons[2] = { pressed: true, value: 1 }; f.controller.poll();
  assert.equal(f.controller.getOpponentInput().light, true, 'keyboard customization does not change pad semantics');
  f.key('Digit7'); f.pads.length = 0; f.controller.poll();
  neutral(f.controller.getOpponentInput()); f.pads.push(pad); f.controller.poll(); neutral(f.controller.getOpponentInput());
  pad.buttons[2] = { pressed: false, value: 0 }; f.key('Digit7', false); f.controller.poll();
  f.key('Digit7'); assert.equal(f.controller.getOpponentInput().light, true);
});

test('native engine receives a remapped human P2 hit and a remapped P1 relay without changing match config', t => {
  const config = { playerId: 'warrior', opponentId: 'warrior', introSeconds: 0,
    exhibitionV232: { mode: 'tag', controls: 'local', assists: true,
      playerTeam: [{ id: 'warrior' }, { id: 'defender' }], opponentTeam: [{ id: 'warrior' }, { id: 'xenoborg' }] } };
  const match = createXenoTrialsMatchV96(config), profile = getXenoTrialsDefaultBindingsV234();
  profile.opponent.light = 'Digit7'; profile.player.tag = 'Digit8'; profile.player.assist = 'Digit9';
  const f = fixture({ profile, onRelease: (side, input) => releaseXenoTrialsControlsV150(match, side, input) });
  t.after(() => f.controller.stop());
  // Explicit native contact-position fixture; attacks, HP and relay resolution
  // all use the production fixed-step engine, with no mocked impact callback.
  match.fighters[0].x = 400; match.fighters[1].x = 650;
  match.fighters[1].x += 18 - getXenoTrialsBodyGapV105(...match.fighters);
  const step = () => { f.controller.poll(); stepXenoTrialsMatchV96(match, 1 / 120, f.controller.getPlayerInput(), f.controller.getOpponentInput()); };
  const canonicalConfig = clone(match.config), hp = match.fighters[0].hp;
  f.key('Numpad1'); step(); assert.equal(match.fighters[1].attack, null, 'the old physical code no longer attacks');
  f.key('Numpad1', false); f.key('Digit7');
  for (let tick = 0; tick < 20; tick++) step();
  assert.equal(match.opponentInputSourceV163, 'direct'); assert.ok(match.fighters[0].hp < hp);
  assert.equal(match.fighters[1].stats.hits, 1); assert.equal(match.fighters[0].stats.hits, 0);
  f.key('Digit7', false);
  for (let tick = 0; tick < 80; tick++) step();
  const first = match.fighters[0].id;
  f.key('Digit8'); step(); assert.equal(match.tagV232.teams.player.transition.stage, 'out');
  for (let tick = 0; tick < 60; tick++) step();
  assert.notEqual(match.fighters[0].id, first); assert.equal(match.tagV232.teams.player.changes, 1);
  assert.deepEqual(match.config, canonicalConfig); assert.equal(match.bindingsV234, undefined);
  setXenoTrialsPausedV96(match, true); f.state.paused = true; f.controller.poll();
  setXenoTrialsPausedV96(match, false); f.state.paused = false;
  for (let tick = 0; tick < 20; tick++) step();
  assert.equal(match.tagV232.teams.player.changes, 1);
});
