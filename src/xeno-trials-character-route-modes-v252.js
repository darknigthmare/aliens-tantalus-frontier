import { normalizeXenoTrialsModesProgressV251, resolveXenoTrialsActivityV251,
  settleXenoTrialsActivityV251 } from './xeno-trials-character-route-modes-v251.js';
import { XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V252 as branch, XENO_TRIALS_NEW_CHARACTER_ROUTES_V252,
  normalizeXenoTrialsCharacterRouteClearsV252 as clears, resolveXenoTrialsCharacterRouteChapterV252 as chapter } from './xeno-trials-character-routes-v252.js';

const routeIds = new Set(XENO_TRIALS_NEW_CHARACTER_ROUTES_V252.map(route => route.id));

function retainConvoy(modes, saved) {
  if (Object.keys(saved).length) modes.characterRoutesClearedV252 = saved;
  return modes;
}

export function normalizeXenoTrialsModesProgressV252(value) {
  return retainConvoy(normalizeXenoTrialsModesProgressV251(value), clears(value?.characterRoutesClearedV252));
}

export function resolveXenoTrialsActivityV252(activity, modes) {
  return activity?.branch === branch ? chapter(activity.id, modes) : resolveXenoTrialsActivityV251(activity, modes);
}

// Use the trusted reading identified by the V96 ticket. Earlier activities
// still go through the full V251 settlement chain, including its legacy calls.
export function settleXenoTrialsActivityV252(value, config, result) {
  const saved = clears(value?.characterRoutesClearedV252);
  const activity = config.activityV119;
  const entry = activity?.branch === branch && chapter(activity.id, value);
  if (!entry || !routeIds.has(entry.routeId)) {
    const settled = settleXenoTrialsActivityV251(value, config, result);
    retainConvoy(settled.modes, saved);
    return settled;
  }
  const modes = normalizeXenoTrialsModesProgressV251(value);
  const won = result.winner === 'player', first = won && !entry.cleared;
  if (first) (saved[entry.routeId] ??= []).push(entry.id);
  if (won && !modes.dossiers.includes(entry.dossierId)) modes.dossiers.push(entry.dossierId);
  return { modes: retainConvoy(modes, saved), receipt: {
    bonus: first ? entry.reward : 0, secondary: false, dossierId: won ? entry.dossierId : null,
    unlockId: first ? entry.unlockId ?? null : null, continuing: false
  } };
}
