import { chooseXenoTrialsTacticsV256 } from './xeno-trials-ai-v256.js';
import { getXenoTrialsAIProfileV119 } from './xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_ARENA_V105 as arena, getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsGroundGrabPairV212, XENO_TRIALS_GROUND_GRAB_KIND_V212 as grabKind }
  from './xeno-trials-grapple-v212.js';
import { canStartXenoTrialsGroundBreakV213, XENO_TRIALS_GROUND_BREAK_V213 as rules,
  XENO_TRIALS_GROUND_BREAK_START_V213 as effort } from './xeno-trials-grapple-v213.js';
import { XENO_TRIALS_GROUND_RELEASE_V218 as release } from './xeno-trials-grapple-v153.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';

const profiles = new Set(['warrior', 'drone', 'synth', 'synth-melee']);
// Identity-level admission only. The pairing, geometry and timed observations
// below still decide whether a CPU can act on this particular grab.
export function supportsXenoTrialsBreakV257(profile) {
  return profile?.canGuard === true && profiles.has(profile.aiProfile) && profile.behaviorStatus === 'adapted';
}

const reserved = ['jump', 'special', 'super', 'parry', 'evade', 'antiAir', 'signature2', 'signature3', 'crouch'];
const counter = Object.freeze({ guard: true, light: true });
const jab = Object.freeze({ light: true });
const neutral = Object.freeze({});

// Both the slow escape and the quick break resolve before the damage check.
// The held guard for this step has not yet incremented escapeProgress.
function interceptDamage(match, cpu, grab, reactionTicks, hard, specs) {
  const hold = match.grappleV153;
  if (hold.expiresTick !== hold.bornTick + grab.durationTicks
    || hold.nextDamageTick !== hold.bornTick + grab.firstDamageTick) return null;
  const started = match.tick - hold.bornTick;
  // Leave a real interval to voluntarily release before the paid effort.
  const delay = Math.max(release.minimumHeldTicks + 12, reactionTicks + (hard ? 6 : 4));
  const freeTick = match.tick + grab.escapeTicks - hold.escapeProgress - 1;
  const breakTick = match.tick + rules.effortTicks;
  if (started < delay || breakTick > hold.nextDamageTick || freeTick <= hold.nextDamageTick) return null;
  // Standard keeps enough for a heavy. Advanced can spend down to a jab.
  // Neither saves the reserve at the cost of losing this round.
  const reserve = hard ? specs.light.cost : specs.heavy.cost;
  if (cpu.hp > grab.damage && cpu.stamina < rules.cost + reserve) return null;
  return { action: 'break', input: counter, freeTick, breakTick };
}

// Reconstruct only a recent, actually paid effort in this ordered pairing.
// A voluntary release, timeout, interruption or ordinary escape grants no
// opening. The native recovery clocks remain unchanged.
function answerRecoil(match, cpu, target, end, own, profile, reactionTicks, specs, dt) {
  const elapsed = match.tick - end.tick;
  if (cpu.facing !== -target.facing || (target.x - cpu.x) * cpu.facing <= 0) return null;
  const paid = match.events.at(-2);
  if (paid?.type !== effort || paid.id !== end.breakStartV213 || paid.tick + rules.effortTicks !== end.tick
    || paid.grappleId !== end.grappleId || paid.grabIdV212 !== end.grabIdV212
    || paid.side !== cpu.side || paid.attacker !== target.side || !(paid.staminaBeforeV213 >= rules.cost)
    || !Number.isInteger(paid.heldTicksV213) || paid.heldTicksV213 < rules.minHeld || paid.heldTicksV213 > rules.maxHeld)
    return null;
  // The next decision may arrive as soon as the old stun ends. Do not
  // let an ordinary attack bypass the response delay after the recoil.
  if (elapsed < reactionTicks) return { action: 'recover', input: neutral };
  if (profile.ranged) {
    const room = cpu.facing > 0 ? cpu.x - arena.left : arena.right - cpu.x;
    if (room < own.speed * dt) return null;
    return { action: 'retreat', input: cpu.facing > 0 ? { left: true } : { right: true } };
  }
  const light = getXenoTrialsAttackV147(own, 'light', specs.light);
  if (elapsed !== reactionTicks || !light || cpu.previousInput.light || cpu.rearmControls.light
    || cpu.stamina < light.cost || target.stun < light.startup + dt
    || getXenoTrialsBodyGapV105(cpu, target, cpu.facing) > light.reach * own.reach) return null;
  return { action: 'jab', input: jab };
}

/** Only a V212 ground hold of this CPU by P1 can trigger the response.
 * Never read the captor's release inputs. Reuse the existing guard effort,
 * attack controls, event ring and fixed simulation clock across reloads. */
export function getXenoTrialsBreakPlanV257(match, cpu, target, brain, specs, dt) {
  const hard = match?.config?.difficulty === 'hard';
  const hold = match?.grappleV153, end = match?.events?.at(-1);
  if (hold ? !hold.grabIdV212 || hold.breakV213 : !hard || end?.type !== 'grapple-end-v153' || end.reason !== 'countered')
    return null;
  if ((!hard && match?.config?.difficulty !== 'normal') || dt !== 1 / 120
    || match.phase !== 'active' || match.result || match.paused || match.presentation?.blocksSimulation
    || match.opponentInputSourceV163 !== 'cpu' || match.config.activityV119 && match.config.activityV119.branch !== 'on-demand'
    || match.hordeV180 || match.coopV234 || match.operationV188 || match.tagV232
    || match.config.hordeV180 || match.config.coopV234 || match.config.operationV188 || match.config.rulesV119?.noSpecial
    || match.config.exhibitionV232?.mode === 'tag' || match.config.exhibitionV232?.controls === 'local'
    || match.projectiles?.length || match.acidPoolsV152?.length || match.acidDropsV152?.length
    || !cpu?.previousInput || !cpu.rearmControls || !target || cpu.hp <= 0 || target.hp <= 0
    || cpu.side !== 'opponent' || target.side !== 'player' || target.y !== 0 || target.vy !== 0
    || cpu.y !== 0 || cpu.vy !== 0 || cpu.stun > 0 || cpu.attack || cpu.groundRecoveryV211 || cpu.movementV210
    || cpu.movesetV207?.evade || cpu.movesetV207?.low || isXenoTrialsParryingV208(match, cpu)
    || !brain?.observation || brain.observation.projectileThreat || !Array.isArray(match.events)) return null;
  const observed = brain.observation;
  if (observed.tick > match.tick) return null;
  if (hold ? hold.target !== cpu.side || hold.attacker !== target.side || brain.state !== 'DEFEND'
      || observed.tick <= hold.bornTick || target.stun > 0 || cpu.previousInput.light || cpu.rearmControls.light
      || !canStartXenoTrialsGroundBreakV213(match, cpu)
    : end.side !== cpu.side || end.attacker !== target.side || observed.tick <= end.tick || brain.state === 'OBSERVE'
      || target.stun <= 0 || (match.tick - end.tick) * dt >= rules.captorRecovery) return null;

  const own = getXenoTrialsFighterV96(cpu.id);
  const grab = getXenoTrialsGroundGrabPairV212(getXenoTrialsFighterV96(target.id), own);
  if (!grab || grab.id !== (hold ?? end).grabIdV212) return null;
  const id = hold ? hold.id : end.grappleId;
  const caught = match.events.find(e => e.id === id + 1);
  if (caught?.type !== 'grapple-start-v153' || caught.grappleId !== id || caught.grabIdV212 !== grab.id
    || caught.attacker !== target.side || caught.side !== cpu.side) return null;
  const profile = getXenoTrialsAIProfileV119(own);
  if (!supportsXenoTrialsBreakV257(profile)) return null;
  const reaction = Math.min(.7, Math.max(.12, profile.reactionTime * (hard ? .65 : 1)));
  const reactionTicks = Math.ceil(reaction / dt);
  if (Math.abs(brain.decisionIn - (reaction - (match.tick - observed.tick) * dt)) > 1e-8) return null;
  if (!hold) {
    if (end.tick - caught.tick > grab.firstDamageTick || end.tick - caught.tick < rules.minHeld + 1 + rules.effortTicks)
      return null;
    return answerRecoil(match, cpu, target, end, own, profile, reactionTicks, specs, dt);
  }

  const launch = match.events.find(e => e.id === hold.attackIdV212 + 1);
  const age = (hold.bornTick - launch?.tick + 1) * dt;
  if (launch?.type !== 'attack' || launch.side !== target.side || launch.kind !== grabKind || launch.grabIdV212 !== grab.id
    || !(age >= grab.spec.startup && age < grab.spec.startup + grab.spec.active)
    || caught.tick !== hold.bornTick) return null;
  return interceptDamage(match, cpu, grab, reactionTicks, hard, specs);
}

export function chooseXenoTrialsTacticsV257(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  const legacy = chooseXenoTrialsTacticsV256(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (legacy !== controls || !controls || (match.grappleV153 ? !controls.guard : match.events?.at(-1)?.reason !== 'countered')
    || reserved.some(key => controls[key])) return legacy;
  return getXenoTrialsBreakPlanV257(match, cpu, target, brain, specs, dt)?.input ?? legacy;
}
