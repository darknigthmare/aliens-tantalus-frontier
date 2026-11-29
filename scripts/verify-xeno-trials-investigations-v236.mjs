import assert from 'node:assert/strict';
import test from 'node:test';
import { XENO_TRIALS_INVESTIGATIONS_V235 as previous,
  getXenoTrialsInvestigationsViewV235 as previousView } from '../src/xeno-trials-investigations-v235.js';
import { XENO_TRIALS_INVESTIGATIONS_V236 as catalog, XENO_TRIALS_NEW_INVESTIGATIONS_V236 as added,
  getXenoTrialsInvestigationsViewV236 as view, normalizeXenoTrialsInvestigationsProgressV236 as normalizeInvestigation,
  collectXenoTrialsInvestigationClueStateV236, claimXenoTrialsInvestigationStateV236 } from '../src/xeno-trials-investigations-v236.js';
import { renderXenoTrialsInvestigationsBoardV236 as render } from '../src/xeno-trials-investigations-ui-v236.js';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96, completeXenoTrialsAdvancedTrainingV234,
  collectXenoTrialsInvestigationClueV236 as collect, claimXenoTrialsInvestigationV236 as claim,
  collectXenoTrialsInvestigationClueV235 as previousCollect, claimXenoTrialsInvestigationV235 as previousClaim,
  unlockXenoTrialsFighterV96, getXenoTrialsUnlockCostV96, beginXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsAdvancedTrainingConfigV235 as workshopConfig,
  createXenoTrialsAdvancedTrainingObserverV235 as observer } from '../src/xeno-trials-advanced-training-v235.js';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_CAMPAIGN_V119 as campaign } from '../src/xeno-trials-modes-v119.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V235 as routes } from '../src/xeno-trials-character-routes-v235.js';

const copy = value => JSON.parse(JSON.stringify(value));
const initial = () => normalizeXenoTrialsProgressV96(createXenoTrialsProgressV96());
const reload = value => normalizeXenoTrialsProgressV96(copy(value));
const entry = index => added[index];
const economy = profile => Object.fromEntries(['serial', 'credits', 'xp', 'wins', 'losses', 'draws', 'factionWins', 'ledger', 'pending']
  .map(key => [key, copy(profile[key])]));
function gather(profile, investigation) {
  return investigation.clues.reduce((profile, clue) => {
    const transaction = collect(profile, clue.id); assert.equal(transaction.applied, true, clue.id + ': ' + transaction.reason);
    return reload(transaction.state);
  }, profile);
}

// Actual fixed-step workshop controls from native spawn, HP, stamina and meter.
// The teacher emits ordinary commands; no actor/event/result or completion flag
// is injected. Branch proof alternatives below are declared save fixtures and
// do not claim to demonstrate campaign/horde/operation/route victories.
function earnWorkshop(profile, id) {
  const config = workshopConfig(id, profile); assert.ok(config);
  const match = createXenoTrialsMatchV96(config), teacher = observer(id, match), events = new Map();
  const player = match.fighters[0], opponent = match.fighters[1];
  let budget = 3000;
  while (teacher.view().state === 'active' && budget-- > 0) {
    const view = teacher.view();
    let input = {};
    if (id === 'parry-punish') input = view.index === 1 ? view.releaseRequired ? {} : { light: true }
      : { parry: opponent.attack?.kind === 'heavy' && opponent.attack.age >= .20 };
    if (id === 'anti-air-intercept') input = view.releaseRequired ? {}
      : { antiAir: view.cue === 'CONTACT EN L’AIR · ANTI-AIR' && !player.attack };
    if (id === 'grab-escape') input = view.index === 1 ? { guard: true } : {};
    stepXenoTrialsMatchV96(match, STEP, input, teacher.opponentInput(input));
    teacher.observe(input, true);
    for (const event of match.events) events.set(event.id, event);
  }
  assert.equal(teacher.view().state, 'complete', id + ': ' + JSON.stringify(teacher.view()));
  assert.equal(teacher.completion().id, id); assert.equal(match.result, null);
  const transaction = completeXenoTrialsAdvancedTrainingV234(profile, teacher.completion().id);
  assert.equal(transaction.applied, true);
  return { profile: reload(transaction.state), match, events: [...events.values()] };
}

function routeFixture(profile, id) {
  const route = routes.find(route => route.id === id); assert.ok(route);
  const namespace = route.chapters[0].id.startsWith('xt235-') ? 'characterRoutesClearedV235' : 'characterRoutesClearedV234';
  profile.modesV119[namespace] = { ...(profile.modesV119[namespace] || {}), [id]: route.chapters.map(chapter => chapter.id) };
}
function branchFixture(profile, index, alternative) {
  if (index === 0) {
    if (alternative) profile.modesV119.hordeCleared = ['xth180-quarantine-1'];
    else profile.modesV119.campaignCleared = campaign.slice(0, 3).map(item => item.id);
  }
  if (index === 1) {
    if (alternative) routeFixture(profile, 'runner-alien3');
    else profile.modesV119.hordeCleared = ['xth180-pursuit-1'];
  }
  if (index === 2) {
    if (alternative) routeFixture(profile, 'synth-trooper-afe');
    else profile.modesV119.hordeCleared = ['xth186-quarantine-1'];
  }
  if (index === 3) {
    if (alternative) profile.modesV119.campaignCleared = campaign.slice(0, 6).map(item => item.id);
    else profile.modesV119.operationsCleared = ['xto188-relay-1'];
  }
  return profile;
}
function fixture(index, alternative = 0) {
  const profile = initial();
  profile.advancedTrainingClearedV234 = [['parry-punish'], ['anti-air-intercept'], ['grab-escape'], [alternative ? 'grab-escape' : 'parry-punish']][index];
  return reload(branchFixture(profile, index, alternative));
}

test('eight dossiers retain the original objects and add four exact existing editions without changing their definitions', () => {
  assert.equal(catalog.length, 8); assert.equal(added.length, 4);
  assert.deepEqual(added.map(item => item.fighterId), ['mire-v209-deacon', 'mire-v209-neomorph', 'mire-v210-praetorian-afe', 'mire-v210-siren']);
  for (let n = 0; n < previous.length; n++) assert.equal(catalog[n], previous[n]);
  assert.equal(new Set(catalog.flatMap(item => item.clues.map(clue => clue.id))).size, 16);
  for (const item of added) {
    assert.equal(item.sourceProfile, getXenoTrialsFighterV96(item.fighterId).profileId);
    assert.equal(item.canonStatus, 'original-tantalus-simulation'); assert.equal(item.globallySecretRosterSlot, false);
    assert.equal(item.credits, 0); assert.equal(item.xp, 0); assert.equal(item.clues.length, 2);
    assert.ok(item.sourceWork && item.titleEn && item.descriptionEn && Object.isFrozen(item));
    for (const clue of item.clues) assert.ok(clue.text && clue.textEn && clue.titleEn && Object.isFrozen(clue.condition));
  }
});

test('fresh combined board has one selected dossier and no optional save fields, future identity or future lore', () => {
  const profile = initial(), before = JSON.stringify(profile), board = view(profile);
  assert.equal(board.total, 8); assert.equal(board.totalClues, 16); assert.equal(board.claimed, 0);
  assert.equal(board.entries.filter(item => item.selected).length, 1);
  assert.equal(Object.hasOwn(profile, 'investigationsV235'), false); assert.equal(Object.hasOwn(profile, 'investigationsV236'), false);
  for (const item of added) {
    const selected = view(profile, item.id).selected, html = render(profile, item.id);
    assert.equal(selected.identity, null); assert.ok(selected.clues.every(clue => clue.text === null && !clue.canCollect));
    assert.doesNotMatch(html, /Deacon|Neomorph|Praetorian|Siren|castes-film_|design-v210-/);
    assert.equal(collect(profile, item.clues[0].id).reason, 'native-proof-required');
    assert.equal(claim(profile, item.id).reason, 'native-proofs-and-clues-required');
  }
  assert.equal(JSON.stringify(profile), before); assert.deepEqual(reload(profile), profile);
});

test('a native parry and timed light earn the first Deacon clue before a declared campaign fixture permits the grant', () => {
  const before = initial(), ledger = economy(before), earned = earnWorkshop(before, 'parry-punish');
  assert.ok(earned.events.some(event => event.type === 'parry-v208'));
  assert.ok(earned.events.some(event => event.type === 'hit' && event.attacker === 'player'));
  const first = collect(earned.profile, entry(0).clues[0].id); assert.equal(first.applied, true);
  assert.equal(collect(first.state, entry(0).clues[1].id).reason, 'native-proof-required');
  const prepared = branchFixture(first.state, 0, 0), second = collect(prepared, entry(0).clues[1].id);
  assert.equal(second.applied, true);
  const result = claim(reload(second.state), entry(0).id); assert.equal(result.applied, true);
  assert.equal(result.receipt.unlockId, entry(0).fighterId); assert.deepEqual(economy(result.state), ledger);
  assert.equal(view(reload(result.state), entry(0).id).selected.claimed, true);
});

test('two actual airborne contacts earn the Neomorph clue before a declared pursuit fixture permits the grant', () => {
  const earned = earnWorkshop(initial(), 'anti-air-intercept');
  assert.equal(earned.events.filter(event => event.type === 'hit' && event.attacker === 'player').length, 2);
  const profile = branchFixture(earned.profile, 1, 0), result = claim(gather(profile, entry(1)), entry(1).id);
  assert.equal(result.applied, true); assert.equal(result.receipt.unlockId, 'mire-v209-neomorph');
  assert.equal(result.state.credits, 150); assert.equal(result.state.xp, 0);
});

test('an actual floor grab and held-guard escape earn the AFE clue before a declared boss-finale fixture permits only AFE', () => {
  const earned = earnWorkshop(initial(), 'grab-escape');
  assert.ok(earned.events.some(event => event.type === 'grapple-start-v153'));
  assert.ok(earned.events.some(event => event.type === 'grapple-end-v153' && event.reason === 'escaped'));
  const result = claim(gather(branchFixture(earned.profile, 2, 0), entry(2)), entry(2).id);
  assert.equal(result.applied, true); assert.equal(result.receipt.unlockId, 'mire-v210-praetorian-afe');
  for (const id of ['mire-v209-praetorian', 'mire-v210-praetorian-avp', 'mire-v210-praetorian-afe2'])
    assert.equal(result.state.unlocked.includes(id), false);
});

test('both authored branch alternatives for every enquiry grant its exact identity once with unchanged economy and stats', () => {
  for (let index = 0; index < added.length; index++) for (let alternative = 0; alternative < 2; alternative++) {
    const profile = fixture(index, alternative), before = economy(profile), ownership = [...profile.unlocked];
    const definition = copy(getXenoTrialsFighterV96(entry(index).fighterId));
    const result = claim(gather(profile, entry(index)), entry(index).id); assert.equal(result.applied, true);
    assert.deepEqual(result.state.unlocked, [...ownership, entry(index).fighterId]);
    assert.deepEqual(economy(result.state), before); assert.deepEqual(getXenoTrialsFighterV96(entry(index).fighterId), definition);
    assert.equal(claim(reload(result.state), entry(index).id).reason, 'already-claimed');
    assert.equal(collect(result.state, entry(index).clues[1].id).reason, 'already-collected');
    assert.deepEqual(reload(result.state), result.state);
  }
});

test('an unrelated defense, missing prior clue or one proof cannot substitute for both ordered requirements', () => {
  for (let index = 0; index < added.length; index++) {
    const profile = fixture(index), item = entry(index);
    assert.equal(collect(profile, item.clues[1].id).reason, 'previous-clue-required');
    profile.advancedTrainingClearedV234 = ['heavy-assist'];
    assert.equal(collect(profile, item.clues[0].id).reason, 'native-proof-required');
    assert.equal(claim(profile, item.id).applied, false);
    const onlyDefense = initial(); onlyDefense.advancedTrainingClearedV234 = fixture(index).advancedTrainingClearedV234;
    const first = collect(onlyDefense, item.clues[0].id); assert.equal(first.applied, true);
    assert.equal(collect(first.state, item.clues[1].id).reason, 'native-proof-required');
    assert.equal(claim(first.state, item.id).applied, false);
  }
});

test('combined transactions delegate all original IDs with byte-equivalent receipts and no V236 namespace', () => {
  let profile = initial(); profile.practiceClearedV207 = ['distance', 'guard'];
  for (const clue of previous[0].clues) {
    const result = collect(profile, clue.id); assert.deepEqual(result, previousCollect(profile, clue.id));
    assert.equal(Object.hasOwn(result.state, 'investigationsV236'), false); profile = result.state;
  }
  const result = claim(profile, previous[0].id); assert.deepEqual(result, previousClaim(profile, previous[0].id));
  assert.equal(Object.hasOwn(result.state, 'investigationsV236'), false);
  assert.deepEqual(view(result.state).entries.slice(0, 4), previousView(result.state).entries);
});

test('collecting and claiming V236 preserves a completed V235 dossier and its exact collectible order', () => {
  let profile = fixture(0); profile.practiceClearedV207 = ['distance', 'guard'];
  profile = claim(gather(profile, previous[0]), previous[0].id).state;
  const legacy = copy(profile.investigationsV235), result = claim(gather(profile, entry(0)), entry(0).id);
  assert.equal(result.applied, true); assert.deepEqual(result.state.investigationsV235, legacy);
  const loaded = reload(result.state); assert.deepEqual(loaded, result.state);
  const board = view(loaded, entry(0).id); assert.equal(board.claimed, 2); assert.equal(board.collectedClues, 4);
  assert.equal(board.entries.filter(item => item.selected).length, 1); assert.equal(board.selected.id, entry(0).id);
});

test('stale native proof is rechecked on collection, normalization and final authorization while existing ownership survives', () => {
  const prepared = gather(fixture(2), entry(2)), stale = copy(prepared);
  stale.modesV119.hordeCleared = [];
  assert.deepEqual(reload(stale).investigationsV236.clues, [entry(2).clues[0].id]);
  assert.equal(claim(stale, entry(2).id).applied, false);
  const owned = claim(prepared, entry(2).id).state; owned.advancedTrainingClearedV234 = [];
  const loaded = reload(owned); assert.equal(loaded.unlocked.includes(entry(2).fighterId), true);
  assert.deepEqual(loaded.investigationsV236, { schema: 236, clues: [], claimed: [] });
  assert.equal(view(loaded, entry(2).id).selected.identity.id, entry(2).fighterId);
  assert.equal(view(loaded, entry(2).id).selected.canClaim, false);
});

test('malformed, cross-generation, duplicate and unknown collectible values cannot grant or retain a new authorization', () => {
  const profile = fixture(0), ids = entry(0).clues.map(item => item.id), empty = { schema: 236, clues: [], claimed: [] };
  const invalid = [null, [], true, { schema: 235, clues: ids, claimed: [] }, { schema: 236, clues: ids, claimed: [], ready: true },
    { schema: 236, clues: [ids[0], ids[0]], claimed: [] }, { schema: 236, clues: ids, claimed: [entry(0).id, entry(0).id] },
    { schema: 236, clues: ['invented'], claimed: [] }, { schema: 236, clues: [previous[0].clues[0].id], claimed: [] },
    { schema: 236, clues: ids, claimed: [previous[0].id] }, { schema: 236, clues: Array(9).fill(ids[0]), claimed: [] }];
  for (const value of invalid) assert.deepEqual(normalizeInvestigation(value, profile), empty);
  assert.deepEqual(normalizeInvestigation({ schema: 236, clues: [...ids].reverse(), claimed: [] }, profile).clues, [ids[0]]);
  const forged = initial(); forged.investigationsV236 = { schema: 236, clues: ids, claimed: [entry(0).id] };
  forged.advancedTrainingClearedV234 = { 'parry-punish': true }; forged.modesV119.campaignCleared = { complete: true };
  assert.deepEqual(reload(forged).investigationsV236, empty); assert.equal(claim(forged, entry(0).id).applied, false);
  assert.equal(claim(profile, 'mire-v209-deacon').reason, 'unknown-investigation');
  assert.equal(collect(profile, 'xic235-invented').reason, 'unknown-clue');
});

test('claim flags without owned models or current proofs never create ownership during reload', () => {
  const prepared = gather(fixture(0), entry(0)); prepared.investigationsV236.claimed = [entry(0).id];
  const loaded = reload(prepared); assert.equal(loaded.unlocked.includes(entry(0).fighterId), false);
  assert.deepEqual(loaded.investigationsV236.claimed, []); assert.equal(claim(loaded, entry(0).id).applied, true);
  const foreign = initial(); foreign.investigationsV236 = copy(prepared.investigationsV236);
  const denied = claim(foreign, entry(0).id); assert.equal(denied.applied, false);
  assert.equal(denied.state.unlocked.includes(entry(0).fighterId), false);
});

test('a live paid evaluation blocks both generations without altering the ticket, ledger or ownership', () => {
  const prepared = gather(fixture(0), entry(0));
  const begun = beginXenoTrialsV96(prepared, { playerId: 'warrior', opponentId: 'runner' }); assert.equal(begun.applied, true);
  const before = copy(begun.state);
  for (const item of [entry(0), previous[0]]) {
    assert.equal(collect(begun.state, item.clues[0].id).reason, 'evaluation-in-progress');
    assert.equal(claim(begun.state, item.id).reason, 'evaluation-in-progress');
  }
  const board = view(begun.state); assert.ok(board.entries.every(item => !item.canClaim && item.clues.every(clue => !clue.canCollect)));
  assert.deepEqual(begun.state, before);
});

test('buying a new target first closes its enquiry without another charge, grant or receipt of combat rewards', () => {
  for (let index = 0; index < added.length; index++) {
    const profile = fixture(index), id = entry(index).fighterId; profile.credits = 10000;
    const cost = getXenoTrialsUnlockCostV96(id), purchase = unlockXenoTrialsFighterV96(profile, id);
    assert.equal(purchase.applied, true); assert.equal(purchase.state.credits, 10000 - cost);
    const before = economy(purchase.state), result = claim(gather(purchase.state, entry(index)), entry(index).id);
    assert.equal(result.applied, true); assert.equal(result.receipt.unlockId, null); assert.equal(result.receipt.alreadyOwned, true);
    assert.equal(result.state.unlocked.filter(value => value === id).length, 1); assert.deepEqual(economy(result.state), before);
  }
});

test('a final campaign mission or final route chapter alone never replaces the contiguous full proof', () => {
  const deacon = fixture(0); deacon.modesV119.campaignCleared = [campaign[2].id];
  const first = collect(deacon, entry(0).clues[0].id); assert.equal(first.applied, true);
  assert.equal(collect(first.state, entry(0).clues[1].id).reason, 'native-proof-required');
  const siren = fixture(3, 1); siren.modesV119.campaignCleared = campaign.slice(0, 5).map(item => item.id);
  assert.equal(view(siren, entry(3).id).selected.clues[1].evidence.complete, false);
  for (const [index, id, namespace] of [[1, 'runner-alien3', 'characterRoutesClearedV234'], [2, 'synth-trooper-afe', 'characterRoutesClearedV235']]) {
    const profile = fixture(index, 1), route = routes.find(route => route.id === id);
    profile.modesV119[namespace][id] = [route.chapters.at(-1).id];
    assert.equal(view(reload(profile), entry(index).id).selected.clues[1].evidence.complete, false);
  }
});

test('every card can be the single reader selection and displays only its collected fragments', () => {
  for (const item of catalog) {
    const profile = initial(), board = view(profile, item.id), html = render(profile, item.id);
    assert.equal(board.selected.id, item.id); assert.equal(board.entries.filter(item => item.selected).length, 1);
    assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
    assert.equal((html.match(/data-xt-investigation-clue-card=/g) || []).length, 2);
    assert.ok(item.clues.every(clue => !html.includes(clue.text)));
  }
  const profile = fixture(2), first = collect(profile, entry(2).clues[0].id).state, html = render(first, entry(2).id);
  assert.ok(html.includes(entry(2).clues[0].text)); assert.ok(!html.includes(entry(2).clues[1].text));
  assert.match(html, /data-xt-investigation-evidence="advanced::grab-escape"/);
  assert.match(html, /data-xt-investigation-evidence="horde::xth186-quarantine-1"/);
  assert.match(html, /data-xt-investigation-evidence="character-routes::xt235-synth-trooper-afe-1"/);
  assert.match(html, /data-condition="any"/); assert.match(html, /aria-live="polite"/);
});

test('ready AFE and Siren dossiers keep their interpretation status and never promise invented calls or another edition', () => {
  const afe = render(gather(fixture(2), entry(2)), entry(2).id);
  assert.match(afe, /Praetorian · AFE/); assert.match(afe, /édition distincte/); assert.doesNotMatch(afe, /<h4>Praetorian · AVP/);
  const siren = render(gather(fixture(3), entry(3)), entry(3).id);
  assert.match(siren, /<h4>Siren<\/h4>/); assert.match(siren, /modèle original MIRE/); assert.match(siren, /index AFE2/);
  assert.equal(view(fixture(3), entry(3).id).selected.canonStatus, 'original-tantalus-simulation');
});

test('pure helpers, combined views and markup are read-only and reject caller markup or malformed save types', () => {
  const profile = fixture(0), stored = { schema: 236, clues: [], claimed: [] }, before = JSON.stringify({ profile, stored });
  collectXenoTrialsInvestigationClueStateV236(stored, entry(0).clues[0].id, profile);
  claimXenoTrialsInvestigationStateV236(stored, entry(0).id, profile);
  const html = render(profile, '<img src=x onerror=alert(1)>'); assert.doesNotMatch(html, /<img|onerror=|<script|onclick=/);
  assert.equal(JSON.stringify({ profile, stored }), before);
  for (const value of [null, undefined, [], true, { investigationsV236: true }]) {
    assert.equal(view(value).total, 8); assert.equal(view(value).claimed, 0);
  }
});
