// V188 spec 015 — the star chart of the Tantalus (owner decisions of 2026-11-23).
// Pure data and rules, no DOM, no save mutation. A SEPARATE position table: the
// 64 generated worlds and TR-0 keep every existing field and identifier
// (`content-core-v50.js` is not edited). Everything here is additive.
//
// Fidelity (never 1:1):
// - DOCUMENTED: Zeta II Reticuli is about 39 light-years from Sol (real star,
//   39.3 ly; LV-426 is placed there by *Alien*, 1979, and *Aliens*, 1986; the
//   « 39 light years » figure is the one of the Colonial Marines Technical
//   Manual, 1995, a secondary source). The Conestoga class sustains 0.74
//   light-year per sidereal day in the same manual.
// - ADAPTED: the chart is a flat projection in light-years with Sol at the
//   origin. Only the Sol – Zeta II Reticuli distance is anchored on a source.
// - [PROPOSÉ]: every other position, the sector outlines, the lanes, the speed
//   of the Tantalus, the fuel rates and the closed zones.
import { WORLDS } from './worlds-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';
const round1 = value => Math.round(value * 10) / 10;

/** [PROPOSÉ] cruise speed of the Tantalus, light-years per day: the Conestoga figure of the Colonial Marines
 * Technical Manual (1995, secondary source), taken as is for a ship of the same service. */
export const TANTALUS_CRUISE_LY_PER_DAY_V188 = 0.74;
export const TANTALUS_SPEED_SOURCE_V188 = t(
  'Vitesse du Tantalus [PROPOSÉ] : 0,74 année-lumière par jour, chiffre donné pour la classe Conestoga par le Colonial Marines Technical Manual (1995), source secondaire.',
  'Tantalus speed [PROPOSED]: 0.74 light-year per day, the figure given for the Conestoga class by the Colonial Marines Technical Manual (1995), a secondary source.');

// [PROPOSÉ] fuel rates per light-year, by kind of leg, and their floors.
export const JUMP_FUEL_RULES_V188 = Object.freeze({
  system: Object.freeze({ perLy: 0, min: 1 }), // same star: sublight transfer
  sector: Object.freeze({ perLy: 0.5, min: 2 }), // free jump inside a sector
  lane: Object.freeze({ perLy: 0.3, min: 3 }), // surveyed lane between two sector beacons
  direct: Object.freeze({ perLy: 1, min: 6 }) // off-lane burn: limited by the tank
});
/** [PROPOSÉ] a transfer between two bodies of the same system takes one day at sublight speed. */
export const SYSTEM_TRANSFER_DAYS_V188 = 1;

// —— Sectors: centre and radius in light-years (x to the right, y downwards), Sol at the origin. ——
const sector = (id, fr, en, x, y, radius, labels, color) => Object.freeze({ id, name: t(fr, en), x, y, radius, labels: Object.freeze(labels), color });
export const CHART_SECTORS_V188 = Object.freeze([
  sector('sol', 'Secteur Sol', 'Sol Sector', 0, 0, 5, ['Sol'], '#9fb8d8'),
  sector('zeta', 'Zeta Reticuli', 'Zeta Reticuli', 30, 25, 5, ['Zeta II Reticuli', 'Acheron orbit', 'Zeta route'], '#d0ae61'),
  sector('reach', 'Tantalus Reach', 'Tantalus Reach', 40.5, 33.5, 7.5, ['Tantalus Reach'], '#8fd5a2'),
  sector('kg348', 'Marche KG-348', 'KG-348 March', 24, 4, 4, ['KG-348'], '#b9a6d8'),
  sector('neroid', 'Secteur Neroid', 'Neroid Sector', 8, 30, 4, ['Neroidia'], '#c98a6a'),
  sector('frontier', 'Ligne de Frontière', 'Frontier Line', 24, 48, 6.5, ['Frontier Line'], '#7fc4c9'),
  sector('veil', 'Voile extérieur', 'Outer Veil', 56, 16, 6, ['Outer Veil'], '#a9c97f'),
  sector('spinward', 'Lointain Spinward', 'Far Spinward', 62, 44, 6, ['Far Spinward'], '#c9b37f'),
  sector('rim', 'Bordure extérieure', 'Outer Rim', 4, 58, 6, ['Outer Rim', 'Chigusa'], '#c97f9c'),
  sector('outer', 'Systèmes extérieurs', 'Outer Systems', -20, 14, 5, ['Outer Systems', 'Jackson System'], '#8f9fd5'),
  sector('deep', 'Espace profond', 'Deep Space', -10, -22, 4, ['Deep Space'], '#9a9a9a')
]);
const SECTOR_BY_ID = new Map(CHART_SECTORS_V188.map(entry => [entry.id, entry]));
const SECTOR_BY_LABEL = new Map(CHART_SECTORS_V188.flatMap(entry => entry.labels.map(label => [label, entry.id])));
export const chartSectorV188 = id => SECTOR_BY_ID.get(id) || null;

// —— Systems: the worlds that share a star. A generated world and its second-pass variant (« — Prime »,
// « — Reach »…) orbit the same star; LV-426, LV-223 and the Sulaco wreck share Zeta II Reticuli
// (DOCUMENTED for the two moons: *Alien*, *Prometheus*); Jackson's Star and Renaissance Station share the
// project's « Jackson System » (ADAPTED). ——
const SEED_COUNT = 32;
const SYSTEM_MERGES = Object.freeze({ 0: 'zeta-ii-reticuli', 1: 'zeta-ii-reticuli', 15: 'zeta-ii-reticuli', 11: 'jackson', 12: 'jackson' });
const SYSTEM_STAR_NAMES = Object.freeze({ 'zeta-ii-reticuli': 'Zeta II Reticuli', jackson: 'Jackson', 'sys-16': 'Sol', 'sys-65': 'TR-0' });
// Anchored positions (light-years). Zeta II Reticuli: 39 ly from Sol (DOCUMENTED distance, direction [PROPOSÉ]).
// The Nostromo's wreck lies on the « Zeta route », towards Sol [PROPOSÉ].
// The places of the annex campaigns carry their own position (annex-worlds-v188.js): anchored, they move nobody.
const SYSTEM_ANCHORS = Object.freeze({ 'sys-16': [0, 0], 'zeta-ii-reticuli': [30, 25], 'sys-04': [38.5, 31.5], 'sys-14': [26.4, 22],
  ...Object.fromEntries(WORLDS.flatMap((world, index) => Number.isFinite(world.chartV188?.x) ? [[`sys-${index + 1}`, [world.chartV188.x, world.chartV188.y]]] : [])) });
const GOLDEN = 2.399963229728653;

function systemIdOfIndex(index) {
  const shared = WORLDS[index].chartV188?.systemOf; // spec 016: a ship in orbit of a known world
  if (shared) return systemIdOfIndex(WORLDS.findIndex(world => world.id === shared));
  if (index >= 64) return `sys-${index + 1}`; // authored worlds (TR-0, spec 016): one system each
  const seed = index % SEED_COUNT;
  return SYSTEM_MERGES[seed] || `sys-${String(seed).padStart(2, '0')}`;
}
const baseName = name => String(name || '').split(/\s+—\s+/)[0];
// How a world is PICTURED on the chart, the system view, the orbit view and the title (presentation only,
// [PROPOSÉ] from each world's description): stations and ships by catalogue seed, and a surface for the
// worlds whose generated biome does not say what the description says. No world field is changed.
const STATION_SEEDS = new Set([3, 6, 7, 12, 13, 14, 15, 16]); // Sevastopol, Katanga, Station Orphée, Renaissance, Auriga, Nostromo, Sulaco, Gateway
const SURFACE_BY_SEED = Object.freeze({ 0: 'industrial', 1: 'badlands', 2: 'foundry', 4: 'oceanic', 5: 'jungle', 8: 'colony', 9: 'oceanic', 10: 'cryogenic', 11: 'industrial',
  17: 'colony', 18: 'industrial', 19: 'jungle', 20: 'jungle', 21: 'colony', 22: 'badlands', 23: 'jungle', 24: 'industrial', 25: 'jungle', 26: 'badlands', 27: 'colony',
  28: 'industrial', 29: 'badlands', 30: 'oceanic', 31: 'foundry' });
/** `{ kind: 'planet'|'station', surface }` of a world, for pictures only. */
export function worldBodyV188(worldId) {
  const index = WORLDS.findIndex(world => world.id === worldId), world = WORLDS[index];
  if (!world) return null;
  if (world.chartV188) return Object.freeze({ kind: world.chartV188.kind, surface: world.chartV188.surface }); // spec 016
  if (index >= 64) return Object.freeze({ kind: 'planet', surface: 'hive' }); // TR-0
  const seed = index % SEED_COUNT, station = STATION_SEEDS.has(seed) || /—\s+Station$/.test(world.name);
  return Object.freeze({ kind: station ? 'station' : 'planet', surface: SURFACE_BY_SEED[seed] || world.biomes?.[0] || 'industrial' });
}
const isStation = world => worldBodyV188(world.id)?.kind === 'station';

function buildChart() {
  const systems = new Map(), worldSystem = new Map();
  WORLDS.forEach((world, index) => {
    const id = systemIdOfIndex(index), sectorId = SECTOR_BY_LABEL.get(world.sector) || 'reach';
    if (!systems.has(id)) systems.set(id, { id, sectorId, worldIds: [], starName: SYSTEM_STAR_NAMES[id] || baseName(world.name).split(' / ')[0], hidden: Boolean(world.hiddenUntilV188) });
    const system = systems.get(id);
    system.worldIds.push(world.id); system.hidden = system.hidden && Boolean(world.hiddenUntilV188);
    worldSystem.set(world.id, id);
  });
  // Deterministic sunflower placement around each sector centre, in catalogue order; anchors keep their place.
  for (const entry of CHART_SECTORS_V188) {
    const members = [...systems.values()].filter(system => system.sectorId === entry.id);
    const free = members.filter(system => !SYSTEM_ANCHORS[system.id]);
    free.forEach((system, order) => {
      const radius = entry.radius * .86 * Math.sqrt((order + .7) / Math.max(1, free.length)), angle = order * GOLDEN + entry.x * .37 + entry.y * .11;
      system.x = round1(entry.x + Math.cos(angle) * radius); system.y = round1(entry.y + Math.sin(angle) * radius);
    });
    for (const system of members) if (SYSTEM_ANCHORS[system.id]) [system.x, system.y] = SYSTEM_ANCHORS[system.id];
  }
  for (const system of systems.values()) { Object.freeze(system.worldIds); Object.freeze(system); }
  return { systems, worldSystem };
}
const CHART = buildChart();
export const CHART_SYSTEMS_V188 = Object.freeze([...CHART.systems.values()]);
export const chartSystemV188 = id => CHART.systems.get(id) || null;
export const worldSystemIdV188 = worldId => CHART.worldSystem.get(worldId) || null;
export const worldSystemV188 = worldId => CHART.systems.get(CHART.worldSystem.get(worldId)) || null;
/** Position of a world on the chart, in light-years: `{ x, y, sectorId, systemId }` or null. */
export function worldChartPositionV188(worldId) {
  const system = worldSystemV188(worldId);
  return system ? Object.freeze({ x: system.x, y: system.y, sectorId: system.sectorId, systemId: system.id }) : null;
}
/** The whole position table, by world id (65 entries). */
export const WORLD_CHART_POSITIONS_V188 = Object.freeze(Object.fromEntries(WORLDS.map(world => [world.id, worldChartPositionV188(world.id)])));
export const CHART_BOUNDS_V188 = Object.freeze({ minX: -30, maxX: 72, minY: -30, maxY: 68 });

/** Distance between two worlds in light-years (one decimal); 0 inside a system; null when unknown. */
export function chartDistanceLyV188(originId, destinationId) {
  const a = worldChartPositionV188(originId), b = worldChartPositionV188(destinationId);
  if (!a || !b) return null;
  return a.systemId === b.systemId ? 0 : round1(Math.hypot(a.x - b.x, a.y - b.y));
}

// —— Lanes: surveyed corridors between the beacon systems of two sectors [PROPOSÉ]. The beacon of a sector
// is its first catalogued system; the stop-over is that system's first world. ——
const sectorHubSystem = sectorId => CHART_SYSTEMS_V188.find(system => system.sectorId === sectorId && !system.hidden) || null;
export const CHART_LANES_V188 = Object.freeze([
  ['sol', 'zeta'], ['sol', 'kg348'], ['sol', 'neroid'], ['sol', 'outer'], ['sol', 'deep'], ['zeta', 'kg348'], ['zeta', 'neroid'], ['zeta', 'reach'],
  ['zeta', 'frontier'], ['reach', 'frontier'], ['reach', 'veil'], ['reach', 'spinward'], ['neroid', 'rim'], ['frontier', 'rim'], ['kg348', 'veil']
].map(([a, b]) => Object.freeze({ id: `${a}--${b}`, sectors: Object.freeze([a, b]), systems: Object.freeze([sectorHubSystem(a).id, sectorHubSystem(b).id]) })));
export const sectorBeaconWorldIdV188 = sectorId => sectorHubSystem(sectorId)?.worldIds[0] || null;
const laneBetween = (systemA, systemB) => CHART_LANES_V188.find(lane => lane.systems.includes(systemA) && lane.systems.includes(systemB) && systemA !== systemB) || null;
/** True when the world orbits a sector beacon: the Tantalus may stop there even without an open route for operations. */
export function isLaneStopoverV188(worldId) {
  const systemId = worldSystemIdV188(worldId);
  return Boolean(systemId) && CHART_LANES_V188.some(lane => lane.systems.includes(systemId));
}

/**
 * One direct jump between two worlds: its kind, distance, duration and fuel.
 * kind: 'system' (same star), 'sector' (free jump inside a sector), 'lane' (beacon to beacon), 'direct' (off-lane).
 */
export function jumpLegV188(originId, destinationId) {
  const a = worldChartPositionV188(originId), b = worldChartPositionV188(destinationId);
  if (!a || !b || originId === destinationId) return null;
  const ly = chartDistanceLyV188(originId, destinationId);
  const kind = a.systemId === b.systemId ? 'system' : a.sectorId === b.sectorId ? 'sector' : laneBetween(a.systemId, b.systemId) ? 'lane' : 'direct';
  const rule = JUMP_FUEL_RULES_V188[kind];
  const days = kind === 'system' ? SYSTEM_TRANSFER_DAYS_V188 : Math.max(1, Math.ceil(ly / TANTALUS_CRUISE_LY_PER_DAY_V188));
  return Object.freeze({ kind, originId, destinationId, ly, days, fuel: Math.max(rule.min, Math.ceil(ly * rule.perLy)) });
}

/**
 * THE fuel cost of a jump (spec 015): the one function every caller uses. `save` is accepted so that a later
 * lot can apply ship modifiers without changing the callers; it is not read today. Null when a world is unknown.
 */
export function jumpFuelCostV188(save, originId, destinationId) {
  return jumpLegV188(originId, destinationId)?.fuel ?? null;
}
/** Days in hypersleep of the same direct jump; null when a world is unknown. */
export function jumpTravelDaysV188(originId, destinationId) {
  return jumpLegV188(originId, destinationId)?.days ?? null;
}
/** Off-lane range of the tank in light-years. */
export const tankRangeLyV188 = fuel => Math.max(0, Math.floor((Number(fuel) || 0) / JUMP_FUEL_RULES_V188.direct.perLy));

// —— Closed zones [PROPOSÉ]: a sector under seal until a story moment. They close the JUMP of the Tantalus;
// they do not touch the operations already opened on those worlds, nor the ship already inside. ——
const done = (save, id) => Array.isArray(save?.galaxy?.completedCampaignIds) && save.galaxy.completedCampaignIds.includes(id);
export const CLOSED_ZONES_V188 = Object.freeze([
  Object.freeze({ id: 'neroid-seal', sectorId: 'neroid', kind: 'quarantine', isOpen: save => done(save, 'special-archive-relay'),
    why: t('Secteur Neroid sous scellés de la compagnie : la fonderie de Fiorina 161 a été fermée et scellée. Aucun plan de vol n’y est accepté.',
      'Neroid Sector under company seal: the Fiorina 161 foundry was closed and sealed. No flight plan is accepted there.'),
    how: t('À faire : terminer « Le dernier relais » (QZ-18). Les archives du relais donnent au Tantalus le code de transit du secteur.',
      'To do: complete "The last relay" (QZ-18). The relay archives give the Tantalus the sector transit code.') }),
  Object.freeze({ id: 'deep-exclusion', sectorId: 'deep', kind: 'forbidden', isOpen: save => save?.storyCampaignV188?.act5?.phase === 'complete',
    why: t('Espace profond : zone d’exclusion militaire. ARGOS refuse de tracer une route sans autorisation de l’Administration coloniale.',
      'Deep Space: military exclusion zone. ARGOS refuses to plot a course without Colonial Administration clearance.'),
    how: t('À faire : conclure la campagne principale (Acte V). L’Administration lève alors l’interdiction pour le Tantalus.',
      'To do: conclude the main campaign (Act V). The Administration then lifts the ban for the Tantalus.') })
]);
/** The closed zone that forbids a jump to this world today, or null. */
export function closedZoneForWorldV188(save, worldId) {
  const position = worldChartPositionV188(worldId);
  if (!position) return null;
  return CLOSED_ZONES_V188.find(zone => zone.sectorId === position.sectorId && !zone.isOpen(save)) || null;
}

const unlocked = (save, worldId) => Array.isArray(save?.galaxy?.unlockedWorldIds) && save.galaxy.unlockedWorldIds.includes(worldId);
const worldById = id => WORLDS.find(world => world.id === id) || null;
/** Hidden worlds (TR-0) are off the chart until their campaign opens the route. */
export const isWorldOffChartV188 = (save, worldId) => Boolean(worldById(worldId)?.hiddenUntilV188) && !unlocked(save, worldId);
/** May the Tantalus enter this world's orbit as far as the chart is concerned (route open or beacon, zone open, on the chart)? */
export function isWorldEnterableV188(save, worldId) {
  return !isWorldOffChartV188(save, worldId) && !closedZoneForWorldV188(save, worldId) && (unlocked(save, worldId) || isLaneStopoverV188(worldId));
}

/**
 * Cheapest route in fuel from the orbit to a destination: free jumps inside a sector, lanes between beacons,
 * stop-overs only on worlds the Tantalus may enter. Returns `{ legs, fuel, days, ly, stopovers }` or null.
 * The off-lane direct jump is not part of the plotted route: `jumpLegV188` gives it.
 */
export function plotRouteV188(save, originId, destinationId) {
  const start = worldChartPositionV188(originId), goal = worldChartPositionV188(destinationId);
  if (!start || !goal || originId === destinationId) return null;
  const candidates = new Set([originId, destinationId]);
  for (const lane of CHART_LANES_V188) for (const systemId of lane.systems) {
    const stop = chartSystemV188(systemId).worldIds.find(id => isWorldEnterableV188(save, id));
    if (stop) candidates.add(stop);
  }
  const nodes = [...candidates], cost = new Map(nodes.map(id => [id, Infinity])), previous = new Map(), open = new Set(nodes);
  cost.set(originId, 0);
  while (open.size) {
    let current = null;
    for (const id of open) if (current === null || cost.get(id) < cost.get(current)) current = id;
    if (current === null || cost.get(current) === Infinity) break;
    open.delete(current);
    if (current === destinationId) break;
    for (const next of open) {
      const leg = jumpLegV188(current, next);
      if (!leg || leg.kind === 'direct') continue;
      // A small per-jump weight keeps the route short when two paths cost the same fuel.
      const total = cost.get(current) + leg.fuel + .01;
      if (total < cost.get(next)) { cost.set(next, total); previous.set(next, current); }
    }
  }
  if (!previous.has(destinationId)) return null;
  const legs = [];
  for (let at = destinationId; at !== originId; at = previous.get(at)) legs.unshift(jumpLegV188(previous.get(at), at));
  return Object.freeze({ legs: Object.freeze(legs), fuel: legs.reduce((sum, leg) => sum + leg.fuel, 0), days: legs.reduce((sum, leg) => sum + leg.days, 0),
    ly: round1(legs.reduce((sum, leg) => sum + leg.ly, 0)), stopovers: Object.freeze(legs.slice(0, -1).map(leg => leg.destinationId)) });
}

const LEG_KIND_TEXT = Object.freeze({
  system: t('transfert dans le système', 'in-system transfer'), sector: t('saut libre dans le secteur', 'free jump inside the sector'),
  lane: t('couloir de saut balisé', 'surveyed jump lane'), direct: t('saut direct hors couloir', 'off-lane direct jump')
});
export const legKindTextV188 = (kind, language = 'fr') => LEG_KIND_TEXT[kind]?.[L(language)] || '';

/**
 * Everything the map shows before departure for one destination: the direct jump, the plotted route with its
 * stop-overs, the tank, the range, and which of the two the navigation recommends.
 */
export function routeSummaryV188(save, originId, destinationId) {
  const direct = jumpLegV188(originId, destinationId);
  if (!direct) return null;
  const fuel = Math.max(0, Number(save?.galaxy?.resources?.fuel) || 0);
  const route = plotRouteV188(save, originId, destinationId);
  const staged = route && route.legs.length > 1 ? route : null;
  return Object.freeze({ direct, route: staged, tank: fuel, tankAfter: fuel - direct.fuel, rangeLy: tankRangeLyV188(fuel),
    directAffordable: fuel >= direct.fuel, nextStopId: staged ? staged.legs[0].destinationId : null,
    recommended: staged && (staged.fuel < direct.fuel || !(fuel >= direct.fuel)) ? 'route' : 'direct' });
}

// —— Franchise landmarks: markers that cannot be visited and open an archive card. Positions are [PROPOSÉ]
// unless stated; every card separates what is documented, what the project adapts and what is to define. ——
// `pin`: pixel offset of the marker from its chart point, so a marker never covers the worlds of a system it shares.
const landmark = (id, name, x, y, sectorId, card, pin = [0, 0]) => Object.freeze({ id, name, x, y, sectorId, pin: Object.freeze(pin), ...card });
export const CHART_LANDMARKS_V188 = Object.freeze([
  landmark('sol', 'Sol · Terre', 0, 0, 'sol', {
    title: t('Sol · la Terre', 'Sol · Earth'),
    documented: t('Monde d’origine. La station Gateway est en orbite terrestre ; Ripley y est recueillie après cinquante-sept ans de dérive (Aliens, 1986).',
      'Homeworld. Gateway Station is in Earth orbit; Ripley is brought there after fifty-seven years adrift (Aliens, 1986).'),
    adapted: t('Dans le projet, seule la station Gateway figure au catalogue des mondes. La Terre n’est pas un lieu de jeu.',
      'In the project, only Gateway Station is in the world catalogue. Earth is not a place of play.'),
    toDefine: t('Rien : origine de la carte.', 'Nothing: the origin of the chart.'),
    source: t('Aliens (1986).', 'Aliens (1986).') }, [-30, -30]),
  landmark('lv-426', 'LV-426 · Acheron', 30, 25, 'zeta', {
    title: t('Zeta II Reticuli · LV-426 « Acheron »', 'Zeta II Reticuli · LV-426 "Acheron"'),
    documented: t('Le Nostromo s’y pose en 2122 et son équipage y trouve l’épave et les œufs (Alien, 1979). La colonie de Hadley’s Hope y est détruite en 2179 avec son processeur atmosphérique (Aliens, 1986). Distance à la Terre : 39 années-lumière (Colonial Marines Technical Manual, 1995, source secondaire).',
      'The Nostromo lands there in 2122 and its crew finds the derelict and the eggs (Alien, 1979). The Hadley’s Hope colony is destroyed there in 2179 with its atmosphere processor (Aliens, 1986). Distance from Earth: 39 light-years (Colonial Marines Technical Manual, 1995, secondary source).'),
    adapted: t('Dans le projet, Acheron est un monde du catalogue où des opérations se jouent ; ce repère n’est que la fiche d’archive.',
      'In the project, Acheron is a catalogue world where operations are played; this marker is only the archive card.'),
    toDefine: t('La direction de Zeta II Reticuli sur la carte (seule la distance est documentée).', 'The bearing of Zeta II Reticuli on the chart (only the distance is documented).'),
    source: t('Alien (1979) ; Aliens (1986) ; Colonial Marines Technical Manual (1995).', 'Alien (1979); Aliens (1986); Colonial Marines Technical Manual (1995).') }, [36, -34]),
  landmark('fiorina-161', 'Fiorina 161', 8, 30, 'neroid', {
    title: t('Fiorina « Fury » 161', 'Fiorina "Fury" 161'),
    documented: t('Fonderie et pénitencier de Weyland-Yutani. La capsule de survie du Sulaco s’y écrase ; l’établissement est ensuite fermé et scellé (Alien³, 1992).',
      'A Weyland-Yutani foundry and prison. The Sulaco’s escape vehicle crashes there; the facility is then closed and sealed (Alien³, 1992).'),
    adapted: t('Dans le projet, Fiorina 161 est un monde du catalogue ; le secteur reste sous scellés jusqu’aux archives du relais QZ-18.',
      'In the project, Fiorina 161 is a catalogue world; the sector stays sealed until the QZ-18 relay archives.'),
    toDefine: t('Sa position et sa distance : aucune source retenue ne les donne.', 'Its position and distance: no retained source gives them.'),
    source: t('Alien³ (1992).', 'Alien³ (1992).') }, [-34, -30]),
  landmark('thedus', 'Thedus', 38, 13, 'zeta', {
    title: t('Thedus', 'Thedus'),
    documented: t('Point de départ du remorqueur Nostromo et de sa raffinerie avant l’escale sur LV-426. Le nom vient du scénario et de la novélisation d’Alien (1979) ; il n’est pas montré à l’écran [À VÉRIFIER].',
      'Port of departure of the towing vehicle Nostromo and its refinery before the stop at LV-426. The name comes from the script and the novelisation of Alien (1979); it is not shown on screen [TO VERIFY].'),
    adapted: t('Dans le projet : simple repère de carte, sans orbite ni opération.', 'In the project: a chart marker only, with no orbit and no operation.'),
    toDefine: t('Sa position, sa distance et sa nature exacte.', 'Its position, its distance and its exact nature.'),
    source: t('Alien (1979), scénario et novélisation (source secondaire).', 'Alien (1979), script and novelisation (secondary source).') }),
  landmark('origae-6', 'Origae-6', 66, 60, 'spinward', {
    title: t('Origae-6', 'Origae-6'),
    documented: t('Destination du vaisseau de colonisation Covenant et de ses deux mille colons en hypersommeil (Alien: Covenant, 2017).',
      'Destination of the colony ship Covenant and its two thousand colonists in hypersleep (Alien: Covenant, 2017).'),
    adapted: t('Dans le projet : simple repère de carte, hors de portée des routes du Tantalus.', 'In the project: a chart marker only, beyond the routes of the Tantalus.'),
    toDefine: t('Sa position et ce qu’il est advenu de la colonie.', 'Its position and what became of the colony.'),
    source: t('Alien: Covenant (2017).', 'Alien: Covenant (2017).') }),
  // Review 2026-12-05: placed about 37 ly from Sol (its real distance, quoted on the card), not 16 ly as before.
  landmark('arcturus', 'Arcturus', -28, -24, 'sol', {
    title: t('Arcturus', 'Arcturus'),
    documented: t('Étoile réelle, à environ 37 années-lumière du Soleil. Les marines du Sulaco évoquent une permission « arcturienne » (Aliens, 1986).',
      'A real star, about 37 light-years from the Sun. The Sulaco’s marines mention an "Arcturian" shore leave (Aliens, 1986).'),
    adapted: t('Dans le projet : simple repère de carte. Sa position sur cette projection est indicative.', 'In the project: a chart marker only. Its position on this projection is indicative.'),
    toDefine: t('Ce qui s’y trouve.', 'What is there.'),
    source: t('Aliens (1986) ; distance astronomique réelle.', 'Aliens (1986); real astronomical distance.') })
]);
export const chartLandmarkV188 = id => CHART_LANDMARKS_V188.find(entry => entry.id === id) || null;
// RM-5 (owner decision 2026-12-05): what the player reads when opening a landmark is the Tantalus's navigation log, in
// the universe's voice. The card above (documented / adapted / to define / source / position) stays the developer and
// documentation record (docs, tests); it no longer reaches the player's screen. Same facts as the « documented » line,
// without the film citations; nothing the card marks « to define » is asserted here.
export const LANDMARK_LOGS_V188 = Object.freeze({
  sol: t('Système d’origine. La station Gateway tient l’orbite terrestre. Aucune opération du Tantalus n’est autorisée dans ce système.',
    'Home system. Gateway Station holds Earth orbit. No Tantalus operation is authorised in this system.'),
  'lv-426': t('Zeta II Reticuli, à 39 années-lumière de Sol. Le Nostromo s’y est posé en 2122 ; la colonie de Hadley’s Hope y a été perdue en 2179 avec son processeur atmosphérique. Le relevé ne donne pas de cap fiable.',
    'Zeta II Reticuli, 39 light-years from Sol. The Nostromo set down there in 2122; the Hadley’s Hope colony was lost there in 2179 with its atmosphere processor. The survey gives no reliable bearing.'),
  'fiorina-161': t('Ancienne fonderie et pénitencier de Weyland-Yutani. Une capsule du Sulaco s’y est écrasée ; l’établissement a été fermé et scellé. Position non reportée au registre.',
    'Former Weyland-Yutani foundry and prison. An escape vehicle from the Sulaco crashed there; the facility was closed and sealed. Position not entered in the register.'),
  thedus: t('Port d’attache inscrit au registre du remorqueur Nostromo et de sa raffinerie avant l’escale de LV-426. Aucune route du Tantalus n’y mène.',
    'Home port entered in the register of the towing vehicle Nostromo and its refinery before the LV-426 stop. No Tantalus route leads there.'),
  'origae-6': t('Destination du vaisseau de colonisation Covenant et de ses deux mille colons en hypersommeil. Hors de portée des routes du Tantalus ; aucune nouvelle de la colonie.',
    'Destination of the colony ship Covenant and its two thousand colonists in hypersleep. Beyond the routes of the Tantalus; no word from the colony.'),
  arcturus: t('Étoile à environ 37 années-lumière de Sol. Les marines y situent leurs permissions « arcturiennes ». Aucune escale prévue.',
    'A star about 37 light-years from Sol. Marines place their "Arcturian" shore leave there. No stop planned.')
});
/** The player's archive entry for a landmark (title, navigation log, status line), in one language. */
export function landmarkLogV188(id, language = 'fr') {
  const entry = chartLandmarkV188(id), lang = L(language), log = LANDMARK_LOGS_V188[id];
  if (!entry || !log) return null;
  return Object.freeze({ id: entry.id, title: entry.title[lang], log: log[lang],
    status: lang === 'en' ? 'OFF ROUTE · NAVIGATION RECORD' : 'HORS ROUTE · FICHE DE NAVIGATION' });
}
/** The archive card of a landmark in one language. */
export function landmarkCardV188(id, language = 'fr') {
  const entry = chartLandmarkV188(id), lang = L(language);
  if (!entry) return null;
  return Object.freeze({ id: entry.id, name: entry.name, title: entry.title[lang], documented: entry.documented[lang], adapted: entry.adapted[lang],
    toDefine: entry.toDefine[lang], source: entry.source[lang],
    position: lang === 'en' ? 'Position on the chart: proposed by the project, not a 1:1 reproduction.' : 'Position sur la carte : proposée par le projet, pas une reproduction 1:1.',
    labels: lang === 'en' ? { documented: 'DOCUMENTED', adapted: 'PROJECT ADAPTATION', toDefine: 'TO DEFINE', source: 'SOURCE', visit: 'NOT A DESTINATION · ARCHIVE ONLY' }
      : { documented: 'DOCUMENTÉ', adapted: 'ADAPTATION DU PROJET', toDefine: 'À DÉFINIR', source: 'SOURCE', visit: 'PAS UNE DESTINATION · ARCHIVE SEULEMENT' } });
}

/** The bodies of a system, for the close view: `{ worldId, name, kind: 'planet'|'station', orbit }`. */
export function systemBodiesV188(systemId, { includeHidden = false, save = null } = {}) {
  const system = chartSystemV188(systemId);
  if (!system) return [];
  return system.worldIds.map(worldById).filter(world => world && (includeHidden || !isWorldOffChartV188(save, world.id)))
    .map((world, index) => Object.freeze({ worldId: world.id, name: world.name, kind: isStation(world) ? 'station' : 'planet', orbit: index + 1 }));
}
