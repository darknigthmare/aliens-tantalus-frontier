/**
 * Authored Tantalus cutaway, inspired by the owner's Sulaco section reference.
 * These are presentation envelopes around the existing walkable decks, not a
 * canonical Sulaco plan and not a second collision or save coordinate system.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};

export const TANTALUS_HULL_WORLD_V193 = freeze({
  worldWidth: 5120, roomWidth: 1280, logicalWidth: 1280, logicalHeight: 720,
  floorY: 624, cameraMargin: 180,
  orientation: { bow: 'west', stern: 'east' },
  source: 'owner-supplied-sulaco-cutaway-reference',
  coordinatePolicy: 'existing-room-and-save-coordinates'
});

const definitions = [
  // Keep the full jump and sprite envelope above the high service landings.
  // Cryo's three near-floor capsules (and their shadows) reach y700.
  { id: 'command', top: 0, endTop: 128, bottom: 706, outerTop: -52,
    rooms: [
      ['bridge', 'navigation'], ['briefing', 'operations'],
      ['combat-information', 'tactical-control'], ['cryo-bay', 'cryosleep']
    ] },
  { id: 'habitat', top: 0, endTop: 120, bottom: 672, outerTop: -56,
    rooms: [
      ['crew-quarters', 'accommodation'], ['mess', 'crew-services'],
      ['medical', 'medical-care'], ['science-lab', 'science']
    ] },
  { id: 'industrial', top: 0, endTop: 112, bottom: 672, outerTop: -52,
    rooms: [
      ['quarantine', 'containment'], ['armory', 'equipment'],
      ['workshop', 'maintenance'], ['vehicle-bay', 'vehicle-logistics']
    ] },
  // The hangar's observation deck begins at x70; its end bevel also leaves
  // the jumping sprite visible when the player drifts toward the west wall.
  { id: 'engineering', top: 0, endTop: 64, bottom: 712, flatKeel: true, outerTop: -48,
    rooms: [
      ['dropship-hangar', 'flight-operations'], ['reactor', 'power-generation'],
      ['life-support', 'environmental-systems'], ['sensor-array', 'sensors']
    ] }
];

const mix = (a, b, ratio) => a + (b - a) * ratio;
const intermediate = (inner, outer, ratio) => inner.map((point, index) => ({
  x: mix(point.x, outer[index].x, ratio),
  y: mix(point.y, outer[index].y, ratio)
}));

/** An inclusive membership test for the convex, clockwise screen-space loops. */
export function pointInTantalusHullV193(point, polygon) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)
    || !Array.isArray(polygon) || polygon.length < 3) return false;
  let sign = 0;
  for (let index = 0; index < polygon.length; index += 1) {
    const a = polygon[index], b = polygon[(index + 1) % polygon.length];
    const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
    if (Math.abs(cross) < 1e-7) continue;
    const nextSign = Math.sign(cross);
    if (sign && nextSign !== sign) return false;
    sign = nextSign;
  }
  return true;
}

function makeLayout(definition, deckIndex) {
  const { id: deckId, top, endTop, bottom, outerTop } = definition;
  // Unlike a frontal deck, the hangar can be walked right up to z=-80 at
  // either side wall. A beveled inner keel would cut off feet and shadows.
  const cornerBottom = definition.flatKeel ? bottom : bottom - 32;
  const inner = [
    { x: 0, y: endTop }, { x: 128, y: top },
    { x: 4992, y: top }, { x: 5120, y: endTop },
    { x: 5120, y: cornerBottom }, { x: 5056, y: bottom },
    { x: 64, y: bottom }, { x: 0, y: cornerBottom }
  ];
  const outer = [
    { x: -140, y: endTop - 28 }, { x: -44, y: outerTop },
    { x: 5036, y: outerTop }, { x: 5260, y: endTop - 28 },
    { x: 5260, y: bottom - 8 }, { x: 5168, y: bottom + 42 },
    { x: -48, y: bottom + 42 }, { x: -140, y: bottom - 8 }
  ];
  const structure = intermediate(inner, outer, .32);
  const armor = intermediate(inner, outer, .76);
  // Only ceiling and keel bands have transverse ribs. They never cross a
  // playable room, landing, door or the hangar's depth navigation surface.
  const ribs = [];
  for (let x = 256; x < 4992; x += 256) {
    ribs.push({ id: `ceiling-${x}`, from: { x, y: top - 2 }, to: { x: x + 12, y: outerTop + 6 } });
    ribs.push({ id: `keel-${x}`, from: { x, y: bottom + 2 }, to: { x: x + 12, y: bottom + 36 } });
  }
  const sectors = definition.rooms.map(([roomId, role], index) => ({
    roomId, role, index, xStart: index * 1280, xEnd: (index + 1) * 1280,
    previousRoomId: definition.rooms[index - 1]?.[0] ?? null,
    nextRoomId: definition.rooms[index + 1]?.[0] ?? null
  }));
  return freeze({
    ...TANTALUS_HULL_WORLD_V193, deckId, deckIndex,
    inner, structure, armor, outer, innerPolygon: inner, outerPolygon: outer,
    layers: [
      { id: 'outer-skin', polygon: outer, color: '#b5c3c4' },
      { id: 'armor', polygon: armor, color: '#52646d' },
      { id: 'structure', polygon: structure, color: '#243840' }
    ],
    ribs, sectors,
    corridor: { xStart: 24, xEnd: 5096, floorY: 624 },
    bounds: { x: -140, y: outerTop, w: 5400, h: bottom + 42 - outerTop }
  });
}

export const TANTALUS_HULL_LAYOUTS_V193 = freeze(definitions.map(makeLayout));

/** Returns null for a foreign location, rather than borrowing Tantalus art. */
export function getTantalusHullLayoutV193(deck) {
  if (Number.isInteger(deck)) return TANTALUS_HULL_LAYOUTS_V193[deck] ?? null;
  return TANTALUS_HULL_LAYOUTS_V193.find(layout => layout.deckId === deck) ?? null;
}
