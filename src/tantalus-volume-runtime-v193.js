import { HUB_ANNEX_BY_ID_V137 } from './hub-annex-registry-v137.js';
import { getTantalusVolumeForSpaceV193, getTantalusPassageV193 } from './tantalus-volume-layout-v193.js';
import { drawTantalusDepthDoorV193, drawTantalusDepthTransitionV193 } from './tantalus-volume-presentation-v193.js';
import { currentLanguageV185 } from './i18n-v185.js';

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
      return super.draw();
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
        plane: volume.plane, z: volume.z, deckIndex: volume.deckIndex,
        passage: passage ? { id: passage.id, source: passage.source, target: passage.target,
          depthDirection: passage.depthDirection } : null,
        doorCues: structuredClone([...(this.tantalusDepthDoorCuesV193?.values() || [])])
      } : { active: false } };
    }
  };
}
