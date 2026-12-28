import { GameEngine } from './game-production-runtime.js';
import { createXenoLabSoundsV253 } from './xeno-trials-reference-sound-v253.js';
import { ENEMIES } from './enemies-v188.js';
import { getEnemyDedicatedPoseV99 as getEnemyDedicatedPoseV96 } from './enemy-dedicated-poses-v99.js';
import { getEnemyStaticPoseV96 as getEnemyUserCasteV87 } from './enemy-static-poses-v96.js';
import { createUserCasteActorV87, drawUserCastePoseV87, isUserCasteImageReadyV87, updateUserCasteActorV87,
  getUserPoseHabitatV95, confineUserPoseToHabitatV95 } from './enemy-user-pose-runtime-v87.js';
import { getOvomorphChildIdV66, isOvomorphCycleV66 } from './enemy-ovomorph-cycle-v66.js';
import { captureBioforgePhysicalV87, restoreBioforgePlayerPhysicalV87, restoreBioforgeEnemyPhysicalV87 } from './bioforge-physical-state-v87.js';
import { cancelTacticalReloadV77 } from './tactical-reload-v77.js';
import { resolveCombatAimV83, readKeyboardCombatAimV83, resolveCombatMuzzleV83, buildCombatShotVectorsV83 } from './combat-aim-v83.js';
import { collectProjectileCollisionsV83 } from './projectile-collision-v83.js';
import { integratePlayerVelocityV124, readPlayerControlsV124, playerMovementPresentationV124, drawPlayerAimGuideV124 } from './player-control-v124.js';
import { BIOFORGE_ASSETS_V80 } from './bioforge-assets-v80.js';
import {
  BIOFORGE_MAX_CONCURRENT_V80,
  BIOFORGE_MAX_BUDGET_V80,
  BIOFORGE_PHASES_V80,
  advanceBioforgeSessionV80,
  beginBioforgePurgeV80,
  completeBioforgePurgeV80,
  createBioforgeV80,
  finishBioforgeSessionV80,
  getBioforgeRosterEntryV80,
  recordBioforgeKillV80,
  sanitizeBioforgeV80,
  startBioforgeSessionV80,
  validateBioforgeCompositionV87,
  getBioforgeCapacityV87,
  appendBioforgeReinforcementsV87,
  cancelBioforgePendingV87
} from './bioforge-session-v80.js';
import {
  BIOFORGE_LEVEL_SCHEMA_V80,
  BIOFORGE_MAX_SPAWNS_V80,
  BIOFORGE_VIEWPORT_V80,
  confineBioforgeSpecimenV80,
  createBioforgeLevelV80,
  isInsideBioforgeArenaV80,
  placeBioforgeSpecimenV80,
  syncBioforgeDoorsV80,
  validateBioforgeLevelV80
} from './bioforge-level-v80.js';
import {
  SPRITE_PIVOTS,
  SpriteAnimationController,
  resolvePlayerAnimation,
  resolveSpriteSheet
} from './sprite-animation-runtime.js';
import { drawPlayerSpriteV81, normalizePlayerFacingV81 } from './player-visual-contract-v81.js';
import { loadPlayerCostumeAssetsV119 } from './player-costume-skins-v119.js';
import { sanitizeCostumeSelectionV119 } from './franchise-costumes-v119.js';
import { normalizePlayerAppearanceV126 } from './player-appearance-v126.js';
import { getBioforgeAdmissionV132, getBioforgeAdmissionForSheetV132, isBioforgeAdmissionImageReadyV132 } from './bioforge-admissions-v132.js';
import { captureBioforgeTacticsV132, restoreBioforgeTacticsV132 } from './bioforge-tactics-state-v132.js';
import { signalColorV188 } from './colorblind-palette-v188.js';
import { withBioforgeContainmentLabV188 } from './bioforge-lab-runtime-v188.js';

export const BIOFORGE_SEAL_SECONDS_V80 = 0.72;
export const BIOFORGE_PRINT_INTERVAL_SECONDS_V80 = 0.46;
export const BIOFORGE_RESULT_SECONDS_V80 = 0.55;
export const BIOFORGE_INTERACTION_RADIUS_V80 = 142;
export const BIOFORGE_FOREGROUND_ALPHA_V80 = 0.34;

const GRAVITY = 1900;
const PLAYER_SPEED = 245;
const PLAYER_JUMP_SPEED = 645;
const MAX_DELTA = 0.1;
const PHASE_SET = new Set(BIOFORGE_PHASES_V80);
const ACTIVE_PHASES = new Set(['sealing', 'printing', 'combat', 'result', 'purging']);
const isRecord = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const asList = (value) => Array.isArray(value) ? value : [];
const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, Number(value) || 0));
const overlap = (left, right) => Boolean(left && right
  && left.x < right.x + right.w
  && left.x + left.w > right.x
  && left.y < right.y + right.h
  && left.y + left.h > right.y);
const clone = (value) => value == null ? value : JSON.parse(JSON.stringify(value));
const imageReady = (image) => Boolean(image?.complete && Number(image.naturalWidth || image.width) > 0);

function seeded(seed) {
  let state = (Number(seed) || 80) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function editorSelection(editorProject) {
  if (!isRecord(editorProject)) return null;
  const sources = [
    editorProject.bioforge,
    editorProject.configuration?.bioforge,
    editorProject.runtime?.bioforge,
    editorProject.configuration,
    editorProject
  ];
  for (const source of sources) {
    if (!isRecord(source)) continue;
    const profileId = source.profileId || source.selectedProfileId || source.enemyProfileId;
    if (source.composition != null) return { composition: source.composition, maxConcurrent: source.maxConcurrent };
    if (profileId != null || source.quantity != null) return { profileId, quantity: source.quantity, maxConcurrent: source.maxConcurrent };
  }
  return null;
}

export function resolveBioforgeConfigurationV80(options = {}) {
  const explicit = isRecord(options.configuration)
    ? options.configuration
    : options.profileId != null || options.quantity != null
      ? { profileId: options.profileId, quantity: options.quantity }
      : null;
  const candidate = explicit || editorSelection(options.editorProject);
  if (!candidate) return Object.freeze({ ok: false, reason: 'configuration-required', selection: null, source: null });
  const selection = validateBioforgeCompositionV87(candidate);
  return Object.freeze({
    ok: selection.ok,
    reason: selection.ok ? null : selection.errors[0] || 'invalid-selection',
    selection,
    source: explicit ? 'explicit' : 'editor-project'
  });
}

function normalizeAssetRegistry(registry) {
  const source = isRecord(registry) ? registry : {};
  return Object.entries(source).flatMap(([key, entry]) => {
    if (!isRecord(entry) || typeof entry.src !== 'string' || !entry.src.startsWith('/assets/')) return [];
    return [{ key, ...entry }];
  });
}

function assetImageKey(key) {
  return `bioforge:v80:${key}`;
}

function center(entity) {
  return { x: Number(entity?.x || 0) + Number(entity?.w || 0) / 2, y: Number(entity?.y || 0) + Number(entity?.h || 0) / 2 };
}

function purgeReport() {
  return {
    remainingEntities: 0,
    remainingProjectiles: 0,
    remainingHazards: 0,
    remainingEffects: 0,
    remainingTimers: 0
  };
}

export function resolveBioforgeBulkheadFrameV80(door = {}) {
  const progress = clamp(door.progress, 0, 1);
  const direction = door.visualDirection === 'closing' ? 'closing' : 'opening';
  if (door.open && progress >= 0.98) return 4;
  if (!door.open && progress <= 0.02) return door.locked === false ? 1 : 0;
  if (direction === 'closing') {
    if (progress > 0.55) return 5;
    if (progress > 0.15) return 6;
    return 0;
  }
  if (progress < 0.18) return 1;
  if (progress < 0.4) return 2;
  if (progress < 0.72) return 3;
  return 4;
}

export function withBioforgeRuntimeV80(BaseEngine = GameEngine) {
  return class BioforgeRuntimeMixinV80 extends BaseEngine {
    constructor(canvas, {
      audio,
      onEvent = () => {},
      onPersist = () => {},
      assets = BIOFORGE_ASSETS_V80,
      testMode = false,
      autoLoop = true,
      now = () => Date.now()
    } = {}) {
      super(canvas, { audio, onEvent });
      this.onBioforgePersistV80 = typeof onPersist === 'function' ? onPersist : () => {};
      this.bioforgeAssetsV80 = assets;
      this.bioforgeTestModeV80 = testMode === true;
      this.bioforgeAutoLoopV80 = autoLoop !== false;
      this.bioforgeNowV80 = typeof now === 'function' ? now : () => Date.now();
      this.bioforgeRootV80 = createBioforgeV80();
      this.bioforgeLevelV80 = createBioforgeLevelV80();
      this.bioforgePhaseClockV80 = 0;
      this.bioforgeSeedV80 = 80;
      this.bioforgeSourceV80 = null;
      this.bioforgeLastPurgeV80 = null;
      this.bioforgeLastErrorV80 = null;
      this.bioforgeReferencesV80 = {};
      this.bioforgeTimersV80 = new Map();
      this.bioforgeTransferStageV80 = 0;
      this.bioforgePreparedV80 = false;
      this.bioforgePresentationActiveV126 = false;
      this.bioforgeBlockedV87 = null;
      this.bioforgeSnapshotClockV87 = 0;
    }

    emitBioforgeV80(event) {
      if (!event) return;
      this.onEvent?.(Object.freeze({ ...event, schema: 80, scope: 'bioforge' }));
    }

    persistBioforgeV80(event = null) {
      // AI helpers finish their one-shot impact cursor after calling damage.
      // Persist only after the complete mutation/tick, never halfway through it.
      if (this.bioforgeUpdatingV87 || this.bioforgeMutationDepthV87 > 0) {
        this.bioforgePendingPersistV87 = event || { type: 'bioforge-physical-checkpoint' };
        return null;
      }
      this.bioforgeRootV80.runtimeV81 = this.captureBioforgeRuntimeStateV81();
      const state = clone(this.bioforgeRootV80);
      try {
        if (this.onBioforgePersistV80(state, Object.freeze({ event: event ? clone(event) : null, snapshot: this.getBioforgeSnapshotV80() })) === false) throw new Error('persistence-rejected');
        this.bioforgeDurableStateV87 = clone(state);
      } catch (error) {
        // A failed local commit must not leave an uncommitted reinforcement or
        // ammunition transfer in the visible session. No second write is tried.
        if (this.bioforgeDurableStateV87) {
          this.bioforgeRootV80 = clone(this.bioforgeDurableStateV87);
          const saved = this.bioforgeRootV80.runtimeV81;
          this.bioforgePhaseClockV80 = saved?.phaseClock || 0;
          this.bioforgeTransferStageV80 = saved?.transferStage || 0;
          this.rebuildBioforgeSpecimensV80(saved?.physicalV87);
          if(saved?.enemyTacticsV132) restoreBioforgeTacticsV132(this,saved.enemyTacticsV132,saved.physicalV87);
          if (saved?.physicalV87) restoreBioforgePlayerPhysicalV87(this.player, saved.physicalV87.player);
          this.bullets = [];
          this.hostileProjectiles = [];
          this.syncBioforgePhaseV80();
        }
        this.bioforgeLastErrorV80 = 'persistence-failed';
        this.clearGameplayInput?.();
        this.running = false;
        this.paused = true;
        this.emitBioforgeV80({ type: 'bioforge-persistence-failed', reason: String(error?.message || error) });
      }
      return state;
    }

    withBioforgeMutationV87(action) {
      this.bioforgeMutationDepthV87 = Number(this.bioforgeMutationDepthV87 || 0) + 1;
      try { return action(); }
      finally {
        this.bioforgeMutationDepthV87 -= 1;
        if (!this.bioforgeMutationDepthV87 && !this.bioforgeUpdatingV87 && this.bioforgePendingPersistV87) {
          const event = this.bioforgePendingPersistV87;
          this.bioforgePendingPersistV87 = null;
          this.persistBioforgeV80(event);
        }
      }
    }

    captureBioforgeRuntimeStateV81() {
      if (!this.player) return null;
      const physicalV87 = captureBioforgePhysicalV87(this);
      const enemyTacticsV132 = captureBioforgeTacticsV132(this,physicalV87);
      return {
        schema: 81,
        seed: this.bioforgeSeedV80,
        phaseClock: this.bioforgePhaseClockV80,
        transferStage: this.bioforgeTransferStageV80,
        physicalV87,
        enemyTacticsV132,
        ...(physicalV87 && enemyTacticsV132 ? {} : { physicalInvalidV87: true }),
        player: {
          x: this.player.x,
          y: this.player.y,
          facing: normalizePlayerFacingV81(this.player.facing),
          appearanceV126: normalizePlayerAppearanceV126(this.player.appearanceV126)
        }
      };
    }

    applyBioforgeOperationV80(operation, { persist = true } = {}) {
      if (!operation) return null;
      this.bioforgeRootV80 = operation.state;
      if (persist && operation.applied) this.persistBioforgeV80(operation.event);
      if (this.bioforgeLastErrorV80 === 'persistence-failed') return { ...operation, applied: false, reason: 'persistence-failed', state: this.bioforgeRootV80, session: this.bioforgeRootV80.activeSession };
      if (operation.event) this.emitBioforgeV80(operation.event);
      return operation;
    }

    initializeBioforgeWorldV80() {
      this.bioforgePresentationActiveV126 = true;
      this.bioforgePresentationGenerationV126 = (this.bioforgePresentationGenerationV126 || 0) + 1;
      const level = this.bioforgeLevelV80 = createBioforgeLevelV80();
      const spawn = level.playerSpawn;
      this.world = null;
      this.campaign = null;
      this.editorMode = false;
      this.mission = { state: 'active', phase: 'bioforge', elapsed: 0, objectives: { bioforge: true } };
      this.camera = { x: clamp(spawn.x - 360, 0, level.world.width - level.viewport.width), y: 0 };
      this.player = typeof this.createPlayer === 'function'
        ? this.createPlayer(spawn.x, spawn.y, '#92d6a6', false)
        : { ...spawn, vx: 0, vy: 0, health: 100, armor: 50, ammo: 12, ammoReserve: 72, alive: true };
      Object.assign(this.player, spawn, {
        vx: 0,
        vy: 0,
        facing: spawn.facing,
        grounded: true,
        climbing: false,
        crouching: false,
        inVehicle: false,
        bioforgeOperatorV80: true,
        costumeId: this.bioforgeCostumeIdV119 || null
      });
      this.coop = null;
      this.coopEnabled = false;
      this.platforms = level.platforms.map((entry) => ({ ...entry }));
      this.ladders = level.ladders.map((entry) => ({ ...entry }));
      this.doors = level.doors.map((entry) => ({ ...entry, progress: 0 }));
      this.walls = [];
      // Closed physical boundaries are seen by the same attack/path helpers as
      // campaign enemies. Confinement is not just a post-movement correction.
      const arena = level.arenaBounds;
      this.walls = [
        { x: arena.x - 24, y: arena.y, w: 24, h: arena.h },
        { x: arena.x + arena.w, y: arena.y, w: 24, h: arena.h }
      ];
      this.missionLevelRuntime = null;
      this.enemyTacticsV130 = {schema:130,time:0,noiseSerial:0,noises:[],entries:0,transitions:0};
      this.rearEntrancesV130 = [];
      this.missionLevelBounds = { width: level.world.width, height: level.world.height };
      this.inventory = { medkits: 3, salvage: 0, securityKeys: 0 };
      this.accessibilityRuntime ||= { screenShake: 0, subtitles: false, reducedMotion: false };
      this.cameraShake = 0;
      this.captions = [];
      this.squadActors = [];
      this.weaponRuntime = null;
      this.weapon = null;
      // Explicit laboratory loan; never committed back to campaign equipment.
      // Fixed fresh-session supply covers 48 armoured imported queens too.
      // Physical resume restores the exact spent reserve afterwards.
      this.player.ammoReserve = 1600;
      this.lifts = [];
      this.covers = [];
      this.vents = [];
      this.supplies = [];
      this.enemies = [];
      this.bullets = [];
      this.hostileProjectiles = [];
      this.particles = [];
      this.drops = [];
      this.hazards = [];
      this.vehicle = null;
      this.weaponPickup = null;
      this.toolPickup = null;
      this.objective = null;
      this.powerNode = null;
      this.archiveTerminal = null;
      this.ventShortcut = null;
      this.checkpoint = null;
      this.squad = [];
      this.activeSquad = [];
      this.bioforgeReferencesV80 = {};
      this.bioforgeTimersV80 = new Map();
      this.bioforgeTransferStageV80 = 0;
      this.bioforgeBlockedV87 = null;
      this.bioforgeSnapshotClockV87 = 0;
      this.bioforgeLastErrorV80 = null;
      this.bioforgePendingPersistV87 = null;
      this.bioforgeDurableStateV87 = null;
      this.bioforgeMutationDepthV87 = 0;
      this.queueJump = 0;
      this.animationTime = 0;
      if (!this.bioforgePlayerAnimationV81) this.bioforgePlayerAnimationV81 = new SpriteAnimationController();
      else this.bioforgePlayerAnimationV81.reset('bioforge:player:echo9');
      this.paused = false;
      this.loadBioforgeAssetsV80();
      this.syncBioforgePhaseV80();
      return level;
    }

    loadBioforgeAssetsV80(registry = this.bioforgeAssetsV80) {
      const entries = normalizeAssetRegistry(registry);
      if (!this.images) this.images = new Map();
      if (typeof globalThis.Image === 'function') {
        for (const entry of entries) {
          const key = assetImageKey(entry.key);
          if (this.images.has(key)) continue;
          const image = new globalThis.Image();
          image.decoding = 'async';
          image.onload = () => {
            if (this.bioforgePresentationActiveV126 && !this.running) this.draw();
          };
          image.onerror = () => this.emitBioforgeV80({ type: 'bioforge-asset-error', assetId: entry.id || entry.key, src: entry.src });
          image.src = entry.src;
          this.images.set(key, image);
        }
      }
      this.bioforgeAssetEntriesV80 = entries;
      return this.getBioforgeAssetReportV80();
    }

    prepare(rawState = null, options = {}) {
      const { assets, testMode } = options;
      if (this.running) this.stopBioforgeEngineOnlyV80();
      // Preparation draws the operator before a session starts. Reset the
      // presentation from the current profile here as well as in start(); a
      // previous laboratory session must not lend its outfit to this preview.
      this.configurePlayerAppearanceV126?.(options);
      this.bioforgeCostumeIdV119 = sanitizeCostumeSelectionV119(options.costumeId || options.costume?.id);
      if (assets) this.bioforgeAssetsV80 = assets;
      if (testMode != null) this.bioforgeTestModeV80 = testMode === true;
      this.bioforgeRootV80 = rawState ? sanitizeBioforgeV80(rawState?.bioforge || rawState?.state || rawState) : createBioforgeV80();
      this.initializeBioforgeWorldV80();
      this.weaponEffectsSeedV124 = this.bioforgeSeedV80;
      this.resetSceneWeaponEffectsV124?.();
      this.bioforgePreparedV80 = true;
      this.running = false;
      this.draw();
      this.watchBioforgeAppearanceV126();
      this.emitBioforgeV80({
        type: 'bioforge-runtime-prepared',
        resumeAvailable: Boolean(this.bioforgeRootV80.activeSession),
        recoveryRequired: Boolean(this.bioforgeRootV80.recovery?.purgeRequired)
      });
      return Object.freeze({
        ...this.getBioforgeSnapshotV80(),
        prepared: true,
        resumeAvailable: Boolean(this.bioforgeRootV80.activeSession)
      });
    }

    getBioforgeAssetReportV80() {
      const entries = asList(this.bioforgeAssetEntriesV80);
      const ready = entries.filter((entry) => imageReady(this.images?.get(assetImageKey(entry.key))));
      return Object.freeze({
        declared: entries.length,
        ready: ready.length,
        missing: Object.freeze(entries.filter((entry) => !ready.includes(entry)).map((entry) => entry.key)),
        proceduralFallback: this.bioforgeTestModeV80 && entries.length === 0,
        productionFallback: false
      });
    }

    watchBioforgeAppearanceV126() {
      const generation = this.bioforgePresentationGenerationV126;
      const refresh = () => {
        if (this.bioforgePresentationActiveV126 && !this.running
          && generation === this.bioforgePresentationGenerationV126) this.draw();
      };
      // Configuration is a static canvas. Observe cache-owned completions
      // without replacing the loader's callbacks or starting a render loop.
      for (const asset of this.weaponImageCacheV125?.snapshot().assets || []) {
        const image = this.images?.get(asset.imageKey);
        if (!image || image.complete) continue;
        image.addEventListener?.('load', refresh, { once: true });
        image.addEventListener?.('error', refresh, { once: true });
      }
    }

    start(options = {}) {
      if (this.running) this.purgeBioforgeV80('runtime-restart');
      this.configurePlayerAppearanceV126?.(options);
      this.bioforgeCostumeIdV119 = sanitizeCostumeSelectionV119(options.costumeId || options.costume?.id);
      const resumeEnvelope = options.resumeState || null;
      const embeddedRuntimeV81 = resumeEnvelope?.runtimeV81 || resumeEnvelope?.bioforge?.runtimeV81 || resumeEnvelope?.state?.runtimeV81 || null;
      this.bioforgeSeedV80 = Number.isFinite(Number(options.seed ?? resumeEnvelope?.seed ?? embeddedRuntimeV81?.seed)) ? Number(options.seed ?? resumeEnvelope?.seed ?? embeddedRuntimeV81?.seed) : 80;
      this.random = seeded(this.bioforgeSeedV80);
      this.bioforgePhaseClockV80 = Math.max(0, Number(options.phaseClock ?? resumeEnvelope?.phaseClock ?? embeddedRuntimeV81?.phaseClock) || 0);
      if (options.assets) this.bioforgeAssetsV80 = options.assets;
      if (options.testMode != null) this.bioforgeTestModeV80 = options.testMode === true;
      if (options.autoLoop != null) this.bioforgeAutoLoopV80 = options.autoLoop !== false;

      const rawResume = resumeEnvelope?.bioforge || resumeEnvelope?.state || resumeEnvelope || null;
      const hadRawActiveSession = isRecord(rawResume?.activeSession);
      const existingPreparedState = !rawResume && this.bioforgePreparedV80 && this.bioforgeRootV80?.activeSession
        ? this.bioforgeRootV80
        : null;
      this.bioforgeRootV80 = rawResume
        ? sanitizeBioforgeV80(rawResume)
        : existingPreparedState
          ? sanitizeBioforgeV80(existingPreparedState)
          : createBioforgeV80();
      this.initializeBioforgeWorldV80();
      this.bioforgePreparedV80 = true;

      if (hadRawActiveSession && !this.bioforgeRootV80.activeSession) {
        this.bioforgeRootV80.recovery = { purgeRequired: true, reason: 'invalid-resume-state' };
        const result = this.purgeBioforgeV80('invalid-resume-state');
        this.bioforgeLastErrorV80 = 'invalid-resume-state';
        this.emitBioforgeV80({ type: 'bioforge-invalid-resume-purged', reason: 'invalid-resume-state' });
        return { ...this.getBioforgeSnapshotV80(), started: false, purge: result };
      }

      const configuration = resolveBioforgeConfigurationV80(options);
      let session = this.bioforgeRootV80.activeSession;
      if (!session || session.phase === 'return') {
        if (!configuration.ok) throw new TypeError(`BIOFORGE V80: ${configuration.reason}`);
        const started = this.applyBioforgeOperationV80(startBioforgeSessionV80(
          this.bioforgeRootV80,
          { composition: configuration.selection.composition, maxConcurrent: configuration.selection.maxConcurrent },
          { now: this.bioforgeNowV80() }
        ));
        if (!started?.applied) {
          if (started?.reason === 'persistence-failed') return { ...this.getBioforgeSnapshotV80(), started: false, reason: started.reason };
          throw new Error(`BIOFORGE V80: ${started?.reason || 'session-start-failed'}`);
        }
        this.bioforgeSourceV80 = configuration.source;
        session = this.bioforgeRootV80.activeSession;
      } else {
        this.bioforgeSourceV80 = 'resume';
        if (configuration.ok && (JSON.stringify(configuration.selection.composition) !== JSON.stringify(session.composition)
          || configuration.selection.maxConcurrent !== session.maxConcurrent)) {
          throw new TypeError('BIOFORGE V80: resume-configuration-mismatch');
        }
      }

      if (!session || !PHASE_SET.has(session.phase)) {
        const result = this.purgeBioforgeV80('invalid-session-phase');
        return { ...this.getBioforgeSnapshotV80(), started: false, purge: result };
      }
      const runtimeV81 = this.bioforgeRootV80.runtimeV81 || embeddedRuntimeV81;
      this.bioforgePhaseClockV80 = Math.max(0, Number(options.phaseClock ?? runtimeV81?.phaseClock ?? this.bioforgePhaseClockV80) || 0);
      if (runtimeV81?.physicalInvalidV87) {
        const purge = this.purgeBioforgeV80('corrupt-physical-resume');
        return { ...this.getBioforgeSnapshotV80(), started: false, purge };
      }
      this.bioforgeTransferStageV80 = clamp(Number(resumeEnvelope?.transferStage ?? runtimeV81?.transferStage) || 0, 0, 3);
      if (session.phase !== 'configuration') {
        Object.assign(this.player, this.bioforgeLevelV80.arenaPlayerSpawn, { vx: 0, vy: 0, grounded: true });
      }
      const restoredPlayer = resumeEnvelope?.player || runtimeV81?.player;
      if (isRecord(restoredPlayer)) {
        this.player.x = clamp(restoredPlayer.x, 0, this.bioforgeLevelV80.world.width - this.player.w);
        this.player.y = clamp(restoredPlayer.y, this.bioforgeLevelV80.world.ceilingY, this.bioforgeLevelV80.world.floorY - this.player.h);
        this.player.facing = normalizePlayerFacingV81(restoredPlayer.facing);
        if (Object.hasOwn(restoredPlayer, 'appearanceV126')) {
          this.player.appearanceV126 = normalizePlayerAppearanceV126(restoredPlayer.appearanceV126);
        }
      }
      if (!this.rebuildBioforgeSpecimensV80(runtimeV81?.physicalV87)) {
        const purge = this.purgeBioforgeV80('invalid-specimen-resume');
        return { ...this.getBioforgeSnapshotV80(), started: false, purge };
      }
      if(runtimeV81?.enemyTacticsV132 && !restoreBioforgeTacticsV132(this,runtimeV81.enemyTacticsV132,runtimeV81.physicalV87)) {
        const purge=this.purgeBioforgeV80('invalid-tactics-resume');
        return {...this.getBioforgeSnapshotV80(),started:false,purge};
      }
      if (runtimeV81?.physicalV87 && !restoreBioforgePlayerPhysicalV87(this.player, runtimeV81.physicalV87.player)) {
        const purge = this.purgeBioforgeV80('invalid-player-resume');
        return { ...this.getBioforgeSnapshotV80(), started: false, purge };
      }
      this.syncBioforgePhaseV80();
      if (session.phase === 'purging') {
        const result = this.purgeBioforgeV80(session.purge?.reason || 'resume-purge');
        return { ...this.getBioforgeSnapshotV80(), started: false, purge: result };
      }
      if (session.phase === 'return') return { ...this.getBioforgeSnapshotV80(), started: false };

      // The resume envelope already represents a successful external commit.
      this.bioforgeDurableStateV87 = clone(this.bioforgeRootV80);
      // Input intentions are not physics: a saved pre-jump buffer must not
      // manufacture a new jump when returning from the terminal.
      this.player.jumpBuffer = 0;

      this.running = true;
      this.paused = false;
      this.preparePlayerWeaponAssetsV125?.();
      if (!this.player.alive && ['printing', 'combat', 'sealing'].includes(session.phase)) this.finishBioforgeV80('failed', 'operator-down');
      this.last = globalThis.performance?.now?.() || 0;
      const generation = this.loopGeneration = (this.loopGeneration || 0) + 1;
      if (this.bioforgeAutoLoopV80 && typeof globalThis.requestAnimationFrame === 'function') {
        globalThis.requestAnimationFrame((time) => this.loop(time, generation));
      }
      this.emitBioforgeV80({
        type: 'bioforge-runtime-ready',
        sessionId: session.id,
        profileId: session.profileId,
        quantity: session.quantity,
        phase: session.phase,
        source: this.bioforgeSourceV80
      });
      return { ...this.getBioforgeSnapshotV80(), started: true };
    }

    syncBioforgePhaseV80() {
      const phase = this.bioforgeRootV80.activeSession?.phase || (this.bioforgeRootV80.recovery?.purgeRequired ? 'purging' : 'configuration');
      syncBioforgeDoorsV80(this.bioforgeLevelV80, phase);
      for (const door of this.doors || []) {
        const source = this.bioforgeLevelV80.doors.find(({ id }) => id === door.id);
        if (source) {
          const wasOpen = Boolean(door.open);
          Object.assign(door, { open: source.open, locked: source.locked, reason: source.reason });
          if (!Number.isFinite(Number(door.progress))) door.progress = source.open ? 1 : 0;
          if (wasOpen !== source.open) door.visualDirection = source.open ? 'opening' : 'closing';
        }
      }
      if (phase === 'configuration') this.syncBioforgeTransferDoorsV80();
      if (this.mission) this.mission.phase = phase;
      return phase;
    }

    syncBioforgeTransferDoorsV80() {
      const openDoorId = this.bioforgeTransferStageV80 === 1
        ? 'control-seal'
        : this.bioforgeTransferStageV80 === 2
          ? 'inner-interlock'
          : this.bioforgeTransferStageV80 === 3
            ? 'arena-containment'
            : null;
      for (const door of this.doors || []) {
        const open = door.id === openDoorId;
        const wasOpen = Boolean(door.open);
        door.open = open;
        door.locked = !open;
        door.reason = door.open ? null : 'safety-interlock';
        if (!Number.isFinite(Number(door.progress))) door.progress = open ? 1 : 0;
        if (wasOpen !== open) door.visualDirection = open ? 'opening' : 'closing';
      }
      return openDoorId;
    }

    updateBioforgeDoorVisualsV80(delta, settle = false) {
      const speed = settle ? 1 : Math.min(1, clamp(delta, 0, MAX_DELTA) * 6.5);
      for (const door of this.doors || []) {
        const target = door.open ? 1 : 0;
        const previous = clamp(door.progress, 0, 1);
        if (previous === target) {
          door.visualDirection = null;
          continue;
        }
        door.visualDirection = target > previous ? 'opening' : 'closing';
        door.progress = previous + (target - previous) * speed;
        if (Math.abs(target - door.progress) < 0.015 || settle) {
          door.progress = target;
          door.visualDirection = null;
        }
      }
      return this.doors;
    }

    sealBioforgeArenaV80() {
      if (this.bioforgeRootV80.activeSession?.phase !== 'configuration' || this.bioforgeTransferStageV80 !== 3) return false;
      const arenaSpawn = this.bioforgeLevelV80.arenaPlayerSpawn;
      this.player.x = Math.max(this.player.x, arenaSpawn.x);
      this.player.y = arenaSpawn.y;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.grounded = true;
      this.bioforgeTransferStageV80 = 4;
      this.bioforgePlayerAnimationV81?.reset('bioforge:player:echo9');
      const operation = this.advanceBioforgePhaseV80();
      this.emitBioforgeV80({ type: 'bioforge-physical-transfer-completed', sessionId: this.bioforgeRootV80.activeSession?.id });
      return Boolean(operation?.applied);
    }

    rebuildBioforgeSpecimensV80(physical = null) {
      this.enemies = [];
      const session = this.bioforgeRootV80.activeSession;
      if (!session) return true;
      const records = new Map(asList(physical?.enemies).map((entry) => [entry.id, entry]));
      const queueById = new Map(session.queue.map((entry) => [entry.id, entry]));
      for (const entry of session.queue) {
        if (entry.printedAt == null || ['purged', 'cancelled'].includes(entry.status)) continue;
        const saved = records.get(entry.id);
        if (physical && (!saved || saved.profileId !== entry.profileId || saved.parentId !== null
          || saved.alive !== session.aliveIds.includes(entry.id))) return false;
        if (!physical && !session.aliveIds.includes(entry.id)) continue;
        const enemy = this.spawnBioforgeSpecimenV80(entry.id, entry.index, { restored: true, physical: saved });
        if (!enemy) return false;
      }
      for (const saved of records.values()) {
        const own = queueById.get(saved.id);
        if (own) {
          if (own.printedAt == null || own.profileId !== saved.profileId || own.status === 'cancelled') return false;
          continue;
        }
        const parent = queueById.get(saved.parentId);
        const parentState = records.get(parent?.id);
        if (!parent || parent.profileId !== 'enemy-001-ovomorph' || parent.printedAt == null
          || saved.id !== getOvomorphChildIdV66(parent) || saved.profileId !== 'enemy-002-facehugger'
          || !parentState?.ovomorphCycleV66?.spawned) return false;
        // Dead child tombstones prevent a spent egg from releasing it again.
        const child = this.createBioforgeActorV87({ ...parent, id: saved.id, profileId: saved.profileId });
        if (!child || saved.maxHealth !== child.maxHealth || !restoreBioforgeEnemyPhysicalV87(child, saved)
          || !isInsideBioforgeArenaV80(child, this.bioforgeLevelV80)) return false;
        child.ovomorphParentIdV66 = parent.id;
        this.enemies.push(child);
        if (child.alive) this.bioforgeReferencesV80[child.id] = child;
      }
      if (physical) this.inventory = { salvage: 0, securityKeys: 0, ...clone(physical.inventory) };
      const population = this.getBioforgePopulationV87();
      return population.activeCount <= session.maxConcurrent && population.activeCost <= BIOFORGE_MAX_BUDGET_V80;
    }

    createBioforgeActorV87(entry) {
      const roster = getBioforgeRosterEntryV80(entry?.profileId);
      const source = ENEMIES.find((enemy) => enemy.id === entry?.profileId);
      const supplied = getEnemyUserCasteV87(entry?.profileId, entry?.visualStateV95);
      if (!roster || (!source && !supplied)) return null;
      const actor = supplied ? createUserCasteActorV87(entry, this.bioforgeLevelV80.world.floorY)
        : this.createEnemy(source, entry.index || 0, 0, this.bioforgeLevelV80.world.floorY, { boss: false, keyCarrier: false });
      const admission = getBioforgeAdmissionV132(entry.profileId);
      if (admission) {
        // Use the already-authored atlas collision in world units. The frame
        // scale and feet anchor are unchanged; no royal body is clamped down.
        actor.w = admission.bodyWidth; actor.h = admission.bodyHeight;
        actor.y = this.bioforgeLevelV80.world.floorY - actor.h;
        actor.groundY = this.bioforgeLevelV80.world.floorY;
        actor.spriteHitbox = null;
      }
      if (supplied?.locomotion === 'aquatic') {
        const bounds = this.bioforgeLevelV80.arenaBounds, floor = this.bioforgeLevelV80.world.floorY;
        this.userPoseAquaticHabitatsV95 = [{ id: 'bioforge-contained-water-v95', kind: 'water', active: true,
          x: bounds.x, y: floor - 138, w: bounds.w, h: 138 }];
        actor.habitatIdV95 = 'bioforge-contained-water-v95';
      }
      return Object.assign(actor, {
        id: entry.id, profileId: roster.profileId, bioforgeCostV87: roster.cost,
        bioforgeSessionIdV87: this.bioforgeRootV80.activeSession?.id,
        isBoss: false, isRoyal: false, keyCarrier: false, reward: 0, dropsDisabledV80: true
      });
    }

    spawnBioforgeSpecimenV80(specimenId, index, { restored = false, entry: candidate = null, commit = true, physical = null } = {}) {
      if (this.enemies.some((enemy) => enemy.id === specimenId)) return null;
      const session = this.bioforgeRootV80.activeSession;
      const entry = candidate || session?.queue.find((item) => item.id === specimenId && item.index === index);
      if (!session || !entry || index < 0) return null;
      const provisional = this.createBioforgeActorV87(entry);
      if (!provisional) return null;
      const aerialReference = getEnemyUserCasteV87(provisional.profileId)?.visualRevision === 251 && provisional.locomotionV95 === 'flying';
      let placed = null;
      if (restored && physical) {
        if (physical.maxHealth !== provisional.maxHealth || !restoreBioforgeEnemyPhysicalV87(provisional, physical) || !isInsideBioforgeArenaV80(provisional, this.bioforgeLevelV80)) return null;
        if ((provisional.locomotionV95 === 'aquatic' || aerialReference)
          && !confineUserPoseToHabitatV95(provisional, getUserPoseHabitatV95(this, provisional))) return null;
        if (aerialReference && [...this.walls, ...this.platforms].some(surface => overlap(provisional, surface))) return null;
        placed = provisional;
      } else {
        for (let offset = 0; offset < BIOFORGE_MAX_SPAWNS_V80; offset += 1) {
          const slot = (index + offset) % BIOFORGE_MAX_SPAWNS_V80;
          const test = placeBioforgeSpecimenV80(provisional, slot, this.bioforgeLevelV80, this.player);
          if (!test || test.w !== provisional.w || test.h !== provisional.h) continue;
          const support = this.platforms.find((surface) => surface.y === test.groundY && test.x + test.w / 2 >= surface.x && test.x + test.w / 2 <= surface.x + surface.w);
          if (!support || support.w < test.w) continue;
          test.x = Math.max(support.x, Math.min(support.x + support.w - test.w, test.x));
          if ((test.locomotionV95 === 'aquatic' || aerialReference)
            && !confineUserPoseToHabitatV95(test, getUserPoseHabitatV95(this, test))) continue;
          if (!isInsideBioforgeArenaV80(test, this.bioforgeLevelV80) || this.walls.some((wall) => overlap(test, wall))) continue;
          if (['flying', 'aquatic'].includes(test.locomotionV95) && this.platforms.some(surface => overlap(test, surface))) continue;
          // A legacy save has no physical snapshot. Preserve its valid authored
          // placement without imposing the new-print comfort margin retroactively.
          // Actual body overlap is still refused, including against the operator.
          const clearance = restored ? test : { x: test.x - 16, y: test.y - 4, w: test.w + 32, h: test.h + 8 };
          if (this.enemies.some((enemy) => enemy.alive && overlap(clearance, enemy)) || overlap(clearance, this.player)) continue;
          placed = test;
          break;
        }
      }
      if (!placed) return null;
      placed.restored = restored;
      if (!physical) { placed.attackClock = 0.5 + this.random() * 0.55; placed.spawnX = placed.x; }
      if (commit) this.commitBioforgeActorV87(placed, index, restored);
      return placed;
    }

    commitBioforgeActorV87(actor, index, restored = false) {
      this.enemies.push(actor);
      if (actor.alive) this.bioforgeReferencesV80[actor.id] = actor;
      this.emitBioforgeV80({ type: 'bioforge-specimen-spawned', specimenId: actor.id, profileId: actor.profileId, index, restored, facing: actor.facing });
    }

    getBioforgePopulationV87() {
      const alive = this.enemies.filter((enemy) => enemy.alive);
      return { activeCount: alive.length, activeCost: alive.reduce((sum, enemy) => sum + (getBioforgeRosterEntryV80(enemy.profileId)?.cost || BIOFORGE_MAX_BUDGET_V80), 0), reservedCount: 0, reservedCost: 0 };
    }

    canReleaseOvomorphChildV87(egg, child) {
      const population = this.getBioforgePopulationV87();
      const session = this.bioforgeRootV80.activeSession;
      if (!session || !['printing', 'combat'].includes(session.phase)
        || population.activeCount + 1 > session.maxConcurrent || population.activeCost + 1 > BIOFORGE_MAX_BUDGET_V80
        || !isInsideBioforgeArenaV80(child, this.bioforgeLevelV80)) return false;
      if (!this.platforms.some(surface => Math.abs(surface.y - child.y - child.h) < .01
        && child.x >= surface.x && child.x + child.w <= surface.x + surface.w)) return false;
      Object.assign(child, { profileId: 'enemy-002-facehugger', bioforgeCostV87: 1, bioforgeSessionIdV87: session.id, reward: 0, dropsDisabledV80: true });
      return true;
    }

    advanceBioforgePhaseV80() {
      if (this.bioforgeLastErrorV80 === 'persistence-failed') return this.refuseBioforgeAfterPersistenceFailureV87();
      const session = this.bioforgeRootV80.activeSession;
      const nextQueuedV95 = session?.queue.find(entry => entry.status === 'queued');
      const nextPose = session?.phase === 'printing'
        ? getEnemyDedicatedPoseV96(nextQueuedV95?.profileId) || getEnemyUserCasteV87(nextQueuedV95?.profileId, nextQueuedV95?.visualStateV95) : null;
      const admission = session?.phase === 'printing' && getBioforgeAdmissionV132(nextQueuedV95?.profileId);
      const nextAtlas = admission && resolveSpriteSheet(admission.sheetId);
      if (nextAtlas && !isBioforgeAdmissionImageReadyV132(this.images.get(nextAtlas.imageKey), admission)) {
        void this.ensureEnemyAtlas(nextAtlas);
        const reason = this.images.get(nextAtlas.imageKey)?.naturalWidth > 0 ? 'atlas-invalid-dimensions-v132' : 'user-pose-loading';
        this.bioforgeUserPoseIssueV87 = reason;
        this.bioforgeBlockedV87 = reason;
        return { applied: false, reason, state: this.bioforgeRootV80, session };
      }
      if (nextPose && !isUserCasteImageReadyV87(this.images.get(nextPose.imageKey), nextPose)) {
        void this.ensureEnemyAtlas(nextPose);
        const reason = this.getUserPoseIssueV87(nextPose);
        this.bioforgeUserPoseIssueV87 = reason;
        if (this.bioforgeBlockedV87 !== reason) this.emitBioforgeV80({ type: 'bioforge-printer-waiting', reason });
        this.bioforgeBlockedV87 = reason;
        return { applied: false, reason, state: this.bioforgeRootV80, session };
      }
      this.bioforgeRootV80.runtimeV81 = this.captureBioforgeRuntimeStateV81();
      const operation = advanceBioforgeSessionV80(this.bioforgeRootV80, { now: this.bioforgeNowV80(), population: this.getBioforgePopulationV87() });
      if (!operation.applied && /capacity/.test(operation.reason || '')) {
        if (this.bioforgeBlockedV87 !== operation.reason) this.emitBioforgeV80({ type: 'bioforge-printer-waiting', reason: operation.reason });
        this.bioforgeBlockedV87 = operation.reason;
      }
      if (operation?.event?.type === 'bioforge-specimen-printed') {
        const entry = operation.session.queue.find((item) => item.id === operation.event.specimenId);
        const actor = this.spawnBioforgeSpecimenV80(entry.id, entry.index, { entry, commit: false });
        if (!actor) {
          if (this.bioforgeBlockedV87 !== entry.id) this.emitBioforgeV80({ type: 'bioforge-printer-blocked', specimenId: entry.id, reason: 'no-safe-spawn-position' });
          this.bioforgeBlockedV87 = entry.id;
          return { applied: false, reason: 'no-safe-spawn-position', state: this.bioforgeRootV80, session: this.bioforgeRootV80.activeSession };
        }
        this.bioforgeRootV80 = operation.state;
        this.commitBioforgeActorV87(actor, entry.index);
      }
      if (operation.applied) { this.bioforgePhaseClockV80 = 0; this.bioforgeBlockedV87 = null; }
      const applied = this.applyBioforgeOperationV80(operation);
      this.syncBioforgePhaseV80();
      return applied;
    }

    reinforceBioforgeV87(configuration, { requestId } = {}) {
      if (this.bioforgeLastErrorV80 === 'persistence-failed') return this.refuseBioforgeAfterPersistenceFailureV87();
      this.bioforgeRootV80.runtimeV81 = this.captureBioforgeRuntimeStateV81();
      const operation = this.applyBioforgeOperationV80(appendBioforgeReinforcementsV87(this.bioforgeRootV80, configuration, { requestId, now: this.bioforgeNowV80() }));
      this.syncBioforgePhaseV80();
      return operation;
    }

    cancelBioforgeQueueV87({ lineId } = {}) {
      if (this.bioforgeLastErrorV80 === 'persistence-failed') return this.refuseBioforgeAfterPersistenceFailureV87();
      this.bioforgeRootV80.runtimeV81 = this.captureBioforgeRuntimeStateV81();
      const operation = this.applyBioforgeOperationV80(cancelBioforgePendingV87(this.bioforgeRootV80, { lineId, now: this.bioforgeNowV80() }));
      this.syncBioforgePhaseV80();
      return operation;
    }

    refuseBioforgeAfterPersistenceFailureV87() {
      return { applied: false, reason: 'persistence-failed', state: this.bioforgeRootV80, session: this.bioforgeRootV80.activeSession };
    }

    update(delta) {
      if (this.isBioforgeFormFocusedV87()) this.clearGameplayInput?.();
      this.gamepadInputV77?.poll();
      if (!this.running || this.paused || this.enemyAtlasLoadingPausedV65) return;
      const dt = clamp(delta, 0, MAX_DELTA);
      if (!dt) return;
      this.bioforgeUpdatingV87 = true;
      try {
      this.animationTime += dt;
      this.enemyTacticsV130.time += dt;
      for(const noise of this.enemyTacticsV130.noises)noise.remaining=Math.max(0,noise.remaining-dt);
      this.enemyTacticsV130.noises=this.enemyTacticsV130.noises.filter(noise=>noise.remaining>0);
      this.mission.elapsed += dt;
      this.bioforgePhaseClockV80 += dt;
      this.queueJump = Math.max(0, Number(this.queueJump || 0) - dt);
      this.updateBioforgeDoorVisualsV80(dt);
      this.updateBioforgePlayerV80(dt);
      const phase = this.bioforgeRootV80.activeSession?.phase;
      if (phase === 'sealing' && this.bioforgePhaseClockV80 >= BIOFORGE_SEAL_SECONDS_V80) this.advanceBioforgePhaseV80();
      else if (phase === 'printing' && this.bioforgePhaseClockV80 >= BIOFORGE_PRINT_INTERVAL_SECONDS_V80) this.advanceBioforgePhaseV80();
      else if (phase === 'result' && this.bioforgePhaseClockV80 >= BIOFORGE_RESULT_SECONDS_V80) this.purgeBioforgeV80('session-complete');
      if (['printing', 'combat'].includes(this.bioforgeRootV80.activeSession?.phase)) this.updateBioforgeCombatV80(dt);
      this.updateBioforgeCameraV80(dt);
      this.advanceSceneWeaponEffectsV124?.(dt);
      this.bioforgeSnapshotClockV87 += dt;
      if (this.bioforgeSnapshotClockV87 >= .5) {
        this.bioforgeSnapshotClockV87 = 0;
        this.bioforgePendingPersistV87 ||= { type: 'bioforge-physical-checkpoint' };
      }
      } finally {
        this.bioforgeUpdatingV87 = false;
        if (this.bioforgePendingPersistV87) {
          const event = this.bioforgePendingPersistV87;
          this.bioforgePendingPersistV87 = null;
          this.persistBioforgeV80(event);
        }
      }
    }

    isBioforgeFormFocusedV87() {
      return Boolean(globalThis.document?.activeElement?.closest?.('input, textarea, select, [contenteditable="true"], [role="textbox"], [role="slider"]'));
    }

    canRouteGameplayKey(event) {
      const allowed = super.canRouteGameplayKey(event);
      if (!allowed) this.clearGameplayInput?.();
      return allowed;
    }

    setHeldGameplayKeyV77(code, active, source = 'keyboard') {
      if (active && this.isBioforgeFormFocusedV87()) { this.clearGameplayInput?.(); return false; }
      return super.setHeldGameplayKeyV77(code, active, source);
    }

    updateBioforgePlayerV80(delta) {
      const actor = this.player;
      if (!actor?.alive) return;
      const input = readPlayerControlsV124(this, actor, { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', jump: 'Space', fire: 'KeyF' });
      const locked = input.aimLocked;
      if (locked) actor.vx = 0;
      const jump = this.queueJump > 0 || actor.jumpBuffer > 0;
      if (this.isFieldActionBusyV124?.(actor) && (input.direction || jump)) this.cancelFieldActionV124(actor, 'movement');
      actor.jumpBuffer = Math.max(0, Number(actor.jumpBuffer || 0) - delta);
      actor.crouching = input.crouch && actor.grounded;
      const targetVx = input.direction * PLAYER_SPEED * input.magnitude * (actor.crouching ? 0.43 : input.explicitAim ? 0.63 : 1);
      const motion = integratePlayerVelocityV124(actor.vx, targetVx, actor.grounded ? 16 : 8, delta);
      actor.vx = motion.velocity;
      if (actor.vx && !actor.aimingV124) actor.facing = Math.sign(actor.vx);
      if (jump && actor.grounded) {
        actor.vy = -PLAYER_JUMP_SPEED;
        actor.grounded = false;
        this.queueJump = 0;
        actor.jumpBuffer = 0;
      }
      const previous = { x: actor.x, y: actor.y, bottom: actor.y + actor.h };
      actor.x += motion.distance;
      this.resolveBioforgeHorizontalV80(actor, previous.x);
      actor.y += actor.vy * delta + GRAVITY * delta * delta / 2;
      actor.vy += GRAVITY * delta;
      actor.grounded = false;
      this.resolveBioforgeVerticalV80(actor, previous.bottom);
      const bounds = this.bioforgeLevelV80.arenaBounds;
      if (ACTIVE_PHASES.has(this.bioforgeRootV80.activeSession?.phase)) {
        actor.x = clamp(actor.x, bounds.x, bounds.x + bounds.w - actor.w);
      } else {
        actor.x = clamp(actor.x, 0, this.bioforgeLevelV80.world.width - actor.w);
      }
      actor.y = clamp(actor.y, this.bioforgeLevelV80.world.ceilingY, this.bioforgeLevelV80.world.floorY - actor.h);
      actor.fireClock = Math.max(0, Number(actor.fireClock || 0) - delta);
      actor.actionClock = Math.max(0, Number(actor.actionClock || 0) - delta);
      actor.v52FireClock = Math.max(0, Number(actor.v52FireClock || 0) - delta);
      actor.v52HurtClock = Math.max(0, Number(actor.v52HurtClock || 0) - delta);
      if (actor.tacticalReload) this.advancePlayerReloadV77(actor, delta);
      this.resolvePlayerCombatAimV83?.(actor);
      this.refreshPlayerCoverV124?.(actor, { fire: input.fire });
      actor.movementV124 = playerMovementPresentationV124(actor, input);
      const healthBefore = actor.health;
      this.advanceFieldActionV124?.(actor, delta);
      if (actor.health !== healthBefore) this.persistBioforgeV80({ type: 'bioforge-medkit-committed' });
      if (this.keys?.has?.('KeyF')) this.fire(actor);
      if (this.bioforgeRootV80.activeSession?.phase === 'configuration'
        && this.bioforgeTransferStageV80 === 3
        && actor.x >= bounds.x + 8) this.sealBioforgeArenaV80();
    }

    resolveBioforgeHorizontalV80(actor, previousX) {
      for (const door of this.doors || []) {
        if (door.open || !overlap(actor, door)) continue;
        if (actor.x > previousX) actor.x = door.x - actor.w;
        else if (actor.x < previousX) actor.x = door.x + door.w;
        actor.vx = 0;
      }
    }

    closedDoorColliders() {
      // Mission doors derive their collision from a different bitmap scale.
      // BIOFORGE owns authored 40px bulkheads; never inflate them to 554px.
      return (this.doors || []).filter(door => !door.open).map(({ id, x, y, w, h }) => ({ id, x, y, w, h }));
    }

    getDoorRenderState(door,options={}) {
      const visual=super.getDoorRenderState?.(door,options)||{};
      // Awareness and physical combat share the lab's authored 40px bulkhead.
      // The mission atlas scale must not turn it into an invisible 554px wall.
      return {...visual,x:door.x,y:door.y,w:door.w,h:door.h};
    }

    resolveBioforgeVerticalV80(actor, previousBottom) {
      for (const platform of this.platforms || []) {
        const horizontal = actor.x + actor.w > platform.x + 3 && actor.x < platform.x + platform.w - 3;
        if (horizontal && actor.vy >= 0 && previousBottom <= platform.y + 10 && actor.y + actor.h >= platform.y) {
          actor.y = platform.y - actor.h;
          actor.vy = 0;
          actor.grounded = true;
          return platform;
        }
      }
      return null;
    }

    fire(actor = this.player) {
      if (!this.running || this.paused || this.enemyAtlasLoadingPausedV65 || this.isBioforgeFormFocusedV87()
        || !['printing', 'combat'].includes(this.bioforgeRootV80.activeSession?.phase)
        || actor !== this.player || !actor?.alive || actor.reloading || Number(actor.reloadClock || 0) > 0
        || this.isFieldActionBusyV124?.(actor) || this.isPlaceableBusyV86?.(actor)
        || Number(actor.fireClock || 0) > 0 || Number(actor.ammo || 0) <= 0) return false;
      actor.fireClock = 0.13;
      actor.v52FireClock = 0.22;
      actor.actionClock = 0.22;
      actor.ammo -= 1;
      actor.shots = Number(actor.shots || 0) + 1;
      const aim = this.resolvePlayerCombatAimV83?.(actor) || resolveCombatAimV83({ ...readKeyboardCombatAimV83(this.keys), facing: actor.facing });
      actor.facing = aim.facing;
      this.beginPlayerWeaponShotV125?.(actor);
      const muzzle = this.resolvePlayerMuzzleV124?.(actor, aim) || resolveCombatMuzzleV83(actor, aim);
      const shot = buildCombatShotVectorsV83(aim)[0];
      this.bullets.push({
        id: `bioforge-shot-${actor.shots}`,
        ...muzzle,
        w: 18,
        h: 5,
        vx: shot.vx,
        vy: shot.vy,
        angleRadians: shot.angleRadians,
        aimExplicitV83: aim.active,
        damage: 28,
        owner: actor,
        life: 1.4,
        hit: false,
        bioforgeProjectileV80: true
      });
      this.emitCommittedWeaponShotV124?.(actor, this.bullets[this.bullets.length - 1], this.weaponDescriptorV124?.(actor));
      this.emitEnemyNoiseV130?.(actor,780,'gunshot');
      this.audio?.shot?.();
      this.emitBioforgeV80({ type: 'bioforge-shot', sessionId: this.bioforgeRootV80.activeSession?.id });
      this.persistBioforgeV80({ type: 'bioforge-shot-committed' });
      return this.bioforgeLastErrorV80 !== 'persistence-failed';
    }

    reload(actor = this.player) {
      if (actor !== this.player || this.isBioforgeFormFocusedV87()) return false;
      const applied = super.reload(actor);
      if (applied) this.persistBioforgeV80({ type: 'bioforge-reload-committed' });
      return applied && this.bioforgeLastErrorV80 !== 'persistence-failed';
    }

    useMedkit(actor = this.player) {
      if (actor !== this.player || this.isBioforgeFormFocusedV87()) return false;
      const applied = super.useMedkit(actor);
      if (applied) this.persistBioforgeV80({ type: 'bioforge-medkit-committed' });
      return applied && this.bioforgeLastErrorV80 !== 'persistence-failed';
    }

    activateTracker() { return false; }

    applyEnemyDamage(enemy, amount, source = {}) {
      return this.withBioforgeMutationV87(() => {
        const damage = super.applyEnemyDamage(enemy, amount, source);
        if (damage > 0) this.persistBioforgeV80({ type: 'bioforge-enemy-damaged', specimenId: enemy.id });
        return damage;
      });
    }

    damagePlayer(actor, amount, options = {}) {
      if (actor !== this.player) return 0;
      return this.withBioforgeMutationV87(() => {
        const damage = super.damagePlayer(actor, amount, options);
        if (damage > 0) this.persistBioforgeV80({ type: 'bioforge-player-damaged' });
        return damage;
      });
    }

    defeatEnemy(enemy, owner = this.player) {
      return this.killBioforgeSpecimenV80(enemy?.id, 'combat', owner);
    }

    downPlayer(actor, source) {
      if (actor !== this.player || !actor.alive) return false;
      cancelTacticalReloadV77(actor, 'incapacitated');
      Object.assign(actor, { health: 0, alive: false, downed: true, bleedOut: 0, vx: 0, vy: 0 });
      this.clearGameplayInput?.();
      this.emitBioforgeV80({ type: 'bioforge-operator-down', source });
      this.finishBioforgeV80('failed', 'operator-down');
      return true;
    }

    updateBioforgeCombatV80(delta) {
      const bounds = this.bioforgeLevelV80.arenaBounds;
      for (const bullet of this.bullets) {
        const duration = Math.min(Math.max(0, delta), Math.max(0, bullet.life));
        const step = { x: bullet.vx * duration, y: (bullet.vy || 0) * duration };
        const boundaries = [
          { x: bounds.x - 32, y: bounds.y - 32, w: 32, h: bounds.h + 64 },
          { x: bounds.x + bounds.w, y: bounds.y - 32, w: 32, h: bounds.h + 64 },
          { x: bounds.x, y: bounds.y - 32, w: bounds.w, h: 32 },
          { x: bounds.x, y: bounds.y + bounds.h, w: bounds.w, h: 32 }
        ];
        const impact = collectProjectileCollisionsV83(bullet, step, { walls: boundaries, platforms: this.platforms, enemies: this.enemies })[0];
        bullet.x = impact?.x ?? bullet.x + step.x;
        bullet.y = impact?.y ?? bullet.y + step.y;
        bullet.life -= Math.max(0, delta);
        if (impact) {
          bullet.hit = true;
          if (impact.kind === 'enemy') {
            this.applyEnemyDamage(impact.target, bullet.damage, { ...bullet, kind: bullet.kind || 'bullet', x: impact.x, y: impact.y });
          }
        }
      }
      // Iterate the frame's population: a newly released child starts its own
      // AI on the next tick, never receives an extra creation-frame attack.
      for (const enemy of [...this.enemies]) {
        if (!enemy.alive) continue;
        const previousX = enemy.x;
        const support = !['flying', 'aquatic'].includes(enemy.locomotionV95) && this.platforms.find(surface => Math.abs(surface.y - enemy.groundY) < .01
          && enemy.x + enemy.w / 2 >= surface.x && enemy.x + enemy.w / 2 <= surface.x + surface.w);
        enemy.v52HurtClock = Math.max(0, Number(enemy.v52HurtClock || 0) - delta);
        const profile = getEnemyUserCasteV87(enemy.profileId);
        if (profile) {
          const wasWinding = enemy.attackWindupClock > 0;
          updateUserCasteActorV87(this, enemy, delta);
          if (profile.visualRevision === 251 && this.audio && this.player.alive) {
            this.referenceSoundsV253 ??= createXenoLabSoundsV253(this.audio);
            this.referenceSoundsV253.observe(enemy,wasWinding,this.animationTime);
          }
        } else super.updateEnemy(enemy, delta);
        // This laboratory has no inter-floor navigation contract yet. Preserve
        // the authored support instead of allowing a walker to float over a gap.
        if (support && !isOvomorphCycleV66(enemy)) {
          const containedX = clamp(enemy.x, support.x, support.x + support.w - enemy.w);
          if (containedX !== enemy.x) { enemy.x = containedX; enemy.vx = delta > 0 ? (containedX - previousX) / delta : 0; }
        }
        confineBioforgeSpecimenV80(enemy, this.bioforgeLevelV80);
        if (!this.player.alive) break;
      }
      if (this.player.alive) super.updateHostileProjectiles(delta);
      this.hostileProjectiles = this.hostileProjectiles.filter((entry) => isInsideBioforgeArenaV80(entry, this.bioforgeLevelV80));
      for (const particle of this.particles) { particle.life -= delta; particle.x += Number(particle.vx || 0) * delta; particle.y += Number(particle.vy || 0) * delta; }
      this.particles = this.particles.filter((particle) => particle.life > 0).slice(-256);
      this.bullets = this.bullets.filter((bullet) => !bullet.hit && bullet.life > 0
        && bullet.x >= bounds.x && bullet.x + bullet.w <= bounds.x + bounds.w
        && bullet.y >= bounds.y && bullet.y + bullet.h <= bounds.y + bounds.h);
      if (this.bioforgeRootV80.activeSession?.phase === 'combat' && this.enemies.every((enemy) => !enemy.alive)) {
        this.finishBioforgeV80('cleared', 'batch-cleared');
      }
    }

    killBioforgeSpecimenV80(specimenId, reason = 'qa', owner = this.player) {
      const enemy = this.enemies.find((candidate) => candidate.id === specimenId && candidate.alive);
      if (!enemy) return false;
      const child = Boolean(enemy.ovomorphParentIdV66);
      const operation = child ? null : recordBioforgeKillV80(this.bioforgeRootV80, specimenId, { now: this.bioforgeNowV80() });
      if (!child && !operation?.applied) return false;
      enemy.health = 0;
      enemy.alive = false;
      enemy.vx = 0;
      enemy.vy = 0;
      enemy.attacking = false;
      enemy.pendingMelee = false;
      enemy.pendingMeleeTargetId = null;
      enemy.facehuggerAttackV65 = null;
      enemy.batchAttackV66 = null;
      enemy.deathClock = 2.8;
      if (getEnemyUserCasteV87(enemy.profileId)?.visualRevision === 251) {
        this.referenceFallsV253 ??= new WeakMap();
        this.referenceFallsV253.set(enemy,this.animationTime);
      }
      if (isOvomorphCycleV66(enemy)) {
        enemy.ovomorphCycleV66 = { ...(enemy.ovomorphCycleV66 || { spawned: false, childId: getOvomorphChildIdV66(enemy) }), phase: 'destroyed', elapsed: 0, releaseBlocked: false };
      }
      if (owner === this.player) owner.kills = Number(owner.kills || 0) + 1;
      delete this.bioforgeReferencesV80[specimenId];
      if (operation) this.applyBioforgeOperationV80(operation, { persist: false });
      this.emitBioforgeV80({ type: 'bioforge-specimen-neutralized', specimenId, reason });
      this.persistBioforgeV80({ type: 'bioforge-specimen-neutralized', specimenId, descendant: child });
      return this.bioforgeLastErrorV80 !== 'persistence-failed';
    }

    finishBioforgeV80(outcome, reason = null, score = null) {
      const session = this.bioforgeRootV80.activeSession;
      const computedScore = score == null ? session?.killedIds?.length * 100 : score;
      const operation = finishBioforgeSessionV80(
        this.bioforgeRootV80,
        { outcome, reason, score: computedScore },
        { now: this.bioforgeNowV80(), population: this.getBioforgePopulationV87() }
      );
      if (operation?.applied) {
        this.bioforgePhaseClockV80 = 0;
      }
      const applied = this.applyBioforgeOperationV80(operation);
      this.syncBioforgePhaseV80();
      return applied;
    }

    clearBioforgeRuntimeReferencesV80() {
      this.bioforgeUserPoseIssueV87 = null;
      this.bioforgeBlockedV87 = null;
      this.enemyAtlasLoadingPausedV65 = false;
      this.enemies = [];
      this.bullets = [];
      this.hostileProjectiles = [];
      this.particles = [];
      this.drops = [];
      this.hazards = [];
      this.bioforgeReferencesV80 = {};
      this.bioforgeTimersV80?.clear?.();
      if (Array.isArray(this.timers)) this.timers.length = 0;
      else this.timers?.clear?.();
      this.pendingTimers = [];
      this.pendingReferences = [];
      this.weaponPickup = null;
      this.toolPickup = null;
      this.vehicle = null;
      this.objective = null;
      this.powerNode = null;
      this.archiveTerminal = null;
      this.ventShortcut = null;
      this.coop = null;
      this.squad = [];
      this.activeSquad = [];
      this.keys?.clear?.();
      return purgeReport();
    }

    stopBioforgeEngineOnlyV80() {
      this.referenceSoundsV253?.stop();
      this.referenceSoundsV253 = null;
      this.bioforgePresentationActiveV126 = false;
      this.running = false;
      this.paused = false;
      if (typeof super.stop === 'function') super.stop();
      else this.loopGeneration = (this.loopGeneration || 0) + 1;
      return true;
    }

    releasePlayerWeaponPresentationV125() {
      if (!this.bioforgeFinalPresentationV126) super.releasePlayerWeaponPresentationV125?.();
    }

    purgeBioforgeV80(reason = 'manual-purge') {
      const began = beginBioforgePurgeV80(
        this.bioforgeRootV80,
        reason,
        { now: this.bioforgeNowV80() }
      );
      this.bioforgeRootV80 = began.state;
      const wasPresented = this.bioforgePresentationActiveV126 === true;
      this.bioforgeFinalPresentationV126 = true;
      try {
        const report = this.clearBioforgeRuntimeReferencesV80();
        // Stop gameplay before the checkpoint: cancel actions, release inputs
        // and remove transient effects. Only the existing art survives until
        // the last cleared frame; its cache is released in finally below.
        this.stopBioforgeEngineOnlyV80();
        this.bioforgePresentationActiveV126 = wasPresented;
        const completed = completeBioforgePurgeV80(
          this.bioforgeRootV80,
          report,
          { now: this.bioforgeNowV80() }
        );
        this.bioforgeRootV80 = completed.state;
        this.syncBioforgePhaseV80();
        this.bioforgeLastPurgeV80 = Object.freeze({ reason, report: Object.freeze(report), began: Boolean(began?.applied), completed: Boolean(completed?.applied) });
        this.updateBioforgeDoorVisualsV80(1, true);
        if (began?.event) this.emitBioforgeV80(began.event);
        if (completed?.event) this.emitBioforgeV80(completed.event);
        this.emitBioforgeV80({ type: 'bioforge-runtime-purged', reason, ...report, completed: Boolean(completed?.applied) });
        if (completed?.applied) this.emitBioforgeV80({ type: 'bioforge-return-ready', sessionId: this.bioforgeRootV80.activeSession?.id || null });
        this.persistBioforgeV80(completed?.event || began?.event || { type: 'bioforge-runtime-purged', reason });
        if (completed?.applied) this.draw();
        return this.bioforgeLastPurgeV80;
      } finally {
        this.bioforgeFinalPresentationV126 = false;
        this.bioforgePresentationActiveV126 = false;
        this.releasePlayerWeaponPresentationV125();
      }
    }

    stop(options = {}) {
      const normalized = typeof options === 'boolean' ? { purge: options } : isRecord(options) ? options : {};
      const phase = this.bioforgeRootV80.activeSession?.phase;
      if (normalized.purge !== false && phase && phase !== 'return') return this.purgeBioforgeV80(normalized.reason || 'runtime-stop');
      if (normalized.purge === false && phase && phase !== 'return' && this.bioforgeLastErrorV80 !== 'persistence-failed') this.persistBioforgeV80({ type: 'bioforge-suspended' });
      this.stopBioforgeEngineOnlyV80();
      return true;
    }

    togglePause() {
      if (this.bioforgeLastErrorV80 === 'persistence-failed') return false;
      const result = super.togglePause();
      if (this.paused) this.referenceSoundsV253?.pause();
      if (this.bioforgeRootV80?.activeSession) this.persistBioforgeV80({ type: 'bioforge-pause-changed', paused: this.paused });
      return result;
    }

    interact(actor = this.player) {
      if (actor !== this.player || !actor?.alive || !this.running || this.paused || this.isBioforgeFormFocusedV87()) return false;
      if (this.bioforgeRootV80.activeSession?.phase === 'configuration') {
        const actorCenter = center(actor);
        const controlDoor = this.doors.find(({ id }) => id === 'control-seal');
        const innerDoor = this.doors.find(({ id }) => id === 'inner-interlock');
        const printer = this.bioforgeLevelV80.stations.find(({ type }) => type === 'printer');
        const near = (target) => target && Math.hypot(actorCenter.x - center(target).x, actorCenter.y - center(target).y) <= BIOFORGE_INTERACTION_RADIUS_V80;
        const nearDoor = (target) => target && Math.abs(actorCenter.x - center(target).x) <= BIOFORGE_INTERACTION_RADIUS_V80;
        if (this.bioforgeTransferStageV80 === 0 && nearDoor(controlDoor)) this.bioforgeTransferStageV80 = 1;
        else if (this.bioforgeTransferStageV80 === 1 && actorCenter.x > controlDoor.x && nearDoor(innerDoor)) this.bioforgeTransferStageV80 = 2;
        else if (this.bioforgeTransferStageV80 === 2 && actorCenter.x > innerDoor.x && near(printer)) this.bioforgeTransferStageV80 = 3;
        else return false;
        const openDoorId = this.syncBioforgeTransferDoorsV80();
        this.emitBioforgeV80({
          type: 'bioforge-airlock-step',
          sessionId: this.bioforgeRootV80.activeSession?.id,
          stage: this.bioforgeTransferStageV80,
          openDoorId
        });
        this.persistBioforgeV80({ type: 'bioforge-airlock-step', stage: this.bioforgeTransferStageV80, openDoorId });
        return true;
      }
      if (this.bioforgeRootV80.activeSession?.phase === 'combat') {
        this.emitBioforgeV80({ type: 'bioforge-exit-locked', reason: 'combat-active' });
        return false;
      }
      return false;
    }

    toggleVehicle() { return false; }

    updateBioforgeCameraV80(delta) {
      if (!this.camera || !this.player) return;
      const maximum = this.bioforgeLevelV80.world.width - BIOFORGE_VIEWPORT_V80.width;
      const target = clamp(this.player.x - 430, 0, maximum);
      this.camera.x += (target - this.camera.x) * Math.min(1, delta * 5.2);
      this.camera.y = 0;
    }

    getBioforgeIsolationReportV80() {
      const escapedEnemies = this.enemies.filter((enemy) => enemy.alive && !isInsideBioforgeArenaV80(enemy, this.bioforgeLevelV80));
      const arena = this.bioforgeLevelV80.arenaBounds;
      const escapedProjectiles = [...this.bullets, ...this.hostileProjectiles].filter((entry) =>
        ![entry.x, entry.y, entry.w, entry.h].every(Number.isFinite)
        || entry.x < arena.x || entry.x + entry.w > arena.x + arena.w
        || entry.y < arena.y || entry.y + entry.h > arena.y + arena.h);
      return Object.freeze({
        secure: escapedEnemies.length === 0 && escapedProjectiles.length === 0,
        escapedEnemyIds: Object.freeze(escapedEnemies.map(({ id }) => id)),
        escapedProjectileIds: Object.freeze(escapedProjectiles.map(({ id }) => id || 'anonymous')),
        exitLocked: Boolean(this.doors.find(({ id }) => id === 'arena-return')?.locked)
      });
    }

    captureBioforgeResumeStateV80() {
      const runtimeV81 = this.captureBioforgeRuntimeStateV81();
      this.bioforgeRootV80.runtimeV81 = runtimeV81;
      return {
        schema: 80,
        state: clone(this.bioforgeRootV80),
        seed: this.bioforgeSeedV80,
        phaseClock: this.bioforgePhaseClockV80,
        transferStage: this.bioforgeTransferStageV80,
        player: runtimeV81?.player ? clone(runtimeV81.player) : null
      };
    }

    getBioforgeSnapshotV80() {
      const session = this.bioforgeRootV80.activeSession;
      const validation = validateBioforgeLevelV80(this.bioforgeLevelV80);
      return Object.freeze({
        schema: 80,
        levelSchema: BIOFORGE_LEVEL_SCHEMA_V80,
        levelId: this.bioforgeLevelV80.id,
        running: Boolean(this.running),
        prepared: Boolean(this.bioforgePreparedV80),
        phase: session?.phase || (this.bioforgeRootV80.recovery?.purgeRequired ? 'purging' : 'configuration'),
        sessionId: session?.id || null,
        profileId: session?.profileId || null,
        quantity: session?.quantity || 0,
        printed: session?.printedCount || 0,
        kills: session?.killedIds?.length || 0,
        alive: this.enemies.filter((enemy) => enemy.alive).length,
        composition: Object.freeze(asList(session?.composition).map((line) => Object.freeze({ ...line }))),
        population: Object.freeze(this.getBioforgePopulationV87()),
        capacity: Object.freeze(getBioforgeCapacityV87(session, { population: this.getBioforgePopulationV87() })),
        printerBlocked: this.bioforgeBlockedV87,
        userPoseAssetIssue: this.bioforgeUserPoseIssueV87 || null,
        lastError: this.bioforgeLastErrorV80,
        source: this.bioforgeSourceV80,
        transferStage: this.bioforgeTransferStageV80,
        world: Object.freeze({ ...this.bioforgeLevelV80.world }),
        viewport: Object.freeze({ ...this.bioforgeLevelV80.viewport }),
        doors: Object.freeze(this.doors.map(({ id, open, locked, reason }) => Object.freeze({ id, open: Boolean(open), locked: Boolean(locked), reason: reason || null }))),
        entities: Object.freeze({
          enemies: this.enemies.length,
          bullets: this.bullets.length,
          hostileProjectiles: this.hostileProjectiles.length,
          particles: this.particles.length,
          drops: this.drops.length,
          hazards: this.hazards.length,
          timers: Number(this.bioforgeTimersV80?.size || this.timers?.size || this.timers?.length || 0)
        }),
        isolation: this.getBioforgeIsolationReportV80(),
        assets: this.getBioforgeAssetReportV80(),
        levelValidation: validation,
        lastPurge: this.bioforgeLastPurgeV80,
        recovery: Object.freeze({ ...this.bioforgeRootV80.recovery })
      });
    }

    getBioforgeQaHooksV80() {
      return Object.freeze({
        step: (delta) => { this.update(delta); return this.getBioforgeSnapshotV80(); },
        advance: () => this.advanceBioforgePhaseV80(),
        kill: (specimenId) => this.killBioforgeSpecimenV80(specimenId, 'qa'),
        attemptEscape: (specimenId, x = -500) => {
          const enemy = this.enemies.find((candidate) => candidate.id === specimenId);
          if (!enemy) return null;
          enemy.x = x;
          confineBioforgeSpecimenV80(enemy, this.bioforgeLevelV80);
          return clone(enemy);
        },
        purge: (reason = 'qa-purge') => this.purgeBioforgeV80(reason),
        snapshot: () => this.getBioforgeSnapshotV80(),
        resume: () => this.captureBioforgeResumeStateV80()
      });
    }

    // Keep the ordinary LRU contract, but never resolve an imported pose to a
    // family atlas. Load only active imports and the next queued specimen.
    getVisibleEnemyAtlasSheetsV65(visibleEnemies = this.enemies || []) {
      const alive = visibleEnemies.filter(enemy => enemy.alive);
      const sheets = super.getVisibleEnemyAtlasSheetsV65(alive.filter(enemy => !getEnemyUserCasteV87(enemy.profileId)));
      const imported = alive.map(enemy => getEnemyUserCasteV87(enemy.profileId, enemy.visualStateV95)).filter(Boolean);
      const session = this.bioforgeRootV80?.activeSession;
      if (['sealing', 'printing'].includes(session?.phase)) {
        const queued = session.queue.find(entry => entry.status === 'queued');
        const next = getEnemyDedicatedPoseV96(queued?.profileId) || getEnemyUserCasteV87(queued?.profileId, queued?.visualStateV95)
          || resolveSpriteSheet(getBioforgeAdmissionV132(queued?.profileId)?.sheetId);
        if (next) imported.push(next);
      }
      return [...new Map([...sheets, ...imported].map(sheet => [sheet.imageKey, sheet])).values()];
    }

    getUserPoseIssueV87(definition) {
      const image = this.images.get(definition.imageKey);
      if (image?.complete && image.naturalWidth > 0) return 'user-pose-invalid-dimensions';
      return this.enemyAtlasLRUV65?.recordStatus(definition)?.status === 'failed'
        ? 'user-pose-unavailable' : 'user-pose-loading';
    }

    refreshEnemyAtlasAvailabilityV65() {
      super.refreshEnemyAtlasAvailabilityV65();
      const missing = this.getVisibleEnemyAtlasSheetsV65().find(sheet =>
        sheet.visualMode === 'static-pose' && !isUserCasteImageReadyV87(this.images.get(sheet.imageKey), sheet));
      const atlas = this.getVisibleEnemyAtlasSheetsV65().find(sheet => {
        const admitted = getBioforgeAdmissionForSheetV132(sheet);
        return admitted && !isBioforgeAdmissionImageReadyV132(this.images.get(sheet.imageKey), admitted);
      });
      this.bioforgeUserPoseIssueV87 = missing ? this.getUserPoseIssueV87(missing)
        : atlas ? this.images.get(atlas.imageKey)?.naturalWidth > 0 ? 'atlas-invalid-dimensions-v132' : 'user-pose-loading' : null;
      // Incomplete or malformed assets never produce invisible combat.
      if (missing || atlas) this.enemyAtlasLoadingPausedV65 = true;
    }

    draw() {
      const ctx = this.ctx;
      if (!ctx || this.bioforgePresentationActiveV126 === false) return;
      const scaleX = Number(this.canvas?.width || 1280) / BIOFORGE_VIEWPORT_V80.width;
      const scaleY = Number(this.canvas?.height || 720) / BIOFORGE_VIEWPORT_V80.height;
      const view = this.getBioforgeCanvasViewV251?.();
      const cameraX = view?.x ?? Number(this.camera?.x || 0);
      ctx.save();
      ctx.scale(scaleX, scaleY);
      ctx.clearRect(0, 0, BIOFORGE_VIEWPORT_V80.width, BIOFORGE_VIEWPORT_V80.height);
      ctx.save();
      ctx.scale(view?.zoom || 1, view?.zoom || 1);
      ctx.translate(0, -Number(view?.y || 0));
      this.drawBioforgeBackdropV80(ctx, view);
      ctx.save();
      ctx.translate(-cameraX, 0);
      this.drawBioforgeWorldV80(ctx, { includeActors: false });
      ctx.restore();
      this.drawBioforgeForegroundV80(ctx, view);
      ctx.save();
      ctx.translate(-cameraX, 0);
      this.drawBioforgeActorsV80(ctx);
      this.drawBioforgePurgeV80(ctx);
      this.drawSceneWeaponCasingsV124?.(ctx);
      this.drawSceneWeaponLightsV124?.(ctx);
      ctx.restore();
      ctx.restore();
      this.drawBioforgeHudV80(ctx);
      if (this.bioforgeUserPoseIssueV87 && !view?.mobile) {
        ctx.fillStyle = 'rgba(4, 10, 12, .94)';
        ctx.fillRect(24, 96, 920, 38);
        ctx.fillStyle = '#f4d394';
        ctx.font = '16px monospace';
        ctx.fillText(this.bioforgeUserPoseIssueV87 === 'user-pose-loading'
          ? 'CHARGEMENT DE LA POSE FOURNIE · SIMULATION EN ATTENTE'
          : 'IMAGE DU SPÉCIMEN INDISPONIBLE OU INVALIDE · RÉESSAYER EN LIGNE OU PURGER', 36, 121);
      }
      ctx.restore();
    }

    drawBioforgeBackdropV80(ctx, view) {
      const far = this.images?.get(assetImageKey('far'));
      if (imageReady(far)) {
        const height = BIOFORGE_VIEWPORT_V80.height;
        const width = Number(far.naturalWidth || far.width) * (height / Number(far.naturalHeight || far.height));
        const offset = -(((view?.x ?? Number(this.camera?.x || 0)) * 0.08) % width);
        for (let x = offset - width; x < (view?.width || BIOFORGE_VIEWPORT_V80.width) + width; x += width) ctx.drawImage(far, x, 0, width, height);
        return;
      }
      if (this.bioforgeTestModeV80) {
        ctx.fillStyle = '#05090a';
        ctx.fillRect(0, 0, BIOFORGE_VIEWPORT_V80.width, BIOFORGE_VIEWPORT_V80.height);
      }
    }

    drawBioforgeWorldV80(ctx, { includeActors = true } = {}) {
      const mid = this.images?.get(assetImageKey('mid'));
      if (imageReady(mid)) {
        const height = BIOFORGE_VIEWPORT_V80.height;
        const width = Number(mid.naturalWidth || mid.width) * (height / Number(mid.naturalHeight || mid.height));
        for (let x = 0; x < this.bioforgeLevelV80.world.width; x += width) ctx.drawImage(mid, x, 0, width, height);
      }
      if (this.bioforgeTestModeV80 && !imageReady(mid)) this.drawBioforgeProceduralQaV80(ctx);
      this.drawBioforgeStationsV80(ctx);
      if (includeActors) this.drawBioforgeActorsV80(ctx);
    }

    drawBioforgeActorsV80(ctx) {
      if (this.enemies.some(enemy => enemy.alive && enemy.locomotionV95 === 'aquatic')) {
        const water = this.userPoseAquaticHabitatsV95?.[0];
        if (water) {
          ctx.save(); ctx.fillStyle = 'rgba(37,125,155,.18)'; ctx.fillRect(water.x, water.y, water.w, water.h);
          ctx.strokeStyle = '#6dc9d9'; ctx.beginPath(); ctx.moveTo(water.x, water.y); ctx.lineTo(water.x + water.w, water.y); ctx.stroke();
          ctx.fillStyle = '#b8e6ea'; ctx.font = '12px monospace'; ctx.fillText('BASSIN DE CONFINEMENT · ADAPTATION LABO', water.x + 16, water.y - 8); ctx.restore();
        }
      }
      for (const enemy of this.enemies) {
        const fallenAt = !enemy.alive ? this.referenceFallsV253?.get(enemy) : undefined;
        const elapsed = this.animationTime - fallenAt;
        if (!enemy.alive && !(elapsed >= 0 && elapsed < .65)) continue;
        ctx.save();
        if (!enemy.alive) ctx.globalAlpha *= Math.min(1,(.65-elapsed)/.2);
        ctx.shadowColor = 'rgba(166, 210, 116, .42)';
        ctx.shadowBlur = 7;
        const supplied = getEnemyUserCasteV87(enemy.profileId, enemy.visualStateV95);
        if (supplied) drawUserCastePoseV87(ctx, enemy, this.images.get(supplied.imageKey), {
          imageStore: this.images, timeSeconds: this.animationTime,
          collapseV253:enemy.alive ? undefined : Math.min(1,elapsed/.45),
          movementEnabled: ['printing', 'combat'].includes(this.bioforgeRootV80.activeSession?.phase),
          reducedMotion: this.reducedMotion || this.accessibilityRuntime?.reducedMotion
        });
        else super.drawEnemy?.(ctx, enemy);
        ctx.restore();
      }
      if (this.player?.alive) {
        ctx.save();
        ctx.shadowColor = 'rgba(145, 225, 184, .5)';
        ctx.shadowBlur = 9;
        this.drawBioforgePlayerV80(ctx);
        ctx.restore();
      }
      for (const bullet of this.bullets) {
        ctx.save();
        ctx.shadowColor = 'rgba(255, 224, 133, .82)';
        ctx.shadowBlur = 7;
        ctx.fillStyle = '#f5d87a';
        ctx.translate(bullet.x + bullet.w / 2, bullet.y + bullet.h / 2);
        ctx.rotate(Math.atan2(bullet.vy || 0, bullet.vx || 0));
        ctx.fillRect(-bullet.w / 2, -bullet.h / 2, bullet.w, bullet.h);
        ctx.restore();
      }
    }

    drawBioforgeProceduralQaV80(ctx) {
      ctx.fillStyle = '#111a19';
      for (const platform of this.platforms) ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
      for (const door of this.doors) {
        ctx.fillStyle = signalColorV188(door.open ? 'bioforge-door-open' : 'bioforge-door-locked');
        ctx.fillRect(door.x, door.y, door.w, door.h);
      }
      ctx.fillStyle = '#d1a35f';
      ctx.font = '12px monospace';
      ctx.fillText('QA PROCEDURAL FALLBACK — TESTS UNIQUEMENT', 24, 42);
    }

    drawBioforgeStationsV80(ctx) {
      const printer = this.images?.get(assetImageKey('printer'));
      const station = this.bioforgeLevelV80.stations.find(({ type }) => type === 'printer');
      if (station && imageReady(printer)) {
        const height = 180;
        const width = Number(printer.naturalWidth || printer.width) * (height / Number(printer.naturalHeight || printer.height));
        ctx.drawImage(printer, station.x + station.w / 2 - width / 2, this.bioforgeLevelV80.world.floorY - height, width, height);
      }
      const bulkhead = this.images?.get(assetImageKey('bulkhead'));
      if (imageReady(bulkhead)) {
        const frameWidth = Number(this.bioforgeAssetsV80?.bulkhead?.atlas?.frameWidth) || bulkhead.naturalWidth / 4;
        const frameHeight = Number(this.bioforgeAssetsV80?.bulkhead?.atlas?.frameHeight) || bulkhead.naturalHeight / 2;
        for (const door of this.doors) {
          const frame = resolveBioforgeBulkheadFrameV80(door);
          const size = 180;
          ctx.drawImage(
            bulkhead,
            (frame % 4) * frameWidth,
            Math.floor(frame / 4) * frameHeight,
            frameWidth,
            frameHeight,
            door.x + door.w / 2 - size / 2,
            this.bioforgeLevelV80.world.floorY - size,
            size,
            size
          );
        }
      }
    }

    drawBioforgePurgeV80(ctx) {
      if (!this.bioforgeLastPurgeV80?.completed || this.bioforgeRootV80.activeSession?.phase !== 'return') return false;
      const purge = this.images?.get(assetImageKey('purge'));
      if (!imageReady(purge)) return false;
      const atlas = this.bioforgeAssetsV80?.purge?.atlas;
      const frameWidth = Number(atlas?.frameWidth) || Number(purge.naturalWidth || purge.width) / 4;
      const frameHeight = Number(atlas?.frameHeight) || Number(purge.naturalHeight || purge.height) / 2;
      const frame = 6;
      const size = 640;
      const arena = this.bioforgeLevelV80.arenaBounds;
      ctx.drawImage(
        purge,
        (frame % 4) * frameWidth,
        Math.floor(frame / 4) * frameHeight,
        frameWidth,
        frameHeight,
        arena.x + arena.w / 2 - size / 2,
        this.bioforgeLevelV80.world.floorY - size,
        size,
        size
      );
      return true;
    }

    drawBioforgePlayerV80(ctx) {
      const actor = this.player;
      if (!actor) return;
      loadPlayerCostumeAssetsV119(this.images, actor.costumeId);
      const request = resolvePlayerAnimation(actor, false);
      const sample = this.bioforgePlayerAnimationV81?.sample('bioforge:player:echo9', request, this.animationTime, { emit: false, physicalActor: actor });
      actor.playerPresentationV124 = sample?.presentationV124 || null;
      drawPlayerAimGuideV124(this, ctx, actor);
      const sheet = sample?.sheet || resolveSpriteSheet('player.echo9-marine.locomotion');
      const render = this.drawPlayerWeaponRigV125?.(ctx, actor, { surface: 'bioforge', sample }) || drawPlayerSpriteV81(ctx, {
        sheet,
        image: this.images?.get(sheet?.imageKey),
        sample,
        pivot: SPRITE_PIVOTS[sheet?.pivot],
        entity: actor,
        surface: 'bioforge', costumeId: actor.costumeId, costumeImages: this.images
      });
      actor.playerVisualV81 = { schema: 81, sheetId: render.sheetId, fallback: render.fallback, reason: render.reason, facing: render.facing,
        costumeId: render.costumeId || null, skinId: render.skinId || null, costumeDegraded: render.costumeDegraded || null };
    }

    drawBioforgeForegroundV80(ctx) {
      const foreground = this.images?.get(assetImageKey('foreground'));
      if (imageReady(foreground)) {
        const height = BIOFORGE_VIEWPORT_V80.height;
        const width = Number(foreground.naturalWidth || foreground.width) * (height / Number(foreground.naturalHeight || foreground.height));
        const offset = -((Number(this.camera?.x || 0) * 1.08) % width);
        const previousAlpha = Number.isFinite(Number(ctx.globalAlpha)) ? Number(ctx.globalAlpha) : 1;
        ctx.save();
        ctx.globalAlpha = BIOFORGE_FOREGROUND_ALPHA_V80;
        for (let x = offset - width; x < BIOFORGE_VIEWPORT_V80.width + width; x += width) ctx.drawImage(foreground, x, 0, width, height);
        ctx.restore();
        ctx.globalAlpha = previousAlpha;
      }
    }

    drawBioforgeHudV80(ctx) {
      const snapshot = this.getBioforgeSnapshotV80();
      ctx.fillStyle = 'rgba(3,10,8,.82)';
      ctx.fillRect(18, 16, 470, 72);
      ctx.strokeStyle = snapshot.isolation.secure ? '#668b71' : '#c84e4e';
      ctx.strokeRect(18.5, 16.5, 470, 72);
      ctx.fillStyle = '#9be0ae';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`BIOFORGE · ${String(snapshot.phase).toUpperCase()}`, 34, 40);
      ctx.fillStyle = '#ccd9cc';
      ctx.font = '12px monospace';
      const profileCount = new Set(asList(snapshot.composition).map((line) => line.profileId)).size;
      const profileLabel = snapshot.profileId || (profileCount > 0 ? `MIXTE (${profileCount} PROFILS)` : 'AUCUN PROFIL');
      ctx.fillText(`${profileLabel} · ${snapshot.printed}/${snapshot.quantity} IMPRIMÉS · ${snapshot.kills} NEUTRALISÉS`, 34, 64);
      if (snapshot.phase === 'configuration') {
        const instruction = [
          'REJOINDRE LE SAS A · E POUR OUVRIR',
          'TRAVERSER LE SAS A · E À L’INTERLOCK',
          'REJOINDRE LE PRINTER · E POUR ARMER',
          'ENTRER DANS L’ARÈNE · SCELLEMENT AUTOMATIQUE'
        ][Math.min(3, this.bioforgeTransferStageV80)] || 'TRANSFERT BIOFORGE';
        ctx.fillStyle = '#d8bd79';
        ctx.fillText(instruction, 34, 82);
      } else if (snapshot.phase === 'combat') {
        ctx.fillStyle = '#df8f7d';
        ctx.fillText('SORTIE VERROUILLÉE — CONFINEMENT ACTIF', 34, 82);
      }
    }
  };
}

// V188 (spec 013): the containment-lab mixin is appended after the V80 chain.
const BioforgeGameEngineV80 = withBioforgeContainmentLabV188(withBioforgeRuntimeV80(GameEngine));

export class BioforgeRuntimeV80 extends BioforgeGameEngineV80 {}

export function createBioforgeRuntimeV80(canvas, options = {}) {
  return new BioforgeRuntimeV80(canvas, options);
}

export { BIOFORGE_MAX_CONCURRENT_V80 };
