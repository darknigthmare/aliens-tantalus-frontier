import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233 } from './xeno-trials-exhibition-ui-v233.js';
import { getXenoTrialsAdvancedTrainingSelectionV240, getXenoTrialsAdvancedTrainingConfigV240,
  createXenoTrialsAdvancedTrainingObserverV240 } from './xeno-trials-model-training-v240.js';

export const XENO_TRIALS_LOW_DEFENSE_ID_V243 = 'low-guard-punish';
export const XENO_TRIALS_LOW_DEFENSE_V243 = Object.freeze({ id: XENO_TRIALS_LOW_DEFENSE_ID_V243,
  title: 'Garde basse · punition', timeoutTicks: 14400, credits: 0, xp: 0, canonExact: false,
  briefing: 'Bloquez la frappe basse du miroir en garde accroupie, relâchez puis touchez en légère pendant la récupération de cette même frappe. Retrouvez ensuite le neutre. Les PV, l’endurance et la jauge restent ceux du combat ordinaire.',
  objectives: Object.freeze(['Bloquer une frappe basse avec Garde + Accroupissement.', 'Relâcher toutes les commandes.',
    'Toucher en légère pendant la récupération de cette même frappe basse.', 'Retrouver le neutre un court instant après la récupération.']) });
const receipts = new WeakMap();
const actor = (match, side) => match?.fighters?.find(row => row.side === side);
const active = match => match?.phase === 'active' && !match.paused && !match.result && !match.presentation?.blocksSimulation;
const keys = ['left', 'right', 'jump', 'crouch', 'evade', 'guard', 'parry', 'light', 'heavy', 'special', 'super',
  'antiAir', 'signature2', 'signature3', 'tag', 'assist'];
const released = input => !keys.some(key => input?.[key] === true);
const clean = match => !['projectiles', 'acidDropsV152', 'acidPoolsV152'].some(key => match[key]?.length);
const spec = (definition, kind) => getXenoTrialsAttackV147(definition, kind, XENO_TRIALS_ATTACKS_V96[kind]);

/** Compatibility projection only: no additional roster, power or per-model certificate. */
export function getXenoTrialsLowDefenseCapabilityV243(id) {
  const definition = getXenoTrialsFighterV96(id);
  if (!definition || definition.id !== id) return null;
  const low = spec(definition, 'low'), light = spec(definition, 'light');
  const guardCost = low?.damage * .82 * (id === 'defender' ? .75 : id === 'synth-containment' ? .65 : 1);
  if (!low || !light || low.contactBandV207 !== 'low' || low.unblockableV151
    || ![low.startup, low.active, low.recovery, low.cost, light.startup, light.cost, guardCost].every(Number.isFinite)
    || low.recovery <= light.startup + 2 / 120 || low.cost > definition.stamina
    || guardCost + light.cost + 5 > definition.stamina || Math.min(low.reach, light.reach) * definition.reach <= low.push * .25 + 2)
    return null;
  return { definition, low, light, guardCost };
}
export function getXenoTrialsLowDefenseSelectionV243(state, supplied = {}) {
  const catalog = getXenoTrialsExhibitionCatalogV232(state);
  const answer = (reason, selection = null) => ({ available: reason === null, reason, selection, catalog,
    workshop: XENO_TRIALS_LOW_DEFENSE_V243 });
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied)) return answer('invalid-owned-selection');
  const first = catalog.find(row => row.id === 'warrior') || catalog[0];
  if (!first) return answer('owned-fighter-required');
  const member = catalog.find(row => row.value === (supplied.player0 ?? first.value));
  if (!member) return answer('invalid-owned-selection');
  if (supplied.opponent0 !== undefined && supplied.opponent0 !== member.value) return answer('matching-owned-mirror-required');
  const defenseDummy = supplied.defenseDummy ?? 'coach';
  if (!['coach', 'local'].includes(defenseDummy)) return answer('native-dummy-required');
  if (!getXenoTrialsLowDefenseCapabilityV243(member.id)) return answer('native-low-punish-required');
  const selection = { ...supplied, mode: 'duel', controls: defenseDummy === 'local' ? 'local' : 'cpu', defenseDummy,
    player0: member.value, opponent0: member.value, assists: false, clash: 'off', roundsToWin: 1,
    roundSeconds: 180, seed: 243, record: false, stageId: 'containment-deck', difficulty: 'easy' };
  return buildExhibitionConfigV233(selection, state) ? answer(null, selection) : answer('invalid-owned-selection');
}
export function getXenoTrialsLowDefenseConfigV243(state, supplied = {}) {
  const result = getXenoTrialsLowDefenseSelectionV243(state, supplied);
  return result.available ? buildExhibitionConfigV233(result.selection, state) : null;
}
export function getXenoTrialsAdvancedTrainingSelectionV243(id, state, supplied = {}) {
  return id === XENO_TRIALS_LOW_DEFENSE_ID_V243 ? getXenoTrialsLowDefenseSelectionV243(state, supplied)
    : getXenoTrialsAdvancedTrainingSelectionV240(id, state, supplied);
}
export function getXenoTrialsAdvancedTrainingConfigV243(id, state, supplied = {}) {
  return id === XENO_TRIALS_LOW_DEFENSE_ID_V243 ? getXenoTrialsLowDefenseConfigV243(state, supplied)
    : getXenoTrialsAdvancedTrainingConfigV240(id, state, supplied);
}
function admitted(match) {
  const config = match?.config, exhibition = config?.exhibitionV232;
  if (!exhibition || exhibition.mode !== 'duel' || !['cpu', 'local'].includes(exhibition.controls)
    || exhibition.assists || exhibition.clashV233 || match.tagV232 || match.tick !== 0 || match.result
    || config.activityV119 || config.hordeV180 || config.operationV188 || config.coopV234 || config.rulesV119?.noSpecial
    || config.rulesV119?.initialHp != null || config.rulesV119?.specialLockSeconds
    || config.rulesV119?.goal !== 'eliminate' || config.rulesV119?.timeLimitSeconds != null
    || ['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232', 'training', 'trainingV164']
      .some(key => config[key])) return null;
  const player = actor(match, 'player'), other = actor(match, 'opponent');
  if (!player || !other || player.id !== other.id || player.variant !== other.variant) return null;
  const capability = getXenoTrialsLowDefenseCapabilityV243(player.id);
  if (!capability || ![player, other].every(row => row.hp === capability.definition.hp
    && row.stamina === capability.definition.stamina && !row.attack && !row.superMeterV148 && row.y === 0)) return null;
  return capability;
}

/** Native observer and P2 controls only. Retained attack references are read-only:
 * fighterStep advances both ages before applyImpact clears the target attack. */
export function createXenoTrialsLowDefenseObserverV243(match, { coach = true, isCurrentOwner = () => true } = {}) {
  const capability = admitted(match);
  if (!capability) return null;
  const { definition, low, light } = capability, player = actor(match, 'player'), other = actor(match, 'opponent');
  const variant = player.variant ?? null;
  const owner = () => isCurrentOwner() === true && actor(match, 'player') === player && actor(match, 'opponent') === other
    && player.id === definition.id && other.id === definition.id
    && (player.variant ?? null) === variant && (other.variant ?? null) === variant;
  const teaching = coach && match.config.exhibitionV232.controls !== 'local';
  let state = 'active', index = 0, elapsedTicks = 0, neutralTicks = 0, retryCue = '', due = null;
  let lastTick = match.tick, lastEvent = match.serial || 0, previousOther = other.attack, previousOwn = player.attack;
  let previousOtherHit = false, previousOwnHit = false, blocked = null, releasedTick = null, punish = null, lightRef = null;
  const liveOwner = () => { if (!owner()) { stop(); return false; } return state !== 'stopped'; };
  const fail = cue => { if (state === 'active') { state = 'retry'; retryCue = cue; } };
  function opponentInput() {
    if (!teaching) return undefined;
    if (!liveOwner() || !active(match) || state !== 'active' || index > 0 || other.attack || other.stun > 0
      || player.y > 0 || other.y > 0) return {};
    const gap = getXenoTrialsBodyGapV105(other, player, other.facing);
    const approach = Math.min(12, Math.min(low.reach, light.reach) * definition.reach - low.push * .25 - 2);
    if (gap > approach) { due = null; return other.x > player.x ? { left: true } : { right: true }; }
    due ??= match.tick + 72;
    return match.tick >= due ? { crouch: true, light: true } : {};
  }
  function observe(input = {}, activeTick = true) {
    const tick = match.tick, fresh = tick > lastTick;
    const rows = match.events.filter(row => row.id > lastEvent);
    const oldOther = previousOther, ownAttack = player.attack, otherAttack = other.attack;
    const freshLow = otherAttack?.kind === 'low' && otherAttack.hit === true
      && (otherAttack !== previousOther || !previousOtherHit);
    const freshLight = ownAttack?.kind === 'light' && ownAttack.hit === true
      && (ownAttack !== previousOwn || !previousOwnHit);
    lastEvent = Math.max(lastEvent, match.serial || 0); lastTick = tick;
    previousOther = otherAttack; previousOtherHit = otherAttack?.hit === true;
    previousOwn = ownAttack; previousOwnHit = ownAttack?.hit === true;
    if (!liveOwner()) return;
    if (state !== 'active') return;
    if (match.result || player.hp <= 0 || other.hp <= 0) { fail('Combat terminé : recommencez depuis un combat ordinaire.'); return; }
    if (!activeTick || !fresh || !active(match)) return;
    elapsedTicks++;
    if (elapsedTicks > XENO_TRIALS_LOW_DEFENSE_V243.timeoutTicks) { fail('Temps pédagogique écoulé.'); return; }
    if (!clean(match)) { fail('Une autre source de contact est active : recommencez.'); return; }
    if (rows.some(row => ['hit', 'guard-break'].includes(row.type) && row.side === 'player')) {
      fail('Frappe reçue : gardez face au miroir en restant accroupi.'); return;
    }
    if (index === 0) {
      if (ownAttack) { fail('Attendez et bloquez d’abord la frappe basse du miroir.'); return; }
      const block = rows.find(row => row.type === 'block' && row.side === 'player' && row.attacker === 'opponent');
      if (block && freshLow && input.guard === true && input.crouch === true && player.guard && player.movesetV207?.low
        && player.facing === -otherAttack.facing && match.events.some(row => row.id === otherAttack.id + 1
          && row.type === 'attack' && row.kind === 'low' && row.side === 'opponent')) {
        blocked = { ref: otherAttack, id: otherAttack.id, eventId: block.id, tick, age: otherAttack.age }; index = 1;
      } else if (rows.some(row => ['hit', 'block', 'parry-v208'].includes(row.type) && row.attacker === 'player'))
        fail('Attendez et bloquez d’abord la frappe basse du miroir.');
      return;
    }
    if (index <= 2 && (oldOther !== blocked.ref || blocked.ref.id !== blocked.id
      || blocked.ref.age >= low.startup + low.active + low.recovery
      || otherAttack && otherAttack !== blocked.ref)) {
      fail('Récupération de la frappe bloquée terminée ou interrompue : recommencez.'); return;
    }
    if (index === 1) {
      if (released(input) && !player.attack && !player.guard && !player.movesetV207?.low) { releasedTick = tick; index = 2; }
      else if (player.attack) fail('Relâchez avant de préparer la légère.');
      return;
    }
    if (index === 2) {
      if (ownAttack && !lightRef) {
        if (ownAttack.kind !== 'light' || ownAttack.id <= blocked.id || tick <= releasedTick) {
          fail('Préparez une nouvelle légère après le relâchement.'); return;
        }
        lightRef = ownAttack;
      }
      const contact = rows.find(row => row.type === 'hit' && row.attacker === 'player' && row.side === 'opponent' && row.damage > 0);
      if (contact && freshLight && ownAttack === lightRef && oldOther === blocked.ref && !otherAttack
        && blocked.ref.age >= low.startup + low.active && blocked.ref.age < low.startup + low.active + low.recovery
        && match.events.some(row => row.id === ownAttack.id + 1 && row.type === 'attack' && row.kind === 'light' && row.side === 'player')) {
        punish = { id: ownAttack.id, eventId: contact.id, tick, age: blocked.ref.age }; index = 3;
      } else if (contact || rows.some(row => row.type === 'block' && row.side === 'opponent') || lightRef && !ownAttack)
        fail('La légère doit toucher pendant la récupération de la frappe basse bloquée.');
      return;
    }
    const neutral = released(input) && !player.attack && !other.attack && player.stun <= 0 && other.stun <= 0
      && !player.guard && !player.movesetV207?.low && !player.movesetV207?.evade && player.y === 0 && other.y === 0;
    neutralTicks = neutral ? neutralTicks + 1 : 0;
    if (neutralTicks >= 24) { index = 4; state = 'complete'; }
  }
  function retry() {
    if (!liveOwner() || state !== 'retry' || !active(match)) return false;
    state = 'active'; index = elapsedTicks = neutralTicks = 0; retryCue = ''; due = null;
    blocked = punish = lightRef = null; releasedTick = null;
    lastTick = match.tick; lastEvent = match.serial || 0; previousOther = other.attack; previousOwn = player.attack;
    previousOtherHit = other.attack?.hit === true; previousOwnHit = player.attack?.hit === true;
    return true;
  }
  function stop() { state = 'stopped'; blocked = punish = lightRef = null; }
  function completion() {
    if (!liveOwner() || state !== 'complete') return null;
    const receipt = Object.freeze({ id: XENO_TRIALS_LOW_DEFENSE_ID_V243, modelId: player.id, profileId: definition.profileId,
      variant: player.variant ?? null, nativeTicks: elapsedTicks, completedExercises: 4, credits: 0, xp: 0,
      lowAttackId: blocked.id, blockEventId: blocked.eventId, blockTick: blocked.tick, releasedTick,
      lightAttackId: punish.id, hitEventId: punish.eventId, punishTick: punish.tick, punishAge: punish.age, neutralTick: lastTick });
    receipts.set(receipt, () => liveOwner() && state === 'complete' && blocked?.id === receipt.lowAttackId
      && punish?.id === receipt.lightAttackId && lastTick === receipt.neutralTick);
    return receipt;
  }
  function view() {
    return Object.freeze({ ...XENO_TRIALS_LOW_DEFENSE_V243, index, state, elapsedTicks, retryCue,
      releaseRequired: index === 1, meter: player.superMeterV148 || 0, meterCost: null,
      cue: index === 0 ? other.attack?.kind === 'low' ? 'FRAPPE BASSE · GARDE + ACCROUPISSEMENT' : 'ATTENDEZ LA FRAPPE BASSE DU MIROIR'
        : index === 1 ? 'RELÂCHEZ LES COMMANDES' : index === 2 ? 'RÉCUPÉRATION ADVERSE · FRAPPE LÉGÈRE' : 'RELÂCHEZ ET RETROUVEZ LE NEUTRE' });
  }
  return { opponentInput, observe, retry, stop, completion, view };
}
export function validXenoTrialsLowDefenseCompletionV243(receipt, profile) {
  if (!receipt || !receipts.get(receipt)?.()) return false;
  const capability = getXenoTrialsLowDefenseCapabilityV243(receipt.modelId);
  return Boolean(capability && receipt.id === XENO_TRIALS_LOW_DEFENSE_ID_V243
    && receipt.profileId === capability.definition.profileId && receipt.credits === 0 && receipt.xp === 0
    && getXenoTrialsExhibitionCatalogV232(profile).some(member => member.id === receipt.modelId && member.variant === receipt.variant)
    && Number.isSafeInteger(receipt.nativeTicks) && receipt.nativeTicks > 0 && receipt.nativeTicks <= 14400
    && receipt.completedExercises === 4 && receipt.blockTick < receipt.releasedTick && receipt.releasedTick < receipt.punishTick
    && receipt.neutralTick >= receipt.punishTick + 24 && receipt.lightAttackId > receipt.lowAttackId
    && receipt.punishAge >= capability.low.startup + capability.low.active
    && receipt.punishAge < capability.low.startup + capability.low.active + capability.low.recovery);
}
export function createXenoTrialsAdvancedTrainingObserverV243(id, match, options = {}) {
  return id === XENO_TRIALS_LOW_DEFENSE_ID_V243 ? createXenoTrialsLowDefenseObserverV243(match, options)
    : createXenoTrialsAdvancedTrainingObserverV240(id, match, options);
}
