import {
  CATALOG_LABELS_V62,
  CATALOG_RECORDS_V62,
  CATALOG_TREE_V62,
  CATALOG_UNKNOWN_V62,
  getBiologicalRelationsV62,
  getCatalogEntryV62,
  getCatalogNodeV62,
  getHumanSizeComparisonV62,
  searchCatalogV62
} from './catalog-runtime-v62.js';
import { getCatalogGameplayScaleV72, getCatalogMarineReferenceV72, getCatalogComparisonLayoutV72 } from './catalog-scale-v72.js';
import { getEnemyStaticPoseStateOptionsV96 as getEnemyStaticPoseStateOptionsV95, getEnemyStaticPoseDefaultStateV96 as getEnemyStaticPoseDefaultStateV95 } from './enemy-static-poses-v96.js';
import { userCasteStaticVisualV88 } from './enemy-user-campaign-v88.js';
import { renderEnemyImportPreviewV103 } from './enemy-import-admissions-v103.js';
import { isCatalogRecordVisibleV105 } from './enemy-catalog-taxonomy-v105.js';
import { getEnemyStaticPoseV96 } from './enemy-static-poses-v96.js';
import { getEnemyImportAnimationV107 } from './enemy-import-animation-v107.js';
import { getXenoReferenceAnimationV252 } from './xeno-reference-animation-v252.js';
import { getEnemyImportAttackV109 } from './enemy-import-attacks-v109.js';
import { playerCatalogStatsV110, playerCatalogNameV110 } from './player-surfaces-v110.js';
import { getVehicleShowroomV119 } from './vehicle-showroom-v119.js';
import { resolveAlienBaseDossierV1, resolveAlienBaseIdentityProposalV1, resolveAlienBaseMasterEntityV1, resolveAlienBaseWeaponReferenceV1 } from './alien-base-bridge-v1.js';
import { resolveWeaponReferenceCoverageV122 as resolveWeaponReferenceCoverageV120 } from './weapon-reference-coverage-v122.js';
import { groupLabelV188, catalogValueLabelV188 } from './group-glossary-v188.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { registerCatalogPairsV188 } from './i18n-auto-v185.js';
import { WEAPONS as WEAPONS_V188 } from './weapons-v188.js';
import { coreWeaponSheetV188, CORE_WEAPON_SHEETS_V188 } from './core-weapon-sheets-v188.js';
import { playerCatalogTextV188 } from './player-catalog-text-v188.js';
import { mountProvisionalPlaqueV188 } from './weapon-class-art-v188.js';
import { arsenalDocumentedRateV188, getArsenalProfileV188 } from './weapon-arsenal-v188.js';

registerCatalogPairsV188(CORE_WEAPON_SHEETS_V188.map(({ fr, en }) => [fr, en]));

const importWalkV107 = id => {
  const art = getEnemyStaticPoseV96(id), walk = getEnemyImportAnimationV107(art), attack = getEnemyImportAttackV109(art);
  const adapted = getXenoReferenceAnimationV252(art);
  if (adapted) return { ...adapted, label: adapted.label + ' · 12 poses de combat et de chute' };
  return walk && attack ? { ...walk, label: `Marche : 4 poses adaptées · ${attack.label}` } : walk;
};

const VALID_CATALOGS = new Set(CATALOG_TREE_V62.map((root) => root.catalog));
const EMPTY_ARRAY = Object.freeze([]);
const UNKNOWN_LABEL = 'NON DOCUMENTÉ';

const LABELS = Object.freeze({
  actions: 'Actions',
  animationStatus: 'Animations',
  acid: 'Acide',
  armor: 'Armure',
  behavior: 'Comportement',
  canonExact: 'Exactitude canon',
  cargo: 'Cargo (t)',
  category: 'Catégorie',
  controlMode: 'Commande',
  caste: 'Caste',
  charges: 'Charges',
  claims: 'Faits documentés',
  damage: 'Dégâts',
  description: 'Description',
  name: 'Nom',
  exact: 'Identité exacte',
  encounterWorldIds: 'Mondes de rencontre',
  encounterStatus: 'Statut de la rencontre',
  encounterNote: 'Contexte de rencontre',
  family: 'Famille',
  faction: 'Affiliation / fabricant',
  fireRate: 'Cadence',
  fit: 'Gabarit',
  frequency: 'Fréquence',
  grade: 'Grade',
  habitats: 'Habitats',
  health: 'Points de vie',
  hull: 'Coque',
  identity: 'Identité visuelle',
  identityStatus: 'Statut identité',
  magazine: 'Chargeur',
  mass: 'Masse',
  penetration: 'Pénétration',
  physicalDimensionsMeters: 'Dimensions attestées',
  provenance: 'Provenance',
  rarity: 'Rareté',
  referenceStatus: 'Statut référence',
  reload: 'Rechargement',
  role: 'Rôle de jeu',
  seats: 'Postes',
  seatPolicy: 'Postes de simulation',
  source: 'Source',
  sourceCredit: 'Crédit de la référence',
  referenceNote: 'Limites de l’adaptation',
  specializedBehaviorStatus: 'Comportement documenté',
  species: 'Espèce',
  speed: 'Vitesse',
  stage: 'Stade',
  statsPolicy: 'Paramètres de simulation',
  missionAtlasStatus: 'Animations de mission',
  subspecies: 'Sous-espèce',
  tags: 'Marqueurs',
  type: 'Type',
  utility: 'Utilité',
  visualMode: 'Présentation',
  work: 'Œuvre',
  clip: 'Pose / animation'
});

const DISPLAY_VALUES_V89 = Object.freeze({
  human: 'Humains', synthetic: 'Synthétiques', engineer: 'Mala’kak / Engineers',
  automaton: 'Automaton', 'mala-kak': "Mala’kak",
  adult: 'Adulte', 'manufactured-unit': 'Unité fabriquée', 'not-applicable': 'Sans objet',
  'synthetic-unit': 'Unité synthétique', personnel: 'Personnel humain',
  'combat-automaton': 'Automate de combat', melee: 'Combat rapproché', ranged: 'Appui à distance',
  'defensive-melee': 'Défense rapprochée', idle: 'Unité stationnaire',
  'documentary-only': 'Référence documentaire, hors combat',
  'source-grounded-partial-v89': 'Documentée, adaptation partielle',
  'source-grounded-partial-v90': 'Documentée, adaptation partielle',
  'source-grounded-partial-v95': 'Documentée, adaptation partielle',
  'simplified-campaign-behavior': 'Comportement simplifié',
  'project-adaptation': 'Adaptation du projet',
  'static-pose': 'Pose fixe',
  'user-supplied-static-pose': 'Illustration fournie, pose fixe',
  'reference-guided-static-pose': 'Pose fixe revue sur référence ; fidélité 1:1 non certifiée',
  'visible-user-reference-reconstruction': 'Reconstruction d’après référence visuelle',
  'generated-file-sha256-dimensions-alpha-measured': 'Fichier généré, dimensions et transparence mesurés',
  'authored-contained-flight-contact-adaptation': 'Vol et combat rapproché adaptés à la simulation',
  'authored-ground-melee-adaptation': 'Combat rapproché terrestre adapté à la simulation',
  'openai-integrated-reference-guided': 'Générateur OpenAI intégré, références visuelles contrôlées',
  'sha256-dimensions-alpha-verified': 'Fichier, dimensions et transparence vérifiés ; fidélité canonique non certifiée',
  'v121-original-project-tuning-not-source-statistics': 'Réglages Tantalus ; performances officielles non attestées',
  'v122-original-project-tuning-not-source-statistics': 'Réglages Tantalus ; performances officielles non attestées',
  'v121-simulation-crew-stations-not-source-certified-crew-count': 'Postes de simulation ; équipage officiel non attesté',
  'v122-simulation-stations-not-source-certified-crew-count': 'Postes de simulation ; équipage officiel non attesté',
  'uncrewed-remote-operation-no-human-seats': 'Téléopération ; aucun siège humain',
  'teleoperated-uncrewed-rover': 'Rover téléopéré, sans pilote à bord',
  'piloted-industrial-vehicle': 'Véhicule de chantier piloté',
  'not-created': 'Aucun atlas d’action créé',
  missing: 'Manquantes',
  contextual: 'Contextuelle',
  stalk: 'Traque',
  control: 'Contrôle à distance',
  guard: 'Garde'
});

const BIOLOGY_RELATION_LABELS = Object.freeze({
  produces: 'produit',
  contains: 'contient',
  precedes: 'précède',
  'matures-into': 'devient'
});

const isElementLike = (value) => value
  && typeof value === 'object'
  && typeof value.append === 'function'
  && typeof value.querySelector === 'function';

const toCatalogs = (value) => {
  const values = Array.isArray(value) ? value : [value];
  const catalogs = values
    .map((entry) => String(entry || '').trim().toLowerCase())
    .filter((entry, index, list) => VALID_CATALOGS.has(entry) && list.indexOf(entry) === index);
  return catalogs.length ? catalogs : [...VALID_CATALOGS];
};

const toDatasetKey = (value) => String(value || '')
  .trim()
  .replace(/^data-/u, '')
  .replace(/-([a-z])/gu, (_match, letter) => letter.toUpperCase());

const isRenderableValue = (value) => value !== undefined && value !== null && value !== '';

const visibleEntries = (object = {}) => Object.entries(object)
  .filter(([, value]) => isRenderableValue(value));

const nodeContainsEntry = (node, entryId) => node?.descendantEntryIds?.includes(entryId) === true;

export function formatCatalogLabelV62(key) {
  if (LABELS[key]) return LABELS[key];
  return String(key || '')
    .replace(/([a-z0-9])([A-Z])/gu, '$1 $2')
    .replace(/[-_]+/gu, ' ')
    .replace(/^./u, (letter) => letter.toUpperCase());
}

// V188: an optional { key, catalog } context names the field, so an enum id
// (provenance, rarity, family…) reads through the bilingual value glossary.
export function formatCatalogValueV62(value, context = {}) {
  if (value === CATALOG_UNKNOWN_V62) return UNKNOWN_LABEL;
  const glossary = context.key ? catalogValueLabelV188(context.key, value, { catalog: context.catalog }) : null;
  if (glossary) return glossary;
  if (typeof value === 'string' && Object.hasOwn(DISPLAY_VALUES_V89, value)) return DISPLAY_VALUES_V89[value];
  if (typeof value === 'boolean') return value ? 'OUI' : 'NON';
  if (Array.isArray(value)) {
    return value.length
      ? value.map((entry) => formatCatalogValueV62(entry, context)).filter(Boolean).join(' · ')
      : null;
  }
  // V188: numbers follow the chosen language (7,7 in French, 7.7 in English).
  if (typeof value === 'number') return new Intl.NumberFormat(currentLanguageV185() === 'en' ? 'en-GB' : 'fr-FR', {
    maximumFractionDigits: 2
  }).format(value);
  if (typeof value === 'object' && value) return visibleEntries(value)
    .map(([key, entry]) => `${formatCatalogLabelV62(key)}: ${formatCatalogValueV62(entry, { ...context, key })}`)
    .filter((entry) => !entry.endsWith(': null'))
    .join(' · ') || null;
  return isRenderableValue(value) ? String(value) : null;
}

export function getCatalogPreviewClipV66(visual, clipId = null) {
  const clips = Array.isArray(visual?.previewClips) ? visual.previewClips : [];
  return clipId ? clips.find((entry) => entry.clip?.id === clipId) || (visual?.idleClip?.clip?.id === clipId ? visual.idleClip : null) : visual?.idleClip || clips[0] || null;
}

export function getCatalogSpriteFrameV62(visual, frameIndex = 0, clipId = null) {
  const grid = visual?.grid;
  const clip = getCatalogPreviewClipV66(visual, clipId)?.clip;
  const frames = clip?.frames;
  if (!visual?.path || !grid || !Array.isArray(frames) || !frames.length) return null;
  const columns = Math.max(1, Math.trunc(Number(grid.columns) || 1));
  const rows = Math.max(1, Math.trunc(Number(grid.rows) || 1));
  const cellCount = columns * rows;
  const ordinal = Math.max(0, Math.trunc(Number(frameIndex) || 0));
  const requestedFrame = Number(frames[clip.loop ? ordinal % frames.length : Math.min(ordinal, frames.length - 1)]);
  if (!Number.isInteger(requestedFrame) || requestedFrame < 0 || requestedFrame >= cellCount) return null;
  return Object.freeze({
    path: visual.path,
    frame: requestedFrame,
    column: requestedFrame % columns,
    row: Math.floor(requestedFrame / columns),
    columns,
    rows,
    widthPercent: columns * 100,
    heightPercent: rows * 100,
    translateXPercent: -(requestedFrame % columns) * (100 / columns),
    translateYPercent: -Math.floor(requestedFrame / columns) * (100 / rows)
  });
}

export function normalizeCatalogActionsV62(actions = []) {
  if (!Array.isArray(actions)) return EMPTY_ARRAY;
  return Object.freeze(actions.flatMap((action, index) => {
    if (!action || typeof action !== 'object' || !String(action.label || '').trim()) return [];
    const dataset = {};
    for (const [key, value] of Object.entries(action.dataset || {})) {
      if (value === undefined || value === null || value === false) continue;
      dataset[toDatasetKey(key)] = value === true ? '' : String(value);
    }
    return [Object.freeze({
      id: String(action.id || `action-${index}`),
      label: String(action.label).trim(),
      dataset: Object.freeze(dataset),
      disabled: action.disabled === true,
      title: String(action.title || '').trim(),
      className: String(action.className || '').trim(),
      variant: String(action.variant || 'default').trim()
    })];
  }));
}

export function resolveCatalogQueryStateV62({
  catalogs,
  query = '',
  activeNodeId = null,
  selectedEntryId = null,
  predicate = null,
  includeLegacyVariants = false,
  limit = 250
} = {}) {
  const scope = toCatalogs(catalogs);
  const filter = record => isCatalogRecordVisibleV105(record, { includeLegacyVariants })
    && (typeof predicate !== 'function' || predicate(record));
  const term = String(query || '').trim();
  const activeNode = getCatalogNodeV62(activeNodeId);
  let records;

  if (term) {
    records = scope.flatMap((catalog) => searchCatalogV62(term, { catalog, limit, includeLegacyVariants }))
      .sort((left, right) => right.score - left.score || left.entry.name.localeCompare(right.entry.name, 'fr'))
      .slice(0, limit)
      .map((result) => result.entry)
      .filter(filter);
  } else {
    const allowedIds = activeNode && scope.includes(activeNode.catalog)
      ? new Set(activeNode.descendantEntryIds)
      : null;
    records = CATALOG_RECORDS_V62.filter((record) => scope.includes(record.catalog)
      && (!allowedIds || allowedIds.has(record.id))
      && filter(record));
  }

  const bestEntry = term ? records[0] || null : records.find((record) => record.id === selectedEntryId) || records[0] || null;
  const selected = records.find((record) => record.id === selectedEntryId) || bestEntry;
  const expandedNodeIds = new Set();
  for (const catalog of scope) expandedNodeIds.add(`catalog:${catalog}`);
  if (selected) selected.ancestryIds.forEach((id) => expandedNodeIds.add(id));

  return Object.freeze({
    catalogs: Object.freeze(scope),
    query: term,
    records: Object.freeze(records),
    selectedEntry: selected,
    bestEntry,
    activeNode: activeNode && scope.includes(activeNode.catalog) ? activeNode : null,
    expandedNodeIds: Object.freeze([...expandedNodeIds])
  });
}

function clearElement(element) {
  if (typeof element.replaceChildren === 'function') element.replaceChildren();
  else element.textContent = '';
}

function createElement(documentRef, tagName, className = '', text = null) {
  const element = documentRef.createElement(tagName);
  if (className) element.className = className;
  if (text !== null && text !== undefined) element.textContent = String(text);
  return element;
}

// V188: a label and its provenance text joined by ' — ' are kept in separate
// spans, so the English layer translates each known part. textContent is unchanged.
function appendTextPartsV188(documentRef, element, parts) {
  for (const part of parts) if (part) element.append(createElement(documentRef, 'span', '', part));
  return element;
}

// V188: player view of the vehicle seats: one count per station role, not the
// raw seat ids and action ids (the stations section lists the actions).
const seatSummaryPartsV188 = seats => {
  const counts = new Map();
  for (const seat of seats) counts.set(seat.role, (counts.get(seat.role) || 0) + 1);
  return [...counts].flatMap(([role, count], index) => [...(index ? [' · '] : []),
    catalogValueLabelV188('seatRole', role) || role, ` ×${count}`]);
};

// Enum ids shown beside their label in developer mode, never to the player.
const rawEnumIdsV188 = (key, rawValue, catalog) => (Array.isArray(rawValue) ? rawValue : [rawValue])
  .filter(entry => typeof entry === 'string' && catalogValueLabelV188(key, entry, { catalog }));

/** RM-5 (2026-12-05): a canonical model name without its dated work citation, for the player's screen. */
export function playerCanonicalNameV188(name) {
  return String(name || '').replace(/\s*\[[^\]]*\]/gu, '').replace(/\s*\(([^()]*)\)\s*$/u, (whole, inner) => {
    const kept = inner.split(/\s*,\s*/u).filter(part => !/\b(?:19|20|21|22)\d{2}\b/u.test(part));
    return kept.length ? ` (${kept.join(', ')})` : '';
  });
}

function appendDefinitionRows(documentRef, target, values, options = {}) {
  for (const [key, rawValue] of visibleEntries(values)) {
    if (key === 'encounterWorldIds' && values.habitats?.length) continue;
    const playerSeats = key === 'seats' && options.player && Array.isArray(rawValue) && rawValue.length;
    const value = playerSeats ? seatSummaryPartsV188(rawValue).join('') : formatCatalogValueV62(rawValue, { key, catalog: options.catalog });
    if (value === null) continue;
    const row = createElement(documentRef, 'div', 'catalog-v62__data-row');
    const term = createElement(documentRef, 'dt', '', formatCatalogLabelV62(key));
    const description = createElement(documentRef, 'dd', rawValue === CATALOG_UNKNOWN_V62 ? 'catalog-v62__unknown' : '', playerSeats ? null : value);
    // Separate spans keep each label a known French text for the English layer.
    if (playerSeats) appendTextPartsV188(documentRef, description, seatSummaryPartsV188(rawValue));
    else if (options.technical) {
      const ids = rawEnumIdsV188(key, rawValue, options.catalog);
      if (ids.length) description.append(createElement(documentRef, 'code', 'catalog-v62__enum-id', ` ${ids.join(' · ')}`));
    }
    if (options.status === 'canon') description.dataset.factStatus = 'canon';
    if (options.status === 'gameplay') description.dataset.factStatus = 'gameplay';
    row.append(term, description);
    target.append(row);
  }
}

function renderTaxonomyPath(documentRef, record, technical = false, developer = false) {
  const list = createElement(documentRef, 'ol', 'catalog-v62__breadcrumb');
  for (const segment of record.hierarchySegments) {
    // V188: group ids (acid, stalker, vehicle…) read through the bilingual glossary.
    const group = developer ? null : groupLabelV188(segment.label, { catalog: record.catalog, kind: segment.kind });
    const item = createElement(documentRef, 'li', segment.label === CATALOG_UNKNOWN_V62 ? 'is-unknown' : '',
      group || formatCatalogValueV62(technical ? segment.label : playerCatalogNameV110(segment.label)));
    item.dataset.kind = segment.kind;
    list.append(item);
  }
  return list;
}

export class CatalogSpriteAnimatorV62 {
  constructor({ documentRef, reducedMotion = null } = {}) {
    this.document = documentRef || globalThis.document || null;
    this.reducedMotionOverride = reducedMotion;
    this.animations = new Set();
  }

  isReducedMotion() {
    if (typeof this.reducedMotionOverride === 'function') return this.reducedMotionOverride() === true;
    if (typeof this.reducedMotionOverride === 'boolean') return this.reducedMotionOverride;
    const rootReduced = this.document?.documentElement?.classList?.contains?.('reduced-motion') === true;
    const mediaReduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
    return rootReduced || mediaReduced;
  }

  mount(target, visual, label, { detail = false, controlsTarget = target, worldScale = null, animate = true, staticProfileId = null } = {}) {
    const firstFrame = getCatalogSpriteFrameV62(visual, 0);
    if (!isElementLike(target) || !firstFrame) return null;
    const documentRef = target.ownerDocument || this.document;
    const importedWalk = importWalkV107(staticProfileId);
    const viewport = createElement(documentRef, 'figure', `catalog-v62__sprite${detail ? ' catalog-v62__sprite--detail' : ''}`);
    viewport.setAttribute('aria-label', visual.visualMode === 'static-pose'
      ? importedWalk ? `${label} — aperçu fixe ; ${importedWalk.label}` : `${label} — pose fixe native, animations manquantes`
      : `${label} — animation ${visual.idleClip?.clip?.id || ''} issue de la plaquette dédiée`);
    viewport.dataset.sheetId = visual.sheetId || '';
    viewport.dataset.clipId = visual.idleClip?.clip?.id || '';
    const dimensions = worldScale === null ? null : getCatalogGameplayScaleV72(visual, worldScale);
    const proportions = getCatalogGameplayScaleV72(visual);
    if (proportions && !dimensions) viewport.style.aspectRatio = `${proportions.worldWidth} / ${proportions.worldHeight}`;
    if (dimensions) {
      viewport.classList.add('catalog-v72__world-sprite');
      viewport.style.width = `${dimensions.width}px`;
      viewport.style.height = `${dimensions.height}px`;
      viewport.style.flex = '0 0 auto';
      viewport.style.aspectRatio = 'auto';
      viewport.style.marginBottom = `${-dimensions.groundOffset}px`;
      viewport.dataset.worldScale = String(dimensions.pixelsPerWorldPixel);
      viewport.dataset.worldHeight = String(dimensions.worldHeight);
    }
    const image = createElement(documentRef, 'img', 'catalog-v62__sheet');
    image.src = firstFrame.path;
    image.alt = '';
    image.loading = detail ? 'eager' : 'lazy';
    image.decoding = 'async';
    if (visual.visualMode === 'static-pose') {
      image.style.objectFit = 'contain';
      viewport.dataset.visualMode = 'static-pose';
      viewport.dataset.animationStatus = 'missing';
    }
    viewport.append(image);
    // World-scale cards/comparisons keep their exact gameplay transform.
    // Only an independently fitted portrait may discard display margins.
    const importPreview = !dimensions && renderEnemyImportPreviewV103(visual);
    if (importPreview) {
      // Keep the original image/frame bookkeeping; only V103 display margins
      // use the measured alpha viewport. Historical sheets retain their DOM.
      image.hidden = true;
      image.style.display = 'none';
      const frame = createElement(documentRef, 'span');
      frame.style.position = 'absolute'; frame.style.inset = '0';
      frame.innerHTML = importPreview;
      viewport.append(frame);
      viewport.dataset.importPreviewV103 = 'true';
      if (!dimensions) {
        viewport.style.aspectRatio = 'auto';
        viewport.style.height = detail ? '240px' : '132px';
      }
    }
    target.append(viewport);

    const state = { image, visual, index: 0, timer: null, clipId: visual.idleClip.clip.id };
    const applyFrame = () => {
      const frame = getCatalogSpriteFrameV62(state.visual, state.index, state.clipId);
      if (!frame) return;
      image.style.width = `${frame.widthPercent}%`;
      image.style.height = `${frame.heightPercent}%`;
      image.style.transform = `translate(${frame.translateXPercent}%, ${frame.translateYPercent}%)`;
      viewport.dataset.frame = String(frame.frame);
      viewport.dataset.clipId = state.clipId;
    };
    const play = () => {
      if (state.timer !== null) globalThis.clearInterval(state.timer);
      state.timer = null;
      const clip = getCatalogPreviewClipV66(state.visual, state.clipId)?.clip;
      applyFrame();
      if (!animate || !clip || this.isReducedMotion() || clip.frames.length < 2) return;
      const fps = Math.max(1, Math.min(24, Number(clip.fps) || 1));
      state.timer = globalThis.setInterval(() => {
        state.index = clip.loop ? (state.index + 1) % clip.frames.length : Math.min(state.index + 1, clip.frames.length - 1);
        applyFrame();
        if (!clip.loop && state.index === clip.frames.length - 1) {
          globalThis.clearInterval(state.timer);
          state.timer = null;
        }
      }, Math.round(1000 / fps));
    };
    play();
    // Fixed colour/state choices are not animation frames or new biological entries.
    const staticOptions = visual.visualMode === 'static-pose' ? getEnemyStaticPoseStateOptionsV95(staticProfileId) : [];
    if (detail && staticOptions.length > 1) {
      const controls = createElement(documentRef, 'div', 'catalog-v62__detail-actions');
      const selector = createElement(documentRef, 'select');
      selector.setAttribute('aria-label', `État visuel fixe de ${label}`);
      selector.dataset.staticStateSelectV95 = staticProfileId;
      for (const entry of staticOptions) {
        const option = createElement(documentRef, 'option', '', entry.label);
        option.value = entry.stateId || entry.id;
        selector.append(option);
      }
      selector.value = getEnemyStaticPoseDefaultStateV95(staticProfileId) || '';
      viewport.dataset.visualStateV95 = selector.value;
      selector.addEventListener('change', () => {
        if (!staticOptions.some(entry => (entry.stateId || entry.id) === selector.value)) return;
        const next = userCasteStaticVisualV88(staticProfileId, selector.value);
        if (!next) return;
        state.visual = next; state.index = 0;
        image.src = next.path;
        const size = getCatalogGameplayScaleV72(next);
        if (size) viewport.style.aspectRatio = `${size.worldWidth} / ${size.worldHeight}`;
        viewport.dataset.visualStateV95 = selector.value;
        viewport.setAttribute('aria-label', `${label} — ${staticOptions.find(entry => (entry.stateId || entry.id) === selector.value).label} — pose fixe native, animations manquantes`);
        applyFrame();
      });
      controls.append(selector);
      (isElementLike(controlsTarget) ? controlsTarget : target).append(controls);
    }
    if (detail && visual.previewClips?.length > 1) {
      const controls = createElement(documentRef, 'div', 'catalog-v62__detail-actions');
      controls.dataset.animationControls = visual.sheetId;
      const selector = createElement(documentRef, 'select');
      selector.style.maxWidth = '100%';
      selector.setAttribute('aria-label', `Animation de ${label}`);
      selector.dataset.animationClipSelect = visual.sheetId;
      for (const descriptor of visual.previewClips) {
        const clip = descriptor.clip;
        const option = createElement(documentRef, 'option', '', `${clip.id} · ${clip.frames.length} poses · ${clip.fps} fps`);
        option.value = clip.id;
        option.selected = clip.id === state.clipId;
        selector.append(option);
      }
      selector.value = state.clipId;
      selector.addEventListener('change', () => {
        if (!getCatalogPreviewClipV66(visual, selector.value)) return;
        state.clipId = selector.value;
        state.index = 0;
        viewport.setAttribute('aria-label', `${label} — animation ${state.clipId} issue de la plaquette dédiée`);
        play();
      });
      const replay = createElement(documentRef, 'button', 'button compact', 'REJOUER');
      replay.type = 'button';
      replay.dataset.animationReplay = visual.sheetId;
      replay.addEventListener('click', () => { state.index = 0; play(); });
      controls.append(selector, replay);
      (isElementLike(controlsTarget) ? controlsTarget : target).append(controls);
    }
    this.animations.add(state);
    return viewport;
  }

  clear() {
    for (const state of this.animations) {
      if (state.timer !== null) globalThis.clearInterval(state.timer);
    }
    this.animations.clear();
  }
}

export class CatalogWorkbenchV62 {
  constructor(options = {}) {
    const root = options.root;
    const documentRef = root?.ownerDocument || globalThis.document;
    if (!isElementLike(root) || !documentRef) throw new TypeError('CatalogWorkbenchV62 requiert un élément root valide.');
    for (const key of ['tree', 'list', 'detail']) {
      if (!isElementLike(options[key])) throw new TypeError(`CatalogWorkbenchV62 requiert un conteneur ${key} valide.`);
    }
    this.root = root;
    this.tree = options.tree;
    this.list = options.list;
    this.detail = options.detail;
    this.search = options.search || null;
    this.document = documentRef;
    this.developerModeV110 = options.developerModeV110 === true;
    this.catalogsSource = options.catalogs || options.catalog || [...VALID_CATALOGS];
    this.predicate = typeof options.predicate === 'function' ? options.predicate : null;
    this.getActions = typeof options.getActions === 'function' ? options.getActions : () => EMPTY_ARRAY;
    this.getDiscoveryV88 = typeof options.getDiscoveryV88 === 'function' ? options.getDiscoveryV88 : null;
    this.onAction = typeof options.onAction === 'function' ? options.onAction : null;
    this.onSelect = typeof options.onSelect === 'function' ? options.onSelect : null;
    this.dimensions = options.dimensions;
    this.limit = Math.max(1, Math.min(CATALOG_RECORDS_V62.length, Number(options.limit) || CATALOG_RECORDS_V62.length));
    this.emptyMessage = String(options.emptyMessage || 'Aucune entrée documentée ne correspond à cette recherche.');
    this.resultLimitV72 = 48;
    this.resultScopeV72 = '';
    this.state = {
      activeNodeId: null,
      selectedEntryId: null,
      expandedNodeIds: new Set(),
      includeLegacyVariants: false,
      query: String(this.search?.value || '')
    };
    this.catalogs.forEach((catalog) => this.state.expandedNodeIds.add(`catalog:${catalog}`));
    this.animator = new CatalogSpriteAnimatorV62({
      documentRef,
      reducedMotion: options.reducedMotion
    });
    this.boundInput = () => {
      this.state.query = String(this.search?.value || '');
      this.render({ selectBest: true });
    };
    this.boundClick = (event) => this.handleClick(event);
    this.root.classList.add('catalog-v62');
    this.tree.classList.add('catalog-v62__tree');
    this.list.classList.add('catalog-v62__results');
    this.detail.classList.add('catalog-v62__detail');
    this.search?.addEventListener?.('input', this.boundInput);
    this.root.addEventListener('click', this.boundClick);
    this.render({ selectBest: true });
  }

  get catalogs() {
    const source = typeof this.catalogsSource === 'function' ? this.catalogsSource() : this.catalogsSource;
    return toCatalogs(source);
  }

  setCatalogs(catalogs) {
    this.catalogsSource = catalogs;
    this.state.activeNodeId = null;
    this.state.selectedEntryId = null;
    this.state.expandedNodeIds.clear();
    this.catalogs.forEach((catalog) => this.state.expandedNodeIds.add(`catalog:${catalog}`));
    return this.render({ selectBest: true });
  }

  setPredicate(predicate) {
    this.predicate = typeof predicate === 'function' ? predicate : null;
    const active = getCatalogNodeV62(this.state.activeNodeId);
    if (active && !active.descendantEntryIds.some(id => {
      const record = getCatalogEntryV62(id);
      return isCatalogRecordVisibleV105(record, { includeLegacyVariants: this.state.includeLegacyVariants })
        && (!this.predicate || this.predicate(record));
    })) this.state.activeNodeId = null;
    return this.render({ selectBest: true });
  }

  setQuery(query, { focus = false } = {}) {
    this.state.query = String(query || '');
    if (this.search) this.search.value = this.state.query;
    const result = this.render({ selectBest: true });
    if (focus) this.search?.focus?.();
    return result;
  }

  selectEntry(entryOrId, { focus = false } = {}) {
    const record = getCatalogEntryV62(entryOrId);
    if (!record || !this.catalogs.includes(record.catalog) || (this.predicate && !this.predicate(record))) return false;
    // Deep links from historical saves/discovery still resolve. Showing their
    // dossier explicitly reveals the labelled archive; no ID is migrated.
    if (record.catalogPolicyV105?.archived) this.state.includeLegacyVariants = true;
    if (this.state.activeNodeId && !record.ancestryIds.includes(this.state.activeNodeId)) this.state.activeNodeId = null;
    if (this.state.query) {
      const remainsVisible = searchCatalogV62(this.state.query, { catalog: record.catalog, limit: this.limit })
        .some((result) => result.entry.id === record.id);
      if (!remainsVisible) {
        this.state.query = '';
        if (this.search) this.search.value = '';
      }
    }
    this.state.selectedEntryId = record.id;
    record.ancestryIds.forEach((id) => this.state.expandedNodeIds.add(id));
    this.render();
    if (focus) this.list.querySelector(`[data-catalog-entry="${record.id}"]`)?.focus?.();
    this.onSelect?.(record, this.getSnapshot());
    return true;
  }

  selectNode(nodeId) {
    const node = getCatalogNodeV62(nodeId);
    if (!node || !this.catalogs.includes(node.catalog)) return false;
    this.state.activeNodeId = node.id;
    this.state.query = '';
    if (this.search) this.search.value = '';
    if (node.children.length) {
      if (this.state.expandedNodeIds.has(node.id)) this.state.expandedNodeIds.delete(node.id);
      else this.state.expandedNodeIds.add(node.id);
    }
    this.state.selectedEntryId = null;
    this.render({ selectBest: true });
    return true;
  }

  getSnapshot() {
    return Object.freeze({
      catalogs: Object.freeze(this.catalogs),
      query: this.state.query,
      activeNodeId: this.state.activeNodeId,
      selectedEntryId: this.state.selectedEntryId,
      includeLegacyVariants: this.state.includeLegacyVariants,
      expandedNodeIds: Object.freeze([...this.state.expandedNodeIds])
    });
  }

  refresh(options = {}) {
    if (Object.hasOwn(options, 'query')) {
      this.state.query = String(options.query || '');
      if (this.search) this.search.value = this.state.query;
    } else if (this.search) this.state.query = String(this.search.value || '');
    if (Object.hasOwn(options, 'selectedEntryId')) {
      const selected = getCatalogEntryV62(options.selectedEntryId);
      this.state.selectedEntryId = selected?.id || null;
      if (selected?.catalogPolicyV105?.archived) this.state.includeLegacyVariants = true;
      if (selected && this.state.activeNodeId && !selected.ancestryIds.includes(this.state.activeNodeId)) this.state.activeNodeId = null;
    }
    return this.render({ selectBest: options.selectBest === true });
  }

  render({ selectBest = false } = {}) {
    const queryState = resolveCatalogQueryStateV62({
      catalogs: this.catalogs,
      query: this.state.query,
      activeNodeId: this.state.activeNodeId,
      selectedEntryId: selectBest ? null : this.state.selectedEntryId,
      predicate: this.predicate,
      includeLegacyVariants: this.state.includeLegacyVariants,
      limit: this.limit
    });
    const selectedStillVisible = queryState.records.some((record) => record.id === this.state.selectedEntryId);
    if (queryState.query && queryState.bestEntry && (selectBest || !selectedStillVisible)) {
      queryState.bestEntry.ancestryIds.forEach((id) => this.state.expandedNodeIds.add(id));
      this.state.selectedEntryId = queryState.bestEntry.id;
    } else if (!selectedStillVisible) {
      this.state.selectedEntryId = queryState.selectedEntry?.id || null;
    }
    this.renderTree();
    const resultScope = `${this.catalogs.join(',')}|${queryState.query}|${this.state.activeNodeId || ''}|${queryState.records.map((record) => record.id).join(',')}`;
    if (resultScope !== this.resultScopeV72) this.resultLimitV72 = 48;
    this.resultScopeV72 = resultScope;
    const selectedOrdinal = queryState.records.findIndex((record) => record.id === this.state.selectedEntryId);
    if (selectedOrdinal >= this.resultLimitV72) this.resultLimitV72 = Math.ceil((selectedOrdinal + 1) / 48) * 48;
    this.renderResults(queryState.records);
    this.renderDetail(getCatalogEntryV62(this.state.selectedEntryId));
    this.root.dataset.catalogCount = String(queryState.records.length);
    this.root.dataset.catalogQuery = queryState.query;
    return this.getSnapshot();
  }

  renderTree() {
    clearElement(this.tree);
    const label = createElement(this.document, 'p', 'catalog-v62__column-label', 'INDEX HIÉRARCHIQUE');
    this.tree.append(label);
    if (this.catalogs.includes('enemies')) {
      const archived = CATALOG_RECORDS_V62.filter(record => record.catalogPolicyV105?.archived).length;
      const toggle = createElement(this.document, 'button', 'button compact',
        `${this.state.includeLegacyVariants ? 'MASQUER' : 'AFFICHER'} LES ${archived} ARCHIVES HISTORIQUES${this.developerModeV110 ? ' NON VALIDÉES' : ''}`);
      toggle.type = 'button'; toggle.dataset.catalogLegacyV105 = 'toggle';
      toggle.setAttribute('aria-pressed', String(this.state.includeLegacyVariants));
      this.tree.append(toggle);
      if (this.state.includeLegacyVariants) this.tree.append(createElement(this.document, 'p', 'catalog-v62__fact-note',
        'Archives de compatibilité : déclinaisons générées sans justification biologique, pas des identités canoniques.'));
    }
    const list = createElement(this.document, 'ul', 'catalog-v62__tree-list');
    for (const root of CATALOG_TREE_V62.filter((entry) => this.catalogs.includes(entry.catalog))) {
      const item = this.renderTreeNode(root, 0); if (item) list.append(item);
    }
    this.tree.append(list);
  }

  renderTreeNode(node, depth) {
    const visibleCount = node.descendantEntryIds.filter(id => isCatalogRecordVisibleV105(getCatalogEntryV62(id),
      { includeLegacyVariants: this.state.includeLegacyVariants })).length;
    if (!visibleCount) return null;
    const item = createElement(this.document, 'li', 'catalog-v62__tree-item');
    const row = createElement(this.document, 'button', 'catalog-v62__tree-row');
    row.type = 'button';
    row.dataset.catalogNode = node.id;
    row.style.setProperty('--catalog-depth', String(depth));
    const expanded = this.state.expandedNodeIds.has(node.id);
    row.setAttribute('aria-expanded', node.children.length ? String(expanded) : 'false');
    row.classList.toggle('is-active', this.state.activeNodeId === node.id);
    row.classList.toggle('is-leaf', node.children.length === 0);
    if (this.state.selectedEntryId && nodeContainsEntry(node, this.state.selectedEntryId)) row.classList.add('is-in-path');
    const chevron = createElement(this.document, 'span', 'catalog-v62__tree-chevron', node.children.length ? (expanded ? '−' : '+') : '·');
    chevron.setAttribute('aria-hidden', 'true');
    const group = this.developerModeV110 ? null : groupLabelV188(node.label, node);
    const text = createElement(this.document, 'span', 'catalog-v62__tree-name', group || formatCatalogValueV62(this.developerModeV110 ? node.label : playerCatalogNameV110(node.label)));
    if (group) text.dataset.groupId = node.label;
    if (node.label === CATALOG_UNKNOWN_V62) text.classList.add('catalog-v62__unknown');
    const count = createElement(this.document, 'span', 'catalog-v62__tree-count', String(visibleCount));
    row.append(chevron, text, count);
    item.append(row);
    if (node.children.length) {
      const children = createElement(this.document, 'ul', 'catalog-v62__tree-list');
      children.hidden = !expanded;
      for (const child of node.children) { const item = this.renderTreeNode(child, depth + 1); if (item) children.append(item); }
      item.append(children);
    }
    return item;
  }

  renderResults(records) {
    this.animator.clear();
    clearElement(this.list);
    const header = createElement(this.document, 'header', 'catalog-v62__results-header');
    header.append(
      createElement(this.document, 'p', 'catalog-v62__column-label', 'ENTRÉES'),
      createElement(this.document, 'span', 'catalog-v62__result-count', `${records.length} RÉSULTAT${records.length > 1 ? 'S' : ''}`)
    );
    this.list.append(header);
    if (!records.length) {
      const empty = createElement(this.document, 'p', 'catalog-v62__empty', this.emptyMessage);
      empty.setAttribute('role', 'status');
      this.list.append(empty);
      return;
    }
    const grid = createElement(this.document, 'div', 'catalog-v62__card-grid');
    for (const record of records.slice(0, this.resultLimitV72)) grid.append(this.renderCard(record));
    this.list.append(grid);
    if (records.length > this.resultLimitV72) {
      const more = createElement(this.document, 'button', 'button compact', `AFFICHER LES SUIVANTS (${Math.min(this.resultLimitV72, records.length)}/${records.length})`);
      more.type = 'button';
      more.dataset.catalogShowMore = 'true';
      this.list.append(more);
    }
  }

  renderCard(record) {
    const playerName = this.developerModeV110 ? record.name : playerCatalogNameV110(record.name);
    const card = createElement(this.document, 'article', 'catalog-v62__card');
    card.classList.toggle('is-selected', record.id === this.state.selectedEntryId);
    card.dataset.catalogEntryCard = record.id;
    const select = createElement(this.document, 'button', 'catalog-v62__card-select');
    select.type = 'button';
    select.dataset.catalogEntry = record.id;
    select.setAttribute('aria-pressed', String(record.id === this.state.selectedEntryId));
    const media = createElement(this.document, 'div', 'catalog-v62__card-media');
    if (record.catalog === 'enemies' && !record.documentaryReferenceV105) media.classList.add('catalog-v72__world-media');
    const preview = record.documentaryReferenceV105 ? this.renderOriginalReferenceV105(media, record)
      : record.visual && this.animator.mount(media, record.visual, playerName, { worldScale: record.catalog === 'enemies' ? 0.5 : null, animate: false, staticProfileId: record.id });
    if (!preview) this.renderMissingMedia(media, record);
    const body = createElement(this.document, 'span', 'catalog-v62__card-body');
    body.append(
      createElement(this.document, 'span', 'catalog-v62__eyebrow', `${CATALOG_LABELS_V62[record.catalog]} · ${(!this.developerModeV110 && groupLabelV188(record.taxonomy.family, { catalog: record.catalog, kind: 'family' })) || formatCatalogValueV62(record.taxonomy.family)}`),
      createElement(this.document, 'strong', 'catalog-v62__card-title', this.developerModeV110 ? record.name : playerCatalogNameV110(record.name)),
      createElement(this.document, 'span', 'catalog-v62__card-type', record.taxonomy.type === CATALOG_UNKNOWN_V62 ? UNKNOWN_LABEL : this.developerModeV110 ? record.taxonomy.type : playerCatalogNameV110(record.taxonomy.type))
    );
    // V188: content ids stay in developer mode; players read the name above.
    if (this.developerModeV110) body.append(createElement(this.document, 'span', 'catalog-v62__card-id', record.id));
    select.append(media, body);
    if (record.catalogPolicyV105?.archived) body.append(createElement(this.document, 'span', 'catalog-v62__card-type', 'ARCHIVE HISTORIQUE'));
    if (record.documentaryReferenceV105) body.append(createElement(this.document, 'span', 'catalog-v62__card-type', 'ORIGINAL DOCUMENTAIRE · HORS COMBAT'));
    if (record.catalog === 'enemies' && !record.documentaryReferenceV105 && this.getDiscoveryV88) {
      const discovery = this.getDiscoveryV88(record.id);
      body.append(createElement(this.document, 'span', 'catalog-v62__card-type', discovery.seen ? 'RENCONTRÉ EN MISSION' : 'DOSSIER NON RENCONTRÉ'));
    }
    card.append(select);
    const actions = normalizeCatalogActionsV62(record.documentaryReferenceV105 ? [] : this.getActions(record));
    if (actions.length) card.append(this.renderActions(record, actions, 'catalog-v62__card-actions'));
    return card;
  }

  renderMissingMedia(target, record) {
    // V188: a weapon admitted with a provisional plaque shows its drawn Canvas plaque (no image).
    if (record.catalog === 'weapons' && mountProvisionalPlaqueV188(this.document, target, WEAPONS_V188.find(entry => entry.id === record.id),
      this.developerModeV110 ? record.name : playerCatalogNameV110(record.name), { developer: Boolean(this.developerModeV110) })) return;
    // RM-5 (owner decision 2026-12-05): the player reads the archive's own voice; the production status stays in developer mode.
    const message = createElement(this.document, 'span', 'catalog-v62__media-status', this.developerModeV110 ? 'MÉDIA VISUEL NON DOCUMENTÉ' : 'AUCUNE IMAGE AUX ARCHIVES');
    message.dataset.catalogMediaMissing = record.id;
    message.setAttribute('aria-label', this.developerModeV110 ? `${record.name} — média visuel non documenté` : `${playerCatalogNameV110(record.name)} — aucune image aux archives`);
    target.append(message);
  }

  renderOriginalReferenceV105(target, record, detail = false) {
    const reference = record.documentaryReferenceV105 || record.sourceReferenceV105;
    if (!reference) return null;
    const frame = createElement(this.document, 'figure');
    frame.dataset.documentaryReferenceV105 = record.id;
    const label = this.developerModeV110 ? record.name : playerCatalogNameV110(record.name);
    frame.setAttribute('aria-label', `${label} — original documentaire, pas un sprite de combat`);
    frame.style.margin = '0'; frame.style.width = '100%';
    const image = createElement(this.document, 'img');
    image.src = reference.path; image.alt = label; image.loading = detail ? 'eager' : 'lazy'; image.decoding = 'async';
    image.style.width = '100%'; image.style.height = detail ? '300px' : '132px'; image.style.objectFit = 'contain';
    image.addEventListener('error', () => { image.hidden = true; frame.append(createElement(this.document, 'p', '', 'Original indisponible, aucun substitut.')); }, { once: true });
    if (detail) {
      const link = createElement(this.document, 'a'); link.href = reference.path; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `Ouvrir l’original entier : ${label}`); link.append(image); frame.append(link);
    } else frame.append(image);
    target.append(frame); return frame;
  }

  renderActions(record, actions, className) {
    const row = createElement(this.document, 'div', className);
    for (const action of actions) {
      const button = createElement(this.document, 'button', `button compact catalog-v62__action ${action.className}`.trim(), action.label);
      button.type = 'button';
      button.dataset.catalogAction = action.id;
      button.dataset.catalogEntryId = record.id;
      button.disabled = action.disabled;
      if (action.title) button.title = action.title;
      if (action.variant !== 'default') button.dataset.variant = action.variant;
      for (const [key, value] of Object.entries(action.dataset)) button.dataset[key] = value;
      row.append(button);
    }
    return row;
  }

  renderDetail(record) {
    clearElement(this.detail);
    this.detail.append(createElement(this.document, 'p', 'catalog-v62__column-label', 'DOSSIER'));
    if (!record || !this.catalogs.includes(record.catalog) || (this.predicate && !this.predicate(record))) {
      this.detail.append(createElement(this.document, 'p', 'catalog-v62__empty', 'Sélectionnez une entrée documentée.'));
      return;
    }
    const header = createElement(this.document, 'header', 'catalog-v62__detail-header');
    const technical = this.developerModeV110 || record.catalog !== 'enemies';
    // RM-5 (owner decision 2026-12-05): production notes (illustration status, sources, fidelity, adaptation caveats)
    // are developer evidence for every catalogue; `technical` keeps only its naming role for the player.
    const production = Boolean(this.developerModeV110);
    const animationControls = createElement(this.document, 'div');
    this.root.classList.toggle('catalog-v119__vehicle-workbench', this.catalogs.length === 1 && this.catalogs[0] === 'vehicles');
    const preview = record.catalog === 'vehicles' ? this.renderVehicleShowroomV119(record, animationControls)
      : record.documentaryReferenceV105 ? this.renderOriginalReferenceV105(header, record, true)
        : record.visual && this.animator.mount(header, record.visual, technical ? record.name : playerCatalogNameV110(record.name), { detail: true, controlsTarget: animationControls, staticProfileId: record.id });
    if (!preview && record.catalog !== 'vehicles') this.renderMissingMedia(header, record);
    const heading = createElement(this.document, 'div', 'catalog-v62__detail-heading');
    heading.append(
      createElement(this.document, 'span', 'catalog-v62__eyebrow', CATALOG_LABELS_V62[record.catalog]),
      createElement(this.document, 'h3', '', technical ? record.name : playerCatalogNameV110(record.name))
    );
    // V188: the record id is developer evidence, also for weapon, equipment and vehicle dossiers.
    if (this.developerModeV110) heading.append(createElement(this.document, 'code', '', record.id));
    header.append(heading);
    this.detail.append(header);
    // Player-facing illustration limits belong beside the image, not in the
    // developer evidence section. Never expose generation receipts or hashes.
    if (production && record.visual?.illustrationNote) {
      const caption = createElement(this.document, 'p', 'catalog-v62__fact-note');
      caption.dataset.illustrationCaption = record.id;
      const parts = [record.visual.visualLabel, record.visual.illustrationNote].filter(Boolean);
      appendTextPartsV188(this.document, caption, parts.flatMap((part, index) => index ? [' — ', part] : [part]));
      this.detail.append(caption);
    }
    if (record.catalog === 'weapons') this.renderWeaponReferenceV120(record);
    if (record.catalog === 'vehicles') this.renderVehicleReferenceV122(record);
    // Shared archive facts are supplementary; they never replace game balance or source QA.
    this.renderAlienBaseReferenceV1(record);
    if (record.catalog === 'enemies' && !record.documentaryReferenceV105 && this.getDiscoveryV88) {
      const discovery = this.getDiscoveryV88(record.id), section = this.renderSection('DÉCOUVERTE EN CAMPAGNE', 'discovery');
      section.dataset.discoveryStatus = discovery.status;
      section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', discovery.seen
        ? `Rencontré en mission · neutralisations ${discovery.defeated} · premier monde ${discovery.firstWorldId || 'inconnu'}`
        : 'Dossier disponible. Aucun spécimen rencontré dans cette campagne. Le laboratoire ne déverrouille pas la découverte.'));
      this.detail.append(section);
    }
    if (production && record.visual?.visualMode === 'static-pose') this.detail.append(createElement(this.document, 'p', 'catalog-v62__fact-note',
      record.visual.usage === 'catalog-inspection-only'
        ? 'Vue d’inspection fixe ; cette adaptation ne produit aucune animation'
        : `${importWalkV107(record.id) ? `Aperçu fixe du dossier · ${importWalkV107(record.id).label} · cycle de déplacement disponible en campagne, BIOFORGE et Trials${getEnemyImportAttackV109(getEnemyStaticPoseV96(record.id)) ? ' ; frappe légère uniquement dans Xeno Trials' : ''}` : 'Pose fixe native · animations manquantes'} · ${record.visual.historicalBehaviorPreserved ? 'comportement historique conservé' : record.combatBehavior ? 'comportement spécifique documenté et adapté' : 'comportement de campagne simplifié'} · adaptation du projet, fidélité canonique non certifiée.`));
    // Keep playback next to its portrait even when a fourth comparison wraps.
    if (animationControls.children.length) this.detail.append(animationControls);
    if (production && record.catalogPolicyV105?.note) this.detail.append(createElement(this.document, 'p', 'catalog-v62__fact-note', record.catalogPolicyV105.note));
    if (record.catalog === 'enemies' && !record.documentaryReferenceV105) this.renderGameplayScaleV72(record);
    this.detail.append(renderTaxonomyPath(this.document, record, technical, Boolean(this.developerModeV110)));
    if (record.catalogPolicyV105?.personnel) {
      const classification = this.renderSection(['synthetic', 'automaton'].includes(record.taxonomy.family)
        ? 'IDENTIFICATION DE L’UNITÉ' : record.taxonomy.family === 'human' ? 'IDENTIFICATION DU PERSONNEL' : 'IDENTIFICATION DE L’ORGANISME', 'classification');
      const data = createElement(this.document, 'dl', 'catalog-v62__data-list');
      appendDefinitionRows(this.document, data, { family: record.taxonomy.family, stage: record.taxonomy.stage,
        role: record.taxonomy.role, faction: record.taxonomy.faction }, { catalog: record.catalog, technical: Boolean(this.developerModeV110), player: !this.developerModeV110 });
      classification.append(data); this.detail.append(classification);
    }

    const canonSection = this.renderSection('FAITS DE RÉFÉRENCE', 'canon');
    const appearances = record.canonFacts.source?.work;
    if (production && appearances && appearances !== CATALOG_UNKNOWN_V62) {
      const observations = this.renderSection('APPARITIONS / RÉFÉRENCES', 'appearances');
      observations.append(createElement(this.document, 'p', 'catalog-v62__fact-note', appearances));
      this.detail.append(observations);
    }
    const canonData = createElement(this.document, 'dl', 'catalog-v62__data-list');
    // Weapon, equipment and vehicle dossiers show their source rows to the player
    // too (technical above); only developer mode adds the raw enum ids.
    const valueOptions = { catalog: record.catalog, technical: Boolean(this.developerModeV110), player: !this.developerModeV110 };
    if (production) appendDefinitionRows(this.document, canonData, record.canonFacts.source, { status: 'canon', ...valueOptions });
    appendDefinitionRows(this.document, canonData, record.canonFacts.claims, { status: 'canon', ...valueOptions });
    canonSection.append(canonData);
    if (production || canonData.children.length) this.detail.append(canonSection);

    if (!record.documentaryReferenceV105) {
      const gameplaySection = this.renderSection('STATISTIQUES DE GAMEPLAY', 'gameplay');
      const gameplayData = createElement(this.document, 'dl', 'catalog-v62__data-list');
      const walk = importWalkV107(record.id);
      // Spec 022: the magazine shown is the one a mission loads (one rocket per tube, six chambers), not the catalogue figure.
      const loaded = record.catalog === 'weapons' && getArsenalProfileV188(record.id)?.feed.runtimeCapacity;
      const stats = loaded ? { ...record.gameplayStats, magazine: loaded } : record.gameplayStats;
      appendDefinitionRows(this.document, gameplayData, !technical ? playerCatalogStatsV110(stats) : walk
        ? { ...stats, animationStatus: walk.label, visualMode: 'Aperçu fixe du dossier ; marche animée adaptée en jeu' }
        : stats, { status: 'gameplay', ...valueOptions });
      gameplaySection.append(gameplayData); this.detail.append(gameplaySection);
    }
    // V188: what the weapon is, without the catalogue's research notes (RM-5); developer mode keeps the whole text.
    const weaponText = record.catalog === 'weapons' && (WEAPONS_V188.find(weapon => weapon.id === record.id)?.description || coreWeaponSheetV188(record.id)?.fr);
    if (weaponText) { const sheet = this.renderSection('DESCRIPTION', 'description');
      sheet.append(createElement(this.document, 'p', 'catalog-v62__fact-note', this.developerModeV110 ? weaponText : playerCatalogTextV188(weaponText))); this.detail.append(sheet); }
    this.renderCombatBehaviorV89(record);
    this.renderBehaviorProfileV119(record);

    // V188: sheet ids, clip ids and identity statuses stay developer evidence.
    if (this.developerModeV110) this.renderMediaSection(record);
    // RM-5 (2026-12-05): the visual source credit is developer evidence (shown in the media section above).
    this.renderBiologySection(record);
    this.renderSizeSection(record);
    if (record.catalog === 'vehicles') this.renderVehicleStationsV119(record);

    const actions = normalizeCatalogActionsV62(record.documentaryReferenceV105 ? [] : this.getActions(record));
    if (actions.length) this.detail.append(this.renderActions(record, actions, 'catalog-v62__detail-actions'));
  }

  renderAlienBaseReferenceV1(record) {
    if (!record || typeof record.id !== 'string') return;
    const dossier = resolveAlienBaseDossierV1(record.id);
    const master = resolveAlienBaseMasterEntityV1(record.id);
    const proposal = resolveAlienBaseIdentityProposalV1(record.id);
    const weapon = record.catalog === 'weapons' ? resolveAlienBaseWeaponReferenceV1(record.id) : null;
    if (!dossier && !master && !weapon) return;
    const technical = Boolean(this.developerModeV110);
    // RM-5 (2026-12-05, option A): the player keeps one short archive line naming the work; the documentary notes
    // and the outside reference links stay developer evidence, and a record without a documented work shows nothing.
    if (!technical && !dossier?.sourceWork && !weapon?.work) return;
    const section = this.renderSection(technical ? 'RÉFÉRENCES PARTAGÉES — APERÇU DOCUMENTAIRE' : 'RÉFÉRENCES', 'shared-alien-base-v1');
    if (technical) section.dataset.sharedIdentity = master?.id || dossier?.id || weapon?.id || '';
    section.append(createElement(this.document,'p','catalog-v62__fact-note',
      dossier?.sourceWork ? 'Œuvre : ' + dossier.sourceWork
        : weapon?.work ? 'Œuvre : ' + weapon.work : 'Œuvre à documenter'));
    if (technical && proposal) {
      section.dataset.identityLinkStatus = proposal.status;
      section.append(createElement(this.document,'p','catalog-v62__fact-note',
        'Rapprochement proposé — source et version à revoir : ' + proposal.sharedEntityId + ' (' + proposal.relation + ').'));
    }
    if (technical && dossier?.traits?.length) section.append(createElement(this.document,'p','catalog-v62__fact-note',
      'Traits documentaires : ' + dossier.traits.join(' · ')));
    if (technical && weapon?.admission === 'research-only') section.append(createElement(this.document,'p','catalog-v62__fact-note',
      'Recherche uniquement : modèle non admis dans les armes jouables.'));
    if (technical) section.append(createElement(this.document,'p','catalog-v62__fact-note',
      'Projection documentaire ; aucune certification 1:1, admission gameplay ou validation canonique des rapprochements en attente.'));
    const sources = technical ? [...(dossier?.sourceLinks || []).map(x => x.url), ...(weapon?.sourceUrl ? [weapon.sourceUrl] : [])] : [];
    for (const raw of [...new Set(sources)].slice(0,3)) {
      let url;
      try { url = new URL(raw); } catch { continue; }
      if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) continue;
      const link = createElement(this.document,'a','catalog-v62__reference-link','Consulter la référence — ' + url.hostname);
      link.href = url.href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.referrerPolicy = 'no-referrer';
      section.append(link);
    }
    this.detail.append(section);
  }

  renderWeaponReferenceV120(record) {
    const coverage = record.weaponCoverage || resolveWeaponReferenceCoverageV120(record);
    if (!coverage) return;
    const geometry = coverage.geometry, reference = geometry.reference;
    const section = this.renderSection('IDENTIFICATION DU MODÈLE', 'weapon-reference-v120');
    section.dataset.weaponGeometry = geometry.baseId;
    section.dataset.weaponReferenceStatus = reference.status;
    // RM-5 (2026-12-05): the player's model line drops the film citation (« Flamethrower (Nostromo, Alien 1979) » reads
    // « Flamethrower (Nostromo) »); the developer view keeps the full canonical name.
    section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', this.developerModeV110 ? geometry.canonicalName : playerCanonicalNameV188(geometry.canonicalName)));
    // RM-5 (2026-12-05): the player reads the armourer's line; plate status, caveat, cited rate and links are developer evidence.
    if (!this.developerModeV110) {
      section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', coverage.isFinishVariant
        ? 'Finition du modèle de base : mêmes lignes, réglages propres à cette série.' : 'Modèle référencé à l’armurerie du Tantalus.'));
      this.detail.append(section);
      return;
    }
    section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', coverage.isFinishVariant
      ? 'Cette finition partage le visuel du modèle de base ; ses réglages de jeu sont conservés.'
      : geometry.primaryMedia.dedicatedNativePlate ? 'Illustration dédiée du modèle ; pose fixe d’inspection.'
        : geometry.primaryMedia.visualMode === 'canvas-placeholder' ? 'Aucune illustration du modèle : plaque provisoire dessinée, illustration dédiée à produire.'
          : 'Atlas animé historique du modèle ; nouvelle illustration dédiée à compléter.'));
    section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', reference.caveat));
    // V188 (owner decision A9): the documented cyclic rate is cited as a source fact, apart from the game cadence.
    const documentedRate = arsenalDocumentedRateV188(geometry.baseId);
    if (documentedRate) {
      const note = createElement(this.document, 'p', 'catalog-v62__fact-note', documentedRate.note);
      note.dataset.documentedRateV188 = String(documentedRate.roundsPerMinute);
      section.append(note);
    }
    if (reference.url && /^https:\/\//.test(reference.url)) {
      const link = createElement(this.document, 'a', 'catalog-v62__reference-link', reference.label);
      link.href = reference.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      section.append(link);
    }
    this.detail.append(section);
  }

  renderVehicleReferenceV122(record) {
    const reference = record?.catalog === 'vehicles' ? record.vehicleReferenceV122 : null;
    if (!reference || !this.developerModeV110) return; // RM-5 (2026-12-05): production drawings and their limits are developer evidence.
    // Production drawings attest a design, not its final filmed geometry or
    // official crew/performance. Keep these limits beside the player portrait.
    const section = this.renderSection('RÉFÉRENCE DE PRODUCTION', 'vehicle-reference-v122');
    section.dataset.vehicleReference = reference.chassisId;
    section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', `Concept de production — ${reference.sourceWork}`),
      createElement(this.document, 'p', 'catalog-v62__fact-note', reference.note),
      createElement(this.document, 'p', 'catalog-v62__fact-note',
        'Paramètres de simulation : postes, coque, vitesse, blindage et capacité sont des réglages Tantalus, pas des mesures officielles.'),
      createElement(this.document, 'p', 'catalog-v62__fact-note',
        'Illustration fixe d’inspection ; aucun atlas d’action créé pour les missions. Fidélité canonique 1:1 non certifiée.'));
    for (const source of reference.references || []) {
      let url;
      try { url = new URL(source.url); } catch { continue; }
      if (url.protocol !== 'https:' || url.username || url.password) continue;
      const link = createElement(this.document, 'a', 'catalog-v62__reference-link', `Conception de production — ${url.hostname}`);
      link.href = url.href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.referrerPolicy = 'no-referrer';
      section.append(link);
    }
    this.detail.append(section);
  }

  renderVehicleShowroomV119(record, controls) {
    const model = getVehicleShowroomV119(record);
    if (!model) return null;
    const showroom = createElement(this.document, 'section', `catalog-v119__showroom catalog-v119__showroom--${model.context.id}`);
    showroom.dataset.vehicleShowroom = record.id;
    showroom.dataset.showroomContext = model.context.id;
    showroom.dataset.visualStatus = model.visualStatus;
    showroom.setAttribute('aria-label', `${record.name} — ${model.context.label}`);
    const title = createElement(this.document, 'div', 'catalog-v119__showroom-top');
    title.append(createElement(this.document, 'span', 'catalog-v62__eyebrow', model.context.label),
      createElement(this.document, 'span', '', model.context.description));
    showroom.append(title);
    const scene = createElement(this.document, 'div', 'catalog-v119__showroom-scene');
    // Decorative environment is behind the existing identity-resolved bitmap.
    // There is no CSS vehicle motion or atlas made out of a single static pose.
    const scenery = createElement(this.document, 'div', 'catalog-v119__showroom-scenery');
    scenery.setAttribute('aria-hidden', 'true');
    scenery.append(createElement(this.document, 'i', 'catalog-v119__showroom-structure'),
      createElement(this.document, 'i', 'catalog-v119__showroom-ground'));
    scene.append(scenery);
    const visualHost = createElement(this.document, 'div', 'catalog-v119__showroom-visual');
    const viewport = record.visual && this.animator.mount(visualHost, record.visual, record.name,
      { detail: true, controlsTarget: controls, animate: model.animationAvailable });
    if (viewport && model.geometry) {
      viewport.style.aspectRatio = String(model.geometry.aspectRatio);
      viewport.style.width = `min(96%, ${Math.round(280 * model.geometry.aspectRatio)}px)`;
      viewport.style.flex = '0 1 auto';
      viewport.style.height = 'auto';
      const image = viewport.querySelector('img') || viewport.children[0];
      if (model.geometry.cropped && image) {
        image.style.width = `${model.geometry.widthPercent}%`;
        image.style.height = `${model.geometry.heightPercent}%`;
        image.style.transform = `translate(${model.geometry.translateXPercent}%, ${model.geometry.translateYPercent}%)`;
        viewport.dataset.measuredCropV119 = 'true';
      }
    } else visualHost.append(createElement(this.document, 'p', 'catalog-v119__showroom-missing', this.developerModeV110 ? 'VISUEL DÉDIÉ À DÉFINIR' : 'AUCUNE IMAGE AUX ARCHIVES'));
    scene.append(visualHost); showroom.append(scene);
    const label = createElement(this.document, 'p', 'catalog-v119__showroom-status', model.visualLabel);
    label.dataset.showroomVisualStatus = model.visualStatus;
    // RM-5 (2026-12-05): what the illustration was made from, and its limits, is developer evidence.
    if (this.developerModeV110) showroom.append(label);
    if (this.developerModeV110 && !model.canonExact && record.visual) showroom.append(createElement(this.document, 'p', 'catalog-v119__showroom-limit',
      record.visual.identity?.fallbackReason || 'Adaptation visuelle du projet ; fidélité canonique 1:1 non certifiée.'));
    this.detail.append(showroom);
    return showroom;
  }

  renderVehicleStationsV119(record) {
    const model = getVehicleShowroomV119(record);
    if (!model) return;
    const section = this.renderSection('POSTES D’ÉQUIPAGE', 'vehicle-stations');
    const roles = { driver: 'Pilote / conducteur', gunner: 'Tireur', commander: 'Commandant', passenger: 'Passager',
      operator: 'Opérateur de chantier' };
    const actions = { drive: 'Conduire', boost: 'Accélérer', brake: 'Freiner', aim: 'Viser', fire: 'Tirer', reload: 'Recharger',
      observe: 'Observer', support: 'Soutenir', disembark: 'Débarquer' };
    const list = createElement(this.document, 'ol', 'catalog-v119__station-list');
    for (const seat of model.seats) {
      const row = createElement(this.document, 'li'); row.dataset.vehicleSeat = seat.id;
      row.append(createElement(this.document, 'strong', '', roles[seat.role] || seat.role),
        createElement(this.document, 'span', '', seat.actions.map(action => actions[action] || action).join(' · ')));
      list.append(row);
    }
    section.append(list); this.detail.append(section);
    const variants = this.renderSection('CHÂSSIS / CONFIGURATIONS', 'vehicle-configurations');
    const parent = createElement(this.document, 'p', 'catalog-v62__fact-note', `Châssis : ${model.chassisName}`);
    variants.append(parent);
    const choices = createElement(this.document, 'div', 'catalog-v119__vehicle-variants');
    for (const entry of model.variants) {
      const button = createElement(this.document, 'button', 'button compact', entry.fit || entry.name);
      button.type = 'button'; button.dataset.catalogRelationEntry = entry.id;
      button.setAttribute('aria-pressed', String(entry.id === record.id));
      choices.append(button);
    }
    variants.append(choices); this.detail.append(variants);
  }

  renderSection(title, kind = '') {
    const section = createElement(this.document, 'section', 'catalog-v62__detail-section');
    if (kind) section.dataset.sectionKind = kind;
    section.append(createElement(this.document, 'h4', '', title));
    return section;
  }

  renderCombatBehaviorV89(record) {
    const behavior = record.catalog === 'enemies' ? record.combatBehaviorV95 || record.combatBehaviorV90 || record.combatBehaviorV89 || record.combatBehavior : null;
    if (!behavior?.id || !behavior.label || !behavior.summary) return;
    const section = this.renderSection(behavior.runtimeScopes?.includes('bioforge') ? 'COMPORTEMENT EN MISSION ET BIOFORGE' : 'COMPORTEMENT EN MISSION', 'combat-behavior');
    section.dataset.combatBehavior = behavior.id;
    if (record.combatBehaviorV95) section.dataset.combatBehaviorV95 = behavior.id;
    else if (record.combatBehaviorV90) section.dataset.combatBehaviorV90 = behavior.id;
    else if (record.combatBehaviorV89) section.dataset.combatBehaviorV89 = behavior.id;
    section.append(
      createElement(this.document, 'p', 'catalog-v62__eyebrow', behavior.label),
      createElement(this.document, 'p', 'catalog-v62__fact-note', behavior.summary)
    );
    if (this.developerModeV110) section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', behavior.adaptationNote || 'Adaptation partielle au moteur 2D ; fidélité canonique non certifiée.'));
    // Source links remain navigation only. Never interpret imported strings as markup.
    for (const source of new Set(this.developerModeV110 && Array.isArray(behavior.sourceUrls) ? behavior.sourceUrls : [])) {
      let url;
      try { url = new URL(source); } catch { continue; }
      if (url.protocol !== 'https:' || url.username || url.password) continue;
      const link = createElement(this.document, 'a', 'catalog-v62__fact-note', `Référence — ${url.hostname}`);
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.referrerPolicy = 'no-referrer';
      link.dataset.combatBehaviorSource = behavior.id;
      if (record.combatBehaviorV95) link.dataset.combatBehaviorSourceV95 = behavior.id;
      else if (record.combatBehaviorV90) link.dataset.combatBehaviorSourceV90 = behavior.id;
      else if (record.combatBehaviorV89) link.dataset.combatBehaviorSourceV89 = behavior.id;
      section.append(link);
    }
    this.detail.append(section);
  }

  renderBehaviorProfileV119(record) {
    const profile = record.catalog === 'enemies' ? record.behaviorProfileV119 : null;
    if (!profile) return;
    const section = this.renderSection('ÉVALUATION COMPORTEMENTALE', 'behavior-profile-v119');
    section.dataset.behaviorStatus = profile.behaviorStatus;
    section.append(createElement(this.document, 'p', 'catalog-v62__eyebrow', profile.label));
    if (profile.behaviorStatus === 'to-define') section.append(createElement(this.document, 'p', 'catalog-v62__fact-note',
      'Le dossier ne documente pas assez ce comportement. Le simulateur applique un contact prudent sans revendiquer une fidélité biologique.'));
    else section.append(createElement(this.document, 'p', 'catalog-v62__fact-note',
      'Les distances, réactions et tactiques présentées sont une adaptation de gameplay, pas une certification canonique.'));
    if (this.developerModeV110) {
      const data = createElement(this.document, 'dl', 'catalog-v62__data-list');
      appendDefinitionRows(this.document, data, { aiProfile: profile.aiProfile, behaviorStatus: profile.behaviorStatus,
        locomotion: profile.locomotion, combat: profile.combat, specializedRuntime: profile.specializedRuntime || 'none',
        sourceConfidence: profile.sourceConfidence }, { status: 'gameplay' });
      section.append(data);
    }
    this.detail.append(section);
  }

  renderMediaSection(record) {
    const section = this.renderSection('MÉDIA ET IDENTITÉ VISUELLE', 'media');
    const data = createElement(this.document, 'dl', 'catalog-v62__data-list');
    if (record.visualReferenceV106) {
      const walk = importWalkV107(record.id);
      appendDefinitionRows(this.document, data, walk ? { ...record.visualReferenceV106,
        referenceNote: `Note historique du PNG fixe : ${record.visualReferenceV106.referenceNote || ''} Complément actuel : ${walk.label}. Cycle distinct du PNG original, sans certification canonique.`
      } : record.visualReferenceV106);
    }
    if (record.documentaryReferenceV105) {
      const reference = record.documentaryReferenceV105;
      appendDefinitionRows(this.document, data, { sourceFile: reference.sourceFile, sourceSha256: reference.sourceSha256,
        lineage: reference.lineage, stage: reference.stage, visualNotes: reference.visualNotes,
        ambiguities: reference.ambiguities, assetWarnings: reference.assetWarnings });
      section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', 'Illustration originale conservée sans retouche ; pas de dimensions de jeu, d’animation ni d’admission au combat.'));
    } else if (record.visual) {
      appendDefinitionRows(this.document, data, {
        sheetId: record.visual.sheetId,
        clip: record.visual.idleClip?.clip?.id,
        referenceStatus: record.visual.identity?.referenceStatus,
        identityStatus: record.visual.identity?.status,
        exact: record.visual.identity?.exact,
        canonExact: record.visual.identity?.canonExact
      });
      if (record.sourceReferenceV105) {
        const reference = record.sourceReferenceV105;
        section.append(createElement(this.document, 'p', 'catalog-v62__fact-note',
          'Original utilisateur conservé ci-dessous ; le sprite statique de jeu est une adaptation distincte, sans certification canonique ni animation.'));
        this.renderOriginalReferenceV105(section, record, true);
        appendDefinitionRows(this.document, data, { sourceFile: reference.sourceFile,
          sourceSha256: reference.sourceSha256, lineage: reference.lineage, visualNotes: reference.visualNotes });
      }
    } else {
      const row = createElement(this.document, 'div', 'catalog-v62__data-row');
      row.append(
        createElement(this.document, 'dt', '', 'Média'),
        createElement(this.document, 'dd', 'catalog-v62__unknown', 'AUCUN MÉDIA VISUEL DOCUMENTÉ')
      );
      data.append(row);
    }
    section.append(data);
    this.detail.append(section);
  }

  renderBiologySection(record) {
    if (record.catalog !== 'enemies') return;
    if (['human', 'synthetic', 'automaton', 'engineer', 'mala-kak'].includes(record.taxonomy.family)) return;
    const relations = getBiologicalRelationsV62(record.id);
    const section = this.renderSection('RELATIONS BIOLOGIQUES', 'biology');
    if (!relations.length) {
      section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', 'Aucune relation biologique sourcée dans le registre actuel.'));
    } else {
      const list = createElement(this.document, 'ul', 'catalog-v62__relations');
      for (const relation of relations) {
        const item = createElement(this.document, 'li');
        const button = createElement(this.document, 'button', 'catalog-v62__relation');
        button.type = 'button';
        button.dataset.catalogRelationEntry = relation.relatedEntry.id;
        const relationLabel = BIOLOGY_RELATION_LABELS[relation.type] || relation.type;
        const relatedName = this.developerModeV110 ? relation.relatedEntry.name : playerCatalogNameV110(relation.relatedEntry.name);
        const direction = relation.direction === 'incoming' ? `${relatedName} ${relationLabel}` : `${relationLabel} ${relatedName}`;
        button.append(
          createElement(this.document, 'span', '', direction),
          createElement(this.document, 'small', '', this.developerModeV110 ? relation.status : 'Cycle documenté')
        );
        item.append(button);
        list.append(item);
      }
      section.append(list);
    }
    this.detail.append(section);
  }

  renderGameplayScaleV72(record) {
    const section = this.renderSection('ÉCHELLE COMMUNE DU JEU', 'gameplay-scale');
    const stage = createElement(this.document, 'div', 'catalog-v72__comparison');
    stage.setAttribute('role', 'group');
    const references = [getCatalogEntryV62('enemy-002-facehugger'),
      { id: 'marine-reference', name: 'Marine', visual: getCatalogMarineReferenceV72() },
      getCatalogEntryV62('enemy-008-queen')];
    if (!references.some((entry) => entry.id === record.id)) references.push(record);
    stage.setAttribute('aria-label', `Même échelle de jeu : ${references.map((entry) => this.developerModeV110 ? entry.name : playerCatalogNameV110(entry.name)).join(', ')}`);
    const layout = getCatalogComparisonLayoutV72(references.map((entry) => entry.visual), references.map((entry) => entry.id));
    const legend = createElement(this.document, 'ol', 'catalog-v72__comparison-legend');
    stage.style.setProperty('--catalog-world-unit', layout.cssWorldUnit);
    stage.style.setProperty('--catalog-above-ground', String(layout.aboveGround));
    stage.style.setProperty('--catalog-below-ground', String(layout.belowGround));
    stage.dataset.comparisonCount = String(references.length);
    for (const [index, entry] of references.entries()) {
      const item = createElement(this.document, 'div', 'catalog-v72__comparison-item');
      item.dataset.comparisonEntry = entry.id;
      const plane = createElement(this.document, 'div', 'catalog-v72__comparison-plane');
      const size = layout.sizes[index];
      item.style.width = `calc(${layout.slots[index]} * var(--catalog-world-unit))`;
      const label = this.developerModeV110 ? entry.name : playerCatalogNameV110(entry.name);
      const preview = this.animator.mount(plane, entry.visual, label, { worldScale: 0.35, animate: false, staticProfileId: entry.id });
      if (!preview) this.renderMissingMedia(plane, entry);
      if (preview && size) {
        // CSS container units resize the whole line together, including pivots.
        preview.style.width = `calc(${size.worldVisibleWidth} * var(--catalog-world-unit))`;
        preview.style.height = `calc(${size.worldVisibleHeight} * var(--catalog-world-unit))`;
        preview.style.marginBottom = 'calc(0 * var(--catalog-world-unit))';
        preview.style.flex = '0 0 auto';
        // Comparison shows the measured visible idle frame. Only transparent
        // margins are hidden; every source pixel keeps the same uniform scale.
        const image = preview.querySelector?.('img');
        if (image && size.alphaBounds) {
          const [left, top, right, bottom] = size.alphaBounds;
          const grid = entry.visual.grid, frame = entry.visual.idleClip.clip.frames[0];
          const sheetWidth = grid.columns * size.cellWidth, sheetHeight = grid.rows * size.cellHeight;
          image.style.width = `${sheetWidth / (right - left) * 100}%`;
          image.style.height = `${sheetHeight / (bottom - top) * 100}%`;
          image.style.objectFit = 'fill';
          image.style.transform = `translate(${-(frame % grid.columns * size.cellWidth + left) / sheetWidth * 100}%, ${-(Math.floor(frame / grid.columns) * size.cellHeight + top) / sheetHeight * 100}%)`;
        }
        preview.dataset.worldScale = 'responsive-common';
        preview.dataset.groundContactV110 = 'measured-idle-alpha';
        preview.dataset.visibleHeightV110 = String(size.worldVisibleHeight);
      }
      const marker = createElement(this.document, 'span', '', index + 1);
      marker.setAttribute('aria-label', `${index + 1} : ${label}`);
      item.append(plane, marker);
      stage.append(item);
      legend.append(createElement(this.document, 'li', '', label));
    }
    section.append(stage, legend, createElement(this.document, 'p', 'catalog-v62__fact-note',
      'Même sol et échelle relative commune. Proportions estimées pour la simulation, pas des mesures canoniques.'));
    this.detail.append(section);
  }

  renderSizeSection(record) {
    const comparison = getHumanSizeComparisonV62(record.id, this.dimensions ? { dimensions: this.dimensions } : {});
    const section = this.renderSection('COMPARAISON HUMAINE', 'dimensions');
    if (record.physicalSize && this.developerModeV110) {
      const size = record.physicalSize;
      const measurement = size.measurementType === 'axial-length' ? 'longueur axiale, pas hauteur' : 'hauteur selon posture';
      section.append(createElement(this.document, 'p', 'catalog-v62__fact-note',
        `Repère candidat du 28/09/2026 : ${size.targetMeters === null ? 'à mesurer' : `${size.targetMeters} m`} (${measurement}). Estimation non certifiée canonique, non appliquée automatiquement aux sprites ou aux collisions.`));
      for (const note of size.notes) section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', note));
    }
    if (!comparison) {
      if (!this.developerModeV110) return; // RM-5 (2026-12-05): no production note on the player's screen.
      section.append(createElement(this.document, 'p', 'catalog-v62__fact-note', 'Aucune dimension physique vérifiée et sourcée : comparateur masqué.'));
      this.detail.append(section);
      return;
    }
    const comparisonBox = createElement(this.document, 'div', 'catalog-v62__size-comparison');
    const human = createElement(this.document, 'div', 'catalog-v62__size-figure catalog-v62__size-figure--human');
    const subject = createElement(this.document, 'div', 'catalog-v62__size-figure catalog-v62__size-figure--subject');
    human.style.setProperty('--size-ratio', String(1 / Math.max(1, comparison.ratioToHuman)));
    subject.style.setProperty('--size-ratio', String(Math.min(1, comparison.ratioToHuman)));
    human.append(createElement(this.document, 'span', '', `${comparison.humanHeightMeters} m`));
    subject.append(createElement(this.document, 'span', '', `${comparison.heightMeters} m`));
    comparisonBox.append(human, subject);
    section.append(comparisonBox, createElement(this.document, 'p', 'catalog-v62__fact-note', `Source vérifiée : ${comparison.source}`));
    this.detail.append(section);
  }

  handleClick(event) {
    const legacy = event.target?.closest?.('[data-catalog-legacy-v105]');
    if (legacy && this.root.contains(legacy)) {
      this.state.includeLegacyVariants = !this.state.includeLegacyVariants;
      this.render({ selectBest: true });
      this.tree.querySelector('[data-catalog-legacy-v105]')?.focus?.();
      return;
    }
    const more = event.target?.closest?.('[data-catalog-show-more]');
    if (more && this.root.contains(more)) {
      const previousCount = this.list.querySelectorAll('[data-catalog-entry]').length;
      this.resultLimitV72 += 48;
      this.render();
      // The final page removes the focused button; continue at the first new
      // card so keyboard users do not lose their place in the catalogue.
      const nextFocus = this.list.querySelector('[data-catalog-show-more]')
        || this.list.querySelectorAll('[data-catalog-entry]')[previousCount]
        || this.list.querySelector('[data-catalog-entry]');
      nextFocus?.focus?.();
      return;
    }
    const relation = event.target?.closest?.('[data-catalog-relation-entry]');
    if (relation && this.root.contains(relation)) {
      this.selectEntry(relation.dataset.catalogRelationEntry, { focus: true });
      return;
    }
    const entryButton = event.target?.closest?.('[data-catalog-entry]');
    if (entryButton && this.root.contains(entryButton)) {
      this.selectEntry(entryButton.dataset.catalogEntry);
      if (globalThis.matchMedia?.('(max-width: 920px)')?.matches) {
        this.detail.scrollIntoView?.({ block: 'start', behavior: this.animator.isReducedMotion() ? 'auto' : 'smooth' });
      }
      return;
    }
    const nodeButton = event.target?.closest?.('[data-catalog-node]');
    if (nodeButton && this.root.contains(nodeButton)) {
      this.selectNode(nodeButton.dataset.catalogNode);
      return;
    }
    const actionButton = event.target?.closest?.('[data-catalog-action]');
    if (actionButton && this.root.contains(actionButton)) {
      const record = getCatalogEntryV62(actionButton.dataset.catalogEntryId);
      if (record && !record.documentaryReferenceV105 && this.onAction) this.onAction({
        id: actionButton.dataset.catalogAction,
        record,
        button: actionButton,
        event
      });
    }
  }

  destroy() {
    this.animator.clear();
    this.search?.removeEventListener?.('input', this.boundInput);
    this.root.removeEventListener('click', this.boundClick);
    this.root.classList.remove('catalog-v62');
  }
}

export function createCatalogWorkbenchV62(options) {
  return new CatalogWorkbenchV62(options);
}
