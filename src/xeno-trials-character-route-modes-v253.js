import { normalizeXenoTrialsModesProgressV252, resolveXenoTrialsActivityV252,
  settleXenoTrialsActivityV252 } from './xeno-trials-character-route-modes-v252.js';
import { XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V253 as branch, XENO_TRIALS_NEW_CHARACTER_ROUTES_V253,
  normalizeXenoTrialsCharacterRouteClearsV253 as clears, resolveXenoTrialsCharacterRouteChapterV253 as chapter } from './xeno-trials-character-routes-v253.js';

const tapeIds = new Set(XENO_TRIALS_NEW_CHARACTER_ROUTES_V253.flatMap(route => route.chapters.map(entry => entry.id)));

function retainTapes(modes, saved) {
  if (Object.keys(saved).length) modes.characterRoutesClearedV253 = saved;
  return modes;
}

export function normalizeXenoTrialsModesProgressV253(value) {
  return retainTapes(normalizeXenoTrialsModesProgressV252(value), clears(value?.characterRoutesClearedV253));
}

export function resolveXenoTrialsActivityV253(activity, modes) {
  return activity?.branch === branch ? chapter(activity.id, modes) : resolveXenoTrialsActivityV252(activity, modes);
}

export function settleXenoTrialsActivityV253(value, config, result) {
  const saved = clears(value?.characterRoutesClearedV253);
  const activity = config.activityV119;
  if (activity?.branch !== branch || !tapeIds.has(activity.id)) {
    const settled = settleXenoTrialsActivityV252(value, config, result);
    retainTapes(settled.modes, saved);
    return settled;
  }
  const modes = normalizeXenoTrialsModesProgressV252(value);
  const entry = chapter(activity.id, { characterRoutesClearedV253: saved });
  const won = entry !== null && result.winner === 'player';
  const first = won && !entry.cleared;
  if (first) (saved[entry.routeId] ??= []).push(entry.id);
  if (won && !modes.dossiers.includes(entry.dossierId)) modes.dossiers.push(entry.dossierId);
  return { modes: retainTapes(modes, saved), receipt: {
    bonus: first ? entry.reward : 0, secondary: false, dossierId: won ? entry.dossierId : null,
    unlockId: first ? entry.unlockId ?? null : null, continuing: false
  } };
}
