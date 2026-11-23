// V188 spec 015 — the voyage aboard the Tantalus: the navigation table on the bridge, the player's
// hypersleep pod in the cryo bay, and the place a mid-route wake sends the player to (the stowaway).
// Three contacts drawn with primitives behind named slots (`voyage-navigation-table`,
// `voyage-hypersleep-pod`, `voyage-wake-contact`); no bitmap. They move no actor, open no door and
// grant nothing: E reports the contact to the application, which owns the rules (`voyage-v188.js`).
// Same pattern as `hub-echo8-locker-v188.js`.

export const VOYAGE_NAV_TABLE_V188 = Object.freeze({ deck: 0, roomId: 'bridge', x: 400, w: 170, h: 54, reach: 110, floorY: 624 });
export const VOYAGE_POD_V188 = Object.freeze({ deck: 0, roomId: 'cryo-bay', x: 4300, w: 150, h: 58, reach: 100, floorY: 624 });
// The stowaway hides behind the vehicle lift (deck 2, vehicle bay: world x 3840 to 5120).
export const VOYAGE_SEARCH_CONTACT_V188 = Object.freeze({ deck: 2, roomId: 'vehicle-bay', x: 4040, w: 60, h: 96, reach: 90, floorY: 624 });
export const VOYAGE_HUB_SLOTS_V188 = Object.freeze({ table: 'voyage-navigation-table', pod: 'voyage-hypersleep-pod', search: 'voyage-wake-contact' });

export function withHubVoyageV188(Base) {
  if (Base.hubVoyageV188) return Base;
  return class HubVoyageV188 extends Base {
    static hubVoyageV188 = true;
    /** `state`: `{ podArmed, searchActive, labels: { table, pod, podArmed, search } }`, set by the application on every save change. */
    setVoyageStateV188(state = {}) {
      this.voyageHubStateV188 = { podArmed: state.podArmed === true, searchActive: state.searchActive === true, labels: { ...(state.labels || {}) } };
    }
    voyageContactV188() {
      if (!this.running || !this.player?.alive || this.forgeSessionV141 || this.isAnnexActiveV71?.()) return null;
      if (this.onboardingActiveV84?.() && this.onboardingV84?.phase !== 'complete') return null;
      const state = this.voyageHubStateV188 || {}, room = this.currentRoom?.()?.id, center = this.player.x + this.player.w / 2;
      const near = spot => this.state?.deck === spot.deck && room === spot.roomId && Math.abs(center - (spot.x + spot.w / 2)) <= spot.reach;
      // The pod only takes the interaction when a jump waits for it: otherwise the cryo bay keeps its own station.
      if (state.podArmed && near(VOYAGE_POD_V188)) return { action: 'voyage:pod', roomId: VOYAGE_POD_V188.roomId };
      if (state.searchActive && near(VOYAGE_SEARCH_CONTACT_V188)) return { action: 'voyage:wake-search', roomId: VOYAGE_SEARCH_CONTACT_V188.roomId };
      if (near(VOYAGE_NAV_TABLE_V188)) return { action: 'voyage:navigation', roomId: VOYAGE_NAV_TABLE_V188.roomId };
      return null;
    }
    interact() {
      const contact = this.voyageContactV188();
      if (contact) { this.onAction?.({ ...contact, deck: this.state.deck }); return; }
      return super.interact();
    }
    // Drawn with the room props, before crew and player, so actors pass in front.
    drawInteractionProp(ctx, room) {
      const result = super.drawInteractionProp(ctx, room);
      if (!ctx || this.forgeSessionV141) return result;
      const state = this.voyageHubStateV188 || {}, deck = this.state?.deck, contact = this.voyageContactV188()?.action, labels = state.labels || {};
      const label = (text, x, y) => { ctx.fillStyle = '#8df0b0'; ctx.font = '11px monospace'; ctx.textAlign = 'center'; ctx.fillText(text, x, y); };
      ctx.save();
      if (room?.id === VOYAGE_NAV_TABLE_V188.roomId && deck === VOYAGE_NAV_TABLE_V188.deck) {
        const { x, w, h, floorY } = VOYAGE_NAV_TABLE_V188, top = floorY - h;
        ctx.fillStyle = '#16242a'; ctx.fillRect(x + 14, top + 14, w - 28, h - 14); // pedestal
        ctx.fillStyle = '#22363d'; ctx.fillRect(x, top, w, 16); // table top
        ctx.strokeStyle = '#3e5a62'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, top + 1, w - 2, 14);
        ctx.fillStyle = 'rgba(141,240,176,.16)'; ctx.beginPath(); ctx.moveTo(x + 18, top); ctx.lineTo(x + w - 18, top); ctx.lineTo(x + w - 44, top - 46); ctx.lineTo(x + 44, top - 46); ctx.closePath(); ctx.fill(); // projection
        ctx.fillStyle = '#fff2c8'; for (let i = 0; i < 7; i++) ctx.fillRect(x + 50 + (i * 37) % (w - 100), top - 40 + (i * 17) % 34, 2, 2); // stars
        ctx.strokeStyle = '#8df0b0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 62, top - 14); ctx.lineTo(x + w - 66, top - 34); ctx.stroke(); // plotted course
        if (contact === 'voyage:navigation') label(labels.table || 'E · TABLE DE NAVIGATION', x + w / 2, top - 56);
      }
      if (room?.id === VOYAGE_POD_V188.roomId && deck === VOYAGE_POD_V188.deck) {
        const { x, w, h, floorY } = VOYAGE_POD_V188, top = floorY - h, armed = state.podArmed;
        ctx.fillStyle = '#1c2c32'; ctx.fillRect(x, top + h * .5, w, h * .5); // bed
        ctx.fillStyle = armed ? 'rgba(141,240,176,.7)' : 'rgba(120,200,220,.35)'; ctx.fillRect(x + 6, top + h * .46, w - 12, 4);
        ctx.strokeStyle = 'rgba(190,230,240,.8)'; ctx.fillStyle = 'rgba(150,210,225,.14)'; ctx.lineWidth = 2; // canopy, open when a jump waits
        ctx.save(); ctx.translate(x + 4, top + h * .5); ctx.rotate(armed ? -.75 : 0);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(w * .1, -h * .55, w * .5, -h * .55); ctx.quadraticCurveTo(w * .88, -h * .55, w - 8, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.fillStyle = '#d8e6d8'; ctx.font = '700 9px monospace'; ctx.textAlign = 'center'; ctx.fillText('ECHO-9', x + w / 2, top + h - 6);
        if (contact === 'voyage:pod') label(labels.podArmed || 'E · S’ALLONGER DANS LE CAISSON', x + w / 2, top - h * .7);
        else if (armed) label(labels.pod || 'CAISSON PRÊT', x + w / 2, top - h * .7);
      }
      if (state.searchActive && room?.id === VOYAGE_SEARCH_CONTACT_V188.roomId && deck === VOYAGE_SEARCH_CONTACT_V188.deck) {
        const { x, w, h, floorY } = VOYAGE_SEARCH_CONTACT_V188, top = floorY - h;
        ctx.fillStyle = '#2a2f2a'; ctx.fillRect(x - 30, floorY - 46, 60, 46); ctx.strokeStyle = '#4a554a'; ctx.strokeRect(x - 30, floorY - 46, 60, 46); // freight crate
        ctx.fillStyle = '#0c1010'; ctx.beginPath(); ctx.ellipse(x + w * .62, top + 38, 11, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x + w * .62 - 13, top + 48, 26, 48); // crouched figure
        if (contact === 'voyage:wake-search') label(labels.search || 'E · INSPECTER', x + w / 2, top - 10);
      }
      ctx.restore();
      return result;
    }
  };
}
