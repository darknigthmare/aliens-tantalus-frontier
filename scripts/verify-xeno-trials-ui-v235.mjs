import test from 'node:test';
import assert from 'node:assert/strict';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_INVESTIGATIONS_V235 } from '../src/xeno-trials-investigations-v235.js';
import { renderXenoTrialsInvestigationsBoardV235 } from '../src/xeno-trials-investigations-ui-v235.js';
import { buildXenoTrialsCoopConfigV235, renderXenoTrialsCoopFormV235 } from '../src/xeno-trials-coop-ui-v235.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V235 } from '../src/xeno-trials-coop-v235.js';
import { getXenoTrialsDefaultPadBindingsV235, XENO_TRIALS_PAD_BINDINGS_V235 } from '../src/xeno-trials-pad-bindings-v235.js';

const copy = value => JSON.parse(JSON.stringify(value));
function uiFixture() {
  // Declared host/DOM/save-owner/storage doubles. Distance and guard are
  // prepared persisted proofs here; native completion is covered independently.
  const state = { profile: normalizeXenoTrialsProgressV96({ ...createXenoTrialsProgressV96(), practiceClearedV207: ['distance', 'guard'] }),
    draft: getXenoTrialsDefaultPadBindingsV235(), owner: 'ui235-a', allowed: true, failed: false,
    commits: 0, applications: [], paused: true, notices: [], renders: 0 };
  const values = new Map(), elements = new Map();
  const storage = { failed: false, writes: 0, getItem: key => values.get(key) ?? null,
    setItem(key, value) { if (this.failed) throw Error('quota'); this.writes++; values.set(key, value); },
    removeItem(key) { if (this.failed) throw Error('quota'); this.writes++; values.delete(key); } };
  const status = { textContent: '' };
  const editor = { innerHTML: '', querySelector(selector) {
    if (selector === '[data-xt-pad-status]') return status;
    if (selector === '[data-xt-pad-deadzone]') return { value: String(state.draft.deadzone * 100) };
    let match = selector.match(/^\[data-xt-pad-port="(player|opponent)"\]$/);
    if (match) return { value: String(state.draft[match[1]].port) };
    match = selector.match(/^\[data-xt-pad-side="(player|opponent)"\]\[data-xt-pad-action="([a-zA-Z0-9]+)"\]$/);
    return match ? { value: state.draft[match[1]].actions[match[2]] } : null;
  } };
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, selectionStep: 'combat', padBindingsV235: null, investigationOwnerV235: state.owner,
    root: { scrollTop: 0 }, getOwnerIdV233: () => state.owner, canCommit: () => state.allowed,
    getProgress: () => state.profile, replayStorageV232: () => storage,
    state: () => normalizeXenoTrialsProgressV96(state.profile),
    onCommit(profile) { if (state.failed) throw Error('quota'); state.commits++; state.profile = copy(profile); },
    render() { state.renders++; }, renderInvestigationsV235() { state.renders++; },
    message(value) { state.notices.push(value); }, updateMatch() {},
    runtime: { getState: () => ({ paused: state.paused }),
      setPadBindingsV235(profile) { state.applications.push(copy(profile)); return true; }, pause() {} },
    el(key) {
      if (key === 'pad-bindings-editor') return editor;
      if (!elements.has(key)) elements.set(key, { hidden: false, innerHTML: '', querySelector: () => status });
      return elements.get(key);
    },
  });
  return { ui, state, storage, status, values };
}

test('cooperative preparation offers eighty authored protocols while admitting owned friendly models only', () => {
  const profile = createXenoTrialsProgressV96();
  for (const entry of XENO_TRIALS_COOP_PROTOCOLS_V235) {
    const config = buildXenoTrialsCoopConfigV235({ player: 'warrior::', partner: 'runner::', protocolId: entry.id, seed: 235 }, profile);
    assert.ok(config); assert.equal(config.coopV234.protocolId, entry.id);
    assert.equal(config.stageId, entry.stageId); assert.equal(config.activityV119, undefined);
    assert.equal(config.padBindingsV235, undefined); assert.equal(config.exhibitionV232, undefined);
  }
  for (const mutation of [{ player: 'queen::' }, { partner: 'queen::' }, { seed: 0 }, { seed: 1.5 }, { protocolId: 'invented' }])
    assert.equal(buildXenoTrialsCoopConfigV235({ player: 'warrior::', partner: 'runner::', protocolId: XENO_TRIALS_COOP_PROTOCOLS_V235[0].id, seed: 235, ...mutation }, profile), null);
  const html = renderXenoTrialsCoopFormV235(profile);
  assert.equal((html.match(/>FINALE · /g) || []).length, 40);
  assert.equal((html.match(/>VAGUES · /g) || []).length, 40);
  assert.match(html, /Les finales réservent à leur contact majeur ses PV/);
  assert.doesNotMatch(html, /option value="queen::"|name="reward"|data-xt-coop="rewards"/);
});

test('paused pad preferences save independently, update the live owner and retain campaign economy exactly', () => {
  const { ui, state, storage, values } = uiFixture(), before = copy(state.profile);
  state.draft.player.port = 2; state.draft.opponent.port = 3;
  [state.draft.player.actions.light, state.draft.player.actions.special] = [state.draft.player.actions.special, state.draft.player.actions.light];
  state.draft.deadzone = .4;
  assert.equal(ui.savePadBindingsV235(), true);
  assert.equal(storage.writes, 1); assert.deepEqual(ui.padBindingsV235, state.draft);
  assert.deepEqual(state.applications, [state.draft]); assert.deepEqual(state.profile, before);
  assert.deepEqual(JSON.parse(values.get(XENO_TRIALS_PAD_BINDINGS_V235.storageKey)), state.draft);
});

test('invalid controls, shared ports and unavailable storage never claim a changed pad profile', () => {
  for (const change of [draft => { draft.player.actions.light = 'button:9'; }, draft => { draft.player.port = 1; },
    draft => { draft.deadzone = .99; }, draft => { draft.player.actions.light = draft.player.actions.heavy; }, () => {}]) {
    const { ui, state, storage, status } = uiFixture(); change(state.draft);
    if (state.draft.player.actions.light === 'button:2' && state.draft.player.port === 0 && state.draft.deadzone === .3) storage.failed = true;
    const before = copy(state.profile);
    assert.equal(ui.savePadBindingsV235(), false); assert.equal(ui.padBindingsV235, null);
    assert.deepEqual(state.applications, []); assert.equal(storage.writes, 0); assert.deepEqual(state.profile, before);
    assert.match(status.textContent, /refusée/);
  }
});

test('pad reset removes the preference only after successful storage and preserves the previous live map on failure', () => {
  const { ui, state, storage, values } = uiFixture(); assert.equal(ui.savePadBindingsV235(), true);
  const previous = copy(ui.padBindingsV235); storage.failed = true;
  assert.equal(ui.resetPadBindingsV235(), false); assert.deepEqual(ui.padBindingsV235, previous);
  assert.equal(state.applications.length, 1);
  storage.failed = false; assert.equal(ui.resetPadBindingsV235(), true);
  assert.equal(ui.padBindingsV235, null); assert.equal(values.has(XENO_TRIALS_PAD_BINDINGS_V235.storageKey), false);
  assert.deepEqual(state.applications.at(-1), null);
});

test('pad forms can only apply while the commands submenu owns a paused live combat', () => {
  for (const guard of [f => { f.ui.active = false; }, f => { f.ui.selectionStep = 'home'; },
    f => { f.state.paused = false; }, f => { f.ui.el('controls').hidden = true; }, f => { f.ui.runtime = null; }]) {
    const f = uiFixture(); guard(f);
    assert.equal(f.ui.savePadBindingsV235(), false); assert.equal(f.ui.resetPadBindingsV235(), false);
    assert.equal(f.storage.writes, 0); assert.deepEqual(f.state.applications, []);
  }
});

test('investigation clue and claim UI transactions grant the known model once without money, ledger or ticket writes', () => {
  const { ui, state } = uiFixture(), entry = XENO_TRIALS_INVESTIGATIONS_V235[0]; ui.selectionStep = 'investigations';
  const before = copy(state.profile);
  assert.equal(ui.investigationActionV235('claim', entry.id), false);
  for (const clue of entry.clues) assert.equal(ui.investigationActionV235('clue', clue.id), true);
  assert.equal(ui.investigationActionV235('claim', entry.id), true);
  assert.equal(ui.investigationActionV235('claim', entry.id), false);
  assert.equal(state.commits, 3); assert.deepEqual(state.profile.unlocked, [...before.unlocked, entry.fighterId]);
  for (const key of ['credits', 'xp', 'serial', 'wins', 'losses', 'draws', 'ledger', 'pending']) assert.deepEqual(state.profile[key], before[key]);
});

test('a failed investigation write leaves its earned clue available for retry without a partial grant', () => {
  const { ui, state, status } = uiFixture(), entry = XENO_TRIALS_INVESTIGATIONS_V235[0]; ui.selectionStep = 'investigations';
  const before = copy(state.profile); state.failed = true;
  assert.equal(ui.investigationActionV235('clue', entry.clues[0].id), false);
  assert.deepEqual(state.profile, before); assert.match(status.textContent, /non conservée/);
  state.failed = false; assert.equal(ui.investigationActionV235('clue', entry.clues[0].id), true);
  assert.equal(ui.investigationActionV235('clue', entry.clues[0].id), false); assert.equal(state.commits, 1);
});

test('investigation writes reject a switched owner, pending evaluation, closed screen or read-only timeline', () => {
  for (const guard of [f => { f.ui.active = false; }, f => { f.state.allowed = false; },
    f => { f.state.owner = 'ui235-b'; }, f => { f.ui.selectionStep = 'home'; },
    f => { f.ui.state = () => ({ ...f.state.profile, pending: {} }); }]) {
    const f = uiFixture(); f.ui.selectionStep = 'investigations'; guard(f); const before = copy(f.state.profile);
    assert.equal(f.ui.investigationActionV235('clue', XENO_TRIALS_INVESTIGATIONS_V235[0].clues[0].id), false);
    assert.equal(f.state.commits, 0); assert.deepEqual(f.state.profile, before);
  }
});

test('advanced evidence opens the actual advanced board and focuses its requested lesson', () => {
  const { ui, state } = uiFixture(); ui.selectionStep = 'investigations';
  let opened = 0, focused = 0;
  ui.openAdvancedV234 = () => { opened++; return true; };
  ui.el = () => ({ querySelector(selector) { assert.equal(selector, '[data-xt-advanced-start="heavy-assist"]'); return { focus() { focused++; }, scrollIntoView() {} }; } });
  assert.equal(ui.openInvestigationEvidenceV235('advanced::heavy-assist'), true);
  assert.equal(opened, 1); assert.equal(focused, 1);
  state.owner = 'other'; assert.equal(ui.openInvestigationEvidenceV235('advanced::heavy-assist'), false);
});

test('three new native lesson receipts persist in the existing namespace without changing rewards', () => {
  for (const id of ['parry-punish', 'anti-air-intercept', 'grab-escape']) {
    const { ui, state } = uiFixture(), before = copy(state.profile);
    ui.activeAdvancedV234 = id; ui.activeAdvancedOwnerV234 = state.owner;
    ui.runtime.getAdvancedTrainingCompletionV234 = () => ({ id, marker: `advanced-${id}-v235`, credits: 0, xp: 0 });
    assert.equal(ui.persistAdvancedV234({ state: 'complete' }), true);
    assert.deepEqual(state.profile.advancedTrainingClearedV234, [id]);
    assert.equal(ui.persistAdvancedV234({ state: 'complete' }), true); assert.equal(state.commits, 1);
    for (const key of Object.keys(before)) assert.deepEqual(state.profile[key], before[key]);
  }
});

test('new investigation markup keeps future identity and lore sealed while showing real alternative proof choices', () => {
  const profile = createXenoTrialsProgressV96(), html = renderXenoTrialsInvestigationsBoardV235(profile);
  assert.equal((html.match(/data-xt-investigation-select=/g) || []).length, 4);
  assert.match(html, /IDENTITÉ SOUS SCELLÉS/); assert.match(html, /data-condition="any"/);
  for (const entry of XENO_TRIALS_INVESTIGATIONS_V235) for (const clue of entry.clues) assert.equal(html.includes(clue.text), false);
  assert.equal(html.includes('data-xt-investigation-claim="xinv235-acid-spectrum" disabled'), true);
  assert.equal(profile.investigationsV235, undefined);
});
