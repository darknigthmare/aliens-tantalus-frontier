import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233 } from './xeno-trials-exhibition-ui-v233.js';
import { getXenoTrialsAssistReadinessV232, getXenoTrialsAssistActorsV232 } from './xeno-trials-assists-v232.js';
import { getXenoTrialsAssistCounterplayActorV239 } from './xeno-trials-assist-counterplay-v239.js';
import { getXenoTrialsParryReceiptV208 } from './xeno-trials-defense-v208.js';
import { getXenoTrialsRiposteV208 } from './xeno-trials-ripostes-v208.js';
import { XENO_TRIALS_SUPER_METER_V148 } from './xeno-trials-supers-v148.js';
import { getXenoTrialsAdvancedTrainingSelectionV243, getXenoTrialsAdvancedTrainingConfigV243,
  createXenoTrialsAdvancedTrainingObserverV243 } from './xeno-trials-low-defense-training-v243.js';

export const XENO_TRIALS_ASSIST_PUNISH_ID_V246 = 'assist-punish';
export const XENO_TRIALS_ASSIST_PUNISH_INTERRUPTED_V246 = 'Relevé interrompu : relâchez les commandes puis recommencez avec votre affectation.';
export const XENO_TRIALS_ASSIST_PUNISH_V246 = Object.freeze({ id: XENO_TRIALS_ASSIST_PUNISH_ID_V246,
  title: 'Punir un soutien paré', timeoutTicks: 14400, credits: 0, xp: 0, canonExact: false,
  briefing: 'La cellule MIRE exige la consignation du soutien engagé. Chargez votre jauge par les touches, parez la frappe de la réserve, relâchez puis lancez Garde + Super contre le soutien exposé. Laissez son partenaire actif hors du contre et retrouvez le neutre après le retrait.',
  objectives: Object.freeze(['Gagner 100 unités de jauge par des touches réelles.',
    'Relâcher, récupérer puis parer le soutien engagé.', 'Relâcher puis lancer Garde + Super sur ce soutien.',
    'Toucher la réserve parée sans atteindre son partenaire actif.', 'Retrouver le neutre après le retrait du soutien.']) });
const profiles = Object.freeze({ warrior: 'castes-film_warrior_aliens_1986', runner: 'castes-film_runner_alien3_1992' });
const receipts = new WeakMap();
const keys = ['left', 'right', 'jump', 'guard', 'light', 'heavy', 'special', 'super', 'crouch', 'evade',
  'antiAir', 'parry', 'signature2', 'signature3', 'tag', 'assist', 'interact'];
const released = input => !keys.some(key => input?.[key] === true);
const active = match => match?.phase === 'active' && !match.paused && !match.result && !match.presentation?.blocksSimulation;
const exact = member => member && profiles[member.id] === getXenoTrialsFighterV96(member.id)?.profileId && (member.variant ?? null) === null;

/** Bounded ordinary exhibition: Warrior lead / Runner reserve on each side.
 * Both are owned starting models. No loan, stat override or training flag is
 * attached to config. The optional teacher emits ordinary opposing controls. */
export function getXenoTrialsAssistPunishSelectionV246(state, supplied = {}) {
  const catalog = getXenoTrialsExhibitionCatalogV232(state);
  const answer = (reason, selection = null) => ({ available: reason === null, reason, selection, catalog,
    workshop: XENO_TRIALS_ASSIST_PUNISH_V246 });
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied)) return answer('invalid-owned-selection');
  const warrior = catalog.find(member => member.id === 'warrior' && exact(member));
  const runner = catalog.find(member => member.id === 'runner' && exact(member));
  if (!warrior || !runner) return answer('owned-warrior-runner-required');
  for (const [key, member] of [['player0', warrior], ['player1', runner], ['opponent0', warrior], ['opponent1', runner]])
    if (supplied[key] !== undefined && supplied[key] !== member.value) return answer('warrior-runner-teams-required');
  const assistPunishDummy = supplied.assistPunishDummy ?? 'coach', assistPunishProfile = supplied.assistPunishProfile ?? 'heavy';
  if (!['coach', 'local'].includes(assistPunishDummy)) return answer('native-partner-required');
  if (!['light', 'heavy'].includes(assistPunishProfile)) return answer('native-melee-assist-required');
  const selection = { ...supplied, mode: 'tag', controls: assistPunishDummy === 'local' ? 'local' : 'cpu',
    player0: warrior.value, player1: runner.value, opponent0: warrior.value, opponent1: runner.value,
    assists: true, assistPlayer: assistPunishProfile, assistOpponent: assistPunishProfile,
    clash: 'off', roundsToWin: 1, roundSeconds: 180, stageId: 'containment-deck', difficulty: 'easy', seed: 246,
    record: false, assistPunishDummy, assistPunishProfile };
  return buildExhibitionConfigV233(selection, state) ? answer(null, selection) : answer('invalid-owned-selection');
}
export function getXenoTrialsAssistPunishConfigV246(state, supplied = {}) {
  const answer = getXenoTrialsAssistPunishSelectionV246(state, supplied);
  return answer.available ? buildExhibitionConfigV233(answer.selection, state) : null;
}
export function getXenoTrialsAdvancedTrainingSelectionV246(id, state, supplied = {}) {
  return id === XENO_TRIALS_ASSIST_PUNISH_ID_V246 ? getXenoTrialsAssistPunishSelectionV246(state, supplied)
    : getXenoTrialsAdvancedTrainingSelectionV243(id, state, supplied);
}
export function getXenoTrialsAdvancedTrainingConfigV246(id, state, supplied = {}) {
  return id === XENO_TRIALS_ASSIST_PUNISH_ID_V246 ? getXenoTrialsAssistPunishConfigV246(state, supplied)
    : getXenoTrialsAdvancedTrainingConfigV243(id, state, supplied);
}
function admitted(match) {
  const config = match?.config, exhibition = config?.exhibitionV232, teams = match?.tagV232?.teams;
  const profile = exhibition?.assistProfilesV233?.opponent ?? 'light';
  if (match?.tick !== 0 || !active(match) || !teams || exhibition.mode !== 'tag' || !exhibition.assists
    || !['cpu', 'local'].includes(exhibition.controls) || exhibition.clashV233 || !['light', 'heavy'].includes(profile)
    || (exhibition.assistProfilesV233?.player ?? 'light') !== profile || config.activityV119 || config.hordeV180 || config.coopV234
    || config.operationV188 || config.rulesV119?.initialHp != null || config.rulesV119?.noSpecial
    || config.rulesV119?.specialLockSeconds || config.rulesV119?.goal !== 'eliminate' || config.rulesV119?.timeLimitSeconds != null
    || ['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232', 'training', 'trainingV164'].some(key => config[key])) return null;
  for (const side of ['player', 'opponent']) {
    const team = teams[side];
    if (team?.members?.length !== 2 || team.activeIndex !== 0 || team.transition) return null;
    for (const [index, member] of team.members.entries()) {
      const definition = getXenoTrialsFighterV96(index === 0 ? 'warrior' : 'runner');
      if (member.id !== definition.id || !exact(member) || member.hp !== definition.hp || member.stamina !== definition.stamina
        || member.superMeterV148 !== 0 || member.attack || member.y !== 0 || member.assistV232) return null;
    }
  }
  const move = getXenoTrialsRiposteV208(getXenoTrialsFighterV96('warrior'));
  return move?.meterCost === 100 ? { profile, cost: profile === 'light' ? 25 : 35, move } : null;
}

export function createXenoTrialsAssistPunishObserverV246(match, { coach = true, isCurrentOwner = () => true } = {}) {
  const capability = admitted(match);
  if (!capability) return null;
  const player = match.fighters[0], opponent = match.fighters[1];
  const members = ['player', 'opponent'].flatMap(side => match.tagV232.teams[side].members);
  const teaching = coach && match.config.exhibitionV232.controls !== 'local';
  let state = 'active', index = 0, elapsedTicks = 0, neutralTicks = 0, retryCue = '', due = null;
  let lastTick = 0, lastEvent = match.serial || 0, earned = 0, needsRelease = false, releaseTick = null;
  let deployment = null, parry = null, counter = null, hit = null, end = null, ownerHp = null, counterReleaseTick = null;
  let completionReceipt = null;
  const owner = () => isCurrentOwner() === true && members.every((member, slot) => exact(member)
    && match.tagV232?.teams?.[slot < 2 ? 'player' : 'opponent']?.members[slot % 2] === member);
  function stop() { state = 'stopped'; completionReceipt = null; retryCue = XENO_TRIALS_ASSIST_PUNISH_INTERRUPTED_V246; }
  const live = () => { if (!owner()) { stop(); return false; } return state !== 'stopped'; };
  const fail = cue => { if (state === 'active') { state = 'retry'; retryCue = cue; } };
  function opponentInput() {
    if (!teaching) return undefined;
    if (!live() || !active(match) || state !== 'active' || index !== 1 || needsRelease || deployment
      || player.attack || opponent.attack || player.stun > 0 || opponent.stun > 0 || player.y > 0 || opponent.y > 0
      || player.stamina < capability.move.spec.cost + 14) return {};
    if (getXenoTrialsBodyGapV105(opponent, player) > 40) { due = null; return opponent.x > player.x ? { left: true } : { right: true }; }
    if (!getXenoTrialsAssistReadinessV232(match, 'opponent').ready) return {};
    due ??= match.tick + 72;
    return match.tick >= due ? { assist: true } : {};
  }
  function observe(input = {}, activeTick = true) {
    const tick = match.tick, priorTick = lastTick, rows = match.events.filter(row => row.id > lastEvent);
    lastTick = tick; lastEvent = Math.max(lastEvent, match.serial || 0);
    if (!live() || state !== 'active') return;
    if (match.fighters[0] !== player || match.fighters[1] !== opponent || match.tagV232.teams.player.activeIndex !== 0
      || match.tagV232.teams.opponent.activeIndex !== 0) { fail('Affectation changée : rouvrez le relevé avec les deux équipes initiales.'); return; }
    if (match.result || members.some(member => member.hp <= 0)) { fail('Relevé clos : recommencez avec une nouvelle affectation.'); return; }
    if (deployment && rows.some(row => row.type === 'assist-end-v232' && row.instanceId === deployment.id
      && !hit && !['parried', 'complete'].includes(row.reason))) { fail('Soutien retiré avant la consignation : recommencez le relevé.'); return; }
    if (deployment && (match.paused || rows.some(row => row.type === 'assist-end-v232' && row.instanceId === deployment.id && !hit))) {
      fail('Fenêtre de soutien interrompue : recommencez le relevé.'); return;
    }
    if (!activeTick || tick <= priorTick || !active(match)) return;
    elapsedTicks += tick - priorTick;
    if (elapsedTicks > XENO_TRIALS_ASSIST_PUNISH_V246.timeoutTicks) { fail('Fenêtre de relevé écoulée : recommencez.'); return; }
    if (index >= 1 && needsRelease) {
      if (released(input) && !player.attack && !player.guard) { needsRelease = false; releaseTick = tick; }
      else return;
    }
    for (const row of rows) {
      if (row.tick <= priorTick || row.tick > tick) continue;
      if (index === 0 && row.type === 'hit' && row.attacker === 'player' && row.side === 'opponent'
        && row.damage > 0 && !row.attackerAssistInstanceV232 && !row.targetAssistInstanceV232)
        earned = Math.round((earned + row.damage * XENO_TRIALS_SUPER_METER_V148.dealt) * 100) / 100;
      if (index === 1 && row.type === 'assist-start-v232' && row.side === 'opponent' && !deployment) {
        if ((row.profileV233 ?? 'light') !== capability.profile || row.meterCost !== capability.cost
          || Math.abs(row.meterBefore - row.meterAfter - capability.cost) > .001) { fail('Le soutien engagé ne correspond pas au relevé.'); return; }
        deployment = { id: row.instanceId, member: row.memberInstanceId, owner: row.ownerInstanceId, tick: row.tick, meterCost: row.meterCost };
      }
      if (index === 1 && row.type === 'parry-v208' && row.side === 'player') {
        const receipt = getXenoTrialsParryReceiptV208(match, player);
        const actor = receipt && getXenoTrialsAssistCounterplayActorV239(match, receipt);
        if (!deployment || row !== receipt || row.attackerAssistInstanceV232 !== deployment.id || actor !== members[3]) {
          fail('Parez la réserve engagée, pas son partenaire actif.'); return;
        }
        parry = { id: row.id, tick: row.tick, attackId: row.attackIdV208 }; ownerHp = opponent.hp;
        index = 2; needsRelease = true; releaseTick = null;
      }
      if (index === 3 && row.type === 'attack' && row.side === 'player') {
        const strike = player.attack;
        if (row.kind !== 'super-riposte' || strike?.id !== row.id - 1 || strike.riposteV208?.target !== deployment.id
          || strike.riposteV208?.parryId !== parry.id || row.tick <= counterReleaseTick || player.superMeterV148 !== 0) {
          fail('Après le relâchement, consignez le soutien avec Garde + Super.'); return;
        }
        counter = { id: strike.id, tick: row.tick, target: strike.riposteV208.target }; index = 4;
      }
      if (index === 4 && row.type === 'hit' && row.attacker === 'player') {
        if (row.targetAssistInstanceV232 !== deployment.id || row.damage <= 0 || opponent.hp !== ownerHp) {
          fail('Le contre doit atteindre uniquement la réserve parée.'); return;
        }
        hit = { id: row.id, tick: row.tick, damage: row.damage }; index = 5;
      }
      if (index === 5 && row.type === 'assist-end-v232' && row.instanceId === deployment.id) end = { id: row.id, tick: row.tick };
    }
    if (index === 0 && earned >= 100 && player.superMeterV148 >= 100) { index = 1; needsRelease = true; }
    if (index === 2 && !needsRelease) { counterReleaseTick = releaseTick; index = 3; }
    if (parry && index <= 3 && tick - parry.tick >= 42) { fail('La réserve a quitté la fenêtre de contre : recommencez le relevé.'); return; }
    if (counter && index === 4 && !player.attack) { fail('Contre manqué : recommencez avec une nouvelle affectation.'); return; }
    if (index === 5) {
      const neutral = end && !getXenoTrialsAssistActorsV232(match).length && released(input)
        && !player.attack && !opponent.attack && !player.guard && !opponent.guard && player.stun <= 0
        && opponent.stun <= 0 && player.y === 0 && opponent.y === 0 && opponent.hp === ownerHp;
      neutralTicks = neutral ? neutralTicks + 1 : 0;
      if (neutralTicks >= 24) { index = 6; state = 'complete'; }
    }
  }
  function completion() {
    if (!live() || state !== 'complete') return null;
    if (!active(match)) { stop(); return null; }
    completionReceipt ??= Object.freeze({ id: XENO_TRIALS_ASSIST_PUNISH_ID_V246, modelId: player.id,
      profileId: profiles.warrior, assistProfile: capability.profile, assistMeterCost: capability.cost,
      teamIds: Object.freeze(members.map(member => member.id)), nativeTicks: elapsedTicks, completedExercises: 5,
      earnedHitMeter: earned, deploymentId: deployment.id, memberInstanceId: deployment.member, ownerInstanceId: deployment.owner,
      parryId: parry.id, parryTick: parry.tick, releasedTick: counterReleaseTick, counterId: counter.id,
      counterTick: counter.tick, counterMeterCost: 100, hitTick: hit.tick, hitDamage: hit.damage, endTick: end.tick,
      neutralTick: lastTick, credits: 0, xp: 0 });
    receipts.set(completionReceipt, () => {
      if (!live() || state !== 'complete') return false;
      if (!active(match)) { stop(); return false; }
      return completionReceipt.deploymentId === deployment?.id;
    });
    return completionReceipt;
  }
  function view() {
    live();
    const cues = ['TOUCHEZ POUR CHARGER VOTRE JAUGE', 'ATTENDEZ LE SOUTIEN · PARADE AU CONTACT',
      'RELÂCHEZ LES COMMANDES', 'GARDE + SUPER · CONSIGNEZ LE SOUTIEN', 'LAISSEZ LE CONTRE ATTEINDRE LA RÉSERVE',
      'RELÂCHEZ · RETOUR AU NEUTRE', 'CONSIGNATION VALIDÉE'];
    return Object.freeze({ ...XENO_TRIALS_ASSIST_PUNISH_V246, state, phase: index,
      index: [0, 1, 2, 2, 3, 4, 5][index], elapsedTicks, retryCue,
      releaseRequired: needsRelease, meter: player.superMeterV148 || 0, meterCost: 100,
      cue: state === 'stopped' ? XENO_TRIALS_ASSIST_PUNISH_INTERRUPTED_V246
        : needsRelease ? 'RELÂCHEZ ET RÉCUPÉREZ VOS APPUIS' : cues[index], assistProfile: capability.profile, coach: teaching });
  }
  // A failed attempt is restarted by the UI as a fresh ordinary exhibition;
  // the observer never refills resources or changes an existing match.
  return { opponentInput, observe, completion, view, stop, retry: () => false };
}
export function validXenoTrialsAssistPunishCompletionV246(receipt, profile) {
  if (!receipt || !receipts.get(receipt)?.()) return false;
  const catalog = getXenoTrialsExhibitionCatalogV232(profile);
  return receipt.id === XENO_TRIALS_ASSIST_PUNISH_ID_V246 && receipt.profileId === profiles.warrior
    && ['light', 'heavy'].includes(receipt.assistProfile) && receipt.assistMeterCost === (receipt.assistProfile === 'light' ? 25 : 35)
    && ['warrior', 'runner'].every(id => catalog.some(member => member.id === id && exact(member)))
    && receipt.completedExercises === 5 && receipt.earnedHitMeter >= 100 && receipt.counterMeterCost === 100
    && receipt.parryTick < receipt.releasedTick && receipt.releasedTick < receipt.counterTick
    && receipt.counterTick - receipt.parryTick < 42 && receipt.hitTick >= receipt.counterTick
    && receipt.neutralTick >= receipt.endTick + 23 && receipt.nativeTicks > 0 && receipt.nativeTicks <= 14400
    && receipt.credits === 0 && receipt.xp === 0;
}
export function createXenoTrialsAdvancedTrainingObserverV246(id, match, options = {}) {
  return id === XENO_TRIALS_ASSIST_PUNISH_ID_V246 ? createXenoTrialsAssistPunishObserverV246(match, options)
    : createXenoTrialsAdvancedTrainingObserverV243(id, match, options);
}
