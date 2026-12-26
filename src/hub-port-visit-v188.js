// V188 spec 020 — the visit to Port-Méridien (bible §43.3). Outermost hub layer: it replays the finished quay
// of `hub-port-meridien-v90.js` (same floor, props, colliders, shop) with the hour of the ship's clock and the
// inhabitants of `port-life-v188.js`. The quay's own mission state is neither read nor written, nothing is saved.
import { figureViewV188, drawTurnedFigureV188 } from './figure-turn-v188.js';
import { residentFrameV188 } from './port-resident-looks-v188.js';
import { HubGame as PlayerRenderer } from './hub-game.js';
import { HubGame as PhysicalHub } from './hub-v71-runtime.js';
import { createPortMeridienV90, PORT_RECEIPT_V90, PORT_CIVILIANS_SAFE_V188 } from './port-meridien-v90.js';
import { PORT_SCENE_V188 } from './hub-port-meridien-v90.js';
import { depthToScreenOffsetV188 } from './hub-depth-rooms-v188.js';
import { PROLOGUE_ART_V188, PROLOGUE_ART_SOURCE_RECTS_V188, PROLOGUE_ART_ANCHORS_V188 } from './prologue-art-v188.js';
import { AsphodeleHubAssetLoaderV188, drawAsphodeleActorV188 } from './asphodele-hub-slots-v188.js';
import { PORT_PHASES_V188, portPhaseV188, portClockTextV188, createPortCrowdV188, stepPortCrowdV188, nearestPortResidentV188, getPortResidentV188, portVisitTextV188 } from './port-life-v188.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { getPortBuildingV188, portDoorV188, PORT_PLAN_ENTRY_V188, PORT_PLAN_SPEED_V188, PORT_PLAN_SCALE_V188, createPortGridV188, createPortPlanCrowdV188, portPlanBlocksV188, portPlanContactV188, portPlanTextV188, stepPortPlanCrowdV188, stepPortWalkerV188 } from './port-plan-v188.js';
import { PORT_PLAN_WORLD_PX_V188, drawPortPlanHudV188, drawPortPlanLightV188, drawPortPlanRainV188, drawPortPlanV188, portPlanToScreenV188 } from './port-plan-art-v188.js';
import { PORT_INTERIORS_V188, createPortInteriorCrowdV188, portInteriorContactV188, portInteriorDepthRoomV188, portInteriorGeometryV188, portInteriorStateV188 } from './port-interiors-v188.js';
import { createPortInteriorArtV188 } from './port-interiors-art-v188.js';

export const PORT_VISIT_RETURN_X_V188 = 188, PORT_VISIT_BOARD_X_V188 = 2310, PORT_VISIT_POST_REACH_V188 = 60;
export const PORT_VISIT_COLONY_X_V188 = 2474; // the passage up to the colony, at the east end of the quay
const PLAN_FIGURE = PORT_PLAN_SCALE_V188 * .82 / 51 * 1.12; // the quay's figures (51 px a metre) on the plan, slightly enlarged to stay readable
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
      this.portPlanV188 = this.portInteriorV188 = null; this.portPlanViewV188 = visit?.plan || null;
      this.portCrowdV188 = visit ? createPortCrowdV188(visit.hour) : null;
      if (visit) this.preloadPortVisitV188();
      super.start(state, visit ? { ...options, openingV88: { ...options.openingV88, phase: 'ready' }, onboardingV84: { ...options.onboardingV84, phase: 'complete' },
        portMeridienV90: finishedQuay(), asphodeleSaveViewV188: null } : options);
      if (visit && !this.isPortMeridienV90?.()) this.portVisitV188 = this.portCrowdV188 = this.portPlanViewV188 = null; // a Forge session never lands here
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
      if (this.isPortPlanV188()) { const contact = portPlanContactV188(this.portPlanV188.marine, this.portPlanV188.crowd, this.portPlanV188.view, language());
        return contact?.person ? { ...contact, description: `${portVisitTextV188('talk', language())} ${getPortResidentV188(contact.person).name.toUpperCase()}` } : contact; }
      if (this.isPortInteriorV188()) { const { x, y, w, h, depthZ, grounded, climbing } = this.player;
        return grounded && !climbing ? portInteriorContactV188(this.portInteriorV188.id, { x: x + w / 2, y: y + h, z: Number(depthZ) || 0 }, this.portInteriorV188.crowd, language()) : null; }
      if (!this.isPortVisitV188() || !this.player?.grounded || this.player.climbing || this.player.y + this.player.h < FLOOR - 5) return null;
      const marine = { x: this.player.x + this.player.w / 2, z: Number(this.player.depthZ) || 0 };
      const actor = nearestPortResidentV188(this.portCrowdV188, marine);
      if (actor) return { action: `port-visit:talk:${actor.id}`, description: `${portVisitTextV188('talk', language())} ${getPortResidentV188(actor.id).name.toUpperCase()}` };
      if (Math.abs(marine.x - PORT_VISIT_RETURN_X_V188) <= PORT_VISIT_POST_REACH_V188) return { action: 'port-visit:return', description: portVisitTextV188('back', language()) };
      if (Math.abs(marine.x - PORT_VISIT_BOARD_X_V188) <= PORT_VISIT_POST_REACH_V188 && marine.z >= -24) return { action: 'port-visit:board', description: portVisitTextV188('board', language()) };
      if (this.portPlanViewV188 && Math.abs(marine.x - PORT_VISIT_COLONY_X_V188) <= PORT_VISIT_POST_REACH_V188) return { action: 'port-visit:colony', description: portPlanTextV188('enter', language()) };
      return null;
    }
    // —— The colony on the ground plane (spec 026): same visit, other camera ——
    isPortPlanV188() { return Boolean(this.portPlanV188 && !this.portInteriorV188 && this.isPortVisitV188()); }
    enterPortPlanV188() {
      if (!this.portPlanViewV188 || this.isPortPlanV188()) return false;
      const view = this.portPlanViewV188, blocks = portPlanBlocksV188(view), grid = createPortGridV188(blocks);
      this.portPlanV188 = { view, blocks, crowd: createPortPlanCrowdV188(view, grid), cache: new Map(), marine: { x: PORT_PLAN_ENTRY_V188.x, y: PORT_PLAN_ENTRY_V188.y - 1.2, facing: 1, moving: false }, camera: null,
        quay: { x: this.player.x, depthZ: this.player.depthZ, facing: this.player.facing } };
      this.keys.clear(); this.statusKey = ''; this.emitStatus(); return true;
    }
    leavePortPlanV188() {
      if (!this.portPlanV188) return false; const { quay } = this.portPlanV188;
      Object.assign(this.player, { x: quay.x, depthZ: quay.depthZ, facing: -1, vx: 0 }); this.portPlanV188 = null; this.keys.clear(); this.statusKey = ''; this.emitStatus(); return true;
    }
    // —— The five interiors (T2606): the hub's own side-on locomotion in another section; the plan waits outside ——
    isPortInteriorV188() { return Boolean(this.portInteriorV188 && this.isPortVisitV188()); }
    enterPortInteriorV188(id) {
      const place = PORT_INTERIORS_V188[id]; if (!place || !this.isPortPlanV188()) return false;
      const { view } = this.portPlanV188, state = portInteriorStateV188(id, view);
      this.portInteriorV188 = { id, state, crowd: createPortInteriorCrowdV188(id, view), geometry: portInteriorGeometryV188(id), age: 0,
        art: createPortInteriorArtV188(id, state, { light: this.portLightV188(), phase: this.portVisitV188.phase, language: language() }) };
      this.placePortMarineV188(place.exit + 34, 1); this.annexCameraV71.x = 0; return true;
    }
    leavePortInteriorV188() {
      if (!this.portInteriorV188) return false; const door = portDoorV188(getPortBuildingV188(this.portInteriorV188.id));
      this.portInteriorV188 = null; Object.assign(this.portPlanV188.marine, { x: door.x, y: door.y, moving: false }); this.placePortMarineV188(PORT_VISIT_COLONY_X_V188, 1); return true;
    }
    placePortMarineV188(center, facing) {
      Object.assign(this.player, { x: center - this.player.w / 2, y: FLOOR - this.player.h, depthZ: -30, facing, vx: 0, vy: 0, grounded: true, climbing: false, crouching: false });
      this.keys.clear(); this.jumpQueued = 0; this.statusKey = ''; this.emitStatus();
    }
    currentAnnexV71() { return this.isPortInteriorV188() ? this.portInteriorV188.geometry : super.currentAnnexV71?.(); }
    depthRoomV188() { return this.isPortInteriorV188() ? portInteriorDepthRoomV188(this.portInteriorV188.id) : super.depthRoomV188?.() ?? null; }
    depthLadderV188() { if (!this.isPortInteriorV188()) return super.depthLadderV188?.() ?? null; const x = this.player.x + this.player.w / 2; return this.portInteriorV188.geometry.ladders.find(entry => x >= entry.x - 6 && x <= entry.x + entry.w + 6) || null; }
    portArmoryShopContactV169() { return this.isPortInteriorV188() ? null : super.portArmoryShopContactV169?.() ?? null; }
    stepPortPlanV188(delta) {
      const dt = Math.max(0, Math.min(.1, Number(delta) || 0)), plan = this.portPlanV188, held = this.keys, on = (...codes) => codes.some(code => held.has(code));
      this.animationTime += dt; const dx = Number(on('KeyD', 'ArrowRight')) - Number(on('KeyA', 'ArrowLeft')), dy = Number(on('KeyS', 'ArrowDown')) - Number(on('KeyW', 'ArrowUp')), run = on('ShiftLeft', 'ShiftRight');
      const next = stepPortWalkerV188(plan.marine, { dx, dy, run }, dt, plan.blocks), speed = dt ? next.walked / dt : 0; Object.assign(plan.marine, { x: next.x, y: next.y, moving: speed > .3 }); if (dx) plan.marine.facing = dx; plan.marine.view = figureViewV188(dx, dy, plan.marine.view); if (plan.marine.moving) plan.marine.phase = (plan.marine.phase || 0) + next.walked * 4.2;
      // The figure's own stride follows the metres walked, whatever the direction.
      const facing = plan.marine.facing; Object.assign(this.player, { facing, vx: plan.marine.moving ? facing * speed * 270 / PORT_PLAN_SPEED_V188.walk : 0, vy: 0, grounded: true, climbing: false, crouching: false }); this.player.x += facing * next.walked * 51;
      stepPortPlanCrowdV188(plan.crowd, dt, plan.marine); this.emitStatus();
    }
    portContactV90() { return this.isPortVisitV188() ? false : super.portContactV90?.() ?? false; }
    nearestInteraction() { return this.isPortVisitV188() ? this.portVisitContactV188() : super.nearestInteraction(); }
    interact() {
      if (!this.isPortVisitV188()) return super.interact();
      if (!this.running || !this.player.alive) return false;
      const contact = this.portVisitContactV188();
      if (contact?.action === 'port-visit:colony') return this.enterPortPlanV188();
      if (contact?.action === 'port-visit:quay') return this.leavePortPlanV188();
      if (contact?.action.startsWith('port-visit:inside:')) return this.enterPortInteriorV188(contact.action.slice(18));
      if (contact?.action === 'port-visit:outside') return this.leavePortInteriorV188();
      if (contact) { this.onAction?.(contact); return true; }
      if (this.isPortPlanV188()) return false;
      return super.interact(); // the ladder and the open shop keep their own contact
    }
    submitPortV90(action) { return this.isPortVisitV188() ? true : super.submitPortV90(action); }
    persist() { return this.isPortVisitV188() ? undefined : super.persist(); }
    setControl(control, active) {
      if (this.isPortPlanV188() && ['up', 'down'].includes(control)) { const code = control === 'up' ? 'KeyW' : 'KeyS'; if (active) this.keys.add(code); else this.keys.delete(code); return; }
      return super.setControl(control, active);
    }
    update(delta) {
      if (this.isPortPlanV188()) { if (this.running && this.player) this.stepPortPlanV188(delta); return; }
      super.update(delta);
      if (this.isPortInteriorV188()) { const inside = this.portInteriorV188; if (this.running && this.player) { inside.age += Math.max(0, Number(delta) || 0); stepPortCrowdV188(inside.crowd, delta, { x: this.player.x + this.player.w / 2, z: Number(this.player.depthZ) || 0 }); } return; }
      if (this.isPortVisitV188() && this.running && this.player) stepPortCrowdV188(this.portCrowdV188, delta, { x: this.player.x + this.player.w / 2, z: Number(this.player.depthZ) || 0 });
    }
    statusPrompt() {
      if (!this.isPortVisitV188()) return super.statusPrompt();
      const contact = this.portVisitContactV188();
      if (contact) return `E · ${contact.description}`;
      if (this.isPortPlanV188()) return portPlanTextV188('idle', language());
      const inherited = super.statusPrompt();
      return !inherited || /^A\/D /.test(inherited) ? portVisitTextV188('idle', language()) : inherited;
    }
    emitStatus() {
      if (!this.isPortVisitV188()) return super.emitStatus();
      if (!this.player) return;
      const lang = language();
      this.onStatus({ deck: this.state.deck, deckName: portVisitTextV188('ground', lang), roomId: this.isPortInteriorV188() ? this.portInteriorV188.geometry.id : 'port-meridien-quay', roomName: this.isPortInteriorV188() ? getPortBuildingV188(this.portInteriorV188.id).name[lang] : this.isPortPlanV188() ? portPlanTextV188('room', lang) : portVisitTextV188('room', lang),
        health: this.player.health, threats: 0, prompt: this.statusPrompt(), route: { source: 'PORT-MÉRIDIEN', nodeCount: 1 } });
    }
    getSnapshot() {
      if (!this.isPortVisitV188()) return super.getSnapshot();
      if (this.isPortInteriorV188()) { const { id, state, crowd } = this.portInteriorV188; return { ...super.getSnapshot(), portInteriorV188: { id, ...state, people: crowd.map(actor => actor.id) } }; }
      const plan = this.portPlanV188; if (plan) return { ...super.getSnapshot(), portPlanV188: { x: plan.marine.x, y: plan.marine.y, people: plan.crowd.length } };
      return { ...super.getSnapshot(), portVisitV188: { ...this.portVisitV188, residents: this.portCrowdV188.map(({ id, x, z, moving }) => ({ id, x: Math.round(x), z, moving })) } };
    }

    draw() {
      if (this.isPortInteriorV188()) return this.drawPortInteriorV188();
      if (!this.isPortPlanV188()) return super.draw();
      if (!this.ctx || !this.player) return;
      const ctx = this.ctx, plan = this.portPlanV188, light = this.portLightV188(), time = this.animationTime || 0, reduced = Boolean(this.reducedMotion), lang = language(), at = portPlanToScreenV188(plan.marine.x, plan.marine.y), { w, h } = PORT_PLAN_WORLD_PX_V188;
      const camera = plan.camera = { x: Math.round(Math.max(0, Math.min(w - 1280, at.x - 640))), y: Math.round(Math.max(0, Math.min(h - 720 + 60, at.y - 390))) };
      ctx.save(); ctx.clearRect(0, 0, 1280, 720); ctx.fillStyle = '#0a0d0e'; ctx.fillRect(0, 0, 1280, 720);
      const figure = (px, py, draw) => { ctx.save(); ctx.translate(px, py); ctx.scale(PLAN_FIGURE, PLAN_FIGURE); draw(); ctx.restore(); };
      const actors = [...plan.crowd.map(actor => ({ x: actor.x, y: actor.y, draw: (c, px, py) => figure(px, py, () => { if (!this.drawPortTurnedV188(c, actor)) this.drawPortFigureV188(c, actor, 0, 0); }) })), { x: plan.marine.x, y: plan.marine.y, draw: (c, px, py) => figure(px, py, () => { if (!this.drawPortMarineTurnedV188(c, plan.marine)) this.drawPortMarineProfileV188(c); }) }];
      drawPortPlanV188(ctx, plan, { camera, light, time, reduced, marine: plan.marine, actors });
      drawPortPlanLightV188(ctx, plan, { camera, light, marine: plan.marine, carriers: plan.crowd.filter(actor => actor.lamp).map(actor => [actor.x + actor.facing * .8, actor.y]) });
      if (Math.floor(plan.view.day) % 3 !== 0) drawPortPlanRainV188(ctx, camera, time, reduced);
      drawPortPlanHudV188(ctx, plan, { marine: plan.marine, title: portPlanTextV188('title', lang), line: this.portVisitHeaderV188().line, language: lang });
      this.drawSinglePromptV71(ctx, this.statusPrompt()); ctx.restore();
    }

    drawPortInteriorV188() {
      if (!this.ctx || !this.player) return;
      const ctx = this.ctx, { id, art, crowd, age } = this.portInteriorV188, camera = this.annexCameraV71.x, time = this.animationTime || 0, still = Boolean(this.reducedMotion), lang = language();
      const items = crowd.map(actor => ({ z: actor.z, draw: () => this.drawPortFigureV188(ctx, actor, actor.x, FLOOR + depthToScreenOffsetV188(actor.z) + (actor.seated ? actor.h < 70 ? 8 : 21 : 0)) }));
      items.push({ z: Number(this.player.depthZ) || 0, draw: () => { const offset = depthToScreenOffsetV188(this.player.depthZ); this.player.y += offset; try { PlayerRenderer.prototype.drawPlayer.call(this, ctx); } finally { this.player.y -= offset; } } });
      ctx.save(); ctx.clearRect(0, 0, 1280, 720);
      art.draw(ctx, { camera, time, still, items, images: this.portImagesV90, sky: this.portLightV188() === 'day' ? null : this.portVisitImageV188(NIGHT_SKY), rain: Math.floor(this.portPlanViewV188.day) % 3 !== 0 });
      ctx.fillStyle = 'rgba(2,9,12,.90)'; ctx.fillRect(18, 18, 620, 66); ctx.font = '700 18px ui-monospace, monospace'; ctx.fillStyle = '#dce9dd'; ctx.fillText(`PORT-MÉRIDIEN // ${getPortBuildingV188(id).name[lang]}`, 34, 45);
      ctx.font = '600 13px ui-monospace, monospace'; ctx.fillStyle = '#edcf92'; ctx.fillText(this.portVisitHeaderV188().line, 34, 69);
      ctx.save(); if (this.player.y + this.player.h + depthToScreenOffsetV188(this.player.depthZ) >= 650) ctx.translate(0, 102 - 662); PhysicalHub.prototype.drawSinglePromptV71.call(this, ctx, this.statusPrompt()); ctx.restore();
      if (age < .3 && !still) { ctx.fillStyle = `rgba(0,0,0,${1 - age / .3})`; ctx.fillRect(0, 0, 1280, 720); } ctx.restore();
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
      if (this.portPlanViewV188) drawColonyPassageV188(ctx, language(), this.portLightV188() !== 'day');
    }
    portVisitItemsV188(ctx) {
      if (!this.isPortVisitV188()) return null;
      return this.portCrowdV188.map(actor => ({ z: actor.z, draw: () => this.drawPortResidentV188(ctx, actor) }));
    }
    drawPortResidentV188(ctx, actor) { this.drawPortFigureV188(ctx, actor, actor.x, FLOOR + depthToScreenOffsetV188(actor.z)); }
    drawPortMarineProfileV188(c) { c.translate(-(this.player.x + this.player.w / 2), -(this.player.y + this.player.h)); PlayerRenderer.prototype.drawPlayer.call(this, c); }
    drawPortMarineTurnedV188(ctx, { view = 'side', facing, phase = 0, moving }) {
      const { player } = this, key = `marine|${player.currentWeaponId || player.weaponId || ''}|${JSON.stringify(player.appearance || this.appearanceV126 || null)}`;
      return drawTurnedFigureV188(ctx, key, c => { const { facing: way, vx } = player; Object.assign(player, { facing: 1, vx: 0 }); try { this.drawPortMarineProfileV188(c); } finally { Object.assign(player, { facing: way, vx }); } }, { view, facing, phase, moving: moving && !this.reducedMotion, now: this.animationTime || 0 });
    }
    drawPortTurnedV188(ctx, actor) {
      const still = { ...actor, facing: 1, moving: false, lamp: false }; if (!drawTurnedFigureV188(ctx, `${actor.id || ''}|${actor.art}`, c => this.drawPortFigureV188(c, still, 0, 0), { view: actor.view, facing: actor.facing, phase: actor.phase, moving: actor.moving && !this.reducedMotion, now: this.animationTime || 0 })) return false;
      if (actor.lamp && !actor.view.startsWith('back')) { ctx.fillStyle = '#ffe9b0'; ctx.fillRect(actor.facing * 13 - 2, -40, 5, 8); } return true;
    }
    drawPortFigureV188(ctx, actor, x, feetY) {
      let ready = true; // false: a stand-in was drawn, the picture is not there yet
      if (actor.art.startsWith('asph-npc-')) {
        ready = drawAsphodeleActorV188(ctx, this.portVisitLoaderV188, actor.art, x, feetY, { facing: actor.facing, phase: actor.phase, moving: actor.moving, still: Boolean(this.reducedMotion), dressed: (image, fit, frame) => residentFrameV188(actor.id || actor.art, image, fit, frame) }) !== 'primitive';
      } else {
        const image = this.portVisitImageV188(actor.art), rect = PROLOGUE_ART_SOURCE_RECTS_V188[actor.art], foot = PROLOGUE_ART_ANCHORS_V188[actor.art]?.foot;
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, feetY + 1, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
        if (image && rect && foot) {
          const scale = actor.h / (foot[1] - rect[1]);
          ctx.translate(x, feetY); ctx.scale(scale * (actor.facing < 0 ? -1 : 1), scale);
          ctx.drawImage(image, rect[0], rect[1], rect[2], rect[3], rect[0] - foot[0], rect[1] - foot[1], rect[2], rect[3]);
        } else { ready = false; ctx.fillStyle = '#5b574d'; ctx.fillRect(x - 11, feetY - actor.h, 22, actor.h); }
        ctx.restore();
      }
      if (actor.lamp) { ctx.fillStyle = '#ffe9b0'; ctx.fillRect(x + actor.facing * 15 - 2, feetY - 46, 5, 8); }
      return ready;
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

/** East end of the quay: an open passage in the port wall, steps going up to the colony (51 px = 1 m). */
function drawColonyPassageV188(ctx, lang, night) {
  const x = PORT_VISIT_COLONY_X_V188, w = 138, h = 148, top = FLOOR - h;
  ctx.save(); ctx.fillStyle = '#4b5051'; ctx.fillRect(x - w / 2 - 14, top - 16, w + 28, h + 16); ctx.fillStyle = '#6a6f6e'; ctx.fillRect(x - w / 2 - 14, top - 16, w + 28, 4); ctx.fillStyle = night ? '#1a2027' : '#59656a'; ctx.fillRect(x - w / 2, top, w, h);
  for (let i = 0; i < 9; i++) { const k = i / 9; ctx.fillStyle = `rgb(${96 - i * 6},${98 - i * 6},${94 - i * 6})`; ctx.fillRect(x - w / 2 + k * 22, FLOOR - 9 - i * 9, w - k * 44, 9); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - w / 2 + k * 22, FLOOR - 2 - i * 9, w - k * 44, 2); }
  for (let i = 0; i < 11; i++) { ctx.fillStyle = i % 2 ? '#c99c37' : '#1f2121'; ctx.fillRect(x - w / 2 - 14 + i * 15.1, top - 12, 15.1, 6); }
  ctx.fillStyle = '#ffe2ae'; ctx.fillRect(x - 26, top + 4, 52, 4); ctx.font = '700 12px ui-monospace, monospace'; ctx.textAlign = 'center'; const label = lang === 'en' ? 'COLONY' : 'COLONIE'; ctx.fillStyle = '#071015'; ctx.fillRect(x - 40, top - 42, 80, 22); ctx.fillStyle = '#edcf92'; ctx.fillText(label, x, top - 26); ctx.restore();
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
