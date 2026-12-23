// V188 (bible §38.13) — a continuous bed of sound under a mission, from where the operator stands: the weather of an open
// zone, the ventilation of a hull, the hum of a relay, the pressure of deep water. Sound only; nothing is saved.
import { outdoorZoneV188 } from './weather-play-v188.js';

const INDOOR_RAIN = /colony|outpost|port|surface/i, RELAY = /relay|station|reactor|industrial/i;
/** Pure: the bed for a place, or null for silence (vacuum). */
export function ambienceCueV188({ outdoor = false, profile = null, templateId = '', hive = false, underwater = false, storm = false } = {}) {
  if (underwater) return 'ambience-underwater';
  const rain = profile && !profile.airless && (profile.rain > 0 || storm && profile.weather === 'overcast');
  if (outdoor) {
    if (profile?.airless) return null;
    return rain ? 'ambience-rain' : 'ambience-wind';
  }
  if (hive) return 'ambience-hive';
  if (rain && INDOOR_RAIN.test(templateId)) return 'ambience-rain-roof';
  return RELAY.test(templateId) ? 'ambience-relay-hum' : 'ambience-ventilation';
}

export function withAmbienceLoopsV188(Base) {
  if (Base.ambienceLoopsV188) return Base;
  return class AmbienceLoopsV188 extends Base {
    static ambienceLoopsV188 = true;
    start(options = {}) { const result = super.start(options); this.ambienceClockV188 = 0; return result; }
    currentAmbienceV188() {
      const templateId = this.missionLevelRuntime?.templateId || '', visual = this.missionLevelVisualState;
      return ambienceCueV188({ templateId, profile: this.weatherPlayProfileV188, storm: Boolean(visual?.storm), hive: Boolean(this.isHiveMissionV131?.()),
        underwater: this.campaign?.id === 'special-black-abyss-v131',
        outdoor: Boolean(this.routeDepotExteriorV188?.() || outdoorZoneV188(templateId, visual?.activeZoneId)) });
    }
    update(delta) {
      const result = super.update(delta);
      if (!this.running || this.paused || !this.audio?.ambience) return result;
      if ((this.ambienceClockV188 -= delta) <= 0) { this.ambienceClockV188 = .5; this.audio.ambience(this.currentAmbienceV188()); }
      return result;
    }
    togglePause(...args) {
      const result = super.togglePause(...args);
      if (this.paused) this.audio?.ambience?.(null); this.ambienceClockV188 = 0;
      return result;
    }
    stop(...args) { this.audio?.ambience?.(null); return super.stop(...args); }
  };
}
