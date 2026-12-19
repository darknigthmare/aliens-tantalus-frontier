import { compareEnsemblesPass20 } from './player-ensembles-pass20.js';
import { getEnsembleByArchivePass15 } from './player-ensembles-pass15.js';
import { getEnsembleByArchivePass14 } from './player-ensembles-pass14.js';
import { getFieldEnsemblePass13, STEWARD_PRESET_PASS13 } from './player-ensembles-pass13.js';
import { getEnsembleByArchivePass11 } from './player-ensembles-pass11.js';
import { PLAYER_COSTUME_OUTFITS_V186 } from './player-costume-parts-v186.js';
import { getDocumentedCostumeGarmentV187, getPlayerCostumeTorsoV187, getPlayerCostumeArmsV187 } from './player-costume-parts-v187.js';
import { PLAYER_COSTUME_OUTFITS_V185 } from './player-costume-parts-v185.js';
import { PLAYER_COSTUME_OUTFITS_V184 } from './player-costume-parts-v184.js';
import { PLAYER_COSTUME_OUTFITS_V183 } from './player-costume-parts-v183.js';
import { PLAYER_COSTUME_OUTFITS_V182 } from './player-costume-parts-v182.js';
import { PLAYER_COSTUME_OUTFITS_V181 } from './player-costume-parts-v181.js';
import { PLAYER_COSTUME_OUTFITS_V180 } from './player-costume-parts-v180.js';
import { FRANCHISE_COSTUMES_V119, canEquipCostumeV119 } from './franchise-costumes-v119.js';
import { getPlayerCostumeSkinV119 } from './player-costume-skins-v119.js';
import { createPlayerAppearancePreviewV126, PLAYER_APPEARANCE_PREVIEW_MODES_V128, PLAYER_ARCHIVE_MOTIONS_PASS15 } from './player-appearance-preview-v126.js';
import { getPlayerAppearancePresetV129 } from './player-appearance-v126.js';
import { PLAYER_COSTUME_OUTFITS_V165, getCostumeOutfitV165 } from './player-costume-outfits-v165.js';
import { getPlayerCostumePreviewSkinV165 } from './player-costume-atlases-v165.js';

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[character]));
const searchable = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
const unique = values => [...new Set(values.filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'fr'));
const filterFields = Object.freeze({ work:'sourceWork', character:'sourceCharacter', faction:'sourceFaction', era:'era', type:'type' });
const filterLabels = Object.freeze({ work:'Œuvre', character:'Personnage', faction:'Faction', era:'Époque', type:'Type', availability:'Disponibilité' });
const typeLabels = Object.freeze({ 'crew-coveralls':'Combinaison utilitaire', 'environment-suit':'Protection environnementale',
  'crew-jacket':'Veste de bord', 'combat-armor':'Armure de combat', 'combat-uniform':'Treillis',
  'synthetic-uniform':'Uniforme de synthétique', 'prison-uniform':'Tenue de détention',
  'civilian-uniform':'Tenue civile', 'crew-uniform':'Tenue de bord', 'security-uniform':'Sécurité',
  'civilian-jacket':'Veste civile', 'flight-suit':'Combinaison de vol' });
// These film outfits have reviewed modular parts in the armory. Their archive
// entries remain separate from the dedicated-atlas costume equip contract.
const appearancePresetByCostumeV129 = Object.freeze({
  'franchise-hicks-combat': 'uscm-hicks-v129',
  'franchise-hudson-combat': 'uscm-hudson-v129',
  ...Object.fromEntries([...PLAYER_COSTUME_OUTFITS_V165, ...PLAYER_COSTUME_OUTFITS_V180, ...PLAYER_COSTUME_OUTFITS_V181, ...PLAYER_COSTUME_OUTFITS_V182, ...PLAYER_COSTUME_OUTFITS_V183, ...PLAYER_COSTUME_OUTFITS_V184, ...PLAYER_COSTUME_OUTFITS_V185, ...PLAYER_COSTUME_OUTFITS_V186].map(outfit => [outfit.costumeId, outfit.id]))
});

// These records describe the scope of the historical evidence. They never
// supply player items and cannot make an archive costume equipable.
const dossiers = {
  watch: {
    alias: 'Madame Tussauds ACOV-016 matelassé capuche',
    fact: 'La figure de Walter chez Madame Tussauds documente le haut à capuche. Relevé de terrain suit la veste de pluie, les sangles, les cuisses matelassées et les bottes à deux boucles du modèle de terrain V011 du jeu. La casquette à rabats reprend la toile claire de ce même modèle.',
    missing: 'La tenue de terrain est distincte du quart de bord. Il manque le profil des bottines de bord et le dos de la capuche dans le film.'
  },
  liaison: {
    alias: 'AVP Galaxy Intendance de bord Janty Yates bleu gris combinaison',
    fact: 'La costumière Janty Yates distingue une combinaison en une pièce, une veste avec pantalon et une variante vert foncé. Le bleu gris de la combinaison vient du Tantalus. Elle décrit aussi le pantalon court et les tongs de David. La bible de Covenant distingue son déguisement en Walter.',
    missing: 'Il manque des vues du même plan de 2012 reliant le col, les poignets, la taille et les chaussures à une seule variante.',
    links: [['Entretien avec Janty Yates · Clothes on Film', 'https://clothesonfilm.net/2013/01/13/prometheus-exclusive-interview-with-costume-designer-janty-yates/'],
      ['Fiche du studio', 'https://www.20thcenturystudios.com/movies/prometheus'],
      ['Chronologie de David · AVP Galaxy', 'https://www.avpgalaxy.net/characters/david/']]
  },
  specialist: {
    alias: 'Specialist Elite Lancer ivoire',
    fact: 'Les notes du jeu distinguent les apparences Specialist et Specialist Elite. Secours en altitude reprend les volumes de la sculpture du Lancer V187. Le rouge et l’ivoire sont des choix du Tantalus.',
    missing: 'Il manque des vues en jeu de Specialist, avec la classe sélectionnée, les épaules, les gants et les jambes visibles.'
  },
  technician: {
    alias: 'Tecker marine olive',
    fact: 'Le studio nomme Tecker l’une des cinq classes de marines de Dark Descent. Maintenance des relais reprend le gilet, les poches et les bottes du marine générique V186. Les bandes ocre et les détails de maintenance sont des choix du Tantalus.',
    missing: 'Il manque des vues de la même tenue de Tecker de face, de profil et de dos pour distinguer les protections, le paquetage et les bottes.',
    links: [['Annonce du 26 octobre 2023 · Steam', 'https://store.steampowered.com/news/app/1150440/view/5229301621575528860']]
  }
};
const archivePoses = [
  ...PLAYER_APPEARANCE_PREVIEW_MODES_V128.filter(mode =>
    ['idle', 'walk', 'crouch', 'medical', 'interact', 'climb-up', 'climb-down', 'revive'].includes(mode.id)),
  ...PLAYER_ARCHIVE_MOTIONS_PASS15,
  ...PLAYER_APPEARANCE_PREVIEW_MODES_V128.filter(mode => ['downed', 'death'].includes(mode.id))
];
const availability = { ready: 'Tenue équipable', missing: 'Tenue à compléter', ensemble: 'Ensemble du Tantalus' };

function dossierDetails(ensemble) {
  const { fact, missing, links = [] } = dossiers[ensemble.key];
  return `<details class="costume-dossier-pass12"><summary>État des références</summary>
    <p>${escapeHtml(fact)}</p><p>${escapeHtml(missing)}</p>
    ${links.map(([label, href]) => `<p class="costume-archive-reference-v119"><a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a></p>`).join('')}
  </details>`;
}

function preparedPieces(ensemble, slots) {
  const variant = getEnsembleByArchivePass14(ensemble.archiveId);
  const clothes = ['torso', 'arms', 'legs'];
  if (variant && clothes.every(slot => slots?.[slot] === variant.slots[slot])) {
    const packed = getEnsembleByArchivePass14(ensemble.archiveId, true);
    const exactPack = slots.back === packed.slots.back;
    const covered = getEnsembleByArchivePass15(ensemble.archiveId, exactPack);
    if (covered && slots.helmet === covered.slots.helmet)
      return covered.name + (slots.mask || (!exactPack && slots.back) ? ' · accessoires' : '');
    const selected = exactPack ? packed : variant;
    return selected.name + (slots.helmet || slots.mask || (!exactPack && slots.back) ? ' · accessoires' : '');
  }
  if (ensemble.archiveId === STEWARD_PRESET_PASS13.archiveId &&
      ['torso', 'arms', 'legs'].every(slot => slots?.[slot] === STEWARD_PRESET_PASS13.slots[slot])) {
    return STEWARD_PRESET_PASS13.name;
  }
  const names = { torso: 'haut', arms: 'manches', legs: 'pantalon et chaussures' };
  const matches = Object.keys(names).filter(slot => slots?.[slot] === ensemble.slots[slot]);
  if (matches.length < 3) return matches.map(slot => names[slot]).join(' · ') || 'aucune pièce';
  const field = getFieldEnsemblePass13(ensemble.archiveId);
  if (field && slots.back === field.slots.back) return 'ensemble avec ' + field.pack.toLocaleLowerCase('fr');
  return ['helmet', 'mask', 'back'].some(slot => slots[slot]) ? 'ensemble avec accessoires' : 'ensemble complet';
}

function ensemblePanel(ensemble, player, coop, locked, reducedMotion) {
  const alternate = getEnsembleByArchivePass14(ensemble.archiveId);
  const covered = getEnsembleByArchivePass15(ensemble.archiveId);
  const field = getFieldEnsemblePass13(ensemble.archiveId);
  const name = escapeHtml(ensemble.name);
  return `<aside class="costume-ensemble-pass12" aria-label="Ensemble du Tantalus · ${name}">
    <dl><dt class="eyebrow">ENSEMBLE DU TANTALUS</dt><dd><strong data-ensemble-name-pass14 aria-live="polite">${name}</strong></dd></dl>
    <div class="costume-archive-missing-v119" data-ensemble-pass11="${ensemble.id}"><span>Aperçu de l’ensemble disponible à l’Armurerie.</span></div>
    <div class="costume-ensemble-controls-pass12">
      <div class="costume-archives-filters-v119">
        <label>Geste<select data-ensemble-pose-pass12>${archivePoses.map(({ id, label }) => `<option value="${id}">${escapeHtml(label)}</option>`).join('')}</select></label>
        <label>Orientation<select data-ensemble-facing-pass12><option value="1">Droite</option><option value="-1">Gauche</option></select></label>
      </div>
      <label class="ensemble-pack-pass13"><input type="checkbox" data-ensemble-alternate-pass14> Essayer ${escapeHtml(alternate.name)}</label>
      <label class="ensemble-pack-pass13"><input type="checkbox" data-ensemble-head-pass15> ${escapeHtml(covered.headLabel)} · ${escapeHtml(alternate.name)}</label>
      <p data-ensemble-caption-pass14>${escapeHtml(alternate.description)}</p>
      <label class="ensemble-pack-pass13"><input type="checkbox" data-ensemble-field-pass13> Ajouter le paquetage · ${escapeHtml(field.pack)}</label>
      ${ensemble.archiveId === STEWARD_PRESET_PASS13.archiveId ? `<label class="ensemble-pack-pass13"><input type="checkbox" data-ensemble-steward-pass13> Essayer Intendance de bord</label>
        <p>Cette étude réunit plusieurs détails décrits par la costumière. Elle remplace la tenue de liaison et son paquetage.</p>` : ''}
      <div class="ensemble-motion-pass13">
        <label>Instant du geste <output>0,40 s</output>
          <input type="range" min="0" max="3" step="0.05" value="0.4" data-ensemble-time-pass13>
        </label>
        <button type="button" class="button compact ghost" data-ensemble-play-pass13 aria-pressed="false"${reducedMotion?' disabled':''}>${reducedMotion?'POSE FIXE':'ANIMER'}</button>
      </div>
      <button type="button" class="button compact ghost" data-compare-pass20 aria-haspopup="dialog">COMPARER LES TENUES</button>
      <p>${escapeHtml(ensemble.key === 'liaison' ? 'Liaison de bord est une création du Tantalus. Intendance de bord reprend le col officier, la coupe courte et le vert foncé documentés.' : ensemble.scope)}</p>
      <dl aria-label="Pièces préparées à l’Armurerie">
        <div><dt>Préparé J1</dt><dd data-prepared-pass12="player">${preparedPieces(ensemble, player)}</dd></div>
        <div><dt>Préparé J2</dt><dd data-prepared-pass12="coop">${preparedPieces(ensemble, coop)}</dd></div>
      </dl>
      <div class="button-row">
        <button type="button" class="button compact" data-costume-appearance-v129="${ensemble.id}" aria-label="Préparer ${name} à l’Armurerie pour J1"${locked?' disabled':''}>${locked?'OPÉRATION ACTIVE':'PRÉPARER J1'}</button>
        <button type="button" class="button compact ghost" data-ensemble-coop-pass12="${ensemble.id}" aria-label="Préparer ${name} à l’Armurerie pour J2"${locked?' disabled':''}>${locked?'OPÉRATION ACTIVE':'PRÉPARER J2'}</button>
      </div>
    </div>
  </aside>`;
}

/** Read-only model. Filters belong to the UI, never to the profile/save schema. */
export function buildCostumeArchivesModelV119({ save={}, COSTUMES=[], filters={}, operationLocked }={}) {
  const locked=operationLocked === undefined ? Boolean(save.strategy?.currentOperation) : Boolean(operationLocked);
  const catalog=FRANCHISE_COSTUMES_V119;
  const facets=Object.fromEntries(Object.entries(filterFields).map(([key,field])=>[key,unique(catalog.map(entry=>entry[field]))]));
  const query=searchable(filters.query);
  const entries = catalog.filter(entry => {
    const ensemble = getEnsembleByArchivePass11(entry.id);
    if (filters.availability === 'ensemble' && !ensemble) return false;
    if (['ready','missing'].includes(filters.availability) &&
        (filters.availability === 'ready') !== canEquipCostumeV119(entry.id, COSTUMES)) return false;
    return Object.entries(filterFields).every(([key,field]) => !filters[key] || filters[key] === 'all' || entry[field] === filters[key])
      && searchable([entry.name, entry.sourceWork, entry.sourceCharacter, entry.sourceFaction, entry.era, entry.type,
        ensemble?.name, getFieldEnsemblePass13(entry.id)?.pack, getEnsembleByArchivePass14(entry.id)?.name, getEnsembleByArchivePass15(entry.id)?.headLabel, dossiers[ensemble?.key]?.alias].join(' ')).includes(query);
  });
  return { entries,facets,locked,reducedMotion:Boolean(save.settings?.reducedMotion),selectedId:save.player?.costumeId || null,
    appearanceSlots:save.player?.appearanceV126?.slots || null,
    coopAppearanceSlots:save.player?.coopAppearanceV126?.slots || null,
    legacyCount:COSTUMES.filter(entry=>entry.collection!=='franchise').length,
    franchiseCount:catalog.length,readyCount:catalog.filter(entry=>canEquipCostumeV119(entry.id,COSTUMES)).length,
    modularReadyCount:catalog.filter(entry=>entry.outfitId&&canEquipCostumeV119(entry.id,COSTUMES)).length };
}

// Display only the documented upper garment, never a stand-in lower outfit.
// Nested SVG viewports clip each measured cell even on a wide archive card.
// The template keeps the source out of the network queue while off screen.
function garmentDetail(garment) {
  const torso = getPlayerCostumeTorsoV187(garment.items.torso);
  const arms = getPlayerCostumeArmsV187(garment.items.arms);
  if (!torso || arms?.asset !== torso.asset) return '';
  const { asset } = torso;
  const cells = [arms.parts.near.upper.source, torso.part.source, arms.parts.near.fore.source];
  const width = cells.reduce((sum, cell) => sum + cell.width + 16, 16);
  const height = Math.max(...cells.map(cell => cell.height)) + 32;
  let offset = 16;
  const pieces = cells.map(({ x, y, width: w, height: h }) => {
    const left = offset;
    offset += w + 16;
    return `<svg x="${left}" y="${(height-h)/2}" width="${w}" height="${h}" overflow="hidden"><image href="${escapeHtml(asset.path)}" x="${-x}" y="${-y}" width="${asset.sourceWidth}" height="${asset.sourceHeight}" /></svg>`;
  });
  return `<template data-costume-detail><svg class="costume-archive-preview-v119" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(garment.name)}">${pieces.join('')}</svg></template>`;
}

/** An exact dedicated skin or the outfit's explicitly labelled reference
 * preview can illustrate its card. A preview is never a live costume sample;
 * no enemy, mannequin or another costume is substituted. */
export function renderCostumeArchiveCardV119(entry,{ selectedId=null,appearanceSlots=null,coopAppearanceSlots=null,locked=false,reducedMotion=false,COSTUMES=[],getSkin=getPlayerCostumeSkinV119 }={}) {
  const ready=canEquipCostumeV119(entry.id,COSTUMES);
  const outfit=getCostumeOutfitV165(entry.id);
  const garment=getDocumentedCostumeGarmentV187(entry.id);
  const ensemble=getEnsembleByArchivePass11(entry.id);
  const selected=selectedId===entry.id && (!outfit || (appearanceSlots
    && Object.entries(outfit.slots).every(([slot,id])=>appearanceSlots[slot]===id)));
  const appearancePreset=getPlayerAppearancePresetV129(appearancePresetByCostumeV129[entry.id]);
  const skin=outfit ? getPlayerCostumePreviewSkinV165(entry.id) : ready ? getSkin(entry.id) : null,
    atlas=skin?.costumeId===entry.id ? skin.atlases?.find(asset=>asset.kind==='locomotion') : null;
  const frame=atlas?.frames?.[0],source=frame?.source;
  const validPreview=atlas && source && /^\/assets\//.test(atlas.path) && [atlas.sourceWidth,atlas.sourceHeight,source.x,source.y,source.width,source.height].every(Number.isFinite)
    && atlas.sourceWidth>0 && atlas.sourceHeight>0 && source.x>=0 && source.y>=0 && source.width>0 && source.height>0
    && source.x+source.width<=atlas.sourceWidth && source.y+source.height<=atlas.sourceHeight;
  const preview=validPreview ? `<svg class="costume-archive-preview-v119" viewBox="${source.x} ${source.y} ${source.width} ${source.height}" role="img" aria-label="${escapeHtml(entry.name)} · ${outfit?'illustration de référence de la tenue':'aperçu dédié adapté'}" preserveAspectRatio="xMidYMax meet"><image href="${escapeHtml(atlas.path)}" width="${atlas.sourceWidth}" height="${atlas.sourceHeight}" /></svg>${outfit?'<p class="costume-archive-reference-v119">Illustration de la tenue ; l’arme portée vient de votre dotation.</p>':''}`
    : garment ? `<div class="costume-archive-missing-v119" data-costume-detail>${garmentDetail(garment)}<strong>HAUT DISPONIBLE À L’ARMURERIE</strong><span>Torse et manches séparés. Complétez la tenue à votre guise.</span></div>`
    : appearancePreset ? `<div class="costume-archive-missing-v119"${outfit && ready ? ` data-costume-pose="${escapeHtml(outfit.costumeId)}"` : ''}><strong>PIÈCES DISPONIBLES À L’ARMURERIE</strong><span>Tenue complète à préparer, puis à personnaliser pièce par pièce.</span></div>`
      : ensemble ? '' : `<div class="costume-archive-missing-v119"><strong>${ready?'APERÇU DÉDIÉ INDISPONIBLE':'VISUEL DÉDIÉ ABSENT'}</strong><span>${ready?'Aucune image de substitution affichée.':'Référence conservée · tenue non équipable.'}</span></div>`;
  const layers=entry.layers || {},url=typeof entry.source?.url==='string' && /^https:\/\//.test(entry.source.url) ? entry.source.url : null;
  const parts=[['Sous-couche',layers.underLayer],['Armure / enveloppe',layers.armorLayer],['Casque',layers.helmet],
    ['Accessoires',Array.isArray(layers.accessories)?layers.accessories.join(' · '):null]].filter(([,value])=>value);
  return `<article class="costume-archive-card-v119 ${selected?'selected':''}" data-archive-costume="${escapeHtml(entry.id)}">
    <header><span class="eyebrow">${escapeHtml(entry.sourceWork)}</span><h3>${escapeHtml(entry.name)}</h3><p>${escapeHtml(entry.sourceCharacter)} · ${escapeHtml(entry.sourceFaction)} · ${escapeHtml(entry.era)}</p></header>
    ${preview}${outfit?.variantLabel?`<p class="costume-archive-variant-v186">${escapeHtml(outfit.variantLabel)}</p>`:''}<p class="costume-archive-status-v119">${outfit?'TENUE MODULAIRE ADAPTÉE · ÉQUIPABLE':ready?'ATLAS JOUEUR DÉDIÉ ADAPTÉ · ÉQUIPABLE':garment?'HAUT ADAPTÉ DISPONIBLE · UNIFORME COMPLET INDISPONIBLE':appearancePreset?'TENUE EN PIÈCES SÉPARÉES · ARMURERIE':'VISUEL ABSENT · NON ÉQUIPABLE'}</p>
    <dl>${parts.map(([label,value])=>`<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>
    <p>${escapeHtml(typeLabels[entry.type] || entry.type)} · Cosmétique uniquement, aucun bonus de combat déduit.</p>
    <p class="costume-archive-reference-v119">${entry.referenceStatus==='documented-primary-reference'?'Référence documentaire disponible':'Référence visuelle à documenter'}${url?` · <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">CONSULTER LA SOURCE</a>`:''}</p>
    ${ensemble ? dossierDetails(ensemble) : ''}
    <footer>${ready?`<button type="button" class="button compact" data-costume-id="${escapeHtml(entry.id)}" ${selected||locked?'disabled':''}${locked?' title="Opération active : manifeste verrouillé"':''}>${selected?'PORTÉE':locked?'OPÉRATION ACTIVE':'APPLIQUER LA TENUE'}</button>`:appearancePreset?`<button type="button" class="button compact" data-costume-appearance-v129="${escapeHtml(appearancePreset.id)}" aria-label="Préparer ${escapeHtml(appearancePreset.name)} à l’Armurerie">PRÉPARER À L’ARMURERIE</button>`:garment?'<button type="button" class="button compact" disabled>UNIFORME INCOMPLET</button>':'<button type="button" class="button compact" disabled title="Aucun atlas joueur dédié disponible">NON ÉQUIPABLE · VISUEL ABSENT</button>'}${outfit?`<button type="button" class="button compact ghost" data-costume-appearance-v129="${escapeHtml(appearancePreset.id)}" aria-label="Personnaliser ${escapeHtml(appearancePreset.name)} à l’Armurerie">PERSONNALISER LES PIÈCES</button>`:''}</footer>
    ${ensemble ? ensemblePanel(ensemble, appearanceSlots, coopAppearanceSlots, locked, reducedMotion) : ''}
  </article>`;
}

function selectedEnsemblePass13(base, panel) {
  if (!panel) return base;
  if (base.archiveId === STEWARD_PRESET_PASS13.archiveId && panel.querySelector?.('[data-ensemble-steward-pass13]')?.checked)
    return STEWARD_PRESET_PASS13;
  const packed = Boolean(panel.querySelector?.('[data-ensemble-field-pass13]')?.checked);
  if (panel.querySelector?.('[data-ensemble-head-pass15]')?.checked)
    return getEnsembleByArchivePass15(base.archiveId, packed);
  if (panel.querySelector?.('[data-ensemble-alternate-pass14]')?.checked)
    return getEnsembleByArchivePass14(base.archiveId, packed);
  return packed ? getFieldEnsemblePass13(base.archiveId) : base;
}

// A still releases its source images after drawing. Only an explicit play
// request can keep a renderer alive, and only while its card is visible.
export function observeCostumeCardsV119(root) {
  if (typeof globalThis.IntersectionObserver !== 'function') return () => {};
  const pending = new Map();
  let active = null, disposed = false;
  const pause = () => {
    if (!active) return;
    active.button.setAttribute('aria-pressed', 'false');
    active.button.textContent = 'ANIMER';
    if (active.canvas) observer.unobserve(active.canvas);
    // A play request may be superseded before its images finish loading.
    // Return that card to the ordinary still queue in this case.
    if (!active.canvas && !disposed && root.contains(active.target)) {
      observer.unobserve(active.target);
      pending.get(active.target)?.dispose();
      pending.delete(active.target);
      observer.observe(active.target);
    }
    active.preview?.dispose();
    active = null;
  };
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (disposed || !root.contains(target)) continue;
      if (target.tagName === 'CANVAS') {
        if (!isIntersecting && target === active?.canvas) pause();
        continue;
      }
      if (!isIntersecting) {
        if (target === active?.target) pause();
        pending.get(target)?.dispose();
        pending.delete(target);
        continue;
      }
      if (target.dataset.costumeDetail !== undefined) {
        const template = target.querySelector('template[data-costume-detail]');
        observer.unobserve(target);
        if (template) template.replaceWith(template.content);
        continue;
      }
      if (pending.has(target)) continue;
      const archive = target.closest('[data-archive-costume]')?.dataset.archiveCostume;
      const ensembleId = target.dataset.ensemblePass11, id = target.dataset.costumePose;
      const base = ensembleId ? getEnsembleByArchivePass11(archive) : getCostumeOutfitV165(id);
      if (!base || (ensembleId ? base.id !== ensembleId : base.costumeId !== archive)) continue;
      const panel = ensembleId ? target.closest('aside') : null;
      const outfit = selectedEnsemblePass13(base, panel);
      const canvas = root.ownerDocument.createElement('canvas');
      canvas.width = 600;
      canvas.height = 480;
      canvas.className = 'costume-archive-preview-v119';
      canvas.style.objectFit = 'contain';
      canvas.setAttribute('role', 'img');
      const position = panel?.querySelector('[data-ensemble-pose-pass12]')?.value;
      const pose = archivePoses.find(mode => mode.id === position) || archivePoses[0];
      const facing = panel?.querySelector('[data-ensemble-facing-pass12]')?.value === '-1' ? -1 : 1;
      const animate = active?.target === target;
      const time = panel?.querySelector('[data-ensemble-time-pass13]');
      const stillSeconds = animate || !time ? null : Number(time.value);
      if (ensembleId) {
        canvas.dataset.ensemblePass11 = ensembleId;
        canvas.dataset.ensembleDirectionPass12 = String(facing);
        canvas.dataset.ensemblePresetPass13 = outfit.id;
        if (time && !animate) canvas.dataset.ensembleSecondsPass13 = String(stillSeconds);
        canvas.setAttribute('aria-label', [outfit.name, pose.label, facing === 1 ? 'Droite' : 'Gauche'].join(' · '));
      } else {
        canvas.dataset.costumePose = id;
        canvas.setAttribute('aria-label', outfit.name);
      }
      const preview = createPlayerAppearancePreviewV126(canvas, {
        appearance: { schema: 126, slots: outfit.slots }, animation: pose.id, facing, stillSeconds,
        reducedMotion: !time
      });
      pending.set(target, preview);
      preview.ready.then(drawn => {
        if (disposed || pending.get(target) !== preview || !root.contains(target)) return;
        observer.unobserve(target);
        if (!drawn || (animate && active?.target !== target)) return;
        const { effectiveSlots } = preview.getSnapshot();
        if (!Object.entries(outfit.slots).every(([slot, item]) => effectiveSlots?.[slot] === item)) return;
        target.replaceWith(canvas);
        if (animate) {
          Object.assign(active, { canvas, preview });
          observer.observe(canvas);
        }
      }, () => observer.unobserve(target)).finally(() => {
        if (pending.get(target) === preview) pending.delete(target);
        if (active?.preview !== preview) {
          preview.dispose();
          if (active?.target === target) pause();
        }
      });
    }
  });
  for (const target of root.querySelectorAll('.costume-archive-missing-v119:is([data-costume-pose], [data-costume-detail], [data-ensemble-pass11])'))
    observer.observe(target);

  const refresh = (panel, button = null) => {
    const target = panel?.querySelector('[data-ensemble-pass11]');
    if (!target || !root.contains(target)) return;
    if (target === active?.canvas || target === active?.target || button) pause();
    observer.unobserve(target);
    pending.get(target)?.dispose();
    pending.delete(target);
    const placeholder = root.ownerDocument.createElement('div');
    placeholder.className = 'costume-archive-missing-v119';
    placeholder.dataset.ensemblePass11 = target.dataset.ensemblePass11;
    placeholder.textContent = 'Aperçu de l’ensemble disponible à l’Armurerie.';
    if (button) {
      active = { button, target: placeholder };
      button.setAttribute('aria-pressed', 'true');
      button.textContent = 'PAUSE';
    }
    target.replaceWith(placeholder);
    observer.observe(placeholder);
  };
  const changePose = event => {
    if (!event.target.matches('[data-ensemble-pose-pass12], [data-ensemble-facing-pass12], [data-ensemble-field-pass13], [data-ensemble-time-pass13], [data-ensemble-steward-pass13], [data-ensemble-alternate-pass14], [data-ensemble-head-pass15]')) return;
    const panel = event.target.closest('aside');
    const head = panel.querySelector('[data-ensemble-head-pass15]');
    const alternate = panel.querySelector('[data-ensemble-alternate-pass14]');
    if (event.target === head && head.checked) alternate.checked = true;
    if (event.target === alternate && !alternate.checked) head.checked = false;
    if (event.target.checked) {
      const steward = panel.querySelector('[data-ensemble-steward-pass13]');
      if (event.target === steward) {
        for (const toggle of panel.querySelectorAll('[data-ensemble-field-pass13], [data-ensemble-alternate-pass14], [data-ensemble-head-pass15]'))
          toggle.checked = false;
      } else if (steward) steward.checked = false;
    }
    if (event.target.type === 'checkbox') {
      const archive = panel.closest('[data-archive-costume]').dataset.archiveCostume;
      const picked = selectedEnsemblePass13(getEnsembleByArchivePass11(archive), panel);
      panel.querySelector('[data-ensemble-name-pass14]').textContent = picked.name;
      for (const [attribute, owner] of [['data-costume-appearance-v129', 'J1'], ['data-ensemble-coop-pass12', 'J2']])
        panel.querySelector('[' + attribute + ']').setAttribute('aria-label', 'Préparer ' + picked.name + ' à l’Armurerie pour ' + owner);
    }
    const time = panel.querySelector('[data-ensemble-time-pass13]');
    if (event.target.matches('[data-ensemble-pose-pass12]')) {
      time.value = (archivePoses.find(mode => mode.id === event.target.value) || archivePoses[0]).fixedTime;
    }
    panel.querySelector('output').textContent = Number(time.value).toFixed(2).replace('.', ',') + ' s';
    refresh(panel);
  };
  let closeComparison;
  const play = event => {
    const compare = event.target.closest('[data-compare-pass20]');
    if (compare && root.contains(compare)) {
      const panel = compare.closest('aside');
      const base = getEnsembleByArchivePass11(compare.closest('[data-archive-costume]')?.dataset.archiveCostume);
      if (!base || !panel) return;
      closeComparison?.();
      pause();
      const pose = panel.querySelector('[data-ensemble-pose-pass12]');
      const facing = panel.querySelector('[data-ensemble-facing-pass12]');
      const time = panel.querySelector('[data-ensemble-time-pass13]');
      closeComparison = compareEnsemblesPass20({
        root, current: selectedEnsemblePass13(base, panel), poses: archivePoses,
        reducedMotion: panel.querySelector('[data-ensemble-play-pass13]').disabled,
        poseId: pose.value, facing: facing.value, seconds: time.value, missing: dossiers[base.key].missing,
        onPick(choice, mode, direction, instant) {
          if (disposed || !root.contains(panel)) return;
          pose.value = mode;
          facing.value = direction;
          time.value = instant;
          const steward = panel.querySelector('[data-ensemble-steward-pass13]');
          if (steward) steward.checked = Boolean(choice.steward);
          panel.querySelector('[data-ensemble-head-pass15]').checked = Boolean(choice.head);
          panel.querySelector('[data-ensemble-alternate-pass14]').checked = Boolean(choice.alternate);
          const field = panel.querySelector('[data-ensemble-field-pass13]');
          field.checked = Boolean(choice.field);
          changePose({ target: field });
          // On narrow cards the preview can be well above the trigger. Bring
          // the still back into view before waiting on IntersectionObserver.
          panel.querySelector('[data-ensemble-pass11]')?.scrollIntoView({ block: 'center' });
        }
      });
      return;
    }
    const button = event.target.closest('[data-ensemble-play-pass13]');
    if (!button || button.disabled || !root.contains(button)) return;
    if (active?.button === button && active.canvas) { pause(); return; }
    refresh(button.closest('aside'), active?.button === button ? null : button);
  };
  root.addEventListener?.('change', changePose);
  root.addEventListener?.('click', play);
  return () => {
    disposed = true;
    closeComparison?.();
    pause();
    root.removeEventListener?.('change', changePose);
    root.removeEventListener?.('click', play);
    observer.disconnect();
    for (const preview of pending.values()) preview.dispose();
    pending.clear();
  };
}

export class CostumeArchivesUiV119 {
  constructor({root,save={},COSTUMES=[],operationLocked,getSkin=getPlayerCostumeSkinV119,onOpenAppearance=null}) {
    if (!root?.querySelector) throw new Error('Costume archives require a dedicated root');
    Object.assign(this,{root,COSTUMES,getSkin,onOpenAppearance,filters:{query:'',work:'all',character:'all',faction:'all',era:'all',type:'all',availability:'all'}});
    root.innerHTML=`<header class="section-intro compact-intro"><div><p class="eyebrow">DOSSIERS DOCUMENTAIRES // TENUES DISTINCTES</p><h2>Archives de tenues</h2></div></header><p class="costume-archives-note-v119">Appliquez ici les tenues disponibles. Les tenues modulaires se personnalisent aussi à l’Armurerie, avec un aperçu animé et six emplacements séparés.</p>
      <div class="costume-archives-filters-v119" role="group" aria-label="Filtres des archives de tenues"><label>Recherche<input type="search" maxlength="100" data-costume-filter="query" placeholder="Ripley, Nostromo, Seegson…"></label>${Object.entries(filterLabels).map(([key,label])=>`<label>${label}<select data-costume-filter="${key}" aria-label="${label}"></select></label>`).join('')}<button type="button" class="button" data-costume-reset>RÉINITIALISER LES FILTRES</button></div>
      <p data-costume-archive-count role="status" aria-live="polite"></p><div class="costume-archives-grid-v119" data-costume-archive-list></div>`;
    this.listeners=[];
    for (const key of Object.keys(this.filters)) {
      const node=root.querySelector(`[data-costume-filter="${key}"]`),type=key==='query'?'input':'change';
      const callback=()=>{this.filters[key]=node.value;this.render();}; node.addEventListener(type,callback);this.listeners.push(()=>node.removeEventListener(type,callback));
    }
    const reset=root.querySelector('[data-costume-reset]'),onReset=()=>{for(const key of Object.keys(this.filters))this.filters[key]=key==='query'?'':'all';this.render();};
    reset.addEventListener('click',onReset);this.listeners.push(()=>reset.removeEventListener('click',onReset));
    const openAppearance=event=>{
      const button=event.target.closest('[data-costume-appearance-v129], [data-ensemble-coop-pass12]');
      if (!button || button.disabled || !root.contains(button)) return;
      const coop = button.dataset.ensembleCoopPass12 !== undefined;
      const presetId = coop ? button.dataset.ensembleCoopPass12 : button.dataset.costumeAppearanceV129;
      const archive = button.closest('[data-archive-costume]')?.dataset.archiveCostume;
      if (!presetId || !archive) return;
      if (getEnsembleByArchivePass11(archive)?.id === presetId) {
        if (this.operationLocked ?? this.save.strategy?.currentOperation) return;
        const target = selectedEnsemblePass13(getEnsembleByArchivePass11(archive), button.closest('aside')).id;
        if (coop) this.onOpenAppearance?.(target, 'coop');
        else this.onOpenAppearance?.(target);
      } else if (!coop && appearancePresetByCostumeV129[archive] === presetId) {
        this.onOpenAppearance?.(presetId);
      }
    };
    root.addEventListener('click',openAppearance);this.listeners.push(()=>root.removeEventListener('click',openAppearance));
    this.update(save,{operationLocked});
  }
  update(save,{operationLocked}={}) { this.save=save || {};this.operationLocked=operationLocked;this.render(); }
  render() {
    const model=buildCostumeArchivesModelV119({save:this.save,COSTUMES:this.COSTUMES,filters:this.filters,operationLocked:this.operationLocked});
    for (const key of Object.keys(filterLabels)) {
      const choices=key==='availability'?Object.keys(availability):model.facets[key],node=this.root.querySelector(`[data-costume-filter="${key}"]`);
      node.innerHTML=`<option value="all">Toutes</option>${choices.map(value=>`<option value="${escapeHtml(value)}">${escapeHtml(key==='availability'?availability[value]:key==='type'?typeLabels[value]||value:value)}</option>`).join('')}`;
      node.value=this.filters[key];
    }
    this.root.querySelector('[data-costume-filter="query"]').value=this.filters.query;
    this.root.querySelector('[data-costume-archive-count]').textContent=`${model.entries.length}/${model.franchiseCount} références de tenues · ${model.readyCount} tenues équipables, dont ${model.modularReadyCount} modulaires · ${model.legacyCount} combinaisons historiques séparées${model.locked?' · Opération active : changement verrouillé':''}`;
    this.disposeCards?.();
    this.root.querySelector('[data-costume-archive-list]').innerHTML=model.entries.map(entry=>renderCostumeArchiveCardV119(entry,{...model,COSTUMES:this.COSTUMES,getSkin:this.getSkin})).join('') || '<p class="costume-archives-note-v119">Aucune tenue ne correspond à ces filtres. La tenue portée reste inchangée.</p>';
    this.disposeCards = observeCostumeCardsV119(this.root);
  }
  destroy() { this.disposeCards?.(); for(const remove of this.listeners)remove();this.listeners=[]; }
}
