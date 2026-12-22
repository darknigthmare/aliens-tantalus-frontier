// V188 — new game + (bible §55.8, owner decision Q54 A). The campaign is over: a copy of a few things starts a NEW
// profile; the original save is never written. Carried over: the origin, the appearance, the opened MIRE archives.
// Story choices, colony, QZ17 file, arsenal and crew start again from nothing.
import { normalizePlayerAppearanceV126 } from './player-appearance-v126.js';
import { normalizeOriginV188 } from './run-options-v188.js';

const profileId = value => ([1, 2, 3].includes(Number(value)) ? Number(value) : null);
export function normalizeNewGamePlusV188(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const from = profileId(raw.from);
  return from ? { schema: 188, from, run: Math.max(2, Math.min(99, Math.floor(Number(raw.run)) || 2)), archives: raw.archives === true } : null;
}
/** The MIRE archives stay open in a new game + that comes from a save where they were. */
export const carriedArchivesV188 = save => normalizeNewGamePlusV188(save?.newGamePlusV188)?.archives === true;
/** What goes from the finished save to the new profile. `archivesOpen` is decided by the caller (world-missions-state-v188.js). */
export function newGamePlusCarryV188(save, { archivesOpen = false } = {}) {
  if (save?.storyCampaignV188?.act5?.phase !== 'complete') return null;
  return Object.freeze({ from: profileId(save.profile) || 1, run: (normalizeNewGamePlusV188(save.newGamePlusV188)?.run || 1) + 1,
    name: String(save.player?.name || ''), callsign: String(save.player?.callsign || ''), origin: normalizeOriginV188(save.player?.originV188),
    appearance: structuredClone(normalizePlayerAppearanceV126(save.player?.appearanceV126)), archives: Boolean(archivesOpen || carriedArchivesV188(save)) });
}
/** Mutates the candidate save of the new profile, once its player is created. */
export function applyNewGamePlusV188(save, carry) {
  if (!carry || profileId(save.profile) === carry.from) return false;
  save.player.appearanceV126 = normalizePlayerAppearanceV126(carry.appearance);
  save.newGamePlusV188 = normalizeNewGamePlusV188(carry);
  return true;
}
