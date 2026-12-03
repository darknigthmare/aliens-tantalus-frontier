import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsHurtBoundsV207 } from './xeno-trials-moveset-v207.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233 } from './xeno-trials-exhibition-ui-v233.js';
import { getXenoTrialsAdvancedTrainingSelectionV246, getXenoTrialsAdvancedTrainingConfigV246,
  createXenoTrialsAdvancedTrainingObserverV246 } from './xeno-trials-assist-punish-training-v246.js';

export const XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247 = 'projectile-defense';
export const XENO_TRIALS_PROJECTILE_DEFENSE_INTERRUPTED_V247 = 'Relevé interrompu : relâchez les commandes puis recommencez avec votre affectation.';
export const XENO_TRIALS_PROJECTILE_DEFENSE_V247 = Object.freeze({ id: XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247,
  title: 'Ligne de tir · garde et saut', timeoutTicks: 14400, credits: 0, xp: 0, canonExact: false,
  briefing: 'La cellule MIRE compare deux réponses au tir du Spitter. Bloquez sa première projection face à lui, relâchez, puis sautez au départ de la seconde. Laissez le tir passer sous vous et se dissiper avant de retrouver vos appuis. La garde absorbe le choc et laisse une blessure légère.',
  objectives: Object.freeze(['Bloquer la première projection du Spitter en lui faisant face.', 'Relâcher toutes les commandes après le choc.',
    'Sauter au départ du second tir et laisser sa trajectoire passer sous le corps.', 'Atterrir, laisser le tir se dissiper et retrouver le neutre.']) });
const profiles = Object.freeze({ warrior: 'castes-film_warrior_aliens_1986', spitter: 'castes-game_acm_spitter' });
const receipts = new WeakMap();
const keys = ['left', 'right', 'jump', 'guard', 'light', 'heavy', 'special', 'super', 'crouch', 'evade',
  'antiAir', 'parry', 'signature2', 'signature3', 'tag', 'assist', 'interact'];
const released = input => !keys.some(key => input?.[key] === true);
const active = match => match?.phase === 'active' && !match.paused && !match.result && !match.presentation?.blocksSimulation;
const exact = member => member && profiles[member.id] === getXenoTrialsFighterV96(member.id)?.profileId && (member.variant ?? null) === null;
const clean = match => !match.tagV232 && !match.grappleV153 && !match.acidDropsV152?.length && !match.acidPoolsV152?.length;

/** Ordinary, permanently owned Warrior/Spitter exhibition. The workshop grants
 * neither the Spitter's authorization nor a fighter/resource/position override. */
export function getXenoTrialsProjectileDefenseSelectionV247(state, supplied = {}) {
  const catalog = getXenoTrialsExhibitionCatalogV232(state);
  const answer = (reason, selection = null) => ({ available: reason === null, reason, selection, catalog,
    workshop: XENO_TRIALS_PROJECTILE_DEFENSE_V247 });
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied)) return answer('invalid-owned-selection');
  const warrior = catalog.find(member => member.id === 'warrior' && exact(member));
  const spitter = catalog.find(member => member.id === 'spitter' && exact(member));
  if (!warrior || !spitter) return answer('owned-warrior-spitter-required');
  if (supplied.player0 !== undefined && supplied.player0 !== warrior.value
    || supplied.opponent0 !== undefined && supplied.opponent0 !== spitter.value) return answer('warrior-spitter-required');
  const projectileDefenseDummy = supplied.projectileDefenseDummy ?? 'coach';
  if (!['coach', 'local'].includes(projectileDefenseDummy)) return answer('native-partner-required');
  const selection = { ...supplied, mode: 'duel', controls: projectileDefenseDummy === 'local' ? 'local' : 'cpu',
    player0: warrior.value, opponent0: spitter.value, assists: false, clash: 'off', roundsToWin: 1,
    roundSeconds: 180, stageId: 'containment-deck', difficulty: 'easy', seed: 247, record: false, projectileDefenseDummy };
  return buildExhibitionConfigV233(selection, state) ? answer(null, selection) : answer('invalid-owned-selection');
}
export function getXenoTrialsProjectileDefenseConfigV247(state, supplied = {}) {
  const answer = getXenoTrialsProjectileDefenseSelectionV247(state, supplied);
  return answer.available ? buildExhibitionConfigV233(answer.selection, state) : null;
}
export function getXenoTrialsAdvancedTrainingSelectionV247(id, state, supplied = {}) {
  return id === XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247 ? getXenoTrialsProjectileDefenseSelectionV247(state, supplied)
    : getXenoTrialsAdvancedTrainingSelectionV246(id, state, supplied);
}
export function getXenoTrialsAdvancedTrainingConfigV247(id, state, supplied = {}) {
  return id === XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247 ? getXenoTrialsProjectileDefenseConfigV247(state, supplied)
    : getXenoTrialsAdvancedTrainingConfigV246(id, state, supplied);
}
function admitted(match) {
  const config = match?.config, exhibition = config?.exhibitionV232;
  if (match?.tick !== 0 || !active(match) || !clean(match) || match.projectiles?.length || match.fighters?.length !== 2
    || exhibition?.mode !== 'duel' || !['cpu', 'local'].includes(exhibition.controls) || exhibition.assists || exhibition.clashV233
    || config.activityV119 || config.hordeV180 || config.coopV234 || config.operationV188 || config.rulesV119?.initialHp != null
    || config.rulesV119?.noSpecial || config.rulesV119?.specialLockSeconds || config.rulesV119?.goal !== 'eliminate'
    || config.rulesV119?.timeLimitSeconds != null || ['practice', 'practiceV164', 'practiceV207', 'practiceV208',
      'practiceV232', 'training', 'trainingV164'].some(key => config[key])) return null;
  if (!match.fighters.every((member, index) => {
    const definition = getXenoTrialsFighterV96(index === 0 ? 'warrior' : 'spitter');
    return member.id === definition.id && member.side === (index === 0 ? 'player' : 'opponent') && exact(member)
      && member.hp === definition.hp && member.stamina === definition.stamina && member.superMeterV148 === 0
      && !member.attack && member.y === 0 && member.vy === 0 && member.stun === 0
      && ['hits', 'damage', 'blocks', 'specials'].every(key => member.stats?.[key] === 0);
  })) return null;
  return getXenoTrialsAttackV147(getXenoTrialsFighterV96('spitter'), 'special', XENO_TRIALS_ATTACKS_V96.special);
}

/** Read-only native witness. opponentInput captures the pre-step view even for
 * a local operator; the optional coach only emits ordinary opposing controls.
 * Projectile impacts have no projectile ID, so certification requires one exact
 * native L object, an isolated swept contact and matching native HP/block deltas. */
export function createXenoTrialsProjectileDefenseObserverV247(match, { coach = true, isCurrentOwner = () => true } = {}) {
  const spec = admitted(match);
  if (!spec) return null;
  const [player, opponent] = match.fighters, teaching = coach && match.config.exhibitionV232.controls !== 'local';
  let state = 'active', index = 0, elapsedTicks = 0, neutralTicks = 0, retryCue = '', due = null;
  let lastTick = 0, lastEvent = match.serial || 0, before = null, first = null, second = null;
  let block = null, releaseTick = null, jumpTick = null, crossing = null, endTick = null, completionReceipt = null;
  const owner = () => isCurrentOwner() === true && match.fighters[0] === player && match.fighters[1] === opponent
    && player.id === 'warrior' && opponent.id === 'spitter' && exact(player) && exact(opponent);
  function stop() { state = 'stopped'; completionReceipt = null; retryCue = XENO_TRIALS_PROJECTILE_DEFENSE_INTERRUPTED_V247; }
  const live = () => { if (!owner()) { stop(); return false; } return state !== 'stopped'; };
  const fail = cue => { if (state === 'active') { state = 'retry'; retryCue = cue; } };
  function interrupted() {
    if (match.paused && state === 'active' && (first?.shot && !block || second))
      fail('Ligne de tir interrompue : recommencez avec une nouvelle affectation.');
  }
  function opponentInput() {
    if (!live()) return teaching ? {} : undefined;
    interrupted();
    before = active(match) && state === 'active' ? { tick: match.tick, hp: player.hp, blocks: player.stats.blocks,
      stamina: player.stamina, playerX: player.x, y: player.y, hurt: getXenoTrialsHurtBoundsV207(player),
      shots: match.projectiles.map(shot => ({ ref: shot, x: shot.x, y: shot.y, life: shot.life })) } : null;
    if (!teaching) return undefined;
    if (!active(match) || state !== 'active' || ![0, 2].includes(index) || (index === 0 ? first : second)
      || player.y !== 0 || player.attack || player.stun > 0 || opponent.y !== 0 || opponent.attack || opponent.stun > 0
      || opponent.specialCooldown > 0 || opponent.stamina < spec.cost) return {};
    const gap = getXenoTrialsBodyGapV105(opponent, player);
    if (gap > 260) { due = null; return opponent.x > player.x ? { left: true } : { right: true }; }
    if (gap < 180) { due = null; return opponent.x > player.x ? { right: true } : { left: true }; }
    due ??= match.tick + 72;
    return match.tick >= due ? { special: true } : {};
  }
  function observe(input = {}, activeTick = true) {
    const tick = match.tick, priorTick = lastTick, rows = match.events.filter(row => row.id > lastEvent);
    lastTick = tick; lastEvent = Math.max(lastEvent, match.serial || 0);
    if (!live()) return;
    interrupted();
    if (state !== 'active') return;
    if (match.result || player.hp <= 0 || opponent.hp <= 0) { fail('Relevé clos : recommencez avec une nouvelle affectation.'); return; }
    if (!activeTick || tick <= priorTick || !active(match)) return;
    elapsedTicks += tick - priorTick;
    if (elapsedTicks > XENO_TRIALS_PROJECTILE_DEFENSE_V247.timeoutTicks) { fail('Fenêtre de relevé écoulée : recommencez.'); return; }
    if (!before || before.tick !== tick - 1 || priorTick !== tick - 1) { fail('Ligne de tir interrompue : recommencez le relevé.'); return; }
    if (!clean(match) || player.attack || rows.some(row => row.type === 'attack' && row.side === 'player')
      || rows.some(row => ['hit', 'guard-break', 'parry-v208'].includes(row.type))) {
      fail('Trajectoire non maîtrisée : bloquez le premier tir, puis sautez au départ du second.'); return;
    }
    for (const row of rows.filter(row => row.type === 'attack' && row.side === 'opponent')) {
      const attack = opponent.attack, gap = getXenoTrialsBodyGapV105(opponent, player);
      if (![0, 2].includes(index) || (index === 0 ? first : second) || row.kind !== 'special'
        || attack?.kind !== 'special' || attack.id !== row.id - 1 || gap < 180 || gap > 300 || player.y !== 0
        || opponent.x <= player.x || attack.facing !== -1) {
        fail('Le relevé attend deux projections espacées du Spitter.'); return;
      }
      const shot = { attack, id: attack.id, attackEventId: row.id, attackTick: row.tick,
        playerX: player.x, shot: null, emittedTick: null };
      if (index === 0) first = shot; else second = shot;
    }
    const current = index < 2 ? first : second || first;
    if (opponent.attack && opponent.attack !== current?.attack) { fail('Une autre attaque coupe la ligne de tir.'); return; }
    if (match.projectiles.length > 1 || match.projectiles.some(shot => shot !== current?.shot &&
      (current?.shot || shot.id !== current?.id || shot.owner !== 'opponent' || shot.style !== 'acid'
        || shot.spec !== spec || shot.power !== getXenoTrialsFighterV96('spitter').power))) {
      fail('Une autre trajectoire coupe le relevé.'); return;
    }
    if (current && !current.shot && match.projectiles.length === 1) {
      current.shot = match.projectiles[0]; current.emittedTick = tick;
    }
    if (block && (player.hp !== block.hp || player.stats.blocks !== 1)) {
      fail('Le second tir doit passer sans nouveau choc.'); return;
    }
    if (index === 0) {
      const contacts = rows.filter(row => row.type === 'block');
      if (contacts.length) {
        const row = contacts[0], shot = first?.shot, previous = before.shots.find(value => value.ref === shot);
        // The native impact moves the guarded actor after collision. The
        // pre-step hurtbox is the collider which the shot actually reached.
        const body = before.hurt;
        const swept = previous && Math.max(previous.x, shot.x) >= body.left - 9
          && Math.min(previous.x, shot.x) <= body.right + 9 && shot.y >= body.bottom && shot.y <= body.top;
        if (contacts.length !== 1 || row.side !== 'player' || row.attacker !== 'opponent' || row.damage !== 3
          || !previous || previous.life <= 1 / 120 || shot.life > 0 || match.projectiles.includes(shot) || !swept
          || input.guard !== true || input.crouch === true || !player.guard || player.y !== 0
          || player.x !== before.playerX - spec.push * .25 || player.facing !== -shot.direction
          || before.hp - player.hp !== row.damage || player.stats.blocks - before.blocks !== 1
          || Math.abs(before.stamina - player.stamina - spec.damage * .82 - 5 / 120) > .000001
          || before.blocks !== 0 || first.emittedTick >= row.tick) {
          fail('Bloquez la projection de face, au sol, sans quitter la ligne.'); return;
        }
        block = { eventId: row.id, tick, damage: row.damage, hp: player.hp, guardCost: spec.damage * .82,
          staminaBefore: before.stamina, staminaAfter: player.stamina };
        index = 1; due = null;
      } else if (first?.shot && !match.projectiles.includes(first.shot)) fail('Premier tir évité : bloquez d’abord sa projection.');
      return;
    }
    if (index === 1) {
      if (released(input) && !player.guard && player.y === 0) { releaseTick = tick; index = 2; due = null; }
      return;
    }
    if (index === 2) {
      const shot = second?.shot, previous = before.shots.find(value => value.ref === shot);
      const body = getXenoTrialsHurtBoundsV207(player);
      if (second && player.x !== second.playerX) { fail('Gardez la ligne et sautez au-dessus du tir.'); return; }
      if (!jumpTick && before.y === 0 && player.y > 0 && player.vy > 0 && input.jump === true && second?.shot
        && tick > releaseTick && tick >= second.emittedTick) jumpTick = tick;
      if (!crossing && jumpTick && previous && match.projectiles.includes(shot) && shot.life > 0
        && previous.x >= before.hurt.left - 9 && shot.x < body.left - 9 && shot.direction === -1
        && Math.min(before.hurt.bottom, body.bottom) > shot.y && player.x === before.playerX) {
        crossing = { tick, shotX: shot.x, shotY: shot.y, hurtBottom: Math.min(before.hurt.bottom, body.bottom),
          hurtLeft: body.left, hp: player.hp }; index = 3;
      } else if (shot && !match.projectiles.includes(shot)) fail('Saut manqué : laissez la seconde projection passer sous le corps.');
      return;
    }
    if (index === 3) {
      if (!match.projectiles.includes(second.shot) && second.shot.life <= 0) endTick ??= tick;
      const neutral = endTick && released(input) && !player.attack && !opponent.attack && player.stun <= 0
        && opponent.stun <= 0 && !player.guard && !opponent.guard && !player.movesetV207?.low
        && !player.movesetV207?.evade && player.y === 0 && opponent.y === 0 && match.projectiles.length === 0;
      neutralTicks = neutral ? neutralTicks + 1 : 0;
      if (neutralTicks >= 24) { index = 4; state = 'complete'; }
    }
  }
  function completion() {
    if (!live() || state !== 'complete') return null;
    if (!active(match)) { stop(); return null; }
    completionReceipt ??= Object.freeze({ id: XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247, modelId: player.id,
      profileId: profiles.warrior, opponentId: opponent.id, opponentProfileId: profiles.spitter,
      nativeTicks: elapsedTicks, completedExercises: 4, firstProjectileId: first.id, firstEmissionTick: first.emittedTick,
      blockEventId: block.eventId, blockTick: block.tick, chipDamage: block.damage, blockedHp: block.hp,
      guardCost: block.guardCost, guardStaminaBefore: block.staminaBefore, guardStaminaAfter: block.staminaAfter,
      releasedTick: releaseTick, secondProjectileId: second.id, secondAttackTick: second.attackTick,
      secondEmissionTick: second.emittedTick, jumpTick, crossingTick: crossing.tick, crossingShotX: crossing.shotX,
      crossingShotY: crossing.shotY, crossingHurtLeft: crossing.hurtLeft, crossingHurtBottom: crossing.hurtBottom,
      endTick, neutralTick: lastTick, finalHp: player.hp, credits: 0, xp: 0 });
    receipts.set(completionReceipt, () => {
      if (!live() || state !== 'complete') return false;
      if (!active(match) || player.hp !== block.hp || player.stats.blocks !== 1) { stop(); return false; }
      return completionReceipt.secondProjectileId === second?.id && first?.shot !== second?.shot;
    });
    return completionReceipt;
  }
  function view() {
    live(); interrupted();
    const cues = ['GARDE DE FACE · ABSORBEZ LA PREMIÈRE PROJECTION', 'RELÂCHEZ LES COMMANDES',
      second?.shot ? 'SAUTEZ · LAISSEZ PASSER LE TIR SOUS VOUS' : 'GARDE RELÂCHÉE · ATTENDEZ LE DÉPART DU TIR',
      'LAISSEZ LE TIR SE DISSIPER · RETROUVEZ VOS APPUIS', 'LIGNE DE TIR MAÎTRISÉE'];
    return Object.freeze({ ...XENO_TRIALS_PROJECTILE_DEFENSE_V247, state, phase: index, index, elapsedTicks,
      retryCue, releaseRequired: index === 1, cue: state === 'stopped' ? XENO_TRIALS_PROJECTILE_DEFENSE_INTERRUPTED_V247 : cues[index],
      coach: teaching, firstProjectileId: first?.id ?? null, secondProjectileId: second?.id ?? null,
      secondEmitted: Boolean(second?.shot), crossingTick: crossing?.tick ?? null, neutralTicks });
  }
  // A retry starts a new ordinary exhibition. It never rewinds or refills this one.
  return { opponentInput, observe, completion, view, stop, retry: () => false };
}
export function validXenoTrialsProjectileDefenseCompletionV247(receipt, profile) {
  if (!receipt || !receipts.get(receipt)?.()) return false;
  const catalog = getXenoTrialsExhibitionCatalogV232(profile);
  return receipt.id === XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247 && receipt.profileId === profiles.warrior
    && receipt.opponentProfileId === profiles.spitter && ['warrior', 'spitter'].every(id => catalog.some(member => member.id === id && exact(member)))
    && receipt.completedExercises === 4 && receipt.firstProjectileId < receipt.secondProjectileId && receipt.chipDamage === 3
    && receipt.guardCost === XENO_TRIALS_ATTACKS_V96.special.damage * .82
    && Math.abs(receipt.guardStaminaBefore - receipt.guardStaminaAfter - receipt.guardCost - 5 / 120) < .000001
    && receipt.firstEmissionTick < receipt.blockTick && receipt.blockTick < receipt.releasedTick
    && receipt.releasedTick < receipt.secondAttackTick && receipt.secondAttackTick < receipt.secondEmissionTick
    && receipt.secondEmissionTick <= receipt.jumpTick && receipt.jumpTick < receipt.crossingTick
    && receipt.crossingShotX < receipt.crossingHurtLeft - 9 && receipt.crossingShotY < receipt.crossingHurtBottom
    && receipt.crossingTick < receipt.endTick && receipt.neutralTick >= receipt.endTick + 23
    && receipt.blockedHp === getXenoTrialsFighterV96('warrior').hp - receipt.chipDamage && receipt.finalHp === receipt.blockedHp
    && receipt.nativeTicks > 0 && receipt.nativeTicks <= 14400 && receipt.credits === 0 && receipt.xp === 0;
}
export function createXenoTrialsAdvancedTrainingObserverV247(id, match, options = {}) {
  return id === XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247 ? createXenoTrialsProjectileDefenseObserverV247(match, options)
    : createXenoTrialsAdvancedTrainingObserverV246(id, match, options);
}
