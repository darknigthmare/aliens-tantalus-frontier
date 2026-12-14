import { chooseXenoTrialsTacticsV255 } from './xeno-trials-ai-v255.js';
import { getXenoTrialsAIProfileV119 } from './xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { XENO_TRIALS_MOVE_CONTROLS_V207 } from './xeno-trials-moveset-v207.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';

const profiles = new Set(['warrior', 'drone', 'guardian', 'synth', 'synth-melee']);
const reserved = ['guard', 'jump', 'left', 'right', 'special', 'super', 'parry', 'evade',
  'antiAir', 'signature2', 'signature3', 'crouch'];
const crouch = 1 << XENO_TRIALS_MOVE_CONTROLS_V207.indexOf('crouch');
const windup = Object.freeze({ crouch: true });
const sweep = Object.freeze({ crouch: true, light: true });

// Demand two distinct, consecutive blocked normals. A missed swing, a
// counterattack, an intervening hit or the start of another round resets the
// read. A receipt proves a block, not the height of the previous guard.
function recentBlocks(match, cpu, target, own, specs, dt, hard) {
  let block, lastBlock, confirmed = false;
  for (let i = match.events.length - 1; i >= 0; i--) {
    const e = match.events[i];
    if (e.type === 'fight' || e.type === 'round-start' || e.type === 'round-end'
      || (match.tick - e.tick) * dt > 4) break;
    // Even a whiff spends this opportunity. Do not loop the same trap.
    if (e.type === 'attack' && e.side === cpu.side && e.kind === 'low'
      && (match.tick - e.tick) * dt < (hard ? 2.5 : 4)) return null;
    if (confirmed) continue;
    if (e.type === 'block' && e.side === target.side && e.attacker === cpu.side) {
      if (block || lastBlock && e.tick >= lastBlock.tick || !Number.isInteger(e.damage) || e.damage <= 0) return null;
      block = e;
      continue;
    }
    if (e.type !== 'attack' || e.side !== cpu.side || !block || e.id + 1 !== block.id
      || (e.kind !== 'light' && e.kind !== 'heavy')) return null;
    const spec = getXenoTrialsAttackV147(own, e.kind, specs[e.kind]);
    const age = (block.tick - e.tick + 1) * dt;
    if (!spec || !(age >= spec.startup && age < spec.startup + spec.active) || block.damage >= spec.damage) return null;
    if (lastBlock) confirmed = true;
    else lastBlock = block;
    block = null;
  }
  return confirmed ? lastBlock.tick : null;
}

const inLane = (view, facing) => view?.grounded && view.overlap && !view.targetAirborne
  && !view.projectileThreat && !view.attack && view.direction === facing;

/** Read a stationary defender after two blocks and one full reaction
 * interval. Commit to an unguarded crouch so P1 can switch guard, escape
 * or interrupt. The existing posture and decision clock carry the tell
 * through checkpoints and replay seeks. */
export function getXenoTrialsSweepPlanV256(match, cpu, target, brain, specs, dt, decided, prior) {
  const hard = match?.config?.difficulty === 'hard';
  if ((!hard && match?.config?.difficulty !== 'normal') || dt !== 1 / 120
    || match.phase !== 'active' || match.result || match.paused || match.presentation?.blocksSimulation
    || match.opponentInputSourceV163 !== 'cpu' || match.config.activityV119 && match.config.activityV119.branch !== 'on-demand'
    || match.hordeV180 || match.coopV234 || match.operationV188 || match.tagV232 || match.grappleV153
    || match.config.hordeV180 || match.config.coopV234 || match.config.operationV188
    || match.config.exhibitionV232?.mode === 'tag' || match.config.exhibitionV232?.controls === 'local'
    || match.projectiles?.length || match.acidPoolsV152?.length || match.acidDropsV152?.length
    || !cpu?.previousInput || !cpu.rearmControls || !target || cpu.hp <= 0 || target.hp <= 0
    || cpu.y !== 0 || cpu.vy !== 0 || cpu.stun > 0 || cpu.attack || cpu.guard || cpu.groundRecoveryV211
    || cpu.movementV210 || cpu.movesetV207?.evade || (cpu.movesetV207?.rearm & crouch)
    || cpu.previousInput.light || cpu.rearmControls.light || cpu.parryV208?.openingId || isXenoTrialsParryingV208(match, cpu)
    || brain?.state !== 'COMMIT_ATTACK' || !inLane(brain.observation, cpu.facing)) return null;

  const observed = brain.observation, elapsed = match.tick - observed.tick;
  if (decided ? elapsed !== 0 || cpu.movesetV207?.low || (cpu.movesetV207?.held & crouch)
    : !(elapsed > 0 && cpu.movesetV207?.low && (cpu.movesetV207.held & crouch))) return null;

  const own = getXenoTrialsFighterV96(cpu.id);
  if (!own) return null;
  const profile = getXenoTrialsAIProfileV119(own);
  if (!profiles.has(profile.aiProfile) || profile.behaviorStatus !== 'adapted') return null;
  const spec = getXenoTrialsAttackV147(own, 'low', specs.low);
  const reaction = Math.min(.7, Math.max(.12, profile.reactionTime * (hard ? .65 : 1)));
  const reactionTicks = Math.ceil(reaction / dt), tellTicks = Math.ceil(reactionTicks * (hard ? .4 : .5));
  // Direct P2 suspends the CPU clock. A borrowed crouch must never complete
  // an interrupted tell, even if the second player held the same posture.
  if (!spec || cpu.stamina < spec.cost || elapsed > tellTicks || observed.gap > spec.reach * own.reach
    || Math.abs(brain.decisionIn - (reaction - elapsed * dt)) > 1e-8) return null;
  const launchTick = observed.tick + tellTicks;
  if (!decided) return { launchTick, input: elapsed === tellTicks ? sweep : windup };

  if (!target.guard || target.movesetV207?.low || target.facing !== -cpu.facing || target.y !== 0
    || target.vy !== 0 || target.stun > 0 || target.groundRecoveryV211
    || !inLane(prior, cpu.facing) || !Array.isArray(match.events) || match.events.length < 4
    || !(observed.tick - prior.tick >= reactionTicks && observed.tick - prior.tick <= reactionTicks + 1)
    || prior.gap !== observed.gap || prior.roomBehind !== observed.roomBehind
    || (target.x - cpu.x) * cpu.facing <= 0
    || getXenoTrialsBodyGapV105(cpu, target, cpu.facing) > spec.reach * own.reach) return null;
  const lastBlock = recentBlocks(match, cpu, target, own, specs, dt, hard);
  if (lastBlock === null || lastBlock >= prior.tick || (match.tick - lastBlock) * dt > 1.5) return null;
  return { lastBlock, reactionTicks, launchTick, input: windup };
}

export function chooseXenoTrialsTacticsV256(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  const legacy = chooseXenoTrialsTacticsV255(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (legacy !== controls || !controls || (!controls.light && !controls.heavy)
    || reserved.some(key => controls[key])) return legacy;
  return getXenoTrialsSweepPlanV256(match, cpu, target, brain, specs, dt, decided, prior)?.input ?? legacy;
}
