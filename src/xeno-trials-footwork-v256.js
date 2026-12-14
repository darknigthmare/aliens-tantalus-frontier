import { getXenoTrialsPhysicalScaleV119 } from './xeno-trials-physical-scale-v119.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V254 } from './xeno-trials-painted-humanoid-v254.js';

// The current engine event ring survives a frame and is replaced by replay
// seeks. Neither the actors nor the canonical event log gain serialized data.
const tracks = new WeakMap();
const empty = Object.freeze([]);
const stride = 68, historyTicks = 48, maxContacts = 12;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// Use the same signed distance and measured double-support spans as
// getXenoTrialsPaintedNativePoseV254. Other actors keep the V255 cadence.
const walks = new Map();
for (const frame of XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V254) {
  if (frame.kind !== 'walk' || frame.walkIndex % 2) continue;
  const scale = getXenoTrialsPhysicalScaleV119(frame.fighterId, frame.variant).visibleHeight / frame.statureHeight;
  const walk = walks.get(frame.fighterId) || { variant: frame.variant };
  walk[frame.walkIndex / 2] = Math.abs(frame.supports[1][0] - frame.supports[0][0]) * scale;
  walks.set(frame.fighterId, walk);
}

function paintedStep(actor, foot, axis, walk) {
  const length = walk[0] + walk[1], sign = actor.facing;
  const boundary = value => {
    const distance = value * sign, cycle = Math.floor(distance / length);
    return 2 * cycle + Number(distance - cycle * length >= walk[0]);
  };
  const before = boundary(foot.x), now = boundary(actor.x);
  if (before === now || foot.facing !== sign) return null;
  const span = walk[Math.abs(Math.max(before, now) % 2)];
  return actor.x + axis * span * .5;
}

function active(match) {
  return match.phase === 'active' && !match.stageLinksV239?.transit && !match.clashV233?.active;
}

// Detached or older data returns null for the legacy distance-based sound
// observer. An empty native list means no contact, even if input was held.
export function getXenoTrialsFootworkV256(match) {
  const state = tracks.get(match?.events);
  if (!state) return null;
  return active(match) && state.round === match.round && state.passes === (match.stageLinksV239?.passes ?? 0)
    && match.tick === state.tick ? state.rows : empty;
}

export function copyXenoTrialsFootworkV256(match, snapshot) {
  const state = tracks.get(match.events);
  if (state) tracks.set(snapshot.events, { tick: state.tick, round: state.round, passes: state.passes, rows: state.rows });
}

function plant(state, actor, index, kind, x, direction, strength) {
  const row = Object.freeze({ kind, tick: state.tick, id: state.tick * 2 + index, x, direction, strength,
    side: actor.side, fighterId: actor.id, variant: actor.variant,
    instanceId: actor.instanceIdV232 ?? actor.instanceIdV180 ?? actor.side,
    targetInstanceV232: actor.instanceIdV232, targetInstanceV180: actor.instanceIdV180 });
  state.rows = Object.freeze([...state.rows.slice(1 - maxContacts), row]);
}

function observe(state, actor, index) {
  const instance = actor.instanceIdV232 ?? actor.instanceIdV180 ?? actor.side;
  let foot = state.feet[index];
  if (!foot || foot.instance !== instance || foot.id !== actor.id) {
    state.feet[index] = { instance, id: actor.id, x: actor.x, y: actor.y, vy: actor.vy, facing: actor.facing,
      axis: 0, distance: 0, travelTicks: 0, sliding: false };
    return;
  }
  const dx = actor.x - foot.x, distance = Math.abs(dx);
  const axis = Number(!!actor.previousInput?.right) - Number(!!actor.previousInput?.left);
  const evade = actor.movesetV207?.evade;
  const available = actor.hp > 0 && !actor.stun && !actor.hitFlash && !actor.eliminatedV234;
  // Body separation can exceed a full stride increment on a genuine jump,
  // notably on the first co-op tick. Reject its horizontal travel only.
  const local = distance <= 6;
  const grounded = available && local && !actor.y && !foot.y && !actor.attack && !actor.guard;
  const walking = grounded && !evade && dx * axis > .01;
  const sliding = grounded && evade && dx * evade.direction > .01;
  if (available && !foot.y && actor.y > 0 && actor.vy > 0) {
    plant(state, actor, index, 'jump', local ? foot.x : actor.x,
      (local ? Math.sign(dx) : axis) || actor.facing, clamp(actor.vy / 540, .55, 1.3));
  } else if (available && foot.y > 0 && foot.vy < 0 && !actor.y) {
    // A buffered evade can start on the landing tick. Keep the landing sound
    // and put its wake at the real point of support, before the slide.
    plant(state, actor, index, 'land', evade?.origin ?? actor.x, evade?.direction || (local ? Math.sign(dx) : axis) || actor.facing,
      clamp(-foot.vy / 520, .55, 1.35));
  } else if (sliding && evade.ticks === 1) {
    plant(state, actor, index, 'evade', evade.origin, evade.direction, clamp(distance / 4, .55, 1.2));
  } else if (grounded && ((foot.sliding && !sliding) || (foot.travelTicks >= 10 && axis !== foot.axis))) {
    plant(state, actor, index, 'brake', foot.x, foot.axis, foot.sliding ? .96 : .76);
  }
  // Measure directed travel, never elapsed animation time. A wall, turn, tag,
  // airborne arc, hit or failed input must not count toward the next stride.
  if (walking) {
    const continuing = foot.axis === axis && !foot.sliding;
    foot.distance = (continuing ? foot.distance : 0) + distance;
    foot.travelTicks = continuing ? foot.travelTicks + 1 : 1;
    const walk = walks.get(actor.id);
    const x = walk && walk.variant === actor.variant && !actor.movesetV207?.low
      ? paintedStep(actor, foot, axis, walk) : foot.distance >= stride ? actor.x : null;
    if (x !== null && state.tick - (foot.stepTick ?? -Infinity) >= 14) {
      foot.distance %= stride; foot.stepTick = state.tick;
      plant(state, actor, index, 'step', x, axis, clamp(distance / 2, .42, 1.15));
    }
  } else { foot.distance = 0; foot.travelTicks = 0; }
  foot.x = actor.x; foot.y = actor.y; foot.vy = actor.vy; foot.facing = actor.facing;
  foot.sliding = !!sliding; foot.axis = sliding ? evade.direction : axis;
}

// Sample once per completed 120 Hz step so identical replays at 30, 60 and
// 120 Hz receive the same presentation cues. Work is bounded to two actors.
export function observeXenoTrialsFootworkV256(match) {
  const ring = match.events;
  if (!active(match)) { tracks.delete(ring); return; }
  const passes = match.stageLinksV239?.passes ?? 0;
  let state = tracks.get(ring);
  if (!state?.feet || state.round !== match.round || state.passes !== passes || match.tick < state.tick) {
    state = { feet: [], tick: -1, round: match.round, passes, rows: empty };
    tracks.set(ring, state);
  }
  if (state.tick === match.tick) return;
  state.tick = match.tick;
  if (state.rows.length && state.tick - state.rows[0].tick >= historyTicks)
    state.rows = Object.freeze(state.rows.filter(row => state.tick - row.tick < historyTicks));
  for (let index = 0; index < Math.min(2, match.fighters.length); index++) {
    const actor = match.fighters[index];
    if (!actor || match.hordeV180 && actor.side !== 'player') continue;
    observe(state, actor, index);
  }
}
