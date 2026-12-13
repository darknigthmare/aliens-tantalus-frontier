import { chooseXenoTrialsHardTacticsV209 } from './xeno-trials-ai-v209.js';
import { getXenoTrialsAIProfileV119 } from './xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V105 } from './xeno-trials-geometry-v105.js';
import { hasXenoTrialsGroundTraversalV208 } from './xeno-trials-moveset-v207.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';
import { XENO_TRIALS_GRAVITY_V210 } from './xeno-trials-movement-v210.js';

/** Original hard-difficulty tuning, not measured franchise timings. Reading a
 * projectile takes an existing AI observation and the ordinary hard reaction
 * interval after emission. A jump is
 * offered only when the ordinary gravity arc clears its entire physical path.
 * No player inputs, future emissions, hidden RNG or resource writes are used. */
export const XENO_TRIALS_ACID_JUMP_V248 = Object.freeze({ observationTicks: 2, hardReactionScale: .65, minimumStamina: 25,
  maximumPredictionTicks: 120, nativeStep: 1 / 120, bodyMargin: 9 });
const intent = (airborne, axis) => Object.freeze({ ...(!airborne ? { jump: true } : {}),
  ...(axis < 0 ? { left: true } : axis > 0 ? { right: true } : {}) });

/** Pure, bounded intent planner for one observed horizontal acid projectile.
 * Keeping a viable neutral/retreat axis until the object passes makes the
 * predicted gravity arc the actual one. Continuation uses visible geometry and
 * needs no extra checkpoint/brain state. Other situations retain legacy AI. */
export function getXenoTrialsAcidJumpPlanV248(match, cpu, target, brain, dt) {
  return getXenoTrialsHorizontalJumpPlanV248(match, cpu, target, brain, dt, acceptsAcid);
}
const acceptsAcid = shot => shot.style === 'acid';

/** Ordinary acid and pulse use the same swept horizontal collision, reaction
 * window, arena limits and gravity. Each tactic admits its own shot geometry. */
export function getXenoTrialsHorizontalJumpPlanV248(match, cpu, target, brain, dt, acceptsShot) {
  const tuning = XENO_TRIALS_ACID_JUMP_V248;
  if (!cpu || !target || !brain || !cpu.previousInput || !cpu.rearmControls || !Array.isArray(match?.projectiles)
    || match?.config?.difficulty !== 'hard' || match.phase !== 'active' || match.paused || match.result
    || match.presentation?.blocksSimulation || match.hordeV180 || match.coopV234 || match.tagV232 || match.operationV188
    || match.config.hordeV180 || match.config.coopV234 || match.config.operationV188
    || match.config.exhibitionV232?.mode === 'tag' || match.grappleV153
    || cpu?.hp <= 0 || target?.hp <= 0 || cpu?.attack || cpu?.stun > 0 || cpu?.movesetV207?.evade
    || cpu?.movementV210 || cpu?.groundRecoveryV211 || isXenoTrialsParryingV208(match, cpu)
    || cpu?.parryV208?.openingId || !Number.isFinite(dt) || Math.abs(dt - tuning.nativeStep) > 1e-10) return null;
  const definition = getXenoTrialsFighterV96(cpu.id);
  if (!definition || !(definition.jump > 0) || hasXenoTrialsGroundTraversalV208(definition)) return null;
  const profile = getXenoTrialsAIProfileV119(definition);
  if (!(profile.jumpUsage > 0)) return null;
  const airborne = cpu.y > 0 || cpu.vy > 0;
  if (!airborne && (cpu.stamina < tuning.minimumStamina || cpu.previousInput.jump || cpu.rearmControls.jump)) return null;
  const shots = match.projectiles?.filter(projectile => projectile.owner !== cpu.side && projectile.life > 0) || [];
  if (shots.length !== 1) return null;
  const shot = shots[0], vx = shot.vx ?? shot.direction * 560;
  if (shot.owner !== target.side || shot.signatureIdV147 || shot.ownerAssistInstanceV233
    || shot.vy || !Number.isFinite(vx) || vx === 0 || Math.sign(vx) !== -cpu.facing
    || ![shot.x, shot.y, shot.life, cpu.x, cpu.y, cpu.vy].every(Number.isFinite)) return null;
  const body = getXenoTrialsBodyBoundsV105(cpu), observed = brain?.observation;
  if (!(shot.y > 0 && shot.y < body.height) || !acceptsShot(shot, body)) return null;
  let reactionTicks = null, earliestEmissionTick = null;
  if (!airborne) {
    const launch = match.events?.find(event => event.id === shot.id + 1 && event.type === 'attack'
      && event.side === target.side && event.kind === 'special');
    if (!observed?.projectileThreat || observed.attack?.id !== shot.id || observed.attack.kind !== 'special'
      || observed.attack.age < observed.attack.startup || match.tick - observed.tick < tuning.observationTicks
      || !launch || !(shot.spec?.startup >= 0)) return null;
    reactionTicks = Math.max(tuning.observationTicks, Math.ceil(profile.reactionTime * tuning.hardReactionScale / dt));
    // This is a conservative lower bound derived from an already accepted
    // attack, not a prediction of a future shot. The physical object must exist.
    earliestEmissionTick = launch.tick + Math.ceil(shot.spec.startup / dt);
    if (match.tick - earliestEmissionTick < reactionTicks) return null;
  }
  const left = body.left - tuning.bodyMargin, right = body.right + tuning.bodyMargin;
  if (vx > 0 ? shot.x > right : shot.x < left) return null;
  const retreat = Math.sign(vx), existing = airborne ? cpu.previousInput : brain.input;
  const axis = Number(existing?.right === true) - Number(existing?.left === true);
  const choices = axis === retreat ? [retreat, 0] : [0, retreat];
  for (const candidate of choices) {
    let x = shot.x, cpuX = cpu.x, y = cpu.y, vy = cpu.vy, life = shot.life, firstContactTick = null;
    for (let tick = 1; tick <= tuning.maximumPredictionTicks; tick++) {
      if (life <= 0) break; // An expiring distant shot is not a jump opportunity.
      if (tick === 1 && !airborne) { y = .001; vy = definition.jump; }
      else { vy -= XENO_TRIALS_GRAVITY_V210 * dt; y = Math.max(0, y + vy * dt); }
      cpuX = Math.max(XENO_TRIALS_ARENA_V105.left, Math.min(XENO_TRIALS_ARENA_V105.right,
        cpuX + candidate * definition.speed * dt));
      const currentLeft = left + cpuX - cpu.x, currentRight = right + cpuX - cpu.x;
      const nextX = x + vx * Math.min(dt, life);
      const overlaps = Math.max(x, nextX) >= currentLeft && Math.min(x, nextX) <= currentRight;
      if (overlaps) {
        firstContactTick ??= tick;
        if (y <= shot.y) break;
      }
      x = nextX; life -= dt;
      if (vx > 0 ? x > currentRight : x < currentLeft) {
        if (firstContactTick) return Object.freeze({ projectileId: shot.id, observedTick: observed?.tick ?? null,
          firstContactTick, clearTick: tick, reactionTicks, earliestEmissionTick, axis: candidate,
          airborne, input: intent(airborne, candidate) });
        break;
      }
      if (y === 0) break;
    }
  }
  return null;
}

/** Preserve every existing hard technique's priority. The new intent replaces
 * only an ordinary base decision, and emits the same controls as a player. */
export function chooseXenoTrialsHardTacticsV248(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  if (!cpu || !target || !brain) return controls;
  const legacy = chooseXenoTrialsHardTacticsV209(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (legacy !== controls) return legacy;
  if (['light', 'heavy', 'special', 'super', 'parry', 'evade', 'antiAir', 'signature2', 'signature3']
    .some(action => controls[action] === true)) return legacy;
  return getXenoTrialsAcidJumpPlanV248(match, cpu, target, brain, dt)?.input || legacy;
}
