import { XENO_TRIALS_COOP_PROTOCOLS_V235, normalizeXenoTrialsCoopV235, getXenoTrialsCoopViewV235 } from './xeno-trials-coop-v235.js';
import { normalizeXenoTrialsCoopRosterV261 } from './xeno-trials-coop-v234.js';
import { XENO_TRIALS_HORDE_BOARD_V257 } from './xeno-trials-horde-v180.js';
import { getXenoTrialsHordeBossViewV186 } from './xeno-trials-horde-bosses-v186.js';

// Keep every previous index stable for local selections. No campaign or
// operation may enter through the on-demand protocol resolver.
const previous = new Set(XENO_TRIALS_COOP_PROTOCOLS_V235.map(protocol => protocol.id));
export const XENO_TRIALS_COOP_MINIGAMES_V261 = Object.freeze(
  XENO_TRIALS_HORDE_BOARD_V257.filter(protocol => !previous.has(protocol.id)));
export const XENO_TRIALS_COOP_PROTOCOLS_V261 = Object.freeze([
  ...XENO_TRIALS_COOP_PROTOCOLS_V235, ...XENO_TRIALS_COOP_MINIGAMES_V261
]);
export function normalizeXenoTrialsCoopV261(config = {}) {
  const historical = normalizeXenoTrialsCoopV235(config);
  if (historical) return historical;
  if (!XENO_TRIALS_COOP_MINIGAMES_V261.some(protocol => protocol.id === config.coopV234?.protocolId)) return null;
  return normalizeXenoTrialsCoopRosterV261(config);
}

export function getXenoTrialsCoopViewV261(match) {
  const view = getXenoTrialsCoopViewV235(match);
  if (!view || view.bossFinaleV186) return view;
  const game = XENO_TRIALS_COOP_MINIGAMES_V261.find(p => p.id === view.protocolId);
  return game?.bossFinaleV186 ? { ...view,
    bossFinaleV186: getXenoTrialsHordeBossViewV186(game, match.hordeV180, match.fighters) } : view;
}
