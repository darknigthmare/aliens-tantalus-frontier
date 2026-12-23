// V188 — the body shows its effort (bible §38.12): walking into a strong wind, and dedicated gestures for actions
// that shared one common hand movement (valve, heavy lever, held scanner, welding, carrying a casualty).
// The wind is the one of the mission's weather (atmosphere-v188.js) and only under an open sky (weather-play-v188.js);
// it blows towards the left, as the rain and the dust are drawn. Gestures are presentation only: they never hold
// back a shot, a reload or a step, and grant nothing. Every value below is [PROPOSÉ]. Nothing is saved.
import { outdoorZoneV188 } from './weather-play-v188.js';

const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
export const WIND_WALK_V188 = Object.freeze({ strong: 1.4, storm: 1.5, direction: -1, leanPerWind: .115, brace: .3, slow: .86, stride: .86, frequency: 7 });

/** Casualty over the shoulders: seconds of the lift, hip point of the lying picture, shoulder it rests on, turn. */
const CARRY_V188 = Object.freeze({ seconds: 1.1, turn: 2.25, hip: Object.freeze({ x: 6, y: 14 }), shoulder: Object.freeze({ x: 7, y: 17 }) });

/** Pure: wind strength that weighs on a walk, 0 below a strong one. */
export function windOnGroundV188(profile, storm = false) {
  if (!profile || profile.airless) return 0;
  const wind = storm ? Math.max(WIND_WALK_V188.storm, finite(profile.wind)) : finite(profile.wind);
  return wind >= WIND_WALK_V188.strong ? wind : 0;
}

const GESTURES = Object.freeze([
  ['cutting-torch', /SOUDER|D[ÉE]COUPER|\bWELD|CUT OPEN|CUT THROUGH/],
  ['valve-turn', /VANNE|VALVE|VOLANT|ROBINET|PURGE/],
  ['scanner-hold', /SCAN|TESTER|\bTEST\b|THERMOM|PR[ÉE]LEV|SAMPLE|EXAMIN|ANALY|MESUR|MEASUR/],
  ['lever-pull', /LEVIER|LEVER\b|TREUIL|WINCH|DISJONCTEUR|BREAKER|\bFORCER|\bFORCE\b|TRAPPE|HATCH|M[ÂA]CHOIRES|JAWS|RIDEAU|SHUTTER|CLOISON|BULKHEAD|[ÉE]CARTER|GRAVIT/]
]);
/** Pure: the gesture a held action calls for, from the words the player reads (French or English). */
export function holdGestureForV188(prompt) {
  const words = String(prompt || '').toUpperCase();
  return GESTURES.find(([, pattern]) => pattern.test(words))?.[0] || 'control-use';
}

/** Sparks a held action throws: a torch at work, a few beads for steel that is forced, none for a reading or a bare hand. */
export function holdSparksV188(engine) {
  const modes = [engine?.player, engine?.coopEnabled ? engine.coop : null].map(actor => actor?.holdGestureV188?.mode);
  return modes.includes('cutting-torch') ? 1 : modes.includes('lever-pull') ? .3 : 0;
}

export function withBodyEffortV188(Base) {
  if (Base.bodyEffortV188) return Base;
  return class BodyEffortV188 extends Base {
    static bodyEffortV188 = true;

    /** Wind here and now, in the open only. */
    windHereV188() {
      const profile = this.weatherPlayProfileV188; if (!profile) return 0;
      if (!this.routeDepotExteriorV188?.() && !outdoorZoneV188(this.missionLevelRuntime?.templateId, this.missionLevelVisualState?.activeZoneId)) return 0;
      return windOnGroundV188(profile, Boolean(this.missionLevelVisualState?.storm));
    }
    squadCarrySpeedScaleV132(actor) { return finite(super.squadCarrySpeedScaleV132?.(actor), 1) * (actor?.windWalkV188?.against ? WIND_WALK_V188.slow : 1); }

    interact(actor = this.player) {
      const prompt = actor ? this.getInteractionPrompt?.(actor) : '', result = super.interact(actor);
      if (result && actor) actor.holdPromptV188 = prompt || '';
      return result;
    }
    /** The held action in progress for this operator, whatever the mission layer that owns it. */
    heldWorkV188(actor) {
      for (const layer of [this.annexMissionV188, this.addedMissionV188, this.colonyLevelV188, this.stationLevelV188, this.queensLevelV188]) {
        const holding = layer?.runtime?.holding;
        if (holding && !holding.paused && (holding.actor || this.player) === actor && this.keys?.has(actor === this.coop ? 'KeyY' : 'KeyE')) return holding;
      }
      return null;
    }

    updatePlayer(actor, delta, controls) {
      const result = super.updatePlayer(actor, delta, controls);
      if (actor && delta > 0) { this.observeWindWalkV188(actor, delta); this.observeHoldGestureV188(actor, delta, controls); }
      return result;
    }
    observeWindWalkV188(actor, delta) {
      const R = WIND_WALK_V188, wind = actor.alive && !actor.downed && actor.grounded && !actor.climbing && !actor.inVehicle && !actor.floatV188 ? this.windHereV188() : 0, state = actor.windWalkV188;
      if (!wind && !state) return;
      const speed = finite(actor.vx), against = Boolean(wind && speed * R.direction < -12), next = state || (actor.windWalkV188 = { tilt: 0, tiltV: 0, against: false });
      next.against = against;
      // Shorter steps, taken up at rest only: a planted boot never slides because the stride changed under it.
      if (Math.abs(speed) < 12 || !wind) actor.gaitStrideScaleV188 = wind ? R.stride : 1;
      const facing = actor.facing < 0 ? -1 : 1, lean = wind * R.leanPerWind * (against ? Math.min(1, Math.abs(speed) / 150) : speed * R.direction > 12 ? 0 : R.brace);
      const target = -R.direction * facing * lean * (actor.crouching || actor.reloading ? .4 : 1);
      if (this.accessibilityRuntime?.reducedMotion) { next.tilt = target; next.tiltV = 0; }
      else for (let n = Math.max(1, Math.ceil(delta * 240)), h = delta / n; n > 0; n--) { next.tiltV += (R.frequency * R.frequency * (target - next.tilt) - 2 * R.frequency * next.tiltV) * h; next.tilt += next.tiltV * h; }
      if (!wind && Math.abs(next.tilt) < .002) { actor.windWalkV188 = null; if (actor.bodyPoseV188?.kind === 'wind') actor.bodyPoseV188 = null; return; }
      if (actor.floatV188) return;
      actor.bodyPoseV188 = actor.grounded ? { schema: 188, kind: 'wind', tilt: next.tilt } : null;
    }
    /** The casualty lies over the shoulders of the operator: hips on the shoulder, legs held in front, trunk down the back. */
    drawSquadActor(ctx, member) {
      const carrier = member?.carriedByV132 && [this.player, this.coop].find(actor => actor?.holdGestureV188?.mode === 'carry-casualty' && this.squadActorV132?.(member.carriedByV132) === actor);
      if (!carrier) return super.drawSquadActor(ctx, member);
      const C = CARRY_V188, own = member.facing, side = carrier.facing < 0 ? -1 : 1, t = Math.min(1, carrier.holdGestureV188.elapsed / C.seconds), k = t * t * (3 - 2 * t);
      const hipX = member.x + member.w / 2 + side * C.hip.x, hipY = member.y + member.h - C.hip.y, toX = carrier.x + carrier.w / 2 + side * C.shoulder.x, toY = carrier.y + C.shoulder.y;
      member.facing = -side; ctx.save();
      try { ctx.translate(hipX + (toX - hipX) * k, hipY + (toY - hipY) * k); ctx.rotate(-side * C.turn * k); ctx.translate(-hipX, -hipY); return super.drawSquadActor(ctx, member); } finally { ctx.restore(); member.facing = own; }
    }
    observeHoldGestureV188(actor, delta, controls) {
      const free = actor.alive && !actor.downed && actor.grounded && !actor.inVehicle && !actor.climbing;
      const carrying = free && Boolean(this.isSquadCarrierV132?.(actor));
      const held = free && !carrying && !actor.reloading && !this.keys?.has(controls?.fire) && !(finite(actor.fireClock) > 0) && !actor.aimLockedV124 && Math.abs(finite(actor.vx)) < 12 ? this.heldWorkV188(actor) : null;
      const mode = carrying ? 'carry-casualty' : held ? holdGestureForV188(actor.holdPromptV188) : null;
      if (!mode) { actor.holdGestureV188 = null; return; }
      const x = held?.x, side = Number.isFinite(x) && !actor.pointerAimV83 && !actor.gamepadAimV83 ? x - actor.x - actor.w / 2 : 0;
      if (Math.abs(side) > 14) actor.facing = Math.sign(side);
      actor.holdGestureV188 = { schema: 188, mode, elapsed: actor.holdGestureV188?.mode === mode ? actor.holdGestureV188.elapsed + delta : 0 };
    }
  };
}
