import { getXenoTrialsFighterV96, getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsVisualEnvelopeV119, getXenoTrialsVisualSourceEnvelopeV252 } from './xeno-trials-scale-v110.js';

export const XENO_TRIALS_FLYERS_V251 = Object.freeze([
  'reference-v195-xeno-flying-azure', 'reference-v195-xeno-flying-crown', 'reference-v195-queen-four-wings-flying'
]);
const ids = new Set(XENO_TRIALS_FLYERS_V251);
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

export function hasXenoTrialsFlightV251(fighter) {
  const id = typeof fighter === 'string' ? fighter : fighter?.id;
  if (!ids.has(id)) return false;
  const definition = getXenoTrialsFighterV96(id), art = getXenoTrialsArtV96(id);
  return definition?.flightV251 === true && art?.visualRevision === 251 && art.locomotion === 'flying' && art.groundContact === false;
}
export function getXenoTrialsFlightLimitsV251(fighter, arena, sourceOnly = false) {
  if (!hasXenoTrialsFlightV251(fighter) || !arena) return null;
  const envelope = sourceOnly ? getXenoTrialsVisualSourceEnvelopeV252 : getXenoTrialsVisualEnvelopeV119;
  const shapes = [-1, 1].map(facing => envelope({ id: fighter.id, variant: fighter.variant, facing, x: 0, y: 0 }));
  if (shapes.some(shape => !shape)) return null;
  const minimumX = arena.left - Math.min(...shapes.map(shape => shape.left));
  const maximumX = arena.right - Math.max(...shapes.map(shape => shape.right));
  const minimumAltitude = Math.max(24,16 - Math.min(...shapes.map(shape => shape.bottom))),
    maximumAltitude = arena.height - Math.max(...shapes.map(shape => shape.top)) - 16;
  if (![minimumX, maximumX, maximumAltitude].every(Number.isFinite)
    || maximumX <= minimumX || maximumAltitude < minimumAltitude) return null;
  return { minimumX, maximumX, minimumAltitude, maximumAltitude, cruiseAltitude: clamp(44,minimumAltitude,maximumAltitude), verticalSpeed: 170 };
}
export function confineXenoTrialsFlightV251(fighter, arena, sourceOnly = false) {
  const limits = getXenoTrialsFlightLimitsV251(fighter, arena, sourceOnly);
  if (!limits) return false;
  fighter.x = clamp(fighter.x, limits.minimumX, limits.maximumX);
  const y = fighter.y;
  fighter.y = clamp(y, limits.minimumAltitude, limits.maximumAltitude);
  if (fighter.y !== y) fighter.vy = 0;
  return true;
}
export function initializeXenoTrialsFlightV251(fighter, arena, sourceOnly = false) {
  if (!hasXenoTrialsFlightV251(fighter)) return false;
  const limits = getXenoTrialsFlightLimitsV251(fighter, arena, sourceOnly);
  if (!limits) throw new Error(`Reference wings do not fit Trials: ${fighter.id}`);
  fighter.y = limits.cruiseAltitude; fighter.vy = 0;
  return confineXenoTrialsFlightV251(fighter, arena, sourceOnly);
}
export function stepXenoTrialsFlightV251(fighter, controls, dt, arena, canSteer) {
  const limits = getXenoTrialsFlightLimitsV251(fighter, arena);
  if (!limits) return false;
  const axis = canSteer && fighter.hp > 0 ? Number(controls.jump === true) - Number(controls.guard === true) : 0;
  fighter.vy = axis * limits.verticalSpeed;
  fighter.y += fighter.vy * dt;
  return confineXenoTrialsFlightV251(fighter, arena);
}
export function validXenoTrialsFlightV251(fighter, arena, sourceOnly = false) {
  if (!hasXenoTrialsFlightV251(fighter)) return true;
  const limits = getXenoTrialsFlightLimitsV251(fighter, arena, sourceOnly);
  return Boolean(limits && Number.isFinite(fighter.x) && fighter.x >= limits.minimumX - 1e-8 && fighter.x <= limits.maximumX + 1e-8
    && Number.isFinite(fighter.y) && fighter.y >= limits.minimumAltitude - 1e-8 && fighter.y <= limits.maximumAltitude + 1e-8
    && Number.isFinite(fighter.vy) && Math.abs(fighter.vy) <= limits.verticalSpeed + 1e-8 && fighter.guard === false);
}
// Previously valid V251 positions remain admissible. Restore owners confine
// only their detached clone to the wider V252 visual union before resuming.
export const validXenoTrialsFlightSnapshotV252 = (fighter,arena) => validXenoTrialsFlightV251(fighter,arena)
  || validXenoTrialsFlightV251(fighter,arena,true);
