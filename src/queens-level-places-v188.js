// V188 — places of the dedicated levels of « La Saison des Reines », arcs 2 and 3 (bible §14.5, §14.6;
// spec 011, T106), measured on the generated levels (mission-levels-v52.js) the six missions already
// use: `colony-multiroute` (2.1), `planet-exterior` (2.2, 2.4, 3.1) and `ship-interior-vertical` (2.5, 3.2).
// Pure: reads platforms, anchors, doors and ladders; never moves geometry. Every interaction point stands
// on a real floor of the template (1 m ≈ 51 px). Offsets are [PROPOSÉ] placements; the geometry is existing.
//
// The templates, read as the campaign's places [PROPOSÉ]:
// - colony template = the Gorge-Seize relay tower: street level is the relay deck between its two storm
//   shutters (the template gates), the upper storey the antenna gallery, the lower one the rock galleries;
// - planet template = a canyon (Echo Basin) or the resin crust (TR-0): the surface route in the middle,
//   the ridge route above (ledges, bone ridge), the cave route below (rock galleries, crust vents);
// - ship template = an interior on three decks: the relay tower's core (2.5), Ombelle Base (3.2).
import { stationPlacesV188 } from './station-level-places-v188.js';

const list = value => Array.isArray(value) ? value : [];
const round = value => Math.round(Number(value) || 0);
const frozen = value => Object.freeze(value);
const platform = (engine, id) => list(engine?.platforms).find(entry => entry.id === `node-platform-${id}`) || null;
const centreOf = (engine, id, fallback) => { const p = platform(engine, id); return p ? round(p.x + p.w / 2) : fallback; };
const door = (engine, id) => list(engine?.doors).find(entry => entry.id === id) || null;
const ladder = (engine, id) => list(engine?.ladders).find(entry => entry.id === id) || null;

/** The three walking routes of the planet template, by platform id (node platforms and the steps of their edges). */
export const QUEENS_PLANET_ROUTES_V188 = frozen({
  surface: /^(node-platform-planet-(spawn|valley|surface-[abc]|ruin|beacon|extraction)|planet-e0[1-7]-step-\d+)$/,
  ridge: /^(node-platform-planet-ridge-(entry|[abc])|planet-e(09|10|11)-step-\d+|planet-e12-from-approach|planet-e19-to-approach)$/,
  cave: /^(node-platform-planet-cave-(entry|[abc])|planet-e1[4-6]-step-\d+|planet-e17-from-approach)$/
});
/** A route as a deck: its x range, whether a point is supported, and its floor height there (the routes are sloped). */
export function queensRouteDeckV188(engine, route) {
  const pattern = QUEENS_PLANET_ROUTES_V188[route];
  const surfaces = list(engine?.platforms).filter(entry => pattern?.test(String(entry.id)) && entry.w > 0 && Number.isFinite(entry.y));
  if (!surfaces.length) return null;
  // `half`: half the width of a body standing there (it rests on the highest floor it overlaps).
  const under = (x, half = 0) => surfaces.filter(entry => x + half >= entry.x && x - half <= entry.x + entry.w);
  return frozen({ route, x0: round(Math.min(...surfaces.map(entry => entry.x)) + 40), x1: round(Math.max(...surfaces.map(entry => entry.x + entry.w)) - 40),
    supported: x => under(x).length > 0,
    floorAt: (x, half = 0) => { const hits = under(x, half); return hits.length ? Math.min(...hits.map(entry => entry.y)) : null; } });
}
/** The route a marine stands on (feet within 40 px of its floor), or null. */
export function queensRouteOfV188(engine, actor) {
  if (!actor) return null;
  const x = actor.x + (actor.w || 0) / 2, y = actor.y + (actor.h || 0);
  for (const route of ['ridge', 'surface', 'cave']) {
    const floor = queensRouteDeckV188(engine, route)?.floorAt(x);
    if (floor !== null && floor !== undefined && Math.abs(floor - y) < 40) return route;
  }
  return null;
}

function planetPlaces(engine) {
  const anchors = engine?.missionLevelRuntime?.anchors || {};
  const node = (id, fallback) => { const p = platform(engine, id); return frozen({ x: p ? round(p.x + p.w / 2) : fallback[0], y: p ? round(p.y) : fallback[1], x0: p ? round(p.x) : fallback[0] - 125, x1: p ? round(p.x + p.w) : fallback[0] + 125 }); };
  const nodes = frozen({ valley: node('planet-valley', [660, 475]), surfaceA: node('planet-surface-a', [1257, 426]), surfaceB: node('planet-surface-b', [1943, 390]),
    ruin: node('planet-ruin', [2708, 429]), surfaceC: node('planet-surface-c', [3490, 377]), beacon: node('planet-beacon', [4195, 450]),
    ridgeEntry: node('planet-ridge-entry', [653, 297]), ridgeA: node('planet-ridge-a', [1291, 250]), ridgeB: node('planet-ridge-b', [2211, 215]), ridgeC: node('planet-ridge-c', [3210, 258]),
    caveEntry: node('planet-cave-entry', [1247, 544]), caveB: node('planet-cave-b', [2709, 547]) });
  return frozen({ template: 'planet-exterior', drop: round(anchors.spawn?.x ?? 180), dropY: round(anchors.spawn?.y ?? 480), extraction: round(anchors.extraction?.x ?? 4920), nodes, doors: frozen({}) });
}

/** 2.1 « Relais Gorge-Seize »: the relay deck between its two storm shutters. */
export function queensRelayPlacesV188(engine) {
  const anchors = engine?.missionLevelRuntime?.anchors || {}, floorY = round(anchors.spawn?.y ?? 636);
  const west = door(engine, 'colony-main-gate'), east = door(engine, 'security-gate');
  const relay = centreOf(engine, 'colony-plaza', 1948);
  return frozen({ template: 'colony-multiroute', floorY, drop: round(anchors.spawn?.x ?? 180), extraction: round(anchors.extraction?.x ?? 4920),
    doors: frozen({ west, east }),
    foreman: frozen({ x: relay - 90, y: floorY }), // the Gorge-Seize foreman and his miners, by the relay
    relay: frozen({ x: relay + 40, y: floorY }), // shutter console: west lever at x − 30, east lever at x + 30
    // Where a pack walks in: outside each shutter (outer side of the template gates), on the relay deck.
    packs: frozen({ west: west ? round(west.x - 150) : relay - 1160, east: east ? round(east.x + east.w + 120) : relay + 1290 }),
    deck: frozen({ x0: 95, x1: round((anchors.extraction?.x ?? 4920) - 60) })
  });
}

/** 2.2 « Le sol qui s’ouvre »: the miners' convoy on the canyon floor, from the valley to the cave town gate. */
export function queensGroundPlacesV188(engine) {
  const p = planetPlaces(engine), n = p.nodes;
  // Reinforced slabs [PROPOSÉ]: the six node floors of the surface route; the rock between them is soft.
  const slabs = frozen([n.valley, n.surfaceA, n.surfaceB, n.ruin, n.surfaceC, n.beacon].map(entry => frozen({ x0: entry.x0, x1: entry.x1 })));
  return frozen({ ...p, slabs, convoyStart: n.valley.x - 20, lead: frozen({ x: n.valley.x - 75 }), midway: n.ruin.x, town: n.beacon.x,
    safeUntil: p.drop + 900 }); // no breach inside the insertion safe zone
}

/** 2.4 « La Reine volante »: the ledges of the needle (ridge route) up to the eyrie. */
export function queensEyriePlacesV188(engine) {
  const p = planetPlaces(engine), n = p.nodes;
  const arenaFloor = list(engine?.platforms).find(entry => entry.id === 'planet-e12-from-approach');
  const arena = arenaFloor ? frozen({ x0: round(arenaFloor.x), x1: round(arenaFloor.x + arenaFloor.w), y: round(arenaFloor.y) }) : frozen({ x0: n.ridgeC.x - 34, x1: n.ridgeC.x + 949, y: n.ridgeC.y });
  const descent = ladder(engine, 'planet-e12');
  return frozen({ ...p, climb: frozen({ x: round(ladder(engine, 'planet-e08')?.x ?? 657) }), start: frozen({ x: n.ridgeEntry.x, y: n.ridgeEntry.y }),
    // Three nests hung under the overhangs of the ledges [PROPOSÉ].
    nests: frozen([frozen({ id: 'nest-1', x: n.ridgeA.x }), frozen({ id: 'nest-2', x: n.ridgeB.x + 60 }), frozen({ id: 'nest-3', x: round((n.ridgeB.x + n.ridgeC.x) / 2 + 90) })]),
    // The Queen lands at the far end of the eyrie; the gate that calls her is 1 300 px before that end (safe zone, her width).
    arena, eyrieGate: arena.x1 - 1300, queenAt: arena.x1 - 80, descent: frozen({ id: 'planet-e12', edgeId: 'planet-e12', x: round(descent?.x ?? arena.x1 - 34) }) });
}

/** 3.1 « Atterrissage sur la peau »: the resin crust, its membranes, and the buried hatch of Ombelle Base. */
export function queensSkinPlacesV188(engine) {
  const p = planetPlaces(engine), n = p.nodes, mid = (a, b) => round((a + b) / 2);
  return frozen({ ...p, marker: frozen({ x: n.ruin.x - 60 }), hatch: frozen({ x: n.beacon.x - 40 }),
    // Three resonant membranes across the direct surface route [PROPOSÉ]; the bone ridge and the crust vents avoid them.
    membranes: frozen([mid(n.surfaceA.x1, n.surfaceB.x0), mid(n.ruin.x1, n.surfaceC.x0), mid(n.surfaceC.x1, n.beacon.x0)].map((x, index) => frozen({ id: `membrane-${index + 1}`, x0: x - 90, x1: x + 90 }))),
    pores: frozen([n.surfaceB.x, n.surfaceC.x, n.beacon.x + 300]) });
}

/** 2.5 « La carte des lignées »: the core of the relay tower, on the ship template's decks. */
export function queensTowerPlacesV188(engine) {
  const s = stationPlacesV188(engine), { x, decks } = s;
  return frozen({ ...s, breakers: frozen([frozen({ id: 'gallery', x: x.service + 60, y: decks.mid }), frozen({ id: 'antenna', x: x.hull + 40, y: decks.top })]),
    registry: frozen({ x: x.bridge - 130, y: decks.top }) });
}

/** 3.2 « Base Ombelle »: the buried research station, on the ship template's decks. */
export function queensOmbellePlacesV188(engine) {
  const s = stationPlacesV188(engine), { x, decks } = s;
  return frozen({ ...s, resin: frozen({ x: x.dockDoor - 60, y: decks.low }), power: frozen({ x: x.cargoDoor - 150, y: decks.low }), // in the casket dock, before the bulkhead it powers
    journals: frozen([frozen({ id: 'lab', x: x.crew - 90, y: decks.mid }), frozen({ id: 'manifest', x: x.aftLow - 60, y: decks.low }), frozen({ id: 'coldroom', x: x.junction - 150, y: decks.mid })]),
    registers: frozen({ x: x.bridge - 130, y: decks.top }) });
}

export function queensLevelPlacesV188(engine, campaignId) {
  return { 'queens-2-1-relais': queensRelayPlacesV188, 'queens-2-2-sol': queensGroundPlacesV188, 'queens-2-4-aire': queensEyriePlacesV188,
    'queens-2-5-carte': queensTowerPlacesV188, 'queens-3-1-peau': queensSkinPlacesV188, 'queens-3-2-ombelle': queensOmbellePlacesV188 }[campaignId]?.(engine) || null;
}
