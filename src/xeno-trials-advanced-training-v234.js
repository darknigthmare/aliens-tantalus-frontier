import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233 } from './xeno-trials-exhibition-ui-v233.js';
import { getXenoTrialsAssistProfilesV233 } from './xeno-trials-assist-profiles-v233.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { XENO_TRIALS_SUPER_METER_V148 } from './xeno-trials-supers-v148.js';

// These workshops observe ordinary exhibitions. They grant no fighter, meter,
// combat modifier or reward, and never attach practice/training fields to config.
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const copy = value => JSON.parse(JSON.stringify(value));
const drill = (id, title, briefing, objectives, mode, profile = null) => freeze({
  id, title, briefing, objectives, mode, profile, marker: `advanced-${id}-v234`, credits: 0, xp: 0,
  timeoutTicks: 14400, canonExact: false,
});
export const XENO_TRIALS_ADVANCED_TRAINING_V234 = freeze([
  drill('tag-return', 'Relais et retour',
    'Au sol et sans autre action, appelez votre partenaire. Relâchez la commande, attendez la récupération du relais, puis revenez au premier spécimen.',
    ['Effectuer un relais manuel au neutre', 'Revenir au premier spécimen après récupération'], 'tag'),
  drill('heavy-assist', 'Soutien lourd',
    'Touchez la cible pour gagner réellement 35 unités de jauge. Relâchez vos commandes puis appelez le soutien lourd et laissez sa frappe atteindre la cible.',
    ['Gagner 35 unités par des touches réelles', 'Appeler le soutien lourd pour 35 unités', 'Toucher avec la frappe du partenaire'], 'tag', 'heavy'),
  drill('clash-timing', 'Impulsion synchronisée',
    'Approchez de la cible et engagez une frappe lourde. Le partenaire pédagogique répond avec sa propre frappe lourde. Relâchez puis donnez une impulsion légère au repère. La séparation automatique reste disponible.',
    ['Engager une confrontation de deux frappes lourdes', 'Résoudre une impulsion acceptée au repère'], 'duel'),
  drill('projectile-assist', 'Soutien à distance',
    'Choisissez un partenaire possédé dont le propre kit projette à distance. Gagnez 45 unités avec vos touches, appelez le soutien, puis observez son projectile réel et son impact.',
    ['Gagner 45 unités par des touches réelles', 'Appeler le soutien à distance pour 45 unités', 'Déployer le projectile natif du partenaire', 'Toucher avec ce projectile'], 'tag', 'special'),
]);
export const getXenoTrialsAdvancedTrainingV234 = id => XENO_TRIALS_ADVANCED_TRAINING_V234.find(entry => entry.id === id) || null;

/** Owned defaults are presentation choices, not loans. A supplied invalid
 * identity fails closed at the ordinary exhibition boundary. */
export function getXenoTrialsAdvancedTrainingSelectionV234(id, state, supplied = {}) {
  const entry = getXenoTrialsAdvancedTrainingV234(id), catalog = getXenoTrialsExhibitionCatalogV232(state);
  const answer = (reason, selection = null) => ({ available: reason === null, reason, selection,
    catalog: copy(catalog), projectileCandidates: catalog.filter(member =>
      getXenoTrialsAssistProfilesV233(member.id).some(profile => profile.id === 'special')).map(copy) });
  if (!entry) return answer('unknown-workshop');
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied)) return answer('invalid-owned-selection');
  const first = catalog.find(member => member.id === 'warrior') || catalog[0];
  if (!first) return answer('owned-fighter-required');
  const second = catalog.find(member => member.id === 'runner' && member.id !== first.id)
    || catalog.find(member => member.id !== first.id);
  if (entry.mode === 'tag' && !second) return answer('owned-partner-required');
  const projectile = catalog.find(member => member.id !== first.id
    && getXenoTrialsAssistProfilesV233(member.id).some(profile => profile.id === 'special'));
  // If the sole eligible projectile is first, use another owned fighter as lead.
  const anyProjectile = catalog.find(member => getXenoTrialsAssistProfilesV233(member.id).some(profile => profile.id === 'special'));
  if (entry.profile === 'special' && !anyProjectile) return answer('owned-projectile-partner-required');
  const lead = entry.profile === 'special' && !projectile ? second : first;
  const reserve = entry.profile === 'special' ? projectile || anyProjectile : second;
  const selection = { mode: entry.mode, controls: 'cpu', assists: Boolean(entry.profile),
    player0: lead.value, player1: reserve?.value, opponent0: entry.mode === 'duel' ? lead.value : first.value,
    opponent1: second?.value, stageId: 'containment-deck', difficulty: 'easy',
    roundsToWin: 1, roundSeconds: 180, seed: 234, record: false,
    ...supplied,
    // The lesson owns its format, action and duration; caller owns identities
    // and the optional timing accessibility mode, through normal validation.
    mode: entry.mode, assists: Boolean(entry.profile), roundSeconds: 180,
    assistPlayer: entry.profile || 'light', assistOpponent: 'light',
    clash: id === 'clash-timing' ? supplied.clash ?? 'timing' : 'off' };
  if (id === 'clash-timing' && !['timing', 'auto'].includes(selection.clash)) return answer('clash-mode-required');
  // A mirror partner shares startup, strike band and stature with the learner;
  // arbitrary mixed kits may never produce reciprocal native heavy contacts.
  if (id === 'clash-timing') {
    selection.opponent0 = supplied.opponent0 ?? selection.player0;
    if (selection.opponent0 !== selection.player0) return answer('matching-owned-heavy-required');
  }
  if (!buildExhibitionConfigV233(selection, state)) return answer('invalid-owned-selection');
  return answer(null, selection);
}

export function getXenoTrialsAdvancedTrainingConfigV234(id, state, supplied = {}) {
  const prepared = getXenoTrialsAdvancedTrainingSelectionV234(id, state, supplied);
  return prepared.available ? buildExhibitionConfigV233(prepared.selection, state) : null;
}

const actor = (match, side) => match.fighters?.find(fighter => fighter.side === side);
const controlsReleased = input => !['light', 'heavy', 'special', 'super', 'tag', 'assist'].some(key => input?.[key] === true);
const active = match => !match.paused && match.phase === 'active' && !match.presentation?.blocksSimulation && !match.result;
function matches(entry, match) {
  const config = match?.config, exhibition = config?.exhibitionV232;
  if (!exhibition || exhibition.mode !== entry.mode || config.activityV119 || config.hordeV180 || config.operationV188
    || ['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232', 'training', 'trainingV164'].some(key => config[key])) return false;
  if (entry.profile) return exhibition.assists === true && exhibition.assistProfilesV233?.player === entry.profile
    && match.tagV232?.teams?.player?.members?.length === 2;
  return entry.mode === 'tag' ? exhibition.assists !== true && Boolean(match.tagV232?.teams?.player)
    : ['timing', 'auto'].includes(exhibition.clashV233?.mode);
}

/** Observe once after each real fixed step; inactive calls consume stale
 * receipts without progress. The match is read-only, including HP/stat/meter.
 * opponentInput is an optional teacher that issues ordinary controls only.
 * Pass {coach:false} when two local operators cooperate instead. */
export function createXenoTrialsAdvancedTrainingObserverV234(id, match, { coach = true } = {}) {
  const entry = getXenoTrialsAdvancedTrainingV234(id);
  if (!entry || !matches(entry, match)) return null;
  let index = 0, state = 'active', lastEvent = match.serial || 0, lastTick = match.tick || 0;
  let elapsedTicks = 0, retryCue = '', heldHeavy = false, releaseRequired = false;
  let deployment = null, attackId = null, clashId = null, manualTarget = null, earnedHitMeter = 0;
  let initialMember = actor(match, 'player')?.instanceIdV232;
  const advance = () => { if (++index === entry.objectives.length) state = 'complete'; };
  const retryNeeded = cue => { if (state === 'active') { state = 'retry'; retryCue = cue; } };
  function opponentInput(playerInput = {}) {
    if (!coach) return undefined;
    if (!active(match) || state !== 'active' || releaseRequired) return {};
    if (id !== 'clash-timing' || match.clashV233?.active) return {};
    const own = actor(match, 'player'), other = actor(match, 'opponent');
    if (!own || !other) return {};
    const gap = getXenoTrialsBodyGapV105(other, own, other.facing);
    const fresh = playerInput.heavy === true && !heldHeavy;
    heldHeavy = playerInput.heavy === true;
    const specs = [own, other].map(fighter => getXenoTrialsAttackV147(getXenoTrialsFighterV96(fighter.id), 'heavy', XENO_TRIALS_ATTACKS_V96.heavy));
    if (gap > Math.min(...specs.map((spec, slot) => spec.reach * getXenoTrialsFighterV96([own, other][slot].id).reach)) - 2)
      return other.x > own.x ? { left: true } : { right: true };
    return fresh && !own.attack && !other.attack && own.stun <= 0 && other.stun <= 0
      && !own.guard && !other.guard && own.y === 0 && other.y === 0 ? { heavy: true } : {};
  }
  function observe(playerInput = {}, activeTick = false) {
    const tick = match.tick || 0, previousTick = lastTick, freshTick = tick > previousTick;
    const rows = (match.events || []).filter(event => event.id > lastEvent);
    lastEvent = Math.max(lastEvent, match.serial || 0, ...rows.map(event => event.id));
    const elapsed = Math.max(0, tick - lastTick); lastTick = Math.max(lastTick, tick);
    if (state === 'active' && rows.some(event => event.type === 'clash-end-v233' && event.instanceId === clashId
      && ['pause', 'interrupted', 'controller-change'].includes(event.reason)))
      retryNeeded('Confrontation interrompue : relâchez les commandes puis recommencez.');
    if (state === 'active' && rows.some(event => event.type === 'assist-end-v232' && event.instanceId === deployment
      && ['inactive', 'team-inactive', 'reserve-ko'].includes(event.reason)))
      retryNeeded('Soutien interrompu : relâchez les commandes puis recommencez.');
    if (state !== 'active' || !activeTick || !freshTick || match.paused || match.presentation?.blocksSimulation) return;
    if (match.phase !== 'active' && !match.result && match.phase !== 'round-over') return;
    elapsedTicks += elapsed;
    if (releaseRequired) { if (controlsReleased(playerInput)) releaseRequired = false; else return; }
    if (elapsedTicks > entry.timeoutTicks) { retryNeeded('Temps de l’atelier écoulé : recommencez avec des commandes relâchées.'); return; }
    const player = actor(match, 'player');
    for (const event of rows) {
      if (event.tick <= previousTick || event.tick > tick || state !== 'active') continue;
      if (id === 'tag-return') {
        if (event.type === 'tag-start-v232' && event.side === 'player') manualTarget = event.toMemberV232;
        if (event.type === 'tag-change-v232' && event.side === 'player' && event.toMemberV232 === manualTarget) {
          if (index === 0 && event.fromMemberV232 === initialMember && event.toMemberV232 !== initialMember) advance();
          else if (index === 1 && event.toMemberV232 === initialMember) advance();
          manualTarget = null;
        }
      } else if (entry.profile) {
        if (event.type === 'hit' && event.attacker === 'player' && event.damage > 0
          && (!event.attackerInstanceV232 || event.attackerInstanceV232 === player.instanceIdV232))
          earnedHitMeter += Math.round(event.damage * XENO_TRIALS_SUPER_METER_V148.dealt * 100) / 100;
        const cost = entry.profile === 'heavy' ? 35 : 45;
        if (index === 0 && earnedHitMeter >= cost && player.superMeterV148 >= cost) advance();
        if (event.type === 'assist-start-v232' && event.side === 'player' && index === 1
          && event.profileV233 === entry.profile && event.meterCost === cost
          && Math.abs(event.meterBefore - event.meterAfter - cost) < .001) {
          deployment = event.instanceId; advance();
        }
        if (event.type === 'assist-attack-v232' && event.side === 'player' && event.instanceId === deployment
          && event.kind === (entry.profile === 'heavy' ? 'heavy' : 'special')) attackId = event.attackId;
        if (event.type === 'assist-contact-v232' && event.side === 'player' && event.instanceId === deployment
          && event.attackId === attackId && event.hits > 0 && event.damage > 0
          && index === (entry.profile === 'heavy' ? 2 : 3)) advance();
        if (event.type === 'assist-end-v232' && event.side === 'player' && event.instanceId === deployment
          && state === 'active' && index >= 2) retryNeeded('Le soutien n’a pas touché : rapprochez la cible et recommencez après récupération.');
      } else if (id === 'clash-timing') {
        if (event.type === 'clash-start-v233' && index === 0) { clashId = event.instanceId; advance(); }
        if (event.type === 'clash-end-v233' && event.instanceId === clashId && index === 1) {
          if (['timing', 'tie'].includes(event.reason) && event.responses?.player?.status === 'accepted') advance();
          else retryNeeded('Impulsion non validée : relâchez puis recommencez au repère.');
        }
      }
    }
    if (entry.profile === 'special' && index === 2 && deployment && attackId
      && match.projectiles?.some(shot => shot.owner === 'player' && shot.ownerAssistInstanceV233 === deployment
        && shot.assistOwnerInstanceV233 === player.instanceIdV232 && shot.life > 0)) advance();
    if (match.result && state === 'active') retryNeeded('Combat terminé : relancez l’atelier.');
  }
  function view() {
    const cost = entry.profile === 'heavy' ? 35 : entry.profile === 'special' ? 45 : null;
    return freeze({ id, title: entry.title, briefing: entry.briefing, objectives: [...entry.objectives], index, state,
      elapsedTicks, retryCue, releaseRequired, meter: actor(match, 'player')?.superMeterV148 || 0, meterCost: cost,
      earnedHitMeter: Math.round(earnedHitMeter * 100) / 100,
      cue: releaseRequired ? 'RELÂCHEZ LES COMMANDES' : id === 'clash-timing' && match.clashV233?.active
        ? match.clashV233.active.phase === 'cue' ? 'ATTENDEZ LE REPÈRE' : 'IMPULSION LÉGÈRE AU REPÈRE'
        : id === 'tag-return' && index === 1 ? 'RELÂCHEZ, ATTENDEZ LA RÉCUPÉRATION, PUIS RELAYEZ'
          : entry.profile && index === 0 ? `GAGNEZ ${cost} UNITÉS AVEC VOS TOUCHES` : '',
      marker: entry.marker, credits: 0, xp: 0, canonExact: false });
  }
  function retry() {
    if (state !== 'retry' || !active(match)) return false;
    index = 0; state = 'active'; elapsedTicks = 0; retryCue = ''; heldHeavy = false; releaseRequired = true;
    deployment = null; attackId = null; clashId = null; manualTarget = null; earnedHitMeter = 0;
    initialMember = actor(match, 'player')?.instanceIdV232;
    lastEvent = match.serial || 0; lastTick = match.tick || 0;
    return true;
  }
  return { opponentInput, observe, view, retry,
    completion: () => state === 'complete' ? freeze({ id, marker: entry.marker, credits: 0, xp: 0 }) : null };
}
