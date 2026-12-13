import test from 'node:test';
import assert from 'node:assert/strict';
import { currentLanguageV185, setLanguageV185 } from '../src/i18n-v185.js';
import { XENO_TRIALS_FIGHTERS_V96 as roster, getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsHudNameV253 as name, getXenoTrialsHudNameSizeV253 as size } from '../src/xeno-trials-hud-names-v253.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { hashXenoTrialsReplayStateV232 as hash } from '../src/xeno-trials-replay-v232.js';

for (const lang of ['fr', 'en']) test('all 202 HUD names are short, unique and free of production notes · ' + lang, () => {
  const seen = new Map();
  assert.equal(roster.length, 202);
  for (const definition of roster) {
    const label = name(definition, lang);
    assert.equal(label, name(definition.id, lang));
    assert.ok(label.length > 0 && label.length <= 21, definition.id + ' ' + label);
    assert.doesNotMatch(label, /adaptation|référence|utilisateur|reconstruction|altered|interprétation|étude|comparaison|modèle|…| — /iu);
    const key = label.toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, '');
    assert.ok(!seen.has(key), definition.id + ' collides with ' + seen.get(key));
    seen.set(key, definition.id);
    assert.equal(size(label), label.length <= 12 ? 'short' : label.length <= 16 ? 'medium' : 'long');
  }
  assert.equal(seen.size, 202);
});

test('editions and localized distinctions retain their identities', () => {
  for (const [id, fr, en = fr] of [
    ['import-synth-jerri-1', 'Jerri I'], ['import-synth-jerri-2', 'Jerri II'],
    ['predalien', 'Predalien Primal Hunt'], ['mire-v210-predalien-avpr', 'Predalien AVPR'],
    ['mire-v210-praetorian-avp', 'Praetorian AvP 2000'], ['mire-v210-praetorian-afe2', 'Praetorian AFE2'],
    ['queen', 'Reine mobile', 'Mobile Queen'], ['mire-v209-neomorph', 'Neomorph adulte', 'Adult Neomorph'],
    ['armored-joe', 'Working Joe blindé', 'Armored Working Joe'], ['acid-runner', 'Runner acide', 'Acid Runner'],
    ['import-engineer-respirator', 'Engineer Respirateur', 'Engineer Respirator']
  ]) {
    assert.equal(name(id), fr);
    assert.equal(name(id, 'en'), en);
  }
  assert.equal(name('unknown'), '');
  assert.equal(name({ id: 'unlisted', label: 'Témoin — Altered Dawn' }), 'Témoin — Altered Dawn');
});

function display() {
  const nodes = new Map();
  const el = key => {
    if (!nodes.has(key)) {
      const attributes = new Map();
      nodes.set(key, { addEventListener() {}, focus() {}, value: '', hidden: true,
        setAttribute(k, v) { attributes.set(k, v); }, getAttribute(k) { return attributes.get(k); } });
    }
    return nodes.get(key);
  };
  el('form').elements = new Proxy({}, { get: (_, key) => el('form-' + String(key)) });
  const root = Object.assign(el('root'), { ownerDocument: { hidden: false, hasFocus: () => true },
    querySelector: selector => el(selector.match(/data-xt="([^"]+)"/)?.[1] || 'other'), removeAttribute() {} });
  class DisplayUi extends XenoTrialsUiV96 { updateOpponents() {} restorePendingSelection() {} render() {} }
  const ui = new DisplayUi({ root, getProgress: createXenoTrialsProgressV96, canCommit: () => true, onCommit() {}, onReturn() {} });
  ui.active = true;
  return { ui, el };
}

test('the live HTML HUD preserves full titles, changes language and never mutates the replay hash', () => {
  const { ui, el } = display();
  const match = createXenoTrialsMatchV96({ playerId: 'predalien', opponentId: 'import-synth-jerri-2', introSeconds: 0 });
  const before = hash(match), original = currentLanguageV185(), options = { document: null, persist: false };
  try {
    setLanguageV185('fr', options);
    ui.updateMatch(match);
    assert.equal(el('player-name').textContent, 'Predalien Primal Hunt');
    assert.equal(el('player-name').getAttribute('data-xt-name-size'), 'long');
    assert.equal(el('opponent-name').textContent, 'Jerri II');
    assert.equal(el('opponent-name').getAttribute('title'), fighter('import-synth-jerri-2').label);
    const bench = { id: 'import-engineer-respirator', hp: 100, active: false, alive: true };
    const tag = { teams: { player: { members: [bench], status: 'ready' }, opponent: { members: [] } } };
    const view = { ...match, exhibitionViewV232: { tag } };
    ui.updateMatch(view);
    assert.match(el('player-team').textContent, /^Engineer Respirateur · 100 PV/);
    assert.equal(el('player-team').getAttribute('title'), fighter(bench.id).label);
    setLanguageV185('en', options);
    ui.updateMatch(view);
    assert.match(el('player-team').textContent, /^Engineer Respirator · 100 PV/);
    assert.equal(hash(match), before);
  } finally { setLanguageV185(original, options); }
});
