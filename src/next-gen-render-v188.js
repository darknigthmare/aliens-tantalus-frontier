// V188 — presentation layer of the missions: sky and weather of the outdoor zones
// (atmosphere-v188.js), dynamic light with bounce (scene-light-v188.js), pictures streamed by
// zone (mission-image-store-v188.js) and a governor that lowers the detail of these effects
// when frames get long. It reads the mission and draws; it never writes an actor, a hit, a
// detection, an objective or a save. Quality comes from the player's option (low, high, ultra).
import { AtmosphereV188 } from './atmosphere-v188.js';
import { SceneLightV188, backdropLightV188 } from './scene-light-v188.js';
import { BLACK_RAIN_SKY_V188, RAINY_NIGHT_V188 } from './weather-play-v188.js';
import { sharedGpuAtmosphereV188 } from './gpu-atmosphere-v188.js';
import { playThunderV188 } from './thunder-v188.js';
import { skylineForImageV188 } from './skyline-v188.js';
import { MISSION_LEVEL_ZONE_LAYER_FILES_V58 } from './game-v52-level-runtime.js';
import { resolveMissionHazardArtV56 } from './mission-interactive-art-v56.js';

const W = 1280, H = 720, finite = (n, fallback = 0) => Number.isFinite(n) ? n : fallback, list = value => Array.isArray(value) ? value : [];
const OPEN_HORIZON = Object.freeze([0, 560, 1000, 560]);
const LAYERS = Object.freeze(['far', 'mid', 'foreground']);
export const STREAMING_V188 = Object.freeze({ ahead: 1500, idleSeconds: 14, checkSeconds: .5 });
/** Governor: `slow`/`fast` are frame intervals in ms, held `after`/`recover` seconds before a change. */
export const RENDER_GOVERNOR_V188 = Object.freeze({ slow: 25, fast: 18, after: 2, recover: 12, levels: 4 });
const LEVELS = Object.freeze([
  Object.freeze({ lightEvery: 1, cloud: 1, light: true, front: true }), Object.freeze({ lightEvery: 2, cloud: .6, light: true, front: true }),
  Object.freeze({ lightEvery: 4, cloud: .3, light: true, front: false }), Object.freeze({ lightEvery: 0, cloud: .2, light: false, front: false })
]);
const lamp = (r, g, b) => Object.freeze([r, g, b]);
const LIGHT = Object.freeze({ shoulder: lamp(.92, .95, .86), fire: lamp(1, .52, .2), arc: lamp(.5, .72, 1), toxic: lamp(.55, .8, .3), green: lamp(.35, .85, .5), red: lamp(.95, .24, .16), amber: lamp(1, .68, .3), muzzle: lamp(1, .78, .45), head: lamp(1, .95, .82) });
const HAZARD_LIGHT = Object.freeze({ fire: [LIGHT.fire, 330, 1.1], electrical: [LIGHT.arc, 260, .8], acid: [LIGHT.toxic, 180, .4], radiation: [LIGHT.toxic, 220, .42] });
/** Air of each family of places: base light, colour given back by the surfaces, lowest shade. */
const PLACES = Object.freeze({
  ship: { ambient: [.5, .54, .6], albedo: [.62, .68, .78], floor: .66 }, colony: { ambient: [.52, .56, .54], albedo: [.66, .7, .66], floor: .66 },
  cave: { ambient: [.44, .48, .44], albedo: [.62, .6, .5], floor: .6 }, outdoor: { ambient: [.36, .38, .4], albedo: [.66, .62, .54], floor: .68 }
});

const drawable = image => Boolean(image?.complete && image.naturalWidth > 0);
/** Where a cover is drawn, read from the real renderer through a context that draws nothing. */
const probe = { rect: null, globalAlpha: 1, save() {}, restore() {}, drawImage(...args) { this.rect ||= args.length > 5 ? { crop: true } : { x: args[1], y: args[2], w: args[3], h: args[4] }; } };

/** Pure: next governor state from a measured frame interval. */
export function governRenderV188(state, intervalMs, limits = RENDER_GOVERNOR_V188) {
  if (!(intervalMs > 0) || intervalMs > 250) return state; // a hidden tab or a load is not a slow frame
  const average = state.average ? state.average + (intervalMs - state.average) * .06 : intervalMs, seconds = intervalMs / 1000;
  let { level, slow = 0, fast = 0, drops = 0 } = state;
  slow = average > limits.slow ? slow + seconds : 0; fast = average < limits.fast ? fast + seconds : 0;
  if (slow >= limits.after && level < limits.levels - 1) { level++; drops++; slow = 0; fast = 0; }
  // Coming back up takes longer after each drop, so a machine at its limit does not oscillate.
  else if (fast >= limits.recover * Math.max(1, drops) && level > 0) { level--; fast = 0; }
  return { average, level, slow, fast, drops };
}
/** Pure: keys of the zone pictures wanted around `x` (active zone first, then by distance). */
export function streamedZonesV188(zones, x, activeId, ahead = STREAMING_V188.ahead) {
  const gap = zone => zone.id === activeId ? -1 : Math.max(0, zone.x - x, x - (zone.x + zone.w));
  return list(zones).map(zone => ({ id: zone.id, gap: gap(zone) })).filter(zone => zone.gap <= ahead).sort((a, b) => a.gap - b.gap).map(zone => zone.id);
}

export function withNextGenRenderV188(Base) {
  if (Base.nextGenRenderV188) return Base;
  return class NextGenRenderV188 extends Base {
    static nextGenRenderV188 = true;

    start(options = {}) {
      this.atmosphereV188 = null; this.gpuTooSlowV188 = false; this.sceneLightV188 = null; this.streamClockV188 = 0; this.renderGovernorV188 = { average: 0, level: 0 };
      this.lightBackdropV188 = null; this.renderEffectsV188 = options.nextGenRenderV188 !== false;
      const result = super.start(options);
      const quality = this.renderQualityV188(); this.appliedQualityV188 = quality;
      if (this.renderEffectsV188 && !this.annexIndoorsV188?.()) this.atmosphereV188 = new AtmosphereV188({ forced: this.isAct5RaceV188?.() || this.routeDepotExteriorV188?.() ? RAINY_NIGHT_V188 : this.blackRainV188?.() ? BLACK_RAIN_SKY_V188 : null, world: this.world || options.world || {}, campaign: this.campaign || options.campaign || null, seed: finite(options.seed, 188), quality });
      this.applyRendererV188(); this.applyRenderResolutionV188(quality); this.warmMissionPicturesV188();
      return result;
    }
    /** 'webgl' only when the player chose it and the browser has it; Canvas 2D otherwise. */
    applyRendererV188() {
      const air = this.atmosphereV188; if (!air) return; this.appliedRendererV188 = globalThis.document?.documentElement?.dataset?.renderer === 'webgl' ? 'webgl' : 'canvas';
      air.gpu = this.appliedRendererV188 === 'webgl' && !this.gpuTooSlowV188 ? sharedGpuAtmosphereV188() : null; air.gpuScale = [1, .75, .5, .35][this.renderGovernorV188.level];
    }
    renderQualityV188() { const value = globalThis.document?.documentElement?.dataset?.quality; return value === 'low' || value === 'ultra' ? value : 'high'; }
    /** Ultra draws at the pixels of the screen (at most 2560 x 1440); the logical frame stays 1280 x 720. */
    applyRenderResolutionV188(quality = this.renderQualityV188()) {
      const canvas = this.canvas; if (!canvas || typeof canvas.getBoundingClientRect !== 'function') return;
      const ratio = globalThis.devicePixelRatio || 1, shown = canvas.getBoundingClientRect().width || W;
      const width = quality === 'ultra' && this.renderGovernorV188.level < 2 ? Math.max(W, Math.min(2560, Math.round(shown * ratio / 16) * 16)) : W;
      if (canvas.width !== width) { canvas.width = width; canvas.height = width * 9 / 16; }
    }
    renderLevelV188() { return LEVELS[this.renderGovernorV188?.level || 0]; }

    // —— Pictures streamed by zone ——
    warmMissionPicturesV188() {
      const store = this.images; if (!store?.warm) return 0;
      const keys = []; for (const hazard of list(this.hazards)) { const art = resolveMissionHazardArtV56(hazard.kind); for (const part of [art?.world, art?.accent, art?.foreground]) if (part?.key) keys.push(part.key); }
      return store.warm(keys) + this.streamZonesV188();
    }
    streamZonesV188() {
      const store = this.images, plan = this.missionLevelRuntime; if (!store?.warm || !plan) return 0;
      const files = MISSION_LEVEL_ZONE_LAYER_FILES_V58[plan.templateId]; if (!files) return 0;
      const key = (zone, kind) => `level:${plan.templateId}:zone:${zone}:${kind}`, wanted = streamedZonesV188(plan.biomeZones, finite(this.player?.x), this.missionLevelVisualState?.activeZoneId);
      store.clockV188 = finite(this.streamTimeV188);
      const started = store.warm(wanted.flatMap(zone => LAYERS.map(kind => key(zone, kind)))), near = new Set(wanted);
      const far = Object.keys(files).filter(zone => !near.has(zone)).flatMap(zone => LAYERS.map(kind => key(zone, kind)));
      // The template's generic pictures only stand in while a zone loads.
      store.releaseIdle([...far, ...LAYERS.map(kind => `level:${plan.templateId}:${kind}`)], STREAMING_V188.idleSeconds); return started;
    }

    update(delta) {
      const result = super.update(delta);
      if (!this.running || this.paused || !(delta > 0)) return result;
      this.streamTimeV188 = finite(this.streamTimeV188) + delta;
      if ((this.streamClockV188 -= delta) <= 0) { this.streamClockV188 = STREAMING_V188.checkSeconds; this.streamZonesV188(); }
      const air = this.atmosphereV188;
      if (air) { air.update(delta, { storm: Boolean(this.missionLevelVisualState?.storm), reduced: this.reducedRenderV188(), speed: this.renderLevelV188().cloud }); for (const clap of air.takeThunder()) playThunderV188(this.audio, clap.strength); }
      return result;
    }
    reducedRenderV188() { return Boolean(this.reducedMotion || this.accessibilityRuntime?.reducedMotion); }
    /** The blown dust of the storm event belongs to the weather when a sky is shown (vfx-v188.js asks). */
    weatherOwnsStormV188() { return (this.atmosphereV188?.outdoor || 0) > .3; }

    loop(time) {
      const previous = this.frameStampV188; this.frameStampV188 = time;
      if (previous && this.running && !this.paused) {
        // Custom scenes such as Bioforge own start() but still inherit this frame loop.
        this.renderGovernorV188 ||= { average: 0, level: 0 };
        const before = this.renderGovernorV188.level; this.renderGovernorV188 = governRenderV188(this.renderGovernorV188, time - previous);
        const quality = this.renderQualityV188();
        if (quality !== this.appliedQualityV188) { this.appliedQualityV188 = quality; this.renderGovernorV188 = { average: 0, level: 0 }; this.atmosphereV188?.setQuality(quality); this.applyRenderResolutionV188(quality); }
        else if (before !== this.renderGovernorV188.level) {
          // WebGL still slow at the lowest detail: this mission goes on with the Canvas version, judged afresh.
          if (this.renderGovernorV188.level === 3 && this.atmosphereV188?.gpu) { this.gpuTooSlowV188 = true; this.renderGovernorV188 = { average: 0, level: 0 }; }
          this.applyRenderResolutionV188(quality); this.applyRendererV188();
        }
        if ((globalThis.document?.documentElement?.dataset?.renderer === 'webgl' ? 'webgl' : 'canvas') !== this.appliedRendererV188) this.applyRendererV188();
      }
      return super.loop(time);
    }

    // —— Sky ——
    drawMissionLevelCover(ctx, image, factor, alpha, overscan, yOffset, options = {}) {
      if (!this.renderEffectsV188 || !drawable(image)) return super.drawMissionLevelCover(ctx, image, factor, alpha, overscan, yOffset, options);
      if (factor < .2) { probe.rect = null; super.drawMissionLevelCover(probe, image, factor, alpha, overscan, yOffset, options); }
      const rect = factor < .2 && probe.rect && !probe.rect.crop ? probe.rect : null;
      const result = super.drawMissionLevelCover(ctx, image, factor, alpha, overscan, yOffset, options);
      const air = this.atmosphereV188, points = air && factor < .2 ? skylineForImageV188(image) : null;
      if (air && factor < .2 && this.blackRainV188?.()) air.seen = true; // the street of mission 1.1 is under the open sky from end to end
      if (factor < .2) { this.lightBackdropImageV188 = image; this.lightBackdropRectV188 = rect; }
      if (points) { const layer = air.skyLayer(points); if (layer) super.drawMissionLevelCover(ctx, layer, factor, Math.min(1, alpha / .94), overscan, yOffset, options); }
      return result;
    }
    /** Missions that draw their own exterior call this for the sky: it fills the frame down to the horizon. */
    drawOpenSkyV188(ctx) {
      const layer = this.atmosphereV188?.skyLayer(OPEN_HORIZON); if (!layer || this.atmosphereV188.airless) return false;
      ctx.drawImage(layer, 0, 0, W, H); return true;
    }
    /** These two are framed by their own road, not by the level grid the light and the wet decks use. */
    ownsFrameV188() { return Boolean(this.isAct5RaceV188?.() || this.isApcConvoyV121?.()); }
    drawBackdrop(ctx) {
      this.lightBackdropImageV188 = null; const result = super.drawBackdrop(ctx);
      if (this.atmosphereV188?.outdoor && this.camera) this.atmosphereV188.drawBehind(ctx, this.camera);
      return result;
    }
    drawWeaponPickup(ctx) {
      // After the decks, before pickups and actors.
      if (this.atmosphereV188?.outdoor && this.camera && !this.ownsFrameV188()) this.atmosphereV188.drawOnSurfaces(ctx, this.camera, this.levelArchitectureV188 ? list(this.platforms).filter(p => this.levelArchitectureV188.isExposed(p)) : this.platforms);
      return super.drawWeaponPickup(ctx);
    }
    drawForeground(ctx) {
      const result = super.drawForeground(ctx), level = this.renderLevelV188();
      if (this.atmosphereV188?.outdoor && this.camera && (level.front || this.blackRainV188?.())) { ctx.save(); this.levelArchitectureV188?.clipSky(ctx, this.camera); this.atmosphereV188.drawFront(ctx, this.camera); ctx.restore(); }
      if (this.renderEffectsV188 && this.missionLevelRuntime && !this.ownsFrameV188() && this.camera && level.light && this.renderQualityV188() !== 'low') this.drawSceneLightV188(ctx, level);
      return result;
    }

    // —— Light ——
    lightPlaceV188() {
      const template = String(this.missionLevelRuntime?.templateId || ''), zone = String(this.missionLevelVisualState?.activeZoneId || '');
      if ((this.atmosphereV188?.outdoor || 0) > .5) return PLACES.outdoor;
      return /cave|hive/.test(zone + template) ? PLACES.cave : /colony/.test(template) ? PLACES.colony : PLACES.ship;
    }
    lightSolidsV188() {
      const solids = [], cam = this.camera, near = box => box && box.x < cam.x + W + 100 && box.x + box.w > cam.x - 100 && box.y < cam.y + H + 100 && box.y + box.h > cam.y - 100;
      for (const p of list(this.platforms)) if (near(p) && !p.destroyed) solids.push({ x: p.x, y: p.y, w: p.w, h: p.h, opacity: p.floor || p.h > 40 ? .95 : .4 });
      for (const wall of list(this.walls)) if (near(wall) && !wall.destroyed) solids.push({ x: wall.x, y: wall.y, w: wall.w, h: wall.h, opacity: .92 });
      for (const door of list(this.doors)) if (near(door) && finite(door.progress) < .8) solids.push({ x: door.x + door.w * .3, y: door.y, w: Math.max(16, door.w * .4), h: door.h, opacity: .9 * (1 - finite(door.progress)) });
      return solids;
    }
    lightSourcesV188() {
      const out = [], t = finite(this.animationTime), calm = this.reducedRenderV188(), flicker = (seed, amount) => calm ? 1 : 1 - amount * (.5 + .5 * Math.sin(t * 13.7 + seed) * Math.sin(t * 7.1 + seed * 2.3));
      const cam = this.camera, add = (x, y, radius, color, power, cone = null) => { if (x + radius > cam.x && x - radius < cam.x + W && y + radius > cam.y && y - radius < cam.y + H) out.push({ x, y, radius, color, power, cone }); };
      // Flashes first: they are short and must never be dropped by the cap.
      for (const light of list(this.weaponEffectsV124?.lights)) add(finite(light.x), finite(light.y), Math.max(260, finite(light.radius, 200) * 1.6), LIGHT.muzzle, calm ? .5 : 1);
      for (const flare of list(this.flareLightsV188?.())) add(flare.x, flare.y, flare.radius, flare.color, flare.power);
      const pool = this.vfxV188; for (let i = 0; i < finite(pool?.count); i++) { const p = pool.items[i]; if (p.kind === 'fireball') add(p.x, p.y, 460, LIGHT.fire, 1.6 * Math.max(0, 1 - p.age / p.life)); }
      for (const bullet of list(this.bullets)) if (!bullet.hit && /flame|energy|electric/.test(String(bullet.family))) add(bullet.x, bullet.y, 200, bullet.family === 'flame' ? LIGHT.fire : LIGHT.arc, .6);
      const carrier = (actor, radius, power) => { if (!actor?.alive || actor.downed || actor.inVehicle || actor.ventTransit) return; const left = finite(actor.facing, 1) < 0; add(actor.x + actor.w / 2 + (left ? -10 : 10), actor.y + actor.h * .24, radius, LIGHT.shoulder, power, { angle: left ? Math.PI - .06 : .06, spread: .62 }); };
      carrier(this.player, 430, .82); if (this.coopEnabled) carrier(this.coop, 400, .7); for (const mate of list(this.squadActors)) carrier(mate, 300, .42);
      if (this.vehicle?.active && this.vehicle.occupied !== false && (this.player?.inVehicle || this.coop?.inVehicle)) { const v = this.vehicle, left = finite(v.facing, 1) < 0; add(left ? v.x : v.x + v.w, v.y + v.h * .55, 620, LIGHT.head, 1, { angle: left ? Math.PI : 0, spread: .5 }); }
      for (const hazard of list(this.hazards)) { const spec = hazard.active !== false && HAZARD_LIGHT[hazard.kind]; if (spec) add(hazard.x + hazard.w / 2, hazard.y - 18, spec[1], spec[0], spec[2] * flicker(hazard.x, hazard.kind === 'electrical' ? .8 : .35)); }
      if (this.powerNode) add(this.powerNode.x + 26, this.powerNode.y + 24, this.powerNode.active ? 250 : 150, this.powerNode.active ? LIGHT.green : LIGHT.red, this.powerNode.active ? .5 : .32);
      for (const door of list(this.doors)) add(door.x + door.w / 2, door.y + 14, 150, door.levelLocked || door.lockedBy && !door.open ? LIGHT.red : LIGHT.amber, .3);
      if (this.objective) add(this.objective.x + this.objective.w / 2, this.objective.y + 20, 200, LIGHT.green, .34);
      return out;
    }
    drawSceneLightV188(ctx, level) {
      const light = this.sceneLightV188 ||= new SceneLightV188(), air = this.atmosphereV188, state = this.missionLevelVisualState || {}, place = this.lightPlaceV188(), outside = air?.outdoor || 0, calm = this.reducedRenderV188();
      const flash = calm ? 0 : finite(air?.flash) * outside;
      this.lightFrameV188 = finite(this.lightFrameV188) + 1;
      if (!light.serial || flash > 0 || this.lightFrameV188 % level.lightEvery === 0) {
        const power = state.blackout ? .62 : 1, ambient = place.ambient.map(v => v * power);
        if (state.emergency) { const pulse = calm ? .5 : .5 + .5 * Math.sin(finite(this.animationTime) * 2.4); ambient[0] += .1 + .12 * pulse; ambient[1] *= .92; ambient[2] *= .88; }
        const p = air?.profile, sky = outside > .02 && p ? p.horizon.map((v, i) => outside * (.3 + v / 255 * 1.7 + (p.sun[i] / 255) * .35 + flash * [1.1, 1.35, 1.7][i])) : null;
        const picture = this.lightBackdropImageV188 ? backdropLightV188(this.lightBackdropImageV188) : null;
        light.compute({ camera: this.camera, solids: this.lightSolidsV188(), sources: this.lightSourcesV188(),
          env: { ambient, sky, albedo: place.albedo, floor: state.blackout ? place.floor - .08 : place.floor, backdrop: picture ? { ...picture, ...(this.lightBackdropRectV188 || { x: -60, y: -30, w: W + 120, h: H + 60 }), gain: outside > .5 ? .35 : 1.5 } : null } });
      }
      light.composite(ctx, this.camera, this.accessibilityRuntime?.highContrast ? .5 : 1);
    }
    getNextGenRenderSnapshotV188() {
      return { quality: this.renderQualityV188(), renderer: this.atmosphereV188?.gpu?.ready ? 'webgl' : 'canvas', governor: { ...this.renderGovernorV188 }, resolution: [this.canvas?.width, this.canvas?.height], atmosphere: this.atmosphereV188?.snapshot() || null,
        light: this.sceneLightV188 ? { frames: this.sceneLightV188.serial, sources: this.sceneLightV188.sources } : null, pictures: this.images?.report?.() || null };
    }
  };
}
