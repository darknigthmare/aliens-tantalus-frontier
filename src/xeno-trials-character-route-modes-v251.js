import { normalizeXenoTrialsModesProgressV245, resolveXenoTrialsActivityV245,
  settleXenoTrialsActivityV245 } from './xeno-trials-character-route-modes-v245.js';
import { XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V251, XENO_TRIALS_NEW_CHARACTER_ROUTES_V251,
  normalizeXenoTrialsCharacterRouteClearsV251, resolveXenoTrialsCharacterRouteChapterV251 } from './xeno-trials-character-routes-v251.js';

// Keep previous save shapes byte-compatible until the first new reading.
export function normalizeXenoTrialsModesProgressV251(value) {
  const modes = normalizeXenoTrialsModesProgressV245(value);
  const cleared = normalizeXenoTrialsCharacterRouteClearsV251(value?.characterRoutesClearedV251);
  if (Object.keys(cleared).length) modes.characterRoutesClearedV251 = cleared;
  return modes;
}

export function resolveXenoTrialsActivityV251(activity, modes) {
  return activity?.branch === XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V251
    ? resolveXenoTrialsCharacterRouteChapterV251(activity.id, modes)
    : resolveXenoTrialsActivityV245(activity, modes);
}

// V96 owns the ticket, verdict, unlock deduplication and payment caps.
export function settleXenoTrialsActivityV251(value, config, result) {
  const modes = normalizeXenoTrialsModesProgressV251(value);
  const chapter = config.activityV119?.branch === XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V251
    && resolveXenoTrialsCharacterRouteChapterV251(config.activityV119.id, modes);
  if (!chapter || !XENO_TRIALS_NEW_CHARACTER_ROUTES_V251.some(route => route.id === chapter.routeId)) {
    const settled = settleXenoTrialsActivityV245(modes, config, result);
    if (modes.characterRoutesClearedV251) settled.modes.characterRoutesClearedV251 = modes.characterRoutesClearedV251;
    return settled;
  }
  const receipt = { bonus: 0, secondary: false, dossierId: null, unlockId: null, continuing: false };
  if (result.winner === 'player') {
    if (!chapter.cleared) {
      const cleared = modes.characterRoutesClearedV251 ??= {};
      (cleared[chapter.routeId] ??= []).push(chapter.id);
      receipt.bonus = chapter.reward;
      receipt.unlockId = chapter.unlockId ?? null;
    }
    receipt.dossierId = chapter.dossierId;
    if (!modes.dossiers.includes(chapter.dossierId)) modes.dossiers.push(chapter.dossierId);
  }
  return { modes, receipt };
}
