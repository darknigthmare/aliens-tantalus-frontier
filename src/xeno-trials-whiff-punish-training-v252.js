import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233 } from './xeno-trials-exhibition-ui-v233.js';
import { XENO_TRIALS_BINDING_ACTIONS_V234 } from './xeno-trials-bindings-v234.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { XENO_TRIALS_EVADE_V207 } from './xeno-trials-moveset-v207.js';
import { getXenoTrialsAdvancedTrainingConfigV247, createXenoTrialsAdvancedTrainingObserverV247 }
  from './xeno-trials-projectile-defense-training-v247.js';

export const XENO_TRIALS_WHIFF_ID_V252 = 'whiff-punish';
export const XENO_TRIALS_WHIFF_INTERRUPTED_V252 = 'Contact perdu · Relâchez les commandes et relancez le relevé.';
export const XENO_TRIALS_WHIFF_V252 = Object.freeze({
  id: XENO_TRIALS_WHIFF_ID_V252, title: 'Contre à distance', credits: 0, xp: 0, timeoutTicks: 14400,
  briefing: 'Le miroir MIRE va frapper à portée. Laissez sa frappe lourde partir dans le vide, puis revenez avant qu’il ait retrouvé ses appuis.',
  objectives: Object.freeze([
    'Attendez la préparation du coup lourd, puis faites une esquive arrière.',
    'Relâchez l’esquive. Laissez le coup passer hors de portée.',
    'Dès la fin de la frappe, faites une esquive vers votre adversaire.',
    'Pendant cette avancée, touchez avec une frappe légère avant la fin de sa récupération.',
    'Relâchez les commandes et stabilisez vos appuis.'
  ])
});

const starters = new Set(['warrior', 'runner', 'arachnoid']);
const receipts = new WeakMap();
const released = input => XENO_TRIALS_BINDING_ACTIONS_V234.every(key => input?.[key] !== true);
const active = match => match.phase === 'active' && !match.paused && !match.result && !match.presentation?.blocksSimulation;
const clean = match => !match.grappleV153 && !match.tagV232 && !match.projectiles.length
  && !match.acidPoolsV152?.length && !match.acidDropsV152?.length;
const grounded = actor => actor.y === 0 && actor.vy === 0 && !actor.guard && !actor.movesetV207?.low;
const neutral = actor => grounded(actor) && !actor.attack && !actor.movesetV207?.evade && actor.stun <= 0;

export function getXenoTrialsWhiffConfigV252(profile, supplied = {}) {
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied) || profile?.pending) return null;
  const catalog = getXenoTrialsExhibitionCatalogV232(profile);
  const lead = supplied.player0 === undefined ? catalog.find(row => starters.has(row.id))
    : catalog.find(row => row.value === supplied.player0);
  const partner = supplied.whiffPartner ?? 'coach';
  if (!lead || !starters.has(lead.id) || supplied.opponent0 !== undefined && supplied.opponent0 !== lead.value
    || !['coach', 'local'].includes(partner)) return null;
  return buildExhibitionConfigV233({ player0: lead.value, opponent0: lead.value, mode: 'duel',
    controls: partner === 'local' ? 'local' : 'cpu', stageId: 'containment-deck', difficulty: 'easy',
    seed: 252, roundSeconds: 180, roundsToWin: 1, assists: false, clash: 'off', record: false }, profile);
}

export function getXenoTrialsAdvancedTrainingConfigV252(id, profile, supplied) {
  return id === XENO_TRIALS_WHIFF_ID_V252 ? getXenoTrialsWhiffConfigV252(profile, supplied)
    : getXenoTrialsAdvancedTrainingConfigV247(id, profile, supplied);
}

function admitted(match) {
  const config = match?.config, exhibition = config?.exhibitionV232;
  if (match?.tick !== 0 || !active(match) || !clean(match) || match.fighters.length !== 2
    || exhibition?.mode !== 'duel' || !['cpu', 'local'].includes(exhibition.controls)
    || exhibition.assists || exhibition.clashV233 || exhibition.stageLinksV239
    || config.activityV119 || config.hordeV180 || config.operationV188 || config.coopV234
    || config.rulesV119?.initialHp != null || config.rulesV119?.goal !== 'eliminate'
    || config.rulesV119?.noSpecial || config.rulesV119?.specialLockSeconds || config.rulesV119?.timeLimitSeconds != null
    || ['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232', 'training', 'trainingV164'].some(key => config[key])) return null;
  const [player, other] = match.fighters, definition = getXenoTrialsFighterV96(player.id);
  if (!starters.has(player.id) || player.id !== other.id || player.variant !== other.variant
    || player.side !== 'player' || other.side !== 'opponent'
    || !match.fighters.every(fighter => neutral(fighter) && fighter.hp === definition.hp
      && fighter.stamina === definition.stamina && fighter.superMeterV148 === 0 && fighter.stats.hits === 0
      && fighter.stats.damage === 0 && fighter.stats.blocks === 0 && fighter.stats.specials === 0)) return null;
  return definition;
}

/** Observe the same live attack before and after each native step. A successful
 * counter cancels the opponent's attack, so its recovery must be witnessed
 * before contact. The coach only supplies inputs and never edits the match. */
export function createXenoTrialsWhiffObserverV252(match, { coach = true, isCurrentOwner = () => true } = {}) {
  const definition = admitted(match);
  if (!definition) return null;
  const [player, other] = match.fighters, variant = player.variant;
  const teaching = coach && match.config.exhibitionV232.controls !== 'local';
  const heavy = getXenoTrialsAttackV147(definition, 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
  const advance = getXenoTrialsAttackV147(definition, 'advance', XENO_TRIALS_ATTACKS_V96.advance);
  const reach = heavy.reach * definition.reach, recovery = heavy.startup + heavy.active;
  let state = 'active', index = 0, retryCue = '', lastTick = 0, serial = match.serial, due = null;
  let before = null, swing = null, counter = null, receipt = null, neutralTicks = 0;
  let startTick, retreatTick, releaseTick, whiffTick, returnTick, strikeTick, contactTick, damage;
  const fail = reason => { state = 'retry'; retryCue = reason; };
  function stop() { state = 'stopped'; retryCue = XENO_TRIALS_WHIFF_INTERRUPTED_V252; receipt = null; }
  function live() {
    if (state === 'stopped') return false;
    if (!isCurrentOwner() || match.fighters[0] !== player || match.fighters[1] !== other
      || player.id !== definition.id || other.id !== definition.id || player.variant !== variant || other.variant !== variant) {
      stop(); return false;
    }
    if (state === 'active' && match.paused && swing) fail('Séquence interrompue · Reprenez depuis l’approche du miroir.');
    return true;
  }
  function opponentInput() {
    if (!live() || state !== 'active' || !active(match)) return teaching ? {} : undefined;
    before = { tick: match.tick, attack: other.attack, age: other.attack?.age, hp: other.hp,
      playerX: player.x, evade: player.movesetV207?.evade, gap: getXenoTrialsBodyGapV105(other, player, other.facing) };
    if (!teaching) return undefined;
    if (swing) return {};
    const direction = other.x > player.x ? 'left' : 'right';
    if (before.gap > reach * .75) { due = null; return { [direction]: true }; }
    if (before.gap < reach * .60) { due = null; return { [direction === 'left' ? 'right' : 'left']: true }; }
    due ??= match.tick + 90;
    return match.tick >= due ? { heavy: true } : {};
  }
  function observe(input = {}, stepped = true) {
    if (!live() || state !== 'active') return;
    if (match.result || match.phase === 'round-over' || match.tick > XENO_TRIALS_WHIFF_V252.timeoutTicks)
      return fail('Temps écoulé · Recommencez l’exercice.');
    if (match.tick === lastTick) return;
    const tick = match.tick;
    if (!stepped || !active(match) || lastTick + 1 !== tick || before?.tick !== lastTick)
      return fail('Suivi interrompu · Recommencez l’exercice.');
    lastTick = tick;
    const rows = match.events.filter(row => row.id > serial && row.tick === tick);
    serial = match.serial;
    if (!clean(match) || !grounded(player) || !grounded(other) || player.hp !== definition.hp
      || rows.some(row => ['block', 'guard-break', 'parry-v208'].includes(row.type)))
      return fail('Évitez le coup au sol par un recul, sans garde ni parade.');
    for (const row of rows) {
      if (row.type === 'attack' && row.side === 'opponent') {
        if (swing || row.kind !== 'heavy' || other.attack?.id !== row.id - 1 || other.attack.kind !== 'heavy'
          || before.gap < 0 || before.gap > reach || player.facing !== -other.attack.facing)
          return fail('Le miroir doit engager un coup lourd à portée, face à vous.');
        swing = other.attack;
        startTick = tick;
      } else if (row.type === 'evade-v207') {
        const move = player.movesetV207?.evade;
        if (row.side !== 'player' || !input.evade || row.variantV213 || !move || move.ticks !== 1
          || move.origin !== before.playerX || move.direction !== row.direction)
          return fail('Utilisez une esquive debout et gardez le miroir sur sa ligne.');
        if (index === 0 && swing && tick > startTick && swing.age < heavy.startup && row.direction === -player.facing) {
          retreatTick = tick; index = 1;
        } else if (index === 2 && releaseTick && tick > whiffTick && row.direction === player.facing) {
          returnTick = tick; index = 3;
        } else return fail(!swing ? 'Départ anticipé · Attendez que le miroir arme sa frappe.'
          : 'Mauvais tempo · Reculez à la préparation, puis avancez après la frappe.');
      } else if (row.type === 'attack' && row.side === 'player') {
        if (index !== 3 || counter || row.kind !== 'advance' || !input.light || player.attack?.id !== row.id - 1
          || player.attack.kind !== 'advance' || before.evade?.direction !== player.facing)
          return fail('Frappez avec Légère pendant l’esquive avant, après les premiers pas.');
        counter = player.attack;
        strikeTick = tick;
      } else if (row.type === 'hit') {
        if (index !== 3 || !counter || player.attack !== counter || !counter.hit || row.side !== 'opponent'
          || row.attacker !== 'player' || !row.damage || before.hp - other.hp !== row.damage
          || player.stats.hits !== 1 || player.stats.damage !== row.damage || other.stats.hits !== 0
          || before.attack !== swing || before.age < recovery || swing.hit || swing.age >= recovery + heavy.recovery
          || counter.age < advance.startup || counter.age >= advance.startup + advance.active)
          return fail('Contre hors délai · Touchez pendant la récupération du miroir.');
        damage = row.damage; contactTick = tick; index = 4;
      }
    }
    if (index === 1 && !input.evade) releaseTick ??= tick;
    if (swing && index < 4) {
      if (other.attack !== swing || swing.hit) return fail('Ouverture refermée · Revenez dès la fin de la frappe.');
      if (swing.age >= heavy.startup && swing.age < recovery
        && (index !== 1 || getXenoTrialsBodyGapV105(other, player, swing.facing) <= reach))
        return fail('Recul trop tardif · Esquivez dès que le miroir arme son coup.');
      if (index === 1 && swing.age >= recovery) { whiffTick = tick; index = 2; }
    }
    if (index === 2 && !input.evade) releaseTick ??= tick;
    if (index === 3 && !player.movesetV207?.evade && !counter)
      return fail('Retour sans frappe · Pressez Légère pendant votre avancée.');
    if (index === 4) {
      neutralTicks = released(input) && neutral(player) && neutral(other) ? neutralTicks + 1 : 0;
      if (neutralTicks >= 24) { index = 5; state = 'complete'; }
    }
  }
  function cue() {
    if (state === 'stopped' || state === 'retry') return retryCue;
    if (index === 0 && !swing) return due === null ? 'ATTENDEZ LA FRAPPE DU MIROIR'
      : 'PRÉPAREZ LE RECUL · ' + Math.max(1, Math.ceil((due - match.tick) / 30));
    if (index === 0) return 'MAINTENANT · ESQUIVE ARRIÈRE';
    if (index === 1) return 'RELÂCHEZ · LAISSEZ PASSER LA FRAPPE';
    if (index === 2) return !releaseTick ? 'RELÂCHEZ L’ESQUIVE' : 'OUVERTURE · AVANT + ESQUIVE';
    if (index === 3) {
      if (counter) return 'CONTACT EN COURS';
      const move = player.movesetV207?.evade;
      return move && Math.abs(player.x - move.origin) < XENO_TRIALS_EVADE_V207.advanceMinimum
        ? 'AVANCEZ ENCORE' : 'LÉGÈRE PENDANT LA COURSE';
    }
    return index === 4 ? 'RETOUR AU NEUTRE · RELÂCHEZ TOUT' : 'CONTRE VALIDÉ';
  }
  // The normal HUD sample period is longer than a useful part of the dodge
  // window. Publish transitions immediately, including the coach countdown.
  let previousCue = '';
  function hasCueChange() {
    const current = cue();
    if (current === previousCue) return false;
    previousCue = current;
    return true;
  }
  function view() {
    live();
    return Object.freeze({ ...XENO_TRIALS_WHIFF_V252, state, index, phase: index, elapsedTicks: lastTick,
      cue: cue(), retryCue, coach: teaching, heavyStarted: Boolean(swing), releaseRequired: index === 1 && !releaseTick,
      neutralTicks, whiffTick, returnTick, contactTick });
  }
  function completion() {
    if (!live() || state !== 'complete') return null;
    if (!active(match) || match.tick !== lastTick) { stop(); return null; }
    if (!receipt) {
      receipt = Object.freeze({ id: XENO_TRIALS_WHIFF_ID_V252, modelId: definition.id, variant, nativeTicks: lastTick,
        startTick, retreatTick, releaseTick, whiffTick, returnTick, strikeTick, contactTick, damage, credits: 0, xp: 0 });
      receipts.set(receipt, () => live() && state === 'complete' && active(match) && match.tick === lastTick
        && player.hp === definition.hp && other.hp === definition.hp - damage && player.stats.hits === 1
        && neutral(player) && neutral(other) && clean(match));
    }
    return receipt;
  }
  return { opponentInput, observe, view, hasCueChange, stop, completion, retry: () => false };
}

export function validXenoTrialsWhiffCompletionV252(receipt, profile) {
  return Boolean(receipts.get(receipt)?.() && getXenoTrialsExhibitionCatalogV232(profile)
    .some(row => row.id === receipt.modelId && row.variant === receipt.variant));
}

export function createXenoTrialsAdvancedTrainingObserverV252(id, match, options) {
  return id === XENO_TRIALS_WHIFF_ID_V252 ? createXenoTrialsWhiffObserverV252(match, options)
    : createXenoTrialsAdvancedTrainingObserverV247(id, match, options);
}
