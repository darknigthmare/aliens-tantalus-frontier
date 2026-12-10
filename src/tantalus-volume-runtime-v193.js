import { HUB_ANNEX_BY_ID_V137 } from './hub-annex-registry-v137.js';
import { getTantalusVolumeForSpaceV193, getTantalusPassageV193 } from './tantalus-volume-layout-v193.js';
import { drawTantalusDepthDoorV193, drawTantalusDepthTransitionV193 } from './tantalus-volume-presentation-v193.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { getTantalusDoorMountV193 } from './tantalus-door-mounts-v193.js';
import { drawTantalusDoorMountV193 } from './tantalus-door-mount-renderer-v193.js';
import { getTantalusDepthSectionV193, drawTantalusDepthSectionV193,
  orderTantalusDepthEntriesV193 } from './tantalus-depth-section-v193.js';

const sameBounds = (a, b) => a && b && ['x', 'y', 'w', 'h'].every(key => Math.abs(a[key] - b[key]) < .001);

/** A spatial interpretation of native paired doors. It never replaces door
 * admission, collision, arrival, NPC reservation or persistence ownership. */
export function withTantalusVolumeV193(Base) {
  if (Base.tantalusVolumeV193) return Base;
  return class TantalusVolumeV193 extends Base {
    static tantalusVolumeV193 = true;

    currentTantalusVolumeV193() {
      if (!this.player || !this.state || this.editorPlaytest || this.forgeSessionV141
        || this.isVentActiveV62?.() || this.isPortMeridienV90?.() || this.isAsphodeleV188?.()) return null;
      return getTantalusVolumeForSpaceV193(this.currentAnnexV71?.()?.id || this.currentRoom?.()?.id);
    }

    draw() {
      this.tantalusDepthDoorCuesV193 = new Map();
      this.tantalusDoorMountsV193 = new Map();
      this.tantalusDepthSectionReceiptV193 = null;
      const npcs = this.npcs;
      // Only the paint list changes. The simulation and saved crew order are
      // restored even when a native renderer throws.
      if (this.usesTantalusDepthPaintOrderV193(this.depthDrawRoomV188?.())) this.npcs = orderTantalusDepthEntriesV193(npcs);
      try { return super.draw(); }
      finally { if (npcs) this.npcs = npcs; }
    }

    drawTantalusDepthSectionV193(ctx, depthRoom) {
      if (!this.currentTantalusVolumeV193()) return null;
      this.tantalusDepthSectionReceiptV193 = drawTantalusDepthSectionV193(ctx,
        getTantalusDepthSectionV193(depthRoom), { cameraX: this.camera.x });
      return this.tantalusDepthSectionReceiptV193;
    }

    usesTantalusDepthPaintOrderV193(depthRoom) {
      return Boolean(this.currentTantalusVolumeV193() && !this.isAnnexActiveV71?.()
        && getTantalusDepthSectionV193(depthRoom) && Array.isArray(this.npcs));
    }

    drawDepthPlayerBeforeNpcV193(ctx, npc) {
      const depth = this.depthDrawV188, player = this.player;
      if (!depth || depth.playerDrawn || !player || !this.currentTantalusVolumeV193()) return false;
      const section = getTantalusDepthSectionV193(depth.room);
      const inside = actor => actor.x + actor.w / 2 >= section.x0 && actor.x + actor.w / 2 < section.x1;
      if (!section || !inside(player) || !inside(npc) || (Number(npc.depthZ) || 0) >= (Number(player.depthZ) || 0)) return false;
      this.depthDrawingPlayerV188 = true;
      try { this.drawPlayer(ctx); }
      finally { this.depthDrawingPlayerV188 = false; }
      depth.playerFirst = true; depth.playerDrawn = true;
      return true;
    }

    drawTantalusWallDoorMountsV193(ctx, room) {
      if (!this.currentTantalusVolumeV193() || !room) return;
      const local = this.isAnnexActiveV71?.();
      const doors = local ? this.annexExitDoorsV137() : this.parentAnnexesForRoomV137(room.id)
        .map(annex => this.getParentAnnexDoorV71(annex.id)).filter(Boolean);
      for (const door of doors) {
        const annex = HUB_ANNEX_BY_ID_V137[door.annexId];
        const pair = this.hubDoorPairV142(annex, door.endpointId);
        const mount = getTantalusDoorMountV193(room, local ? pair?.local : pair?.parent);
        const receipt = drawTantalusDoorMountV193(ctx, mount, {
          wallAtlasImage: this.getHubCompartmentWallAtlasImageV138?.(), phase: 'back' });
        if (receipt) {
          this.tantalusDoorMountsV193 ||= new Map();
          this.tantalusDoorMountsV193.set(`${room.id}:${door.id}`, receipt);
        }
      }
    }

    drawRoomModule(ctx, room, ...rest) {
      const result = super.drawRoomModule(ctx, room, ...rest);
      this.drawTantalusWallDoorMountsV193(ctx, room);
      return result;
    }

    drawHubSpatialRearV136(ctx, room) {
      const result = super.drawHubSpatialRearV136(ctx, room);
      if (this.isAnnexActiveV71?.()) this.drawTantalusWallDoorMountsV193(ctx, room);
      return result;
    }

    drawHubPassageDoorV142(ctx, image, bounds, active = 0, source = null) {
      const result = super.drawHubPassageDoorV142(ctx, image, bounds, active, source);
      const volume = this.currentTantalusVolumeV193();
      if (!result || !volume) return result;
      const local = this.isAnnexActiveV71?.();
      const doors = local ? this.annexExitDoorsV137() : this.parentAnnexesForRoomV137()
        .map(annex => this.getParentAnnexDoorV71(annex.id)).filter(Boolean);
      const door = doors.find(candidate => sameBounds(candidate.bounds, bounds));
      if (!door) return result;
      const target = local ? door.parentRoomId || this.currentAnnexV71()?.parentRoomId : door.annexId;
      const passage = getTantalusPassageV193(volume.id, target, door.endpointId || null);
      const room = local ? this.currentAnnexV71() : this.currentRoom();
      drawTantalusDoorMountV193(ctx, getTantalusDoorMountV193(room, result), { phase: 'front' });
      const cue = drawTantalusDepthDoorV193(ctx, result, passage, { active: Boolean(active), language: currentLanguageV185() });
      if (cue) {
        this.tantalusDepthDoorCuesV193 ||= new Map();
        this.tantalusDepthDoorCuesV193.set(`${passage.id}:${volume.id}`, { ...cue,
          sourceSpaceId: volume.id, targetSpaceId: target });
      }
      return result;
    }

    currentTantalusDepthPassageV193() {
      if (!this.currentTantalusVolumeV193()) return null;
      const transition = this.annexTransitionV71;
      const annex = HUB_ANNEX_BY_ID_V137[transition?.annexId];
      if (!annex) return null;
      const pair = this.hubDoorPairV142(annex, transition.endpointId);
      const parent = pair?.connection?.parentRoomId || annex.parentRoomId;
      const entering = transition.direction === 'enter';
      return getTantalusPassageV193(entering ? parent : annex.id,
        entering ? annex.id : parent, transition.endpointId || null);
    }

    drawAnnexTransitionV71(ctx) {
      const result = super.drawAnnexTransitionV71(ctx);
      const passage = this.currentTantalusDepthPassageV193();
      if (passage) drawTantalusDepthTransitionV193(ctx, passage, { progress: this.annexTransitionV71.progress,
        reducedMotion: this.reducedMotion, language: currentLanguageV185() });
      return result;
    }

    getSnapshot() {
      const snapshot = super.getSnapshot(), volume = this.currentTantalusVolumeV193();
      const passage = this.currentTantalusDepthPassageV193();
      return { ...snapshot, tantalusVolumeV193: volume ? { active: true, spaceId: volume.id,
        plane: volume.plane, z: volume.z, deckIndex: this.state.deck,
        primaryDeckIndex: volume.deckIndex, deckIndices: [...volume.deckIndices],
        section: this.tantalusDepthSectionReceiptV193 ? structuredClone(this.tantalusDepthSectionReceiptV193) : null,
        doorMounts: structuredClone([...(this.tantalusDoorMountsV193?.values() || [])]),
        passage: passage ? { id: passage.id, source: passage.source, target: passage.target,
          depthDirection: passage.depthDirection } : null,
        doorCues: structuredClone([...(this.tantalusDepthDoorCuesV193?.values() || [])])
      } : { active: false } };
    }
  };
}
