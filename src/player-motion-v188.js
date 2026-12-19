import { smoothHumanStepV136, humanMotionEnvelopeV136 } from './human-motion-v136.js';
import { resolvePlayerArmPoseV125 } from './player-body-rig-v125.js';
import { PLAYER_MODULAR_SOURCE_ANCHORS_V160 } from './player-human-proportions-v160.js';

/** Secondary motion of the modular marine (V188). Presentation only.
 *
 * The V125/V129 frame stays authoritative: collision box, feet line, pivots,
 * shoulders used by the weapon solver, grip, muzzle and accepted-shot origin
 * are never read from this module. It adds, on the drawn body only:
 *   - ankle roll (heel strike, heel-off/toe-off) around a contact that stays
 *     fixed in the world;
 *   - a spine pitch driven by observed acceleration, landings and posture
 *     changes (damped spring, simulation time);
 *   - shoulder counter-rotation against the solved legs, head stabilisation,
 *     a lagging pack, breathing, an eased profile turn;
 *   - a speed-scaled arm swing with elbow flexion for empty hands.
 * Hands stay on their weapon/prop targets: the drawn shoulders move, the
 * targets do not, and the offset is reduced until both arms reach.
 *
 * Every amplitude below is a tuned project value [PROPOSÉ] inside the ranges
 * cited in docs/development/PLAYER_MOTION_V188.md; none is a measurement of
 * the film or of a motion capture.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, finite(value, low)));
const point = (x, y) => ({ x, y });
const validPoint = value => Number.isFinite(value?.x) && Number.isFinite(value?.y);
const facingOf = actor => finite(actor?.facing, 1) < 0 ? -1 : 1;

export const PLAYER_MOTION_V188 = freeze({
  schema: 188,
  // Spine pitch (radians, world sign: positive leans towards +x).
  pitch: { frequency: 15, damping: 1, maximum: .13,
    accelerationReference: 1500, accelerationLean: .12,
    landingKick: 4, landingSpeedReference: 900, takeoffKick: 1.1, postureKick: 1.7 },
  // Pack and loose gear follow the spine late and overshoot once.
  pack: { frequency: 10, damping: .5, maximum: .09 },
  head: { stabilisation: .75 },
  turn: { duration: .16, narrowing: .42 },
  breath: { restRate: .25, exertionRate: .3, restAmplitude: .02, exertionAmplitude: .016,
    exertionRise: 3, exertionFall: 6 },
  // Source pixels of the native 1254 px torso page (1.3 per canonical pixel).
  counterRotation: { sourcePixels: 3.2, twoHandedWeapon: .45 },
  footRoll: { toeOffWalk: .36, toeOffRun: .52, heelStrikeWalk: .26, heelStrikeRun: .16,
    heelOffStartWalk: .55, heelOffStartRun: .2, releaseEnd: .4, strikeStart: .7, flattenEnd: .16, crouchFactor: .5,
    // Ankle angular speed limit (rad/s): reversals, posture changes and stops
    // cannot snap a boot; steady running stays below it.
    maximumRate: 12 },
  armSwing: { walk: 9, run: 14, elbowLiftWalk: 2, elbowLiftRun: 7 },
  // Airborne legs (canonical pixels, before scale), retuned on 2026-11-28 for the
  // upright jump torso (Q-M1: hip about 48 px above the hitbox bottom instead of 28).
  // With forward travel the legs split: the lead knee rises in front, the trailing
  // leg stays long behind with the toe pointed, then both reach for the deck
  // while falling. Feet never go below the hitbox bottom.
  airborne: { speedReference: 200, backwardTravel: .3, reachMargin: .94, deckMargin: 1, blendIn: .18,
    rise: { leadForward: 32, leadClearance: 36, trailBack: 62, trailClearance: 38, trailToe: .45 },
    fall: { leadForward: 22, leadClearance: 14, trailBack: 28, trailClearance: 16, trailToe: .1 } },
  forwardResponse: .08, maximumGap: .25, teleport: 160
});
const M = PLAYER_MOTION_V188;

function spring(position, velocity, target, frequency, damping, seconds) {
  // Semi-implicit steps of at most 1/240 s: stable for these frequencies and
  // reproducible for a given sequence of simulation clocks.
  const steps = Math.max(1, Math.ceil(seconds * 240)), h = seconds / steps;
  let x = position, v = velocity;
  for (let n = 0; n < steps; n++) {
    v += (frequency * frequency * (target - x) - 2 * damping * frequency * v) * h;
    x += v * h;
  }
  return [x, v];
}

const neutral = (actor, time, context) => ({ schema: 188, context, time,
  x: finite(actor.x), y: finite(actor.y), vx: finite(actor.vx), vy: finite(actor.vy),
  facing: facingOf(actor), grounded: actor.grounded === true, crouching: Boolean(actor.crouching),
  pitch: 0, pitchVelocity: 0, pack: 0, packVelocity: 0, turnAt: null, airborneAt: actor.grounded === true ? null : time,
  breathPhase: 0, exertion: 0, forward: 1, acceleration: 0, roll: { near: 0, far: 0 }, reseeded: true });

const cycle = value => (value % 1 + 1) % 1;
/** Wanted ankle roll of both feet from the observed V129 gait state. */
function rollTargets(locomotion, actor, forward) {
  const none = { near: 0, far: 0 };
  if (locomotion?.schema !== 129 || !locomotion.hasWalked || actor.grounded !== true
    || ![locomotion.cycles, locomotion.duty, locomotion.stride].every(Number.isFinite)) return none;
  const duty = locomotion.duty, reversed = (locomotion.direction ?? facingOf(actor)) < 0;
  const envelope = humanMotionEnvelopeV136(locomotion, locomotion.stride);
  const run = smoothHumanStepV136((Math.abs(finite(actor.vx)) - 100) / 90);
  const side = offset => {
    const phase = cycle(locomotion.cycles + offset), swinging = phase >= duty;
    const stance = swinging ? 0 : reversed ? 1 - phase / duty : phase / duty;
    const progress = swinging ? (phase - duty) / (1 - duty) : 0;
    return playerFootRollV188({ swinging, stance, swing: reversed ? 1 - progress : progress, run, envelope,
      forward, crouching: Boolean(actor.crouching) });
  };
  const recovering = locomotion.stopRecoveryV165?.side;
  return { near: recovering === 'near' ? 0 : side(0), far: recovering === 'far' ? 0 : side(.5) };
}

/** Observe once per simulation step, after physics. The same clock returns the
 * same state; a pause, a redraw or a snapshot cannot advance a spring. Scene
 * changes, resumes and teleports start from rest. Reduced motion has no state:
 * every consumer then draws the unchanged V129 body. */
export function advancePlayerMotionStateV188(previous, actor, timeSeconds,
  { context = '', reducedMotion = false, locomotionState = null } = {}) {
  if (reducedMotion || !actor || ![actor.x, actor.y, timeSeconds].every(Number.isFinite) || timeSeconds < 0) return null;
  const inactive = actor.alive === false || actor.downed || actor.climbing || actor.inVehicle
    || actor.ventTransit || actor.vehicleAccessPhase;
  const prior = previous?.schema === 188 && previous.context === context && timeSeconds >= previous.time
    && timeSeconds - previous.time <= M.maximumGap
    && Math.hypot(actor.x - previous.x, actor.y - previous.y) <= M.teleport ? previous : null;
  if (!prior || inactive) return freeze(neutral(actor, timeSeconds, context));
  const dt = timeSeconds - prior.time;
  if (!(dt > 0)) return prior;
  const facing = facingOf(actor), grounded = actor.grounded === true, crouching = Boolean(actor.crouching);
  const vx = finite(actor.vx), vy = finite(actor.vy);
  const acceleration = grounded && prior.grounded ? (vx - prior.vx) / dt : 0;
  const target = clamp(acceleration / M.pitch.accelerationReference, -1, 1) * M.pitch.accelerationLean;
  let velocity = prior.pitchVelocity;
  if (grounded && !prior.grounded) {
    velocity += facing * M.pitch.landingKick * clamp(Math.max(0, prior.vy) / M.pitch.landingSpeedReference);
  } else if (!grounded && prior.grounded && vy < 0) velocity -= facing * M.pitch.takeoffKick;
  if (crouching !== prior.crouching) velocity += facing * M.pitch.postureKick * (crouching ? 1 : -.6);
  let [pitch, pitchVelocity] = spring(prior.pitch, velocity, target, M.pitch.frequency, M.pitch.damping, dt);
  if (Math.abs(pitch) > M.pitch.maximum) { pitch = Math.sign(pitch) * M.pitch.maximum; pitchVelocity = 0; }
  let [pack, packVelocity] = spring(prior.pack, prior.packVelocity, pitch, M.pack.frequency, M.pack.damping, dt);
  if (Math.abs(pack - pitch) > M.pack.maximum) { pack = pitch + Math.sign(pack - pitch) * M.pack.maximum; packVelocity = pitchVelocity; }
  const speed = Math.abs(vx), moving = grounded && speed > 12;
  const effort = moving ? clamp(speed / 245) : 0;
  const tau = effort > prior.exertion ? M.breath.exertionRise : M.breath.exertionFall;
  const exertion = prior.exertion + (effort - prior.exertion) * -Math.expm1(-dt / tau);
  const breathPhase = (prior.breathPhase + dt * (M.breath.restRate + M.breath.exertionRate * exertion)) % 1;
  const wanted = !moving ? prior.forward > .5 ? 1 : 0 : Math.sign(vx) === facing ? 1 : 0;
  const forward = prior.forward + (wanted - prior.forward) * -Math.expm1(-dt / M.forwardResponse);
  // A profile turn exchanges the two depth labels; each physical boot keeps its angle.
  const before = facing !== prior.facing ? { near: prior.roll.far, far: prior.roll.near } : prior.roll;
  const wantedRoll = rollTargets(locomotionState, actor, forward), limit = M.footRoll.maximumRate * dt;
  const roll = Object.fromEntries(['near', 'far'].map(side => [side,
    before[side] + clamp(wantedRoll[side] - before[side], -limit, limit)]));
  return freeze({ schema: 188, context, time: timeSeconds, x: actor.x, y: actor.y, vx, vy, facing, grounded, crouching,
    pitch, pitchVelocity, pack, packVelocity, turnAt: facing !== prior.facing ? timeSeconds : prior.turnAt,
    airborneAt: grounded ? null : prior.grounded ? timeSeconds : prior.airborneAt ?? timeSeconds,
    breathPhase, exertion, forward, acceleration, roll, reseeded: false });
}

/** Ankle roll for one foot, in radians: positive lifts the heel around the
 * toe, negative lifts the toe around the heel. `stance` and `swing` are 0..1
 * in travel order (the caller reverses world phase when moving left). The
 * value is continuous across toe-off and heel strike and zero in mid-stance. */
export function playerFootRollV188({ swinging, stance = 0, swing = 0, run = 0, envelope = 1,
  forward = 1, crouching = false } = {}) {
  const R = M.footRoll, weight = clamp(envelope) * clamp(forward) * (crouching ? R.crouchFactor : 1);
  if (!(weight > 0)) return 0;
  const blend = clamp(run), toeOff = R.toeOffWalk + (R.toeOffRun - R.toeOffWalk) * blend;
  const strike = R.heelStrikeWalk + (R.heelStrikeRun - R.heelStrikeWalk) * blend;
  const start = R.heelOffStartWalk + (R.heelOffStartRun - R.heelOffStartWalk) * blend;
  const heelOff = swinging ? 1 - smoothHumanStepV136(clamp(swing) / R.releaseEnd)
    : smoothHumanStepV136((clamp(stance) - start) / (1 - start));
  const toeUp = swinging ? smoothHumanStepV136((clamp(swing) - R.strikeStart) / (1 - R.strikeStart))
    : 1 - smoothHumanStepV136(clamp(stance) / R.flattenEnd);
  return (toeOff * heelOff - strike * toeUp) * weight;
}

/** Rotate an already placed boot about its toe (heel-off) or its heel (toe-up).
 * The pivot keeps its world position, so a planted contact cannot slide and a
 * free boot cannot be pushed through the deck it has just cleared. */
export function rollPlayerFootV188(foot, roll, facing = 1) {
  if (!foot || !validPoint(foot.ankle) || !validPoint(foot.heel) || !validPoint(foot.toe)
    || !validPoint(foot.sole) || !(Math.abs(roll) > 1e-9)) return foot;
  const pivot = roll > 0 ? foot.toe : foot.heel, angle = (facing < 0 ? -1 : 1) * roll;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const turn = p => point(pivot.x + cos * (p.x - pivot.x) - sin * (p.y - pivot.y),
    pivot.y + sin * (p.x - pivot.x) + cos * (p.y - pivot.y));
  return { ...foot, ankle: turn(foot.ankle), sole: turn(foot.sole), heel: turn(foot.heel), toe: turn(foot.toe),
    flatSoleV188: point(foot.sole.x, foot.sole.y), rollV188: roll, pivotV188: roll > 0 ? 'toe' : 'heel' };
}

/** Airborne sole targets for the drawn legs. `base` holds the V129 targets
 * ({ sole, clearance, forward, angle } per side, canonical pixels), which the
 * service pouch and every non-presented consumer keep using. Travel in the
 * facing direction blends them towards a split stride; a standing or backward
 * jump keeps (most of) the V129 tuck. Returns world soles and foot angles. */
export function playerAirborneFeetV188(state, { hips, floor, scale = 1, facing = 1, vx = 0, base, legReach } = {}) {
  if (state?.schema !== 188 || !validPoint(hips?.near) || !validPoint(hips?.far) || !Number.isFinite(floor) || !base) return null;
  const A = M.airborne, f = facing < 0 ? -1 : 1, s = finite(scale, 1);
  const forward = Math.sign(finite(vx)) === f ? 1 : A.backwardTravel;
  // Eased in from take-off (simulation time): the push-off leg leaves the deck
  // instead of jumping straight to the split.
  const since = Number.isFinite(state.airborneAt) ? finite(state.time) - state.airborneAt : A.blendIn;
  const h = smoothHumanStepV136(Math.abs(finite(vx)) / A.speedReference) * forward * smoothHumanStepV136(since / A.blendIn);
  // No split (standing jump, take-off frame): the V129 tuck is kept exactly.
  if (!(h > 0)) return null;
  const fall = clamp(base.extension), R = A.rise, F = A.fall, at = (key) => R[key] + (F[key] - R[key]) * fall;
  const toward = (from, to) => from + (to - from) * h;
  const wanted = {
    near: { forward: toward(base.near.forward, at('leadForward')), clearance: toward(base.near.clearance, at('leadClearance')),
      angle: base.near.angle },
    far: { forward: toward(base.far.forward, -at('trailBack')), clearance: toward(base.far.clearance, at('trailClearance')),
      angle: toward(base.far.angle, at('trailToe')) }
  };
  const out = {};
  for (const side of ['near', 'far']) {
    const w = wanted[side], hip = hips[side];
    let dx = f * w.forward * s, y = floor - Math.max(A.deckMargin, w.clearance) * s;
    // Stay inside the leg's reach: shorten the horizontal part, never the drop.
    const limit = finite(legReach, Infinity) * A.reachMargin, dy = y - hip.y;
    if (Math.hypot(dx, dy) > limit && limit > Math.abs(dy)) dx = Math.sign(dx) * Math.sqrt(limit * limit - dy * dy);
    out[side] = { sole: point(hip.x + dx, y), angle: w.angle };
  }
  return { ...out, split: h };
}

/** Channels for one drawn body, from the observed state and the solved legs. */
export function samplePlayerMotionV188(state, { timeSeconds, facing = 1, belt = null, legs = null,
  stride = 0, envelope = 0, run = 0, grounded = true, supportBlend = 0 } = {}) {
  if (state?.schema !== 188 || !validPoint(belt)) return null;
  // `turnAt` is null until a turn: every field stays finite or null, so the
  // state survives JSON and the Forge checkpoint graph encoder.
  const since = Number.isFinite(state.turnAt) ? finite(timeSeconds, state.time) - state.turnAt : Infinity;
  const twist = since >= 0 && since < M.turn.duration ? 1 - smoothHumanStepV136(since / M.turn.duration) : 0;
  const reach = legs && stride > 0
    ? Math.tanh((legs.near.ankle.x - legs.far.ankle.x) * (facing < 0 ? -1 : 1) / (stride * .25)) : 0;
  // The free arms oppose the actual split in flight, and carry that
  // balance through touchdown. Keep the standing torso counter unchanged.
  const transfer = grounded ? clamp(supportBlend) : 1;
  const speed = smoothHumanStepV136(Math.abs(finite(state.vx)) / M.airborne.speedReference);
  const swing = transfer * speed, strideWeight = Math.max(clamp(envelope), swing);
  const flight = !grounded && Number.isFinite(state.airborneAt)
    ? smoothHumanStepV136((state.time - state.airborneAt) / M.airborne.blendIn) : transfer;
  const lift = speed * flight * (grounded ? .45 : .75 - .4 * Math.tanh(finite(state.vy) / 650));
  const amplitude = M.breath.restAmplitude + M.breath.exertionAmplitude * state.exertion;
  return freeze({ schema: 188, active: true, pitch: state.pitch, packLag: state.pack - state.pitch, twist,
    counter: grounded ? reach * clamp(envelope) * (1 - twist) : 0,
    ...(swing > 0 ? { freeArms: { counter: reach * strideWeight * (1 - twist), lift } } : {}),
    breath: Math.sin(state.breathPhase * Math.PI * 2) * amplitude,
    envelope: clamp(envelope), run: clamp(run), forward: state.forward, exertion: state.exertion, belt: point(belt.x, belt.y) });
}

function build(bodyRig, motion, anatomical, k, armed) {
  const f = bodyRig.facing < 0 ? -1 : 1, m = bodyRig.matrix, B = motion.belt;
  const angle = clamp(motion.pitch * k, -M.pitch.maximum, M.pitch.maximum), sy = 1 + motion.breath * k;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  // world' = B + R(angle) · S(1, sy) · (world - B)
  const l11 = cos, l12 = -sin * sy, l21 = sin, l22 = cos * sy;
  const ex = m.e - B.x, ey = m.f - B.y;
  const matrix = { a: l11 * m.a + l12 * m.b, b: l21 * m.a + l22 * m.b, c: l11 * m.c + l12 * m.d, d: l21 * m.c + l22 * m.d,
    e: B.x + l11 * ex + l12 * ey, f: B.y + l21 * ex + l22 * ey };
  const source = bodyRig.sourceFrame.sourceShoulders;
  const mid = point((source.near.x + source.far.x) / 2, (source.near.y + source.far.y) / 2);
  const narrow = 1 - M.turn.narrowing * motion.twist * k;
  const shift = -motion.counter * M.counterRotation.sourcePixels * (armed ? M.counterRotation.twoHandedWeapon : 1) * k;
  const sourceShoulders = {
    near: point(mid.x + (source.near.x - mid.x) * narrow + shift, source.near.y),
    far: point(mid.x + (source.far.x - mid.x) * narrow - shift, source.far.y) };
  const world = p => point(matrix.a * p.x + matrix.c * p.y + matrix.e, matrix.b * p.x + matrix.d * p.y + matrix.f);
  const shoulders = { near: world(sourceShoulders.near), far: world(sourceShoulders.far) };
  const delta = point(shoulders.near.x - bodyRig.shoulders.near.x, shoulders.near.y - bodyRig.shoulders.near.y);
  return { ...bodyRig, matrix, shoulders,
    sourceFrame: { ...bodyRig.sourceFrame, sourceShoulders },
    neutralGrip: validPoint(bodyRig.neutralGrip) ? point(bodyRig.neutralGrip.x + delta.x, bodyRig.neutralGrip.y + delta.y) : bodyRig.neutralGrip,
    modularAnchorsV127: { ...anatomical, headAngle: finite(anatomical.headAngle) - f * angle * M.head.stabilisation },
    motionPackAngleV188: f * clamp(motion.packLag * k, -M.pack.maximum, M.pack.maximum),
    presentedV188: { schema: 188, weight: k, pitch: angle, breath: motion.breath * k, twist: motion.twist * k,
      counter: motion.counter * k, shoulderOffset: delta, weaponFrame: 'unchanged-v125-v129' } };
}
const reaches = arms => Boolean(arms && !arms.near.reachClamped && !arms.far.reachClamped);

/** The body actually drawn. `pose` is the weapon or action hand pose already
 * resolved on the unchanged frame; with none the hands are empty and follow
 * the shoulders. Returns the same object when there is nothing to present. */
export function presentPlayerMotionBodyV188(bodyRig, { pose = null, armed = false } = {}) {
  const motion = bodyRig?.motionV188;
  if (!motion?.active || !bodyRig.eligible || !bodyRig.matrix || bodyRig.hadalPresentationV188
    || !validPoint(bodyRig.shoulders?.near) || !validPoint(bodyRig.shoulders?.far) || !bodyRig.sourceFrame?.sourceShoulders) return bodyRig;
  const anatomical = bodyRig.modularAnchorsV127 || PLAYER_MODULAR_SOURCE_ANCHORS_V160[bodyRig.atlas]?.[bodyRig.frame];
  if (!anatomical) return bodyRig;
  const full = build(bodyRig, motion, anatomical, 1, armed);
  if (!pose || !validPoint(pose.grip)) return full;
  // Fixed hand targets: never let the moved shoulders pull a hand off them.
  if (!reaches(resolvePlayerArmPoseV125(bodyRig, pose))) return bodyRig;
  if (reaches(resolvePlayerArmPoseV125(full, pose))) return full;
  let low = 0, high = 1, best = null;
  for (let n = 0; n < 5; n++) {
    const k = (low + high) / 2, candidate = build(bodyRig, motion, anatomical, k, armed);
    if (reaches(resolvePlayerArmPoseV125(candidate, pose))) { low = k; best = candidate; } else high = k;
  }
  return best || bodyRig;
}

/** Empty hands: opposite to the solved legs, larger with speed, with the
 * forearm folding on the forward swing instead of a rigid pendulum. */
export function playerEmptyHandSwingV188(bodyRig) {
  const motion = bodyRig?.motionV188;
  if (!motion?.active) return null;
  const s = bodyRig.scale, A = M.armSwing, run = motion.run;
  const reach = (A.walk + (A.run - A.walk) * run) * s, lift = (A.elbowLiftWalk + (A.elbowLiftRun - A.elbowLiftWalk) * run) * s;
  const f = bodyRig.facing < 0 ? -1 : 1, c = motion.freeArms?.counter ?? motion.counter;
  const airborneLift = (motion.freeArms?.lift ?? 0) * s;
  // counter > 0: near foot ahead, so the near hand is behind and the far hand ahead.
  const hand = sign => {
    const forward = sign * c;
    // Open the forward forearm above the leading knee. The far wrist
    // otherwise stays hidden inside the jacket for most of the jump.
    const drive = Math.max(0, forward) * airborneLift * clamp(airborneLift / s);
    return point(f * (forward * (reach + 9 * airborneLift) + 30 * drive),
      -lift * Math.max(0, forward) ** 2 - .35 * lift * Math.max(0, -forward) ** 2
      - airborneLift * (12 + 7 * forward) - 7 * drive);
  };
  return { near: hand(-1), far: hand(1) };
}

/** What the last draw actually presented, for QA observation only: the drawn
 * shoulders and both solved arms beside their unchanged hand targets. */
export function playerMotionVisualV188(render) {
  if (!render?.drawn || !render.arms) return null;
  const arm = value => value ? { shoulder: value.shoulder, elbow: value.elbow, hand: value.hand, target: value.target,
    reachError: value.reachError, reachClamped: value.reachClamped, flexionDegrees: value.flexionDegrees } : null;
  return { schema: 188, presented: render.motionV188 || null, shoulders: (render.drawnBodyRigV188 || render.bodyRig)?.shoulders || null,
    arms: { near: arm(render.arms.near), far: arm(render.arms.far) } };
}
