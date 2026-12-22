// V188 spec 020 — the visit to Port-Méridien (bible §43.3). Outermost hub layer: it replays the finished quay
// of `hub-port-meridien-v90.js` (same floor, props, colliders, shop) with the hour of the ship's clock and the
// inhabitants of `port-life-v188.js`. The quay's own mission state is neither read nor written, nothing is saved.
import { createPortMeridienV90, PORT_RECEIPT_V90, PORT_CIVILIANS_SAFE_V188 } from './port-meridien-v90.js';
import { PORT_SCENE_V188 } from './hub-port-meridien-v90.js';
import { depthToScreenOffsetV188 } from './hub-depth-rooms-v188.js';
import { PROLOGUE_ART_V188, PROLOGUE_ART_SOURCE_RECTS_V188, PROLOGUE_ART_ANCHORS_V188 } from './prologue-art-v188.js';
import { AsphodeleHubAssetLoaderV188, drawAsphodeleActorV188 } from './asphodele-hub-slots-v188.js';
import { PORT_PHASES_V188, portPhaseV188, portClockTextV188, createPortCrowdV188, stepPortCrowdV188, nearestPortResidentV188, getPortResidentV188, portVisitTextV188 } from './port-life-v188.js';
import { currentLanguageV185 } from './i18n-v185.js';

export const PORT_VISIT_RETURN_X_V188 = 188, PORT_VISIT_BOARD_X_V188 = 2310, PORT_VISIT_POST_REACH_V188 = 60;
const STANDING = ['adele-sarrazin-standing', 'tomas-wren-standing', 'lucia-ferro-standing', 'resident-child-standing'];
const NIGHT_SKY = 'port-meridien-night-approach', FLOOR = 624;
// Tint of the whole quay, then the lamps cut through it: [colour, strength of the lamps].
const LIGHT = Object.freeze({ day: [null, 0], dusk: ['rgba(38,20,22,.34)', .55], night: ['rgba(3,8,20,.62)', 1] });
// Fixed lamps of the quay [x, y, radius]: floodlights, triage, canteen, relay, airlock, shop.
const LAMPS = Object.freeze([[92, 500, 210], [292, 520, 240], [768, 560, 190], [1370, 560, 230], [1864, 520, 170], [2180, 520, 240]]);
const language = () => currentLanguageV185() === 'en' ? 'en' : 'fr';
const finishedQuay = () => ({ ...createPortMeridienV90(), phase: 'complete', freight: 'medical', receipt: PORT_RECEIPT_V90, civiliansX: [...PORT_CIVILIANS_SAFE_V188], x: 236, y: 532, z: -20 });

export function withPortVisitV188(Base) {
  return class PortVisitHubV188 extends Base {
    start(state = {}, options = {}) {
      const visit = options.portVisitV188 && !options.editorProject ? options.portVisitV188 : null;
      this.portVisitV188 = visit ? { hour: Number(visit.hour) || 0, phase: portPhaseV188(visit.hour) } : null;
      this.portCrowdV188 = visit ? createPortCrowdV188(visit.hour) : null;
      if (visit) this.preloadPortVisitV188();
      super.start(state, visit ? { ...options, openingV88: { ...options.openingV88, phase: 'ready' }, onboardingV84: { ...options.onboardingV84, phase: 'complete' },
        portMeridienV90: finishedQuay(), asphodeleSaveViewV188: null } : options);
      if (visit && !this.isPortMeridienV90?.()) this.portVisitV188 = this.portCrowdV188 = null; // a Forge session never lands here
    }
    isPortVisitV188() { return Boolean(this.portVisitV188 && this.isPortMeridienV90?.()); }
    preloadPortVisitV188() {
      this.portVisitLoaderV188 ||= new AsphodeleHubAssetLoaderV188();
      this.portVisitLoaderV188.preload(['asph-npc-docker', 'asph-npc-merchant', 'asph-npc-technician']);
      this.portVisitImagesV188 ||= new Map();
      if (typeof Image !== 'function') return;
      for (const id of [...STANDING, NIGHT_SKY]) if (!this.portVisitImagesV188.has(id)) {
        const image = new Image(); image.decoding = 'async'; image.src = PROLOGUE_ART_V188[id].path; this.portVisitImagesV188.set(id, image);
      }
    }
    portVisitImageV188(id) { const image = this.portVisitImagesV188?.get(id); return image?.complete && image.naturalWidth ? image : null; }

    // —— Contacts: an inhabitant first, then the ramp and the board ——
    portVisitContactV188() {
      if (!this.isPortVisitV188() || !this.player?.grounded || this.player.climbing || this.player.y + this.player.h < FLOOR - 5) return null;
      const marine = { x: this.player.x + this.player.w / 2, z: Number(this.player.depthZ) || 0 };
      const actor = nearestPortResidentV188(this.portCrowdV188, marine);
      if (actor) return { action: `port-visit:talk:${actor.id}`, description: `${portVisitTextV188('talk', language())} ${getPortResidentV188(actor.id).name.toUpperCase()}` };
      if (Math.abs(marine.x - PORT_VISIT_RETURN_X_V188) <= PORT_VISIT_POST_REACH_V188) return { action: 'port-visit:return', description: portVisitTextV188('back', language()) };
      if (Math.abs(marine.x - PORT_VISIT_BOARD_X_V188) <= PORT_VISIT_POST_REACH_V188 && marine.z >= -24) return { action: 'port-visit:board', description: portVisitTextV188('board', language()) };
      return null;
    }
    portContactV90() { return this.isPortVisitV188() ? false : super.portContactV90?.() ?? false; }
    nearestInteraction() { return this.isPortVisitV188() ? this.portVisitContactV188() : super.nearestInteraction(); }
    interact() {
      if (!this.isPortVisitV188()) return super.interact();
      if (!this.running || !this.player.alive) return false;
      const contact = this.portVisitContactV188();
      if (contact) { this.onAction?.(contact); return true; }
      return super.interact(); // the ladder and the open shop keep their own contact
    }
    submitPortV90(action) { return this.isPortVisitV188() ? true : super.submitPortV90(action); }
    persist() { return this.isPortVisitV188() ? undefined : super.persist(); }
    update(delta) {
      super.update(delta);
      if (this.isPortVisitV188() && this.running && this.player) stepPortCrowdV188(this.portCrowdV188, delta, { x: this.player.x + this.player.w / 2, z: Number(this.player.depthZ) || 0 });
    }
    statusPrompt() {
      if (!this.isPortVisitV188()) return super.statusPrompt();
      const contact = this.portVisitContactV188();
      if (contact) return `E · ${contact.description}`;
      const inherited = super.statusPrompt();
      return !inherited || /^A\/D /.test(inherited) ? portVisitTextV188('idle', language()) : inherited;
    }
    emitStatus() {
      if (!this.isPortVisitV188()) return super.emitStatus();
      if (!this.player) return;
      const lang = language();
      this.onStatus({ deck: this.state.deck, deckName: portVisitTextV188('ground', lang), roomId: 'port-meridien-quay', roomName: portVisitTextV188('room', lang),
        health: this.player.health, threats: 0, prompt: this.statusPrompt(), route: { source: 'PORT-MÉRIDIEN', nodeCount: 1 } });
    }
    getSnapshot() {
      if (!this.isPortVisitV188()) return super.getSnapshot();
      return { ...super.getSnapshot(), portVisitV188: { ...this.portVisitV188, residents: this.portCrowdV188.map(({ id, x, z, moving }) => ({ id, x: Math.round(x), z, moving })) } };
    }

    // —— Drawing, called by the quay's own pass ——
    portVisitHeaderV188() {
      if (!this.isPortVisitV188()) return null;
      const lang = language(), { hour, phase } = this.portVisitV188;
      return { title: portVisitTextV188('title', lang), line: `${portClockTextV188(hour)} · ${PORT_PHASES_V188[phase].label[lang]}` };
    }
    portVisitSignV188(sign) { return this.isPortVisitV188() && sign.id === 'normal-sector' ? portVisitTextV188('boardTitle', language()) : null; }
    portLightV188() { return PORT_PHASES_V188[this.portVisitV188.phase].light; }
    drawPortVisitSkyV188(ctx, camera) {
      if (!this.isPortVisitV188() || this.portLightV188() === 'day') return false;
      const image = this.portVisitImageV188(NIGHT_SKY); if (!image) return false;
      const w = 720 * image.naturalWidth / image.naturalHeight; // uniform scale, slow parallax
      for (let x = -camera * .1; x < 1280; x += w) ctx.drawImage(image, x, 0, w, 720);
      return true;
    }
    drawPortVisitBackV188(ctx) {
      if (!this.isPortVisitV188()) return;
      const phase = this.portVisitV188.phase, meal = phase === 'noon' || phase === 'evening';
      drawCanteenV188(ctx, meal, this.reducedMotion ? 0 : this.animationTime || 0);
      drawSchoolV188(ctx, phase === 'morning');
    }
    portVisitItemsV188(ctx) {
      if (!this.isPortVisitV188()) return null;
      return this.portCrowdV188.map(actor => ({ z: actor.z, draw: () => this.drawPortResidentV188(ctx, actor) }));
    }
    drawPortResidentV188(ctx, actor) {
      const feetY = FLOOR + depthToScreenOffsetV188(actor.z);
      if (actor.art.startsWith('asph-npc-')) {
        drawAsphodeleActorV188(ctx, this.portVisitLoaderV188, actor.art, actor.x, feetY, { facing: actor.facing, phase: actor.phase, moving: actor.moving, still: Boolean(this.reducedMotion) });
      } else {
        const image = this.portVisitImageV188(actor.art), rect = PROLOGUE_ART_SOURCE_RECTS_V188[actor.art], foot = PROLOGUE_ART_ANCHORS_V188[actor.art]?.foot;
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(actor.x, feetY + 1, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
        if (image && rect && foot) {
          const scale = actor.h / (foot[1] - rect[1]);
          ctx.translate(actor.x, feetY); ctx.scale(scale * (actor.facing < 0 ? -1 : 1), scale);
          ctx.drawImage(image, rect[0], rect[1], rect[2], rect[3], rect[0] - foot[0], rect[1] - foot[1], rect[2], rect[3]);
        } else { ctx.fillStyle = '#5b574d'; ctx.fillRect(actor.x - 11, feetY - actor.h, 22, actor.h); }
        ctx.restore();
      }
      if (actor.lamp) { ctx.fillStyle = '#ffe9b0'; ctx.fillRect(actor.x + actor.facing * 15 - 2, feetY - 46, 5, 8); }
    }
    /** Dusk and night: one dark sheet over the quay, holed by its lamps and by the watch. */
    drawPortVisitLightV188(ctx, camera) {
      if (!this.isPortVisitV188()) return;
      const [tint, strength] = LIGHT[this.portLightV188()]; if (!tint) return;
      const canvas = this.portNightCanvasV188 ||= globalThis.document?.createElement?.('canvas'); if (!canvas) return;
      if (canvas.width !== 640) { canvas.width = 640; canvas.height = 360; } // half size: soft light needs no detail
      const dark = canvas.getContext('2d'); if (!dark) return;
      dark.setTransform(1, 0, 0, 1, 0, 0); dark.globalCompositeOperation = 'source-over'; dark.clearRect(0, 0, 640, 360);
      dark.fillStyle = tint; dark.fillRect(0, 0, 640, 360);
      dark.setTransform(.5, 0, 0, .5, -camera * .5, 0); dark.globalCompositeOperation = 'destination-out';
      const watch = this.portCrowdV188.filter(actor => actor.lamp).map(actor => [actor.x + actor.facing * 40, FLOOR + depthToScreenOffsetV188(actor.z) - 40, 130]);
      const lamps = [...LAMPS, ...watch, [this.player.x + this.player.w / 2, this.player.y + 50, 90]];
      for (const [x, y, radius] of lamps) {
        const glow = dark.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, `rgba(0,0,0,${.85 * strength})`); glow.addColorStop(1, 'rgba(0,0,0,0)');
        dark.fillStyle = glow; dark.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(canvas, 0, 0, 1280, 720);
      ctx.translate(-camera, 0); ctx.globalCompositeOperation = 'lighter';
      for (const [x, y, radius] of [...LAMPS, ...watch]) {
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, `rgba(255,190,110,${.16 * strength})`); glow.addColorStop(1, 'rgba(255,190,110,0)');
        ctx.fillStyle = glow; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      ctx.restore();
    }
  };
}

/** The canteen under the catwalk: trestle table 3.5 m, two burners, trays at meal times (51 px = 1 m). */
function drawCanteenV188(ctx, meal, time) {
  const x = 1276, w = 178, top = FLOOR - 40;
  ctx.save();
  ctx.fillStyle = '#3b3a34'; ctx.fillRect(x - 6, top - 74, w + 12, 5); ctx.fillStyle = '#5a5648'; ctx.fillRect(x - 6, top - 69, w + 12, 3); // shelf bolted under the catwalk
  for (let i = 0; i < 9; i++) { ctx.fillStyle = ['#7b6a45', '#6a7a70', '#84543c'][i % 3]; ctx.fillRect(x + 4 + i * 19, top - 86, 11, 12); }
  ctx.fillStyle = '#4c5052'; ctx.fillRect(x + 10, top + 5, 5, 35); ctx.fillRect(x + w - 15, top + 5, 5, 35); ctx.fillRect(x + w / 2 - 2, top + 5, 5, 35);
  ctx.fillStyle = '#6c6554'; ctx.fillRect(x, top, w, 6); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(x, top, w, 1);
  for (const px of [x + 66, x + 100]) { ctx.fillStyle = '#31363a'; ctx.fillRect(px, top - 5, 26, 5); ctx.fillStyle = '#8a8f90'; ctx.fillRect(px + 2, top - 21, 22, 16); ctx.fillStyle = '#5c6162'; ctx.fillRect(px, top - 23, 26, 3); }
  if (meal) {
    for (const px of [x + 12, x + 38, x + 134, x + 156]) { ctx.fillStyle = '#9aa09a'; ctx.fillRect(px, top - 3, 18, 3); ctx.fillStyle = '#a9793f'; ctx.fillRect(px + 3, top - 5, 7, 2); }
    ctx.strokeStyle = 'rgba(220,225,220,.22)'; ctx.lineWidth = 3; // steam
    for (const px of [x + 79, x + 113]) { ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(px + Math.sin(time * 1.6 + i * .9 + px) * 4, top - 26 - i * 7); ctx.stroke(); }
  }
  ctx.restore();
}
/** The school corner east of the catwalk: a painted panel, two crates as benches. */
function drawSchoolV188(ctx, lesson) {
  const x = 1636, y = FLOOR - 112;
  ctx.save();
  ctx.fillStyle = '#4b4438'; ctx.fillRect(x - 3, y - 3, 92, 56); ctx.fillRect(x + 6, y + 50, 4, 62); ctx.fillRect(x + 76, y + 50, 4, 62);
  ctx.fillStyle = '#1d2b27'; ctx.fillRect(x, y, 86, 50);
  ctx.strokeStyle = 'rgba(226,232,220,.75)'; ctx.lineWidth = 1.5;
  if (lesson) { ctx.beginPath(); ctx.moveTo(x + 10, y + 36); ctx.lineTo(x + 10, y + 20); ctx.lineTo(x + 20, y + 11); ctx.lineTo(x + 30, y + 20); ctx.lineTo(x + 30, y + 36); ctx.closePath(); ctx.stroke(); // a house, and a sum in crates
    for (let i = 0; i < 5; i++) ctx.strokeRect(x + 42 + (i % 3) * 13, y + 12 + Math.floor(i / 3) * 14, 9, 9); }
  else { ctx.globalAlpha = .3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 10, y + 14 + i * 11); ctx.lineTo(x + 70, y + 12 + i * 11); ctx.stroke(); } }
  ctx.restore();
}
export const PORT_VISIT_SCENE_V188 = Object.freeze({ canteen: Object.freeze([1276, 1454]), school: Object.freeze([1636, 1722]), gate: PORT_SCENE_V188.gate });
