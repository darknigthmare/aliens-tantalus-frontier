import { chooseXenoTrialsHardTacticsV249 } from './xeno-trials-ai-v249.js';
import { getXenoTrialsAIProfileV119 } from './xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V105 } from './xeno-trials-geometry-v105.js';
import { hasXenoTrialsGroundTraversalV208 } from './xeno-trials-moveset-v207.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';
import { XENO_TRIALS_GRAVITY_V210 } from './xeno-trials-movement-v210.js';
import { getXenoTrialsSignatureV147, xenoTrialsSegmentContactV147 } from './xeno-trials-signatures-v147.js';

/** Ordinary hard reaction and resource discipline, not franchise timings.
 * Read an existing aimed projectile's fixed velocity/radius. The same native
 * segment collision and gravity determine whether a complete jump is safe. */
export const XENO_TRIALS_AIMED_JUMP_V250 = Object.freeze({ observationTicks: 2, hardReactionScale: .65,
  minimumStamina: 25, maximumPredictionTicks: 120, nativeStep: 1 / 120 });
const intent = (airborne, axis) => Object.freeze({ ...(!airborne ? { jump: true } : {}),
  ...(axis < 0 ? { left: true } : axis > 0 ? { right: true } : {}) });

/** Pure intent for a single admitted main aimed-acid signature. No input read,
 * future emission, homing, actor relocation or extra checkpoint state. The
 * standing counterfactual must really be threatened; expiry/floor misses alone
 * never establish a jump. Existing hazards and other modes keep legacy AI. */
export function getXenoTrialsAimedJumpPlanV250(match, cpu, target, brain, dt) {
  const tuning = XENO_TRIALS_AIMED_JUMP_V250;
  if (!cpu || !target || !brain || !cpu.previousInput || !cpu.rearmControls || !Array.isArray(match?.projectiles)
    || match?.config?.difficulty !== 'hard' || match.phase !== 'active' || match.paused || match.result
    || match.presentation?.blocksSimulation || match.hordeV180 || match.coopV234 || match.tagV232 || match.operationV188
    || match.config.hordeV180 || match.config.coopV234 || match.config.operationV188
    || match.config.exhibitionV232?.mode === 'tag' || match.grappleV153
    || cpu.hp <= 0 || target.hp <= 0 || cpu.attack || cpu.stun > 0 || cpu.movesetV207?.evade || cpu.movesetV207?.low
    || cpu.movementV210 || cpu.groundRecoveryV211 || isXenoTrialsParryingV208(match, cpu) || cpu.parryV208?.openingId
    || !Number.isFinite(dt) || Math.abs(dt - tuning.nativeStep) > 1e-10
    || match.acidPoolsV152?.some(pool => pool.owner !== cpu.side && match.tick < pool.expiresTick)
    || match.acidDropsV152?.some(drop => drop.owner !== cpu.side)) return null;
  const definition = getXenoTrialsFighterV96(cpu.id), signature = getXenoTrialsSignatureV147(getXenoTrialsFighterV96(target.id));
  if (!definition || !(definition.jump > 0) || hasXenoTrialsGroundTraversalV208(definition)
    || signature?.style !== 'aimed-acid') return null;
  const profile = getXenoTrialsAIProfileV119(definition), airborne = cpu.y > 0 || cpu.vy > 0;
  if (!(profile.jumpUsage > 0) || !airborne && (cpu.stamina < tuning.minimumStamina
    || cpu.previousInput.jump || cpu.rearmControls.jump)) return null;
  const shots = match.projectiles.filter(projectile => projectile.owner !== cpu.side && projectile.life > 0);
  if (shots.length !== 1) return null;
  const shot = shots[0], radius = shot.radiusV147;
  if (shot.owner !== target.side || shot.style !== 'acid' || shot.signatureIdV147 !== signature.id
    || shot.ownerAssistInstanceV233 || radius !== 7 || Math.sign(shot.vx) !== -cpu.facing
    || ![shot.x, shot.y, shot.vx, shot.vy, shot.life, cpu.x, cpu.y, cpu.vy].every(Number.isFinite)
    || Math.abs(Math.hypot(shot.vx, shot.vy) - signature.spec.projectileSpeed) > 1e-6) return null;
  const body = getXenoTrialsBodyBoundsV105(cpu), observed = brain.observation;
  if (shot.y < 0 || (shot.vx > 0 ? shot.x - radius > body.right : shot.x + radius < body.left)) return null;
  let reactionTicks = null, earliestEmissionTick = null;
  if (!airborne) {
    const launch = match.events?.find(event => event.id === shot.groupIdV147 + 1 && event.type === 'attack'
      && event.side === target.side && event.kind === 'special');
    if (!observed?.projectileThreat || observed.attack?.id !== shot.groupIdV147 || observed.attack.kind !== 'special'
      || observed.attack.age < observed.attack.startup || match.tick - observed.tick < tuning.observationTicks
      || !launch || !(shot.spec?.startup >= 0)) return null;
    reactionTicks = Math.max(tuning.observationTicks, Math.ceil(profile.reactionTime * tuning.hardReactionScale / dt));
    earliestEmissionTick = launch.tick + Math.ceil(shot.spec.startup / dt);
    if (match.tick - earliestEmissionTick < reactionTicks) return null;
  }
  const retreat = Math.sign(shot.vx), prior = airborne ? cpu.previousInput : brain.input;
  const axis = Number(prior?.right === true) - Number(prior?.left === true);
  for (const candidate of axis === retreat ? [retreat, 0] : [0, retreat]) {
    let x = shot.x, projectileY = shot.y, life = shot.life, cpuX = cpu.x, y = cpu.y, vy = cpu.vy, standingContactTick = null;
    for (let tick = 1; tick <= tuning.maximumPredictionTicks; tick++) {
      if (life <= dt) break;
      if (tick === 1 && !airborne) { y = .001; vy = definition.jump; }
      else { vy -= XENO_TRIALS_GRAVITY_V210 * dt; y = Math.max(0, y + vy * dt); }
      cpuX = Math.max(XENO_TRIALS_ARENA_V105.left, Math.min(XENO_TRIALS_ARENA_V105.right,
        cpuX + candidate * definition.speed * dt));
      const box = { ...body, left: body.left + cpuX - cpu.x, right: body.right + cpuX - cpu.x,
        bottom: body.bottom + y - cpu.y, top: body.top + y - cpu.y };
      const nextX = x + shot.vx * dt, nextY = projectileY + shot.vy * dt;
      if (nextY < 0 || xenoTrialsSegmentContactV147(x, projectileY, nextX, nextY, box, radius) !== null) break;
      const standing = { ...box, bottom: body.bottom - cpu.y, top: body.top - cpu.y };
      if (xenoTrialsSegmentContactV147(x, projectileY, nextX, nextY, standing, radius) !== null) standingContactTick ??= tick;
      x = nextX; projectileY = nextY; life -= dt;
      if (shot.vx > 0 ? x - radius > box.right : x + radius < box.left) {
        if (standingContactTick) return Object.freeze({ projectileId: shot.id, groupId: shot.groupIdV147,
          observedTick: observed?.tick ?? null, reactionTicks, earliestEmissionTick, standingContactTick,
          clearTick: tick, axis: candidate, airborne, input: intent(airborne, candidate) });
        break;
      }
      if (y === 0) break;
    }
  }
  return null;
}

/** All earlier specialized tactics and already engaged controls retain priority. */
export function chooseXenoTrialsHardTacticsV250(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  if (!match?.config || !cpu || !target || !brain || !controls) return controls;
  const legacy = chooseXenoTrialsHardTacticsV249(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (legacy !== controls || ['light', 'heavy', 'special', 'super', 'jump', 'parry', 'evade', 'antiAir', 'signature2', 'signature3']
    .some(action => controls[action] === true)) return legacy;
  return getXenoTrialsAimedJumpPlanV250(match, cpu, target, brain, dt)?.input || legacy;
}
