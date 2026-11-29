import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { readXenoTrialsExhibitionSelectionV239 as read, buildExhibitionConfigV239 as build,
  renderXenoTrialsExhibitionFormV239 as render } from '../src/xeno-trials-exhibition-ui-v239.js';
import { buildExhibitionConfigV237 } from '../src/xeno-trials-exhibition-ui-v237.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsReplayRecorderV232, normalizeXenoTrialsReplayV232,
  verifyXenoTrialsReplayV232 } from '../src/xeno-trials-replay-v232.js';
import { createXenoTrialsReplayTakeoverV237 } from '../src/xeno-trials-replay-takeover-v237.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';

const profile = () => createXenoTrialsProgressV96();
const selection = (patch = {}) => ({ mode: 'duel', controls: 'local', assists: false,
  player0: 'warrior::', opponent0: 'runner::', stageId: 'containment-deck',
  difficulty: 'normal', roundsToWin: 1, roundSeconds: 99, seed: 239,
  clash: 'off', stageLinks: true, ...patch });
const copy = value => JSON.parse(JSON.stringify(value));

test('ordinary preparations keep the previous configuration with no hidden transit opt-in', () => {
  for (const stageLinks of [undefined, false]) {
    const value = selection({ stageLinks });
    assert.deepEqual(build(value, profile()), buildExhibitionConfigV237(value, profile()));
  }
});
test('the two original sectors admit the explicit local protocol without changing ownership', () => {
  const state = profile(), before = copy(state);
  for (const stageId of ['containment-deck', 'tantalus-cargo']) {
    const config = build(selection({ stageId }), state);
    assert.equal(config.exhibitionV232.stageLinksV239, true);
    assert.deepEqual(createXenoTrialsMatchV96(config).config.exhibitionV232, config.exhibitionV232);
    assert.equal(config.activityV119, undefined);
  }
  assert.deepEqual(state, before);
});
test('CPU, teams, clashes, other stages and non-boolean flags fail the launch boundary', () => {
  for (const patch of [{ controls: 'cpu' }, { mode: 'tag', player1: 'runner::', opponent1: 'warrior::' },
    { assists: true }, { clash: 'timing' }, { clash: 'auto' }, { stageId: 'reactor-ring' },
    { stageLinks: 'true' }, { stageLinks: 1 }, { stageLinks: null }])
    assert.equal(build(selection(patch), profile()), null, JSON.stringify(patch));
});
test('transit cannot borrow a locked fighter or substitute a submitted unknown identity', () => {
  for (const player0 of ['combat-synth::', 'invented::'])
    assert.equal(build(selection({ player0 }), profile()), null);
});
test('plain selection reads only transient choices and retains explicit invalid types for rejection', () => {
  const raw = selection({ stageLinks: 'checked', activityV119: { id: 'paid' }, owner: 'foreign' });
  const value = read(raw);
  assert.equal(value.stageLinks, 'checked'); assert.equal(value.activityV119, undefined);
  assert.equal(value.owner, undefined); assert.equal(build(raw, profile()), null);
});
test('a declared DOM checkbox fixture uses checked, never its string value', () => {
  const raw = selection({ stageLinks: false });
  const dom = { querySelector(selector) {
    const key = selector.match(/="([^"]+)"/)?.[1];
    return Object.hasOwn(raw, key) ? { value: key === 'stageLinks' ? 'true' : raw[key], checked: raw[key] === true } : null;
  } };
  assert.equal(read(dom).stageLinks, false);
  assert.equal(build(dom, profile()).exhibitionV232.stageLinksV239, undefined);
  raw.stageLinks = true; assert.equal(build(dom, profile()).exhibitionV232.stageLinksV239, true);
});
test('the setup presents and checks the eligible protocol but clears disabled stale choices', () => {
  assert.match(render(profile(), selection()), /data-xt-exhibition="stageLinks" checked/);
  for (const patch of [{ controls: 'cpu' }, { stageId: 'reactor-ring' }, { clash: 'timing' }]) {
    const html = render(profile(), selection(patch));
    assert.match(html, /data-xt-exhibition="stageLinks" disabled/);
    assert.doesNotMatch(html, /data-xt-exhibition="stageLinks" checked/);
  }
});
function nativeArchive() {
  const match = createXenoTrialsMatchV96(build(selection(), profile()));
  const recorder = createXenoTrialsReplayRecorderV232(match);
  for (let index = 0; index < 8; index++) {
    recorder.beforeStep(match, 1 / 120, {}, {});
    stepXenoTrialsMatchV96(match, 1 / 120, {}, {}); recorder.afterStep(match);
  }
  return { match, record: recorder.finish(match) };
}
test('recording preserves the opt-in and native resimulation admits its unchanged configuration', () => {
  const { record } = nativeArchive(); assert.ok(record);
  assert.equal(normalizeXenoTrialsReplayV232(record).config.exhibitionV232.stageLinksV239, true);
  assert.equal(verifyXenoTrialsReplayV232(record).valid, true);
});
test('replay admission refuses forged flags and incompatible stage or control hybrids', () => {
  const { record } = nativeArchive();
  for (const patch of [{ stageLinksV239: false }, { stageLinksV239: 'true' }, { controls: 'cpu' },
    { mode: 'tag' }, { clashV233: { mode: 'auto' } }]) {
    const forged = copy(record); Object.assign(forged.config.exhibitionV232, patch);
    assert.equal(normalizeXenoTrialsReplayV232(forged), null);
  }
  const forged = copy(record); forged.config.stageId = 'reactor-ring';
  assert.equal(normalizeXenoTrialsReplayV232(forged), null);
});
test('a physical-sector archive remains read-only rather than acquiring sandbox authority', () => {
  const { record } = nativeArchive();
  assert.equal(createXenoTrialsReplayTakeoverV237(record, 4, profile(), { ownerId: 'operator239' }), null);
});
test('the UI takeover gate also rejects the sector protocol before launching a runtime', () => {
  // Projection-only fixture, not a claimed played passage or owner transaction.
  const snapshot = { replayV232: { position: 4 }, config: build(selection(), profile()),
    phase: 'active', paused: true, fighters: [{ id: 'warrior', hp: 100 }, { id: 'runner', hp: 100 }] };
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, selectionStep: 'combat', activeReplayV237: { ownerId: 'operator239' },
    canCommit: () => true, state: profile, getOwnerIdV233: () => 'operator239',
  });
  assert.equal(ui.canTakeoverReplayV237(snapshot), false);
  delete snapshot.config.exhibitionV232.stageLinksV239;
  assert.equal(ui.canTakeoverReplayV237(snapshot), true);
});
