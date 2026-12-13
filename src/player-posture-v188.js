import { smoothHumanStepV136 } from './human-motion-v136.js';

/** Posture transitions of the modular marine (V188, owner decision Q-M2 of
 * 2026-11-28).
 *
 * The torso is a set of separate images (stand/travel, aim/fire, crouch,
 * hurt). Changing image used to move the shoulders, hence the weapon, in one
 * frame (25 px for a crouch, 6 px for a shot from idle). The posture state
 * changes at once, exactly as before (input, collision box, feet line, frame
 * choice and accepted-shot timing are untouched); only the registration of the
 * new torso image starts where the previous one was drawn and eases to its own
 * place within PLAYER_POSTURE_V188.duration. The offset is applied to the
 * shared body frame (pelvis, torso, shoulders, neutral grip), so the weapon
 * follows the torso and the accepted-shot origin stays the drawn muzzle.
 *
 * State is observed once per simulation step (same clock as V129/V188).
 * Reduced motion keeps no state: every change is instantaneous again.
 * The duration is a tuned project value [PROPOSÉ] inside the 0.08–0.12 s
 * range chosen by the owner; it is not a measurement.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const validPoint = value => Number.isFinite(value?.x) && Number.isFinite(value?.y);
const point = (x, y) => ({ x, y });

export const PLAYER_POSTURE_V188 = freeze({
  schema: 188,
  // Seconds [PROPOSÉ], owner range 0.08–0.12 s.
  duration: .1,
  // A larger registration gap is not a posture change (scene, art fallback):
  // it is drawn at once, as before.
  maximumOffset: 48,
  maximumGap: .25, teleport: 160, sampleWindow: .05,
  families: ['stand', 'combat', 'crouch', 'cover-peek', 'air', 'hurt']
});
const P = PLAYER_POSTURE_V188;

/** Posture family of an admitted body (V125 frame or V127 hurt body). Other
 * actions, transit poses and the HADAL presentation return null: they keep
 * their own authored timing and are never blended. */
export function playerPostureFamilyV188(bodyRig) {
  if (!bodyRig?.eligible || !bodyRig.matrix || !validPoint(bodyRig.shoulders?.near) || !validPoint(bodyRig.pivot)
    || bodyRig.hadalPresentationV188 || bodyRig.atlas === 'transit-v128') return null;
  if (bodyRig.actionV127) return bodyRig.actionV127.mode === 'hurt' ? 'hurt' : null;
  if (bodyRig.gait === 'airborne') return 'air';
  if (bodyRig.crouching) return bodyRig.stance === 'cover-peek' ? 'cover-peek' : 'crouch';
  return bodyRig.atlas === 'combat' ? 'combat' : 'stand';
}

/** Near shoulder relative to the feet pivot, in facing-local pixels. */
export function playerPostureVectorV188(bodyRig) {
  const f = bodyRig.facing < 0 ? -1 : 1;
  return point((bodyRig.shoulders.near.x - bodyRig.pivot.x) * f, bodyRig.shoulders.near.y - bodyRig.pivot.y);
}

const remaining = (state, timeSeconds) => {
  const since = finite(timeSeconds, state.time) - finite(state.startedAt, -Infinity);
  return since >= 0 && since < P.duration ? 1 - smoothHumanStepV136(since / P.duration) : 0;
};
// Keep the fraction actually reached when a second input interrupts
// the first. Shoulder displacement includes pose-specific registration
// and therefore cannot serve as a percentage of the leg bend.
const squat = family => family === 'crouch' ? 1 : 0;
function displayedSquat(state, timeSeconds) {
  const target = squat(state.family);
  return target + (finite(state.squatFrom, target) - target) * remaining(state, timeSeconds);
}
const displayed = (state, timeSeconds) => {
  const k = remaining(state, timeSeconds);
  return point(state.raw.x + state.offset.x * k, state.raw.y + state.offset.y * k);
};
// The simulation observes the state at the end of every step, so a draw or a
// shot reads a state of the same step. One from another clock (scene reset,
// scripted time jump, a host that does not run the step) offsets nothing.
const stale = (state, timeSeconds) => !Number.isFinite(timeSeconds) || timeSeconds < state.time
  || timeSeconds - state.time > P.sampleWindow;
const bounded = offset => Math.hypot(offset.x, offset.y) <= P.maximumOffset ? offset : point(0, 0);

const FOOT_POINTS = ['ankle', 'sole', 'heel', 'toe'];
/** Drawn boots relative to the feet pivot, facing-local, for the take-off and
 * landing blend. Null when a leg is missing. */
function localFeet(legs, bodyRig) {
  if (!legs || !bodyRig?.pivot) return null;
  const f = bodyRig.facing < 0 ? -1 : 1, out = {};
  for (const side of ['near', 'far']) {
    if (!FOOT_POINTS.every(key => validPoint(legs[side]?.[key]))) return null;
    out[side] = Object.fromEntries(FOOT_POINTS.map(key => [key,
      point((legs[side][key].x - bodyRig.pivot.x) * f, legs[side][key].y - bodyRig.pivot.y)]));
  }
  return out;
}

/** Observe once per simulation step, after physics, with the body admitted for
 * this step (before any posture offset) and the legs drawn for it. Same
 * inputs, same state. */
export function advancePlayerPostureStateV188(previous, actor, timeSeconds,
  { context = '', reducedMotion = false, bodyRig = null, legs = null } = {}) {
  if (reducedMotion || !actor || ![actor.x, actor.y, timeSeconds].every(Number.isFinite) || timeSeconds < 0) return null;
  const family = playerPostureFamilyV188(bodyRig);
  const raw = family ? playerPostureVectorV188(bodyRig) : null;
  const grounded = actor.grounded === true;
  const base = { schema: 188, kind: 'posture', context, time: timeSeconds, x: actor.x, y: actor.y, family, raw,
    offset: point(0, 0), startedAt: null, grounded, feet: family ? localFeet(legs, bodyRig) : null, feetFrom: null, feetAt: null };
  const prior = previous?.schema === 188 && previous.kind === 'posture' && previous.context === context
    && timeSeconds >= previous.time && timeSeconds - previous.time <= P.maximumGap
    && Math.hypot(actor.x - previous.x, actor.y - previous.y) <= P.teleport ? previous : null;
  if (!prior || !family || !prior.family || actor.alive === false || actor.downed) return freeze(base);
  // Take-off and landing: the drawn boots leave from where they were drawn.
  const feetChange = prior.grounded !== grounded && prior.feet;
  const keepFeet = !feetChange && prior.feetFrom && timeSeconds - prior.feetAt < P.duration;
  const feet = feetChange ? { feetFrom: prior.feet, feetAt: timeSeconds }
    : keepFeet ? { feetFrom: prior.feetFrom, feetAt: prior.feetAt } : {};
  if (family === prior.family) return freeze({ ...base, ...feet, offset: prior.offset, startedAt: prior.startedAt,
    ...(Number.isFinite(prior.squatFrom) && remaining(prior, timeSeconds) ? { squatFrom: prior.squatFrom } : {}) });
  const lowChange = (prior.family === 'crouch' && family === 'stand')
    || (prior.family === 'stand' && family === 'crouch');
  const from = displayed(prior, timeSeconds);
  const offset = bounded(point(from.x - raw.x, from.y - raw.y));
  return freeze({ ...base, ...feet, ...(lowChange ? { squatFrom: displayedSquat(prior, timeSeconds) } : {}),
    offset, startedAt: offset.x || offset.y ? timeSeconds : null, from: prior.family });
}

/** World boots to blend from after a take-off or a landing, with the remaining
 * weight (1 → 0 over the duration), or null. Only the drawn boots use it: the
 * certified contacts, the pelvis and the weapon frame do not. */
export function samplePlayerPostureFeetV188(state, bodyRig, timeSeconds = bodyRig?.timeSeconds) {
  if (state?.schema !== 188 || state.kind !== 'posture' || !state.feetFrom || !bodyRig?.pivot || stale(state, timeSeconds)) return null;
  const since = finite(timeSeconds, state.time) - state.feetAt;
  if (!(since >= 0 && since < P.duration)) return null;
  const k = 1 - smoothHumanStepV136(since / P.duration), f = bodyRig.facing < 0 ? -1 : 1;
  const world = p => point(bodyRig.pivot.x + p.x * f, bodyRig.pivot.y + p.y);
  return { k, ...Object.fromEntries(['near', 'far'].map(side => [side,
    Object.fromEntries(FOOT_POINTS.map(key => [key, world(state.feetFrom[side][key])]))])) };
}

/** World offset to add to the body frame for this body at its own clock, or
 * null. A change of family not yet observed (a shot accepted between two
 * simulation steps) starts here at progress 0, so the accepted shot and the
 * next draw use the same registration. */
export function samplePlayerPostureOffsetV188(state, bodyRig, timeSeconds = bodyRig?.timeSeconds) {
  if (state?.schema !== 188 || state.kind !== 'posture' || !state.family || !state.raw || stale(state, timeSeconds)) return null;
  const family = playerPostureFamilyV188(bodyRig);
  if (!family) return null;
  const raw = playerPostureVectorV188(bodyRig), f = bodyRig.facing < 0 ? -1 : 1;
  let local;
  if (family === state.family) {
    const k = remaining(state, timeSeconds);
    local = point(state.offset.x * k, state.offset.y * k);
  } else {
    const from = displayed(state, timeSeconds);
    local = bounded(point(from.x - raw.x, from.y - raw.y));
  }
  if (!(Math.abs(local.x) + Math.abs(local.y) > 1e-9)) return null;
  return freeze({ x: local.x * f, y: local.y, family,
    ...(family === state.family && Number.isFinite(state.squatFrom) ? { squat: displayedSquat(state, timeSeconds) } : {}),
    from: family === state.family ? state.from || null : state.family });
}
