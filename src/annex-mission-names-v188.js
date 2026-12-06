// V188 — owner decision MC-1 of 2026-11-29: proper names for the 206 former « original MIRE archives »
// (generated `pair-NNN-mire` reconstructions, class `annex-archive`, src/mission-classes-v188.js), now
// annex missions of the real campaign. Their catalogue names (« Alien 1979 — Adaptation MIRE 001 »,
// « Alien Covenant — Simulation originale 006 ») are pinned by the Fiorina receipt and the save texts, so
// they are NOT edited: this is a display-name layer keyed by campaign id, read wherever the player sees a
// mission name (cards, operations list, operation plan, mission title, strategic log).
//
// Names are generated deterministically from three facts of the campaign, never from a scene of a work:
//   * the place: the host world's name (bible §22-§25) and a site of the world's first biome;
//   * the mission type: the objective (16 types, three title variants each);
//   * the era: the distance between 2204 and the work's year (bible §21.3, MISSION_WORK_YEARS_V188):
//     « 82 ans après » for a work before 2204, « 177 ans avant » after it, nothing for an undated work
//     (bible §21.2 rule 6: no invented date).
// Rules (§21.2): original wording only — no franchise film, game or comic title, no scene title, no
// character; every name unique; FR and EN. The variant is chosen by a stable hash of the id; a name already
// taken moves to the next variant, then to the world's second biome. All names are [PROPOSÉ].
import { MISSION_WORK_YEARS_V188, GAME_YEAR_V188 } from './mission-classes-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';
// A site: French with its two contracted prepositions (« de » and « à »), English plain.
const site = (de, a, en) => Object.freeze({ de, a, en });

/** Site of each biome of the catalogue (WORLDS[].biomes). */
export const ANNEX_SITES_V188 = Object.freeze({
  orbital: site('de l’anneau extérieur', 'à l’anneau extérieur', 'the Outer Ring'),
  reactor: site('du réacteur', 'au réacteur', 'the Reactor'),
  industrial: site('de la zone de fret', 'à la zone de fret', 'the Freight Yard'),
  ruins: site('des ruines', 'aux ruines', 'the Ruins'),
  foundry: site('de la fonderie', 'à la fonderie', 'the Foundry'),
  caverns: site('des galeries', 'aux galeries', 'the Galleries'),
  shipyard: site('du chantier naval', 'au chantier naval', 'the Shipyard'),
  laboratory: site('du laboratoire', 'au laboratoire', 'the Laboratory'),
  jungle: site('du couvert', 'sous le couvert', 'the Canopy'),
  colony: site('de la colonie', 'à la colonie', 'the Colony'),
  oceanic: site('des quais', 'aux quais', 'the Docks'),
  mines: site('des puits', 'aux puits', 'the Shafts'),
  habitation: site('des quartiers', 'aux quartiers', 'the Quarters'),
  cryogenic: site('de la baie cryogénique', 'à la baie cryogénique', 'the Cryo Bay'),
  badlands: site('des terres brûlées', 'aux terres brûlées', 'the Badlands'),
  hive: site('de la ruche', 'à la ruche', 'the Hive')
});
const FALLBACK_SITE = site('du site', 'au site', 'the Site');

// Three title variants per mission type. `{de}` / `{a}` take the French site, `{site}` the English one.
export const ANNEX_TITLES_V188 = Object.freeze({
  'rescue survivors': [t('Les voix {de}', 'Voices from {site}'), t('Personne ne répond {a}', 'No Answer at {site}'), t('Les retranchés {de}', 'Holdouts of {site}')],
  'restore atmospheric processing': [t('L’air {de}', 'The Air of {site}'), t('Pression nominale {a}', 'Nominal Pressure at {site}'), t('Les filtres {de}', 'The Filters of {site}')],
  'seal the hive': [t('Scellés {a}', 'Sealed at {site}'), t('La résine {de}', 'Resin in {site}'), t('Murer le nid {de}', 'Walling the Nest at {site}')],
  'recover black-box data': [t('L’enregistreur {de}', 'The Recorder of {site}'), t('Dernières données {de}', 'Last Data from {site}'), t('Bande muette {de}', 'Silent Tape of {site}')],
  'escort a colony convoy': [t('Le convoi {de}', 'The Convoy from {site}'), t('Route de nuit {de}', 'Night Road from {site}'), t('Les remorques {de}', 'The Trailers of {site}')],
  'purge a reactor nest': [t('La purge {de}', 'The Purge of {site}'), t('Chaleur résiduelle {a}', 'Residual Heat at {site}'), t('Le nid tiède {de}', 'The Warm Nest of {site}')],
  'board a drifting vessel': [t('L’épave {de}', 'The Derelict off {site}'), t('Dérive lente {a}', 'Slow Drift at {site}'), t('Le sas froid {de}', 'The Cold Airlock of {site}')],
  'hold the extraction zone': [t('Tenir l’aire {de}', 'Holding {site}'), t('La dernière navette {de}', 'The Last Shuttle from {site}'), t('Fenêtre d’extraction {a}', 'Extraction Window at {site}')],
  'track an apex specimen': [t('La piste {de}', 'The Trail of {site}'), t('Le spécimen {de}', 'The Specimen of {site}'), t('Traces fraîches {a}', 'Fresh Tracks at {site}')],
  'recover a synthetic': [t('Le synthétique {de}', 'The Synthetic of {site}'), t('Mémoire blanche {a}', 'White Memory at {site}'), t('Le gardien {de}', 'The Keeper of {site}')],
  'capture a live organism': [t('Le confinement {de}', 'Containment at {site}'), t('Spécimen vivant {a}', 'Live Specimen at {site}'), t('La cage {de}', 'The Cage of {site}')],
  'destroy a neuro-link relay': [t('Le relais {de}', 'The Relay of {site}'), t('Couper le lien {a}', 'Cutting the Link at {site}'), t('Interférences {a}', 'Interference at {site}')],
  'defend the colony': [t('Les portes {de}', 'The Gates of {site}'), t('La nuit {de}', 'Night at {site}'), t('Le périmètre {de}', 'The Perimeter of {site}')],
  'navigate the vent network': [t('Les conduits {de}', 'The Ducts of {site}'), t('Gaines techniques {de}', 'Service Shafts of {site}'), t('Courant d’air {a}', 'Draught at {site}')],
  'secure the power loader': [t('Le chargeur {de}', 'The Loader of {site}'), t('Bras de levage {a}', 'Lifting Arm at {site}'), t('La grue {de}', 'The Crane of {site}')],
  'escape the quarantine': [t('Quarantaine {a}', 'Quarantine at {site}'), t('La sortie {de}', 'The Way Out of {site}'), t('Le cordon {de}', 'The Cordon of {site}')]
});
const FALLBACK_TITLES = Object.freeze([t('L’opération {de}', 'The Operation at {site}'), t('Le dossier {de}', 'The File of {site}'), t('Le relevé {de}', 'The Survey of {site}')]);

// Owner decision RM-3 (2026-12-05): the USCSS Nostromo was destroyed in 2122 (Alien, 1979); an annex played in
// 2204 cannot board it (bible §22.5). The annexes and echoes hosted on the two Nostromo worlds of the catalogue
// take place aboard a sister ship of the same class, in service in 2204 [PROPOSÉ]. World ids and campaign ids are
// unchanged: only the place the player reads moves.
export const ANNEX_NOSTROMO_HOST_WORLDS_V188 = Object.freeze(['world-15-uscss-nostromo', 'world-47-uscss-nostromo-depths']);
export const ANNEX_NOSTROMO_SISTER_SHIP_V188 = Object.freeze({
  place: 'USCSS Halyard',
  note: t('USCSS Halyard : remorqueur commercial de la même classe que le Nostromo, toujours en service en 2204. Le Nostromo lui-même a été détruit en 2122.',
    'USCSS Halyard: a commercial towing vessel of the same class as the Nostromo, still in service in 2204. The Nostromo itself was destroyed in 2122.')
});
const nostromoHosted = world => ANNEX_NOSTROMO_HOST_WORLDS_V188.includes(world?.id);
/** The world's place name: the catalogue name without the frontier site suffix (« Ceto — Reach » → « Ceto »). */
export const annexPlaceNameV188 = world => nostromoHosted(world) ? ANNEX_NOSTROMO_SISTER_SHIP_V188.place
  : String(world?.name || '').split(' — ')[0].trim() || 'Frontier';
// Owner decision Q-R2 (2026-12-05): the era suffix measured the distance to the source work, not to the place
// (« Cocyte · …, 111 ans après » read like time travel). It is kept only when the annex is hosted on the world
// of the work itself; a prequel (the work happens after 2204) reads « avant l'incident », with no number.
/** Places of each dated work, by the catalogue place name (bible §21.3, §22). A work absent here keeps no suffix. */
export const ANNEX_WORK_PLACES_V188 = Object.freeze({
  'Alien 1979': Object.freeze(['USCSS Nostromo', 'Acheron / LV-426']),
  'Aliens 1986': Object.freeze(['Acheron / LV-426', 'Sulaco Drift', 'Gateway Station']),
  'Alien 3': Object.freeze(['Fiorina 161', 'Sulaco Drift']),
  'Alien Resurrection': Object.freeze(['USM Auriga']),
  Prometheus: Object.freeze(['LV-223']),
  'Alien Romulus': Object.freeze(['Renaissance Station', 'Jackson’s Star']),
  'Alien Isolation': Object.freeze(['Sevastopol']),
  'Aliens Colonial Marines': Object.freeze(['Acheron / LV-426', 'Sulaco Drift']),
  'Aliens Fireteam Elite': Object.freeze(['LV-895', 'Katanga'])
});
/** True when the annex's host world is a place of its source work. */
export const annexOnWorkWorldV188 = (source, world) => Boolean(world) && !nostromoHosted(world)
  && (ANNEX_WORK_PLACES_V188[source] || []).includes(annexPlaceNameV188(world));
/**
 * Era suffix of an annex. Without `world`, the distance to the work alone (« 82 ans après »; a prequel reads
 * « avant l'incident »). With `world` (the names below), nothing unless the host world is the work's world.
 */
export function annexEraSuffixV188(source, language = 'fr', world = undefined) {
  const year = Object.hasOwn(MISSION_WORK_YEARS_V188, source) ? MISSION_WORK_YEARS_V188[source] : null;
  if (year === null || !Number.isFinite(year) || year === GAME_YEAR_V188) return '';
  if (world !== undefined && !annexOnWorkWorldV188(source, world)) return '';
  const en = L(language) === 'en';
  if (year > GAME_YEAR_V188) return en ? ', before the incident' : ', avant l’incident';
  const years = GAME_YEAR_V188 - year;
  return en ? `, ${years} years on` : `, ${years} ans après`;
}
/** The setting line shown on an annex card instead of the catalogue summary, or null (RM-3: the Nostromo's sister ship). */
export function annexSettingNoteV188(campaign, worlds, language = 'fr') {
  if (!isRenamedAnnexV188(campaign) && !isRenamedEchoV188(campaign)) return null;
  return ANNEX_NOSTROMO_HOST_WORLDS_V188.includes(campaign.worldId) ? ANNEX_NOSTROMO_SISTER_SHIP_V188.note[L(language)] : null;
}
// FNV-1a, 32 bits: stable across engines.
function hash(text) {
  let h = 0x811c9dc5;
  for (const char of String(text)) { h ^= char.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
const fillTitle = (title, s) => Object.freeze({
  fr: title.fr.replace('{de}', s.de).replace('{a}', s.a),
  en: title.en.replace('{site}', s.en)
});
/** The campaigns this layer renames: the generated MIRE reconstructions (mode MIRE with a pair id). */
export const isRenamedAnnexV188 = campaign => Boolean(campaign && campaign.mode === 'MIRE' && typeof campaign.pairId === 'string' && /^pair-\d{3}-mire$/.test(String(campaign.id)));

/**
 * Builds the frozen name map { [campaignId]: { fr, en } } for a catalogue (deterministic: same input,
 * same names, catalogue order). `worlds` is the WORLDS catalogue.
 */
export function buildAnnexMissionNamesV188(campaigns, worlds) {
  const byWorld = new Map((worlds || []).map(world => [world.id, world]));
  const taken = new Set(), out = {};
  for (const campaign of campaigns || []) {
    if (!isRenamedAnnexV188(campaign)) continue;
    const world = byWorld.get(campaign.worldId) || null, place = annexPlaceNameV188(world);
    const titles = ANNEX_TITLES_V188[campaign.objective] || FALLBACK_TITLES;
    const biomes = (world?.biomes || []).map(id => ANNEX_SITES_V188[id]).filter(Boolean);
    const sites = biomes.length ? biomes : [FALLBACK_SITE];
    const start = hash(campaign.id) % titles.length;
    let chosen = null;
    for (let s = 0; s < sites.length && !chosen; s++) for (let k = 0; k < titles.length && !chosen; k++) {
      const title = fillTitle(titles[(start + k) % titles.length], sites[s]);
      const candidate = Object.freeze({ fr: `${place} · ${title.fr}${annexEraSuffixV188(campaign.source, 'fr', world)}`, en: `${place} · ${title.en}${annexEraSuffixV188(campaign.source, 'en', world)}` });
      if (!taken.has(candidate.fr) && !taken.has(candidate.en)) chosen = candidate;
    }
    // Last resort (never reached by the current catalogue): the pair number keeps the name unique.
    if (!chosen) { const n = campaign.pairId.replace(/^pair-/, ''); chosen = Object.freeze({ fr: `${place} · Annexe ${n}`, en: `${place} · Side Mission ${n}` }); }
    taken.add(chosen.fr); taken.add(chosen.en);
    out[campaign.id] = chosen;
  }
  return Object.freeze(out);
}

// Owner decision MC-1b (2026-11-29): the 206 « Écho » missions (`pair-NNN-frontier`, mode FRONTIER, catalogue name
// « <world> — Écho NNN », pinned like the annexes) are renamed the same way: place (their own host world), type
// (their objective, the same three title variants), era (the work they echo, from 2204). Every echo name is unique
// and distinct from every annex name: the annex names are built first and never move; an echo whose first variant is
// taken moves to the next variant, then to its world's second biome. Ids, catalogue names and saves are unchanged.
/** The campaigns renamed as echoes: the generated frontier echoes (mode FRONTIER with a pair id). */
export const isRenamedEchoV188 = campaign => Boolean(campaign && campaign.mode === 'FRONTIER' && typeof campaign.pairId === 'string' && /^pair-\d{3}-frontier$/.test(String(campaign.id)));
/** Builds the frozen echo name map { [campaignId]: { fr, en } }, unique against `annexNames` (deterministic). */
export function buildEchoMissionNamesV188(campaigns, worlds, annexNames = buildAnnexMissionNamesV188(campaigns, worlds)) {
  const byWorld = new Map((worlds || []).map(world => [world.id, world]));
  const taken = new Set(Object.values(annexNames || {}).flatMap(entry => [entry.fr, entry.en])), out = {};
  for (const campaign of campaigns || []) {
    if (!isRenamedEchoV188(campaign)) continue;
    const world = byWorld.get(campaign.worldId) || null, place = annexPlaceNameV188(world);
    const titles = ANNEX_TITLES_V188[campaign.objective] || FALLBACK_TITLES;
    const biomes = (world?.biomes || []).map(id => ANNEX_SITES_V188[id]).filter(Boolean);
    const sites = biomes.length ? biomes : [FALLBACK_SITE];
    // A different starting variant from the annex of the same pair (`:echo` salt), so a pair rarely reads alike.
    const start = hash(`${campaign.id}:echo`) % titles.length;
    // Then the generic titles (operation, file, survey) on the same sites before the numbered last resort.
    const families = titles === FALLBACK_TITLES ? [titles] : [titles, FALLBACK_TITLES];
    let chosen = null;
    for (const family of families) for (let s = 0; s < sites.length && !chosen; s++) for (let k = 0; k < family.length && !chosen; k++) {
      const title = fillTitle(family[(start + k) % family.length], sites[s]);
      const candidate = Object.freeze({ fr: `${place} · ${title.fr}${annexEraSuffixV188(campaign.source, 'fr', world)}`, en: `${place} · ${title.en}${annexEraSuffixV188(campaign.source, 'en', world)}` });
      if (!taken.has(candidate.fr) && !taken.has(candidate.en)) chosen = candidate;
    }
    if (!chosen) { const n = campaign.pairId.replace(/^pair-/, ''); chosen = Object.freeze({ fr: `${place} · Écho de terrain ${n}`, en: `${place} · Field Echo ${n}` }); }
    taken.add(chosen.fr); taken.add(chosen.en);
    out[campaign.id] = chosen;
  }
  return Object.freeze(out);
}

let cache = null;
/** Binds the layer to the game catalogue once (app.js): annexes (MC-1) and echoes (MC-1b); tests call the builders directly. */
export function bindAnnexMissionNamesV188(campaigns, worlds) {
  const annexes = buildAnnexMissionNamesV188(campaigns, worlds);
  cache = Object.freeze({ ...annexes, ...buildEchoMissionNamesV188(campaigns, worlds, annexes) });
  return cache;
}
/** The display name of an annex or an echo, or null when the campaign keeps its own name. */
export function annexMissionNameV188(campaign, language = 'fr') {
  const id = typeof campaign === 'string' ? campaign : campaign?.id;
  return cache?.[id]?.[L(language)] || null;
}
/** The name the player sees: the annex name when the layer renames the campaign, else `fallback(campaign)` or its catalogue name. */
export function campaignDisplayNameV188(campaign, language = 'fr', fallback = null) {
  return annexMissionNameV188(campaign, language) || (fallback ? fallback(campaign) : campaign?.name || '');
}
