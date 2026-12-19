/** A measured allocation of the real upper hangar service wall.
 * This module owns passive scenery coordinates only. The native planners
 * still admit every installation against the ship, routes and steelwork.
 * Coordinates are project blockout measurements, not franchise dimensions.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const TANTALUS_LEVEL_LAYOUT_V196 = freeze({
  schema: 196,
  'dropship-hangar': {
    roomId: 'dropship-hangar', deckIndex: 3, plane: 'rear-wall', projection: 'orthographic',
    plaque: { x: 510, y: 132, w: 260, h: 40,
      supportId: 'native-overhead-section-band', supportBounds: { x: 0, y: 132, w: 1280, h: 42 } },
    supplies: {
      'ground-support-kit': { y: 250 },
      'flight-checklists': { y: 250 },
      'gantry-service-tools': { y: 250 }
    },
    batch: {
      'T168-E02': { bounds: { x: 632, y: 190, w: 80, h: 56 }, supportId: 'hangar-observation',
        note: 'Hydraulic isolation assembly bolted to the upper service wall, four pixels above the retained tool board; serviced from the existing observation deck at316.' },
      'T168-E03': { bounds: { x: 724, y: 190, w: 80, h: 56 }, supportId: 'hangar-observation',
        note: 'Ground battery charger shares the allocated upper service wall, twelve pixels from the hydraulic assembly and four above the checklist cabinet; no aircraft or route reservation changes.' }
    },
    enrichment: {
      'T177-E01': { bounds: { x: 816, y: 194, w: 40, h: 24 } },
      'T177-E02': { bounds: { x: 888, y: 194, w: 40, h: 24 } }
    },
    retained: ['parked-vehicle', 'hangar-control-booth', 'electrical-alcove', 'native-vent',
      'vent-approach', 'ladder-clearance', 'transverse-bulkhead', 'ship-service-entrance',
      'ship-service-return', 'destination-sign', 'maintenance-deck', 'native-deck-front-face',
      'native-deck-console', 'room-system-fixture'],
    reason: 'Allocate the upper wall before legacy dressing instead of painting ground equipment over the parked aircraft.'
  }
});

export function getTantalusLevelLayoutV196(room) {
  const id = typeof room === 'string' ? room : room?.id;
  const layout = id && Object.hasOwn(TANTALUS_LEVEL_LAYOUT_V196, id) ? TANTALUS_LEVEL_LAYOUT_V196[id] : null;
  return layout?.roomId === id ? layout : null;
}

/** The actual plaque getter and all consumers of its bounds share this pose.
 * The plate fits entirely inside the existing42px overhead structural band.
 */
export function getTantalusRoomPlaqueBoundsV196(room, nativeBounds) {
  const layout = getTantalusLevelLayoutV196(room);
  if (!layout || !nativeBounds) return nativeBounds;
  return { ...nativeBounds, y: layout.plaque.y };
}

/** Materialize the retained supplies at their final pose before either native
 * furniture filter runs. Merely moving accepted objects later would first
 * reject their old y240 pose against the allocated service bay.
 */
export function getTantalusLevelOptionsV196(room, options = {}) {
  const layout = getTantalusLevelLayoutV196(room);
  if (!layout) return options;
  const legacySupplyOverrides = { ...options.legacySupplyOverrides };
  for (const [role, pose] of Object.entries(layout.supplies)) {
    legacySupplyOverrides[role] = { ...legacySupplyOverrides[role], ...pose };
  }
  return { ...options, legacySupplyOverrides };
}

/** Correct only the nameplate reservation. Every real ship/portal/platform
 * reservation is retained, with its exact original bounds and identity.
 */
export function reviseTantalusLevelSpatialV196(room, spatial) {
  const layout = getTantalusLevelLayoutV196(room);
  if (!layout || !Array.isArray(spatial?.reservations)) return spatial;
  return { ...spatial, reservations: spatial.reservations.map(item => item.role === 'room-sign'
    ? { ...item, y: layout.plaque.y - 4 } : item) };
}

/** Temporary allocation during BOTH legacy assembly stages. These are the
 * real upcoming equipment bodies; native furniture admission already grows
 * its candidate by3px. They add no collider, surface or interaction. Remove
 * them before the batch checks its own independent4px clearance envelope.
 */
export function reserveTantalusLevelWorkBayV196(room, spatial) {
  const layout = getTantalusLevelLayoutV196(room);
  if (!layout || !Array.isArray(spatial?.reservations)) return spatial;
  const revised = reviseTantalusLevelSpatialV196(room, spatial);
  const start = Number.isFinite(spatial.bounds?.x) ? spatial.bounds.x : 0;
  return { ...revised, reservations: [
    ...revised.reservations.filter(item => item.allocationOwnerV196 !== 'hangar-upper-service-wall'),
    ...Object.entries(layout.batch).map(([id, pose]) => ({ ...pose.bounds, x: start + pose.bounds.x,
      role: 'allocated-passive-work-bay', installationId: id,
      allocationOwnerV196: 'hangar-upper-service-wall', collidable: false, interactive: false }))
  ] };
}

/** Run after both native furniture filters and before workstation, clinical,
 * service, batch and enrichment planners. No previous completed detail plan
 * should be reused: those planners rebuild from these final native items.
 */
export function reviseTantalusLevelCompositionV196(room, composition) {
  const layout = getTantalusLevelLayoutV196(room);
  if (!layout || !Array.isArray(composition?.items)) return composition;
  const changed = new Map();
  const items = composition.items.map(item => {
    const pose = layout.supplies[item.role];
    if (!pose) return item;
    const dy = pose.y - item.y;
    const moved = { ...item, y: pose.y, levelLayoutVersion: 196 };
    if (Number.isFinite(item.contactYV139)) moved.contactYV139 = item.contactYV139 + dy;
    if (item.mountBoundsV139) moved.mountBoundsV139 = { ...item.mountBoundsV139, y: item.mountBoundsV139.y + dy };
    if (item.usefulSurfaceV139) moved.usefulSurfaceV139 = { ...item.usefulSurfaceV139,
      supportY: item.usefulSurfaceV139.supportY + dy,
      bounds: { ...item.usefulSurfaceV139.bounds, y: item.usefulSurfaceV139.bounds.y + dy },
      occupied: (item.usefulSurfaceV139.occupied || []).map(bounds => ({ ...bounds, y: bounds.y + dy })) };
    changed.set(item.role, moved); return moved;
  });
  const spatial = reviseTantalusLevelSpatialV196(room, composition.spatial);
  const furnishing = composition.furnishingV137;
  return { ...composition, items,
    supplies: (composition.supplies || []).map(item => changed.get(item.role) || item),
    spatial: spatial ? { ...spatial, reservations: spatial.reservations.filter(item =>
      item.allocationOwnerV196 !== 'hangar-upper-service-wall') } : spatial,
    ...(furnishing ? { furnishingV137: { ...furnishing, added: furnishing.added.map(item => {
      const moved = changed.get(item.role);
      return moved ? { ...item, bounds: { x: moved.x, y: moved.y, w: moved.w, h: moved.h } } : item;
    }) } } : {}),
    levelLayoutV196: { schema: 196, roomId: room.id, movedRoles: [...changed.keys()],
      allocationStage: 'legacy-assembly-only', detailsStage: 'rebuilt-after-final-composition',
      activeGeometryChanged: false, savedFieldsChanged: false }
  };
}

function reviseEntries(room, entries, kind) {
  const layout = getTantalusLevelLayoutV196(room);
  if (!layout || !Array.isArray(entries)) return entries;
  return entries.map(entry => {
    const pose = entry.roomId === layout.roomId && layout[kind][entry.id];
    return pose ? { ...entry, ...pose, bounds: { ...pose.bounds }, levelLayoutVersion: 196 } : entry;
  });
}

/** Apply to the authored default entries before their native planners. Explicit
 * test/editor entries retain their own admission checks and are not repaired.
 */
export function reviseTantalusBatchEntriesV196(room, entries) { return reviseEntries(room, entries, 'batch'); }
export function reviseTantalusEnrichmentEntriesV196(room, entries) { return reviseEntries(room, entries, 'enrichment'); }
