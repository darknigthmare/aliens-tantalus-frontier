import { XENO_TRIALS_FIGHTERS_V96 as FIGHTERS, XENO_TRIALS_STAGES_V96 as STAGES } from './xeno-trials-data-v96.js';
import { hashXenoTrialsReplayStateV232 as digest, createXenoTrialsReplayPlayerV232, normalizeXenoTrialsReplayV232 } from './xeno-trials-replay-v232.js';
import { getXenoTrialsHudNameV253 } from './xeno-trials-hud-names-v253.js';
import { simulateXenoTrialsTournamentCpuV260, captureXenoTrialsTournamentCpuV262, suspendXenoTrialsTournamentV262 } from './xeno-trials-tournament-cpu-v260.js';
import { getXenoTrialsSimulationPowerV227 } from './xeno-trials-power-v227.js';

/** Local MIRE bracket. This archive owns neither a campaign ticket nor rewards.
 * Persisted hashes detect accidental changes; they do not establish honest play
 * against an external attacker. Live receipts are sealed in this module only.
 */
export const XENO_TRIALS_TOURNAMENT_STORAGE_KEY_V233 = 'atf:xeno-trials:tournaments:v233';
export const XENO_TRIALS_TOURNAMENT_LIMITS_V233 = Object.freeze({ sessions: 4, bytes: 131072, sessionBytes: 24576, attempts: 1024, ticks: 1800 * 120 });
const LIMITS = XENO_TRIALS_TOURNAMENT_LIMITS_V233;
const SESSION_KEYS = ['version', 'id', 'ownerId', 'seed', 'difficulty', 'stageIds', 'roundsToWin', 'roundSeconds', 'record', 'entries', 'results', 'attempt', 'status'];
const RESULT_KEYS = ['version', 'completed', 'matchId', 'seed', 'winner', 'reason', 'rounds', 'wins', 'playerId', 'opponentId', 'playerVariant', 'opponentVariant', 'factionId', 'stageId', 'difficulty', 'rulesV119', 'playerStats', 'opponentStats', 'durationTicks', 'exhibitionV232'];
const STAT_KEYS = ['hits', 'damage', 'blocks', 'specials', 'supersV148', 'acidTicksV152', 'grapplesV153', 'grappleTicksV153', 'grappleEscapesV153'];
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const keys = (value, names) => record(value) && Object.keys(value).length === names.length && names.every(name => Object.hasOwn(value, name));
const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const copy = value => JSON.parse(JSON.stringify(value));
const same = (a, b) => digest(a) === digest(b);
const bytes = value => new TextEncoder().encode(value).byteLength;
const ownerValid = ownerId => typeof ownerId === 'string' && /^[a-zA-Z0-9_.:@-]{1,160}$/.test(ownerId);
const owned = (profile, id) => Array.isArray(profile?.unlocked) && profile.unlocked.includes(id);
const idValid = id => typeof id === 'string' && /^xtt(?:233|260)-[a-f0-9]{24}$/.test(id);
const validIdentity = value => {
  if (!keys(value, ['id', 'variant'])) return false;
  const fighter = FIGHTERS.find(entry => entry.id === value.id);
  return !!fighter && (fighter.variants.length ? fighter.variants.includes(value.variant) : value.variant === null);
};
const label = entry => {
  const fighter = FIGHTERS.find(f => f.id === entry?.id);
  return fighter ? `${fighter.label}${entry.variant ? ` · ${entry.variant}` : ''}` : 'À déterminer';
};
const html = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const seedFor = (seed, salt) => Number.parseInt(digest({ seed, salt }).slice(0, 8), 16) || 1;
const seals = new WeakMap(), consumed = new WeakSet();
const NODES = Object.freeze([
  { id: 'qf-1', round: 0, slots: [0, 1] }, { id: 'qf-2', round: 0, slots: [2, 3] },
  { id: 'qf-3', round: 0, slots: [4, 5] }, { id: 'qf-4', round: 0, slots: [6, 7] },
  { id: 'sf-1', round: 1, sources: ['qf-1', 'qf-2'] }, { id: 'sf-2', round: 1, sources: ['qf-3', 'qf-4'] },
  { id: 'final', round: 2, sources: ['sf-1', 'sf-2'] },
]);

export function getXenoTrialsTournamentCatalogV233(profile, { cpu = false } = {}) {
  return FIGHTERS.filter(fighter => cpu || owned(profile, fighter.id)).flatMap(fighter =>
    (fighter.variants.length ? fighter.variants : [null]).map(variant => ({ id: fighter.id, variant,
      value: `${fighter.id}::${variant ?? ''}`, label: label({ id: fighter.id, variant }) })));
}

function settingsValid(value) {
  return integer(value.seed, 1, 0xffffffff) && ['easy', 'normal', 'hard'].includes(value.difficulty)
    && Array.isArray(value.stageIds) && value.stageIds.length >= 1 && value.stageIds.length <= 3
    && new Set(value.stageIds).size === value.stageIds.length && value.stageIds.every(id => STAGES.some(stage => stage.id === id))
    && integer(value.roundsToWin, 1, 3) && integer(value.roundSeconds, 15, 180) && typeof value.record === 'boolean';
}
function generatedOpponents(selection) {
  const playerPower = getXenoTrialsSimulationPowerV227(selection.playerId);
  const poolSize = { easy: 12, normal: 24, hard: 36 }[selection.difficulty];
  // The existing roster rating bounds the draw, without changing any native
  // HP, attack, movement or CPU difficulty. A rating is no matchup guarantee.
  const pool = FIGHTERS.filter(fighter => fighter.id !== selection.playerId)
    .map(fighter => ({ fighter, distance: Math.abs(getXenoTrialsSimulationPowerV227(fighter.id) - playerPower) }))
    .sort((a, b) => a.distance - b.distance || a.fighter.id.localeCompare(b.fighter.id)).slice(0, poolSize);
  const ordered = pool.map(({ fighter }) => ({ fighter,
    order: digest({ seed: selection.seed, fighter: fighter.id }) })).sort((a, b) => a.order.localeCompare(b.order));
  return ordered.slice(0, 7).map(({ fighter }, index) => ({ id: fighter.id,
    variant: fighter.variants.length ? fighter.variants[seedFor(selection.seed, `variant-${index}`) % fighter.variants.length] : null }));
}

export function createXenoTrialsTournamentSessionV233(selection, profile, { ownerId } = {}) {
  try {
    if (!record(selection) || !ownerValid(ownerId) || !settingsValid(selection)) return null;
    const player = { id: selection.playerId, variant: selection.playerVariant };
    if (!validIdentity(player) || !owned(profile, player.id)) return null;
    const opponents = selection.opponents === undefined ? generatedOpponents(selection) : selection.opponents;
    if (!Array.isArray(opponents) || opponents.length !== 7 || !opponents.every(validIdentity)
      || new Set([player.id, ...opponents.map(entry => entry.id)]).size !== 8) return null;
    const nonce = new Uint32Array(3);
    if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(nonce);
    else for (let index = 0; index < nonce.length; index++) nonce[index] = Math.floor(Math.random() * 0x100000000);
    const version = selection.nativeBracket === true ? 260 : 233;
    const session = { version, ...(version === 260 ? { cpuResults: [] } : {}), id: `xtt${version}-${[...nonce].map(n => n.toString(16).padStart(8, '0')).join('')}`, ownerId,
      seed: selection.seed, difficulty: selection.difficulty, stageIds: [...selection.stageIds], roundsToWin: selection.roundsToWin,
      roundSeconds: selection.roundSeconds, record: selection.record, entries: [player, ...copy(opponents)], results: [], attempt: 0, status: 'active' };
    return normalizeXenoTrialsTournamentSessionV233(session, profile, { ownerId });
  } catch { return null; }
}

function bracket(session) {
  const nodes = [];
  for (const definition of NODES) {
    const entrants = definition.slots ? definition.slots.map(index => ({ ...session.entries[index], entryId: index === 0 ? 'player' : `cpu-${index}` }))
      : definition.sources.map(id => nodes.find(node => node.id === id)?.winner || null);
    const node = { id: definition.id, round: definition.round, entrants, kind: 'pending', winner: null, result: null };
    if (entrants.every(Boolean)) {
      const human = entrants.some(entry => entry.entryId === 'player');
      if (human) {
        const played = session.results.find(result => result.nodeId === node.id);
        if (played) { node.kind = 'played'; node.result = played.result; node.winner = entrants[played.result.winner === 'player' ? 0 : 1]; }
        else node.kind = 'ready';
      } else if (session.version === 260) {
        const played = session.cpuResults.find(row => row.nodeId === node.id);
        if (played) {
          node.kind = 'cpu';
          node.result = played.result;
          node.winner = entrants[cpuWinner(session, node)];
        } else if (session.status !== 'abandoned' && (definition.round <= session.results.length || derivedStatus(session) === 'lost')) {
          node.kind = 'cpu-pending';
        }
      } else {
        node.kind = 'simulation';
        node.winner = entrants[seedFor(session.seed, `${node.id}:${entrants.map(entry => entry.entryId).join(':')}`) % 2];
      }
    }
    nodes.push(node);
  }
  return nodes;
}
// On a native CPU draw keep the raw result. Only qualification uses this
// tie-break, so the score card never presents a fabricated round win.
function cpuWinner(session, node) {
  const { winner, playerStats: left, opponentStats: right } = node.result;
  if (winner !== 'draw') return winner === 'player' ? 0 : 1;
  for (const stat of ['damage', 'hits']) if (left[stat] !== right[stat]) return left[stat] > right[stat] ? 0 : 1;
  return seedFor(session.seed, `tie-${node.id}`) % 2;
}
function nextCpu(session) {
  return session.version === 260 ? bracket(session).find(node => node.kind === 'cpu-pending') : null;
}
function nextNode(session) { return bracket(session).find(node => node.kind === 'ready') || null; }
function derivedStatus(session) {
  if (session.results.some(row => row.result.winner === 'opponent')) return 'lost';
  return session.results.length === 3 ? 'won' : 'active';
}
function boutConfig(session, node, attempt) {
  const [player, opponent] = node.entrants;
  return { playerId: player.id, opponentId: opponent.id, playerVariant: player.variant, opponentVariant: opponent.variant,
    factionId: 'hive', stageId: session.stageIds[node.round % session.stageIds.length], difficulty: session.difficulty,
    roundsToWin: session.roundsToWin, roundSeconds: session.roundSeconds,
    seed: seedFor(session.seed, node.id),
    rulesV119: { noSpecial: false, specialLockSeconds: 0, initialHp: null, goal: 'eliminate', timeLimitSeconds: null },
    introSeconds: 0, holdRoundTransition: true, matchId: `${session.id}-${node.id}-a${attempt}`,
    exhibitionV232: { mode: 'duel', controls: 'cpu', assists: false,
      playerTeam: [{ id: player.id, variant: player.variant }], opponentTeam: [{ id: opponent.id, variant: opponent.variant }] } };
}
function validNativeResult(result, config) {
  if (!keys(result, RESULT_KEYS) || result.version !== 96 || result.completed !== true
    || !['player', 'opponent', 'draw'].includes(result.winner) || !['ko', 'double-ko', 'time'].includes(result.reason)
    || !integer(result.durationTicks, 1, LIMITS.ticks) || !integer(result.rounds, 1, config.roundsToWin * 2 + 1)
    || !keys(result.wins, ['player', 'opponent']) || !Object.values(result.wins).every(value => integer(value, 0, config.roundsToWin))
    || result.wins.player + result.wins.opponent > result.rounds) return false;
  if (result.wins.player < config.roundsToWin && result.wins.opponent < config.roundsToWin && result.rounds !== config.roundsToWin * 2 + 1) return false;
  const winner = result.wins.player === result.wins.opponent ? 'draw' : result.wins.player > result.wins.opponent ? 'player' : 'opponent';
  if (result.winner !== winner || result.wins.player === config.roundsToWin && result.wins.opponent === config.roundsToWin) return false;
  for (const key of ['matchId', 'seed', 'playerId', 'opponentId', 'playerVariant', 'opponentVariant', 'factionId', 'stageId', 'difficulty'])
    if (result[key] !== config[key]) return false;
  if (!same(result.rulesV119, config.rulesV119) || !same(result.exhibitionV232, config.exhibitionV232)) return false;
  return ['playerStats', 'opponentStats'].every(key => record(result[key]) && ['hits', 'damage', 'blocks', 'specials'].every(name => Object.hasOwn(result[key], name))
    && Object.keys(result[key]).every(name => STAT_KEYS.includes(name))
    && Object.values(result[key]).every(value => Number.isFinite(value) && value >= 0 && value <= 10000000));
}

/** Rebuild every gate in order. Saved winners, next-round pointers and UI labels
 * are never trusted; only canonical played results enter the human's path. */
export function normalizeXenoTrialsTournamentSessionV233(value, profile, { ownerId } = {}) {
  try {
    const native = value?.version === 260;
    if (!keys(value, native ? [...SESSION_KEYS, 'cpuResults'] : SESSION_KEYS)
      || (!native && value.version !== 233) || !idValid(value.id) || !value.id.startsWith(`xtt${value.version}-`)
      || (native && (!Array.isArray(value.cpuResults) || value.cpuResults.length > 6)) || !ownerValid(ownerId)
      || value.ownerId !== ownerId || !settingsValid(value) || !integer(value.attempt, 0, LIMITS.attempts)
      || !Array.isArray(value.entries) || value.entries.length !== 8 || !value.entries.every(validIdentity)
      || new Set(value.entries.map(entry => entry.id)).size !== 8 || !owned(profile, value.entries[0].id)
      || !Array.isArray(value.results) || value.results.length > 3 || bytes(JSON.stringify(value)) > LIMITS.sessionBytes) return null;
    const session = { ...copy(value), results: [], ...(native ? { cpuResults: [] } : {}), status: 'active' };
    let lastAttempt = 0;
    // Consume the only legal chronological prefix. Opponents in later rounds
    // are derived from earlier winners, including after operator elimination.
    while (session.results.length < value.results.length || (native && session.cpuResults.length < value.cpuResults.length)) {
      const cpu = nextCpu(session);
      if (cpu) {
        const row = value.cpuResults[session.cpuResults.length];
        if (!keys(row, ['nodeId', 'result', 'resultHash']) || row.nodeId !== cpu.id
          || !validNativeResult(row.result, boutConfig(session, cpu, 0)) || digest(row.result) !== row.resultHash) return null;
        session.cpuResults.push(copy(row));
        continue;
      }
      const row = value.results[session.results.length], node = nextNode(session);
      if (!node || !keys(row, ['nodeId', 'attempt', 'result', 'resultHash']) || row.nodeId !== node.id
        || !integer(row.attempt, lastAttempt + 1, value.attempt) || row.result.winner === 'draw'
        || !validNativeResult(row.result, boutConfig(session, node, row.attempt)) || row.resultHash !== digest(row.result)) return null;
      session.results.push(copy(row)); lastAttempt = row.attempt;
      if (row.result.winner === 'opponent' && value.results.length !== session.results.length) return null;
    }
    if (native && nextCpu(session) && value.attempt > lastAttempt) return null;
    const status = derivedStatus(session);
    if (value.status !== status && !(status === 'active' && value.status === 'abandoned')) return null;
    session.status = value.status;
    return session;
  } catch { return null; }
}

/**
 * Resolve the other pairings of this round, or finish the draw after a loss.
 * A reload starts at the next unrecorded pairing. Never spend a player attempt
 * or write campaign state. The caller decides where each checkpoint is saved.
 */
export async function advanceXenoTrialsTournamentV260(value, profile, options = {}) {
  const session = normalizeXenoTrialsTournamentSessionV233(value, profile, options);
  if (!session || session.version !== 260) return null;
  for (let node; (node = nextCpu(session));) {
    options.signal?.throwIfAborted();
    const config = boutConfig(session, node, 0);
    const result = await simulateXenoTrialsTournamentCpuV260(config, options);
    options.signal?.throwIfAborted();
    if (!validNativeResult(result, config)) throw new Error('Invalid CPU tournament result');
    session.cpuResults.push({ nodeId: node.id, result, resultHash: digest(result) });
    if (options.onCheckpoint) await options.onCheckpoint(copy(session), node.id);
  }
  return session;
}

export function getXenoTrialsTournamentBracketV233(value, profile, options) {
  const session = normalizeXenoTrialsTournamentSessionV233(value, profile, options);
  return session ? bracket(session) : [];
}
// A seeded duel between two models can be reconstructed on demand. A human
// performance must come from the original recording of that precise attempt.
export async function getXenoTrialsTournamentReplayV262(value, nodeId, profile, options = {}) {
  const { signal, replays = [], yieldFrame = () => new Promise(resolve => setTimeout(resolve, 0)) } = options;
  signal?.throwIfAborted();
  const session = normalizeXenoTrialsTournamentSessionV233(value, profile, options);
  if (!session || session.version !== 260) return null;
  const node = bracket(session).find(entry => entry.id === nodeId);
  if (!node?.result) return null;
  const cpu = node.kind === 'cpu';
  const record = cpu ? await captureXenoTrialsTournamentCpuV262(boutConfig(session, node, 0), options)
    : session.record && Array.isArray(replays) && normalizeXenoTrialsReplayV232(
      replays.find(row => row?.complete && row.config?.matchId === node.result.matchId));
  if (!record?.complete) return null;
  const player = createXenoTrialsReplayPlayerV232(record, { index: Boolean(options.onHighlightsV263) });
  if (!player) return null;
  // Do not display a changed simulation or a substitute recording. Include
  // both teams' full statistics and rule set, even for a CPU tie-break.
  while (!player.getView().ended) {
    signal?.throwIfAborted();
    if (!player.step(256)) return null;
    if (!player.getView().ended) await suspendXenoTrialsTournamentV262(yieldFrame, signal);
  }
  signal?.throwIfAborted();
  const { replayV232, rewardEligible, version, ...result } = player.getVerdict();
  if (version !== 232 || replayV232 !== true || rewardEligible !== false) return null;
  if (cpu) result.exhibitionV232.controls = 'cpu';
  if (!same({ ...result, version: 96 }, node.result)) return null;
  options.onHighlightsV263?.(player.getHighlightsV263());
  return record;
}

export function getNextXenoTrialsTournamentBoutConfigV233(value, profile, options) {
  const session = normalizeXenoTrialsTournamentSessionV233(value, profile, options);
  if (!session || session.status !== 'active' || session.attempt >= LIMITS.attempts || nextCpu(session)) return null;
  const node = nextNode(session);
  return node ? boutConfig(session, node, session.attempt + 1) : null;
}

/** Persist returned session before launching config. Reopening an interrupted
 * bout creates a fresh matchId and starts from its native initial state. */
export function beginXenoTrialsTournamentBoutV233(value, profile, options) {
  const session = normalizeXenoTrialsTournamentSessionV233(value, profile, options);
  const config = getNextXenoTrialsTournamentBoutConfigV233(session, profile, options);
  if (!config) return null;
  session.attempt++;
  const node = nextNode(session), launchHash = digest(session);
  let signed = false;
  return Object.freeze({ session, config, signResult(result) {
    if (signed || !validNativeResult(result, config)) return null;
    signed = true;
    const receipt = Object.freeze({ version: 233, sessionId: session.id, matchId: config.matchId,
      resultHash: digest(result) });
    seals.set(receipt, { launchHash, nodeId: node.id, attempt: session.attempt, result: copy(result) });
    return receipt;
  } });
}

export function settleXenoTrialsTournamentBoutV233(value, receipt, profile, options) {
  const session = normalizeXenoTrialsTournamentSessionV233(value, profile, options);
  const seal = record(receipt) ? seals.get(receipt) : null;
  const rejected = reason => ({ applied: false, session, reason });
  if (!session || session.status !== 'active' || !seal || consumed.has(receipt)) return rejected('invalid-or-replayed-receipt');
  const node = nextNode(session);
  if (!node || seal.launchHash !== digest(session) || seal.nodeId !== node.id || seal.attempt !== session.attempt
    || !validNativeResult(seal.result, boutConfig(session, node, session.attempt))) return rejected('bout-mismatch');
  consumed.add(receipt);
  if (seal.result.winner === 'draw') return { applied: false, session, reason: 'draw-replay-required' };
  session.results.push({ nodeId: node.id, attempt: session.attempt, result: copy(seal.result), resultHash: digest(seal.result) });
  session.status = derivedStatus(session);
  return { applied: true, session, reason: null };
}

export function abandonXenoTrialsTournamentSessionV233(value, profile, options) {
  const session = normalizeXenoTrialsTournamentSessionV233(value, profile, options);
  if (!session || session.status !== 'active') return { applied: false, session, reason: 'session-inactive' };
  session.status = 'abandoned'; return { applied: true, session, reason: null };
}

function readArchive(storage) {
  const raw = storage?.getItem(XENO_TRIALS_TOURNAMENT_STORAGE_KEY_V233);
  if (raw === null || raw === undefined) return { version: 233, sessions: [] };
  if (typeof raw !== 'string' || bytes(raw) > LIMITS.bytes) return null;
  const archive = JSON.parse(raw);
  return keys(archive, ['version', 'sessions']) && archive.version === 233 && Array.isArray(archive.sessions)
    && archive.sessions.length <= LIMITS.sessions && archive.sessions.every(session => idValid(session?.id) && ownerValid(session?.ownerId))
    && new Set(archive.sessions.map(session => session.id)).size === archive.sessions.length ? archive : null;
}
export function listXenoTrialsTournamentSessionsV233(storage, profile, options) {
  try { return (readArchive(storage)?.sessions || []).filter(session => session.ownerId === options?.ownerId)
    .map(session => normalizeXenoTrialsTournamentSessionV233(session, profile, options)).filter(Boolean); } catch { return []; }
}
export function loadXenoTrialsTournamentSessionV233(storage, id, profile, options) {
  return listXenoTrialsTournamentSessionsV233(storage, profile, options).find(session => session.id === id) || null;
}
export function saveXenoTrialsTournamentSessionV233(storage, value, profile, options) {
  const session = normalizeXenoTrialsTournamentSessionV233(value, profile, options);
  if (!session) return { saved: false, reason: 'session-invalid' };
  try {
    const archive = readArchive(storage); if (!archive) return { saved: false, reason: 'archive-invalid' };
    const previous = archive.sessions.find(row => row.id === session.id);
    if (previous) {
      if (previous.version !== session.version
        || (session.version === 260 && (!Array.isArray(previous.cpuResults)
          || !same(previous.cpuResults, session.cpuResults.slice(0, previous.cpuResults.length))))
        || previous.ownerId !== session.ownerId || !same(previous.entries, session.entries)
        || previous.attempt > session.attempt || previous.results.length > session.results.length
        || !same(previous.results, session.results.slice(0, previous.results.length))
        || previous.status !== 'active' && !same(previous, session)
          && !(previous.status === 'lost' && session.version === 260
            && same({ ...previous, cpuResults: session.cpuResults }, session))
        || ['seed', 'difficulty', 'stageIds', 'roundsToWin', 'roundSeconds', 'record'].some(key => !same(previous[key], session[key])))
        return { saved: false, reason: 'stale-session' };
    }
    const sessions = [session, ...archive.sessions.filter(row => row.id !== session.id)];
    if (sessions.length > LIMITS.sessions) {
      const removable = sessions.findLastIndex((row, index) => index > 0 && row.ownerId === session.ownerId && row.status !== 'active');
      if (removable < 0) return { saved: false, reason: 'archive-full' };
      sessions.splice(removable, 1);
    }
    const serialized = JSON.stringify({ version: 233, sessions });
    if (bytes(serialized) > LIMITS.bytes) return { saved: false, reason: 'archive-full' };
    storage.setItem(XENO_TRIALS_TOURNAMENT_STORAGE_KEY_V233, serialized);
    return { saved: true, id: session.id, reason: null };
  } catch { return { saved: false, reason: 'storage-unavailable' }; }
}
export function deleteXenoTrialsTournamentSessionV233(storage, id, { ownerId } = {}) {
  if (!idValid(id) || !ownerValid(ownerId)) return { removed: false, reason: 'session-invalid' };
  try {
    const archive = readArchive(storage); if (!archive) return { removed: false, reason: 'archive-invalid' };
    const sessions = archive.sessions.filter(row => row.id !== id || row.ownerId !== ownerId);
    if (sessions.length === archive.sessions.length) return { removed: false, reason: 'session-missing' };
    storage.setItem(XENO_TRIALS_TOURNAMENT_STORAGE_KEY_V233, JSON.stringify({ version: 233, sessions }));
    return { removed: true, reason: null };
  } catch { return { removed: false, reason: 'storage-unavailable' }; }
}

export function renderXenoTrialsTournamentV233(value, profile, options) {
  const session = normalizeXenoTrialsTournamentSessionV233(value, profile, options);
  if (!session) return '<p role="status">Aucun tableau MIRE valide pour cet opérateur.</p>';
  if (session.version === 260) return renderNativeBracket(session, options);
  const nodes = bracket(session), headings = ['QUARTS DE FINALE', 'DEMI-FINALES', 'FINALE'];
  const statuses = { active: 'En cours', won: 'Tournoi remporté', lost: 'Élimination', abandoned: 'Tournoi abandonné' };
  return `<section class="xt-tournament-v233" data-xt-tournament-id="${html(session.id)}"><header class="xt-program-heading"><div><p class="eyebrow">MIRE / TOURNOI LOCAL</p><h3>TABLEAU DES HUIT SPÉCIMENS</h3></div><span>${statuses[session.status]}</span></header>
    <p>Un opérateur, sept modèles MIRE. Élimination directe. Aucun crédit, déblocage ou gain de campagne. Les autres branches sont des projections déterministes du tableau.</p>
    <div class="xt-tournament-bracket-v233">${headings.map((heading, round) => `<section aria-label="${heading}"><h4>${heading}</h4><ol>${nodes.filter(node => node.round === round).map(node => `<li data-xt-tournament-node="${node.id}" data-kind="${node.kind}"><strong>${node.entrants.map(entry => html(label(entry))).join(' / ')}</strong><p>${node.kind === 'simulation' ? `Simulation MIRE · projection déterministe · ${html(label(node.winner))}` : node.kind === 'played' ? `Combat joué · ${html(label(node.winner))}` : node.kind === 'ready' && session.status === 'active' ? 'Prochain combat de l’opérateur' : 'En attente'}</p></li>`).join('')}</ol></section>`).join('')}</div>
    ${session.status === 'active' ? `<div class="xt-actions"><button type="button" class="button primary" data-xt-tournament-start="${html(session.id)}">${session.attempt > session.results.length ? 'RECOMMENCER LE COMBAT EN COURS' : 'ENGAGER LE PROCHAIN COMBAT'}</button><button type="button" class="button danger-outline" data-xt-tournament-abandon="${html(session.id)}">ABANDONNER LE TOURNOI</button></div><p>Une sortie ou une fermeture reprend le même tour depuis le début du combat. Un match nul doit être rejoué.</p>` : ''}
    <button type="button" class="button" data-xt-tournament-delete="${html(session.id)}">EFFACER LE TABLEAU</button></section>`;
}

function modelName(entry, language) {
  const name = getXenoTrialsHudNameV253(entry.id, language);
  return html(entry.variant ? `${name} · ${entry.variant}` : name);
}
function renderNativeBracket(session, options) {
  const en = options.language === 'en';
  const t = (fr, english) => en ? english : fr;
  const nodes = bracket(session), final = nodes.at(-1);
  const count = session.results.length + session.cpuResults.length;
  const waiting = nodes.some(node => node.kind === 'cpu-pending');
  const headers = en ? ['Quarter-finals', 'Semi-finals', 'Final'] : ['Quarts de finale', 'Demi-finales', 'Finale'];
  const statuses = en ? { won: 'Tournament won', lost: 'Eliminated', active: 'In progress', abandoned: 'Withdrawn' }
    : { won: 'Tournoi remporté', lost: 'Élimination', active: 'En cours', abandoned: 'Abandon' };
  const display = entry => entry ? modelName(entry, options.language) : t('À déterminer', 'To be decided');
  const stage = round => STAGES.find(item => item.id === session.stageIds[round % session.stageIds.length]);
  function pairing(node) {
    const { result, winner, entrants, kind } = node;
    const reason = result?.winner === 'draw' ? t('Départage', 'Tie-break')
      : result?.reason === 'time' ? t('Temps', 'Time') : result?.reason === 'double-ko' ? 'Double KO' : 'KO';
    const status = result ? `${kind === 'cpu' ? 'CPU' : t('Opérateur', 'Operator')} · ${reason}`
      : kind === 'cpu-pending' ? t('Calcul du duel', 'Resolving match')
        : kind === 'ready' && session.status === 'active' ? t('Votre prochain duel', 'Your next match') : t('En attente', 'Pending');
    const watch = result && (kind === 'cpu' || session.record && options.recorded?.has(result.matchId));
    const action = watch ? `<button class="button xt-watch-v262" type="button" data-xt-tournament-watch="${node.id}" ${waiting ? 'disabled' : ''}
      aria-label="${t('Revoir', 'Watch')} ${node.id.toUpperCase()} · ${display(entrants[0])} / ${display(entrants[1])}">▶ ${t('Revoir le duel', 'Watch match')}</button>`
      : result && kind === 'played' ? `<small>${session.record ? t('Archive indisponible', 'Replay unavailable') : t('Duel non enregistré', 'Match not recorded')}</small>` : '';
    return `<li data-xt-tournament-node="${node.id}" data-kind="${kind}">
      <div class="xt-pair-cap"><span>${node.id.toUpperCase()}</span><span>${status}</span></div>
      ${entrants.map((entry, side) => `<div class="xt-pair-line" data-qualified="${!!entry && winner === entry}">
        <strong>${entry?.entryId === 'player' ? `<small>${t('J1', 'P1')}</small> ` : ''}${display(entry)}</strong>
        <b>${winner && entry === winner ? `<span aria-label="${t('Vainqueur', 'Winner')}">◆</span> ` : ''}${result ? result.wins[side ? 'opponent' : 'player'] : '–'}</b></div>`).join('')}
      ${result ? `<details><summary>${t('Rapport de duel', 'Match report')}</summary>
        <p>${t('Touches', 'Hits')} · ${result.playerStats.hits} / ${result.opponentStats.hits}<br>
        ${t('Dégâts', 'Damage')} · ${Math.round(result.playerStats.damage)} / ${Math.round(result.opponentStats.damage)}<br>
        ${t('Parades', 'Blocks')} · ${result.playerStats.blocks} / ${result.opponentStats.blocks}<br>
        ${t('Réf.', 'Seed')} ${result.seed}</p>${action}</details>` : ''}</li>`;
  }
  const player = session.entries[0], leader = final.winner || player;
  const runnerUp = final.winner && final.entrants.find(entry => entry !== final.winner);
  return `<section class="xt-tournament-v233 xt-podium-v260" data-xt-tournament-id="${session.id}">
    <header class="xt-podium-strip" ${final.winner ? 'data-xt-champion' : ''}>
      ${options.portrait?.(leader, !!final.winner, session.id) || ''}
      <div><span>MIRE &nbsp; / &nbsp; ${String(session.seed).padStart(4, '0')} &nbsp; · &nbsp; ${final.winner ? 'CHAMPION' : t('OPÉRATEUR', 'OPERATOR')}</span>
      <h3>${display(leader)}</h3>
      <span>${runnerUp ? t('Finaliste', 'Runner-up') + ' · ' + display(runnerUp) : t('Manches gagnantes', 'Rounds to win') + ' · ' + session.roundsToWin + ' &nbsp; / &nbsp; ' + session.roundSeconds + ' s'}</span></div>
      <div class="xt-podium-meter"><b>${statuses[session.status]}</b><progress value="${count}" max="7" aria-label="${t('Duels terminés', 'Matches completed')}"></progress><span>${count} / 7 ${t('duels', 'matches')}</span></div>
    </header>
    ${waiting ? `<div class="xt-podium-load" role="status" aria-live="polite" data-xt-cpu-status>${t('Duels en cours', 'Matches in progress')} · ${count} / 7</div>
      <button hidden type="button" class="button" data-xt-cpu-resume>${t('Reprendre le calcul', 'Resume matches')}</button>` : ''}
    ${session.status === 'active' ? `<div class="xt-actions"><button type="button" class="button primary" data-xt-tournament-start="${session.id}" ${waiting ? 'disabled' : ''}>
      ${session.attempt > session.results.length ? t('Recommencer le duel', 'Restart match') : t('Combattre', 'Fight')} · ${headers[session.results.length]}</button></div>` : ''}
    <div class="xt-review-v262" data-xt-tournament-review hidden>
      <span role="status" aria-live="polite"></span>
      <button type="button" class="button" data-xt-review-cancel>${t('Annuler', 'Cancel')}</button>
    </div>
    <div class="xt-tournament-bracket-v233">${headers.map((header, round) => {
      const arena = stage(round);
      return `<section aria-label="${header}"><h4>${header}</h4><div class="xt-podium-arena">${options.scenery?.(arena) || ''}<span>${html(en ? arena.labelEn || arena.label : arena.label)}</span></div>
        <ol>${nodes.filter(node => node.round === round).map(pairing).join('')}</ol></section>`;
    }).join('')}</div>
    <p>${t('Les égalités entre modèles sont départagées aux dégâts, puis aux touches et enfin au tirage du tableau. Rejouez vos propres matchs nuls. Aucun gain de campagne.',
      'CPU ties are settled by damage, hits, then a seeded draw. Replay your own tied matches. No campaign rewards.')}</p>
    <div class="xt-actions">${session.status === 'active' ? `<button type="button" class="button danger-outline" data-xt-tournament-abandon="${session.id}">${t('Abandonner le tournoi', 'Withdraw')}</button>` : ''}
    <button type="button" class="button" data-xt-tournament-delete="${session.id}">${t('Effacer le tableau', 'Delete bracket')}</button></div></section>`;
}

export function renderXenoTrialsTournamentSetupV233(profile, selection = {}) {
  const catalog = getXenoTrialsTournamentCatalogV233(profile);
  const value = { player: catalog[0]?.value || '', seed: 233, difficulty: 'normal', stageIds: ['containment-deck'],
    roundsToWin: 2, roundSeconds: 99, record: true, ...selection };
  const t = (fr, en) => value.language === 'en' ? en : fr;
  const selected = condition => condition ? ' selected' : '';
  const stageOptions = (current, optional) => `${optional ? `<option value="">${t('Répéter la liste', 'Repeat list')}</option>` : ''}${STAGES.map(stage =>
    `<option value="${html(stage.id)}"${selected(stage.id === current)}>${html(value.language === 'en' ? stage.labelEn || stage.label : stage.label)}</option>`).join('')}`;
  return `<form class="xt-exhibition-form-v232 xt-tournament-setup-v233" data-xt-tournament-form><header class="xt-program-heading"><div><p class="eyebrow">MIRE / ${t('TOURNOI LOCAL', 'LOCAL TOURNAMENT')}</p><h3>${t('Préparer le tableau', 'Seed the bracket')}</h3></div><span>01 + 07 CPU</span></header>
    <p>${t('Affrontez sept modèles de puissance comparable en élimination directe. Le moteur dispute les autres duels et conserve chaque score sur ce terminal. Aucun gain de campagne.',
      'Single elimination against seven models of similar strength. The engine plays the other matches and saves each score on this terminal. No campaign rewards.')}</p>
    <div class="xt-exhibition-settings-v232"><label>${t('Spécimen de l’opérateur', 'Operator specimen')}<select data-xt-tournament="player">${catalog.map(entry => `<option value="${html(entry.value)}"${selected(entry.value === value.player)}>${modelName(entry, value.language)}</option>`).join('')}</select></label>
    <label>${t('Référence du tableau', 'Bracket seed')}<input data-xt-tournament="seed" type="number" min="1" max="4294967295" step="1" value="${integer(value.seed, 1, 0xffffffff) ? value.seed : 233}" required></label>
    <label>${t('Niveau de simulation', 'Difficulty')}<select data-xt-tournament="difficulty">${[['easy', t('Initiation', 'Easy')], ['normal', 'Standard'], ['hard', t('Avancé', 'Hard')]].map(([id, text]) => `<option value="${id}"${selected(value.difficulty === id)}>${text}</option>`).join('')}</select></label>
    <label>${t('Manches gagnantes', 'Rounds to win')}<select data-xt-tournament="roundsToWin">${[1, 2, 3].map(count => `<option value="${count}"${selected(value.roundsToWin === count)}>${count}</option>`).join('')}</select></label>
    <label>${t('Durée de manche (s)', 'Round time (s)')}<input data-xt-tournament="roundSeconds" type="number" min="15" max="180" step="1" value="${integer(value.roundSeconds, 15, 180) ? value.roundSeconds : 99}" required></label></div>
    <fieldset><legend>${t('Arènes par tour', 'Arenas by round')}</legend><p>${t('Choisissez une à trois arènes distinctes. Une liste courte se répète jusqu’à la finale.', 'Choose one to three different arenas. Short lists repeat until the final.')}</p>${[0, 1, 2].map(index => `<label>${t(['Quarts', 'Demies', 'Finale'][index], ['Quarter-finals', 'Semi-finals', 'Final'][index])}<select data-xt-tournament="stage${index}">${stageOptions(value.stageIds?.[index] || '', index > 0)}</select></label>`).join('')}</fieldset>
    <label class="xt-exhibition-check-v232"><input data-xt-tournament="record" type="checkbox"${value.record !== false ? ' checked' : ''}>${t('Conserver les replays de mes duels', 'Keep my match replays')}</label>
    <p>${t('Toute interruption relance votre duel à l’identique. Un match nul doit être rejoué.', 'An interrupted match restarts with the same settings. Tied matches must be replayed.')}</p><div class="xt-actions"><button type="submit" class="button primary" data-xt-tournament-create${catalog.length ? '' : ' disabled'}>${t('Créer le tournoi', 'Create tournament')}</button><button type="button" class="button" data-xt-tournament-home>${t('Retour aux programmes', 'Back to programs')}</button></div><p role="status" aria-live="polite" data-xt-tournament-status></p></form>`;
}
