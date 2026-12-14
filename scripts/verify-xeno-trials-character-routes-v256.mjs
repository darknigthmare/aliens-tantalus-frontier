import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_CHARACTER_ROUTES_V255 as prior } from '../src/xeno-trials-character-routes-v255.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V256 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V256 as recordings,
  getXenoTrialsCharacterRouteViewV256 as view, normalizeXenoTrialsCharacterRouteClearsV256 as normalize,
  XENO_TRIALS_CADENCE_MESSAGE_V256 as message, resolveXenoTrialsCharacterRouteChapterV256 as resolve } from '../src/xeno-trials-character-routes-v256.js';
import { settleXenoTrialsActivityV256 as credit } from '../src/xeno-trials-character-route-modes-v256.js';
import { XENO_TRIALS_FACTIONS_V96 as factions, XENO_TRIALS_STAGES_V96 as stages, getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { beginXenoTrialsV96 as begin, abandonXenoTrialsV96 as abandon,
  createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as load } from '../src/xeno-trials-progress-v96.js';
import { displayXenoTrialsRouteEntryV231 as card, renderXenoTrialsCharacterRouteStoryV231 as story } from '../src/xeno-trials-character-route-ui-v231.js';
import { createStandaloneTrialsStore } from '../src/xeno-trials-standalone-save.js';
import { verifyNativeRoute, verifyRoutePicker } from './xeno-trials-character-route-test-host.mjs';

const key = 'characterRoutesClearedV256';
const ticket = ({ id, branch, forcedPlayerId }) => ({ playerId: forcedPlayerId, activityV119: { branch, id } });

test('Cadence preserves all 74 older routes and adds sixteen distinct operators across five families', () => {
  assert.equal(routes.length, 90);
  prior.forEach((route, index) => assert.equal(routes[index], route));
  for (const field of ['id', 'fighterId']) assert.equal(new Set(routes.map(route => route[field])).size, 90);
  assert.equal(new Set(routes.flatMap(route => route.chapters.map(entry => entry.id))).size, 360);
  assert.equal(new Set(recordings.map(route => fighter(route.fighterId).family)).size, 5);
  const entries = recordings.flatMap(route => route.chapters);
  assert.equal(entries.length, 64);
  for (const field of ['title', 'titleEn', 'stageId', 'opponentId']) assert.equal(new Set(entries.map(entry => entry[field])).size, 64);
  assert.equal(new Set(entries.map(entry => JSON.stringify(entry.rules))).size, 10);
  for (const route of recordings) {
    assert.ok(Object.isFrozen(route) && Object.isFrozen(route.chapters));
    assert.ok(route.chapters.some(entry => entry.rules.goal === 'survive'));
    assert.deepEqual(route.chapters.map(entry => entry.difficulty), ['easy', 'normal', 'normal', 'hard']);
    for (const [index, entry] of route.chapters.entries()) {
      assert.ok(Object.isFrozen(entry) && Object.isFrozen(entry.rules));
      assert.equal(entry.id, `xt256-${route.id}-${index + 1}`);
      assert.equal(entry.forcedPlayerId, route.fighterId);
      assert.ok(fighter(entry.opponentId) && entry.opponentId !== route.fighterId);
      assert.ok(stages.some(stage => stage.id === entry.stageId), entry.stageId);
      assert.ok(factions.some(f => f.id === entry.factionId && f.roster.includes(entry.opponentId)), entry.id);
    }
  }
});

test('all 90 native route choices preserve the ticket, arena and fighters after a reload', () => {
  verifyRoutePicker(routes, { prefixOnly: true });
});

test('every Cadence clue has a written FR/EN log, in order and only after that fight', () => {
  for (const route of recordings) for (const language of ['fr', 'en']) {
    const text = (entry, field) => entry[field + (language === 'en' ? 'En' : '')];
    const ids = route.chapters.map(entry => entry.id);
    for (let count = 0; count <= ids.length; count++) {
      const modes = { [key]: { [route.id]: ids.slice(0, count) } };
      const current = view(route.id, modes), html = story(current, language);
      assert.ok(html.includes(text(route, 'label')) && html.includes(text(route, 'prologue')));
      assert.equal(html.includes(text(route, 'epilogue')), count === 4);
      assert.equal(current.nextChapterId, ids[count] ?? null);
      for (const [i, entry] of current.chapters.entries()) {
        const visible = card(entry, language);
        assert.equal(html.includes(text(entry, 'event')), i < count);
        if (i <= count) {
          assert.deepEqual(resolve(entry.id, modes), entry);
          for (const field of ['act', 'title', 'briefing', 'event', 'supervisor']) {
            assert.ok(entry[field] && entry[field + 'En']);
            assert.notEqual(entry[field], entry[field + 'En']);
            assert.equal(visible[field], text(entry, field));
          }
        } else {
          assert.equal(resolve(entry.id, modes), null);
          assert.equal(visible.opponentId, null);
          assert.equal(visible.stageId, null);
          assert.equal(visible.event, '');
          assert.notEqual(visible.title, text(entry, 'title'));
        }
      }
    }
  }
});

test('each recovered word keeps its position and the sixteen complete files open the appeal in both languages', () => {
  const expected = [
    'Les cadres vendaient les verdicts avant les combats. Gardez les originaux et convoquez les huit témoins.',
    'The executives sold the verdicts before the fights. Keep the originals and summon all eight witnesses.'
  ];
  assert.deepEqual(message, expected);
  const files = {};
  for (const [index, route] of recordings.entries()) {
    const number = String(index + 1).padStart(2, '0');
    const final = route.chapters.at(-1);
    assert.ok(final.event.endsWith(`Mot ${number}/16 « ${expected[0].split(' ')[index]} »`));
    assert.ok(final.eventEn.endsWith(`Word ${number}/16 “${expected[1].split(' ')[index]}”`));
    for (const entry of route.chapters.slice(0, -1)) {
      assert.doesNotMatch(entry.event, /Mot \d+\/16/);
      assert.doesNotMatch(entry.eventEn, /Word \d+\/16/);
    }
  }
  // Complete in reverse order. An older dossier must also reveal the final message.
  for (const [index, route] of recordings.toReversed().entries()) {
    files[route.id] = route.chapters.map(chapter => chapter.id);
    const current = view(recordings.at(-1).id, { [key]: files });
    for (const [lang, language] of ['fr', 'en'].entries()) {
      const html = story(current, language);
      assert.equal(html.includes(expected[lang]), index === 15);
      if (index < 15) assert.ok(html.includes(`· ${index + 1}/16`));
      assert.ok(!html.includes(expected[1 - lang]));
    }
  }
  for (const route of recordings) assert.ok(view(route.id, { [key]: files }).epilogue.endsWith(expected[0]));
  assert.ok(!view(prior[0].id, { [key]: files }).epilogue.includes(expected[0]));
  const damaged = structuredClone(files);
  damaged[recordings[0].id][2] = recordings[1].chapters[2].id;
  const hidden = view(recordings.at(-1).id, { [key]: damaged });
  assert.ok(hidden.epilogue.endsWith('15/16'));
  assert.ok(!hidden.epilogueEn.includes(expected[1]));
});

test('the Blue Queen’s loan notice switches to permanent access for an already owned model', () => {
  const current = view('blue-queen', fresh().modesV119);
  assert.match(story(current, 'fr'), /Reine bleue est prêtée/);
  assert.match(story({ ...current, startsUnlocked: true }, 'fr'), /Reine bleue est déjà autorisée/);
});

test('all 64 tickets restore their authored rules even after a stale one-round or one-HP setting', () => {
  const stale = { roundsToWin: 1, roundSeconds: 120, rulesV119: { initialHp: 1, noSpecial: true } };
  for (const route of recordings) {
    const state = fresh(), progress = [];
    state.modesV119[key] = { [route.id]: progress };
    for (const entry of route.chapters) {
      const issued = begin(state, { ...stale, ...ticket(entry) });
      assert.ok(issued.applied, entry.id);
      const { config } = issued;
      assert.equal(config.roundsToWin, 2);
      assert.equal(config.roundSeconds, entry.rules.timeLimitSeconds);
      for (const name of ['opponentId', 'difficulty', 'stageId', 'factionId']) assert.equal(config[name], entry[name]);
      assert.deepEqual(config.rulesV119, { initialHp: null, noSpecial: false, specialLockSeconds: 0, goal: 'eliminate', ...entry.rules });
      const staleSave = structuredClone(issued.state);
      Object.assign(staleSave.pending.config, stale);
      assert.deepEqual(load(staleSave).pending.config, config);
      progress.push(entry.id);
    }
  }
});

test('a forged channel, missing reading or cancelled loan cannot grant the next recording', () => {
  const initial = fresh();
  assert.equal(Object.hasOwn(load(initial).modesV119, key), false);
  for (const [i, route] of recordings.entries()) {
    const [first, second, third] = route.chapters, other = recordings[(i + 1) % recordings.length];
    assert.equal(begin(initial, { playerId: route.fighterId }).reason, 'fighter-locked');
    assert.equal(begin(initial, ticket(second)).applied, false);
    assert.equal(begin(initial, { ...ticket(first), playerId: 'runner' }).applied, false);
    const issued = begin(initial, ticket(first));
    assert.ok(issued.applied);
    const pending = { ...issued.state.pending, config: { ...issued.config, activityV119: ticket(other.chapters[0]).activityV119 } };
    assert.equal(load({ ...issued.state, pending }).pending, null);
    assert.deepEqual(normalize({ [route.id]: [first.id, third.id], [other.id]: [first.id] }), { [route.id]: [first.id] });
    assert.deepEqual(normalize(Object.create({ [route.id]: [first.id] })), {});
    const cancelled = abandon(issued.state);
    assert.deepEqual(cancelled.state.unlocked, initial.unlocked);
    assert.equal(cancelled.state.credits, initial.credits);
    assert.equal(view(route.id, cancelled.state.modesV119).clearedCount, 0);
  }
});

test('an older Resonance file can start Cadence, resume Resonance, then reject a truncated import without losing either record', () => {
  // Shape fixtures for migration and negative paths. The native runs below play every recording.
  const [old, oldNext] = prior.at(-1).chapters, [first, second, third] = recordings[0].chapters;
  const win = (modes, entry) => credit(modes, ticket(entry), { winner: 'player' });
  const initial = fresh();
  initial.modesV119 = win(initial.modesV119, old).modes;
  let raw = null;
  const store = createStandaloneTrialsStore({ getItem: () => raw, setItem: (_, file) => { raw = file; } });
  store.commitProgress(initial);
  const legacy = store.exportBackup();
  store.importBackup(legacy);
  assert.equal(Object.hasOwn(store.progress().modesV119, key), false);
  const opened = win(store.progress().modesV119, first);
  const continued = win(opened.modes, oldNext);
  assert.deepEqual(continued.modes[key][first.routeId], [first.id]);
  assert.deepEqual(continued.modes.characterRoutesClearedV255[old.routeId], [old.id, oldNext.id]);
  for (const rejected of [win(continued.modes, first), win(continued.modes, third),
    credit(continued.modes, ticket(second), { winner: 'opponent' })]) {
    assert.deepEqual(rejected.modes, continued.modes);
    assert.equal(rejected.receipt.bonus, 0);
    assert.equal(rejected.receipt.unlockId, null);
  }
  store.commitProgress({ ...initial, modesV119: continued.modes });
  const original = store.exportBackup(), incomplete = JSON.parse(original);
  incomplete.progress.modesV119[key][first.routeId].push(third.id);
  assert.throws(() => store.importBackup(JSON.stringify(incomplete)), /profile-incompatible/);
  assert.equal(store.exportBackup(), original);
});

for (const route of recordings) test(route.id + ' · four CPU wins after individual standalone checkpoint imports', () => {
  verifyNativeRoute(route, view, key, { replayFinale: route === recordings[0] });
});
