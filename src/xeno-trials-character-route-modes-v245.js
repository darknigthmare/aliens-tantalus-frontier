import { normalizeXenoTrialsModesProgressV244, resolveXenoTrialsActivityV244,
  settleXenoTrialsActivityV244 } from './xeno-trials-character-route-modes-v244.js';
import { XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V245, XENO_TRIALS_NEW_CHARACTER_ROUTES_V245,
  normalizeXenoTrialsCharacterRouteClearsV245, resolveXenoTrialsCharacterRouteChapterV245 } from './xeno-trials-character-routes-v245.js';

/** Official progression/UI extension. Delegate through V244 so its namespace
 * survives normalization and old settlements. V96 still guards issued tickets,
 * native verdicts, the ledger and capped payment. Empty saves keep their shape. */
export function normalizeXenoTrialsModesProgressV245(value) {
  const modes = normalizeXenoTrialsModesProgressV244(value);
  const cleared = normalizeXenoTrialsCharacterRouteClearsV245(value?.characterRoutesClearedV245);
  if (Object.keys(cleared).length) modes.characterRoutesClearedV245 = cleared;
  return modes;
}
export function resolveXenoTrialsActivityV245(activity, modesValue) {
  const modes = normalizeXenoTrialsModesProgressV245(modesValue);
  return activity?.branch === XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V245
    ? resolveXenoTrialsCharacterRouteChapterV245(activity.id, modes)
    : resolveXenoTrialsActivityV244(activity, modes);
}
export function settleXenoTrialsActivityV245(modesValue, config, result) {
  const modes = normalizeXenoTrialsModesProgressV245(modesValue);
  const activity = resolveXenoTrialsActivityV245(config.activityV119, modes);
  if (!activity || !XENO_TRIALS_NEW_CHARACTER_ROUTES_V245.some(route => route.id === activity.routeId)) {
    const settled = settleXenoTrialsActivityV244(modes, config, result);
    if (modes.characterRoutesClearedV245) settled.modes.characterRoutesClearedV245 = modes.characterRoutesClearedV245;
    return settled;
  }
  const receipt = { bonus: 0, secondary: false, dossierId: null, unlockId: null, continuing: false };
  if (result.winner === 'player' && !activity.cleared) {
    modes.characterRoutesClearedV245 = { ...modes.characterRoutesClearedV245,
      [activity.routeId]: [...(modes.characterRoutesClearedV245?.[activity.routeId] || []), activity.id] };
    receipt.bonus = activity.reward; receipt.unlockId = activity.unlockId ?? null;
  }
  if (result.winner === 'player') {
    receipt.dossierId = activity.dossierId || activity.opponentId;
    if (!modes.dossiers.includes(receipt.dossierId)) modes.dossiers.push(receipt.dossierId);
  }
  return { modes, receipt };
}
