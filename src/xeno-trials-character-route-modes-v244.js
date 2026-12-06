import { normalizeXenoTrialsModesProgressV119, resolveXenoTrialsActivityV119,
  settleXenoTrialsActivityV119 } from './xeno-trials-modes-v119.js';
import { XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V244, XENO_TRIALS_NEW_CHARACTER_ROUTES_V244,
  normalizeXenoTrialsCharacterRouteClearsV244, resolveXenoTrialsCharacterRouteChapterV244 } from './xeno-trials-character-routes-v244.js';

/** Progression/UI extension only. Native rules and every earlier activity keep
 * their V119 implementation; the V96 ticket, result and ledger guards still
 * own admission and payment. Empty V244 saves retain their historical shape. */
export function normalizeXenoTrialsModesProgressV244(value) {
  const modes = normalizeXenoTrialsModesProgressV119(value);
  const cleared = normalizeXenoTrialsCharacterRouteClearsV244(value?.characterRoutesClearedV244);
  if (Object.keys(cleared).length) modes.characterRoutesClearedV244 = cleared;
  return modes;
}

export function resolveXenoTrialsActivityV244(activity, modesValue) {
  const modes = normalizeXenoTrialsModesProgressV244(modesValue);
  return activity?.branch === XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V244
    ? resolveXenoTrialsCharacterRouteChapterV244(activity.id, modes)
    : resolveXenoTrialsActivityV119(activity, modes);
}

export function settleXenoTrialsActivityV244(modesValue, config, result) {
  const modes = normalizeXenoTrialsModesProgressV244(modesValue);
  const activity = resolveXenoTrialsActivityV244(config.activityV119, modes);
  if (!activity || !XENO_TRIALS_NEW_CHARACTER_ROUTES_V244.some(route => route.id === activity.routeId)) {
    const settled = settleXenoTrialsActivityV119(modes, config, result);
    if (modes.characterRoutesClearedV244) settled.modes.characterRoutesClearedV244 = modes.characterRoutesClearedV244;
    return settled;
  }
  const receipt = { bonus: 0, secondary: false, dossierId: null, unlockId: null, continuing: false };
  if (result.winner === 'player' && !activity.cleared) {
    modes.characterRoutesClearedV244 = { ...modes.characterRoutesClearedV244,
      [activity.routeId]: [...(modes.characterRoutesClearedV244?.[activity.routeId] || []), activity.id] };
    receipt.bonus = activity.reward;
    receipt.unlockId = activity.unlockId ?? null;
  }
  if (result.winner === 'player') {
    receipt.dossierId = activity.dossierId || activity.opponentId;
    if (!modes.dossiers.includes(receipt.dossierId)) modes.dossiers.push(receipt.dossierId);
  }
  return { modes, receipt };
}
