import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233 } from './xeno-trials-exhibition-ui-v233.js';
import { XENO_TRIALS_BINDING_ACTIONS_V234 } from './xeno-trials-bindings-v234.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { XENO_TRIALS_GRAVITY_V210 } from './xeno-trials-movement-v210.js';
import { hasXenoTrialsGroundTraversalV208 } from './xeno-trials-moveset-v207.js';
import { getXenoTrialsAdvancedTrainingConfigV254, createXenoTrialsAdvancedTrainingObserverV254 }
  from './xeno-trials-crossup-defense-training-v254.js';

export const XENO_TRIALS_DEFENSE_READ_ID_V255 = 'defense-read';
const lesson = (title, briefing, objectives, interrupted) => Object.freeze({
  id: XENO_TRIALS_DEFENSE_READ_ID_V255, title, briefing, interrupted,
  objectives: Object.freeze(objectives), credits: 0, xp: 0, timeoutTicks: 14400
});
const french = lesson('Lire la sortie',
  'Le miroir peut se protéger debout ou sauter. Pour passer sous sa garde, accroupissez-vous et lancez une frappe légère. Sur un saut, attendez le sommet pour lancer l’anti-air.',
  ['Observez le miroir avant de frapper.', 'Relâchez tout entre les échanges.',
    'Adaptez votre frappe à la nouvelle posture.', 'Relâchez tout et reprenez vos appuis.',
    'Accroupissez-vous et bloquez la riposte basse.', 'Relâchez la garde et redressez-vous.'],
  'Contact perdu · Relancez l’atelier.');
const english = lesson('Read the escape',
  'Your mirror can stand guard or jump. Crouch and use a light attack under a standing guard. If they jump, wait for the apex and use anti-air.',
  ['Watch your mirror before striking.', 'Release all controls between exchanges.',
    'Adapt your strike to the new stance.', 'Recover without pressing anything.',
    'Crouch and block the low counter.', 'Release guard and stand up.'],
  'Contact lost · Restart the drill.');
export const getXenoTrialsDefenseReadLessonV255 = language => language === 'en' ? english : french;

// A ground traversal uses the same command as a jump but never clears the floor.
const jumps = definition => definition?.jump > 0 && !hasXenoTrialsGroundTraversalV208(definition);
export const getXenoTrialsDefenseReadCatalogV255 = profile =>
  getXenoTrialsExhibitionCatalogV232(profile).filter(row => jumps(getXenoTrialsFighterV96(row.id)));

export function getXenoTrialsDefenseReadConfigV255(profile, supplied = {}) {
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied) || profile?.pending) return null;
  const choices = getXenoTrialsDefenseReadCatalogV255(profile);
  const lead = supplied.readFighter === undefined ? choices[0] : choices.find(row => row.value === supplied.readFighter);
  const partner = supplied.readPartner === undefined ? 'coach' : supplied.readPartner;
  if (!lead || supplied.opponent0 !== undefined && supplied.opponent0 !== lead.value || !['coach', 'local'].includes(partner)) return null;
  return buildExhibitionConfigV233({ player0: lead.value, opponent0: lead.value, mode: 'duel',
    controls: partner === 'local' ? 'local' : 'cpu', stageId: 'containment-deck', difficulty: 'easy',
    seed: 255, roundSeconds: 180, roundsToWin: 1, assists: false, clash: 'off', record: false }, profile);
}

export function getXenoTrialsAdvancedTrainingConfigV255(id, profile, supplied) {
  return id === XENO_TRIALS_DEFENSE_READ_ID_V255 ? getXenoTrialsDefenseReadConfigV255(profile, supplied)
    : getXenoTrialsAdvancedTrainingConfigV254(id, profile, supplied);
}

const proofs = new WeakMap();
const active = match => match?.phase === 'active' && !match.paused && !match.result && !match.presentation?.blocksSimulation;
const clean = match => !match.grappleV153 && !match.tagV232 && !match.projectiles.length
  && !match.acidPoolsV152?.length && !match.acidDropsV152?.length;
const ready = actor => !actor.attack && !actor.guard && !actor.stun && !actor.y && !actor.vy
  && !actor.movesetV207?.low && !actor.movesetV207?.evade && !actor.parryV208?.started;

function admit(match) {
  const cfg = match?.config, duel = cfg?.exhibitionV232;
  if (!active(match) || match.tick !== 0 || match.fighters.length !== 2 || !clean(match)
    || duel?.mode !== 'duel' || !['cpu', 'local'].includes(duel.controls) || duel.assists || duel.clashV233 || duel.stageLinksV239
    || cfg.rulesV119?.goal !== 'eliminate' || cfg.rulesV119.initialHp != null || cfg.rulesV119.timeLimitSeconds != null
    || cfg.rulesV119.noSpecial || cfg.rulesV119.specialLockSeconds || cfg.activityV119 || cfg.coopV234 || cfg.hordeV180 || cfg.operationV188
    || ['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232', 'training', 'trainingV164'].some(key => cfg[key])) return null;
  const [player, mirror] = match.fighters, definition = getXenoTrialsFighterV96(player.id);
  if (!jumps(definition) || mirror.id !== player.id || mirror.variant !== player.variant
    || player.side !== 'player' || mirror.side !== 'opponent' || player.x >= mirror.x) return null;
  return match.fighters.every(actor => ready(actor) && actor.hp === definition.hp && actor.stamina === definition.stamina
    && actor.superMeterV148 === 0 && ['hits', 'blocks', 'damage', 'specials'].every(key => actor.stats[key] === 0)) ? definition : null;
}

export function createXenoTrialsDefenseReadObserverV255(match, { coach = true, language = 'fr', isCurrentOwner = () => true } = {}) {
  const definition = admit(match);
  if (!definition) return null;
  const course = getXenoTrialsDefenseReadLessonV255(language);
  const text = (fr, en) => language === 'en' ? en : fr;
  const [player, mirror] = match.fighters, variant = player.variant, startX = player.x;
  const teaching = coach && match.config.exhibitionV232.controls === 'cpu';
  const contacts = [];
  let state = 'active', index = 0, lastTick = 0, serial = match.serial, due = null;
  let signal = null, pending = null, neutralTicks = 0, retryCue = '', previousCue = '', receipt = null;
  const resting = () => index === 1 || index === 3 || index === 5;
  const fail = reason => { state = 'retry'; retryCue = reason; };
  function stop() { state = 'stopped'; retryCue = course.interrupted; receipt = null; }
  function live() {
    if (state === 'stopped') return false;
    if (!isCurrentOwner() || match.fighters[0] !== player || match.fighters[1] !== mirror
      || player.id !== definition.id || mirror.id !== definition.id || player.variant !== variant || mirror.variant !== variant) {
      stop(); return false;
    }
    if (state === 'active' && match.paused && (pending || signal?.kind === 'low'))
      fail(text('Garde interrompue · Faites une pause entre les échanges.', 'Guard interrupted · Pause between exchanges.'));
    return true;
  }

  // Only emit ordinary controls. Walking into the first exchange provokes a
  // jump. Waiting provokes a standing guard. P2 can choose either order.
  function opponentInput() {
    if (!teaching) return undefined;
    if (!live() || state !== 'active' || !active(match) || resting() || mirror.attack) return {};
    if (signal) return signal.kind === 'low' ? { guard: true } : {};
    if (getXenoTrialsBodyGapV105(player, mirror) > 14) { due = null; return { left: true }; }
    due ??= match.tick + 48;
    if (index === 4) return { crouch: true, light: match.tick >= due };
    if (match.tick < due) return {};
    const jump = index === 0 ? player.x - startX >= 10 : contacts[0].kind === 'low';
    return jump ? { jump: true } : { guard: true };
  }

  // A hit clears the defender's guard. Remember every guarded tick before
  // impact, then check the partner's accepted guard input on the impact tick.
  function readStance() {
    if (index !== 0 && index !== 2) return;
    if (signal?.kind === 'low') {
      if (lastTick - signal.tick > 180) return fail(text('Trop tard · Frappez sous la garde.', 'Too late · Strike under the guard.'));
      if ((!mirror.guard && !pending?.attack.hit) || mirror.movesetV207?.low)
        return fail(text('Le miroir doit tenir la garde debout.', 'Your mirror must keep standing guard.'));
    } else if (signal?.kind === 'anti-air') {
      if (!mirror.y) return fail(text('Saut terminé · Interceptez plus tôt.', 'Already grounded · Intercept earlier.'));
    } else {
      const kind = mirror.guard && !mirror.movesetV207?.low ? 'low'
        : mirror.y > 0 && mirror.vy > 0 && mirror.previousInput.jump ? 'anti-air' : null;
      if (!kind) return;
      if (contacts[0]?.kind === kind) return fail(text('Posture répétée · Alternez garde et saut.', 'Repeated stance · Switch between guard and jump.'));
      signal = { kind, tick: lastTick };
    }
  }

  function startAttack(row, input) {
    const counter = index === 4;
    const from = counter ? mirror : player, to = counter ? player : mirror;
    const attack = from.attack;
    if (resting() || pending || row.side !== from.side || attack?.id !== row.id - 1 || row.kind !== attack.kind)
      return fail(text('Hors séquence · Attendez votre tour.', 'Out of sequence · Wait for your turn.'));
    if (counter) {
      if (attack.kind !== 'low') return fail(text('Le miroir doit riposter en basse.', 'Your mirror must counter low.'));
    } else {
      if (!signal || signal.tick >= lastTick) return fail(text('Trop tôt · Observez avant de frapper.', 'Too early · Watch before striking.'));
      if (attack.kind !== signal.kind || (attack.kind === 'low' ? !input.crouch || !input.light : !input.antiAir))
        return fail(signal.kind === 'low' ? text('Garde haute · Frappez en basse.', 'Standing guard · Strike low.')
          : text('Saut · Utilisez l’anti-air.', 'Jump · Use anti-air.'));
    }
    pending = { attack, from, to, hp: to.hp, counter, tick: lastTick };
  }

  function contact(row, input) {
    const { attack, from, to, hp, counter, tick } = pending || {};
    if (!attack || from.attack !== attack || !attack.hit || row.attacker !== from.side || row.side !== to.side
      || row.damage <= 0 || hp - to.hp !== row.damage) return fail(course.interrupted);
    if (counter) {
      if (row.type !== 'block' || !input.guard || !input.crouch || !player.guard || !player.movesetV207?.low || player.stats.blocks !== 1)
        return fail(text('Riposte passée · Gardez en position basse.', 'Counter landed · Hold crouch and guard.'));
    } else if (row.type !== 'hit' || mirror.stun <= 0 || player.stats.hits !== contacts.length + 1
      || (attack.kind === 'low' ? !mirror.previousInput.guard || mirror.y !== 0 : mirror.y <= 0))
      return fail(text('Mauvais contact · Visez la posture annoncée.', 'Wrong contact · Hit the signalled stance.'));
    contacts.push(Object.freeze({ kind: attack.kind, type: row.type, attackId: attack.id, damage: row.damage,
      signalTick: signal?.tick, startTick: tick, hitTick: lastTick, targetHeight: to.y }));
    pending = signal = due = null;
    neutralTicks = 0;
    index++;
  }

  function observe(input = {}, stepped = true) {
    if (!live() || state !== 'active' || match.tick === lastTick) return;
    if (!stepped || !active(match) || match.tick !== lastTick + 1 || !clean(match)) return fail(course.interrupted);
    lastTick = match.tick;
    if (lastTick > course.timeoutTicks) return fail(text('Temps écoulé · Recommencez.', 'Time expired · Try again.'));
    if (player.y || player.x >= mirror.x || match.fighters.some(actor => actor.movesetV207?.evade || actor.parryV208?.started))
      return fail(text('Restez au sol face au miroir.', 'Stay grounded and face your mirror.'));
    readStance();
    if (state !== 'active') return;
    for (const row of match.events) {
      if (row.id <= serial || row.tick !== lastTick) continue;
      if (row.type === 'attack') startAttack(row, input);
      if (['hit', 'block', 'guard-break', 'parry-v208'].includes(row.type)) contact(row, input);
      if (state !== 'active') return;
    }
    serial = match.serial;
    if (pending && pending.from.attack !== pending.attack)
      return fail(text('Frappe manquée · Restez à portée.', 'Strike missed · Stay in range.'));
    if (resting()) {
      const released = XENO_TRIALS_BINDING_ACTIONS_V234.every(key => !input[key]);
      neutralTicks = released && ready(player) && ready(mirror) ? neutralTicks + 1 : 0;
      if (neutralTicks >= (index === 5 ? 24 : 12)) {
        index++;
        if (index === 6) state = 'complete';
      }
    }
  }
  // Give short jumps the same warning as long ones. A press still has to
  // produce an actual hit on the native airborne hurtbox.
  function intercept() {
    const lead = .425;
    return signal?.kind === 'anti-air' && mirror.y + mirror.vy * lead <= XENO_TRIALS_GRAVITY_V210 * lead * lead / 2;
  }
  function cue() {
    if (retryCue) return retryCue;
    if (state === 'complete') return text('LECTURE VALIDÉE', 'READ CONFIRMED');
    if (resting()) return index === 5 ? text('BASSE BLOQUÉE · RELÂCHEZ', 'LOW BLOCKED · RELEASE')
      : text('TOUCHÉ · RELÂCHEZ TOUT', 'HIT · RELEASE ALL CONTROLS');
    if (index === 4) return text('RIPOSTE · GARDE BASSE', 'COUNTER · CROUCH AND GUARD');
    if (pending) return text('FRAPPE EN COURS', 'STRIKING');
    if (!signal) return text('LISEZ LA POSTURE', 'READ THE STANCE');
    if (signal.kind === 'low') return text('GARDE HAUTE · FRAPPE BASSE', 'STANDING GUARD · STRIKE LOW');
    return intercept() ? text('SOMMET · ANTI-AIR', 'APEX · ANTI-AIR')
      : text('SAUT · ATTENDEZ LE SOMMET', 'JUMP · WAIT FOR THE APEX');
  }
  function view() {
    live();
    return Object.freeze({ ...course, state, index, phase: index, elapsedTicks: lastTick, cue: cue(), retryCue,
      coach: teaching, releaseRequired: resting(), neutralTicks, signal: signal?.kind, signalTick: signal?.tick,
      intercept: intercept() });
  }
  function hasCueChange() {
    const next = cue();
    if (next === previousCue) return false;
    previousCue = next;
    return true;
  }
  function completion() {
    if (!live() || state !== 'complete') return null;
    if (!active(match) || match.tick !== lastTick) { stop(); return null; }
    if (!receipt) {
      receipt = Object.freeze({ id: course.id, modelId: definition.id, variant, nativeTicks: lastTick,
        contacts: Object.freeze(contacts.slice()), credits: 0, xp: 0 });
      proofs.set(receipt, () => live() && state === 'complete' && active(match) && match.tick === lastTick
        && clean(match) && ready(player) && ready(mirror) && player.stats.blocks === 1 && player.stats.hits === 2
        && mirror.stats.hits === 1 && player.hp === definition.hp - contacts[2].damage
        && mirror.hp === definition.hp - contacts[0].damage - contacts[1].damage);
    }
    return receipt;
  }
  return { opponentInput, observe, view, hasCueChange, stop, completion, retry: () => false };
}

export function validXenoTrialsDefenseReadCompletionV255(receipt, profile) {
  return Boolean(proofs.get(receipt)?.() && getXenoTrialsDefenseReadCatalogV255(profile)
    .some(row => row.id === receipt.modelId && row.variant === receipt.variant));
}

export function createXenoTrialsAdvancedTrainingObserverV255(id, match, options) {
  return id === XENO_TRIALS_DEFENSE_READ_ID_V255 ? createXenoTrialsDefenseReadObserverV255(match, options)
    : createXenoTrialsAdvancedTrainingObserverV254(id, match, options);
}
