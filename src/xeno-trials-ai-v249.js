import { chooseXenoTrialsHardTacticsV248 } from './xeno-trials-ai-v248.js';
import { getXenoTrialsAIProfileV119 } from './xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsLowScaleV207, XENO_TRIALS_MOVE_CONTROLS_V207 } from './xeno-trials-moveset-v207.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';

/** Ordinary hard reaction tuning. Crouch changes the native hurtbox immediately,
 * but the decision still waits for an emitted, observed projectile and the full
 * existing hard reaction interval. No resource or simulation state is written. */
export const XENO_TRIALS_PULSE_DUCK_V249 = Object.freeze({ observationTicks: 2, hardReactionScale: .65,
  nativeStep: 1 / 120, bodyMargin: 9, maximumPredictionTicks: 120 });
const crouchControl = 1 << XENO_TRIALS_MOVE_CONTROLS_V207.indexOf('crouch');
const duck = Object.freeze({ crouch: true });

/** Read-only plan for one horizontal pulse which would hit the standing body
 * but clears its ordinary low posture. Admission follows geometry, not a caste
 * name. Stop moving while low so the predicted full passage is the real one;
 * release as soon as the exact object has cleared, disappeared or changed. */
export function getXenoTrialsPulseDuckPlanV249(match, cpu, target, brain, dt) {
  const tuning = XENO_TRIALS_PULSE_DUCK_V249;
  if (!cpu || !target || !brain || !cpu.previousInput || !cpu.rearmControls || !Array.isArray(match?.projectiles)
    || match?.config?.difficulty !== 'hard' || match.phase !== 'active' || match.paused || match.result
    || match.presentation?.blocksSimulation || match.hordeV180 || match.coopV234 || match.tagV232 || match.operationV188
    || match.config.hordeV180 || match.config.coopV234 || match.config.operationV188
    || match.config.exhibitionV232?.mode === 'tag' || match.grappleV153
    || cpu.hp <= 0 || target.hp <= 0 || cpu.y !== 0 || cpu.vy !== 0 || cpu.attack || cpu.stun > 0
    || cpu.movesetV207?.evade || cpu.movementV210 || cpu.groundRecoveryV211
    || (cpu.movesetV207?.rearm & crouchControl) || isXenoTrialsParryingV208(match, cpu) || cpu.parryV208?.openingId
    || !Number.isFinite(dt) || Math.abs(dt - tuning.nativeStep) > 1e-10) return null;
  const definition = getXenoTrialsFighterV96(cpu.id);
  if (!definition) return null;
  const shots = match.projectiles.filter(projectile => projectile.owner !== cpu.side && projectile.life > 0);
  if (shots.length !== 1) return null;
  const shot = shots[0], vx = shot.vx ?? shot.direction * 560;
  if (shot.owner !== target.side || shot.style !== 'pulse' || shot.signatureIdV147 || shot.ownerAssistInstanceV233
    || shot.vy || !Number.isFinite(vx) || vx === 0 || Math.sign(vx) !== -cpu.facing
    || ![shot.x, shot.y, shot.life, cpu.x].every(Number.isFinite)) return null;
  const body = getXenoTrialsBodyBoundsV105(cpu), lowTop = body.bottom + body.height * getXenoTrialsLowScaleV207(body);
  if (!(shot.y > lowTop && shot.y <= body.top)) return null;
  const left = body.left - tuning.bodyMargin, right = body.right + tuning.bodyMargin;
  const entryDistance = vx > 0 ? left - shot.x : shot.x - right;
  const clearDistance = vx > 0 ? right - shot.x : shot.x - left;
  const clearTicks = Math.floor(clearDistance / Math.abs(vx) / dt) + 1;
  if (!(clearTicks > 0 && clearTicks <= tuning.maximumPredictionTicks && clearTicks * dt < shot.life)
    || !cpu.movesetV207?.low && entryDistance < 0) return null;
  const observed = brain.observation;
  let reactionTicks = null, earliestEmissionTick = null;
  if (!cpu.movesetV207?.low) {
    const launch = match.events?.find(event => event.id === shot.id + 1 && event.type === 'attack'
      && event.side === target.side && event.kind === 'special');
    if (!observed?.projectileThreat || observed.attack?.id !== shot.id || observed.attack.kind !== 'special'
      || observed.attack.age < observed.attack.startup || match.tick - observed.tick < tuning.observationTicks
      || !launch || !(shot.spec?.startup >= 0)) return null;
    const profile = getXenoTrialsAIProfileV119(definition);
    reactionTicks = Math.max(tuning.observationTicks, Math.ceil(profile.reactionTime * tuning.hardReactionScale / dt));
    earliestEmissionTick = launch.tick + Math.ceil(shot.spec.startup / dt);
    if (match.tick - earliestEmissionTick < reactionTicks) return null;
  }
  return Object.freeze({ projectileId: shot.id, observedTick: observed?.tick ?? null, reactionTicks, earliestEmissionTick,
    entryTicks: Math.max(1, Math.ceil(entryDistance / Math.abs(vx) / dt)), clearTicks, lowTop, standingTop: body.top,
    continuing: Boolean(cpu.movesetV207?.low), input: duck });
}

/** Existing specialized tactics and already engaged attacks keep priority. */
export function chooseXenoTrialsHardTacticsV249(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  if (!match?.config || !cpu || !target || !brain || !controls) return controls;
  const legacy = chooseXenoTrialsHardTacticsV248(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (legacy !== controls || ['light', 'heavy', 'special', 'super', 'jump', 'parry', 'evade', 'antiAir', 'signature2', 'signature3']
    .some(action => controls[action] === true)) return legacy;
  return getXenoTrialsPulseDuckPlanV249(match, cpu, target, brain, dt)?.input || legacy;
}
