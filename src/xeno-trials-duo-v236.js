import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsSuperV148, getXenoTrialsSuperReadinessV148,
  getXenoTrialsSuperMeterV148 } from './xeno-trials-supers-v148.js';
import { XENO_TRIALS_ASSISTS_V232, getXenoTrialsAssistReadinessV232,
  getXenoTrialsDuoAssistProfileV236, startXenoTrialsDuoAssistV236,
  cancelXenoTrialsDuoAssistV236 } from './xeno-trials-assists-v232.js';

/** Original MIRE team coordination, not a canonical super or new choreography.
 * Two individually admitted native actions retain their original damage,
 * reach, stamina, hit windows, projectiles and vulnerable bodies. This module
 * only admits a chord and aligns their FIRST contact windows, not their hits.
 * No HP, contact callback, meter award or artificial attack spec is used here.
 */
export const XENO_TRIALS_DUO_V236 = Object.freeze({ version: 236, stepHz: 120,
  command: 'super+assist', ownerMeterCost: 100, cooldownTicks: 960,
  evidence: 'original-mire-exhibition-coordination', canonExact: false });
const SIDES = ['player', 'opponent'];
const ACTIONS = ['left', 'right', 'jump', 'guard', 'light', 'heavy', 'special', 'super',
  'crouch', 'evade', 'antiAir', 'parry', 'signature2', 'signature3', 'interact', 'tag', 'assist'];
const neutral = () => Object.fromEntries(ACTIONS.map(key => [key, false]));
const teamOf = (match, side) => match?.tagV232?.teams?.[side];
const ownerOf = (match, side) => {
  const team = teamOf(match, side); return team?.members?.[team.activeIndex] || null;
};
const reserveOf = (match, side) => {
  const team = teamOf(match, side); return team?.members?.[1 - team.activeIndex] || null;
};
const enabled = match => match?.config?.exhibitionV232?.duoV236 === true
  && match.config.exhibitionV232.mode === 'tag' && match.config.exhibitionV232.assists === true
  && match.config.exhibitionV232.controls === 'local' && Boolean(match.tagV232 && match.assistsV232)
  && !match.hordeV180 && !match.operationV188 && !match.practiceV207 && !match.practiceV208
  && !match.config.activityV119;
const copy = value => JSON.parse(JSON.stringify(value));
const observe = actor => ({ hp: actor.hp, hits: actor.stats.hits || 0,
  damage: actor.stats.damage || 0, supers: actor.stats.supersV148 || 0 });
const statistics = () => ({ requests: 0, accepted: 0, rejected: 0, ownerMeterSpent: 0,
  reserveMeterSpent: 0, activeSupers: 0, reserveAttacks: 0, hits: 0, damage: 0,
  receivedDamage: 0, completed: 0, interrupted: 0, cancelled: 0, whiffs: 0 });
// fighterStep increments a binary floating age by exactly 1/120 before testing
// a contact window. For instance .25 is reached on tick31, not ceil(.25*120).
// Count the SAME additions; rounding the authored duration changes that rule.
function nativeTicks(seconds) {
  let age = 0, ticks = 0;
  while (age < seconds) { age += 1 / 120; ticks++; }
  return ticks;
}
function emit(match, native, type, details) {
  if (native?.event) native.event(type, details);
  else {
    match.events.push({ id: ++match.serial, tick: match.tick, type, ...details });
    if (match.events.length > 32) match.events.shift();
  }
}
export function initializeXenoTrialsDuoV236(match) {
  if (!enabled(match)) return null;
  if (!match.duoV236) match.duoV236 = { version: 236, serial: 0,
    sides: Object.fromEntries(SIDES.map(side => [side, { held: false, rearm: false,
      cooldown: 0, active: null, lastReceipt: null, stats: statistics() }])) };
  return match.duoV236;
}
export function getXenoTrialsDuoReadinessV236(match, side) {
  const state = match?.duoV236?.sides?.[side], owner = ownerOf(match, side), reserve = reserveOf(match, side);
  const definition = owner ? getXenoTrialsFighterV96(owner.id) : null;
  const profile = getXenoTrialsDuoAssistProfileV236(match, side);
  const answer = reason => ({ supported: enabled(match) && Boolean(state), ready: reason === null, reason,
    ownerId: owner?.id || null, reserveId: reserve?.id || null,
    ownerInstanceId: owner?.instanceIdV232 || null, reserveInstanceId: reserve?.instanceIdV232 || null,
    ownerMeter: getXenoTrialsSuperMeterV148(owner), reserveMeter: getXenoTrialsSuperMeterV148(reserve),
    ownerMeterCost: 100, reserveMeterCost: profile?.meterCost ?? null,
    reserveAttackKind: profile?.attackKind || null, profileId: profile?.id || null,
    cooldownTicks: state?.cooldown || 0, canonExact: false });
  if (!enabled(match) || !state) return answer('unavailable');
  if (match.paused || match.phase !== 'active' || match.presentation?.blocksSimulation) return answer('inactive');
  if (match.clashV233?.active || match.grappleV153) return answer('scene-busy');
  if (state.active) return answer('coordinating');
  if (state.cooldown > 0) return answer('cooldown');
  if (!getXenoTrialsSuperV148(definition)) return answer('super-unavailable');
  const superReady = getXenoTrialsSuperReadinessV148(match, owner, definition);
  if (!superReady.ready) return answer(`owner-${superReady.reason}`);
  const assistReady = getXenoTrialsAssistReadinessV232(match, side);
  if (!assistReady.ready) return answer(`reserve-${assistReady.reason}`);
  if (!profile?.eligible) return answer('profile-unavailable');
  if (!Number.isFinite(reserve?.superMeterV148)) return answer('reserve-meter-unavailable');
  if (getXenoTrialsSuperMeterV148(reserve) < profile.meterCost) return answer('reserve-meter');
  if (reserve.stamina < profile.staminaCost) return answer('reserve-stamina');
  if (profile.attackKind === 'special' && reserve.specialCooldown > 0) return answer('reserve-special-cooldown');
  if (owner.y !== 0 || owner.vy !== 0 || owner.movesetV207?.low || owner.groundRecoveryV211
    || owner.movementV210 || owner.previousInput?.super || owner.rearmControls?.super) return answer('owner-busy');
  if (reserve.guard || reserve.movesetV207?.low || reserve.movesetV207?.evade
    || reserve.groundRecoveryV211 || reserve.movementV210) return answer('reserve-busy');
  return answer(null);
}
function finish(match, side, reason, native) {
  const state = match.duoV236.sides[side], active = state.active;
  if (!active) return false;
  const owner = ownerOf(match, side);
  if (reason !== 'complete') {
    if (owner?.instanceIdV232 === active.ownerInstanceId && owner.attack?.id === active.activeAttackId)
      owner.attack = null;
    cancelXenoTrialsDuoAssistV236(match, side, `duo-${reason}`, native);
  }
  if (reason === 'complete') { state.stats.completed++; if (!active.hits) state.stats.whiffs++; }
  else if (reason.includes('interrupted') || reason.includes('parried') || reason.includes('ko')) state.stats.interrupted++;
  else state.stats.cancelled++;
  state.lastReceipt = { instanceId: active.instanceId, side, reason,
    ownerInstanceId: active.ownerInstanceId, reserveInstanceId: active.reserveInstanceId,
    reserveDeploymentId: active.reserveDeploymentId, bornTick: active.bornTick, endedTick: match.tick,
    activeAttackId: active.activeAttackId, reserveAttackId: active.reserveAttackId,
    ownerMeterSpent: active.ownerMeterSpent, reserveMeterSpent: active.reserveMeterSpent,
    hits: active.hits, damage: active.damage, receivedDamage: active.receivedDamage,
    evidence: XENO_TRIALS_DUO_V236.evidence, canonExact: false };
  emit(match, native, 'duo-end-v236', state.lastReceipt); state.active = null; return true;
}
function start(match, side, native) {
  const owner = ownerOf(match, side), reserve = reserveOf(match, side);
  const spec = getXenoTrialsSuperV148(getXenoTrialsFighterV96(owner.id)).spec;
  const profile = getXenoTrialsDuoAssistProfileV236(match, side);
  const reserveSpec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(reserve.id), profile.attackKind,
    XENO_TRIALS_ATTACKS_V96[profile.attackKind]);
  const ownerStartup = nativeTicks(spec.startup), reserveStartup = nativeTicks(reserveSpec.startup);
  const difference = XENO_TRIALS_ASSISTS_V232.entryTicks + reserveStartup - ownerStartup;
  const ownerDelay = Math.max(0, difference), reserveDelay = Math.max(0, -difference);
  if (!startXenoTrialsDuoAssistV236(match, side, reserveDelay, native)) return false;
  const state = match.duoV236.sides[side], deployment = match.assistsV232.sides[side].deployment;
  state.cooldown = XENO_TRIALS_DUO_V236.cooldownTicks;
  state.stats.accepted++; state.stats.reserveMeterSpent += profile.meterCost;
  state.active = { instanceId: `duo-${side}-${++match.duoV236.serial}`,
    ownerInstanceId: owner.instanceIdV232, reserveInstanceId: reserve.instanceIdV232,
    reserveDeploymentId: deployment.instanceId, bornTick: match.tick, stage: 'windup',
    ownerLaunchTick: match.tick + ownerDelay,
    expectedContactTick: match.tick + ownerDelay + ownerStartup - 1,
    expectedOwnerEndTick: match.tick + ownerDelay + nativeTicks(spec.startup + spec.active + spec.recovery) - 1,
    reserveLaunchTick: match.tick + XENO_TRIALS_ASSISTS_V232.entryTicks + reserveDelay,
    activeAttackId: null, reserveAttackId: null, ownerMeterSpent: 0, reserveMeterSpent: profile.meterCost,
    hits: 0, damage: 0, receivedDamage: 0,
    ownerObserved: observe(owner), reserveObserved: observe(reserve) };
  emit(match, native, 'duo-start-v236', { side, instanceId: state.active.instanceId,
    ownerInstanceId: owner.instanceIdV232, reserveInstanceId: reserve.instanceIdV232,
    reserveDeploymentId: deployment.instanceId, ownerMeterCost: 100, reserveMeterCost: profile.meterCost,
    ownerLaunchTick: state.active.ownerLaunchTick, reserveLaunchTick: state.active.reserveLaunchTick,
    expectedContactTick: state.active.expectedContactTick, reserveAttackKind: profile.attackKind });
  return true;
}

/** Called before tag/assist stepping. Returned commands belong to the same
 * public native fighterStep used by ordinary play. Invalid chords are consumed
 * as one failed request, never downgraded into a free super or separate assist. */
export function stepXenoTrialsDuoV236(match, inputsBySide = {}, native) {
  if (!match?.duoV236) return inputsBySide;
  const output = { ...inputsBySide };
  for (const side of SIDES) {
    const state = match.duoV236.sides[side], controls = inputsBySide[side] || {};
    const chord = controls.super === true && controls.assist === true;
    const fresh = chord && !state.held && !state.rearm;
    state.held = chord;
    if (!controls.super && !controls.assist) state.rearm = false;
    state.cooldown = Math.max(0, state.cooldown - 1);
    if (fresh) {
      state.rearm = true;
      state.stats.requests++;
      const concurrent = ACTIONS.some(action => !['super', 'assist'].includes(action) && controls[action] === true);
      const readiness = concurrent ? { ready: false, reason: 'concurrent-input' } : getXenoTrialsDuoReadinessV236(match, side);
      if (!readiness.ready || !start(match, side, native)) {
        state.stats.rejected++;
        emit(match, native, 'duo-denied-v236', { side, reason: readiness.reason || 'action-rejected' });
      }
    }
    if (chord || state.rearm) output[side] = { ...controls, super: false, assist: false };
    const active = state.active;
    if (!active) continue;
    const owner = ownerOf(match, side), reserve = reserveOf(match, side);
    if (!owner || owner.instanceIdV232 !== active.ownerInstanceId || !reserve
      || reserve.instanceIdV232 !== active.reserveInstanceId || owner.hp <= 0 || reserve.hp <= 0) {
      finish(match, side, 'member-ko', native); continue;
    }
    output[side] = neutral();
    if (match.tick === active.ownerLaunchTick) output[side].super = true;
  }
  return output;
}
/** Observe actual launches before this tick's contacts can interrupt them. */
export function observeXenoTrialsDuoLaunchV236(match, native) {
  if (!match?.duoV236) return;
  for (const side of SIDES) {
    const state = match.duoV236.sides[side], active = state.active;
    if (!active) continue;
    const owner = ownerOf(match, side), reserve = reserveOf(match, side);
    if (!active.activeAttackId && owner?.attack?.kind === 'super') {
      active.activeAttackId = owner.attack.id; active.ownerMeterSpent = 100; active.stage = 'attack';
      state.stats.activeSupers++; state.stats.ownerMeterSpent += 100;
      emit(match, native, 'duo-owner-attack-v236', { side, instanceId: active.instanceId,
        memberInstanceId: owner.instanceIdV232, attackId: owner.attack.id, kind: 'super' });
    }
    if (!active.reserveAttackId && reserve?.attack && reserve.assistV232?.duoV236) {
      active.reserveAttackId = reserve.attack.id; state.stats.reserveAttacks++;
      emit(match, native, 'duo-reserve-attack-v236', { side, instanceId: active.instanceId,
        memberInstanceId: reserve.instanceIdV232, attackId: reserve.attack.id, kind: reserve.attack.kind });
    }
    if (!active.activeAttackId && match.tick >= active.ownerLaunchTick)
      finish(match, side, 'owner-action-rejected', native);
  }
}
export function afterXenoTrialsDuoV236(match, native) {
  if (!match?.duoV236) return;
  for (const side of SIDES) {
    const state = match.duoV236.sides[side], active = state.active;
    if (!active) continue;
    const owner = ownerOf(match, side), reserve = reserveOf(match, side);
    if (!owner || !reserve || owner.instanceIdV232 !== active.ownerInstanceId
      || reserve.instanceIdV232 !== active.reserveInstanceId) { finish(match, side, 'member-changed', native); continue; }
    let ownerHurt = false;
    for (const [actor, key] of [[owner, 'ownerObserved'], [reserve, 'reserveObserved']]) {
      const before = active[key], current = observe(actor);
      const hits = Math.max(0, current.hits - before.hits), damage = Math.max(0, current.damage - before.damage);
      const receivedDamage = Math.max(0, before.hp - current.hp);
      if (key === 'ownerObserved' && receivedDamage) ownerHurt = true;
      for (const [name, amount] of Object.entries({ hits, damage, receivedDamage })) {
        active[name] += amount; state.stats[name] += amount;
      }
      active[key] = current;
    }
    if (owner.hp <= 0 || reserve.hp <= 0) { finish(match, side, 'member-ko', native); continue; }
    if (ownerHurt || owner.stun > 0 || active.activeAttackId && !owner.attack && match.tick < active.expectedOwnerEndTick) {
      finish(match, side, 'owner-interrupted', native); continue;
    }
    const assistState = match.assistsV232.sides[side];
    const deployment = assistState.deployment;
    if (deployment?.instanceId === active.reserveDeploymentId && deployment.stage === 'exit'
      && deployment.exitReason !== 'complete') {
      finish(match, side, `reserve-${deployment.exitReason || 'interrupted'}`, native); continue;
    }
    if (!assistState.deployment || assistState.deployment.instanceId !== active.reserveDeploymentId) {
      const receipt = assistState.lastReceipt;
      if (receipt?.instanceId !== active.reserveDeploymentId || receipt.reason !== 'complete') {
        finish(match, side, `reserve-${receipt?.reason || 'interrupted'}`, native); continue;
      }
      if (!owner.attack && active.activeAttackId) finish(match, side, 'complete', native);
      else active.stage = 'owner-recovery';
    }
  }
}
export function gateXenoTrialsDuoV236(match, inputsBySide, native, reason = 'inactive') {
  if (!match?.duoV236) return false;
  for (const side of SIDES) {
    const state = match.duoV236.sides[side], controls = inputsBySide?.[side];
    if (controls) state.held = controls.super === true && controls.assist === true;
    state.rearm = state.rearm || state.held;
    finish(match, side, reason, native);
  }
  return true;
}
export function releaseXenoTrialsDuoControlsV236(match, side, controls = {}) {
  const state = match?.duoV236?.sides?.[side];
  if (!state || controls.super === true || controls.assist === true) return false;
  state.held = false; state.rearm = false; return true;
}
export function resetXenoTrialsDuoV236(match) {
  if (!match?.duoV236) return initializeXenoTrialsDuoV236(match);
  for (const side of SIDES) {
    const state = match.duoV236.sides[side];
    state.active = null; state.cooldown = 0; state.rearm = state.rearm || state.held;
  }
  return match.duoV236;
}
export function getXenoTrialsDuoViewV236(match) {
  if (!match?.duoV236) return null;
  return copy({ ...XENO_TRIALS_DUO_V236, enabled: enabled(match), sides: Object.fromEntries(SIDES.map(side => {
    const state = match.duoV236.sides[side];
    return [side, { ...getXenoTrialsDuoReadinessV236(match, side), held: state.held, rearm: state.rearm,
      active: state.active, lastReceipt: state.lastReceipt, stats: state.stats }];
  })) });
}
