import assert from 'node:assert/strict';
import test from 'node:test';
import { XENO_TRIALS_INVESTIGATIONS_V235 as catalog, getXenoTrialsInvestigationsViewV235 as view,
  normalizeXenoTrialsInvestigationsProgressV235 as normalizeInvestigation,
  collectXenoTrialsInvestigationClueStateV235, claimXenoTrialsInvestigationStateV235 } from '../src/xeno-trials-investigations-v235.js';
import { renderXenoTrialsInvestigationsBoardV235 as render } from '../src/xeno-trials-investigations-ui-v235.js';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96, completeXenoTrialsPracticeV207,
  collectXenoTrialsInvestigationClueV235 as collect, claimXenoTrialsInvestigationV235 as claim,
  unlockXenoTrialsFighterV96, getXenoTrialsUnlockCostV96, beginXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsPracticeV207, getXenoTrialsPracticeConfigV207 } from '../src/xeno-trials-practice-v207.js';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_CAMPAIGN_V119 as campaign } from '../src/xeno-trials-modes-v119.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V234 as routes } from '../src/xeno-trials-character-routes-v234.js';
import { getXenoTrialsAdvancedTrainingConfigV234 } from '../src/xeno-trials-advanced-training-v234.js';

const copy = value => JSON.parse(JSON.stringify(value));
const initial = () => normalizeXenoTrialsProgressV96(createXenoTrialsProgressV96());
const reload = value => normalizeXenoTrialsProgressV96(copy(value));
const entry = index => catalog[index];
const snapshotEconomy = profile => Object.fromEntries(['serial', 'credits', 'xp', 'wins', 'losses', 'draws', 'factionWins', 'ledger', 'pending']
  .map(key => [key, copy(profile[key])]));
const gather = (profile, investigation) => investigation.clues.reduce((profile, item) => {
  const next = collect(profile, item.id); assert.equal(next.applied, true, item.id + ': ' + next.reason); return next.state;
}, profile);

// Native proof flow: existing practice coach, ordinary controls and fixed-step
// contacts. No HP, meter, position, result, objective or stored proof injection.
function earnNativePractice(profile, id) {
  const match = createXenoTrialsMatchV96({ ...getXenoTrialsPracticeConfigV207(id), introSeconds: 0 });
  const coach = createXenoTrialsPracticeV207(id, match);
  const advance = (input, frames) => {
    for (let tick = 0; tick < frames && coach.view().state === 'active'; tick++) {
      stepXenoTrialsMatchV96(match, STEP, input, coach.opponentInput()); coach.observe();
    }
  };
  if (id === 'distance') { advance({ light: true }, 60); advance({ right: true }, 220); advance({ light: true }, 50); }
  else if (id === 'guard') advance({ guard: true }, 900);
  else throw new Error('Unsupported native flow');
  assert.equal(coach.view().state, 'complete', id);
  assert.equal(match.result, null);
  if (id === 'distance') assert.equal(match.fighters[0].stats.hits, 1);
  if (id === 'guard') assert.equal(match.fighters[0].stats.blocks, 2);
  const transaction = completeXenoTrialsPracticeV207(profile, id); assert.equal(transaction.applied, true);
  return transaction.state;
}

// Remaining proof paths deliberately use declared historical-save fixtures.
// They test access AND/OR, normalization and acquisition, not native victories.
function fixture(index, alternative = 0) {
  const profile = initial();
  if (index === 0) profile.practiceClearedV207 = ['distance', alternative ? 'anti-air' : 'guard'];
  if (index === 1) {
    profile.advancedTrainingClearedV234 = ['heavy-assist'];
    if (alternative) profile.modesV119.challengesCleared = ['one-hp'];
    else profile.modesV119.hordeCleared = ['xth180-incoming-1'];
  }
  if (index === 2) {
    profile.practiceClearedV207 = ['guard'];
    if (alternative) profile.modesV119.campaignCleared = campaign.slice(0, 3).map(item => item.id);
    else profile.modesV119.operationsCleared = ['xto188-escort-1'];
  }
  if (index === 3) {
    profile.practiceClearedV207 = [alternative ? 'anti-air' : 'evasion'];
    if (alternative) profile.modesV119.characterRoutesClearedV234 = {
      'runner-alien3': routes.find(route => route.id === 'runner-alien3').chapters.map(chapter => chapter.id),
    };
    else profile.modesV119.challengesCleared = ['runner-mirror'];
  }
  return reload(profile);
}

test('four enquiries reuse exact registered identities and retain their edition, stats and source profile', () => {
  assert.deepEqual(catalog.map(item => item.fighterId), ['spitter', 'xenoborg', 'synth-sniper', 'panther']);
  assert.equal(new Set(catalog.map(item => item.id)).size, 4);
  assert.equal(new Set(catalog.flatMap(item => item.clues.map(clue => clue.id))).size, 8);
  for (const item of catalog) {
    assert.equal(item.sourceProfile, getXenoTrialsFighterV96(item.fighterId).profileId);
    assert.equal(item.clues.length, 2); assert.ok(item.titleEn && item.descriptionEn && item.sourceWork);
    assert.equal(item.credits, 0); assert.equal(item.xp, 0);
    assert.equal(item.canonStatus, 'original-tantalus-simulation'); assert.equal(item.globallySecretRosterSlot, false);
    assert.ok(Object.isFrozen(item) && Object.isFrozen(item.clues));
    for (const clue of item.clues) assert.ok(clue.text && clue.textEn && clue.titleEn);
  }
});

test('reading fresh enquiries masks all four identities and future fragments without touching legacy progress', () => {
  const profile = initial(), before = JSON.stringify(profile), board = view(profile);
  assert.equal(Object.hasOwn(profile, 'investigationsV235'), false);
  assert.equal(board.total, 4); assert.equal(board.totalClues, 8); assert.equal(board.claimed, 0);
  for (const item of board.entries) {
    assert.equal(item.identity, null); assert.equal(item.canClaim, false);
    assert.ok(item.clues.every(clue => clue.text === null && clue.textEn === null && !clue.canCollect));
    assert.doesNotMatch(render(profile, item.id), /Xenoborg|Synth Sniper|Panther Alien|Spitter|castes-game_|pose-v94-/);
  }
  assert.equal(collect(profile, entry(0).clues[0].id).reason, 'native-proof-required');
  assert.equal(claim(profile, entry(0).id).reason, 'native-proofs-and-clues-required');
  assert.equal(JSON.stringify(profile), before);
  assert.equal(JSON.stringify(reload(profile)), before);
});

test('two actual distance/guard exercises earn ordered clues then a permanent Spitter without economic reward', () => {
  const initialProfile = initial(), economy = snapshotEconomy(initialProfile), definition = copy(getXenoTrialsFighterV96('spitter'));
  let profile = earnNativePractice(initialProfile, 'distance');
  assert.equal(collect(profile, entry(0).clues[1].id).reason, 'previous-clue-required');
  let transaction = collect(profile, entry(0).clues[0].id); assert.equal(transaction.applied, true);
  assert.equal(transaction.receipt.credits, 0); assert.equal(transaction.receipt.xp, 0); profile = reload(transaction.state);
  assert.equal(view(profile).selected.clueCount, 1); assert.equal(view(profile).selected.identity, null);
  assert.equal(collect(profile, entry(0).clues[1].id).reason, 'native-proof-required');
  profile = earnNativePractice(profile, 'guard');
  transaction = collect(profile, entry(0).clues[1].id); assert.equal(transaction.applied, true); profile = reload(transaction.state);
  assert.equal(view(profile).selected.identity.id, 'spitter'); assert.equal(view(profile).selected.canClaim, true);
  const claimed = claim(profile, entry(0).id); assert.equal(claimed.applied, true);
  assert.deepEqual(claimed.receipt, { investigationId: entry(0).id, unlockId: 'spitter', alreadyOwned: false, credits: 0, xp: 0 });
  profile = reload(claimed.state);
  assert.equal(profile.unlocked.filter(id => id === 'spitter').length, 1);
  assert.deepEqual(snapshotEconomy(profile), economy); assert.deepEqual(getXenoTrialsFighterV96('spitter'), definition);
  assert.equal(view(profile).selected.claimed, true);
  assert.equal(collect(profile, entry(0).clues[1].id).reason, 'already-collected');
  assert.equal(claim(profile, entry(0).id).reason, 'already-claimed');
  assert.deepEqual(reload(profile), profile);
});

test('the genuinely acquired Spitter makes the owned projectile workshop available with its native kit', () => {
  const before = initial(); assert.equal(getXenoTrialsAdvancedTrainingConfigV234('projectile-assist', before), null);
  let profile = earnNativePractice(before, 'distance'); profile = earnNativePractice(profile, 'guard');
  profile = claim(gather(profile, entry(0)), entry(0).id).state;
  const config = getXenoTrialsAdvancedTrainingConfigV234('projectile-assist', profile);
  assert.ok(config); assert.equal(config.exhibitionV232.playerTeam[1].id, 'spitter');
  assert.equal(config.exhibitionV232.assistProfilesV233.player, 'special');
  assert.equal(profile.unlocked.filter(id => id === 'spitter').length, 1);
});

test('every authored OR alternative admits both ordered clues and only its exact existing target', () => {
  for (let index = 0; index < catalog.length; index++) for (let alternative = 0; alternative < 2; alternative++) {
    const profile = fixture(index, alternative), before = snapshotEconomy(profile), ownership = [...profile.unlocked];
    const collected = gather(profile, entry(index));
    const transaction = claim(collected, entry(index).id); assert.equal(transaction.applied, true);
    assert.deepEqual(transaction.state.unlocked, [...ownership, entry(index).fighterId]);
    assert.equal(transaction.receipt.unlockId, entry(index).fighterId);
    assert.deepEqual(snapshotEconomy(transaction.state), before);
    assert.equal(view(reload(transaction.state), entry(index).id).selected.claimed, true);
  }
});

test('AND requirements still reject one proof, missing prior clues and an unrelated completed activity', () => {
  const profile = initial(); profile.practiceClearedV207 = ['distance'];
  const first = collect(profile, entry(0).clues[0].id); assert.equal(first.applied, true);
  assert.equal(collect(first.state, entry(0).clues[1].id).reason, 'native-proof-required');
  assert.equal(claim(first.state, entry(0).id).applied, false);
  const unrelated = initial(); unrelated.practiceClearedV207 = ['rupture']; unrelated.modesV119.challengesCleared = ['one-hp'];
  assert.equal(collect(unrelated, entry(1).clues[0].id).reason, 'native-proof-required');
  const onlyAdvanced = initial(); onlyAdvanced.advancedTrainingClearedV234 = ['heavy-assist'];
  const support = collect(onlyAdvanced, entry(1).clues[0].id); assert.equal(support.applied, true);
  assert.equal(collect(support.state, entry(1).clues[1].id).reason, 'native-proof-required');
  assert.equal(claim(support.state, entry(1).id).applied, false);
});

test('stale evidence is rechecked at collection, normalization and the final authorization', () => {
  const prepared = gather(fixture(0), entry(0));
  const stale = copy(prepared); stale.practiceClearedV207 = ['distance'];
  assert.deepEqual(reload(stale).investigationsV235.clues, [entry(0).clues[0].id]);
  const denied = claim(stale, entry(0).id); assert.equal(denied.applied, false);
  assert.equal(denied.state.unlocked.includes('spitter'), false);
  const none = copy(prepared); none.practiceClearedV207 = [];
  assert.deepEqual(reload(none).investigationsV235, { schema: 235, clues: [], claimed: [] });
  assert.equal(view(none).selected.identity, null);
});

test('corrupt collectible schemas, duplicates, forged flags, reordered clues and unknown grants cannot authorize a model', () => {
  const profile = fixture(0), clueIds = entry(0).clues.map(item => item.id), empty = { schema: 235, clues: [], claimed: [] };
  const invalid = [null, [], true, { schema: 234, clues: clueIds, claimed: [] },
    { schema: 235, clues: clueIds, claimed: [], ready: true }, { schema: 235, clues: [clueIds[0], clueIds[0]], claimed: [] },
    { schema: 235, clues: ['invented'], claimed: [] }, { schema: 235, clues: clueIds, claimed: ['invented'] },
    { schema: 235, clues: Array(9).fill(clueIds[0]), claimed: [] }, { schema: 235, clues: clueIds, claimed: Array(5).fill(entry(0).id) }];
  for (const value of invalid) assert.deepEqual(normalizeInvestigation(value, profile), empty);
  assert.deepEqual(normalizeInvestigation({ schema: 235, clues: [...clueIds].reverse(), claimed: [] }, profile).clues, [clueIds[0]]);
  const forged = initial(); forged.investigationsV235 = { schema: 235, clues: clueIds, claimed: [entry(0).id] };
  forged.practiceClearedV207 = { distance: true, guard: true }; forged.ready = true; forged.unlockId = 'spitter';
  assert.deepEqual(reload(forged).investigationsV235, empty);
  assert.equal(claim(forged, entry(0).id).applied, false);
  assert.equal(claim(profile, 'spitter').reason, 'unknown-investigation');
  assert.equal(collect(profile, 'invented').reason, 'unknown-clue');
});

test('a claim flag is never an acquisition and cannot be moved to a profile without the model or native proofs', () => {
  const prepared = gather(fixture(0), entry(0));
  prepared.investigationsV235.claimed = [entry(0).id];
  const normalized = reload(prepared);
  assert.equal(normalized.unlocked.includes('spitter'), false); assert.deepEqual(normalized.investigationsV235.claimed, []);
  assert.equal(claim(normalized, entry(0).id).applied, true);
  const foreign = initial(); foreign.investigationsV235 = copy(prepared.investigationsV235);
  assert.equal(claim(foreign, entry(0).id).applied, false); assert.equal(foreign.unlocked.includes('spitter'), false);
});

test('a current native pending ticket blocks both collectible writes and the final grant', () => {
  const prepared = gather(fixture(0), entry(0));
  const started = beginXenoTrialsV96(prepared, { playerId: 'warrior', opponentId: 'runner' }); assert.equal(started.applied, true);
  const before = copy(started.state);
  assert.equal(claim(started.state, entry(0).id).reason, 'evaluation-in-progress');
  assert.equal(collect(started.state, entry(0).clues[0].id).reason, 'evaluation-in-progress');
  assert.equal(view(started.state).selected.canClaim, false);
  assert.ok(view(started.state).entries.every(item => item.clues.every(clue => !clue.canCollect)));
  assert.deepEqual(started.state, before);
});

test('buying first preserves paid ownership and closes the enquiry without a second grant or deduction', () => {
  const profile = fixture(0); profile.credits = 1000;
  const cost = getXenoTrialsUnlockCostV96('spitter'), purchase = unlockXenoTrialsFighterV96(profile, 'spitter');
  assert.equal(purchase.applied, true); assert.equal(purchase.state.credits, 1000 - cost);
  const before = snapshotEconomy(purchase.state), result = claim(gather(purchase.state, entry(0)), entry(0).id);
  assert.equal(result.applied, true); assert.equal(result.receipt.unlockId, null); assert.equal(result.receipt.alreadyOwned, true);
  assert.equal(result.state.unlocked.filter(id => id === 'spitter').length, 1);
  assert.deepEqual(snapshotEconomy(result.state), before);
  assert.equal(claim(reload(result.state), entry(0).id).reason, 'already-claimed');
});

test('a final campaign or route chapter alone cannot stand in for its contiguous full prefix', () => {
  const profile = fixture(2, 1); profile.modesV119.campaignCleared = [campaign[2].id];
  const first = collect(profile, entry(2).clues[0].id); assert.equal(first.applied, true);
  assert.equal(collect(first.state, entry(2).clues[1].id).reason, 'native-proof-required');
  const panther = fixture(3, 1);
  panther.modesV119.characterRoutesClearedV234['runner-alien3'] = [routes.find(route => route.id === 'runner-alien3').chapters[3].id];
  const mobility = collect(panther, entry(3).clues[0].id); assert.equal(mobility.applied, true);
  assert.equal(collect(mobility.state, entry(3).clues[1].id).reason, 'native-proof-required');
});

test('the terminal shows ordered native proof links, OR groups and only collected clue text', () => {
  const profile = fixture(0), one = collect(profile, entry(0).clues[0].id).state;
  const html = render(one, entry(0).id);
  assert.match(html, /data-condition="any"/); assert.match(html, /Une preuve au choix/);
  assert.match(html, /data-xt-investigation-evidence="practice::guard"/);
  assert.match(html, /data-xt-investigation-evidence="practice::anti-air"/);
  assert.match(html, /aria-live="polite"/); assert.match(html, /aria-pressed="true"/);
  assert.ok(html.includes(entry(0).clues[0].text)); assert.ok(!html.includes(entry(0).clues[1].text));
  assert.match(html, /IDENTITÉ SOUS SCELLÉS/); assert.match(html, /data-xt-investigation-claim="xinv235-acid-spectrum" disabled/);
  const ready = gather(profile, entry(0)), readyHtml = render(ready);
  assert.match(readyHtml, /<h4>Spitter<\/h4>/); assert.match(readyHtml, /Aliens: Colonial Marines/);
  assert.doesNotMatch(readyHtml, /data-xt-investigation-claim="xinv235-acid-spectrum" disabled/);
  assert.match(render(fixture(1), entry(1).id), /data-xt-investigation-evidence="advanced::heavy-assist"/);
});

test('rendering and pure state helpers do not mutate inputs or interpolate caller markup', () => {
  const profile = fixture(0), stored = { schema: 235, clues: [], claimed: [] };
  const before = JSON.stringify({ profile, stored });
  collectXenoTrialsInvestigationClueStateV235(stored, entry(0).clues[0].id, profile);
  claimXenoTrialsInvestigationStateV235(stored, entry(0).id, profile);
  const html = render(profile, '<img src=x onerror=alert(1)>');
  assert.doesNotMatch(html, /<img|onerror=|<script|onclick=/);
  assert.equal(JSON.stringify({ profile, stored }), before);
  assert.equal(view(null).total, 4); assert.equal(view(undefined).claimed, 0);
});
