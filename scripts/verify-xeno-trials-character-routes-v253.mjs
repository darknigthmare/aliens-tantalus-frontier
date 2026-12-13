import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_CHARACTER_ROUTES_V252 as prior } from '../src/xeno-trials-character-routes-v252.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V253 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V253 as tapes,
  XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V253 as branch, getXenoTrialsCharacterRouteViewV253 as view,
  normalizeXenoTrialsCharacterRouteClearsV253 as normalize, resolveXenoTrialsCharacterRouteChapterV253 as resolve
} from '../src/xeno-trials-character-routes-v253.js';
import { settleXenoTrialsActivityV253 as settle } from '../src/xeno-trials-character-route-modes-v253.js';
import { displayXenoTrialsRouteEntryV231 as card, renderXenoTrialsCharacterRouteStoryV231 as story,
  routeRuleTextV231 as localRules } from '../src/xeno-trials-character-route-ui-v231.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, XENO_TRIALS_STAGES_V96 as stages,
  XENO_TRIALS_FACTIONS_V96 as factions } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRuleTextV119 as ruleText } from '../src/xeno-trials-modes-v119.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin,
  normalizeXenoTrialsProgressV96 as load, abandonXenoTrialsV96 as abandon } from '../src/xeno-trials-progress-v96.js';
import { createStandaloneTrialsStore } from '../src/xeno-trials-standalone-save.js';
import { currentLanguageV185, setLanguageV185 } from '../src/i18n-v185.js';
import { terminal, verifyRoutePicker, verifyNativeRoute } from './xeno-trials-character-route-test-host.mjs';

const key = 'characterRoutesClearedV253';
const ticket = chapter => ({ activityV119: { branch, id: chapter.id }, playerId: chapter.forcedPlayerId });

test('Nérée contributes 32 distinct opponents and arenas for eight registered models after all fifty earlier routes', () => {
  assert.equal(tapes.length, 8);
  assert.equal(routes.length, 58);
  for (const [i, old] of prior.entries()) assert.equal(routes[i], old);
  for (const field of ['id', 'fighterId']) assert.equal(new Set(routes.map(route => route[field])).size, 58);
  assert.equal(new Set(routes.flatMap(route => route.chapters.map(entry => entry.id))).size, 232);
  const clips = tapes.flatMap(route => route.chapters);
  for (const field of ['stageId', 'opponentId', 'title', 'titleEn']) {
    assert.equal(new Set(clips.map(entry => entry[field])).size, 32, field);
  }
  assert.equal(new Set(clips.map(entry => JSON.stringify(entry.rules))).size, 8);
  assert.equal(new Set(tapes.map(route => JSON.stringify(route.chapters.map(entry => entry.rules)))).size, 8);
  for (const route of tapes) {
    assert.ok(fighters.some(f => f.id === route.fighterId));
    assert.ok(route.prologue.includes('Nérée') && route.prologueEn.includes('Nereid'));
    assert.ok(Object.isFrozen(route) && Object.isFrozen(route.chapters));
    assert.equal(route.chapters.length, 4);
    assert.ok(route.chapters.some(entry => entry.rules.goal === 'survive'));
    for (const [i, entry] of route.chapters.entries()) {
      assert.ok(Object.isFrozen(entry) && Object.isFrozen(entry.rules));
      assert.equal(entry.id, `xt253-${route.id}-${i + 1}`);
      assert.equal(entry.forcedPlayerId, route.fighterId);
      assert.notEqual(entry.opponentId, route.fighterId);
      assert.ok(stages.some(stage => stage.id === entry.stageId));
      assert.ok(fighters.some(f => f.id === entry.opponentId));
      assert.ok(factions.some(f => f.id === entry.factionId && f.roster.includes(entry.opponentId)), entry.id);
    }
  }
});

test('the 58 choices resolve to the right model, arena and opponent before and after a native reload', () => {
  verifyRoutePicker(routes, { prefixOnly: true });
});

test('every FR/EN reading remains sealed until the earlier recording is recovered, including the ending', () => {
  for (const route of tapes) for (const language of ['fr', 'en']) {
    const text = (entry, field) => entry[field + (language === 'en' ? 'En' : '')];
    for (let count = 0; count <= route.chapters.length; count++) {
      const modes = { [key]: { [route.id]: route.chapters.slice(0, count).map(entry => entry.id) } };
      const current = view(route.id, modes), html = story(current, language);
      assert.ok(html.includes(text(route, 'label')) && html.includes(text(route, 'prologue')));
      assert.equal(html.includes(text(route, 'epilogue')), count === 4);
      for (const [i, entry] of current.chapters.entries()) {
        assert.equal(html.includes(text(entry, 'event')), i < count);
        const visible = card(entry, language);
        if (i > count) {
          assert.equal(resolve(entry.id, modes), null);
          assert.equal(visible.opponentId, null);
          assert.equal(visible.stageId, null);
          assert.equal(visible.event, '');
          assert.notEqual(visible.title, text(entry, 'title'));
          assert.notEqual(visible.briefing, text(entry, 'briefing'));
          continue;
        }
        assert.deepEqual(resolve(entry.id, modes), entry);
        for (const field of ['title', 'briefing', 'event', 'act', 'supervisor']) {
          assert.ok(entry[field] && entry[field + 'En']);
          assert.notEqual(entry[field], entry[field + 'En']);
          assert.equal(visible[field], text(entry, field));
        }
        const rules = ruleText(entry.rules);
        assert.equal(localRules(rules, language) === rules, language === 'fr');
      }
    }
  }
});

test('changing terminal language localizes the first reward, replay, active briefing and combined rules', () => {
  const before = currentLanguageV185(), profile = fresh(), route = tapes[1], [first, second] = route.chapters;
  profile.modesV119 = settle(profile.modesV119, ticket(first), { winner: 'player' }).modes;
  const { ui, el } = terminal(profile);
  assert.ok(ui.chooseBranchV119(branch));
  assert.ok(ui.chooseActivityV119(second.id));
  try {
    for (const lang of ['en', 'fr']) {
      const english = lang === 'en';
      setLanguageV185(lang, { document: null, persist: false });
      ui.renderActivitiesV119(ui.state());
      const board = el('activity-board').innerHTML, briefing = el('briefing').innerHTML;
      assert.ok(board.includes(english ? 'CLEARED · Reward already issued' : 'VALIDÉ · Récompense déjà accordée'));
      assert.ok(board.includes(english ? '>REPLAY<' : '>REJOUER<'));
      assert.ok(board.includes(english ? 'FIRST CLEAR · 160 Trials credits' : 'PRIME DE VALIDATION · 160 crédits Trials'));
      assert.ok(!board.includes(english ? 'PRIME DE VALIDATION' : 'FIRST CLEAR'));
      assert.ok(briefing.includes(english ? 'DOSSIER / COMPARATIVE ASSESSMENT' : 'DOSSIER / ÉVALUATION COMPARATIVE'));
      assert.ok(briefing.includes(english ? second.briefingEn : second.briefing));
      assert.ok(briefing.includes(english ? 'Specials locked for 20 s · Survive 30 s' : 'Spéciaux verrouillés pendant 20 s · Survivre 30 s'));
      assert.ok(!briefing.includes(english ? second.eventEn : second.event));
    }
  } finally { setLanguageV185(before, { document: null, persist: false }); }
});

test('a pending loan cannot switch tapes, bypass a sealed round or persist after cancellation', () => {
  const profile = fresh();
  assert.equal(Object.hasOwn(load(profile).modesV119, key), false);
  for (const [i, route] of tapes.entries()) {
    const [first, second, third] = route.chapters, next = tapes[(i + 1) % tapes.length];
    assert.equal(begin(profile, { playerId: route.fighterId }).reason, 'fighter-locked');
    assert.equal(begin(profile, ticket(second)).applied, false);
    const started = begin(profile, ticket(first));
    assert.ok(started.applied);
    for (const altered of [second, next.chapters[0]]) {
      const forged = { ...started.state.pending, config: { ...started.config, activityV119: ticket(altered).activityV119 } };
      assert.equal(load({ ...started.state, pending: forged }).pending, null);
    }
    assert.deepEqual(normalize({ [route.id]: [first.id, third.id], [next.id]: [first.id] }), { [route.id]: [first.id] });
    assert.deepEqual(normalize(Object.create({ [route.id]: [first.id] })), {});
    const cancelled = abandon(started.state);
    assert.deepEqual(cancelled.state.unlocked, profile.unlocked);
    assert.equal(cancelled.state.credits, profile.credits);
    assert.equal(view(route.id, cancelled.state.modesV119).clearedCount, 0);
  }
});

test('a truncated import preserves the mixed profile and a loss never opens or pays the next clip', () => {
  // Isolate storage shape and settlement here. The eight tests below play all bouts.
  const [first, second, third] = tapes[0].chapters, old = prior.at(-1).chapters[0];
  const pay = (modes, chapter, winner) => settle(modes, ticket(chapter), { winner });
  const opened = pay(fresh().modesV119, first, 'player');
  const previous = pay(opened.modes, old, 'player');
  const lost = pay(previous.modes, second, 'opponent');
  assert.deepEqual(lost.modes, previous.modes);
  assert.deepEqual(lost.modes[key], { [first.routeId]: [first.id] });
  assert.deepEqual(lost.modes.characterRoutesClearedV252, { [old.routeId]: [old.id] });
  assert.equal(lost.receipt.bonus, 0);
  assert.equal(lost.receipt.unlockId, null);
  const skipped = pay(lost.modes, third, 'player');
  assert.deepEqual(skipped.modes, lost.modes);
  assert.equal(skipped.receipt.bonus, 0);
  let raw = null;
  const store = createStandaloneTrialsStore({ getItem: () => raw, setItem: (_, file) => { raw = file; } });
  store.commitProgress({ ...fresh(), modesV119: lost.modes });
  const original = store.exportBackup(), truncated = JSON.parse(original);
  truncated.progress.modesV119[key][first.routeId].push(third.id);
  assert.throws(() => store.importBackup(JSON.stringify(truncated)), /profile-incompatible/);
  assert.equal(store.exportBackup(), original);
});

for (const route of tapes) test(route.id + ' · recover all clips against the CPU, resuming each match from a standalone file', () => {
  verifyNativeRoute(route, view, key, { replayFinale: route === tapes[0] });
});
