import { chooseXenoTrialsHardTacticsV253 } from './xeno-trials-ai-v253.js';
import { getXenoTrialsAIProfileV119 } from './xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsGroundGrabPairV212, hasXenoTrialsGroundGrabContactV212,
  XENO_TRIALS_GROUND_GRAB_KIND_V212 as grabKind } from './xeno-trials-grapple-v212.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';

const guard = Object.freeze({ guard: true });
const grabInput = Object.freeze({ guard: true, heavy: true });
const otherActions = ['guard', 'left', 'right', 'jump', 'special', 'super',
  'parry', 'evade', 'antiAir', 'signature2', 'signature3', 'crouch'];

// A recent normal must actually have landed. A block, another attack, a
// different round or missing evidence in the bounded log cancels the read.
// Separate attempts even when the first hold missed and its cooldown elapsed.
function recentContact(match, cpu, target, own, specs, dt, easy) {
  let hit, contactTick;
  for (let i = match.events.length - 1; i >= 0; i--) {
    const e = match.events[i];
    if (e.type === 'round-start' || e.type === 'round-end' || e.type === 'fight'
      || (match.tick - e.tick) * dt > (easy ? 9 : 6)) break;
    if (e.type === 'attack' && e.side === cpu.side && e.kind === grabKind) return null;
    if (contactTick) continue;
    if (e.attacker === cpu.side && e.side === target.side) {
      if (e.type !== 'hit' || hit || (match.tick - e.tick) * dt > 3) return null;
      hit = e;
    }
    if (e.type !== 'attack' || e.side !== cpu.side) continue;
    if (!hit || hit.id <= e.id || (e.kind !== 'light' && e.kind !== 'heavy')) return null;
    const spec = getXenoTrialsAttackV147(own, e.kind, specs[e.kind]);
    const age = (hit.tick - e.tick + 1) * dt;
    if (age < spec.startup || age >= spec.startup + spec.active
      || hit.damage !== Math.max(1, Math.round(spec.damage * own.power))) return null;
    contactTick = hit.tick;
  }
  return contactTick ?? null;
}

/** Only a fresh normal decision at repeated contact can begin the tell. The
 * ordinary CPU guard and the current observation then carry the commitment
 * through pauses and checkpoints. The player can leave, duck or interrupt the
 * ensuing windup. No homing, forced capture or private input inspection. */
export function getXenoTrialsGrabPlanV254(match, cpu, target, brain, specs, dt, decided, prior) {
  const difficulty = match?.config?.difficulty;
  if ((difficulty !== 'normal' && difficulty !== 'easy') || match.phase !== 'active' || match.paused
    || match.result || match.presentation?.blocksSimulation || match.grappleV153
    || match.opponentInputSourceV163 !== 'cpu' || match.config.activityV119 && match.config.activityV119.branch !== 'on-demand'
    || match.hordeV180 || match.coopV234 || match.operationV188 || match.tagV232
    || match.config.hordeV180 || match.config.coopV234 || match.config.operationV188
    || match.config.exhibitionV232?.mode === 'tag' || match.config.exhibitionV232?.controls === 'local'
    || match.config.rulesV119?.noSpecial || match.config.roundSeconds - match.timeRemaining < (match.config.rulesV119?.specialLockSeconds || 0)
    || dt !== 1 / 120 || !cpu?.previousInput || !cpu.rearmControls || !target || cpu.hp <= 0 || target.hp <= 0
    || cpu.attack || cpu.stun > 0 || cpu.y !== 0 || cpu.vy !== 0 || cpu.specialCooldown > 0
    || cpu.groundRecoveryV211 || cpu.movesetV207?.evade || cpu.movementV210 || isXenoTrialsParryingV208(match, cpu)
    || cpu.previousInput.heavy || cpu.rearmControls.heavy || cpu.rearmControls.guard || cpu.parryV208?.openingId
    || brain?.state !== 'COMMIT_ATTACK' || !brain.observation || brain.observation.projectileThreat
    || match.projectiles?.length || match.acidDropsV152?.length || match.acidPoolsV152?.length) return null;

  const observed = brain.observation, elapsed = match.tick - observed.tick;
  if (decided ? elapsed !== 0 : !(elapsed > 0 && cpu.guard && cpu.previousInput.guard)) return null;
  const own = getXenoTrialsFighterV96(cpu.id), grab = getXenoTrialsGroundGrabPairV212(own, getXenoTrialsFighterV96(target.id));
  if (!grab || !observed.grounded || observed.targetAirborne || !observed.overlap
    || observed.direction !== cpu.facing || observed.gap > grab.contactGap) return null;
  const profile = getXenoTrialsAIProfileV119(own), easy = difficulty === 'easy';
  const reaction = Math.min(.7, Math.max(.12, profile.reactionTime * (easy ? 1.6 : 1)));
  const reactionTicks = Math.ceil(reaction / dt);
  const tellTicks = Math.ceil(reactionTicks / 2);
  // A direct P2 can hold guard while the brain clock is suspended. Returning
  // control must not convert that borrowed guard into a CPU commitment.
  if (!profile.canGuard || elapsed > tellTicks || Math.abs(brain.decisionIn - (reaction - elapsed * dt)) > 1e-8
    || cpu.stamina < grab.spec.cost + (tellTicks - elapsed) * 5 * dt) return null;
  if (decided) {
    if (!prior?.grounded || !prior.overlap || prior.targetAirborne || prior.projectileThreat
      || prior.direction !== observed.direction || prior.gap > grab.contactGap || match.tick - prior.tick < reactionTicks
      || target.stun > 0 || target.groundRecoveryV211 || !Array.isArray(match.events)
      || !hasXenoTrialsGroundGrabContactV212(grab, getXenoTrialsBodyBoundsV105(cpu), getXenoTrialsBodyBoundsV105(target), cpu.facing)) return null;
    const contact = recentContact(match, cpu, target, own, specs, dt, easy);
    if (!contact || contact >= prior.tick) return null;
  }
  return { grabId: grab.id, reactionTicks, tellTicks, launchTick: observed.tick + tellTicks,
    input: elapsed === tellTicks ? grabInput : guard };
}

export function chooseXenoTrialsTacticsV254(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  const legacy = chooseXenoTrialsHardTacticsV253(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (legacy !== controls || !controls || (!controls.light && !controls.heavy)
    || otherActions.some(key => controls[key])) return legacy;
  return getXenoTrialsGrabPlanV254(match, cpu, target, brain, specs, dt, decided, prior)?.input ?? legacy;
}
