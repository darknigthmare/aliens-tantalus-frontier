import assert from 'node:assert/strict';
import test from 'node:test';
import { getXenoTrialsDefaultBindingsV234, XENO_TRIALS_BINDING_ACTIONS_V234 } from '../src/xeno-trials-bindings-v234.js';
import { formatXenoTrialsKeyV234, renderXenoTrialsBindingsEditorV234 } from '../src/xeno-trials-bindings-ui-v234.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { loadXenoTrialsArchiveMapV234, createXenoTrialsArchiveMapV234,
  XENO_TRIALS_ARCHIVE_MAP_STORAGE_KEY_V234 } from '../src/xeno-trials-archive-map-v234.js';

// These first four checks cover pure markup. Physical key capture and live
// pause belong to production runtime and browser flow tests.
test('binding labels identify physical letters, arrows, both shifts and numpad keys', () => {
  for (const [code, label] of Object.entries({ KeyQ: 'Q', KeyZ: 'Z', Digit1: '1', ArrowLeft: '←', ArrowUp: '↑',
    Numpad1: 'Pavé 1', NumpadAdd: 'Pavé +', NumpadDecimal: 'Pavé .', ShiftLeft: 'Maj. gauche',
    ShiftRight: 'Maj. droite', Space: 'Espace', Escape: 'Échap', NumpadEnter: 'Pavé Entrée' }))
    assert.equal(formatXenoTrialsKeyV234(code), label);
  for (const code of [null, undefined, 1, {}, '<script>', 'unknown']) assert.equal(formatXenoTrialsKeyV234(code), '—');
});

test('MIRE editor exposes 17 accessible command rows and two explicit keyboard owners', () => {
  const html = renderXenoTrialsBindingsEditorV234(null);
  assert.match(html, /<fieldset[^>]*data-xt-bindings-editor/);
  assert.match(html, /<legend>MIRE \/ CLAVIERS DES OPÉRATEURS<\/legend>/);
  assert.match(html, /<caption>Commandes de combat<\/caption>/);
  assert.equal((html.match(/<th scope="row">/g) || []).length, 17);
  for (const side of ['player', 'opponent']) for (const action of XENO_TRIALS_BINDING_ACTIONS_V234)
    assert.equal((html.match(new RegExp(`data-xt-bind-side="${side}" data-xt-bind-action="${action}"`, 'g')) || []).length, 1);
  assert.match(html, /aria-label="Changer frappe rapide opérateur 1"/);
  assert.match(html, /aria-label="Changer frappe rapide opérateur 2"/);
  assert.equal((html.match(/aria-pressed="false"/g) || []).length, 34);
  assert.match(html, /tabindex="0"/);
  assert.match(html, /data-xt-bind-reset/); assert.match(html, /data-xt-bind-cancel hidden/);
  assert.doesNotMatch(html, /data-xt-bind-save|<script|onkeydown|onclick/);
  assert.match(html, /variantes de touches historiques/);
});

test('pending key capture marks one owner, retains its current binding and announces cancellation', () => {
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.light = 'Digit1';
  const pending = { side: 'player', action: 'light' }, before = JSON.stringify({ profile, pending });
  const html = renderXenoTrialsBindingsEditorV234(profile, pending);
  assert.equal((html.match(/data-xt-bind-pending/g) || []).length, 1);
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
  assert.match(html, /data-xt-bind-action="light" data-xt-bind-pending[^>]*><kbd>1<\/kbd>/);
  assert.match(html, /Opérateur 1 · Frappe rapide : appuyez sur la nouvelle touche/);
  assert.match(html, /role="status" aria-live="polite"/);
  assert.match(html, /Échap pour annuler/); assert.doesNotMatch(html, /data-xt-bind-cancel hidden/);
  assert.match(html, /Carte personnalisée : une touche physique par commande/);
  assert.equal(JSON.stringify({ profile, pending }), before);
});

test('malformed editor input cannot inject markup or invent a captured action', () => {
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.light = '<img src=x onerror=alert(1)>';
  const html = renderXenoTrialsBindingsEditorV234(profile, { side: 'player', action: '<script>' });
  assert.doesNotMatch(html, /<img|<script|onerror=|data-xt-bind-pending|aria-pressed="true"/);
  assert.match(html, /<kbd>J<\/kbd>/);
  assert.match(html, /data-xt-bind-cancel hidden/);
});

function persistenceFixture() {
  // The DOM, current owner, runtime completion receipt and failed storage are
  // declared doubles. Saved practice evidence permits the first lore claim;
  // native workshop objectives are exercised in their own engine tests.
  const state = { profile: { ...createXenoTrialsProgressV96(), practiceClearedV207: ['distance', 'guard'] },
    ownerId: 'campaign:ui-v234-a', allowed: true, failCommit: false, commits: 0, pauses: 0, closed: 0,
    completion: { id: 'tag-return', marker: 'advanced-tag-return-v234', credits: 0, xp: 0 } };
  const data = new Map(), elements = new Map();
  const storage = { fail: false, writes: 0, getItem: key => data.get(key) ?? null,
    setItem(key, value) { this.writes++; if (this.fail) throw Error('quota'); data.set(key, value); } };
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, root: { scrollTop: 0 }, selectionStep: 'home', archiveStateV234: null, archivePendingV234: null,
    activeAdvancedV234: 'tag-return', activeAdvancedOwnerV234: state.ownerId,
    getProgress: () => state.profile, getOwnerIdV233: () => state.ownerId, canCommit: () => state.allowed,
    replayStorageV232: () => storage, ensureTournamentOwnerV233: () => true,
    runtime: { getAdvancedTrainingCompletionV234: () => state.completion, pause: () => state.pauses++ },
    onCommit(profile) { state.commits++; if (state.failCommit) throw Error('campaign unavailable'); state.profile = profile; },
    closeRuntime() { state.closed++; }, render() {}, message(text) { this.notice = text; },
    el(key) { if (!elements.has(key)) elements.set(key, { hidden: false, textContent: '', innerHTML: '' }); return elements.get(key); },
  });
  return { ui, state, storage, data };
}
const firstFragment = 'xam234-orientation';

test('failed archive conservation survives leaving and reopening for the same owner without changing campaign rewards', () => {
  const { ui, state, storage } = persistenceFixture(), before = JSON.stringify(state.profile);
  assert.equal(ui.openArchivesV234(), true); storage.fail = true;
  assert.equal(ui.archiveActionV234('claim', firstFragment), true);
  const pending = structuredClone(ui.archivePendingV234);
  assert.deepEqual(pending.claims, [firstFragment]);
  ui.selectionStep = 'home'; assert.equal(ui.openArchivesV234(), true);
  assert.deepEqual(ui.archivePendingV234, pending); assert.deepEqual(ui.archiveStateV234, pending);
  assert.match(ui.el('archive-panel').innerHTML, /data-xt-archive-retry/);
  assert.match(ui.el('archive-panel').innerHTML, /01 · La règle de distance/);
  assert.equal(storage.getItem(XENO_TRIALS_ARCHIVE_MAP_STORAGE_KEY_V234), null);
  assert.equal(JSON.stringify(state.profile), before); assert.equal(state.commits, 0);
});

test('archive retry retains the failed fragment then publishes and displays that exact pending state once storage recovers', () => {
  const { ui, state, storage } = persistenceFixture(); ui.openArchivesV234(); storage.fail = true;
  ui.archiveActionV234('claim', firstFragment); const pending = structuredClone(ui.archivePendingV234);
  assert.equal(ui.retryArchiveV234(), false); assert.deepEqual(ui.archivePendingV234, pending);
  // A stale reader must adopt the recovered pending state on successful retry.
  ui.archiveStateV234 = createXenoTrialsArchiveMapV234({ ownerId: state.ownerId }); storage.fail = false;
  assert.equal(ui.retryArchiveV234(), true);
  assert.equal(ui.archivePendingV234, null); assert.deepEqual(ui.archiveStateV234, pending);
  assert.deepEqual(loadXenoTrialsArchiveMapV234(storage, state.profile, { ownerId: state.ownerId }), pending);
  assert.doesNotMatch(ui.el('archive-panel').innerHTML, /data-xt-archive-retry/);
  const writes = storage.writes; assert.equal(ui.retryArchiveV234(), false); assert.equal(storage.writes, writes);
});

test('changing save owner cannot retry or expose the previous owner’s unsaved archive fragment', () => {
  const { ui, state, storage } = persistenceFixture(); ui.openArchivesV234(); storage.fail = true;
  ui.archiveActionV234('claim', firstFragment); const ownerA = state.ownerId, pending = structuredClone(ui.archivePendingV234);
  state.ownerId = 'campaign:ui-v234-b'; storage.fail = false;
  const writes = storage.writes;
  assert.equal(ui.retryArchiveV234(), false); assert.equal(storage.writes, writes);
  assert.deepEqual(ui.archivePendingV234, pending);
  assert.equal(ui.openArchivesV234(), true);
  assert.equal(ui.archivePendingV234, null); assert.equal(ui.archiveStateV234.ownerId, state.ownerId);
  assert.deepEqual(ui.archiveStateV234.claims, []);
  assert.doesNotMatch(ui.el('archive-panel').innerHTML, /data-xt-archive-retry|01 · La règle de distance/);
  assert.equal(ui.retryArchiveV234(), false); assert.equal(storage.writes, writes);
  assert.deepEqual(loadXenoTrialsArchiveMapV234(storage, state.profile, { ownerId: ownerA }).claims, []);
});

test('archive writes respect active owner authority and pending evaluation without consuming the retry', () => {
  for (const blocked of ['inactive', 'owner-readonly', 'evaluation']) {
    const { ui, state, storage } = persistenceFixture(); ui.openArchivesV234(); storage.fail = true;
    ui.archiveActionV234('claim', firstFragment); const pending = structuredClone(ui.archivePendingV234);
    storage.fail = false;
    if (blocked === 'inactive') ui.active = false;
    if (blocked === 'owner-readonly') state.allowed = false;
    if (blocked === 'evaluation') ui.state = () => ({ ...state.profile, pending: { id: 'declared-live-ticket' } });
    const writes = storage.writes;
    assert.equal(ui.retryArchiveV234(), false, blocked); assert.equal(storage.writes, writes);
    assert.deepEqual(ui.archivePendingV234, pending);
    assert.equal(ui.archiveActionV234('claim', firstFragment), false);
  }
});

test('an unavailable campaign owner anchor cannot create a saved or in-memory archive claim', () => {
  for (const anchor of [() => false, () => { throw Error('owner unavailable'); }]) {
    const { ui, state, storage } = persistenceFixture(); ui.openArchivesV234();
    const before = JSON.stringify(state.profile), archive = structuredClone(ui.archiveStateV234);
    ui.ensureTournamentOwnerV233 = anchor;
    assert.equal(ui.archiveActionV234('claim', firstFragment), false);
    assert.deepEqual(ui.archiveStateV234, archive); assert.equal(ui.archivePendingV234, null);
    assert.equal(storage.writes, 0); assert.equal(JSON.stringify(state.profile), before);
  }
});

test('a completed advanced workshop persists only its completion mark and repeated status updates are idempotent', () => {
  const { ui, state, storage } = persistenceFixture();
  const expected = normalizeXenoTrialsProgressV96(state.profile);
  assert.equal(ui.persistAdvancedV234({ id: 'tag-return', state: 'complete' }), true);
  assert.deepEqual(state.profile, { ...expected, advancedTrainingClearedV234: ['tag-return'] });
  assert.equal(state.commits, 1); assert.equal(storage.writes, 0); assert.equal(state.profile.pending, null);
  assert.equal(ui.persistAdvancedV234({ id: 'tag-return', state: 'complete' }), true);
  assert.equal(state.commits, 1); assert.equal(state.pauses, 0);
});

test('advanced certification requires a matching live completion and the same writable save owner', () => {
  for (const blocked of ['missing-lesson', 'unfinished', 'missing-receipt', 'other-lesson-receipt', 'readonly', 'owner-changed', 'inactive']) {
    const { ui, state } = persistenceFixture(), before = JSON.stringify(state.profile);
    if (blocked === 'missing-lesson') ui.activeAdvancedV234 = null;
    if (blocked === 'missing-receipt') state.completion = null;
    if (blocked === 'other-lesson-receipt') state.completion = { ...state.completion, id: 'heavy-assist' };
    if (blocked === 'readonly') state.allowed = false;
    if (blocked === 'owner-changed') state.ownerId = 'campaign:replacement';
    if (blocked === 'inactive') ui.active = false;
    assert.equal(ui.persistAdvancedV234({ id: 'tag-return', state: blocked === 'unfinished' ? 'active' : 'complete' }), false, blocked);
    assert.equal(state.commits, 0, blocked); assert.equal(JSON.stringify(state.profile), before, blocked);
  }
});

test('failed advanced persistence retains its completion for retry and grants no reward or combat resource', () => {
  const { ui, state } = persistenceFixture(), before = JSON.stringify(state.profile);
  state.failCommit = true;
  assert.equal(ui.persistAdvancedV234({ id: 'tag-return', state: 'complete' }), false);
  assert.equal(JSON.stringify(state.profile), before); assert.equal(state.pauses, 0);
  assert.match(ui.notice, /Sauvegarde refusée/); assert.equal(state.completion.id, 'tag-return');
  state.failCommit = false;
  assert.equal(ui.persistAdvancedV234({ id: 'tag-return', state: 'complete' }), true);
  const expected = normalizeXenoTrialsProgressV96(JSON.parse(before)); expected.advancedTrainingClearedV234 = ['tag-return'];
  assert.deepEqual(state.profile, expected); assert.equal(state.commits, 2);
});
