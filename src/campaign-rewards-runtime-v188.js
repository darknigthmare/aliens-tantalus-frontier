// V188 — what the campaigns and the crew leave the player once they are over (bible §14.10 and §8.3), in a mission.
// Data and access rules: ship-life-v188.js. The launch passes `campaignRewardsV188`; without it nothing changes.
import { resolveHadalPlayerContextV188 } from './hadal-player-art-v188.js';

export function withCampaignRewardsV188(Base) {
  if (Base.campaignRewardsRuntimeV188) return Base;
  return class CampaignRewardsRuntimeV188 extends Base {
    static campaignRewardsRuntimeV188 = true;
    start(options = {}) {
      this.campaignRewardsV188 = options?.campaignRewardsV188 || null;
      return super.start(options);
    }
    // Inez's anti-queen rounds: only against queens, only from the marine.
    applyEnemyDamage(enemy, rawDamage, source = {}) {
      const bonus = this.campaignRewardsV188?.antiQueen || 0;
      const queen = bonus && source?.owner === this.player && enemy?.behaviorProfileV119?.id === 'royal' && Number.isFinite(rawDamage);
      return super.applyEnemyDamage(enemy, queen ? rawDamage * (1 + bonus) : rawDamage, source);
    }
    // The overhauled Cheyenne waits longer on a timed escape.
    configureObjectiveRuntime() {
      const result = super.configureObjectiveRuntime(), extra = this.campaignRewardsV188?.extractionSeconds, runtime = this.objectiveRuntime;
      if (extra && runtime?.timeLimit > 0) this.objectiveRuntime = Object.freeze({ ...runtime, timeLimit: runtime.timeLimit + extra });
      return result;
    }
    // « Itinéraires terrestres »: Jun Seo's road markings spare the escorted vehicle.
    damageVehicle(amount, source) {
      const factor = 1 + (this.campaignRewardsV188?.vehicleDamage || 0);
      return super.damageVehicle(Number.isFinite(amount) ? amount * factor : amount, source);
    }
    // The HADAL suit is sealed: a vacuum strip neither hurts the marine nor drains the air. Everything else still does.
    applyHazards(player) {
      if (!this.campaignRewardsV188?.hadalSuit || player !== this.player) return super.applyHazards(player);
      const strips = (this.hazards || []).filter(hazard => hazard.active && hazard.kind === 'vacuum');
      for (const hazard of strips) hazard.active = false;
      try { return super.applyHazards(player); } finally { for (const hazard of strips) hazard.active = true; }
    }
    playerBodyPresentationContextV188(owner = this.player, presentationActor = owner, surface) {
      const context = super.playerBodyPresentationContextV188(owner, presentationActor, surface);
      if (context || !this.campaignRewardsV188?.hadalSuit) return context;
      return resolveHadalPlayerContextV188({ owner, player: this.player, legacyMission: { kind: 'abyss', aboard: false },
        surface: this.playerWeaponSurfaceV125(surface), neuroActive: Boolean(this.neuro?.active && owner === this.player),
        artAdmitted: this.hadalArtCacheAdmittedV188 !== false });
    }
  };
}
