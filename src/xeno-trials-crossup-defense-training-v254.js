import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233 } from './xeno-trials-exhibition-ui-v233.js';
import { XENO_TRIALS_BINDING_ACTIONS_V234 } from './xeno-trials-bindings-v234.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsBodyGapV105, xenoTrialsPushLanesOverlapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsAdvancedTrainingConfigV253, createXenoTrialsAdvancedTrainingObserverV253 }
  from './xeno-trials-guard-pressure-training-v253.js';

export const XENO_TRIALS_CROSSUP_ID_V254 = 'crossup-defense';
export const XENO_TRIALS_CROSSUP_INTERRUPTED_V254 = 'Contact perdu · Relâchez les commandes et reprenez face au miroir.';
export const XENO_TRIALS_CROSSUP_V254 = Object.freeze({
  id: XENO_TRIALS_CROSSUP_ID_V254, title: 'Retourner sa garde', credits: 0, xp: 0, timeoutTicks: 14400,
  briefing: 'La garde verrouille votre orientation. Le miroir va sauter derrière vous. Laissez votre combattant se retourner avant de bloquer à nouveau.',
  objectives: Object.freeze([
    'Bloquez la légère de face, debout.',
    'Relâchez la garde après le choc.',
    'Restez au sol, sans garde, pendant le changement de côté.',
    'Une fois tourné vers le miroir, bloquez la lourde.',
    'Relâchez la garde et touchez en légère pendant sa récupération.',
    'Relâchez les commandes et retrouvez vos appuis.'
  ])
});

// Verified by playing the whole drill with each identity and its own hitboxes.
// The same jump cannot clear a taller or wider mirror. Never shrink a body,
// lend an unlock or substitute another fighter to make the crossing work.
const supported = new Set([
  'runner', 'prowler', 'burster', 'synth-trooper', 'synth-guard', 'synth-sniper',
  'albino-runner', 'acid-runner', 'user-skeletal-quadruped', 'cryo-runner', 'cryo-dust-runner',
  'import-joe-classic', 'import-joe-battle', 'import-joe-tactical', 'user-black-fin',
  'user-unclassified-multiarm', 'import-wy-covenant-david', 'import-game-dd-synthetic', 'synth-detonator',
  'drive-v123-afe-burster', 'drive-v123-afe-prowler', 'drive-v123-afe-runner', 'drive-v123-creature-alien3-runner',
  'drive-v123-fte-pathogen-popper-profile-v13', 'drive-v123-fte-pathogen-runner-nodules-v13',
  'drive-v123-fte-pathogen-stalker-profile-v13', 'drive-v123-game-working-joe-hazard',
  'drive-v123-game-working-joe-standard', 'drive-v123-game-combat-synthetic-avp2', 'mire-v209-deacon'
]);

export const getXenoTrialsCrossupCatalogV254 = profile =>
  getXenoTrialsExhibitionCatalogV232(profile).filter(row => supported.has(row.id));

export function getXenoTrialsCrossupConfigV254(profile, supplied = {}) {
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied) || profile?.pending) return null;
  const catalog = getXenoTrialsCrossupCatalogV254(profile);
  const lead = supplied.crossupFighter === undefined ? catalog[0] : catalog.find(row => row.value === supplied.crossupFighter);
  const partner = supplied.crossupPartner ?? 'coach';
  if (!lead || supplied.opponent0 !== undefined && supplied.opponent0 !== lead.value || !['coach', 'local'].includes(partner)) return null;
  return buildExhibitionConfigV233({ player0: lead.value, opponent0: lead.value, mode: 'duel',
    controls: partner === 'local' ? 'local' : 'cpu', stageId: 'containment-deck', difficulty: 'easy',
    seed: 254, roundSeconds: 180, roundsToWin: 1, assists: false, clash: 'off', record: false }, profile);
}

export function getXenoTrialsAdvancedTrainingConfigV254(id, profile, supplied) {
  return id === XENO_TRIALS_CROSSUP_ID_V254 ? getXenoTrialsCrossupConfigV254(profile, supplied)
    : getXenoTrialsAdvancedTrainingConfigV253(id, profile, supplied);
}

const receipts = new WeakMap();
const released = input => XENO_TRIALS_BINDING_ACTIONS_V234.every(key => !input[key]);
const active = match => match?.phase === 'active' && !match.paused && !match.result && !match.presentation?.blocksSimulation;
const neutral = actor => !actor.guard && !actor.attack && !actor.stun && actor.y === 0 && actor.vy === 0
  && !actor.movesetV207?.low && !actor.movesetV207?.evade && !actor.parryV208?.started;
const clean = match => !match.grappleV153 && !match.tagV232 && !match.projectiles.length
  && !match.acidPoolsV152?.length && !match.acidDropsV152?.length;

function admit(match) {
  const cfg = match?.config, duel = cfg?.exhibitionV232;
  if (!active(match) || match.tick !== 0 || !clean(match) || match.fighters.length !== 2
    || duel?.mode !== 'duel' || !['cpu', 'local'].includes(duel.controls)
    || duel.assists || duel.clashV233 || duel.stageLinksV239
    || cfg.rulesV119?.goal !== 'eliminate' || cfg.rulesV119.initialHp != null || cfg.rulesV119.timeLimitSeconds != null
    || cfg.rulesV119.noSpecial || cfg.rulesV119.specialLockSeconds || cfg.activityV119 || cfg.coopV234 || cfg.hordeV180 || cfg.operationV188
    || ['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232', 'training', 'trainingV164'].some(key => cfg[key])) return null;
  const [player, partner] = match.fighters;
  if (!supported.has(player.id) || player.id !== partner.id || player.variant !== partner.variant
    || player.side !== 'player' || partner.side !== 'opponent' || player.x >= partner.x
    || player.facing !== 1 || partner.facing !== -1) return null;
  const definition = getXenoTrialsFighterV96(player.id);
  return match.fighters.every(actor => neutral(actor) && actor.hp === definition.hp && actor.stamina === definition.stamina
    && actor.superMeterV148 === 0 && ['hits', 'damage', 'blocks', 'specials'].every(key => actor.stats[key] === 0))
    ? definition : null;
}

export function createXenoTrialsCrossupObserverV254(match, { coach = true, isCurrentOwner = () => true } = {}) {
  const definition = admit(match);
  if (!definition) return null;
  const [player, partner] = match.fighters, variant = player.variant;
  const teaching = coach && match.config.exhibitionV232.controls !== 'local';
  const heavy = getXenoTrialsAttackV147(definition, 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
  const recovery = heavy.startup + heavy.active, closes = recovery + heavy.recovery;
  const contacts = [];
  let state = 'active', index = 0, lastTick = 0, serial = match.serial, due = null, pending = null;
  let releaseTick, takeoffTick, crossTick, pivotTick, landingTick, counterTick, heavyAttack;
  let previousX = partner.x, neutralTicks = 0, retryCue = '', previousCue = '', receipt = null;
  const fail = reason => { state = 'retry'; retryCue = reason; };
  function stop() { state = 'stopped'; retryCue = XENO_TRIALS_CROSSUP_INTERRUPTED_V254; receipt = null; }
  function live() {
    if (state === 'stopped') return false;
    if (!isCurrentOwner() || match.fighters[0] !== player || match.fighters[1] !== partner
      || player.id !== definition.id || partner.id !== definition.id || player.variant !== variant || partner.variant !== variant) {
      stop(); return false;
    }
    if (state === 'active' && match.paused && (pending || index === 4))
      fail('Frappe interrompue · Mettez en pause entre les échanges.');
    return true;
  }
  // The mirror only sends controls. Keep travelling into the jump until the
  // native collision solver has allowed the two pivots to exchange sides.
  function opponentInput() {
    if (!teaching) return undefined;
    if (!live() || state !== 'active' || !active(match) || partner.attack) return {};
    const gap = getXenoTrialsBodyGapV105(player, partner);
    if (!contacts.length) {
      if (gap > 14) { due = null; return { left: true }; }
      due ??= match.tick + 60;
      return match.tick >= due ? { light: true } : {};
    }
    if (!takeoffTick) return gap > 7 ? { left: true } : { left: true, jump: true };
    if (!crossTick) return { left: true };
    if (!landingTick || match.tick < landingTick + 48 || contacts.length > 1) return {};
    return gap > 15 ? { right: true } : { heavy: true };
  }

  function movement(input) {
    if (!clean(match) || player.y !== 0 || player.vy !== 0 || match.fighters.some(actor =>
      actor.movesetV207?.low || actor.movesetV207?.evade || actor.parryV208?.started))
      return fail('Restez debout au sol · Utilisez la garde, sans parade ni esquive.');
    if (index === 1 && !input.guard && !player.guard) { releaseTick = lastTick; index = 2; }
    if (partner.y > 0 && !takeoffTick) {
      if (contacts.length !== 1 || partner.vy <= 0 || partner.x <= player.x)
        return fail('Le miroir doit d’abord faire bloquer sa légère de face.');
      takeoffTick = lastTick;
    }
    if (!crossTick && partner.x < player.x) {
      if (!takeoffTick || partner.y <= 0 || partner.x >= previousX || xenoTrialsPushLanesOverlapV105(player, partner))
        return fail('Le miroir doit franchir votre position en sautant.');
      crossTick = lastTick;
    }
    if (takeoffTick && !landingTick && partner.y === 0) {
      if (!crossTick) return fail('Saut trop court · Le miroir doit partir au contact et avancer en l’air.');
      landingTick = lastTick;
    }
    if (crossTick && (partner.x >= player.x || landingTick && partner.y > 0))
      return fail('Gardez le nouveau côté jusqu’à la fin de l’échange.');
    if (crossTick && index === 2 && !player.guard && player.facing === -1) {
      pivotTick = lastTick;
      index = 3;
    }
    previousX = partner.x;
  }

  function startAttack(row, input) {
    const defending = row.side === 'opponent';
    const from = defending ? partner : player, to = defending ? player : partner;
    const attack = from.attack;
    if (pending || attack?.id !== row.id - 1 || attack.kind !== row.kind)
      return fail('Attaque inattendue · Reprenez face au miroir.');
    if (defending) {
      if (!contacts.length ? row.kind !== 'light' || takeoffTick || attack.facing !== -1
        : contacts.length !== 1 || row.kind !== 'heavy' || !landingTick || attack.facing !== 1)
        return fail('Le miroir doit frapper en légère, sauter derrière vous puis lancer une lourde au sol.');
      if (getXenoTrialsBodyGapV105(from, to, attack.facing) > XENO_TRIALS_ATTACKS_V96[row.kind].reach * definition.reach)
        return fail('Le miroir est trop loin · Revenez à portée avant la frappe.');
      if (row.kind === 'heavy') heavyAttack = attack;
    } else if (index !== 4 || row.kind !== 'light' || !input.light || input.guard || attack.facing !== -1)
      return fail('Répondez en légère après le second blocage, une fois la garde relâchée.');
    pending = { attack, from, to, hp: to.hp, defending };
  }

  function contact(row, input) {
    const { attack, from, to, hp, defending } = pending || {};
    if (!attack || from.attack !== attack || !attack.hit || row.attacker !== from.side || row.side !== to.side
      || row.damage <= 0 || hp - to.hp !== row.damage) return fail('Contact perdu · Reprenez depuis la première garde.');
    if (defending) {
      if (row.type !== 'block' || !input.guard || !player.guard || player.facing !== -attack.facing
        || player.stats.blocks !== contacts.length + 1 || contacts.length === 1 && !pivotTick)
        return fail(!contacts.length ? 'Légère passée · Bloquez debout dès l’approche.'
          : !pivotTick ? 'Garde à contresens · Relâchez-la pendant le saut pour pivoter.'
            : 'Lourde passée · Remettez la garde après le changement de côté.');
      index = contacts.length === 0 ? 1 : 4;
    } else {
      // On a real interrupt the engine has already removed the defender's
      // attack. Retain its previous object to verify the exact recovery.
      if (row.type !== 'hit' || !heavyAttack?.hit || partner.attack || partner.stun <= 0
        || heavyAttack.age < recovery || heavyAttack.age >= closes || player.stats.hits !== 1)
        return fail('Réplique hors délai · Touchez pendant la récupération de la lourde.');
      counterTick = lastTick;
      index = 5;
    }
    contacts.push(Object.freeze({ attackId: attack.id, kind: attack.kind, type: row.type,
      facing: attack.facing, damage: row.damage, tick: lastTick }));
    pending = null;
  }

  function observe(input = {}, stepped = true) {
    if (!live() || state !== 'active' || match.tick === lastTick) return;
    if (!stepped || !active(match) || match.tick !== lastTick + 1) return fail('Suivi interrompu · Relancez l’atelier.');
    lastTick = match.tick;
    if (lastTick > XENO_TRIALS_CROSSUP_V254.timeoutTicks) return fail('Temps écoulé · Relancez l’atelier.');
    movement(input);
    if (state !== 'active') return;
    for (const row of match.events) {
      if (row.id <= serial || row.tick !== lastTick) continue;
      if (row.type === 'attack') startAttack(row, input);
      if (['block', 'guard-break', 'hit', 'parry-v208'].includes(row.type)) contact(row, input);
      if (state !== 'active') return;
    }
    serial = match.serial;
    if (pending && pending.from.attack !== pending.attack) return fail('Frappe manquée · Restez à portée.');
    if (index === 4 && partner.attack !== heavyAttack)
      return fail('Ouverture refermée · Relâchez la garde et frappez juste après le choc.');
    if (index === 5) {
      neutralTicks = released(input) && neutral(player) && neutral(partner) ? neutralTicks + 1 : 0;
      if (neutralTicks >= 24) { index = 6; state = 'complete'; }
    }
  }
  function cue() {
    if (retryCue) return retryCue;
    if (state === 'complete') return 'CHANGEMENT DE GARDE VALIDÉ';
    if (index === 0) return 'GARDE DEBOUT · LÉGÈRE À DROITE';
    if (index === 1) return 'RELÂCHEZ LA GARDE POUR PIVOTER';
    if (index === 2) return player.guard ? 'RELÂCHEZ LA GARDE' : 'ATTENDEZ LE PIVOT';
    if (index === 3) return 'GARDE À GAUCHE · BLOQUEZ LA LOURDE';
    if (index === 4) return pending ? 'RÉPLIQUE EN COURS' : 'RELÂCHEZ LA GARDE · LÉGÈRE MAINTENANT';
    return 'RÉPLIQUE CONFIRMÉE · RELÂCHEZ TOUT';
  }
  function view() {
    live();
    return Object.freeze({ ...XENO_TRIALS_CROSSUP_V254, state, index, phase: index, elapsedTicks: lastTick,
      cue: cue(), retryCue, coach: teaching, releaseTick, takeoffTick, crossTick, pivotTick, landingTick, counterTick,
      releaseRequired: index === 1 || index === 4 && !pending || index === 5, neutralTicks });
  }
  function hasCueChange() {
    const current = cue();
    if (current === previousCue) return false;
    previousCue = current;
    return true;
  }
  function completion() {
    if (!live() || state !== 'complete') return null;
    if (!active(match) || match.tick !== lastTick) { stop(); return null; }
    if (!receipt) {
      receipt = Object.freeze({ id: XENO_TRIALS_CROSSUP_ID_V254, modelId: definition.id, variant,
        nativeTicks: lastTick, contacts: Object.freeze(contacts.slice()), releaseTick, takeoffTick, crossTick,
        pivotTick, landingTick, counterTick, credits: 0, xp: 0 });
      receipts.set(receipt, () => live() && state === 'complete' && active(match) && match.tick === lastTick
        && clean(match) && neutral(player) && neutral(partner) && player.stats.blocks === 2 && player.stats.hits === 1
        && partner.stats.hits === 2 && player.hp === definition.hp - contacts[0].damage - contacts[1].damage
        && partner.hp === definition.hp - contacts[2].damage && player.x > partner.x && player.facing === -1);
    }
    return receipt;
  }
  return { opponentInput, observe, view, hasCueChange, stop, completion, retry: () => false };
}

export function validXenoTrialsCrossupCompletionV254(receipt, profile) {
  return Boolean(receipts.get(receipt)?.() && getXenoTrialsCrossupCatalogV254(profile)
    .some(row => row.id === receipt.modelId && row.variant === receipt.variant));
}

export function createXenoTrialsAdvancedTrainingObserverV254(id, match, options) {
  return id === XENO_TRIALS_CROSSUP_ID_V254 ? createXenoTrialsCrossupObserverV254(match, options)
    : createXenoTrialsAdvancedTrainingObserverV253(id, match, options);
}
