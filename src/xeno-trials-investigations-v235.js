import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_CAMPAIGN_V119 } from './xeno-trials-modes-v119.js';
import { getXenoTrialsCharacterRouteViewV234 } from './xeno-trials-character-routes-v234.js';
import { getXenoTrialsPracticeV207 } from './xeno-trials-practice-v207.js';
import { getXenoTrialsHordeProtocolV180 } from './xeno-trials-horde-v180.js';
import { getXenoTrialsOperationV188 } from './xeno-trials-operations-v188.js';

// These enquiries reveal a comparison dossier inside MIRE. They do not make an
// existing roster slot secret, add a franchise identity or authenticate a client
// that controls its own local saves. Native persisted proofs remain authority;
// collectible flags, counters and caller-supplied rewards are never proofs.
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const exact = (value, names) => plain(value) && Object.keys(value).length === names.length && names.every(key => Object.hasOwn(value, key));
const list = value => Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
const proof = (kind, id) => ({ kind, id });
const all = (...conditions) => ({ kind: 'all', conditions });
const any = (...conditions) => ({ kind: 'any', conditions });
const clue = (id, title, titleEn, condition, text, textEn) => ({ id: `xic235-${id}`, title, titleEn, condition, text, textEn });
const entry = (id, fighterId, title, titleEn, sourceWork, description, descriptionEn, clues) => ({
  id: `xinv235-${id}`, fighterId, sourceProfile: getXenoTrialsFighterV96(fighterId).profileId,
  title, titleEn, sourceWork, description, descriptionEn, clues, credits: 0, xp: 0,
  canonStatus: 'original-tantalus-simulation', globallySecretRosterSlot: false,
});

export const XENO_TRIALS_INVESTIGATIONS_V235 = freeze([
  entry('acid-spectrum', 'spitter', 'Le spectre acide', 'The Acid Spectrum', 'Aliens: Colonial Marines · Spitter',
    'Deux étalonnages permettent de rapprocher une signature chimique du registre comparatif. MIRE ouvre un modèle déjà répertorié ; il ne capture pas un organisme réel.',
    'Two calibrations let MIRE compare a chemical signature against its existing library. The terminal opens a registered model; it does not capture a real organism.', [
      clue('acid-range', 'La bande de portée', 'The Range Band', proof('practice', 'distance'),
        'La bande sépare une frappe hors portée du contact réellement mesuré. Cette calibration fournit le premier repère du dossier chimique ; elle ne prouve pas que l’acide touche à travers un obstacle.',
        'The band separates an out-of-range strike from a measured contact. This calibration supplies the chemical dossier’s first reference; it does not imply that acid can pass through an obstacle.'),
      clue('acid-response', 'La réponse défensive', 'The Defensive Response', any(proof('practice', 'guard'), proof('practice', 'anti-air')),
        'Le relevé de garde, ou celui d’interception aérienne, complète l’étalonnage. MIRE peut désormais autoriser la comparaison avec son Spitter de Colonial Marines, en conservant les attaques et limites propres au modèle existant.',
        'A guard reading or an aerial-interception reading completes calibration. MIRE may now authorize comparison with its Colonial Marines Spitter, retaining the existing model’s own attacks and limits.'),
    ]),
  entry('composite-signal', 'xenoborg', 'Le signal composite', 'The Composite Signal', 'Aliens versus Predator (1999) · Xenoborg',
    'Le programme croise un soutien réellement reçu avec une épreuve sous contrainte. Le dossier reconstruit une comparaison du registre AvP, sans inventer un atelier de fabrication sur Tantalus.',
    'The program compares an actual support contact with a constrained evaluation. The dossier reconstructs a comparison from the AvP register without inventing a manufacturing site on Tantalus.', [
      clue('composite-support', 'Le retour du soutien', 'The Support Return', proof('advanced', 'heavy-assist'),
        'L’opérateur a gagné la jauge par ses contacts, payé le soutien lourd puis mesuré son impact. Le terminal conserve l’identité de l’émetteur au lieu de l’attribuer au partenaire actif.',
        'The operator earned meter through contacts, paid for heavy support and measured its impact. The terminal retains the emitter’s identity instead of crediting the active partner.'),
      clue('composite-pressure', 'La mesure sous contrainte', 'The Constrained Reading', any(proof('horde', 'xth180-incoming-1'), proof('challenge', 'one-hp')),
        'Une horde entrante terminée, ou le défi à un seul point de vie, fournit le second contrôle. MIRE rapproche les deux relevés de son Xenoborg AvP : une reconstruction du modèle existant, et non une nouvelle caste ou une alliance canonique.',
        'A completed incoming horde or the one-hit-point challenge supplies the second control. MIRE compares both readings with its AvP Xenoborg: a reconstruction of the existing model, not a new caste or a canonical alliance.'),
    ]),
  entry('line-of-fire', 'synth-sniper', 'La ligne de tir', 'The Firing Line', 'Aliens: Fireteam Elite · Synth Sniper',
    'La protection mesurée doit être recoupée avec une sortie d’escorte ou la certification initiale. Cette enquête autorise un modèle de tir existant, sans lui attribuer un équipement supplémentaire.',
    'Measured protection must be checked against an escort extraction or initial certification. This enquiry authorizes an existing firing model without assigning it extra equipment.', [
      clue('line-protection', 'La marge de protection', 'The Protection Margin', proof('practice', 'guard'),
        'Les deux contacts bloqués du banc de garde sont enregistrés avec leur coût. Une posture défensive validée n’est ni une immunité ni la promesse d’arrêter chaque projectile.',
        'The guard bench records two blocked contacts and their cost. A validated defensive stance is neither immunity nor a promise to stop every projectile.'),
      clue('line-clearance', 'Le couloir dégagé', 'The Cleared Corridor', any(proof('operation', 'xto188-escort-1'), { kind: 'campaign-prefix', count: 3 }),
        'Le convoi a atteint sa sortie, ou les trois contrôles initiaux de campagne sont achevés. MIRE ouvre le dossier Synth Sniper de Fireteam Elite pour comparer sa doctrine à distance ; la scène de Tantalus reste un essai original.',
        'The convoy reached its exit or all three initial campaign controls were completed. MIRE opens the Fireteam Elite Synth Sniper dossier to compare its ranged doctrine; the Tantalus scene remains an original evaluation.'),
    ]),
  entry('low-trajectory', 'panther', 'La trajectoire basse', 'The Low Trajectory', 'Aliens · Kenner, Panther Alien',
    'Une lecture de mobilité doit rencontrer une preuve de poursuite. Le modèle provient du registre de figurines Kenner ; sa présence ici ne modifie aucun film.',
    'A mobility reading must meet a pursuit proof. This model comes from the Kenner figure register; its presence here changes no film.', [
      clue('low-motion', 'Le relevé de mobilité', 'The Mobility Reading', any(proof('practice', 'evasion'), proof('practice', 'anti-air')),
        'Une frappe lourde évitée par le saut, ou une interception aérienne réussie, permet au terminal de distinguer mouvement et contact. Le registre ne déduit aucune capacité d’une simple silhouette.',
        'A heavy strike avoided by jumping or a successful aerial interception lets the terminal distinguish movement from contact. The register infers no ability from a silhouette alone.'),
      clue('low-pursuit', 'Le retour de poursuite', 'The Pursuit Return', any(proof('challenge', 'runner-mirror'), proof('route', 'runner-alien3')),
        'Le duel miroir Runner, ou ses quatre chapitres contigus, clôt la poursuite. MIRE autorise le Panther Alien du registre Kenner comme comparaison de mobilité ; sa fiche et ses proportions restent celles du modèle existant.',
        'The Runner mirror duel or its four contiguous chapters closes the pursuit. MIRE authorizes the Kenner Panther Alien as a mobility comparison; its dossier and proportions remain those of the existing model.'),
    ]),
]);
const ENTRIES = XENO_TRIALS_INVESTIGATIONS_V235;
const CLUES = ENTRIES.flatMap(investigation => investigation.clues.map((item, index) => ({ ...item, investigationId: investigation.id, index })));
const IDS = new Set(ENTRIES.map(item => item.id));
const CLUE_IDS = new Set(CLUES.map(item => item.id));
const fresh = () => ({ schema: 235, clues: [], claimed: [] });

export const getXenoTrialsInvestigationV235 = id => ENTRIES.find(item => item.id === id) || null;

function evidence(condition, profile) {
  if (['all', 'any'].includes(condition.kind)) {
    const children = condition.conditions.map(child => evidence(child, profile));
    const complete = condition.kind === 'all' ? children.every(child => child.complete) : children.some(child => child.complete);
    return { kind: condition.kind, complete, label: condition.kind === 'all' ? 'Toutes les preuves' : 'Une preuve au choix',
      completed: children.filter(child => child.complete).length, total: condition.kind === 'all' ? children.length : 1, children };
  }
  const modes = profile?.modesV119 || {}, id = condition.id;
  if (condition.kind === 'practice') {
    const lesson = getXenoTrialsPracticeV207(id), complete = list(profile?.practiceClearedV207).includes(id);
    return { kind: 'proof', complete, label: `Atelier : ${lesson.title}`, activity: { branch: 'practice', id } };
  }
  if (condition.kind === 'advanced') return { kind: 'proof', complete: list(profile?.advancedTrainingClearedV234).includes(id),
    label: 'Atelier avancé : Soutien lourd', activity: { branch: 'advanced', id } };
  if (condition.kind === 'route') {
    const route = getXenoTrialsCharacterRouteViewV234(id, modes);
    return { kind: 'proof', complete: route.completed === true, label: `Parcours complet : ${route.label}`,
      activity: { branch: 'character-routes', id: route.nextChapterId || route.chapters.at(-1).id } };
  }
  if (condition.kind === 'campaign-prefix') {
    const required = XENO_TRIALS_CAMPAIGN_V119.slice(0, condition.count).map(item => item.id);
    const completed = list(modes.campaignCleared);
    return { kind: 'proof', complete: required.every(id => completed.includes(id)), label: 'Campagne : les trois validations initiales',
      activity: { branch: 'campaign', id: required.find(id => !completed.includes(id)) || required.at(-1) } };
  }
  const isHorde = condition.kind === 'horde', isOperation = condition.kind === 'operation';
  const complete = list(isHorde ? modes.hordeCleared : isOperation ? modes.operationsCleared : modes.challengesCleared).includes(id);
  const title = isHorde ? getXenoTrialsHordeProtocolV180(id).title : isOperation ? getXenoTrialsOperationV188(id).title
    : id === 'one-hp' ? 'Défi 1 PV' : 'Défi Runner vs Runner';
  return { kind: 'proof', complete, label: title, activity: { branch: isHorde ? 'horde' : isOperation ? 'operations' : 'challenges', id } };
}

/** Reconstruct only ordered collectibles backed by the current native profile.
 * A claimed flag does not create ownership; a missing grant cannot be repaired
 * by copying a flag from another profile or inventing a caller reward. */
export function normalizeXenoTrialsInvestigationsProgressV235(value, profile) {
  const result = fresh();
  if (!exact(value, ['schema', 'clues', 'claimed']) || value.schema !== 235
    || !Array.isArray(value.clues) || !Array.isArray(value.claimed)
    || value.clues.length > CLUES.length || value.claimed.length > ENTRIES.length
    || new Set(value.clues).size !== value.clues.length || new Set(value.claimed).size !== value.claimed.length
    || !value.clues.every(id => CLUE_IDS.has(id)) || !value.claimed.every(id => IDS.has(id))) return result;
  for (const id of value.clues) {
    const item = CLUES.find(clue => clue.id === id), investigation = getXenoTrialsInvestigationV235(item.investigationId);
    if (investigation.clues.slice(0, item.index).every(previous => result.clues.includes(previous.id)) && evidence(item.condition, profile).complete)
      result.clues.push(id);
  }
  result.claimed = value.claimed.filter(id => {
    const investigation = getXenoTrialsInvestigationV235(id);
    return list(profile?.unlocked).includes(investigation.fighterId)
      && investigation.clues.every(item => result.clues.includes(item.id) && evidence(item.condition, profile).complete);
  });
  return result;
}

export function getXenoTrialsInvestigationsViewV235(profile, selectedId) {
  const state = normalizeXenoTrialsInvestigationsProgressV235(profile?.investigationsV235, profile);
  const entries = ENTRIES.map(investigation => {
    const claimed = state.claimed.includes(investigation.id), owned = list(profile?.unlocked).includes(investigation.fighterId);
    const clues = investigation.clues.map((item, index) => {
      const collected = state.clues.includes(item.id), proof = evidence(item.condition, profile);
      const entered = investigation.clues.slice(0, index).every(previous => state.clues.includes(previous.id));
      return { id: item.id, title: item.title, titleEn: item.titleEn, collected, entered, evidence: proof,
        canCollect: entered && proof.complete && !collected && !profile?.pending,
        text: collected ? item.text : null, textEn: collected ? item.textEn : null };
    });
    const ready = clues.every(item => item.collected && item.evidence.complete);
    const fighter = getXenoTrialsFighterV96(investigation.fighterId);
    return { id: investigation.id, title: investigation.title, titleEn: investigation.titleEn,
      description: investigation.description, descriptionEn: investigation.descriptionEn,
      selected: investigation.id === (IDS.has(selectedId) ? selectedId : ENTRIES[0].id),
      clues, clueCount: clues.filter(item => item.collected).length, claimed, alreadyOwned: owned,
      status: claimed ? 'claimed' : ready ? 'ready' : clues.some(item => item.collected) ? 'investigating' : 'sealed',
      canClaim: ready && !claimed && !profile?.pending,
      identity: ready || claimed || owned ? { id: fighter.id, label: fighter.label, family: fighter.family, sourceWork: investigation.sourceWork,
        sourceProfile: investigation.sourceProfile } : null,
      credits: 0, xp: 0, canonStatus: investigation.canonStatus };
  });
  return { schema: 235, entries, selected: entries.find(item => item.selected),
    collectedClues: state.clues.length, totalClues: CLUES.length, claimed: state.claimed.length,
    total: ENTRIES.length, evaluationInProgress: !!profile?.pending };
}

export function collectXenoTrialsInvestigationClueStateV235(value, id, profile) {
  const state = normalizeXenoTrialsInvestigationsProgressV235(value, profile);
  if (profile?.pending) return { applied: false, state, reason: 'evaluation-in-progress' };
  const item = CLUES.find(clue => clue.id === id);
  if (!item) return { applied: false, state, reason: 'unknown-clue' };
  if (state.clues.includes(id)) return { applied: false, state, reason: 'already-collected' };
  const investigation = getXenoTrialsInvestigationV235(item.investigationId);
  if (!investigation.clues.slice(0, item.index).every(previous => state.clues.includes(previous.id)))
    return { applied: false, state, reason: 'previous-clue-required' };
  if (!evidence(item.condition, profile).complete) return { applied: false, state, reason: 'native-proof-required' };
  state.clues.push(id);
  return { applied: true, state, reason: null, investigationId: investigation.id, clueId: id };
}

export function claimXenoTrialsInvestigationStateV235(value, id, profile) {
  const state = normalizeXenoTrialsInvestigationsProgressV235(value, profile);
  if (!IDS.has(id)) return { applied: false, state, reason: 'unknown-investigation' };
  if (profile?.pending) return { applied: false, state, reason: 'evaluation-in-progress' };
  if (state.claimed.includes(id)) return { applied: false, state, reason: 'already-claimed' };
  const investigation = getXenoTrialsInvestigationV235(id);
  if (!investigation.clues.every(item => state.clues.includes(item.id) && evidence(item.condition, profile).complete))
    return { applied: false, state, reason: 'native-proofs-and-clues-required' };
  const alreadyOwned = list(profile?.unlocked).includes(investigation.fighterId);
  state.claimed.push(id);
  return { applied: true, state, reason: null, investigationId: id, alreadyOwned,
    unlockId: alreadyOwned ? null : investigation.fighterId, credits: 0, xp: 0 };
}
