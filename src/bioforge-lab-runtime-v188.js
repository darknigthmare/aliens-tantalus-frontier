// V188 — Bioforge containment lab runtime (spec 013). Mixin applied after
// withBioforgeRuntimeV80 (appended at the end of the composition; the V80 chain
// and its guards are untouched). It adds:
//  - a walk without session ("standby") in the control room and cold storage,
//    armed only while the Bioforge view is shown;
//  - a physical exit after a successful purge ("egress"): the cell exits open,
//    the purge atlas plays, and the hub door opens only after the exit
//    decontamination cycle; crossing it returns to the Tantalus;
//  - read-only laboratory interactions (cold storage, terminal, analysis,
//    incinerator) and in-world prompts;
//  - the lab presentation (bioforge-lab-render-v188.js).
// The standby walk does not write a save. The post-purge exit checkpoints its
// physical position and decontamination through the existing V81 save envelope.
import { bioforgeLabCuesV188, playPurgeBurnV188 } from './bioforge-lab-sound-v188.js';
import {
  BIOFORGE_ENTRY_MIST_SECONDS_V188, createBioforgeExitDeconV188, stepBioforgeExitDeconV188, isInsideBioforgeExitBoothV188,
  resolveBioforgeLabInteractionV188, getBioforgeTankDisplayV188, getBioforgeAdmissionBoardV188, getBioforgeLabZoneV188,
  buildBioforgeColdStorageReportV188, buildBioforgeAnalysisReportV188, buildBioforgeIncineratorReportV188, bioforgeCarePolicyLinesV188,
  BIOFORGE_EXIT_DECON_SECONDS_V188, BIOFORGE_LAB_PHASE_LABELS_V188, BIOFORGE_OBSERVATION_GALLERY_V188
} from './bioforge-lab-layout-v188.js';
import {
  createBioforgeLabVfxV188, drawBioforgeLabBackV188, drawBioforgeLabPartitionsV188, drawBioforgeLabFrontV188,
  drawBioforgeLabCaptionV188, stepBioforgeLabAmbienceV188, BIOFORGE_LAB_FOREGROUND_ALPHA_V188, BIOFORGE_OBSERVERS_V188
} from './bioforge-lab-render-v188.js';
import { readPlayerControlsV124 } from './player-control-v124.js';
import { restoreBioforgePlayerPhysicalV87 } from './bioforge-physical-state-v87.js';

export const BIOFORGE_AMBULATORY_KEYS_V188 = Object.freeze(['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight', 'KeyE']);
export const BIOFORGE_PURGE_ANIMATION_SECONDS_V188 = 1.6;
export const BIOFORGE_LAB_CAPTION_SECONDS_V188 = 4;
const MOVE_KEYS = new Set(['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight']);
const PHASE_LABELS_V188 = BIOFORGE_LAB_PHASE_LABELS_V188;
const VIEW_W = 1280;
// The way up after a purge: the gallery floor behind its glass and the ladder that reaches it from the right catwalk.
const G = BIOFORGE_OBSERVATION_GALLERY_V188;
export const BIOFORGE_GALLERY_FLOOR_V188 = Object.freeze({ id: 'gallery-floor', x: G.x, y: G.y + G.h, w: G.w, h: 10, roomId: 'containment-arena', oneWay: true, galleryV188: true });
export const BIOFORGE_GALLERY_LADDER_V188 = Object.freeze({ id: 'gallery-ladder', x: 2130, top: G.y + G.h, bottom: 470, w: 52, roomId: 'containment-arena', galleryV188: true });
export const BIOFORGE_CLIMB_SPEED_V188 = 150;
export const BIOFORGE_OBSERVER_TALK_V188 = Object.freeze({
  'crew-09-inez-harlow': Object.freeze({ prompt: 'E : PARLER À INEZ HARLOW', lines: Object.freeze([
    'INEZ HARLOW : « D’ici, on en apprend plus en dix secondes qu’en dix rapports. »',
    'INEZ HARLOW : « Il n’a jamais regardé la porte. Il regardait la vitre. Nous. »']) }),
  'crew-05-bishop-9': Object.freeze({ prompt: 'E : PARLER À BISHOP-9', lines: Object.freeze([
    'BISHOP-9 : « Vitrage intact, pression stable. Vous pouvez approcher sans risque. »',
    'BISHOP-9 : « Cellule stérile. Je préfère le vérifier deux fois. »']) })
});

function labRandom(seed = 188) {
  let value = seed >>> 0 || 1;
  return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; };
}

export function withBioforgeContainmentLabV188(Base) {
  return class BioforgeContainmentLabV188 extends Base {
    constructor(canvas, options = {}) {
      super(canvas, options);
      this.bioforgeLabVfxV188 = createBioforgeLabVfxV188();
      this.bioforgeLabRandomV188 = labRandom(188);
      this.bioforgeAmbulatoryV188 = null;
      this.bioforgeAmbulatoryArmedV188 = false;
      this.bioforgeExitDeconV188 = createBioforgeExitDeconV188();
      this.bioforgeEntryMistV188 = 0;
      this.bioforgeLabCaptionV188 = null;
      this.bioforgePurgeAnimationV188 = 0;
      this.bioforgeEgressDoneV188 = false;
      this.bioforgeEgressCheckpointClockV188 = 0;
      this.bioforgeLabDisplayCacheV188 = { key: null, tanks: [], board: [] };
      // The V51 keydown handler ignores keys while the engine is stopped. This
      // second listener only starts a lab walk; every later key goes through it.
      globalThis.addEventListener?.('keydown', (event) => {
        if (this.running || event.repeat || !BIOFORGE_AMBULATORY_KEYS_V188.includes(event.code)) return;
        if (!this.bioforgeAmbulatoryArmedV188 || !this.canRouteGameplayKey(event)) return;
        if (event.code === 'KeyE') this.interact(this.player);
        else if (this.setHeldGameplayKeyV77(event.code, true, 'keyboard') !== false && this.running) event.preventDefault?.();
      });
    }

    /** Called by the app while the Bioforge view is shown; stop() disarms. */
    armBioforgeAmbulatoryV188(armed = true) {
      this.bioforgeAmbulatoryArmedV188 = armed === true;
      return this.bioforgeAmbulatoryArmedV188;
    }

    getBioforgeAmbulatoryModeV188() {
      if (this.running || !this.bioforgeAmbulatoryArmedV188 || !this.player?.alive || !this.bioforgePreparedV80) return null;
      if (this.bioforgeLastErrorV80 === 'persistence-failed') return null;
      const root = this.bioforgeRootV80, session = root?.activeSession;
      if (!session && !root?.recovery?.purgeRequired) return 'standby';
      const cellDoor = this.doors?.find(door => door.id === 'arena-containment');
      if (session?.phase === 'return' && !this.bioforgeEgressDoneV188 && cellDoor && this.player.x >= cellDoor.x + cellDoor.w) return 'egress';
      return null;
    }

    beginBioforgeAmbulatoryV188(mode = this.getBioforgeAmbulatoryModeV188()) {
      if (!mode || this.running) return false;
      this.bioforgeAmbulatoryV188 = mode;
      this.bioforgePresentationActiveV126 = true;
      this.running = true;
      this.paused = false;
      this.bioforgeSnapshotClockV87 = 0;
      if (mode === 'egress') {
        this.syncBioforgePhaseV80();
      }
      this.preparePlayerWeaponAssetsV125?.();
      this.last = globalThis.performance?.now?.() || 0;
      const generation = this.loopGeneration = (this.loopGeneration || 0) + 1;
      if (this.bioforgeAutoLoopV80 && typeof globalThis.requestAnimationFrame === 'function') {
        globalThis.requestAnimationFrame((time) => this.loop(time, generation));
      }
      this.emitBioforgeV80({ type: 'bioforge-ambulatory-started', mode });
      return true;
    }

    endBioforgeAmbulatoryV188() {
      if (!this.bioforgeAmbulatoryV188) return false;
      this.bioforgeAmbulatoryV188 = null;
      this.running = false;
      this.loopGeneration = (this.loopGeneration || 0) + 1;
      this.clearGameplayInput?.();
      return true;
    }

    setHeldGameplayKeyV77(code, active, source = 'keyboard') {
      if (active && !this.running && MOVE_KEYS.has(code) && !this.isBioforgeFormFocusedV87?.()) this.beginBioforgeAmbulatoryV188();
      return super.setHeldGameplayKeyV77(code, active, source);
    }

    prepare(rawState = null, options = {}) {
      this.endBioforgeAmbulatoryV188();
      this.bioforgeEgressDoneV188 = false;
      this.bioforgeExitDeconV188 = createBioforgeExitDeconV188();
      this.bioforgeEgressCheckpointClockV188 = 0;
      this.bioforgeLabCaptionV188 = null;
      const result = super.prepare(rawState, options);
      if (this.bioforgeRootV80.activeSession?.phase === 'return') {
        // prepare() is the application's real return-phase consumer. It must not
        // call start(), which explicitly launches another terminal session.
        this.bioforgeDurableStateV87 = structuredClone(this.bioforgeRootV80);
        this.restoreBioforgeEgressV188();
        this.preparePlayerWeaponAssetsV125?.();
        this.draw();
      }
      return Object.freeze({ ...result, ...this.getBioforgeSnapshotV80() });
    }

    captureBioforgeRuntimeStateV81() {
      const state = super.captureBioforgeRuntimeStateV81();
      const session = this.bioforgeRootV80?.activeSession;
      const cell = this.doors?.find(door => door.id === 'arena-containment');
      if (state && session?.phase === 'return' && cell && this.player?.alive && this.player.x >= cell.x + cell.w) {
        state.egressV188 = { schema: 188, sessionId: session.id, done: this.bioforgeEgressDoneV188 === true,
          purgeAnimation: Math.min(BIOFORGE_PURGE_ANIMATION_SECONDS_V188, Math.max(0, this.bioforgePurgeAnimationV188 || 0)),
          decon: { ...this.bioforgeExitDeconV188 } };
      }
      return state;
    }

    restoreBioforgeEgressV188() {
      const root = this.bioforgeRootV80, saved = root?.runtimeV81;
      if (root?.activeSession?.phase !== 'return') return false;
      this.bioforgeExitDeconV188 = createBioforgeExitDeconV188();
      this.bioforgeEgressDoneV188 = false;
      this.bioforgePurgeAnimationV188 = 0;
      const physical = saved?.physicalV87;
      if (saved?.physicalInvalidV87 || !physical || physical.enemies.length
        || !restoreBioforgePlayerPhysicalV87(this.player, physical.player)) return false;
      this.inventory = { salvage: 0, securityKeys: 0, ...physical.inventory };
      this.bioforgePhaseClockV80 = saved.phaseClock;
      this.bioforgeTransferStageV80 = saved.transferStage;
      const egress = saved.egressV188;
      if (egress) {
        this.bioforgeExitDeconV188 = { ...egress.decon };
        this.bioforgeEgressDoneV188 = egress.done;
        this.bioforgePurgeAnimationV188 = egress.purgeAnimation;
        // An interrupted save cannot retain an active cycle outside the booth.
        if (this.bioforgeExitDeconV188.active && !isInsideBioforgeExitBoothV188(this.bioforgeLevelV80, this.player)) {
          this.bioforgeExitDeconV188.active = false;
          this.bioforgeExitDeconV188.clock = 0;
          this.bioforgeExitDeconV188.interrupted += 1;
        }
      }
      const exit = this.doors?.find(door => door.id === 'hub-return');
      if (!this.bioforgeExitDeconV188.complete && exit) this.player.x = Math.min(this.player.x, exit.x - this.player.w);
      this.player.jumpBuffer = 0;
      this.clearGameplayInput?.();
      this.camera.x = Math.max(0, Math.min(this.bioforgeLevelV80.world.width - VIEW_W, this.player.x - 430));
      this.syncBioforgePhaseV80();
      this.updateBioforgeDoorVisualsV80(1, true);
      return true;
    }

    persistBioforgeV80(event = null) {
      const state = super.persistBioforgeV80(event);
      if (this.bioforgeLastErrorV80 === 'persistence-failed' && this.bioforgeRootV80?.activeSession?.phase === 'return') {
        this.restoreBioforgeEgressV188();
      }
      return state;
    }

    checkpointBioforgeEgressV188(type = 'bioforge-egress-checkpoint') {
      if (this.bioforgeLastErrorV80 === 'persistence-failed') return false;
      this.bioforgeEgressCheckpointClockV188 = 0;
      this.persistBioforgeV80({ type });
      return this.bioforgeLastErrorV80 !== 'persistence-failed';
    }

    start(options = {}) {
      const standby = this.bioforgeAmbulatoryV188 === 'standby' && this.player ? { x: this.player.x, facing: this.player.facing } : null;
      this.endBioforgeAmbulatoryV188();
      this.bioforgeEgressDoneV188 = false;
      this.bioforgeExitDeconV188 = createBioforgeExitDeconV188();
      const result = super.start(options);
      // A fresh session keeps the operator where they stood in the control room.
      const controlSeal = this.doors?.find(door => door.id === 'control-seal');
      if (standby && result?.started && this.bioforgeSourceV80 !== 'resume' && controlSeal
        && this.bioforgeRootV80.activeSession?.phase === 'configuration' && this.bioforgeTransferStageV80 === 0
        && standby.x + this.player.w <= controlSeal.x) {
        this.player.x = standby.x;
        this.player.facing = standby.facing;
        this.camera.x = Math.max(0, Math.min(this.bioforgeLevelV80.world.width - VIEW_W, this.player.x - 430));
      }
      return result;
    }

    stop(options = {}) {
      const egress = this.bioforgeAmbulatoryV188 === 'egress';
      if (egress) this.checkpointBioforgeEgressV188('bioforge-egress-suspended');
      this.bioforgeAmbulatoryArmedV188 = false;
      this.bioforgeAmbulatoryV188 = null;
      const result = super.stop(options);
      return this.bioforgeLastErrorV80 === 'persistence-failed' ? false : result;
    }

    purgeBioforgeV80(reason = 'manual-purge') {
      this.bioforgeAmbulatoryV188 = null;
      this.bioforgeEgressDoneV188 = false;
      this.bioforgePurgeAnimationV188 = 0;
      this.bioforgeExitDeconV188 = createBioforgeExitDeconV188();
      this.bioforgeEgressCheckpointClockV188 = 0;
      return super.purgeBioforgeV80(reason);
    }

    syncBioforgePhaseV80() {
      const phase = super.syncBioforgePhaseV80();
      const cell = this.doors?.find(door => door.id === 'arena-containment');
      if (this.bioforgeRootV80?.activeSession?.phase === 'return' && cell && this.player?.x >= cell.x + cell.w
        && !this.bioforgeExitDeconV188?.complete) {
        const door = this.doors?.find(entry => entry.id === 'hub-return');
        if (door) {
          if (door.open) door.visualDirection = 'closing';
          Object.assign(door, { open: false, locked: true, reason: 'decontamination-required' });
        }
      }
      return phase;
    }

    update(delta) {
      // Standby is unsaved; return checkpoints run after the decon tick below.
      if (this.bioforgeAmbulatoryV188) this.bioforgeSnapshotClockV87 = 0;
      super.update(delta);
      if (!this.running || this.paused || this.enemyAtlasLoadingPausedV65) return;
      const dt = Math.max(0, Math.min(0.1, Number(delta) || 0));
      if (!dt) return;
      this.bioforgeEntryMistV188 = Math.max(0, this.bioforgeEntryMistV188 - dt);
      if (this.bioforgeLabCaptionV188) {
        this.bioforgeLabCaptionV188.remaining -= dt;
        if (this.bioforgeLabCaptionV188.remaining <= 0) this.bioforgeLabCaptionV188 = null;
      }
      if (this.bioforgeAmbulatoryV188 === 'egress') this.updateBioforgeEgressV188(dt);
      const exitDecon = this.bioforgeExitDeconV188 || {}, heard = { stage: this.bioforgeTransferStageV80 || 0, mode: this.bioforgeAmbulatoryV188, active: Boolean(exitDecon.active), complete: Boolean(exitDecon.complete), interrupted: exitDecon.interrupted || 0 };
      for (const cue of bioforgeLabCuesV188(this.bioforgeLabHeardV188, heard)) { if (cue === 'burn') playPurgeBurnV188(this.audio, BIOFORGE_PURGE_ANIMATION_SECONDS_V188); else this.audio?.cue?.(cue); }
      this.bioforgeLabHeardV188 = heard;
      stepBioforgeLabAmbienceV188(this.bioforgeLabVfxV188, dt, this.buildBioforgeLabViewV188(), this.bioforgeLabRandomV188);
    }

    updateBioforgeEgressV188(dt) {
      this.bioforgePurgeAnimationV188 += dt;
      const decon = this.bioforgeExitDeconV188;
      const wasComplete = decon.complete, wasActive = decon.active;
      stepBioforgeExitDeconV188(decon, { dt, inside: isInsideBioforgeExitBoothV188(this.bioforgeLevelV80, this.player) });
      this.bioforgeEgressCheckpointClockV188 += dt;
      if ((wasActive !== decon.active || wasComplete !== decon.complete || this.bioforgeEgressCheckpointClockV188 >= .5)
        && !this.checkpointBioforgeEgressV188()) return;
      if (wasActive && !decon.active && !decon.complete) {
        this.setBioforgeLabCaptionV188('DÉCONTAMINATION INTERROMPUE · RESTEZ DANS LA CABINE');
        this.emitBioforgeV80({ type: 'bioforge-exit-decon-interrupted' });
      }
      if (!wasComplete && decon.complete) {
        this.syncBioforgePhaseV80();
        this.setBioforgeLabCaptionV188('DÉCONTAMINATION TERMINÉE · RETOUR AU TANTALUS AUTORISÉ');
        this.emitBioforgeV80({ type: 'bioforge-exit-decon-complete' });
      }
      const exit = this.doors.find(door => door.id === 'hub-return');
      if (decon.complete && exit?.open && this.player.x + this.player.w >= exit.x + exit.w - 4) {
        this.bioforgeEgressDoneV188 = true;
        if (!this.checkpointBioforgeEgressV188('bioforge-egress-completed')) return;
        this.endBioforgeAmbulatoryV188();
        this.emitBioforgeV80({ type: 'bioforge-egress-complete', sessionId: this.bioforgeRootV80.activeSession?.id || null });
      }
    }

    /**
     * T107/T102: once the cell is purged, the operator may climb to the catwalks and on to the observation gallery.
     * During a trial the ladders stay the specimens' (no shelter above them). Bounds and save fields are unchanged.
     */
    bioforgeAccessOpenV188() { return this.bioforgeRootV80?.activeSession?.phase === 'return'; }
    syncBioforgeGalleryV188() {
      const open = this.bioforgeAccessOpenV188(), there = this.platforms?.some(entry => entry.galleryV188);
      if (open === Boolean(there) || !this.platforms || !this.ladders) return open;
      this.platforms = this.platforms.filter(entry => !entry.galleryV188); this.ladders = this.ladders.filter(entry => !entry.galleryV188);
      if (open) { this.platforms.push({ ...BIOFORGE_GALLERY_FLOOR_V188 }); this.ladders.push({ ...BIOFORGE_GALLERY_LADDER_V188 }); }
      return open;
    }
    updateBioforgePlayerV80(delta) {
      const actor = this.player, open = this.syncBioforgeGalleryV188(), feet = actor ? actor.y + actor.h : 0;
      const input = open && actor?.alive ? readPlayerControlsV124(this, actor, { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', jump: 'Space', fire: 'KeyF' }) : null;
      const steer = input ? Number(input.down) - Number(input.up) : 0;
      if (!input || steer || input.direction) this.bioforgeAutoClimbV188 = 0;
      const direction = steer || this.bioforgeAutoClimbV188 || 0, center = actor ? actor.x + actor.w / 2 : 0;
      const ladder = input && this.ladders.find(entry => Math.abs(center - entry.x - entry.w / 2) < 34 && feet >= entry.top - 2 && feet <= entry.bottom + 2
        && (direction >= 0 || feet > entry.top + .01) && (direction <= 0 || feet < entry.bottom - .01));
      if (ladder && direction) actor.climbing = true;
      if (actor?.climbing && (!ladder || this.queueJump > 0 || actor.jumpBuffer > 0)) { actor.climbing = false; actor.ladderId = null; }
      const start = actor ? { x: actor.x, y: actor.y } : null, wasGallery = feet <= BIOFORGE_GALLERY_FLOOR_V188.y + 2;
      super.updateBioforgePlayerV80(delta);
      if (!actor) return;
      if (actor.climbing && ladder) {
        actor.ladderId = ladder.id; actor.vx = 0; actor.vy = 0; actor.crouching = false;
        actor.x = start.x + (ladder.x + ladder.w / 2 - actor.w / 2 - start.x) * -Math.expm1(-delta * 12);
        actor.y = Math.max(ladder.top - actor.h, Math.min(ladder.bottom - actor.h, start.y + direction * BIOFORGE_CLIMB_SPEED_V188 * delta));
        const reached = actor.y + actor.h; actor.grounded = direction < 0 && reached <= ladder.top || direction > 0 && reached >= ladder.bottom;
        if (actor.grounded) { actor.climbing = false; actor.ladderId = null; this.bioforgeAutoClimbV188 = 0; }
      } else if (open && wasGallery) { // the gallery is a closed corridor behind its glass
        actor.x = Math.max(BIOFORGE_GALLERY_FLOOR_V188.x + 6, Math.min(BIOFORGE_GALLERY_FLOOR_V188.x + BIOFORGE_GALLERY_FLOOR_V188.w - actor.w - 6, actor.x));
      }
    }
    bioforgeInGalleryV188() { return this.bioforgeAccessOpenV188() && Boolean(this.player) && this.player.y + this.player.h <= BIOFORGE_GALLERY_FLOOR_V188.y + 40; }

    getBioforgeLabModeV188() {
      if (this.bioforgeAmbulatoryV188) return this.bioforgeAmbulatoryV188;
      return this.running && this.bioforgeRootV80.activeSession?.phase === 'configuration' ? 'session' : null;
    }

    /** E at a ladder climbs or goes down on its own (touch screens and gamepads have no « down » here). */
    resolveBioforgeLadderV188() {
      const actor = this.player; if (!actor?.grounded || !this.bioforgeAccessOpenV188()) return null;
      const center = actor.x + actor.w / 2, feet = actor.y + actor.h;
      const ladder = this.ladders?.find(entry => Math.abs(center - entry.x - entry.w / 2) < 30 && (Math.abs(feet - entry.top) < 3 || Math.abs(feet - entry.bottom) < 3));
      if (!ladder) return null;
      const up = Math.abs(feet - ladder.bottom) < 3;
      return { id: ladder.id, kind: 'ladder', direction: up ? -1 : 1, x: ladder.x + ladder.w / 2, y: Math.max(90, feet - 150), prompt: up ? 'E : MONTER' : 'E : DESCENDRE' };
    }
    resolveBioforgeLabPromptV188() {
      const ladder = this.resolveBioforgeLadderV188(); if (ladder) return ladder;
      if (this.bioforgeInGalleryV188()) {
        const center = this.player.x + this.player.w / 2;
        const near = BIOFORGE_OBSERVERS_V188.map(([crewId, dx]) => ({ crewId, x: BIOFORGE_GALLERY_FLOOR_V188.x + dx, gap: Math.abs(BIOFORGE_GALLERY_FLOOR_V188.x + dx - center) })).sort((a, b) => a.gap - b.gap)[0];
        return near.gap < 60 ? { id: near.crewId, kind: 'observer', x: near.x, y: 84, prompt: BIOFORGE_OBSERVER_TALK_V188[near.crewId].prompt } : null;
      }
      const target = resolveBioforgeLabInteractionV188(this.bioforgeLevelV80, this.player,
        { mode: this.getBioforgeLabModeV188(), stage: this.bioforgeTransferStageV80 });
      // A running or finished exit cycle needs no further press.
      if (target?.kind === 'exit-decon' && (this.bioforgeExitDeconV188.active || this.bioforgeExitDeconV188.complete)) return null;
      return target;
    }

    setBioforgeLabCaptionV188(text, note = null) {
      this.bioforgeLabCaptionV188 = { text, note: note || null, remaining: BIOFORGE_LAB_CAPTION_SECONDS_V188 };
      return text;
    }
    /** Quest `ship-bioforge`: the app passes the protocol decided by the debate ('limit', 'keep') or null. Text only. */
    setBioforgeCarePolicyV188(policy = null) {
      this.bioforgeCarePolicyV188 = bioforgeCarePolicyLinesV188(policy) ? policy : null;
      return this.bioforgeCarePolicyV188;
    }

    interact(actor = this.player) {
      if (actor !== this.player || !actor?.alive || this.isBioforgeFormFocusedV87()) return false;
      if (!this.running && !this.beginBioforgeAmbulatoryV188()) return super.interact(actor);
      if (this.paused) return false;
      const target = this.resolveBioforgeLabPromptV188();
      if (!target || target.kind === 'stage') {
        const stage = this.bioforgeTransferStageV80;
        const result = super.interact(actor);
        if (result && stage === 1 && this.bioforgeTransferStageV80 === 2) this.bioforgeEntryMistV188 = BIOFORGE_ENTRY_MIST_SECONDS_V188;
        return result;
      }
      return this.useBioforgeLabInteractionV188(target);
    }

    useBioforgeLabInteractionV188(target) {
      const root = this.bioforgeRootV80;
      let report = null;
      if (target.kind === 'ladder') { this.bioforgeAutoClimbV188 = target.direction; return true; }
      if (target.kind === 'observer') { const talk = BIOFORGE_OBSERVER_TALK_V188[target.id], turn = this.bioforgeTalkTurnV188 = (this.bioforgeTalkTurnV188 || 0) + 1; this.setBioforgeLabCaptionV188(talk.lines[turn % talk.lines.length]); return true; }
      if (target.kind === 'cold-storage') report = buildBioforgeColdStorageReportV188(root, this.bioforgeCarePolicyV188 || null);
      else if (target.kind === 'analysis') report = buildBioforgeAnalysisReportV188(root);
      else if (target.kind === 'incinerator') {
        const session = root?.activeSession;
        const confirmed = session?.phase === 'return' && session.purge?.completedAt != null;
        report = buildBioforgeIncineratorReportV188(this.bioforgeLastPurgeV80 || (confirmed ? { completed: true } : null));
      }
      else if (target.kind === 'terminal') {
        this.setBioforgeLabCaptionV188('TERMINAL DE CONTRÔLE · COMPOSITION ET LANCEMENT');
        this.emitBioforgeV80({ type: 'bioforge-terminal-requested' });
        return true;
      } else if (target.kind === 'exit-decon') {
        const decon = this.bioforgeExitDeconV188;
        if (decon.complete) this.setBioforgeLabCaptionV188('DÉCONTAMINATION TERMINÉE · RETOUR AU TANTALUS AUTORISÉ');
        else if (!isInsideBioforgeExitBoothV188(this.bioforgeLevelV80, this.player)) this.setBioforgeLabCaptionV188('ENTREZ DANS LA CABINE DE DÉCONTAMINATION');
        else if (!decon.active) {
          decon.active = true; decon.clock = 0;
          if (!this.checkpointBioforgeEgressV188('bioforge-exit-decon-started')) return false;
          this.setBioforgeLabCaptionV188('DÉCONTAMINATION EN COURS · RESTEZ DANS LA CABINE');
          this.emitBioforgeV80({ type: 'bioforge-exit-decon-started', seconds: BIOFORGE_EXIT_DECON_SECONDS_V188 });
        }
        return true;
      } else return false;
      this.setBioforgeLabCaptionV188(report.text, report.note || null);
      this.emitBioforgeV80({ type: 'bioforge-lab-report', kind: target.kind, text: report.text, note: report.note || null });
      return true;
    }

    buildBioforgeLabViewV188() {
      const root = this.bioforgeRootV80, session = root?.activeSession;
      const key = `${session?.id || 'none'}|${session?.phase || ''}|${session?.printedCount || 0}|${session?.queue?.length || 0}|${session?.cancelledIds?.length || 0}|${JSON.stringify(root?.configuration?.composition || [])}`;
      const cache = this.bioforgeLabDisplayCacheV188;
      if (cache.key !== key) Object.assign(cache, { key, tanks: getBioforgeTankDisplayV188(root), board: getBioforgeAdmissionBoardV188(root) });
      const mode = this.getBioforgeLabModeV188();
      return {
        level: this.bioforgeLevelV80, cameraX: Number(this.camera?.x || 0), doors: this.doors || [], platforms: this.platforms || [],
        ladders: this.ladders || [], phase: session?.phase || (root?.recovery?.purgeRequired ? 'purging' : 'configuration'),
        stage: this.bioforgeTransferStageV80, time: Number(this.animationTime || 0),
        reducedMotion: Boolean(this.reducedMotion || this.accessibilityRuntime?.reducedMotion),
        tanks: cache.tanks, board: cache.board, policyLine: bioforgeCarePolicyLinesV188(this.bioforgeCarePolicyV188)?.board || null, exitDecon: this.bioforgeExitDeconV188, entryMist: this.bioforgeEntryMistV188,
        egress: mode === 'egress', inGallery: this.bioforgeInGalleryV188(), vfx: this.bioforgeLabVfxV188,
        prompt: this.running && !this.paused && this.player?.alive ? this.resolveBioforgeLabPromptV188() : null
      };
    }

    /** T105: on a small screen the camera comes closer to the operator; the readouts keep their size. Drawing only. */
    bioforgeZoomV188() {
      const shown = Number(this.canvas?.clientWidth) || 0;
      return shown > 0 && shown < 720 ? Math.min(1.75, Math.max(1, 680 / shown)) : 1;
    }
    draw() {
      const zoom = this.bioforgeZoomV188(), ctx = this.ctx;
      if (zoom === 1 || !ctx || !this.player) return super.draw();
      const k = Number(this.canvas.width || 1280) / VIEW_W, view = VIEW_W / zoom, tall = 720 / zoom, { player } = this;
      const left = Math.max(0, Math.min(VIEW_W - view, player.x + player.w / 2 - Number(this.camera?.x || 0) - view / 2));
      const top = Math.max(0, Math.min(690 - tall, player.y + player.h - tall * .78));
      this.bioforgeZoomStateV188 = { zoom, left, top };
      ctx.save(); ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.scale(zoom, zoom); ctx.translate(-left * k, -top * k);
      try { return super.draw(); } finally { ctx.restore(); this.bioforgeZoomStateV188 = null; }
    }
    drawBioforgeStationsV80(ctx) {
      const view = this.buildBioforgeLabViewV188();
      drawBioforgeLabBackV188(ctx, view);
      super.drawBioforgeStationsV80(ctx);
      drawBioforgeLabPartitionsV188(ctx, view);
    }

    drawBioforgeForegroundV80(ctx) {
      const foreground = this.images?.get('bioforge:v80:foreground');
      if (!foreground?.complete || !(Number(foreground.naturalWidth || foreground.width) > 0)) return;
      const height = 720;
      const width = Number(foreground.naturalWidth || foreground.width) * (height / Number(foreground.naturalHeight || foreground.height));
      const offset = -((Number(this.camera?.x || 0) * 1.08) % width);
      ctx.save();
      ctx.globalAlpha = BIOFORGE_LAB_FOREGROUND_ALPHA_V188;
      for (let x = offset - width; x < VIEW_W + width; x += width) ctx.drawImage(foreground, x, 0, width, height);
      ctx.restore();
    }

    drawBioforgePurgeV80(ctx) {
      let drawn = false;
      if (this.bioforgeAmbulatoryV188 === 'egress') {
        const purge = this.images?.get('bioforge:v80:purge');
        const atlas = this.bioforgeAssetsV80?.purge?.atlas;
        const ratio = this.bioforgePurgeAnimationV188 / BIOFORGE_PURGE_ANIMATION_SECONDS_V188;
        if (ratio < 1 && purge?.complete && Number(purge.naturalWidth || purge.width) > 0) {
          const frames = Number(atlas?.frames) || 8, frame = Math.min(frames - 1, Math.floor(ratio * frames));
          const frameWidth = Number(atlas?.frameWidth) || Number(purge.naturalWidth || purge.width) / 4;
          const frameHeight = Number(atlas?.frameHeight) || Number(purge.naturalHeight || purge.height) / 2;
          const arena = this.bioforgeLevelV80.arenaBounds, size = 640;
          ctx.drawImage(purge, (frame % 4) * frameWidth, Math.floor(frame / 4) * frameHeight, frameWidth, frameHeight,
            arena.x + arena.w / 2 - size / 2, this.bioforgeLevelV80.world.floorY - size, size, size);
          drawn = true;
        }
      } else drawn = super.drawBioforgePurgeV80(ctx);
      drawBioforgeLabFrontV188(ctx, this.buildBioforgeLabViewV188());
      return drawn;
    }

    getBioforgeLabInstructionV188(snapshot) {
      const mode = this.bioforgeAmbulatoryV188;
      if (mode === 'standby') return 'LABORATOIRE · CONSOLE (E) OU TERMINAL : LANCER LE CYCLE';
      if (mode === 'egress') {
        const decon = this.bioforgeExitDeconV188;
        if (decon.complete) return 'PORTE OUVERTE · REJOIGNEZ LE TANTALUS →';
        if (decon.active) return `DÉCONTAMINATION ${Math.round(decon.clock / BIOFORGE_EXIT_DECON_SECONDS_V188 * 100)} %`;
        return 'SAS DE SORTIE · E À LA CONSOLE DE LA CABINE';
      }
      switch (snapshot.phase) {
        case 'configuration':
          if (!snapshot.sessionId) return this.getBioforgeAmbulatoryModeV188() || this.bioforgeAmbulatoryArmedV188
            ? 'A/D : MARCHER · TERMINAL : LANCER LE CYCLE' : 'TERMINAL : LANCER LE CYCLE';
          return [
            'REJOINDRE LE SAS · E POUR OUVRIR',
            'DANS LE SAS · E À L’INTERLOCK',
            'REJOINDRE L’IMPRIMANTE · E POUR ARMER',
            'ENTRER DANS LA CELLULE · SCELLEMENT AUTOMATIQUE'
          ][Math.min(3, this.bioforgeTransferStageV80)];
        case 'sealing': return 'SCELLEMENT DE LA CELLULE';
        case 'printing': return 'IMPRESSION EN COURS · SORTIES VERROUILLÉES';
        case 'combat': return 'SORTIE VERROUILLÉE — CONFINEMENT ACTIF';
        case 'result': case 'purging': return 'PURGE DE LA CELLULE EN COURS';
        case 'return':
          return this.getBioforgeAmbulatoryModeV188() === 'egress' || (this.bioforgeAmbulatoryArmedV188 && this.player?.alive
            && this.player.x >= 1300 && !this.bioforgeEgressDoneV188)
            ? this.player?.x < 2460 ? 'PURGE CONFIRMÉE · D : SAS DE SORTIE · E À L’ÉCHELLE : GALERIE' : 'PURGE CONFIRMÉE · D : REJOINDRE LE SAS DE SORTIE' : 'PURGE CONFIRMÉE · TERMINAL : RETOUR AU HUB';
        default: return null;
      }
    }

    drawBioforgeHudV80(ctx) {
      const state = this.bioforgeZoomStateV188; // back to the screen for everything drawn after the world
      if (state) { ctx.translate(state.left, state.top); ctx.scale(1 / state.zoom, 1 / state.zoom); }
      const snapshot = this.getBioforgeSnapshotV80();
      // Top right: the reduced terminal occupies the top-left corner of the view.
      const w = 500, x = VIEW_W - w - 18, y = 16;
      ctx.save();
      ctx.fillStyle = 'rgba(3,10,8,.84)';
      ctx.fillRect(x, y, w, 72);
      ctx.strokeStyle = snapshot.isolation.secure ? '#668b71' : '#c84e4e';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + .5, y + .5, w, 72);
      const zone = getBioforgeLabZoneV188((this.player?.x || 0) + (this.player?.w || 0) / 2);
      ctx.fillStyle = '#9be0ae';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`BIOFORGE · ${PHASE_LABELS_V188[snapshot.phase] || String(snapshot.phase).toUpperCase()}${zone ? ` · ${zone.label}` : ''}`, x + 16, y + 24);
      ctx.fillStyle = '#ccd9cc';
      ctx.font = '12px monospace';
      const profileCount = new Set((snapshot.composition || []).map(line => line.profileId)).size;
      const board = this.bioforgeLabDisplayCacheV188.board || [];
      const single = profileCount === 1 ? board.find(row => row.profileId === snapshot.composition[0].profileId)?.name : null;
      const profileLabel = single ? String(single).toUpperCase() : profileCount > 1 ? `MIXTE (${profileCount} PROFILS)` : 'AUCUN PROFIL';
      ctx.fillText(`${profileLabel} · ${snapshot.printed}/${snapshot.quantity} IMPRIMÉS · ${snapshot.kills} NEUTRALISÉS`, x + 16, y + 46);
      const instruction = this.getBioforgeLabInstructionV188(snapshot);
      if (instruction) {
        ctx.fillStyle = snapshot.phase === 'combat' ? '#df8f7d' : '#d8bd79';
        ctx.fillText(instruction, x + 16, y + 64);
      }
      ctx.restore();
      drawBioforgeLabCaptionV188(ctx, this.bioforgeLabCaptionV188);
    }
  };
}
