// V188 — QZ-17 end of level (Acte I, « La cargaison fantôme »), owner decisions of 2026-11-29 on the
// browser playthrough of 2026-11-28 (docs/development/PLAYTHROUGH_V188_20261128.md, R2 and R3).
// Applied only to the campaign special-narrative-qz17, after the level is built; the shared ship template
// (mission-levels-v52.js) and the other missions built from it are left untouched.
//
// R2 · the live strip before the outer airlock (seeded `ship-hazard-seed`, electrical on QZ-17):
//   - it is narrowed and moved west so that a safe floor stays in front of the outer airlock (its handle is
//     reached from there, no longer only from the strip) and a timed running jump clears it;
//   - a breaker on the wall before it cuts the power for a few seconds: readable state on the panel and
//     on the prompt, a sound and a caption when it is thrown and when the power comes back.
// R3 · the verdict is given on site:
//   - a transit console stands on the locked side of the aft bulkhead; E there opens the mission archives
//     (the same reader and save ledger as the Archives screen, so a verdict given here shows there);
//   - the HUD no longer says « EXTRACTION DISPONIBLE » while the verdict is missing;
//   - the service ladder (ship-e13) comes down on the locked side of the bulkhead, its upper landing stops
//     at the bulkhead, and the bulkhead wall rises to the upper deck: no way round the gate.
// Values marked [PROPOSÉ] are project adaptations, not franchise facts.

export const QZ17_END_ACCESS_CAMPAIGN_ID_V188 = 'special-narrative-qz17';
export const QZ17_STRIP_ID_V188 = 'ship-hazard-seed';
/** [PROPOSÉ] strip and breaker values; a timed running jump clears ≈ 129 px (measured on the engine). */
export const QZ17_STRIP_V188 = Object.freeze({ width: 96, gapBeforeAirlock: 103, breakerSeconds: 5, warningSeconds: 1.2,
  breakerOffset: 300, breakerReach: 100 });
/** [PROPOSÉ] placement on the locked side of the aft bulkhead, from its drawn frame. */
export const QZ17_GATE_LAYOUT_V188 = Object.freeze({ ladderGap: 18, consoleGap: 62, wallTopY: 200 });
const BREAKER = Object.freeze({ w: 34, h: 58 });
const CONSOLE = Object.freeze({ w: 44, h: 64 });
const REQUIRED_IN_ARCHIVES = 'VERDICT QZ-17 REQUIS DANS LES ARCHIVES';
const NOT_RECORDED = 'VERDICT QZ-17 NON ENREGISTRÉ';
export const QZ17_VERDICT_AT_CONSOLE_V188 = 'VERDICT QZ-17 REQUIS · CONSOLE DE TRANSIT';
export const QZ17_VERDICT_PENDING_V188 = 'VERDICT QZ-17 À RENDRE · CONSOLE DE TRANSIT';
const list = value => Array.isArray(value) ? value : [];
const english = () => globalThis.document?.documentElement?.lang === 'en';
const centre = entity => entity.x + entity.w / 2;

export function withQz17EndAccessV188(Base) {
  if (Base.qz17EndAccessV188) return Base;
  return class Qz17EndAccessV188 extends Base {
    static qz17EndAccessV188 = true;

    start(options = {}) {
      this.qz17EndAccessActiveV188 = options.campaign?.id === QZ17_END_ACCESS_CAMPAIGN_ID_V188;
      this.qz17EndAccessV188 = null;
      const result = super.start(options);
      if (this.qz17EndAccessActiveV188) this.qz17EndAccessV188 = this.applyQz17EndAccessV188();
      return result;
    }

    applyQz17EndAccessV188() {
      const doors = list(this.doors), aft = doors.find(door => door.id === 'aft-bulkhead'), outer = doors.find(door => door.id === 'outer-airlock');
      if (!aft || !outer) return null;
      const aftFrame = this.getDoorRenderState?.(aft, { open: false }) || aft, outerFrame = this.getDoorRenderState?.(outer, { open: false }) || outer;
      const floorY = aft.y + aft.h;
      // R3 · the ladder from the junction lands on the locked side; its upper landing stops at the bulkhead.
      const ladder = list(this.ladders).find(entry => entry.id === 'ship-e13');
      if (ladder) ladder.x = Math.round(aftFrame.x - QZ17_GATE_LAYOUT_V188.ladderGap - ladder.w);
      const landing = list(this.platforms).find(entry => entry.id === 'ship-e13-from-approach');
      if (landing && landing.x + landing.w > aftFrame.x) landing.w = Math.max(60, Math.floor(aftFrame.x - landing.x));
      const upperDeckY = landing?.y ?? floorY - 364;
      // The pressure bulkhead is a wall from the ceiling to the door: nothing passes above the closed door.
      const wall = Object.freeze({ id: 'qz17-aft-bulkhead-wall-v188', x: aftFrame.x, w: aftFrame.w,
        y: QZ17_GATE_LAYOUT_V188.wallTopY, h: Math.max(0, aftFrame.y - QZ17_GATE_LAYOUT_V188.wallTopY), upperDeckY });
      const consoleX = Math.round((ladder ? ladder.x : aftFrame.x) - QZ17_GATE_LAYOUT_V188.consoleGap);
      const verdictConsole = { id: 'qz17-transit-console-v188', x: consoleX, y: floorY - CONSOLE.h, w: CONSOLE.w, h: CONSOLE.h };
      // R2 · the strip: narrowed, a safe floor kept in front of the outer airlock frame.
      const strip = list(this.hazards).find(hazard => hazard.id === QZ17_STRIP_ID_V188);
      let breaker = null;
      if (strip) {
        strip.w = QZ17_STRIP_V188.width;
        strip.x = Math.round(outerFrame.x - QZ17_STRIP_V188.gapBeforeAirlock - strip.w);
        if (strip.kind === 'electrical') breaker = { id: 'qz17-strip-breaker-v188', x: strip.x - QZ17_STRIP_V188.breakerOffset,
          y: floorY - BREAKER.h - 26, w: BREAKER.w, h: BREAKER.h, cutUntil: null, warned: false, cuts: 0 };
      }
      return { wall, verdictConsole, breaker, stripId: strip?.id || null, floorY };
    }

    qz17StripV188() { return this.qz17EndAccessV188?.stripId ? list(this.hazards).find(hazard => hazard.id === this.qz17EndAccessV188.stripId) : null; }
    qz17StripCutV188() {
      const breaker = this.qz17EndAccessV188?.breaker;
      return Boolean(breaker && breaker.cutUntil !== null && (Number(this.mission?.elapsed) || 0) < breaker.cutUntil);
    }
    qz17StripRemainingV188() {
      const breaker = this.qz17EndAccessV188?.breaker;
      return breaker && this.qz17StripCutV188() ? Math.max(0, breaker.cutUntil - (Number(this.mission?.elapsed) || 0)) : 0;
    }
    /** Throws the breaker: the strip is dead for QZ17_STRIP_V188.breakerSeconds. */
    cutQz17StripPowerV188(actor = this.player) {
      const breaker = this.qz17EndAccessV188?.breaker;
      if (!breaker || this.qz17StripCutV188() || this.mission?.state !== 'active') return false;
      breaker.cutUntil = (Number(this.mission?.elapsed) || 0) + QZ17_STRIP_V188.breakerSeconds; breaker.warned = false; breaker.cuts += 1;
      this.setInteractionAnimation?.(actor, 'control-use', 0.6);
      this.audio?.cue?.('door-close'); this.audio?.ui?.();
      this.pushCaption?.('environment', english() ? 'Breaker thrown: the arc dies down.' : 'Disjoncteur ouvert : l’arc s’éteint.');
      this.onEvent({ type: 'qz17-strip-power-v188', state: 'cut', seconds: QZ17_STRIP_V188.breakerSeconds });
      return true;
    }

    update(delta) {
      const result = super.update(delta);
      const breaker = this.qz17EndAccessV188?.breaker;
      if (breaker && breaker.cutUntil !== null && this.mission?.state === 'active') {
        const left = breaker.cutUntil - (Number(this.mission.elapsed) || 0);
        if (left <= QZ17_STRIP_V188.warningSeconds && !breaker.warned && left > 0) {
          breaker.warned = true; this.audio?.cue?.('alarm-countdown');
          this.pushCaption?.('environment', english() ? 'Breaker resetting: power returning.' : 'Réarmement : le courant revient.');
        }
        if (left <= 0) {
          breaker.cutUntil = null;
          this.onEvent({ type: 'qz17-strip-power-v188', state: 'live' });
        }
      }
      return result;
    }

    // The dead strip neither shocks nor sparks; its state is restored as soon as the call ends.
    applyHazards(player) {
      const strip = this.qz17StripCutV188() ? this.qz17StripV188() : null;
      if (!strip?.active) return super.applyHazards(player);
      strip.active = false;
      try { return super.applyHazards(player); } finally { strip.active = true; }
    }
    drawHazard(ctx, hazard) {
      if (hazard?.id === this.qz17EndAccessV188?.stripId && hazard.active && this.qz17StripCutV188()) return drawQz17DeadStripV188(ctx, hazard, english());
      return super.drawHazard(ctx, hazard);
    }

    // R3 · the bulkhead wall above the aft door blocks like the door frame (bodies, shots, creatures).
    closedDoorColliders() {
      const colliders = super.closedDoorColliders();
      const wall = this.qz17EndAccessV188?.wall;
      return wall && wall.h > 0 ? [...colliders, wall] : colliders;
    }

    qz17VerdictStateV188() {
      if (!this.qz17EndAccessV188 || !this.narrativeCollectablesV68) return 'inactive';
      if (!this.narrativeEvidenceAnalyzedV68?.()) return 'evidence';
      return this.narrativeEvidenceCompleteV68?.() ? 'recorded' : 'pending';
    }
    qz17NearV188(actor, target, reach) {
      return Boolean(actor && target && Math.abs(centre(actor) - centre(target)) <= reach && Math.abs(actor.y + actor.h - (target.y + target.h)) < 60);
    }

    interactionCandidatesV188(actor = this.player) {
      const candidates = super.interactionCandidatesV188(actor);
      const access = this.qz17EndAccessV188;
      if (!access || !actor?.alive || actor.downed) return candidates;
      const en = english();
      if (this.qz17NearV188(actor, access.verdictConsole, 96)) {
        const state = this.qz17VerdictStateV188(), count = this.narrativeCollectablesV68?.collectedIds?.length || 0;
        const prompt = state === 'evidence' ? (en ? `E  TRANSIT CONSOLE — QZ-17 EVIDENCE INCOMPLETE (${count}/4)` : `E  CONSOLE DE TRANSIT — PREUVES QZ-17 INCOMPLÈTES (${count}/4)`)
          : state === 'pending' ? (en ? 'E  TRANSIT CONSOLE — GIVE THE QZ-17 ROUTE VERDICT' : 'E  CONSOLE DE TRANSIT — RENDRE LE VERDICT D’ITINÉRAIRE QZ-17')
            : (en ? 'E  TRANSIT CONSOLE — VERDICT RECORDED · REVIEW THE FILE' : 'E  CONSOLE DE TRANSIT — VERDICT ENREGISTRÉ · CONSULTER LE DOSSIER');
        candidates.push({ kind: 'qz17-transit-console-v188', category: 'action', target: access.verdictConsole,
          distance: Math.abs(centre(actor) - centre(access.verdictConsole)), prompt });
      }
      if (access.breaker && this.qz17NearV188(actor, { ...access.breaker, y: access.floorY - access.breaker.h, h: access.breaker.h }, QZ17_STRIP_V188.breakerReach)) {
        const cut = this.qz17StripCutV188(), left = Math.ceil(this.qz17StripRemainingV188());
        candidates.push({ kind: 'qz17-strip-breaker-v188', category: 'action', target: access.breaker,
          distance: Math.abs(centre(actor) - centre(access.breaker)),
          prompt: cut ? (en ? `ARC CUT · POWER BACK IN ${left} s` : `ARC COUPÉ · COURANT DANS ${left} s`)
            : (en ? `E  CUT THE ARC · ${QZ17_STRIP_V188.breakerSeconds} s` : `E  COUPER L’ARC · ${QZ17_STRIP_V188.breakerSeconds} s`) });
      }
      return candidates;
    }

    interact(actor = this.player) {
      const choice = this.qz17EndAccessV188 && this.mission?.state === 'active' ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind === 'qz17-strip-breaker-v188') return this.qz17StripCutV188() ? true : this.cutQz17StripPowerV188(actor);
      if (choice?.kind === 'qz17-transit-console-v188') {
        if (this.qz17VerdictStateV188() === 'evidence') return this.locked(`PREUVES QZ-17 INCOMPLÈTES (${this.narrativeCollectablesV68?.collectedIds?.length || 0}/4)`);
        if (actor !== this.player) return false;
        this.setInteractionAnimation?.(actor, 'control-use', 0.6); this.audio?.ui?.();
        // Same reader and ledger as the Archives screen: the verdict recorded here shows there.
        this.onEvent({ type: 'archive-reader-open', operationId: 'qz17-ghost-cargo', collectableId: null, source: 'qz17-transit-console-v188' });
        return true;
      }
      return super.interact(actor);
    }

    // The requirement texts point to the console, the place where the verdict is now given.
    doorRequirement(door) {
      const requirement = super.doorRequirement(door);
      return this.qz17EndAccessV188 && requirement === REQUIRED_IN_ARCHIVES ? QZ17_VERDICT_AT_CONSOLE_V188 : requirement;
    }
    narrativeVentRequirementV68(entrance) {
      const requirement = super.narrativeVentRequirementV68(entrance);
      return this.qz17EndAccessV188 && requirement === REQUIRED_IN_ARCHIVES ? QZ17_VERDICT_AT_CONSOLE_V188 : requirement;
    }
    missingExtractionRequirement() {
      const requirement = super.missingExtractionRequirement();
      return this.qz17EndAccessV188 && requirement === NOT_RECORDED ? QZ17_VERDICT_PENDING_V188 : requirement;
    }
    // « EXTRACTION DISPONIBLE » only once the evidence and the verdict are in.
    objectiveProgressText() {
      const text = super.objectiveProgressText();
      if (!this.qz17EndAccessV188 || text !== 'EXTRACTION DISPONIBLE') return text;
      return this.missingExtractionRequirement() || text;
    }

    drawWorld(ctx) {
      const access = this.qz17EndAccessV188;
      if (access && ctx) {
        ctx.save();
        try {
          drawQz17BulkheadWallV188(ctx, access.wall, english());
          drawQz17TransitConsoleV188(ctx, access.verdictConsole, this.qz17VerdictStateV188(), english());
          if (access.breaker) drawQz17BreakerV188(ctx, access.breaker, { cut: this.qz17StripCutV188(), left: this.qz17StripRemainingV188(),
            seconds: QZ17_STRIP_V188.breakerSeconds, english: english(), time: Number(this.animationTime) || 0 });
        } finally { ctx.restore(); }
      }
      return super.drawWorld(ctx);
    }

    getSnapshot() {
      const snapshot = super.getSnapshot();
      const access = this.qz17EndAccessV188;
      if (!access) return snapshot;
      const strip = this.qz17StripV188();
      return { ...snapshot, qz17EndAccessV188: { verdict: this.qz17VerdictStateV188(), console: { ...access.verdictConsole },
        wall: { ...access.wall }, ladderX: list(this.ladders).find(entry => entry.id === 'ship-e13')?.x ?? null,
        strip: strip ? { x: strip.x, w: strip.w, kind: strip.kind, active: Boolean(strip.active), cut: this.qz17StripCutV188(), remaining: this.qz17StripRemainingV188() } : null,
        breaker: access.breaker ? { x: access.breaker.x, w: access.breaker.w, cuts: access.breaker.cuts } : null } };
    }
  };
}

/** Placeholder art (Canvas 2D, slot `qz17-end-access`): the pressure bulkhead wall above the aft door. */
export function drawQz17BulkheadWallV188(ctx, wall, english = false) {
  if (!wall || wall.h <= 0) return;
  ctx.fillStyle = '#1b2327'; ctx.fillRect(wall.x + 8, wall.y, wall.w - 16, wall.h);
  ctx.fillStyle = '#2c383d'; for (let y = wall.y + 10; y < wall.y + wall.h - 6; y += 46) ctx.fillRect(wall.x + 12, y, wall.w - 24, 30);
  ctx.fillStyle = '#c99a2e'; ctx.fillRect(wall.x + 8, wall.y + wall.h - 10, wall.w - 16, 6);
  ctx.font = '700 9px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#9fb3a2';
  ctx.fillText(english ? 'PRESSURE BULKHEAD' : 'CLOISON ÉTANCHE', wall.x + wall.w / 2, wall.upperDeckY + 40);
  ctx.textAlign = 'left';
}

/** Placeholder art: the transit console where the route verdict is given. */
export function drawQz17TransitConsoleV188(ctx, terminal, state, english = false) {
  const { x, y, w, h } = terminal;
  ctx.fillStyle = '#20292c'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#5d6f62'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = state === 'recorded' ? '#5fc48f' : state === 'pending' ? '#e0b04a' : '#7d8b80';
  ctx.fillRect(x + 6, y + 8, w - 12, 20);
  ctx.fillStyle = '#0b1210'; ctx.font = '700 8px monospace'; ctx.textAlign = 'center';
  ctx.fillText('QZ17', x + w / 2, y + 22);
  ctx.fillStyle = '#c9d6c4';
  ctx.fillText(state === 'recorded' ? (english ? 'VERDICT OK' : 'VERDICT OK') : state === 'pending' ? 'VERDICT' : (english ? 'EVIDENCE' : 'PREUVES'), x + w / 2, y + 42);
  ctx.fillText(english ? 'TRANSIT' : 'TRANSIT', x + w / 2, y - 6);
  ctx.textAlign = 'left';
}

/** Placeholder art: the breaker of the strip, lamp and countdown readable from the floor. */
export function drawQz17BreakerV188(ctx, breaker, { cut = false, left = 0, seconds = 5, english = false, time = 0 } = {}) {
  const { x, y, w, h } = breaker;
  ctx.fillStyle = '#262e31'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#d0a63f'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = cut ? '#46c27a' : (Math.floor(time * 4) % 2 ? '#e2523e' : '#9b3428'); ctx.beginPath(); ctx.arc(x + w / 2, y + 12, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#11171a'; ctx.fillRect(x + w / 2 - 4, y + 22, 8, 26);
  ctx.fillStyle = '#c9cfd2'; ctx.fillRect(x + w / 2 - 7, cut ? y + 40 : y + 22, 14, 8); // lever down when cut
  if (cut) { ctx.fillStyle = '#46c27a'; ctx.fillRect(x, y + h + 4, w * Math.max(0, Math.min(1, left / seconds)), 4); }
  ctx.font = '700 9px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = cut ? '#8ee0ac' : '#f08a6e';
  ctx.fillText(cut ? (english ? `ARC CUT ${Math.ceil(left)} s` : `ARC COUPÉ ${Math.ceil(left)} s`) : (english ? 'ARC LIVE' : 'ARC SOUS TENSION'), x + w / 2, y - 8);
  ctx.textAlign = 'left';
}

/** The strip without power: emitter plates with yellow and black edges, no arc, a cut tag. */
export function drawQz17DeadStripV188(ctx, hazard, english = false) {
  const y = hazard.y + hazard.h - 8;
  ctx.fillStyle = '#2b3236'; ctx.fillRect(hazard.x, y, hazard.w, 8);
  for (let x = hazard.x; x < hazard.x + hazard.w; x += 12) { ctx.fillStyle = (x - hazard.x) % 24 ? '#111517' : '#c99a2e'; ctx.fillRect(x, y, Math.min(12, hazard.x + hazard.w - x), 3); }
  ctx.fillStyle = '#4f6f8a'; for (let x = hazard.x + 6; x < hazard.x + hazard.w - 6; x += 18) ctx.fillRect(x, y + 4, 8, 3);
  ctx.font = '700 9px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#8ee0ac';
  ctx.fillText(english ? 'ARC CUT' : 'ARC COUPÉ', hazard.x + hazard.w / 2, y - 6); ctx.textAlign = 'left';
}
