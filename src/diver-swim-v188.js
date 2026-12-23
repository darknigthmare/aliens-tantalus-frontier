// V188 — how a diver in the HADAL suit moves through open water (bible §38.10: « nage en scaphandre »).
// The suit used to run upright in the middle of the water. The body now lies forward as it gains way, the legs beat
// from the hip in a slow flutter with soft knees, and it comes back upright to stop, to aim or to shoot.
// Presentation only: hitbox, speed, oxygen probe and accepted shots keep their owners. Angles in radians, in the
// facing's frame, read by the floating pose of player-locomotion-rig-v129.js. Every number is [PROPOSÉ].
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const DIVER_SWIM_V188 = Object.freeze({ speed: 190, travel: .98, dive: .26, climb: .3, sink: .34, maximum: 1.2, aimed: .3, heavy: .45,
  beat: { idle: 1.7, full: 7.2 }, kick: { idle: .13, full: .3 }, ease: 4.6, legEase: 11 });

/** Pure. The next pose after `seconds` of simulation; same steps, same pose. */
export function advanceDiverSwimV188(pose, { vx = 0, vy = 0, facing = 1, aiming = false, heavy = false, reduced = false, seconds = 0 } = {}) {
  const D = DIVER_SWIM_V188, next = pose?.swim ? pose : { schema: 188, kind: 'float', swim: true, clock: 0, effort: 0, tilt: 0, near: .5, nearKnee: 1, far: .05, farKnee: .7, facing };
  const forward = clamp(Math.abs(finite(vx)) / D.speed, 0, 1), vertical = clamp(finite(vy) / D.speed, -1, 1), effort = clamp(Math.hypot(forward, vertical), 0, 1);
  const wanted = clamp(forward * (D.travel + (vertical > 0 ? D.dive : D.climb) * vertical) + (1 - forward) * Math.max(0, vertical) * D.sink, 0, D.maximum)
    * (aiming ? D.aimed : 1) * (heavy ? D.heavy : 1);
  if (next.facing !== facing) { next.facing = facing; next.tilt *= .2; } // turning about passes through the upright body
  const step = Math.max(0, finite(seconds)), ease = rate => reduced ? 1 : 1 - Math.exp(-rate * step);
  next.tilt += (wanted - next.tilt) * ease(D.ease); next.effort += (effort - next.effort) * ease(D.ease);
  next.clock += reduced ? 0 : step * (D.beat.idle + (D.beat.full - D.beat.idle) * next.effort);
  const kick = reduced ? .16 : D.kick.idle + (D.kick.full - D.kick.idle) * next.effort, trail = .1 * next.effort, soft = .74 - .58 * next.effort;
  for (const [side, phase] of [['near', 0], ['far', Math.PI]]) {
    // The knee gives on the way back and stretches on the down-beat, a little after the thigh.
    const beat = reduced ? (side === 'near' ? 1 : -1) : Math.sin(next.clock + phase), late = reduced ? 0 : Math.sin(next.clock + phase - 1.1);
    const thigh = .04 + kick * beat - trail, knee = soft + kick * .6 * (1 - late);
    next[side] += (thigh - next[side]) * ease(D.legEase); next[`${side}Knee`] += (knee - next[`${side}Knee`]) * ease(D.legEase);
  }
  return next;
}
