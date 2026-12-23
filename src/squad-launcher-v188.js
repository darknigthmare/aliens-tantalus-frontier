// V188 — squad mates and the grenade launcher under their rifle (spec 014, T409b). A mate who holds a weapon with a
// documented under-barrel launcher (weapon-secondary-fire-v188.js) fires it on their own: rarely, from a counted tube, at a
// group or a heavy creature at a distance, after a short call. The other secondary modes stay with the operators.
// Never at close quarters, never with the operator, a mate, a civilian or the vehicle near the landing point: the real arc is
// computed first, checked when they call and again when they fire; if someone is there the grenade stays in the tube.
// The arc, speed, damage and radius are those of the operators' mode. Every value below is [PROPOSÉ].
import { resolveSecondaryModeV188 } from './weapon-secondary-fire-v188.js';
import { resolveCombatMuzzleV83 } from './combat-aim-v83.js';
import { collectProjectileCollisionsV83 } from './projectile-collision-v83.js';
import { squadRigWeaponV188 } from './squad-motion-rig-v188.js';
import { escortedPeopleV188 } from './escort-behaviour-v188.js';

export const SQUAD_LAUNCHER_V188 = Object.freeze({ schema: 188, rounds: 4, minimum: 240, maximum: 560, group: 3, spread: 105, heavy: 260, call: .55, own: 24, squad: 12, settle: 6, margin: 70, recovery: 1.1, step: 1 / 60 });
const R = SQUAD_LAUNCHER_V188, list = value => Array.isArray(value) ? value : [], centre = actor => actor.x + (actor.w || 0) / 2, middle = actor => actor.y + (actor.h || 0) / 2;
const NUMBERS = { fr: ['plus une', 'encore une', 'encore deux', 'encore trois'], en: ['none left', 'one left', 'two left', 'three left'] };

/** Pure: low firing angle that brings a grenade from `from` to `to`, or null out of reach. */
export function launcherArcV188(from, to, speed, gravity) {
  const dx = to.x - from.x, dy = from.y - to.y, d = Math.abs(dx), v2 = speed * speed, root = v2 * v2 - gravity * (gravity * d * d + 2 * dy * v2);
  if (d < 1 || root < 0) return null;
  const angle = Math.atan((v2 - Math.sqrt(root)) / (gravity * d)); return { x: Math.cos(angle) * (dx < 0 ? -1 : 1), y: -Math.sin(angle) };
}

export function withSquadLauncherV188(Base) {
  return class SquadLauncherV188 extends Base {
    start(options = {}) { this.squadLauncherV188 = { schema: 188, spent: {}, readyAt: R.settle, own: {}, pending: null, shots: 0, held: 0 }; return super.start(options); }
    /** The launcher mode of the weapon this mate really holds. */
    squadLauncherModeV188(member) {
      if (!member?.squadMember || !this.secondaryFireEnabledV188) return null;
      const mode = resolveSecondaryModeV188(squadRigWeaponV188(member)?.weaponId); return mode?.kind === 'grenade' ? mode : null;
    }
    squadLauncherRoundsV188(member) { const mode = this.squadLauncherModeV188(member); return mode ? Math.max(0, Math.min(R.rounds, mode.capacity + mode.startReserve) - (this.squadLauncherV188?.spent[member.crewId] || 0)) : 0; }
    /** Everyone the blast must not reach. */
    launcherSparedV188() {
      return [this.player, this.coopEnabled ? this.coop : null, ...list(this.squadActors), this.vehicle?.active ? this.vehicle : null, ...escortedPeopleV188(this)].filter(Boolean);
    }
    /** Worth a grenade: the middle one of a group, or a heavy creature. */
    launcherTargetV188(member) {
      const awake = list(this.enemies).filter(enemy => enemy.alive && !enemy.dormant && enemy.alert && !enemy.ventTransit && !(enemy.annexGraceV188 > 0));
      const reach = awake.filter(enemy => { const d = Math.abs(centre(enemy) - centre(member)); return d >= R.minimum && d <= R.maximum && Math.abs(middle(enemy) - middle(member)) < 190; });
      const near = enemy => awake.filter(other => Math.hypot(centre(other) - centre(enemy), middle(other) - middle(enemy)) <= R.spread).length;
      return reach.map(enemy => ({ enemy, count: near(enemy), heavy: (enemy.maxHealth || enemy.health || 0) >= R.heavy })).filter(item => item.count >= R.group || item.heavy)
        .sort((a, b) => b.count - a.count || Math.abs(centre(a.enemy) - centre(member)) - Math.abs(centre(b.enemy) - centre(member)))[0]?.enemy || null;
    }
    /** The shot as it would really fly: null when it cannot reach, meets something first, or lands near someone to spare. */
    planLauncherShotV188(member, target, mode) {
      const pivot = { x: centre(member), y: member.y + 42 }, to = { x: centre(target), y: middle(target) }, aim = launcherArcV188(pivot, to, mode.speed, mode.gravity); if (!aim) return null;
      const muzzle = resolveCombatMuzzleV83(member, aim, { pivotX: pivot.x, pivotY: pivot.y, barrelLength: 24 }), shot = { x: muzzle.x - 5, y: muzzle.y - 5, w: 10, h: 10, vx: aim.x * mode.speed, vy: aim.y * mode.speed };
      const places = { walls: [...list(this.walls), ...list(this.covers)], doors: this.closedDoorColliders?.() || this.doors || [], platforms: [...new Set([...list(this.platforms), ...list(this.lifts)])], bounds: this.missionLevelBounds || { width: 6200, height: 1080 } };
      const enemies = list(this.enemies).filter(enemy => enemy.alive && !enemy.dormant && !enemy.ventTransit), fly = { ...shot }; let landing = null;
      for (let t = 0; t < 1.6 && !landing; t += R.step) {
        const move = { x: fly.vx * R.step, y: fly.vy * R.step + mode.gravity * R.step * R.step / 2 }, contact = collectProjectileCollisionsV83(fly, move, { ...places, enemies })[0];
        if (contact) landing = { x: contact.x + 5, y: contact.y + 5 }; else { fly.x += move.x; fly.y += move.y; fly.vy += mode.gravity * R.step; }
      }
      if (!landing || Math.hypot(landing.x - to.x, landing.y - to.y) > mode.radius * .9) return null;
      if (Math.abs(landing.x - centre(member)) < R.minimum - 40) return null;
      const clear = mode.radius + R.margin;
      if (this.launcherSparedV188().some(actor => { const half = (actor.w || 0) / 2, dx = Math.max(0, Math.abs((actor.w ? centre(actor) : actor.x) - landing.x) - half), dy = actor.h ? Math.max(0, Math.abs(middle(actor) - landing.y) - actor.h / 2) : 0; return Math.hypot(dx, dy) < clear; })) return null;
      return { shot, aim, muzzle, landing };
    }
    updateSquadCombat(member) {
      const state = this.squadLauncherV188, mode = state && this.squadLauncherModeV188(member); if (!mode) return super.updateSquadCombat(member);
      const now = Number(this.mission?.elapsed) || 0, pending = state.pending?.crewId === member.crewId ? state.pending : null;
      const able = member.alive && !member.downed && !member.reloading && !member.inVehicle && !member.climbing && !member.carriedByV132 && !this.isSquadActionLockedV132?.(member) && this.squadDoctrineV132?.doctrine !== 'discreet' && this.squadLauncherRoundsV188(member) > 0;
      if (pending) {
        if (!able) { state.pending = null; return super.updateSquadCombat(member); }
        member.facing = pending.facing; if (now < pending.at) return false; // both hands on the launcher
        state.pending = null; const target = list(this.enemies).find(enemy => enemy.id === pending.targetId && enemy.alive) || this.launcherTargetV188(member), plan = target && this.planLauncherShotV188(member, target, mode);
        if (!plan) { state.held++; state.readyAt = now + 3; return super.updateSquadCombat(member); } // someone stepped in, or nothing left to hit: the round is kept
        return this.fireSquadLauncherV188(member, mode, plan, now);
      }
      if (able && !state.pending && now >= state.readyAt && now >= (state.own[member.crewId] || 0) && !(member.fireClock > 0)) {
        const target = this.launcherTargetV188(member), plan = target && this.planLauncherShotV188(member, target, mode);
        if (plan) {
          state.pending = { crewId: member.crewId, targetId: target.id, at: now + R.call, facing: plan.aim.x < 0 ? -1 : 1 };
          const left = NUMBERS[globalThis.document?.documentElement?.lang === 'en' ? 'en' : 'fr'][Math.max(0, Math.min(3, this.squadLauncherRoundsV188(member) - 1))], name = String(member.name || member.crewId || '').split(' ').at(-1);
          this.pushCaption?.('dialogue', globalThis.document?.documentElement?.lang === 'en' ? `${name}: “Grenade! ${left[0].toUpperCase()}${left.slice(1)}.”` : `${name} : « Grenade ! ${left[0].toUpperCase()}${left.slice(1)}. »`);
          return false;
        }
      }
      return super.updateSquadCombat(member);
    }
    fireSquadLauncherV188(member, mode, { shot, aim, muzzle }, now) {
      const state = this.squadLauncherV188, weaponId = squadRigWeaponV188(member).weaponId;
      state.spent[member.crewId] = (state.spent[member.crewId] || 0) + 1; state.own[member.crewId] = now + R.own; state.readyAt = now + R.squad; state.shots++;
      Object.assign(member, { facing: aim.x < 0 ? -1 : 1, fireClock: R.recovery, v52FireClock: .32, workClock: Math.max(member.workClock || 0, .28) });
      this.secondaryProjectilesV188.push({ schema: 188, id: `squad-launcher-v188:${state.shots}`, weaponId, modeId: mode.id, kind: 'launcher', family: 'explosive', owner: member, ...shot, age: 0, remaining: mode.life, damage: mode.damage, radius: mode.radius, gravity: mode.gravity, resolved: false, squadLauncherV188: true });
      this.vfxMuzzleV188?.({ sourceX: muzzle.x, sourceY: muzzle.y, x: muzzle.x, y: muzzle.y, vx: aim.x, vy: aim.y, family: 'explosive' });
      this.emitEnemyNoiseV130?.(member, 780, 'launcher'); if (mode.cue) this.audio?.cue?.(mode.cue);
      this.onEvent?.({ type: 'squad-launcher-v188', crewId: member.crewId, weaponId, left: this.squadLauncherRoundsV188(member) });
      return true;
    }
    /** Last resort for someone who ran under the grenade in flight: the blast spares the people it was meant to spare. */
    explodeGrenadeV130(projectile, profile) {
      if (!projectile?.squadLauncherV188) return super.explodeGrenadeV130(projectile, profile);
      const spared = new Set(this.launcherSparedV188()); return super.explodeGrenadeV130(projectile, { ...profile, accepts: target => !spared.has(target) });
    }
    captureResumeState() {
      const state = super.captureResumeState(), own = this.squadLauncherV188;
      if (state && own && Object.keys(own.spent).length) state.squadLauncherV188 = { schema: 188, spent: { ...own.spent } };
      return state;
    }
    applyResumeState(raw) {
      const result = super.applyResumeState(raw); if (!result?.applied || !this.squadLauncherV188) return result;
      const now = Number(this.mission?.elapsed) || 0, saved = raw?.squadLauncherV188; this.squadLauncherV188.readyAt = now + R.settle; this.squadLauncherV188.own = {}; this.squadLauncherV188.pending = null; this.squadLauncherV188.spent = {};
      if (saved?.schema === 188 && saved.spent && typeof saved.spent === 'object') for (const [id, count] of Object.entries(saved.spent).slice(0, 12)) if (Number.isSafeInteger(count) && count >= 0) this.squadLauncherV188.spent[id] = Math.min(R.rounds, count);
      return result;
    }
  };
}
