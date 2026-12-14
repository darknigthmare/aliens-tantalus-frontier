import { chooseXenoTrialsTacticsV254 } from './xeno-trials-ai-v254.js';
import { getXenoTrialsAIProfileV119 } from './xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsHurtBoundsV207, getXenoTrialsStrikeBandV207,
  XENO_TRIALS_MOVE_CONTROLS_V207 } from './xeno-trials-moveset-v207.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';
import { XENO_TRIALS_GRAVITY_V210 as gravity } from './xeno-trials-movement-v210.js';

const profiles = new Set(['warrior', 'drone', 'guardian', 'synth', 'synth-melee']);
const states = new Set(['APPROACH', 'PROBE', 'COMMIT_ATTACK']);
const committed = ['guard', 'jump', 'special', 'super', 'parry', 'evade', 'antiAir', 'signature2', 'signature3', 'crouch'];
const antiAir = 1 << XENO_TRIALS_MOVE_CONTROLS_V207.indexOf('antiAir');
const signal = Object.freeze({ guard: true });
const swing = Object.freeze({ antiAir: true });

// Distance of the opponent's near edge from the wall behind the CPU. A
// pursuing CPU can reduce the gap without the jumper moving towards it.
const edge = view => view.roomBehind + view.frontOffset + view.gap;
function intercept(cpu, target, own, spec, closing, wait, dt, hard) {
  const body = getXenoTrialsBodyBoundsV105(cpu), hurt = getXenoTrialsHurtBoundsV207(target);
  const band = getXenoTrialsStrikeBandV207(body, spec), reach = spec.reach * own.reach;
  const gap = cpu.facing > 0 ? hurt.left - body.right : body.left - hurt.right;
  const centers = (hurt.center - body.center) * cpu.facing;
  // P1 already moved this tick. Advance only the remaining steps, using the
  // same semi-implicit gravity and accumulated attack age as the engine.
  let y = target.y, vy = target.vy, age = 0;
  for (let offset = 1; age < spec.startup + spec.active; offset++) {
    vy -= gravity * dt;
    y += vy * dt;
    if (y <= 0 || centers <= offset * closing) return null;
    if (offset < wait) continue;
    age += dt;
    if (age < spec.startup) continue;
    if (age >= spec.startup + spec.active) return null;
    if (y <= band.top && y + hurt.height >= band.bottom && gap - offset * closing <= reach)
      return vy < 0 ? offset : null;
    // Standard commits only for a clear first active frame. Advanced can
    // time a later intersection within the same finite active window.
    if (!hard) return null;
  }
  return null;
}

function recentlyTried(match, cpu, hard, dt) {
  for (let i = match.events.length - 1; i >= 0; i--) {
    const event = match.events[i];
    if (event.type === 'round-start' || event.type === 'fight' || (match.tick - event.tick) * dt >= (hard ? 1 : 2)) break;
    if (event.type === 'attack' && event.side === cpu.side && event.kind === 'anti-air') return true;
  }
  return false;
}

/** Two visible airborne samples commit a grounded defender to one paid
 * guard, then a normal anti-air. Its timing does not follow a feint. The
 * existing decision clock and held guard survive pauses and checkpoints. */
export function getXenoTrialsJumpInPlanV255(match, cpu, target, brain, specs, dt, decided, prior) {
  const hard = match?.config?.difficulty === 'hard';
  if ((!hard && match?.config?.difficulty !== 'normal') || dt !== 1 / 120
    || match.phase !== 'active' || match.paused || match.result || match.presentation?.blocksSimulation
    || match.opponentInputSourceV163 !== 'cpu' || match.config.activityV119 && match.config.activityV119.branch !== 'on-demand'
    || match.hordeV180 || match.coopV234 || match.operationV188 || match.tagV232 || match.grappleV153
    || match.config.hordeV180 || match.config.coopV234 || match.config.operationV188
    || match.config.exhibitionV232?.mode === 'tag' || match.config.exhibitionV232?.controls === 'local'
    || match.projectiles?.length || match.acidPoolsV152?.length || match.acidDropsV152?.length
    || !cpu?.previousInput || !cpu.rearmControls || !target || cpu.hp <= 0 || target.hp <= 0
    || cpu.y !== 0 || cpu.vy !== 0 || cpu.stun > 0 || cpu.attack || cpu.movementV210 || cpu.groundRecoveryV211
    || cpu.movesetV207?.evade || cpu.movesetV207?.low || ((cpu.movesetV207?.held | cpu.movesetV207?.rearm) & antiAir)
    || cpu.rearmControls.guard || cpu.parryV208?.openingId || isXenoTrialsParryingV208(match, cpu)
    || !states.has(brain?.state) || !brain.observation?.targetAirborne || !brain.observation.grounded
    || brain.observation.projectileThreat || brain.observation.direction !== cpu.facing) return null;
  const observed = brain.observation, elapsed = match.tick - observed.tick;
  if (decided ? elapsed !== 0 || cpu.guard : !(elapsed > 0 && cpu.guard && cpu.previousInput.guard)) return null;
  const own = getXenoTrialsFighterV96(cpu.id), profile = getXenoTrialsAIProfileV119(own);
  if (!profile.canGuard || !profiles.has(profile.aiProfile) || profile.behaviorStatus !== 'adapted'
    || hard && own.id === 'synth-guard') return null; // Keep the V209 specialist's original timing.
  const spec = getXenoTrialsAttackV147(own, 'anti-air', specs['anti-air']);
  const reaction = Math.min(.7, Math.max(.12, profile.reactionTime * (hard ? .65 : 1)));
  const reactionTicks = Math.ceil(reaction / dt), tellTicks = Math.ceil(reactionTicks * .3);
  if (!spec || elapsed > tellTicks || cpu.stamina < spec.cost + (tellTicks - elapsed) * 5 * dt
    || Math.abs(brain.decisionIn - (reaction - elapsed * dt)) > 1e-8) return null;
  const launchTick = observed.tick + tellTicks;
  if (!decided) return { launchTick, input: elapsed === tellTicks ? swing : signal };

  const span = observed.tick - prior?.tick;
  if (!prior?.targetAirborne || prior.projectileThreat || !prior.grounded || prior.direction !== observed.direction
    || !(span >= reactionTicks && span <= reactionTicks + 1) || target.y <= 0
    || !Array.isArray(match.events) || recentlyTried(match, cpu, hard, dt)) return null;
  const speed = getXenoTrialsFighterV96(target.id)?.speed * dt;
  const closing = (edge(prior) - edge(observed)) / span;
  if (!(closing >= speed * (hard ? .5 : .75) && closing <= speed + 1e-8)) return null;
  const contact = intercept(cpu, target, own, spec, closing, tellTicks, dt, hard);
  if (contact === null) return null;
  return { launchTick, contactTick: match.tick + contact, reactionTicks, closing, input: signal };
}

export function chooseXenoTrialsTacticsV255(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  const legacy = chooseXenoTrialsTacticsV254(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (legacy !== controls || !controls || !brain?.observation?.targetAirborne
    || committed.some(action => controls[action]) || (controls.left || controls.right) && brain.state !== 'APPROACH') return legacy;
  return getXenoTrialsJumpInPlanV255(match, cpu, target, brain, specs, dt, decided, prior)?.input ?? legacy;
}
