/** Original Tantalus single-seat survival craft. These passive rear-plane
 * berths are not Alien 3's multi-person EEV, cryobeds or playable doorways.
 * This module intentionally imports no native planner: the spatial planner
 * may reserve these sockets before admitting its own furniture and fittings.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const rect = (x, y, w, h) => ({ x, y, w, h });
const valid = b => b && ['x', 'y', 'w', 'h'].every(k => Number.isFinite(b[k])) && b.w > 0 && b.h > 0;
const overlap = (a, b, margin = 3) => a.x < b.x + b.w + margin && a.x + a.w > b.x - margin
  && a.y < b.y + b.h + margin && a.y + a.h > b.y - margin;
const admitted = room => room?.id === 'escape-pods' && room.kind === 'physical-annex'
  && room.world?.width === 1920 && room.world?.height === 720 && room.world?.floorY === 624;
const prefix = '/assets/openai/hub/fidelity-v196/';
export const HUB_EVACUATION_ASSETS_V196 = freeze([
  { id: 'evacuation-open', path: prefix + 'evacuation-open.png', width: 1611, height: 976,
    bytes: 2457335, sha256: 'c05eadf4345498adf6f9772d67a2953a0521ee41fce83f0fda4eb8463a3e4f31', exact: false, canonExact: false },
  { id: 'evacuation-closed', path: prefix + 'evacuation-closed.png', width: 1611, height: 976,
    bytes: 2717284, sha256: 'c01454c3a6078935ccac75dd3cb0fe60da231306d03c30f9ad9aacc17cc53941', exact: false, canonExact: false }
]);
export const HUB_EVACUATION_BAY_V196 = freeze({
  schema: 196, roomId: 'escape-pods', projection: 'orthographic-side', plane: 'rear-equipment',
  humanReference: { standingHeight: 92, minimumLyingLength: 110, minimumLyingHeight: 30 },
  canonExact: false, sourceStatus: 'original-Tantalus-survival-craft;not-a-canonical-EEV',
  cells: {
    open: { assetId: 'evacuation-open', source: rect(36, 49, 1541, 890), footSourceY: 890,
      interior: rect(194, 281, 1152, 390), interiorStatus: 'visible-clear-rectangle-above-thin-mattress',
      // Two actual alpha192 contacts on the same source cradle beam.
      contacts: [{ x0: 285, x1: 485, y: 890 }, { x0: 1025, x1: 1215, y: 890 }] },
    closed: { assetId: 'evacuation-closed', source: rect(34, 45, 1548, 894), footSourceY: 894,
      interiorStatus: 'hidden;paired-open-original-design-only',
      contacts: [{ x0: 285, x1: 485, y: 894 }, { x0: 1025, x1: 1215, y: 894 }],
      beamSource: rect(540, 919, 490, 18), strapSource: rect(220, 300, 40, 580) }
  },
  berths: [
    { id: 'escape-pods-survival-berth-floor-v196', cell: 'open', socket: rect(904, 532, 150, 92),
      width: 150, footY: 624, mount: 'native-rear-floor', state: 'empty-open-illustration' },
    { id: 'escape-pods-survival-berth-wall-v196', cell: 'closed', socket: rect(288, 494, 148, 96),
      width: 148, footY: 586, mount: 'bolted-rear-wall-console', state: 'sealed-illustration' }
  ]
});

/** Whole occupied sockets, including the wall console, for native admission.
 * They never become colliders, supports, E sockets, graph edges or save data.
 */
export function getHubEvacuationReservationsV196(room) {
  if (!admitted(room)) return [];
  const start = Number.isFinite(room.xStart) ? room.xStart : 0;
  return HUB_EVACUATION_BAY_V196.berths.map(berth => ({ ...berth.socket, x: start + berth.socket.x,
    role: 'evacuation-bay-v196', sourceId: berth.id, plane: 'rear-equipment', collidable: false, interactive: false }));
}

function reservations(room, options) {
  const start = Number.isFinite(room.xStart) ? room.xStart : 0, composition = options.composition;
  const translated = b => ({ ...b, x: b.x + start });
  const native = [
    ...(room.colliders || []).map(translated),
    ...(room.props || []).filter(p => !['console', 'wall-service', 'navigation'].includes(p.role)).map(translated),
    ...(room.platforms || []).filter(p => p.role !== 'floor' && p.type !== 'floor').map(p =>
      rect(start + p.x - 3, p.y - 41, p.w + 6, p.h + 48)),
    ...(room.ladders || []).map(l => rect(start + l.x - 25, 186, l.w + 50, 458)),
    room.propPlacementV139?.interactionBounds ? translated(room.propPlacementV139.interactionBounds) : null,
    ...(composition?.spatial?.reservations || []), ...(composition?.items || []),
    ...(composition?.workstationDetailsV139?.items || []).map(i => i.target),
    ...(composition?.clinicalBayV139?.parts || []).map(i => i.bounds),
    ...(composition?.serviceDetailsV165?.items || []).map(i => i.clearanceBounds),
    ...(composition?.batchDetailsV168?.items || []).map(i => i.clearanceBounds),
    ...(composition?.enrichmentV177?.items || []).map(i => i.clearanceBounds),
    ...(options.reservations || []), ...(options.protectedBounds || [])
  ];
  if (room.entrance) {
    const e = room.entrance, x = room.entranceLocalX - e.w / 2;
    native.push(rect(start + x - 42, e.y - 18, e.w + 84, e.h + 36));
  }
  return native.filter(valid).filter(b => b.role !== 'evacuation-bay-v196');
}

/** Inputs are the real annex and, optionally, the native composition/extra
 * reservations. A new conflict omits that berth rather than moving scenery
 * onto an unreviewed deck. Coordinates remain in the caller's world frame.
 */
export function getHubEvacuationBayV196(room, options = {}) {
  if (!admitted(room)) return null;
  const start = Number.isFinite(room.xStart) ? room.xStart : 0, protectedBounds = reservations(room, options);
  const occupied = getHubEvacuationReservationsV196(room), modules = [], omitted = [];
  for (let index = 0; index < occupied.length; index++) {
    const berth = HUB_EVACUATION_BAY_V196.berths[index], socket = occupied[index];
    const conflicts = protectedBounds.filter(b => overlap(socket, b));
    if (conflicts.length) { omitted.push({ id: berth.id, reason: 'native-reservation-conflict',
      conflicts: conflicts.map(b => b.role || b.id || 'native-equipment') }); continue; }
    const cell = HUB_EVACUATION_BAY_V196.cells[berth.cell], scale = berth.width / cell.source.w;
    const target = rect(start + berth.socket.x, berth.footY - cell.footSourceY * scale,
      cell.source.w * scale, cell.source.h * scale);
    const visible = cell.interior && rect(target.x + cell.interior.x * scale, target.y + cell.interior.y * scale,
      cell.interior.w * scale, cell.interior.h * scale);
    const open = HUB_EVACUATION_BAY_V196.cells.open;
    const capacity = visible || rect(target.x + open.interior.x / open.source.w * target.w,
      target.y + open.interior.y / open.source.h * target.h,
      open.interior.w / open.source.w * target.w, open.interior.h / open.source.h * target.h);
    if (target.y < socket.y || target.x + target.w > socket.x + socket.w + .001
      || target.y + target.h > socket.y + socket.h + .001 || capacity.w < 110 || capacity.h < 30) {
      omitted.push({ id: berth.id, reason: 'source-does-not-fit-reviewed-human-socket' }); continue;
    }
    const asset = HUB_EVACUATION_ASSETS_V196.find(a => a.id === cell.assetId);
    const wall = berth.mount === 'bolted-rear-wall-console';
    const console = wall ? { beam: { source: { ...cell.beamSource },
      target: rect(start + 308, berth.footY, 108, 18 * 108 / 490) },
      straps: [314, 408].map(x => ({ source: { ...cell.strapSource },
        target: rect(start + x, 498, 40 * 88 / 580, 88) })) } : null;
    modules.push({ ...berth, socket: { ...socket }, asset: asset.path, source: { ...cell.source }, target, scale,
      footY: berth.footY, contacts: cell.contacts.map(c => ({ x0: target.x + c.x0 * scale,
        x1: target.x + c.x1 * scale, y: berth.footY })), interior: visible || null,
      capacity, capacityStatus: cell.interiorStatus, console,
      collidable: false, interactive: false, canonExact: false, physicalGeometryChanged: false });
  }
  return { schema: 196, roomId: room.id, modules, omitted, reservations: occupied,
    projection: 'orthographic-side', plane: 'rear-equipment', collidable: false, interactive: false,
    collisionSegments: [], interactions: [], graphEdges: [], savedState: null,
    nativeGeometryPreserved: true, existingCommand: room.station?.action || 'service:escape-pods' };
}

/** Paint after rear-wall/floor materials and before furniture, traversal and
 * actors. Missing or incorrectly decoded PNGs leave the native scene intact.
 */
export function drawHubEvacuationBayV196(ctx, images, room, options = {}) {
  const plan = getHubEvacuationBayV196(room, options);
  if (!plan) return null;
  const painted = [], pending = [];
  for (const module of plan.modules) {
    const asset = HUB_EVACUATION_ASSETS_V196.find(a => a.path === module.asset), image = images?.get?.(module.asset);
    if (!image?.complete || image.naturalWidth !== asset.width || image.naturalHeight !== asset.height) {
      pending.push(module.id); continue;
    }
    const drawable = options.resolveDrawable ? options.resolveDrawable(image) : image;
    if (!drawable) { pending.push(module.id); continue; }
    const paint = (source, target) => ctx.drawImage(drawable, source.x, source.y, source.w, source.h,
      target.x, target.y, target.w, target.h);
    ctx.save();
    try {
      ctx.beginPath(); ctx.rect(module.socket.x, module.socket.y, module.socket.w, module.socket.h); ctx.clip();
      if (module.console) for (const strap of module.console.straps) paint(strap.source, strap.target);
      paint(module.source, module.target);
      if (module.console) paint(module.console.beam.source, module.console.beam.target);
      painted.push(module.id);
    } finally { ctx.restore(); }
  }
  return { ...plan, painted, pending, handled: painted.length > 0 };
}
