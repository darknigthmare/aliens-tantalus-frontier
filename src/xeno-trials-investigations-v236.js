import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_CAMPAIGN_V119 } from './xeno-trials-modes-v119.js';
import { getXenoTrialsCharacterRouteViewV235 } from './xeno-trials-character-routes-v235.js';
import { getXenoTrialsAdvancedTrainingV235 } from './xeno-trials-advanced-training-v235.js';
import { getXenoTrialsHordeProtocolV180 } from './xeno-trials-horde-v180.js';
import { getXenoTrialsOperationV188 } from './xeno-trials-operations-v188.js';
import { XENO_TRIALS_INVESTIGATIONS_V235, getXenoTrialsInvestigationV235,
  getXenoTrialsInvestigationsViewV235 } from './xeno-trials-investigations-v235.js';

// A second set of MIRE comparison dossiers, not new creatures or canonical
// encounters. V235 collectibles keep their own schema, IDs and transactions.
const freeze = value => { if (value && typeof value === 'object' && !Object.isFrozen(value)) {
  Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const exact = (value, names) => plain(value) && Object.keys(value).length === names.length && names.every(key => Object.hasOwn(value, key));
const list = value => Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
const proof = (kind, id) => ({ kind, id });
const any = (...conditions) => ({ kind: 'any', conditions });
const clue = (id, title, titleEn, condition, text, textEn) => ({ id: `xic236-${id}`, title, titleEn, condition, text, textEn });
const entry = (id, fighterId, title, titleEn, sourceWork, description, descriptionEn, clues) => ({
  id: `xinv236-${id}`, fighterId, sourceProfile: getXenoTrialsFighterV96(fighterId).profileId,
  title, titleEn, sourceWork, description, descriptionEn, clues, credits: 0, xp: 0,
  canonStatus: 'original-tantalus-simulation', globallySecretRosterSlot: false,
});

export const XENO_TRIALS_NEW_INVESTIGATIONS_V236 = freeze([
  entry('broken-cadence', 'mire-v209-deacon', 'La cadence rompue', 'The Broken Cadence', 'Prometheus · Deacon, adaptation du registre',
    'Un contre mesuré et un contrôle de confinement permettent de rapprocher une cadence d’un modèle déjà enregistré. Cette enquête MIRE n’ajoute aucune rencontre aux œuvres du registre.',
    'A measured counter and a containment check let MIRE compare a cadence with a registered model. This MIRE enquiry adds no encounter to the register’s source works.', [
      clue('cadence-opening', 'L’ouverture après contact', 'The Opening After Contact', proof('advanced', 'parry-punish'),
        'La parade lourde a réellement ouvert une fenêtre, puis la frappe légère a touché avant sa fermeture. Ce relevé décrit la défense de l’opérateur ; il ne prétend pas que le Deacon possède une parade supplémentaire.',
        'A real heavy parry opened a window and a light strike connected before it closed. This reading describes the operator’s defence; it does not give the Deacon an additional parry.'),
      clue('cadence-control', 'La seconde mesure', 'The Second Reading', any({ kind: 'campaign-prefix', count: 3 }, proof('horde', 'xth180-quarantine-1')),
        'Les trois contrôles initiaux, ou une quarantaine entièrement terminée, fournissent une mesure indépendante. MIRE autorise le Deacon de son registre avec ses attaques, sa taille et ses limites existantes. Aucun organisme réel n’est recruté.',
        'All three initial controls or a fully completed quarantine supply an independent reading. MIRE authorizes its registered Deacon with its existing attacks, dimensions and limits. No real organism is recruited.'),
    ]),
  entry('mobile-trace', 'mire-v209-neomorph', 'La trace mobile', 'The Moving Trace', 'Alien: Covenant · Neomorph adulte, adaptation du registre',
    'Deux interceptions et une poursuite documentée séparent mouvement et contact. Le terminal compare un modèle adulte existant sans modifier les événements de son œuvre source.',
    'Two interceptions and a documented pursuit separate movement from contact. The terminal compares an existing adult model without changing the events of its source work.', [
      clue('mobile-interception', 'Les deux passages', 'The Two Passes', proof('advanced', 'anti-air-intercept'),
        'Le miroir a sauté deux fois et chaque interception a touché pendant le vol correspondant. Le terminal conserve les instants de contact ; il ne transforme pas une silhouette en capacité de vol.',
        'The mirror jumped twice and each interception connected during the corresponding jump. The terminal retains the contact timings; it does not turn a silhouette into a flight ability.'),
      clue('mobile-pursuit', 'La continuité de poursuite', 'The Pursuit Continuity', any(proof('horde', 'xth180-pursuit-1'), proof('route', 'runner-alien3')),
        'La horde de poursuite terminée, ou les quatre chapitres contigus du Runner, confirme la continuité du suivi. MIRE ouvre le modèle Neomorph adulte sans mélanger son identité au Runner ni lui attribuer ses dimensions.',
        'A completed pursuit horde or all four contiguous Runner chapters confirms tracking continuity. MIRE opens the adult Neomorph model without merging its identity with the Runner or assigning it the Runner’s dimensions.'),
    ]),
  entry('crest-index', 'mire-v210-praetorian-afe', 'L’index de la crête', 'The Crest Index', 'Registre MIRE · Praetorian · AFE, édition distincte',
    'Un dégagement réel doit être recoupé avec une finale de confinement ou un parcours de doctrine synthétique. Le dossier conserve les éditions du registre séparées au lieu de fusionner leurs silhouettes.',
    'A real escape must be checked against a containment finale or a synthetic-doctrine route. This dossier keeps the register’s editions separate instead of merging their silhouettes.', [
      clue('crest-release', 'Le retour au neutre', 'The Return to Neutral', proof('advanced', 'grab-escape'),
        'L’opérateur a subi une prise admise, tenu la garde jusqu’au dégagement puis retrouvé le neutre. Le relevé porte sur cette paire de prise réellement disponible ; il n’invente pas une prise pour chaque caste.',
        'The operator entered an admitted grab, held guard until escape and returned to neutral. The reading covers that actually available grab pair; it does not invent a grab for every caste.'),
      clue('crest-edition', 'La séparation des éditions', 'The Edition Separation', any(proof('horde', 'xth186-quarantine-1'), proof('route', 'synth-trooper-afe')),
        'Le contact majeur de quarantaine a été vaincu avec sa horde, ou les quatre chapitres Synth Trooper AFE sont achevés. MIRE ouvre uniquement son Praetorian AFE original. Son visuel interprété et son équilibrage restent distincts des autres éditions du registre.',
        'The quarantine major contact and its horde were defeated or all four AFE Synth Trooper chapters were completed. MIRE opens only its original AFE Praetorian. Its interpreted appearance and balance remain distinct from the register’s other editions.'),
    ]),
  entry('relay-echo', 'mire-v210-siren', 'L’écho du relais', 'The Relay Echo', 'Registre MIRE · Siren, index AFE2',
    'Le terminal recoupe une défense mesurée et une chaîne de relais vérifiée. Le dossier ouvre un modèle original MIRE déjà indexé ; aucun nom de dossier ne crée un pouvoir absent de son kit.',
    'The terminal checks a measured defence against a verified relay chain. This dossier opens an already indexed original MIRE model; a dossier name creates no power absent from its kit.', [
      clue('relay-defence', 'Le relevé sous pression', 'The Reading Under Pressure', any(proof('advanced', 'parry-punish'), proof('advanced', 'grab-escape')),
        'Une punition dans l’ouverture de parade, ou un dégagement suivi du retour au neutre, fournit une réponse défensive vérifiée. MIRE conserve la nature exacte de l’épreuve au lieu de déduire une attaque d’un nom de dossier.',
        'A punish inside the parry opening or an escape followed by a return to neutral supplies a verified defensive response. MIRE retains the exact evaluation instead of inferring an attack from a dossier name.'),
      clue('relay-continuity', 'Le relais confirmé', 'The Confirmed Relay', any(proof('operation', 'xto188-relay-1'), { kind: 'campaign-prefix', count: 6 }),
        'Les trois relais de secours ont été réarmés et la sortie atteinte, ou les six validations initiales de campagne sont conservées. Le rapprochement autorise Siren avec ses frappes existantes. La chaîne de relais et l’enquête sont une fiction Tantalus, sans nouvelle alliance biologique.',
        'All three emergency relays were rearmed and the exit reached or all six initial campaign validations were retained. The comparison authorizes Siren with its existing strikes. The relay chain and enquiry are Tantalus fiction, without a new biological alliance.'),
    ]),
]);

const NEW = XENO_TRIALS_NEW_INVESTIGATIONS_V236;
export const XENO_TRIALS_INVESTIGATIONS_V236 = Object.freeze([...XENO_TRIALS_INVESTIGATIONS_V235, ...NEW]);
const CLUES = NEW.flatMap(investigation => investigation.clues.map((item, index) => ({ ...item, investigationId: investigation.id, index })));
const IDS = new Set(NEW.map(item => item.id));
const CLUE_IDS = new Set(CLUES.map(item => item.id));
const fresh = () => ({ schema: 236, clues: [], claimed: [] });
export const getXenoTrialsInvestigationV236 = id => NEW.find(item => item.id === id) || getXenoTrialsInvestigationV235(id);

function evidence(condition, profile) {
  if (['all', 'any'].includes(condition.kind)) {
    const children = condition.conditions.map(child => evidence(child, profile));
    return { kind: condition.kind, complete: condition.kind === 'all' ? children.every(child => child.complete) : children.some(child => child.complete),
      label: condition.kind === 'all' ? 'Toutes les preuves' : 'Une preuve au choix',
      completed: children.filter(child => child.complete).length, total: condition.kind === 'all' ? children.length : 1, children };
  }
  const modes = profile?.modesV119 || {}, id = condition.id;
  if (condition.kind === 'advanced') {
    const lesson = getXenoTrialsAdvancedTrainingV235(id);
    return { kind: 'proof', complete: !!lesson && list(profile?.advancedTrainingClearedV234).includes(id),
      label: `Atelier avancé : ${lesson?.title || id}`, activity: { branch: 'advanced', id } };
  }
  if (condition.kind === 'route') {
    const route = getXenoTrialsCharacterRouteViewV235(id, modes);
    return { kind: 'proof', complete: route?.completed === true, label: `Parcours complet : ${route?.label || id}`,
      activity: route ? { branch: 'character-routes', id: route.nextChapterId || route.chapters.at(-1).id } : null };
  }
  if (condition.kind === 'campaign-prefix') {
    const required = XENO_TRIALS_CAMPAIGN_V119.slice(0, condition.count).map(item => item.id), completed = list(modes.campaignCleared);
    return { kind: 'proof', complete: required.length === condition.count && required.every(id => completed.includes(id)),
      label: `Campagne : les ${condition.count} validations initiales`,
      activity: { branch: 'campaign', id: required.find(id => !completed.includes(id)) || required.at(-1) } };
  }
  const horde = condition.kind === 'horde', definition = horde ? getXenoTrialsHordeProtocolV180(id) : getXenoTrialsOperationV188(id);
  return { kind: 'proof', complete: !!definition && list(horde ? modes.hordeCleared : modes.operationsCleared).includes(id),
    label: definition?.title || id, activity: { branch: horde ? 'horde' : 'operations', id } };
}

/** Only the new eight collectibles live here. Both generations recheck native
 * persisted proofs. A claimed flag never creates ownership by normalization. */
export function normalizeXenoTrialsInvestigationsProgressV236(value, profile) {
  const state = fresh();
  if (!exact(value, ['schema', 'clues', 'claimed']) || value.schema !== 236
    || !Array.isArray(value.clues) || !Array.isArray(value.claimed)
    || value.clues.length > CLUES.length || value.claimed.length > NEW.length
    || new Set(value.clues).size !== value.clues.length || new Set(value.claimed).size !== value.claimed.length
    || !value.clues.every(id => CLUE_IDS.has(id)) || !value.claimed.every(id => IDS.has(id))) return state;
  for (const id of value.clues) {
    const item = CLUES.find(clue => clue.id === id), investigation = getXenoTrialsInvestigationV236(item.investigationId);
    if (investigation.clues.slice(0, item.index).every(previous => state.clues.includes(previous.id)) && evidence(item.condition, profile).complete)
      state.clues.push(id);
  }
  state.claimed = value.claimed.filter(id => {
    const investigation = getXenoTrialsInvestigationV236(id);
    return list(profile?.unlocked).includes(investigation.fighterId)
      && investigation.clues.every(item => state.clues.includes(item.id) && evidence(item.condition, profile).complete);
  });
  return state;
}

export function getXenoTrialsInvestigationsViewV236(profile, selectedId) {
  const previous = getXenoTrialsInvestigationsViewV235(profile, selectedId);
  const state = normalizeXenoTrialsInvestigationsProgressV236(profile?.investigationsV236, profile);
  const added = NEW.map(investigation => {
    const claimed = state.claimed.includes(investigation.id), owned = list(profile?.unlocked).includes(investigation.fighterId);
    const clues = investigation.clues.map((item, index) => {
      const collected = state.clues.includes(item.id), proof = evidence(item.condition, profile);
      const entered = investigation.clues.slice(0, index).every(previous => state.clues.includes(previous.id));
      return { id: item.id, title: item.title, titleEn: item.titleEn, collected, entered, evidence: proof,
        canCollect: entered && proof.complete && !collected && !profile?.pending,
        text: collected ? item.text : null, textEn: collected ? item.textEn : null };
    });
    const ready = clues.every(item => item.collected && item.evidence.complete), fighter = getXenoTrialsFighterV96(investigation.fighterId);
    return { id: investigation.id, title: investigation.title, titleEn: investigation.titleEn,
      description: investigation.description, descriptionEn: investigation.descriptionEn, clues,
      clueCount: clues.filter(item => item.collected).length, claimed, alreadyOwned: owned,
      status: claimed ? 'claimed' : ready ? 'ready' : clues.some(item => item.collected) ? 'investigating' : 'sealed',
      canClaim: ready && !claimed && !profile?.pending,
      identity: ready || claimed || owned ? { id: fighter.id, label: fighter.label, family: fighter.family, sourceWork: investigation.sourceWork,
        sourceProfile: investigation.sourceProfile } : null,
      credits: 0, xp: 0, canonStatus: investigation.canonStatus };
  });
  const selected = XENO_TRIALS_INVESTIGATIONS_V236.some(item => item.id === selectedId) ? selectedId : XENO_TRIALS_INVESTIGATIONS_V236[0].id;
  const entries = [...previous.entries, ...added].map(item => ({ ...item, selected: item.id === selected }));
  return { schema: 236, entries, selected: entries.find(item => item.selected),
    collectedClues: previous.collectedClues + state.clues.length, totalClues: previous.totalClues + CLUES.length,
    claimed: previous.claimed + state.claimed.length, total: entries.length, evaluationInProgress: !!profile?.pending };
}

export function collectXenoTrialsInvestigationClueStateV236(value, id, profile) {
  const state = normalizeXenoTrialsInvestigationsProgressV236(value, profile);
  if (profile?.pending) return { applied: false, state, reason: 'evaluation-in-progress' };
  const item = CLUES.find(clue => clue.id === id);
  if (!item) return { applied: false, state, reason: 'unknown-clue' };
  if (state.clues.includes(id)) return { applied: false, state, reason: 'already-collected' };
  const investigation = getXenoTrialsInvestigationV236(item.investigationId);
  if (!investigation.clues.slice(0, item.index).every(previous => state.clues.includes(previous.id)))
    return { applied: false, state, reason: 'previous-clue-required' };
  if (!evidence(item.condition, profile).complete) return { applied: false, state, reason: 'native-proof-required' };
  state.clues.push(id);
  return { applied: true, state, reason: null, investigationId: investigation.id, clueId: id };
}

export function claimXenoTrialsInvestigationStateV236(value, id, profile) {
  const state = normalizeXenoTrialsInvestigationsProgressV236(value, profile);
  if (!IDS.has(id)) return { applied: false, state, reason: 'unknown-investigation' };
  if (profile?.pending) return { applied: false, state, reason: 'evaluation-in-progress' };
  if (state.claimed.includes(id)) return { applied: false, state, reason: 'already-claimed' };
  const investigation = getXenoTrialsInvestigationV236(id);
  if (!investigation.clues.every(item => state.clues.includes(item.id) && evidence(item.condition, profile).complete))
    return { applied: false, state, reason: 'native-proofs-and-clues-required' };
  const alreadyOwned = list(profile?.unlocked).includes(investigation.fighterId);
  state.claimed.push(id);
  return { applied: true, state, reason: null, investigationId: id, alreadyOwned,
    unlockId: alreadyOwned ? null : investigation.fighterId, credits: 0, xp: 0 };
}
