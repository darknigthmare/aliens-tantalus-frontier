// V188 (bible §38.13) — a continuous bed of sound under a mission, from where the operator stands: the weather of an open
// zone, the ventilation of a hull, the hum of a relay, the pressure of deep water. Sound only; nothing is saved.
import { outdoorZoneV188 } from './weather-play-v188.js';
import { hubThemeV188, missionThemeV188 } from './audio-themes-v188.js';

const INDOOR_RAIN = /colony|outpost|port|surface/i, RELAY = /relay|station|reactor|industrial/i;
/** Pure: the bed for a place, or null for silence (vacuum). */
export function ambienceCueV188({ outdoor = false, profile = null, templateId = '', hive = false, underwater = false, vehicle = false, storm = false } = {}) {
  if (vehicle) return 'ambience-m577';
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
    start(options = {}) { const result = super.start(options); this.ambienceClockV188 = 0; this.audio?.setThemeV188?.('mission', missionThemeV188(this.campaign || options.campaign)); return result; }
    currentAmbienceV188() {
      const templateId = this.missionLevelRuntime?.templateId || '', visual = this.missionLevelVisualState;
      return ambienceCueV188({ templateId, profile: this.weatherPlayProfileV188, storm: Boolean(visual?.storm), hive: Boolean(this.isHiveMissionV131?.()),
        vehicle: Boolean(this.isApcConvoyV121?.() || this.isAct5RaceV188?.()), underwater: this.campaign?.id === 'special-black-abyss-v131',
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

const HUB_BEDS = [[/reactor/, 'ambience-reactor'], [/medical|medbay|quarantine|cryo-bay|-lab$/, 'ambience-medical'], [/greenhouse|life-support/, 'ambience-greenhouse'],
  [/^bridge$|combat-information|sensor-array|relay|control/, 'ambience-relay-hum']];
/** Pure: the bed of a room aboard the Tantalus or the Asphodèle station. */
export const hubAmbienceCueV188 = roomId => HUB_BEDS.find(([rooms]) => rooms.test(roomId || ''))?.[1] || 'ambience-ventilation';

export function withHubAmbienceV188(Base) {
  if (Base.hubAmbienceV188) return Base;
  return class HubAmbienceV188 extends Base {
    static hubAmbienceV188 = true;
    update(delta) {
      const result = super.update(delta);
      if (this.running && this.audio?.ambience && (this.ambienceClockV188 = (this.ambienceClockV188 || 0) - delta) <= 0) {
        this.ambienceClockV188 = .5; this.audio.ambience(hubAmbienceCueV188(this.currentRoom()?.id));
        this.audio.setThemeV188?.('hub', hubThemeV188({ asphodele: Boolean(this.isAsphodeleV188?.()), port: Boolean(this.isPortMeridienV90?.()) }));
      }
      return result;
    }
    pause(...args) { if (this.running) this.audio?.ambience?.(null); this.ambienceClockV188 = 0; return super.pause(...args); }
    stop(...args) { if (this.running) this.audio?.ambience?.(null); this.ambienceClockV188 = 0; return super.stop(...args); }
  };
}
