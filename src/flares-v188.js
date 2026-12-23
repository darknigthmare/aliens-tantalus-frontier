/** V188 hand flares (bible §38.11, spec 014 T409): a thrown flare that lights the level for a while.
 *
 * Documented (secondary sources): flares « can be thrown anywhere and they'll light the entire area up within a medium
 * range », « they don't last forever » (avpgalaxy.net equipment lists of Aliens vs. Predator 2 and Aliens vs. Predator 2010);
 * in Alien: Isolation a thrown flare lights an area and draws the creature (search excerpt of a guide).
 * [PROPOSÉ]: three per operator, 20 s of burning (the wall flares of « La nuit des murs » already last that long), radius,
 * throw, one flare back per ammunition crate, the lure radius. No M94 name: no page read ties it to a hand flare.
 *
 * Light: `flareLightsV188()` feeds the scene light of the renderer (next-gen-render-v188.js); on top of the night
 * vignettes of the dark levels the flare gives the picture back with one cached sprite, so it works without scene light too.
 */
import { fieldActorAvailableV124 } from './player-field-actions-v124.js';

export const FLARE_RULES_V188 = Object.freeze({ carried: 3, burnSeconds: 20, fadeSeconds: 3, radius: 460, maxActive: 6, speed: 520, lift: 150, gravity: 900, size: 6, lure: 420, cooldown: .5 });
const R = FLARE_RULES_V188;
export const FLARE_ITEM_ID_V188 = 'flare-v188';
export const FLARE_PAIRS_V188 = Object.freeze([
  ['Fusée éclairante', 'Hand flare'], ['AUCUNE FUSÉE ÉCLAIRANTE', 'NO HAND FLARE LEFT'], ['TROP DE FUSÉES ALLUMÉES', 'TOO MANY FLARES BURNING']
]);
const COLOR = Object.freeze([1, .4, .24]);
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const list = value => Array.isArray(value) ? value : [];
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const roleOf = (engine, actor) => actor === engine.player ? 'player' : actor === engine.coop ? 'coop' : null;
const power = flare => Math.min(1, flare.age / .35) * Math.min(1, (R.burnSeconds - flare.age) / R.fadeSeconds);

const sprites = new Map();
/** One radial sprite per kind, made once. */
function sprite(kind) {
  if (sprites.has(kind)) return sprites.get(kind);
  let canvas = null;
  try { canvas = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(256, 256) : Object.assign(document.createElement('canvas'), { width: 256, height: 256 }); } catch { canvas = null; }
  const ctx = canvas?.getContext?.('2d');
  if (ctx?.createRadialGradient) {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    const stops = kind === 'lift' ? [[0, 'rgb(178,150,138)'], [.45, 'rgb(150,116,104)'], [1, 'rgb(0,0,0)']]
      : [[0, 'rgba(255,240,214,1)'], [.06, 'rgba(255,170,120,.8)'], [.22, 'rgba(255,92,54,.3)'], [1, 'rgba(255,60,30,0)']];
    for (const [at, color] of stops) g.addColorStop(at, color);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    sprites.set(kind, canvas); return canvas;
  }
  return null;
}

export function withFlaresV188(Base) {
  if (Base.flaresV188) return Base;
  return class FlaresRuntimeV188 extends Base {
    static flaresV188 = true;

    start(options = {}) {
      this.flaresActiveV188 = []; this.flareStockV188 = { player: R.carried, coop: R.carried }; this.flareSerialV188 = 0;
      return super.start(options);
    }
    stop(...args) { const result = super.stop(...args); this.flaresActiveV188 = []; return result; }

    /** Missions with their own rules of equipment (vehicle runs, command games, the unarmed Fiorina archive) have none. */
    flaresAllowedV188() {
      return Boolean(this.flareStockV188 && !this.isAct5RaceV188?.() && !this.isApcConvoyV121?.() && !this.apcCourseStateV131 && !this.isHiveMissionV131?.()
        && !this.isMechaMissionV131?.() && !this.isAlien3MissionV88?.() && !this.isAlien3MissionV100?.() && !this.isAlienSurvivalMissionV70?.() && !this.isBlackCocoonV121?.());
    }
    flareRoomV188() { return this.forgeActiveRoomIdV141 || null; }
    roomFlaresV188() { const room = this.flareRoomV188(); return list(this.flaresActiveV188).filter(flare => flare.roomId === room); }

    /** The entry of the equipment bar (placeables-ui-v86.js), after the issued equipment. */
    flareDockItemV188(actor = this.player) {
      const role = roleOf(this, actor);
      if (!role || !this.flaresAllowedV188()) return null;
      const left = this.flareStockV188[role], ready = this.canThrowFlareV188(actor);
      return { id: FLARE_ITEM_ID_V188, name: 'Hand flare', reusable: false, active: false, physical: false, depleted: 0, available: left, remaining: left, maxCharges: R.carried,
        reason: left < 1 ? 'AUCUNE FUSÉE ÉCLAIRANTE' : '', disabled: !ready || left < 1 };
    }
    canThrowFlareV188(actor) {
      return fieldActorAvailableV124(this, actor, { stable: false }).ok && this.canPerformGameplayAction?.(actor) !== false && !this.dropshipHandoverBlocksV188?.();
    }
    useEquipment(id, actor = this.player) { return id === FLARE_ITEM_ID_V188 ? this.throwFlareV188(actor) : super.useEquipment(id, actor); }

    throwFlareV188(actor = this.player) {
      const role = roleOf(this, actor);
      if (!role || !this.flaresAllowedV188() || !this.canThrowFlareV188(actor)
        || actor.reloading || actor.interactionClock > 0 || actor.toolUseClock > 0 || this.neuro?.active && actor === this.player) return false;
      if (this.flareStockV188[role] < 1) return this.locked?.('AUCUNE FUSÉE ÉCLAIRANTE') || false;
      if (this.flaresActiveV188.length >= R.maxActive) return this.locked?.('TROP DE FUSÉES ALLUMÉES') || false;
      const aim = this.resolvePlayerCombatAimV83(actor), half = R.size / 2;
      this.flareStockV188[role] -= 1;
      actor.meleeKind = 'throw-grenade'; actor.actionClock = actor.meleeClock = .42; actor.fireClock = Math.max(finite(actor.fireClock), R.cooldown);
      this.flaresActiveV188.push({ id: ++this.flareSerialV188, x: actor.x + actor.w / 2 - half, y: actor.y + actor.h * .3 - half, w: R.size, h: R.size,
        vx: aim.x * R.speed, vy: aim.y * R.speed - R.lift, age: 0, resting: false, landed: false, supportId: null, roomId: this.flareRoomV188() });
      this.audio?.cue?.('airlock-depressurize');
      this.onEvent?.({ type: 'flare-thrown-v188', coop: Boolean(actor.coop), remaining: this.flareStockV188[role] });
      return true;
    }

    collectSupply(actor, supply) {
      const result = super.collectSupply(actor, supply), role = roleOf(this, actor);
      if (result && supply?.type === 'ammo' && role && this.flareStockV188) this.flareStockV188[role] = Math.min(R.carried, this.flareStockV188[role] + 1);
      return result;
    }

    update(delta) {
      const result = super.update(delta);
      if (!this.flaresActiveV188?.length || !this.running || this.paused || this.enemyAtlasLoadingPausedV65 || this.userCasteLoadingV88 || this.mission?.state !== 'active') return result;
      const dt = clamp(finite(delta), 0, .1), bounds = this.missionLevelBounds || { height: 1080 }, room = this.flareRoomV188();
      for (const flare of this.flaresActiveV188) {
        flare.age += dt;
        if (flare.roomId !== room) continue;
        const falling = flare.vy > 0;
        for (let left = dt; left > 1e-9; left -= 1 / 120) this.advanceGrenadeV130(flare, R, Math.min(1 / 120, left)); // the arc, bounce and rest of the hand grenades
        if (!flare.landed && (flare.resting || falling && flare.vy < 0)) {
          flare.landed = true; this.emitEnemyNoiseV130?.(flare, R.lure, 'flare');
        }
        if (flare.y > bounds.height + 60) flare.age = R.burnSeconds;
      }
      this.flaresActiveV188 = this.flaresActiveV188.filter(flare => flare.age < R.burnSeconds);
      return result;
    }

    /** Lights of the scene (next-gen-render-v188.js reads them): position, radius, colour, power. */
    flareLightsV188() {
      const calm = Boolean(this.accessibilityRuntime?.reducedMotion);
      return this.roomFlaresV188().map(flare => ({ x: flare.x + flare.w / 2, y: flare.y - 6, radius: R.radius, color: COLOR,
        power: 1.35 * power(flare) * (calm ? 1 : .92 + .08 * Math.sin(flare.age * 31 + flare.id)) }));
    }
    /** How dark the level layers paint the night over the picture right now (0 = no vignette). */
    nightVignetteV188() {
      if (this.stationLevelV188) return finite(this.stationDarknessV188?.());
      if (this.colonyLevelV188?.campaignId === 'colony-c4') return .6;
      return this.colonySiegeV188?.campaignId === 'act5-port-walls' && this.colonySiegePhaseIdV188?.() !== 'dawn' ? .5 : 0;
    }

    drawWorld(ctx) {
      const result = super.drawWorld(ctx);
      if (!ctx || !this.flaresActiveV188?.length) return result;
      const calm = Boolean(this.accessibilityRuntime?.reducedMotion);
      ctx.save();
      try {
        for (const flare of this.roomFlaresV188()) {
          const x = flare.x + flare.w / 2, y = flare.y + flare.h / 2, lit = power(flare), dir = flare.vx < 0 ? -1 : 1;
          ctx.save(); ctx.translate(x, y); ctx.rotate(flare.resting ? 0 : flare.age * 9);
          ctx.fillStyle = '#8f2f26'; ctx.fillRect(-8, -2, 13, 4); ctx.fillStyle = '#d9d2c0'; ctx.fillRect(-4, -2, 2, 4); ctx.fillStyle = '#ffe6bc'; ctx.fillRect(5, -2, 3, 4); ctx.restore();
          // Smoke and sparks: positions from the age alone, no particle kept.
          for (let i = 0; i < 6; i++) {
            const t = (flare.age * .55 + i / 6) % 1;
            ctx.fillStyle = `rgba(214,150,128,${.2 * (1 - t) * lit})`; ctx.beginPath();
            ctx.arc(x + dir * 6 + Math.sin(flare.age * .9 + i * 2) * 10 * t, y - 6 - t * 74, 3 + t * 12, 0, Math.PI * 2); ctx.fill();
          }
          if (!calm) for (let i = 0; i < 7; i++) {
            const t = (flare.age * 2.6 + i * .37) % 1, angle = -Math.PI * (.12 + .76 * ((i * .618 + Math.floor(flare.age * 2.6 + i * .37) * .37) % 1));
            ctx.fillStyle = `rgba(255,214,150,${(1 - t) * lit})`; ctx.fillRect(x + dir * 7 + Math.cos(angle) * 34 * t, y + Math.sin(angle) * 34 * t + 26 * t * t, 1.8, 1.8);
          }
        }
      } finally { ctx.restore(); }
      return result;
    }

    drawForeground(ctx) {
      super.drawForeground(ctx);
      if (!ctx || !this.flaresActiveV188?.length) return;
      const glow = sprite('glow'), lift = sprite('lift'), dark = this.nightVignetteV188(), calm = Boolean(this.accessibilityRuntime?.reducedMotion);
      if (!glow) return;
      ctx.save();
      try {
        for (const flare of this.roomFlaresV188()) {
          const x = flare.x + flare.w / 2 - finite(this.camera?.x), y = flare.y - finite(this.camera?.y), lit = power(flare) * (calm ? 1 : .94 + .06 * Math.sin(flare.age * 31 + flare.id));
          if (x < -R.radius || x > 1280 + R.radius || y < -R.radius || y > 720 + R.radius) continue;
          // Night vignette: colour-dodge divides the picture by what the vignette left of it.
          if (dark > 0 && lift) { ctx.globalCompositeOperation = 'color-dodge'; ctx.globalAlpha = Math.min(1, dark * 1.4) * lit; ctx.drawImage(lift, x - R.radius, y - R.radius, R.radius * 2, R.radius * 2); }
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 * lit; ctx.drawImage(glow, x - 190, y - 190, 380, 380);
        }
      } finally { ctx.restore(); }
    }

    captureResumeState() {
      const state = super.captureResumeState();
      if (!this.flareStockV188) return state;
      return { ...state, flaresV188: { schema: 188, stock: { ...this.flareStockV188 }, active: list(this.flaresActiveV188).map(flare => ({ x: flare.x, y: flare.y, vx: flare.vx, vy: flare.vy,
        age: flare.age, resting: flare.resting, landed: flare.landed, supportId: flare.supportId, roomId: flare.roomId })) } };
    }
    applyResumeState(raw) {
      const result = super.applyResumeState(raw);
      if (!result?.applied) return result;
      const saved = raw?.flaresV188, bounds = this.missionLevelBounds || { width: 6200, height: 1080 };
      this.flaresActiveV188 = []; this.flareStockV188 = { player: R.carried, coop: R.carried };
      if (saved?.schema !== 188) return result;
      for (const role of ['player', 'coop']) this.flareStockV188[role] = clamp(Math.floor(finite(saved.stock?.[role], R.carried)), 0, R.carried);
      for (const entry of list(saved.active).slice(0, R.maxActive)) {
        if (![entry?.x, entry?.y, entry?.vx, entry?.vy, entry?.age].every(Number.isFinite) || entry.age < 0 || entry.age >= R.burnSeconds
          || entry.x < 0 || entry.x > bounds.width || entry.y < 0 || entry.y > bounds.height || Math.abs(entry.vx) > 1200 || Math.abs(entry.vy) > 2400) continue;
        this.flaresActiveV188.push({ id: ++this.flareSerialV188, x: entry.x, y: entry.y, w: R.size, h: R.size, vx: entry.vx, vy: entry.vy, age: entry.age, resting: entry.resting === true,
          landed: entry.landed === true, supportId: typeof entry.supportId === 'string' ? entry.supportId : null, roomId: typeof entry.roomId === 'string' ? entry.roomId : null });
      }
      return result;
    }
    getFlaresStateV188() { return { stock: { ...(this.flareStockV188 || {}) }, burning: this.roomFlaresV188().map(flare => ({ x: flare.x, y: flare.y, remaining: R.burnSeconds - flare.age, resting: flare.resting })) }; }
  };
}
