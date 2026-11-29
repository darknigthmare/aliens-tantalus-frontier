import { XENO_TRIALS_COOP_PROTOCOLS_V234, normalizeXenoTrialsCoopV234,
  getXenoTrialsCoopViewV234 } from './xeno-trials-coop-v234.js';
import { XENO_TRIALS_HORDE_BOSS_PROTOCOLS_V186 } from './xeno-trials-horde-v180.js';
import { getXenoTrialsHordeBossViewV186 } from './xeno-trials-horde-bosses-v186.js';

/** Existing simulations only: forty weak-contact protocols and their forty
 * authored mixed-health finales. No operation, minigame or campaign is lent. */
export const XENO_TRIALS_COOP_BOSS_PROTOCOLS_V235 = XENO_TRIALS_HORDE_BOSS_PROTOCOLS_V186;
export const XENO_TRIALS_COOP_PROTOCOLS_V235 = Object.freeze([
  ...XENO_TRIALS_COOP_PROTOCOLS_V234, ...XENO_TRIALS_COOP_BOSS_PROTOCOLS_V235,
]);

/** Keep the original cooperative configuration and all its exclusion gates.
 * A V186 finale is admitted against its exact V180 source, then restored to
 * the authored finale ID; no wave or boss contract is copied or retuned. */
export function normalizeXenoTrialsCoopV235(config = {}) {
  const historical = normalizeXenoTrialsCoopV234(config);
  if (historical) return historical;
  const finale = XENO_TRIALS_COOP_BOSS_PROTOCOLS_V235.find(entry => entry.id === config.coopV234?.protocolId);
  if (!finale) return null;
  const prepared = normalizeXenoTrialsCoopV234({ ...config,
    coopV234: { ...config.coopV234, protocolId: finale.sourceProtocolIdV180 } });
  return prepared ? { ...prepared, protocolId: finale.id } : null;
}

/** The two friendly vitals stay in their original slots. Boss telemetry comes
 * from the actual enemy instance, never the second friendly actor or a timer. */
export function getXenoTrialsCoopViewV235(match) {
  const view = getXenoTrialsCoopViewV234(match);
  if (!view) return null;
  const protocol = XENO_TRIALS_COOP_BOSS_PROTOCOLS_V235.find(entry => entry.id === view.protocolId);
  return protocol ? { ...view,
    bossFinaleV186: getXenoTrialsHordeBossViewV186(protocol, match.hordeV180, match.fighters) } : view;
}
