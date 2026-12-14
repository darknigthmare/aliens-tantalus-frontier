import { createXenoTrialsReplayRecorderV232 } from './xeno-trials-replay-v232.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, nextXenoTrialsRoundV96,
  XENO_TRIALS_STEP_V96 as step } from './xeno-trials-engine-v96.js';
import { createXenoTrialsBrainV119, stepXenoTrialsBrainV119 } from './xeno-trials-ai-v119.js';
import { chooseXenoTrialsTacticsV257 } from './xeno-trials-ai-v257.js';
import { XENO_TRIALS_ATTACKS_V96 as attacks } from './xeno-trials-combat-contract-v186.js';

// Short tasks leave time for progress, input and cancellation. The wall clock
// controls scheduling only, including when a tab is backgrounded.
const sliceMs = 5, maxStepsPerSlice = 256;
const yieldTask = () => globalThis.scheduler?.yield
  ? globalThis.scheduler.yield() : new Promise(resolve => setTimeout(resolve, 0));

export async function suspendXenoTrialsTournamentV262(yieldFrame, signal) {
  if (!signal) return yieldFrame();
  // Even a suspended animation frame must not hold a cancelled session open.
  let cancel;
  try {
    await new Promise((resolve, reject) => {
      cancel = () => reject(signal.reason);
      signal.addEventListener('abort', cancel, { once: true });
      Promise.resolve(yieldFrame()).then(resolve, reject);
    });
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}

// Same xorshift32 as V96. Salt by entrant so that one controller consuming an
// extra decision never advances the other controller's random stream.
function controllerRandom(seed, fighterId) {
  let state = seed;
  for (const letter of fighterId) state = Math.imul(state ^ letter.charCodeAt(0), 16777619);
  if (!state) state = seed;
  return () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

// V119 observes [target, self]. Keep each fighter's real side and position so
// projectiles, pools and grabs retain their owners. The view shares live match
// data without exchanging the two fighters in the engine.
function controller(match, slot, random) {
  const cpu = match.fighters[slot], target = match.fighters[1 - slot];
  const ai = createXenoTrialsBrainV119();
  const view = Object.assign(Object.create(match), { ai, fighters: [target, cpu] });
  return () => {
    const before = ai.decisions, prior = ai.observation;
    const controls = stepXenoTrialsBrainV119(view, step, attacks, random);
    return chooseXenoTrialsTacticsV257(view, cpu, target, ai, attacks, controls, step, ai.decisions !== before, prior);
  };
}

function entrant(team, id, variant) {
  return Array.isArray(team) && team.length === 1 && team[0]?.id === id && team[0]?.variant === variant
    && Object.keys(team[0]).length === 2;
}

function createBout(config) {
  const duel = config?.exhibitionV232;
  if (duel?.mode !== 'duel' || duel.controls !== 'cpu' || duel.assists !== false
    || Object.keys(duel).length !== 5 || config.playerId === config.opponentId
    || !entrant(duel.playerTeam, config.playerId, config.playerVariant)
    || !entrant(duel.opponentTeam, config.opponentId, config.opponentVariant)
    || config.coopV234 || !Number.isInteger(config.roundSeconds))
    throw new TypeError('Invalid tournament duel');
  const match = createXenoTrialsMatchV96(config);
  // V96 has safe defaults for casual matches. A bracket must never silently
  // substitute an entrant, a seed, a variant or the length of a bout.
  const normalized = match.config;
  const fields = ['matchId', 'seed', 'playerId', 'opponentId', 'playerVariant', 'opponentVariant',
    'stageId', 'difficulty', 'roundSeconds', 'roundsToWin', 'factionId'];
  if (!normalized.exhibitionV232 || !config.rulesV119
    || Object.keys(normalized.rulesV119).length !== Object.keys(config.rulesV119).length
    || fields.some(key => normalized[key] !== config[key])
    || Object.keys(normalized.rulesV119).some(key => normalized.rulesV119[key] !== config.rulesV119[key]))
    throw new TypeError('Inconsistent tournament configuration');
  return match;
}

/** Two independent CPU controllers, one fixed-step V96 exhibition. No player
 * profile, receipt, record or tie-break lives here. Only V96 produces a result. */
export async function simulateXenoTrialsTournamentCpuV260(config, options = {}) {
  return simulate(config, options, false);
}

// Capture both controllers as explicit inputs to a local exhibition. The
// usual CPU replay format intentionally accepts only one input stream.
// Reconstruction never changes the original match, profile or archive.
export async function captureXenoTrialsTournamentCpuV262(config, options = {}) {
  return simulate(config, options, true);
}

async function simulate(config, { signal, yieldFrame = yieldTask }, capture) {
  signal?.throwIfAborted();
  if (typeof yieldFrame !== 'function') throw new TypeError('Expected a tournament scheduler');
  const native = createBout(config);
  const match = capture ? createXenoTrialsMatchV96({ ...config,
    exhibitionV232: { ...config.exhibitionV232, controls: 'local' } }) : native;
  const recorder = capture ? createXenoTrialsReplayRecorderV232(match) : null;
  if (capture && !recorder) return null;
  const streams = match.fighters.map(f => controllerRandom(match.config.seed, f.id));
  const bind = () => streams.map((random, slot) => controller(match, slot, random));
  let [left, right] = bind();
  // At most 2N+1 rounds, including ties. Allow for the native countdown,
  // the 1.8 second intermission and fixed-step rounding in each round.
  const rounds = 2 * match.config.roundsToWin + 1;
  const limit = rounds * Math.ceil((match.config.roundSeconds + match.config.introSeconds + 2) / step);
  let ticks = 0;
  while (ticks < limit) {
    const deadline = performance.now() + sliceMs;
    const end = Math.min(ticks + maxStepsPerSlice, limit);
    while (ticks < end) {
      if (match.phase === 'round-over' && match.phaseTime <= 0) {
        if (!nextXenoTrialsRoundV96(match)) throw new Error('Tournament round transition failed');
        if (recorder && !recorder.recordRoundTransition(match)) return null;
        [left, right] = bind();
      }
      // Both decisions see the same pre-step state, never the rival's commands.
      const first = match.phase === 'active' ? left() : {};
      const second = match.phase === 'active' ? right() : {};
      if (recorder && !recorder.beforeStep(match, step, first, second)) return null;
      stepXenoTrialsMatchV96(match, step, first, second);
      if (recorder && !recorder.afterStep(match)) return null;
      ticks++;
      if (match.result) return recorder ? recorder.finish(match) : match.result;
      if (ticks % 4 === 0 && performance.now() >= deadline) break;
    }
    await suspendXenoTrialsTournamentV262(yieldFrame, signal);
    signal?.throwIfAborted();
  }
  throw new Error('Tournament exceeded its native round limit');
}
