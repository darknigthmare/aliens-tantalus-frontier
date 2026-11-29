import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsIsolationFixturesV211, XENO_TRIALS_ISOLATION_REACH_V211 } from './xeno-trials-finishers-v211.js';

/** A post-verdict MIRE procedure, not a combat move or a canonical scene.
 * Both surviving synthetic members operate an existing isolation fixture.
 * Their terminal pivots, scale, HP, actions and result remain unchanged. The
 * two opposing local operators must separately approve the presentation. */
export const XENO_TRIALS_TEAM_FINISHER_V238 = Object.freeze({ version: 238,
  id: 'mire-joint-consignment-v238', label: 'CONSIGNATION CONJOINTE MIRE',
  offerMs: 3600, confirmationMs: 1500, verificationMs: 400, holdMs: 900, releaseMs: 450,
  durationMs: 1750, commandPlayer: 'KeyF', commandOpponent: 'NumpadEnter',
  rewardEligible: false, canonExact: false, newPaintedChoreography: false,
  evidence: 'original-mire-post-verdict-procedure' });

const RULES = XENO_TRIALS_TEAM_FINISHER_V238;
const SIDES = ['player', 'opponent'];
const PAIRS = new Set(['combat-synth:synth-guard', 'synth-guard:combat-synth']);
const TARGETS = new Set(['runner', 'warrior']);
const STAGES = new Set(['containment-deck', 'tantalus-cargo', 'xt198-sevastopol-synthetic-line']);
const copy = value => JSON.parse(JSON.stringify(value));
const finite = Number.isFinite;
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
const identity = (actor, supplied, side, index) => {
  if (!actor || !supplied || actor.side !== side || actor.instanceIdV232 !== `${side}-${index}`
    || actor.id !== supplied.id || (actor.variant ?? null) !== (supplied.variant ?? null)
    || ![actor.x, actor.y, actor.vy, actor.hp, actor.stamina, actor.stun].every(finite)
    || ![-1, 1].includes(actor.facing) || actor.x < XENO_TRIALS_ARENA_V105.left
    || actor.x > XENO_TRIALS_ARENA_V105.right || actor.y < 0 || actor.hp < 0) return false;
  const definition = getXenoTrialsFighterV96(actor.id);
  return definition?.id === actor.id && actor.hp <= definition.hp && actor.stamina >= 0
    && actor.stamina <= definition.stamina && (definition.variants.length
      ? definition.variants.includes(actor.variant) : actor.variant === null);
};
const sameActive = (actual, member) => actual && member && ['id', 'variant', 'side', 'instanceIdV232',
  'x', 'y', 'vy', 'hp', 'stamina', 'facing'].every(key => actual[key] === member[key]);
const denied = value => value?.hordeV180 || value?.operationV188 || value?.coopV234
  || value?.practiceV207 || value?.practiceV208 || value?.advancedTrainingV234 || value?.activityV119
  || value?.replayV232 || value?.takeoverV237 || value?.replayTakeoverV237;

/** The native terminal match is the authority; no supplied scene or selected
 * configuration can stand in for its real team result and final geometry. */
export function getXenoTrialsTeamFinisherReadinessV238(match, { reducedMotion = false } = {}) {
  const answer = (reason, details = {}) => ({ version: 238, ready: reason === null, reason,
    id: RULES.id, label: RULES.label, rewardEligible: false, canonExact: false, ...details });
  const config = match?.config, exhibition = config?.exhibitionV232, result = match?.result;
  if (reducedMotion !== false) return answer('reduced-motion');
  if (!match || denied(match) || denied(config) || !exhibition || exhibition.mode !== 'tag'
    || exhibition.controls !== 'local' || match.tagV232?.version !== 232) return answer('context');
  if (match.phase !== 'match-over' || match.paused || match.presentation?.blocksSimulation
    || !result || result.version !== 96 || result.completed !== true || result.reason !== 'ko'
    || !SIDES.includes(result.winner) || result.winner !== match.roundWinner || match.roundReason !== 'ko'
    || !Number.isInteger(match.tick) || match.tick < 1 || result.durationTicks !== match.tick
    || result.matchId !== config.matchId || result.stageId !== config.stageId || result.seed !== config.seed
    || result.wins?.[result.winner] !== match.wins?.[result.winner]
    || !(match.wins?.[result.winner] >= config.roundsToWin)) return answer('verdict');
  if (!Array.isArray(match.fighters) || match.fighters.length !== 2) return answer('teams');
  for (const [slot, side] of SIDES.entries()) {
    const team = match.tagV232.teams?.[side], supplied = exhibition[`${side}Team`];
    if (!team || ![0, 1].includes(team.activeIndex) || team.transition
      || !Array.isArray(team.members) || team.members.length !== 2 || !Array.isArray(supplied) || supplied.length !== 2
      || team.members.some((member, index) => !identity(member, supplied[index], side, index))
      || !sameActive(match.fighters[slot], team.members[team.activeIndex])
      || result[`${side}Id`] !== match.fighters[slot].id || result[`${side}Variant`] !== match.fighters[slot].variant)
      return answer('teams');
  }
  const winner = result.winner, loser = winner === 'player' ? 'opponent' : 'player';
  const own = match.tagV232.teams[winner], other = match.tagV232.teams[loser];
  const leader = own.members[own.activeIndex], reserve = own.members[1 - own.activeIndex];
  const target = other.members[other.activeIndex];
  if (own.members.some(member => !(member.hp > 0)) || other.members.some(member => member.hp !== 0))
    return answer('participants');
  if (!PAIRS.has(`${leader.id}:${reserve.id}`) || [leader, reserve].some(member =>
    getXenoTrialsFighterV96(member.id).family !== 'synthetic' || member.variant !== null)
    || !TARGETS.has(target.id) || target.variant !== null) return answer('pair');
  if (!STAGES.has(config.stageId)) return answer('stage');
  if (match.grappleV153 || match.clashV233?.active || match.duoV236 && Object.values(match.duoV236.sides || {}).some(side => side.active)
    || Object.values(match.assistsV232?.sides || {}).some(side => side.deployment)
    || own.members.some(member => member.y !== 0 || member.vy !== 0 || member.attack || member.guard || member.assistV232 || member.stun > 0)
    || target.y !== 0 || target.vy !== 0) return answer('bodies');
  const leaderBody = getXenoTrialsBodyBoundsV105(leader), reserveBody = getXenoTrialsBodyBoundsV105(reserve);
  const targetBody = getXenoTrialsBodyBoundsV105(target);
  const direction = Math.sign(targetBody.center - leaderBody.center);
  if (!direction || leader.facing !== direction || reserve.facing !== direction
    || (direction > 0 ? reserveBody.right + 12 > leaderBody.left || leaderBody.right + 4 > targetBody.left
      : reserveBody.left < leaderBody.right + 12 || leaderBody.left < targetBody.right + 4)) return answer('geometry');
  const fixture = getXenoTrialsIsolationFixturesV211(config.stageId).find(item =>
    targetBody.left >= item.left && targetBody.right <= item.right
    && leaderBody.right >= item.left - XENO_TRIALS_ISOLATION_REACH_V211
    && leaderBody.left <= item.right + XENO_TRIALS_ISOLATION_REACH_V211
    && reserveBody.right >= item.left - 450 && reserveBody.left <= item.right + 450);
  if (!fixture) return answer('fixture');
  return answer(null, { winner, loser, matchId: result.matchId, tick: match.tick, stageId: config.stageId,
    leaderId: leader.id, reserveId: reserve.id, targetId: target.id,
    leaderInstanceId: leader.instanceIdV232, reserveInstanceId: reserve.instanceIdV232,
    targetInstanceId: target.instanceIdV232, fixtureId: fixture.id, direction });
}

export function createXenoTrialsTeamFinisherV238(match, options = {}) {
  const ready = getXenoTrialsTeamFinisherReadinessV238(match, options);
  if (!ready.ready) return null;
  const own = match.tagV232.teams[ready.winner], other = match.tagV232.teams[ready.loser];
  const leader = copy(own.members[own.activeIndex]), reserve = copy(own.members[1 - own.activeIndex]);
  return { ...ready, phase: 'offered', elapsedMs: 0, durationMs: RULES.offerMs, paused: false,
    activated: false, skipped: false, reason: null, confirmed: { player: false, opponent: false },
    firstConfirmationAtMs: null, leader, reserve, target: copy(other.members[other.activeIndex]) };
}

const active = sequence => sequence?.version === 238 && sequence.id === RULES.id
  && ['offered', 'playing'].includes(sequence.phase);
const deadline = sequence => sequence.firstConfirmationAtMs === null ? RULES.offerMs
  : Math.min(RULES.offerMs, sequence.firstConfirmationAtMs + RULES.confirmationMs);

/** Each caller represents one physical local operator. A held/repeated press
 * and a duplicate approval cannot confirm the other operator or renew time. */
export function confirmXenoTrialsTeamFinisherV238(sequence, side, { repeat = false } = {}) {
  if (!active(sequence) || sequence.phase !== 'offered' || sequence.paused || repeat !== false
    || !SIDES.includes(side) || sequence.confirmed[side] || sequence.elapsedMs >= deadline(sequence)) return sequence;
  const confirmed = { ...sequence.confirmed, [side]: true };
  const firstConfirmationAtMs = sequence.firstConfirmationAtMs ?? sequence.elapsedMs;
  return confirmed.player && confirmed.opponent
    ? { ...sequence, confirmed, firstConfirmationAtMs, phase: 'playing', activated: true, elapsedMs: 0, durationMs: RULES.durationMs }
    : { ...sequence, confirmed, firstConfirmationAtMs };
}

export function advanceXenoTrialsTeamFinisherV238(sequence, deltaMs) {
  if (!active(sequence) || sequence.paused || !finite(deltaMs) || deltaMs <= 0) return sequence;
  const limit = sequence.phase === 'offered' ? deadline(sequence) : sequence.durationMs;
  const elapsedMs = Math.min(limit, sequence.elapsedMs + deltaMs);
  return elapsedMs < limit ? { ...sequence, elapsedMs } : { ...sequence, elapsedMs,
    phase: sequence.phase === 'offered' ? 'declined' : 'complete',
    reason: sequence.phase === 'offered' ? sequence.firstConfirmationAtMs === null ? 'offer-timeout' : 'confirmation-timeout' : 'complete' };
}
export function pauseXenoTrialsTeamFinisherV238(sequence, paused) {
  return active(sequence) && typeof paused === 'boolean' ? { ...sequence, paused } : sequence;
}
export function skipXenoTrialsTeamFinisherV238(sequence) {
  if (!active(sequence) || sequence.paused) return sequence;
  return { ...sequence, phase: sequence.activated ? 'complete' : 'declined', skipped: true,
    elapsedMs: sequence.durationMs, reason: 'skipped' };
}

export function getXenoTrialsTeamFinisherStateV238(sequence) {
  if (!sequence || sequence.version !== 238 || sequence.id !== RULES.id) return null;
  const { id, label, phase, elapsedMs, durationMs, paused, activated, skipped, confirmed, reason,
    matchId, tick, stageId, winner, leaderId, reserveId, targetId, leaderInstanceId, reserveInstanceId,
    targetInstanceId, fixtureId } = sequence;
  return copy({ id, label, version: 238, phase, elapsedMs, durationMs, paused, activated, skipped, confirmed,
    reason, matchId, tick, stageId, winner, leaderId, reserveId, targetId, leaderInstanceId, reserveInstanceId,
    targetInstanceId, fixtureId, remainingMs: active(sequence) ? Math.max(0, (phase === 'offered' ? deadline(sequence) : durationMs) - elapsedMs) : 0,
    confirmationRemainingMs: phase === 'offered' && sequence.firstConfirmationAtMs !== null
      ? Math.max(0, deadline(sequence) - elapsedMs) : null,
    rewardEligible: false, canonExact: false, newPaintedChoreography: false,
    participantMotion: 'stationary-native-terminal-pivots', commandPlayer: RULES.commandPlayer, commandOpponent: RULES.commandOpponent });
}

/** Detached same-scale participants. No unvalidated walk/turn is fabricated:
 * both bodies remain at their actual terminal pivots and use existing rigs.
 * The fixture view reuses the admitted V211 isolation hardware/effect. */
export function getXenoTrialsTeamFinisherViewV238(sequence) {
  if (!active(sequence) || sequence.phase !== 'playing' || !sequence.activated) return null;
  const fixture = getXenoTrialsIsolationFixturesV211(sequence.stageId).find(item => item.id === sequence.fixtureId);
  if (!fixture) return null;
  const elapsed = sequence.elapsedMs;
  const gain = elapsed < RULES.verificationMs ? smooth(elapsed / RULES.verificationMs)
    : elapsed < RULES.verificationMs + RULES.holdMs ? 1
      : 1 - smooth((elapsed - RULES.verificationMs - RULES.holdMs) / RULES.releaseMs);
  const leader = copy(sequence.leader), reserve = copy(sequence.reserve), target = copy(sequence.target);
  const actors = [['leader', leader], ['reserve', reserve]].map(([role, fighter]) => ({ role, fighter,
    x: fighter.x, y: fighter.y, facing: fighter.facing, moving: false,
    cue: { clip: 'intro', progress: clamp(elapsed / RULES.durationMs), elapsed: elapsed / 1000 } }));
  const links = actors.map(({ role, fighter }) => {
    const body = getXenoTrialsBodyBoundsV105(fighter);
    return { role, memberInstanceId: fighter.instanceIdV232, fromX: body.center, fromHeight: body.top * .78,
      toX: role === 'leader' ? fixture.left : fixture.right, toHeight: 30 };
  });
  return { id: RULES.id, version: 238, phase: 'playing', elapsedMs: elapsed, gain,
    contact: gain === 1, actors, target, fixture: { ...fixture }, links,
    neutralView: { lock: { neutral: true, attacker: leader, target, fixture }, mix: 1, gain, contact: gain === 1 },
    rewardEligible: false, canonExact: false, newPaintedChoreography: false,
    participantMotion: 'stationary-native-terminal-pivots' };
}

export function drawXenoTrialsTeamFinisherLinksV238(context, view, { floor = XENO_TRIALS_ARENA_V105.floor, reducedMotion = false } = {}) {
  if (!context || view?.version !== 238 || view.id !== RULES.id || view.phase !== 'playing' || reducedMotion
    || !(view.gain > 0) || !finite(floor) || view.links?.length !== 2) return null;
  context.save();
  context.globalAlpha *= .65 * view.gain;
  context.strokeStyle = '#a9d2d7'; context.lineWidth = 1.5;
  for (const link of view.links) {
    context.beginPath(); context.moveTo(link.fromX, floor - link.fromHeight);
    context.lineTo(link.toX, floor - link.toHeight); context.stroke();
  }
  context.restore();
  return { id: RULES.id, participantInstanceIds: view.links.map(link => link.memberInstanceId),
    fixtureId: view.fixture.id, gain: view.gain, contact: view.contact };
}
