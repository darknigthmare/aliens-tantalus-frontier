// V188 spec 015 — landing sites (owner decision V-7 of 2026-11-28, answer « 1 et 2 »): colony missions,
// contracts and the generic operations offer two sites, and so do the story missions whose
// dedicated level has room for another way in. The site is chosen and saved from the orbit view
// (`voyageV188.landingSites`, voyage-v188.js) and changes real play: the mission starts at the site's
// node of the level graph (entry point and phase-0 checkpoint), the distance to the objective follows,
// and the first wave changes (the patrols and waves are placed from the new insertion point, behind the
// 900 px safe zone, so the first contact is not the same group nor at the same place).
//
// Pure data and rules; no DOM. The engine reads `options.landingSiteV188` (game-v52-level-runtime.js);
// the application builds it with `landingSiteRuntimeV188` when it launches a mission (app.js).
// The default site is the template's own insertion: choosing it changes nothing (the option is null).
//
// Entries (level checklist, AGENTS.md): 'ramp', open sky above the node, where the UD-4L lands and the squad walks
// down its ramp as on the default site; 'airlock', a docking on the hull (space places), the handover's docking
// collar at the node. A site is kept only where the squad lands at least 900 px from every hostile placed at
// insertion (patrols, boss, lurkers at rear doorways that wake within 920 px): refused were the planet beacon (the
// apex guardian waits there), the ship's engineering airlock (lurkers above the reactor) and the colony's utility
// gallery hatch (the warehouse doorway lurker is 665 px away).
// Distances in metres at 51 px per metre. Names, notes and effects are [PROPOSÉ].

import { WORLDS } from './worlds-v188.js';
import { selectMissionTemplateV52, MISSION_LEVEL_TEMPLATES_V52 } from './mission-levels-v52.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';
const PX_PER_METRE = 51;

/** Sites of each generic template, the template's own insertion first (index 0 is the default). */
export const LANDING_TEMPLATE_SITES_V188 = Object.freeze({
  'colony-multiroute': Object.freeze([
    Object.freeze({ id: 'perimetre', nodeId: 'colony-spawn', entry: 'ramp', name: t('Périmètre ouest', 'West perimeter'),
      note: t('le site habituel : la patrouille de la porte veille, le générateur se rejoint par les galeries', 'the usual site: the gate patrol is awake, the generator is reached through the galleries') }),
    Object.freeze({ id: 'aire', nodeId: 'colony-extraction', entry: 'ramp', name: t('Aire d’évacuation', 'Evacuation pad'),
      note: t('à l’est, sur l’aire : l’extraction est à deux pas, l’objectif loin à l’ouest, la sécurité sur la route', 'east, on the pad: extraction is close by, the objective far to the west, security on the way') })
  ]),
  'planet-exterior': Object.freeze([
    Object.freeze({ id: 'vallee', nodeId: 'planet-spawn', entry: 'ramp', name: t('Vallée d’insertion', 'Insertion valley'),
      note: t('le site habituel, à l’abri du relief', 'the usual site, sheltered by the terrain') }),
    Object.freeze({ id: 'plateau', nodeId: 'planet-surface-b', entry: 'ramp', name: t('Plateau exposé', 'Exposed plateau'),
      note: t('près de l’objectif, mais la tempête et la faune du plateau se lèvent dès l’atterrissage', 'close to the objective, but the storm and the plateau fauna rise as soon as you land'),
      // Ceto: the reef predator of the tidal basin waits 360-390 px under the plateau.
      refuseWorlds: Object.freeze(['world-10-ceto']) })
  ]),
  'ship-interior-vertical': Object.freeze([
    Object.freeze({ id: 'amarrage', nodeId: 'ship-spawn', entry: 'airlock', name: t('Tube d’amarrage', 'Docking tube'),
      note: t('le site habituel, à la proue', 'the usual site, at the bow') }),
    Object.freeze({ id: 'sas-arriere', nodeId: 'ship-extraction', entry: 'airlock', name: t('Sas extérieur arrière', 'Aft outer airlock'),
      note: t('à côté de l’extraction : l’objectif est à mi-vaisseau, et le gardien de la jonction est sur la route', 'next to extraction: the objective is amidships, and the junction guardian is on the way') })
  ])
});

/** Story missions with a dedicated level that keep a single site, with the reason (owner question V-7b). */
export const LANDING_SINGLE_SITE_REASONS_V188 = Object.freeze({
  'colony-c2': t('le processeur se traverse de bas en haut : l’arrivée par le pont du bas est la seule qui garde la passerelle, les conduits et le nid dans l’ordre', 'the processor is crossed bottom to top: the low-deck arrival is the only one that keeps the gantry, the ducts and the nest in order'),
  'colony-c4': t('la porte de sécurité est scellée, la grille et la porte du toit soudées : une arrivée à l’est tomberait sur le rassemblement avant les indices des dortoirs', 'the security gate is sealed, the grate and the roof door welded: an eastern arrival would reach the gathering before the dormitory clues'),
  'station-s1': t('l’arrimage au collier d’Echo-8 est la mission elle-même', 'docking at Echo-8’s collar is the mission itself'),
  'station-s3': t('chaque cloison du pont bas est le seul passage de sa section : une autre entrée sauterait des sections', 'each low-deck bulkhead is the only way through its section: another entry would skip sections'),
  'queens-2-2-sol': t('le convoi des mineurs part de la vallée', 'the miners’ convoy leaves from the valley'),
  'queens-2-4-aire': t('l’ascension de l’aiguille commence au pied de la crête', 'the climb of the needle starts at the foot of the ridge'),
  'queens-2-5-carte': t('les ponts de la tour se remontent dans l’ordre', 'the tower decks are climbed in order'),
  'queens-3-2-ombelle': t('la base enterrée s’ouvre par son quai à caissons', 'the buried base opens through its casket dock'),
});
// Owner decision V-7b of 2026-11-29: a second, purpose-built entry for the dedicated levels where it is credible
// (S4 « Le hub Asphodèle » by the aft service airlock, 2.1 « Relais Gorge-Seize » by the east flight platform).
// The other dedicated levels keep a single site, their reason above updated the same day.
// Owner decisions V-7d and V-7e of 2026-11-29: QZ-17 by the aft quay (one of the four accesses of CIN-10, the
// maintenance duct, answers after a manual override), 3.1 by the exposed plateau (one membrane fewer, a noisy landing)
// and S2 by the aft airlock (the three sector breakers reordered on that side). Their single-site reasons are removed.

/** Story missions with a dedicated level that do get a choice: the sites of their template they keep, and their own wording. */
const STORY_SITES_V188 = Object.freeze({
  'colony-c1': Object.freeze({ sites: Object.freeze(['perimetre', 'aire']), objectiveNodeId: 'colony-street-a', names: Object.freeze({
    perimetre: Object.freeze({ name: t('Quai du port', 'Port quay'), note: t('le site habituel : l’entrepôt QZ17-04 est à vingt mètres', 'the usual site: the QZ17-04 warehouse is twenty metres away') }),
    aire: Object.freeze({ name: t('Plate-forme d’évacuation', 'Evacuation platform'), note: t('posé là où les patients doivent aller : l’entrepôt est au bout de la rue, la première vague arrive par l’ouest', 'set down where the patients must go: the warehouse is at the far end of the street, the first wave comes from the west') }) }) }),
  'colony-c3': Object.freeze({ sites: Object.freeze(['perimetre', 'aire']), objectiveNodeId: 'colony-gate', names: Object.freeze({
    perimetre: Object.freeze({ name: t('Quai du M577', 'M577 quay'), note: t('le site habituel : les rescapés descendent du M577 à côté', 'the usual site: the survivors climb down from the M577 next to it') }),
    aire: Object.freeze({ name: t('Plate-forme d’évacuation', 'Evacuation platform'), note: t('à l’est, devant l’infirmerie de Noor : il faut traverser la rue pour accueillir le convoi', 'east, by Noor’s infirmary: you must cross the street to receive the convoy') }) }) }),
  // V-7b: the shuttle docks at the aft service airlock, under the junction shaft. The nest is close; the dock the
  // squad must hold for the technical team is at the far end (bow): the phases keep their order, the way changes.
  'station-s4': Object.freeze({ sites: Object.freeze(['amarrage', 'sas-arriere']), objectiveNodeId: 'ship-junction', names: Object.freeze({
    amarrage: Object.freeze({ name: t('Quai d’arrimage', 'Docking quay'), note: t('le site habituel : le quai que l’escouade tiendra ; le nid est au fond de la station', 'the usual site: the quay the squad will hold; the nest is at the far end of the station') }),
    'sas-arriere': Object.freeze({ name: t('Sas de service arrière', 'Aft service airlock'), note: t('arrimé à l’arrière, sous le puits de jonction : le nid est tout près, le quai à tenir à l’autre bout de la station', 'docked aft, under the junction shaft: the nest is close, the quay to hold at the other end of the station') }) }) }),
  // V-7b: Orlov sets down on the east flight platform, where he will take the miners off; the squad walks in through
  // the east storm shutter. The relay and its two shutters are unchanged; a pack still comes from each side.
  // V-7e: the dropship sets down on the exposed plateau (planet-surface-b), past the first membrane; the landing rings the crust.
  'queens-3-1-peau': Object.freeze({ sites: Object.freeze(['vallee', 'plateau']), objectiveNodeId: 'planet-ruin', names: Object.freeze({
    vallee: Object.freeze({ name: t('Vallée de la croûte', 'Crust valley'), note: t('le site habituel : trois membranes sur la route directe, un atterrissage discret', 'the usual site: three membranes on the direct route, a quiet landing') }),
    plateau: Object.freeze({ name: t('Plateau exposé', 'Exposed plateau'), note: t('plus près de la balise, une membrane de moins ; mais l’atterrissage fait résonner la croûte', 'closer to the marker, one membrane fewer; but the landing rings the crust') }) }) }),
  // V-7e: the shuttle docks at the aft airlock; the three sector breakers of that side (aft deck, habitation, control
  // deck) replace the bow ones, then the reactor, CASSIUS, and back to the aft airlock (station-mission-levels-v188.js).
  'station-s2': Object.freeze({ sites: Object.freeze(['amarrage', 'sas-arriere']), objectiveNodeId: 'ship-reactor', names: Object.freeze({
    amarrage: Object.freeze({ name: t('Collier d’arrimage', 'Docking collar'), note: t('le site habituel : les disjoncteurs de la proue, puis le réacteur', 'the usual site: the bow breakers, then the reactor') }),
    'sas-arriere': Object.freeze({ name: t('Sas extérieur arrière', 'Aft outer airlock'), note: t('arrimé à l’arrière : les disjoncteurs de ce côté, le réacteur au milieu, la proue jamais traversée', 'docked aft: the breakers on that side, the reactor amidships, the bow never crossed') }) }) }),
  // V-7d: the dropship docks on the aft quay of the freighter; of the four accesses of CIN-10, the maintenance duct
  // answers after a manual override at its aft mouth and leads into the ship (qz17-rear-entry-v188.js).
  'special-narrative-qz17': Object.freeze({ sites: Object.freeze(['amarrage', 'sas-arriere']), objectiveNodeId: 'ship-cargo', names: Object.freeze({
    amarrage: Object.freeze({ name: t('Tube d’amarrage des quais', 'Docks docking tube'), note: t('le site habituel : le tableau des quatre accès, la cale QZ17 juste derrière', 'the usual site: the board of the four accesses, the QZ17 hold right behind') }),
    'sas-arriere': Object.freeze({ name: t('Quai arrière · conduit de maintenance', 'Aft quay · maintenance duct'), note: t('le quatrième accès répond en forçage manuel : on entre par le conduit, la cale est à l’autre bout', 'the fourth access answers on manual override: in through the duct, the hold is at the far end') }) }) }),
  'queens-2-1-relais': Object.freeze({ sites: Object.freeze(['perimetre', 'aire']), objectiveNodeId: 'colony-plaza', names: Object.freeze({
    perimetre: Object.freeze({ name: t('Volet ouest', 'West shutter'), note: t('le site habituel : on entre par le volet ouest ; l’extraction d’Orlov est à l’est, après le relais', 'the usual site: in through the west shutter; Orlov’s extraction is east, past the relay') }),
    aire: Object.freeze({ name: t('Plate-forme d’envol', 'Flight platform'), note: t('à l’est, là où Orlov reprendra les mineurs : on entre par le volet est, le relais est à soixante mètres', 'east, where Orlov will take the miners off: in through the east shutter, the relay is sixty metres away') }) }) })
});
/** Ids of the dedicated story levels (kept here so the policy reads one list; the level modules keep their own). */
const DEDICATED_LEVEL_IDS_V188 = Object.freeze(['special-narrative-qz17', 'colony-c1', 'colony-c2', 'colony-c3', 'colony-c4', 'station-s1', 'station-s2', 'station-s3', 'station-s4',
  'queens-2-1-relais', 'queens-2-2-sol', 'queens-2-4-aire', 'queens-2-5-carte', 'queens-3-1-peau', 'queens-3-2-ombelle']);
/** Missions whose arrival belongs to their own staging (special operations, Act V races, Fiorina): one site, nothing offered. */
const STAGED_ARRIVAL = /^(?:special-|fiorina-)/;
const STAGED_IDS_V188 = Object.freeze(['act5-last-run', 'act5-depot-queen']);

/** The template a launch of this campaign builds (its own, else the one its world selects, as buildMissionLevelV52 does). */
const templateOf = campaign => typeof campaign?.templateId === 'string' && campaign.templateId ? campaign.templateId
  : campaign?.id ? selectMissionTemplateV52({ campaign, world: WORLDS.find(world => world.id === campaign.worldId) || {} }) : null;
const valid = id => typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id);

/** The sites a mission offers (frozen `{ id, nodeId, entry, name:{fr,en}, note:{fr,en} }`), [] when it keeps one. */
export function landingSiteCatalogueV188(campaign) {
  const id = campaign?.id;
  if (typeof id !== 'string' || !WORLDS.some(world => world.id === campaign.worldId)) return [];
  if (campaign.annexCampaignV188 || campaign.worldMissionV188) return []; // spec 016: each of these missions stages its own arrival, one site
  if (Array.isArray(campaign?.landingSitesV188)) return []; // an explicit declaration is read by voyage-v188.js as before
  if (LANDING_SINGLE_SITE_REASONS_V188[id] || STAGED_IDS_V188.includes(id) || STAGED_ARRIVAL.test(id) && !STORY_SITES_V188[id]) return [];
  const template = LANDING_TEMPLATE_SITES_V188[templateOf(campaign)];
  if (!template) return [];
  const story = STORY_SITES_V188[id];
  if (DEDICATED_LEVEL_IDS_V188.includes(id) && !story) return [];
  const admitted = template.filter(site => !site.refuseWorlds?.includes(campaign.worldId));
  if (!story) return admitted.length >= 2 ? admitted : [];
  const sites = story.sites.map(siteId => admitted.find(site => site.id === siteId)).filter(Boolean);
  return sites.length >= 2 ? Object.freeze(sites.map(site => Object.freeze({ ...site, ...(story.names[site.id] || {}) }))) : [];
}
/** Why a mission keeps a single site (FR/EN), or null when it offers several or is a plain staged arrival. */
export function landingSingleSiteReasonV188(campaignId, language = 'fr') {
  return LANDING_SINGLE_SITE_REASONS_V188[campaignId]?.[L(language)] || null;
}
export const landingObjectiveNodeIdV188 = campaign => STORY_SITES_V188[campaign?.id]?.objectiveNodeId || null;

/** Shortest walk along the level graph from one node to another, in px (straight segments), or null. */
export function landingGraphDistanceV188(plan, fromId, toId) {
  const nodes = new Map((plan?.graph?.nodes || []).map(node => [node.id, node]));
  if (!nodes.has(fromId) || !nodes.has(toId)) return null;
  const links = new Map([...nodes.keys()].map(id => [id, []]));
  for (const edge of plan.graph.edges || []) if (nodes.has(edge.from) && nodes.has(edge.to)) {
    const a = nodes.get(edge.from), b = nodes.get(edge.to), length = Math.hypot(a.x - b.x, a.y - b.y);
    links.get(edge.from).push([edge.to, length]); links.get(edge.to).push([edge.from, length]);
  }
  const best = new Map([[fromId, 0]]), open = [fromId];
  while (open.length) {
    open.sort((a, b) => best.get(a) - best.get(b));
    const id = open.shift();
    if (id === toId) return Math.round(best.get(id));
    for (const [next, length] of links.get(id)) {
      const total = best.get(id) + length;
      if (!best.has(next) || total < best.get(next)) { best.set(next, total); if (!open.includes(next)) open.push(next); }
    }
  }
  return null;
}
/** Metres from each site to the mission's objective node, on a plan of the mission's template (rounded to 5 m). */
export function landingSiteDistancesV188(campaign, plan) {
  const objective = landingObjectiveNodeIdV188(campaign) || plan?.anchors?.['objective-primary']?.nodeId;
  return Object.fromEntries(landingSiteCatalogueV188(campaign).map(site => {
    const px = landingGraphDistanceV188(plan, site.nodeId, objective);
    return [site.id, px === null ? null : Math.max(5, Math.round(px / PX_PER_METRE / 5) * 5)];
  }));
}
/**
 * The engine option for a launch: `{ id, nodeId, entry }`, or null for the default site, a mission
 * without a choice, a site the plan does not hold, or an unknown choice. `chosenId` is the saved choice.
 */
export function landingSiteRuntimeV188(campaign, plan, chosenId) {
  const sites = landingSiteCatalogueV188(campaign);
  if (sites.length < 2 || !valid(chosenId)) return null;
  const index = sites.findIndex(site => site.id === chosenId);
  if (index <= 0 || plan?.templateId !== templateOf(campaign)) return null;
  const site = sites[index];
  if (!(plan?.graph?.nodes || []).some(node => node.id === site.nodeId)) return null;
  return Object.freeze({ id: site.id, nodeId: site.nodeId, entry: site.entry });
}
/** Validates the engine option against a level plan (the runtime copy): the node the squad stands on, or null. */
export function landingSitePointV188(plan, option) {
  if (!option || !valid(option.id) || typeof option.nodeId !== 'string') return null;
  const node = (plan?.graph?.nodes || []).find(entry => entry.id === option.nodeId);
  if (!node || node.anchor === 'spawn') return null;
  return Object.freeze({ nodeId: node.id, x: node.x, y: node.y, zoneId: node.zoneId, siteId: option.id, entry: option.entry });
}
/** Same distances measured on the template itself (orbit view: no level is built before the launch). */
export function landingSiteTemplateDistancesV188(campaign) {
  const template = MISSION_LEVEL_TEMPLATES_V52[templateOf(campaign)];
  if (!template?.nodes) return {};
  const objective = template.nodes.find(node => node.anchor === 'objective-primary');
  return landingSiteDistancesV188(campaign, { graph: { nodes: template.nodes, edges: template.edges || [] },
    anchors: objective ? { 'objective-primary': { nodeId: objective.id } } : {} });
}
