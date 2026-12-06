import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96, completeXenoTrialsPracticeV207,
  beginXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsPracticeV207, getXenoTrialsPracticeConfigV207 } from '../src/xeno-trials-practice-v207.js';
import { XENO_TRIALS_CAMPAIGN_V119 } from '../src/xeno-trials-modes-v119.js';
import { XENO_TRIALS_NEW_CHARACTER_ROUTES_V233 } from '../src/xeno-trials-character-routes-v233.js';
import { XENO_TRIALS_FIGHTERS_V96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_ARCHIVE_NODES_V234 as NODES, XENO_TRIALS_ARCHIVE_MAP_STORAGE_KEY_V234 as KEY,
  XENO_TRIALS_ARCHIVE_MAP_LIMITS_V234 as LIMITS, createXenoTrialsArchiveMapV234 as create,
  normalizeXenoTrialsArchiveMapV234 as normalize, getXenoTrialsArchiveMapViewV234 as view,
  selectXenoTrialsArchiveNodeV234 as select, claimXenoTrialsArchiveFragmentV234 as claim,
  loadXenoTrialsArchiveMapV234 as load, saveXenoTrialsArchiveMapV234 as save,
  renderXenoTrialsArchiveMapV234 as render } from '../src/xeno-trials-archive-map-v234.js';

const options = { ownerId: '1:2026-11-28T00:00:00.000Z' };
const clone = value => JSON.parse(JSON.stringify(value));
const id = suffix => `xam234-${suffix}`;
function storageFixture(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}
/** Explicit historical-save fixture, not a claim of having played every mode in
 * this suite. The real native distance and guard exercises below separately
 * demonstrate the end-to-end first-fragment path without injected gameplay.
 */
function completedProfile() {
  const profile = createXenoTrialsProgressV96();
  profile.practiceClearedV207 = ['distance', 'guard'];
  profile.modesV119.campaignCleared = XENO_TRIALS_CAMPAIGN_V119.map(entry => entry.id);
  profile.modesV119.characterRoutesClearedV233 = Object.fromEntries(XENO_TRIALS_NEW_CHARACTER_ROUTES_V233
    .map(route => [route.id, route.chapters.map(chapter => chapter.id)]));
  profile.modesV119.hordeCleared = ['xth180-incoming-1', 'xth191-arbiter-vault-1'];
  profile.modesV119.operationsCleared = ['xto188-escort-1', 'xto225-archive-handoff'];
  return normalizeXenoTrialsProgressV96(profile);
}
function moveTo(state, target, profile, context = options) {
  const map = view(state, profile, context), paths = [[state.selectedId]], seen = new Set([state.selectedId]);
  let found;
  while (paths.length) {
    const path = paths.shift(), last = path.at(-1);
    if (last === target) { found = path; break; }
    for (const link of map.links) {
      const next = link.from === last ? link.to : link.to === last ? link.from : null;
      if (!next || seen.has(next) || !map.nodes.some(entry => entry.id === next && (entry.entered || entry.collected))) continue;
      seen.add(next); paths.push([...path, next]);
    }
  }
  assert.ok(found, `an open connected path must reach ${target}`);
  for (const next of found.slice(1)) {
    const changed = select(state, next, profile, context);
    assert.equal(changed.applied, true, changed.reason); state = changed.state;
  }
  return state;
}
function collectUntil(profile, count = 12, context = options) {
  let state = create(context);
  for (const entry of NODES.slice(0, count)) {
    state = moveTo(state, entry.id, profile, context);
    const changed = claim(state, entry.id, profile, context);
    assert.equal(changed.applied, true, `${entry.id}: ${changed.reason}`); state = changed.state;
  }
  return state;
}
function nativePractice(lessonId, profile) {
  const match = createXenoTrialsMatchV96({ ...getXenoTrialsPracticeConfigV207(lessonId), introSeconds: 0 });
  const coach = createXenoTrialsPracticeV207(lessonId, match);
  function step(controls, frames) {
    for (let index = 0; index < frames && coach.view().state === 'active'; index++) {
      stepXenoTrialsMatchV96(match, STEP, controls, coach.opponentInput()); coach.observe();
    }
  }
  if (lessonId === 'distance') { step({ light: true }, 60); step({ right: true }, 220); step({ light: true }, 50); }
  else step({ guard: true }, 900);
  assert.equal(coach.view().state, 'complete'); assert.equal(match.result, null);
  const earned = completeXenoTrialsPracticeV207(profile, lessonId); assert.equal(earned.applied, true);
  return earned.state;
}

test('the twelve authored fragments form a finite connected acyclic prerequisite map with no selection entitlements', () => {
  assert.equal(NODES.length, 12); assert.equal(new Set(NODES.map(entry => entry.id)).size, 12);
  assert.equal(new Set(NODES.map(entry => entry.fragmentId)).size, 12);
  const visited = new Set();
  for (const entry of NODES) {
    assert.ok(entry.id.startsWith('xam234-')); assert.ok(entry.fragmentId.startsWith('xaf234-'));
    assert.ok(entry.parents.every(parent => visited.has(parent)), 'all prerequisites precede their child');
    assert.equal(entry.canonStatus, 'original-tantalus-simulation');
    assert.ok(entry.text.length > 100); assert.ok(entry.clue.length > 20);
    for (const forbidden of ['credits', 'xp', 'unlockId', 'subscription', 'entitlement', 'price']) assert.equal(Object.hasOwn(entry, forbidden), false);
    visited.add(entry.id);
  }
  const fresh = create(options), profile = createXenoTrialsProgressV96(), map = view(fresh, profile, options);
  const reachable = new Set([fresh.selectedId]);
  for (let index = 0; index < 12; index++) for (const link of map.links) if (reachable.has(link.from)) reachable.add(link.to);
  assert.equal(reachable.size, 12); assert.equal(map.total, 12); assert.equal(map.log.length, 0);
});

test('a fresh operator can inspect the orientation without free discovery, currency, tickets or lore spoilers', () => {
  const profile = createXenoTrialsProgressV96(), original = JSON.stringify(profile), state = create(options), storage = storageFixture();
  const map = view(state, profile, options), page = render(state, profile, options);
  assert.equal(map.nodes.filter(entry => entry.revealed).length, 1); assert.equal(map.selected.evidence.complete, false);
  assert.equal(map.selected.canClaim, false); assert.equal(claim(state, state.selectedId, profile, options).reason, 'evidence-required');
  assert.equal(save(storage, state, profile, options).reason, 'empty-log'); assert.equal(storage.data.size, 0);
  assert.equal((page.match(/data-xt-archive-node=/g) || []).length, 12);
  assert.match(page, /data-xt-archive-evidence="practice::distance"/);
  assert.match(page, /carte d’archives consultable au terminal/);
  for (const entry of NODES) assert.ok(!page.includes(entry.text));
  assert.equal(JSON.stringify(profile), original); assert.deepEqual(load(storage, profile, options), state);
});

test('real native distance and guard exercises enable the first two unique lore fragments with no archive economy writes', () => {
  let profile = createXenoTrialsProgressV96(); const credits = profile.credits, xp = profile.xp, unlocked = [...profile.unlocked];
  const storage = storageFixture(); let state = create(options);
  profile = nativePractice('distance', profile);
  const beforeClaim = JSON.stringify(profile), discovery = claim(state, id('orientation'), profile, options);
  assert.equal(discovery.applied, true); assert.equal(discovery.fragment.id, 'xaf234-orientation'); state = discovery.state;
  assert.equal(JSON.stringify(profile), beforeClaim);
  assert.equal(save(storage, state, profile, options).saved, true);
  state = load(storageFixture(Object.fromEntries(storage.data)), profile, options);
  state = select(state, id('garde'), profile, options).state;
  assert.equal(claim(state, id('garde'), profile, options).reason, 'evidence-required');
  profile = nativePractice('guard', profile); const guarded = JSON.stringify(profile);
  const second = claim(state, id('garde'), profile, options); assert.equal(second.applied, true); state = second.state;
  assert.equal(claim(state, id('garde'), profile, options).reason, 'already-collected');
  assert.equal(save(storage, state, profile, options).saved, true);
  assert.equal(view(load(storage, profile, options), profile, options).log.length, 2);
  assert.equal(JSON.stringify(profile), guarded); assert.equal(profile.credits, credits); assert.equal(profile.xp, xp);
  assert.deepEqual(profile.unlocked, unlocked); assert.equal(profile.pending, null); assert.deepEqual(profile.ledger, []);
});

test('navigation follows open neighboring links and cannot teleport through sealed sectors', () => {
  const profile = completedProfile(); let state = create(options);
  assert.equal(select(state, id('garde'), profile, options).reason, 'sealed-sector');
  assert.equal(select(state, id('synthese'), profile, options).reason, 'disconnected-node');
  state = claim(state, id('orientation'), profile, options).state;
  state = select(state, id('garde'), profile, options).state;
  assert.equal(select(state, id('certification'), profile, options).reason, 'disconnected-node');
  assert.equal(claim(state, id('certification'), profile, options).reason, 'wrong-node');
  state = select(state, id('orientation'), profile, options).state;
  assert.equal(select(state, id('certification'), profile, options).applied, true);
  for (const invalid of ['xam234-unknown', 'xam235-garde', 'XAM234-garde', 'xam234-garde::extra', null, {}, 1]) {
    assert.equal(select(state, invalid, profile, options).reason, 'node-id');
    assert.equal(claim(state, invalid, profile, options).reason, 'node-id');
  }
});

test('campaign evidence requires its whole native prefix, never a finale, win count or forged journal alone', () => {
  const full = completedProfile(), state = collectUntil(full, 2), original = JSON.stringify(full);
  const third = select(select(state, id('orientation'), full, options).state, id('certification'), full, options).state;
  for (const clears of [[], ['xt119-certification-3'], ['xt119-certification-1', 'xt119-certification-3'], ['xt119-finale-1'], ['unknown']]) {
    const profile = clone(full); profile.modesV119.campaignCleared = clears; profile.wins = 999;
    profile.ledger = [{ matchId: 'xt96-1', winner: 'player', activityV119: { branch: 'campaign', id: 'xt119-certification-3' } }];
    assert.equal(view(third, profile, options).selected.evidence.complete, false);
    assert.equal(claim(third, id('certification'), profile, options).reason, 'evidence-required');
  }
  assert.equal(claim(third, id('certification'), full, options).applied, true);
  assert.equal(JSON.stringify(full), original);
});

test('each V233 route requires its own four contiguous chapters and does not borrow clears, ownership or subscriptions', () => {
  const full = completedProfile();
  for (const suffix of ['hybride', 'royale', 'synthetique']) {
    const entry = NODES.find(node => node.id === id(suffix)), index = NODES.indexOf(entry);
    const prior = collectUntil(full, index), current = moveTo(prior, entry.id, full);
    const chapters = full.modesV119.characterRoutesClearedV233[entry.gate.id];
    for (const fragment of [[], [chapters[3]], [chapters[0], chapters[2], chapters[3]], ['xt234-warrior-aliens-4']]) {
      const profile = clone(full); profile.modesV119.characterRoutesClearedV233[entry.gate.id] = fragment;
      profile.unlocked = XENO_TRIALS_FIGHTERS_V96.map(fighter => fighter.id); profile.subscription = true; profile.entitlements = ['all'];
      assert.equal(view(current, profile, options).selected.evidence.complete, false);
      assert.equal(claim(current, entry.id, profile, options).reason, 'evidence-required');
    }
    assert.equal(claim(current, entry.id, full, options).applied, true);
  }
});

test('horde, escort, copy and AB-40 discoveries require their exact recorded native completions', () => {
  const full = completedProfile();
  for (const suffix of ['pression', 'convoi', 'copie', 'ab40']) {
    const entry = NODES.find(node => node.id === id(suffix)), index = NODES.indexOf(entry);
    const prior = collectUntil(full, index), current = moveTo(prior, entry.id, full);
    const profile = clone(full), field = entry.gate.kind === 'horde' ? 'hordeCleared' : 'operationsCleared';
    profile.modesV119[field] = profile.modesV119[field].filter(value => value !== entry.gate.id);
    profile.archiveAccess = true; profile.ab40Cleared = true; profile.paid = true;
    assert.equal(view(current, profile, options).selected.evidence.complete, false);
    assert.equal(claim(current, entry.id, profile, options).reason, 'evidence-required');
    assert.equal(claim(current, entry.id, full, options).applied, true);
  }
});

test('all twelve historical discoveries survive serialized reload with unchanged entire native profile and derived lore only', () => {
  const profile = completedProfile(), original = JSON.stringify(profile), storage = storageFixture({ unrelated: 'preserve' });
  let state = create(options);
  for (const entry of NODES) {
    state = moveTo(state, entry.id, profile); const discovery = claim(state, entry.id, profile, options);
    assert.equal(discovery.applied, true); state = discovery.state;
    assert.equal(save(storage, state, profile, options).saved, true);
    state = load(storageFixture(Object.fromEntries(storage.data)), clone(profile), options);
    assert.equal(normalize(state, profile, options).claims.at(-1), entry.id);
    assert.equal(JSON.stringify(profile), original);
  }
  const map = view(state, profile, options);
  assert.equal(map.log.length, 12); assert.ok(map.nodes.every(entry => entry.collected && !entry.canClaim));
  assert.equal(new Set(map.log.map(fragment => fragment.id)).size, 12);
  assert.ok(map.log.every(fragment => fragment.canonStatus === 'original-tantalus-simulation'));
  assert.equal(claim(state, id('synthese'), profile, options).reason, 'already-collected');
  assert.deepEqual([...storage.data.keys()].sort(), [KEY, 'unrelated'].sort());
  assert.equal(storage.data.get('unrelated'), 'preserve'); assert.deepEqual(profile.ledger, []);
});

test('final synthesis needs all eleven fragments and all nineteen MIRE campaign proofs', () => {
  const full = completedProfile(), beforeFinal = collectUntil(full, 11);
  assert.equal(view(beforeFinal, full, options).nodes.find(entry => entry.id === id('synthese')).entered, true);
  const selected = moveTo(beforeFinal, id('synthese'), full);
  const partial = clone(full); partial.modesV119.campaignCleared = partial.modesV119.campaignCleared.slice(0, 18);
  assert.equal(claim(selected, id('synthese'), partial, options).reason, 'evidence-required');
  const forged = { ...beforeFinal, selectedId: id('synthese'), claims: beforeFinal.claims.filter(value => value !== id('garde')) };
  assert.equal(normalize(forged, full, options), null);
  assert.equal(claim(selected, id('synthese'), full, options).applied, true);
});

test('strict saved-state reconstruction rejects skipped parents, duplicate IDs, extra payloads and mismatched owners', () => {
  const profile = completedProfile(), base = collectUntil(profile, 3);
  const mutations = [state => state.claims.reverse(), state => state.claims.push(state.claims[0]),
    state => state.claims = [id('synthese')], state => state.claims[0] = 'xam234-unknown',
    state => state.selectedId = id('ab40'), state => state.ownerId = 'other-owner',
    state => state.reward = { credits: 999 }, state => state.claims = Array(13).fill(id('orientation'))];
  for (const mutate of mutations) { const state = clone(base); mutate(state); assert.equal(normalize(state, profile, options), null); }
  assert.equal(normalize(base, createXenoTrialsProgressV96(), options), null);
  assert.equal(normalize(base, profile, { ownerId: 'other-owner' }), null);
  assert.equal(create({ ownerId: 'bad/owner' }), null);
  const fakeResult = { completed: true, winner: 'player', practiceClearedV207: ['distance'], exhibitionV232: {} };
  assert.equal(claim(create(options), id('orientation'), fakeResult, options).reason, 'evidence-required');
});

test('an existing pending evaluation cannot grant a fragment or change its live ticket', () => {
  const profile = completedProfile(), pending = beginXenoTrialsV96(profile, { playerId: 'warrior', opponentId: 'runner' }).state;
  const original = JSON.stringify(pending), state = create(options);
  assert.ok(pending.pending); assert.equal(view(state, pending, options).selected.canClaim, false);
  assert.equal(claim(state, id('orientation'), pending, options).reason, 'evaluation-in-progress');
  assert.equal(JSON.stringify(pending), original);
});

test('persistence isolates owners, bounds data, rejects rollback and retries write failures without duplicating lore', () => {
  const profile = completedProfile(), storage = storageFixture({ 'atf:xeno-trials:tournaments:v233': 'tournaments', 'atf:xeno-trials:replays:v232': 'replays' });
  const first = collectUntil(profile, 1), second = collectUntil(profile, 2);
  assert.equal(save(storage, first, profile, options).saved, true);
  const failing = { getItem: storage.getItem, setItem() { throw new Error('quota'); } };
  assert.equal(save(failing, second, profile, options).reason, 'storage-unavailable');
  assert.equal(load(storage, profile, options).claims.length, 1);
  assert.equal(save(storage, second, profile, options).saved, true);
  assert.equal(save(storage, first, profile, options).reason, 'stale-log');
  const other = { ownerId: 'standalone-v1' }, otherState = collectUntil(profile, 1, other);
  assert.equal(load(storage, profile, other).claims.length, 0);
  assert.equal(save(storage, otherState, profile, other).saved, true);
  assert.equal(load(storage, profile, options).claims.length, 2); assert.equal(load(storage, profile, other).claims.length, 1);
  for (let index = 2; index < LIMITS.owners; index++) {
    const context = { ownerId: `old-timeline-${index}` };
    assert.equal(save(storage, collectUntil(profile, 1, context), profile, context).saved, true);
  }
  const overflow = { ownerId: 'one-more-timeline' };
  assert.equal(save(storage, collectUntil(profile, 1, overflow), profile, overflow).reason, 'archive-full');
  assert.equal(load(storageFixture({ [KEY]: 'x'.repeat(LIMITS.bytes + 1) }), profile, options), null);
  const broken = storageFixture({ [KEY]: '{broken' });
  assert.equal(load(broken, profile, options), null); assert.equal(save(broken, first, profile, options).saved, false);
  assert.equal(broken.data.get(KEY), '{broken');
  assert.equal(storage.data.get('atf:xeno-trials:tournaments:v233'), 'tournaments');
  assert.equal(storage.data.get('atf:xeno-trials:replays:v232'), 'replays');
});

test('HTML shows accessible linked cards, exact evidence, collected lore and no hidden-fragment text', () => {
  const profile = completedProfile(), original = JSON.stringify(profile), state = collectUntil(profile, 1), page = render(state, profile, options);
  assert.equal((page.match(/data-xt-archive-node=/g) || []).length, 12);
  assert.match(page, /role="img" aria-label="Liaisons entre les douze canaux/);
  assert.match(page, /aria-current="location"/); assert.match(page, /data-xt-archive-status/);
  assert.match(page, /JOURNAL DES FRAGMENTS · 1\/12/);
  assert.ok(page.includes(NODES[0].text)); assert.ok(!page.includes(NODES[1].text));
  assert.ok(!page.includes(NODES[10].text)); assert.ok(!page.includes(options.ownerId));
  const complete = render(collectUntil(profile), profile, options);
  assert.ok(complete.includes('12 / 12 CONSERVÉS')); assert.ok(complete.includes(NODES[11].text));
  assert.equal(JSON.stringify(profile), original);
});
