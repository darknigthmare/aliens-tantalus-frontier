import { isXenoTrialsGrappledV153 } from './xeno-trials-grapple-v153.js';
import { getXenoTrialsAcidEscapeV152 } from './xeno-trials-acid-pools-v152.js';
import { getXenoTrialsSuperReadinessV148 } from './xeno-trials-supers-v148.js';
import { getXenoTrialsPhysicalSuper } from './xeno-trials-super-kits-v209.js';
import { getXenoTrialsActiveStrikeV210 } from './xeno-trials-super-kits-v210.js';
import { getXenoTrialsHurtBoundsV207, getXenoTrialsStrikeBandV207 } from './xeno-trials-moveset-v207.js';
import { resolveEnemyBehaviorV119 } from './enemy-behavior-registry-v119.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { hasXenoTrialsFlightV251 } from './xeno-trials-flight-v251.js';
import { getXenoTrialsBodyBoundsV105, getXenoTrialsBodyGapV105, XENO_TRIALS_ARENA_V105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsAttackV147, getXenoTrialsSpecialStyleV147, xenoTrialsSegmentContactV147 } from './xeno-trials-signatures-v147.js';

export const XENO_TRIALS_AI_STATES_V119 = Object.freeze(['OBSERVE', 'APPROACH', 'PROBE', 'PRESSURE', 'RETREAT', 'EVADE', 'DEFEND', 'PUNISH', 'COMMIT_ATTACK', 'RECOVERY', 'REPOSITION', 'SPECIAL_SETUP']);
const empty = () => ({ left: false, right: false, jump: false, guard: false, light: false, heavy: false, special: false, super: false });
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export function getXenoTrialsAIProfileV119(definition) {
  const resolved = resolveEnemyBehaviorV119({ ...definition, id: definition.profileId, biology: definition.family });
  const profile = { ...resolved.trials, aiProfile: resolved.aiProfile, behaviorStatus: resolved.behaviorStatus };
  // Arena attacks are known gameplay mechanics, not evidence of a species' lore.
  const style = getXenoTrialsSpecialStyleV147(definition);
  const ranged = ['pulse', 'acid', 'flame', 'acid-cluster', 'aimed-acid'].includes(style);
  if (ranged) Object.assign(profile, { preferredRange: getXenoTrialsSpecialStyleV147(definition) === 'flame' ? 150 : 275, minimumRange: getXenoTrialsSpecialStyleV147(definition) === 'flame' ? 45 : 110,
    // A cone is not a projectile. Its real, unscaled reach is the shared attack
    // contract, so the Incinerator must close instead of firing beyond 190 px.
    maximumRange: getXenoTrialsSpecialStyleV147(definition) === 'flame' ? getXenoTrialsAttackV147(definition, 'special', {}).reach
      : Math.min(580, getXenoTrialsAttackV147(definition, 'special', { reach: 580 }).reach), specialUsage: .8 });
  if (['ram', 'pounce', 'leap', 'ground-wave', 'detonation', 'tail-sweep'].includes(getXenoTrialsSpecialStyleV147(definition))) profile.specialUsage = Math.max(profile.specialUsage, .7);
  if (definition.role === 'tank') profile.jumpUsage = 0;
  return Object.freeze({ ...profile, ranged, canGuard: profile.guardProbability > 0, jumpUsage: definition.role === 'tank' ? 0 : profile.jumpUsage });
}
export function createXenoTrialsBrainV119() {
  return { schema: 119, state: 'OBSERVE', stateTime: 0, decisionIn: 0, input: empty(), observation: null,
    guardRemaining: 0, lastAttackId: null, decisions: 0, stateVisits: { OBSERVE: 1 } };
}
const transition = (brain, state) => {
  if (brain.state !== state) { brain.state = state; brain.stateTime = 0; brain.stateVisits[state] = (brain.stateVisits[state] || 0) + 1; }
};
/** Earliest possible contact with the observed body, not predicted inputs.
 * Uses the same segment and floor tests as projectile collision. This lets a
 * defender notice descending acid before it reaches body height, without
 * reacting to shots flying away or expiring before contact. No state changes. */
export function getXenoTrialsProjectileThreatV149(projectile, defender, horizon = .5) {
  if (!projectile || projectile.owner === defender?.side || !(projectile.life > 0)
    || !defender || defender.hp <= 0 || !Number.isFinite(horizon) || horizon <= 0) return null;
  const vx = projectile.vx ?? projectile.direction * 560, vy = projectile.vy || 0;
  const span = Math.min(projectile.life, horizon, .75);
  if (![projectile.x, projectile.y, vx, vy, span, defender.x, defender.y].every(Number.isFinite)) return null;
  const body = getXenoTrialsBodyBoundsV105(defender);
  const x1 = projectile.x + vx * span, y1 = projectile.y + vy * span;
  const signature = Boolean(projectile.signatureIdV147);
  const box = signature ? body : { ...body, left: body.left - 9, right: body.right + 9 };
  const contact = xenoTrialsSegmentContactV147(projectile.x, projectile.y, x1, y1, box,
    signature ? projectile.radiusV147 : 0);
  if (contact === null) return null;
  const floor = signature && y1 < 0 && projectile.y >= 0 ? projectile.y / (projectile.y - y1) : Infinity;
  if (contact > floor || signature && projectile.y < 0) return null;
  return { id: projectile.id, contactSeconds: contact * span };
}
function observe(match, specs) {
  const [target, cpu] = match.fighters, own = getXenoTrialsFighterV96(cpu.id), other = getXenoTrialsFighterV96(target.id);
  const selfBody = getXenoTrialsBodyBoundsV105(cpu), targetBody = getXenoTrialsBodyBoundsV105(target);
  const direction = targetBody.center >= selfBody.center ? 1 : -1;
  const gap = Math.max(0, getXenoTrialsBodyGapV105(cpu, target, direction));
  const overlap = selfBody.bottom <= targetBody.top && targetBody.bottom <= selfBody.top;
  const shotY = cpu.y + selfBody.height * .55;
  const coneSpread = own.special === 'flame' ? 12 + getXenoTrialsAttackV147(own, 'special', {}).reach * .22 : 0;
  const aimed = ['acid-cluster', 'aimed-acid'].includes(getXenoTrialsSpecialStyleV147(own));
  const lane = aimed ? Math.hypot(gap, targetBody.bottom + targetBody.height * .5 - shotY)
    < getXenoTrialsAttackV147(own, 'special', specs.special).reach - 10
    : shotY + coneSpread >= targetBody.bottom && shotY - coneSpread <= targetBody.top;
  const attackSpec = target.attack ? getXenoTrialsAttackV147(other, target.attack.kind, specs[target.attack.kind]) : null;
  const attack = target.attack ? { id: target.attack.id, kind: target.attack.kind, age: target.attack.age,
    startup: attackSpec.startup, active: attackSpec.active, recovery: attackSpec.recovery,
    reach: attackSpec.reach * other.reach, facing: target.attack.facing } : null;
  const projectileThreat = match.projectiles.some(p => getXenoTrialsProjectileThreatV149(p, cpu) !== null);
  return { gap, direction, overlap, lane, attack, projectileThreat, targetAirborne: target.y > 1,
    frontOffset: direction > 0 ? selfBody.right - cpu.x : cpu.x - selfBody.left,
    detonationVerticalGap: Math.max(0, targetBody.bottom - (cpu.y + selfBody.height * .5), (cpu.y + selfBody.height * .5) - targetBody.top),
    heightRatio: targetBody.height / Math.max(1, selfBody.height), selfHeight: selfBody.height,
    roomBehind: direction > 0 ? cpu.x - XENO_TRIALS_ARENA_V105.left : XENO_TRIALS_ARENA_V105.right - cpu.x,
    own, targetHp: target.hp, ownHp: cpu.hp, ownStamina: cpu.stamina, grounded: cpu.y === 0,
    targetRecovering: Boolean(attack && attack.age >= attack.startup + attack.active), tick: match.tick };
}

/** A deterministic visible-state brain. It receives no player controls or future
 * inputs, changes no damage/health, and feeds the SAME input/attack engine as J1.
 * Reaction age, resource discipline, spatial reading and mistakes distinguish
 * difficulty. Idle/release decisions explicitly rearm edge-triggered attacks. */
export function stepXenoTrialsBrainV119(match, dt, specs, random) {
  const brain = match.ai?.schema === 119 ? match.ai : (match.ai = createXenoTrialsBrainV119());
  brain.stateTime += dt; brain.decisionIn -= dt; brain.guardRemaining = Math.max(0, brain.guardRemaining - dt);
  const cpu = match.fighters[1], definition = getXenoTrialsFighterV96(cpu.id), profile = getXenoTrialsAIProfileV119(definition);
  if (brain.input.guard && brain.guardRemaining <= 0) brain.input = empty();
  if (brain.decisionIn > 0) return brain.input;
  const difficulty = match.config.difficulty, delay = profile.reactionTime * (difficulty === 'easy' ? 1.6 : difficulty === 'hard' ? .65 : 1);
  brain.decisionIn = clamp(delay, .12, .7); brain.decisions++;
  const view = observe(match, specs), next = empty(); brain.observation = view;
  if (isXenoTrialsGrappledV153(match, cpu)) {
    transition(brain, 'DEFEND');
    // Same held guard and finite reaction delay as a player. No meter/HP writes.
    if (match.grappleV153.target === cpu.side) next.guard = true;
    brain.input = next; brain.guardRemaining = brain.decisionIn; return next;
  }
  const body = getXenoTrialsBodyBoundsV105(cpu);
  const floorBody = { ...body, bottom: 0, top: body.height };
  const flying = hasXenoTrialsFlightV251(cpu);
  const acidEscape = flying ? 0 : getXenoTrialsAcidEscapeV152(match, cpu, floorBody, XENO_TRIALS_ARENA_V105);
  let acidBlocked = false;
  const move = toward => {
    const direction = toward ? view.direction : -view.direction;
    // Do not walk back into a visible pool immediately after escaping. Inspect
    // only our ordinary travel until the next decision, not an opponent input.
    // Swept bounds also catch a narrow pool between the two endpoints.
    const distance = direction * definition.speed * (brain.decisionIn + 1 / 120);
    const swept = { ...floorBody, left: Math.min(body.left, body.left + distance),
      right: Math.max(body.right, body.right + distance) };
    if (!flying && !acidEscape && getXenoTrialsAcidEscapeV152(match, cpu, swept, XENO_TRIALS_ARENA_V105)) {
      acidBlocked = true; transition(brain, 'REPOSITION'); return;
    }
    next[direction > 0 ? 'right' : 'left'] = true;
  };
  const rules = match.config.rulesV119;
  const specialForbidden = rules?.noSpecial || match.config.roundSeconds - match.timeRemaining < (rules?.specialLockSeconds || 0);
  const physicalSuper = getXenoTrialsPhysicalSuper(definition);
  const superAllowed = difficulty === 'hard' || !physicalSuper?.spec.hardCpuV211;
  const choose = kind => {
    const spec = getXenoTrialsAttackV147(definition, kind, specs[kind]);
    const lock = match.config.rulesV119;
    const specialLocked = ['special', 'super'].includes(kind) && (lock?.noSpecial || match.config.roundSeconds - match.timeRemaining < (lock?.specialLockSeconds || 0));
    if (!spec || specialLocked || spec.groundedOnly && !view.grounded || cpu.stamina < spec.cost || (['special', 'super'].includes(kind) && cpu.specialCooldown > 0) || brain.input[kind]) return false;
    if (kind === 'super' && !superAllowed) return false;
    if (kind === 'super' && physicalSuper) {
      const target = match.fighters[0], hurt = getXenoTrialsHurtBoundsV207(target);
      const viable = strike => {
        const band = getXenoTrialsStrikeBandV207(body, strike);
        return view.gap <= strike.reach * definition.reach + (strike.approachV208 || 0) * strike.active
          && (!strike.groundedTargetV208 || target.y === 0) && band.bottom <= hurt.top && hurt.bottom <= band.top;
      };
      if (!viable(spec) && (!spec.followThroughV210 || !viable(getXenoTrialsActiveStrikeV210(spec, spec.startup + spec.active)))) return false;
    }
    next[kind] = true; transition(brain, ['special', 'super'].includes(kind) ? 'SPECIAL_SETUP' : 'COMMIT_ATTACK'); return true;
  };
  const readySuper = () => superAllowed && getXenoTrialsSuperReadinessV148(match, cpu, definition).ready;
  const chooseSignature = () => readySuper() && choose('super') || choose('special');
  const light = getXenoTrialsAttackV147(definition, 'light', specs.light), heavy = getXenoTrialsAttackV147(definition, 'heavy', specs.heavy);
  const reach = light.reach * definition.reach, heavyReach = heavy.reach * definition.reach;
  const withinMelee = view.overlap && view.gap <= heavyReach;
  const special = getXenoTrialsAttackV147(definition, 'special', specs.special);
  const detonationHorizontalReach = Math.sqrt(Math.max(0, special.reach ** 2 - view.detonationVerticalGap ** 2));
  const specialReach = getXenoTrialsSpecialStyleV147(definition) === 'detonation'
    // Radial damage starts at the robot centre, NOT its leading body edge.
    // Account for that measured offset and one decision/step safety margin.
    ? detonationHorizontalReach - view.frontOffset + 410 * special.chargeDuration - 12
    : getXenoTrialsSpecialStyleV147(definition) === 'ground-wave' ? special.reach
    : getXenoTrialsSpecialStyleV147(definition) === 'leap' ? special.reach * definition.reach + special.leapSpeed * special.active
    : special.reach * definition.reach + (['ram', 'pounce'].includes(getXenoTrialsSpecialStyleV147(definition)) ? 420 * special.active : 0);
  const resourceLow = cpu.stamina < Math.max(light.cost * 1.5, 25);
  const error = difficulty === 'easy' ? .2 : difficulty === 'hard' ? .025 : .08;
  if (cpu.attack || cpu.stun > 0) transition(brain, 'RECOVERY');
  else if (acidEscape) {
    transition(brain, 'EVADE');
    next[acidEscape > 0 ? 'right' : 'left'] = true;
  }
  else if (random() < error) transition(brain, 'OBSERVE');
  else if (resourceLow || (cpu.hp / definition.hp < profile.retreatThreshold && cpu.stamina < 55 && view.gap < 80)) {
    transition(brain, view.roomBehind > 35 ? 'RETREAT' : 'REPOSITION');
    if (view.roomBehind > 35 && view.gap < 150) move(false);
  } else if ((view.attack && view.attack.age >= delay && view.attack.age < view.attack.startup + view.attack.active
    && view.gap <= view.attack.reach + 25 && (cpu.x - match.fighters[0].x) * view.attack.facing >= 0) || view.projectileThreat) {
    // No permanent guard: finite decision-sized windows drain the ordinary pool.
    if (profile.canGuard && cpu.y === 0 && random() < profile.guardProbability) {
      transition(brain, 'DEFEND'); next.guard = true; brain.guardRemaining = Math.min(.34, delay);
    } else {
      transition(brain, 'EVADE');
      if (view.roomBehind > 35) move(false);
      if (view.grounded && view.selfHeight < 260 && random() < profile.jumpUsage && view.projectileThreat) next.jump = true;
    }
  } else if (view.targetRecovering && withinMelee && random() < profile.punishAwareness * (difficulty === 'easy' ? .5 : 1)) {
    transition(brain, 'PUNISH'); if (!choose(view.gap <= reach ? 'light' : 'heavy')) move(true);
  } else if (profile.ranged && !specialForbidden && view.lane && view.gap >= profile.minimumRange && view.gap <= profile.maximumRange) {
    // When rules prohibit this ranged special, fall through to ordinary melee
    // approach/pressure instead of waiting forever at an unusable firing range.
    transition(brain, 'SPECIAL_SETUP');
    if (!chooseSignature()) {
      transition(brain, 'REPOSITION');
      if (view.gap < profile.preferredRange - 45 && view.roomBehind > 35) move(false);
      else if (view.gap > profile.preferredRange + 55) move(true);
    }
  } else if (profile.ranged && !view.lane) {
    // A tall rifleman cannot fire forever above a facehugger's body. Close into
    // valid melee instead. Projectiles still keep their real fixed trajectory.
    transition(brain, 'APPROACH');
    if (view.gap > reach || !view.overlap) move(true); else choose('light');
  } else if (view.gap > reach && view.gap <= specialReach && view.overlap && !profile.ranged
    && random() < profile.specialUsage && chooseSignature()) { /* announced ordinary special */ }
  else if (view.targetAirborne && !view.overlap && view.gap < 180 && profile.antiAirAwareness > .6) {
    transition(brain, 'REPOSITION');
    if (view.roomBehind > 35) move(false);
    // Read the visible jump, not its triggering input. Heavy bodies stay grounded.
    if (view.grounded && view.selfHeight < 260 && random() < profile.jumpUsage) next.jump = true;
  } else if (withinMelee) {
    transition(brain, view.gap <= reach ? 'PRESSURE' : 'PROBE');
    if (readySuper() && !view.targetAirborne && random() < .65 && choose('super')) { /* earned finite meter */ }
    else if (view.targetAirborne && view.heightRatio > 1.2 && !view.overlap) transition(brain, 'OBSERVE');
    else if (view.gap <= reach) {
      if (random() < profile.aggression) choose(cpu.stamina > 60 && random() < profile.comboPressure && view.gap <= heavyReach ? 'heavy' : 'light');
      else transition(brain, 'PROBE');
    }
    else choose('heavy');
  } else {
    transition(brain, 'APPROACH'); move(true);
    if (view.grounded && view.selfHeight < 260 && view.gap > 150 && view.gap < 280 && random() < profile.jumpUsage) next.jump = true;
  }
  // A denied approach must not turn its optional locomotion hop into a jump
  // over a spill that the CPU has not established it can clear.
  if (acidBlocked) next.jump = false;
  brain.input = next; return next;
}
