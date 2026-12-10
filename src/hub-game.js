import { canUseHubHangarBoothV196 } from './hub-hangar-access-v196.js';
import { resolveSpriteDrawableV134 } from './sprite-alpha-policy-v134.js';
import { HUB_DOOR_PROFILES, HUB_ROOM_PROFILES, getHubDoorBounds } from './hub-profiles-v53.js';
import {
  DROPSHIP_HANGAR_ART_V55,
  ELECTRICAL_HAZARD_ART_V55,
  HUB_ART_ASSETS_V55
} from './hub-art-runtime-v55.js';
import {
  HUB_ROOM_ART_ASSETS_V56,
  resolveHubRoomArtV56
} from './hub-art-runtime-v56.js';
import {
  HUB_ROOM_FAR_ASSETS_V58,
  HUB_ROOM_MID_ASSETS_V58,
  HUB_VEHICLE_ART_ASSETS_V58,
  resolveHubRoomFarArtV58,
  resolveHubRoomLightingV58,
  resolveHubRoomMidArtV58,
  resolveHubVehicleArtV58
} from './hub-art-runtime-v58.js';
import { buildHubDoorNetworkV58 } from './topology-coherence-v58.js';
import {
  SPRITE_PIVOTS,
  SpriteAnimationController,
  resolvePlayerAnimation,
  resolveSpriteSheet
} from './sprite-animation-runtime.js';
import { drawPlayerSpriteV81, normalizePlayerFacingV81 } from './player-visual-contract-v81.js';
import { hubFarParallaxV116, drawHubRoomDepthV119, drawHubContactShadowV116 } from './hub-depth-presentation-v116.js';
import { getHubRoomPresentationV119 } from './hub-room-presentation-v119.js';
import { HUB_ROOM_NAVIGATION_V133, hubRearPropColliderV133 } from './hub-navigation-layout-v133.js';
import { resolveHumanAtlasGeometryV133, drawHumanAtlasV133 } from './human-visual-contract-v133.js';
import { drawHubBulkheadDepthV134, hubBulkheadDepthGeometryV134, getHubBulkheadColliderV134 } from './hub-bulkhead-depth-v134.js';
import { loadPlayerCostumeAssetsV119 } from './player-costume-skins-v119.js';
import { getHubPropHeightV136, getHubVehiclePlacementV136, getHubNativePropPlacementV139 } from './hub-prop-placements-v136.js';
import { HUB_FURNITURE_ATLAS_V139 } from './hub-furniture-atlas-v139.js';
import { drawHubElevatorDoorV142 } from './hub-elevator-interior-v142.js';
import { prepareHubPlayerAppearanceV126, advanceHubPlayerAppearanceV126,
  drawHubPlayerAppearanceV126, hubPlayerAppearanceSnapshotV126,
  releaseHubPlayerAppearanceV126 } from './player-appearance-hub-v126.js';

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;
const WORLD_WIDTH = 5120;
const ROOM_WIDTH = WORLD_WIDTH / 4;
const FLOOR_Y = 624;
const GRAVITY = 1900;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const assetReady = (image) => Boolean(image?.complete && image.naturalWidth);
const NPC_SPRITE_FILES = Object.freeze([
  '/assets/openai/sprites/normalized/npcs/mara-vega-locomotion-sheet.png',
  '/assets/openai/sprites/normalized/npcs/idris-kwan-locomotion-sheet.png',
  '/assets/openai/sprites/normalized/npcs/noor-okafor-locomotion-sheet.png',
  '/assets/openai/sprites/normalized/npcs/bishop-9-locomotion-sheet.png',
  '/assets/openai/sprites/normalized/npcs/tamsin-velez-locomotion-sheet.png',
  '/assets/openai/sprites/normalized/npcs/sanaa-doyle-locomotion-sheet.png',
  '/assets/openai/sprites/normalized/npcs/maksim-orlov-locomotion-sheet.png'
]);
const PLAYER_SPRITE_FILES = Object.freeze({
  playerLocomotion: '/assets/openai/sprites/normalized/player/echo9-marine-locomotion-sheet.png',
  playerCombat: '/assets/openai/sprites/normalized/player/echo9-marine-combat-sheet.png',
  playerMeleeV56: '/assets/openai/sprites/normalized/player/echo9-marine-melee-sheet.png',
  playerInteractionV56: '/assets/openai/sprites/normalized/player/echo9-marine-interaction-sheet.png',
  playerToolUseV56: '/assets/openai/sprites/normalized/player/echo9-marine-tool-use-sheet.png'
});

export const HUB_WORLD = Object.freeze({ width: WORLD_WIDTH, roomWidth: ROOM_WIDTH, floorY: FLOOR_Y });
export { HUB_DOOR_PROFILES, HUB_ROOM_PROFILES, getHubDoorBounds };

export function getHubRoomLayerBounds(room, renderBounds) {
  const roomWidth = room?.profile?.worldWidth || ROOM_WIDTH;
  const scaleX = roomWidth / LOGICAL_WIDTH;
  const sceneScale = room?.profile?.sceneScale || 1;
  const floorRatio = room?.profile?.floorRatio || 0.82;
  const width = renderBounds.w * scaleX * sceneScale;
  const height = renderBounds.h * sceneScale;
  return {
    x: room.xStart + (roomWidth - renderBounds.w * scaleX * sceneScale) / 2 + renderBounds.x * scaleX * sceneScale,
    y: FLOOR_Y - height * floorRatio + renderBounds.y * sceneScale,
    w: width,
    h: height
  };
}

const HUB_PROP_SOURCE_SIZES = Object.freeze({
  'bridge-terminal': Object.freeze({ width: 239, height: 157 }),
  'briefing-table': Object.freeze({ width: 219, height: 147 }),
  'operations-table-v61': Object.freeze({ width: 1024, height: 512 }),
  'operations-table-side-v72': Object.freeze({ width: 1611, height: 256, file: 'operations-table-side-v72.webp', sourceBounds: Object.freeze([3, 3, 1614, 259]) }),
  'armory-counter-v61': Object.freeze({ width: 1024, height: 512 }),
  'sensor-console': Object.freeze({ width: 215, height: 188 }),
  cryopod: Object.freeze({ width: 241, height: 131 }),
  'bunk-module': Object.freeze({ width: 228, height: 170 }),
  'mess-table': Object.freeze({ width: 220, height: 139 }),
  'medical-bed': Object.freeze({ width: 225, height: 174 }),
  'lab-console': Object.freeze({ width: 223, height: 164 }),
  'quarantine-unit': Object.freeze({ width: 189, height: 186 }),
  'armory-rack': Object.freeze({ width: 221, height: 172 }),
  workbench: Object.freeze({ width: 232, height: 175 }),
  'vehicle-lift': Object.freeze({ width: 235, height: 199 }),
  'reactor-column': Object.freeze({ width: 186, height: 205 }),
  'life-support-scrubber': Object.freeze({ width: 226, height: 179 })
});

const makeRoom = (id, name, action, description, index, npcRow, art, prop, geometryVariant, viewport, propHeight = 138) => {
  propHeight = getHubPropHeightV136(id, propHeight);
  const xStart = index * ROOM_WIDTH;
  const profile = HUB_ROOM_PROFILES[id];
  const worldWidth = profile?.worldWidth || ROOM_WIDTH;
  const navigation = HUB_ROOM_NAVIGATION_V133[id];
  const sourceSize = HUB_PROP_SOURCE_SIZES[prop] || { width: 1, height: 1 };
  const originalAsset = `/assets/openai/hub/props/${sourceSize.file || `${prop}.png`}`;
  let placement = getHubNativePropPlacementV139({ id, xStart, centerX: navigation.propX,
    walkY: FLOOR_Y, asset: originalAsset, sourceSize, sourceBounds: sourceSize.sourceBounds || null,
    renderHeight: propHeight, collider: profile?.propCollider || null });
  if (!placement) throw new Error(`Missing native furniture placement: ${id}`);
  if (placement.visible === false && id === 'vehicle-bay') {
    const actor = resolveHubVehicleArtV58(id)?.vehicle;
    const vehicle = getHubVehiclePlacementV136({ id, xStart }, actor);
    if (!vehicle) throw new Error('Missing native vehicle inspection placement.');
    placement = { ...placement, inspectionX: vehicle.renderBounds.x + vehicle.renderBounds.w / 2,
      inspectionSource: actor.id };
  }
  const propRenderBounds = Object.freeze({ ...placement.renderBounds });
  const propCollisionBounds = placement.colliders[0] ? Object.freeze({ ...placement.colliders[0] }) : null;
  const propInteractionBounds = placement.interactionBounds ? Object.freeze({ ...placement.interactionBounds }) : null;
  const profileGeometry = profile?.authoredCollision && propCollisionBounds
    ? [Object.freeze({
        ...propCollisionBounds,
        role: 'interaction-prop',
        collisionOnly: true
      })]
    : null;
  return Object.freeze({
    id,
    name,
    action,
    description,
    index,
    npcRow,
    xStart,
    xEnd: xStart + worldWidth,
    x: placement.inspectionX,
    profile,
    collisionSource: 'authored-room-profile',
    background: `/assets/openai/hub/rooms/${art}.png`,
    prop: placement.asset,
    propSourceBounds: Object.freeze([placement.source.x, placement.source.y,
      placement.source.x + placement.source.w, placement.source.y + placement.source.h]),
    propPlacementV139: placement,
    propRenderBounds,
    propCollisionBounds,
    propInteractionBounds,
    propHeight: propRenderBounds.h,
    viewport: Object.freeze({ x: xStart + viewport.x, y: viewport.y, w: viewport.w, h: viewport.h }),
    geometry: Object.freeze(profileGeometry || [])
  });
};

export const HUB_MODULAR_PROP_FILES = Object.freeze([
  HUB_FURNITURE_ATLAS_V139.asset,
  '/assets/openai/hub/props/v139/annex-stations-front-atlas.png',
  '/assets/openai/hub/props/bulkhead-door.png',
  '/assets/openai/hub/props/lift-door.png',
  '/assets/openai/hub/props/bridge-terminal.png',
  '/assets/openai/hub/props/operations-table-side-v72.webp',
  '/assets/openai/hub/props/armory-counter-v61.png',
  '/assets/openai/hub/props/cryopod.png',
  '/assets/openai/hub/props/bunk-module.png',
  '/assets/openai/hub/props/mess-table.png',
  '/assets/openai/hub/props/medical-bed.png',
  '/assets/openai/hub/props/lab-console.png',
  '/assets/openai/hub/props/quarantine-unit.png',
  '/assets/openai/hub/props/workbench.png',
  '/assets/openai/hub/props/vehicle-lift.png',
  '/assets/openai/hub/props/reactor-column.png',
  '/assets/openai/hub/props/life-support-scrubber.png',
  '/assets/openai/hub/props/sensor-console.png'
]);

export const HUB_DECKS = Object.freeze([
  Object.freeze({
    id: 'command',
    name: 'PONT COMMANDEMENT',
    shortName: 'COMMANDEMENT',
    farBackground: '/assets/openai/hub/parallax/command-far.png',
    rooms: Object.freeze([
      makeRoom('bridge', 'Passerelle', 'navigate:galaxy', 'Tracer une route sur la Frontière.', 0, 0, 'command-bridge', 'bridge-terminal', 0, { x: 334, y: 248, w: 294, h: 118 }, 142),
      makeRoom('briefing', 'Salle de briefing', 'navigate:operations', 'Préparer une opération avec Echo-9.', 1, 0, 'command-briefing', 'operations-table-side-v72', 1, { x: 108, y: 234, w: 240, h: 104 }, 520 * 256 / 1611),
      makeRoom('combat-information', 'Centre d’information tactique', 'navigate:command', 'Consulter l’état du théâtre et les alertes.', 2, 0, 'command-cic', 'sensor-console', 2, { x: 354, y: 226, w: 254, h: 110 }, 136),
      makeRoom('cryo-bay', 'Baie cryogénique', 'navigate:crew', 'Réveiller, relever et inspecter l’équipage.', 3, 3, 'command-cryo', 'cryopod', 3, { x: 116, y: 244, w: 220, h: 96 }, 112)
    ])
  }),
  Object.freeze({
    id: 'habitat',
    name: 'PONT HABITAT',
    shortName: 'HABITAT',
    farBackground: '/assets/openai/hub/parallax/habitat-far.png',
    rooms: Object.freeze([
      makeRoom('crew-quarters', 'Quartiers équipage', 'navigate:crew', 'Inspecter l’état d’Echo-9 et ses dotations.', 0, 0, 'habitat-quarters', 'bunk-module', 1, { x: 128, y: 238, w: 218, h: 102 }, 138),
      makeRoom('mess', 'Mess', 'service:rest', 'Partager une relève et réduire le stress.', 1, 1, 'habitat-mess', 'mess-table', 2, { x: 350, y: 236, w: 246, h: 102 }, 118),
      makeRoom('medical', 'Bloc médical', 'service:medical', 'Soigner les opérateurs avec les réserves médicales.', 2, 2, 'habitat-medical', 'medical-bed', 3, { x: 122, y: 226, w: 238, h: 108 }, 112),
      makeRoom('science-lab', 'Laboratoire scientifique', 'navigate:bestiary', 'Analyser les spécimens et profils Neuro-Xeno.', 3, 2, 'habitat-lab', 'lab-console', 0, { x: 356, y: 232, w: 232, h: 102 }, 132)
    ])
  }),
  Object.freeze({
    id: 'industrial',
    name: 'PONT INDUSTRIEL',
    shortName: 'INDUSTRIEL',
    farBackground: '/assets/openai/hub/parallax/industrial-far.png',
    rooms: Object.freeze([
      makeRoom('quarantine', 'Quarantaine', 'service:quarantine', 'Renforcer le confinement biologique.', 0, 3, 'industrial-quarantine', 'quarantine-unit', 2, { x: 338, y: 220, w: 266, h: 118 }, 140),
      makeRoom('armory', 'Armurerie', 'navigate:armory', 'Modifier armes, munitions et équipements.', 1, 0, 'industrial-armory', 'armory-counter-v61', 3, { x: 116, y: 240, w: 224, h: 98 }, 200),
      makeRoom('workshop', 'Atelier', 'navigate:editor', 'Ouvrir Frontier Forge et les plans du vaisseau.', 2, 1, 'industrial-workshop', 'workbench', 0, { x: 354, y: 232, w: 238, h: 106 }, 128),
      makeRoom('vehicle-bay', 'Baie véhicules', 'navigate:vehicles', 'Inspecter les châssis et rôles par siège.', 3, 1, 'industrial-vehicle-bay', 'vehicle-lift', 1, { x: 112, y: 220, w: 248, h: 118 }, 110)
    ])
  }),
  Object.freeze({
    id: 'engineering',
    name: 'PONT INGÉNIERIE',
    shortName: 'INGÉNIERIE',
    farBackground: '/assets/openai/hub/parallax/engineering-far.png',
    rooms: Object.freeze([
      makeRoom('dropship-hangar', 'Hangar dropship', 'navigate:operations', 'Embarquer pour la prochaine opération.', 0, 1, 'engineering-hangar', 'vehicle-lift', 3, { x: 344, y: 216, w: 272, h: 122 }, 108),
      makeRoom('reactor', 'Réacteur', 'service:power', 'Réaffecter du carburant au réseau principal.', 1, 1, 'engineering-reactor', 'reactor-column', 0, { x: 112, y: 226, w: 232, h: 110 }, 148),
      makeRoom('life-support', 'Support-vie', 'service:oxygen', 'Purger les filtres et restaurer l’oxygène.', 2, 2, 'engineering-life-support', 'life-support-scrubber', 1, { x: 352, y: 228, w: 244, h: 106 }, 136),
      makeRoom('sensor-array', 'Réseau de capteurs', 'navigate:galaxy', 'Balayer les mondes et anomalies de la Frontière.', 3, 0, 'engineering-sensors', 'sensor-console', 2, { x: 118, y: 222, w: 246, h: 114 }, 134)
    ])
  })
]);

export const HUB_ROOM_COUNT = HUB_DECKS.reduce((total, deck) => total + deck.rooms.length, 0);
export const HUB_MODULAR_ASSETS = Object.freeze([...new Set([
  ...HUB_DECKS.flatMap((deck) => [deck.farBackground, ...deck.rooms.flatMap((room) => (
    room.id === DROPSHIP_HANGAR_ART_V55.roomId ? [] : [room.prop]
  ))]),
  ...HUB_ROOM_ART_ASSETS_V56,
  ...HUB_ROOM_MID_ASSETS_V58,
  ...HUB_ROOM_FAR_ASSETS_V58,
  ...HUB_VEHICLE_ART_ASSETS_V58,
  ...HUB_MODULAR_PROP_FILES,
  ...HUB_ART_ASSETS_V55
])]);

function createImage(source) {
  const image = new Image();
  image.decoding = 'async';
  image.src = source;
  return image;
}

/** Pure collision source shared by the visible hub and off-screen simulation. */
export function buildHubObstacleGeometryV87(deckIndex) {
  const deck = HUB_DECKS[deckIndex];
  const geometry = deck.rooms.flatMap((room) => room.geometry
    .filter(() => room.id !== DROPSHIP_HANGAR_ART_V55.roomId)
    .map((item) => ({ ...item, roomId: room.id })));
  const hangar = deck.rooms.find((room) => room.id === DROPSHIP_HANGAR_ART_V55.roomId);
  if (hangar) {
    const dropship = DROPSHIP_HANGAR_ART_V55.dropship;
    const placement = getHubVehiclePlacementV136(hangar, dropship);
    const segments = placement?.collisionSegments?.length ? placement.collisionSegments : dropship.collisionSegments?.length
      ? dropship.collisionSegments
      : [dropship.collisionBounds];
    for (const bounds of segments) {
      geometry.push(hubRearPropColliderV133({
        x: placement ? bounds.x : hangar.xStart + bounds.x, y: bounds.y, w: bounds.w, h: bounds.h,
        id: bounds.id || `${dropship.id}-collision`,
        roomId: hangar.id,
        role: bounds.role || 'dropship-hull',
        actorId: dropship.id,
        collisionOnly: true
      }));
    }
  }
  const vehicleBay = deck.rooms.find((room) => resolveHubVehicleArtV58(room.id));
  if (vehicleBay) {
    const actor = resolveHubVehicleArtV58(vehicleBay.id).vehicle;
    const placement = getHubVehiclePlacementV136(vehicleBay, actor);
    const segments = placement?.schema === 195 ? placement.collisionSegments : [placement?.collisionBounds || actor.collisionBounds];
    for (const bounds of segments) geometry.push(hubRearPropColliderV133({
      x: placement ? bounds.x : vehicleBay.xStart + bounds.x, y: bounds.y, w: bounds.w, h: bounds.h,
      ...(placement?.schema === 195 ? {id:bounds.id} : {}),
      roomId: vehicleBay.id, role: bounds.role || 'vehicle-hull', actorId: actor.id, collisionOnly: true
    }));
  }
  return geometry;
}

export class HubGame {
  constructor(canvas, { audio, onAction = () => {}, onPersist = () => {}, onStatus = () => {} } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = audio;
    this.onAction = onAction;
    this.onPersist = onPersist;
    this.onStatus = onStatus;
    this.roomImages = new Map(HUB_DECKS.flatMap((deck) => deck.rooms).filter((room) => room.id !== DROPSHIP_HANGAR_ART_V55.roomId && !resolveHubRoomArtV56(room.id)).map((room) => [room.background, createImage(room.background)]));
    this.roomLayerImages = new Map([...HUB_ROOM_ART_ASSETS_V56, ...HUB_ROOM_FAR_ASSETS_V58, ...HUB_ROOM_MID_ASSETS_V58].map((source) => [source, createImage(source)]));
    this.farLayers = new Map(HUB_DECKS.map((deck) => [deck.farBackground, createImage(deck.farBackground)]));
    this.propImages = new Map(HUB_MODULAR_PROP_FILES.map((source) => [source, createImage(source)]));
    this.hubArtImages = new Map(HUB_ART_ASSETS_V55.map((source) => [source, createImage(source)]));
    this.vehicleArtImages = new Map(HUB_VEHICLE_ART_ASSETS_V58.map((source) => [source, createImage(source)]));
    this.playerSheets = new Map(Object.entries(PLAYER_SPRITE_FILES).map(([key, source]) => [key, createImage(source)]));
    this.playerSheet = this.playerSheets.get('playerLocomotion');
    this.playerAnimationV81 = new SpriteAnimationController();
    this.npcSheets = NPC_SPRITE_FILES.map(createImage);
    this.crewSheet = this.npcSheets[0];
    this.keys = new Set();
    this.running = false;
    this.last = 0;
    this.animationTime = 0;
    this.statusKey = '';
    this.reducedMotion = false;
    this.depthPresentationV116 = true;
    this.jumpQueued = 0;
    this.coyoteTime = 0;
    this.roomChangePulse = 0;
    this.doorStates = [];
    this.bind();
  }

  bind() {
    globalThis.addEventListener('keydown', (event) => {
      if (!this.running) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
      this.keys.add(event.code);
      if (event.repeat) return;
      if (event.code === 'F7') { event.preventDefault(); this.setDepthPresentationV116(!this.depthPresentationV116); }
      if (event.code === 'Space') this.jumpQueued = 0.14;
      if (event.code === 'KeyE') {
        // Interaction may synchronously focus an editable dialogue field.
        // Consume this key before that field can receive its default text.
        event.preventDefault();
        this.interact();
      }
      if (event.code === 'KeyW' || event.code === 'ArrowUp') this.useLift(-1);
      if (event.code === 'KeyS' || event.code === 'ArrowDown') this.useLift(1);
    });
    globalThis.addEventListener('keyup', (event) => this.keys.delete(event.code));
    globalThis.addEventListener('blur', () => this.keys.clear());
    this.canvas.addEventListener('pointerdown', () => this.audio?.unlock());
  }

  start(hubState = {}) {
    const deck = clamp(Number(hubState.deck) || 0, 0, HUB_DECKS.length - 1);
    const savedRoom = HUB_DECKS[deck].rooms.find((room) => room.id === hubState.roomId);
    const roomIndex = savedRoom?.index ?? 0;
    const defaultX = roomIndex * ROOM_WIDTH + 180;
    this.state = {
      deck,
      roomId: savedRoom?.id || HUB_DECKS[deck].rooms[0].id,
      positionX: clamp(Number(hubState.positionX) || defaultX, 40, WORLD_WIDTH - 90),
      facing: normalizePlayerFacingV81(hubState.facing),
      visited: Array.isArray(hubState.visited) ? [...new Set(hubState.visited)] : []
    };
    this.doorStates = buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, deck).map((door) => ({ ...door }));
    this.player = { x: this.state.positionX, y: FLOOR_Y - 92, w: 44, h: 92, vx: 0, vy: 0, grounded: true, facing: this.state.facing, health: 100, maxHealth: 100, alive: true, shockClock: 0, shockHits: 0 };
    prepareHubPlayerAppearanceV126(this);
    this.playerAnimationV81.reset('hub:player:echo9');
    this.hangarHazardCooldown = 0;
    this.camera = { x: clamp(this.player.x - LOGICAL_WIDTH / 2, 0, WORLD_WIDTH - LOGICAL_WIDTH) };
    this.npcs = this.createNpcs(deck);
    this.obstacles = this.createObstacles(deck);
    this.jumpQueued = 0;
    this.coyoteTime = 0.1;
    this.doorStates.forEach((door) => { door.progress = 0; });
    this.loopToken = (this.loopToken || 0) + 1;
    const token = this.loopToken;
    this.running = true;
    this.last = performance.now();
    this.animationTime = 0;
    this.enterCurrentRoom(true);
    this.draw();
    requestAnimationFrame((time) => this.loop(time, token));
  }

  stop(persist = true) {
    releaseHubPlayerAppearanceV126(this);
    if (!this.running) return;
    if (persist) this.persist();
    this.running = false;
    this.loopToken = (this.loopToken || 0) + 1;
    this.keys.clear();
  }

  pause() {
    if (!this.running) return false;
    this.persist();
    this.running = false;
    this.loopToken = (this.loopToken || 0) + 1;
    this.keys.clear();
    return true;
  }

  resume() {
    if (this.running || !this.state || !this.player) return false;
    this.loopToken = (this.loopToken || 0) + 1;
    const token = this.loopToken;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame((time) => this.loop(time, token));
    this.canvas.focus({ preventScroll: true });
    return true;
  }

  setReducedMotion(enabled) { this.reducedMotion = Boolean(enabled); }
  setDepthPresentationV116(enabled) { this.depthPresentationV116 = Boolean(enabled); this.draw(); }

  // Shared with V51's overridden world renderer. Never invent a global walk
  // plane for editor-authored floors or alter actor/collider coordinates.
  drawDepthFloorV116(ctx) {
    if (this.editorPlaytest || this.useGlobalFloor === false) return;
    const annex = this.currentAnnexV71?.();
    const rooms = annex ? [annex] : HUB_DECKS[this.state?.deck || 0].rooms;
    const cameraX = annex ? this.annexCameraV71.x : this.camera.x;
    for (const room of rooms) drawHubRoomDepthV119(ctx, cameraX, room,
      { width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT, floorY: FLOOR_Y });
  }

  drawDepthContactShadowV116(ctx, actor, floorY) {
    return drawHubContactShadowV116(ctx, actor, floorY, !this.editorPlaytest);
  }

  setControl(control, active) {
    const codes = { left: 'KeyA', right: 'KeyD', jump: 'Space' };
    if (control === 'interact' && active) { this.interact(); return; }
    const code = codes[control];
    if (!code) return;
    if (control === 'jump' && active) this.jumpQueued = 0.14;
    active ? this.keys.add(code) : this.keys.delete(code);
  }

  loop(time, token) {
    if (!this.running || token !== this.loopToken) return;
    const delta = Math.max(0, Math.min(0.034, (time - this.last) / 1000 || 0));
    this.last = time;
    this.update(delta);
    advanceHubPlayerAppearanceV126(this);
    this.draw();
    requestAnimationFrame((next) => this.loop(next, token));
  }

  update(delta) {
    this.animationTime += delta;
    this.jumpQueued = Math.max(0, this.jumpQueued - delta);
    this.roomChangePulse = Math.max(0, this.roomChangePulse - delta);
    this.player.shockClock = Math.max(0, (this.player.shockClock || 0) - delta);
    this.hangarHazardCooldown = Math.max(0, (this.hangarHazardCooldown || 0) - delta);
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight');
    const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const stunned = this.player.shockClock > 0;
    const targetVelocity = stunned ? 0 : (Number(right) - Number(left)) * (sprinting ? 370 : 270);
    const acceleration = this.player.grounded ? 15 : 8;
    this.player.vx += (targetVelocity - this.player.vx) * Math.min(1, delta * acceleration);
    if (Math.abs(this.player.vx) < 0.4 && !left && !right) this.player.vx = 0;
    if (this.player.vx) this.player.facing = Math.sign(this.player.vx);
    this.state.facing = normalizePlayerFacingV81(this.player.facing);

    if (this.player.grounded) this.coyoteTime = 0.1;
    else this.coyoteTime = Math.max(0, this.coyoteTime - delta);
    if (!stunned && this.jumpQueued > 0 && this.coyoteTime > 0) {
      this.player.vy = -665;
      this.player.grounded = false;
      this.jumpQueued = 0;
      this.coyoteTime = 0;
    }

    this.player.vy += GRAVITY * delta;
    const previousX = this.player.x;
    const previousBottom = this.player.y + this.player.h;
    this.player.x = clamp(this.player.x + this.player.vx * delta, 24, WORLD_WIDTH - this.player.w - 24);
    this.resolveHorizontal(previousX);
    this.player.y += this.player.vy * delta;
    this.player.grounded = false;
    this.resolveVertical(previousBottom);
    this.applyHangarHazard();

    const targetCamera = clamp(this.player.x - LOGICAL_WIDTH * 0.5, 0, WORLD_WIDTH - LOGICAL_WIDTH);
    this.camera.x += (targetCamera - this.camera.x) * Math.min(1, delta * (this.reducedMotion ? 12 : 5.5));
    for (const npc of this.npcs) {
      npc.x += npc.vx * delta;
      if (npc.x <= npc.min || npc.x >= npc.max) {
        npc.x = clamp(npc.x, npc.min, npc.max);
        npc.vx *= -1;
      }
    }
    const playerCenter = this.player.x + this.player.w / 2;
    for (const door of this.doorStates) {
      const target = Math.abs(playerCenter - door.x) < 182 ? 1 : 0;
      door.progress += (target - door.progress) * Math.min(1, delta * (this.reducedMotion ? 14 : 7));
    }
    this.state.positionX = Math.round(this.player.x);
    this.enterCurrentRoom(false);
    this.emitStatus();
  }

  applyHangarHazard() {
    if (HUB_DECKS[this.state.deck]?.id !== 'engineering' || this.hangarHazardCooldown > 0) return false;
    const room = HUB_DECKS[this.state.deck].rooms.find((entry) => entry.id === DROPSHIP_HANGAR_ART_V55.roomId);
    if (!room) return false;
    const bounds = ELECTRICAL_HAZARD_ART_V55.collisionBounds;
    const collider = { x: room.xStart + bounds.x, y: bounds.y, w: bounds.w, h: bounds.h };
    const feet = { x: this.player.x + 5, y: this.player.y + this.player.h - 14, w: this.player.w - 10, h: 14 };
    if (!overlap(feet, collider)) return false;
    this.player.health = Math.max(0, this.player.health - ELECTRICAL_HAZARD_ART_V55.damage);
    this.player.shockHits += 1;
    this.player.shockClock = ELECTRICAL_HAZARD_ART_V55.stunSeconds;
    this.hangarHazardCooldown = ELECTRICAL_HAZARD_ART_V55.damageIntervalSeconds;
    this.player.vx = 0;
    this.player.vy = -145;
    this.player.grounded = false;
    this.roomChangePulse = Math.max(this.roomChangePulse, 0.55);
    if (this.player.health <= 0) {
      this.player.health = this.player.maxHealth;
      this.player.x = room.xStart + 96;
      this.player.y = FLOOR_Y - this.player.h;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.shockClock = 0.45;
      this.playerAnimationV81?.reset('hub:player:echo9');
    }
    this.statusKey = '';
    return true;
  }

  createNpcs(deckIndex) {
    return HUB_DECKS[deckIndex].rooms.map((room, index) => ({
      sheet: (room.npcRow + index + deckIndex * 2) % NPC_SPRITE_FILES.length,
      row: 1,
      x: room.xStart + 420 + index * 34,
      y: FLOOR_Y - 92,
      w: 44,
      h: 92,
      vx: index % 2 ? -25 : 22,
      min: room.xStart + 390,
      max: room.xEnd - 210
    }));
  }

  createObstacles(deckIndex) {
    return buildHubObstacleGeometryV87(deckIndex);
  }

  resolveHorizontal(previousX) {
    for (const door of this.doorStates) {
      if (door.blocking === false || door.lift) continue;
      const collider = getHubBulkheadColliderV134(door);
      if (door.progress >= 0.82 || !overlap(this.player, collider)) continue;
      if (this.player.vx > 0 && previousX + this.player.w <= collider.x + 8) {
        this.player.x = collider.x - this.player.w;
      } else if (this.player.vx < 0 && previousX >= collider.x + collider.w - 8) {
        this.player.x = collider.x + collider.w;
      }
      this.player.vx = 0;
    }
    for (const obstacle of this.obstacles) {
      if (obstacle.collisionMode === 'one-way-top') continue;
      if (!overlap(this.player, obstacle)) continue;
      if (this.player.vx > 0 && previousX + this.player.w <= obstacle.x + 7) {
        this.player.x = obstacle.x - this.player.w;
        this.player.vx = 0;
      }
      if (this.player.vx < 0 && previousX >= obstacle.x + obstacle.w - 7) {
        this.player.x = obstacle.x + obstacle.w;
        this.player.vx = 0;
      }
    }
  }

  resolveVertical(previousBottom) {
    for (const obstacle of this.obstacles) {
      const horizontal = this.player.x + this.player.w > obstacle.x + 4 && this.player.x < obstacle.x + obstacle.w - 4;
      const landingTolerance = obstacle.collisionMode === 'one-way-top' ? 0.001 : 8;
      if (horizontal && this.player.vy >= 0 && previousBottom <= obstacle.y + landingTolerance && this.player.y + this.player.h >= obstacle.y) {
        this.player.y = obstacle.y - this.player.h;
        this.player.vy = 0;
        this.player.grounded = true;
      }
    }
    if (this.player.y + this.player.h >= FLOOR_Y) {
      this.player.y = FLOOR_Y - this.player.h;
      this.player.vy = 0;
      this.player.grounded = true;
    }
  }

  currentRoom() {
    const index = clamp(Math.floor((this.player.x + this.player.w / 2) / ROOM_WIDTH), 0, 3);
    return HUB_DECKS[this.state.deck].rooms[index];
  }

  enterCurrentRoom(force) {
    const room = this.currentRoom();
    if (!force && room.id === this.state.roomId) return;
    this.state.roomId = room.id;
    this.roomChangePulse = this.reducedMotion ? 0.35 : 1.25;
    if (!this.state.visited.includes(room.id)) this.state.visited.push(room.id);
    this.persist();
  }

  nearestLift() {
    const room = this.currentRoom();
    const playerCenter = this.player.x + this.player.w / 2;
    return this.doorStates.find((door) => door.lift && door.roomId === room.id && Math.abs(playerCenter - door.x) < 128);
  }

  nearestInteraction() {
    const room = this.currentRoom();
    if (room.id === DROPSHIP_HANGAR_ART_V55.roomId) {
      for (const actor of [DROPSHIP_HANGAR_ART_V55.controlBooth, DROPSHIP_HANGAR_ART_V55.dropship]) {
        const bounds = actor.interactionBounds;
        const placement=getHubVehiclePlacementV136(room,actor);
        if(placement?.access==='native-upper-catwalk'&&!canUseHubHangarBoothV196(room,actor,this.player))continue;
        const worldBounds = placement?.interactionBounds
          || { x: room.xStart + bounds.x, y: bounds.y, w: bounds.w, h: bounds.h };
        if (!overlap(this.player, worldBounds)) continue;
        return {
          id: actor.id,
          roomId: room.id,
          kind: actor.kind,
          vehicleId: actor.vehicleId,
          action: actor.action,
          description: actor.description,
          interactionPriority: actor.interactionPriority,
          interactionBounds: worldBounds
        };
      }
      return null;
    }
    const vehicleContract = resolveHubVehicleArtV58(room.id);
    if (vehicleContract) {
      const actor = vehicleContract.vehicle;
      const bounds = actor.interactionBounds;
      const worldBounds = getHubVehiclePlacementV136(room, actor)?.interactionBounds
        || { x: room.xStart + bounds.x, y: bounds.y, w: bounds.w, h: bounds.h };
      if (overlap(this.player, worldBounds)) {
        return {
          id: actor.id,
          roomId: room.id,
          kind: actor.kind,
          vehicleId: actor.vehicleId,
          action: actor.action,
          description: actor.description,
          interactionPriority: 60,
          interactionBounds: worldBounds
        };
      }
    }
    const bounds = room.propInteractionBounds;
    const playerCenter = this.player.x + this.player.w / 2;
    return bounds && playerCenter >= bounds.x && playerCenter <= bounds.x + bounds.w
      // V188 full run (2026-11-22): the briefing operations table is a priority station (story
      // objectives send the marine there) so the crew standing around it cannot hide it.
      ? { ...room, interactionPriority: room.id === 'briefing' ? 100 : 10, interactionBounds: bounds }
      : null;
  }

  interact() {
    if (!this.running) return;
    const interaction = this.nearestInteraction();
    const lift = this.nearestLift();
    const playerCenter = this.player.x + this.player.w / 2;
    const interactionBounds = interaction?.interactionBounds || interaction?.propInteractionBounds;
    const interactionCenter = interactionBounds ? interactionBounds.x + interactionBounds.w / 2 : Number.POSITIVE_INFINITY;
    const interactionDistance = Math.abs(playerCenter - interactionCenter);
    const liftDistance = lift ? Math.abs(playerCenter - lift.x) : Number.POSITIVE_INFINITY;
    const useLiftFirst = Boolean(lift
      && (!interaction || (Number(interaction.interactionPriority || 0) < 100 && liftDistance < interactionDistance)));
    if (useLiftFirst) {
      this.useLift(1, true);
      return;
    }
    if (interaction) {
      this.audio?.ui();
      this.onAction({ ...interaction, deck: this.state.deck });
      this.persist();
      return;
    }
    if (lift) this.useLift(1, true);
  }

  useLift(direction, wrap = false) {
    const lift = this.nearestLift();
    if (!this.running || !lift) return;
    let next = this.state.deck + direction;
    if (wrap) next = (this.state.deck + 1) % HUB_DECKS.length;
    if (next < 0 || next >= HUB_DECKS.length || next === this.state.deck) return;
    const destination = lift.destinations.find((entry) => entry.deckIndex === next);
    if (!destination?.roomId) return;
    this.state.deck = next;
    this.state.roomId = destination.roomId;
    this.player.x = clamp(destination.destinationX, 40, WORLD_WIDTH - this.player.w - 40);
    this.state.positionX = Math.round(this.player.x);
    this.doorStates = buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, next).map((door) => ({ ...door }));
    if (!this.state.visited.includes(this.state.roomId)) this.state.visited.push(this.state.roomId);
    this.npcs = this.createNpcs(next);
    this.obstacles = this.createObstacles(next);
    this.statusKey = '';
    this.roomChangePulse = this.reducedMotion ? 0.35 : 1.25;
    this.audio?.ui();
    this.persist();
    this.emitStatus();
  }

  persist() {
    this.onPersist({
      deck: this.state.deck,
      roomId: this.state.roomId,
      positionX: Math.round(this.player.x),
      facing: normalizePlayerFacingV81(this.player.facing),
      visited: [...new Set(this.state.visited)]
    });
  }

  emitStatus() {
    const room = this.currentRoom();
    const interaction = this.nearestInteraction();
    const lift = this.nearestLift();
    const prompt = this.player.shockClock > 0
      ? `SURCHARGE ÉLECTRIQUE · INTÉGRITÉ ${Math.ceil(this.player.health)}%`
      : interaction
      ? `E — ${interaction.description}`
      : lift
        ? `${lift.shaftLabel} · W / S — choisir un pont · E — pont suivant`
        : 'A / D — marcher · MAJ — courir · ESPACE — franchir · E — utiliser';
    const payload = {
      deck: this.state.deck,
      deckName: HUB_DECKS[this.state.deck].name,
      roomId: room.id,
      roomName: room.name,
      prompt,
      visited: this.state.visited.length,
      hubIntegrity: Math.ceil(this.player.health),
      electricalShock: Number(this.player.shockClock.toFixed(2))
    };
    const key = JSON.stringify(payload);
    if (key === this.statusKey) return;
    this.statusKey = key;
    this.onStatus(payload);
  }

  getAssetReport() {
    const roomAssetsReady = [...this.roomImages.values()].filter(assetReady).length;
    const roomLayerAssetsReady = [...this.roomLayerImages.values()].filter(assetReady).length;
    const parallaxAssetsReady = [...this.farLayers.values()].filter(assetReady).length;
    const propAssetsReady = [...this.propImages.values()].filter(assetReady).length;
    const hubArtAssetsReady = [...this.hubArtImages.values()].filter(assetReady).length;
    const vehicleArtAssetsReady = [...this.vehicleArtImages.values()].filter(assetReady).length;
    const runtimeArtReady = [...this.playerSheets.values(), ...this.npcSheets].filter(assetReady).length;
    return {
      roomAssetsReady,
      roomAssetCount: this.roomImages.size,
      roomLayerAssetsReady,
      roomLayerAssetCount: this.roomLayerImages.size,
      parallaxAssetsReady,
      parallaxAssetCount: this.farLayers.size,
      propAssetsReady,
      propAssetCount: this.propImages.size,
      hubArtAssetsReady,
      hubArtAssetCount: this.hubArtImages.size,
      vehicleArtAssetsReady,
      vehicleArtAssetCount: this.vehicleArtImages.size,
      readyAssetCount: roomAssetsReady + roomLayerAssetsReady + parallaxAssetsReady + propAssetsReady + hubArtAssetsReady + vehicleArtAssetsReady,
      modularAssetCount: HUB_MODULAR_ASSETS.length,
      runtimeArtReady,
      runtimeArtCount: this.npcSheets.length + 1,
      totalReadyAssetCount: roomAssetsReady + roomLayerAssetsReady + parallaxAssetsReady + propAssetsReady + hubArtAssetsReady + vehicleArtAssetsReady + runtimeArtReady
    };
  }

  getSnapshot() {
    const room = this.player ? this.currentRoom() : HUB_DECKS[0].rooms[0];
    const assetReport = this.getAssetReport();
    const playerCenter = (this.player?.x || 0) + (this.player?.w || 0) / 2;
    const activeDoor = this.doorStates.reduce((nearest, door) => !nearest || Math.abs(playerCenter - door.x) < Math.abs(playerCenter - nearest.x) ? door : nearest, null);
    const nativePaints = this.editorPlaytest || this.currentAnnexV71?.() || this.hubTrainingV132?.active ? []
      : [...(this.hubPropPlacementsRenderedV139?.values() || [])];
    return {
      running: this.running,
      playerAppearanceV126: hubPlayerAppearanceSnapshotV126(this),
      playerSupportV139: this.player?.supportShadowV139 ? { ...this.player.supportShadowV139 } : null,
      hubPropPlacementV139: { current: structuredClone(nativePaints.find(entry => entry.roomId === room.id) || null),
        rendered: structuredClone(nativePaints), sourceStatus: 'actual-native-prop-paint-calls' },
      presentationV116: getHubRoomPresentationV119(this.currentAnnexV71?.() || room).presentationMode,
      roomPresentationV119: getHubRoomPresentationV119(this.currentAnnexV71?.() || room, this.depthPresentationV116),
      deck: this.state?.deck ?? 0,
      roomId: room.id,
      roomBackground: room.id === DROPSHIP_HANGAR_ART_V55.roomId || resolveHubRoomArtV56(room.id) ? null : room.background,
      roomComposition: room.id === DROPSHIP_HANGAR_ART_V55.roomId
        ? 'modular-v55' : resolveHubRoomArtV56(room.id) ? 'modular-v56' : 'room-bitmap',
      x: Math.round(this.player?.x || 0),
      y: Math.round(this.player?.y || 0),
      cameraX: Math.round(this.camera?.x || 0),
      visited: this.state?.visited?.length || 0,
      npcCount: this.npcs?.length || 0,
      obstacleCount: this.obstacles?.length || 0,
      roomSceneScale: room.profile?.sceneScale || 1,
      roomFloorRatio: room.profile?.floorRatio || 0.82,
      roomCollisionSource: room.collisionSource || 'fallback',
      activeDoorState: Number((activeDoor?.progress || 0).toFixed(2)),
      activeDoorId: activeDoor?.id || null,
      activeLiftShaftId: this.nearestLift()?.shaftId || null,
      doorNetworkCount: this.doorStates.length,
      hubBulkheadDepthV134: { source: 'original-vector-architecture', gameplayPlane: '2d',
        doors: this.currentAnnexV71?.() || this.editorPlaytest ? []
          : this.doorStates.filter(door => !door.lift).map(door => this.bulkheadDrawnV134?.get(door.id)).filter(Boolean) },
      roomAssetsReady: assetReport.roomAssetsReady,
      roomLayerAssetsReady: assetReport.roomLayerAssetsReady,
      parallaxAssetsReady: assetReport.parallaxAssetsReady,
      propAssetsReady: assetReport.propAssetsReady,
      hubArtAssetsReady: assetReport.hubArtAssetsReady,
      hubArtAssetCount: assetReport.hubArtAssetCount,
      vehicleArtAssetsReady: assetReport.vehicleArtAssetsReady,
      vehicleArtAssetCount: assetReport.vehicleArtAssetCount,
      hubIntegrity: Math.ceil(this.player?.health || 0),
      shockHits: this.player?.shockHits || 0,
      modularAssetCount: assetReport.modularAssetCount,
      readyAssetCount: assetReport.readyAssetCount,
      runtimeArtReady: assetReport.runtimeArtReady,
      totalReadyAssetCount: assetReport.totalReadyAssetCount
    };
  }

  draw() {
    if (!this.player) return;
    this.hubPropPlacementsRenderedV139 = new Map();
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.drawBackdrop(ctx);
    ctx.save();
    ctx.translate(-this.camera.x, 0);
    this.drawWorld(ctx);
    ctx.restore();
    this.drawForegroundParallax(ctx);
    this.drawHud(ctx);
    ctx.restore();
  }

  drawBackdrop(ctx) {
    const deck = HUB_DECKS[this.state.deck];
    const image = this.farLayers.get(deck.farBackground);
    const gradient = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    gradient.addColorStop(0, '#020607');
    gradient.addColorStop(0.58, '#081112');
    gradient.addColorStop(1, '#111712');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    if (assetReady(image)) {
      const height = LOGICAL_HEIGHT;
      const width = image.naturalWidth * (height / image.naturalHeight);
      const offset = -((this.camera.x * 0.14) % width);
      ctx.globalAlpha = 0.78;
      for (let x = offset - width; x < LOGICAL_WIDTH + width; x += width) ctx.drawImage(resolveSpriteDrawableV134(image), x, 0, width, height);
      ctx.globalAlpha = 1;
    }
    const shade = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    shade.addColorStop(0, 'rgba(0, 4, 7, .12)');
    shade.addColorStop(0.7, 'rgba(0, 5, 5, .05)');
    shade.addColorStop(1, 'rgba(0, 3, 3, .58)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  }

  drawWorld(ctx) {
    const deck = HUB_DECKS[this.state.deck];
    const farImage = this.farLayers.get(deck.farBackground);
    for (const room of deck.rooms) this.drawRoomModule(ctx, room, farImage);

    ctx.fillStyle = 'rgba(5, 10, 9, .84)';
    ctx.fillRect(0, FLOOR_Y, WORLD_WIDTH, LOGICAL_HEIGHT - FLOOR_Y);
    ctx.fillStyle = '#829789';
    ctx.fillRect(0, FLOOR_Y, WORLD_WIDTH, 4);
    ctx.fillStyle = 'rgba(2, 7, 6, .68)';
    for (let x = 12; x < WORLD_WIDTH; x += 48) ctx.fillRect(x, FLOOR_Y + 16, 30, 8);
    this.drawDepthFloorV116(ctx);

    for (const room of deck.rooms) {
      this.drawRoomMarker(ctx, room);
      if (room.id !== DROPSHIP_HANGAR_ART_V55.roomId) this.drawInteractionProp(ctx, room);
    }
    for (const obstacle of this.obstacles) this.drawObstacle(ctx, obstacle);
    for (const door of this.doorStates) if (door.lift) this.drawDoor(ctx, door);
    for (const door of this.doorStates) if (!door.lift) this.drawDoor(ctx, door, 'back');
    for (const npc of this.npcs) {
      this.drawDepthContactShadowV116(ctx, npc, npc.y + npc.h);
      const frame = this.reducedMotion ? 0 : Math.floor(this.animationTime * 8 + npc.sheet) % 4;
      const image = this.npcSheets[npc.sheet] || this.crewSheet;
      const human = resolveHumanAtlasGeometryV133({ actor: { ...npc, facing: npc.vx < 0 ? -1 : 1 },
        sheet: { path: NPC_SPRITE_FILES[npc.sheet], sourceFacing: 1 }, column: frame, row: 1, surface: 'hub' });
      npc.humanVisualV133 = human;
      if (drawHumanAtlasV133(ctx, image, human)) continue;
      const renderWidth = 82;
      const renderHeight = 126;
      const renderY = npc.y + npc.h - renderHeight * (240 / 256);
      this.drawSheetCell(ctx, image, frame, 1, npc.x + npc.w / 2 - renderWidth / 2, renderY, renderWidth, renderHeight, npc.vx < 0, 4, 4);
    }
    this.drawPlayer(ctx);
    for (const door of this.doorStates) if (!door.lift) this.drawDoor(ctx, door);
    for (const room of deck.rooms) {
      if (room.id === DROPSHIP_HANGAR_ART_V55.roomId) this.drawModularHangar(ctx, room, 'front');
      else if (resolveHubRoomArtV56(room.id)) this.drawModularRoomV56(ctx, room, 'front');
    }
  }

  drawRoomModule(ctx, room, farImage) {
    const image = this.roomImages.get(room.background);
    const roomWidth = room.profile?.worldWidth || ROOM_WIDTH;
    const modularHangar = room.id === DROPSHIP_HANGAR_ART_V55.roomId;
    const modularRoom = resolveHubRoomArtV56(room.id);
    ctx.fillStyle = room.index % 2 ? '#0a1111' : '#080e0f';
    ctx.fillRect(room.xStart, 0, roomWidth, FLOOR_Y);
    this.drawHubRoomFarV58(ctx, room);
    if (modularRoom || modularHangar) this.drawViewportParallax(ctx, room.viewport, farImage, room);
    if (modularRoom) {
      this.drawModularRoomV56(ctx, room, 'back');
      this.drawHubRoomMidV58(ctx, room);
    } else {
      if (modularHangar) {
        this.drawModularHangar(ctx, room, 'back');
      }
      else if (assetReady(image)) {
        const width = roomWidth * (room.profile?.sceneScale || 1);
        const height = image.naturalHeight * (width / image.naturalWidth);
        const x = room.xStart + (roomWidth - width) / 2;
        const y = FLOOR_Y - height * (room.profile?.floorRatio || 0.82);
        ctx.save();
        ctx.beginPath();
        ctx.rect(room.xStart, 0, roomWidth, FLOOR_Y);
        ctx.clip();
        ctx.drawImage(resolveSpriteDrawableV134(image), x, y, width, height);
        ctx.restore();
      }
      if (!modularHangar) this.drawViewportParallax(ctx, room.viewport, farImage, room);
    }
    const edgeShade = ctx.createLinearGradient(room.xStart, 0, room.xEnd, 0);
    edgeShade.addColorStop(0, 'rgba(0, 3, 4, .42)');
    edgeShade.addColorStop(0.08, 'rgba(0, 3, 4, 0)');
    edgeShade.addColorStop(0.92, 'rgba(0, 3, 4, 0)');
    edgeShade.addColorStop(1, 'rgba(0, 3, 4, .42)');
    ctx.fillStyle = edgeShade;
    ctx.fillRect(room.xStart, 160, roomWidth, FLOOR_Y - 160);
    this.drawRoomLightingV58(ctx, room);
    this.drawVehicleBayActorV58(ctx, room);
  }

  drawRoomLightingV58(ctx, room) {
    const lighting = resolveHubRoomLightingV58(room.id);
    if (!lighting) return;
    const roomWidth = room.profile?.worldWidth || ROOM_WIDTH;
    ctx.save();
    ctx.beginPath();
    ctx.rect(room.xStart, 0, roomWidth, FLOOR_Y);
    ctx.clip();
    ctx.fillStyle = lighting.tint;
    ctx.fillRect(room.xStart, 150, roomWidth, FLOOR_Y - 150);
    const vignette = ctx.createLinearGradient(room.xStart, 0, room.xEnd, 0);
    vignette.addColorStop(0, lighting.vignette);
    vignette.addColorStop(0.18, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(0.82, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, lighting.vignette);
    ctx.fillStyle = vignette;
    ctx.fillRect(room.xStart, 150, roomWidth, FLOOR_Y - 150);
    ctx.restore();
  }

  drawVehicleBayActorV58(ctx, room) {
    const contract = resolveHubVehicleArtV58(room.id);
    if (!contract) return;
    const actor = contract.vehicle;
    const image = this.vehicleArtImages.get(actor.asset);
    if (!assetReady(image)) return;
    const source = actor.sourceOpaqueBounds;
    const cellX = actor.sourceCell.column * actor.sheet.cellWidth;
    const cellY = actor.sourceCell.row * actor.sheet.cellHeight;
    const target = actor.renderBounds;
    const targetX = room.xStart + target.x;
    const active = this.nearestInteraction()?.id === actor.id;
    ctx.save();
    ctx.beginPath();
    ctx.rect(room.xStart, 0, room.profile?.worldWidth || ROOM_WIDTH, LOGICAL_HEIGHT);
    ctx.clip();
    if (active) {
      ctx.shadowColor = 'rgba(126, 211, 153, .55)';
      ctx.shadowBlur = this.reducedMotion ? 8 : 9 + Math.sin(this.animationTime * 4) * 3;
    }
    ctx.drawImage(
      resolveSpriteDrawableV134(image),
      cellX + source.x, cellY + source.y, source.w, source.h,
      targetX, target.y, target.w, target.h
    );
    ctx.restore();
  }

  drawModularHangar(ctx, room, phase) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(room.xStart, 0, room.profile?.worldWidth || ROOM_WIDTH, LOGICAL_HEIGHT);
    ctx.clip();
    let midDrawn = false;
    for (const entry of DROPSHIP_HANGAR_ART_V55.renderStack) {
      if (entry.phase !== phase || !entry.asset) continue;
      if (phase === 'back' && !midDrawn && entry.kind === 'vehicle-sprite') {
        this.drawHubRoomMidV58(ctx, room);
        midDrawn = true;
      }
      const image = this.hubArtImages.get(entry.asset);
      if (!assetReady(image)) continue;
      const target = entry.renderBounds;
      const targetX = room.xStart + target.x;
      ctx.save();
      if (entry.kind === 'station-prop' && this.nearestInteraction()?.id === entry.id) {
        ctx.shadowColor = 'rgba(226, 203, 121, .62)';
        ctx.shadowBlur = this.reducedMotion ? 8 : 9 + Math.sin(this.animationTime * 4) * 3;
      }
      if (entry.kind === 'electrical') {
        const pulse = this.reducedMotion ? 0.78 : 0.64 + Math.sin(this.animationTime * 13) * 0.22;
        ctx.globalAlpha = clamp(pulse, 0.38, 0.94);
      }
      if (entry.kind === 'vehicle-sprite') {
        const source = entry.sourceOpaqueBounds;
        const cellX = entry.sourceCell.column * entry.sheet.cellWidth;
        const cellY = entry.sourceCell.row * entry.sheet.cellHeight;
        ctx.drawImage(
          resolveSpriteDrawableV134(image),
          cellX + source.x, cellY + source.y, source.w, source.h,
          targetX, target.y, target.w, target.h
        );
      } else {
        const source = entry.sourceCrop;
        ctx.drawImage(resolveSpriteDrawableV134(image), source.x, source.y, source.w, source.h, targetX, target.y, target.w, target.h);
      }
      ctx.restore();
    }
    if (phase === 'back' && !midDrawn) this.drawHubRoomMidV58(ctx, room);
    ctx.restore();
  }

  drawModularRoomV56(ctx, room, phase) {
    const contract = resolveHubRoomArtV56(room.id);
    if (!contract) return;
    const entry = contract.renderStack.find((candidate) => candidate.phase === phase && candidate.asset);
    const image = entry && this.roomLayerImages.get(entry.asset);
    if (!entry || !assetReady(image)) return;
    const roomWidth = room.profile?.worldWidth || ROOM_WIDTH;
    const target = getHubRoomLayerBounds(room, entry.renderBounds);
    ctx.save();
    ctx.beginPath();
    ctx.rect(room.xStart, 0, roomWidth, LOGICAL_HEIGHT);
    ctx.clip();
    ctx.drawImage(
      resolveSpriteDrawableV134(image), 0, 0, image.naturalWidth, image.naturalHeight,
      target.x, target.y, target.w, target.h
    );
    ctx.restore();
  }

  drawHubRoomFarV58(ctx, room) {
    const layer = resolveHubRoomFarArtV58(room.id);
    if (!layer) return;
    const image = this.roomLayerImages.get(layer.asset);
    if (!assetReady(image)) return;
    const roomWidth = room.profile?.worldWidth || ROOM_WIDTH;
    const target = getHubRoomLayerBounds(room, layer.renderBounds);
    const drift = hubFarParallaxV116(this.camera?.x ?? room.xStart, room, this.depthPresentationV116 && !this.reducedMotion);
    ctx.save();
    ctx.beginPath();
    ctx.rect(room.xStart, 0, roomWidth, LOGICAL_HEIGHT);
    ctx.clip();
    ctx.drawImage(
      resolveSpriteDrawableV134(image), 0, 0, image.naturalWidth, image.naturalHeight,
      target.x + drift, target.y, target.w, target.h
    );
    ctx.restore();
  }

  drawHubRoomMidV58(ctx, room) {
    const layer = resolveHubRoomMidArtV58(room.id);
    if (!layer) return;
    const image = this.roomLayerImages.get(layer.asset);
    if (!assetReady(image)) return;
    const roomWidth = room.profile?.worldWidth || ROOM_WIDTH;
    const target = getHubRoomLayerBounds(room, layer.renderBounds);
    ctx.save();
    ctx.beginPath();
    ctx.rect(room.xStart, 0, roomWidth, LOGICAL_HEIGHT);
    ctx.clip();
    ctx.drawImage(
      resolveSpriteDrawableV134(image), 0, 0, image.naturalWidth, image.naturalHeight,
      target.x, target.y, target.w, target.h
    );
    ctx.restore();
  }

  drawViewportParallax(ctx, viewport, image, room = null) {
    if (!assetReady(image)) return;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(viewport.x, viewport.y, viewport.w, viewport.h, 9);
    ctx.clip();
    ctx.fillStyle = '#020809';
    ctx.fillRect(viewport.x, viewport.y, viewport.w, viewport.h);
    const scale = Math.max(viewport.w / image.naturalWidth, viewport.h / image.naturalHeight) * 1.18;
    const height = image.naturalHeight * scale;
    const width = image.naturalWidth * scale;
    const maxDrift = Math.max(0, width - viewport.w);
    const presentation = getHubRoomPresentationV119(room, this.depthPresentationV116);
    const drift = maxDrift && !this.reducedMotion && presentation.presentationMode === '2.5d'
      ? clamp((this.camera.x - (room?.xStart || 0)) * .09, 0, maxDrift) : maxDrift / 2;
    ctx.globalAlpha = 0.68;
    ctx.drawImage(resolveSpriteDrawableV134(image), viewport.x - drift, viewport.y - (height - viewport.h) / 2, width, height);
    ctx.globalAlpha = 1;
    const glass = ctx.createLinearGradient(viewport.x, viewport.y, viewport.x, viewport.y + viewport.h);
    glass.addColorStop(0, 'rgba(139, 200, 203, .16)');
    glass.addColorStop(0.45, 'rgba(10, 27, 30, .08)');
    glass.addColorStop(1, 'rgba(0, 5, 7, .32)');
    ctx.fillStyle = glass;
    ctx.fillRect(viewport.x, viewport.y, viewport.w, viewport.h);
    ctx.restore();
    ctx.strokeStyle = 'rgba(115, 149, 144, .78)';
    ctx.lineWidth = 5;
    ctx.strokeRect(viewport.x - 3, viewport.y - 3, viewport.w + 6, viewport.h + 6);
    ctx.strokeStyle = 'rgba(6, 12, 12, .92)';
    ctx.lineWidth = 2;
    ctx.strokeRect(viewport.x + 3, viewport.y + 3, viewport.w - 6, viewport.h - 6);
  }

  drawRoomMarker(ctx, room) {
    const current = this.currentRoom().id === room.id;
    if (!current || this.roomChangePulse <= 0) return;
    ctx.fillStyle = current ? 'rgba(9, 21, 17, .82)' : 'rgba(3, 9, 9, .66)';
    ctx.fillRect(room.xStart + 22, 176, 268, 34);
    ctx.strokeStyle = current ? '#8ac89b' : '#3e584d';
    ctx.strokeRect(room.xStart + 22.5, 176.5, 268, 34);
    ctx.fillStyle = current ? '#b9e8c5' : '#95a79d';
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.fillText(`${String(room.index + 1).padStart(2, '0')} · ${room.name.toUpperCase()}`, room.xStart + 36, 198);
  }

  drawInteractionProp(ctx, room) {
    if (room.propPlacementV139?.visible === false) {
      this.hubPropPlacementsRenderedV139 ||= new Map();
      this.hubPropPlacementsRenderedV139.set(room.id, {
        ...structuredClone(room.propPlacementV139), painted: false,
        omittedReason: room.propPlacementV139.omittedReason,
        target: null, frameTime: this.animationTime
      });
      return;
    }
    const image = this.propImages.get(room.prop);
    const active = this.nearestInteraction()?.id === room.id;
    const pulse = this.reducedMotion ? 0.45 : 0.45 + Math.sin(this.animationTime * 4) * 0.15;
    const bounds = room.propRenderBounds;
    if (active) {
      const glow = ctx.createRadialGradient(room.x, bounds.y + bounds.h * 0.55, 8, room.x, bounds.y + bounds.h * 0.55, bounds.h);
      glow.addColorStop(0, `rgba(127, 225, 159, ${pulse})`);
      glow.addColorStop(1, 'rgba(127, 225, 159, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(bounds.x - 24, bounds.y - 24, bounds.w + 48, bounds.h + 48);
    }
    const decor = this.paintHubDecorFurnishingV194?.(ctx, room.propPlacementV139, { roomId: room.id });
    if (!decor && assetReady(image)) {
      const height = bounds.h;
      const width = bounds.w;
      if (room.propSourceBounds) {
        const [left, top, right, bottom] = room.propSourceBounds;
        ctx.drawImage(resolveSpriteDrawableV134(image), left, top, right - left, bottom - top, bounds.x, bounds.y, width, height);
      } else ctx.drawImage(resolveSpriteDrawableV134(image), bounds.x, bounds.y, width, height);
    }
    if (room.propPlacementV139) {
      this.hubPropPlacementsRenderedV139 ||= new Map();
      this.hubPropPlacementsRenderedV139.set(room.id, {
        ...structuredClone(room.propPlacementV139), painted: Boolean(decor || assetReady(image)),
        ...(decor ? { decorV194: decor } : {}),
        omittedReason: assetReady(image) ? null : 'native-prop-image-not-ready',
        image: { asset: room.prop, width: image?.naturalWidth || 0, height: image?.naturalHeight || 0 },
        source: { ...room.propPlacementV139.source }, target: { ...bounds }, frameTime: this.animationTime
      });
    }
    ctx.fillStyle = active ? '#9be1ad' : '#d0a952';
    ctx.fillRect(room.x - 3, bounds.y - 14, 6, 6);
  }

  drawObstacle(ctx, obstacle) {
    if (obstacle.collisionOnly) return;
    const sources = [
      '/assets/openai/hub/props/vehicle-lift.png',
      '/assets/openai/hub/props/mess-table.png',
      '/assets/openai/hub/props/workbench.png'
    ];
    const image = this.propImages.get(sources[obstacle.style]);
    if (assetReady(image)) {
      const scale = Math.min((obstacle.w + 10) / image.naturalWidth, (obstacle.h + 10) / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      ctx.drawImage(resolveSpriteDrawableV134(image), obstacle.x + (obstacle.w - width) / 2, FLOOR_Y - height, width, height);
    } else {
      ctx.fillStyle = '#2b3732';
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
    }
  }

  drawDoor(ctx, door, phase = 'front') {
    const presentationMode = getHubRoomPresentationV119(door.roomId || this.currentRoom()).presentationMode;
    if (!door.lift && drawHubBulkheadDepthV134(ctx, door, { phase,
      materialPainter:this.paintHubDecorMetalV195?.bind(this),presentationMode,
      playerCenterX: this.player ? this.player.x + this.player.w / 2 : null })) {
      this.bulkheadDrawnV134 ||= new Map();
      const previous = this.bulkheadDrawnV134.get(door.id), phases = phase === 'back' ? [] : previous?.drawnPhases || [];
      const geometry = hubBulkheadDepthGeometryV134(door, { presentationMode }), cameraX = this.camera?.x || 0;
      this.bulkheadDrawnV134.set(door.id, { ...geometry, cameraX,
        onScreen: geometry.bounds.x + geometry.bounds.w > cameraX && geometry.bounds.x < cameraX + LOGICAL_WIDTH,
        drawnPhases: [...new Set([...phases, phase])] });
      return;
    }
    const source = door.lift ? '/assets/openai/hub/props/lift-door.png' : '/assets/openai/hub/props/bulkhead-door.png';
    const image = this.propImages.get(source);
    if (!assetReady(image)) return;
    const { x, y, w: width, h: height } = getHubDoorBounds(door);
    if (door.lift) {
      drawHubElevatorDoorV142(ctx, image, { x, y, w: width, h: height }, door.progress);
    } else {
      const halfSource = image.naturalWidth / 2;
      const halfTarget = width / 2;
      const slide = door.progress * halfTarget * 0.78;
      ctx.save();
      ctx.globalAlpha = 0.98;
      ctx.drawImage(resolveSpriteDrawableV134(image), 0, 0, halfSource, image.naturalHeight, x - slide, y, halfTarget, height);
      ctx.drawImage(resolveSpriteDrawableV134(image), halfSource, 0, halfSource, image.naturalHeight, x + halfTarget + slide, y, halfTarget, height);
      ctx.restore();
    }
    ctx.fillStyle = door.progress > 0.5 ? '#89d99f' : '#d15a4d';
    ctx.fillRect(door.x - 3, y + 14, 6, 9);
    const playerCenter = this.player.x + this.player.w / 2;
    if (Math.abs(playerCenter - door.x) < 520) {
      const label = door.lift ? door.shaftLabel : door.destinationLabel;
      ctx.font = '700 10px ui-monospace, monospace';
      const labelWidth = Math.min(310, ctx.measureText(label).width + 18);
      ctx.fillStyle = 'rgba(2, 8, 7, .88)';
      ctx.fillRect(door.x - labelWidth / 2, y - 24, labelWidth, 18);
      ctx.strokeStyle = door.lift ? '#76a692' : '#526b5d';
      ctx.strokeRect(door.x - labelWidth / 2 + 0.5, y - 23.5, labelWidth - 1, 17);
      ctx.fillStyle = '#b7d1be';
      ctx.textAlign = 'center';
      ctx.fillText(label, door.x, y - 11);
      ctx.textAlign = 'left';
    }
  }

  drawPlayer(ctx) {
    loadPlayerCostumeAssetsV119(this.playerSheets, this.playerCostumeIdV119);
    const shadowSupport = this.player.y + this.player.h;
    const shadow = !this.ventActorV62?.ventTransit
      ? this.drawDepthContactShadowV116(ctx, this.player, shadowSupport) : null;
    this.player.supportShadowV139 = shadow
      ? { ...shadow, drawn: true, contactY: shadow.supportY, frameTime: this.animationTime }
      : { schema: 139, drawn: false, contactY: null, frameTime: this.animationTime,
        omittedReason: this.ventActorV62?.ventTransit || this.player.ventTransit ? 'duct-transit'
          : this.player.climbing ? 'ladder-contact' : this.player.grounded === false ? 'airborne'
          : this.player.inVehicle ? 'vehicle-mounted' : 'presentation-disabled' };
    const request = resolvePlayerAnimation(this.player, false);
    const sample = this.playerAnimationV81.sample('hub:player:echo9', request, this.animationTime, {
      emit: false,
      physicalActor: this.player,
      physicalContext: `hub:${this.state?.deck ?? ''}:${this.currentAnnexV71?.()?.id ?? 'deck'}`,
      reducedMotion: Boolean(this.reducedMotion)
    });
    const sheet = sample?.sheet || resolveSpriteSheet('player.echo9-marine.locomotion');
    const render = drawHubPlayerAppearanceV126(this, ctx, sample) || drawPlayerSpriteV81(ctx, {
      sheet,
      image: this.playerSheets.get(sheet?.imageKey) || this.playerSheet,
      sample,
      pivot: SPRITE_PIVOTS[sheet?.pivot],
      entity: this.player,
      costumeId: this.playerCostumeIdV119,
      costumeImages: this.playerSheets,
      surface: 'hub'
    });
    this.player.playerVisualV81 = { schema: 81, sheetId: render.sheetId, fallback: render.fallback, reason: render.reason, facing: render.facing };
  }

  drawSheetCell(ctx, image, column, row, x, y, width, height, flip, columns, rows) {
    if (!assetReady(image)) return;
    const cellWidth = image.naturalWidth / columns;
    const cellHeight = image.naturalHeight / rows;
    ctx.save();
    if (flip) {
      ctx.translate(x + width, y);
      ctx.scale(-1, 1);
      ctx.drawImage(resolveSpriteDrawableV134(image), column * cellWidth, row * cellHeight, cellWidth, cellHeight, 0, 0, width, height);
    } else {
      ctx.drawImage(resolveSpriteDrawableV134(image), column * cellWidth, row * cellHeight, cellWidth, cellHeight, x, y, width, height);
    }
    ctx.restore();
  }

  drawForegroundParallax() {
    // Every authored hub room now supplies its own perspective-correct foreground layer.
  }

  drawHud(ctx) {
    const deck = HUB_DECKS[this.state.deck];
    const room = this.currentRoom();
    const interaction = this.nearestInteraction();
    const lift = this.nearestLift();
    if (globalThis.matchMedia?.('(max-width: 600px)').matches) {
      ctx.fillStyle = 'rgba(2, 8, 7, .88)';
      ctx.fillRect(18, 18, 790, 92);
      ctx.strokeStyle = '#648270';
      ctx.lineWidth = 2;
      ctx.strokeRect(19, 19, 788, 90);
      ctx.fillStyle = '#9adbac';
      ctx.font = '700 30px ui-monospace, monospace';
      ctx.fillText('P' + (this.state.deck + 1) + ' · ' + room.name.toUpperCase(), 42, 56);
      ctx.fillStyle = interaction || lift ? '#e2cb79' : '#a9bbb1';
      ctx.font = '700 24px ui-monospace, monospace';
      ctx.fillText(interaction ? 'E · UTILISER' : lift ? 'E · CHANGER DE PONT' : 'A/D · DÉPLACEMENT', 42, 91);
      return;
    }
    ctx.fillStyle = 'rgba(2, 8, 7, .78)';
    ctx.fillRect(18, 18, 420, 82);
    ctx.strokeStyle = '#648270';
    ctx.strokeRect(18.5, 18.5, 420, 82);
    ctx.fillStyle = '#9adbac';
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.fillText(`USS TANTALUS // ${deck.shortName}`, 36, 40);
    ctx.fillStyle = '#d3ddd5';
    ctx.font = '700 15px ui-monospace, monospace';
    ctx.fillText(room.name.toUpperCase(), 36, 62);
    ctx.fillStyle = '#8fa398';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(`P${this.state.deck + 1}/4 · ${this.state.visited.length}/${HUB_ROOM_COUNT}`, 322, 62);
    const roomStripX = 36;
    const mapY = 76;
    const segmentWidth = 88;
    for (const [index, deckRoom] of deck.rooms.entries()) {
      const visited = this.state.visited.includes(deckRoom.id);
      ctx.fillStyle = deckRoom.id === room.id ? '#9be1ad' : visited ? '#476c57' : '#1b2b24';
      ctx.fillRect(roomStripX + index * 94, mapY, segmentWidth, 8);
      ctx.strokeStyle = '#688574';
      ctx.strokeRect(roomStripX + index * 94 + 0.5, mapY + 0.5, segmentWidth - 1, 7);
    }
    for (const shaft of this.doorStates.filter((door) => door.lift)) {
      const markerX = roomStripX + shaft.roomIndex * 94 + segmentWidth - 7;
      ctx.fillStyle = '#d8b769';
      ctx.fillRect(markerX, mapY - 3, 4, 14);
    }

    if (this.player.shockClock > 0 || interaction || lift) {
      ctx.font = '700 12px ui-monospace, monospace';
      const prompt = this.player.shockClock > 0
        ? `CHOC ÉLECTRIQUE · INTÉGRITÉ ${Math.ceil(this.player.health)}% · COMMANDES BLOQUÉES ${this.player.shockClock.toFixed(1)}s`
        : interaction
        ? `E  ${interaction.description.toUpperCase()}`
        : lift
          ? `${lift.shaftLabel} · W / S  CHANGER DE PONT     E  PONT SUIVANT`
          : 'A / D  MARCHER     MAJ  COURIR     ESPACE  FRANCHIR     E  UTILISER';
      const promptWidth = Math.min(860, ctx.measureText(prompt).width + 40);
      const promptX = (LOGICAL_WIDTH - promptWidth) / 2;
      ctx.fillStyle = 'rgba(2, 8, 7, .82)';
      ctx.fillRect(promptX, 670, promptWidth, 34);
      ctx.strokeStyle = '#98d7a8';
      ctx.strokeRect(promptX + 0.5, 670.5, promptWidth, 34);
      ctx.fillStyle = '#b4edc1';
      ctx.fillText(prompt, promptX + 20, 692);
    }

    if (this.player.shockHits > 0 || room.id === DROPSHIP_HANGAR_ART_V55.roomId) {
      ctx.fillStyle = 'rgba(2, 8, 12, .82)';
      ctx.fillRect(18, 94, 238, 34);
      ctx.strokeStyle = this.player.shockClock > 0 ? '#6bd7ff' : '#547e8e';
      ctx.strokeRect(18.5, 94.5, 238, 34);
      ctx.fillStyle = '#20353a';
      ctx.fillRect(30, 115, 210, 5);
      ctx.fillStyle = this.player.shockClock > 0 ? '#6bd7ff' : '#80c6d0';
      ctx.fillRect(30, 115, 210 * this.player.health / this.player.maxHealth, 5);
      ctx.font = '700 11px ui-monospace, monospace';
      ctx.fillText(`INTÉGRITÉ HUB ${Math.ceil(this.player.health)}%`, 30, 108);
    }

    if (!this.state.visited.includes('briefing')) {
      ctx.fillStyle = 'rgba(6, 15, 11, .9)';
      ctx.fillRect(558, 18, 318, 62);
      ctx.strokeStyle = '#8fa95f';
      ctx.strokeRect(558.5, 18.5, 318, 62);
      ctx.fillStyle = '#d2c978';
      ctx.font = '700 11px ui-monospace, monospace';
      ctx.fillText('OBJECTIF DE RELÈVE', 576, 42);
      ctx.fillStyle = '#d4dfd6';
      ctx.font = '700 13px ui-monospace, monospace';
      ctx.fillText('TRAVERSER JUSQU’AU BRIEFING  →', 576, 64);
    }

    const mapX = 918;
    for (let index = 0; index < 4; index += 1) {
      ctx.fillStyle = index === this.state.deck ? '#9bdcac' : '#25352c';
      ctx.fillRect(mapX + index * 72, 34, 58, 12);
      ctx.fillStyle = '#a7b6ad';
      ctx.font = '10px ui-monospace, monospace';
      ctx.fillText(`P${index + 1}`, mapX + index * 72 + 20, 64);
    }
    const roomMapX = 916;
    for (let index = 0; index < 4; index += 1) {
      ctx.fillStyle = index === room.index ? '#d3c267' : '#425348';
      ctx.fillRect(roomMapX + index * 72, 84, 58, 5);
    }

    if (this.roomChangePulse > 0) {
      const alpha = Math.min(1, this.roomChangePulse * 1.5);
      ctx.fillStyle = `rgba(3, 10, 9, ${0.62 * alpha})`;
      ctx.fillRect(438, 112, 404, 42);
      ctx.strokeStyle = `rgba(141, 204, 157, ${0.72 * alpha})`;
      ctx.strokeRect(438.5, 112.5, 404, 42);
      ctx.fillStyle = `rgba(205, 229, 212, ${alpha})`;
      ctx.font = '700 15px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(room.name.toUpperCase(), 640, 138);
      ctx.textAlign = 'left';
    }
  }
}
