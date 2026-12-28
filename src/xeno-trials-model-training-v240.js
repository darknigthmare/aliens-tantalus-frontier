import { XENO_TRIALS_FIGHTERS_V96, getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAlternateSignatureV208 } from './xeno-trials-signature-kit-v208.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsAirCombatV252, XENO_TRIALS_AIR_DIVE_V252 } from './xeno-trials-air-combat-v252.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233 } from './xeno-trials-exhibition-ui-v233.js';
import { getXenoTrialsAdvancedTrainingSelectionV235, getXenoTrialsAdvancedTrainingConfigV235,
  createXenoTrialsAdvancedTrainingObserverV235, isXenoTrialsTrainingMirrorV235 } from './xeno-trials-advanced-training-v235.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const copy = value => JSON.parse(JSON.stringify(value));
export const XENO_TRIALS_MODEL_TRAINING_ID_V240 = 'model-mastery';
const actor = (match, side) => match?.fighters?.find(fighter => fighter.side === side);
const active = match => match?.phase === 'active' && !match.paused && !match.result && !match.presentation?.blocksSimulation;
const controlNames = ['left', 'right', 'jump', 'crouch', 'evade', 'guard', 'parry', 'light', 'heavy',
  'special', 'super', 'antiAir', 'signature2', 'signature3', 'tag', 'assist'];
const released = input => !controlNames.some(key => input?.[key] === true);
const cleanMelee = match => !['projectiles', 'acidDropsV152', 'acidPoolsV152']
  .some(key => match[key]?.some(effect => effect.owner === 'player'));

function identity(value) {
  const definition = XENO_TRIALS_FIGHTERS_V96.find(entry => entry.id === (typeof value === 'string' ? value : value?.id));
  return definition && (typeof value === 'string' || definition.profileId === value?.profileId) ? definition : null;
}
function signatureFor(definition) {
  const signatures = ['signature-2', 'signature-3'].map(kind => getXenoTrialsAlternateSignatureV208(definition, kind)).filter(Boolean);
  return signatures.find(entry => !entry.spec.detonationV210 && !entry.spec.projectileStyleV211
    && entry.spec.contactBandV207 !== 'anti-air') || signatures.find(entry => entry.spec.detonationV210) || null;
}

/** A capability projection, independent of course completion. The chosen
 * signature is admitted by the native exact fighter/profile pair. Generic low
 * and anti-air fallback attacks never count as anatomical capability evidence. */
export function getXenoTrialsModelCurriculumV240(value) {
  const definition = identity(value);
  if (!definition) return null;
  const signature = signatureFor(definition);
  if (!signature) return null;
  const sacrificial = signature.spec.detonationV210 === true;
  const air = getXenoTrialsAirCombatV252(definition);
  const contact = { id: 'light-contact', title: 'Mesurer l’approche',
    objective: 'Approcher depuis le point de départ et toucher avec une légère native.', kind: 'light', input: 'light' };
  const signatureExercise = { id: 'model-signature', title: signature.label,
    objective: `Toucher avec ${signature.label} · Signature ${signature.kind === 'signature-2' ? '2' : '3'}${sacrificial ? ' · consommation réelle du modèle' : ''}.`,
    kind: signature.kind, input: signature.kind === 'signature-2' ? 'signature2' : 'signature3',
    signatureId: signature.id, description: signature.description, spec: copy(signature.spec) };
  const defense = { id: 'parry-punish', title: 'Défendre et répondre',
    objective: 'Parer la lourde du miroir, relâcher puis toucher en légère pendant son ouverture native.',
    observerId: 'parry-punish' };
  const neutral = { id: 'neutral-return', title: air ? 'Stabiliser le vol' : 'Récupérer les appuis',
    objective: 'Relâcher toutes les commandes et rester au neutre après la récupération.' };
  const technique = air ? { id:'flight-dive',title:air.label,kind:XENO_TRIALS_AIR_DIVE_V252,input:'special',
    objective:'Après la recharge, touchez le miroir en piqué avec la spéciale.' } : defense;
  const exercises = sacrificial ? [contact, defense, signatureExercise] : [contact, signatureExercise, technique, neutral];
  return freeze({ id: XENO_TRIALS_MODEL_TRAINING_ID_V240, modelId: definition.id, profileId: definition.profileId,
    label: definition.label, family: definition.family, sacrificial, signatureId: signature.id,
    title: `Maîtrise du modèle · ${definition.label}`, timeoutTicks: 14400,
    briefing: air ? `Approchez du miroir en vol. Touchez en légère, en signature et en piqué avec ${definition.label}. Relâchez pour stabiliser le vol.` :
      `Le miroir conserve les capacités et les ressources ordinaires de ${definition.label}. Approchez par vos déplacements, pratiquez sa propre signature et répondez à une lourde réelle.${sacrificial
      ? ' La signature finale consomme réellement le modèle, même sur un raté. La réussite de cet exercice ne change pas le résultat du combat.'
      : ' Relâchez entre les exercices puis retrouvez le neutre après la récupération.'}`,
    exercises, objectives: exercises.map(entry => entry.objective), credits: 0, xp: 0, canonExact: false,
    coverage: 'native-capability-projection' });
}
export function getXenoTrialsModelTrainingCatalogV240() {
  return freeze(XENO_TRIALS_FIGHTERS_V96.map(definition => getXenoTrialsModelCurriculumV240(definition)));
}
export function getModelTrainingMarkerV240(id, variant = null) {
  const definition = XENO_TRIALS_FIGHTERS_V96.find(entry => entry.id === id);
  if (!definition || (definition.variants.length ? !definition.variants.includes(variant) : variant !== null)) return null;
  return `model-mastery:${id}::${variant ?? ''}:v240`;
}
export function normalizeXenoTrialsModelTrainingMarksV240(value) {
  if (!Array.isArray(value)) return [];
  const allowed = new Set(XENO_TRIALS_FIGHTERS_V96.flatMap(definition =>
    (definition.variants.length ? definition.variants : [null]).map(variant => getModelTrainingMarkerV240(definition.id, variant))));
  return [...new Set(value.filter(marker => typeof marker === 'string' && allowed.has(marker)))];
}
export function validCompletionV240(completion, profile) {
  const definition = XENO_TRIALS_FIGHTERS_V96.find(entry => entry.id === completion?.modelId);
  const curriculum = definition && getXenoTrialsModelCurriculumV240(definition);
  return Boolean(curriculum && completion.id === XENO_TRIALS_MODEL_TRAINING_ID_V240
    && completion.profileId === definition.profileId && completion.credits === 0 && completion.xp === 0
    && getXenoTrialsExhibitionCatalogV232(profile).some(member => member.id === completion.modelId && member.variant === completion.variant)
    && completion.marker === getModelTrainingMarkerV240(definition.id, completion.variant)
    && Number.isSafeInteger(completion.nativeTicks) && completion.nativeTicks > 0 && completion.nativeTicks <= curriculum.timeoutTicks
    && completion.completedExercises === curriculum.exercises.length);
}

/** Defaults are owned choices. Submitted unknown identities fail closed; the
 * teacher always uses the exact owned model and palette chosen by the learner. */
export function getXenoTrialsModelTrainingSelectionV240(state, supplied = {}) {
  const catalog = getXenoTrialsExhibitionCatalogV232(state);
  const answer = (reason, selection = null, curriculum = null) => ({ available: reason === null, reason,
    selection, curriculum, catalog: copy(catalog) });
  if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied)) return answer('invalid-owned-selection');
  const first = catalog.find(member => member.id === 'warrior') || catalog[0];
  if (!first) return answer('owned-fighter-required');
  const selected = catalog.find(member => member.value === (supplied.player0 ?? first.value));
  if (!selected) return answer('invalid-owned-selection');
  if (supplied.opponent0 !== undefined && supplied.opponent0 !== selected.value) return answer('matching-owned-mirror-required');
  const modelDummy = supplied.modelDummy ?? 'coach';
  if (!['coach', 'local'].includes(modelDummy)) return answer('native-dummy-required');
  const curriculum = getXenoTrialsModelCurriculumV240(selected.id);
  if (!curriculum) return answer('native-model-curriculum-required');
  const selection = { ...supplied, mode: 'duel', controls: modelDummy === 'local' ? 'local' : 'cpu', modelDummy,
    player0: selected.value, opponent0: selected.value, assists: false, clash: 'off', roundsToWin: 1,
    roundSeconds: 180, seed: 240, record: false, stageId: 'containment-deck', difficulty: 'easy' };
  if (!buildExhibitionConfigV233(selection, state)) return answer('invalid-owned-selection');
  if (!curriculum.exercises.some(e=>e.id==='flight-dive') && !getXenoTrialsAdvancedTrainingSelectionV235('parry-punish', state, selection).available)
    return answer('native-parry-punish-required');
  return answer(null, selection, curriculum);
}
export function getXenoTrialsModelTrainingConfigV240(state, supplied = {}) {
  const answer = getXenoTrialsModelTrainingSelectionV240(state, supplied);
  return answer.available ? buildExhibitionConfigV233(answer.selection, state) : null;
}
export function getXenoTrialsAdvancedTrainingSelectionV240(id, state, supplied = {}) {
  return id === XENO_TRIALS_MODEL_TRAINING_ID_V240 ? getXenoTrialsModelTrainingSelectionV240(state, supplied)
    : getXenoTrialsAdvancedTrainingSelectionV235(id, state, supplied);
}
export function getXenoTrialsAdvancedTrainingConfigV240(id, state, supplied = {}) {
  return id === XENO_TRIALS_MODEL_TRAINING_ID_V240 ? getXenoTrialsModelTrainingConfigV240(state, supplied)
    : getXenoTrialsAdvancedTrainingConfigV235(id, state, supplied);
}

/** The V235 defense observer owns its native parry/opening/contact validation.
 * This observer owns only the course sequence, exact signature witness and
 * released recovery. Neither observer writes any simulation state or reward. */
export function createXenoTrialsModelTrainingObserverV240(match, { coach = true, isCurrentOwner = () => true } = {}) {
  const player = actor(match, 'player'), other = actor(match, 'opponent');
  const curriculum = getXenoTrialsModelCurriculumV240(player?.id);
  // Flyers use the same strict ordinary exhibition admission, without a
  // ground-parry requirement that a permanently airborne body cannot meet.
  const flying = curriculum?.exercises.some(e=>e.id==='flight-dive');
  if (!curriculum || !isXenoTrialsTrainingMirrorV235(match)
    || !flying && !createXenoTrialsAdvancedTrainingObserverV235('parry-punish', match, { coach: false })) return null;
  const modelId = player.id, profileId = curriculum.profileId, variant = player.variant ?? null;
  const marker = getModelTrainingMarkerV240(modelId, variant);
  const teaching = coach && match.config.exhibitionV232.controls !== 'local';
  let index = 0, state = 'active', elapsedTicks = 0, retryCue = '', releaseRequired = false, neutralTicks = 0;
  let lastTick = match.tick || 0, lastEvent = match.serial || 0, candidate = null, defense = null;
  let previousAttackId = player.attack?.id, previousAttackHit = player.attack?.hit === true;
  const current = () => curriculum.exercises[index];
  const currentOwner = () => typeof isCurrentOwner !== 'function' || isCurrentOwner() === true;
  const fail = cue => { if (state === 'active') { state = 'retry'; retryCue = cue; } };
  function advance() {
    index++; candidate = null; neutralTicks = 0; defense = null;
    if (index === curriculum.exercises.length) state = 'complete';
    else releaseRequired = true;
  }
  function stop() { state = 'stopped'; defense = null; candidate = null; return true; }
  function ownerValid() {
    if (currentOwner() && actor(match, 'player') === player && actor(match, 'opponent') === other
      && player.id === modelId && getXenoTrialsFighterV96(player.id)?.profileId === profileId && (player.variant ?? null) === variant) return true;
    stop(); return false;
  }
  function ensureDefense() {
    if (!defense && current()?.observerId) defense = createXenoTrialsAdvancedTrainingObserverV235(current().observerId, match, { coach: teaching });
    return defense;
  }
  function opponentInput(input = {}) {
    if (!ownerValid() || state !== 'active' || !active(match)) return {};
    if (!teaching) return undefined;
    if (releaseRequired) return {};
    return current()?.observerId ? ensureDefense()?.opponentInput(input) ?? {} : {};
  }
  function observe(input = {}, activeTick = false) {
    const tick = match.tick || 0, beforeTick = lastTick, freshTick = tick > beforeTick;
    const rows = (match.events || []).filter(row => row.id > lastEvent);
    lastEvent = Math.max(lastEvent, match.serial || 0, ...rows.map(row => row.id)); lastTick = Math.max(lastTick, tick);
    const attack = player.attack, freshContact = attack?.hit === true && (attack.id !== previousAttackId || !previousAttackHit);
    previousAttackId = attack?.id; previousAttackHit = attack?.hit === true;
    if (!ownerValid() || state !== 'active') return;
    // Always consume receipts while inactive; a resumed observer cannot inherit
    // a contact accepted during a pause, a blocked presentation or a stale call.
    if (!activeTick || !freshTick || match.paused || match.presentation?.blocksSimulation) {
      defense?.observe(input, false); return;
    }
    elapsedTicks += tick - beforeTick;
    if (elapsedTicks > curriculum.timeoutTicks) { fail('Temps de l’atelier écoulé : relancez le cursus depuis ses points de départ.'); return; }
    if (releaseRequired) {
      if (!released(input)) { defense?.observe(input, false); return; }
      releaseRequired = false;
    }
    const exercise = current();
    if (exercise.observerId) {
      const witness = ensureDefense();
      if (!witness) { fail('Défense indisponible pour cette paire native : relancez l’atelier.'); return; }
      witness.observe(input, activeTick);
      if (witness.view().state === 'retry') fail(witness.view().retryCue);
      else if (witness.view().state === 'complete') advance();
    } else if (exercise.id === 'neutral-return') {
      const neutral = released(input) && !player.attack && !player.guard && player.stun <= 0
        && (flying ? player.y > 0 && player.vy === 0 : player.y === 0)
        && !player.movesetV207?.evade && !match.grappleV153;
      neutralTicks = neutral ? neutralTicks + tick - beforeTick : 0;
      if (neutralTicks >= 24) advance();
    } else {
      const accepted = rows.filter(row => row.tick > beforeTick && row.tick <= tick);
      for (const row of accepted) {
        if (row.type === 'attack' && row.side === 'player' && row.kind === exercise.kind
          && attack && row.id === attack.id + 1 && attack.kind === exercise.kind
          && (!exercise.signatureId || row.signatureIdV208 === exercise.signatureId)) {
          candidate = { id: attack.id, tick: row.tick, kind: row.kind, signatureId: row.signatureIdV208 };
        }
      }
      const hit = accepted.find(row => row.type === 'hit' && row.attacker === 'player' && row.side === 'opponent' && row.damage > 0);
      const ordinaryContact = candidate && attack?.id === candidate.id && freshContact && attack.kind === exercise.kind;
      const detonation = curriculum.sacrificial && exercise.id === 'model-signature' && candidate && player.hp === 0
        && accepted.some(row => ['synth-detonation', 'xeno-detonation'].includes(row.type) && row.side === 'player'
          && row.kind === exercise.kind && row.signatureIdV208 === exercise.signatureId);
      if (hit && cleanMelee(match) && (ordinaryContact || detonation)) advance();
      else if (candidate && !attack && state === 'active') {
        fail(exercise.id === 'flight-dive' ? 'Piqué manqué. Alignez-vous sur le miroir et recommencez.'
          : exercise.id === 'light-contact' ? 'Légère sans contact : rapprochez le modèle puis recommencez.'
          : 'Signature sans contact : respectez son allonge et recommencez après récupération.');
      }
    }
    if (state === 'active' && (match.result || match.phase === 'round-over' || match.phase === 'match-over'))
      fail('Combat terminé avant la fin du cursus : relancez l’atelier.');
  }
  function retry() {
    if (state !== 'retry' || !ownerValid() || !active(match)) return false;
    index = 0; state = 'active'; elapsedTicks = 0; retryCue = ''; releaseRequired = true; neutralTicks = 0;
    candidate = null; defense = null; lastTick = match.tick || 0; lastEvent = match.serial || 0;
    previousAttackId = player.attack?.id; previousAttackHit = player.attack?.hit === true;
    return true;
  }
  function view() {
    const exercise = current(), defenseView = defense?.view();
    const spec = exercise?.kind && getXenoTrialsAttackV147(getXenoTrialsFighterV96(modelId), exercise.kind, XENO_TRIALS_ATTACKS_V96[exercise.kind]);
    const gap = Math.max(0, getXenoTrialsBodyGapV105(player, other, player.facing));
    const cue = releaseRequired ? 'RELÂCHEZ LES COMMANDES' : exercise?.observerId ? defenseView?.cue || 'ATTENDEZ LA LOURDE DU MIROIR'
      : exercise?.id === 'neutral-return' ? 'RELÂCHEZ ET ATTENDEZ LA FIN DE RÉCUPÉRATION'
        : exercise?.id === 'flight-dive' ? player.specialCooldown > 0 ? 'ATTENDEZ LA RECHARGE DU PIQUÉ' : 'PIQUÉ · SPÉCIALE'
        : spec && gap > spec.reach * getXenoTrialsFighterV96(modelId).reach ? 'APPROCHEZ PAR VOS DÉPLACEMENTS'
          : exercise?.id === 'model-signature' ? `${exercise.title.toLocaleUpperCase('fr')} · SIGNATURE ${exercise.kind === 'signature-2' ? '2' : '3'}` : 'CONTACT · FRAPPE LÉGÈRE';
    return freeze({ id: XENO_TRIALS_MODEL_TRAINING_ID_V240, title: curriculum.title, briefing: curriculum.briefing,
      objectives: [...curriculum.objectives], index, state, elapsedTicks, retryCue,
      releaseRequired: releaseRequired || defenseView?.releaseRequired === true, cue,
      exerciseId: exercise?.id ?? null, exerciseKind: exercise?.kind ?? null, signatureId: curriculum.signatureId,
      defenseIndex: defenseView?.index ?? null, modelId, profileId, variant, marker,
      sacrificial: curriculum.sacrificial, dummy: teaching ? 'coach' : 'local',
      meter: player.superMeterV148 || 0, meterCost: null, credits: 0, xp: 0, canonExact: false });
  }
  return { opponentInput, observe, view, retry, stop,
    completion: () => state === 'complete' && currentOwner() ? freeze({ id: XENO_TRIALS_MODEL_TRAINING_ID_V240,
      modelId, profileId, variant, marker, nativeTicks: elapsedTicks,
      completedExercises: curriculum.exercises.length, credits: 0, xp: 0 }) : null };
}
export function createXenoTrialsAdvancedTrainingObserverV240(id, match, options = {}) {
  return id === XENO_TRIALS_MODEL_TRAINING_ID_V240 ? createXenoTrialsModelTrainingObserverV240(match, options)
    : createXenoTrialsAdvancedTrainingObserverV235(id, match, options);
}
