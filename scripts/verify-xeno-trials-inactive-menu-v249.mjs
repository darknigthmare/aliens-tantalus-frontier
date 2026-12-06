import assert from 'node:assert/strict';
import test from 'node:test';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { XENO_TRIALS_STAGES_V96 as stages, getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { beginXenoTrialsV96, createXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsMenuTileV222 } from '../src/xeno-trials-menu-media-v222.js';

const exploderId = 'import-game-afe2-exploder';
const exploderPath = getXenoTrialsArtV96(exploderId).path;
const stage = stages.find(entry => entry.id === 'xt193-freight-flight-deck');
const fighterAtlas = getXenoTrialsMenuTileV222('fighter', exploderId).path;
const stageAtlas = getXenoTrialsMenuTileV222('stage', stage.id).path;

// Declared HTML/selection-motion hosts call the production render methods.
// They do not start a browser, decode media or run a native combat.
function terminal({ standalone = true, active, online }) {
  const elements = new Map();
  const el = key => {
    if (!elements.has(key)) elements.set(key, {
      value: '', innerHTML: '', textContent: '', hidden: false, disabled: false,
      querySelectorAll: () => [], querySelector: () => null, contains: () => false, setAttribute() {},
    });
    return elements.get(key);
  };
  const transaction = beginXenoTrialsV96(createXenoTrialsProgressV96(), {
    playerId: 'warrior', opponentId: 'runner', factionId: 'pursuit', stageId: stage.id,
  });
  assert.equal(transaction.applied, true);
  const progress = transaction.state;
  const motion = { synced: [], stopped: 0 };
  const ui = Object.create(XenoTrialsUiV96.prototype);
  Object.assign(ui, {
    root: { ownerDocument: { defaultView: { navigator: { onLine: online } } }, querySelector: () => null },
    form: { elements: new Proxy({}, { get: (_, key) => el(`select-${String(key)}`) }) }, el,
    standaloneV207: standalone, active, selected: 'warrior', selectionStep: 'arena',
    rosterPageV179: 0, rosterSelectionV179: null, rosterDrawerV227: undefined,
    rosterDrawerPagesV227: new Map(), stagePageV192: 0, stageSelectionV192: null,
    getProgress: () => progress, onCommit() { assert.fail('Rendering cannot commit the saved ticket'); },
    selectionMotionV230: { sync: requests => motion.synced.push(requests), stop: () => { motion.stopped++; } },
  });
  el('search').value = 'Exploder';
  el('stage-media').value = 'all';
  ui.form.elements.stageId.value = stage.id;
  ui.form.elements.opponentId.value = 'runner';
  return { ui, el, progress, motion };
}

function render(h, compact) {
  const before = structuredClone(h.progress), pending = h.progress.pending;
  assert.ok(pending?.matchId);
  h.ui.renderRosterV227(h.progress, false);
  h.ui.renderPreviews();
  const roster = h.el('roster').innerHTML;
  assert.match(roster, /data-xt-fighter="import-game-afe2-exploder"/);
  const previews = h.el('arena-cards').innerHTML + h.el('stage-preview').innerHTML;
  assert.match(h.el('arena-cards').innerHTML, /data-xt-arena="xt193-freight-flight-deck"/);
  if (compact) {
    assert.ok(roster.includes(fighterAtlas), 'Exploder uses its prepared menu tile');
    assert.ok(!roster.includes(exploderPath), 'No native Exploder PNG is requested by the rendered roster');
    assert.ok(previews.includes(stageAtlas), 'Arena cards and selected preview use the prepared stage atlas');
    assert.ok(!previews.includes(stage.backdrop), 'No full selected-stage texture is requested by menu previews');
    assert.doesNotMatch(previews, /<(?:img|image)\b/, 'Compact arena markup has no external image elements');
  } else {
    assert.ok(roster.includes(exploderPath), 'Existing native Exploder preview remains available');
    assert.ok(previews.includes(stage.backdrop), 'Existing full arena preview remains available');
  }
  assert.strictEqual(h.progress.pending, pending);
  assert.deepEqual(h.progress, before, 'Menu rendering preserves the complete progression and pending ticket');
  assert.equal(h.ui.form.elements.stageId.value, stage.id);
  assert.equal(h.ui.form.elements.opponentId.value, 'runner');
}

for (const scenario of [
  { active: false, online: true, compact: true, label: 'inactive online startup' },
  { active: false, online: false, compact: true, label: 'inactive offline startup' },
  { active: true, online: false, compact: true, label: 'active offline terminal' },
  { active: true, online: true, compact: false, label: 'active online terminal' },
]) {
  test(`V249 ${scenario.label} preserves the saved duel and renders the appropriate Exploder/arena media`, () => {
    render(terminal(scenario), scenario.compact);
  });
}

test('V249 campaign menu media is unchanged for every activity/connectivity state', () => {
  for (const active of [false, true]) for (const online of [false, true]) {
    render(terminal({ standalone: false, active, online }), false);
  }
});

test('V249 active online standalone still submits both exact fighters to its selection-motion owner', () => {
  const h = terminal({ active: true, online: true });
  const fallback = {};
  const player = { querySelector: () => fallback }, target = { querySelector: () => fallback };
  h.el('portraits').querySelector = selector => selector.includes('"player"') ? player : target;
  h.ui.selectionStep = 'fighters';
  const before = structuredClone(h.progress);
  h.ui.renderPreviews();
  assert.equal(h.motion.stopped, 0);
  assert.equal(h.motion.synced.length, 1);
  assert.deepEqual(h.motion.synced[0], [
    { slot: 'player', host: player, fallback, id: 'warrior', variant: '', facing: 1 },
    { slot: 'target', host: target, fallback, id: 'runner', variant: '', facing: -1 },
  ]);
  assert.deepEqual(h.progress, before);
});
