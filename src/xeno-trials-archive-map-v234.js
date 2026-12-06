import { normalizeXenoTrialsProgressV96 } from './xeno-trials-progress-v96.js';
import { XENO_TRIALS_CAMPAIGN_V119 } from './xeno-trials-modes-v119.js';
import { getXenoTrialsCharacterRouteViewV233 } from './xeno-trials-character-routes-v233.js';
import { getXenoTrialsPracticeV207 } from './xeno-trials-practice-v207.js';
import { getXenoTrialsHordeProtocolV180 } from './xeno-trials-horde-v180.js';
import { getXenoTrialsOperationV188 } from './xeno-trials-operations-v188.js';

/** Original MIRE terminal exploration, not a walkable level or an entitlement.
 * Sources: Combat Games Extension 01 §43 (729–781), Extension 02 §§51/58/63.
 * Existing saved completions are the local authority. This log grants only
 * its authored lore fragments; it cannot authenticate play against an attacker
 * who controls the application and its storage.
 */
export const XENO_TRIALS_ARCHIVE_MAP_STORAGE_KEY_V234 = 'atf:xeno-trials:archive-map:v234';
export const XENO_TRIALS_ARCHIVE_MAP_LIMITS_V234 = Object.freeze({ nodes: 12, owners: 8, bytes: 65536, stateBytes: 4096 });
const LIMITS = XENO_TRIALS_ARCHIVE_MAP_LIMITS_V234;
const PREFIX = 'xam234-';
const ENTRY = `${PREFIX}orientation`;
const copy = value => JSON.parse(JSON.stringify(value));
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const keys = (value, names) => plain(value) && Object.keys(value).length === names.length && names.every(key => Object.hasOwn(value, key));
const ownerValid = value => typeof value === 'string' && /^[a-zA-Z0-9_.:@-]{1,160}$/.test(value);
const bytes = value => new TextEncoder().encode(value).byteLength;
const html = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
const campaignIds = XENO_TRIALS_CAMPAIGN_V119.map(mission => mission.id);
const node = (id, sector, label, parents, gate, clue, fragment, text) => ({ id: PREFIX + id, sector, label,
  parents: parents.map(parent => PREFIX + parent), gate, clue,
  fragmentId: `xaf234-${id}`, fragment, text, canonStatus: 'original-tantalus-simulation' });

export const XENO_TRIALS_ARCHIVE_NODES_V234 = freeze([
  node('orientation', 'ACCRÉDITATION', 'Table d’orientation', [], { kind: 'practice', id: 'distance' },
    'Une mesure de portée suffit à distinguer un relevé d’une supposition.', '01 · La règle de distance',
    'Le terminal conserve le premier étalonnage de l’opérateur. Une ligne de portée accompagne chaque contact : elle décrit la simulation, jamais les intentions d’un organisme réel. MIRE interdit de confondre un modèle disponible avec un spécimen apprivoisé.'),
  node('garde', 'ACCRÉDITATION', 'Registre de résistance', ['orientation'], { kind: 'practice', id: 'guard' },
    'Le banc de garde garde la trace des contacts réellement tenus.', '02 · La marge du capteur',
    'Une garde validée ne rend pas le modèle invulnérable. Le registre distingue contact bloqué, ressource dépensée et ouverture suivante. L’annotation provient des exercices MIRE ; elle ne certifie aucune capacité supplémentaire dans les œuvres de référence.'),
  node('certification', 'ACCRÉDITATION', 'Sas de certification', ['orientation'], { kind: 'campaign', count: 3 },
    'Les trois validations de certification ouvrent la première liaison d’enquête.', '03 · Une accréditation locale',
    'Les trois relevés initiaux portent la même signature d’opérateur. MIRE autorise leur rapprochement dans ce terminal. Cette accréditation concerne les essais du laboratoire ; aucun ordre de mission historique n’est reconstitué à partir de ces duels.'),
  node('confinement', 'CONFINEMENT', 'Consigne des cellules', ['certification'], { kind: 'campaign', count: 6 },
    'La fermeture des trois cellules de confinement doit suivre la certification.', '04 · Le verrou et la créature',
    'Le journal des cellules décrit une dérive des verrous reproduite par MIRE. Les modèles restent séparés des événements attestés des films et des jeux. Les noms de castes servent à comparer des réactions ; ils ne prouvent pas la présence de ces individus sur Tantalus.'),
  node('pression', 'CONFINEMENT', 'Bande de pression', ['garde'], { kind: 'horde', id: 'xth180-incoming-1' },
    'Repoussez toutes les vagues du premier protocole de contacts entrants.', '05 · Plusieurs contacts, une bande',
    'La bande superpose plusieurs signatures dans le même espace de combat. Elle provient d’une horde terminée, et non d’une série de duels simplement annoncée. Le registre conserve cette différence pour empêcher les analyses de compter des adversaires qui n’ont jamais été engagés.'),
  node('convoi', 'CONFINEMENT', 'Bordereau du convoi', ['pression'], { kind: 'operation', id: 'xto188-escort-1' },
    'Le premier convoi doit atteindre son sas dans une opération validée.', '06 · Le trajet mesuré',
    'Le bordereau associe la télémétrie du chariot à sa sortie effective. La neutralisation des contacts ne suffit pas à valider ce trajet : l’objectif appartient à l’opération. MIRE conserve la procédure comme mesure de protection, sans présenter ce convoi simulé comme une évacuation canonique.'),
  node('hybride', 'XÉNOBIOLOGIE', 'Dossier de l’empreinte hybride', ['confinement'], { kind: 'route', id: 'predalien-avpr' },
    'Achevez les quatre chapitres du parcours Predalien déjà disponible.', '07 · Une lignée comparée',
    'Le dossier Predalien est clos après ses quatre comparaisons. MIRE archive une adaptation jouable fondée sur sa référence, puis marque séparément les confrontations qu’il a composées. Aucune rencontre ajoutée par le terminal ne devient un épisode retrouvé de l’œuvre.'),
  node('royale', 'XÉNOBIOLOGIE', 'Dossier du signal royal', ['confinement'], { kind: 'route', id: 'queen-aliens' },
    'Achevez les quatre chapitres du parcours Reine déjà disponible.', '08 · La limite du relevé royal',
    'Le signal royal relie les quatre épreuves du modèle de Reine. Les mesures de masse, de portée et de réaction restent celles de cette adaptation. Le laboratoire ne déduit de ses montages ni une nouvelle chronologie de la ruche ni une alliance entre les créatures comparées.'),
  node('synthetique', 'XÉNOBIOLOGIE', 'Dossier du leurre synthétique', ['convoi'], { kind: 'route', id: 'david-covenant' },
    'Achevez les quatre chapitres du parcours David déjà disponible.', '09 · Deux sources séparées',
    'Le dossier du leurre synthétique distingue enfin sa propre émission des réactions du Neomorph comparé. Les duels appartiennent à MIRE. Leur validation autorise la lecture de cette note, sans inventer un nouvel échange ni une relation d’obéissance dans Covenant.'),
  node('copie', 'ARCHIVES ISOLÉES', 'Relais de la copie temporaire', ['convoi'], { kind: 'operation', id: 'xto225-archive-handoff' },
    'Validez l’opération de transmission de copie d’archives.', '10 · Une copie n’est pas son origine',
    'Le relais ne transporte qu’une copie temporaire sous contraintes de transmission. La trace reçue décrit la réussite d’une opération du laboratoire ; elle ne transfère ni les droits d’un autre opérateur ni l’accès à un programme encore scellé. La source demeure séparée de son exemplaire de travail.'),
  node('ab40', 'ARCHIVES ISOLÉES', 'Chambre de lecture AB-40', ['hybride', 'royale', 'synthetique'], { kind: 'horde', id: 'xth191-arbiter-vault-1' },
    'Une épreuve réelle de la chambre d’arbitrage doit être validée par son programme d’origine.', '11 · L’isolement d’AB-40',
    'La chambre conserve une trace d’un protocole AB-40 déjà accompli. Cette archive d’ARBITER est un incident original de Tantalus, consulté à travers une copie isolée. Lire ce fragment ne lance pas l’incident, ne remplace pas ses accès et ne reproduit aucune mise ou sanction.'),
  node('synthese', 'ARCHIVES ISOLÉES', 'Table de rapprochement', ['copie', 'ab40'], { kind: 'campaign', count: campaignIds.length },
    'Réunissez les onze fragments précédents et validez toute la campagne MIRE.', '12 · Le dossier et ses limites',
    'Les onze fragments convergent vers un même principe : séparer la preuve d’un essai, son interprétation et les faits de l’œuvre qui a fourni sa référence. MIRE ferme ce dossier de collection. L’opérateur conserve les notes découvertes ; aucun crédit, pouvoir ou droit de sélection supplémentaire n’en découle.'),
]);
const NODES = XENO_TRIALS_ARCHIVE_NODES_V234;
const IDS = new Set(NODES.map(entry => entry.id));
const LINKS = freeze(NODES.flatMap(entry => entry.parents.map(from => ({ from, to: entry.id }))));
const requiredParents = entry => entry.id === `${PREFIX}synthese` ? NODES.slice(0, -1).map(node => node.id) : entry.parents;
const parentGate = (entry, claims) => requiredParents(entry).every(id => claims.includes(id));
const adjacent = (left, right) => LINKS.some(link => link.from === left && link.to === right || link.to === left && link.from === right);
const nodeIdValid = value => typeof value === 'string' && value.startsWith(PREFIX) && IDS.has(value);

function evidence(entry, profile) {
  const gate = entry.gate, modes = profile.modesV119;
  if (gate.kind === 'practice') {
    const lesson = getXenoTrialsPracticeV207(gate.id), complete = profile.practiceClearedV207?.includes(gate.id) === true;
    return { kind: gate.kind, complete, completed: Number(complete), total: 1,
      hint: `Valider l’exercice « ${lesson.title} ».`, activity: { branch: 'practice', id: gate.id } };
  }
  if (gate.kind === 'campaign') {
    const required = campaignIds.slice(0, gate.count), cleared = new Set(modes.campaignCleared);
    const completed = required.filter(id => cleared.has(id)).length;
    return { kind: gate.kind, complete: completed === required.length, completed, total: required.length,
      hint: `Valider les ${required.length} premières épreuves de la campagne MIRE dans leur ordre d’accès.`,
      activity: { branch: 'campaign', id: required.find(id => !cleared.has(id)) || required.at(-1) } };
  }
  if (gate.kind === 'route') {
    const route = getXenoTrialsCharacterRouteViewV233(gate.id, modes);
    return { kind: gate.kind, complete: route?.completed === true, completed: route?.clearedCount || 0, total: route?.chapters.length || 4,
      hint: `Achever « ${route.label} » : ses quatre chapitres contigus.`,
      activity: { branch: 'character-routes', id: route.nextChapterId || route.chapters.at(-1).id } };
  }
  const horde = gate.kind === 'horde', activity = horde ? getXenoTrialsHordeProtocolV180(gate.id) : getXenoTrialsOperationV188(gate.id);
  const complete = (horde ? modes.hordeCleared : modes.operationsCleared).includes(gate.id);
  return { kind: gate.kind, complete, completed: Number(complete), total: 1,
    hint: `Valider « ${activity.title} » dans son programme d’origine.`, activity: { branch: horde ? 'horde' : 'operations', id: gate.id } };
}

export function createXenoTrialsArchiveMapV234({ ownerId } = {}) {
  return ownerValid(ownerId) ? { version: 234, ownerId, selectedId: ENTRY, claims: [] } : null;
}

/** Strict reconstruction from claimed IDs and current saved native evidence.
 * No claim can skip its parents, and no final chapter/count alone can stand in
 * for a campaign prefix or the four contiguous chapters of a character route.
 */
export function normalizeXenoTrialsArchiveMapV234(value, rawProfile, { ownerId } = {}) {
  try {
    if (!keys(value, ['version', 'ownerId', 'selectedId', 'claims']) || value.version !== 234 || !ownerValid(ownerId)
      || value.ownerId !== ownerId || !nodeIdValid(value.selectedId) || !Array.isArray(value.claims)
      || value.claims.length > LIMITS.nodes || new Set(value.claims).size !== value.claims.length
      || !value.claims.every(nodeIdValid) || bytes(JSON.stringify(value)) > LIMITS.stateBytes) return null;
    const profile = normalizeXenoTrialsProgressV96(rawProfile), claims = [];
    for (const id of value.claims) {
      const entry = NODES.find(node => node.id === id);
      if (!parentGate(entry, claims) || !evidence(entry, profile).complete) return null;
      claims.push(id);
    }
    const selected = NODES.find(node => node.id === value.selectedId);
    if (!claims.includes(selected.id) && !parentGate(selected, claims)) return null;
    return { version: 234, ownerId, selectedId: selected.id, claims };
  } catch { return null; }
}

export function getXenoTrialsArchiveMapViewV234(value, rawProfile, options) {
  const state = normalizeXenoTrialsArchiveMapV234(value, rawProfile, options);
  if (!state) return null;
  const profile = normalizeXenoTrialsProgressV96(rawProfile);
  const nodes = NODES.map((entry, index) => {
    const collected = state.claims.includes(entry.id), entered = parentGate(entry, state.claims);
    const revealed = entry.id === ENTRY || entry.parents.some(id => state.claims.includes(id));
    const proof = evidence(entry, profile), selected = entry.id === state.selectedId;
    const canSelect = selected || (entered || collected) && adjacent(state.selectedId, entry.id);
    return { id: entry.id, index: index + 1, sector: entry.sector, label: revealed || collected ? entry.label : 'Canal scellé',
      revealed, collected, entered, selected, canSelect,
      status: collected ? 'collected' : !revealed ? 'hidden' : entered && proof.complete ? 'ready' : 'locked',
      clue: revealed ? entry.clue : 'Explorez les liaisons précédentes pour découvrir cet indice.',
      parents: [...entry.parents], missingParents: requiredParents(entry).filter(id => !state.claims.includes(id)),
      evidence: revealed ? proof : null,
      canClaim: selected && entered && proof.complete && !collected && !profile.pending,
      fragment: collected ? { id: entry.fragmentId, label: entry.fragment, text: entry.text, canonStatus: entry.canonStatus } : null };
  });
  return { version: 234, total: LIMITS.nodes, collected: state.claims.length, selected: nodes.find(node => node.selected),
    nodes, links: copy(LINKS), log: state.claims.map(id => {
      const entry = nodes.find(node => node.id === id); return { nodeId: id, ...entry.fragment };
    }), evaluationInProgress: !!profile.pending };
}

export function selectXenoTrialsArchiveNodeV234(value, id, profile, options) {
  const state = normalizeXenoTrialsArchiveMapV234(value, profile, options);
  if (!state) return { applied: false, state: null, reason: 'invalid-state' };
  if (!nodeIdValid(id)) return { applied: false, state, reason: 'node-id' };
  if (state.selectedId === id) return { applied: false, state, reason: 'unchanged' };
  const target = getXenoTrialsArchiveMapViewV234(state, profile, options).nodes.find(node => node.id === id);
  if (!adjacent(state.selectedId, id)) return { applied: false, state, reason: 'disconnected-node' };
  if (!target.entered && !target.collected) return { applied: false, state, reason: 'sealed-sector' };
  state.selectedId = id;
  return { applied: true, state, reason: null };
}

export function claimXenoTrialsArchiveFragmentV234(value, id, profile, options) {
  const state = normalizeXenoTrialsArchiveMapV234(value, profile, options);
  const rejected = reason => ({ applied: false, state, fragment: null, reason });
  if (!state) return rejected('invalid-state');
  if (!nodeIdValid(id)) return rejected('node-id');
  if (state.claims.includes(id)) return rejected('already-collected');
  if (state.selectedId !== id) return rejected('wrong-node');
  const view = getXenoTrialsArchiveMapViewV234(state, profile, options), selected = view.selected;
  if (view.evaluationInProgress) return rejected('evaluation-in-progress');
  if (!selected.evidence?.complete || !selected.entered) return rejected('evidence-required');
  state.claims.push(id);
  return { applied: true, state, fragment: getXenoTrialsArchiveMapViewV234(state, profile, options).selected.fragment, reason: null };
}

function archiveShape(archive) {
  return keys(archive, ['version', 'owners']) && archive.version === 234 && Array.isArray(archive.owners)
    && archive.owners.length <= LIMITS.owners && archive.owners.every(state => keys(state, ['version', 'ownerId', 'selectedId', 'claims'])
      && state.version === 234 && ownerValid(state.ownerId) && nodeIdValid(state.selectedId) && Array.isArray(state.claims)
      && state.claims.length <= LIMITS.nodes && state.claims.every(nodeIdValid) && new Set(state.claims).size === state.claims.length)
    && new Set(archive.owners.map(state => state.ownerId)).size === archive.owners.length;
}
function readArchive(storage) {
  const raw = storage?.getItem(XENO_TRIALS_ARCHIVE_MAP_STORAGE_KEY_V234);
  if (raw === null || raw === undefined) return { version: 234, owners: [] };
  if (typeof raw !== 'string' || bytes(raw) > LIMITS.bytes) return null;
  const archive = JSON.parse(raw); return archiveShape(archive) ? archive : null;
}
export function loadXenoTrialsArchiveMapV234(storage, profile, options) {
  try {
    const archive = readArchive(storage); if (!archive || !ownerValid(options?.ownerId)) return null;
    const value = archive.owners.find(state => state.ownerId === options.ownerId);
    return value ? normalizeXenoTrialsArchiveMapV234(value, profile, options) : createXenoTrialsArchiveMapV234(options);
  } catch { return null; }
}
export function saveXenoTrialsArchiveMapV234(storage, value, profile, options) {
  const state = normalizeXenoTrialsArchiveMapV234(value, profile, options);
  if (!state) return { saved: false, reason: 'state-invalid' };
  if (!state.claims.length) return { saved: false, reason: 'empty-log' };
  try {
    const archive = readArchive(storage); if (!archive) return { saved: false, reason: 'archive-invalid' };
    const previous = archive.owners.find(entry => entry.ownerId === state.ownerId);
    if (previous && (!normalizeXenoTrialsArchiveMapV234(previous, profile, options)
      || previous.claims.length > state.claims.length || !previous.claims.every((id, index) => state.claims[index] === id)))
      return { saved: false, reason: 'stale-log' };
    const owners = [state, ...archive.owners.filter(entry => entry.ownerId !== state.ownerId)];
    if (owners.length > LIMITS.owners) return { saved: false, reason: 'archive-full' };
    const serialized = JSON.stringify({ version: 234, owners });
    if (bytes(serialized) > LIMITS.bytes) return { saved: false, reason: 'archive-full' };
    storage.setItem(XENO_TRIALS_ARCHIVE_MAP_STORAGE_KEY_V234, serialized);
    return { saved: true, reason: null };
  } catch { return { saved: false, reason: 'storage-unavailable' }; }
}

/** Pure keyboard-accessible cards plus a compact connection diagram. Full lore
 * never enters the returned HTML until its fragment has actually been claimed. */
export function renderXenoTrialsArchiveMapV234(value, profile, options) {
  const view = getXenoTrialsArchiveMapViewV234(value, profile, options);
  if (!view) return '<p role="status">La carte d’archives de cet opérateur est indisponible.</p>';
  const status = { hidden: 'LIAISON NON DÉCOUVERTE', locked: 'PREUVE REQUISE', ready: 'FRAGMENT DISPONIBLE', collected: 'FRAGMENT CONSERVÉ' };
  const positions = [[30,110],[170,35],[170,185],[310,185],[310,35],[450,35],[450,150],[450,220],[590,35],[590,110],[590,185],[730,110]];
  const label = id => view.nodes.find(node => node.id === id)?.label || 'Canal scellé';
  const selected = view.selected;
  return `<section class="xt-archive-map-v234" data-xt-archive-map><header class="xt-program-heading"><div><p class="eyebrow">WEYLAND-YUTANI / ARCHIVES MIRE</p><h3>PARCOURS DES FRAGMENTS</h3></div><span>${view.collected} / ${view.total} CONSERVÉS</span></header>
    <p>Explorez les secteurs reliés de ce terminal et rapprochez les preuves de vos épreuves déjà validées. Chaque fragment conserve une note de lore MIRE. Ce parcours ne distribue ni crédits, ni puissance, ni accès à des combattants. Il s’agit d’une carte d’archives consultable au terminal.</p>
    <svg class="xt-archive-connections-v234" viewBox="0 0 760 250" role="img" aria-label="Liaisons entre les douze canaux d’archives. Les connexions sont également détaillées sous la carte.">${view.links.map(link => {
      const a = positions[view.nodes.findIndex(node => node.id === link.from)], b = positions[view.nodes.findIndex(node => node.id === link.to)];
      return `<path d="M${a[0]},${a[1]} L${b[0]},${b[1]}" fill="none" stroke="#71867b" stroke-width="2"/>`;
    }).join('')}${view.nodes.map((entry, index) => `<g><circle cx="${positions[index][0]}" cy="${positions[index][1]}" r="15" fill="${entry.collected ? '#b8d3ad' : entry.selected ? '#c3a966' : '#152821'}" stroke="#a1b3a5"/><text x="${positions[index][0]}" y="${positions[index][1] + 4}" text-anchor="middle" font-size="11" fill="${entry.collected || entry.selected ? '#07110d' : '#d5dfd2'}">${entry.index}</text></g>`).join('')}</svg>
    <ol class="xt-archive-grid-v234">${view.nodes.map(entry => `<li class="xt-archive-card-v234" data-xt-archive-node="${entry.id}" data-state="${entry.status}" tabindex="0"><p class="eyebrow">${String(entry.index).padStart(2, '0')} / ${html(entry.sector)}</p><h4>${html(entry.label)}</h4><p>${status[entry.status]}</p><p>${html(entry.clue)}</p>${entry.revealed ? `<p>${html(entry.evidence.hint)} ${entry.evidence.completed}/${entry.evidence.total}</p>` : ''}<button type="button" class="button" data-xt-archive-select="${entry.id}"${entry.selected ? ' aria-current="location"' : ''}${entry.canSelect ? '' : ' disabled'}>${entry.selected ? 'VOUS ÊTES ICI' : 'SUIVRE LA LIAISON'}</button></li>`).join('')}</ol>
    <section class="xt-archive-reader-v234" aria-labelledby="xt-archive-reader-title-v234"><p class="eyebrow">CANAL ACTIF / ${String(selected.index).padStart(2, '0')}</p><h4 id="xt-archive-reader-title-v234">${html(selected.label)}</h4>
    ${selected.fragment ? `<p>${html(selected.fragment.label)}</p><p>${html(selected.fragment.text)}</p><p>Note originale de simulation MIRE / Tantalus.</p>` : `<p>${html(selected.evidence.hint)}</p>${selected.missingParents.length ? '<p>Rapprochez d’abord les fragments des liaisons précédentes.</p>' : ''}<button type="button" class="button primary" data-xt-archive-claim="${selected.id}"${selected.canClaim ? '' : ' disabled'}>CONSERVER LE FRAGMENT</button>${selected.evidence.complete ? '' : `<button type="button" class="button" data-xt-archive-evidence="${html(`${selected.evidence.activity.branch}::${selected.evidence.activity.id}`)}">CONSULTER L’ÉPREUVE REQUISE</button>`}`}
    ${view.evaluationInProgress ? '<p>Terminez l’évaluation en cours avant de conserver un fragment.</p>' : ''}</section>
    <details class="xt-archive-links-v234"><summary>LIAISONS DES SECTEURS</summary><ul>${view.links.map(link => `<li>${html(label(link.from))} ↔ ${html(label(link.to))}</li>`).join('')}</ul></details>
    <details class="xt-archive-log-v234"><summary>JOURNAL DES FRAGMENTS · ${view.collected}/${view.total}</summary>${view.log.length ? `<ol>${view.log.map(fragment => `<li><strong>${html(fragment.label)}</strong><p>${html(fragment.text)}</p></li>`).join('')}</ol>` : '<p>Aucun fragment conservé. Consultez la preuve requise par la table d’orientation.</p>'}</details>
    <div class="xt-actions"><button type="button" class="button" data-xt-archive-home>RETOUR AUX PROGRAMMES</button></div><p role="status" aria-live="polite" data-xt-archive-status></p></section>`;
}
