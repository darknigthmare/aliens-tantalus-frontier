import { chooseXenoTrialsHardTacticsV252 } from './xeno-trials-ai-v252.js';
import { getXenoTrialsAIProfileV119 } from './xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_MOVE_CONTROLS_V207 } from './xeno-trials-moveset-v207.js';
import { getXenoTrialsParryReceiptV208, getXenoTrialsParryViewV208, isXenoTrialsParryingV208,
  XENO_TRIALS_PARRY_V208 as parry } from './xeno-trials-defense-v208.js';

const lead = Math.floor((parry.activeTicks - 1) / 2);
const maxPause = .15;
const cycleSeconds = spec => spec.startup + spec.active + spec.recovery;
const crouch = 1 << XENO_TRIALS_MOVE_CONTROLS_V207.indexOf('crouch');
const committed = ['left', 'right', 'jump', 'special', 'super',
  'parry', 'evade', 'antiAir', 'signature2', 'signature3', 'crouch'];

// Reconstruct two consecutive clean contacts from the existing round log.
// A whiff, block, different move, missing witness or late contact breaks the
// pattern. Freeze the history before even the slower third strike could begin:
// the same prediction must cost stamina if the player delays or never attacks.
function repeatedContacts(match, cpu, target, at, specs, dt) {
  const cutoff = at - Math.ceil(Math.max(specs.low.startup, specs.light.startup) / dt);
  let hit, second;
  for (let i = match.events.length - 1; i >= 0; i--) {
    const e = match.events[i];
    if (e.type === 'round-start' || e.type === 'round-end' || e.type === 'fight') return null;
    if (e.tick > cutoff) continue;
    if (e.attacker === target.side && e.side === cpu.side) {
      if (hit || e.type !== 'hit') return null;
      // Once the most recent contact is older than either supported cycle
      // plus the allowed pause, no earlier history can yield a live read.
      if (!second && at - e.tick > Math.ceil(Math.max(cycleSeconds(specs.low), cycleSeconds(specs.light)) / dt)
        + Math.ceil(maxPause / dt)) return null;
      hit = e;
    }
    if (e.type !== 'attack' || e.side !== target.side) continue;
    if (!hit || (e.kind !== 'light' && e.kind !== 'low') || hit.id <= e.id) return null;
    const source = getXenoTrialsFighterV96(target.id);
    const spec = getXenoTrialsAttackV147(source, e.kind, specs[e.kind]);
    if (hit.tick - e.tick + 1 !== Math.ceil(spec.startup / dt)
      || hit.damage !== Math.max(1, Math.round(spec.damage * source.power))) return null;
    if (second) {
      const period = second.tick - hit.tick;
      const cycle = Math.ceil(cycleSeconds(spec) / dt);
      const parryTick = second.tick + period - lead;
      if (second.kind !== e.kind || second.id <= hit.id || period < cycle
        || period > cycle + Math.ceil(maxPause / dt) || parryTick < at) return null;
      return { kind: e.kind, period, lastHitTick: second.tick, parryTick, reach: spec.reach * source.reach };
    }
    second = { tick: hit.tick, id: e.id, kind: e.kind };
    hit = null;
  }
  return null;
}

/** Hard free duel. The first decision uses old contacts and visible spacing.
 * A follow-up requires a real parry receipt and enough recovery time after a
 * full reaction delay. All actions go through the ordinary fighter controls. */
export function getXenoTrialsCadencePlanV253(match, cpu, target, brain, specs, dt) {
  if (match?.config?.difficulty !== 'hard' || match.phase !== 'active' || match.result || match.paused
    || match.config.activityV119 && match.config.activityV119.branch !== 'on-demand'
    || match.hordeV180 || match.coopV234 || match.operationV188 || match.tagV232 || match.grappleV153
    || match.config.hordeV180 || match.config.coopV234 || match.config.operationV188
    || match.config.exhibitionV232?.mode === 'tag' || match.presentation?.blocksSimulation
    || match.opponentInputSourceV163 === 'direct' || dt !== 1 / 120 || !Array.isArray(match.events)
    || match.events.length < 4 || !cpu?.previousInput || !cpu.rearmControls || !(target?.stats?.hits >= 2)
    || cpu.hp <= 0 || target.hp <= 0 || cpu.y !== 0 || target.y !== 0 || cpu.vy !== 0 || target.vy !== 0
    || cpu.attack || cpu.stun > 0 || cpu.groundRecoveryV211 || cpu.movesetV207?.evade || cpu.movementV210
    || cpu.facing !== -target.facing || (target.x - cpu.x) * cpu.facing <= 0
    || !brain?.observation || brain.observation.projectileThreat || match.projectiles?.length
    || match.acidDropsV152?.length || match.acidPoolsV152?.length) return null;

  const holding = isXenoTrialsParryingV208(match, cpu);
  const counter = cpu.parryV208?.openingId;
  const started = counter ? cpu.parryV208.readyTick - parry.cooldownTicks : holding ? cpu.parryV208.started : null;
  const pattern = repeatedContacts(match, cpu, target, started ?? match.tick, specs, dt);
  if (!pattern || started !== null && pattern.parryTick !== started
    || brain.observation.tick <= pattern.lastHitTick || brain.observation.tick > match.tick) return null;
  const own = getXenoTrialsFighterV96(cpu.id), profile = getXenoTrialsAIProfileV119(own);
  const reactionTicks = Math.ceil(profile.reactionTime * .65 / dt);
  const wait = pattern.parryTick - match.tick;
  if (!profile.canGuard || (started ?? match.tick) - pattern.lastHitTick < reactionTicks || wait > reactionTicks) return null;
  const gap = getXenoTrialsBodyGapV105(cpu, target, cpu.facing);

  if (counter) {
    const receipt = getXenoTrialsParryReceiptV208(match, cpu);
    if (!receipt || match.tick - receipt.tick !== reactionTicks || receipt.attackIdV208 !== target.attack?.id
      || target.attack.kind !== pattern.kind || !target.attack.hit || cpu.previousInput.light || cpu.rearmControls.light) return null;
    const incoming = getXenoTrialsAttackV147(getXenoTrialsFighterV96(target.id), pattern.kind, specs[pattern.kind]);
    const light = getXenoTrialsAttackV147(own, 'light', specs.light);
    const remaining = cycleSeconds(incoming) - target.attack.age;
    if (cpu.stamina < light.cost || gap > light.reach * own.reach || light.startup + dt > remaining) return null;
    return { ...pattern, reactionTicks, input: { light: true } };
  }

  const low = pattern.kind === 'low';
  if (low && (cpu.movesetV207?.rearm & crouch)) return null;
  if (!holding && (cpu.stamina < 25 + 5 * wait * dt || gap > pattern.reach || cpu.parryV208?.held || cpu.parryV208?.rearm
    || !getXenoTrialsParryViewV208(match, cpu).ready)) return null;
  // Telegraph the read with a short, paid guard before the parry. Only
  // unlaunched normals may give way to it. The posture expires on a miss.
  if (wait > 0) {
    if (cpu.rearmControls.guard) return null;
    return { ...pattern, reactionTicks, input: low ? { guard: true, crouch: true } : { guard: true } };
  }
  return { ...pattern, reactionTicks, input: low ? { parry: true, crouch: true } : { parry: true } };
}

export function chooseXenoTrialsHardTacticsV253(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  const legacy = chooseXenoTrialsHardTacticsV252(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (legacy !== controls || !controls || committed.some(action => controls[action])) return legacy;
  return getXenoTrialsCadencePlanV253(match, cpu, target, brain, specs, dt)?.input ?? legacy;
}
