import { resolveSpriteDrawableV134 } from './sprite-alpha-policy-v134.js';
import { tV185, tFromFrenchV185, translateHubPromptV185 } from './i18n-v185.js';
import { HUB_DOOR_PASSAGE_V142, getHubDoorFaceV142, projectHubDoorActorV142,
  closingHubDoorProgressV142, drawHubDoorFaceV142 } from './hub-door-passage-v142.js';
import {
  HUB_DECKS,
  HUB_WORLD,
  HubGame as HubGameV62
} from './hub-v62-runtime.js';
import {
  HUB_ANNEX_WORLD_V71,
} from './tantalus-hub-expansion-v71.js';
import {
  HUB_ANNEX_REGISTRY_VERSION_V137,
  HUB_ANNEX_BY_ID_V137 as HUB_ANNEX_BY_ID_V71,
  HUB_ANNEXES_V137 as HUB_ANNEXES_V71,
  buildHubRuntimeGraphV137 as buildHubCommercialGraphV71,
  applyHubAnnexStationV137 as applyHubAnnexStationV71,
  createHubCommercialStateV137 as createHubCommercialStateV71
} from './hub-annex-registry-v137.js';
import { HUB_SHIP_SPACE_BY_ID_V137, getHubShipConnectionV137,
  getHubShipConnectionsForRoomV137, getHubShipConnectionsForSpaceV137 } from './hub-ship-layout-v137.js';
import { buildHubDoorNetworkV58 } from './topology-coherence-v58.js';
import { buildHubTraversalGeometryV87 } from './hub-v51-runtime.js';
import { getShipAnimalHabitatsV87, getShipAnimalRoomInteractionV87, drawShipAnimalHabitatV87 } from './ship-animal-habitat-v87.js';
import { SHIP_PORT_ANNEX_V87, SHIP_PORT_TERMINAL_V87, getShipPortInteractionV87, drawShipPortRoomV87, drawShipPortTerminalV87 } from './ship-port-room-v87.js';
import { SHIP_REFUGE_ANNEX_V87, getRefugeInteractionV87 } from './refuge-room-v87.js';
import { drawRefugeLayerV87 } from './refuge-art-v87.js';
import { normalizeRefugeHubResumeV87, projectRefugeHubSaveV87 } from './refuge-save-v87.js';
import { canAccessPortCounterV87, getShipPortSafetyCodeV87 } from './ship-port-state-v87.js';
import { drawTiledMissionCropV87, MISSION_STRUCTURE_CROPS_V87 } from './mission-structure-art-v87.js';
import { fitHubBitmapV72 } from './hub-annex-art-layout-v72.js';
import { getHubRoomPresentationV119 } from './hub-room-presentation-v119.js';
import { normalizePlayerFacingV81 } from './player-visual-contract-v81.js';
import { hubPlayerAppearanceSnapshotV126 } from './player-appearance-hub-v126.js';
import { HUB_ANNEX_ENTRANCES_V133 } from './hub-navigation-layout-v133.js';
import { HUB_ANNEX_MODULE_ART_V82, getHubAnnexFixturePlanV138, drawHubAnnexFixturesV138, getHubAnnexFixtureAssetsV139 } from './hub-annex-fixtures-v138.js';
import { getHubAnnexRuntimeGeometryV139 } from './hub-annex-runtime-geometry-v139.js';
export { HUB_ANNEX_MODULE_ART_V82 } from './hub-annex-fixtures-v138.js';

export * from './hub-v62-runtime.js';
export * from './tantalus-hub-expansion-v71.js';

export const HUB_ANNEX_RUNTIME_SCHEMA_V71 = 71;
export const HUB_ANNEX_STATE_KEY_V71 = 'hubCommercialV71';
export const HUB_ANNEX_TRANSITION_SECONDS_V71 = 0.42;
export const HUB_ANNEX_ART_ROLES_V71 = Object.freeze(['far', 'mid', 'prop', 'foreground', 'door']);

const VIEW_WIDTH = 1280;
const VIEW_HEIGHT = 720;
const GRAVITY = 1900;
const WALK_SPEED = 270;
const SPRINT_SPEED = 370;
const JUMP_SPEED = 665;
const LADDER_SPEED = 205;
const INTERACTION_MARGIN = 72;

const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, Number(value) || 0));
const clone = (value) => value == null ? value : JSON.parse(JSON.stringify(value));
const overlaps = (left, right) => Boolean(left && right
  && left.x < right.x + right.w
  && left.x + left.w > right.x
  && left.y < right.y + right.h
  && left.y + left.h > right.y);
const imageReady = (image) => Boolean(image?.complete && image.naturalWidth > 0 && image.naturalHeight > 0);

function createImage(source) {
  const image = new Image();
  image.decoding = 'async';
  image.src = source;
  return image;
}

function annexFromState(state) {
  return getHubAnnexRuntimeGeometryV139(HUB_ANNEX_BY_ID_V71[state?.activeAnnexId] || null);
}

function expanded(bounds, horizontal = INTERACTION_MARGIN, vertical = 28) {
  return {
    x: bounds.x - horizontal,
    y: bounds.y - vertical,
    w: bounds.w + horizontal * 2,
    h: bounds.h + vertical * 2
  };
}

function horizontalGap(actor, bounds) {
  if (actor.x + actor.w < bounds.x) return bounds.x - (actor.x + actor.w);
  if (actor.x > bounds.x + bounds.w) return actor.x - (bounds.x + bounds.w);
  return 0;
}

function layerSourceRect(image, cameraX, factor = 1) {
  const naturalWidth = Math.max(1, Number(image?.naturalWidth) || HUB_ANNEX_WORLD_V71.width);
  const naturalHeight = Math.max(1, Number(image?.naturalHeight) || HUB_ANNEX_WORLD_V71.height);
  const sourceWidth = Math.min(naturalWidth, naturalHeight * (VIEW_WIDTH / VIEW_HEIGHT));
  const maximumX = Math.max(0, naturalWidth - sourceWidth);
  const worldMaximum = Math.max(1, HUB_ANNEX_WORLD_V71.width - VIEW_WIDTH);
  return {
    x: clamp((cameraX / worldMaximum) * maximumX * factor, 0, maximumX),
    y: 0,
    w: sourceWidth,
    h: naturalHeight
  };
}

function mutableCommercialState(rawState) {
  const normalized = createHubCommercialStateV71(rawState);
  return clone(normalized.registryVersion === HUB_ANNEX_REGISTRY_VERSION_V137 && normalized.schema === 71
    ? normalized : createHubCommercialStateV71());
}

/**
 * Public bridge used by the app, tests and future diegetic station effects.
 * A runtime instance performs persistence/events; a plain state keeps the
 * contract usable as a pure data operation.
 */
export function confirmHubPhysicalUpgradeV71(target, annexId) {
  if (target && typeof target.confirmHubPhysicalUpgradeV71 === 'function') {
    return target.confirmHubPhysicalUpgradeV71(annexId);
  }
  return applyHubAnnexStationV71(target, annexId);
}

export class HubGame extends HubGameV62 {
  constructor(canvas, options = {}) {
    super(canvas, options);
    this.hubCommercialGraphV71 = buildHubCommercialGraphV71();
    this.hubCommercialStateV71 = mutableCommercialState();
    this.annexImagesV71 = new Map();
    this.annexModularImagesV72 = new Map();
    this.annexTransitionV71 = null;
    this.annexCameraV71 = { x: 0 };
    this.annexReturnPoseV71 = null;
    this.annexLastStationReceiptV71 = null;
    this.hubDoorClosingV142 = null;
    this.hubDoorDrawsV142 = new Map();
    this.hubDoorLastArrivalV142 = null;
    this.hubDoorBlockedV142 = null;
    this.startingV71 = false;
  }

  start(hubState = {}, options = {}) {
    hubState = normalizeRefugeHubResumeV87(hubState);
    this.refugeMovementLockedV87 = false;
    const sourceRegistry = hubState[HUB_ANNEX_STATE_KEY_V71] || hubState.hubExpansionV71 || hubState.commercialV71;
    this.annexStateReadOnlyV87 = Number(sourceRegistry?.schema) > 71 || Number(sourceRegistry?.registryVersion) > HUB_ANNEX_REGISTRY_VERSION_V137;
    const restored = mutableCommercialState(
      hubState[HUB_ANNEX_STATE_KEY_V71]
      || hubState.hubExpansionV71
      || hubState.commercialV71
    );
    if (HUB_SHIP_SPACE_BY_ID_V137[restored.activeAnnexId]) {
      const context = restored.returnContext, deck = HUB_DECKS.findIndex(entry => entry.id === context?.deckId);
      if (deck >= 0) hubState = { ...hubState, deck, roomId: context.roomId, positionX: context.x };
    }
    this.startingV71 = true;
    this.hubDoorClosingV142 = null;
    this.hubDoorLastArrivalV142 = null;
    this.hubDoorBlockedV142 = null;
    this.annexTransitionV71 = null;
    this.annexReturnPoseV71 = null;
    this.hubCommercialStateV71 = mutableCommercialState();
    super.start(hubState, options);
    this.startingV71 = false;
    this.hubCommercialStateV71 = restored;

    const annex = this.editorPlaytest ? null : annexFromState(restored);
    if (!annex) {
      if (this.editorPlaytest && restored.activeAnnexId) {
        this.hubCommercialStateV71 = mutableCommercialState({ ...restored, activeAnnexId: null });
      }
      this.draw();
      return;
    }

    // A corrupted save cannot put the same actor in the duct and an annex.
    this.ventActorV62 = null;
    this.ventEntryContextV62 = null;
    this.ensureAnnexAssetsV71(annex.id);
    this.annexReturnPoseV71 = this.restoreReturnPoseV71(annex, restored.returnContext);
    const restoredPose = this.restoreAnnexPlayerPoseV71(annex, restored);
    Object.assign(this.player, restoredPose, { vx: 0, vy: 0 });
    this.hubCommercialStateV71.annexPositionX = Math.round(this.player.x);
    this.hubCommercialStateV71.annexPositionY = Math.round(this.player.y);
    this.hubCommercialStateV71.annexClimbing = Boolean(this.player.climbing);
    this.annexCameraV71.x = clamp(
      this.player.x - VIEW_WIDTH / 2,
      0,
      annex.world.width - VIEW_WIDTH
    );
    this.statusKey = '';
    this.emitStatus();
    this.draw();
  }

  isAnnexActiveV71() {
    return Boolean(annexFromState(this.hubCommercialStateV71));
  }

  currentAnnexV71() {
    return annexFromState(this.hubCommercialStateV71);
  }

  isRefugeActiveV87() { return this.currentAnnexV71()?.id === SHIP_REFUGE_ANNEX_V87.id; }

  restoreAnnexPlayerPoseV71(annex, state = this.hubCommercialStateV71) {
    const minimumX = 24;
    const maximumX = annex.world.width - this.player.w - 24;
    const maximumY = annex.world.floorY - this.player.h;
    const desired = {
      x: clamp(state?.annexPositionX, minimumX, maximumX),
      y: clamp(state?.annexPositionY, 0, maximumY),
      w: this.player.w,
      h: this.player.h
    };
    const ladder = annex.ladders.find((entry) => {
      const center = desired.x + desired.w / 2;
      return center >= entry.x - 28 && center <= entry.x + entry.w + 28
        && desired.y + desired.h >= entry.top - 18
        && desired.y <= entry.bottom + 18;
    });
    if (state?.annexClimbing && ladder) {
      return {
        x: clamp(ladder.x + ladder.w / 2 - desired.w / 2, minimumX, maximumX),
        y: clamp(desired.y, ladder.top - desired.h, ladder.bottom - desired.h),
        grounded: false,
        crouching: false,
        climbing: true
      };
    }

    const colliders = this.annexSolidCollidersV71(annex);
    const safeAt = (x, y) => {
      const actor = { ...desired, x, y };
      return !colliders.some((collider) => collider.collisionMode !== 'one-way-top' && overlaps(actor, collider));
    };
    if (!safeAt(desired.x, desired.y)) {
      const candidates = colliders
        .filter((collider) => overlaps(desired, collider))
        .flatMap((collider) => [
          { x: collider.x - desired.w, y: desired.y },
          { x: collider.x + collider.w, y: desired.y },
          { x: desired.x, y: collider.y - desired.h }
        ])
        .map((candidate) => ({
          x: clamp(candidate.x, minimumX, maximumX),
          y: clamp(candidate.y, 0, maximumY)
        }))
        .filter((candidate) => safeAt(candidate.x, candidate.y))
        .sort((left, right) => (
          Math.abs(left.x - desired.x) + Math.abs(left.y - desired.y)
          - Math.abs(right.x - desired.x) - Math.abs(right.y - desired.y)
        ));
      const fallbackX = clamp(
        annex.entranceSide === 'west'
          ? annex.entranceLocalX + annex.entrance.w / 2 + 30
          : annex.entranceLocalX - annex.entrance.w / 2 - desired.w - 30,
        minimumX,
        maximumX
      );
      const safe = candidates[0] || { x: fallbackX, y: maximumY };
      desired.x = safe.x;
      desired.y = safe.y;
    }

    const grounded = [...annex.platforms, ...colliders].some((surface) => (
      desired.x + desired.w > surface.x
      && desired.x < surface.x + surface.w
      && Math.abs(desired.y + desired.h - surface.y) <= 8
    ));
    return {
      x: desired.x,
      y: desired.y,
      grounded,
      crouching: false,
      climbing: false
    };
  }

  ensureAnnexAssetsV71(annexId) {
    const annex = getHubAnnexRuntimeGeometryV139(HUB_ANNEX_BY_ID_V71[annexId]);
    if (!annex) return null;
    if (!this.annexImagesV71.has(annex.id)) this.annexImagesV71.set(annex.id, new Map());
    this.annexArtSourcesV139 ||= new Map();
    if (!this.annexArtSourcesV139.has(annex.id)) this.annexArtSourcesV139.set(annex.id, new Map());
    const group = this.annexImagesV71.get(annex.id), sources = this.annexArtSourcesV139.get(annex.id);
    for (const role of annex.artRoles || HUB_ANNEX_ART_ROLES_V71) {
      const source = annex.art[role];
      if (sources.get(role) !== source || !group.has(role)) {
        group.set(role, createImage(source)); sources.set(role, source);
      }
    }
    const provingAssets = annex.id === 'proving-ground'
      ? [HUB_ANNEX_MODULE_ART_V82.provingWall, HUB_ANNEX_MODULE_ART_V82.provingCeiling]
      : ['animal-care', SHIP_PORT_ANNEX_V87.id, SHIP_REFUGE_ANNEX_V87.id].includes(annex.id) ? [HUB_ANNEX_MODULE_ART_V82.floor] : [];
    for (const asset of [...annex.props.map((prop) => prop.asset), HUB_ANNEX_MODULE_ART_V82.pipe, HUB_ANNEX_MODULE_ART_V82.catwalk, HUB_ANNEX_MODULE_ART_V82.ladder, ...provingAssets, ...getHubAnnexFixtureAssetsV139(annex)].filter(Boolean)) {
      if (!this.annexModularImagesV72.has(asset)) this.annexModularImagesV72.set(asset, createImage(asset));
    }
    return this.annexImagesV71.get(annex.id);
  }

  getAnnexAssetGroupV71(annexId) {
    return this.annexImagesV71.get(annexId) || null;
  }

  annexForParentRoomV71(roomId = this.state?.roomId) {
    const extra = getHubShipConnectionsForRoomV137(roomId, HUB_DECKS[this.state?.deck]?.id)[0];
    return HUB_ANNEXES_V71.find((annex) => annex.parentRoomId === roomId) || (extra && HUB_ANNEX_BY_ID_V71[extra.spaceId]) || null;
  }

  parentAnnexesForRoomV137(roomId = this.currentRoom()?.id) {
    const extras = new Set(getHubShipConnectionsForRoomV137(roomId, HUB_DECKS[this.state?.deck]?.id).map(connection => connection.spaceId));
    return HUB_ANNEXES_V71.filter(annex => annex.parentRoomId === roomId || extras.has(annex.id));
  }

  getParentAnnexDoorV71(annexId = null, endpointId = null) {
    const annex = annexId ? HUB_ANNEX_BY_ID_V71[annexId] : this.annexForParentRoomV71();
    if (!annex || !this.state) return null;
    const connections = getHubShipConnectionsForSpaceV137(annex.id);
    const preferred = getHubShipConnectionV137(endpointId || (this.isAnnexActiveV71() ? this.hubCommercialStateV71.returnContext?.endpointId : null));
    const connection = preferred?.spaceId === annex.id ? preferred
      : connections.find(entry => entry.parentDeck === HUB_DECKS[this.state.deck]?.id && entry.parentRoomId === this.currentRoom()?.id)
        || connections.find(entry => entry.parentDeck === HUB_DECKS[this.state.deck]?.id);
    const parentDeck = connection?.parentDeck || annex.parentDeck, parentRoomId = connection?.parentRoomId || annex.parentRoomId;
    if (HUB_DECKS[this.state.deck]?.id !== parentDeck) return null;
    const room = HUB_DECKS[this.state.deck].rooms.find((entry) => entry.id === parentRoomId);
    if (!room) return null;
    const platforms = (this.v51Platforms || [])
      .filter((platform) => platform.roomId === room.id && platform.w >= annex.entrance.w + 64)
      .sort((left, right) => left.y - right.y || (
        annex.entranceSide === 'west' ? left.x - right.x : right.x - left.x
      ));
    const support = platforms[0];
    const sideOffset = annex.entrance.w / 2 + 32;
    const authored = HUB_ANNEX_ENTRANCES_V133[annex.id];
    const centerX = authored ? room.xStart + authored.centerX : support
      ? (annex.entranceSide === 'west'
          ? support.x + sideOffset
          : support.x + support.w - sideOffset)
      : room.xStart + (annex.entranceSide === 'west' ? 220 : HUB_WORLD.roomWidth - 220);
    const bottom = authored?.bottom ?? support?.y ?? HUB_WORLD.floorY;
    const bounds = connection ? { ...connection.parentDoorBounds } : annex.parentDoorBounds ? { ...annex.parentDoorBounds } : {
      x: centerX - annex.entrance.w / 2,
      y: bottom - annex.entrance.h,
      w: annex.entrance.w,
      h: annex.entrance.h
    };
    return {
      id: `${annex.id}-parent-door`,
      type: 'hub:annex-door',
      action: 'hub:annex-enter',
      interactionPriority: 130,
      annexId: annex.id,
      roomId: room.id,
      deckId: parentDeck,
      endpointId: connection?.id || null,
      annex,
      bounds,
      interactionBounds: expanded(bounds, 42, 18),
      description: `Entrer dans ${annex.name}`
    };
  }

  nearestParentAnnexDoorV71() {
    if (this.startingV71 || this.editorPlaytest || this.isAnnexActiveV71() || this.isVentActiveV62()) return null;
    return this.parentAnnexesForRoomV137()
      .map(annex => this.getParentAnnexDoorV71(annex.id))
      .filter(door => door && overlaps(this.player, door.interactionBounds))
      .sort((a, b) => horizontalGap(this.player, a.bounds) - horizontalGap(this.player, b.bounds))[0] || null;
  }

  annexExitDoorV71() {
    const annex = this.currentAnnexV71();
    if (!annex) return null;
    const connections = getHubShipConnectionsForSpaceV137(annex.id);
    if (connections.length) return this.annexExitDoorsV137().sort((a, b) => horizontalGap(this.player, a.bounds) - horizontalGap(this.player, b.bounds))[0];
    const bounds = {
      x: annex.entranceLocalX - annex.entrance.w / 2,
      y: annex.entrance.y,
      w: annex.entrance.w,
      h: annex.entrance.h
    };
    return {
      id: annex.entrance.id,
      annexId: annex.id,
      bounds,
      interactionBounds: expanded(bounds, 42, 18),
      description: `Retour vers ${annex.parentRoomId}`
    };
  }

  annexExitDoorsV137() {
    const annex = this.currentAnnexV71();
    if (!annex) return [];
    const connections = getHubShipConnectionsForSpaceV137(annex.id);
    if (!connections.length) return [this.annexExitDoorV71()];
    return connections.map(connection => {
      const parentRoomName = HUB_DECKS.flatMap(deck => deck.rooms).find(room => room.id === connection.parentRoomId)?.name || connection.parentRoomId;
      return { id: `${connection.id}-annex-door`, annexId: annex.id,
        endpointId: connection.id, bounds: { ...connection.annexDoorBounds },
        interactionBounds: expanded(connection.annexDoorBounds, 42, 18),
        parentRoomId: connection.parentRoomId, parentRoomName, description: `Retour vers ${parentRoomName}` };
    });
  }

  nearestAnnexExitV71() {
    return this.annexExitDoorsV137().filter(door => overlaps(this.player, door.interactionBounds))
      .sort((a, b) => horizontalGap(this.player, a.bounds) - horizontalGap(this.player, b.bounds))[0] || null;
  }

  nearestAnnexStationV71() {
    const annex = this.currentAnnexV71();
    if (!annex) return null;
    const bounds = annex.station.bounds;
    const bodyAligned = this.player.y + this.player.h >= bounds.y - 34
      && this.player.y <= bounds.y + bounds.h + 28;
    return bodyAligned && horizontalGap(this.player, bounds) <= INTERACTION_MARGIN
      ? { ...annex.station, annexId: annex.id, interactionPriority: 120 }
      : null;
  }

  nearestInteraction() {
    if (this.isRefugeActiveV87()) return getRefugeInteractionV87(this);
    if (this.isAnnexActiveV71()) return this.nearestAnnexStationV71();
    return this.nearestParentAnnexDoorV71() || super.nearestInteraction();
  }

  prioritizedParentAnnexDoorV133() {
    const door = this.nearestParentAnnexDoorV71();
    if (!door) return null;
    const port = getShipPortInteractionV87(this);
    if (port?.action === 'ship-port:terminal') {
      const center = this.player.x + this.player.w / 2;
      const doorCenter = door.bounds.x + door.bounds.w / 2;
      if (Math.abs(center - SHIP_PORT_TERMINAL_V87.centerX) < Math.abs(center - doorCenter)) return null;
    }
    return door;
  }

  statusPrompt() {
    if (this.hubDoorClosingV142) return 'SAS · FERMETURE DES VANTAUX';
    if (this.hubDoorBlockedV142) return 'SAS · PASSAGE OCCUPÉ — PATIENTEZ';
    const transition = this.annexTransitionV71;
    if (transition) {
      const verb = transition.direction === 'enter' ? 'OUVERTURE DU SAS ANNEXE' : 'RETOUR AU HUB';
      return `${verb} · ${Math.round(transition.progress * 100)}%`;
    }
    const parentDoor = this.prioritizedParentAnnexDoorV133();
    if (parentDoor) return `E — ENTRER DANS ${parentDoor.annex.shortName}`;
    const companionInteraction = this.getCompanionInteractionV87?.();
    if (companionInteraction && !this.nearestAnnexExitV71()) return companionInteraction.prompt;
    const portInteraction = getShipPortInteractionV87(this);
    if (portInteraction && !this.nearestAnnexExitV71()) return portInteraction.prompt;
    if (this.isAnnexActiveV71()) {
      const annex = this.currentAnnexV71();
      const exit = this.nearestAnnexExitV71();
      // The single-exit fallback carries only the room id: show its name, never "VEHICLE-BAY".
      const parentId = exit?.parentRoomId || annex.parentRoomId;
      if (exit) return `E — SORTIR VERS ${(exit.parentRoomName || HUB_DECKS.flatMap(deck => deck.rooms).find(room => room.id === parentId)?.name || parentId).toUpperCase()}`;
      const annexNpc = this.nearestAnnexNpcV141?.();
      if (annexNpc) return `E — ${annexNpc.interaction.label} · ${annexNpc.name}`;
      if (this.isRefugeActiveV87()) return this.refugeMovementLockedV87
        ? 'CONTEMPLATION · E / ÉCHAP / DÉPLACEMENT — REPRENDRE LA MARCHE'
        : getRefugeInteractionV87(this)?.prompt || 'REFUGE · ESPACE PERSONNEL · A / D — MARCHER · E — INTERAGIR';
      if (annex.id === 'animal-care') {
        const interaction = getShipAnimalRoomInteractionV87(this, this.npcRoutineContextV62?.save);
        return interaction?.prompt || 'ACCUEIL ANIMALIER · ÉQUIPEZ LES LOGEMENTS AU SOL · E — UTILISER';
      }
      const station = this.nearestAnnexStationV71();
      if (station) {
        const inspections = HUB_SHIP_SPACE_BY_ID_V137[annex.id] ? this.hubCommercialStateV71.stationUses[annex.id] || 0 : 0;
        return `E — ${station.description.toUpperCase()}${inspections ? ` · CONTRÔLES : ${inspections}` : ''}`;
      }
      return 'A / D — MARCHER · MAJ — COURIR · ESPACE — SAUTER · E — UTILISER';
    }
    const annexDoor = this.nearestParentAnnexDoorV71();
    if (annexDoor) return `E — ENTRER DANS ${annexDoor.annex.shortName}`;
    return super.statusPrompt();
  }

  interact() {
    if (!this.running || this.annexTransitionV71 || this.hubDoorClosingV142 || this.annexStateReadOnlyV87) return;
    const parentDoor = this.prioritizedParentAnnexDoorV133();
    if (parentDoor) { this.beginAnnexTransitionV71(parentDoor.annexId, 'enter'); return; }
    const companionInteraction = this.getCompanionInteractionV87?.();
    if (companionInteraction && !this.nearestAnnexExitV71()) { this.onAction(companionInteraction); return; }
    const portInteraction = getShipPortInteractionV87(this);
    if (portInteraction && !this.nearestAnnexExitV71()) { this.onAction(portInteraction); return; }
    if (this.isAnnexActiveV71()) {
      if (this.nearestAnnexExitV71()) {
        this.beginAnnexTransitionV71(this.currentAnnexV71().id, 'exit');
        return;
      }
      const annexNpc = this.nearestAnnexNpcV141?.();
      if (annexNpc) { this.interactWithAnnexNpcV141(annexNpc); return; }
      if (this.isRefugeActiveV87()) {
        const interaction = this.refugeMovementLockedV87 ? { action: 'refuge:contemplate' } : getRefugeInteractionV87(this);
        if (interaction) this.onAction(interaction);
        return;
      }
      if (this.currentAnnexV71()?.id === 'animal-care') {
        const interaction = getShipAnimalRoomInteractionV87(this, this.npcRoutineContextV62?.save);
        if (interaction) this.onAction(interaction);
        return;
      }
      const station = this.nearestAnnexStationV71();
      if (station) this.confirmHubPhysicalUpgradeV71(station.annexId);
      return;
    }
    const door = this.nearestParentAnnexDoorV71();
    if (door) {
      this.beginAnnexTransitionV71(door.annexId, 'enter');
      return;
    }
    super.interact();
  }

  hubDoorPairV142(annex, endpointId = null) {
    const connection = getHubShipConnectionV137(endpointId)
      || getHubShipConnectionsForSpaceV137(annex.id)[0];
    const parent = connection?.parentDoorBounds || this.getParentAnnexDoorV71(annex.id)?.bounds;
    const local = connection?.annexDoorBounds || { x: annex.entranceLocalX - annex.entrance.w / 2,
      y: annex.entrance.y, w: annex.entrance.w, h: annex.entrance.h };
    if (!parent) return null;
    const source = annex.art.alphaBounds.door;
    return { connection, parent: getHubDoorFaceV142(parent, local, source),
      local: getHubDoorFaceV142(local, parent, source) };
  }

  prepareHubDoorPassageV142(annex, direction, endpointId) {
    const pair = this.hubDoorPairV142(annex, endpointId);
    if (!pair?.parent || !pair.local) return null;
    const source = direction === 'enter' ? pair.parent : pair.local;
    const destination = direction === 'enter' ? pair.local : pair.parent;
    const deckId = pair.connection?.parentDeck || annex.parentDeck;
    const deck = HUB_DECKS.findIndex(entry => entry.id === deckId);
    const runtime = getHubAnnexRuntimeGeometryV139(annex);
    const traversal = direction === 'exit' ? buildHubTraversalGeometryV87(deck) : null;
    const floor = { x: 0, y: HUB_WORLD.floorY, w: HUB_WORLD.width, h: 96 };
    const surfaces = direction === 'enter' ? runtime.platforms : [floor, ...traversal.platforms];
    const solids = direction === 'enter' ? this.annexSolidCollidersV71(runtime)
      : [...(deck === this.state.deck ? this.obstacles : this.createObstacles(deck)), ...traversal.vents];
    const occupied = direction === 'enter'
      ? (this.ensureAnnexNpcCohortV141?.() || []).filter(npc => npc.roomId === annex.id && npc.alive !== false)
      : (deck === this.state.deck ? this.npcs || [] : this.createNpcs(deck)).filter(npc => npc.alive !== false);
    const passage = projectHubDoorActorV142(this.player, source, destination, {
      bounds: { x: 24, y: 0, w: (direction === 'enter' ? annex.world.width : HUB_WORLD.width) - 48, h: VIEW_HEIGHT },
      surfaces, solids, occupied
    });
    return passage && { ...passage, annexId: annex.id, endpointId: pair.connection?.id || null,
      direction, sourcePose: { x: this.player.x, y: this.player.y }, sourceFace: source, destinationFace: destination };
  }

  drawHubPassageDoorV142(ctx, image, bounds, active = 0, source = null) {
    if (this.editorPlaytest) return false;
    const local = this.isAnnexActiveV71();
    const doors = local ? this.annexExitDoorsV137() : this.parentAnnexesForRoomV137()
      .map(annex => this.getParentAnnexDoorV71(annex.id)).filter(Boolean);
    const door = doors.find(entry => ['x', 'y', 'w', 'h'].every(key => Math.abs(entry.bounds[key] - bounds[key]) < .001));
    if (!door) return false;
    const annex = HUB_ANNEX_BY_ID_V71[door.annexId];
    const pair = this.hubDoorPairV142(annex, door.endpointId);
    const face = local ? pair?.local : pair?.parent;
    if (!face) return false;
    const transition = this.annexTransitionV71, closing = this.hubDoorClosingV142;
    const matches = entry => entry?.annexId === annex.id && (entry.endpointId || null) === (door.endpointId || null);
    const opening = matches(transition) && (transition.direction === 'enter') !== local;
    const finishing = matches(closing) && closing.local === local;
    const nativeProgress = opening ? transition.progress * transition.progress * (3 - 2 * transition.progress)
      : finishing ? closingHubDoorProgressV142(closing.elapsed, closing.duration) : 0;
    const npcProgress = this.npcAnnexDoorDemandV159?.(annex.id) || 0;
    const progress = Math.max(nativeProgress, npcProgress);
    const receipt = this.paintHubDecorDoorV194?.(ctx, face, { progress, active })
      || drawHubDoorFaceV142(ctx, image, { ...face, source: source || face.source }, { progress, active });
    if (receipt) this.hubDoorDrawsV142.set(`${annex.id}:${door.endpointId || 'primary'}:${local ? 'annex' : 'parent'}`,
      { ...receipt, annexId: annex.id, endpointId: door.endpointId || null, local, stage: opening ? 'opening' : finishing ? 'closing' : npcProgress > 0 ? 'npc-transit' : 'closed' });
    return receipt;
  }

  beginAnnexTransitionV71(annexId, direction) {
    const annex = HUB_ANNEX_BY_ID_V71[annexId];
    if (!annex || !['enter', 'exit'].includes(direction) || this.annexTransitionV71) return null;
    if (this.npcAnnexDoorReservedV159?.(annexId)) {
      this.hubDoorBlockedV142 = { annexId, direction, remaining: 1.2 };
      this.statusKey = ''; this.emitStatus(); return null;
    }
    if (annex.id === SHIP_PORT_ANNEX_V87.id && direction === 'enter'
      && (!canAccessPortCounterV87(this.npcRoutineContextV62?.save)
        || getShipPortSafetyCodeV87(this.npcRoutineContextV62?.save, { careReady: true, manifestReady: true }))) {
      this.onAction({ action: 'ship-port:locked' }); return null;
    }
    if (direction === 'enter' && this.isAnnexActiveV71()) return null;
    if (direction === 'exit' && this.currentAnnexV71()?.id !== annex.id) return null;
    if (direction === 'enter') {
      const door = this.getParentAnnexDoorV71(annex.id);
      if (!door) return null;
      this.annexReturnPoseV71 = {
        x: this.player.x,
        y: this.player.y,
        facing: this.player.facing,
        cameraX: this.camera.x,
        door,
        endpointId: door.endpointId
      };
    }
    const endpointId = direction === 'enter' ? this.annexReturnPoseV71?.endpointId || null : this.nearestAnnexExitV71()?.endpointId || null;
    const passageV142 = this.prepareHubDoorPassageV142(annex, direction, endpointId);
    if (!passageV142) {
      this.hubDoorBlockedV142 = { annexId: annex.id, direction, remaining: 1.2 };
      this.statusKey = ''; this.emitStatus(); return null;
    }
    this.hubDoorBlockedV142 = null;
    this.ensureAnnexAssetsV71(annex.id);
    this.hubDoorClosingV142 = null;
    this.keys.clear();
    this.player.vx = 0;
    this.player.vy = 0;
    this.annexTransitionV71 = {
      annexId: annex.id,
      direction,
      elapsed: 0,
      duration: this.reducedMotion ? 0.12 : HUB_ANNEX_TRANSITION_SECONDS_V71,
      progress: 0,
      endpointId,
      passageV142
    };
    this.statusKey = '';
    this.audio?.ui?.();
    this.onAction({
      type: 'hub:annex-transition',
      action: direction === 'enter' ? 'hub:annex-enter-start' : 'hub:annex-exit-start',
      annexId: annex.id,
      parentRoomId: annex.parentRoomId,
      noMenu: true
    });
    this.emitStatus();
    return clone(this.annexTransitionV71);
  }

  completeAnnexTransitionV71() {
    const transition = this.annexTransitionV71;
    const annex = transition && HUB_ANNEX_BY_ID_V71[transition.annexId];
    if (!transition || !annex) return false;
    if (transition.direction === 'enter') this.activateAnnexV71(annex);
    else this.deactivateAnnexV71(annex);
    this.hubDoorLastArrivalV142 = { ...clone(transition.passageV142), completedAt: this.animationTime };
    this.hubDoorClosingV142 = { annexId: annex.id, endpointId: transition.endpointId || null,
      local: transition.direction === 'enter', elapsed: 0, duration: this.reducedMotion
        ? HUB_DOOR_PASSAGE_V142.reducedClosingSeconds : HUB_DOOR_PASSAGE_V142.closingSeconds };
    this.annexTransitionV71 = null;
    this.statusKey = '';
    this.persist();
    this.emitStatus();
    return true;
  }

  activateAnnexV71(annex) {
    const connection = getHubShipConnectionV137(this.annexTransitionV71?.endpointId || this.annexReturnPoseV71?.endpointId);
    const entranceSide = connection?.entranceSide || annex.entranceSide;
    const entranceLocalX = connection?.entranceLocalX ?? annex.entranceLocalX;
    const entranceStandingY = connection ? connection.annexDoorBounds.y + connection.annexDoorBounds.h : annex.world.floorY;
    const state = clone(this.hubCommercialStateV71);
    state.revision = Math.min(999999, Number(state.revision || 0) + 1);
    const annexState = state.annexes[annex.id];
    annexState.visited = true;
    annexState.visitCount = Math.min(999999, Number(annexState.visitCount || 0) + 1);
    annexState.lastVisitedAt = state.revision;
    state.activeAnnexId = annex.id;
    const passage = this.annexTransitionV71?.passageV142;
    const spawnX = passage?.arrival.x ?? (entranceSide === 'west'
      ? entranceLocalX + annex.entrance.w / 2 + 30
      : entranceLocalX - annex.entrance.w / 2 - this.player.w - 30);
    state.annexPositionX = Math.round(spawnX);
    state.annexPositionY = entranceStandingY - this.player.h;
    state.annexClimbing = false;
    state.returnContext = {
      deckId: connection?.parentDeck || annex.parentDeck,
      roomId: connection?.parentRoomId || annex.parentRoomId,
      x: Math.round(this.annexReturnPoseV71?.x ?? this.player.x),
      facing: normalizePlayerFacingV81(this.annexReturnPoseV71?.facing ?? this.player.facing),
      ...(connection ? { endpointId: connection.id } : {})
    };
    state.activeConnectionIdV137 = connection?.id || null;
    state.lastAnnexId = annex.id;
    this.hubCommercialStateV71 = mutableCommercialState(state);
    Object.assign(this.player, {
      x: clamp(spawnX, 24, annex.world.width - this.player.w - 24),
      y: entranceStandingY - this.player.h,
      vx: 0,
      vy: 0,
      grounded: true,
      crouching: false,
      climbing: false,
      facing: passage?.facing ?? (entranceSide === 'west' ? 1 : -1)
    });
    this.annexCameraV71.x = clamp(this.player.x - VIEW_WIDTH / 2, 0, annex.world.width - VIEW_WIDTH);
    this.onAction({
      type: 'hub:annex-transition',
      action: 'hub:annex-enter-complete',
      annexId: annex.id,
      parentRoomId: connection?.parentRoomId || annex.parentRoomId,
      noMenu: true
    });
  }

  deactivateAnnexV71(annex) {
    const state = clone(this.hubCommercialStateV71);
    const connection = getHubShipConnectionV137(this.annexTransitionV71?.endpointId || state.returnContext?.endpointId);
    if (connection) {
      const deck = HUB_DECKS.findIndex(entry => entry.id === connection.parentDeck);
      if (deck !== this.state.deck) {
        this.state.deck = deck;
        this.state.roomId = connection.parentRoomId;
        this.doorStates = buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, deck).map(door => ({ ...door }));
        this.npcs = this.createNpcs(deck);
        this.obstacles = this.createObstacles(deck);
        this.configureTraversal();
        const alert = [...(this.npcRoutineResolutionsV62?.values() || [])].some(resolution => resolution.alert);
        this.setNpcCrisisAlert?.(Boolean(this.crisis?.active || alert));
      }
      this.state.roomId = connection.parentRoomId;
      if (!this.state.visited.includes(connection.parentRoomId)) this.state.visited.push(connection.parentRoomId);
    }
    const sameEndpoint = !connection || connection.id === this.annexReturnPoseV71?.endpointId;
    const context = connection && !sameEndpoint ? { endpointId: connection.id, x: connection.parentDoorBounds.x + connection.parentDoorBounds.w / 2 - this.player.w / 2,
      facing: connection.entranceSide === 'east' ? -1 : 1 } : state.returnContext;
    const passage = this.annexTransitionV71?.passageV142;
    const previousPose = sameEndpoint && this.annexReturnPoseV71 || this.restoreReturnPoseV71(annex, context);
    const pose = passage ? { ...previousPose, x: passage.arrival.x, y: passage.arrival.y, facing: passage.facing,
      cameraX: clamp(passage.arrival.x - VIEW_WIDTH / 2, 0, HUB_WORLD.width - VIEW_WIDTH) } : previousPose;
    state.activeAnnexId = null;
    state.annexPositionX = null;
    state.annexPositionY = null;
    state.annexClimbing = false;
    state.returnContext = null;
    state.activeConnectionIdV137 = null;
    state.lastAnnexId = annex.id;
    this.hubCommercialStateV71 = mutableCommercialState(state);
    Object.assign(this.player, {
      x: clamp(pose.x, 24, HUB_WORLD.width - this.player.w - 24),
      y: pose.y,
      vx: 0,
      vy: 0,
      grounded: true,
      crouching: false,
      climbing: false,
      facing: normalizePlayerFacingV81(pose.facing)
    });
    this.state.positionX = Math.round(this.player.x);
    this.camera.x = clamp(pose.cameraX, 0, HUB_WORLD.width - VIEW_WIDTH);
    this.annexCameraV71.x = 0;
    this.annexReturnPoseV71 = null;
    this.onAction({
      type: 'hub:annex-transition',
      action: 'hub:annex-exit-complete',
      annexId: annex.id,
      parentRoomId: connection?.parentRoomId || annex.parentRoomId,
      noMenu: true
    });
  }

  restoreReturnPoseV71(annex, returnContext = null) {
    const connection = getHubShipConnectionV137(returnContext?.endpointId);
    const door = this.getParentAnnexDoorV71(annex.id, connection?.id);
    const x = Number.isFinite(Number(returnContext?.x))
      ? Number(returnContext.x)
      : door?.bounds.x || 180;
    return {
      x,
      y: door ? door.bounds.y + door.bounds.h - this.player.h : HUB_WORLD.floorY - this.player.h,
      facing: returnContext?.facing === -1 || returnContext?.facing === 1
        ? returnContext.facing
        : annex.entranceSide === 'west' ? -1 : 1,
      cameraX: clamp(x - VIEW_WIDTH / 2, 0, HUB_WORLD.width - VIEW_WIDTH),
      door,
      endpointId: connection?.id || null
    };
  }

  confirmHubPhysicalUpgradeV71(annexId = this.currentAnnexV71()?.id) {
    const annex = this.currentAnnexV71();
    if (!annex || annex.id !== annexId || !this.nearestAnnexStationV71()) {
      return { applied: false, state: clone(this.hubCommercialStateV71), station: null, effect: null };
    }
    const visitCount = this.hubCommercialStateV71.annexes[annex.id].visitCount;
    const lastVisitedAt = this.hubCommercialStateV71.annexes[annex.id].lastVisitedAt;
    const contractReceipt = applyHubAnnexStationV71(this.hubCommercialStateV71, annex.id);
    if (!contractReceipt.applied) return clone(contractReceipt);
    const proposedState = clone(contractReceipt.state);
    proposedState.annexes[annex.id].visitCount = visitCount;
    proposedState.annexes[annex.id].lastVisitedAt = lastVisitedAt;
    proposedState.activeAnnexId = annex.id;
    proposedState.annexPositionX = Math.round(this.player.x);
    proposedState.annexPositionY = Math.round(this.player.y);
    proposedState.annexClimbing = Boolean(this.player.climbing);
    proposedState.returnContext = {
      deckId: this.hubCommercialStateV71.returnContext?.deckId || annex.parentDeck,
      roomId: this.hubCommercialStateV71.returnContext?.roomId || annex.parentRoomId,
      x: Math.round(this.annexReturnPoseV71?.x ?? this.state.positionX),
      facing: normalizePlayerFacingV81(this.annexReturnPoseV71?.facing ?? this.player.facing),
      ...(this.hubCommercialStateV71.returnContext?.endpointId ? { endpointId: this.hubCommercialStateV71.returnContext.endpointId } : {})
    };
    const actionResult = this.onAction({
      type: 'hub:annex-station',
      action: annex.station.action,
      stationAction: annex.station.action,
      annexId: annex.id,
      stationId: annex.station.id,
      effect: clone(contractReceipt.effect),
      noMenu: true
    });
    if (actionResult === false) {
      return {
        applied: false,
        rejected: true,
        state: clone(this.hubCommercialStateV71),
        station: clone(contractReceipt.station),
        effect: null
      };
    }
    this.hubCommercialStateV71 = proposedState;
    const receipt = {
      ...clone(contractReceipt),
      state: clone(this.hubCommercialStateV71)
    };
    this.annexLastStationReceiptV71 = clone(receipt);
    this.audio?.ui?.();
    this.persist();
    this.statusKey = '';
    this.emitStatus();
    return clone(receipt);
  }

  setControl(control, active) {
    if (this.isRefugeActiveV87() && !this.running) return;
    if (this.annexTransitionV71) return;
    if (this.isAnnexActiveV71() && ['depth', 'fire'].includes(control)) return;
    super.setControl(control, active);
  }

  useLift(direction, wrap = false) {
    if (this.isAnnexActiveV71() || this.annexTransitionV71) return false;
    return super.useLift(direction, wrap);
  }

  fire() {
    if (this.isAnnexActiveV71() || this.annexTransitionV71) return false;
    return super.fire();
  }

  update(delta) {
    const elapsed = clamp(delta, 0, 0.25);
    if (this.running && this.hubDoorBlockedV142) {
      this.hubDoorBlockedV142.remaining -= elapsed;
      if (this.hubDoorBlockedV142.remaining <= 0) this.hubDoorBlockedV142 = null;
    }
    if (this.running && this.hubDoorClosingV142) {
      this.hubDoorClosingV142.elapsed += elapsed;
      if (this.hubDoorClosingV142.elapsed >= this.hubDoorClosingV142.duration) this.hubDoorClosingV142 = null;
    }
    const runningBeforeCompanions = this.running;
    this.onRefugeTickV87?.(elapsed);
    if (!this.isRefugeActiveV87()) this.onCompanionTickV87?.(elapsed);
    // A refused durable commit stops this frame before physics or a sas can
    // change rooms and persist again. Keep explicit already-paused updates compatible.
    if (runningBeforeCompanions && !this.running) return;
    if (this.annexTransitionV71) {
      this.animationTime += elapsed;
      this.annexTransitionV71.elapsed += elapsed;
      this.annexTransitionV71.progress = clamp(
        this.annexTransitionV71.elapsed / this.annexTransitionV71.duration,
        0,
        1
      );
      const passage = this.annexTransitionV71.passageV142;
      if (passage) {
        const t = this.annexTransitionV71.progress, blend = t * t * (3 - 2 * t);
        const previousX = this.player.x;
        this.player.x = passage.sourcePose.x + (passage.sourceAligned.x - passage.sourcePose.x) * blend;
        this.player.y = passage.sourcePose.y + (passage.sourceAligned.y - passage.sourcePose.y) * blend;
        this.player.vx = elapsed > 0 ? (this.player.x - previousX) / elapsed : 0;
      }
      if (this.annexTransitionV71.progress >= 1) this.completeAnnexTransitionV71();
      else {
        this.statusKey = '';
        this.emitStatus();
      }
      return;
    }
    if (!this.isAnnexActiveV71()) {
      super.update(delta);
      return;
    }
    if (this.isRefugeActiveV87() && this.refugeMovementLockedV87) {
      this.animationTime += elapsed; this.jumpQueued = 0;
      this.player.vx = 0; this.player.vy = 0; this.emitStatus(); return;
    }
    this.updateAnnexPhysicsV71(elapsed);
    this.tickParentNpcLifeV136?.(elapsed);
    this.tickAnnexNpcLifeV141?.(elapsed);
  }

  updateAnnexPhysicsV71(delta) {
    // Fixed upper bound avoids tunnelling through thin props after a dropped frame.
    const steps = Math.max(1, Math.ceil(delta / (1 / 120)));
    for (let step = 0; step < steps; step += 1) this.stepAnnexPhysicsV72(delta / steps);
  }

  stepAnnexPhysicsV72(delta) {
    const annex = this.currentAnnexV71();
    if (!annex || !this.player) return;
    this.animationTime += delta;
    this.jumpQueued = Math.max(0, this.jumpQueued - delta);
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight');
    const up = this.keys.has('KeyW') || this.keys.has('ArrowUp');
    const down = this.keys.has('KeyS') || this.keys.has('ArrowDown');
    const crouching = this.keys.has('KeyC');
    const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const ladder = annex.ladders.find((entry) => {
      const center = this.player.x + this.player.w / 2;
      return center >= entry.x - 28 && center <= entry.x + entry.w + 28
        && this.player.y + this.player.h >= entry.top - 18
        && this.player.y <= entry.bottom + 18;
    });
    const horizontalExit = left || right;
    const ladderJump = this.player.climbing && this.jumpQueued > 0;
    const atLadderTop = ladder && this.player.y <= ladder.top - this.player.h + 1;
    const atLadderBottom = ladder && this.player.y >= ladder.bottom - this.player.h - 1;
    const movingBeyondEndpoint = Boolean(ladder && ((atLadderTop && up) || (atLadderBottom && down)));
    if (ladder && !horizontalExit && !ladderJump && !movingBeyondEndpoint && (up || down || this.player.climbing)) {
      this.player.climbing = true;
      this.player.crouching = false;
      this.player.grounded = false;
      this.player.vx = 0;
      this.player.x += (ladder.x + ladder.w / 2 - (this.player.x + this.player.w / 2)) * Math.min(1, delta * 12);
      this.player.vy = (Number(down) - Number(up)) * LADDER_SPEED;
      this.player.y = clamp(this.player.y + this.player.vy * delta, ladder.top - this.player.h, ladder.bottom - this.player.h);
      if (!up && !down) this.player.vy = 0;
    } else {
      if (this.player.climbing) {
        if (atLadderTop && up) {
          this.player.y = ladder.top - this.player.h;
          this.player.vy = 0;
        } else if (atLadderBottom && down) {
          this.player.y = ladder.bottom - this.player.h;
          this.player.vy = 0;
        }
        this.player.grounded = Boolean(atLadderTop || atLadderBottom);
        if (ladderJump) {
          this.player.vy = -JUMP_SPEED;
          this.player.grounded = false;
          this.jumpQueued = 0;
          this.coyoteTime = 0;
        }
      }
      this.player.climbing = false;
      this.player.crouching = crouching && this.player.grounded;
      const movementSpeed = this.player.crouching ? 105 : sprinting ? SPRINT_SPEED : WALK_SPEED;
      const targetVelocity = (Number(right) - Number(left)) * movementSpeed;
      const acceleration = this.player.grounded ? 15 : 8;
      this.player.vx += (targetVelocity - this.player.vx) * Math.min(1, delta * acceleration);
      if (!left && !right && Math.abs(this.player.vx) < 0.4) this.player.vx = 0;
      if (this.player.vx) this.player.facing = Math.sign(this.player.vx);
      if (this.player.grounded) this.coyoteTime = 0.1;
      else this.coyoteTime = Math.max(0, this.coyoteTime - delta);
      if (this.jumpQueued > 0 && this.coyoteTime > 0) {
        this.player.vy = -JUMP_SPEED;
        this.player.grounded = false;
        this.jumpQueued = 0;
        this.coyoteTime = 0;
      }
      this.player.vy += GRAVITY * delta;
      const previousX = this.player.x;
      this.player.x = clamp(this.player.x + this.player.vx * delta, 24, annex.world.width - this.player.w - 24);
      this.resolveAnnexHorizontalV71(annex, previousX);
      const previousBottom = this.player.y + this.player.h;
      this.player.y += this.player.vy * delta;
      this.player.grounded = false;
      this.resolveAnnexVerticalV71(annex, previousBottom);
    }
    this.annexCameraV71.x += (
      clamp(this.player.x - VIEW_WIDTH / 2, 0, annex.world.width - VIEW_WIDTH) - this.annexCameraV71.x
    ) * Math.min(1, delta * (this.reducedMotion ? 12 : 6));
    this.hubCommercialStateV71.annexPositionX = Math.round(this.player.x);
    this.hubCommercialStateV71.annexPositionY = Math.round(this.player.y);
    this.hubCommercialStateV71.annexClimbing = Boolean(this.player.climbing);
    this.statusKey = '';
    this.emitStatus();
  }

  annexSolidCollidersV71(annex) {
    return annex.colliders.map((collider) => ({ ...collider }));
  }

  resolveAnnexHorizontalV71(annex, previousX) {
    for (const collider of this.annexSolidCollidersV71(annex)) {
      if (collider.collisionMode === 'one-way-top') continue;
      if (!overlaps(this.player, collider)) continue;
      if (this.player.vx > 0 && previousX + this.player.w <= collider.x + 8) {
        this.player.x = collider.x - this.player.w;
      } else if (this.player.vx < 0 && previousX >= collider.x + collider.w - 8) {
        this.player.x = collider.x + collider.w;
      }
      this.player.vx = 0;
    }
  }

  resolveAnnexVerticalV71(annex, previousBottom) {
    if (this.player.vy < 0) {
      const previousTop = previousBottom - this.player.h;
      const ceilings = this.annexSolidCollidersV71(annex).filter((collider) => (
        collider.collisionMode !== 'one-way-top'
        && this.player.x + this.player.w > collider.x && this.player.x < collider.x + collider.w
        && previousTop >= collider.y + collider.h - 1 && this.player.y < collider.y + collider.h
      )).sort((left, right) => right.y + right.h - left.y - left.h);
      if (ceilings[0]) {
        this.player.y = ceilings[0].y + ceilings[0].h;
        this.player.vy = 0;
        return;
      }
      if (this.player.y < 0) { this.player.y = 0; this.player.vy = 0; }
    }
    const surfaces = [
      ...annex.platforms.map((platform) => ({ ...platform })),
      ...annex.colliders.map((collider) => ({ ...collider, role: 'collider-top' }))
    ].sort((left, right) => left.y - right.y);
    if (this.player.vy >= 0) {
      for (const surface of surfaces) {
        const horizontallySupported = this.player.x + this.player.w > surface.x
          && this.player.x < surface.x + surface.w;
        const tolerance = surface.collisionMode === 'one-way-top' ? 0.001 : 8;
        if (!horizontallySupported || previousBottom > surface.y + tolerance || this.player.y + this.player.h < surface.y) continue;
        this.player.y = surface.y - this.player.h;
        this.player.vy = 0;
        this.player.grounded = true;
        return;
      }
    }
    if (this.player.y > annex.world.height + 120) {
      this.player.x = annex.entranceLocalX;
      this.player.y = annex.world.floorY - this.player.h;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.grounded = true;
    }
  }

  emitStatus() {
    if (!this.state || !this.player || (!this.isAnnexActiveV71() && !this.annexTransitionV71)) {
      super.emitStatus();
      return;
    }
    const transitionAnnex = this.annexTransitionV71 && HUB_ANNEX_BY_ID_V71[this.annexTransitionV71.annexId];
    const annex = this.currentAnnexV71() || transitionAnnex;
    const payload = {
      deck: this.state.deck,
      deckName: HUB_DECKS[this.state.deck].name,
      roomId: annex.id,
      roomName: annex.name,
      prompt: this.statusPrompt(),
      visited: this.hubCommercialStateV71.visitedAnnexIds.length,
      health: Math.round(this.player.health),
      threats: 0,
      route: { source: 'hub-annex-v71', nodeCount: this.hubCommercialGraphV71.nodes.length },
      editorPlaytest: false,
      activeAnnexId: this.currentAnnexV71()?.id || null,
      transition: this.annexTransitionV71 ? clone(this.annexTransitionV71) : null
    };
    const key = JSON.stringify(payload);
    if (key === this.statusKey) return;
    this.statusKey = key;
    this.onStatus(payload);
  }

  persist() {
    if (!this.state || !this.player || this.annexStateReadOnlyV87) return;
    const annex = this.currentAnnexV71();
    if (annex) {
      this.hubCommercialStateV71.annexPositionX = Math.round(this.player.x);
      this.hubCommercialStateV71.annexPositionY = Math.round(this.player.y);
      this.hubCommercialStateV71.annexClimbing = Boolean(this.player.climbing);
    }
    const originalOnPersist = this.onPersist;
    let inheritedPatch = null;
    const playerPose = annex ? { x: this.player.x, y: this.player.y } : null;
    const statePosition = this.state.positionX;
    if (annex) {
      const returnX = this.hubCommercialStateV71.returnContext?.x ?? this.annexReturnPoseV71?.x ?? statePosition;
      this.player.x = returnX;
      this.state.positionX = Math.round(returnX);
    }
    this.onPersist = (patch) => { inheritedPatch = patch; };
    try {
      super.persist();
    } finally {
      this.onPersist = originalOnPersist;
      if (annex) {
        this.player.x = playerPose.x;
        this.player.y = playerPose.y;
        this.state.positionX = statePosition;
      }
    }
    originalOnPersist(projectRefugeHubSaveV87({
      ...(inheritedPatch || {}),
      [HUB_ANNEX_STATE_KEY_V71]: clone(this.hubCommercialStateV71)
    }));
  }

  getAssetReport() {
    const report = super.getAssetReport();
    const groups = [...(this.annexImagesV71?.values() || [])];
    const loaded = groups.reduce((total, group) => total + group.size, 0);
    const ready = groups.reduce((total, group) => total + [...group.values()].filter(imageReady).length, 0);
    const activeGroup = this.currentAnnexV71() && this.annexImagesV71?.get(this.currentAnnexV71().id);
    const modularReady = [...(this.annexModularImagesV72?.values() || [])].filter(imageReady).length;
    return {
      ...report,
      annexAssetCountV71: HUB_ANNEXES_V71.reduce((count, annex) => count + (annex.artRoles || HUB_ANNEX_ART_ROLES_V71).length, 0),
      annexAssetsLoadedV71: loaded,
      annexAssetsReadyV71: ready,
      annexAssetGroupsLoadedV71: groups.length,
      activeAnnexAssetsReadyV71: activeGroup ? [...activeGroup.values()].filter(imageReady).length : 0,
      annexSharedModularAssetsLoadedV72: this.annexModularImagesV72?.size || 0,
      annexSharedModularAssetsReadyV72: modularReady,
      provingGroundEnvironmentReadyV82: [HUB_ANNEX_MODULE_ART_V82.provingWall, HUB_ANNEX_MODULE_ART_V82.provingCeiling]
        .every((asset) => imageReady(this.annexModularImagesV72?.get(asset))),
      totalReadyAssetCount: (report.totalReadyAssetCount || 0) + ready + modularReady
    };
  }

  getSnapshot() {
    const annex = this.currentAnnexV71();
    let baseSnapshot;
    if (annex && this.annexReturnPoseV71) {
      const pose = { x: this.player.x, y: this.player.y };
      this.player.x = this.annexReturnPoseV71.x;
      this.player.y = this.annexReturnPoseV71.y;
      try { baseSnapshot = super.getSnapshot(); }
      finally { Object.assign(this.player, pose); }
    } else baseSnapshot = super.getSnapshot();
    const assetReport = this.getAssetReport();
    return {
      ...baseSnapshot,
      // The base deck snapshot uses the return pose; clothing and limb contacts
      // must observe the restored physical position inside the active annex.
      playerAppearanceV126: annex ? hubPlayerAppearanceSnapshotV126(this) : baseSnapshot.playerAppearanceV126,
      roomId: annex?.id || baseSnapshot.roomId,
      roomNameV71: annex?.name || null,
      x: Math.round(this.player?.x || 0),
      y: Math.round(this.player?.y || 0),
      cameraX: Math.round(annex ? this.annexCameraV71.x : this.camera.x),
      hubCommercialGraphRoomCountV71: this.hubCommercialGraphV71.nodes.length,
      hubCommercialGraphConnectionCountV71: this.hubCommercialGraphV71.edges.length,
      activeAnnexV71: Boolean(annex),
      activeAnnexIdV71: annex?.id || null,
      hubAnnexNativePlacementV139: annex && this.annexNativePlacementRenderedV139?.roomId === annex.id
        ? clone(this.annexNativePlacementRenderedV139) : null,
      refugeV87: this.isRefugeActiveV87() ? this.getRefugeSnapshotV87?.() || { active: true } : null,
      annexTransitionV71: this.annexTransitionV71 ? clone(this.annexTransitionV71) : null,
      hubDoorPassageV142: { schema: 142, closing: clone(this.hubDoorClosingV142),
        arrival: clone(this.hubDoorLastArrivalV142), doors: [...this.hubDoorDrawsV142.values()].map(clone) },
      hubCommercialV71: clone(this.hubCommercialStateV71),
      visitedAnnexIdsV71: [...this.hubCommercialStateV71.visitedAnnexIds],
      stationUsesV71: { ...this.hubCommercialStateV71.stationUses },
      annexAssetCountV71: assetReport.annexAssetCountV71,
      annexAssetsLoadedV71: assetReport.annexAssetsLoadedV71,
      annexAssetsReadyV71: assetReport.annexAssetsReadyV71,
      activeAnnexAssetsReadyV71: assetReport.activeAnnexAssetsReadyV71,
      promptV71: this.statusPrompt()
    };
  }

  drawTraversal(ctx) {
    super.drawTraversal(ctx);
    if (this.startingV71 || this.editorPlaytest || this.isAnnexActiveV71()) return;
    for (const annex of this.parentAnnexesForRoomV137()) {
      const door = this.getParentAnnexDoorV71(annex.id);
      if (!door) continue;
      const images = this.ensureAnnexAssetsV71(door.annexId);
      const active = this.nearestParentAnnexDoorV71()?.annexId === annex.id
        && (annex.id !== SHIP_PORT_ANNEX_V87.id || canAccessPortCounterV87(this.npcRoutineContextV62?.save));
      this.drawDoorBitmapV71(ctx, images?.get('door'), door.bounds, active ? 1 : 0, door.annex.art.alphaBounds.door, annex.id === SHIP_REFUGE_ANNEX_V87.id);
      if (annex.id === SHIP_PORT_ANNEX_V87.id) drawShipPortTerminalV87(ctx, images?.get('prop'), this.npcRoutineContextV62?.save);
    }
  }

  drawPlayer(ctx) {
    if (!this.isRefugeActiveV87()) this.drawCompanionsV87?.(ctx);
    super.drawPlayer(ctx);
    if (!this.isRefugeActiveV87()) this.drawCarriedCompanionV87?.(ctx);
  }

  drawHud(ctx) {
    if (this.isAnnexActiveV71()) {
      this.drawAnnexHudV71(ctx);
      return;
    }
    const deck = HUB_DECKS[this.state.deck];
    const room = this.currentRoom();
    // At a lift the desktop canvas showed nothing (the DOM readout carrying the
    // lift hint is hidden there): reuse the emitStatus lift hint.
    const prompt = this.statusPrompt() || (this.nearestLift?.() && !this.hubLiftTransitV163?.trip ? tV185('hub.prompt.lift', 'W / S — choisir un pont · E — pont suivant') : '');
    const threats = (this.enemies || []).filter((enemy) => enemy.alive).length;
    ctx.fillStyle = 'rgba(2, 8, 7, .88)';
    ctx.fillRect(18, 18, 700, 82);
    ctx.strokeStyle = '#648270';
    ctx.strokeRect(18.5, 18.5, 700, 82);
    ctx.fillStyle = '#9adbac';
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.fillText(`USS TANTALUS // ${tFromFrenchV185(deck.shortName)}`, 36, 41);
    ctx.fillStyle = '#d3ddd5';
    ctx.font = '700 15px ui-monospace, monospace';
    let title = tFromFrenchV185(room.name).toUpperCase();
    if (ctx.measureText(title).width > 410) {
      while (title.length > 1 && ctx.measureText(`${title}…`).width > 410) title = title.slice(0, -1);
      title += '…';
    }
    ctx.fillText(title, 36, 65);
    ctx.fillStyle = '#9cc9aa';
    ctx.font = '700 12px ui-monospace, monospace';
    ctx.fillText(tV185('hub.canvas.status', `SANTÉ ${Math.round(this.player.health)}% · MENACES ${threats}`, { health: Math.round(this.player.health), threats }), 466, 41);
    ctx.font = '700 11px ui-monospace, monospace';
    ctx.fillText(tV185('hub.canvas.rooms', `16 SALLES · ANNEXES ${this.hubCommercialStateV71.visitedAnnexIds.length}/${HUB_ANNEXES_V71.length}`, { visited: this.hubCommercialStateV71.visitedAnnexIds.length, total: HUB_ANNEXES_V71.length }), 466, 65);
    this.drawSinglePromptV71(ctx, prompt);
  }

  draw() {
    this.hubDoorDrawsV142?.clear();
    if (!this.player) return;
    if (!this.isAnnexActiveV71()) {
      super.draw();
      if (this.annexTransitionV71) this.drawAnnexTransitionV71(this.ctx);
      return;
    }
    this.drawAnnexV71();
    if (this.annexTransitionV71) this.drawAnnexTransitionV71(this.ctx);
  }

  drawAnnexV71() {
    const annex = this.currentAnnexV71();
    if (!annex) return;
    this.annexNativePlacementRenderedV139 = null;
    const ctx = this.ctx;
    const images = this.ensureAnnexAssetsV71(annex.id);
    ctx.save();
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = '#020606';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    if (this.isRefugeActiveV87()) {
      const presentation = { cameraX: this.annexCameraV71.x, time: this.animationTime,
        reducedMotion: this.reducedMotion, ...this.getRefugePresentationV87?.() };
      drawRefugeLayerV87(ctx, images, { ...presentation, layer: 'far' });
      ctx.save(); ctx.translate(-this.annexCameraV71.x, 0);
      this.drawAnnexGeometryV71(ctx, annex);
      drawRefugeLayerV87(ctx, images, { ...presentation, layer: 'decor' });
      this.drawHubWorkstationSurfaceDetailsV139?.(ctx, { ...annex, xStart: 0 });
      this.drawDoorBitmapV71(ctx, images.get('door'), this.annexExitDoorV71().bounds,
        this.nearestAnnexExitV71() ? 1 : 0, annex.art.alphaBounds.door, true);
      this.drawPlayer(ctx);
      drawRefugeLayerV87(ctx, images, { ...presentation, layer: 'front' });
      ctx.restore(); this.drawAnnexHudV71(ctx); ctx.restore(); return;
    }
    if (['animal-care', SHIP_PORT_ANNEX_V87.id].includes(annex.id)) {
      const wall = images.get('far');
      if (!this.drawHubCompartmentBaseV138?.(ctx, annex, { cameraX: this.annexCameraV71.x }) && imageReady(wall)) {
        // World-anchored wall modules, not a stretched painting of a whole room.
        const scale = annex.world.floorY / wall.naturalHeight;
        const tileWidth = wall.naturalWidth * scale;
        for (let x = 0; x < annex.world.width; x += tileWidth) {
          const width = Math.min(tileWidth, annex.world.width - x);
          ctx.drawImage(wall, 0, 0, width / scale, wall.naturalHeight, x - this.annexCameraV71.x, 0, width, annex.world.floorY);
        }
      }
    } else if (annex.id === 'proving-ground') {
      // The old painted range has false targets and a perspective floor. Only
      // the orthographic V82 wall belongs behind the actual physical targets.
      this.drawAnnexLayerV71(ctx, this.annexModularImagesV72.get(HUB_ANNEX_MODULE_ART_V82.provingWall), 0.18, 1);
    } else {
      this.drawAnnexLayerV71(ctx, images.get('far'), 0.18, 1);
      this.drawAnnexLayerV71(ctx, images.get('mid'), 1, 0.92);
    }
    ctx.save();
    ctx.translate(-this.annexCameraV71.x, 0);
    this.drawAnnexGeometryV71(ctx, annex);
    this.drawDepthFloorV116(ctx);
    if (annex.id === 'animal-care') {
      drawShipAnimalHabitatV87(ctx, images.get('prop'), this.npcRoutineContextV62?.save);
    } else if (annex.id === SHIP_PORT_ANNEX_V87.id) {
      drawShipPortRoomV87(ctx, images, this.npcRoutineContextV62?.save, this.animationTime, this.reducedMotion);
    } else {
      this.drawAnnexModularPropsV72(ctx, annex);
      this.drawAnnexPropLayerV71(ctx, annex, images.get('prop'));
    }
    this.drawHubWorkstationSurfaceDetailsV139?.(ctx, { ...annex, xStart: 0 });
    const nearbyExit = this.nearestAnnexExitV71();
    for (const exit of this.annexExitDoorsV137()) {
      this.drawDoorBitmapV71(ctx, images.get('door'), exit.bounds, nearbyExit?.id === exit.id ? 1 : 0, annex.art.alphaBounds.door);
      this.drawAnnexExitLabelV137(ctx, annex, exit);
    }
    this.drawAnnexNpcsV141?.(ctx);
    this.drawPlayer(ctx);
    this.drawAnnexForegroundV72(ctx, annex, images.get('foreground'));
    ctx.restore();
    this.drawAnnexLightingV71(ctx);
    this.drawAnnexHudV71(ctx);
    ctx.restore();
  }

  drawAnnexExitLabelV137(ctx, annex, exit) {
    if (!HUB_SHIP_SPACE_BY_ID_V137[annex.id] || this.hasRenderedHubServiceSignV137?.(exit.endpointId)
      || this.hasRenderedHubDestinationSignV138?.(exit.endpointId)) return false;
    const parent = HUB_DECKS.flatMap(deck => deck.rooms).find(room => room.id === exit.parentRoomId);
    ctx.fillStyle = '#a9bfb3'; ctx.font = '10px ui-monospace, monospace'; ctx.textAlign = 'center';
    ctx.fillText(parent?.name?.toUpperCase() || exit.parentRoomId.toUpperCase(), exit.bounds.x + exit.bounds.w / 2, exit.bounds.y - 10);
    ctx.textAlign = 'left'; return true;
  }

  drawAnnexLayerV71(ctx, image, cameraFactor, alpha) {
    if (!imageReady(image)) return;
    const presentation = getHubRoomPresentationV119(this.currentAnnexV71(), this.depthPresentationV116);
    // Only distant art has parallax. Physical modules use the unchanged camera.
    const factor = presentation?.presentationMode === '2.5d' && !this.reducedMotion ? cameraFactor : 1;
    const source = layerSourceRect(image, this.annexCameraV71.x, factor);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(resolveSpriteDrawableV134(image), source.x, source.y, source.w, source.h, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.restore();
  }

  drawAnnexGeometryV71(ctx, annex) {
    const moduleArt = HUB_ANNEX_MODULE_ART_V82;
    const deckImage = this.annexModularImagesV72.get(moduleArt.catwalk);
    const ladderImage = this.annexModularImagesV72.get(moduleArt.ladder);
    ctx.fillStyle = 'rgba(4, 10, 9, .8)';
    ctx.fillRect(0, annex.world.floorY, annex.world.width, annex.world.floorHeight);
    if (['animal-care', SHIP_PORT_ANNEX_V87.id, SHIP_REFUGE_ANNEX_V87.id].includes(annex.id)) drawTiledMissionCropV87(ctx,
      this.annexModularImagesV72.get(moduleArt.floor), MISSION_STRUCTURE_CROPS_V87.floorPanel,
      { x: 0, y: annex.world.floorY, w: annex.world.width, h: annex.world.floorHeight });
    ctx.fillStyle = '#789080';
    ctx.fillRect(0, annex.world.floorY, annex.world.width, 4);
    for (const platform of annex.platforms.filter((entry) => entry.role !== 'floor')) {
      if (this.drawAnnexSteelPlatformV133?.(ctx, platform, annex)) continue;
      // The visible walking edge uses precisely the physical platform bounds.
      // Crop only the truss: the legacy railing has opaque white openings.
      if (imageReady(deckImage)) {
        const source = moduleArt.crops.catwalkDeck;
        const scale = platform.h / (source[3] - source[1]);
        const tileWidth = (source[2] - source[0]) * scale;
        for (let x = platform.x; x < platform.x + platform.w; x += tileWidth) {
          const width = Math.min(tileWidth, platform.x + platform.w - x);
          ctx.drawImage(resolveSpriteDrawableV134(deckImage), source[0], source[1], width / scale, source[3] - source[1], x, platform.y, width, platform.h);
        }
      } else {
        ctx.fillStyle = '#273832';
        ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
        ctx.fillStyle = '#789080';
        ctx.fillRect(platform.x, platform.y, platform.w, 4);
      }
      if (imageReady(ladderImage)) {
        // Rear support posts meet the floor; they do not obstruct the walkway.
        const source = moduleArt.crops.ladderLeft;
        const postTop = platform.y + platform.h;
        for (const x of [platform.x + 14, platform.x + platform.w - 23]) {
          ctx.drawImage(resolveSpriteDrawableV134(ladderImage), source[0], source[1], source[2] - source[0], source[3] - source[1], x, postTop, 9, annex.world.floorY - postTop);
        }
      }
    }
    for (const ladder of annex.ladders) {
      if (this.drawAnnexSteelLadderV133?.(ctx, ladder, annex)) continue;
      if (imageReady(ladderImage)) {
        // Assemble rails and one clean rung, leaving real transparency between
        // them instead of drawing the white-filled holes of the source sheet.
        for (const [source, x] of [[moduleArt.crops.ladderLeft, ladder.x], [moduleArt.crops.ladderRight, ladder.x + ladder.w - 7]]) {
          ctx.drawImage(resolveSpriteDrawableV134(ladderImage), source[0], source[1], source[2] - source[0], source[3] - source[1], x, ladder.top, 7, ladder.bottom - ladder.top);
        }
        const source = moduleArt.crops.ladderRung;
        for (let y = ladder.top + 10; y < ladder.bottom - 4; y += 22) {
          ctx.drawImage(resolveSpriteDrawableV134(ladderImage), source[0], source[1], source[2] - source[0], source[3] - source[1], ladder.x + 7, y, ladder.w - 14, 4);
        }
        continue;
      }
      ctx.strokeStyle = '#829789';
      ctx.lineWidth = 5;
      ctx.strokeRect(ladder.x, ladder.top, ladder.w, ladder.bottom - ladder.top);
      ctx.lineWidth = 2;
      for (let y = ladder.top + 12; y < ladder.bottom; y += 22) {
        ctx.beginPath();
        ctx.moveTo(ladder.x + 4, y);
        ctx.lineTo(ladder.x + ladder.w - 4, y);
        ctx.stroke();
      }
    }
  }

  drawAnnexPropLayerV71(ctx, annex, image) {
    const source = annex.art.alphaBounds.prop;
    const fitted = fitHubBitmapV72(source, annex.station.bounds);
    const decor = this.paintHubDecorFurnishingV194?.(ctx, annex.propPlacementV139, { roomId: annex.id });
    const painted = Boolean(decor || imageReady(image));
    if (!decor && imageReady(image)) this.drawCroppedBitmapV72(ctx, image, source, annex.station.bounds);
    this.annexNativePlacementRenderedV139 = {
      schema: 139, roomId: annex.id, painted,
      omittedReason: painted ? null : 'native-image-not-ready',
      asset: annex.art.prop, image: { width: image?.naturalWidth || 0, height: image?.naturalHeight || 0 },
      source: { x: source[0], y: source[1], w: source[2] - source[0], h: source[3] - source[1] },
      target: { ...fitted }, stationBounds: { ...annex.station.bounds },
      placement: clone(annex.propPlacementV139 || null),
      ...(decor ? { decorV195: clone(decor) } : {}),
      layout: clone(annex.annexRuntimeGeometryV139 || null), frameTime: this.animationTime
    };
    if (!painted) return;
    if (this.nearestAnnexStationV71()) {
      ctx.save();
      ctx.strokeStyle = '#d9ca79';
      ctx.lineWidth = 3;
      ctx.strokeRect(annex.station.bounds.x - 6, annex.station.bounds.y - 6, annex.station.bounds.w + 12, annex.station.bounds.h + 12);
      ctx.restore();
    }
  }

  drawCroppedBitmapV72(ctx, image, source, target) {
    if (!imageReady(image)) return;
    const fitted = fitHubBitmapV72(source, target);
    ctx.drawImage(resolveSpriteDrawableV134(image), source[0], source[1], source[2] - source[0], source[3] - source[1], fitted.x, fitted.y, fitted.w, fitted.h);
  }

  drawAnnexModularPropsV72(ctx, annex) {
    const report = drawHubAnnexFixturesV138(ctx, annex, { images: this.annexModularImagesV72 });
    this.annexFixturesRenderedV138 ||= new Map();
    if (report) this.annexFixturesRenderedV138.set(annex.id, report);
    if (annex.id === 'proving-ground') {
      const ceiling = this.annexModularImagesV72.get(HUB_ANNEX_MODULE_ART_V82.provingCeiling);
      if (imageReady(ceiling)) {
        // Mount the opaque beam, not its transparent image padding, to y=0.
        const solid = HUB_ANNEX_MODULE_ART_V82.crops.provingCeilingSolid;
        const scale = 64 / (solid[3] - solid[1]);
        const height = ceiling.naturalHeight * scale;
        const tileWidth = (solid[2] - solid[0]) * scale;
        for (let x = 0; x < annex.world.width; x += tileWidth) {
          const width = Math.min(tileWidth, annex.world.width - x);
          ctx.drawImage(resolveSpriteDrawableV134(ceiling), solid[0], 0, width / scale, ceiling.naturalHeight, x, -solid[1] * scale, width, height);
        }
      }
    }
  }

  drawAnnexForegroundV72(ctx, annex, image) {
    // The former floor clip retained only a detached machinery plinth at
    // y628..656. Keep native cargo and the real floor; omit that ghost base.
    if (getHubAnnexFixturePlanV138(annex)?.legacyForeground?.omitted) return false;
    if (!imageReady(image)) return;
    const bounds = { x: annex.entranceSide === 'west' ? 1620 : 48, y: 444, w: 240, h: 212 };
    ctx.save();
    // Foreground equipment has its own world anchor. It must never be a
    // viewport-sized opaque image hiding the traversal or the service console.
    ctx.globalAlpha = overlaps(expanded(this.player, 24, 24), bounds) ? 0.2 : 0.86;
    this.drawCroppedBitmapV72(ctx, image, annex.art.alphaBounds.foreground, bounds);
    ctx.restore();
  }

  drawDoorBitmapV71(ctx, image, bounds, active = 0, source = null, preserveAspect = false) {
    if (this.drawHubPassageDoorV142(ctx, image, bounds, active, source)) return true;
    ctx.save();
    if (active) {
      ctx.shadowColor = 'rgba(142, 224, 169, .78)';
      ctx.shadowBlur = 16;
    }
    if (imageReady(image)) {
      if (source && preserveAspect) {
        const width = source[2] - source[0], height = source[3] - source[1];
        const scale = Math.min(bounds.w / width, bounds.h / height);
        ctx.drawImage(resolveSpriteDrawableV134(image), source[0], source[1], width, height,
          bounds.x + (bounds.w - width * scale) / 2, bounds.y + bounds.h - height * scale, width * scale, height * scale);
      } else if (source) this.drawCroppedBitmapV72(ctx, image, source, bounds);
      else ctx.drawImage(resolveSpriteDrawableV134(image), bounds.x, bounds.y, bounds.w, bounds.h);
    }
    else {
      ctx.fillStyle = '#17241f';
      ctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
      ctx.strokeStyle = '#82a28e';
      ctx.strokeRect(bounds.x + 0.5, bounds.y + 0.5, bounds.w - 1, bounds.h - 1);
    }
    ctx.restore();
  }

  drawAnnexLightingV71(ctx) {
    const vignette = ctx.createRadialGradient(VIEW_WIDTH / 2, VIEW_HEIGHT * 0.55, 120, VIEW_WIDTH / 2, VIEW_HEIGHT * 0.55, 760);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 3, 4, .62)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }

  drawAnnexHudV71(ctx) {
    const annex = this.currentAnnexV71();
    if (!annex) return;
    const annexState = this.hubCommercialStateV71.annexes[annex.id];
    ctx.fillStyle = 'rgba(2, 8, 7, .9)';
    ctx.fillRect(18, 18, 690, 82);
    ctx.strokeStyle = '#648270';
    ctx.strokeRect(18.5, 18.5, 690, 82);
    ctx.fillStyle = '#9adbac';
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.fillText(`USS TANTALUS // ANNEXE PHYSIQUE // ${annex.parentDeck.toUpperCase()}`, 36, 41);
    ctx.fillStyle = '#e2eadf';
    ctx.font = '700 16px ui-monospace, monospace';
    ctx.fillText(annex.shortName, 36, 67);
    ctx.fillStyle = annexState.station.activated ? '#9bdcac' : '#d4c778';
    ctx.font = '700 12px ui-monospace, monospace';
    const habitats = getShipAnimalHabitatsV87(this.npcRoutineContextV62?.save);
    const fitted = annex.id === 'animal-care' ? habitats.filter(habitat => habitat.installed).length : null;
    ctx.fillText(fitted !== null ? `LOGEMENTS ÉQUIPÉS ${fitted}/${habitats.length}`
      : annex.id === SHIP_PORT_ANNEX_V87.id ? 'COMPTOIR CIVIL · AMARRÉ'
      : this.isRefugeActiveV87() ? 'ESPACE PERSONNEL · SANS COMBAT'
      : annex.navigationKind === 'ship-service-compartment-v137'
        ? annexState.station.activated ? 'INSPECTION CONSIGNÉE' : 'INSPECTION À EFFECTUER'
      : annexState.station.activated ? 'STATION CALIBRÉE' : 'STATION À CALIBRER', 492, 67);
    this.drawSinglePromptV71(ctx, this.statusPrompt());
  }

  drawSinglePromptV71(ctx, prompt) {
    if (!prompt) return;
    prompt = translateHubPromptV185(prompt);
    ctx.font = '700 13px ui-monospace, monospace';
    const width = Math.min(940, Math.max(360, ctx.measureText(prompt).width + 48));
    const x = (VIEW_WIDTH - width) / 2;
    ctx.fillStyle = 'rgba(2, 8, 7, .92)';
    ctx.fillRect(x, 662, width, 42);
    ctx.strokeStyle = '#93d2a3';
    ctx.strokeRect(x + 0.5, 662.5, width, 41);
    ctx.fillStyle = '#c8e8d0';
    ctx.textAlign = 'center';
    ctx.fillText(prompt.toUpperCase(), VIEW_WIDTH / 2, 688);
    ctx.textAlign = 'left';
  }

  drawAnnexTransitionV71(ctx) {
    // The physical leaves show the passage. Full-screen shutters used to hide
    // both the opening and the precise arrival at its paired face.
    const transition = this.annexTransitionV71;
    if (!transition) return;
    ctx.save(); ctx.fillStyle = 'rgba(2,6,4,.82)';
    ctx.fillRect(VIEW_WIDTH / 2 - 88, 630, 176, 22);
    ctx.fillStyle = '#bacab7'; ctx.font = '700 11px ui-monospace, monospace'; ctx.textAlign = 'center';
    ctx.fillText(`SAS · ${Math.round(transition.progress * 100)}%`, VIEW_WIDTH / 2, 645);
    ctx.restore();
  }
}
