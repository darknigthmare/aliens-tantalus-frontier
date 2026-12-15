// Read both attacks on an independent millisecond clock. A difference in
// startup is not a hit prediction. Distance and hit reactions belong to play.
export function compareXenoTrialsMotionsV265(first, second) {
  if (!first || !second) return null;
  const duration = Math.max(first.duration, second.duration);
  function at(motion, ms) {
    // Once ready, hold the recovery drawing but clear the active phase.
    const ready = ms >= motion.duration;
    const sample = Math.min(ms, motion.duration - 1);
    return { ready, sample, phase: ready ? -1 : motion.phaseAt(sample) };
  }
  return Object.freeze({
    duration,
    startupDelta: first.times[0] - second.times[0],
    readyDelta: first.duration - second.duration,
    at(ms) {
      if (!Number.isFinite(ms) || ms < 0 || ms > duration) return null;
      return [at(first, ms), at(second, ms)];
    }
  });
}
