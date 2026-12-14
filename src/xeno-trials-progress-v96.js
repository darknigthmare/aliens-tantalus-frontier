import { normalizeXenoTrialsShiftV254 } from './xeno-trials-shift-v254.js';
import { normalizeXenoTrialsModelTrainingMarksV240, validCompletionV240 } from './xeno-trials-model-training-v240.js';
import { XENO_TRIALS_LOW_DEFENSE_ID_V243, validXenoTrialsLowDefenseCompletionV243 } from './xeno-trials-low-defense-training-v243.js';
import { XENO_TRIALS_ASSIST_PUNISH_ID_V246, validXenoTrialsAssistPunishCompletionV246 } from './xeno-trials-assist-punish-training-v246.js';
import { XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247, validXenoTrialsProjectileDefenseCompletionV247 } from './xeno-trials-projectile-defense-training-v247.js';
import { XENO_TRIALS_WHIFF_ID_V252, validXenoTrialsWhiffCompletionV252 } from './xeno-trials-whiff-punish-training-v252.js';
import { XENO_TRIALS_PRESSURE_ID_V253, validXenoTrialsPressureCompletionV253 } from './xeno-trials-guard-pressure-training-v253.js';
import { XENO_TRIALS_DEFENSE_READ_ID_V255, validXenoTrialsDefenseReadCompletionV255 } from './xeno-trials-defense-read-training-v255.js';
import { XENO_TRIALS_CROSSUP_ID_V254, validXenoTrialsCrossupCompletionV254 } from './xeno-trials-crossup-defense-training-v254.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V235 as XENO_TRIALS_ADVANCED_TRAINING_V234 } from './xeno-trials-advanced-training-v235.js';
import { normalizeXenoTrialsInvestigationsProgressV235, collectXenoTrialsInvestigationClueStateV235,
  claimXenoTrialsInvestigationStateV235 } from './xeno-trials-investigations-v235.js';
import { normalizeXenoTrialsInvestigationsProgressV236, collectXenoTrialsInvestigationClueStateV236,
  claimXenoTrialsInvestigationStateV236 } from './xeno-trials-investigations-v236.js';
import { normalizeXenoTrialsResearchLabProgressV209 } from './xeno-trials-research-lab-v209.js';
import { normalizeXenoTrialsRecordingV209 } from './xeno-trials-practice-v209.js';
import { normalizeXenoTrialsSandboxV208 } from './xeno-trials-practice-v208.js';
import { getXenoTrialsPracticeV207, normalizeXenoTrialsPracticeV207 } from './xeno-trials-practice-v207.js';
import { XENO_TRIALS_FIGHTERS_V96, XENO_TRIALS_FACTIONS_V96, XENO_TRIALS_STAGES_V96 } from './xeno-trials-data-v96.js';
import { normalizeXenoTrialsRecorderV253 } from './xeno-trials-recorder-v253.js';
import { createXenoTrialsModesProgressV119, normalizeXenoTrialsRulesV119 } from './xeno-trials-modes-v119.js';
import { normalizeXenoTrialsModesProgressV258 as normalizeXenoTrialsModesProgressV119,
  resolveXenoTrialsActivityV258 as resolveXenoTrialsActivityV119,
  settleXenoTrialsActivityV258 as settleXenoTrialsActivityV119 } from './xeno-trials-character-route-modes-v258.js';
import { XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V231 } from './xeno-trials-character-routes-v231.js';
import { getXenoTrialsHordeProtocolV180 } from './xeno-trials-horde-v180.js';
import { createXenoTrialsHordeCheckpointV186, normalizeXenoTrialsHordeCheckpointV186,
  isXenoTrialsCheckpointForwardV186 } from './xeno-trials-horde-checkpoint-v186.js';
import { createXenoTrialsDuelCheckpointV197, normalizeXenoTrialsDuelCheckpointV197, isXenoTrialsDuelTicketV197,
  isXenoTrialsDuelCheckpointForwardV197, isXenoTrialsDuelResultForwardV197 } from './xeno-trials-duel-checkpoint-v197.js';
import { getXenoTrialsOperationV188, validateXenoTrialsOperationSnapshotV188,
  getXenoTrialsOperationReceiptV188, isXenoTrialsOperationForwardV188 } from './xeno-trials-operations-v188.js';
import { validateXenoTrialsStageHazardsV188, isXenoTrialsStageHazardsForwardV188 } from './xeno-trials-stage-hazards-v188.js';
import { getArbiterProgramV191 } from './xeno-arbiter-protocols-v191.js';
import { getXenoTrialsArchiveAccessV207 } from './xeno-trials-archive-access-v207.js';

const fighterIds = new Set(XENO_TRIALS_FIGHTERS_V96.map(f => f.id));
const factionIds = new Set(XENO_TRIALS_FACTIONS_V96.map(f => f.id));
const stageIds = new Set(XENO_TRIALS_STAGES_V96.map(f => f.id));
export const XENO_TRIALS_STARTERS_V96 = Object.freeze(['warrior', 'runner', 'arachnoid']);
const integer = (value, max = 1000000) => Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0;
const record = value => value && typeof value === 'object' && !Array.isArray(value);
// A route issues a temporary evaluation specimen. Ordinary roster ownership
// continues to come from the saved unlock list.
const routeLoanV231 = (activity, id) => activity?.branch === XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V231
  && activity.forcedPlayerId === id;

/** This is an isolated simulation economy, never campaign money or canonical lore. */
export function createXenoTrialsProgressV96() {
  return { schema: 96, serial: 0, credits: 150, xp: 0, wins: 0, losses: 0, draws: 0,
    unlocked: [...XENO_TRIALS_STARTERS_V96], factionWins: {}, ledger: [], pending: null, modesV119: createXenoTrialsModesProgressV119() };
}

export function normalizeXenoTrialsConfigV96(value = {}) {
  const operation = value.activityV119?.branch === 'operations' && getXenoTrialsOperationV188(value.activityV119.id);
  const horde = getXenoTrialsHordeProtocolV180(operation ? operation.hordeProtocolId : value.activityV119?.branch === 'horde' ? value.activityV119.id : null);
  return {
    playerId: fighterIds.has(value.playerId) ? value.playerId : 'warrior',
    opponentId: fighterIds.has(value.opponentId) ? value.opponentId : 'runner',
    playerVariant: value.playerId === 'arachnoid' && value.playerVariant === 'purple' ? 'purple' : 'grey',
    opponentVariant: value.opponentId === 'arachnoid' && value.opponentVariant === 'purple' ? 'purple' : 'grey',
    factionId: factionIds.has(value.factionId) ? value.factionId : 'containment',
    stageId: stageIds.has(value.stageId) ? value.stageId : 'containment-deck',
    difficulty: ['easy', 'normal', 'hard'].includes(value.difficulty) ? value.difficulty : 'normal',
    roundsToWin: horde ? 1 : 2, roundSeconds: operation?.roundSeconds || (horde ? horde.roundSeconds : [30, 60, 75, 99, 120].includes(Number(value.roundSeconds)) ? Number(value.roundSeconds) : 99),
    ...(horde ? { hordeV180: { protocolId: horde.id } } : {}),
    ...(operation ? { operationV188: { id: operation.id } } : {}),
    ...(record(value.activityV119) ? { activityV119: {
      branch: ['campaign', 'contracts', 'challenges', 'on-demand', 'horde', 'operations', XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V231].includes(value.activityV119.branch) ? value.activityV119.branch : 'on-demand',
      id: typeof value.activityV119.id === 'string' ? value.activityV119.id.slice(0, 64) : 'on-demand',
      ...(value.activityV119.branch === 'on-demand' ? { rules: normalizeXenoTrialsRulesV119(value.activityV119.rules) } : {})
    }, rulesV119: normalizeXenoTrialsRulesV119(value.rulesV119) } : {})
  };
}

/** Whitelist persisted fields; malformed tickets cannot settle a different duel. */
export function normalizeXenoTrialsProgressV96(value) {
  const base = createXenoTrialsProgressV96();
  if (!record(value) || value.schema !== 96) return base;
  for (const key of ['serial', 'credits', 'xp', 'wins', 'losses', 'draws']) base[key] = integer(value[key]);
  base.unlocked = [...new Set([...base.unlocked, ...(Array.isArray(value.unlocked) ? value.unlocked.filter(id => fighterIds.has(id)) : [])])];
  for (const id of factionIds) base.factionWins[id] = integer(value.factionWins?.[id]);
  base.modesV119 = normalizeXenoTrialsModesProgressV119(value.modesV119);
  const seals = normalizeXenoTrialsRecorderV253(value.recorderV253, base);
  if (seals) base.recorderV253 = seals;
  const shift = normalizeXenoTrialsShiftV254(value.shiftV254, base);
  if (shift) base.shiftV254 = shift;
  const practice = normalizeXenoTrialsPracticeV207(value.practiceClearedV207);
  if (practice.length) base.practiceClearedV207 = practice;
  const labs = normalizeXenoTrialsResearchLabProgressV209(value.practiceLabsClearedV209);
  if (labs.length) base.practiceLabsClearedV209 = labs;
  const recording = normalizeXenoTrialsRecordingV209(value.practiceRecordingV209);
  if (recording) base.practiceRecordingV209 = recording;
  if (record(value.practiceSandboxV208)) {
    base.practiceSandboxV208 = normalizeXenoTrialsSandboxV208(value.practiceSandboxV208);
    if (!recording && base.practiceSandboxV208.behavior === 'recording') base.practiceSandboxV208.behavior = 'cpu';
  }
  if (base.modesV119.challengeRun && !base.unlocked.includes(base.modesV119.challengeRun.playerId)) base.modesV119.challengeRun = null;
  base.ledger = (Array.isArray(value.ledger) ? value.ledger : []).filter(e => record(e)
    && /^xt96-\d+$/.test(e.matchId) && ['player', 'opponent', 'draw', 'abandoned'].includes(e.winner))
    .slice(-50).map(e => ({ matchId: e.matchId, winner: e.winner,
      playerId: fighterIds.has(e.playerId) ? e.playerId : 'warrior',
      opponentId: fighterIds.has(e.opponentId) ? e.opponentId : 'runner',
      factionId: factionIds.has(e.factionId) ? e.factionId : 'containment',
      credits: integer(e.credits, 1200), xp: integer(e.xp, 200),
      ...(record(e.activityV119) ? { activityV119: { branch: String(e.activityV119.branch).slice(0, 20), id: String(e.activityV119.id).slice(0, 64) } } : {}),
      ...(record(e.modeReward) ? { modeReward: { bonus: integer(e.modeReward.bonus, 1200), secondary: e.modeReward.secondary === true,
        dossierId: fighterIds.has(e.modeReward.dossierId) ? e.modeReward.dossierId : null,
        unlockId: fighterIds.has(e.modeReward.unlockId) ? e.modeReward.unlockId : null, continuing: e.modeReward.continuing === true } } : {}) }));
  const ticket = value.pending;
  if (record(ticket) && ticket.matchId === `xt96-${base.serial}` && base.serial > 0
    && record(ticket.config)
    && Number.isInteger(ticket.config.seed) && ticket.config.seed > 0 && ticket.config.seed <= 0x7fffffff
    && !base.ledger.some(e => e.matchId === ticket.matchId)) {
    const activity = ticket.config.activityV119 && resolveXenoTrialsActivityV119(ticket.config.activityV119, base.modesV119);
    if (!base.unlocked.includes(ticket.config.playerId) && !routeLoanV231(activity, ticket.config.playerId)) return base;
    base.pending = { matchId: ticket.matchId, config: { ...normalizeXenoTrialsConfigV96(ticket.config),
      seed: ticket.config.seed, matchId: ticket.matchId } };
    const run = base.modesV119.challengeRun;
    const runMismatch = run && (!activity || activity.branch !== 'challenges' || activity.id !== run.id || ticket.config.playerId !== run.playerId);
    // A resumed series belongs to its current authored wave. A stale ticket
    // must not bring another arena, faction or difficulty into that wave.
    const settingMismatch = activity && ['opponentId', 'stageId', 'factionId', 'difficulty']
      .some(key => activity[key] && activity[key] !== ticket.config[key]);
    if (runMismatch || ticket.config.activityV119 && (!activity || settingMismatch
      || (activity.forcedPlayerId && activity.forcedPlayerId !== ticket.config.playerId)
      || (activity.requiredFamily && XENO_TRIALS_FIGHTERS_V96.find(f => f.id === ticket.config.playerId)?.family !== activity.requiredFamily)
      || (activity.branch === 'challenges' && base.modesV119.challengeRun?.id === activity.id && base.modesV119.challengeRun.playerId !== ticket.config.playerId))) base.pending = null;
    else if (activity) {
      base.pending.config.rulesV119 = normalizeXenoTrialsRulesV119(activity.rules);
      if (base.pending.config.rulesV119.timeLimitSeconds) base.pending.config.roundSeconds = base.pending.config.rulesV119.timeLimitSeconds;
    }
    if (base.pending && ticket.checkpointV186) {
      const checkpoint = normalizeXenoTrialsHordeCheckpointV186(ticket.checkpointV186, base.pending.config);
      if (checkpoint) base.pending.checkpointV186 = checkpoint;
    }
    if (base.pending && ticket.duelCheckpointV197) {
      const checkpoint = normalizeXenoTrialsDuelCheckpointV197(ticket.duelCheckpointV197, base.pending.config);
      if (checkpoint) base.pending.duelCheckpointV197 = checkpoint;
    }
  }
  const modelTrainingMarksV240 = normalizeXenoTrialsModelTrainingMarksV240(value.modelTrainingClearedV240);
  if (modelTrainingMarksV240.length) base.modelTrainingClearedV240 = modelTrainingMarksV240;
  if (Array.isArray(value.advancedTrainingClearedV234)) base.advancedTrainingClearedV234 = [...new Set(value.advancedTrainingClearedV234)]
      .filter(id => id === XENO_TRIALS_LOW_DEFENSE_ID_V243 || id === XENO_TRIALS_ASSIST_PUNISH_ID_V246 || id === XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247
        || id === XENO_TRIALS_WHIFF_ID_V252 || id === XENO_TRIALS_PRESSURE_ID_V253 || id === XENO_TRIALS_CROSSUP_ID_V254
        || id === XENO_TRIALS_DEFENSE_READ_ID_V255
        || XENO_TRIALS_ADVANCED_TRAINING_V234.some(entry => entry.id === id));
  if (value.investigationsV235 !== undefined)
    base.investigationsV235 = normalizeXenoTrialsInvestigationsProgressV235(value.investigationsV235, base);
  if (value.investigationsV236 !== undefined)
    base.investigationsV236 = normalizeXenoTrialsInvestigationsProgressV236(value.investigationsV236, base);
  return base;
}

/** A save-owner guarded caller supplies a live snapshot. The transaction never
 * creates a ticket, grants a reward, changes economy or consumes a result. */
export function configureXenoTrialsSandboxV208(value, settings) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending) return { applied: false, state };
  const next = normalizeXenoTrialsSandboxV208(settings);
  if (next.behavior === 'recording' && !state.practiceRecordingV209) return { applied: false, state };
  if (JSON.stringify(next) === JSON.stringify(state.practiceSandboxV208)) return { applied: false, unchanged: true, state };
  state.practiceSandboxV208 = next;
  return { applied: true, state };
}

export function saveXenoTrialsRecordingV209(value, clip) {
  const state = normalizeXenoTrialsProgressV96(value), recording = normalizeXenoTrialsRecordingV209(clip);
  if (state.pending || !recording) return { applied: false, state };
  if (JSON.stringify(recording) === JSON.stringify(state.practiceRecordingV209)) return { applied: false, unchanged: true, state };
  state.practiceRecordingV209 = recording;
  return { applied: true, state };
}

export function completeXenoTrialsResearchLabV209(value, id) {
  const state = normalizeXenoTrialsProgressV96(value);
  const labs = state.practiceLabsClearedV209 || [];
  const next = normalizeXenoTrialsResearchLabProgressV209([...labs, id]);
  if (state.pending || next.length === labs.length) return { applied: false, state };
  state.practiceLabsClearedV209 = next;
  return { applied: true, state };
}

export function completeXenoTrialsPracticeV207(value, id) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || !getXenoTrialsPracticeV207(id) || state.practiceClearedV207?.includes(id))
    return { applied: false, state };
  state.practiceClearedV207 = normalizeXenoTrialsPracticeV207([...(state.practiceClearedV207 || []), id]);
  return { applied: true, state };
}

export function checkpointXenoTrialsV186(value, snapshot) {
  const state = normalizeXenoTrialsProgressV96(value), ticket = state.pending;
  if (!ticket || !['horde', 'operations'].includes(ticket.config.activityV119?.branch))
    return { applied: false, state, reason: 'checkpoint-ticket-unavailable' };
  const checkpoint = createXenoTrialsHordeCheckpointV186(snapshot, ticket.config);
  if (!checkpoint) return { applied: false, state, reason: 'invalid-horde-checkpoint' };
  if (!isXenoTrialsCheckpointForwardV186(ticket.checkpointV186, checkpoint))
    return { applied: false, state, reason: 'stale-horde-checkpoint' };
  ticket.checkpointV186 = checkpoint;
  return { applied: true, state };
}

/** Explicit restart keeps the existing ticket/seed and gives no refund or gain. */
export function clearXenoTrialsCheckpointV186(value) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (!state.pending?.checkpointV186) return { applied: false, state, reason: 'checkpoint-unavailable' };
  delete state.pending.checkpointV186;
  return { applied: true, state };
}

/** A duel checkpoint advances only the current nonterminal ticket. */
export function checkpointXenoTrialsDuelV197(value, snapshot) {
  const state = normalizeXenoTrialsProgressV96(value), ticket = state.pending;
  if (!isXenoTrialsDuelTicketV197(ticket?.config)) return { applied: false, state, reason: 'duel-checkpoint-ticket-unavailable' };
  const checkpoint = createXenoTrialsDuelCheckpointV197(snapshot, ticket.config);
  if (!checkpoint) return { applied: false, state, reason: 'invalid-duel-checkpoint' };
  if (!isXenoTrialsDuelCheckpointForwardV197(ticket.duelCheckpointV197, checkpoint))
    return { applied: false, state, reason: 'stale-duel-checkpoint' };
  ticket.duelCheckpointV197 = checkpoint;
  return { applied: true, state };
}

export function clearXenoTrialsDuelCheckpointV197(value) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (!state.pending?.duelCheckpointV197) return { applied: false, state, reason: 'duel-checkpoint-unavailable' };
  delete state.pending.duelCheckpointV197;
  return { applied: true, state };
}

export function getXenoTrialsUnlockCostV96(id) {
  const fighter = XENO_TRIALS_FIGHTERS_V96.find(f => f.id === id);
  if (!fighter) return null;
  if (XENO_TRIALS_STARTERS_V96.includes(id)) return 0;
  // Preserve the already published study authorization price after posture correction.
  if (id === 'mire-v210-striker') return 300;
  // Simulation prices reflect threat, never insertion order or canonical value.
  const identity = `${fighter.id} ${fighter.profileId} ${fighter.label}`.toLowerCase();
  if (/queen|reine/.test(identity)) return 1400;
  if (/praetorian|prétorien|royal|crusher|bulwark/.test(identity)) return 900;
  if (/drone/.test(identity)) return 100;
  if (/runner|coureur/.test(identity)) return 120;
  if (/warrior|guerrier/.test(identity)) return 200;
  if (fighter.role === 'tank') return 600;
  return fighter.hp >= 250 ? 450 : fighter.hp >= 180 ? 300 : 180;
}

export function unlockXenoTrialsFighterV96(value, id) {
  const state = normalizeXenoTrialsProgressV96(value), cost = getXenoTrialsUnlockCostV96(id);
  if (cost === null || state.pending || state.unlocked.includes(id) || state.credits < cost)
    return { applied: false, state, reason: 'locked-or-unavailable' };
  state.credits -= cost; state.unlocked.push(id);
  return { applied: true, state };
}

export function beginXenoTrialsV96(value, configuration, { arbiterProgressV190, standaloneV207 } = {}) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (configuration?.coopV234 || configuration?.exhibitionV232 || configuration?.replayV232 || configuration?.readOnly)
    return { applied: false, state, reason: 'exhibition-no-progression' };
  if (state.pending) return { applied: false, state, reason: 'pending-duel' };
  const config = normalizeXenoTrialsConfigV96(configuration);
  const archive = getArbiterProgramV191(config.activityV119?.id);
  if (archive && archive.branch !== config.activityV119.branch)
    return { applied: false, state, reason: 'activity-unavailable' };
  if (archive && !getXenoTrialsArchiveAccessV207({ arbiterProgressV190, standaloneV207, trialsProgress: state }).available)
    return { applied: false, state, reason: 'arbiter-archives-locked' };
  const activity = config.activityV119 && resolveXenoTrialsActivityV119(config.activityV119, state.modesV119);
  if (!state.unlocked.includes(config.playerId) && !routeLoanV231(activity, config.playerId))
    return { applied: false, state, reason: 'fighter-locked' };
  if (state.modesV119.challengeRun && !config.activityV119) return { applied: false, state, reason: 'activity-unavailable' };
  if (config.activityV119) {
    if (!activity || (activity.branch === 'contracts' && activity.cycle !== state.modesV119.contractCycle)
      || (state.modesV119.challengeRun && (activity.branch !== 'challenges' || activity.id !== state.modesV119.challengeRun.id))
      || (activity.forcedPlayerId && activity.forcedPlayerId !== config.playerId)
      || (activity.requiredFamily && XENO_TRIALS_FIGHTERS_V96.find(f => f.id === config.playerId)?.family !== activity.requiredFamily)
      || (activity.branch === 'challenges' && state.modesV119.challengeRun?.id === activity.id && state.modesV119.challengeRun.playerId !== config.playerId))
      return { applied: false, state, reason: 'activity-unavailable' };
    for (const key of ['opponentId', 'factionId', 'stageId', 'difficulty']) if (activity[key]) config[key] = activity[key];
    config.rulesV119 = normalizeXenoTrialsRulesV119(activity.rules);
    if (config.rulesV119.timeLimitSeconds) config.roundSeconds = config.rulesV119.timeLimitSeconds;
  }
  if (state.serial >= 1000000) return { applied: false, state, reason: 'serial-limit' };
  state.serial += 1;
  const matchId = `xt96-${state.serial}`;
  state.pending = { matchId, config: { ...config, matchId, seed: 96000 + state.serial } };
  return { applied: true, state, config: state.pending.config };
}

export function abandonXenoTrialsV96(value) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (!state.pending) {
    if (!state.modesV119.challengeRun) return { applied: false, state };
    state.modesV119.challengeRun = null; return { applied: true, state };
  }
  state.ledger.push({ matchId: state.pending.matchId, ...state.pending.config, winner: 'abandoned', credits: 0, xp: 0 });
  state.ledger = state.ledger.slice(-50); state.pending = null;
  state.modesV119.challengeRun = null;
  return { applied: true, state };
}

function validHordeResultV180(config, result) {
  const protocol = getXenoTrialsHordeProtocolV180(config.activityV119?.id), receipt = result.hordeV180;
  if (!protocol || !record(receipt) || receipt.protocolId !== protocol.id
    || receipt.totalEnemies !== protocol.totalEnemies || result.rounds !== 1
    || !record(result.wins) || !['player', 'opponent'].includes(result.winner)
    || !Number.isInteger(receipt.wavesCleared) || receipt.wavesCleared < 0 || receipt.wavesCleared > protocol.waves.length
    || !Number.isInteger(receipt.kills) || receipt.kills < 0 || receipt.kills > protocol.totalEnemies
    || result.durationTicks > (protocol.roundSeconds + 5) * 120) return false;
  const boss = protocol.bossFinaleV186, bossReceipt = receipt.bossFinaleV186;
  if (!boss && bossReceipt !== undefined) return false;
  if (boss) {
    if (!record(bossReceipt) || bossReceipt.fighterId !== boss.fighterId || bossReceipt.maxHp !== boss.hp
      || bossReceipt.wave !== boss.wave || typeof bossReceipt.defeated !== 'boolean'
      || !['pending', 'incoming', 'active', 'defeated'].includes(bossReceipt.phase)
      || !Number.isInteger(bossReceipt.hp) || bossReceipt.hp < 0 || bossReceipt.hp > boss.hp) return false;
    const beforeBoss = protocol.waves.slice(0, -1).reduce((sum, wave) => sum + wave.total, 0);
    if (bossReceipt.defeated) {
      if (bossReceipt.phase !== 'defeated' || bossReceipt.hp !== 0 || bossReceipt.instanceId !== null
        || receipt.kills <= beforeBoss || receipt.wavesCleared < boss.wave - 1) return false;
    } else if (bossReceipt.phase === 'defeated' || bossReceipt.hp <= 0) return false;
    else if (['pending', 'incoming'].includes(bossReceipt.phase)) {
      if (bossReceipt.hp !== boss.hp || bossReceipt.instanceId !== null || receipt.kills > beforeBoss
        || receipt.wavesCleared >= boss.wave
        || (bossReceipt.phase === 'pending' ? receipt.wavesCleared >= boss.wave - 1 : receipt.wavesCleared < boss.wave - 1)) return false;
    } else if (bossReceipt.instanceId !== `horde-${beforeBoss + 1}` || receipt.wavesCleared !== boss.wave - 1
      || receipt.kills < beforeBoss) return false;
    if (result.winner === 'player' && (!bossReceipt.defeated || bossReceipt.phase !== 'defeated')) return false;
  }
  if (result.winner === 'player') return result.reason === 'horde-cleared'
    && receipt.wavesCleared === protocol.waves.length && receipt.kills === protocol.totalEnemies
    && result.wins.player === 1 && result.wins.opponent === 0;
  return ['horde-ko', 'horde-time'].includes(result.reason) && result.wins.player === 0 && result.wins.opponent === 1;
}

const equalJson = (a, b) => a === b || a !== null && b !== null && typeof a === 'object' && typeof b === 'object'
  && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(key => Object.hasOwn(b, key) && equalJson(a[key], b[key]));
function validOperationResultV188(config, result) {
  const operation = getXenoTrialsOperationV188(config.activityV119?.id), receipt = result?.operationV188;
  const protocol = getXenoTrialsHordeProtocolV180(operation?.hordeProtocolId), horde = result?.hordeV180;
  if (!operation || !protocol || !record(receipt?.state) || !record(horde) || result.rounds !== 1
    || !record(result.wins) || !['player', 'opponent'].includes(result.winner)
    || result.durationTicks > (operation.roundSeconds + 5) * 120
    || horde.protocolId !== protocol.id || horde.totalEnemies !== protocol.totalEnemies
    || !Number.isInteger(horde.kills) || horde.kills < 0 || horde.kills > protocol.totalEnemies
    || !Number.isInteger(horde.wavesCleared) || horde.wavesCleared < 0 || horde.wavesCleared > protocol.waves.length
    || horde.kills < protocol.waves.slice(0, horde.wavesCleared).reduce((sum, wave) => sum + wave.total, 0)
    || !validateXenoTrialsOperationSnapshotV188(receipt.state, config, {
      tick: result.durationTicks, hordeV180: horde, stageHazardsV188: result.stageHazardsV188, playerStats: result.playerStats })
    || !validateXenoTrialsStageHazardsV188(result.stageHazardsV188, { stageId: config.stageId, seed: config.seed,
      tick: result.durationTicks, operationId: operation.id, operationState: receipt.state })) return false;
  const { state, ...summary } = receipt;
  if (!equalJson(getXenoTrialsOperationReceiptV188(state, config), summary)) return false;
  if (result.winner === 'player') return result.reason === 'operation-complete' && state.status === 'completed'
    && result.wins.player === 1 && result.wins.opponent === 0;
  return ({ 'operation-failed': 'structure-destroyed', 'operation-time': 'time', 'operation-ko': 'player-ko' })[result.reason] === state.failureReason
    && state.status === 'failed'
    && result.wins.player === 0 && result.wins.opponent === 1;
}

/** Consume the saved ticket once, only for a finished matching engine result. */
export function settleXenoTrialsV96(value, result) {
  const state = normalizeXenoTrialsProgressV96(value), ticket = state.pending;
  const checkpoint = ticket?.checkpointV186?.snapshot;
  const checkpointMatches = !checkpoint || result && result.durationTicks >= checkpoint.tick
    && result.hordeV180?.kills >= checkpoint.hordeV180.totalKills
    && result.hordeV180?.wavesCleared >= checkpoint.hordeV180.wavesCleared
    && Object.entries(checkpoint.fighters[0].stats).every(([key, amount]) => (result.playerStats?.[key] || 0) >= amount)
    && (!checkpoint.operationV188 || isXenoTrialsOperationForwardV188(checkpoint.operationV188, result.operationV188?.state)
      && isXenoTrialsStageHazardsForwardV188(checkpoint.stageHazardsV188, result.stageHazardsV188));
  const operation = ticket?.config.activityV119?.branch === 'operations';
  const horde = ticket?.config.activityV119?.branch === 'horde';
  const outcomeValid = operation ? result && validOperationResultV188(ticket.config, result)
    : horde ? result && !result.operationV188 && !result.stageHazardsV188 && validHordeResultV180(ticket.config, result)
    : result && !result.hordeV180 && Number.isInteger(result.rounds) && result.rounds >= 2 && result.rounds <= 5
      && ['ko', 'double-ko', 'time'].includes(result.reason)
      && record(result.wins) && ['player', 'opponent'].every(k => Number.isInteger(result.wins[k]) && result.wins[k] >= 0 && result.wins[k] <= 2)
      && result.wins.player + result.wins.opponent <= result.rounds
      && (result.winner === 'draw' ? result.rounds === 5 && result.wins.player === result.wins.opponent && result.wins.player < 2
        : result.wins[result.winner] > result.wins[result.winner === 'player' ? 'opponent' : 'player']
          && (result.wins[result.winner] === 2 || result.rounds === 5));
  const modeMatches = !ticket?.config.activityV119 || result?.activityV119?.branch === ticket.config.activityV119.branch
    && result?.activityV119?.id === ticket.config.activityV119.id
    && record(result?.rulesV119) && JSON.stringify(normalizeXenoTrialsRulesV119(result.rulesV119)) === JSON.stringify(ticket.config.rulesV119)
    && record(result?.playerStats) && ['hits', 'damage', 'blocks', 'specials'].every(k => Number.isInteger(result.playerStats[k]) && result.playerStats[k] >= 0);
  if (result?.coopV234 || result?.exhibitionV232 || result?.replayV232 || result?.rewardEligible === false || result?.readOnly
    || !ticket || result?.completed !== true || result.matchId !== ticket.matchId
    || !modeMatches || !checkpointMatches || !isXenoTrialsDuelResultForwardV197(ticket.duelCheckpointV197, result)
    || !['player', 'opponent', 'draw'].includes(result.winner)
    || !['playerId', 'opponentId', 'factionId', 'stageId', 'difficulty', 'seed'].every(k => result[k] === ticket.config[k])
    || !['player', 'opponent'].every(side => result[`${side}Variant`] === (ticket.config[`${side}Id`] === 'arachnoid' ? ticket.config[`${side}Variant`] : null))
    || !Number.isInteger(result.durationTicks) || result.durationTicks <= 0
    || !outcomeValid)
    return { applied: false, state, reason: 'invalid-or-replayed-result' };
  const won = result.winner === 'player', draw = result.winner === 'draw';
  const bonus = { easy: 0, normal: 20, hard: 50 }[ticket.config.difficulty];
  const extension = settleXenoTrialsActivityV119(state.modesV119, ticket.config, result);
  state.modesV119 = extension.modes;
  const credits = (won ? 80 + bonus : draw ? 25 : 15) + extension.receipt.bonus, xp = won ? 60 + bonus : draw ? 20 : 10;
  if (extension.receipt.unlockId && fighterIds.has(extension.receipt.unlockId)) {
    if (!state.unlocked.includes(extension.receipt.unlockId)) state.unlocked.push(extension.receipt.unlockId);
    else if (ticket.config.activityV119?.branch === XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V231) extension.receipt.unlockId = null;
  }
  state.credits = integer(state.credits + credits); state.xp = integer(state.xp + xp);
  state[won ? 'wins' : draw ? 'draws' : 'losses'] += 1;
  if (won) state.factionWins[ticket.config.factionId] = integer(state.factionWins[ticket.config.factionId]) + 1;
  const receipt = { matchId: ticket.matchId, winner: result.winner, playerId: result.playerId,
    opponentId: result.opponentId, factionId: result.factionId, credits, xp,
    ...(ticket.config.activityV119 ? { activityV119: { branch: ticket.config.activityV119.branch, id: ticket.config.activityV119.id },
      modeReward: extension.receipt } : {}) };
  state.ledger = [...state.ledger, receipt].slice(-50); state.pending = null;
  return { applied: true, state, receipt };
}

export function renewXenoTrialsContractsV119(value) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || state.modesV119.challengeRun || state.modesV119.contractCycle >= 1000000) return { applied: false, state, reason: 'evaluation-in-progress' };
  state.modesV119.contractCycle++; return { applied: true, state };
}

/** Advanced workshops award a local completion mark only. */
export function completeXenoTrialsAdvancedTrainingV234(value, id) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (!XENO_TRIALS_ADVANCED_TRAINING_V234.some(entry => entry.id === id) || state.pending)
    return { applied: false, state, reason: 'advanced-workshop-unavailable' };
  if (state.advancedTrainingClearedV234?.includes(id)) return { applied: false, state, reason: 'already-complete' };
  state.advancedTrainingClearedV234 = [...(state.advancedTrainingClearedV234 || []), id];
  return { applied: true, state };
}

/** A live native receipt is required; the older bare-id API retains its seven workshops. */
export function completeXenoTrialsLowDefenseTrainingV243(value, receipt) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || !validXenoTrialsLowDefenseCompletionV243(receipt, state))
    return { applied: false, state, reason: 'low-defense-workshop-unavailable' };
  if (state.advancedTrainingClearedV234?.includes(XENO_TRIALS_LOW_DEFENSE_ID_V243))
    return { applied: false, state, reason: 'already-complete' };
  state.advancedTrainingClearedV234 = [...(state.advancedTrainingClearedV234 || []), XENO_TRIALS_LOW_DEFENSE_ID_V243];
  return { applied: true, state };
}

/** Only the live, exact support-counter observer can issue this local mark. */
export function completeXenoTrialsAssistPunishTrainingV246(value, receipt) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || !validXenoTrialsAssistPunishCompletionV246(receipt, state))
    return { applied: false, state, reason: 'assist-punish-workshop-unavailable' };
  if (state.advancedTrainingClearedV234?.includes(XENO_TRIALS_ASSIST_PUNISH_ID_V246))
    return { applied: false, state, reason: 'already-complete' };
  state.advancedTrainingClearedV234 = [...(state.advancedTrainingClearedV234 || []), XENO_TRIALS_ASSIST_PUNISH_ID_V246];
  return { applied: true, state };
}

/** A live isolated projectile witness issues only this local completion mark. */
export function completeXenoTrialsProjectileDefenseTrainingV247(value, receipt) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || !validXenoTrialsProjectileDefenseCompletionV247(receipt, state))
    return { applied: false, state, reason: 'projectile-defense-workshop-unavailable' };
  if (state.advancedTrainingClearedV234?.includes(XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247))
    return { applied: false, state, reason: 'already-complete' };
  state.advancedTrainingClearedV234 = [...(state.advancedTrainingClearedV234 || []), XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247];
  return { applied: true, state };
}

export function completeXenoTrialsWhiffTrainingV252(value, receipt) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || !validXenoTrialsWhiffCompletionV252(receipt, state))
    return { applied: false, state, reason: 'whiff-workshop-unavailable' };
  if (state.advancedTrainingClearedV234?.includes(XENO_TRIALS_WHIFF_ID_V252))
    return { applied: false, state, reason: 'already-complete' };
  state.advancedTrainingClearedV234 = [...(state.advancedTrainingClearedV234 || []), XENO_TRIALS_WHIFF_ID_V252];
  return { applied: true, state };
}

export function completeXenoTrialsPressureTrainingV253(value, receipt) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || !validXenoTrialsPressureCompletionV253(receipt, state))
    return { applied: false, state, reason: 'pressure-workshop-unavailable' };
  if (state.advancedTrainingClearedV234?.includes(XENO_TRIALS_PRESSURE_ID_V253))
    return { applied: false, state, reason: 'already-complete' };
  state.advancedTrainingClearedV234 = [...(state.advancedTrainingClearedV234 || []), XENO_TRIALS_PRESSURE_ID_V253];
  return { applied: true, state };
}

export function completeXenoTrialsCrossupTrainingV254(value, receipt) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || !validXenoTrialsCrossupCompletionV254(receipt, state))
    return { applied: false, state, reason: 'crossup-workshop-unavailable' };
  if (state.advancedTrainingClearedV234?.includes(XENO_TRIALS_CROSSUP_ID_V254))
    return { applied: false, state, reason: 'already-complete' };
  state.advancedTrainingClearedV234 = [...(state.advancedTrainingClearedV234 || []), XENO_TRIALS_CROSSUP_ID_V254];
  return { applied: true, state };
}

export function completeXenoTrialsDefenseReadTrainingV255(value, receipt) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || !validXenoTrialsDefenseReadCompletionV255(receipt, state))
    return { applied: false, state, reason: 'defense-read-workshop-unavailable' };
  if (state.advancedTrainingClearedV234?.includes(XENO_TRIALS_DEFENSE_READ_ID_V255))
    return { applied: false, state, reason: 'already-complete' };
  state.advancedTrainingClearedV234 = [...(state.advancedTrainingClearedV234 || []), XENO_TRIALS_DEFENSE_READ_ID_V255];
  return { applied: true, state };
}

/** Persist an investigation clue only after rechecking its native proof. The UI
 * additionally owns the live save-owner/canCommit guard, as with practice. */
export function collectXenoTrialsInvestigationClueV235(value, id) {
  const state = normalizeXenoTrialsProgressV96(value);
  const change = collectXenoTrialsInvestigationClueStateV235(state.investigationsV235, id, state);
  if (!change.applied) return { applied: false, state, reason: change.reason };
  state.investigationsV235 = change.state;
  return { applied: true, state, receipt: { investigationId: change.investigationId, clueId: change.clueId, credits: 0, xp: 0 } };
}

/** Existing roster ownership is granted once; purchasing first does not charge
 * again, duplicate a model or create an economic or combat receipt. */
export function claimXenoTrialsInvestigationV235(value, id) {
  const state = normalizeXenoTrialsProgressV96(value);
  const change = claimXenoTrialsInvestigationStateV235(state.investigationsV235, id, state);
  if (!change.applied) return { applied: false, state, reason: change.reason };
  if (change.unlockId) state.unlocked.push(change.unlockId);
  state.investigationsV235 = change.state;
  return { applied: true, state, receipt: { investigationId: change.investigationId,
    unlockId: change.unlockId, alreadyOwned: change.alreadyOwned, credits: 0, xp: 0 } };
}

/** The combined terminal delegates historical IDs to their unchanged namespace.
 * Neither reading the board nor collecting a V235 clue adds a V236 save field. */
export function collectXenoTrialsInvestigationClueV236(value, id) {
  if (typeof id === 'string' && id.startsWith('xic235-')) return collectXenoTrialsInvestigationClueV235(value, id);
  const state = normalizeXenoTrialsProgressV96(value);
  const change = collectXenoTrialsInvestigationClueStateV236(state.investigationsV236, id, state);
  if (!change.applied) return { applied: false, state, reason: change.reason };
  state.investigationsV236 = change.state;
  return { applied: true, state, receipt: { investigationId: change.investigationId, clueId: change.clueId, credits: 0, xp: 0 } };
}

export function claimXenoTrialsInvestigationV236(value, id) {
  if (typeof id === 'string' && id.startsWith('xinv235-')) return claimXenoTrialsInvestigationV235(value, id);
  const state = normalizeXenoTrialsProgressV96(value);
  const change = claimXenoTrialsInvestigationStateV236(state.investigationsV236, id, state);
  if (!change.applied) return { applied: false, state, reason: change.reason };
  if (change.unlockId) state.unlocked.push(change.unlockId);
  state.investigationsV236 = change.state;
  return { applied: true, state, receipt: { investigationId: change.investigationId,
    unlockId: change.unlockId, alreadyOwned: change.alreadyOwned, credits: 0, xp: 0 } };
}

/** Local mastery records only; identity/owner admission remains with the UI. */
export function completeXenoTrialsModelTrainingV240(value, completion) {
  const state = normalizeXenoTrialsProgressV96(value);
  if (state.pending || !validCompletionV240(completion, state)) return { applied: false, state, reason: 'model-workshop-unavailable' };
  if (state.modelTrainingClearedV240?.includes(completion.marker)) return { applied: false, state, reason: 'already-complete' };
  state.modelTrainingClearedV240 = normalizeXenoTrialsModelTrainingMarksV240([...(state.modelTrainingClearedV240 || []), completion.marker]);
  return { applied: true, state };
}
