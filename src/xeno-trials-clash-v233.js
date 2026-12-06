import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { XENO_TRIALS_ARENA_V105, getXenoTrialsBodyBoundsV105,
  getXenoTrialsBodyGapV105, resolveXenoTrialsBodiesV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsHurtBoundsV207, getXenoTrialsStrikeBandV207 } from './xeno-trials-moveset-v207.js';
import { isXenoTrialsParryingV208 } from './xeno-trials-defense-v208.js';
import { XENO_TRIALS_AIR_CLASH_V237, isXenoTrialsAirClashEnabledV237,
  isXenoTrialsAirClashBusyV237, isXenoTrialsAirHeavyContactV237,
  isXenoTrialsAirClashHeldV237 } from './xeno-trials-clash-v237.js';

/** Original MIRE exhibition rule, not a canonical Xenomorph ability. The only
 * compatibility group is two native grounded heavy melee strikes. The engine
 * supplies its uncommitted contact batch and commits the winner's original
 * impact; this module never changes HP, stamina, meter or a match result.
 * Timing is in native 120 Hz simulation ticks, never wall-clock time. */
export const XENO_TRIALS_CLASH_V233 = Object.freeze({
  version: 233, compatibilityGroup: 'native-grounded-heavy', attackKind: 'heavy',
  simultaneousTicks: 6, cueTicks: 36, responseTicks: 120, targetTick: 96,
  resultTicks: 24, maximumTicks: 180, tieToleranceTicks: 2,
  cooldownTicks: 480, cpuOffsetTicks: 6, separation: 12,
  evidence: 'original-mire-exhibition-rule', canonExact: false
});
const SIDES = ['player', 'opponent'];
const CONTROLS = ['left', 'right', 'jump', 'guard', 'light', 'heavy', 'special', 'super',
  'crouch', 'evade', 'antiAir', 'parry', 'signature2', 'signature3', 'interact', 'tag', 'assist'];
const STEP = 1 / 120;
const copy = value => JSON.parse(JSON.stringify(value));
const actorOf = (match, side) => match.fighters.find(actor => actor.side === side);
const instance = actor => actor.instanceIdV232 || actor.side;
const physical = controls => Object.fromEntries(CONTROLS.map(key => [key, controls?.[key] === true]));
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const modeOf = match => match?.config?.exhibitionV232?.clashV233?.mode;
const isExhibition = match => ['duel', 'tag'].includes(match?.config?.exhibitionV232?.mode)
  && ['timing', 'auto'].includes(modeOf(match)) && !match.config.activityV119
  && !match.hordeV180 && !match.operationV188 && !match.practiceV207 && !match.practiceV208
  && !['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232',
    'training', 'trainingV164', 'hordeV180', 'operationV188'].some(key => match.config[key]);

function emit(match, native, type, details) {
  if (native?.event) native.event(type, details);
  else {
    match.events ||= []; match.serial ||= 0;
    match.events.push({ id: ++match.serial, tick: match.tick, type, ...details });
    if (match.events.length > 32) match.events.shift();
  }
}

export function initializeXenoTrialsClashV233(match) {
  if (!isExhibition(match)) return null;
  match.clashV233 ||= { version: 233, serial: 0, active: null, lastResult: null,
    cooldownUntilTick: 0, lastEngagement: null,
    stats: { started: 0, resolved: 0, draws: 0, interrupted: 0, playerWins: 0, opponentWins: 0 } };
  return match.clashV233;
}

/** Round boundaries keep exhibition receipts, but never an unfinished impact. */
export function resetXenoTrialsClashV233(match) {
  const state = match?.clashV233;
  if (!state) return initializeXenoTrialsClashV233(match);
  state.active = null; state.cooldownUntilTick = 0; state.lastEngagement = null;
  return state;
}

function busy(match, actor) {
  return !actor || actor.hp <= 0 || !Number.isFinite(actor.stamina) || actor.stamina < 0
    || actor.y !== 0 || actor.vy !== 0 || actor.stun > 0 || actor.guard || actor.assistV232
    || actor.movesetV207?.low || actor.movesetV207?.evade || actor.movementV210
    || actor.groundRecoveryV211 || isXenoTrialsParryingV208(match, actor)
    || match.tagV232?.teams?.[actor.side]?.transition;
}

function nativeHeavy(match, impact, attacker, target) {
  const attack = attacker?.attack, definition = getXenoTrialsFighterV96(attacker?.id);
  if (!definition || busy(match, attacker) || !attack || attack.kind !== 'heavy'
    || !Number.isInteger(attack.id) || impact.from !== attacker || impact.to !== target
    || impact.meleeAttackIdV208 !== attack.id || impact.grappleCandidateV153
    || ![-1, 1].includes(attack.facing) || impact.direction !== attack.facing
    || attacker.facing !== attack.facing || !Number.isFinite(attack.age)) return false;
  const spec = getXenoTrialsAttackV147(definition, 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
  if (!spec || attack.age + 1e-9 < spec.startup || attack.age >= spec.startup + spec.active
    || impact.power !== definition.power || Object.keys(impact.spec || {}).length !== Object.keys(spec).length
    || Object.entries(spec).some(([key, value]) => impact.spec?.[key] !== value)
    || spec.projectileStyleV211 || spec.detonationV210 || spec.continuousV152 || spec.continuousV153) return false;
  const body = getXenoTrialsBodyBoundsV105(attacker), other = getXenoTrialsHurtBoundsV207(target);
  const band = getXenoTrialsStrikeBandV207(body, spec);
  return (other.center - body.center) * attack.facing >= 0
    && getXenoTrialsBodyGapV105(attacker, target, attack.facing) <= spec.reach * definition.reach
    && band.bottom <= other.top && other.bottom <= band.top;
}

function outsiders(match, native) {
  // Conservative admission: existing residue, an exposed reserve, or any
  // projectile denies the scene. They keep their ordinary native resolution.
  // The owner may additionally flag a third contact consumed earlier this tick.
  return native?.thirdPartyContact === true || match.fighters.length !== 2
    || match.projectiles?.some(projectile => projectile.life > 0)
    || match.acidDropsV152?.length || match.acidPoolsV152?.length
    || Object.values(match.assistsV232?.sides || {}).some(side => side.deployment)
    || Object.values(match.tagV232?.teams || {}).some(team => team.members.some(actor => actor.assistV232));
}

/** Call once with the complete native contact batch, before ANY damage commit.
 * False means ordinary exchanges continue untouched. True consumes both hits;
 * no input or impact object is retained by reference, so snapshots stay JSON. */
export function maybeBeginXenoTrialsClashV233(match, impacts, native) {
  if (!isExhibition(match) || match.paused || match.phase !== 'active' || match.presentation?.blocksSimulation
    || match.grappleV153 || !Array.isArray(impacts) || impacts.length !== 2 || outsiders(match, native)) return false;
  const state = initializeXenoTrialsClashV233(match);
  if (state.active || match.tick < state.cooldownUntilTick) return false;
  const actors = SIDES.map(side => actorOf(match, side));
  const air = isXenoTrialsAirClashEnabledV237(match) && actors.every(actor => actor?.y > 0);
  if (actors.some(actor => air ? isXenoTrialsAirClashBusyV237(match, actor) : busy(match, actor))) return false;
  const ordered = actors.map(actor => impacts.find(impact => impact.from === actor));
  if (ordered.some((impact, index) => !impact || !(air
    ? isXenoTrialsAirHeavyContactV237(match, impact, actors[index], actors[1 - index])
    : nativeHeavy(match, impact, actors[index], actors[1 - index])))
    || actors[0].attack.facing !== -actors[1].attack.facing
    || Math.abs(actors[0].attack.age - actors[1].attack.age) > XENO_TRIALS_CLASH_V233.simultaneousTicks * STEP + 1e-9) return false;
  const engagement = actors.map(actor => `${instance(actor)}:${actor.attack.id}`).join('|');
  if (state.lastEngagement === engagement) return false;
  state.lastEngagement = engagement; state.stats.started++;
  const sides = Object.fromEntries(SIDES.map((side, index) => {
    const actor = actors[index], controls = physical(native?.inputsBySide?.[side] || actor.previousInput);
    const cpu = side === 'opponent' && match.opponentInputSourceV163 !== 'direct';
    return [side, { memberInstanceId: instance(actor), fighterId: actor.id,
      attackId: actor.attack.id, hp: actor.hp, held: controls.light, rearm: controls.light,
      source: cpu ? 'cpu' : 'direct', response: null, lastControls: controls,
      ...(air ? { airKinematicsV237: { x: actor.x, y: actor.y, vy: actor.vy }, attackAgeV237: actor.attack.age } : {}),
      impact: { spec: copy(ordered[index].spec), power: ordered[index].power,
        direction: ordered[index].direction, meleeAttackIdV208: actor.attack.id } }];
  }));
  state.active = { instanceId: `clash-${++state.serial}`, bornTick: match.tick,
    elapsedTicks: 0, accumulator: 0, phase: 'cue', mode: modeOf(match), sides, outcome: null,
    ...(air ? { compatibilityGroupV237: XENO_TRIALS_AIR_CLASH_V237.compatibilityGroup } : {}) };
  emit(match, native, 'clash-start-v233', { instanceId: state.active.instanceId,
    mode: state.active.mode, compatibilityGroup: air ? XENO_TRIALS_AIR_CLASH_V237.compatibilityGroup : XENO_TRIALS_CLASH_V233.compatibilityGroup,
    attackIds: actors.map(actor => actor.attack.id), memberInstanceIds: actors.map(instance) });
  return true;
}

function gateActors(match, controlsBySide, native) {
  for (const side of SIDES) {
    const actor = actorOf(match, side);
    if (!actor) continue;
    const controls = physical(controlsBySide?.[side] || {});
    actor.rearmControls ||= {};
    for (const key of ['light', 'heavy', 'special', 'super']) actor.rearmControls[key] = controls[key];
    actor.previousInput = controls;
    native?.gateFighter?.(actor, controls);
  }
}

function finish(match, outcome, native, controlsBySide) {
  const state = match.clashV233, active = state.active;
  if (!active) return;
  for (const side of SIDES) {
    const actor = actorOf(match, side);
    if (actor?.attack?.id === active.sides[side].attackId) actor.attack = null;
  }
  const receipt = { instanceId: active.instanceId, bornTick: active.bornTick, endedTick: match.tick,
    elapsedTicks: active.elapsedTicks, mode: active.mode, winner: outcome.winner,
    reason: outcome.reason, responses: Object.fromEntries(SIDES.map(side => [side, copy(active.sides[side].response)])),
    memberInstanceIds: Object.fromEntries(SIDES.map(side => [side, active.sides[side].memberInstanceId])),
    attackIds: Object.fromEntries(SIDES.map(side => [side, active.sides[side].attackId])),
    ...(active.compatibilityGroupV237 ? { compatibilityGroupV237: active.compatibilityGroupV237 } : {}) };
  state.active = null; state.lastResult = receipt;
  state.cooldownUntilTick = match.tick + XENO_TRIALS_CLASH_V233.cooldownTicks;
  if (outcome.reason === 'interrupted' || outcome.reason === 'controller-change' || outcome.reason === 'pause') state.stats.interrupted++;
  else { state.stats.resolved++; if (outcome.winner) state.stats[`${outcome.winner}Wins`]++; else state.stats.draws++; }
  gateActors(match, controlsBySide, native);
  if (outcome.winner) {
    const own = active.sides[outcome.winner], from = actorOf(match, outcome.winner);
    const to = actorOf(match, SIDES.find(side => side !== outcome.winner));
    // No added bonus, second hit, grapple candidate, meter grant, or forced KO.
    native.applyImpact({ ...copy(own.impact), from, to });
  } else if (outcome.reason === 'tie' || outcome.reason === 'no-response') {
    for (const side of SIDES) {
      const actor = actorOf(match, side);
      actor.x = Math.max(XENO_TRIALS_ARENA_V105.left, Math.min(XENO_TRIALS_ARENA_V105.right,
        actor.x - actor.facing * XENO_TRIALS_CLASH_V233.separation));
    }
    resolveXenoTrialsBodiesV105(match.fighters[0], match.fighters[1]);
  }
  emit(match, native, 'clash-end-v233', receipt);
}

/** Pause/blur/presentation interrupts the scene with no committed hit. Held
 * physical commands are rearmed, including the light used by the timing duel. */
export function gateXenoTrialsClashV233(match, inputsBySide, native) {
  const active = match?.clashV233?.active;
  if (!active) return false;
  const controls = inputsBySide || Object.fromEntries(SIDES.map(side => [side, active.sides[side].lastControls]));
  finish(match, { winner: null, reason: match.paused ? 'pause' : 'interrupted' }, native, controls);
  return true;
}

function compare(active) {
  const responses = SIDES.map(side => active.sides[side].response);
  const valid = responses.map(response => response?.status === 'accepted');
  if (!valid.some(Boolean)) return { winner: null, reason: 'no-response' };
  if (valid[0] !== valid[1]) return { winner: SIDES[valid[0] ? 0 : 1], reason: 'timing' };
  const errors = responses.map(response => Math.abs(response.offsetTicks));
  if (Math.abs(errors[0] - errors[1]) <= XENO_TRIALS_CLASH_V233.tieToleranceTicks) return { winner: null, reason: 'tie' };
  return { winner: SIDES[errors[0] < errors[1] ? 0 : 1], reason: 'timing' };
}

/** True holds the whole combat step, including the final commit step. The
 * engine still performs its ordinary native KO/round check after that commit.
 * CPU has one fixed, visible timing attempt, independent of the human answer.
 * Auto applies the same perfect response to BOTH sides, resulting in a tie. */
export function stepXenoTrialsClashV233(match, inputsBySide = {}, dt = STEP, native) {
  const active = match?.clashV233?.active;
  if (!active) return false;
  if (!isExhibition(match) || match.paused || match.phase !== 'active' || match.presentation?.blocksSimulation
    || match.grappleV153 || active.compatibilityGroupV237 && !isXenoTrialsAirClashHeldV237(match, active)
    || SIDES.some(side => {
      const actor = actorOf(match, side), entry = active.sides[side];
      return !actor || instance(actor) !== entry.memberInstanceId || actor.hp !== entry.hp
        || (!active.compatibilityGroupV237 && (actor.y !== 0 || actor.vy !== 0)) || actor.attack?.id !== entry.attackId;
    })) { gateXenoTrialsClashV233(match, inputsBySide, native); return true; }
  const controls = {};
  for (const side of SIDES) {
    const entry = active.sides[side], source = side === 'opponent' && inputsBySide[side] === null ? 'cpu' : 'direct';
    if (active.mode !== 'auto' && source !== entry.source) {
      finish(match, { winner: null, reason: 'controller-change' }, native, inputsBySide); return true;
    }
    controls[side] = physical(inputsBySide[side]);
    entry.lastControls = controls[side];
  }
  gateActors(match, controls, native);
  if (!Number.isFinite(dt) || dt <= 0) return true;
  active.accumulator += Math.min(dt, .25);
  while (active.accumulator + 1e-10 >= STEP && match.clashV233.active) {
    active.accumulator = Math.max(0, active.accumulator - STEP); active.elapsedTicks++;
    const tick = active.elapsedTicks, rules = XENO_TRIALS_CLASH_V233;
    active.phase = tick <= rules.cueTicks ? 'cue' : tick <= rules.cueTicks + rules.responseTicks ? 'response' : 'result';
    for (const side of SIDES) {
      const entry = active.sides[side];
      const automatic = active.mode === 'auto' || entry.source === 'cpu';
      const due = rules.targetTick + (active.mode === 'auto' ? 0 : rules.cpuOffsetTicks);
      const held = automatic ? tick === due : controls[side].light;
      if (!held) { entry.held = false; entry.rearm = false; }
      const pressed = held && !entry.held && !entry.rearm;
      entry.held = held;
      if (pressed && !entry.response && tick <= rules.cueTicks + rules.responseTicks) {
        entry.response = { status: tick <= rules.cueTicks ? 'early' : 'accepted',
          tick, offsetTicks: tick - rules.targetTick, automatic };
      }
    }
    if (tick === rules.cueTicks + rules.responseTicks) {
      for (const side of SIDES) active.sides[side].response ||= { status: 'absent', tick: null, offsetTicks: null, automatic: active.mode === 'auto' || active.sides[side].source === 'cpu' };
      active.outcome = compare(active);
    }
    if (tick >= rules.maximumTicks) {
      if (active.outcome?.winner && typeof native?.applyImpact !== 'function')
        finish(match, { winner: null, reason: 'interrupted' }, native, controls);
      else finish(match, active.outcome || { winner: null, reason: 'no-response' }, native, controls);
    }
  }
  if (active.accumulator < 1e-10) active.accumulator = 0;
  return true;
}

/** A detached, recursively frozen presentation view; no pending impact/spec. */
export function getXenoTrialsClashViewV233(match) {
  if (!isExhibition(match) || !match.clashV233) return null;
  const state = match.clashV233, active = state.active, rules = XENO_TRIALS_CLASH_V233;
  return freeze(copy({ version: 233, enabled: true, mode: modeOf(match),
    compatibilityGroup: active?.compatibilityGroupV237 || state.lastResult?.compatibilityGroupV237 || rules.compatibilityGroup,
    ...(isXenoTrialsAirClashEnabledV237(match) ? { compatibilityGroupsV237: [rules.compatibilityGroup, XENO_TRIALS_AIR_CLASH_V237.compatibilityGroup] } : {}),
    active: Boolean(active),
    cueTicks: rules.cueTicks, responseTicks: rules.responseTicks, targetTick: rules.targetTick,
    maximumTicks: rules.maximumTicks, cooldownTicks: Math.max(0, state.cooldownUntilTick - match.tick),
    phase: active?.phase || 'idle', elapsedTicks: active?.elapsedTicks || 0,
    instanceId: active?.instanceId || null, outcome: active?.outcome || null,
    responses: active ? Object.fromEntries(SIDES.map(side => [side, active.sides[side].response])) : null,
    participants: active ? Object.fromEntries(SIDES.map(side => [side, {
      fighterId: active.sides[side].fighterId, memberInstanceId: active.sides[side].memberInstanceId }])) : null,
    lastResult: state.lastResult, stats: state.stats, canonExact: false }));
}
