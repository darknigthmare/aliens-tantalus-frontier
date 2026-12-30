import { XENO_TRIALS_GRAPPLE_V153, hasXenoTrialsGrappleV153, isXenoTrialsGrappleTargetV153, canXenoTrialsGrappleV153, isXenoTrialsGrappledV153, startXenoTrialsGrappleV153, stepXenoTrialsGrappleV153, releaseXenoTrialsGrappleV153, clearXenoTrialsGrappleV153,
  readXenoTrialsGroundReleaseCommandV218 } from './xeno-trials-grapple-v153.js';
import { getXenoTrialsGroundGrabV212, XENO_TRIALS_GROUND_GRAB_KIND_V212 } from './xeno-trials-grapple-v212.js';
import { beginXenoTrialsGroundBreakV213 } from './xeno-trials-grapple-v213.js';
import { depositXenoTrialsAcidV152, stepXenoTrialsAcidV152, clearXenoTrialsAcidV152 } from './xeno-trials-acid-pools-v152.js';
import { getXenoTrialsCasteV151, collectXenoTrialsDeathBurstsV151 } from './xeno-trials-castes-v151.js';
import { getXenoTrialsSuperV148, getXenoTrialsSuperMeterV148, getXenoTrialsSuperReadinessV148, awardXenoTrialsContactMeterV148 } from './xeno-trials-supers-v148.js';
import { hasLegacyXenoTrialsSuperMeterV209 } from './xeno-trials-super-kits-v209.js';
import { getXenoTrialsActiveStrikeV210 } from './xeno-trials-super-kits-v210.js';
import { getXenoTrialsRiposteV208, getXenoTrialsRiposteReadinessV208, isXenoTrialsRiposteTargetV208,
  XENO_TRIALS_RIPOSTE_KIND_V208 } from './xeno-trials-ripostes-v208.js';
import { getXenoTrialsAttackV147, getXenoTrialsAttackStyleV147, getXenoTrialsSignatureV147,
  createXenoTrialsSignatureProjectilesV147, xenoTrialsSegmentContactV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsFighterV96, XENO_TRIALS_FACTIONS_V96, XENO_TRIALS_STAGES_V96 } from './xeno-trials-data-v96.js';
import { synthConeHitsV110 } from './synth-combat-v110.js';
import { XENO_TRIALS_ARENA_V105, getXenoTrialsBodyBoundsV105, getXenoTrialsBodyGapV105,
  resolveXenoTrialsBodiesV105 } from './xeno-trials-geometry-v105.js';
import { createXenoTrialsBrainV119, stepXenoTrialsBrainV119 } from './xeno-trials-ai-v119.js';
import { chooseXenoTrialsHardTacticsV250 as chooseXenoTrialsHardTacticsV209 } from './xeno-trials-ai-v250.js';
import { normalizeXenoTrialsRulesV119 } from './xeno-trials-modes-v119.js';
import { hasXenoTrialsFlightV251, initializeXenoTrialsFlightV251, stepXenoTrialsFlightV251,
  confineXenoTrialsFlightV251, getXenoTrialsFlightLimitsV251, validXenoTrialsFlightSnapshotV252 } from './xeno-trials-flight-v251.js';
import { XENO_TRIALS_AIR_DIVE_V252, getXenoTrialsAirCombatV252, stepXenoTrialsAirAttackV252 } from './xeno-trials-air-combat-v252.js';
import { chooseXenoReferenceTacticsV253, validXenoRoyalIntentV253, getXenoSerpentVaultV253 } from './xeno-trials-reference-tactics-v253.js';
import { XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V231 } from './xeno-trials-character-routes-v231.js';
import { XENO_TRIALS_HORDE_LIMITS_V180 as HORDE_LIMITS, getXenoTrialsHordeProtocolV180,
  createXenoTrialsHordeStateV180, advanceXenoTrialsHordeDirectorV180 } from './xeno-trials-horde-v180.js';
import { getXenoTrialsHordeSlotV186, getXenoTrialsHordeBossViewV186 } from './xeno-trials-horde-bosses-v186.js';
import { getXenoTrialsHordeGateV213 } from './xeno-trials-horde-minigames-v213.js';
import { getXenoTrialsOperationV188, createXenoTrialsOperationStateV188,
  stepXenoTrialsOperationV188, getXenoTrialsOperationReceiptV188 } from './xeno-trials-operations-v188.js';
import { createXenoTrialsStageHazardsV188, stepXenoTrialsStageHazardsV188 } from './xeno-trials-stage-hazards-v188.js';
import { createXenoTrialsHordeCheckpointV186 } from './xeno-trials-horde-checkpoint-v186.js';
import { XENO_TRIALS_ATTACKS_V96, XENO_TRIALS_SPECIAL_COOLDOWN_V96 } from './xeno-trials-combat-contract-v186.js';
import { XENO_TRIALS_MOVE_CONTROLS_V207, XENO_TRIALS_EVADE_V207, readXenoTrialsMovesetV207, gateXenoTrialsMovesetV207,
  releaseXenoTrialsMovesetV207, clearXenoTrialsMovePoseV207, getXenoTrialsHurtBoundsV207, getXenoTrialsStrikeBandV207,
  validXenoTrialsMovesetV207, hasXenoTrialsGroundTraversalV208, XENO_TRIALS_LOW_RETREAT_V213, XENO_TRIALS_GUARD_RETREAT_V213,
  canXenoTrialsGuardRetreatV213, getXenoTrialsEvadeSpecV213 } from './xeno-trials-moveset-v207.js';
import { clearXenoTrialsParryV208, gateXenoTrialsParryV208, isXenoTrialsParryingV208, releaseXenoTrialsParryV208,
  resolveXenoTrialsParryV208, stepXenoTrialsParryV208, validXenoTrialsParryStateV208, consumeXenoTrialsParryOpeningV208 } from './xeno-trials-defense-v208.js';
import { getXenoTrialsAlternateSignatureV208 } from './xeno-trials-signature-kit-v208.js';
import { XENO_TRIALS_GRAVITY_V210, bufferXenoTrialsLandingV210, clearXenoTrialsMovementV210, hasXenoTrialsGroundTurnV210,
  hasXenoTrialsDefensiveTravelV213, stepXenoTrialsGroundTurnV210, takeXenoTrialsLandingV210, validXenoTrialsMovementV210 } from './xeno-trials-movement-v210.js';
import { XENO_TRIALS_AIR_HIT_V211, XENO_TRIALS_GET_UP_V211, canStartXenoTrialsGroundRecoveryV212,
  clearXenoTrialsGroundRecoveryV211, getXenoTrialsAirHitV211, startXenoTrialsGroundRecoveryV211,
  stepXenoTrialsGroundRecoveryV211, validXenoTrialsAirAttackV211, validXenoTrialsGroundRecoveryV211 } from './xeno-trials-defense-v211.js';
import { normalizeXenoTrialsExhibitionV232, initializeXenoTrialsTagV232, stepXenoTrialsTagV232,
  afterXenoTrialsTagV232, notifyXenoTrialsTagImpactV232, getXenoTrialsTagVerdictV232, resetXenoTrialsTagV232,
  gateXenoTrialsTagV232, releaseXenoTrialsTagControlsV232 } from './xeno-trials-tag-v232.js';
import { initializeXenoTrialsAssistsV232, stepXenoTrialsAssistsV232, collectXenoTrialsAssistImpactsV232,
  afterXenoTrialsAssistsV232, cancelXenoTrialsAssistsV232, getXenoTrialsAssistActorsV232,
  gateXenoTrialsAssistsV232, releaseXenoTrialsAssistControlsV232, resetXenoTrialsAssistsV232,
  askXenoTrialsAssistV232 } from './xeno-trials-assists-v232.js';
import { normalizeXenoTrialsAssistProfilesV233 } from './xeno-trials-assist-profiles-v233.js';
import { initializeXenoTrialsClashV233, resetXenoTrialsClashV233, maybeBeginXenoTrialsClashV233,
  stepXenoTrialsClashV233, gateXenoTrialsClashV233 } from './xeno-trials-clash-v233.js';
import { initializeXenoTrialsCoopV234, stepXenoTrialsCoopV234,
  gateXenoTrialsCoopV234 } from './xeno-trials-coop-v234.js';
import { normalizeXenoTrialsCoopV235 } from './xeno-trials-coop-v235.js';
import { initializeXenoTrialsDuoV236, stepXenoTrialsDuoV236, observeXenoTrialsDuoLaunchV236,
  afterXenoTrialsDuoV236, gateXenoTrialsDuoV236, releaseXenoTrialsDuoControlsV236,
  resetXenoTrialsDuoV236 } from './xeno-trials-duo-v236.js';
import { XENO_TRIALS_STAGE_LINKS_V239, initializeXenoTrialsStageLinksV239, stepXenoTrialsStageLinksV239,
  gateXenoTrialsStageLinksV239, releaseXenoTrialsStageLinkControlsV239,
  resetXenoTrialsStageLinksV239 } from './xeno-trials-stage-links-v239.js';
export { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';

export const XENO_TRIALS_STEP_V96 = 1 / 120;
// Margins reserve the full native silhouettes (including tails) in either facing.
export const XENO_TRIALS_ARENA_V96 = XENO_TRIALS_ARENA_V105;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const finite = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const ACTIONS = ['left', 'right', 'jump', 'guard', 'light', 'heavy', 'special', 'super'];
const emptyInput = () => Object.fromEntries(ACTIONS.map(key => [key, false]));
const baseInput = (value, operation = false) => Object.fromEntries((operation ? [...ACTIONS, 'interact'] : ACTIONS).map(key => [key, value?.[key] === true]));
function input(value, operation = false, exhibition = false) {
  const normalized = baseInput(value, operation);
  for (const name of XENO_TRIALS_MOVE_CONTROLS_V207) if (value?.[name] === true) normalized[name] = true;
  if (value?.parry === true) normalized.parry = true;
  if (exhibition) for (const action of ['tag', 'assist']) if (value?.[action] === true) normalized[action] = true;
  return normalized;
}
// Preserve both physically held and already masked inputs across scene gates.
const releaseGate = fighter => Object.fromEntries(ACTIONS.map(key => [key,
  fighter.rearmControls?.[key] === true || fighter.previousInput?.[key] === true]));
function rng(match) {
  let value = match.rng | 0; value ^= value << 13; value ^= value >>> 17; value ^= value << 5;
  match.rng = value >>> 0; return match.rng / 4294967296;
}
function makeFighter(side, id, variant) {
  const definition = getXenoTrialsFighterV96(id);
  const fighter = { side, id, variant: definition.variants.includes(variant) ? variant : definition.variants[0] || null,
    x: side === 'player' ? 310 : 690, y: 0, vy: 0, facing: side === 'player' ? 1 : -1,
    hp: definition.hp, stamina: definition.stamina, guard: false, stun: 0, attack: null, specialCooldown: 0,
    ...(getXenoTrialsSuperV148(definition) ? { superMeterV148: 0 } : {}),
    hitFlash: 0, previousInput: emptyInput(), rearmControls: emptyInput(), stats: { hits: 0, damage: 0, blocks: 0, specials: 0 } };
  initializeXenoTrialsFlightV251(fighter, XENO_TRIALS_ARENA_V96);
  return fighter;
}

/** Pure local match state. No clock, DOM, randomness source or save side effects. */
export function createXenoTrialsMatchV96(config = {}) {
  const coop = normalizeXenoTrialsCoopV235(config);
  const exhibition = normalizeXenoTrialsExhibitionV232(config);
  if (exhibition) {
    const profiles = normalizeXenoTrialsAssistProfilesV233(config.exhibitionV232);
    if (profiles) exhibition.assistProfilesV233 = profiles;
    const clash = config.exhibitionV232.clashV233;
    if (clash && typeof clash === 'object' && ['timing', 'auto'].includes(clash.mode))
      exhibition.clashV233 = { mode: clash.mode, ...(clash.airHeavyV237 === true ? { airHeavyV237: true } : {}) };
    if (exhibition.mode === 'tag' && exhibition.assists && exhibition.controls === 'local'
      && config.exhibitionV232.duoV236 === true) exhibition.duoV236 = true;
    if (config.exhibitionV232.stageLinksV239 === true && exhibition.mode === 'duel'
      && exhibition.controls === 'local' && config.exhibitionV232.assists !== true
      && !config.exhibitionV232.clashV233 && !config.coopV234
      && !config.activityV119 && !config.hordeV180 && !config.operationV188
      && XENO_TRIALS_STAGE_LINKS_V239.stageIds.includes(config.stageId)) exhibition.stageLinksV239 = true;
  }
  const operation = getXenoTrialsOperationV188(config.activityV119?.branch === 'operations' ? config.activityV119.id : config.operationV188?.id);
  const hordeProtocol = getXenoTrialsHordeProtocolV180(coop?.protocolId || operation?.hordeProtocolId || (config.activityV119?.branch === 'horde'
    ? config.activityV119.id : config.hordeV180?.protocolId));
  const playerId = exhibition?.playerTeam[0].id || getXenoTrialsFighterV96(config.playerId)?.id || 'warrior';
  const opponentId = exhibition?.opponentTeam[0].id || hordeProtocol?.opponentIds[0] || getXenoTrialsFighterV96(config.opponentId)?.id || 'arachnoid';
  const playerVariant = exhibition ? exhibition.playerTeam[0].variant : config.playerVariant;
  const opponentVariant = exhibition ? exhibition.opponentTeam[0].variant : config.opponentVariant;
  const seed = (Math.trunc(finite(config.seed, 1969)) >>> 0) || 1969;
  const rulesV119 = normalizeXenoTrialsRulesV119(hordeProtocol ? hordeProtocol.rules : config.rulesV119);
  const playerVariants = getXenoTrialsFighterV96(playerId).variants, opponentVariants = getXenoTrialsFighterV96(opponentId).variants;
  const normalized = { playerId, opponentId,
    playerVariant: playerVariants.includes(playerVariant) ? playerVariant : playerVariants[0] || null,
    opponentVariant: opponentVariants.includes(opponentVariant) ? opponentVariant : opponentVariants[0] || null,
    factionId: XENO_TRIALS_FACTIONS_V96.find(entry => entry.id === config.factionId)?.id || 'hive',
    stageId: XENO_TRIALS_STAGES_V96.find(entry => entry.id === config.stageId)?.id || 'containment-deck',
    difficulty: ['easy', 'normal', 'hard'].includes(config.difficulty) ? config.difficulty : 'normal',
    roundsToWin: hordeProtocol ? 1 : clamp(Math.trunc(finite(config.roundsToWin, 2)), 1, 3), roundSeconds: operation?.roundSeconds || hordeProtocol?.roundSeconds || rulesV119.timeLimitSeconds || clamp(finite(config.roundSeconds, 99), 15, 180), seed,
    rulesV119,
    ...(exhibition ? { exhibitionV232: exhibition } : {}),
    ...(coop ? { coopV234: coop } : {}),
    ...(hordeProtocol ? { hordeV180: { protocolId: hordeProtocol.id } } : {}),
    ...(operation ? { operationV188: { id: operation.id } } : {}),
    ...(config.activityV119 && ['campaign', 'contracts', 'challenges', 'on-demand', 'horde', 'operations', XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V231].includes(config.activityV119.branch)
      && typeof config.activityV119.id === 'string' ? { activityV119: { branch: config.activityV119.branch,
        id: config.activityV119.id.slice(0, 64), ...(config.activityV119.branch === 'on-demand' ? { rules: rulesV119 } : {}) } } : {}),
    introSeconds: clamp(finite(config.introSeconds, .8), 0, 5),
    holdRoundTransition: config.holdRoundTransition === true,
    matchId: typeof config.matchId === 'string' && /^[a-zA-Z0-9_-]{1,96}$/.test(config.matchId) ? config.matchId : `trial-${seed}` };
  const match = { version: 96, config: normalized, rng: seed, accumulator: 0, tick: 0, round: 1,
    opponentInputSourceV163: 'cpu',
    phase: normalized.introSeconds > 0 ? 'intro' : 'active', phaseTime: normalized.introSeconds, paused: false, timeRemaining: normalized.roundSeconds,
    wins: { player: 0, opponent: 0 }, roundWinner: null, roundReason: null, result: null,
    fighters: [makeFighter('player', playerId, playerVariant), makeFighter('opponent', opponentId, opponentVariant)],
    projectiles: [], events: [], serial: 0, ai: createXenoTrialsBrainV119() };
  if (rulesV119.initialHp === 1) match.fighters.forEach(fighter => { fighter.hp = 1; });
  if (hordeProtocol) {
    match.config.stageId = operation?.stageId || hordeProtocol.stageId;
    match.config.difficulty = operation?.difficulty || hordeProtocol.difficulty;
    match.config.factionId = operation?.factionId || hordeProtocol.factionId;
    match.hordeV180 = createXenoTrialsHordeStateV180(hordeProtocol.id);
    match.fighters = [match.fighters[0]]; match.fighters[0].x = operation?.startX ?? 500;
    if (operation) {
      match.operationV188 = createXenoTrialsOperationStateV188(operation.id, match.config);
      match.stageHazardsV188 = createXenoTrialsStageHazardsV188(match.config.stageId, match.config.seed, match.tick, operation.id);
    }
    if (coop) initializeXenoTrialsCoopV234(match, coopNativeV234(match));
    else advanceXenoTrialsHordeDirectorV180(match, (id, wave, serial, slot) => makeHordeFighterV180(match, id, wave, serial, slot));
  } else resolveXenoTrialsBodiesV105(match.fighters[0], match.fighters[1], 1);
  if (exhibition?.mode === 'tag') {
    initializeXenoTrialsTagV232(match, exhibitionNativeV232(match));
    initializeXenoTrialsAssistsV232(match);
  }
  initializeXenoTrialsClashV233(match);
  initializeXenoTrialsDuoV236(match);
  initializeXenoTrialsStageLinksV239(match);
  return match;
}
function event(match, type, extra = {}) {
  match.events.push({ id: ++match.serial, tick: match.tick, type, ...extra });
  if (match.events.length > 32) match.events.shift();
}
function exhibitionNativeV232(match, dt = XENO_TRIALS_STEP_V96) {
  return { dt, arena: XENO_TRIALS_ARENA_V96, makeFighter,
    applyImpact: impact => applyImpact(match, impact),
    fighterStep: (fighter, target, controls, interval = dt) => fighterStep(match, fighter, target, controls, interval),
    collectAttack: (fighter, target, impacts) => collectExhibitionAttackV232(match, fighter, target, impacts),
    pendingAssistProjectiles: instanceId => match.projectiles.some(projectile => projectile.ownerAssistInstanceV233 === instanceId && projectile.life > 0),
    retireAssist(instanceId) {
      // The V233 assist owns only its own finite deployment effects. Cancelling
      // it cannot retire an active teammate's shot or a previous deployment.
      match.projectiles = match.projectiles.filter(projectile => projectile.ownerAssistInstanceV233 !== instanceId);
      for (const key of ['acidDropsV152', 'acidPoolsV152']) if (match[key])
        match[key] = match[key].filter(effect => effect.ownerAssistInstanceV233 !== instanceId);
    },
    event: (type, details) => event(match, type, details),
    clearGrapple: () => clearXenoTrialsGrappleV153(match),
    clearFighter(fighter) {
      clearXenoTrialsMovePoseV207(fighter); clearXenoTrialsMovementV210(fighter);
      clearXenoTrialsGroundRecoveryV211(fighter); clearXenoTrialsParryV208(fighter, true);
    },
    gateFighter(fighter, controls = {}) {
      fighter.rearmControls = baseInput(controls);
      gateXenoTrialsMovesetV207(fighter, controls); gateXenoTrialsParryV208(fighter, controls);
    } };
}
function collectExhibitionAttackV232(match, fighter, target, impacts) {
  const start = match.projectiles.length;
  collectAttack(match, fighter, target, impacts);
  for (const projectile of match.projectiles.slice(start)) {
    projectile.ownerMemberV232 = fighter.instanceIdV232;
    if (fighter.assistV232?.profileV233) {
      projectile.ownerAssistInstanceV233 = fighter.assistV232.instanceId;
      projectile.assistOwnerInstanceV233 = fighter.assistV232.ownerInstanceId;
    }
  }
}
function exhibitionMembersV232(match) {
  return Object.values(match.tagV232.teams).flatMap(team => team.members);
}
function depositExhibitionAcidV232(match, projectile, owner, x, y) {
  const serial = match.serial;
  depositXenoTrialsAcidV152(match, projectile, getXenoTrialsFighterV96(owner.id), x, y, XENO_TRIALS_ARENA_V96);
  if (projectile.ownerMemberV232) for (const key of ['acidDropsV152', 'acidPoolsV152'])
    for (const effect of match[key] || []) if (effect.id > serial) {
      effect.ownerMemberV232 = projectile.ownerMemberV232;
      if (projectile.ownerAssistInstanceV233) {
        effect.ownerAssistInstanceV233 = projectile.ownerAssistInstanceV233;
        effect.assistOwnerInstanceV233 = projectile.assistOwnerInstanceV233;
      }
    }
}
function stepExhibitionAcidV232(match, dt) {
  // Advance falling/settling residue once. Contact cadence belongs to each
  // member, so a replacement cannot inherit or erase another member's exposure.
  const residueOwners = new Map([...(match.acidDropsV152 || []), ...(match.acidPoolsV152 || [])]
    .map(effect => [effect.id, effect.ownerMemberV232]));
  const assistOwners = new Map([...(match.acidDropsV152 || []), ...(match.acidPoolsV152 || [])]
    .filter(effect => effect.ownerAssistInstanceV233).map(effect => [effect.id, {
      ownerAssistInstanceV233: effect.ownerAssistInstanceV233, assistOwnerInstanceV233: effect.assistOwnerInstanceV233 }]));
  const advanced = { ...match, fighters: [] };
  stepXenoTrialsAcidV152(advanced, dt, getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V96, () => {}, () => {});
  match.serial = advanced.serial;
  for (const key of ['acidDropsV152', 'acidPoolsV152']) if (advanced[key]) {
    match[key] = advanced[key];
    for (const effect of match[key]) if (residueOwners.get(effect.id)) effect.ownerMemberV232 = residueOwners.get(effect.id);
    for (const effect of match[key]) if (assistOwners.has(effect.id)) Object.assign(effect, assistOwners.get(effect.id));
  }
  const cadence = match.tagV232.acidNextHitByMember ||= {};
  for (const target of [...match.fighters, ...getXenoTrialsAssistActorsV232(match)]) {
    const other = match.fighters.find(fighter => fighter.side !== target.side);
    const view = { ...match, fighters: [target, { ...other, hp: 0 }], acidDropsV152: [],
      acidNextHitV152: { [target.side]: cadence[target.instanceIdV232] || 0 } };
    stepXenoTrialsAcidV152(view, dt, getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V96, impact => {
      const pool = match.acidPoolsV152?.find(value => value.id === impact.poolIdV152);
      impact.from = exhibitionMembersV232(match).find(member => member.instanceIdV232 === pool?.ownerMemberV232) || other;
      applyImpact(match, impact);
    }, (type, details) => event(match, type, { ...details, targetInstanceV232: target.instanceIdV232 }));
    cadence[target.instanceIdV232] = view.acidNextHitV152?.[target.side] || 0;
  }
}
function finishRound(match, reason) {
  gateXenoTrialsClashV233(match, undefined, exhibitionNativeV232(match));
  clearXenoTrialsGrappleV153(match);
  const [a, b] = match.fighters;
  const hpLimit = match.config.rulesV119?.initialHp;
  const teamVerdictV232 = getXenoTrialsTagVerdictV232(match);
  const ratioA = teamVerdictV232 ? teamVerdictV232.ratios.player : a.hp / (hpLimit || getXenoTrialsFighterV96(a.id).hp);
  const ratioB = teamVerdictV232 ? teamVerdictV232.ratios.opponent : b.hp / (hpLimit || getXenoTrialsFighterV96(b.id).hp);
  const winner = reason === 'time' && match.config.rulesV119?.goal === 'survive' && a.hp > 0 ? 'player'
    : Math.abs(ratioA - ratioB) < .00001 ? 'draw' : ratioA > ratioB ? 'player' : 'opponent';
  match.roundWinner = winner; match.roundReason = reason;
  if (winner !== 'draw') match.wins[winner]++;
  event(match, 'round-end', { winner, reason, round: match.round });
  for (const fighter of match.fighters) {
    fighter.attack = null; fighter.guard = false; clearXenoTrialsMovePoseV207(fighter);
    clearXenoTrialsMovementV210(fighter);
    clearXenoTrialsGroundRecoveryV211(fighter);
    fighter.rearmControls = releaseGate(fighter);
    gateXenoTrialsMovesetV207(fighter);
    clearXenoTrialsParryV208(fighter, true);
    gateXenoTrialsParryV208(fighter);
  }
  match.projectiles = []; clearXenoTrialsAcidV152(match);
  if (match.tagV232) {
    for (const team of Object.values(match.tagV232.teams)) team.transition = null;
    gateXenoTrialsDuoV236(match, undefined, exhibitionNativeV232(match), 'round-end');
    gateXenoTrialsTagV232(match); cancelXenoTrialsAssistsV232(match, 'round-end', exhibitionNativeV232(match));
  }
  const terminal = match.wins.player >= match.config.roundsToWin || match.wins.opponent >= match.config.roundsToWin || match.round >= match.config.roundsToWin * 2 + 1;
  if (!terminal) { match.phase = 'round-over'; match.phaseTime = 1.8; return; }
  const finalWinner = match.wins.player === match.wins.opponent ? 'draw' : match.wins.player > match.wins.opponent ? 'player' : 'opponent';
  match.phase = 'match-over'; match.phaseTime = 0;
  match.result = { version: 96, completed: true, matchId: match.config.matchId, seed: match.config.seed, winner: finalWinner,
    reason, rounds: match.round, wins: { ...match.wins }, playerId: a.id, opponentId: b.id,
    playerVariant: a.variant, opponentVariant: b.variant, factionId: match.config.factionId,
    stageId: match.config.stageId, difficulty: match.config.difficulty,
    rulesV119: { ...match.config.rulesV119 }, ...(match.config.activityV119 ? { activityV119: { ...match.config.activityV119 } } : {}),
    playerStats: { ...(teamVerdictV232?.stats.player || a.stats) }, opponentStats: { ...(teamVerdictV232?.stats.opponent || b.stats) }, durationTicks: match.tick,
    ...(match.config.exhibitionV232 ? { exhibitionV232: JSON.parse(JSON.stringify(match.config.exhibitionV232)) } : {}) };
  event(match, 'match-end', { winner: finalWinner });
}
export function nextXenoTrialsRoundV96(match) {
  if (!match || match.hordeV180 || match.paused || match.phase !== 'round-over') return false;
  clearXenoTrialsAcidV152(match); clearXenoTrialsGrappleV153(match);
  const stats = match.fighters.map(f => f.stats), meters = match.fighters.map(getXenoTrialsSuperMeterV148);
  const rearm = match.fighters.map(f => baseInput(f.rearmControls));
  const movesetRearm = match.fighters.map(f => f.movesetV207?.rearm);
  const parryRearm = match.fighters.map(f => f.parryV208?.rearm);
  const exhibitionFightersV232 = match.config.exhibitionV232 ? match.fighters : null;
  match.fighters = [makeFighter('player', match.config.playerId, match.config.playerVariant), makeFighter('opponent', match.config.opponentId, match.config.opponentVariant)];
  match.fighters.forEach((f, i) => {
    f.stats = stats[i]; f.rearmControls = rearm[i];
    if (movesetRearm[i]) f.movesetV207 = { held: movesetRearm[i], rearm: movesetRearm[i], low: false, evade: null };
    if (parryRearm[i]) gateXenoTrialsParryV208(f, { parry: true });
    if (getXenoTrialsSuperV148(getXenoTrialsFighterV96(f.id))) f.superMeterV148 = meters[i];
  });
  if (exhibitionFightersV232) {
    exhibitionFightersV232.splice(0, exhibitionFightersV232.length, ...match.fighters);
    match.fighters = exhibitionFightersV232;
  }
  if (match.config.rulesV119?.initialHp === 1) match.fighters.forEach(f => { f.hp = 1; });
  resolveXenoTrialsBodiesV105(match.fighters[0], match.fighters[1], 1);
  match.round++; match.phase = match.config.introSeconds > 0 ? 'intro' : 'active'; match.phaseTime = match.config.introSeconds; match.timeRemaining = match.config.roundSeconds;
  match.roundWinner = null; match.roundReason = null; match.projectiles = []; match.synthEffectsV110 = []; match.ai = createXenoTrialsBrainV119();
  if (match.tagV232) {
    resetXenoTrialsAssistsV232(match, exhibitionNativeV232(match));
    resetXenoTrialsTagV232(match, exhibitionNativeV232(match));
    initializeXenoTrialsAssistsV232(match);
  }
  if (match.clashV233) resetXenoTrialsClashV233(match);
  resetXenoTrialsDuoV236(match);
  resetXenoTrialsStageLinksV239(match);
  event(match, 'round-start', { round: match.round }); return true;
}
export function setXenoTrialsPausedV96(match, paused) {
  if (!match || match.phase === 'match-over') return false;
  if (paused === true) gateXenoTrialsStageLinksV239(match);
  if (match.coopV234) {
    if (paused === true) gateXenoTrialsCoopV234(match, coopNativeV234(match));
    match.paused = paused === true; match.accumulator = 0;
    return true;
  }
  if (paused === true && match.tagV232) {
    gateXenoTrialsDuoV236(match, undefined, exhibitionNativeV232(match), 'pause');
    gateXenoTrialsTagV232(match); gateXenoTrialsAssistsV232(match);
    cancelXenoTrialsAssistsV232(match, 'pause', exhibitionNativeV232(match));
  }
  if (paused === true) for (const fighter of match.fighters) {
    // Physical releases belong to caller-controlled actors. The native CPU
    // cannot release a keyboard: its continuous guard must survive a pause.
    if (fighter.side === 'player' || match.opponentInputSourceV163 === 'direct') {
      fighter.rearmControls = releaseGate(fighter);
      gateXenoTrialsMovesetV207(fighter);
      gateXenoTrialsParryV208(fighter);
    }
  }
  // Missing markers are legacy native-CPU matches. Also remove a gate written
  // by an older pause without changing the CPU's real input/decision state.
  if (match.opponentInputSourceV163 !== 'direct') {
    for (const cpu of match.fighters.filter(fighter => fighter.side === 'opponent')) cpu.rearmControls = emptyInput();
  }
  match.paused = paused === true; match.accumulator = 0;
  if (match.paused) gateXenoTrialsClashV233(match, undefined, exhibitionNativeV232(match));
  return true;
}
/** Account for source releases during a blocked presentation without advancing
 * the simulation. Only edge/rearm flags are changed, never pose/HP/resources. */
export function releaseXenoTrialsControlsV150(match, side, controls = {}) {
  if (!match || match.phase === 'match-over' || !['player', 'opponent'].includes(side)) return false;
  const fighter = match.coopV234 ? match.fighters.find(f => f.controlSideV234 === side) : match.fighters.find(f => f.side === side);
  if (!fighter) return false;
  releaseXenoTrialsStageLinkControlsV239(match, side, controls);
  if (match.tagV232) {
    releaseXenoTrialsTagControlsV232(match, side, controls);
    releaseXenoTrialsAssistControlsV232(match, side, controls);
    releaseXenoTrialsDuoControlsV236(match, side, controls);
  }
  for (const action of ACTIONS) if (controls[action] !== true) {
    fighter.rearmControls[action] = false;
    fighter.previousInput[action] = false;
  }
  releaseXenoTrialsMovesetV207(fighter, controls);
  releaseXenoTrialsParryV208(fighter, controls);
  return true;
}
function aiInput(pair, dt, match = pair, canEngage = true) {
  const before = pair.ai?.decisions;
  const prior = pair.ai?.observation;
  const controls = stepXenoTrialsBrainV119(pair, dt, XENO_TRIALS_ATTACKS_V96, () => rng(match));
  const tactics = canEngage ? chooseXenoTrialsHardTacticsV209(match, pair.fighters[1], pair.fighters[0], pair.ai,
    XENO_TRIALS_ATTACKS_V96, controls, dt, pair.ai.decisions !== before, prior) : controls;
  const result = tactics === controls ? controls : input(tactics);
  const [target, cpu] = pair.fighters;
  if (hasXenoTrialsFlightV251(cpu)) {
    const body = getXenoTrialsBodyBoundsV105(cpu), other = getXenoTrialsBodyBoundsV105(target);
    const limits = getXenoTrialsFlightLimitsV251(cpu, XENO_TRIALS_ARENA_V96);
    const desired = clamp(cpu.y + (other.bottom + other.top - body.bottom - body.top) / 2,
      limits.minimumAltitude, limits.maximumAltitude);
    result.jump = !cpu.attack && cpu.stun <= 0 && cpu.y < desired - 3;
    result.guard = !cpu.attack && cpu.stun <= 0 && cpu.y > desired + 3;
    if (other.bottom > body.top || body.bottom > other.top) {
      for (const action of ['light', 'heavy', 'special', 'super']) result[action] = false;
    }
    const air = getXenoTrialsAirCombatV252(getXenoTrialsFighterV96(cpu.id));
    const rules = match.config.rulesV119;
    const gap = getXenoTrialsBodyGapV105(cpu, target, target.x >= cpu.x ? 1 : -1);
    const canDive = air && pair.ai.decisions !== before && !rules?.noSpecial && match.config.roundSeconds - match.timeRemaining >= (rules?.specialLockSeconds || 0)
      && !cpu.attack && cpu.stun <= 0 && cpu.specialCooldown <= 0 && cpu.stamina >= air.spec.cost
      && gap >= 12 && gap <= air.launchGap && Math.abs(other.bottom - body.bottom) < 150;
    result.special = Boolean(canDive && !cpu.previousInput.special);
    if (result.special) {
      for (const action of ['left','right','jump','guard','light','heavy','super']) result[action] = false;
    }
  }
  const choice = chooseXenoReferenceTacticsV253(match,cpu,target,result,pair.ai.decisions !== before,canEngage);
  return choice === result ? result : input(choice);
}
function reactToLowStrikeV207(match, fighter, target, controls) {
  const attack = target.attack;
  if (match.config.difficulty === 'easy' || !controls.guard || !attack || attack.age < .08
    || (fighter.x - target.x) * attack.facing < 0) return controls;
  const definition = getXenoTrialsFighterV96(target.id);
  const baseSpec = getXenoTrialsAttackV147(definition, attack.kind, XENO_TRIALS_ATTACKS_V96[attack.kind]);
  const spec = getXenoTrialsActiveStrikeV210(baseSpec, attack.age);
  if (spec?.contactBandV207 !== 'low' || attack.age >= spec.startup + spec.active) return controls;
  return getXenoTrialsBodyGapV105(target, fighter, attack.facing) <= spec.reach * definition.reach
    ? { ...controls, crouch: true } : controls;
}
function launchRiposteV208(match, fighter, definition) {
  const state = getXenoTrialsRiposteReadinessV208(match, fighter, definition);
  if (!state.ready) return;
  const move = getXenoTrialsRiposteV208(definition), { attacker, receipt } = state;
  fighter.guard = false;
  clearXenoTrialsMovePoseV207(fighter);
  fighter.facing = attacker.x >= fighter.x ? 1 : -1;
  fighter.attack = { kind: XENO_TRIALS_RIPOSTE_KIND_V208, age: 0, hit: false, emitted: false,
    facing: fighter.facing, id: ++match.serial, riposteV208: { target: attacker.assistV232?.instanceId ?? attacker.instanceIdV180 ?? attacker.side,
      parryId: receipt.id, tick: receipt.tick, attackId: receipt.attackIdV208 } };
  fighter.superMeterV148 = 0;
  fighter.stamina -= move.spec.cost;
  fighter.specialCooldown = move.spec.cooldown;
  fighter.stats.supersV148 = (fighter.stats.supersV148 || 0) + 1;
  consumeXenoTrialsParryOpeningV208(fighter);
  event(match, 'attack', { side: fighter.side, kind: XENO_TRIALS_RIPOSTE_KIND_V208, riposteIdV208: move.id,
    ...(match.hordeV180 ? { attackerInstanceV180: fighter.instanceIdV180 ?? fighter.side } : {}) });
}
function launchGroundGrabV212(match, fighter, definition) {
  const grab = getXenoTrialsGroundGrabV212(definition);
  if (!grab || fighter.specialCooldown > 0 || fighter.stamina < grab.spec.cost) return;
  fighter.attack = { kind: XENO_TRIALS_GROUND_GRAB_KIND_V212, age: 0, hit: false, emitted: false,
    facing: fighter.facing, id: ++match.serial };
  fighter.guard = false;
  fighter.stamina -= grab.spec.cost;
  fighter.specialCooldown = grab.spec.cooldown;
  fighter.stats.specials++;
  clearXenoTrialsMovePoseV207(fighter);
  clearXenoTrialsMovementV210(fighter);
  event(match, 'attack', { side: fighter.side, kind: XENO_TRIALS_GROUND_GRAB_KIND_V212, grabIdV212: grab.id });
}
function fighterStep(match, fighter, enemy, controls, dt, vault = null) {
  const definition = getXenoTrialsFighterV96(fighter.id);
  const flying = hasXenoTrialsFlightV251(fighter);
  if (hasLegacyXenoTrialsSuperMeterV209(fighter, definition)) fighter.superMeterV148 = 0;
  const moves = readXenoTrialsMovesetV207(fighter, controls);
  let moveset = fighter.movesetV207;
  const heldParry = controls.parry === true;
  controls = { ...controls };
  for (const name of XENO_TRIALS_MOVE_CONTROLS_V207) delete controls[name];
  delete controls.parry;
  const rules = match.config.rulesV119;
  const specialLocked = rules?.noSpecial || match.config.roundSeconds - match.timeRemaining < (rules?.specialLockSeconds || 0);
  for (const action of ACTIONS) {
    // Observe the physical release before masking a restricted action. Holding
    // special through its timer must not trigger it when the restriction ends.
    if (!controls[action]) fighter.rearmControls[action] = false;
    if (['special', 'super'].includes(action) && specialLocked && controls[action]) fighter.rearmControls[action] = true;
    if (fighter.rearmControls[action]) controls[action] = false;
  }
  fighter.stun = Math.max(0, fighter.stun - dt);
  if (stepXenoTrialsGroundRecoveryV211(match, fighter, controls.guard && !fighter.previousInput.guard))
    event(match, 'get-up-v211', { side: fighter.side, breakIdV211: fighter.groundRecoveryV211.breakId,
      ...(match.hordeV180 ? { targetInstanceV180: fighter.instanceIdV180 || 'player' } : {}) });
  if (fighter.stun === 0) fighter.guardBrokenV147 = false; fighter.hitFlash = Math.max(0, fighter.hitFlash - dt);
  fighter.specialCooldown = Math.max(0, fighter.specialCooldown - dt);
  const wasAirborne = fighter.y > 0;
  if (flying) {
    stepXenoTrialsFlightV251(fighter, controls, dt, XENO_TRIALS_ARENA_V96,
      fighter.stun <= 0 && !fighter.attack && !isXenoTrialsGrappledV153(match, fighter));
  } else if (wasAirborne || fighter.vy > 0) {
    fighter.vy -= XENO_TRIALS_GRAVITY_V210 * dt; fighter.y = Math.max(0, fighter.y + fighter.vy * dt);
    if (fighter.y === 0) fighter.vy = 0;
  }
  if (isXenoTrialsGrappledV153(match, fighter)) {
    const releaseHoldId = readXenoTrialsGroundReleaseCommandV218(match, fighter, controls);
    if (match.grappleV153.grabIdV212) beginXenoTrialsGroundBreakV213(match, fighter, controls,
      (type, details) => event(match, type, details));
    clearXenoTrialsMovePoseV207(fighter);
    clearXenoTrialsMovementV210(fighter);
    clearXenoTrialsGroundRecoveryV211(fighter);
    clearXenoTrialsParryV208(fighter);
    stepXenoTrialsParryV208(match, fighter, heldParry, false);
    fighter.guard = false; fighter.attack = null; fighter.previousInput = controls;
    return releaseHoldId;
  }
  const onGround = !flying && fighter.y === 0 && fighter.stun <= 0;
  if (moveset) {
    if (!onGround) clearXenoTrialsMovePoseV207(fighter);
    else if (moveset.evade) moveset.low = moveset.evade.variantV213 === XENO_TRIALS_LOW_RETREAT_V213.id;
    else moveset.low = fighter.attack ? fighter.attack.kind === 'low' : moves.low;
  }
  const canFace = !fighter.attack && !fighter.guard && !moveset?.evade && fighter.stun <= 0 && !isXenoTrialsParryingV208(match, fighter);
  const desiredFacing = enemy.x >= fighter.x ? 1 : -1;
  let turning = false;
  if (hasXenoTrialsGroundTurnV210(definition) && onGround) {
    if (canFace && !controls.guard && !heldParry && !moves.evade) {
      const turn = stepXenoTrialsGroundTurnV210(match, fighter, desiredFacing);
      turning = turn.turning;
      if (turn.completed) event(match, 'turn-v210', { side: fighter.side, direction: fighter.facing, startedTickV210: turn.completed.tick,
        ...(match.hordeV180 ? { targetInstanceV180: fighter.instanceIdV180 || 'player' } : {}) });
    } else clearXenoTrialsMovementV210(fighter, 'ground-turn');
  } else if (canFace) fighter.facing = desiredFacing;
  const axis = Number(controls.right) - Number(controls.left);
  if (moves.evade && fighter.y > 0) bufferXenoTrialsLandingV210(match, fighter, definition, axis || -fighter.facing, dt);
  const landed = takeXenoTrialsLandingV210(match, fighter, wasAirborne && fighter.y === 0);
  const parrying = stepXenoTrialsParryV208(match, fighter, heldParry, onGround && !fighter.attack && !moveset?.evade && !turning);
  fighter.guard = controls.guard && onGround && !fighter.attack && !moveset?.evade && fighter.stamina > 1;
  if (fighter.guard && !moveset?.low && !parrying && !turning && !specialLocked && !match.hordeV180 && !controls.super
    && controls.heavy && !fighter.previousInput.heavy) launchGroundGrabV212(match, fighter, definition);
  if (fighter.guard) {
    const before = fighter.x;
    if (!moves.evade && canXenoTrialsGuardRetreatV213(fighter, definition, controls))
      fighter.x = clamp(fighter.x + axis * definition.speed * XENO_TRIALS_GUARD_RETREAT_V213.speedRatio * dt,
        XENO_TRIALS_ARENA_V96.left, XENO_TRIALS_ARENA_V96.right);
    const movingDrain = fighter.x !== before ? XENO_TRIALS_GUARD_RETREAT_V213.additionalDrain : 0;
    fighter.stamina = Math.max(0, fighter.stamina - dt * (5 + movingDrain));
  }
  else if (!fighter.attack && !moveset?.evade && !parrying && fighter.stun <= 0) fighter.stamina = Math.min(definition.stamina, fighter.stamina + dt * 24);
  if (!parrying && fighter.guard && controls.super && !fighter.previousInput.super) launchRiposteV208(match, fighter, definition);
  if (fighter.stun <= 0 && !fighter.attack && !fighter.guard && !parrying && !turning) {
    const jumpPressed = controls.jump && !fighter.previousInput.jump;
    const groundTraversal = hasXenoTrialsGroundTraversalV208(definition);
    const crossing = jumpPressed && groundTraversal && !moves.evade;
    const lowRetreat = moves.evade && moveset?.low && (axis === 0 || axis === -fighter.facing) && hasXenoTrialsDefensiveTravelV213(definition);
    const requestedEvade = lowRetreat ? XENO_TRIALS_LOW_RETREAT_V213 : XENO_TRIALS_EVADE_V207;
    if ((moves.evade || crossing || landed) && onGround && (lowRetreat || !moveset?.low) && !moveset?.evade
      && fighter.stamina >= requestedEvade.cost) {
      moveset ??= fighter.movesetV207 = { held: 0, rearm: 0, low: false, evade: null };
      fighter.stamina -= requestedEvade.cost;
      const fromLanding = !moves.evade && landed;
      moveset.evade = { direction: fromLanding ? landed.direction : axis || (crossing ? fighter.facing : -fighter.facing),
        ticks: 0, origin: fighter.x, ...(lowRetreat ? { variantV213: requestedEvade.id } : {}) };
      event(match, 'evade-v207', { side: fighter.side, direction: moveset.evade.direction,
        ...(lowRetreat ? { variantV213: requestedEvade.id } : {}),
        ...(fromLanding ? { sourceV210: 'landing', startedTickV210: landed.tick } : {}),
        ...((fromLanding || lowRetreat) && match.hordeV180 ? { targetInstanceV180: fighter.instanceIdV180 || 'player' } : {}) });
    }
    const evade = moveset?.evade;
    let advance = false;
    if (evade) {
      const evadeSpec = getXenoTrialsEvadeSpecV213(evade), short = evadeSpec === XENO_TRIALS_LOW_RETREAT_V213;
      advance = !short && evade.ticks < evadeSpec.travelTicks && evade.direction === fighter.facing
        && (fighter.x - evade.origin) * evade.direction >= evadeSpec.advanceMinimum;
      if (evade.ticks < evadeSpec.travelTicks) {
        const speed = short ? clamp(definition.speed * 1.38, 170, 400) : clamp(definition.speed * 2.15, 300, 510);
        fighter.x += evade.direction * speed * dt;
      }
      evade.ticks++;
      if (evade.ticks >= evadeSpec.travelTicks + evadeSpec.recoveryTicks) {
        moveset.evade = null;
        if (short) moveset.low = moves.low;
      }
    } else {
      fighter.x += axis * (vault && fighter.y > 0 ? vault.speed : definition.speed) * (moveset?.low ? .55 : 1) * dt;
      if (!flying && jumpPressed && !groundTraversal && fighter.y === 0 && !moveset?.low) {
        fighter.vy = vault?.jump ?? definition.jump;
        fighter.y = .001;
      }
    }
    const freshLight = controls.light && !fighter.previousInput.light;
    const airHit = freshLight && fighter.y > 0 && fighter.vy < 0 && getXenoTrialsAirHitV211(definition);
    const signatures = specialLocked ? [] : [
      ...(moves.signature2 ? ['signature-2'] : []), ...(moves.signature3 ? ['signature-3'] : [])
    ];
    const actions = evade ? (advance && freshLight ? ['advance'] : []) : ['super', ...signatures, 'special', 'heavy',
      ...(moves.antiAir ? ['anti-air'] : []), ...(airHit ? [XENO_TRIALS_AIR_HIT_V211] : moveset?.low && freshLight ? ['low'] : ['light'])];
    for (const requestedAction of actions) {
      // A reserve executes the explicit attack named by its existing support contract.
      const action = flying && !fighter.assistV232 && requestedAction === 'special' ? XENO_TRIALS_AIR_DIVE_V252 : requestedAction;
      const spec = getXenoTrialsAttackV147(definition, action, XENO_TRIALS_ATTACKS_V96[action]);
      const signature = getXenoTrialsAlternateSignatureV208(definition, action);
      const requested = signature || ['advance', 'anti-air', 'low', XENO_TRIALS_AIR_HIT_V211].includes(action)
        || controls[requestedAction] && !fighter.previousInput[requestedAction];
      if (!spec || !requested || spec.groundedOnly && fighter.y > 0 || fighter.stamina < spec.cost
        || (signature || ['special', 'super', XENO_TRIALS_AIR_DIVE_V252].includes(action)) && fighter.specialCooldown > 0
        || action === 'super' && !getXenoTrialsSuperReadinessV148(match, fighter, definition).ready) continue;
      fighter.attack = { kind: action, age: 0, hit: false, emitted: false, facing: fighter.facing, id: ++match.serial };
      clearXenoTrialsMovementV210(fighter);
      if (action === XENO_TRIALS_AIR_HIT_V211) fighter.attack.takeoffV211 = { height: fighter.y, velocity: fighter.vy };
      if (moveset) { moveset.low = action === 'low'; moveset.evade = null; }
      fighter.stamina -= spec.cost;
      if (action === 'super') {
        fighter.superMeterV148 = 0; fighter.specialCooldown = spec.cooldown;
        fighter.stats.supersV148 = (fighter.stats.supersV148 || 0) + 1;
        if (getXenoTrialsAttackStyleV147(definition, action) !== 'physical')
          fighter.attack.targetBodyV148 = { ...getXenoTrialsBodyBoundsV105(enemy) };
      }
      if (action === 'special' || action === XENO_TRIALS_AIR_DIVE_V252 || signature) { fighter.specialCooldown = spec.cooldown || XENO_TRIALS_SPECIAL_COOLDOWN_V96; fighter.stats.specials++; }
      event(match, 'attack', { side: fighter.side, kind: action,
        ...(match.hordeV180 ? { attackerInstanceV180: fighter.instanceIdV180 || 'player' } : {}),
        ...(signature ? { signatureIdV208: signature.id } : {}),
        ...(action === 'super' ? { superIdV148: getXenoTrialsSuperV148(definition).id } : {}),
        ...(action === 'special' && getXenoTrialsSignatureV147(definition) ? { signatureIdV147: getXenoTrialsSignatureV147(definition).id } : {}) }); break;
    }
  }
  if (fighter.attack) {
    const attack = fighter.attack, spec = getXenoTrialsAttackV147(definition, attack.kind, XENO_TRIALS_ATTACKS_V96[attack.kind]);
    const style = getXenoTrialsAttackStyleV147(definition, attack.kind);
    attack.age += dt;
    if (attack.kind === XENO_TRIALS_AIR_DIVE_V252) stepXenoTrialsAirAttackV252(fighter, definition, dt);
    const endOfContact = spec.startup + spec.active;
    if (spec.approachV208 && attack.age >= spec.startup && attack.age < endOfContact) {
      if (spec.liftV208 && !attack.launchedV147) { attack.launchedV147 = true; fighter.vy = spec.liftV208; fighter.y = .001; }
      fighter.x += attack.facing * spec.approachV208 * dt;
    }
    if (spec.retreatV208 && attack.age >= endOfContact && attack.age < endOfContact + .22)
      fighter.x -= attack.facing * spec.retreatV208 * dt;
    if (attack.kind === 'advance' && attack.age < spec.startup + spec.active)
      fighter.x += attack.facing * definition.speed * 1.05 * dt;
    if (attack.kind === XENO_TRIALS_RIPOSTE_KIND_V208 && spec.activeAdvanceV208
      && attack.age >= spec.startup && attack.age < spec.startup + spec.active)
      fighter.x += attack.facing * spec.activeAdvanceV208 * dt;
    if (['special', 'super'].includes(attack.kind) && ['ram', 'pounce'].includes(style) && attack.age >= spec.startup && attack.age < spec.startup + spec.active)
      fighter.x += attack.facing * 420 * dt;
    if ((spec.detonationV210 || ['special', 'super'].includes(attack.kind) && style === 'detonation')
      && attack.age >= spec.startup && attack.age < spec.startup + spec.chargeDuration)
      fighter.x += attack.facing * (spec.chargeSpeed || 410) * dt;
    if (['special', 'super'].includes(attack.kind) && style === 'leap' && attack.age >= spec.startup && attack.age < spec.startup + spec.active) {
      if (!attack.launchedV147) { attack.launchedV147 = true; fighter.vy = spec.leapImpulse; fighter.y = .001; }
      fighter.x += attack.facing * spec.leapSpeed * dt;
    }
    if (attack.age >= spec.startup + spec.active + spec.recovery) fighter.attack = null;
  }
  fighter.x = clamp(fighter.x, XENO_TRIALS_ARENA_V96.left, XENO_TRIALS_ARENA_V96.right);
  if (flying) confineXenoTrialsFlightV251(fighter, XENO_TRIALS_ARENA_V96);
  fighter.previousInput = controls;
}
function collectAttack(match, fighter, enemy, impacts) {
  const attack = fighter.attack;
  if (!attack) return;
  if (attack.kind === XENO_TRIALS_RIPOSTE_KIND_V208 && !isXenoTrialsRiposteTargetV208(attack, enemy)) return;
  const definition = getXenoTrialsFighterV96(fighter.id), style = getXenoTrialsAttackStyleV147(definition, attack.kind);
  const baseSpec = getXenoTrialsAttackV147(definition, attack.kind, XENO_TRIALS_ATTACKS_V96[attack.kind]);
  const spec = getXenoTrialsActiveStrikeV210(baseSpec, attack.age);
  if (!enemy && !spec.detonationV210 && !spec.projectileStyleV211) return;
  const hordeTarget = match.hordeV180 && enemy ? enemy.instanceIdV180 || enemy.side : null;
  if (attack.age < spec.startup || attack.age >= spec.startup + spec.active
    || (match.hordeV180 ? attack.hitTargetsV180?.includes(hordeTarget) : attack.hit)) return;
  if (match.hordeV180 && spec.hordeTargetsV209 && (attack.hitTargetsV180?.length || 0) >= spec.hordeTargetsV209) return;
  if (spec.projectileStyleV211) {
    if (attack.emitted) return;
    const signature = getXenoTrialsAlternateSignatureV208(definition, attack.kind);
    const projectiles = createXenoTrialsSignatureProjectilesV147(signature, fighter, getXenoTrialsBodyBoundsV105(fighter),
      enemy ? getXenoTrialsBodyBoundsV105(enemy) : null, attack);
    for (const projectile of projectiles) match.projectiles.push({ ...projectile, id: ++match.serial, power: definition.power });
    attack.emitted = true;
    return;
  }
  if (['special', 'super'].includes(attack.kind) && ['ground-wave', 'acid-cluster', 'aimed-acid'].includes(style)) {
    const count = spec.volleyCount || 1, interval = spec.volleyInterval || 1;
    const due = Math.min(count, 1 + Math.floor((attack.age - spec.startup + 1e-9) / interval));
    while ((attack.volleysV148 || 0) < due) {
      const volley = attack.volleysV148 || 0;
      const group = attack.kind === 'super' ? ++match.serial : attack.id;
      const projectiles = createXenoTrialsSignatureProjectilesV147({ ...getXenoTrialsSignatureV147(definition), spec }, fighter,
        getXenoTrialsBodyBoundsV105(fighter), attack.targetBodyV148 || getXenoTrialsBodyBoundsV105(enemy), { ...attack, id: group });
      for (const projectile of projectiles) match.projectiles.push({ ...projectile, id: ++match.serial, power: definition.power,
        ...(attack.kind === 'super' ? { superIdV148: getXenoTrialsSuperV148(definition).id, volleyV148: volley } : {}) });
      attack.volleysV148 = volley + 1; attack.emitted = true;
    }
    return;
  }
  if (['special', 'super'].includes(attack.kind) && style === 'flame') {
    const pulse = Math.floor((attack.age - spec.startup) / spec.interval);
    if (match.hordeV180) {
      if (attack.flamePulse !== pulse) { attack.flamePulse = pulse; attack.flameTargetsV180 = []; }
      if (attack.flameTargetsV180.includes(hordeTarget)) return;
      attack.flameTargetsV180.push(hordeTarget);
    } else {
      if (attack.flamePulse === pulse) return;
      attack.flamePulse = pulse;
    }
    const body = getXenoTrialsBodyBoundsV105(fighter), other = getXenoTrialsHurtBoundsV207(enemy);
    const face = attack.facing > 0 ? body.right : body.left;
    if (synthConeHitsV110(face, fighter.y + body.height * .55, attack.facing, spec.reach, other))
      impacts.push({ from: fighter, to: enemy, spec, power: definition.power, direction: attack.facing });
    return;
  }
  if (spec.detonationV210 || ['special', 'super'].includes(attack.kind) && style === 'detonation') {
    if (attack.age < spec.startup + spec.chargeDuration) return;
    attack.hit = true;
    if (hordeTarget) (attack.hitTargetsV180 ||= []).push(hordeTarget);
    const body = getXenoTrialsBodyBoundsV105(fighter);
    const x = spec.detonationV210 ? body.center : fighter.x, y = fighter.y + body.height * .5;
    if (enemy) {
      const other = getXenoTrialsHurtBoundsV207(enemy);
      const nearestX = clamp(x, other.left, other.right), nearestY = clamp(y, other.bottom, other.top);
      if (Math.hypot(nearestX - x, nearestY - y) <= spec.reach) {
        const targetX = spec.detonationV210 ? other.center : enemy.x;
        impacts.push({ from: fighter, to: enemy, spec, power: definition.power, direction: targetX >= x ? 1 : -1 });
      }
    }
    // The detonation consumes the attacker even on a miss. Its windup can be interrupted.
    fighter.hp = 0;
    if (!match.hordeV180 || !attack.detonationEmittedV180) {
      if (match.hordeV180) attack.detonationEmittedV180 = true;
      (match.synthEffectsV110 ||= []).push({ kind: 'detonation', x, y, radius: spec.reach, life: .4 });
      const signature = spec.detonationV210 ? getXenoTrialsAlternateSignatureV208(definition, attack.kind) : null;
      event(match, definition.family === 'synthetic' ? 'synth-detonation' : 'xeno-detonation', { side: fighter.side,
        ...(signature ? { kind: signature.kind, signatureIdV208: signature.id } : {}) });
    }
    return;
  }
  if (['special', 'super'].includes(attack.kind) && ['acid', 'pulse'].includes(style)) {
    if (!attack.emitted) {
      attack.emitted = true;
      const body = getXenoTrialsBodyBoundsV105(fighter);
      match.projectiles.push({ id: attack.id, owner: fighter.side, x: (attack.facing > 0 ? body.right : body.left) + attack.facing * 9,
        y: fighter.y + body.height * .55, direction: attack.facing, life: 1.25, spec, power: definition.power, style });
    }
    return;
  }
  if (attack.kind === XENO_TRIALS_GROUND_GRAB_KIND_V212) {
    if (!match.hordeV180 && canXenoTrialsGrappleV153(fighter, enemy, definition,
      getXenoTrialsFighterV96(enemy.id), getXenoTrialsBodyBoundsV105)) {
      attack.hit = true;
      impacts.push({ from: fighter, to: enemy, spec, power: definition.power, direction: attack.facing,
        meleeAttackIdV208: attack.id, grappleCandidateV153: attack.id });
    }
    return;
  }
  if (attack.kind === 'anti-air' && enemy.y <= 0 || spec.groundedTargetV208 && enemy.y > 0
    || attack.kind === XENO_TRIALS_AIR_HIT_V211 && fighter.y === 0) return;
  const body = getXenoTrialsBodyBoundsV105(fighter), other = getXenoTrialsHurtBoundsV207(enemy);
  const horizontal = getXenoTrialsBodyGapV105(fighter, enemy, attack.facing);
  const band = getXenoTrialsStrikeBandV207(body, spec);
  const verticalOverlap = band.bottom <= other.top && other.bottom <= band.top;
  if ((other.center - body.center) * attack.facing < 0 || horizontal > spec.reach * definition.reach || !verticalOverlap) return;
  // Only an admitted human restraint changes the leap contact distance.
  // Other anatomies retain V151's ordinary hit, never a fake grab at range.
  const wantsGrappleV153 = !match.hordeV180 && attack.kind === 'special' && hasXenoTrialsGrappleV153(definition)
    && isXenoTrialsGrappleTargetV153(getXenoTrialsFighterV96(enemy.id)) && enemy.y === 0 && enemy.vy === 0;
  if (wantsGrappleV153 && horizontal > XENO_TRIALS_GRAPPLE_V153.contactGap) return;
  const grappleCandidateV153 = wantsGrappleV153 && canXenoTrialsGrappleV153(fighter, enemy, definition, getXenoTrialsFighterV96(enemy.id), getXenoTrialsBodyBoundsV105);
  attack.hit = true; if (match.hordeV180) (attack.hitTargetsV180 ||= []).push(hordeTarget);
  impacts.push({ from: fighter, to: enemy, spec, power: definition.power, direction: attack.facing, meleeAttackIdV208: attack.id,
    ...(grappleCandidateV153 ? { grappleCandidateV153: attack.id } : {}) });
}
function applyImpact(match, impact) {
  if (match.coopV234 && impact.from.side === impact.to.side) return;
  // Assists expose the admitted reserve body, but a side-based grapple must
  // never bind its active teammate in place of that reserve.
  if (impact.to.assistV232 && impact.grappleCandidateV153) impact = { ...impact, grappleCandidateV153: undefined };
  let { from, to, spec, power, direction } = impact;
  if (match.hordeV180 && from.side === 'opponent') {
    if (to.side === 'opponent' || match.tick < (from.spawnTickV180 || 0) + HORDE_LIMITS.spawnGraceTicks
      || match.tick < (to.contactReadyTickV180 || 0)) return;
    power *= from.damageScaleV180 || .3;
    // A crowd contact cannot hold the player in an eight-body stun chain.
    spec = { ...spec, stun: Math.min(spec.stun || 0, .11), push: Math.min(spec.push || 0, 16) };
    to.contactReadyTickV180 = match.tick + HORDE_LIMITS.playerContactCooldownTicks;
  }
  if (to.hp <= 0) return; // Resolved overkill cannot count as another hit or earn meter.
  const parry = resolveXenoTrialsParryV208(match, impact);
  if (parry) {
    if (from.assistV232) {
      // Preserve the native opening; V239 resolves the exact exposed deployment.
      event(match, 'parry-v208', { ...parry, attackerInstanceV232: from.instanceIdV232,
        attackerAssistInstanceV232: from.assistV232.instanceId, targetInstanceV232: to.instanceIdV232 });
    } else event(match, 'parry-v208', parry);
    return;
  }
  const frontal = to.facing === -direction;
  const shield = to.id === 'synth-containment';
  const shieldBash = shield && to.attack?.kind === 'special';
  const guarding = !spec.unblockableV151 && (to.guard || shieldBash)
    && (spec.contactBandV207 !== 'low' || to.movesetV207?.low);
  const guardCost = spec.damage * .82 * (to.id === 'defender' ? .75 : shield ? .65 : 1);
  const guarded = guarding && frontal && to.stamina >= guardCost;
  const guardBreak = guarding && frontal && !guarded;
  const multiplier = guarded ? (to.id === 'defender' ? .03 : shield ? .04 : .08) : 1;
  const damage = Math.min(to.hp, Math.max(1, Math.round(spec.damage * power * multiplier)));
  to.hp = Math.max(0, to.hp - damage); to.hitFlash = .13;
  if (spec.continuousV153) from.stats.grappleTicksV153 = (from.stats.grappleTicksV153 || 0) + 1;
  else if (spec.continuousV152) from.stats.acidTicksV152 = (from.stats.acidTicksV152 || 0) + 1;
  else from.stats.hits++;
  from.stats.damage += damage;
  awardXenoTrialsContactMeterV148(from, to, damage, guarded, spec.superV148 === true);
  if (spec.continuousV152 || spec.continuousV153) { /* Exposure must not stun-lock an escape or cancel an accepted action. */ }
  else if (guarded) { to.stamina -= guardCost; to.stats.blocks++; }
  else {
    to.stun = guardBreak ? XENO_TRIALS_GET_UP_V211.stun : spec.stun; to.guardBrokenV147 = guardBreak; to.guard = false; to.attack = null;
    clearXenoTrialsMovePoseV207(to);
    clearXenoTrialsMovementV210(to);
    clearXenoTrialsGroundRecoveryV211(to);
    clearXenoTrialsParryV208(to);
    if (guardBreak) to.stamina = 0;
  }
  const capture = !guarded && impact.grappleCandidateV153 && from.hp > 0 && from.stun <= 0 && to.hp > 0;
  if (!capture) to.x = clamp(to.x + direction * spec.push * (guarded ? .25 : 1), XENO_TRIALS_ARENA_V96.left, XENO_TRIALS_ARENA_V96.right);
  if (match.grappleV153 && (to.side === match.grappleV153.attacker || to.hp <= 0))
    releaseXenoTrialsGrappleV153(match, 'interrupted', (type, details) => event(match, type, details));
  if (capture && startXenoTrialsGrappleV153(match, from, to, impact.grappleCandidateV153,
    (type, details) => event(match, type, details))) {
    clearXenoTrialsMovementV210(from);
    clearXenoTrialsMovementV210(to);
    clearXenoTrialsGroundRecoveryV211(from);
    clearXenoTrialsGroundRecoveryV211(to);
    clearXenoTrialsParryV208(from);
    clearXenoTrialsParryV208(to);
  }
  const floorRecoveryV212 = guardBreak && impact.meleeAttackIdV208 && !spec.continuousV152 && !spec.continuousV153
    && canStartXenoTrialsGroundRecoveryV212(match, to, getXenoTrialsFighterV96(to.id));
  event(match, guardBreak ? 'guard-break' : guarded ? 'block' : 'hit', { side: to.side, attacker: from.side, damage,
    ...(floorRecoveryV212 ? { floorRecoveryV212: true } : {}),
    ...(match.hordeV180 ? { targetInstanceV180: to.instanceIdV180 || 'player', attackerInstanceV180: from.instanceIdV180 || 'player' } : {}),
    ...(match.tagV232 ? { targetInstanceV232: to.instanceIdV232, attackerInstanceV232: from.instanceIdV232,
      ...(from.assistV232 ? { attackerAssistInstanceV232: from.assistV232.instanceId } : {}),
      ...(to.assistV232 ? { targetAssistInstanceV232: to.assistV232.instanceId } : {}) } : {}) });
  if (match.tagV232 && damage > 0) notifyXenoTrialsTagImpactV232(match, to, exhibitionNativeV232(match));
  if (floorRecoveryV212) startXenoTrialsGroundRecoveryV211(match, to);
}

function makeHordeFighterV180(match, id, wave, serial, slotIndex, anchor = match.fighters[0]) {
  const fighter = makeFighter('opponent', id);
  const player = anchor, gate = getXenoTrialsHordeGateV213(wave, slotIndex);
  if (gate) fighter.x = gate.x;
  else {
    const direction = serial % 2 ? 1 : -1;
    const distance = 260 + rng(match) * 380;
    fighter.x = clamp(player.x + direction * distance, XENO_TRIALS_ARENA_V96.left + 100, XENO_TRIALS_ARENA_V96.right - 100);
    // The historical free approach chooses the open side at a boundary.
    if (Math.abs(fighter.x - player.x) < 200)
      fighter.x = clamp(player.x - direction * distance, XENO_TRIALS_ARENA_V96.left + 80, XENO_TRIALS_ARENA_V96.right - 80);
  }
  fighter.facing = player.x >= fighter.x ? 1 : -1;
  const slot = getXenoTrialsHordeSlotV186(wave, slotIndex);
  fighter.hp = slot?.hp ?? wave.hp; fighter.maxHpV180 = fighter.hp; fighter.instanceIdV180 = `horde-${serial}`;
  fighter.spawnTickV180 = match.tick; fighter.damageScaleV180 = slot?.damageScale ?? wave.damageScale;
  if (slot) {
    fighter.spawnSlotV186 = slotIndex; fighter.enemyRankV186 = slot.rank;
    fighter.bossIdV186 = slot.rank === 'boss' ? id : null;
    if (slot.rank === 'boss') {
      // Reserve a real approach lane for the native large body. No scaling or
      // collider override is introduced to make the boss fit in a troop slot.
      const own = getXenoTrialsBodyBoundsV105(fighter), target = getXenoTrialsBodyBoundsV105(player);
      const right = fighter.x >= player.x;
      const gap = right ? own.left - target.right : target.left - own.right;
      if (gap < 180) fighter.x = clamp(fighter.x + (right ? 180 - gap : gap - 180), XENO_TRIALS_ARENA_V96.left, XENO_TRIALS_ARENA_V96.right);
    }
  }
  fighter.aiV180 = createXenoTrialsBrainV119();
  event(match, 'horde-spawn-v180', { instanceId: fighter.instanceIdV180, fighterId: id, x: fighter.x, hp: fighter.hp,
    ...(gate ? { gateV213: gate.side, wave: wave.index + 1, slotIndex } : {}) });
  if (slot?.rank === 'boss') event(match, 'horde-boss-spawn-v186', {
    instanceId: fighter.instanceIdV180, fighterId: id, hp: fighter.hp, wave: match.hordeV180.wave });
  return fighter;
}

function finishHordeV180(match, winner, reason) {
  if (match.result || match.phase === 'match-over') return;
  const state = match.hordeV180, player = match.fighters[0];
  const opponentStats = { ...state.opponentStats };
  for (const enemy of match.fighters.slice(1)) for (const [key, value] of Object.entries(enemy.stats))
    opponentStats[key] = (opponentStats[key] || 0) + value;
  match.wins = { player: winner === 'player' ? 1 : 0, opponent: winner === 'opponent' ? 1 : 0 };
  match.roundWinner = winner; match.roundReason = reason; match.phase = 'match-over'; match.phaseTime = 0;
  match.projectiles = []; clearXenoTrialsAcidV152(match); clearXenoTrialsGrappleV153(match);
  for (const fighter of match.fighters) {
    fighter.attack = null; fighter.guard = false; fighter.rearmControls = releaseGate(fighter);
    clearXenoTrialsMovePoseV207(fighter); gateXenoTrialsMovesetV207(fighter);
    clearXenoTrialsMovementV210(fighter);
    clearXenoTrialsGroundRecoveryV211(fighter);
    clearXenoTrialsParryV208(fighter, true); gateXenoTrialsParryV208(fighter);
  }
  match.result = { version: 96, completed: true, matchId: match.config.matchId, seed: match.config.seed,
    winner, reason, rounds: 1, wins: { ...match.wins }, playerId: player.id, opponentId: match.config.opponentId,
    playerVariant: player.variant, opponentVariant: match.config.opponentVariant, factionId: match.config.factionId,
    stageId: match.config.stageId, difficulty: match.config.difficulty, rulesV119: { ...match.config.rulesV119 },
    ...(match.config.activityV119 ? { activityV119: { ...match.config.activityV119 } } : {}),
    playerStats: { ...player.stats }, opponentStats, durationTicks: match.tick,
    hordeV180: { protocolId: state.protocolId, wavesCleared: state.wavesCleared, kills: state.totalKills, totalEnemies: state.totalEnemies,
      ...(state.bossFinaleV186 ? { bossFinaleV186: { ...getXenoTrialsHordeBossViewV186(getXenoTrialsHordeProtocolV180(state.protocolId), state, match.fighters) } } : {}) } };
  if (match.operationV188) {
    match.result.operationV188 = { ...getXenoTrialsOperationReceiptV188(match.operationV188, match.config),
      state: JSON.parse(JSON.stringify(match.operationV188)) };
    match.result.stageHazardsV188 = JSON.parse(JSON.stringify(match.stageHazardsV188));
  }
  event(match, 'match-end', { winner, hordeV180: true });
}

function collectHordeAttackV180(match, fighter, targets, impacts) {
  for (const target of targets.length ? targets : [null]) {
    const start = match.projectiles.length;
    collectAttack(match, fighter, target, impacts);
    for (const projectile of match.projectiles.slice(start)) projectile.ownerInstanceV180 = fighter.instanceIdV180 || 'player';
  }
}

function stepHordeProjectilesV180(match, dt, impacts) {
  for (const projectile of match.projectiles) {
    const owner = match.fighters.find(fighter => (fighter.instanceIdV180 || 'player') === projectile.ownerInstanceV180);
    if (!owner || owner.hp <= 0 || projectile.life <= 0) { projectile.life = 0; continue; }
    const previous = { x: projectile.x, y: projectile.y }, travel = Math.min(dt, Math.max(0, projectile.life));
    projectile.x += (projectile.vx ?? projectile.direction * 560) * travel;
    projectile.y += (projectile.vy || 0) * travel; projectile.life -= dt;
    const ground = projectile.y < 0 && previous.y >= 0 ? previous.y / (previous.y - projectile.y) : Infinity;
    let first = null;
    const targets = match.fighters.filter(fighter => fighter.side !== owner.side && fighter.hp > 0);
    for (const target of targets) {
      const body = getXenoTrialsHurtBoundsV207(target);
      const box = projectile.signatureIdV147 ? body : { ...body, left: body.left - 9, right: body.right + 9 };
      const contact = xenoTrialsSegmentContactV147(previous.x, previous.y, projectile.x, projectile.y, box,
        projectile.signatureIdV147 ? projectile.radiusV147 : 0);
      if (contact !== null && contact <= ground && (!first || contact < first.fraction)) first = { target, fraction: contact };
    }
    if (travel > 0 && first) {
      impacts.push({ from: owner, to: first.target, spec: projectile.spec, power: projectile.power, direction: projectile.direction });
      projectile.life = 0;
      if (projectile.style === 'ground-wave') for (const other of match.projectiles)
        if (other.groupIdV147 === projectile.groupIdV147) other.life = 0;
    }
    if (travel > 0 && (projectile.life <= 0 || ground !== Infinity)) {
      const fraction = first ? first.fraction : Math.min(1, ground);
      const residueSerialV234 = match.coopV234 ? match.serial : null;
      depositXenoTrialsAcidV152(match, projectile, getXenoTrialsFighterV96(owner.id),
        previous.x + (projectile.x - previous.x) * fraction,
        Math.max(0, previous.y + (projectile.y - previous.y) * fraction), XENO_TRIALS_ARENA_V96);
      if (match.coopV234) for (const key of ['acidDropsV152', 'acidPoolsV152'])
        for (const residue of match[key] || []) if (residue.id > residueSerialV234) residue.ownerInstanceV234 = owner.instanceIdV180;
    }
    if (projectile.signatureIdV147 && projectile.y < 0) projectile.life = 0;
  }
  match.projectiles = match.projectiles.filter(projectile => projectile.life > 0
    && projectile.x > XENO_TRIALS_ARENA_V96.left - 200 && projectile.x < XENO_TRIALS_ARENA_V96.right + 200).slice(-HORDE_LIMITS.maxProjectiles);
}

/** Native fixed-step actors and impacts, with a bounded director around them.
 * Only two CPUs can commit an attack at once. Others keep moving/observing;
 * no fighter receives a hidden damage tick just because a crowd is nearby. */
function fixedHordeStepV180(match, playerControls, opponentControls, dt) {
  match.tick++;
  match.synthEffectsV110 = (match.synthEffectsV110 || []).map(effect => ({ ...effect, life: effect.life - dt }))
    .filter(effect => effect.life > 0).slice(-HORDE_LIMITS.maxEffects);
  if (match.phase !== 'active') {
    match.fighters[0].rearmControls = baseInput(playerControls, Boolean(match.operationV188));
    gateXenoTrialsMovesetV207(match.fighters[0], playerControls);
    gateXenoTrialsParryV208(match.fighters[0], playerControls);
    if (match.phase === 'intro') {
      match.phaseTime -= dt;
      if (match.phaseTime <= 0) { match.phase = 'active'; event(match, 'fight', { round: 1, hordeV180: true }); }
    }
    return;
  }
  const player = match.fighters[0];
  const enemies = match.fighters.slice(1).filter(enemy => enemy.hp > 0);
  const sorted = [...enemies].sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x));
  const engaged = [...sorted.filter(enemy => enemy.attack),
    ...sorted.filter(enemy => !enemy.attack && enemy.enemyRankV186 === 'boss'),
    ...sorted.filter(enemy => !enemy.attack && enemy.enemyRankV186 !== 'boss')].slice(0, 2);
  const orders = new Map(engaged.map(enemy => [enemy, player.x <= enemy.x ? 1 : -1]));
  const nearest = sorted[0] || { ...player, x: player.x + player.facing * 1000 };
  fighterStep(match, player, nearest, playerControls, dt);
  for (const enemy of enemies) {
    let controls = opponentControls;
    const canEngage = engaged.includes(enemy) && match.tick >= enemy.spawnTickV180 + HORDE_LIMITS.spawnGraceTicks;
    if (!controls) {
      const pair = { ...match, fighters: [player, enemy], ai: enemy.aiV180 };
      controls = aiInput(pair, dt, match, canEngage);
      enemy.aiV180 = pair.ai;
      controls = reactToLowStrikeV207(match, enemy, player, controls);
    } else delete enemy.aiV180.intentV253;
    if (!canEngage)
      controls = { ...controls, light: false, heavy: false, special: false, super: false, antiAir: false,
        signature2: false, signature3: false };
    const previousAttackId = enemy.attack?.id;
    fighterStep(match, enemy, player, controls, dt, opponentControls ? null : getXenoSerpentVaultV253(match,enemy,controls));
    if (enemy.enemyRankV186 === 'boss' && enemy.attack && enemy.attack.id !== previousAttackId) {
      const definition = getXenoTrialsFighterV96(enemy.id), spec = getXenoTrialsAttackV147(definition, enemy.attack.kind, XENO_TRIALS_ATTACKS_V96[enemy.attack.kind]);
      event(match, 'horde-boss-telegraph-v186', { fighterId: enemy.id, instanceId: enemy.instanceIdV180,
        attackId: enemy.attack.id, kind: enemy.attack.kind, style: getXenoTrialsAttackStyleV147(definition, enemy.attack.kind), startupSeconds: spec.startup });
    }
  }
  // Soft separation among the crowd avoids a perfectly stacked sprite column.
  // Only engaged bodies push the player, so the whole wave cannot sweep them.
  for (let a = 0; a < enemies.length; a++) for (let b = a + 1; b < enemies.length; b++) {
    const left = enemies[a].x <= enemies[b].x ? enemies[a] : enemies[b], right = left === enemies[a] ? enemies[b] : enemies[a];
    const gap = right.x - left.x;
    if (gap < 42) {
      const shift = Math.min((42 - gap) * .5, 35 * dt);
      left.x = clamp(left.x - shift, XENO_TRIALS_ARENA_V96.left, XENO_TRIALS_ARENA_V96.right);
      right.x = clamp(right.x + shift, XENO_TRIALS_ARENA_V96.left, XENO_TRIALS_ARENA_V96.right);
    }
  }
  for (const enemy of engaged) resolveXenoTrialsBodiesV105(player, enemy, orders.get(enemy));
  const livingAtStart = new Map(match.fighters.filter(fighter => fighter.hp > 0)
    .map(fighter => [fighter, getXenoTrialsCasteV151(getXenoTrialsFighterV96(fighter.id))]));
  const impacts = [];
  collectHordeAttackV180(match, player, sorted, impacts);
  for (const enemy of enemies) collectHordeAttackV180(match, enemy, [player], impacts);
  stepHordeProjectilesV180(match, dt, impacts);
  for (const impact of impacts) applyImpact(match, impact);
  stepXenoTrialsAcidV152(match, dt, getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V96,
    impact => applyImpact(match, impact), (type, details) => event(match, type, details));
  if (match.operationV188) stepXenoTrialsStageHazardsV188(match, getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V96,
    impact => {
      if (!match.fighters.includes(impact.to) || impact.to.hp <= 0 || !Number.isFinite(impact.damage) || impact.damage <= 0) return;
      const damage = Math.min(impact.to.hp, impact.damage);
      impact.to.hp -= damage; impact.to.hitFlash = .13;
    }, (type, details) => event(match, type, details));
  collectXenoTrialsDeathBurstsV151(match, livingAtStart, getXenoTrialsBodyBoundsV105,
    impact => applyImpact(match, impact), (type, details) => event(match, type, details));
  match.timeRemaining = Math.max(0, match.timeRemaining - dt);
  const cleared = advanceXenoTrialsHordeDirectorV180(match,
    (id, wave, serial, slot) => makeHordeFighterV180(match, id, wave, serial, slot),
    (type, details) => event(match, type, details));
  if (match.operationV188) {
    stepXenoTrialsOperationV188(match.operationV188, match, dt, playerControls, (type, details) => event(match, type, details));
    if (player.hp <= 0) finishHordeV180(match, 'opponent', 'operation-ko');
    else if (match.operationV188.status === 'completed') finishHordeV180(match, 'player', 'operation-complete');
    else if (match.timeRemaining <= 0 || match.operationV188.failureReason === 'time') finishHordeV180(match, 'opponent', 'operation-time');
    else if (match.operationV188.status === 'failed') finishHordeV180(match, 'opponent', 'operation-failed');
  } else {
    if (player.hp <= 0) finishHordeV180(match, 'opponent', 'horde-ko');
    else if (cleared) finishHordeV180(match, 'player', 'horde-cleared');
    else if (match.timeRemaining <= 0) finishHordeV180(match, 'opponent', 'horde-time');
  }
}

function stepCoopAcidV234(match, dt) {
  if (!match.acidPoolsV152?.length && !match.acidDropsV152?.length) return;
  const owners = new Map(match.fighters.filter(actor => actor.hp > 0).map(actor => [actor.instanceIdV180, actor]));
  const residueOwners = new Map();
  for (const key of ['acidDropsV152', 'acidPoolsV152']) if (match[key]) {
    match[key] = match[key].filter(residue => owners.has(residue.ownerInstanceV234));
    for (const residue of match[key]) residueOwners.set(residue.id, residue.ownerInstanceV234);
  }
  const advanced = { ...match, fighters: [] };
  stepXenoTrialsAcidV152(advanced, dt, getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V96, () => {}, () => {});
  match.serial = advanced.serial;
  for (const key of ['acidDropsV152', 'acidPoolsV152']) if (advanced[key]) {
    match[key] = advanced[key];
    for (const residue of match[key]) residue.ownerInstanceV234 = residueOwners.get(residue.id);
  }
  const cadence = match.coopV234.acidNextHitByInstance;
  for (const instanceId of Object.keys(cadence)) if (!owners.has(instanceId)) delete cadence[instanceId];
  for (const target of match.fighters.filter(actor => actor.hp > 0)) {
    const other = match.fighters.find(actor => actor.side !== target.side);
    if (!other) continue;
    const view = { ...match, fighters: [target, { ...other, hp: 0 }], acidDropsV152: [],
      acidNextHitV152: { [target.side]: cadence[target.instanceIdV180] || 0 } };
    stepXenoTrialsAcidV152(view, dt, getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V96, impact => {
      const pool = match.acidPoolsV152?.find(residue => residue.id === impact.poolIdV152);
      const owner = owners.get(pool?.ownerInstanceV234);
      if (owner) applyImpact(match, { ...impact, from: owner });
    }, (type, details) => event(match, type, { ...details, targetInstanceV180: target.instanceIdV180 }));
    cadence[target.instanceIdV180] = view.acidNextHitV152?.[target.side] || 0;
  }
}

function coopNativeV234(match, dt = XENO_TRIALS_STEP_V96) {
  const native = exhibitionNativeV232(match, dt);
  return { ...native,
    bossView: () => getXenoTrialsHordeBossViewV186(getXenoTrialsHordeProtocolV180(match.config.hordeV180?.protocolId), match.hordeV180, match.fighters),
    bossAttack(enemy) {
      const definition = getXenoTrialsFighterV96(enemy.id), spec = getXenoTrialsAttackV147(definition, enemy.attack.kind, XENO_TRIALS_ATTACKS_V96[enemy.attack.kind]);
      event(match, 'horde-boss-telegraph-v186', { fighterId: enemy.id, instanceId: enemy.instanceIdV180,
        attackId: enemy.attack.id, kind: enemy.attack.kind, style: getXenoTrialsAttackStyleV147(definition, enemy.attack.kind), startupSeconds: spec.startup });
    },
    spawnEnemy: (id, wave, serial, slot) => makeHordeFighterV180(match, id, wave, serial, slot,
      match.fighters.find(actor => actor.side === 'player' && actor.hp > 0) || match.fighters[0]),
    gateFighter(fighter, controls) {
      fighter.rearmControls = controls === undefined ? releaseGate(fighter) : baseInput(controls);
      gateXenoTrialsMovesetV207(fighter, controls); gateXenoTrialsParryV208(fighter, controls);
    },
    cpuInput(enemy, target, interval, canEngage) {
      const pair = { ...match, fighters: [target, enemy], ai: enemy.aiV180 };
      const controls = aiInput(pair, interval, match, canEngage);
      enemy.aiV180 = pair.ai;
      enemy.targetInstanceV234 = target.instanceIdV180;
      return reactToLowStrikeV207(match, enemy, target, controls);
    },
    collectAttack: (fighter, targets, impacts) => collectHordeAttackV180(match, fighter, targets, impacts),
    stepProjectiles: (interval, impacts) => stepHordeProjectilesV180(match, interval, impacts),
    resolveBodies: resolveXenoTrialsBodiesV105,
    livingCastes: () => new Map(match.fighters.filter(fighter => fighter.hp > 0)
      .map(fighter => [fighter, getXenoTrialsCasteV151(getXenoTrialsFighterV96(fighter.id))])),
    stepAcid: interval => stepCoopAcidV234(match, interval),
    deathBursts: living => collectXenoTrialsDeathBurstsV151(match, living, getXenoTrialsBodyBoundsV105,
      impact => applyImpact(match, impact), native.event),
    clearHazards() {
      clearXenoTrialsAcidV152(match); clearXenoTrialsGrappleV153(match);
      match.coopV234.acidNextHitByInstance = {};
    } };
}

function fixedStep(match, playerControls, opponentControls, dt) {
  if (match.coopV234) { stepXenoTrialsCoopV234(match, playerControls, opponentControls, dt, coopNativeV234(match, dt)); return; }
  if (match.hordeV180) { fixedHordeStepV180(match, playerControls, opponentControls, dt); return; }
  match.tick++;
  if (match.synthEffectsV110) match.synthEffectsV110 = match.synthEffectsV110.map(effect => ({ ...effect, life: effect.life - dt })).filter(effect => effect.life > 0);
  if (stepXenoTrialsStageLinksV239(match, { player: playerControls, opponent: opponentControls }, exhibitionNativeV232(match, dt))) return;
  if (match.phase !== 'active') {
    if (match.duoV236) gateXenoTrialsDuoV236(match, { player: playerControls, opponent: opponentControls }, exhibitionNativeV232(match, dt));
    gateXenoTrialsClashV233(match, { player: playerControls, opponent: opponentControls }, exhibitionNativeV232(match, dt));
    if (match.tagV232) {
      gateXenoTrialsTagV232(match, { player: playerControls, opponent: opponentControls });
      gateXenoTrialsAssistsV232(match, { player: playerControls, opponent: opponentControls });
    }
    // Presentation and inter-round buttons cannot buffer an opening attack.
    match.fighters[0].rearmControls = baseInput(playerControls);
    match.fighters[1].rearmControls = baseInput(opponentControls);
    gateXenoTrialsMovesetV207(match.fighters[0], playerControls);
    gateXenoTrialsMovesetV207(match.fighters[1], opponentControls || {});
    gateXenoTrialsParryV208(match.fighters[0], playerControls);
    gateXenoTrialsParryV208(match.fighters[1], opponentControls || {});
    if (match.phase === 'intro' || match.phase === 'round-over') {
      match.phaseTime -= dt;
      if (match.phaseTime <= 0) {
        if (match.phase === 'intro') { match.phase = 'active'; event(match, 'fight', { round: match.round }); }
        else if (!match.config.holdRoundTransition) nextXenoTrialsRoundV96(match);
      }
    }
    return;
  }
  if (match.clashV233?.active) {
    const native = exhibitionNativeV232(match, dt);
    gateXenoTrialsDuoV236(match, { player: playerControls, opponent: opponentControls }, native, 'clash');
    // Absolute deadlines must hold with the countdown timers while the scene
    // owns this tick. Advancing match.tick alone must not make a tag/parry ready.
    for (const team of Object.values(match.tagV232?.teams || {}))
      if (team.cooldownUntilTick >= match.tick) team.cooldownUntilTick++;
    const actors = match.tagV232 ? exhibitionMembersV232(match) : match.fighters;
    for (const actor of actors) if (actor.parryV208?.readyTick >= match.tick)
      actor.parryV208.readyTick++;
    const living = new Map(match.fighters.filter(fighter => fighter.hp > 0)
      .map(fighter => [fighter, getXenoTrialsCasteV151(getXenoTrialsFighterV96(fighter.id))]));
    if (stepXenoTrialsClashV233(match, { player: playerControls, opponent: opponentControls }, dt, native)) {
      gateXenoTrialsTagV232(match, { player: playerControls, opponent: opponentControls });
      gateXenoTrialsAssistsV232(match, { player: playerControls, opponent: opponentControls });
      collectXenoTrialsDeathBurstsV151(match, living, getXenoTrialsBodyBoundsV105,
        impact => applyImpact(match, impact), (type, details) => event(match, type, details));
      if (match.tagV232) afterXenoTrialsTagV232(match, native);
      const verdict = getXenoTrialsTagVerdictV232(match);
      const playerKo = verdict ? !verdict.alive.player : match.fighters[0].hp <= 0;
      const opponentKo = verdict ? !verdict.alive.opponent : match.fighters[1].hp <= 0;
      if (playerKo || opponentKo) finishRound(match, playerKo && opponentKo ? 'double-ko' : 'ko');
      return;
    }
  }
  if (match.tagV232) {
    const native = exhibitionNativeV232(match, dt);
    const duoControlsV236 = stepXenoTrialsDuoV236(match, { player: playerControls, opponent: opponentControls }, native);
    playerControls = duoControlsV236.player; opponentControls = duoControlsV236.opponent;
    stepXenoTrialsTagV232(match, { player: playerControls, opponent: opponentControls }, native);
    const assistControls = opponentControls === null && askXenoTrialsAssistV232(match, 'opponent')
      ? { assist: true } : opponentControls;
    stepXenoTrialsAssistsV232(match, { player: playerControls, opponent: assistControls }, native);
  }
  const [a, b] = match.fighters;
  const order = a.x <= b.x ? 1 : -1;
  const playerRelease = fighterStep(match, a, b, playerControls, dt);
  const opponentRelease = fighterStep(match, b, a, opponentControls || reactToLowStrikeV207(match, b, a, aiInput(match, dt)), dt);
  if (match.duoV236) observeXenoTrialsDuoLaunchV236(match, exhibitionNativeV232(match, dt));
  resolveXenoTrialsBodiesV105(a, b, order);
  const impactOrder = a.x <= b.x ? 1 : -1;
  const exposedV232 = match.tagV232 ? [...match.fighters, ...getXenoTrialsAssistActorsV232(match)] : match.fighters;
  const livingAtStart = new Map(exposedV232.filter(f => f.hp > 0).map(f => [f, getXenoTrialsCasteV151(getXenoTrialsFighterV96(f.id))]));
  const impacts = [];
  // Capture both hit windows before applying damage: simultaneous KOs are legal.
  if (match.tagV232) {
    const assists = getXenoTrialsAssistActorsV232(match);
    for (const [attacker, target] of [[a, b], [b, a]]) {
      const targets = [target, ...assists.filter(actor => actor.side !== attacker.side)];
      const origin = getXenoTrialsBodyBoundsV105(attacker).center;
      targets.sort((left, right) => {
        const score = actor => {
          const distance = (getXenoTrialsBodyBoundsV105(actor).center - origin) * (attacker.attack?.facing || attacker.facing);
          return distance < 0 ? Infinity : distance;
        };
        return score(left) - score(right);
      });
      for (const receiver of targets) collectExhibitionAttackV232(match, attacker, receiver, impacts);
    }
    collectXenoTrialsAssistImpactsV232(match, impacts, exhibitionNativeV232(match, dt));
  } else { collectAttack(match, a, b, impacts); collectAttack(match, b, a, impacts); }
  for (const projectile of match.projectiles) {
    const previous = { x: projectile.x, y: projectile.y };
    const travel = Math.min(dt, Math.max(0, projectile.life));
    projectile.x += (projectile.vx ?? projectile.direction * 560) * travel;
    projectile.y += (projectile.vy || 0) * travel; projectile.life -= dt;
    let target = projectile.owner === 'player' ? b : a;
    const owner = match.tagV232 && projectile.ownerMemberV232
      ? exhibitionMembersV232(match).find(member => member.instanceIdV232 === projectile.ownerMemberV232)
      : projectile.owner === 'player' ? a : b;
    if (!owner) { projectile.life = 0; continue; }
    let body = getXenoTrialsHurtBoundsV207(target);
    let contact = projectile.signatureIdV147
      ? xenoTrialsSegmentContactV147(previous.x, previous.y, projectile.x, projectile.y, body, projectile.radiusV147)
      : Math.max(previous.x, projectile.x) >= body.left - 9 && Math.min(previous.x, projectile.x) <= body.right + 9
        && projectile.y >= body.bottom && projectile.y <= body.top ? 0 : null;
    if (match.tagV232) {
      let first = null;
      for (const receiver of [target, ...getXenoTrialsAssistActorsV232(match).filter(actor => actor.side !== owner.side)]) {
        const box = getXenoTrialsHurtBoundsV207(receiver), expanded = projectile.signatureIdV147 ? box
          : { ...box, left: box.left - 9, right: box.right + 9 };
        const fraction = xenoTrialsSegmentContactV147(previous.x, previous.y, projectile.x, projectile.y, expanded,
          projectile.signatureIdV147 ? projectile.radiusV147 : 0);
        if (fraction !== null && (!first || fraction < first.fraction)) first = { receiver, fraction };
      }
      contact = first?.fraction ?? null;
      if (first) { target = first.receiver; body = getXenoTrialsHurtBoundsV207(target); }
    }
    // Signature trajectories cannot continue below the collision floor.
    const groundContact = projectile.y < 0 && previous.y >= 0 ? previous.y / (previous.y - projectile.y) : Infinity;
    if (travel > 0 && contact !== null && contact <= groundContact) {
      impacts.push({ from: owner, to: target, spec: projectile.spec, power: projectile.power, direction: projectile.direction }); projectile.life = 0;
      if (projectile.style === 'ground-wave') for (const other of match.projectiles)
        if (other.groupIdV147 === projectile.groupIdV147) other.life = 0;
    }
    if (travel > 0 && (projectile.life <= 0 || groundContact !== Infinity)) {
      // Resolve residue at the earliest physical contact, or the finite range
      // endpoint. Airborne hits shed a falling, harmless drop, never a floor teleport.
      const fraction = contact !== null && contact <= groundContact ? contact : Math.min(1, groundContact);
      if (match.tagV232) depositExhibitionAcidV232(match, projectile, owner,
        previous.x + (projectile.x - previous.x) * fraction, Math.max(0, previous.y + (projectile.y - previous.y) * fraction));
      else depositXenoTrialsAcidV152(match, projectile, getXenoTrialsFighterV96(owner.id),
        previous.x + (projectile.x - previous.x) * fraction,
        Math.max(0, previous.y + (projectile.y - previous.y) * fraction), XENO_TRIALS_ARENA_V96);
    }
    if (projectile.signatureIdV147 && projectile.y < 0) projectile.life = 0;
  }
  match.projectiles = match.projectiles.filter(p => p.life > 0 && p.x > XENO_TRIALS_ARENA_V96.left - 200 && p.x < XENO_TRIALS_ARENA_V96.right + 200);
  const clashStartedV233 = maybeBeginXenoTrialsClashV233(match, impacts, {
    ...exhibitionNativeV232(match, dt), inputsBySide: { player: playerControls, opponent: opponentControls },
    thirdPartyContact: impacts.some(impact => !impact.meleeAttackIdV208)
  });
  // Admission already excluded all other contacts/effects. The opening tick
  // belongs to the scene too, including at the final instant of the round.
  if (clashStartedV233) return;
  for (const impact of impacts) applyImpact(match, impact);
  if (match.tagV232) stepExhibitionAcidV232(match, dt);
  else stepXenoTrialsAcidV152(match, dt, getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V96,
    impact => applyImpact(match, impact), (type, details) => event(match, type, details));
  stepXenoTrialsGrappleV153(match, getXenoTrialsBodyBoundsV105,
    impact => applyImpact(match, impact), (type, details) => event(match, type, details), playerRelease ?? opponentRelease);
  if (match.tagV232) {
    const deathView = { ...match, fighters: exposedV232 };
    collectXenoTrialsDeathBurstsV151(deathView, livingAtStart, getXenoTrialsBodyBoundsV105,
      impact => applyImpact(match, impact), (type, details) => event(match, type, details));
    if (deathView.synthEffectsV110) match.synthEffectsV110 = deathView.synthEffectsV110;
  } else collectXenoTrialsDeathBurstsV151(match, livingAtStart, getXenoTrialsBodyBoundsV105,
    impact => applyImpact(match, impact), (type, details) => event(match, type, details));
  if (match.tagV232) {
    afterXenoTrialsAssistsV232(match, exhibitionNativeV232(match, dt));
    afterXenoTrialsDuoV236(match, exhibitionNativeV232(match, dt));
    afterXenoTrialsTagV232(match, exhibitionNativeV232(match, dt));
  }
  resolveXenoTrialsBodiesV105(match.fighters[0], match.fighters[1], impactOrder);
  match.timeRemaining = Math.max(0, match.timeRemaining - dt);
  const teamsV232 = getXenoTrialsTagVerdictV232(match);
  const playerKo = teamsV232 ? !teamsV232.alive.player : a.hp <= 0;
  const opponentKo = teamsV232 ? !teamsV232.alive.opponent : b.hp <= 0;
  if (playerKo || opponentKo) finishRound(match, playerKo && opponentKo ? 'double-ko' : 'ko');
  else if (match.timeRemaining <= 0) finishRound(match, 'time');
}

/** dt is in seconds; one call accepts at most 250ms, discarding stall debt.
 * Browser blur pauses independently. Null opponent input selects deterministic
 * AI in duels; cooperative mode reserves this input for the second human and
 * keeps every enemy on its own native CPU, including when P2 is neutral. */
export function stepXenoTrialsMatchV96(match, dt, playerInput = {}, opponentInput = null) {
  if (!match || match.paused || match.phase === 'match-over' || !Number.isFinite(dt) || dt <= 0) return match;
  const source = (match.coopV234 || opponentInput === null) ? 'cpu' : 'direct';
  if (source === 'cpu' && match.opponentInputSourceV163 === 'direct') {
    for (const cpu of match.fighters.filter(fighter => fighter.side === 'opponent')) {
      cpu.rearmControls = emptyInput(); releaseXenoTrialsMovesetV207(cpu, {}); releaseXenoTrialsParryV208(cpu, {});
    }
  }
  match.opponentInputSourceV163 = source;
  match.accumulator += Math.min(dt, .25);
  const a = input(playerInput, Boolean(match.operationV188 || match.stageLinksV239), Boolean(match.config.exhibitionV232));
  const b = opponentInput === null && !match.coopV234 ? null : input(opponentInput, Boolean(match.stageLinksV239), Boolean(match.config.exhibitionV232));
  while (match.accumulator + 1e-10 >= XENO_TRIALS_STEP_V96) {
    match.accumulator = Math.max(0, match.accumulator - XENO_TRIALS_STEP_V96);
    fixedStep(match, a, b, XENO_TRIALS_STEP_V96);
    for (const fighter of match.fighters) if (hasXenoTrialsFlightV251(fighter))
      confineXenoTrialsFlightV251(fighter, XENO_TRIALS_ARENA_V96);
    if (match.phase === 'match-over') { match.accumulator = 0; break; }
  }
  // The fixed-step loop already uses this tolerance; discard only its floating
  // residue so identical completed steps serialize identically at 30/60/120 Hz.
  if (match.accumulator < 1e-10) match.accumulator = 0;
  return match;
}
export function getXenoTrialsSnapshotV96(match) {
  if (!match) return null;
  return JSON.parse(JSON.stringify(match));
}

/** Resume only a coherent, bounded nonterminal horde snapshot. Returning a
 * paused state leaves activation with its runtime owner; no result is replayed.
 * Save-owner and match-ticket authorization remain the progression layer's job. */
export function restoreXenoTrialsHordeMatchV180(snapshot) {
  if (snapshot?.coopV234 || snapshot?.config?.coopV234) return null;
  if (snapshot?.config?.activityV119?.branch === 'operations') {
    return createXenoTrialsHordeCheckpointV186(snapshot, snapshot.config)?.snapshot || null;
  }
  let value;
  try { value = JSON.parse(JSON.stringify(snapshot)); } catch { return null; }
  const state = value?.hordeV180, protocol = getXenoTrialsHordeProtocolV180(state?.protocolId);
  if (!protocol || value.version !== 96 || state.schema !== 180 || value.result !== null || value.grappleV153 !== undefined
    || !['intro', 'active'].includes(value.phase) || !['active', 'intermission'].includes(state.phase)
    || !Number.isInteger(value.tick) || value.tick < 0 || value.tick > (protocol.roundSeconds + 5) * 120
    || !Number.isInteger(value.rng) || value.rng < 0 || value.rng > 0xffffffff
    || !Number.isFinite(value.timeRemaining) || value.timeRemaining <= 0 || value.timeRemaining > protocol.roundSeconds
    || !Number.isInteger(state.wave) || state.wave < 1 || state.wave > protocol.waves.length
    || !Array.isArray(value.fighters) || value.fighters.length < 1 || value.fighters.length > HORDE_LIMITS.maxConcurrent + 1
    || !Array.isArray(value.projectiles) || value.projectiles.length > HORDE_LIMITS.maxProjectiles) return null;
  const canonical = createXenoTrialsMatchV96(value.config);
  if (canonical.hordeV180?.protocolId !== protocol.id || canonical.config.playerId !== value.fighters[0].id
    || value.config.stageId !== protocol.stageId || value.config.difficulty !== protocol.difficulty
    || value.config.factionId !== protocol.factionId || value.config.roundSeconds !== protocol.roundSeconds
    || value.config.roundsToWin !== 1) return null;
  const wave = protocol.waves[state.wave - 1], enemies = value.fighters.slice(1);
  const preceding = protocol.waves.slice(0, state.wave - 1).reduce((total, entry) => total + entry.total, 0);
  if (state.waveCount !== protocol.waves.length || state.totalEnemies !== protocol.totalEnemies
    || !Number.isInteger(state.waveSpawned) || state.waveSpawned < enemies.length || state.waveSpawned > wave.total
    || state.waveKills !== state.waveSpawned - enemies.length || state.totalKills !== preceding + state.waveKills
    || state.totalRemaining !== protocol.totalEnemies - state.totalKills || state.alive !== enemies.length
    || state.remaining !== wave.total - state.waveSpawned || state.concurrent !== wave.concurrent
    || state.serial !== preceding + state.waveSpawned || state.maxConcurrent !== HORDE_LIMITS.maxConcurrent
    || state.wavesCleared !== state.wave - (state.phase === 'intermission' ? 0 : 1)
    || enemies.length > wave.concurrent || new Set(enemies.map(enemy => enemy.instanceIdV180)).size !== enemies.length
    || (state.phase === 'intermission' && (enemies.length !== 0 || state.waveKills !== wave.total))) return null;
  const bossMetadata = protocol.bossFinaleV186;
  if (bossMetadata ? Object.keys(bossMetadata).some(key => state.bossFinaleV186?.[key] !== bossMetadata[key])
    : state.bossFinaleV186 != null) return null;
  for (const [index, fighter] of value.fighters.entries()) {
    const serial = index > 0 ? Number(/^horde-(\d+)$/.exec(fighter.instanceIdV180 || '')?.[1]) : 0;
    const slotIndex = serial - preceding - 1;
    const slot = index > 0 ? getXenoTrialsHordeSlotV186(wave, slotIndex) : null;
    const maxHp = index === 0 ? getXenoTrialsFighterV96(fighter.id)?.hp : slot?.hp ?? wave.hp;
    if (!getXenoTrialsFighterV96(fighter.id) || fighter.side !== (index === 0 ? 'player' : 'opponent')
      || !Number.isFinite(fighter.hp) || fighter.hp <= 0
      || fighter.hp > maxHp
      || ![fighter.x, fighter.y, fighter.vy, fighter.stamina, fighter.stun, fighter.specialCooldown].every(Number.isFinite)
      || fighter.x < XENO_TRIALS_ARENA_V96.left || fighter.x > XENO_TRIALS_ARENA_V96.right
      || fighter.y < 0 || !validXenoTrialsFlightSnapshotV252(fighter, XENO_TRIALS_ARENA_V96)
      || !validXenoRoyalIntentV253(value, fighter)
      || fighter.stamina < 0 || fighter.stamina > getXenoTrialsFighterV96(fighter.id).stamina
      || fighter.attack?.kind === XENO_TRIALS_GROUND_GRAB_KIND_V212
      || !fighter.previousInput || !fighter.rearmControls || !fighter.stats || !validXenoTrialsMovesetV207(fighter, value)
      || !validXenoTrialsMovementV210(value, fighter, getXenoTrialsFighterV96(fighter.id))
      || !validXenoTrialsGroundRecoveryV211(value, fighter, getXenoTrialsFighterV96(fighter.id))
      || fighter.attack?.kind === XENO_TRIALS_AIR_HIT_V211
        && !validXenoTrialsAirAttackV211(value, fighter, fighter.attack, getXenoTrialsAirHitV211(getXenoTrialsFighterV96(fighter.id)))
      || !validXenoTrialsParryStateV208(value, fighter)) return null;
    if (index > 0 && (!Number.isInteger(serial) || serial <= preceding || serial > state.serial
      || fighter.id !== (slot?.fighterId || wave.opponentIds[(slotIndex + state.wave - 1) % wave.opponentIds.length])
      || fighter.maxHpV180 !== maxHp || !Number.isInteger(fighter.spawnTickV180)
      || fighter.spawnTickV180 < 0 || fighter.spawnTickV180 > value.tick
      || fighter.damageScaleV180 !== (slot?.damageScale ?? wave.damageScale))) return null;
    if (slot ? fighter.spawnSlotV186 !== slotIndex || fighter.enemyRankV186 !== slot.rank
      || fighter.bossIdV186 !== (slot.rank === 'boss' ? slot.fighterId : null)
      : fighter.spawnSlotV186 !== undefined || fighter.enemyRankV186 !== undefined || fighter.bossIdV186 !== undefined) return null;
  }
  const owners = new Set(['player', ...enemies.map(enemy => enemy.instanceIdV180)]);
  if (value.projectiles.some(projectile => !owners.has(projectile.ownerInstanceV180)
    || ![projectile.x, projectile.y, projectile.life, projectile.power].every(Number.isFinite) || projectile.life <= 0
    || !Number.isFinite(projectile.spec?.damage))) return null;
  value.paused = true; value.accumulator = 0;
  if (bossMetadata) state.bossFinaleV186 = { ...bossMetadata };
  value.config = canonical.config;
  for (const fighter of value.fighters) {
    const vy = fighter.vy;
    confineXenoTrialsFlightV251(fighter,XENO_TRIALS_ARENA_V96);
    fighter.vy = vy;
  }
  return value;
}
