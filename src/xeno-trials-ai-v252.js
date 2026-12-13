import { chooseXenoTrialsHardTacticsV251 } from './xeno-trials-ai-v251.js';
import { getXenoTrialsAIProfileV119, getXenoTrialsProjectileThreatV149 } from './xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsSignatureV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsAlternateProjectileV211 } from './xeno-trials-signature-kit-v208.js';
import { hasXenoTrialsGroundTraversalV208 } from './xeno-trials-moveset-v207.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';
import { XENO_TRIALS_GRAVITY_V210 } from './xeno-trials-movement-v210.js';

const jump = Object.freeze({ jump: true });
const committed = ['left', 'right', 'jump', 'light', 'heavy', 'special', 'super',
  'parry', 'evade', 'antiAir', 'signature2', 'signature3', 'crouch'];

/** Replace a stationary guard only when a jump can clear the observed wave.
 * The other front must belong to that same impact and be travelling away.
 * Do not steer the fighter in the air or write any extra checkpoint state. */
export function getXenoTrialsWaveJumpPlanV252(match, cpu, target, brain, dt) {
  if (match?.config?.difficulty !== 'hard' || match.phase !== 'active' || match.paused || match.result
    || match.config.activityV119 && match.config.activityV119.branch !== 'on-demand'
    || match.hordeV180 || match.coopV234 || match.tagV232 || match.operationV188 || match.grappleV153
    || match.config.hordeV180 || match.config.coopV234 || match.config.operationV188
    || match.config.exhibitionV232?.mode === 'tag' || match.presentation?.blocksSimulation
    || !Array.isArray(match.projectiles) || !cpu?.previousInput || !cpu.rearmControls || !target
    || target.hp <= 0 || cpu.hp <= 0 || cpu.y !== 0 || cpu.vy !== 0 || cpu.stamina < 25
    || cpu.attack || cpu.stun > 0 || cpu.movesetV207?.low || cpu.movesetV207?.evade
    || cpu.previousInput.jump || cpu.rearmControls.jump || cpu.movementV210 || cpu.groundRecoveryV211
    || cpu.parryV208?.openingId || isXenoTrialsParryingV208(match, cpu)
    || brain?.state !== 'DEFEND' || !brain.observation?.projectileThreat || dt !== 1 / 120
    || match.acidDropsV152?.some(drop => drop.owner !== cpu.side)
    || match.acidPoolsV152?.some(pool => pool.owner !== cpu.side && match.tick < pool.expiresTick)) return null;
  const observed = brain.observation, attack = observed.attack;
  if (!attack || attack.age < attack.startup || match.tick - observed.tick < 2) return null;
  const waves = match.projectiles.filter(p => p.owner !== cpu.side && p.life > 0);
  if (waves.length !== 2) return null;
  const wave = waves.find(p => p.direction === -cpu.facing), outward = waves.find(p => p.direction === cpu.facing);
  if (!wave || !outward || wave.id === outward.id || wave.life !== outward.life) return null;
  const source = getXenoTrialsFighterV96(target.id), own = getXenoTrialsFighterV96(cpu.id);
  const move = attack.kind === 'special' ? getXenoTrialsSignatureV147(source)
    : getXenoTrialsAlternateProjectileV211(source, wave.signatureIdV147);
  if (move?.style !== 'ground-wave' || (move.kind ?? 'special') !== attack.kind
    || !own || !(own.jump > 0) || hasXenoTrialsGroundTraversalV208(own)) return null;
  const { spec } = move, radius = spec.projectileHeight / 2;
  if (waves.some(p => p.owner !== target.side || p.style !== 'ground-wave' || p.superIdV148 || p.ownerAssistInstanceV233
    || p.signatureIdV147 !== move.id || p.groupIdV147 !== attack.id || !Number.isFinite(p.x)
    || p.y !== radius || p.radiusV147 !== radius || p.vy !== 0 || p.vx !== p.direction * spec.projectileSpeed)) return null;
  const profile = getXenoTrialsAIProfileV119(own);
  const reactionTicks = Math.ceil(profile.reactionTime * .65 / dt);
  // Flight age follows the real remaining lifetime, including the emission step.
  const flightTicks = Math.round((spec.reach / spec.projectileSpeed - wave.life) / dt);
  if (!(profile.jumpUsage > 0) || flightTicks < reactionTicks || observed.tick <= match.tick - flightTicks) return null;
  const body = getXenoTrialsBodyBoundsV105(cpu);
  if (wave.direction > 0 ? outward.x + radius >= body.left : outward.x - radius <= body.right) return null;
  const threat = getXenoTrialsProjectileThreatV149(wave, cpu);
  if (!threat || spec.projectileSpeed <= own.speed) return null;
  // Even if the next decision sends the CPU towards the wave at full speed,
  // the earliest contact must be above its crest. The arc is concave, so the
  // other minimum is the final possible contact, including fractional expiry.
  const distance = threat.contactSeconds * spec.projectileSpeed;
  const first = Math.ceil(distance / (spec.projectileSpeed + own.speed) / dt) - 1;
  const last = Math.ceil(wave.life / dt) - 1;
  const height = ticks => .001 + own.jump * dt * ticks - XENO_TRIALS_GRAVITY_V210 * dt * dt * ticks * (ticks + 1) / 2;
  if (first <= 0 || first > last || Math.min(height(first), height(last)) <= wave.y + radius) return null;
  return Object.freeze({ input: jump, projectileId: wave.id, groupId: attack.id, signatureId: move.id,
    observedTick: observed.tick, reactionTicks, flightTicks, first, last });
}

export function chooseXenoTrialsHardTacticsV252(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  const legacy = chooseXenoTrialsHardTacticsV251(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (legacy !== controls || !controls?.guard || !match?.projectiles?.length
    || committed.some(action => controls[action])) return legacy;
  return getXenoTrialsWaveJumpPlanV252(match, cpu, target, brain, dt)?.input ?? legacy;
}
