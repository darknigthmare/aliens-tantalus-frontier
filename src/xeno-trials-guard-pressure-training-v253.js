import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { XENO_TRIALS_BINDING_ACTIONS_V234 } from './xeno-trials-bindings-v234.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsWhiffConfigV252, getXenoTrialsAdvancedTrainingConfigV252,
  createXenoTrialsAdvancedTrainingObserverV252 } from './xeno-trials-whiff-punish-training-v252.js';

export const XENO_TRIALS_PRESSURE_ID_V253 = 'guard-pressure';
export const XENO_TRIALS_PRESSURE_INTERRUPTED_V253 = 'Séquence interrompue · Relâchez puis reprenez la série.';
export const XENO_TRIALS_PRESSURE_V253 = Object.freeze({
  id: XENO_TRIALS_PRESSURE_ID_V253, title: 'Rupture et reprise', credits: 0, xp: 0, timeoutTicks: 14400,
  briefing: 'Épuisez la garde du miroir en cinq frappes. Alternez les intensités pour garder assez d’endurance face à sa réplique basse.',
  objectives: Object.freeze([
    'Attendez la garde du miroir. Ouvrez avec une légère.',
    'Dès la fin de la récupération, appuyez sur Lourde.',
    'Relâchez puis donnez une deuxième lourde.',
    'Repassez à la légère pour économiser votre endurance.',
    'Brisez la garde avec une dernière lourde.',
    'Relâchez tout et laissez le miroir se relever.',
    'Bloquez la réplique basse avec Garde et Accroupissement.',
    'Relâchez les commandes et retrouvez vos appuis.'
  ])
});

const sequence = ['light', 'heavy', 'heavy', 'light', 'heavy'];
const name = kind => kind === 'heavy' ? 'LOURDE' : 'LÉGÈRE';
const receipts = new WeakMap();
const released = input => XENO_TRIALS_BINDING_ACTIONS_V234.every(key => !input[key]);
const active = match => match?.phase === 'active' && !match.paused && !match.result && !match.presentation?.blocksSimulation;
const standing = actor => actor.y === 0 && actor.vy === 0 && !actor.movesetV207?.evade;
const neutral = actor => standing(actor) && !actor.guard && !actor.movesetV207?.low
  && !actor.attack && actor.stun === 0 && !actor.parryV208?.started;
const clean = match => !match.grappleV153 && !match.tagV232 && !match.projectiles.length
  && !match.acidPoolsV152?.length && !match.acidDropsV152?.length;

// The same owned starter mirrors, stage and exhibition rules as the distance
// exercise. The two selectors must never switch each other's input source.
export function getXenoTrialsPressureConfigV253(profile, supplied = {}) {
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied)) return null;
  return getXenoTrialsWhiffConfigV252(profile, {
    player0: supplied.player0, opponent0: supplied.opponent0, whiffPartner: supplied.pressurePartner
  });
}

export function getXenoTrialsAdvancedTrainingConfigV253(id, profile, supplied) {
  return id === XENO_TRIALS_PRESSURE_ID_V253 ? getXenoTrialsPressureConfigV253(profile, supplied)
    : getXenoTrialsAdvancedTrainingConfigV252(id, profile, supplied);
}

function eligible(match) {
  const cfg = match?.config, duel = cfg?.exhibitionV232;
  if (!active(match) || match.tick !== 0 || !clean(match) || match.fighters.length !== 2
    || duel?.mode !== 'duel' || !['cpu', 'local'].includes(duel.controls)
    || duel.assists || duel.clashV233 || duel.stageLinksV239
    || cfg.rulesV119?.goal !== 'eliminate' || cfg.rulesV119.initialHp != null || cfg.rulesV119.timeLimitSeconds != null
    || cfg.rulesV119.noSpecial || cfg.rulesV119.specialLockSeconds || cfg.activityV119 || cfg.coopV234 || cfg.hordeV180 || cfg.operationV188
    || ['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232', 'training', 'trainingV164'].some(key => cfg[key])) return null;
  const [player, partner] = match.fighters;
  if (!['warrior', 'runner', 'arachnoid'].includes(player.id) || player.id !== partner.id
    || player.variant !== partner.variant || player.side !== 'player' || partner.side !== 'opponent') return null;
  const definition = getXenoTrialsFighterV96(player.id);
  return match.fighters.every(actor => neutral(actor) && actor.hp === definition.hp && actor.stamina === definition.stamina
    && actor.superMeterV148 === 0 && !actor.stats.hits && !actor.stats.damage && !actor.stats.blocks && !actor.stats.specials)
    ? definition : null;
}

/** One native match, five measured impacts and a single low reply. The coach
 * handles only the second input. No writes to guard, stamina, HP or stun. */
export function createXenoTrialsPressureObserverV253(match, { coach = true, isCurrentOwner = () => true } = {}) {
  const definition = eligible(match);
  if (!definition) return null;
  const [player, partner] = match.fighters, variant = player.variant;
  const teaching = coach && match.config.exhibitionV232.controls !== 'local';
  const gap = () => getXenoTrialsBodyGapV105(player, partner, player.facing);
  const spec = kind => getXenoTrialsAttackV147(definition, kind, XENO_TRIALS_ATTACKS_V96[kind]);
  const contacts = [];
  let state = 'active', index = 0, lastTick = 0, serial = match.serial, due = null, pending = null;
  let neutralTicks = 0, retryCue = '', previousCue = '', receipt = null, releaseTick;
  const fail = reason => { state = 'retry'; retryCue = reason; };
  function stop() { state = 'stopped'; retryCue = XENO_TRIALS_PRESSURE_INTERRUPTED_V253; receipt = null; }
  function live() {
    if (state === 'stopped') return false;
    if (!isCurrentOwner() || match.fighters[0] !== player || match.fighters[1] !== partner
      || player.id !== definition.id || partner.id !== definition.id || player.variant !== variant || partner.variant !== variant) {
      stop(); return false;
    }
    // A pause between contacts is safe, including either fighter's recovery.
    // Once an attack is committed, the native hold gates would change its outcome.
    if (state === 'active' && match.paused && pending) fail('Frappe interrompue · Faites une pause entre deux contacts.');
    return true;
  }
  function opponentInput() {
    if (!teaching) return undefined;
    if (!live() || state !== 'active' || !active(match)) return {};
    const approach = partner.x >= player.x ? { left: true } : { right: true };
    if (index < sequence.length) return !index && gap() > 16 ? approach : { guard: true };
    if (index === 7 || partner.attack || partner.stun > 0) return {};
    if (gap() > 24) { due = null; return approach; }
    if (partner.stamina < spec('low').cost) return {};
    due ??= match.tick + 60;
    return match.tick >= due ? { crouch: true, light: true } : {};
  }
  function begin(row, input) {
    const response = row.side === 'opponent';
    if (pending || response && (index !== 6 || row.kind !== 'low'))
      return fail(index === 5 ? 'Relâchez plus tôt pour récupérer avant la réplique.' : 'Le miroir doit attendre la rupture, puis répondre en basse.');
    if (!response && (index >= sequence.length || row.kind !== sequence[index] || !input[row.kind]))
      return fail(index >= sequence.length ? 'Arrêtez de frapper dès la rupture et préparez la garde basse.'
        : 'Frappe ' + (index + 1) + ' · Utilisez ' + name(sequence[index]) + '.');
    const from = response ? partner : player, to = response ? player : partner, attack = from.attack;
    if (attack?.id !== row.id - 1 || attack.kind !== row.kind || attack.facing !== -to.facing
      || gap() < 0 || gap() > spec(row.kind).reach * definition.reach || !response && !to.guard)
      return fail(response ? 'La basse doit partir à portée.' : 'Attendez que le miroir soit à portée et en garde.');
    pending = { attack, from, to, hp: to.hp, response };
  }
  function contact(row, input) {
    const { attack, from, to, hp, response } = pending || {};
    if (!attack || attack !== from.attack || !attack.hit || row.side !== to.side || row.attacker !== from.side
      || row.damage <= 0 || hp - to.hp !== row.damage || attack.age < spec(attack.kind).startup
      || attack.age >= spec(attack.kind).startup + spec(attack.kind).active)
      return fail('Contact perdu · Reprenez à portée du miroir.');
    if (response) {
      if (row.type !== 'block' || !input.guard || !input.crouch || !player.guard || !player.movesetV207?.low)
        return fail('Réplique passée · Maintenez Garde et Accroupissement ensemble jusqu’au choc.');
    } else if (index === sequence.length - 1) {
      if (row.type !== 'guard-break' || !partner.guardBrokenV147 || partner.stamina !== 0 || partner.stun <= 0)
        return fail('La dernière lourde doit briser la garde. Resserrez le rythme des cinq frappes.');
    } else if (row.type !== 'block' || !partner.guard || partner.stats.blocks !== index + 1)
      return fail('Garde perdue trop tôt · Attaquez dès la fin de chaque récupération.');
    contacts.push(Object.freeze({ attackId: attack.id, tick: row.tick, type: row.type, kind: attack.kind, damage: row.damage }));
    pending = null;
    index++;
  }
  function observe(input = {}, stepped = true) {
    if (!live() || state !== 'active') return;
    if (match.tick === lastTick) return;
    if (!stepped || !active(match) || match.tick !== lastTick + 1) return fail('Suivi interrompu · Recommencez la série.');
    lastTick = match.tick;
    if (lastTick > XENO_TRIALS_PRESSURE_V253.timeoutTicks) return fail('Temps écoulé · Recommencez la série.');
    if (!clean(match) || !standing(player) || !standing(partner) || player.parryV208?.started || partner.parryV208?.started)
      return fail('Restez au sol · Utilisez les frappes debout, puis la garde basse.');
    for (const row of match.events) {
      if (row.id <= serial || row.tick !== lastTick) continue;
      if (row.type === 'attack') begin(row, input);
      if (['block', 'guard-break', 'hit', 'parry-v208'].includes(row.type)) contact(row, input);
      if (state !== 'active') return;
    }
    serial = match.serial;
    if (pending && pending.from.attack !== pending.attack) return fail('Frappe hors de portée · Restez près du miroir.');
    // Below the native guard threshold the defender briefly regains stamina
    // and can re-engage. Such a second guard cannot finish the first series.
    if (index < sequence.length && partner.stamina <= 1)
      return fail('Garde épuisée avant la rupture · Frappez dès chaque signal.');
    if (index === 5 || index === 7) {
      neutralTicks = released(input) && neutral(player) && (index === 5 || neutral(partner)) ? neutralTicks + 1 : 0;
      if (neutralTicks >= 24) {
        if (index === 5) { releaseTick = lastTick; neutralTicks = 0; index = 6; }
        else { state = 'complete'; index = 8; }
      }
    }
  }
  function cue() {
    if (retryCue) return retryCue;
    if (state === 'complete') return 'RUPTURE ET REPRISE VALIDÉES';
    if (index === 5) return 'RUPTURE · RELÂCHEZ TOUT';
    if (index === 6) return 'RÉPLIQUE BASSE · GARDE + ACCROUPISSEMENT';
    if (index === 7) return 'RÉPLIQUE BLOQUÉE · RELÂCHEZ TOUT';
    if (pending) return 'CONTACT EN COURS';
    const next = name(sequence[index]);
    if (player.attack) return 'RÉCUPÉRATION · PUIS ' + next;
    if (!partner.guard || gap() > spec(sequence[index]).reach * definition.reach) return 'ATTENDEZ LA GARDE À PORTÉE';
    if (player.stamina < spec(sequence[index]).cost) return 'REPRENEZ VOTRE SOUFFLE';
    if (player.previousInput[sequence[index]]) return 'RELÂCHEZ · PUIS ' + next;
    return (index + 1) + '/5 · MAINTENANT · ' + next;
  }
  function hasCueChange() {
    const current = cue();
    if (current === previousCue) return false;
    previousCue = current;
    return true;
  }
  function view() {
    live();
    return Object.freeze({ ...XENO_TRIALS_PRESSURE_V253, state, index, phase: index, elapsedTicks: lastTick,
      cue: cue(), retryCue, coach: teaching, neutralTicks, strikes: Math.min(contacts.length, sequence.length),
      releaseRequired: index === 5 || index === 7 });
  }
  function completion() {
    if (!live() || state !== 'complete') return null;
    if (!active(match) || match.tick !== lastTick) { stop(); return null; }
    if (!receipt) {
      const damage = contacts.slice(0, 5).reduce((sum, row) => sum + row.damage, 0);
      receipt = Object.freeze({ id: XENO_TRIALS_PRESSURE_ID_V253, modelId: definition.id, variant, nativeTicks: lastTick,
        contacts: Object.freeze(contacts.slice()), releaseTick, credits: 0, xp: 0 });
      receipts.set(receipt, () => live() && state === 'complete' && active(match) && match.tick === lastTick && clean(match)
        && neutral(player) && neutral(partner) && player.hp === definition.hp - contacts[5].damage
        && partner.hp === definition.hp - damage && player.stats.hits === 5 && player.stats.blocks === 1
        && partner.stats.blocks === 4 && partner.stats.hits === 1);
    }
    return receipt;
  }
  return { opponentInput, observe, view, hasCueChange, stop, completion, retry: () => false };
}

export function validXenoTrialsPressureCompletionV253(receipt, profile) {
  return Boolean(receipts.get(receipt)?.() && getXenoTrialsExhibitionCatalogV232(profile)
    .some(row => row.id === receipt.modelId && row.variant === receipt.variant));
}

export function createXenoTrialsAdvancedTrainingObserverV253(id, match, options) {
  return id === XENO_TRIALS_PRESSURE_ID_V253 ? createXenoTrialsPressureObserverV253(match, options)
    : createXenoTrialsAdvancedTrainingObserverV252(id, match, options);
}
