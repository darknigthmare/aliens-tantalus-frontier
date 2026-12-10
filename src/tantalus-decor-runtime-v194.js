import { HUB_DECOR_WALL_ASSETS_V194, getHubDecorWallV194, paintHubDecorWallV194 } from './hub-decor-walls-v194.js';
import { HUB_DECOR_SURFACE_ASSETS_V194, paintHubDecorFloorV194, paintHubDecorPlatformV194, paintHubDecorLadderV194 } from './hub-decor-surfaces-v194.js';
import { HUB_DECOR_PASSAGE_ASSETS_V194, drawHubDecorHatchV194, drawHubDecorDoorFaceV194 } from './hub-decor-passages-v194.js';
import { getHubLadderMountV139 } from './hub-support-planes-v139.js';
import { getTantalusDepthSectionV193 } from './tantalus-depth-section-v193.js';
import { HUB_ANNEX_BY_ID_V137 } from './hub-annex-registry-v137.js';
import { getTantalusDoorMountV193 } from './tantalus-door-mounts-v193.js';
import { drawTantalusDoorMountV193 } from './tantalus-door-mount-renderer-v193.js';
import { getHubFrontFasciaV139 } from './hub-authored-composition-v133.js';
import { getArmoryStorefrontPlanV169, drawArmoryStorefrontV169 } from './hub-armory-storefront-v169.js';
import { HUB_DECOR_FURNISHING_ASSETS_V194, drawHubDecorFurnishingV194, drawHubDecorCryoCapsuleV194 } from './hub-decor-furnishings-v194.js';
import { paintHubDecorServicesV194 } from './hub-decor-services-v194.js';
import { capsuleLabelV188, cryoCapsulesV188, drawClosedCapsuleV188 } from './hub-prologue-rooms-v188.js';
import { paintHubDecorVentMaterialV194 } from './hub-decor-vents-v194.js';
import { paintHubDecorFittingHousingV194 } from './hub-decor-fittings-v194.js';
import { paintHubDecorIdentityV194 } from './hub-decor-identity-v194.js';
import { paintHubDecorEquipmentV194 } from './hub-decor-equipment-v194.js';
import { HUB_DECOR_CRYO_ASSETS_V194, drawHubDecorOpenCryoV194 } from './hub-decor-cryo-v194.js';

const passageAssets = Object.values(HUB_DECOR_PASSAGE_ASSETS_V194).map(a => ({ ...a, path: a.asset }));
export const HUB_DECOR_ASSETS_V194 = Object.freeze([...HUB_DECOR_WALL_ASSETS_V194, ...HUB_DECOR_SURFACE_ASSETS_V194,
  ...passageAssets, ...HUB_DECOR_FURNISHING_ASSETS_V194.map(a => ({ ...a, exact: false })), ...HUB_DECOR_CRYO_ASSETS_V194]);

/** This layer consumes the existing scene's world coordinates. It owns only
 * loaded images and render receipts; native maps, sockets and saves own play.
 * Every callback returns null outside Tantalus or while its image is pending.
 */
export function withTantalusDecorV194(Base) {
  if (Base.tantalusDecorV194) return Base;
  return class TantalusDecorV194 extends Base {
    static tantalusDecorV194 = true;
    decorActiveV194() { return Boolean(this.currentTantalusVolumeV193?.()); }
    ensureHubDecorAssetsV194() {
      this.hubDecorImagesV194 ||= new Map();
      if (typeof globalThis.Image === 'function') for (const asset of HUB_DECOR_ASSETS_V194) {
        if (this.hubDecorImagesV194.has(asset.path)) continue;
        const image = new Image(); image.decoding = 'async'; image.src = asset.path;
        this.hubDecorImagesV194.set(asset.path, image);
      }
      return this.hubDecorImagesV194;
    }
    recordHubDecorV194(key, receipt) {
      if (receipt) { this.hubDecorReceiptsV194 ||= new Map(); this.hubDecorReceiptsV194.set(key, receipt); }
      return receipt;
    }
    draw() {
      this.hubDecorReceiptsV194 = new Map(); this.hubDecorHatchesPaintedV194 = new Set();
      this.hubDecorCryoBackPaintedV194 = new Set();
      this.hubDecorFittingSequenceV194 = 0;
      return super.draw();
    }
    paintHubDecorWallV194(ctx, room, cameraX, options) {
      if (!this.decorActiveV194()) return null;
      return this.recordHubDecorV194(`wall:${room.id}`, paintHubDecorWallV194(ctx, this.ensureHubDecorAssetsV194(), room, cameraX, options));
    }
    paintHubDecorFloorV194(ctx, room, model) {
      if (!this.decorActiveV194()) return null;
      return this.recordHubDecorV194(`floor:${room.id}`, paintHubDecorFloorV194(ctx, this.ensureHubDecorAssetsV194(), room, model));
    }
    drawTantalusDepthSectionV193(ctx, depthRoom) {
      const result = super.drawTantalusDepthSectionV193(ctx, depthRoom);
      if (result) this.paintHubDecorFloorV194(ctx, { id: depthRoom.roomId }, getTantalusDepthSectionV193(depthRoom));
      return result;
    }
    paintHubDecorPlatformV194(ctx, plan, options) {
      if (!this.decorActiveV194()) return null;
      return this.recordHubDecorV194(`platform:${plan?.id}:${options?.phase}`, paintHubDecorPlatformV194(ctx, this.ensureHubDecorAssetsV194(), plan, options));
    }
    paintHubDecorFurnishingV194(ctx, entry, options) {
      if (!this.decorActiveV194()) return null;
      if (entry?.cellId === 'torrens-open-cryobed-side-v194') return this.recordHubDecorV194('cryo:open',
        drawHubDecorOpenCryoV194(ctx, this.ensureHubDecorAssetsV194(), entry));
      const receipt = drawHubDecorFurnishingV194(ctx, this.ensureHubDecorAssetsV194(), entry, options);
      return this.recordHubDecorV194(`furniture:${options?.roomId}:${entry?.role || entry?.cellId || entry?.cell}`, receipt);
    }
    paintHubDecorFittingV194(ctx, request) {
      if (!this.decorActiveV194()) return null;
      return this.recordHubDecorV194(`fitting:${this.hubDecorFittingSequenceV194++}`,
        paintHubDecorFittingHousingV194(ctx, this.ensureHubDecorAssetsV194(), request));
    }
    paintHubDecorIdentityV194(ctx, model) {
      if (!this.decorActiveV194()) return null;
      const current = this.ensureHubDecorAssetsV194();
      const images = { get: path => current.get(path) || this.hubLifeImagesV136?.get(path) || this.propImages?.get(path) };
      return this.recordHubDecorV194(`identity:${model.roomId}`, paintHubDecorIdentityV194(ctx, images, model));
    }
    paintHubDecorEquipmentV194(ctx, request) {
      if (!this.decorActiveV194()) return null;
      return this.recordHubDecorV194(`equipment:${this.hubDecorFittingSequenceV194++}`,
        paintHubDecorEquipmentV194(ctx, this.ensureHubDecorAssetsV194(), request));
    }
    paintHubDecorCryoCapsuleV194(ctx, capsule, language) {
      if (!this.decorActiveV194()) return null;
      const receipt = drawHubDecorCryoCapsuleV194(ctx, this.ensureHubDecorAssetsV194(), capsule);
      if (receipt) {
        const b = receipt.bounds;
        ctx.save(); ctx.fillStyle = '#adc7b8'; ctx.font = '700 9px monospace'; ctx.textAlign = 'left';
        ctx.fillText(capsuleLabelV188(capsule, language), b.x + 8, b.y + b.h - 7); ctx.restore();
      }
      return this.recordHubDecorV194(`cryo:${capsule.number}`, receipt);
    }
    paintHubDecorServicesV194(ctx, occlusion, holes, options) {
      if (!this.decorActiveV194()) return null;
      const people = options?.phase === 'front' ? [this.player, ...(this.npcs || [])].filter(Boolean).map(actor => ({
        x: actor.x - 12, y: actor.y - (this.depthDrawV188 ? Number(actor.depthZ) || 0 : 0) - 8,
        w: actor.w + 24, h: actor.h + 16 })) : [];
      return this.recordHubDecorV194(`service:${occlusion.id}`, paintHubDecorServicesV194(ctx, this.ensureHubDecorAssetsV194(), occlusion, [...holes, ...people], options));
    }
    paintHubDecorVentV194(ctx, request) {
      if (!this.isVentActiveV62?.() || this.editorPlaytest || this.forgeSessionV141 || this.isPortMeridienV90?.() || this.isAsphodeleV188?.()) return false;
      return this.recordHubDecorV194(`vent:${request.role}:${request.bounds.x}:${request.bounds.y}`,
        paintHubDecorVentMaterialV194(ctx, this.ensureHubDecorAssetsV194(), request));
    }
    paintHubDecorFasciaV194(ctx, room) {
      if (!this.decorActiveV194()) return null;
      return this.recordHubDecorV194(`fascia:${room.id}`, paintHubDecorFloorV194(ctx, this.ensureHubDecorAssetsV194(), room,
        getHubFrontFasciaV139(room), { phase: 'fascia' }));
    }
    drawModularRoomV56(ctx, room, phase) {
      const result = super.drawModularRoomV56(ctx, room, phase);
      if (phase === 'front') this.paintHubDecorFasciaV194(ctx, room);
      return result;
    }
    drawModularHangar(ctx, room, phase) {
      const result = super.drawModularHangar(ctx, room, phase);
      if (phase === 'front') this.paintHubDecorFasciaV194(ctx, room);
      return result;
    }
    drawAnnexForegroundV72(ctx, annex, image) {
      const result = super.drawAnnexForegroundV72(ctx, annex, image);
      if (!this.hubTrainingV132?.active) this.paintHubDecorFasciaV194(ctx, { ...annex, xStart: 0 });
      return result;
    }
    drawArmoryStorefrontVariantV169(ctx, roomId, originX = 0, options = {}) {
      if (!this.decorActiveV194() || roomId !== 'logistics') return super.drawArmoryStorefrontVariantV169(ctx, roomId, originX, options);
      const original = getArmoryStorefrontPlanV169(roomId), image = this.armoryStorefrontImagesV169?.get('station');
      // The cargo service keeps its native shop and real crew. A baked NEXUS
      // station brand and a duplicate concept vendor do not belong aboard it.
      const plan = { ...original, assets: original.assets.filter(a => !['main-sign', 'vendor-standing', 'checkout-terminal'].includes(a.id)) };
      const back = drawArmoryStorefrontV169(ctx, image, plan, { ...options, originX, phase: 'back' });
      const front = drawArmoryStorefrontV169(ctx, image, plan, { ...options, originX, phase: 'front' });
      if ((!options.layers || options.layers.includes('fixtures')) && !options.excludeLayers?.includes('fixtures')) {
        const crt = this.ensureHubDecorAssetsV194().get('/assets/openai/hub/fidelity-v194/torrens-walls.png');
        if (crt?.complete && crt.naturalWidth === 1774 && crt.naturalHeight === 887) {
          const scale = Math.min(62 / 142, 72 / 179), w = 142 * scale, h = 179 * scale;
          ctx.drawImage(crt, 386, 385, 142, 179, originX + 581 + (62 - w) / 2, 542 - h, w, h);
        }
      }
      if (!options.layers || options.layers.includes('facade')) {
        ctx.save(); ctx.fillStyle = '#273732'; ctx.fillRect(originX + 273, 308, 512, 71);
        ctx.strokeStyle = '#7d8772'; ctx.strokeRect(originX + 273.5, 308.5, 511, 70);
        ctx.fillStyle = '#c1c3a9'; ctx.font = '17px ui-monospace, monospace'; ctx.textAlign = 'center';
        ctx.fillText('TANTALUS · LOGISTIQUE', originX + 529, 339);
        ctx.font = '10px ui-monospace, monospace'; ctx.fillText('APPROVISIONNEMENT / ÉQUIPEMENT', originX + 529, 359); ctx.restore();
      }
      return { drawn: back.drawn + front.drawn, reason: back.reason || front.reason || null, variant: 'station',
        signage: 'tantalus-logistics', nativeShopPreserved: true };
    }
    drawTraversalLadder(ctx, ladder) {
      if (this.decorActiveV194()) {
        const receipt = paintHubDecorLadderV194(ctx, this.ensureHubDecorAssetsV194(), getHubLadderMountV139(ladder), { room: ladder.roomId });
        if (receipt) return this.recordHubDecorV194(`ladder:${ladder.id}`, receipt);
      }
      return super.drawTraversalLadder(ctx, ladder);
    }
    drawAnnexSteelLadderV133(ctx, ladder, annex) {
      if (this.decorActiveV194()) {
        const receipt = paintHubDecorLadderV194(ctx, this.ensureHubDecorAssetsV194(), getHubLadderMountV139(ladder, { centered: false }), { room: annex });
        if (receipt) return this.recordHubDecorV194(`ladder:${ladder.id}`, receipt);
      }
      return super.drawAnnexSteelLadderV133(ctx, ladder, annex);
    }
    drawRoomModule(ctx, room, ...rest) {
      const result = super.drawRoomModule(ctx, room, ...rest);
      if (this.decorActiveV194() && room.id === 'cryo-bay' && this.prologueSceneryAllowedV188?.()) {
        for (const capsule of cryoCapsulesV188().filter(c => c.row === 'front')) {
          // These three beds have no physical collider or saved depth. Mount
          // them on V195 native supports behind actors, instead of in the
          // foreground deck section seventy pixels below that floor.
          const back = { ...capsule, feetY: capsule.interiorLayoutVersion === 195 ? capsule.feetY : room.world?.floorY || 624 };
          const language = globalThis.document?.documentElement?.lang || 'fr';
          const painted = this.paintHubDecorCryoCapsuleV194(ctx, back, language);
          if (!painted && capsule.interiorLayoutVersion === 195)
            drawClosedCapsuleV188(ctx, back, this.animationTime || 0, this.reducedMotion, language);
          if (painted || capsule.interiorLayoutVersion === 195) this.hubDecorCryoBackPaintedV194.add(capsule.number);
        }
      }
      if (this.decorActiveV194()) for (const vent of this.v51Vents || []) {
        if (vent.roomId !== room.id) continue;
        const image = this.ensureHubDecorAssetsV194().get(HUB_DECOR_PASSAGE_ASSETS_V194.hatch.asset);
        const receipt = drawHubDecorHatchV194(ctx, image, vent);
        if (receipt) { this.hubDecorHatchesPaintedV194.add(vent.id); this.recordHubDecorV194(`hatch:${vent.id}`, receipt); }
      }
      return result;
    }
    drawTraversalVent(ctx, vent) {
      return this.hubDecorHatchesPaintedV194?.has(vent.id) ? true : super.drawTraversalVent(ctx, vent);
    }
    paintHubDecorDoorV194(ctx, face, options) {
      if (!this.decorActiveV194()) return null;
      const image = this.ensureHubDecorAssetsV194().get(HUB_DECOR_PASSAGE_ASSETS_V194.door.asset);
      return this.recordHubDecorV194(`door:${face.socket.x}:${face.socket.y}`, drawHubDecorDoorFaceV194(ctx, image, face, options));
    }
    drawTantalusWallDoorMountsV193(ctx, room) {
      if (!this.decorActiveV194() || !room) return super.drawTantalusWallDoorMountsV193(ctx, room);
      const cell = this.getHubDecorWallMaterialV195?.(room) || getHubDecorWallV194(room);
      if (!cell) return super.drawTantalusWallDoorMountsV193(ctx, room);
      const local = this.isAnnexActiveV71?.();
      const doors = local ? this.annexExitDoorsV137() : this.parentAnnexesForRoomV137(room.id)
        .map(a => this.getParentAnnexDoorV71(a.id)).filter(Boolean);
      for (const door of doors) {
        const pair = this.hubDoorPairV142(HUB_ANNEX_BY_ID_V137[door.annexId], door.endpointId);
        const mount = getTantalusDoorMountV193(room, local ? pair?.local : pair?.parent);
        if (!mount) continue;
        const receipt = drawTantalusDoorMountV193(ctx, { ...mount, material: cell }, {
          wallAtlasImage: this.ensureHubDecorAssetsV194().get(cell.asset.path), phase: 'back' });
        if (receipt) { this.tantalusDoorMountsV193 ||= new Map(); this.tantalusDoorMountsV193.set(`${room.id}:${door.id}`, receipt); }
      }
    }
    getSnapshot() {
      const snapshot = super.getSnapshot();
      return { ...snapshot, tantalusDecorV194: { active: this.decorActiveV194(), exact: false,
        geometryPolicy: 'native-supports-openings-actors-and-save-schema-preserved',
        receipts: [...(this.hubDecorReceiptsV194?.entries() || [])].map(([key, receipt]) => ({ key, ...receipt })) } };
    }
  };
}
