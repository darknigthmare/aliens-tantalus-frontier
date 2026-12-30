import { getXenoTrialsBodyBoundsV105, getXenoTrialsGeometryV105, XENO_TRIALS_ARENA_V105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsVisualEnvelopeV119 } from './xeno-trials-scale-v110.js';
import { hasXenoTrialsFlightV251, getXenoTrialsFlightLimitsV251 } from './xeno-trials-flight-v251.js';
import { isXenoTrialsParryingV208, getXenoTrialsParryReceiptV208 } from './xeno-trials-defense-v208.js';

// Original MIRE training architecture. These adjacent simulation sectors are
// not a claim that two franchise locations share a canonical physical doorway.
export const XENO_TRIALS_STAGE_LINKS_V239 = Object.freeze({ version: 239,
  canonExact: false, evidence: 'original-mire-training-sectors',
  stageIds: Object.freeze(['containment-deck', 'tantalus-cargo']),
  halfWidth: 300, height: 390, consentTicks: 180, transitTicks: 36, cooldownTicks: 180,
  portals: Object.freeze({
    'containment-deck': Object.freeze({ x: 1400, targetStageId: 'tantalus-cargo', arrivalX: -400, label: 'SOUTE / BAIE 02' }),
    'tantalus-cargo': Object.freeze({ x: -400, targetStageId: 'containment-deck', arrivalX: 1400, label: 'CONFINEMENT / BAIE 01' }),
  }) });
const RULES = XENO_TRIALS_STAGE_LINKS_V239;
const sides = ['player', 'opponent'];
const blockedActions = ['jump', 'guard', 'light', 'heavy', 'special', 'super', 'crouch', 'evade', 'antiAir',
  'parry', 'signature2', 'signature3', 'tag', 'assist'];

export function canXenoTrialsStageLinksConfigV239(config) {
  return config?.exhibitionV232?.stageLinksV239 === true && config.exhibitionV232.mode === 'duel'
    && config.exhibitionV232.controls === 'local' && !config.exhibitionV232.assists
    && !config.exhibitionV232.clashV233 && RULES.stageIds.includes(config.stageId)
    && !config.activityV119 && !config.hordeV180 && !config.operationV188 && !config.coopV234;
}
export function initializeXenoTrialsStageLinksV239(match) {
  if (!canXenoTrialsStageLinksConfigV239(match?.config)) return false;
  match.stageLinksV239 = { version: 239, currentStageId: match.config.stageId,
    approvals: { player: null, opponent: null }, held: { player: false, opponent: false },
    rearm: { player: false, opponent: false }, cooldownUntilTick: 0, transit: null, passes: 0 };
  return true;
}
export const getXenoTrialsCurrentStageV239 = match => match?.stageLinksV239?.currentStageId || match?.config?.stageId;
export function getXenoTrialsStageLinkSilhouetteV239(fighter) {
  if (getXenoTrialsArtV96(fighter.id, fighter.variant)?.visualRevision === 251) {
    const shape = getXenoTrialsVisualEnvelopeV119(fighter);
    return { ...shape, width: shape.right - shape.left };
  }
  const shape = getXenoTrialsGeometryV105(fighter.id, fighter.variant);
  const front = shape.front, rear = shape.visibleWidth - front, facing = fighter.facing < 0 ? -1 : 1;
  return { left: fighter.x - (facing > 0 ? rear : front), right: fighter.x + (facing > 0 ? front : rear),
    bottom: fighter.y, top: fighter.y + shape.visibleHeight, width: shape.visibleWidth };
}
function reason(match, inputs = null) {
  const state = match?.stageLinksV239;
  if (!state) return 'unavailable';
  if (match.paused || match.phase !== 'active') return 'phase';
  if (match.opponentInputSourceV163 !== 'direct') return 'local';
  if (state.transit) return 'transit';
  if (state.cooldownUntilTick > match.tick) return 'cooldown';
  if (match.grappleV153 || match.clashV233?.active || match.tagV232) return 'action';
  if (match.projectiles?.length || match.acidPoolsV152?.length || match.acidDropsV152?.length) return 'effects';
  const portal = RULES.portals[state.currentStageId];
  if (!portal || match.fighters?.length !== 2) return 'unavailable';
  for (const fighter of match.fighters) {
    const flight = hasXenoTrialsFlightV251(fighter) ? getXenoTrialsFlightLimitsV251(fighter, XENO_TRIALS_ARENA_V105) : null;
    const atRest = flight ? fighter.y >= flight.minimumAltitude && fighter.y <= flight.cruiseAltitude : fighter.y === 0;
    if (fighter.hp <= 0 || fighter.stun > 0 || !atRest || fighter.vy !== 0) return 'ground';
    if (fighter.attack || fighter.guard || fighter.movesetV207?.evade || fighter.movementV210
      || fighter.groundRecoveryV211 || isXenoTrialsParryingV208(match, fighter)
      || fighter.parryV208?.readyTick > match.tick || getXenoTrialsParryReceiptV208(match, fighter)) return 'action';
    if (inputs && blockedActions.some(action => inputs[fighter.side]?.[action] === true)) return 'action';
    const body = getXenoTrialsBodyBoundsV105(fighter);
    const silhouette = getXenoTrialsStageLinkSilhouetteV239(fighter);
    if (body.top > RULES.height || body.width > RULES.halfWidth * 2
      || silhouette.top > RULES.height || silhouette.width > RULES.halfWidth * 2) return 'dimensions';
    if (Math.min(body.left, silhouette.left) < portal.x - RULES.halfWidth
      || Math.max(body.right, silhouette.right) > portal.x + RULES.halfWidth) return 'proximity';
    const arrivalX = fighter.x + portal.arrivalX - portal.x;
    if (flight && (arrivalX < flight.minimumX || arrivalX > flight.maximumX)) return 'proximity';
  }
  return null;
}
export function gateXenoTrialsStageLinksV239(match) {
  const state = match?.stageLinksV239;
  if (!state) return false;
  for (const side of sides) { state.approvals[side] = null; state.rearm[side] = true; }
  return true;
}
export function releaseXenoTrialsStageLinkControlsV239(match, side, controls = {}) {
  const state = match?.stageLinksV239;
  if (!state || !sides.includes(side)) return false;
  if (controls.interact !== true) { state.held[side] = false; state.rearm[side] = false; }
  return true;
}
export function resetXenoTrialsStageLinksV239(match) {
  if (!match?.stageLinksV239) return false;
  const passes = match.stageLinksV239.passes;
  initializeXenoTrialsStageLinksV239(match);
  match.stageLinksV239.passes = passes;
  return true;
}
function gateFighters(match, inputs, native) {
  for (const fighter of match.fighters) native.gateFighter(fighter, inputs[fighter.side] || {});
}
/** Called exactly once per accepted native tick, before ordinary combat. A
 * true result means the finite passage owns this tick. No browser clock enters
 * simulation. Translation is reversible and preserves the two physical bodies,
 * their spacing, order, HP, stamina, gauge and already earned statistics. */
export function stepXenoTrialsStageLinksV239(match, inputs, native) {
  const state = match?.stageLinksV239;
  if (!state) return false;
  if (state.transit) {
    gateFighters(match, inputs, native);
    gateXenoTrialsStageLinksV239(match);
    for (const side of sides) state.held[side] = inputs[side]?.interact === true;
    state.transit.elapsedTicks++;
    if (state.transit.elapsedTicks >= RULES.transitTicks) {
      const transit = state.transit;
      for (const fighter of match.fighters) fighter.x += transit.deltaX;
      state.currentStageId = transit.targetStageId; state.passes++;
      state.cooldownUntilTick = match.tick + RULES.cooldownTicks;
      state.transit = null;
      native.event('stage-link-arrive-v239', { fromStageId: transit.fromStageId, stageId: state.currentStageId,
        deltaX: transit.deltaX, passes: state.passes });
    }
    return true;
  }
  const readyReason = reason(match, inputs);
  if (readyReason) state.approvals = { player: null, opponent: null };
  for (const side of sides) {
    const pressed = inputs[side]?.interact === true;
    if (!pressed) state.rearm[side] = false;
    const fresh = pressed && !state.held[side] && !state.rearm[side];
    state.held[side] = pressed;
    if (match.phase !== 'active' || match.paused) state.rearm[side] = pressed;
    if (fresh && !readyReason) state.approvals[side] = match.tick;
    if (state.approvals[side] !== null && match.tick - state.approvals[side] > RULES.consentTicks)
      state.approvals[side] = null;
  }
  if (readyReason || !sides.every(side => state.approvals[side] !== null)) return false;
  const portal = RULES.portals[state.currentStageId];
  state.transit = { fromStageId: state.currentStageId, targetStageId: portal.targetStageId,
    deltaX: portal.arrivalX - portal.x, elapsedTicks: 0, startedTick: match.tick };
  gateFighters(match, inputs, native);
  gateXenoTrialsStageLinksV239(match);
  native.event('stage-link-start-v239', { fromStageId: state.currentStageId,
    stageId: portal.targetStageId, deltaX: state.transit.deltaX });
  return true;
}
export function getXenoTrialsStageLinksViewV239(match) {
  const state = match?.stageLinksV239;
  if (!state) return null;
  const portal = RULES.portals[state.currentStageId], why = reason(match);
  return { version: 239, currentStageId: state.currentStageId, passes: state.passes,
    silhouettes: match.fighters.map(fighter => ({ side: fighter.side, id: fighter.id,
      ...getXenoTrialsStageLinkSilhouetteV239(fighter) })),
    portal: { ...portal, halfWidth: RULES.halfWidth, height: RULES.height,
      bounds: { left: portal.x - RULES.halfWidth, right: portal.x + RULES.halfWidth, bottom: 0, top: RULES.height } },
    ready: why === null, reason: why,
    approvals: Object.fromEntries(sides.map(side => [side, state.approvals[side] !== null])),
    cooldownTicks: Math.max(0, state.cooldownUntilTick - match.tick),
    transit: state.transit ? { ...state.transit, totalTicks: RULES.transitTicks,
      progress: state.transit.elapsedTicks / RULES.transitTicks } : null };
}
