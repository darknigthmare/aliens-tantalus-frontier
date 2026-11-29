import assert from 'node:assert/strict';
import test from 'node:test';
import { XENO_TRIALS_PAD_BINDINGS_V235 as rules, XENO_TRIALS_PAD_ACTIONS_V235 as actions,
  XENO_TRIALS_PAD_CONTROLS_V235 as controls, getXenoTrialsDefaultPadBindingsV235 as defaults,
  validateXenoTrialsPadBindingsV235 as validate, loadXenoTrialsPadBindingsV235 as load,
  saveXenoTrialsPadBindingsV235 as save, resetXenoTrialsPadBindingsV235 as reset,
  sampleXenoTrialsPadBindingsV235 as sample } from '../src/xeno-trials-pad-bindings-v235.js';
import { renderXenoTrialsPadBindingsEditorV235, readXenoTrialsPadBindingsEditorV235,
  formatXenoTrialsPadControlV235 } from '../src/xeno-trials-pad-bindings-ui-v235.js';
import { createXenoTrialsGamepadV186 } from '../src/xeno-trials-gamepad-v186.js';
import { createXenoTrialsLocalInputV232 } from '../src/xeno-trials-local-input-v232.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, releaseXenoTrialsControlsV150 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { buildExhibitionConfigV232 } from '../src/xeno-trials-exhibition-ui-v232.js';
import { createXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';

// Declared doubles: localStorage, standard gamepad arrays and host event/focus.
// Native contacts and relay tests below never inject HP, meter, position, stats,
// outcomes, progression receipts or engine state. Physical hardware is not claimed.
const clone = value => JSON.parse(JSON.stringify(value));
const pad = (index = 0, id = `pad-${index}`) => ({ index, id, mapping: 'standard', connected: true,
  axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
const press = (value, index, amount = 1) => { value.buttons[index] = { pressed: amount >= .5, value: amount }; };
const clear = value => { value.axes.fill(0); value.buttons.forEach((_, index) => press(value, index, 0)); };
const neutral = input => assert.ok(Object.values(input).every(value => value === false), JSON.stringify(input));
const active = { active: true, paused: false, focused: true, allowMoves: true, allowAdvanced: true };
function storage() {
  const values = new Map([['campaign-save-fixture', 'unchanged']]);
  return { values, getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key) };
}
function events() {
  const listeners = new Map();
  return { addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    emit(type, fields) { for (const fn of [...listeners.get(type) || []]) fn(fields); } };
}
function local(profile = defaults(), options = {}) {
  const host = events(), canvas = { tagName: 'CANVAS' }, releases = [], pauses = [], disconnects = [], pads = [];
  const state = { profile, active: true, paused: false, focused: true };
  const document = { ...events(), hidden: false, activeElement: canvas, hasFocus: () => state.focused };
  const controller = createXenoTrialsLocalInputV232({ window: host, document, canvas,
    acceptsControls: () => state.active, isPaused: () => state.paused, readGamepads: () => pads,
    getPadBindingsV235: () => state.profile, onRelease: (...args) => releases.push(args),
    onPauseToggle: event => pauses.push(event), onDisconnect: event => disconnects.push(event), ...options });
  return { host, document, canvas, state, pads, controller, releases, pauses, disconnects };
}

test('primary drafts cover 17 actions on two distinct ports and are independent values', () => {
  const profile = defaults(), before = clone(profile);
  assert.equal(actions.length, 17); assert.equal(validate(profile).valid, true);
  assert.deepEqual(Object.keys(profile.player.actions), actions);
  assert.equal(profile.player.port, 0); assert.equal(profile.opponent.port, 1);
  assert.equal(profile.deadzone, .3); assert.equal(controls.includes('button:9'), false);
  profile.player.actions.light = 'button:4'; assert.deepEqual(defaults(), before);
  assert.equal(defaults().player.actions.interact, defaults().player.actions.tag, 'L3 has context-exclusive native uses');
});

test('imports reject malformed fields, arbitrary controls, shared ports and unbounded calibration', () => {
  for (const mutate of [p => p.schema = 234, p => p.extra = true, p => delete p.opponent.actions.parry,
    p => p.player.extra = true, p => p.player.actions = [], p => p.opponent = null]) {
    const profile = defaults(); mutate(profile); assert.equal(validate(profile).reason, 'schema');
  }
  for (const token of ['button:9', 'button:17', 'button:-1', 'axis:4:1', 'axis:0:0', 'axis:0:2',
    'axis:0:+1', 'button:2 ', '<script>', null, {}, 2]) {
    const profile = defaults(); profile.player.actions.light = token; assert.equal(validate(profile).valid, false, String(token));
  }
  for (const value of [-1, 4, .5, '0', Infinity, NaN, null]) {
    const profile = defaults(); profile.player.port = value; assert.equal(validate(profile).reason, 'port');
  }
  const shared = defaults(); shared.opponent.port = 0; assert.equal(validate(shared).reason, 'shared-port');
  for (const value of [.149, .601, NaN, Infinity, '.3', null]) {
    const profile = defaults(); profile.deadzone = value; assert.equal(validate(profile).reason, 'deadzone');
  }
  for (const value of [.15, .6]) { const profile = defaults(); profile.deadzone = value; assert.equal(validate(profile).valid, true); }
});

test('only context-exclusive interaction and relay may share a physical control', () => {
  const profile = defaults(), p = pad(); press(p, 10);
  let result = sample(profile, p, { allowInteract: true }); assert.equal(result.input.interact, true); assert.equal(result.input.tag, false);
  result = sample(profile, p, { team: true }); assert.equal(result.input.tag, true); assert.equal(result.input.interact, false);
  result = sample(profile, p, { team: true, allowInteract: true });
  assert.equal(result.reason, 'conflicting-context'); assert.equal(result.held, true);
  assert.equal(result.input.interact, false); assert.equal(result.input.tag, false);
  const invalid = defaults(); invalid.player.actions.light = 'button:10'; assert.equal(validate(invalid).reason, 'duplicate');
  invalid.player.actions.light = invalid.player.actions.heavy; assert.equal(validate(invalid).reason, 'duplicate');
});

test('signed axes honor calibration, analog trigger thresholds, dominance and contradictory release evidence', () => {
  const profile = defaults(), p = pad();
  for (const value of [0, -.3, .3, NaN, Infinity]) { p.axes[0] = value; neutral(sample(profile, p).input); }
  p.axes[0] = .31; assert.equal(sample(profile, p).input.right, true);
  profile.deadzone = .45; neutral(sample(profile, p).input); p.axes[0] = .46; assert.equal(sample(profile, p).input.right, true);
  clear(p); press(p, 6, .54); press(p, 7, .54); neutral(sample(profile, p).input);
  press(p, 6, .55); press(p, 7, .55); assert.equal(sample(profile, p).input.guard, true); assert.equal(sample(profile, p).input.super, true);
  clear(p); p.axes[2] = .9; p.axes[3] = -.7; let input = sample(profile, p).input;
  assert.equal(input.signature3, true); assert.equal(input.antiAir, false);
  p.axes[3] = -.9; input = sample(profile, p).input; assert.equal(input.signature3, false); assert.equal(input.antiAir, true);
  clear(p); profile.player.actions.left = 'button:14'; profile.player.actions.right = 'button:15'; press(p, 14); press(p, 15);
  const both = sample(profile, p); neutral(both.input); assert.equal(both.held, true, 'opposite directions cannot pretend the pad was released');
  assert.equal(sample(profile, { ...p, index: 3 }).reason, 'controller');
});

test('storage stays separate, bounded and detached, and reset restores the absent preference', () => {
  const db = storage(), baseline = [...db.values], profile = defaults();
  assert.deepEqual(load(db), { profile: null, reason: null }); assert.deepEqual([...db.values], baseline);
  const receipt = save(db, profile); assert.equal(receipt.saved, true); assert.equal(db.values.size, 2);
  profile.player.port = 3; receipt.profile.player.port = 2; assert.equal(load(db).profile.player.port, 0);
  assert.equal(db.values.get('campaign-save-fixture'), 'unchanged');
  assert.deepEqual(reset(db), { saved: true, profile: null, reason: null }); assert.deepEqual([...db.values], baseline);
  for (const raw of ['{', 'x'.repeat(rules.maximumCharacters + 1), JSON.stringify({ schema: 235 }), 235]) {
    db.values.set(rules.storageKey, raw); assert.equal(load(db).profile, null);
    assert.equal(db.values.get(rules.storageKey), raw, 'bad input is not destructively repaired');
  }
  assert.equal(save({ setItem() { throw Error('quota'); } }, defaults()).saved, false);
  assert.equal(reset({ removeItem() { throw Error('quota'); } }).saved, false);
  assert.equal(load({ getItem() { throw Error('unavailable'); } }).reason, 'storage');
});

test('editor exposes two explicit ports, 34 labeled selects, reserved pause and a validated round-trip', () => {
  const profile = defaults(); profile.player.port = 2; profile.deadzone = .45; profile.player.actions.light = 'button:4';
  const html = renderXenoTrialsPadBindingsEditorV235(profile);
  assert.equal((html.match(/data-xt-pad-side=/g) || []).length, 34); assert.equal((html.match(/<th scope="row">/g) || []).length, 17);
  assert.match(html, /data-xt-pad-save/); assert.match(html, /data-xt-pad-reset/); assert.match(html, /aria-live="polite"/);
  assert.match(html, /Start garde la pause/); assert.doesNotMatch(html, /option value="button:9"|<form|<script/);
  const fields = { '[data-xt-pad-deadzone]': '45', '[data-xt-pad-port="player"]': '2', '[data-xt-pad-port="opponent"]': '1' };
  for (const side of ['player', 'opponent']) for (const action of actions)
    fields[`[data-xt-pad-side="${side}"][data-xt-pad-action="${action}"]`] = profile[side].actions[action];
  const root = { querySelector: key => fields[key] === undefined ? null : { value: fields[key] } };
  assert.deepEqual(readXenoTrialsPadBindingsEditorV235(root), profile);
  fields['[data-xt-pad-deadzone]'] = ''; assert.equal(validate(readXenoTrialsPadBindingsEditorV235(root)).valid, false);
  const forged = defaults(); forged.player.actions.light = '<img onerror="bad()">';
  assert.doesNotMatch(renderXenoTrialsPadBindingsEditorV235(forged), /<img|onerror|bad\(\)/);
  for (const [token, label] of [['button:2', 'X'], ['button:9', 'Start'], ['axis:2:-1', 'Stick droit ←'], ['unknown', '—']])
    assert.equal(formatXenoTrialsPadControlV235(token), label);
});

test('solo custom owner selects its precise port, stays neutral on missing controller and rearms returning identity', () => {
  const profile = defaults(); profile.player.port = 2; profile.player.actions.light = 'button:4';
  const adapter = createXenoTrialsGamepadV186({ padBindingsV235: profile }), preferred = pad(2), other = pad(0);
  press(other, 2); assert.equal(adapter.sample([other], active).connected, false);
  press(preferred, 4); neutral(adapter.sample([other, preferred], active).input);
  clear(preferred); adapter.sample([preferred], active); press(preferred, 4);
  assert.equal(adapter.sample([other, preferred], active).input.light, true);
  assert.equal(adapter.sample([other], active).disconnected, true);
  assert.equal(adapter.sample([other], active).connected, false, 'another port never substitutes');
  const replacement = pad(2, 'replacement'); press(replacement, 4);
  neutral(adapter.sample([replacement], active).input); clear(replacement); adapter.sample([replacement], active); press(replacement, 4);
  assert.equal(adapter.sample([replacement], active).input.light, true);
  replacement.id = 'second-replacement'; neutral(adapter.sample([replacement], active).input);
});

test('solo preference edits, invalid getter, pause, focus and reset do not leak a held action', () => {
  let profile = defaults(); profile.player.actions.light = 'button:4';
  const adapter = createXenoTrialsGamepadV186({ getPadBindingsV235: () => profile }), p = pad();
  adapter.sample([p], active); press(p, 4); assert.equal(adapter.sample([p], active).input.light, true);
  profile = clone(profile); profile.deadzone = .4; neutral(adapter.sample([p], active).input);
  clear(p); adapter.sample([p], active); press(p, 4); assert.equal(adapter.sample([p], active).input.light, true);
  for (const state of [{ paused: true }, { focused: false }, { active: false }]) {
    neutral(adapter.sample([p], { ...active, ...state }).input); neutral(adapter.sample([p], active).input);
    clear(p); adapter.sample([p], active); press(p, 4); assert.equal(adapter.sample([p], active).input.light, true);
  }
  profile = {}; neutral(adapter.sample([p], active).input);
  profile = null; clear(p); adapter.sample([p], active); press(p, 2);
  assert.equal(adapter.sample([p], active).input.light, true, 'absent preference returns historical X');
});

test('local custom ports and all 17 context-admitted commands remain isolated from the other player', () => {
  const profile = defaults(); profile.player.port = 2; profile.opponent.port = 3;
  for (const side of ['player', 'opponent']) {
    const f = local(profile, { teamEnabledV235: true });
    const p = pad(profile[side].port), unrelated = pad(side === 'player' ? 3 : 2); f.pads.push(unrelated, p); f.controller.poll();
    for (const action of actions.filter(action => action !== 'interact')) {
      clear(p); f.controller.poll(); const [kind, index, sign] = profile[side].actions[action].split(':');
      if (kind === 'button') press(p, Number(index)); else p.axes[Number(index)] = Number(sign);
      f.controller.poll(); const value = side === 'player' ? f.controller.getPlayerInput() : f.controller.getOpponentInput();
      assert.deepEqual(Object.keys(value).filter(key => value[key]), [action], side + ':' + action);
      neutral(side === 'player' ? f.controller.getOpponentInput() : f.controller.getPlayerInput());
    }
    f.controller.stop();
    const operation = local(profile, { teamEnabledV235: false, allowInteractV235: true });
    clear(p); operation.pads.push(p); operation.controller.poll(); press(p, 10); operation.controller.poll();
    const value = side === 'player' ? operation.controller.getPlayerInput() : operation.controller.getOpponentInput();
    assert.equal(value.interact, true); assert.equal(value.tag, false); operation.controller.stop();
  }
});

test('local profile and port replacement clears both owners and requires an actual release', () => {
  const profile = defaults(); profile.player.actions.light = profile.opponent.actions.light = 'button:4';
  const f = local(profile), a = pad(), b = pad(1); f.pads.push(a, b); f.controller.poll();
  press(a, 4); press(b, 4); f.controller.poll(); assert.equal(f.controller.getPlayerInput().light, true); assert.equal(f.controller.getOpponentInput().light, true);
  f.state.profile = clone(profile); f.state.profile.player.port = 1; f.state.profile.opponent.port = 0; f.controller.poll();
  assert.deepEqual(f.controller.view().padAssignments, { player: 1, opponent: 0 });
  neutral(f.controller.getPlayerInput()); neutral(f.controller.getOpponentInput());
  assert.ok(f.releases.some(args => args[2] === 'pad-bindings-change'));
  clear(a); clear(b); f.controller.poll(); press(a, 4); f.controller.poll();
  assert.equal(f.controller.getPlayerInput().light, false); assert.equal(f.controller.getOpponentInput().light, true);
  f.state.profile = {}; f.controller.poll(); neutral(f.controller.getPlayerInput()); neutral(f.controller.getOpponentInput());
  assert.deepEqual(f.controller.view().padAssignments, { player: null, opponent: null });
  f.state.profile = null; clear(a); clear(b); f.controller.poll();
  assert.deepEqual(f.controller.view().padAssignments, { player: 0, opponent: 1 }); press(b, 2); f.controller.poll();
  assert.equal(f.controller.getOpponentInput().light, true); f.controller.stop();
});

test('Start is the fixed custom pause shortcut and reconnect/focus cannot acknowledge a held pad', () => {
  const f = local(), a = pad(), b = pad(1); f.pads.push(a, b); f.controller.poll();
  press(a, 9); press(b, 9); f.controller.poll(); assert.equal(f.pauses.length, 1);
  f.controller.poll(); assert.equal(f.pauses.length, 1); clear(a); clear(b); f.controller.poll();
  f.state.paused = true; f.controller.poll(); press(a, 9); f.controller.poll(); assert.equal(f.pauses.length, 2);
  clear(a); f.state.paused = false; f.controller.poll(); press(a, 2); f.controller.poll(); assert.equal(f.controller.getPlayerInput().light, true);
  f.state.focused = false; f.controller.poll(); f.state.focused = true; f.controller.poll(); neutral(f.controller.getPlayerInput());
  clear(a); f.controller.poll(); press(a, 2); f.controller.poll(); assert.equal(f.controller.getPlayerInput().light, true);
  f.pads.splice(0, 1); f.controller.poll(); assert.equal(f.disconnects.length, 1); neutral(f.controller.getOpponentInput());
  const replacement = pad(0, 'new-pad'); press(replacement, 2); f.pads.push(replacement); f.controller.poll(); neutral(f.controller.getPlayerInput());
  clear(replacement); f.controller.poll(); press(replacement, 2); f.controller.poll(); assert.equal(f.controller.getPlayerInput().light, true);
  f.controller.stop();
});

function nativeFixture(mode = 'duel') {
  const progress = createXenoTrialsProgressV96(), before = JSON.stringify(progress);
  const config = buildExhibitionConfigV232({ mode, controls: 'local', assists: false,
    player0: 'warrior::', player1: 'runner::', opponent0: 'runner::', opponent1: 'warrior::',
    stageId: 'containment-deck', difficulty: 'normal', roundsToWin: 1, roundSeconds: 180, seed: 235 }, progress);
  assert.ok(config); const match = createXenoTrialsMatchV96({ ...config, introSeconds: 0 });
  const profile = defaults(); profile.player.actions.light = 'button:4'; profile.opponent.actions.light = 'button:5';
  profile.player.actions.tag = 'button:15';
  const f = local(profile, { onRelease: (side, value) => releaseXenoTrialsControlsV150(match, side, value) });
  const a = pad(), b = pad(1); f.pads.push(a, b);
  const step = count => { for (let n = 0; n < count; n++) { f.controller.poll();
    stepXenoTrialsMatchV96(match, 1 / 120, f.controller.getPlayerInput(), f.controller.getOpponentInput()); } };
  step(4); assert.equal(match.phase, 'active');
  return { match, f, a, b, step, progress, before };
}

test('native local exhibition receives two independently remapped human contacts without save or combat-state injection', () => {
  const { match, f, a, b, step, progress, before } = nativeFixture();
  a.axes[0] = 1; b.axes[0] = -1;
  for (let n = 0; n < 1000 && getXenoTrialsBodyGapV105(...match.fighters) > 6; n++) step(1);
  clear(a); clear(b); step(4); assert.ok(getXenoTrialsBodyGapV105(...match.fighters) <= 10);
  press(a, 4); step(2); assert.equal(match.fighters[0].attack?.kind, 'light'); assert.equal(match.fighters[1].attack, null);
  clear(a); step(120); assert.ok(match.fighters[0].stats.hits > 0); assert.equal(match.fighters[1].stats.hits, 0);
  press(b, 5); step(2); assert.equal(match.fighters[1].attack?.kind, 'light');
  clear(b); step(120); assert.ok(match.fighters[1].stats.hits > 0);
  assert.equal(JSON.stringify(progress), before); assert.equal(progress.pending, null); f.controller.stop();
});

test('a custom pad relay pays no progression and reaches the real native reserve member', () => {
  const { match, f, a, step, progress, before } = nativeFixture('tag');
  assert.equal(match.tagV232.teams.player.activeIndex, 0);
  press(a, 15); step(100); assert.equal(match.tagV232.teams.player.activeIndex, 1);
  assert.ok(match.events.some(event => event.type === 'tag-change-v232' && event.side === 'player'));
  assert.equal(JSON.stringify(progress), before); assert.equal(progress.pending, null); f.controller.stop();
});
