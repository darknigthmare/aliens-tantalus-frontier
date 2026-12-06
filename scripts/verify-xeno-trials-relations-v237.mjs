import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_RELATIONS_V237, getXenoTrialsRelationV237,
  getXenoTrialsRelationViewV237 } from '../src/xeno-trials-relations-v237.js';
import { renderXenoTrialsRelationV237 } from '../src/xeno-trials-relations-ui-v237.js';
import { XENO_TRIALS_FIGHTERS_V96 } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { hashXenoTrialsReplayStateV232 } from '../src/xeno-trials-replay-v232.js';

const copy = value => JSON.parse(JSON.stringify(value));
const config = (playerId = 'warrior', opponentId = 'queen', extra = {}) => ({
  playerId, opponentId, stageId: 'containment-deck', seed: 237,
  introSeconds: 0, roundsToWin: 1, roundSeconds: 15, holdRoundTransition: false, ...extra,
});
function nativeMirror(winner) {
  // Declared fixture: two human logical streams; the passive side is neutral.
  // Native configuration, HP, gauge, timing, positions and result are untouched.
  const match = createXenoTrialsMatchV96(config('arachnoid', 'arachnoid', {
    playerVariant: 'grey', opponentVariant: 'purple',
  }));
  for (let i = 0; i < 10000 && match.phase !== 'match-over'; i++) {
    const attacker = match.fighters[winner === 'player' ? 0 : 1];
    const strike = { [winner === 'player' ? 'right' : 'left']: true,
      heavy: !attacker.attack && attacker.stun === 0 && attacker.stamina >= 30 };
    stepXenoTrialsMatchV96(match, 1 / 120, winner === 'player' ? strike : {}, winner === 'opponent' ? strike : {});
  }
  assert.equal(match.phase, 'match-over'); assert.equal(match.result.winner, winner);
  return match;
}

test('catalogue admits eighteen authored ordered combinations and exact current profile identities', () => {
  assert.equal(XENO_TRIALS_RELATIONS_V237.length, 18);
  assert.equal(new Set(XENO_TRIALS_RELATIONS_V237.map(row => row.id)).size, 18);
  assert.equal(XENO_TRIALS_RELATIONS_V237.filter(row => row.playerId !== row.opponentId).length, 16);
  assert.equal(XENO_TRIALS_RELATIONS_V237.filter(row => row.playerId === row.opponentId).length, 2);
  const roster = new Map(XENO_TRIALS_FIGHTERS_V96.map(fighter => [fighter.id, fighter]));
  for (const row of XENO_TRIALS_RELATIONS_V237) {
    assert.equal(row.playerProfileId, roster.get(row.playerId).profileId);
    assert.equal(row.opponentProfileId, roster.get(row.opponentId).profileId);
    assert.equal(row.canonExact, false); assert.equal(row.characterDialogue, false);
    assert.equal(row.mutualKnowledge, 'none-inferred'); assert.equal(row.canonStatus, 'original-tantalus-simulation');
    assert.ok(row.sourceUrls.length); assert.ok(row.sourceUrls.every(url => /^https:\/\//.test(url)));
  }
});

test('every phase has distinct short authored French and English supervision rather than a universal fallback', () => {
  for (const phase of ['intro', 'victory', 'defeat', 'draw']) {
    assert.equal(new Set(XENO_TRIALS_RELATIONS_V237.map(row => row.text[phase].fr)).size, 18);
    assert.equal(new Set(XENO_TRIALS_RELATIONS_V237.map(row => row.text[phase].en)).size, 18);
    for (const row of XENO_TRIALS_RELATIONS_V237) {
      assert.notEqual(row.text[phase].fr, row.text[phase].en);
      for (const line of Object.values(row.text[phase])) {
        assert.ok(line.length > 30 && line.length <= 250); assert.doesNotMatch(line, /<|>|1:1|canonique|callback|snapshot|shader|runtime/i);
      }
    }
  }
});

test('ordered role reversal selects its own authored perspective and keeps the two source identities', () => {
  const first = getXenoTrialsRelationViewV237(config('warrior', 'queen'));
  const reversed = getXenoTrialsRelationViewV237(config('queen', 'warrior'));
  assert.equal(first.id, 'xrel237-warrior-queen'); assert.equal(reversed.id, 'xrel237-queen-warrior');
  assert.notEqual(first.text, reversed.text); assert.equal(first.player.id, reversed.opponent.id);
  assert.equal(first.player.profileId, 'castes-film_warrior_aliens_1986');
  assert.equal(reversed.player.profileId, 'castes-film_queen_aliens_1986');
});

test('same names from other editions never inherit a directed relation', () => {
  const admitted = getXenoTrialsRelationV237('predalien', 'mire-v210-predalien-avpr');
  assert.equal(admitted.playerProfileId, 'castes-game_predalien_avp2_primal_hunt');
  assert.equal(admitted.opponentProfileId, 'design-v210-predalien-avpr');
  assert.equal(getXenoTrialsRelationV237('mire-v210-predalien-avpr', 'mire-v210-predalien-avpr'), null);
  assert.equal(getXenoTrialsRelationV237('mire-v209-praetorian', 'mire-v210-praetorian-afe'), null);
  assert.equal(getXenoTrialsRelationV237('mire-v210-praetorian-afe2', 'mire-v210-praetorian-avp'), null);
  assert.equal(getXenoTrialsRelationV237('drive-v123-creature-aliens-queen-mobile', 'warrior'), null);
});

test('the two palette mirrors are distinct ordered scenes and preserve explicit variants', () => {
  const grey = getXenoTrialsRelationViewV237(config('arachnoid', 'arachnoid', { playerVariant: 'grey', opponentVariant: 'purple' }));
  const purple = getXenoTrialsRelationViewV237(config('arachnoid', 'arachnoid', { playerVariant: 'purple', opponentVariant: 'grey' }));
  assert.equal(grey.id, 'xrel237-arachnoid-grey-purple'); assert.equal(purple.id, 'xrel237-arachnoid-purple-grey');
  assert.notEqual(grey.text, purple.text); assert.deepEqual([grey.player.variant, grey.opponent.variant], ['grey', 'purple']);
  assert.equal(getXenoTrialsRelationV237('arachnoid', 'arachnoid', 'grey', 'grey'), null);
  assert.equal(getXenoTrialsRelationV237('arachnoid', 'arachnoid', 'purple', 'purple'), null);
});

test('validated palettes use a pair identity scene while invented or missing palettes fail closed', () => {
  for (const palette of ['grey', 'purple']) {
    const view = getXenoTrialsRelationViewV237(config('arachnoid', 'razor-claws', { playerVariant: palette }));
    assert.equal(view.id, 'xrel237-arachnoid-razor'); assert.equal(view.player.variant, palette);
  }
  for (const palette of [undefined, null, 'red', 'Grey', false, 0])
    assert.equal(getXenoTrialsRelationViewV237(config('arachnoid', 'razor-claws', { playerVariant: palette })), null);
  assert.equal(getXenoTrialsRelationViewV237(config('warrior', 'queen', { playerVariant: 'purple' })), null);
});

test('unknown pairs and unknown IDs stay absent instead of borrowing a caste or the roster getter fallback', () => {
  for (const [player, opponent] of [['runner', 'queen'], ['warrior', 'runner'], ['not-a-fighter', 'queen'],
    ['warrior', 'not-a-fighter'], ['constructor', 'queen'], ['', 'queen']])
    assert.equal(getXenoTrialsRelationViewV237(config(player, opponent)), null);
});

test('team, horde, operation, practice, replay and takeover contexts suppress relational callouts', () => {
  const flags = [{ hordeV180: {} }, { operationV188: {} }, { coopV234: {} }, { tagV232: {} },
    { practiceV207: {} }, { practiceV208: {} }, { replayV232: {} }, { replayTakeoverV237: {} }, { takeoverV237: {} },
    { advancedTrainingV234: {} }, { exhibitionV232: { mode: 'tag' } }, { exhibitionV232: { mode: 'invented' } },
    { activityV119: { branch: 'horde' } }, { activityV119: { branch: 'operations' } }, { activityV119: { branch: 'practice' } }];
  for (const flag of flags) {
    assert.equal(getXenoTrialsRelationViewV237({ ...config(), ...flag }), null);
    const match = createXenoTrialsMatchV96(config()); assert.equal(getXenoTrialsRelationViewV237({ ...match, ...flag }), null);
    assert.equal(getXenoTrialsRelationViewV237({ ...match, config: { ...match.config, ...flag } }), null);
  }
});

test('an ordinary duel exhibition or a character-route ticket may use the admitted pair without a rule mutation', () => {
  const plain = config();
  for (const extra of [{ exhibitionV232: { mode: 'duel', controls: 'local' } }, { activityV119: { branch: 'character-routes', id: 'authored-route' } }]) {
    const source = { ...plain, ...extra }, before = copy(source), view = getXenoTrialsRelationViewV237(source);
    assert.equal(view.id, 'xrel237-warrior-queen'); assert.deepEqual(source, before);
  }
});

test('native intro observation and HTML rendering leave every match field and progression fixture unchanged', () => {
  const match = createXenoTrialsMatchV96(config('arachnoid', 'razor-claws', { playerVariant: 'purple' }));
  const profile = { credits: 150, xp: 0, ledger: [], serial: 0, pending: null }, previousProfile = copy(profile);
  stepXenoTrialsMatchV96(match, 1 / 120, { right: true }, {});
  const before = hashXenoTrialsReplayStateV232(match);
  const view = getXenoTrialsRelationViewV237(match); const html = renderXenoTrialsRelationV237(view);
  assert.match(html, /data-xt-relation="xrel237-arachnoid-razor"/);
  assert.equal(hashXenoTrialsReplayStateV232(match), before); assert.deepEqual(profile, previousProfile);
  view.player.variant = 'grey'; view.sourceUrls.push('modified');
  assert.equal(getXenoTrialsRelationViewV237(match).player.variant, 'purple');
  assert.equal(getXenoTrialsRelationViewV237(match).sourceUrls.includes('modified'), false);
});

test('French and English choose the authored language while title, supervision and original notice remain coherent', () => {
  const fr = getXenoTrialsRelationViewV237(config('mire-v209-bigchap', 'import-joe-classic'));
  const en = getXenoTrialsRelationViewV237(config('mire-v209-bigchap', 'import-joe-classic'), { language: 'en' });
  assert.equal(fr.language, 'fr'); assert.equal(en.language, 'en'); assert.notEqual(fr.text, en.text);
  assert.match(fr.speaker, /Supervision/); assert.match(en.speaker, /Supervision/);
  assert.equal(fr.notice, 'Comparaison originale MIRE.'); assert.equal(en.notice, 'Original MIRE comparison.');
  assert.equal(getXenoTrialsRelationViewV237(config(), { language: '<script>' }).language, 'fr');
});

test('a selected config cannot claim a victory, defeat, draw or arbitrary presentation phase', () => {
  for (const phase of ['victory', 'defeat', 'draw', 'rematch', '<script>'])
    assert.equal(getXenoTrialsRelationViewV237(config(), { phase }), null);
  assert.equal(renderXenoTrialsRelationV237(null), '');
});

test('a real native player victory selects the exact ordered palette victory and keeps result/state unchanged', () => {
  const match = nativeMirror('player'), before = hashXenoTrialsReplayStateV232(match), result = copy(match.result);
  const view = getXenoTrialsRelationViewV237(match, { phase: 'victory' });
  assert.equal(view.id, 'xrel237-arachnoid-grey-purple'); assert.match(view.text, /^Grey remporte/);
  assert.equal(getXenoTrialsRelationViewV237(match, { phase: 'defeat' }), null);
  assert.equal(getXenoTrialsRelationViewV237(match), null);
  assert.deepEqual(match.result, result); assert.equal(hashXenoTrialsReplayStateV232(match), before);
});

test('a real native opponent victory selects defeat from the player perspective and does not invert identities', () => {
  const match = nativeMirror('opponent'), view = getXenoTrialsRelationViewV237(match, { phase: 'defeat', language: 'en' });
  assert.equal(view.id, 'xrel237-arachnoid-grey-purple'); assert.equal(view.player.variant, 'grey'); assert.equal(view.opponent.variant, 'purple');
  assert.match(view.text, /^Purple takes/); assert.equal(getXenoTrialsRelationViewV237(match, { phase: 'victory' }), null);
});

test('a native three-round neutral draw gets the authored draw line without victory or defeat claims', () => {
  const match = createXenoTrialsMatchV96(config('arachnoid', 'arachnoid', { playerVariant: 'purple', opponentVariant: 'grey' }));
  // Declared neutral two-human inputs; the native clock and round transition
  // produce the draw. No outcome or timeRemaining fixture is written.
  for (let i = 0; i < 10000 && match.phase !== 'match-over'; i++) stepXenoTrialsMatchV96(match, 1 / 120, {}, {});
  assert.equal(match.phase, 'match-over'); assert.equal(match.result.winner, 'draw');
  const view = getXenoTrialsRelationViewV237(match, { phase: 'draw' });
  assert.equal(view.id, 'xrel237-arachnoid-purple-grey'); assert.match(view.text, /sans avantage/);
  assert.equal(getXenoTrialsRelationViewV237(match, { phase: 'victory' }), null);
});

test('stale verdict, wrong side, changed variant and mismatched actor containers cannot borrow a reaction', () => {
  const match = nativeMirror('player');
  for (const mutate of [m => { m.result.matchId = 'another-match'; }, m => { m.result.durationTicks--; },
    m => { m.result.playerId = 'warrior'; }, m => { m.result.playerVariant = 'purple'; },
    m => { m.result.version = 232; }, m => { m.result.completed = false; },
    m => { m.fighters[0].id = 'warrior'; }, m => { m.fighters[0].variant = 'purple'; },
    m => { m.fighters.push(copy(m.fighters[0])); }, m => { m.phase = 'active'; }]) {
    const corrupted = copy(match); mutate(corrupted);
    assert.equal(getXenoTrialsRelationViewV237(corrupted, { phase: 'victory' }), null);
  }
});

test('the pure renderer escapes every supplied content field and accepts no executable source fragments', () => {
  const view = getXenoTrialsRelationViewV237(config());
  for (const key of ['id', 'title', 'speaker', 'text', 'notice']) view[key] = '\"><img src=x onerror="alert(1)"><script>bad()</script>&';
  const html = renderXenoTrialsRelationV237(view);
  assert.doesNotMatch(html, /<img|<script|data-xt-relation="">/);
  assert.match(html, /&lt;script&gt;/); assert.match(html, /&quot;/); assert.match(html, /&amp;/);
  assert.equal(renderXenoTrialsRelationV237({ ...view, phase: '<script>' }), '');
  assert.equal(renderXenoTrialsRelationV237({ ...view, characterDialogue: true }), '');
});

test('deeply frozen authored entries cannot be replaced by a consumer', () => {
  const row = XENO_TRIALS_RELATIONS_V237[0];
  assert.throws(() => { row.text.intro.fr = 'changed'; }, TypeError);
  assert.throws(() => { row.sourceUrls.push('changed'); }, TypeError);
  assert.throws(() => { XENO_TRIALS_RELATIONS_V237.push(row); }, TypeError);
});
