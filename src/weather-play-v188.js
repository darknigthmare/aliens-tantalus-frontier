// V188 — the weather acts on perception (owner decision 2026-12-22, RN-3).
// Rain and wind cover the noise of the operators; fog, dust, snow and heavy rain shorten sight,
// for the enemies and for the squad's own lookout alike. Only in the outdoor zones, from the zone
// and the world's weather: never from what was drawn, so quality, renderer and a hidden tab change nothing.
// Every value below is [PROPOSÉ]. Nothing is saved.
import { atmosphereProfileV188 } from './atmosphere-v188.js';
import { skylineForImageV188 } from './skyline-v188.js';
import { MISSION_LEVEL_ZONE_LAYER_FILES_V58 } from './game-v52-level-runtime.js';

const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const WEATHER_PLAY_V188 = Object.freeze({
  noise: Object.freeze({ rain: .4, dust: .25, snow: .15 }), sight: Object.freeze({ rain: .14, dust: .34, snow: .2, fog: .4 }),
  fogFrom: .45, stormGain: .25, least: .55, notice: .1
});
export const CLEAR_WEATHER_V188 = Object.freeze({ noise: 1, sight: 1, weather: null });
/** The sky of mission 1.1 « La pluie noire » (pathogen-v188.js). [PROPOSÉ] */
export const BLACK_RAIN_SKY_V188 = Object.freeze({ weather: 'black-rain', timeOfDay: 'dusk', dim: .62, sky: Object.freeze(['#0a0c10', '#262b2c']) });
/** The two story missions written as a rainy night, whatever the weather table says of their world. */
export const RAINY_NIGHT_V188 = Object.freeze({ weather: 'rain', timeOfDay: 'night', dim: .7, sky: Object.freeze(['#080e13', '#16211f']) });

/** Pure: how far noise carries and how far one sees (1 = clear air). */
export function weatherPlayFactorsV188(profile, { storm = false } = {}) {
  if (!profile || profile.airless) return CLEAR_WEATHER_V188;
  const R = WEATHER_PLAY_V188, gain = 1 + (storm ? R.stormGain : 0), rain = profile.rain || (storm && profile.weather === 'overcast' ? .8 : 0);
  const fog = clamp((profile.fog - R.fogFrom) / (1 - R.fogFrom), 0, 1);
  const noise = 1 - (rain * R.noise.rain + profile.dust * R.noise.dust + profile.snow * R.noise.snow) * gain;
  const sight = 1 - (rain * R.sight.rain + profile.dust * R.sight.dust + profile.snow * R.sight.snow + fog * R.sight.fog) * gain;
  return Object.freeze({ noise: clamp(noise, R.least, 1), sight: clamp(sight, R.least, 1), weather: profile.weather });
}
/** Pure: is this zone of the level under an open sky? */
export function outdoorZoneV188(templateId, zoneId) { return Boolean(skylineForImageV188({ src: MISSION_LEVEL_ZONE_LAYER_FILES_V58[templateId]?.[zoneId]?.far })); }

const NAMES = Object.freeze({ storm: ['ORAGE', 'STORM'], rain: ['PLUIE', 'RAIN'], 'acid-rain': ['PLUIE ACIDE', 'ACID RAIN'], 'black-rain': ['PLUIE NOIRE', 'BLACK RAIN'], snow: ['NEIGE', 'SNOW'], dust: ['POUSSIÈRE', 'DUST'], haze: ['BRUME', 'HAZE'], overcast: ['PLUIE', 'RAIN'] });
/** The line shown to the player, or null when the air is clear enough. */
export function weatherPlayLineV188(factors, english = false) {
  const quiet = Math.round((1 - factors.noise) * 100), blind = Math.round((1 - factors.sight) * 100), least = WEATHER_PLAY_V188.notice * 100, at = english ? 1 : 0, parts = [];
  if (quiet >= least) parts.push(english ? `NOISE −${quiet}%` : `BRUIT −${quiet} %`);
  if (blind >= least) parts.push(english ? `SIGHT −${blind}%` : `VUE −${blind} %`);
  return parts.length ? [NAMES[factors.weather]?.[at] || (english ? 'WEATHER' : 'MÉTÉO'), ...parts].join(' · ') : null;
}

export function withWeatherPlayV188(Base) {
  if (Base.weatherPlayV188) return Base;
  return class WeatherPlayV188 extends Base {
    static weatherPlayV188 = true;

    start(options = {}) {
      this.weatherPlayProfileV188 = null; this.weatherSightProfilesV188 = new Map();
      const result = super.start(options), chase = this.annexIndoorsV188?.() || this.isAct5RaceV188?.() || this.isApcConvoyV121?.();
      // Levels built in the editor keep the rules their author tested; the two chases have no hearing nor hiding.
      if (this.missionLevelRuntime && !options.editorProject && !chase) this.weatherPlayProfileV188 = atmosphereProfileV188(this.world || options.world || {}, this.campaign || options.campaign || null, this.routeDepotExteriorV188?.() ? RAINY_NIGHT_V188 : this.blackRainV188?.() ? BLACK_RAIN_SKY_V188 : null);
      return result;
    }
    weatherPlayV188() {
      const profile = this.weatherPlayProfileV188; if (!profile) return CLEAR_WEATHER_V188;
      if (!this.routeDepotExteriorV188?.() && !this.blackRainOpenV188?.(this.player) && !outdoorZoneV188(this.missionLevelRuntime?.templateId, this.missionLevelVisualState?.activeZoneId)) return CLEAR_WEATHER_V188;
      const storm = Boolean(this.missionLevelVisualState?.storm), key = storm ? 'stormy' : 'calm', cache = this.weatherFactorsV188?.profile === profile ? this.weatherFactorsV188 : this.weatherFactorsV188 = { profile };
      return cache[key] ||= weatherPlayFactorsV188(profile, { storm });
    }
    refreshStealth(actor) {
      const result = super.refreshStealth(actor), air = this.weatherPlayV188(), state = this.stealthRuntime;
      if (!result || !state || air === CLEAR_WEATHER_V188) return result;
      // Same sum as the base rule (95 + sight + noise), each part shortened by the air.
      state.detectionRadius = clamp(95 + state.visibility * 4.2 * air.sight + state.noise * 2.5 * air.noise, 105, 920);
      return { ...result, detectionRadius: state.detectionRadius };
    }
    emitEnemyNoiseV130(actor, radius = 780, kind = 'gunshot') { return super.emitEnemyNoiseV130(actor, radius * this.weatherPlayV188().noise, kind); }
    /** The senses of the creature, read by every combat layer from its profile, for the time of its step. */
    updateEnemy(enemy, delta) {
      const air = this.weatherPlayV188(), profile = enemy?.behaviorProfileV119, senses = profile?.perception;
      if (!senses || air.noise === 1 && air.sight === 1) return super.updateEnemy(enemy, delta);
      let dulled = this.weatherSightProfilesV188.get(profile);
      if (dulled?.air !== air) this.weatherSightProfilesV188.set(profile, dulled = { air, profile: Object.freeze({ ...profile, perception: Object.freeze({ ...senses, vision: senses.vision * air.sight, noise: senses.noise * air.noise }) }) });
      enemy.behaviorProfileV119 = dulled.profile;
      try { return super.updateEnemy(enemy, delta); } finally { if (enemy.behaviorProfileV119 === dulled.profile) enemy.behaviorProfileV119 = profile; }
    }
    closestEnemy(member, range = 620) { return super.closestEnemy(member, range * this.weatherPlayV188().sight); }
    drawHud(ctx) {
      const result = super.drawHud(ctx), line = this.running && !this.handoverV188 ? weatherPlayLineV188(this.weatherPlayV188(), globalThis.document?.documentElement?.lang === 'en') : null;
      if (!line) return result;
      ctx.save(); ctx.font = '600 12px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const width = Math.ceil(ctx.measureText?.(line)?.width || line.length * 7.3) + 20;
      ctx.fillStyle = 'rgba(3,12,12,.72)'; ctx.fillRect(1262 - width, 18, width, 24); ctx.strokeStyle = 'rgba(126,196,178,.45)'; ctx.lineWidth = 1; ctx.strokeRect(1262.5 - width, 18.5, width - 1, 23);
      ctx.fillStyle = '#b9e4d6'; ctx.fillText(line, 1272 - width, 34); ctx.restore(); return result;
    }
  };
}
