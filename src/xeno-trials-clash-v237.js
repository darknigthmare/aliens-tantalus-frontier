import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsBodyBoundsV105, getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsHurtBoundsV207, getXenoTrialsStrikeBandV207 } from './xeno-trials-moveset-v207.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';

/** A second conservative MIRE contact group, not an aerial move or canonical
 * power. Both native HEAVY melee attacks must already have collected opposite
 * impacts while both bodies are physically airborne. Light air-hit, anti-air,
 * ground/air mixtures, projectiles and other native actions remain ordinary.
 * The V233 resolver owns its unchanged timing, controls and original impact.
 */
export const XENO_TRIALS_AIR_CLASH_V237 = Object.freeze({ version: 237,
  compatibilityGroup: 'native-airborne-heavy', attackKind: 'heavy',
  configField: 'exhibitionV232.clashV233.airHeavyV237',
  evidence: 'original-mire-exhibition-rule', canonExact: false });

export function isXenoTrialsAirClashEnabledV237(match) {
  return match?.config?.exhibitionV232?.clashV233?.airHeavyV237 === true;
}

/** No position, velocity or attack is changed to make a ground-only contact
 * admissible. The native engine already enforces jump and groundedOnly gates. */
export function isXenoTrialsAirClashBusyV237(match, actor) {
  return !actor || actor.hp <= 0 || !Number.isFinite(actor.stamina) || actor.stamina < 0
    || !Number.isFinite(actor.x) || !Number.isFinite(actor.y) || actor.y <= 0 || !Number.isFinite(actor.vy)
    || actor.stun > 0 || actor.guard || actor.assistV232 || actor.movesetV207?.low
    || actor.movesetV207?.evade || actor.movementV210 || actor.groundRecoveryV211
    || isXenoTrialsParryingV208(match, actor) || match.tagV232?.teams?.[actor.side]?.transition;
}

/** Validate the SAME actual melee spec, facing, range and vertical band used
 * by collectAttack. Rejected pending impacts are committed normally by engine. */
export function isXenoTrialsAirHeavyContactV237(match, impact, attacker, target) {
  const attack = attacker?.attack, definition = getXenoTrialsFighterV96(attacker?.id);
  if (!isXenoTrialsAirClashEnabledV237(match) || !definition || isXenoTrialsAirClashBusyV237(match, attacker)
    || !target || target.y <= 0 || !attack || attack.kind !== 'heavy' || !Number.isInteger(attack.id)
    || impact?.from !== attacker || impact.to !== target || impact.meleeAttackIdV208 !== attack.id
    || impact.grappleCandidateV153 || ![-1, 1].includes(attack.facing) || impact.direction !== attack.facing
    || attacker.facing !== attack.facing || !Number.isFinite(attack.age)) return false;
  const spec = getXenoTrialsAttackV147(definition, 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
  if (!spec || spec.groundedOnly || attack.age < spec.startup || attack.age >= spec.startup + spec.active
    || impact.power !== definition.power || !impact.spec || Object.keys(impact.spec).length !== Object.keys(spec).length
    || Object.entries(spec).some(([key, value]) => impact.spec[key] !== value)
    || spec.projectileStyleV211 || spec.detonationV210 || spec.continuousV152 || spec.continuousV153) return false;
  const body = getXenoTrialsBodyBoundsV105(attacker), other = getXenoTrialsHurtBoundsV207(target);
  const band = getXenoTrialsStrikeBandV207(body, spec);
  return (other.center - body.center) * attack.facing >= 0
    && getXenoTrialsBodyGapV105(attacker, target, attack.facing) <= spec.reach * definition.reach
    && band.bottom <= other.top && other.bottom <= band.top;
}

/** The clash owns a frozen physics interval. Its opening positions and native
 * velocities stay intact until normal simulation resumes or the scene aborts.
 * A changed actor/position/velocity cannot inherit a stored aerial impact. */
export function isXenoTrialsAirClashHeldV237(match, active) {
  if (!isXenoTrialsAirClashEnabledV237(match)
    || active?.compatibilityGroupV237 !== XENO_TRIALS_AIR_CLASH_V237.compatibilityGroup) return false;
  return ['player', 'opponent'].every(side => {
    const actor = match.fighters.find(value => value.side === side), entry = active.sides?.[side];
    const held = entry?.airKinematicsV237;
    return actor && held && !isXenoTrialsAirClashBusyV237(match, actor)
      && actor.x === held.x && actor.y === held.y && actor.vy === held.vy
      && actor.attack?.kind === 'heavy' && actor.attack.age === entry.attackAgeV237
      && actor.facing === entry.impact.direction && actor.attack.facing === entry.impact.direction;
  });
}
