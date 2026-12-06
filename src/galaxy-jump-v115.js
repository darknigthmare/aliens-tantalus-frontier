/** Project transit pacing, not canon travel times or distances. Selection is free;
 * the charging sequence can be cancelled, and fuel is charged only on arrival.
 * V188 spec 015: the fuel now follows the distance on the star chart (`star-chart-v188.js`).
 */
import { validateShipPortDepartureV87, migrateShipPortStateV87 } from './ship-port-state-v87.js';
// V188 spec 015: the fuel of a jump depends on the distance; `jumpFuelCostV188` is the one cost function.
import { jumpFuelCostV188, closedZoneForWorldV188, isLaneStopoverV188, isWorldOffChartV188 } from './star-chart-v188.js';

export const JUMP_CHARGE_MS_V116 = 8000;
const pending = state => state?.phase === 'charging';
const finite = value => Number.isFinite(Number(value)) ? Number(value) : 0;

export function sanitizeJumpStateV116(candidate, worlds = []) {
  if (!candidate || candidate.schema !== 116 || !['charging', 'blocked', 'arrived', 'cancelled'].includes(candidate.phase)) return null;
  const known = id => typeof id === 'string' && worlds.some(world => world.id === id);
  if (!known(candidate.originWorldId) || !known(candidate.destinationId) || candidate.originWorldId === candidate.destinationId) return null;
  if (!Number.isSafeInteger(candidate.startedAt) || candidate.startedAt < 0 || !Number.isSafeInteger(candidate.readyAt)
    || candidate.readyAt !== candidate.startedAt + JUMP_CHARGE_MS_V116) return null;
  return { schema: 116, phase: candidate.phase, originWorldId: candidate.originWorldId, destinationId: candidate.destinationId,
    startedAt: candidate.startedAt, readyAt: candidate.readyAt,
    ...(typeof candidate.reason === 'string' ? { reason: candidate.reason.slice(0, 500) } : {}),
    ...(Number.isSafeInteger(candidate.completedAt) && candidate.completedAt >= candidate.readyAt ? { completedAt: candidate.completedAt } : {}),
    ...(candidate.phase === 'arrived' ? { fuel: Math.max(0, finite(candidate.fuel)) } : {}) };
}

export function isJumpChargingV116(save) { return pending(save.galaxy?.jumpV116); }
// worldId is also a mission theatre. A deployed squad must not silently move
// the ship: only hyperspace settlement changes its separate orbital location.
export function getShipWorldIdV116(save) { return save.galaxy?.shipWorldIdV116 ?? save.worldId; }

export function getJumpReadinessV115(save, destination, worlds, { settling = false } = {}) {
  // V188 spec 015: every refusal also carries a stable code (`codes`, same order as `reasons`), so the map can
  // explain it and say what to do in the player's language (`voyage-v188.js`).
  const reasons = [], codes = [];
  const refuse = (code, text) => { codes.push(code); reasons.push(text); };
  // Resolve the registered destination: caller metadata cannot forge a cheaper route.
  const canonical = worlds.find(world => world.id === destination?.id);
  const orbit = getShipWorldIdV116(save);
  if (!canonical) refuse('unknown-destination', 'Destination inconnue');
  if (!worlds.some(world => world.id === orbit)) refuse('unknown-orbit', 'Position orbitale inconnue');
  // A sector beacon is a stop-over of the jump lanes: the Tantalus may orbit it even when no operation route is open there.
  const stopover = Boolean(canonical) && isLaneStopoverV188(canonical.id) && !isWorldOffChartV188(save, canonical.id);
  if (!save.galaxy?.unlockedWorldIds?.includes(destination?.id) && !stopover) refuse('locked', 'Route verrouillée');
  const zone = canonical ? closedZoneForWorldV188(save, canonical.id) : null;
  if (zone) refuse('zone-closed', zone.kind === 'quarantine' ? 'Zone en quarantaine' : 'Zone interdite');
  if (save.strategy?.currentOperation || save.scene === 'mission') refuse('operation', 'Opération en cours');
  if (save.hub?.activeCrisis && save.hub.activeCrisis.resolved !== true) refuse('crisis', 'Crise à bord');
  if (save.hub?.infestationChain && save.hub.infestationChain.resolved !== true) refuse('infestation', 'Infestation à bord non résolue');
  if (save.bioforgeV80?.recovery?.purgeRequired === true
    || save.bioforgeV80?.activeSession && save.bioforgeV80.activeSession.phase !== 'return') refuse('bioforge', 'Confinement Bioforge actif : retour et purge requis');
  if (finite(save.hub?.systems?.hull) < 30) refuse('hull', 'Coque sous le seuil de sécurité');
  if (finite(save.hub?.systems?.power) < 35) refuse('power', 'Énergie insuffisante');
  if (save.hub?.systems?.oxygen !== undefined && finite(save.hub.systems.oxygen) < 35) refuse('oxygen', 'Support-vie sous le seuil de sécurité');
  if (save.shipPortV1?.phase && !['undocked', 'departed'].includes(save.shipPortV1.phase)) refuse('port-docked', 'Relais civil encore arrimé');
  const port = migrateShipPortStateV87(save.shipPortV1);
  if (port.schema !== 1 || port.quarantined.length) refuse('port-check', 'État du relais civil à vérifier');
  if (!validateShipPortDepartureV87(save).ok) refuse('manifest', 'Manifeste à bord incomplet : transferts à terminer');
  if (save.onboardingV84 && save.onboardingV84.phase !== 'complete') refuse('onboarding', 'Accueil à bord incomplet');
  if (save.openingV88 && !['ready', 'complete'].includes(save.openingV88.phase)) refuse('opening', 'Prise de poste incomplète');
  if (save.portMeridienV90 && save.openingV88?.phase === 'ready' && save.portMeridienV90.phase !== 'complete') refuse('landing', 'Débarquement initial incomplet');
  if (!settling && isJumpChargingV116(save)) refuse('charging', 'Préparation hyperspatiale déjà en cours');
  // Distance decides the fuel (spec 015). The former danger rule only remains for a world the chart does not know.
  const fuel = (canonical && jumpFuelCostV188(save, orbit, canonical.id)) ?? 2 + Math.ceil(Math.max(0, finite(canonical?.danger)) / 3);
  if (finite(save.galaxy?.resources?.fuel) < fuel) refuse('fuel', 'Carburant insuffisant');
  if (destination?.id === orbit) refuse('in-orbit', 'Déjà en orbite');
  return { ready: reasons.length === 0, reasons, codes, fuel };
}

export function prepareJumpV116(save, destination, worlds, now = Date.now()) {
  const readiness = getJumpReadinessV115(save, destination, worlds);
  if (!readiness.ready) throw new Error(readiness.reasons.join(' · '));
  if (!Number.isSafeInteger(now) || now < 0 || now > Number.MAX_SAFE_INTEGER - JUMP_CHARGE_MS_V116) throw new Error('Horloge de navigation invalide');
  const orbit = getShipWorldIdV116(save);
  save.galaxy.shipWorldIdV116 = orbit;
  save.galaxy.jumpV116 = { schema: 116, phase: 'charging', originWorldId: orbit,
    destinationId: destination.id, startedAt: now, readyAt: now + JUMP_CHARGE_MS_V116 };
  return { result: 'Préparation hyperspatiale lancée · départ dans 8 secondes · annulation possible.', fuel: readiness.fuel };
}

export function getJumpProgressV116(save, worlds, now = Date.now()) {
  const state = sanitizeJumpStateV116(save.galaxy?.jumpV116, worlds);
  if (!state) return null;
  // RM-6 (owner decision 2026-12-05): a countdown stored by a clock ahead of this one (another device, a dev fixture
  // at a fixed date, a clock set back) never reads longer than the charge itself (« T−5587790279 s »).
  const remainingMs = Math.min(JUMP_CHARGE_MS_V116, Math.max(0, state.readyAt - finite(now)));
  return { ...state, remainingMs, progress: Math.max(0, Math.min(1, 1 - remainingMs / JUMP_CHARGE_MS_V116)) };
}

/** RM-6: whether the stored charge started after `now` (clock moved backwards relative to the save). */
export function jumpClockAheadV188(save, worlds, now = Date.now()) {
  const state = sanitizeJumpStateV116(save.galaxy?.jumpV116, worlds);
  return Boolean(state && state.phase === 'charging' && state.readyAt - finite(now) > JUMP_CHARGE_MS_V116);
}
/** RM-6: restart a charge stored ahead of the current clock at `now`, keeping its route; no fuel moves (fuel is
 * charged only on arrival). Returns whether the save changed. */
export function rebaseJumpClockV188(save, worlds, now = Date.now()) {
  if (!jumpClockAheadV188(save, worlds, now) || !Number.isSafeInteger(now) || now < 0) return false;
  save.galaxy.jumpV116 = { ...save.galaxy.jumpV116, startedAt: now, readyAt: now + JUMP_CHARGE_MS_V116 };
  return true;
}

export function cancelJumpV116(save, worlds) {
  const state = sanitizeJumpStateV116(save.galaxy?.jumpV116, worlds);
  if (!state || !['charging', 'blocked'].includes(state.phase)) throw new Error('Aucun transit à annuler');
  save.galaxy.jumpV116 = { ...state, phase: 'cancelled' };
  return { result: 'Transit annulé · carburant conservé · position orbitale inchangée.' };
}

/** Settlement is called only after the persisted countdown. Recheck all gates
 * before any debit; repeat callbacks or a reload after arrival cannot spend twice.
 */
export function confirmJumpV115(save, destination, worlds, now = Date.now()) {
  const state = sanitizeJumpStateV116(save.galaxy?.jumpV116, worlds);
  if (!state || state.phase !== 'charging' || state.destinationId !== destination?.id) throw new Error('Aucune préparation active pour cette destination');
  if (!Number.isSafeInteger(now) || now < state.readyAt) throw new Error('Préparation hyperspatiale en cours');
  const readiness = getJumpReadinessV115(save, destination, worlds, { settling: true });
  if (state.originWorldId !== getShipWorldIdV116(save)) readiness.reasons.push('Position orbitale modifiée pendant la préparation');
  if (readiness.reasons.length) {
    save.galaxy.jumpV116 = { ...state, phase: 'blocked', reason: readiness.reasons.join(' · ') };
    return { result: `Transit suspendu : ${save.galaxy.jumpV116.reason}. Aucun carburant débité.`, status: 'blocked', fuel: 0 };
  }
  save.galaxy.resources.fuel -= readiness.fuel;
  save.worldId = destination.id;
  save.galaxy.shipWorldIdV116 = destination.id;
  save.galaxy.jumpV116 = { ...state, phase: 'arrived', completedAt: now, fuel: readiness.fuel };
  const canonical = worlds.find(world => world.id === destination.id);
  return { result: `Transit hyperspatial terminé : orbite de ${canonical.name}.`, status: 'arrived', fuel: readiness.fuel };
}
