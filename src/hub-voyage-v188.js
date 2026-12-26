// V188 spec 015 — the voyage aboard the Tantalus: the navigation table on the bridge, the player's
// hypersleep pod in the cryo bay, and the place a mid-route wake sends the player to (the stowaway).
// V192 illustrates only the physical navigation table body; its projection and
// stowaway retain native primitives (`voyage-navigation-table`, `voyage-wake-contact`).
// The pod is the cryo bay's existing open capsule, with the native ready light.
// The contacts move no actor, open no door and grant nothing: E reports the contact to the application,
// which owns the rules (`voyage-v188.js`). Same pattern as `hub-echo8-locker-v188.js`.

// Owner decision V-5 (2026-11-28): the stowaway entered on the manifest works in the vehicle bay (voyage-stowaway-v188.js).
import { drawStoryPersonV188 } from './story-people-v188.js';
import { VOYAGE_STOWAWAY_NPC_V188 } from './voyage-stowaway-v188.js';
import { voyageNavigationImageV192, drawVoyageNavigationBodyV192, resetVoyageNavigationFailuresV192 } from './voyage-navigation-art-v192.js';

export const VOYAGE_NAV_TABLE_V188 = Object.freeze({ deck: 0, roomId: 'bridge', x: 400, w: 170, h: 54, reach: 110, floorY: 624 });
// The cryo bay's capsule art stands on the room's interaction point (world x 4720, collider 188 px wide).
export const VOYAGE_POD_V188 = Object.freeze({ deck: 0, roomId: 'cryo-bay', x: 4626, w: 188, h: 58, reach: 84, floorY: 624 });
// The stowaway hides behind the vehicle lift (deck 2, vehicle bay: world x 3840 to 5120).
export const VOYAGE_SEARCH_CONTACT_V188 = Object.freeze({ deck: 2, roomId: 'vehicle-bay', x: 4040, w: 60, h: 96, reach: 90, floorY: 624 });
export const VOYAGE_HUB_SLOTS_V188 = Object.freeze({ table: 'voyage-navigation-table', search: 'voyage-wake-contact', stowaway: 'voyage-stowaway-npc' });
// Lying down in the pod and getting up from it, played by the hub sprite itself (spec 015 T022): the player's own
// costume, rotated about the feet onto the capsule's bed. Seconds; reduced motion keeps a short, still change.
export const VOYAGE_POD_POSE_V188 = Object.freeze({ lie: 1.1, rise: 1, reduced: .3, bedLift: 30 });
const easePoseV188 = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
/** Pure: how far the player lies (0 standing, 1 flat on the bed) `elapsed` seconds into a pose. */
export function podPoseAmountV188(phase, elapsed, duration) {
  const t = duration > 0 ? Math.max(0, Math.min(1, elapsed / duration)) : 1, k = easePoseV188(t);
  return phase === 'rise' ? 1 - k : phase === 'lie' ? k : 0;
}

/** Deck alert (spec 015 T024): under a crisis every room of the deck goes to its red emergency lamps; still under reduced motion. */
export function drawDeckAlertV188(ctx, room, { time = 0, reduced = false, floorY = 0, ceiling = 0, label = '' } = {}) {
  const x = room.xStart, w = room.xEnd - room.xStart; if (!(w > 0) || !(floorY > ceiling)) return false;
  const pulse = reduced ? .5 : .5 + .5 * Math.sin(time * 3.4 + x * .002), lamps = Math.max(1, Math.round(w / 640));
  ctx.save(); ctx.beginPath(); ctx.rect(x, ceiling, w, floorY - ceiling); ctx.clip();
  ctx.fillStyle = `rgba(150,16,10,${(.07 + .07 * pulse).toFixed(3)})`; ctx.fillRect(x, ceiling, w, floorY - ceiling);
  for (let i = 0; i < lamps; i++) {
    const cx = x + w * (i + .5) / lamps, y = ceiling + 34, turn = reduced ? 0 : Math.sin(time * 2.6 + i * 1.7), reach = (floorY - y) * .95, lean = turn * reach * .7;
    const beam = ctx.createLinearGradient(cx, y, cx + lean, floorY); beam.addColorStop(0, 'rgba(255,72,48,.34)'); beam.addColorStop(1, 'rgba(255,72,48,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(cx - 5, y); ctx.lineTo(cx + 5, y); ctx.lineTo(cx + lean + 90, floorY); ctx.lineTo(cx + lean - 90, floorY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#20272a'; ctx.fillRect(cx - 12, y - 14, 24, 6); ctx.fillStyle = `rgb(${Math.round(150 + 100 * pulse)},52,36)`; ctx.beginPath(); ctx.arc(cx, y - 6, 8, 0, Math.PI); ctx.fill(); // caged lamp
    ctx.strokeStyle = '#20272a'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 9, y - 8, 18, 10);
  }
  if (label) { const cx = x + w / 2, y = ceiling + 62; ctx.font = '700 11px monospace'; ctx.textAlign = 'center'; const tw = ctx.measureText(label).width + 22; ctx.fillStyle = 'rgba(24,6,5,.86)'; ctx.fillRect(cx - tw / 2, y - 12, tw, 19); ctx.fillStyle = '#ff9a86'; ctx.fillText(label, cx, y + 2); }
  ctx.restore(); return true;
}

export function withHubVoyageV188(Base) {
  if (Base.hubVoyageV188) return Base;
  return class HubVoyageV188 extends Base {
    static hubVoyageV188 = true;
    start(...args) {
      resetVoyageNavigationFailuresV192(this.propImages);
      return super.start(...args);
    }
    /** `state`: `{ podArmed, searchActive, stowawayAboard, labels: { table, pod, podArmed, search, stowaway } }`, set by the application on every save change. */
    setVoyageStateV188(state = {}) {
      this.voyageHubStateV188 = { podArmed: state.podArmed === true, searchActive: state.searchActive === true, stowawayAboard: state.stowawayAboard === true, labels: { ...(state.labels || {}) } };
    }
    /** Lies the player down in the pod (`lie`) or gets them up (`rise`). Resolves when the pose ends; never waits on a paused hub. */
    beginPodPoseV188(phase) {
      this.podPoseV188?.resolve?.();
      if (!this.running || !this.player || !['lie', 'rise'].includes(phase) || this.state?.deck !== VOYAGE_POD_V188.deck || this.currentRoom?.()?.id !== VOYAGE_POD_V188.roomId) { this.podPoseV188 = null; return Promise.resolve(false); }
      const duration = this.reducedMotion ? VOYAGE_POD_POSE_V188.reduced : VOYAGE_POD_POSE_V188[phase];
      return new Promise(resolve => {
        const pose = { phase, elapsed: 0, duration, resolve: null };
        const timer = setTimeout(() => pose.resolve?.(), (duration + .6) * 1000); // a paused or stopped hub never holds the voyage
        pose.resolve = () => { clearTimeout(timer); pose.resolve = null; if (this.podPoseV188 === pose) this.podPoseV188 = phase === 'lie' ? { ...pose, phase: 'asleep' } : null; resolve(true); };
        this.podPoseV188 = pose;
        this.player.x = VOYAGE_POD_V188.x + VOYAGE_POD_V188.w / 2 - this.player.w / 2;
        this.player.vx = 0;
      });
    }
    /** Ends any pose at once (the player stands again). */
    clearPodPoseV188() { const pose = this.podPoseV188; this.podPoseV188 = null; pose?.resolve?.(); this.podPoseV188 = null; }
    podPoseStateV188() {
      const pose = this.podPoseV188;
      return pose ? { phase: pose.phase, amount: pose.phase === 'asleep' ? 1 : podPoseAmountV188(pose.phase, pose.elapsed, pose.duration) } : null;
    }
    update(delta) {
      const pose = this.podPoseV188;
      if (!pose || !this.player) return super.update(delta);
      if (this.state?.deck !== VOYAGE_POD_V188.deck || this.currentRoom?.()?.id !== VOYAGE_POD_V188.roomId) { this.clearPodPoseV188(); return super.update(delta); }
      // Held in the pod: no walking, jumping or interaction while lying down or getting up.
      const keys = this.keys, x = VOYAGE_POD_V188.x + VOYAGE_POD_V188.w / 2 - this.player.w / 2;
      this.keys = new Set();
      try { return super.update(delta); }
      finally {
        this.keys = keys; this.player.x = x; this.player.vx = 0;
        if (pose.phase !== 'asleep') { pose.elapsed += Math.max(0, Number(delta) || 0); if (pose.elapsed >= pose.duration) pose.resolve?.(); }
      }
    }
    drawPlayer(ctx) {
      const pose = this.podPoseStateV188();
      if (!pose || !ctx || !(pose.amount > 0)) return super.drawPlayer(ctx);
      // Rotated about the feet: the head goes towards the capsule's head end, the body onto the bed.
      const k = pose.amount, cx = this.player.x + this.player.w / 2, feet = this.player.y + this.player.h;
      ctx.save();
      ctx.translate(cx + this.player.h / 2 * k, feet - VOYAGE_POD_POSE_V188.bedLift * k);
      ctx.rotate(-Math.PI / 2 * k);
      ctx.translate(-cx, -feet);
      try { return super.drawPlayer(ctx); } finally { ctx.restore(); }
    }
    voyageContactV188() {
      if (this.podPoseV188) return null;
      if (!this.running || !this.player?.alive || this.forgeSessionV141 || this.isAnnexActiveV71?.()) return null;
      if (this.onboardingActiveV84?.() && this.onboardingV84?.phase !== 'complete') return null;
      const state = this.voyageHubStateV188 || {}, room = this.currentRoom?.()?.id, center = this.player.x + this.player.w / 2;
      const near = spot => this.state?.deck === spot.deck && room === spot.roomId && Math.abs(center - (spot.x + spot.w / 2)) <= spot.reach;
      // The pod only takes the interaction when a jump waits for it: otherwise the cryo bay keeps its own station.
      if (state.podArmed && near(VOYAGE_POD_V188)) return { action: 'voyage:pod', roomId: VOYAGE_POD_V188.roomId };
      if (state.searchActive && near(VOYAGE_SEARCH_CONTACT_V188)) return { action: 'voyage:wake-search', roomId: VOYAGE_SEARCH_CONTACT_V188.roomId };
      if (state.stowawayAboard && !state.searchActive && near(VOYAGE_STOWAWAY_NPC_V188)) return { action: 'voyage:stowaway', roomId: VOYAGE_STOWAWAY_NPC_V188.roomId };
      if (near(VOYAGE_NAV_TABLE_V188)) return { action: 'voyage:navigation', roomId: VOYAGE_NAV_TABLE_V188.roomId };
      return null;
    }
    // The hub's own prompt line and E both read the nearest interaction: a voyage contact is one.
    nearestInteraction() {
      if (this.podPoseV188) return null;
      const contact = this.voyageContactV188();
      if (!contact) return super.nearestInteraction();
      const labels = this.voyageHubStateV188?.labels || {};
      const description = contact.action === 'voyage:pod' ? labels.podArmed : contact.action === 'voyage:wake-search' ? labels.search : contact.action === 'voyage:stowaway' ? labels.stowaway : labels.table;
      // Playthrough 2026-11-28: the hub draws a station prompt only for a priority contact (>= 100, hub-v52-runtime.js);
      // without it E worked at the pod but no prompt was shown. Same priority as the opening contacts, own bounds.
      const spot = contact.action === 'voyage:pod' ? VOYAGE_POD_V188 : contact.action === 'voyage:wake-search' ? VOYAGE_SEARCH_CONTACT_V188 : contact.action === 'voyage:stowaway' ? VOYAGE_STOWAWAY_NPC_V188 : VOYAGE_NAV_TABLE_V188;
      const interactionBounds = { x: spot.x + spot.w / 2 - spot.reach, y: spot.floorY - spot.h, w: spot.reach * 2, h: spot.h };
      return { id: contact.action, roomId: contact.roomId, kind: 'voyage', action: contact.action, description: description || contact.action,
        interactionPriority: 110, interactionBounds };
    }
    // Playthrough 2026-11-28: at the stowaway search spot the line still read « E — ENTRER DANS SOUTE · LOGISTIQUE »
    // (annex door next to it) while E ran the search. The prompt follows interact(): a voyage contact comes first.
    statusPrompt() {
      const contact = !this.podPoseV188 && this.voyageContactV188();
      if (!contact || this.enemies?.some?.(enemy => enemy.alive)) return super.statusPrompt();
      return `E — ${this.nearestInteraction().description}`;
    }
    interact() {
      if (this.podPoseV188) return; // lying in the pod: E does nothing until the player stands
      const contact = this.voyageContactV188();
      if (contact) { this.onAction?.({ ...contact, deck: this.state.deck }); return; }
      return super.interact();
    }
    // Drawn with the room props, before crew and player, so actors pass in front.
    drawInteractionProp(ctx, room) {
      const result = super.drawInteractionProp(ctx, room);
      if (!ctx || this.forgeSessionV141) return result;
      const state = this.voyageHubStateV188 || {}, deck = this.state?.deck;
      if (this.crisis?.active && room) {
        const at = this.crisis.spawnDeckV188 ?? this.crisis.deckV188, here = at == null || at === deck;
        drawDeckAlertV188(ctx, room, { time: this.animationTime || 0, reduced: Boolean(this.reducedMotion), floorY: VOYAGE_NAV_TABLE_V188.floorY, ceiling: 120, label: here ? 'ALERTE DE PONT · CONFINEMENT' : `ALERTE · PONT ${at + 1}` });
      }
      ctx.save();
      if (room?.id === VOYAGE_NAV_TABLE_V188.roomId && deck === VOYAGE_NAV_TABLE_V188.deck) {
        const { x, w, h, floorY } = VOYAGE_NAV_TABLE_V188, top = floorY - h;
        const image = voyageNavigationImageV192(this.propImages, this.ImageCtor);
        if (!drawVoyageNavigationBodyV192(ctx, image, VOYAGE_NAV_TABLE_V188)) {
        ctx.fillStyle = '#16242a'; ctx.fillRect(x + 14, top + 14, w - 28, h - 14); // pedestal
        ctx.fillStyle = '#22363d'; ctx.fillRect(x, top, w, 16); // table top
        ctx.strokeStyle = '#3e5a62'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, top + 1, w - 2, 14);
        }
        // Keep the native overlay's starting Canvas state after either body.
        ctx.strokeStyle = '#3e5a62'; ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(141,240,176,.16)'; ctx.beginPath(); ctx.moveTo(x + 18, top); ctx.lineTo(x + w - 18, top); ctx.lineTo(x + w - 44, top - 46); ctx.lineTo(x + 44, top - 46); ctx.closePath(); ctx.fill(); // projection
        ctx.fillStyle = '#fff2c8'; for (let i = 0; i < 7; i++) ctx.fillRect(x + 50 + (i * 37) % (w - 100), top - 40 + (i * 17) % 34, 2, 2); // stars
        ctx.strokeStyle = '#8df0b0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 62, top - 14); ctx.lineTo(x + w - 66, top - 34); ctx.stroke(); // plotted course
      }
      if (state.podArmed && room?.id === VOYAGE_POD_V188.roomId && deck === VOYAGE_POD_V188.deck) {
        // A ready light under the existing capsule: the jump is confirmed, the pod waits.
        const { x, w, floorY } = VOYAGE_POD_V188;
        ctx.fillStyle = 'rgba(141,240,176,.85)'; ctx.fillRect(x + 24, floorY - 4, w - 48, 3);
        ctx.fillStyle = '#8df0b0'; ctx.font = '700 10px monospace'; ctx.textAlign = 'center'; ctx.fillText(state.labels?.pod || 'CAISSON PRÊT', x + w / 2, floorY - 116);
      }
      if (state.searchActive && room?.id === VOYAGE_SEARCH_CONTACT_V188.roomId && deck === VOYAGE_SEARCH_CONTACT_V188.deck) {
        const { x, w, h, floorY } = VOYAGE_SEARCH_CONTACT_V188, top = floorY - h;
        // Crouched behind a freight crate: the picture is lowered and cut at the crate's top edge.
        ctx.save(); ctx.beginPath(); ctx.rect(x - 60, top - 60, 150, floorY - 46 - top + 60); ctx.clip();
        if (!drawStoryPersonV188(ctx, 'ilan-varga', { x: x + 6, feetY: floorY + 18, facing: this.player && this.player.x < x ? -1 : 1, time: this.animationTime || 0, reduced: Boolean(this.reducedMotion) })) {
          ctx.fillStyle = '#0c1010'; ctx.beginPath(); ctx.ellipse(x + 6, top + 42, 11, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 8, top + 52, 28, 40); // shape while the picture loads
        }
        ctx.restore();
        const crate = ctx.createLinearGradient(0, floorY - 48, 0, floorY); crate.addColorStop(0, '#6a6b58'); crate.addColorStop(.12, '#4b4d40'); crate.addColorStop(1, '#25281f');
        ctx.fillStyle = crate; ctx.fillRect(x - 38, floorY - 48, 84, 48); ctx.fillStyle = '#1b1e18'; for (const at of [-24, 28]) ctx.fillRect(x + at, floorY - 48, 6, 48); // freight crate, strapped
        ctx.strokeStyle = '#14170f'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 38, floorY - 48, 84, 48); ctx.beginPath(); ctx.moveTo(x - 38, floorY - 36); ctx.lineTo(x + 46, floorY - 36); ctx.stroke();
        ctx.fillStyle = '#b9a35c'; ctx.fillRect(x - 10, floorY - 28, 28, 12); ctx.fillStyle = '#2a2414'; ctx.font = '700 7px monospace'; ctx.textAlign = 'center'; ctx.fillText('MÉRIDIEN', x + 4, floorY - 19, 26);
      }
      if (state.stowawayAboard && !state.searchActive && room?.id === VOYAGE_STOWAWAY_NPC_V188.roomId && deck === VOYAGE_STOWAWAY_NPC_V188.deck) {
        // Slot `voyage-stowaway-npc`: the volunteer at work by the lift, in colony overalls (a body of the wardrobe; the drawn shape stands in while it loads).
        const { x, w, h, floorY } = VOYAGE_STOWAWAY_NPC_V188, top = floorY - h, cx = x + w / 2;
        if (!drawStoryPersonV188(ctx, 'ilan-varga', { x: cx, feetY: floorY, facing: this.player && this.player.x + this.player.w / 2 < cx ? -1 : 1, time: this.animationTime || 0, reduced: Boolean(this.reducedMotion) })) {
        ctx.fillStyle = '#3a3428'; ctx.fillRect(cx - 12, top + 26, 24, 40); // overalls
        ctx.fillStyle = '#2a2620'; ctx.fillRect(cx - 11, top + 66, 9, 26); ctx.fillRect(cx + 2, top + 66, 9, 26); // legs
        ctx.fillStyle = '#b08a68'; ctx.beginPath(); ctx.arc(cx, top + 14, 11, 0, Math.PI * 2); ctx.fill(); // head
        ctx.fillStyle = '#5a4b36'; ctx.fillRect(cx + 12, top + 40, 22, 6); // grease gun
        }
        ctx.fillStyle = '#d0ae61'; ctx.font = '700 10px monospace'; ctx.textAlign = 'center'; ctx.fillText(state.labels?.stowawayName || 'ILAN VARGA', cx, top - 8);
      }
      ctx.restore();
      return result;
    }
  };
}
