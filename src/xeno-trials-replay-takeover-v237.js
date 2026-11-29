import { normalizeXenoTrialsReplayV232, restoreXenoTrialsReplayPositionV237 } from './xeno-trials-replay-v232.js';
import { normalizeXenoTrialsSandboxV208 } from './xeno-trials-practice-v208.js';

export const XENO_TRIALS_REPLAY_TAKEOVER_V237 = Object.freeze({
  version: 237, mode: 'sandbox', rewardEligible: false,
  sourceReplayReadOnly: true, sourceReplayModified: false,
  behaviors: Object.freeze(['cpu', 'idle', 'guard', 'jump', 'mirror']),
});
const ownerValid = value => typeof value === 'string' && /^[a-zA-Z0-9_.:@-]{1,160}$/.test(value);

/** A new free training session from a fully verified ordinary duel. Campaign
 * ownership is read, never written. Native HP, meter, attacks, projectiles,
 * positions, RNG and CPU memory are retained at the chosen operation. The
 * caller subsequently applies ordinary pause/release lifecycle before physical
 * control is admitted. No raw imported snapshot is an authority here.
 */
export function createXenoTrialsReplayTakeoverV237(value, position, profile, options = {}) {
  if (!options || typeof options !== 'object' || Array.isArray(options)
    || !ownerValid(options.ownerId) || !Array.isArray(profile?.unlocked) || profile.pending) return null;
  const behavior = options.behavior === undefined ? 'cpu' : options.behavior;
  if (!XENO_TRIALS_REPLAY_TAKEOVER_V237.behaviors.includes(behavior)) return null;
  const replay = normalizeXenoTrialsReplayV232(value), config = replay?.config, exhibition = config?.exhibitionV232;
  if (!replay || !exhibition || exhibition.mode !== 'duel' || exhibition.assists !== false
    || exhibition.clashV233 || exhibition.duoV236 || exhibition.stageLinksV239 || config.coopV234 || config.hordeV180
    || config.operationV188 || config.activityV119) return null;
  const owned = new Set(profile.unlocked);
  if (!owned.has(config.playerId) || !owned.has(config.opponentId)) return null;
  const restored = restoreXenoTrialsReplayPositionV237(replay, position);
  if (!restored) return null;
  const match = restored.match;
  if (match.phase !== 'active' || match.result || match.fighters.length !== 2
    || match.fighters.some(fighter => !(fighter.hp > 0)) || match.tagV232 || match.coopV234
    || match.hordeV180 || match.operationV188 || match.clashV233 || match.duoV236) return null;
  const sandboxSettings = normalizeXenoTrialsSandboxV208({ playerId: config.playerId,
    opponentId: config.opponentId, stageId: config.stageId, roundSeconds: config.roundSeconds,
    roundsToWin: config.roundsToWin, difficulty: config.difficulty, behavior,
    readySupers: false, noSpecial: config.rulesV119.noSpecial });
  return { match, sandboxSettings,
    provenance: Object.freeze({ ...XENO_TRIALS_REPLAY_TAKEOVER_V237, ownerId: options.ownerId,
      replayId: restored.replayId, sourceHash: restored.sourceHash, position: restored.position,
      operations: restored.operations, tick: match.tick, sourceStateHash: restored.sourceStateHash,
      sourceControlMode: exhibition.controls, behavior }) };
}
