import { HUB_DECKS } from './hub-game.js';
import { HUB_ANNEXES_V137, buildHubRuntimeGraphV137 } from './hub-annex-registry-v137.js';
import { HUB_SHIP_CONNECTIONS_V137 } from './hub-ship-layout-v137.js';
import { HUB_ANNEX_ENTRANCES_V133 } from './hub-navigation-layout-v133.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const copy = value => value ? { ...value } : null;
const rooms = HUB_DECKS.flatMap((deck, deckIndex) => deck.rooms.map(room => ({ ...room, deckId: deck.id, deckIndex })));
const roomById = Object.fromEntries(rooms.map(room => [room.id, room]));
const annexById = Object.fromEntries(HUB_ANNEXES_V137.map(space => [space.id, space]));
const nativeGraph = buildHubRuntimeGraphV137();

/** Depth is a topological section index, never a new saved actor coordinate.
 * The existing rear-wall doors establish the far-side rooms. Positive z goes
 * away from the viewer, like the native floor depth; negative comes forward.
 * No near-side
 * entrance is manufactured. Transverse dimensions have not been surveyed;
 * this model records real connectivity and door anchors, not metric boxes.
 */
export const TANTALUS_VOLUME_AXES_V193 = freeze({
  x: 'native-longitudinal-coordinate', deck: 'native-deck-index',
  z: 'section-depth-index', main: 0, rear: 1, front: -1,
  rearDirection: 'away-from-main-section', frontDirection: 'toward-main-section',
  authority: 'project-adaptation-of-native-rooms-and-door-graph',
  transverseDimensions: 'unmeasured'
});

function nativeAnnexDoors(edge) {
  const space = annexById[edge.to];
  const connection = HUB_SHIP_CONNECTIONS_V137.find(entry => entry.id === edge.endpointId);
  if (connection) return {
    parent: copy(connection.parentDoorBounds), local: copy(connection.annexDoorBounds),
    parentRoomId: connection.parentRoomId, deckId: connection.parentDeck
  };
  const room = roomById[edge.from], socket = HUB_ANNEX_ENTRANCES_V133[space.id];
  // Every historical room has an authored V133 socket or explicit extension
  // bounds. Do not copy V71's old support-fallback heuristic into the model.
  const parent = space.parentDoorBounds ? copy(space.parentDoorBounds) : socket ? {
    x: room.xStart + socket.centerX - space.entrance.w / 2,
    y: socket.bottom - space.entrance.h, w: space.entrance.w, h: space.entrance.h
  } : null;
  if (!parent) throw new Error(`Missing native Tantalus volume socket: ${space.id}`);
  return { parent, local: { x: space.entranceLocalX - space.entrance.w / 2,
    y: space.entrance.y, w: space.entrance.w, h: space.entrance.h },
  parentRoomId: room.id, deckId: room.deckId };
}

const mainVolumes = rooms.map(room => ({
  id: room.id, name: room.name, kind: 'main-compartment', plane: 'main', z: 0,
  deckId: room.deckId, deckIndex: room.deckIndex, deckIndices: [room.deckIndex],
  longitudinal: { xStart: room.xStart, xEnd: room.xEnd },
  section: { xStart: room.xStart, xEnd: room.xEnd, floorY: 624 },
  doorIds: nativeGraph.edges.filter(edge => edge.from === room.id || edge.to === room.id).map(edge => edge.id)
}));

const lateralVolumes = HUB_ANNEXES_V137.map(space => {
  const edges = nativeGraph.edges.filter(edge => edge.kind === 'annex-door' && edge.to === space.id);
  const parents = edges.map(edge => roomById[edge.from]);
  const deckIndices = [...new Set(parents.map(parent => parent.deckIndex))].sort((a, b) => a - b);
  return {
    id: space.id, name: space.name, kind: deckIndices.length > 1 ? 'interdeck-service-compartment' : 'lateral-compartment',
    plane: 'rear', z: 1, deckId: space.parentDeck,
    deckIndex: HUB_DECKS.findIndex(deck => deck.id === space.parentDeck), deckIndices,
    parentRoomIds: parents.map(parent => parent.id),
    longitudinal: { xStart: Math.min(...parents.map(parent => parent.xStart)),
      xEnd: Math.max(...parents.map(parent => parent.xEnd)), authority: 'parent-door-span-only' },
    section: { xStart: 0, xEnd: space.world.width, floorY: space.world.floorY },
    doorIds: edges.map(edge => edge.id),
    // Inside a separately framed room, the same native door art represents
    // the return face. Its world direction points back toward the main lane.
    returnFace: { worldDirection: 'front', nativePresentation: 'rear-wall-door-in-local-section' }
  };
});

export const TANTALUS_VOLUMES_V193 = freeze([...mainVolumes, ...lateralVolumes]);
const volumeById = Object.fromEntries(TANTALUS_VOLUMES_V193.map(volume => [volume.id, volume]));

function orientedPassage(edge, reverse) {
  const sourceSpaceId = reverse ? edge.to : edge.from, targetSpaceId = reverse ? edge.from : edge.to;
  const source = volumeById[sourceSpaceId], target = volumeById[targetSpaceId];
  const doors = edge.kind === 'annex-door' ? nativeAnnexDoors(edge) : null;
  const deltaZ = target.z - source.z;
  // Maintenance has two physical faces on different decks. The selected
  // endpoint owns the deck, not the room's primary entry or last saved entry.
  const portalDeckIndex = doors ? roomById[doors.parentRoomId].deckIndex : null;
  const sourceDeckIndex = portalDeckIndex ?? source.deckIndex, targetDeckIndex = portalDeckIndex ?? target.deckIndex;
  return {
    id: edge.id, endpointId: edge.endpointId || null, kind: edge.kind,
    sourceSpaceId, targetSpaceId, sourceName: source.name, targetName: target.name,
    sourcePlane: source.plane, targetPlane: target.plane,
    sourceDepth: source.z, targetDepth: target.z, depthDirection: deltaZ > 0 ? 'rear' : deltaZ < 0 ? 'front' : 'same',
    source: { id: source.id, z: source.z, plane: source.plane, deck: HUB_DECKS[sourceDeckIndex].id,
      deckId: HUB_DECKS[sourceDeckIndex].id, deckIndex: sourceDeckIndex },
    target: { id: target.id, z: target.z, plane: target.plane, deck: HUB_DECKS[targetDeckIndex].id,
      deckId: HUB_DECKS[targetDeckIndex].id, deckIndex: targetDeckIndex },
    sourceDeckIndex, targetDeckIndex,
    sourceDoorBounds: doors ? copy(reverse ? doors.local : doors.parent) : null,
    targetDoorBounds: doors ? copy(reverse ? doors.parent : doors.local) : null,
    sourceFace: doors ? reverse ? 'return-to-main-section' : 'rear-wall' : null,
    targetFace: doors ? reverse ? 'rear-wall' : 'return-to-main-section' : null,
    nativeDoorPresentation: doors ? 'existing-section-door-face' : null,
    reversible: edge.bidirectional === true,
    branch: edge.branch ?? false,
    coordinatePolicy: 'native-scene-positions-preserved'
  };
}

export const TANTALUS_PASSAGES_V193 = freeze(nativeGraph.edges.flatMap(edge => [
  orientedPassage(edge, false), ...(edge.bidirectional ? [orientedPassage(edge, true)] : [])
]));

export function getTantalusVolumeForSpaceV193(spaceId) {
  return Object.hasOwn(volumeById, spaceId) ? volumeById[spaceId] : null;
}

/** Resolve only a real adjacent destination or that door's precise endpoint.
 * Ambiguous requests fail closed instead of choosing maintenance's first exit.
 */
export function getTantalusPassageV193(sourceSpaceId, targetSpaceIdOrEndpoint, endpointId = null) {
  if (typeof sourceSpaceId !== 'string' || typeof targetSpaceIdOrEndpoint !== 'string') return null;
  if (endpointId !== null && typeof endpointId !== 'string') return null;
  const candidates = TANTALUS_PASSAGES_V193.filter(passage => passage.sourceSpaceId === sourceSpaceId
    && (passage.targetSpaceId === targetSpaceIdOrEndpoint || passage.endpointId === targetSpaceIdOrEndpoint
      || passage.id === targetSpaceIdOrEndpoint)
    && (endpointId === null || passage.endpointId === endpointId));
  return candidates.length === 1 ? candidates[0] : null;
}

export function getTantalusPassagesForSpaceV193(spaceId) {
  return TANTALUS_PASSAGES_V193.filter(passage => passage.sourceSpaceId === spaceId);
}
