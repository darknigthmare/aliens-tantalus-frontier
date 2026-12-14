import test from 'node:test';
import assert from 'node:assert/strict';
import { readXenoTrialsEvidenceV256 as read, renderXenoTrialsEvidenceV256 as render,
  followXenoTrialsEvidenceV256 as follow } from '../src/xeno-trials-evidence-ui-v256.js';
import { XENO_TRIALS_NEW_CHARACTER_ROUTES_V256 as routes,
  XENO_TRIALS_CADENCE_MESSAGE_V256 as message } from '../src/xeno-trials-character-routes-v256.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';

// These are read-only fixtures, with no derived authorization or persistence.
// The native victories and saved prefixes are exercised in character-routes.
const ids = i => routes[i].chapters.map(c => c.id);
function profile(files) { return { modesV119: { characterRoutesClearedV256: files } }; }
test('Cadence • only unbroken dossier prefixes reveal a word or suggest continuation', () => {
  const files = Object.create({ [routes[9].id]: ids(9) });
  files[routes[0].id] = ids(0).reverse();
  files[routes[1].id] = ids(1).slice(0, 3);
  files[routes[2].id] = [ids(2)[0], ...ids(3).slice(1)];
  files[routes[14].id] = ids(14);
  const state = profile(files), original = JSON.stringify(state);
  const view = read(state);
  assert.equal(view.count, 1);
  assert.equal(view.next, routes[1].id);
  assert.deepEqual(view.files.map(f => f.clears), [0,3,1,0,0,0,0,0,0,0,0,0,0,0,4,0]);
  assert.equal(view.files[9].word, null); assert.equal(view.files[14].word, 'huit');
  const html = render(state, 'fr', routes[2].id);
  assert.match(html, /aria-current="true"/);
  assert.doesNotMatch(html, /vendaient|convoquez|Les cadres/);
  assert.equal(JSON.stringify(state), original);
});
test('Cadence • sixteen words in either language, out-of-order wins, no continuation when complete', () => {
  const saved = {};
  for (let i = 15; i >= 0; i--) {
    saved[routes[i].id] = ids(i);
    for (const lang of ['fr', 'en']) {
      const v = read(profile(saved), lang);
      const sentence = message[Number(lang === 'en')];
      assert.equal(v.count, 16 - i);
      assert.equal(v.files.filter(f => f.word).map(f => f.word).join(' '), sentence.split(' ').slice(i).join(' '));
      const html = render(profile(saved), lang);
      assert.equal(html.includes(sentence), !i);
      assert.equal(html.split('data-evidence-route=').length - 1, i ? 17 : 16);
    }
  }
});
test('Cadence • native route navigation with simulated focus never starts, overwrites or resumes a pending ticket', () => {
  const button = { dataset: { evidenceRoute: routes[3].id } };
  const panel = { open: true, contains: v => v === button };
  const dom = { evidence: panel, echo: { open: true }, council: {}, recorder: {}, shift: {},
    'character-route-picker': {}, 'character-route-select': { focus() { this.focused = true; } } };
  const state = profile({});
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    el: id => dom[id], canCommit: () => true, active: true, state: () => state,
    selectionStep: 'activities', branchV119: 'character-routes', isRunning: () => false,
    renderActivitiesV119: profile => assert.equal(profile, state)
  });
  state.pending = { config: {} };
  assert.equal(follow(ui, button), false);
  assert.equal(render(state).split(' disabled').length - 1, 17);
  delete state.pending;
  for (const [key, value] of [['active', false], ['unsavedResult', {}], ['isRunning', () => true],
    ['canCommit', () => false], ['branchV119', 'horde'], ['activityV119', {}]]) {
    const prior = ui[key]; ui[key] = value; assert.equal(follow(ui, button), false); ui[key] = prior;
  }
  assert.equal(follow(ui, { ...button }), false);
  button.dataset.evidenceRoute = 'foreign'; assert.equal(follow(ui, button), false);
  button.dataset.evidenceRoute = routes[3].id;
  assert.ok(follow(ui, button));
  assert.equal(ui.characterRouteV232, routes[3].id);
  assert.ok(!panel.open && !dom.echo.open && dom['character-route-select'].focused);
  assert.equal(follow(ui, button), false);
});
