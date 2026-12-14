import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsTournamentSessionV233 as create, advanceXenoTrialsTournamentV260 as advance,
  beginXenoTrialsTournamentBoutV233 as begin, settleXenoTrialsTournamentBoutV233 as settle,
  getXenoTrialsTournamentBracketV233 as bracket, normalizeXenoTrialsTournamentSessionV233 as normalize,
  getXenoTrialsTournamentReplayV262 as review, renderXenoTrialsTournamentV233 as render
} from '../src/xeno-trials-tournament-v233.js';
import { createXenoTrialsMatchV96 as match, stepXenoTrialsMatchV96 as step,
  nextXenoTrialsRoundV96 as nextRound, XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as beginCareer,
  settleXenoTrialsV96 as settleCareer } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as play,
  normalizeXenoTrialsReplayV232 as normalizeReplay, hashXenoTrialsReplayStateV232 as digest,
  XENO_TRIALS_REPLAY_RATES_V262 as rates } from '../src/xeno-trials-replay-v232.js';

const owner = { ownerId: 'campaign:review-262', yieldFrame() {} };
const human = ['qf-1', 'sf-1', 'final'], cpu = ['qf-2', 'qf-3', 'qf-4', 'sf-2'];
const selection = {
  nativeBracket: true, playerId: 'warrior', playerVariant: null, seed: 260, difficulty: 'easy',
  stageIds: ['containment-deck', 'reactor-ring', 'hive-vault'], roundsToWin: 1, roundSeconds: 30, record: true,
  opponents: ['runner', 'prowler', 'mantis', 'albino-runner', 'afe2-huntsman', 'panther', 'user-antilope']
    .map(id => ({ id, variant: null }))
};
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}
const profile = freeze(beginCareer(fresh(), { playerId: 'warrior', opponentId: 'runner' }).state);

// Play and record all three victories with the V260 starter strategy. Capture
// one real incomplete recording as well, without modifying a finished tape.
async function campaignTournament() {
  const opening = create(selection, profile, owner), replays = [];
  let session = opening, partial;
  for (const id of human) {
    session = await advance(session, profile, owner);
    const launch = begin(session, profile, owner);
    assert.ok(launch.config.matchId.includes('-' + id + '-'));
    const m = match(launch.config), recorder = record(m);
    for (let i = 0; i < 18000 && !m.result; i++) {
      if (m.phase === 'round-over' && m.phaseTime <= 0) {
        assert.ok(nextRound(m));
        assert.ok(recorder.recordRoundTransition(m));
      }
      const [player, target] = m.fighters, distance = gap(player, target);
      const input = m.phase !== 'active' ? {} : {
        left: distance > 0 && player.x > target.x, right: distance > 0 && player.x < target.x,
        light: distance <= 56 && player.stamina > 20 && i % 3 === 0
      };
      assert.ok(recorder.beforeStep(m, STEP, input, null));
      step(m, STEP, input, null);
      assert.ok(recorder.afterStep(m));
      if (!partial && i === 60) partial = recorder.capture(m);
    }
    assert.equal(m.result?.winner, 'player');
    const tape = recorder.finish(m);
    assert.ok(tape?.complete);
    replays.push(tape);
    const result = settle(launch.session, launch.signResult(m.result), profile, owner);
    assert.ok(result.applied, result.reason);
    session = result.session;
  }
  assert.equal(session.status, 'won');
  assert.equal(normalizeReplay(partial)?.complete, false);
  return freeze({ opening, session: JSON.parse(JSON.stringify(session)), replays, partial });
}
let fixture;
const tournament = () => fixture ??= campaignTournament();

test('The three original operator tapes and four reconstructed CPU tapes reproduce every archived verdict', async () => {
  const { session, replays } = await tournament();
  const before = digest({ session, profile, replays });
  const nodes = bracket(session, profile, owner);
  assert.deepEqual(nodes.filter(n => n.kind === 'played').map(n => n.id), human);
  assert.deepEqual(nodes.filter(n => n.kind === 'cpu').map(n => n.id), cpu);
  const seen = new Set();
  for (const node of nodes) {
    const isCpu = node.kind === 'cpu';
    const tape = await review(session, node.id, profile, { ...owner, replays: isCpu ? [] : replays });
    assert.ok(tape?.complete, node.id);
    assert.equal(tape.config.matchId, node.result.matchId);
    assert.equal(tape.config.exhibitionV232.controls, isCpu ? 'local' : 'cpu');
    assert.equal(seen.has(tape.id), false);
    seen.add(tape.id);
    const runs = tape.runs.filter(run => typeof run[0] === 'number');
    if (isCpu) {
      assert.ok(runs.every(row => Number.isInteger(row[3])));
      for (const side of [2, 3]) assert.ok(runs.some(row => row[side] > 0));
    } else {
      assert.ok(runs.every(row => row[3] === null));
      assert.deepEqual(tape, replays[human.indexOf(node.id)]);
    }
    const reader = play(tape);
    assert.ok(reader.getView().paused && reader.getView().readOnly);
    assert.ok(reader.step(tape.operations));
    assert.ok(reader.getView().verified);
    assert.equal(reader.getDigest(), tape.finalHash);
    const verdict = reader.getVerdict();
    assert.deepEqual(verdict, { ...node.result, version: 232, replayV232: true, rewardEligible: false,
      exhibitionV232: { ...node.result.exhibitionV232, controls: isCpu ? 'local' : 'cpu' } });
    assert.equal(settleCareer(profile, verdict).applied, false);
    if (node.id === 'qf-2') assert.deepEqual(await review(session, node.id, profile, owner), tape);
  }
  assert.equal(seen.size, 7);
  assert.equal(digest({ session, profile, replays }), before);
});

test('Review requires a native resolved pairing, its owner and the exact recorded attempt', async () => {
  const { opening, session, replays, partial } = await tournament();
  const options = { ...owner, replays, yieldFrame: () => assert.fail('Unexpected simulation') };
  const legacy = create({ ...selection, nativeBracket: false }, profile, owner);
  assert.equal(legacy.version, 233);
  for (const id of ['qf-1', 'qf-2']) {
    assert.equal(await review(opening, id, profile, options), null);
    assert.equal(await review(legacy, id, profile, options), null);
    assert.equal(await review(session, id, profile, { ...options, ownerId: 'standalone:review-262' }), null);
    assert.equal(await review(session, id, { unlocked: [] }, options), null);
  }
  assert.equal(await review(session, 'unknown', profile, options), null);
  assert.equal(await review({ ...session, record: false }, 'qf-1', profile, options), null);
  const first = replays[0];
  for (const list of [null, {}, [], [partial], replays.slice(1), [{ ...first, sourceHash: '0'.repeat(64) }],
    [{ ...first, finalHash: '0'.repeat(64) }], [{ ...first, version: 231 }]]) {
    assert.equal(await review(session, 'qf-1', profile, { ...options, replays: list }), null);
  }
});

test('Changed statistics or an altered input checkpoint fail even with a recomputed archive hash', async () => {
  const { session, replays } = await tournament();
  for (const kind of ['results', 'cpuResults']) {
    const edited = structuredClone(session), report = edited[kind][0];
    report.result.opponentStats.blocks++;
    report.resultHash = digest(report.result);
    assert.ok(normalize(edited, profile, owner));
    assert.equal(await review(edited, report.nodeId, profile, { ...owner, replays }), null);
  }
  const tape = structuredClone(replays[0]);
  assert.ok(tape.checks.length > 1);
  tape.checks[0][1] = 'f'.repeat(64);
  tape.id = 'xtr232-' + digest([tape.sourceHash, tape.config, tape.runs, tape.checks, tape.finalHash]).slice(0, 24);
  assert.ok(normalizeReplay(tape));
  assert.equal(await review(session, 'qf-1', profile, { ...owner, replays: [tape] }), null);
  const reader = play(tape);
  assert.equal(reader.step(tape.operations), false);
  assert.equal(reader.getView().issue, 'state-divergence');
  assert.equal(reader.setRate(2), false);
});

test('Replay controls preserve native operation order, hashes and timing at all five rates', async () => {
  const { replays } = await tournament(), tape = replays[0], reader = play(tape);
  assert.deepEqual(rates, [.25, .5, 1, 2, 4]);
  assert.ok(Object.isFrozen(rates));
  assert.equal(reader.getRate(), 1);
  const initial = reader.getDigest();
  for (const rate of rates) {
    assert.ok(reader.setRate(rate));
    assert.equal(reader.getRate(), rate);
    for (const wrong of [NaN, Infinity, -1, 0, '1', null, .125, 1.5, 8]) {
      assert.equal(reader.setRate(wrong), false);
      assert.equal(reader.getRate(), rate);
    }
    assert.equal(reader.getDigest(), initial);
    assert.equal(reader.advanceTime(.25), false);
    assert.equal(reader.getView().position, 0);
    assert.ok(reader.play());
    for (const dt of [-1, NaN, Infinity]) assert.equal(reader.advanceTime(dt), false);
    assert.ok(reader.advanceTime(0));
    assert.equal(reader.getView().position, 0);
    assert.ok(reader.advanceTime(STEP / rate / 2));
    assert.equal(reader.getView().position, 0);
    assert.ok(reader.advanceTime(STEP / rate / 2));
    assert.equal(reader.getView().position, 1);
    assert.ok(reader.advanceTime(12 * STEP));
    assert.equal(reader.getView().position, 1 + 12 * rate);
    assert.ok(reader.pause());
    assert.equal(reader.advanceTime(.2), false);
    assert.ok(reader.step());
    assert.ok(reader.getView().paused);
    assert.equal(reader.getView().position, 2 + 12 * rate);
    assert.ok(reader.restart());
    assert.equal(reader.getRate(), rate);
    assert.ok(reader.play());
    // A long browser stall is capped to one quarter second before scaling.
    assert.ok(reader.advanceTime(3));
    assert.equal(reader.getView().position, Math.floor(.25 * rate / STEP));
    const maxFrames = Math.ceil(tape.durationSeconds / (.25 * rate)) + 1;
    for (let frame = 0; frame < maxFrames && !reader.getView().ended; frame++) {
      assert.ok(reader.advanceTime(.25));
    }
    assert.ok(reader.getView().ended && reader.getView().verified && reader.getView().paused);
    assert.equal(reader.getView().position, tape.operations);
    assert.equal(reader.getDigest(), tape.finalHash);
    assert.equal(reader.play(), false);
    assert.ok(reader.restart());
    assert.ok(reader.getView().paused);
    assert.equal(reader.getVerdict(), null);
    assert.equal(reader.getDigest(), initial);
  }
  assert.equal(play(tape).getRate(), 1);
  assert.ok(reader.play());
  assert.ok(reader.setRate(.5));
  assert.ok(reader.advanceTime(STEP));
  assert.ok(reader.setRate(2));
  assert.ok(reader.advanceTime(STEP / 4));
  assert.equal(reader.getView().position, 1);
  assert.ok(reader.seek(tape.operations));
  assert.equal(reader.getDigest(), tape.finalHash);
  assert.equal(reader.getRate(), 2);
});

test('A three-round CPU double KO replays its transitions and leaves the qualification tie-break alone', async () => {
  const opponents = [...selection.opponents];
  opponents.splice(1, 2, { id: 'synth-detonator', variant: null }, { id: 'import-game-afe2-exploder', variant: null });
  const session = create({ ...selection, opponents, difficulty: 'hard', seed: 234, roundSeconds: 15, record: false }, profile, owner);
  const resolved = freeze(await advance(session, profile, owner));
  const tie = bracket(resolved, profile, owner)[1];
  assert.ok(tie.winner);
  const tape = await review(resolved, tie.id, profile, owner);
  assert.equal(tape.runs.filter(run => run[0] === 'round').length, 2);
  const reader = play(tape);
  assert.ok(reader.setRate(4) && reader.play());
  for (let frame = 0; frame <= Math.ceil(tape.durationSeconds) && !reader.getView().ended; frame++) {
    assert.ok(reader.advanceTime(.25));
  }
  assert.ok(reader.getView().verified);
  const result = reader.getVerdict();
  assert.equal(result.reason, 'double-ko');
  assert.equal(result.rounds, 3);
  assert.equal(result.winner, 'draw');
  assert.deepEqual(result.wins, { player: 0, opponent: 0 });
  assert.deepEqual(bracket(resolved, profile, owner)[1], tie);
});

test('Only available tapes and completed CPU matches have review controls in either language', async () => {
  const { session, replays, opening } = await tournament();
  const recorded = new Set(replays.map(tape => tape.config.matchId));
  const buttons = html => Array.from(html.matchAll(/data-xt-tournament-watch="([^"]+)"/g), match => match[1]);
  for (const language of ['fr', 'en']) {
    const options = { ...owner, language, recorded };
    const html = render(session, profile, options);
    assert.deepEqual(buttons(html), bracket(session, profile, owner).map(node => node.id));
    assert.match(html, /data-xt-review-cancel/);
    assert.match(html, /role="status" aria-live="polite"/);
    assert.match(html, language === 'fr' ? /Revoir le duel/ : /Watch match/);
    assert.deepEqual(buttons(render(opening, profile, options)), []);
    const expired = render(session, profile, { ...options, recorded: new Set() });
    assert.deepEqual(buttons(expired), cpu);
    assert.match(expired, language === 'fr' ? /Archive indisponible/ : /Replay unavailable/);
    const disabled = render({ ...session, record: false }, profile, options);
    assert.deepEqual(buttons(disabled), cpu);
    assert.match(disabled, language === 'fr' ? /Duel non enregistré/ : /Match not recorded/);
    const queued = { ...session, attempt: 1, status: 'active', results: session.results.slice(0, 1),
      cpuResults: session.cpuResults.slice(0, 3) };
    const waiting = render(queued, profile, options);
    assert.equal(waiting.match(/data-xt-tournament-watch="[^"]+"\s+disabled/g)?.length, 4);
  }
});

test('Cancelling a pending frame releases CPU reconstruction and operator verification', async () => {
  const { session, replays } = await tournament();
  const before = digest({ session, profile, replays });
  for (const id of ['qf-2', 'qf-1']) {
    const cancel = new AbortController();
    let yields = 0;
    const options = { ...owner, replays, signal: cancel.signal, yieldFrame() {
      yields++;
      queueMicrotask(() => cancel.abort());
      return new Promise(() => {});
    } };
    let timer;
    try {
      const stalled = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Unreleased scheduler for ' + id)), 1000);
      });
      await assert.rejects(Promise.race([review(session, id, profile, options), stalled]), { name: 'AbortError' });
    } finally { clearTimeout(timer); }
    await assert.rejects(review(session, id, profile, options), { name: 'AbortError' });
    assert.equal(yields, 1);
    assert.ok((await review(session, id, profile, { ...owner, replays }))?.complete);
  }
  assert.equal(digest({ session, profile, replays }), before);
});

test('A caller changing the archive during a yield cannot replace the verified recording', async () => {
  const { session, replays } = await tournament();
  const local = structuredClone(replays[0]);
  let yields = 0;
  const tape = await review(session, 'qf-1', profile, { ...owner, replays: [local], yieldFrame() {
    yields++;
    local.runs[0][2] = -1;
  } });
  assert.ok(yields > 0);
  assert.notEqual(tape, local);
  assert.deepEqual(tape, replays[0]);
});
