import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_CHARACTER_ROUTES_V257 as previous,
  getXenoTrialsCharacterRouteViewV257 as previousView } from '../src/xeno-trials-character-routes-v257.js';
import { XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V258 as branch,
  XENO_TRIALS_CHARACTER_ROUTES_V258 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V258 as files,
  XENO_TRIALS_MANIFEST_GROUPS_V258 as groups, getXenoTrialsCharacterRouteViewV258 as view,
  resolveXenoTrialsCharacterRouteChapterV258 as chapter,
  normalizeXenoTrialsCharacterRouteClearsV258 as normalize } from '../src/xeno-trials-character-routes-v258.js';
import { resolveXenoTrialsActivityV258 as resolve,
  settleXenoTrialsActivityV258 as credit } from '../src/xeno-trials-character-route-modes-v258.js';
import { XENO_TRIALS_FIGHTERS_V96 as roster, XENO_TRIALS_STAGES_V96 as stages,
  XENO_TRIALS_FACTIONS_V96 as factions, getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsMatchV96 as create } from '../src/xeno-trials-engine-v96.js';
import { abandonXenoTrialsV96 as abandon, beginXenoTrialsV96 as begin, createXenoTrialsProgressV96 as fresh,
  normalizeXenoTrialsProgressV96 as load, checkpointXenoTrialsDuelV197 as park,
  clearXenoTrialsDuelCheckpointV197 as restart } from '../src/xeno-trials-progress-v96.js';
import { displayXenoTrialsRouteEntryV231 as card, renderXenoTrialsCharacterRouteStoryV231 as story,
  canUseXenoTrialsCharacterRouteFighterV231 as allowed } from '../src/xeno-trials-character-route-ui-v231.js';
import { createStandaloneTrialsStore } from '../src/xeno-trials-standalone-save.js';
import { terminal, tick, verifyNativeRoute, verifyRoutePicker } from './xeno-trials-character-route-test-host.mjs';

const key = 'characterRoutesClearedV258';
const ticket = e => ({ playerId: e.forcedPlayerId, activityV119: { branch, id: e.id } });
const ids = list => list.map(item => item.id);
const text = (record, key, lang) => record[key + (lang === 'en' ? 'En' : '')];
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const readings = files.flatMap(route => route.chapters);

function storage() {
  let raw = null;
  return createStandaloneTrialsStore({ getItem: () => raw, setItem: (_, value) => { raw = value; } });
}

test('Manifest adds twelve distinct operators, 48 opponents and arenas, and thirteen rulesets', () => {
  assert.equal(previous.length, 114);
  assert.equal(files.length, 12);
  assert.equal(routes.length, 126);
  previous.forEach((route, i) => assert.equal(routes[i], route));
  files.forEach((route, i) => assert.equal(routes[previous.length + i], route));
  assert.equal(new Set(ids(routes)).size, routes.length);
  assert.equal(new Set(routes.map(r => r.fighterId)).size, routes.length);
  assert.equal(new Set(routes.flatMap(r => ids(r.chapters))).size, 504);
  assert.equal(readings.length, 48);
  for (const field of ['title', 'titleEn', 'stageId', 'opponentId'])
    assert.equal(new Set(readings.map(entry => entry[field])).size, 48, field);
  for (const route of files) {
    assert.ok(Object.isFrozen(route) && Object.isFrozen(route.chapters));
    assert.ok(route.chapters.some(entry => entry.rules.goal === 'survive'));
    assert.deepEqual(route.chapters.map(e => e.difficulty), ['easy', 'normal', 'normal', 'hard']);
    assert.deepEqual(route.chapters.map(e => e.reward), [120, 160, 200, 300]);
    for (const [i, entry] of route.chapters.entries()) {
      assert.ok(Object.isFrozen(entry) && Object.isFrozen(entry.rules));
      assert.equal(entry.id, 'xt258-' + route.id + '-' + (i + 1));
      assert.equal(entry.routeId, route.id);
      assert.equal(entry.branch, branch);
      assert.equal(entry.forcedPlayerId, route.fighterId);
      assert.equal(entry.unlockId, i === 3 ? route.fighterId : undefined);
      assert.notEqual(entry.opponentId, route.fighterId);
      assert.ok(fighter(entry.opponentId));
      assert.equal(entry.dossierId, entry.opponentId);
      assert.ok(factions.find(f => f.id === entry.factionId)?.roster.includes(entry.opponentId), entry.id);
    }
  }
});

// Exercise each generation's own resolver and saved prefix. Only these catalog
// fixtures advance the reading via the mode receipt. All 48 new CPU bouts
// below earn their wins and rewards through the engine and the full ledger.
test('504 real tickets cover all 132 active arenas, 41 synthetics and 13 Engineers after restoration', () => {
  const available = new Set(ids(stages)), earlier = new Set(), covered = new Set(), newcomers = new Set();
  const opponents = new Set(), rules = new Set(), operators = new Set();
  let modes = fresh().modesV119;
  assert.equal(available.size, 132);
  assert.equal(fighter('afe2-bombardier').family, 'synthetic');
  for (const route of routes) {
    const added = files.includes(route);
    for (const [i, entry] of route.chapters.entries()) {
      const request = ticket(entry), resolved = resolve(request.activityV119, modes);
      assert.ok(resolved?.open && !resolved.cleared, entry.id);
      assert.equal(resolved.forcedPlayerId, route.fighterId);
      const issued = begin({ ...fresh(), modesV119: modes }, request);
      assert.ok(issued.applied, entry.id);
      const reload = load(issued.state);
      assert.deepEqual(reload.pending?.config, issued.config);
      const live = create(reload.pending.config), { config } = live;
      assert.deepEqual(config.activityV119, request.activityV119);
      assert.deepEqual(live.fighters.map(actor => actor.id), [route.fighterId, entry.opponentId], entry.id);
      for (const field of ['stageId', 'difficulty', 'factionId', 'opponentId']) {
        assert.equal(config[field], entry[field], entry.id + '/' + field);
        assert.equal(resolved[field], entry[field], entry.id + '/' + field);
      }
      assert.ok(available.has(config.stageId));
      covered.add(config.stageId);
      operators.add(live.fighters[0].id);
      if (!added) earlier.add(config.stageId);
      else {
        const expected = { initialHp: null, noSpecial: false, specialLockSeconds: 0, goal: 'eliminate', ...entry.rules };
        assert.deepEqual(config.rulesV119, expected);
        assert.equal(config.roundsToWin, 2);
        assert.equal(config.roundSeconds, expected.timeLimitSeconds);
        rules.add(JSON.stringify(config.rulesV119));
        opponents.add(live.fighters[1].id);
        if (fighter(config.playerId).family === 'synthetic' && i === 0) newcomers.add(config.stageId);
      }
      modes = credit(modes, issued.config, { winner: 'player' }).modes;
    }
  }
  assert.equal(earlier.size, 123);
  assert.equal(newcomers.size, 9);
  assert.deepEqual(newcomers, new Set([...available].filter(stage => !earlier.has(stage))));
  assert.deepEqual(covered, available);
  assert.equal(opponents.size, 48);
  assert.equal(rules.size, 13);
  assert.equal(operators.size, 126);
  for (const [family, total] of [['synthetic', 41], ['engineer', 13]]) {
    const familyRoster = roster.filter(actor => actor.family === family);
    assert.equal(familyRoster.length, total);
    assert.deepEqual(new Set([...operators].filter(id => fighter(id).family === family)), new Set(ids(familyRoster)));
  }
  const unreached = roster.filter(actor => !operators.has(actor.id));
  assert.equal(unreached.length, 76);
  assert.ok(unreached.every(actor => actor.family === 'xenomorph'));
  const owner = storage(), another = storage();
  owner.commitProgress({ ...fresh(), modesV119: modes });
  another.importBackup(owner.exportBackup());
  const saved = another.progress().modesV119;
  for (const route of routes) assert.equal(view(route.id, saved).clearedCount, 4, route.id);
});

test('the character menu and pending selection route all 126 files to their authored first match', () => {
  verifyRoutePicker(routes, { prefixOnly:true });
});

test('both languages keep later chapters sealed and reveal each log only after validation', () => {
  for (const route of files) for (const lang of ['fr', 'en']) {
    for (let n = 0; n <= 4; n++) {
      const modes = { [key]: { [route.id]: ids(route.chapters).slice(0, n) } };
      const current = view(route.id, modes), html = story(current, lang);
      for (const name of ['label', 'prologue']) assert.ok(html.includes(escape(text(route, name, lang))));
      assert.equal(html.includes(escape(text(route, 'epilogue', lang))), n === 4);
      assert.equal((html.match(/<li>/g) || []).length, n);
      assert.equal(current.nextChapterId, route.chapters[n]?.id ?? null);
      for (const [i, entry] of current.chapters.entries()) {
        const visible = card(entry, lang);
        assert.equal(html.includes(escape(text(entry, 'event', lang))), i < n);
        assert.equal(entry.open, i <= n);
        assert.equal(entry.cleared, i < n);
        if (entry.open) {
          assert.deepEqual(chapter(entry.id, modes), entry);
          for (const field of ['act', 'title', 'briefing', 'event', 'supervisor']) {
            assert.ok(entry[field]?.trim() && entry[field + 'En']?.trim());
            assert.notEqual(entry[field], entry[field + 'En']);
            assert.equal(visible[field], text(entry, field, lang));
          }
        } else {
          assert.equal(chapter(entry.id, modes), null);
          assert.equal(visible.opponentId, null);
          assert.equal(visible.stageId, null);
          assert.equal(visible.event, '');
          assert.notEqual(visible.title, text(entry, 'title', lang));
        }
      }
    }
  }
});

test('each four-file conclusion requires its own complete prefixes, in either language and any order', () => {
  assert.deepEqual(ids(groups), ['signatures', 'boarding', 'departure']);
  assert.deepEqual(groups.flatMap(g => g.routeIds).sort(), ids(files).sort());
  for (const group of groups) {
    assert.equal(group.routeIds.length, 4);
    const cleared = {}, modes = { [key]: cleared };
    for (const [i, id] of group.routeIds.toReversed().entries()) {
      cleared[id] = ids(files.find(r => r.id === id).chapters);
      for (const other of files) for (const lang of ['fr', 'en']) {
        const current = view(other.id, modes), html = story(current, lang);
        const revealed = i === 3 && group.routeIds.includes(other.id);
        assert.equal(html.includes(escape(text(group, 'conclusion', lang))), revealed);
        if (current.completed && !revealed) assert.ok(html.includes('· ' + (i + 1) + '/4'));
      }
    }
    cleared[group.routeIds[0]].splice(1, 1);
    for (const id of group.routeIds) {
      const current = view(id, modes);
      assert.ok(!current.epilogue.includes(group.conclusion));
      assert.ok(!current.epilogueEn.includes(group.conclusionEn));
      if (current.completed) assert.ok(current.epilogue.endsWith('3/4'));
    }
  }
});

test('an open reading authorizes only its assigned fighter, never a forged card or a later chapter', () => {
  const initial = fresh();
  for (const [i, route] of files.entries()) {
    const [first, second, third] = route.chapters, id = route.fighterId;
    const other = files[(i + 1) % files.length];
    assert.equal(begin(initial, { playerId: id }).reason, 'fighter-locked');
    assert.ok(allowed(initial, id, first));
    assert.equal(allowed(initial, id, second), false);
    assert.equal(allowed(initial, id, { ...other.chapters[0], forcedPlayerId: id }), false);
    assert.equal(allowed(initial, id, { ...first, branch: 'on-demand' }), false);
    assert.equal(begin(initial, ticket(second)).applied, false);
    assert.equal(begin(initial, { ...ticket(first), playerId: 'runner' }).applied, false);
    assert.equal(begin(initial, { ...ticket(first), playerId: other.fighterId }).applied, false);
    assert.deepEqual(normalize({ [route.id]: [first.id, third.id], [other.id]: [first.id] }), { [route.id]: [first.id] });
    assert.deepEqual(normalize(Object.create({ [route.id]: [first.id] })), {});
    const issued = begin(initial, ticket(first));
    assert.ok(issued.applied);
    for (const mutation of [{ activityV119: ticket(other.chapters[0]).activityV119 },
      { activityV119: ticket(second).activityV119 }, { playerId: other.fighterId },
      { stageId: other.chapters[0].stageId }, { opponentId: other.chapters[0].opponentId }, { difficulty: 'hard' }]) {
      const forged = structuredClone(issued.state);
      Object.assign(forged.pending.config, mutation);
      assert.equal(load(forged).pending, null, first.id);
    }
    const cancelled = abandon(issued.state);
    assert.ok(cancelled.applied);
    assert.deepEqual(cancelled.state.unlocked, initial.unlocked);
    assert.equal(cancelled.state.credits, initial.credits);
    assert.equal(view(route.id, cancelled.state.modesV119).clearedCount, 0);
    assert.equal(begin(cancelled.state, { playerId: id }).reason, 'fighter-locked');
  }
});

test('all 48 tickets discard stale duel options and restore the actual chapter in the UI', () => {
  const stale = { roundsToWin: 1, roundSeconds: 120, rulesV119: { initialHp: 1, noSpecial: true, goal: 'survive' } };
  for (const route of files) {
    const state = fresh();
    for (const entry of route.chapters) {
      const issued = begin(state, { ...stale, ...ticket(entry) });
      assert.ok(issued.applied, entry.id);
      const { config } = issued;
      assert.equal(config.roundsToWin, 2);
      assert.equal(config.roundSeconds, entry.rules.timeLimitSeconds);
      assert.deepEqual(config.rulesV119, { initialHp: null, noSpecial: false, specialLockSeconds: 0,
        goal: 'eliminate', ...entry.rules });
      const disk = structuredClone(issued.state);
      Object.assign(disk.pending.config, stale);
      const normalized = load(disk);
      assert.deepEqual(normalized.pending?.config, config);
      const { ui } = terminal(normalized);
      ui.restorePendingSelection();
      assert.deepEqual(ui.activityV119, ticket(entry).activityV119);
      assert.equal(ui.characterRouteV232, route.id);
      assert.equal(ui.selected, route.fighterId);
      for (const field of ['opponentId', 'stageId', 'factionId', 'difficulty', 'roundSeconds'])
        assert.equal(ui.form.elements[field].value, String(config[field]), entry.id + '/' + field);
      state.modesV119 = credit(state.modesV119, config, { winner: 'player' }).modes;
    }
  }
});

test('an older Echo save retains both strands across a live Manifest checkpoint and rejects corrupt replacements', () => {
  const [prior, next] = previous.at(-1).chapters, [first, second, third] = files[0].chapters;
  const win = (modes, entry) => credit(modes, ticket(entry), { winner: 'player' });
  const legacy = fresh(), owner = storage();
  legacy.modesV119 = win(legacy.modesV119, prior).modes;
  owner.commitProgress(legacy);
  const store = storage();
  store.importBackup(owner.exportBackup());
  const migrated = store.progress();
  assert.equal(Object.hasOwn(migrated.modesV119, key), false);
  const started = begin(migrated, ticket(first));
  assert.ok(started.applied);
  const m = create({ ...started.config, introSeconds: 0, holdRoundTransition: true });
  for (let n = 0; n < 60; n++) tick(m);
  const parked = park(started.state, m);
  assert.ok(parked.applied);
  store.commitProgress(parked.state);
  const file = store.exportBackup();
  const damaged = JSON.parse(file);
  damaged.progress.pending.duelCheckpointV197.snapshot.config.activityV119.id = second.id;
  assert.throws(() => store.importBackup(JSON.stringify(damaged)), /profile-checkpoint/);
  assert.equal(store.exportBackup(), file);
  const restarted = restart(store.progress());
  assert.ok(restarted.applied);
  assert.deepEqual(restarted.state.pending, started.state.pending);
  assert.deepEqual(restarted.state.modesV119, migrated.modesV119);
  assert.deepEqual(restarted.state.unlocked, migrated.unlocked);
  assert.equal(restarted.state.credits, migrated.credits);

  // Isolate settlement and migration from the real CPU playthroughs below.
  const active = win(migrated.modesV119, first), continued = win(active.modes, next);
  assert.deepEqual(continued.modes[key][first.routeId], [first.id]);
  assert.deepEqual(continued.modes.characterRoutesClearedV257[prior.routeId], [prior.id, next.id]);
  for (const old of previous) assert.deepEqual(view(old.id, continued.modes), previousView(old.id, continued.modes));
  for (const rejected of [win(continued.modes, first), win(continued.modes, third),
    credit(continued.modes, ticket(second), { winner: 'opponent' }), credit(continued.modes, ticket(second), { winner: 'draw' })]) {
    assert.deepEqual(rejected.modes, continued.modes);
    assert.equal(rejected.receipt.bonus, 0);
    assert.equal(rejected.receipt.unlockId, null);
  }
  store.commitProgress({ ...migrated, modesV119: continued.modes });
  const baseline = store.exportBackup(), gap = JSON.parse(baseline);
  gap.progress.modesV119[key][first.routeId].push(third.id);
  assert.throws(() => store.importBackup(JSON.stringify(gap)), /profile-incompatible/);
  assert.equal(store.exportBackup(), baseline);
});

for (const route of files) test(route.id + ' · four native CPU wins after standalone imports, single permanent authorization', () => {
  // The Acid Joe must close the gap before tapping light against its armored rival.
  verifyNativeRoute(route, view, key, { replayFinale: route === files[0], lightRange: route.id === 'joe-acid' ? 22 : 60 });
});
