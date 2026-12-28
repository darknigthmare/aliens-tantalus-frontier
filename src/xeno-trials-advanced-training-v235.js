import { XENO_TRIALS_ADVANCED_TRAINING_V234, getXenoTrialsAdvancedTrainingSelectionV234,
  getXenoTrialsAdvancedTrainingConfigV234, createXenoTrialsAdvancedTrainingObserverV234 } from './xeno-trials-advanced-training-v234.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233 } from './xeno-trials-exhibition-ui-v233.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { XENO_TRIALS_PARRY_V208, validXenoTrialsParryEventV208 } from './xeno-trials-defense-v208.js';
import { getXenoTrialsGroundGrabPairV212 } from './xeno-trials-grapple-v212.js';
import { hasXenoTrialsGroundTraversalV208 } from './xeno-trials-moveset-v207.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const copy = value => JSON.parse(JSON.stringify(value));
const drill = (id, title, briefing, objectives) => freeze({ id, title, briefing, objectives, mode: 'duel', profile: null,
  marker: `advanced-${id}-v235`, timeoutTicks: 14400, credits: 0, xp: 0, canonExact: false });
export const XENO_TRIALS_NEW_ADVANCED_TRAINING_V235 = freeze([
  drill('parry-punish', 'Punition après parade',
    'Le miroir approche et prépare une frappe lourde. Parez au contact, relâchez la parade, puis touchez avec une frappe légère pendant l’ouverture. La jauge et les PV restent ceux du combat ordinaire.',
    ['Parer une frappe lourde native', 'Relâcher puis toucher avec une légère dans l’ouverture de parade']),
  drill('anti-air-intercept', 'Double interception aérienne',
    'Le miroir approche puis saute réellement. Restez au sol et interceptez avec Anti-air. Relâchez la commande, attendez son second saut puis interceptez de nouveau.',
    ['Attendre le saut réel du miroir', 'Toucher en anti-air pendant ce saut', 'Relâcher et intercepter un second saut']),
  drill('grab-escape', 'Dégagement et retour au neutre',
    'Laissez le miroir vous saisir au sol. Dès la capture, maintenez Garde jusqu’au dégagement, puis relâchez les commandes et laissez finir la récupération. Les deux modèles doivent posséder cette paire de prise réelle.',
    ['Laisser engager une prise au sol native', 'Se dégager par un maintien de Garde', 'Relâcher puis retrouver le neutre après libération'])
]);
export const XENO_TRIALS_ADVANCED_TRAINING_V235 = Object.freeze([
  ...XENO_TRIALS_ADVANCED_TRAINING_V234, ...XENO_TRIALS_NEW_ADVANCED_TRAINING_V235
]);
export const getXenoTrialsAdvancedTrainingV235 = id => XENO_TRIALS_ADVANCED_TRAINING_V235.find(entry => entry.id === id) || null;
const oldId = id => XENO_TRIALS_ADVANCED_TRAINING_V234.some(entry => entry.id === id);
const spec = (definition, kind) => getXenoTrialsAttackV147(definition, kind, XENO_TRIALS_ATTACKS_V96[kind]);
function capability(id, own, other) {
  if (!own || !other) return 'invalid-owned-selection';
  if (own.id !== other.id || own.profileId !== other.profileId) return 'matching-owned-mirror-required';
  if (own.flightV251) return id === 'parry-punish' ? 'native-parry-punish-required'
    : id === 'grab-escape' ? 'native-ground-grab-required' : 'native-jump-and-anti-air-required';
  if (id === 'grab-escape') return getXenoTrialsGroundGrabPairV212(other, own) ? null : 'native-ground-grab-required';
  if (id === 'anti-air-intercept') return spec(own, 'anti-air') && own.stamina >= spec(own, 'anti-air').cost
    && other.jump > 0 && !hasXenoTrialsGroundTraversalV208(other)
    ? null : 'native-jump-and-anti-air-required';
  const heavy = spec(other, 'heavy'), light = spec(own, 'light');
  return heavy && other.stamina >= heavy.cost && !heavy.unblockableV151 && heavy.contactBandV207 !== 'low'
    && light && light.startup * 120 < XENO_TRIALS_PARRY_V208.openingTicks
    && own.stamina >= XENO_TRIALS_PARRY_V208.cost + light.cost ? null : 'native-parry-punish-required';
}

/** Four V234 choices remain byte-for-byte choices of their existing builder.
 * Defense lessons use an owned mirror, ordinary HP/resources and no practice,
 * loan, assist, tag, confrontation or special teaching configuration. */
export function getXenoTrialsAdvancedTrainingSelectionV235(id, state, supplied = {}) {
  if (oldId(id)) return getXenoTrialsAdvancedTrainingSelectionV234(id, state, supplied);
  const entry = XENO_TRIALS_NEW_ADVANCED_TRAINING_V235.find(row => row.id === id);
  const catalog = getXenoTrialsExhibitionCatalogV232(state);
  const answer = (reason, selection = null) => ({ available: reason === null, reason, selection,
    catalog: copy(catalog), projectileCandidates: [] });
  if (!entry) return answer('unknown-workshop');
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied)) return answer('invalid-owned-selection');
  const fallback = catalog.find(member => member.id === 'warrior') || catalog[0];
  if (!fallback) return answer('owned-fighter-required');
  const selection = { controls: 'cpu', player0: fallback.value, stageId: 'containment-deck', difficulty: 'easy',
    seed: 235, ...supplied, mode: 'duel', assists: false, clash: 'off', roundsToWin: 1, roundSeconds: 180, record: false };
  selection.opponent0 = supplied.opponent0 ?? selection.player0;
  const player = catalog.find(member => member.value === selection.player0), other = catalog.find(member => member.value === selection.opponent0);
  if (!player || !other) return answer('invalid-owned-selection');
  if (player.value !== other.value) return answer('matching-owned-mirror-required');
  const reason = capability(id, getXenoTrialsFighterV96(player.id), getXenoTrialsFighterV96(other.id));
  if (reason) return answer(reason);
  if (!buildExhibitionConfigV233(selection, state)) return answer('invalid-owned-selection');
  return answer(null, selection);
}
export function getXenoTrialsAdvancedTrainingConfigV235(id, state, supplied = {}) {
  if (oldId(id)) return getXenoTrialsAdvancedTrainingConfigV234(id, state, supplied);
  const choice = getXenoTrialsAdvancedTrainingSelectionV235(id, state, supplied);
  return choice.available ? buildExhibitionConfigV233(choice.selection, state) : null;
}

const actor = (match, side) => match.fighters?.find(fighter => fighter.side === side);
const active = match => !match.paused && match.phase === 'active' && !match.result && !match.presentation?.blocksSimulation;
const releaseKeys = ['guard', 'parry', 'antiAir', 'light', 'heavy', 'special', 'super', 'evade', 'crouch', 'signature2', 'signature3', 'tag', 'assist'];
const released = input => !releaseKeys.some(key => input?.[key] === true);
export function isXenoTrialsTrainingMirrorV235(match) {
  const config = match?.config, exhibition = config?.exhibitionV232;
  if (!exhibition || exhibition.mode !== 'duel' || exhibition.assists || exhibition.clashV233 || match.tagV232
    || config.activityV119 || config.hordeV180 || config.operationV188 || config.coopV234 || config.rulesV119?.noSpecial
    || config.rulesV119?.initialHp != null || config.rulesV119?.specialLockSeconds
    || ['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232', 'training', 'trainingV164'].some(key => config[key])) return false;
  const player = actor(match, 'player'), other = actor(match, 'opponent');
  return Boolean(player && other && player.id === other.id && player.variant === other.variant);
}
function matches(entry, match) {
  return isXenoTrialsTrainingMirrorV235(match) && capability(entry.id, getXenoTrialsFighterV96(actor(match,'player').id),
    getXenoTrialsFighterV96(actor(match,'opponent').id)) === null;
}
const cleanMelee = match => !['projectiles', 'acidDropsV152', 'acidPoolsV152']
  .some(key => match[key]?.some(effect => effect.owner === 'player'));

/** Read-only native witness observer; the optional teacher emits ordinary
 * controls, including genuine jumps and ground-grab chords. It grants no HP,
 * stamina, meter, timer, hit, reward, animation or progression receipt. */
export function createXenoTrialsAdvancedTrainingObserverV235(id, match, { coach = true } = {}) {
  if (oldId(id)) return createXenoTrialsAdvancedTrainingObserverV234(id, match, { coach });
  const entry = XENO_TRIALS_NEW_ADVANCED_TRAINING_V235.find(row => row.id === id);
  if (!entry || !matches(entry, match)) return null;
  let index = 0, state = 'active', lastEvent = match.serial || 0, lastTick = match.tick || 0;
  let elapsedTicks = 0, releaseRequired = false, retryCue = '', due = null, parry = null, holdId = null;
  let airborne = actor(match, 'opponent').y > 0, flight = 0, hitFlight = 0, lastAntiAir = null;
  let previousAttackId = actor(match, 'player').attack?.id, previousAttackHit = actor(match, 'player').attack?.hit === true;
  const advance = () => { if (++index === entry.objectives.length) state = 'complete'; };
  const retryNeeded = cue => { if (state === 'active') { state = 'retry'; retryCue = cue; } };
  function opponentInput() {
    if (!coach) return undefined;
    if (!active(match) || state !== 'active' || releaseRequired || match.grappleV153) return {};
    if (id === 'parry-punish' && index > 0 || id === 'grab-escape' && index > 0) return {};
    const own = actor(match, 'player'), other = actor(match, 'opponent');
    if (!own || !other || other.y > 0 || other.attack || other.stun > 0 || own.y > 0) return {};
    const gap = getXenoTrialsBodyGapV105(other, own, other.facing);
    const ownDefinition = getXenoTrialsFighterV96(own.id), otherDefinition = getXenoTrialsFighterV96(other.id);
    const reach = id === 'parry-punish' ? Math.min(spec(ownDefinition, 'light').reach * ownDefinition.reach,
      spec(otherDefinition, 'heavy').reach * otherDefinition.reach) : spec(ownDefinition, 'anti-air')?.reach * ownDefinition.reach;
    const approach = id === 'grab-escape' ? 4 : Math.max(0, Math.min(18, reach - 2));
    if (gap > approach) { due = null; return other.x > own.x ? { left: true } : { right: true }; }
    due ??= match.tick + 72;
    if (match.tick < due || other.specialCooldown > 0) return {};
    due = match.tick + (id === 'anti-air-intercept' ? 108 : 144);
    return id === 'parry-punish' ? { heavy: true } : id === 'anti-air-intercept' ? { jump: true } : { guard: true, heavy: true };
  }
  function observe(playerInput = {}, activeTick = false) {
    const tick = match.tick || 0, beforeTick = lastTick, freshTick = tick > beforeTick;
    const rows = (match.events || []).filter(row => row.id > lastEvent);
    lastEvent = Math.max(lastEvent, match.serial || 0, ...rows.map(row => row.id));
    lastTick = Math.max(lastTick, tick);
    const player = actor(match, 'player'), other = actor(match, 'opponent');
    const ownAttack = player?.attack;
    const freshContact = ownAttack?.hit === true && (ownAttack.id !== previousAttackId || !previousAttackHit);
    previousAttackId = ownAttack?.id; previousAttackHit = ownAttack?.hit === true;
    const tookOff = other?.y > 0 && other.vy > 0 && !airborne && other.previousInput.jump === true;
    const landed = airborne && other?.y === 0;
    airborne = other?.y > 0;
    if (state !== 'active' || !activeTick || !freshTick || match.paused || match.presentation?.blocksSimulation) return;
    if (match.phase !== 'active') { if (match.result || match.phase === 'round-over') retryNeeded('Combat terminé : relancez l’atelier.'); return; }
    elapsedTicks += tick - beforeTick;
    if (elapsedTicks > entry.timeoutTicks) { retryNeeded('Temps de l’atelier écoulé : recommencez avec des commandes relâchées.'); return; }
    if (releaseRequired) { if (!released(playerInput)) return; releaseRequired = false; }
    if (id === 'anti-air-intercept') {
      if (tookOff) { flight = tick; if (index === 0) advance(); }
      if (landed && flight > hitFlight && index > 0) retryNeeded('Interception manquée : recommencez au saut du miroir.');
    }
    for (const row of rows) {
      if (state !== 'active' || row.tick <= beforeTick || row.tick > tick) continue;
      if (id === 'parry-punish') {
        if (index === 0 && row.type === 'parry-v208' && row.side === 'player' && row.attacker === 'opponent'
          && validXenoTrialsParryEventV208(match, row)
          && match.events.some(witness => witness.id === row.attackIdV208 + 1 && witness.kind === 'heavy' && witness.side === 'opponent')) {
          parry = { id: row.id, tick: row.tick, attackId: row.attackIdV208 }; advance(); releaseRequired = true;
        } else if (index === 1 && !releaseRequired && row.type === 'hit' && row.attacker === 'player' && row.side === 'opponent'
          && row.damage > 0 && row.tick > parry.tick && row.tick - parry.tick < XENO_TRIALS_PARRY_V208.openingTicks
          && freshContact && ownAttack?.kind === 'light' && cleanMelee(match)
          && !rows.some(otherRow => otherRow.type === 'parry-v208' && otherRow.attacker === 'player' && otherRow.attackIdV208 === ownAttack.id)) advance();
      } else if (id === 'anti-air-intercept') {
        if ((index === 1 || index === 2) && row.type === 'hit' && row.attacker === 'player' && row.side === 'opponent'
          && row.damage > 0 && flight > hitFlight && airborne && freshContact && ownAttack?.kind === 'anti-air'
          && ownAttack.id !== lastAntiAir && cleanMelee(match)) {
          hitFlight = flight; lastAntiAir = ownAttack.id; advance(); if (state === 'active') releaseRequired = true;
        }
      } else if (id === 'grab-escape') {
        const grab = getXenoTrialsGroundGrabPairV212(getXenoTrialsFighterV96(other.id), getXenoTrialsFighterV96(player.id));
        if (index === 0 && row.type === 'grapple-start-v153' && row.side === 'player' && row.attacker === 'opponent'
          && row.grabIdV212 === grab.id && match.grappleV153?.id === row.grappleId) { holdId = row.grappleId; advance(); }
        if (index === 1 && row.type === 'grapple-end-v153' && row.grappleId === holdId && row.side === 'player'
          && row.attacker === 'opponent' && row.grabIdV212 === grab.id) {
          if (row.reason === 'escaped' && player.stats.grappleEscapesV153 > 0) { advance(); releaseRequired = true; }
          else retryNeeded('Prise interrompue ou maintien incomplet : recommencez et maintenez Garde après la capture.');
        }
      }
    }
    if (id === 'parry-punish' && index === 1 && tick - parry.tick >= XENO_TRIALS_PARRY_V208.openingTicks)
      retryNeeded('Ouverture de parade écoulée : recommencez et répondez après le relâchement.');
    if (id === 'grab-escape' && index === 2 && !releaseRequired && released(playerInput)
      && !match.grappleV153 && !player.attack && player.stun <= 0 && !player.guard) advance();
  }
  function retry() {
    if (state !== 'retry' || !active(match)) return false;
    index = 0; state = 'active'; elapsedTicks = 0; retryCue = ''; releaseRequired = true; due = null;
    parry = null; holdId = null; flight = hitFlight = 0; lastAntiAir = null;
    airborne = actor(match, 'opponent').y > 0;
    previousAttackId = actor(match, 'player').attack?.id; previousAttackHit = actor(match, 'player').attack?.hit === true;
    lastEvent = match.serial || 0; lastTick = match.tick || 0;
    return true;
  }
  function view() {
    const other = actor(match, 'opponent');
    const cue = releaseRequired ? 'RELÂCHEZ LES COMMANDES'
      : id === 'parry-punish' ? index === 0
        ? other.attack?.kind === 'heavy' ? 'FRAPPE LOURDE EN PRÉPARATION · PAREZ AU CONTACT' : 'ATTENDEZ LA FRAPPE DU MIROIR'
        : 'OUVERTURE · FRAPPE LÉGÈRE'
        : id === 'anti-air-intercept' ? airborne && flight > hitFlight ? 'CONTACT EN L’AIR · ANTI-AIR' : 'ATTENDEZ LE PROCHAIN SAUT'
          : index === 0 ? 'LAISSEZ LE MIROIR SAISIR AU SOL' : index === 1 ? 'MAINTENEZ GARDE JUSQU’AU DÉGAGEMENT' : 'RELÂCHEZ ET RETROUVEZ LE NEUTRE';
    return freeze({ id, title: entry.title, briefing: entry.briefing, objectives: [...entry.objectives], index, state,
      elapsedTicks, retryCue, releaseRequired, meter: actor(match, 'player')?.superMeterV148 || 0, meterCost: null,
      cue, marker: entry.marker, credits: 0, xp: 0, canonExact: false });
  }
  return { opponentInput, observe, view, retry,
    completion: () => state === 'complete' ? freeze({ id, marker: entry.marker, credits: 0, xp: 0 }) : null };
}
