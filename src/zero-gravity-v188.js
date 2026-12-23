// V188 — full weightlessness (bible §38.10). Until now the lightest place of the game was 30 % gravity: a long jump.
// Where the story really cuts the gravity, the operator floats: nothing pulls, a push lasts until something stops it.
//   · on a deck the soles grip: slow walk, cover, aim, E and every ordinary action keep the ordinary path;
//   · the jump key is a gentle push off the deck (or off any wall within arm's reach while floating);
//   · in the air the movement keys push: strongly with a surface in reach; in the open only a pressure suit with its
//     manoeuvring jets does (2026-12-23): anyone else can just twist and swim, very slowly, and leaves by the next wall;
//   · creatures hold the walls and decks by their claws and the squad by its soles; the dead let go and drift;
//   · the crouch key brakes, and holds on to a surface in reach; touching a deck without pushing up grips it;
//   · every accepted shot pushes the shooter the other way.
// Sources: Alien: Romulus (2024) for the cut gravity, the flown bodies and the acid hanging in the air; the neutral
// body posture (Skylab, NASA) for the limbs. Sole grip, jets and every number below are [PROPOSÉ].
// Nothing random; nothing new to save: the zone is derived from the steps done, which the mission already keeps.
import { readPlayerControlsV124 } from './player-control-v124.js';
import { getMissionSurfaceMetrics } from './game-v51-runtime.js';
import { getPlayerCostumeSkinV119 } from './player-costume-skins-v119.js';
import { currentLanguageV185 } from './i18n-v185.js';

const freeze = value => { if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const centre = actor => actor.x + actor.w / 2;

/** The hub of the ring (S3b): the lift of the spoke ends weightless from its last landing, `at` .68. */
const HUB_ZONE = Object.freeze({ 'story-moyeu': Object.freeze({ from: .68 }) });
/** [PROPOSÉ] px and seconds (about 51 px per metre). */
export const ZERO_GRAVITY_V188 = freeze({
  standard: 1900, gripWalk: .55, launch: { up: 190, side: 150 }, reach: 58,
  thrust: { surface: 430, open: 150, body: 60 }, bodySpeed: 70, corpse: { rise: 13, side: 9 }, ownSpeed: 205, maximum: 330, brake: { surface: 620, open: 190, body: 45 },
  kick: { speed: 215, cooldown: .4 }, settle: { reach: 110, speed: 90 }, bounce: .12, slide: 75, ceiling: 8,
  recoil: { perDamage: .28, minimum: 3, maximum: 60 }, casualtyDrift: 16, promptSeconds: 9,
  pose: { frequency: 3.1, damping: .86, travelLean: .36, backLean: .16, maximum: .5, aimed: .45, sway: .035, legFrequency: 4.2, legDamping: .6 },
  acid: { seconds: 9, damage: 5, size: 20, drops: 3, cap: 9 }
});
const Z = ZERO_GRAVITY_V188;

/** Pure: is there any gravity here? `fraction` is the place along the main deck. */
export function zeroZoneOpenV188(zone, done = [], fraction = 0) {
  if (!zone) return false;
  if (zone.after && !done.includes(zone.after) || zone.until && done.includes(zone.until)) return false;
  return fraction >= (zone.from ?? -Infinity) && fraction <= (zone.to ?? Infinity);
}

/** One damped step, fixed 1/240 s slices: the same result for the same sequence of steps. */
function spring(state, key, target, frequency, damping, seconds) {
  const steps = Math.max(1, Math.ceil(seconds * 240)), h = seconds / steps, rate = `${key}V`;
  for (let n = 0; n < steps; n++) { state[rate] = finite(state[rate]) + (frequency * frequency * (target - finite(state[key])) - 2 * damping * frequency * finite(state[rate])) * h; state[key] = finite(state[key]) + state[rate] * h; }
}

/** The floating body: what the limbs do, observed once per simulation step. Angles in radians, in the facing's frame:
 * positive tilt leans forward; a leg angle is measured from the straight-down line of the trunk, positive forward. */
export function advanceFloatPoseV188(pose, { vx = 0, vy = 0, ax = 0, ay = 0, facing = 1, aiming = false, reduced = false, seconds = 0 } = {}) {
  const P = Z.pose, forward = vx * facing, next = pose || { schema: 188, kind: 'float', clock: 0, tilt: 0, near: .45, nearKnee: .8, far: .1, farKnee: .5 };
  next.clock += seconds;
  const lean = forward >= 0 ? P.travelLean * Math.min(1, forward / 180) : -P.backLean * Math.min(1, -forward / 180);
  const sway = reduced ? 0 : P.sway * Math.sin(next.clock * .8);
  const tilt = clamp(lean + clamp(-vy / 240, -.5, .5) * .12, -P.maximum, P.maximum) * (aiming ? P.aimed : 1) + sway;
  // Legs trail what the trunk does: pushed forward they stay behind, braked they swing through.
  const drag = clamp((ax * facing) / 900, -.5, .5), rise = clamp(vy / 260, -.5, .5), idle = reduced ? 0 : Math.sin(next.clock * .55 + 1);
  const go = Math.min(1, Math.max(0, forward) / 205); // one knee drawn up, the other leg long behind: never two parallel legs
  const legs = { near: .84 - .42 * go - drag * .5 + rise * .3 + idle * .06, nearKnee: 1.22 - .3 * go + Math.abs(drag) * .3 + idle * .08,
    far: .06 - .3 * go - drag * .6 + rise * .22 - idle * .06, farKnee: .52 - .12 * go + rise * .2 - idle * .07 };
  if (reduced) Object.assign(next, legs, { tilt, tiltV: 0 });
  else { spring(next, 'tilt', tilt, P.frequency, P.damping, seconds); for (const key of ['near', 'nearKnee', 'far', 'farKnee']) spring(next, key, legs[key], P.legFrequency, P.legDamping, seconds); }
  next.tilt = clamp(next.tilt, -P.maximum, P.maximum);
  for (const key of ['near', 'far']) { next[key] = clamp(next[key], -.55, 1.15); next[`${key}Knee`] = clamp(next[`${key}Knee`], .2, 1.7); }
  return next;
}

/** Suits made for the outside carry the small jets [PROPOSÉ]; coveralls, jackets and armour do not. */
const JET_SUIT = /^torso-(rain-pressure|nostromo-(dallas|ripley)-compression|prometheus-expedition)-/;
export const zeroJetsV188 = actor => JET_SUIT.test(String(actor?.appearanceV126?.slots?.torso || ''));

const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function withZeroGravityV188(Base) {
  if (Base.zeroGravityV188) return Base;
  return class ZeroGravityV188 extends Base {
    static zeroGravityV188 = true;

    start(options = {}) { this.zeroHintV188 = null; for (const actor of [this.player, this.coop]) if (actor) { actor.floatV188 = null; actor.bodyPoseV188 = null; } return super.start(options); }

    weightlessV188(actor = this.player) {
      const annex = this.annexMissionV188, added = this.addedMissionV188, zone = annex?.spec.env.zero || HUB_ZONE[added?.id];
      if (!zone || !actor || this.editorMode) return false;
      const m = annex?.spec.env.zero ? annex : added, p = m.places;
      return zeroZoneOpenV188(zone, m.progress.done, (centre(actor) - p.x0) / Math.max(1, p.x1 - p.x0));
    }
    /** Loose things (casings, sparks, acid) follow the place where the player is. */
    sceneWeightlessV188() { return this.weightlessV188(this.player); }
    /** The mission has such a zone (HUD, prompts), open or not. */
    zeroGravityMissionV188() { return Boolean(this.annexMissionV188?.spec.env.zero || HUB_ZONE[this.addedMissionV188?.id]); }

    /** Distance to what a hand or a boot can reach, and the way out of it. */
    zeroSurfaceV188(actor) {
      const bottom = actor.y + actor.h, right = actor.x + actor.w, best = { distance: Infinity, nx: 0, ny: 0, floor: Infinity };
      const take = (distance, nx, ny) => { if (distance >= -2 && distance < best.distance) Object.assign(best, { distance: Math.max(0, distance), nx, ny }); };
      for (const platform of this.platforms || []) {
        if (right <= platform.x + 4 || actor.x >= platform.x + platform.w - 4) continue;
        const top = getMissionSurfaceMetrics(platform).surfaceY;
        if (bottom <= top + 1) { best.floor = Math.min(best.floor, top - bottom); take(top - bottom, 0, -1); }
        else if (actor.y >= platform.y + platform.h - 2) take(actor.y - platform.y - platform.h, 0, 1);
      }
      take(actor.y - Z.ceiling, 0, 1);
      for (const box of this.zeroSolidsV188()) {
        if (bottom > box.y && actor.y < box.y + box.h) { take(box.x - right, -1, 0); take(actor.x - box.x - box.w, 1, 0); }
        if (right > box.x && actor.x < box.x + box.w && bottom <= box.y + 1) take(box.y - bottom, 0, -1);
      }
      return best;
    }
    zeroSolidsV188() { return [...(this.closedDoorColliders?.() || []), ...(this.walls || []), ...(this.covers || []).filter(cover => !cover.destroyed)]; }

    /** Moves a floating body, one axis after the other; a surface stops it, the arms take the shock. */
    zeroMoveV188(actor, state, seconds, holdOff) {
      const width = finite(this.missionLevelBounds?.width, 5120), steps = Math.max(1, Math.ceil(Math.max(Math.abs(state.vx), Math.abs(state.vy)) * seconds / 10)), h = seconds / steps;
      const free = this.zeroSolidsV188().filter(box => !overlaps(actor, box)); // already inside one: never trapped by it
      for (let n = 0; n < steps; n++) {
        actor.x += state.vx * h;
        const side = free.find(box => overlaps(actor, box));
        if (side) { actor.x = state.vx > 0 ? side.x - actor.w - .01 : side.x + side.w + .01; state.vx *= -Z.bounce; }
        if (actor.x < 0 || actor.x > width - actor.w) { actor.x = clamp(actor.x, 0, width - actor.w); state.vx = 0; }
        const bottom = actor.y + actor.h, top = actor.y;
        actor.y += state.vy * h;
        const block = free.find(box => overlaps(actor, box));
        if (block) {
          // A crate is no deck: coming down on one, the boots push off towards its nearest edge.
          if (state.vy > 0 && Math.abs(state.vx) < Z.slide) state.vx = centre(actor) < block.x + block.w / 2 ? -Z.slide : Z.slide;
          actor.y = state.vy > 0 ? block.y - actor.h - .01 : block.y + block.h + .01; state.vy *= -Z.bounce;
        }
        for (const platform of this.platforms || []) {
          if (actor.x + actor.w <= platform.x + 4 || actor.x >= platform.x + platform.w - 4) continue;
          const surface = getMissionSurfaceMetrics(platform).surfaceY, under = platform.y + platform.h;
          if (state.vy >= 0 && bottom <= surface + 1 && actor.y + actor.h >= surface - .5) {
            if (holdOff) { actor.y = surface - actor.h - .5; state.vy = 0; } else { actor.y = surface - actor.h; state.vy = 0; return true; }
          } else if (state.vy < 0 && top >= under - 1 && actor.y < under) { actor.y = under; state.vy *= -Z.bounce; }
        }
        if (actor.y < Z.ceiling) { actor.y = Z.ceiling; state.vy = Math.max(0, -state.vy * Z.bounce); }
      }
      return false;
    }

    updatePlayer(actor, delta, controls) {
      if (!actor || !(delta > 0)) return super.updatePlayer(actor, delta, controls);
      if (actor.inVehicle || actor.ventTransit || actor.carriedByV132 || !this.weightlessV188(actor)) {
        if (actor.floatV188) { actor.floatV188 = null; actor.bodyPoseV188 = null; this.onEvent?.({ type: 'zero-gravity-v188', state: 'weight', coop: actor === this.coop }); }
        return super.updatePlayer(actor, delta, controls);
      }
      const G = Z.standard, was = actor.floatV188, state = actor.floatV188 ||= { mode: actor.grounded ? 'gripped' : 'floating', cooldown: 0, clock: 0, vx: finite(actor.vx), vy: clamp(finite(actor.vy), -Z.maximum, Z.maximum), held: false, near: true };
      if (!was) { this.zeroPromptV188(actor); this.onEvent?.({ type: 'zero-gravity-v188', state: 'weightless', coop: actor === this.coop }); }
      state.clock += delta; state.cooldown = Math.max(0, state.cooldown - delta); state.jet = 0;
      if (!actor.alive || actor.downed) {
        // Nobody falls: a casualty drifts down slowly, within reach of the others.
        const drift = finite(actor.vy) + (Z.casualtyDrift - finite(actor.vy)) * -Math.expm1(-delta * 2);
        actor.vy = drift - G * delta / 2; state.mode = 'casualty'; actor.bodyPoseV188 = null;
        const result = super.updatePlayer(actor, delta, controls);
        actor.vy = actor.grounded ? 0 : drift; return result;
      }
      const input = readPlayerControlsV124(this, actor, controls);
      const jump = !input.incapacitated && finite(actor.jumpBuffer) > 0;
      if (actor.climbing || actor.grounded && !jump) {
        // Soles on the deck: the ordinary path, only slower. A step into the void starts to float at the same speed.
        state.mode = actor.climbing ? 'climbing' : 'gripped'; actor.bodyPoseV188 = null;
        const result = super.updatePlayer(actor, delta, controls);
        if (!actor.grounded && !actor.climbing && actor.alive) { state.mode = 'floating'; state.vx = clamp(finite(actor.vx), -Z.ownSpeed, Z.ownSpeed); state.vy = actor.vy = 0; }
        return result;
      }
      const x = Number(input.right) - Number(input.left), y = Number(input.down) - Number(input.up);
      if (state.mode !== 'floating') { state.mode = 'floating'; state.vx = clamp(finite(actor.vx), -Z.ownSpeed, Z.ownSpeed); state.vy = clamp(finite(actor.vy), -Z.maximum, Z.maximum); }
      else { state.vx = finite(actor.vx); state.vy = finite(actor.vy); } // a blow received since the last step pushes too
      const before = { vx: state.vx, vy: state.vy }, surface = this.zeroSurfaceV188(actor), near = surface.distance <= Z.reach, jets = zeroJetsV188(actor); state.near = near; state.held = false;
      actor.jumpBuffer = 0; actor.coyoteTime = 0;
      const braking = !input.incapacitated && Boolean(this.keys?.has(actor.coop ? 'Comma' : 'KeyZ') || actor.gamepadCrouchV124);
      const working = !input.incapacitated && this.keys?.has(actor.coop ? 'KeyY' : 'KeyE') && surface.floor <= Z.settle.reach;
      if (jump && actor.grounded) { state.vx = clamp(state.vx + x * Z.launch.side, -Z.ownSpeed, Z.ownSpeed); state.vy = -Z.launch.up; actor.grounded = false; state.cooldown = Z.kick.cooldown; }
      else if (jump && near && state.cooldown <= 0) {
        // Off the wall: away from it, bent towards the held direction.
        let nx = surface.nx + x * .8, ny = surface.ny + y * .8; const length = Math.hypot(nx, ny) || 1; nx /= length; ny /= length;
        state.vx = state.vx * .25 + nx * Z.kick.speed; state.vy = state.vy * .25 + ny * Z.kick.speed; state.cooldown = Z.kick.cooldown;
      } else if (!input.incapacitated) {
        const length = Math.hypot(x, y) || 1, power = near ? Z.thrust.surface : jets ? Z.thrust.open : Z.thrust.body, top = near || jets ? Z.ownSpeed : Z.bodySpeed;
        for (const [key, way] of [['vx', x / length], ['vy', y / length]]) {
          if (!way || state[key] * Math.sign(way) >= top) continue;
          state[key] = Math.sign(way) * Math.min(top, state[key] * Math.sign(way) + Math.abs(way) * power * delta);
        }
        if ((x || y) && !near && jets) state.jet = 1;
        if (working) { state.vy += clamp(Z.settle.speed - state.vy, -Z.thrust.surface * delta, Z.thrust.surface * delta); state.vx -= clamp(state.vx, -Z.brake.surface * delta, Z.brake.surface * delta); }
        else if (braking) {
          const speed = Math.hypot(state.vx, state.vy), kept = Math.max(0, speed - (near ? Z.brake.surface : jets ? Z.brake.open : Z.brake.body) * delta) / (speed || 1);
          state.vx *= kept; state.vy *= kept; state.held = near && !kept; if (!near && speed && jets) state.jet = 1;
        }
      }
      const speed = Math.hypot(state.vx, state.vy); if (speed > Z.maximum) { state.vx *= Z.maximum / speed; state.vy *= Z.maximum / speed; }
      const holdOff = y < 0 || state.vy < 0 || braking && !input.down, landed = this.zeroMoveV188(actor, state, delta, holdOff);
      if (x && !actor.aimingV124) actor.facing = x;
      // The ordinary step runs next for the clocks, the aim, the shot and the hazards: its own gravity cancels out.
      const saved = this.keys, silent = new Set([controls.left, controls.right, controls.up, controls.down, controls.jump, ...(actor.coop ? [] : ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'])]);
      if (!input.aimLocked) this.keys = new Set([...saved].filter(code => !silent.has(code)));
      const kick = { vx: state.vx, vy: state.vy }; this.zeroRecoilV188 = { actor, x: 0, y: 0 };
      actor.vx = 0; actor.vy = -G * delta / 2; actor.climbing = false;
      let result; try { result = super.updatePlayer(actor, delta, controls); } finally { this.keys = saved; }
      const recoil = this.zeroRecoilV188; this.zeroRecoilV188 = null;
      if (actor.grounded || landed && actor.grounded !== false) { state.mode = 'gripped'; state.vx = 0; state.vy = 0; actor.vy = 0; actor.vx = kick.vx * .4; actor.bodyPoseV188 = null; return result; }
      const steam = actor.vy - G * delta / 2; // a jet of steam or a shock wrote its own speed
      state.vx = kick.vx + recoil.x; state.vy = (Math.abs(steam) > 1 ? clamp(actor.vy, -Z.maximum, Z.maximum) : kick.vy) + recoil.y;
      actor.vx = state.vx; actor.vy = state.vy;
      actor.bodyPoseV188 = advanceFloatPoseV188(actor.bodyPoseV188?.kind === 'float' ? actor.bodyPoseV188 : null, { vx: state.vx, vy: state.vy,
        ax: (state.vx - before.vx) / delta, ay: (state.vy - before.vy) / delta, facing: actor.facing < 0 ? -1 : 1, aiming: Boolean(actor.aimingV124), reduced: Boolean(this.accessibilityRuntime?.reducedMotion), seconds: delta });
      if (state.jet && this.vfxEmitV188 && (state.puff = finite(state.puff) - delta) <= 0) {
        state.puff = .16; const angle = x || y ? Math.atan2(-y, -x) : Math.atan2(state.vy, state.vx);
        this.vfxEmitV188('smoke', centre(actor) + Math.cos(angle) * 16, actor.y + actor.h * .42 + Math.sin(angle) * 20, { angle, spread: .3, speed: 70, life: .35, size: 4 });
      }
      return result;
    }
    /** The slower walk of gripping soles goes through the scale the engine already applies. */
    squadCarrySpeedScaleV132(actor) { return finite(super.squadCarrySpeedScaleV132?.(actor), 1) * (actor?.floatV188?.mode === 'gripped' ? Z.gripWalk : 1); }

    emitCommittedWeaponShotV124(actor, bullet, descriptor, options) {
      const accepted = super.emitCommittedWeaponShotV124(actor, bullet, descriptor, options), state = actor?.floatV188;
      const speed = Math.hypot(finite(bullet?.vx), finite(bullet?.vy));
      if (state && !options?.auxiliary && speed > 0 && bullet.family !== 'flame') {
        const push = clamp(finite(bullet.damage) * Z.recoil.perDamage, Z.recoil.minimum, Z.recoil.maximum), x = -bullet.vx / speed * push, y = -bullet.vy / speed * push, step = this.zeroRecoilV188;
        if (step?.actor === actor) { step.x += x; step.y += y; } else if (state.mode === 'floating') { actor.vx = finite(actor.vx) + x; actor.vy = finite(actor.vy) + y; }
      }
      return accepted;
    }

    // —— Acid that does not fall (Romulus): drops hang where the creature died ——
    floatAcidBloodV188(enemy) {
      const A = Z.acid, now = finite(this.mission?.elapsed), id = `acid-blood:${enemy.id}`;
      if (this.hazards.some(hazard => String(hazard.id || '').startsWith(id))) return null;
      let first = null; const seed = [...String(enemy.id)].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0) >>> 0, 7);
      for (let n = 0; n < A.drops; n++) {
        const own = this.hazards.filter(hazard => hazard.acidFloatV188); if (own.length >= A.cap) this.hazards.splice(this.hazards.indexOf(own[0]), 1);
        const turn = seed % 360 / 57.3 + n * 2.1, size = A.size + (n - 1) * 5;
        const drop = { id: `${id}:${n}`, kind: 'acid', x: enemy.x + enemy.w / 2 - size / 2 + Math.cos(turn) * 34, y: enemy.y + enemy.h * .3 - n * 26 + Math.sin(turn) * 12, w: size, h: size, damage: A.damage, active: true,
          acidBloodV188: { until: now + A.seconds }, acidFloatV188: { vx: Math.cos(turn) * 13, vy: -5 - n * 4, turn } };
        if (Number.isFinite(enemy.depthZ) && enemy.depthZ !== 0) drop.depthZ = enemy.depthZ;
        this.hazards.push(drop); first ||= drop;
      }
      return first;
    }
    /** A drop in the air burns whatever part of the body goes through it, not only the boots. */
    applyHazards(actor) {
      const drop = actor?.floatV188 && !(actor.hazardClock > 0) && this.hazards.find(hazard => hazard.acidFloatV188 && hazard.active && overlaps(actor, hazard));
      if (!drop || !actor.alive) return super.applyHazards(actor);
      actor.hazardKind = 'acid'; this.damagePlayer(actor, drop.damage, { bypassCover: true, source: 'acid' }); actor.hazardClock = .72;
      drop.acidBloodV188.until = Math.min(drop.acidBloodV188.until, finite(this.mission?.elapsed) + .15); // it stays on the suit
    }
    update(delta) {
      const result = super.update(delta);
      if (!(delta > 0) || !this.running || this.paused || !this.zeroGravityMissionV188()) return result;
      const weightless = this.sceneWeightlessV188();
      for (const drop of this.hazards || []) if (drop.acidFloatV188) {
        const f = drop.acidFloatV188; if (!weightless) f.vy += Z.standard * .5 * delta; // the gravity is back: it rains
        drop.x += f.vx * delta; drop.y += f.vy * delta; f.turn += delta * .9;
        const floor = weightless ? null : this.annexMissionV188?.places.groundAt?.(drop.x + drop.w / 2);
        if (Number.isFinite(floor) && drop.y + drop.h > floor) { drop.y = floor - drop.h; f.vx = f.vy = 0; }
      }
      // The dead let go of the deck: the last seconds of the body are spent drifting up, slowly, each its own way.
      for (const enemy of this.enemies || []) if (enemy.alive === false && enemy.deathClock > 0 && !enemy.dormant && this.weightlessV188(enemy) && enemy.y > Z.ceiling) {
        enemy.y -= Z.corpse.rise * delta; enemy.x += (String(enemy.id).length % 2 ? 1 : -1) * Z.corpse.side * delta;
      }
      if (this.zeroHintV188) this.zeroHintV188.left -= delta;
      return result;
    }
    /** Costumes drawn from one complete image have no joints: the image leans as a whole. */
    drawActor(ctx, actor) {
      const pose = actor?.bodyPoseV188; if (pose?.kind !== 'float' || pose.swim || !(getPlayerCostumeSkinV119(actor.costumeId) || actor.userEquipmentV95?.armorId)) return super.drawActor(ctx, actor);
      const x = centre(actor), y = actor.y + actor.h * .5;
      ctx.save(); try { ctx.translate(x, y); ctx.rotate((actor.facing < 0 ? -1 : 1) * pose.tilt); ctx.translate(-x, -y); return super.drawActor(ctx, actor); } finally { ctx.restore(); }
    }
    /** The drops hang in front of the scenery and behind the people: never hidden by a window or a bench. */
    drawHazard(ctx, hazard) { return hazard?.acidFloatV188 ? undefined : super.drawHazard(ctx, hazard); }
    drawForgeNpcsV158(ctx) { super.drawForgeNpcsV158?.(ctx); for (const hazard of this.hazards || []) if (hazard.acidFloatV188) this.drawAcidDropV188(ctx, hazard); }
    drawAcidDropV188(ctx, hazard) {
      const f = hazard.acidFloatV188;
      const r = hazard.w / 2, squash = 1 + Math.sin(f.turn * 2.1) * .14; // a trembling drop, lit from above
      ctx.save(); ctx.translate(hazard.x + r, hazard.y + r); ctx.rotate(f.turn * .5);
      ctx.fillStyle = 'rgba(66,92,16,.9)'; ctx.beginPath(); ctx.ellipse(0, 0, r * squash, r / squash, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(132,150,54,.86)'; ctx.beginPath(); ctx.ellipse(-r * .08, -r * .1, r * .78 * squash, r * .74 / squash, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 1.35, r * .35, r * .3, r * .22, .4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(222,230,170,.7)'; ctx.beginPath(); ctx.ellipse(-r * .34, -r * .36, r * .22, r * .13, -.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    // —— What the player reads ——
    zeroPromptV188(actor) { if (actor === this.player && !this.zeroHintV188) this.zeroHintV188 = { left: Z.promptSeconds }; }
    zeroHintLinesV188() {
      const pad = Boolean(this.player?.gamepadMoveV124 || this.player?.gamepadAimV83), en = currentLanguageV185() === 'en';
      return pad ? en ? ['NO GRAVITY', 'A: PUSH OFF · STICK: DRIFT · B: BRAKE, HOLD ON', 'DOWN TO A DECK: YOUR SOLES GRIP · FIRING PUSHES YOU BACK']
        : ['PLUS DE GRAVITÉ', 'A : SE LANCER · STICK : DÉRIVER · B : FREINER, S’AGRIPPER', 'DESCENDRE SUR UN PONT : LES SEMELLES ACCROCHENT · LE TIR VOUS REPOUSSE']
        : en ? ['NO GRAVITY', 'SPACE: PUSH OFF · A D W S: DRIFT · Z: BRAKE, HOLD ON', 'DOWN TO A DECK: YOUR SOLES GRIP · FIRING PUSHES YOU BACK']
          : ['PLUS DE GRAVITÉ', 'ESPACE : SE LANCER · A D W S : DÉRIVER · Z : FREINER, S’AGRIPPER', 'DESCENDRE SUR UN PONT : LES SEMELLES ACCROCHENT · LE TIR VOUS REPOUSSE'];
    }
    /** One word of state for the mission's HUD line. */
    zeroStateLineV188() {
      const state = this.player?.floatV188, en = currentLanguageV185() === 'en'; if (!state) return null;
      return `${en ? 'GRAVITY' : 'GRAVITÉ'} 0 % · ${state.mode === 'floating' ? state.held ? en ? 'HOLDING ON' : 'AGRIPPÉ' : en ? 'DRIFTING' : 'EN DÉRIVE' : en ? 'SOLES GRIPPED' : 'SEMELLES ACCROCHÉES'}`;
    }
    drawHud(ctx) {
      const result = super.drawHud(ctx), hint = this.zeroHintV188;
      if (!hint || hint.left <= 0 || !this.running || !this.player?.floatV188) return result;
      const lines = this.zeroHintLinesV188(), width = 640, x = 640 - width / 2, y = 508;
      ctx.save(); ctx.globalAlpha = Math.min(1, hint.left); ctx.fillStyle = 'rgba(3,12,12,.8)'; ctx.fillRect(x, y, width, 74); ctx.strokeStyle = 'rgba(126,196,178,.5)'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, width - 1, 73);
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#e8f3ec'; ctx.font = '700 15px monospace'; ctx.fillText(lines[0], 640, y + 22);
      ctx.fillStyle = '#b9e4d6'; ctx.font = '600 12px monospace'; ctx.fillText(lines[1], 640, y + 43, width - 24); ctx.fillText(lines[2], 640, y + 62, width - 24); ctx.restore();
      return result;
    }
  };
}
