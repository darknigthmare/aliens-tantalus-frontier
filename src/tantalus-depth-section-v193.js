import { HUB_DEPTH_ROOMS_V188, HUB_FLOOR_Y_V188 } from './hub-depth-rooms-v188.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;

/** One section for an actually walkable depth room. Visual-only oblique
 * service corridors and frontal rooms keep their own native contracts.
 * Native depth z<0 comes toward the viewer: screenY=physicalY-z. Neither
 * camera motion nor distance changes an actor's scale or collision position.
 */
const sections = freeze(Object.fromEntries(Object.values(HUB_DEPTH_ROOMS_V188).map(room => {
  const railY = HUB_FLOOR_Y_V188, frontY = railY - room.zMin;
  return [room.roomId, {
    roomId: room.roomId, deckIndex: room.deck,
    x0: room.x0, x1: room.x1, railY, frontY, zMin: room.zMin, zMax: room.zMax,
    mode: 'walkable-depth-section',
    projection: { dxPerZ: 0, dyPerZ: -1, actorScale: 1, cameraDependent: false },
    rearWall: { baseY: railY, planeZ: 0, doorPlaneZ: 0 },
    // The existing one-pixel walking edge is not repainted. Native doors,
    // ladder feet and grounded actors keep their exact common rail at624.
    paintBounds: { x: room.x0, y: railY + 1, w: room.x1 - room.x0, h: frontY - railY - 1 },
    floorPolygon: [{ x: room.x0, y: railY }, { x: room.x1, y: railY },
      { x: room.x1, y: frontY }, { x: room.x0, y: frontY }],
    wallInteractionBand: room.interactBand, bulkheadDepthBand: room.doorBand,
    nativeCoordinatePolicy: 'preserve-x-y-z-collision-and-interaction',
    exteriorEdges: { westX: room.x0, eastX: room.x1, frontY }
  }];
})));

export function getTantalusDepthSectionV193(depthRoom) {
  const id = typeof depthRoom === 'string' ? depthRoom : depthRoom?.roomId;
  return typeof id === 'string' && Object.hasOwn(sections, id) ? sections[id] : null;
}

export function projectTantalusDepthPointV193(section, x, z, physicalY = section?.railY) {
  if (!section || ![x, z, physicalY].every(Number.isFinite)) return null;
  return { x: x + z * section.projection.dxPerZ, y: physicalY + z * section.projection.dyPerZ, scale: 1 };
}

/** Stable back-to-front order for actual depth entries. It returns a new
 * list, so rendering cannot reorder a saved crew list or simulation owner.
 */
export function orderTantalusDepthEntriesV193(entries = []) {
  return entries.map((entry, index) => ({ entry, index, z: finite(entry.z, finite(entry.depthZ)) }))
    .sort((a, b) => b.z - a.z || a.index - b.index).map(record => record.entry);
}

const line = (ctx, x0, y0, x1, y1) => {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
};

/** World coordinates, after the inherited traversal and before the native
 * depth props/people. A single floor material meets the rear wall and reaches
 * the same near edge used by native z movement. Nothing is painted above624.
 */
export function drawTantalusDepthSectionV193(ctx, section, { cameraX = 0, width = 1280 } = {}) {
  if (!ctx || !section?.paintBounds || !Number.isFinite(cameraX) || !Number.isFinite(width) || width <= 0) return null;
  const b = section.paintBounds, left = Math.max(b.x, cameraX), right = Math.min(b.x + b.w, cameraX + width);
  if (!(right > left) || !(b.h > 0)) return null;
  ctx.save();
  ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();
  const floor = ctx.createLinearGradient(0, b.y, 0, section.frontY);
  floor.addColorStop(0, '#14252b'); floor.addColorStop(.35, '#22363c'); floor.addColorStop(1, '#34454a');
  ctx.fillStyle = floor; ctx.fillRect(left, b.y, right - left, b.h);
  // The wall/floor joint is a continuous shallow cove, not a second rail or
  // an unwalkable strip placed in front of the actual wall doors.
  ctx.fillStyle = '#0c1a20'; ctx.fillRect(left, b.y, right - left, 3);
  ctx.strokeStyle = '#577071'; ctx.lineWidth = 1;
  line(ctx, left, b.y + 3.5, right, b.y + 3.5);
  ctx.strokeStyle = 'rgba(116,142,141,.22)';
  const firstSeam = Math.floor(left / 160) * 160;
  let panels = 0;
  for (let x = firstSeam; x <= right; x += 160) {
    // dx/dz=0 is shared with the actor and prop projection. An unrelated
    // vanishing point would make feet slide across the painted panel seams.
    line(ctx, x + .5, b.y + 4, x + .5, section.frontY);
    panels += 1;
  }
  ctx.strokeStyle = 'rgba(117,140,139,.18)';
  for (const fraction of [.25, .5, .75]) {
    const y = section.railY + (section.frontY - section.railY) * fraction;
    line(ctx, left, y + .5, right, y + .5);
  }
  // A perimeter capping strip makes the finite flight floor readable. The
  // existing bulkhead owns passage to the next room at its wall-side band.
  ctx.strokeStyle = '#718483'; ctx.lineWidth = 1;
  line(ctx, left, section.frontY - 1.5, right, section.frontY - 1.5);
  ctx.fillStyle = '#17272d'; ctx.fillRect(left, section.frontY - 1, right - left, 1);
  for (const x of [section.exteriorEdges.westX, section.exteriorEdges.eastX]) {
    if (x < left - 1 || x > right + 1) continue;
    ctx.strokeStyle = '#7b8f89'; ctx.lineWidth = 2;
    line(ctx, x + (x === section.x0 ? 1 : -1), b.y + 4, x + (x === section.x0 ? 1 : -1), section.frontY);
  }
  ctx.restore();
  return { roomId: section.roomId, railY: section.railY, frontY: section.frontY,
    bounds: { x: left, y: b.y, w: right - left, h: b.h }, panels,
    projection: { ...section.projection }, mode: section.mode };
}
