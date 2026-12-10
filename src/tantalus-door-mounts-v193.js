import { getHubRoomProjectionV139 } from './hub-room-projection-v139.js';
import { HUB_COMPARTMENT_SHELLS_V138 } from './hub-compartment-shell-v138.js';
import { getHubInteriorWallCellV138 } from './hub-interior-wall-atlas-v138.js';
import { getHubRoomPlaqueBoundsV134 } from './hub-room-dressing-v134.js';

const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const valid = box => box && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(box[key])) && box.w > 0 && box.h > 0;
const expanded = (box, margin) => ({ x: box.x - margin, y: box.y - margin, w: box.w + margin * 2, h: box.h + margin * 2 });

/** A wall bay meets the actual paired face and its standing deck. Extending
 * the lining to that support line removes the old floating-door gap without
 * moving the bitmap away from its interaction socket or its valid arrival. */
export function getTantalusDoorMountV193(room, face, { ceilingY, protectedBounds = [] } = {}) {
  if (!room?.id || !valid(face?.target) || !valid(face?.socket) || !valid(face?.opening)) return null;
  const definition = HUB_COMPARTMENT_SHELLS_V138[room.id];
  const material = getHubInteriorWallCellV138(definition?.family);
  if (!material) return null;
  const target = { ...face.target }, socket = { ...face.socket }, opening = { ...face.opening };
  const standingY = socket.y + socket.h;
  // Both faces must meet their authored support; a decorative correction must
  // never conceal an actual offset between the rendered leaf and the socket.
  if (Math.abs(target.y + target.h - standingY) > .01) return null;
  const projection = getHubRoomProjectionV139(room);
  const top = finite(ceilingY, room.id === 'personal-refuge' ? 334 : 186);
  if (top >= target.y - 6) return null;
  const width = target.w + 36;
  const panel = { x: target.x - 18, y: top, w: width, h: standingY - top };
  const depthY = projection.mode === '2.5d' ? projection.serviceDepth : 0;
  const depthX = -depthY * projection.dxPerY;
  const plaque = getHubRoomPlaqueBoundsV134(room);
  const protectedRegions = [expanded(plaque, 3), ...(valid(room.viewport) ? [expanded(room.viewport, 2)] : []),
    ...protectedBounds.filter(valid).map(bounds => ({ ...bounds }))];
  return {
    schema: 193, roomId: room.id, mount: 'wall-bay-on-native-support',
    projection: projection.projection, projectionDxPerY: projection.dxPerY,
    target, socket, opening, standingY, ceilingY: top, panel,
    material: { ...material, source: { ...material.source } },
    stiles: [
      { x: panel.x, y: top, w: 6, h: panel.h },
      { x: panel.x + panel.w - 6, y: top, w: 6, h: panel.h }
    ],
    header: { x: panel.x - 2, y: top - 4, w: panel.w + 4, h: 12 },
    frame: expanded(target, 5),
    threshold: { x: target.x - 6, y: standingY, w: target.w + 12, h: 3 },
    returnPolygon: depthY ? [
      { x: panel.x, y: top }, { x: panel.x + depthX, y: top - depthY },
      { x: panel.x + depthX, y: standingY - depthY }, { x: panel.x, y: standingY }
    ] : null,
    protectedRegions, geometryPreserved: true, collidable: false, interactive: false,
    coordinatePolicy: 'paired-face-and-standing-deck-unchanged'
  };
}
