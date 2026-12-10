/** Authored passive placements around the native Tantalus circulation.
 * Coordinates are project blockout measurements, not franchise dimensions.
 * Active doors, ladders, lifts, mattress collider and saved poses stay native.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const TANTALUS_INTERIOR_LAYOUT_V195 = freeze({
  schema: 195,
  'cryo-bay': {
    roomId: 'cryo-bay', deckIndex: 0, plane: 'rear-service', floorY: 624,
    paintBounds: { x: 3952, y: 186, w: 1164, h: 438 },
    terminalStoreReview: { replacedReservation: 'east-transition', reason: 'terminal-hull-wall-without-a-door',
      storageFromX: 5039, storageToX: 5116, hullMargin: { x: 5116, y: 186, w: 4, h: 438 } },
    capsules: [
      { number: 1, x: 3960, w: 117, supportY: 624, supportId: 'native-main-floor' },
      { number: 2, x: 4400, w: 117, supportY: 624, supportId: 'native-main-floor' },
      { number: 4, x: 4518, w: 117, supportY: 376, supportId: 'cryo-high' }
    ],
    station: { x: 4606, w: 22, h: 46, supportY: 624, supportId: 'native-main-floor', capsuleNumber: 3 },
    traversalPatch: { vents: { 'cryo-vent': { x: 4640 } } },
    furnishings: {
      'stasis-supplies': { x: 5039, supportY: 624, supportId: 'native-main-floor', support: 'rear-floor' },
      'stasis-used-linen-return': { x: 5046, y: 520, supportId: 'native-rear-wall', support: 'rear-wall', wallAttachment: true },
      'stasis-oxygen-reserve': { x: 5090, supportY: 624, supportId: 'native-main-floor', support: 'rear-floor' },
      'stasis-emergency-kit': { x: 4790, y: 512, supportId: 'native-rear-wall', support: 'rear-wall', wallAttachment: true }
    },
    retained: ['capsule03-native-prop-and-mattress', 'wake-pose', 'capsule03-head-station', 'stasis-clean-linen-cart', 'escape-pods-door', 'cryo-floor', 'cryo-tier', 'cryo-vent-id', 'hub-aft-lift'],
    reason: 'Separate the sleeping bank, escape doorway, climbing columns and aft lift; store supplies in the real terminal corner with explicit floor and wall supports.'
  }
});

/** Apply at the shared native traversal factory, so the real hatch renderer,
 * entry lookup and V142 return mount all receive the same physical move.
 * The graph node/edge/portal identities and saved transit state are unchanged. */
export function reviseTantalusInteriorTraversalV195(deckIndex, geometry) {
  if (deckIndex !== 0 || !Array.isArray(geometry?.vents)) return geometry;
  const patch = TANTALUS_INTERIOR_LAYOUT_V195['cryo-bay'].traversalPatch.vents;
  if (!geometry.vents.some(vent => Object.hasOwn(patch, vent.id))) return geometry;
  return { ...geometry, vents: geometry.vents.map(vent => Object.hasOwn(patch, vent.id)
    ? { ...vent, ...patch[vent.id] } : vent), interiorLayoutVersion: 195 };
}

export function getTantalusInteriorLayoutV195(roomId) {
  const id = typeof roomId === 'string' ? roomId : roomId?.id;
  const layout = id && Object.hasOwn(TANTALUS_INTERIOR_LAYOUT_V195, id) ? TANTALUS_INTERIOR_LAYOUT_V195[id] : null;
  return layout?.roomId === id ? layout : null;
}

/** Only the three noninteractive closed beds are relocated. Their original
 * identifiers, canopy state and intrinsic dimensions remain available. */
export function placeTantalusClosedCapsuleV195(capsule, roomId = 'cryo-bay') {
  const layout = getTantalusInteriorLayoutV195(roomId);
  const placement = !capsule?.open && capsule?.row === 'front' && layout?.capsules.find(item => item.number === capsule.number);
  if (!placement) return capsule;
  return { ...capsule, x: placement.x, y: placement.supportY - capsule.h, feetY: placement.supportY,
    interiorLayoutVersion: 195, supportId: placement.supportId, physicalGeometryChanged: false };
}

export function getTantalusCryoStationV195(original) {
  if (!original) return original;
  const station = TANTALUS_INTERIOR_LAYOUT_V195['cryo-bay'].station;
  return { ...original, x: station.x, supportY: station.supportY, supportId: station.supportId };
}

/** Reserve the actual closed-bed bodies and station for later passive layers.
 * They never become movement blockers or interaction sockets. */
export function getTantalusInteriorReservationsV195(roomId) {
  const layout = getTantalusInteriorLayoutV195(roomId);
  if (!layout) return [];
  return [...layout.capsules.map(item => ({ x: item.x, y: item.supportY - 56, w: item.w, h: 56,
    role: `closed-capsule-${String(item.number).padStart(2, '0')}`, supportId: item.supportId })),
    { x: layout.station.x, y: layout.station.supportY - layout.station.h, w: layout.station.w, h: layout.station.h,
      role: 'capsule03-head-station', supportId: layout.station.supportId }]
    .map(bounds => ({ ...bounds, plane: 'rear-service', collidable: false, interactive: false }));
}

/** Run after native furniture materialization and before workstation details,
 * service/batch/enrichment admission. Retain every existing item and its role;
 * supported details will then be rebuilt on the relocated real worktop. */
export function reviseTantalusInteriorCompositionV195(room, composition) {
  const layout = getTantalusInteriorLayoutV195(room);
  if (!layout || !composition?.items) return composition;
  const changed = new Map();
  const items = composition.items.map(item => {
    const placement = layout.furnishings[item.role];
    if (!placement) return item;
    const oldContact = Number.isFinite(item.contactYV139) ? item.contactYV139 : item.y + item.h;
    const dx = placement.x - item.x, dy = Number.isFinite(placement.y) ? placement.y - item.y : placement.supportY - oldContact;
    const entry = { ...item, x: placement.x, y: item.y + dy, contactYV139: oldContact + dy,
      support: placement.support, supportIdV195: placement.supportId, interiorLayoutVersion: 195 };
    if (item.mountBoundsV139) entry.mountBoundsV139 = { ...item.mountBoundsV139,
      x: item.mountBoundsV139.x + dx, y: item.mountBoundsV139.y + dy };
    if (placement.wallAttachment) {
      // Exactly contains the two native under-object brackets: y+h-2..h+6.
      // The painter computes them from this relocated item, even if its
      // material image is still pending. No cached old-position mount.
      entry.mountBoundsV139 = { x: entry.x, y: entry.y, w: entry.w, h: entry.h + 6 };
      entry.wallAttachmentV195 = { painter: 'drawHubFurnishingMountsV137', brackets: 2,
        attachmentY: entry.y + entry.h, maximumY: entry.y + entry.h + 6 };
    }
    if (item.usefulSurfaceV139) entry.usefulSurfaceV139 = { ...item.usefulSurfaceV139,
      supportY: item.usefulSurfaceV139.supportY + dy,
      bounds: { ...item.usefulSurfaceV139.bounds, x: item.usefulSurfaceV139.bounds.x + dx, y: item.usefulSurfaceV139.bounds.y + dy },
      occupied: (item.usefulSurfaceV139.occupied || []).map(b => ({ ...b, x: b.x + dx, y: b.y + dy })) };
    changed.set(item.role, entry); return entry;
  });
  const furnishing = composition.furnishingV137;
  return { ...composition, items,
    supplies: (composition.supplies || []).map(item => changed.get(item.role) || item),
    spatial: composition.spatial ? { ...composition.spatial,
      reservations: [...composition.spatial.reservations.filter(item => !item.interiorLayoutVersion
        && item.role !== layout.terminalStoreReview.replacedReservation),
        { ...layout.terminalStoreReview.hullMargin, role: 'terminal-aft-hull-margin', interiorLayoutVersion: 195,
          source: 'reviewed-terminal-room-no-exit;original-door-lift-climb-reservations-retained' },
        ...getTantalusInteriorReservationsV195(room).map(item => ({ ...item, interiorLayoutVersion: 195 }))] } : composition.spatial,
    ...(furnishing ? { furnishingV137: { ...furnishing, added: furnishing.added.map(item => {
      const entry = changed.get(item.role);
      return entry ? { ...item, bounds: { x: entry.x, y: entry.y, w: entry.w, h: entry.h },
        support: entry.support, supportIdV195: entry.supportIdV195 } : item;
    }) } } : {}),
    interiorLayoutV195: { schema: 195, roomId: room.id, paintBounds: { ...layout.paintBounds },
      terminalStoreReview: { ...layout.terminalStoreReview }, movedRoles: [...changed.keys()],
      source: 'authored-native-support-reorganization', activeGeometryChanged: false, savedFieldsChanged: false } };
}

/** Measured visible front crest of the admitted source cushion. This is a
 * raster landmark, not a claim about canonical seat height or hidden depth. */
export const TANTALUS_BANQUETTE_SEAT_V195 = freeze({ cellId: 'torrens-banquette',
  source: { x: 60, y: 217, w: 795, h: 2 }, sourceFootY: 359,
  sourceStatus: 'measured-visible-cushion-front-crest', exact: false });
const seatHosts = freeze({ 'arrival-airlock': 'arrival-equipment-bench', 'escape-pods': 'evacuation-ready-bench' });

/** Re-seat the existing linen/binders only when their actual host was painted
 * as the new banquette. Pending images keep the exact original detail plan.
 * Call between room furnishing paint and native supported-detail paint. */
export function reviseTantalusSupportedDetailsV195(roomId, plan, renderedItems = []) {
  const hostRole = seatHosts[roomId], host = hostRole && renderedItems.find(item => item.role === hostRole);
  const receipt = host?.decorV194;
  if (!plan || receipt?.cellId !== TANTALUS_BANQUETTE_SEAT_V195.cellId
    || !Number.isFinite(receipt.scale) || !receipt.bounds) return plan;
  const landmark = TANTALUS_BANQUETTE_SEAT_V195.source, bounds = { x: receipt.bounds.x + landmark.x * receipt.scale,
    y: receipt.bounds.y + landmark.y * receipt.scale, w: landmark.w * receipt.scale, h: landmark.h * receipt.scale };
  const supportY = bounds.y;
  return { ...plan, items: plan.items.map(item => {
    if (item.hostRole !== hostRole || item.target.w > bounds.w) return item;
    const x = Math.max(bounds.x, Math.min(item.target.x, bounds.x + bounds.w - item.target.w));
    return { ...item, target: { ...item.target, x, y: item.target.y + supportY - item.contactY },
      contactY: supportY, supportY, interiorLayoutVersion: 195,
      hostSurfaceV195: { ...bounds, source: { ...landmark }, sourceStatus: TANTALUS_BANQUETTE_SEAT_V195.sourceStatus } };
  }), surfaces: plan.surfaces.map(surface => surface.hostRole === hostRole
    ? { ...surface, kind: 'seat', bounds: { ...bounds }, supportY, hostBounds: { ...receipt.bounds },
      sourceStatus: TANTALUS_BANQUETTE_SEAT_V195.sourceStatus } : surface) };
}
