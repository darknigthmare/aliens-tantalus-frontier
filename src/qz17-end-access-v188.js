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
// V-7d (owner decision of 2026-11-29) · the rear entry. Landed on the aft quay (landing site `sas-arriere`, node
//   ship-extraction), the squad enters by one of the four accesses of CIN-10 and of the docking-tube board: the
//   maintenance duct (ship-airlock-wall-exit ↔ ship-command-depth-entrance). From afar none answers; at its aft mouth a
//   manual override (E held 2 s) opens it, and the squad crawls through to the command section, inside the aft bulkhead.
//   A panel on the quay side of the strip repeats its breaker. The written encounters within 900 px of the duct's inner
//   mouth (command wave) wait 900 px further in, an emergence checkpoint is written and 4 s of grace given; the duct
//   stays usable both ways (round trip to the quay; the extraction there still needs the verdict). Default site:
//   nothing here changes.
// Values marked [PROPOSÉ] are project adaptations, not franchise facts.

export const QZ17_END_ACCESS_CAMPAIGN_ID_V188 = 'special-narrative-qz17';
export const QZ17_STRIP_ID_V188 = 'ship-hazard-seed';
/** [PROPOSÉ] strip and breaker values; a timed running jump clears ≈ 129 px (measured on the engine). */
export const QZ17_STRIP_V188 = Object.freeze({ width: 96, gapBeforeAirlock: 103, breakerSeconds: 5, warningSeconds: 1.2,
  breakerOffset: 300, breakerReach: 100 });
/** [PROPOSÉ] placement on the locked side of the aft bulkhead, from its drawn frame. */
export const QZ17_GATE_LAYOUT_V188 = Object.freeze({ ladderGap: 18, consoleGap: 62, wallTopY: 200 });
/** [PROPOSÉ] V-7d rear entry: override hold, crawl time, safe zone and grace at the inner mouth. */
export const QZ17_REAR_ENTRY_V188 = Object.freeze({ siteId: 'sas-arriere', overrideSeconds: 2, crawlSeconds: 2.4, reach: 90, safeZone: 900, graceSeconds: 4,
  aftVentId: 'ship-airlock-wall-exit', innerVentId: 'ship-command-depth-entrance', panelGap: 60 });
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
      const access = { wall, verdictConsole, breaker, stripId: strip?.id || null, floorY };
      access.rear = this.prepareQz17RearEntryV188(access, outerFrame);
      return access;
    }

    /** V-7d: the rear entry by the maintenance duct (landing site `sas-arriere` only). */
    prepareQz17RearEntryV188(access, outerFrame) {
      const R = QZ17_REAR_ENTRY_V188;
      if (this.landingSiteV188?.siteId !== R.siteId) return null;
      const vents = list(this.vents), aftVent = vents.find(vent => vent.id === R.aftVentId), innerVent = vents.find(vent => vent.id === R.innerVentId);
      if (!aftVent || !innerVent) return null;
      const mouth = vent => ({ x: Math.round(vent.x + (vent.w || 0) / 2), y: access.floorY - 64, w: 1, h: 64, floorY: access.floorY });
      const aft = mouth(aftVent), inner = mouth(innerVent);
      // Encounters within the safe zone of the inner mouth wait further in, on their own deck where it has a floor.
      const moved = [], kept = [];
      for (const enemy of list(this.enemies)) {
        if (!enemy || enemy.isBoss || Math.abs(centre(enemy) - inner.x) >= R.safeZone || enemy.x < inner.x - R.safeZone - 200) continue;
        const feet = enemy.y + enemy.h, supported = px => list(this.platforms).some(entry => !entry.lift && Math.abs(entry.y - feet) < 2 && px >= entry.x && px + enemy.w <= entry.x + entry.w);
        let x = Math.round(inner.x - R.safeZone - 40 - enemy.w);
        while (x > inner.x - R.safeZone - 640 && !supported(x)) x -= 20; // the nearest floor further in, on the same deck
        if (!supported(x)) { kept.push(enemy.id); continue; }
        Object.assign(enemy, { x, spawnX: x, vx: 0 }); this.initializeEnemyMissionNavigation?.(enemy); moved.push(enemy.id);
      }
      const saved = this.lastResumeResult?.applied ? this.qz17RearResumeV188 : null;
      const panel = access.breaker ? { id: 'qz17-strip-breaker-quay-v188', x: Math.round(outerFrame.x - R.panelGap), y: access.breaker.y, w: access.breaker.w, h: access.breaker.h } : null;
      const rear = { aft, inner, overridden: saved?.overridden === true, progress: saved?.overridden ? R.overrideSeconds : 0, holding: false, crawl: null, crossings: 0, moved, kept, panel };
      this.onEvent?.({ type: 'qz17-rear-entry-ready-v188', moved, kept, overridden: rear.overridden });
      return rear;
    }
    qz17RearEntryV188() { return this.qz17EndAccessV188?.rear || null; }
    /** Starts the crawl through the duct toward `to` ('inner' or 'aft'); control is withheld until it ends. */
    beginQz17DuctCrawlV188(actor, to) {
      const rear = this.qz17RearEntryV188();
      if (!rear?.overridden || rear.crawl || actor !== this.player) return false;
      rear.crawl = { to, t: 0 }; Object.assign(actor, { vx: 0, vy: 0, crouching: true });
      this.audio?.ui?.();
      this.pushCaption?.('environment', english() ? 'Into the maintenance duct.' : 'Dans le conduit de maintenance.');
      this.onEvent({ type: 'qz17-rear-duct-v188', state: 'enter', to });
      return true;
    }
    finishQz17DuctCrawlV188() {
      const rear = this.qz17RearEntryV188(), actor = this.player, R = QZ17_REAR_ENTRY_V188;
      const end = rear.crawl.to === 'inner' ? rear.inner : rear.aft, facing = rear.crawl.to === 'inner' ? -1 : 1;
      Object.assign(actor, { x: end.x - actor.w / 2 + facing * 40, y: end.floorY - actor.h, vx: 0, vy: 0, facing, grounded: true, crouching: false });
      rear.crawl = null; rear.crossings += 1;
      if (this.coop && this.coopEnabled) Object.assign(this.coop, { x: actor.x - facing * 52, y: actor.y, vx: 0, vy: 0 });
      // One checkpoint for the entry: the inner mouth, where the ship begins.
      if (end === rear.inner) {
        this.setCheckpoint?.('qz17-rear-duct', actor.x, actor.y);
        if (rear.crossings === 1) this.insertionGraceV188 = { remaining: R.graceSeconds, total: R.graceSeconds, qz17RearDuctV188: true };
      }
      this.onEvent({ type: 'qz17-rear-duct-v188', state: 'exit', to: end === rear.inner ? 'inner' : 'aft', x: Math.round(centre(actor)) });
    }
    captureResumeState() {
      const state = super.captureResumeState(), rear = this.qz17RearEntryV188();
      return rear && state && typeof state === 'object' ? { ...state, qz17RearEntryV188: { schema: 188, overridden: rear.overridden } } : state;
    }
    applyResumeState(raw) {
      this.qz17RearResumeV188 = raw?.qz17RearEntryV188?.schema === 188 ? { overridden: raw.qz17RearEntryV188.overridden === true } : null;
      return super.applyResumeState(raw);
    }
    updatePlayer(actor, delta, controls) {
      if (actor === this.player && this.qz17RearEntryV188()?.crawl) { actor.vx = 0; actor.vy = 0; return undefined; }
      return super.updatePlayer(actor, delta, controls);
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
      const rear = this.qz17RearEntryV188(), dt = Math.min(.1, Math.max(0, Number(delta) || 0));
      if (rear && this.mission?.state === 'active') {
        if (rear.crawl && (rear.crawl.t += dt) >= QZ17_REAR_ENTRY_V188.crawlSeconds) this.finishQz17DuctCrawlV188();
        if (rear.holding && !rear.overridden) {
          if (!this.keys?.has('KeyE') || !this.qz17NearV188(this.player, rear.aft, QZ17_REAR_ENTRY_V188.reach)) rear.holding = false;
          else if ((rear.progress = Math.min(QZ17_REAR_ENTRY_V188.overrideSeconds, rear.progress + dt)) >= QZ17_REAR_ENTRY_V188.overrideSeconds) {
            rear.overridden = true; rear.holding = false; this.audio?.cue?.('door-open');
            this.pushCaption?.('environment', english() ? 'Manual override: the maintenance duct answers.' : 'Forçage manuel : le conduit de maintenance répond.');
            this.onEvent({ type: 'qz17-rear-override-v188' });
          }
        }
      }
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
      const rear = access.rear;
      if (rear && !rear.crawl && actor === this.player) {
        const R = QZ17_REAR_ENTRY_V188, routeApplied = this.narrativeCollectablesV68?.route?.applied && this.narrativeCollectablesV68.route.choiceId === 'follow-maintenance-trace';
        if (this.qz17NearV188(actor, rear.aft, R.reach)) candidates.push({ kind: 'qz17-rear-duct-v188', category: 'action', target: rear.aft, distance: Math.abs(centre(actor) - rear.aft.x),
          prompt: rear.overridden ? (en ? 'E  THROUGH THE MAINTENANCE DUCT · INTO THE SHIP' : 'E  PASSER PAR LE CONDUIT DE MAINTENANCE · VERS LE VAISSEAU')
            : (en ? `HOLD E  MANUAL OVERRIDE · MAINTENANCE DUCT ${Math.round(rear.progress / R.overrideSeconds * 100)} %` : `MAINTENIR E  FORÇAGE MANUEL · CONDUIT DE MAINTENANCE ${Math.round(rear.progress / R.overrideSeconds * 100)} %`) });
        else if (rear.overridden && !routeApplied && this.qz17NearV188(actor, rear.inner, R.reach)) {
          // The same mouth: its vent-network entry (locked before the verdict) gives way to the overridden duct.
          for (let index = candidates.length - 1; index >= 0; index--) if (candidates[index].kind === 'mission-vent-v62') candidates.splice(index, 1);
          candidates.push({ kind: 'qz17-rear-duct-v188', category: 'action', target: rear.inner,
            distance: Math.abs(centre(actor) - rear.inner.x), prompt: en ? 'E  BACK THROUGH THE DUCT · AFT QUAY' : 'E  REPRENDRE LE CONDUIT · QUAI ARRIÈRE' });
        }
      }
      const panel = rear?.panel && access.breaker && this.qz17NearV188(actor, { ...rear.panel, y: access.floorY - rear.panel.h, h: rear.panel.h }, QZ17_STRIP_V188.breakerReach) ? rear.panel : null;
      if (access.breaker && (panel || this.qz17NearV188(actor, { ...access.breaker, y: access.floorY - access.breaker.h, h: access.breaker.h }, QZ17_STRIP_V188.breakerReach))) {
        const cut = this.qz17StripCutV188(), left = Math.ceil(this.qz17StripRemainingV188());
        candidates.push({ kind: 'qz17-strip-breaker-v188', category: 'action', target: panel || access.breaker,
          distance: Math.abs(centre(actor) - centre(panel || access.breaker)),
          prompt: cut ? (en ? `ARC CUT · POWER BACK IN ${left} s` : `ARC COUPÉ · COURANT DANS ${left} s`)
            : (en ? `E  CUT THE ARC · ${QZ17_STRIP_V188.breakerSeconds} s` : `E  COUPER L’ARC · ${QZ17_STRIP_V188.breakerSeconds} s`) });
      }
      return candidates;
    }

    interact(actor = this.player) {
      const choice = this.qz17EndAccessV188 && this.mission?.state === 'active' ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind === 'qz17-strip-breaker-v188') return this.qz17StripCutV188() ? true : this.cutQz17StripPowerV188(actor);
      if (choice?.kind === 'qz17-rear-duct-v188') {
        const rear = this.qz17RearEntryV188();
        if (!rear.overridden) { rear.holding = true; this.setInteractionAnimation?.(actor, 'control-use', 0.6); return true; }
        return this.beginQz17DuctCrawlV188(actor, choice.target === rear.inner ? 'aft' : 'inner');
      }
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

    // V-7d: at the duct's inner mouth the rear-entry crawl is the target (the narrative vent lock would mask it).
    getInteractionPrompt(actor = this.player) {
      const choice = this.qz17EndAccessV188?.rear ? this.selectInteractionTargetV188?.(actor) : null;
      return choice?.kind === 'qz17-rear-duct-v188' ? choice.prompt : super.getInteractionPrompt(actor);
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
          if (access.rear) drawQz17RearEntryV188(ctx, access, { english: english(), cut: this.qz17StripCutV188(), left: this.qz17StripRemainingV188(), time: Number(this.animationTime) || 0 });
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
        breaker: access.breaker ? { x: access.breaker.x, w: access.breaker.w, cuts: access.breaker.cuts } : null,
        ...(access.rear ? { rear: { overridden: access.rear.overridden, progress: access.rear.progress, crawling: Boolean(access.rear.crawl), crossings: access.rear.crossings,
          aftX: access.rear.aft.x, innerX: access.rear.inner.x, moved: [...access.rear.moved] } } : {}) } };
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

/** V-7d placeholder art (Canvas 2D, slot `qz17-rear-entry`): the override panel at the duct's aft mouth, the quay-side
 * repeater of the strip breaker and the quay board (the four accesses; the duct answers once overridden). */
export function drawQz17RearEntryV188(ctx, access, { english = false, cut = false, left = 0, time = 0 } = {}) {
  const rear = access?.rear;
  if (!rear) return;
  const floor = access.floorY, a = rear.aft;
  ctx.fillStyle = '#20292c'; ctx.fillRect(a.x + 36, floor - 96, 30, 44);
  ctx.strokeStyle = rear.overridden ? '#5fc48f' : '#d0a63f'; ctx.lineWidth = 2; ctx.strokeRect(a.x + 37, floor - 95, 28, 42);
  ctx.fillStyle = rear.overridden ? '#5fc48f' : '#e0b04a'; ctx.fillRect(a.x + 40, floor - 62, 22 * Math.max(0, Math.min(1, rear.progress / QZ17_REAR_ENTRY_V188.overrideSeconds)), 5);
  ctx.font = '700 9px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = rear.overridden ? '#8ee0ac' : '#f0c36e';
  ctx.fillText(rear.overridden ? (english ? 'DUCT OPEN' : 'CONDUIT OUVERT') : (english ? 'MANUAL OVERRIDE' : 'FORÇAGE MANUEL'), a.x + 51, floor - 102);
  if (rear.panel) drawQz17BreakerV188(ctx, rear.panel, { cut, left, seconds: QZ17_STRIP_V188.breakerSeconds, english, time });
  if (rear.panel) {
    const board = { x: rear.panel.x + 70, y: floor - 196, w: 196, h: 104 };
    drawQz17AccessStatusV188(ctx, board, english, rear.overridden ? 'maintenance' : null);
  }
  ctx.textAlign = 'left';
}

/** The QZ17 access board (CIN-10): « none answers remotely »; the maintenance duct answers on manual override. */
export function drawQz17AccessStatusV188(ctx, board, english = false, answering = null) {
  const { x, y, w, h } = board;
  ctx.fillStyle = '#0b1210'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#5d6f62'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.font = '700 9px monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#c9d6c4';
  ctx.fillText(english ? 'QZ17 · ACCESS STATUS' : 'QZ17 · ÉTAT DES ACCÈS', x + 8, y + 14);
  QZ17_BOARD_ACCESSES_V188.forEach((access, index) => {
    const ly = y + 30 + index * 14, open = answering === access.id;
    ctx.fillStyle = open ? '#46c27a' : access.override ? '#d0a63f' : '#b8332b'; ctx.fillRect(x + 8, ly - 7, 7, 7);
    ctx.fillStyle = '#9fb3a2'; ctx.fillText(`${index + 1} ${english ? access.en : access.fr}${access.override ? (english ? ' · MANUAL' : ' · MANUEL') : ''}`, x + 20, ly);
  });
  ctx.fillStyle = answering ? '#8ee0ac' : '#d65a4c';
  ctx.fillText(answering ? (english ? 'ONE ANSWERS · MANUAL' : 'UN RÉPOND · MANUEL') : (english ? 'NONE ANSWERING REMOTELY' : 'AUCUN NE RÉPOND À DISTANCE'), x + 8, y + h - 6);
  ctx.textAlign = 'left';
}
/** The four accesses of CIN-10 (same list and order as qz17-level-dressing-v188.js); the duct takes a manual override. */
export const QZ17_BOARD_ACCESSES_V188 = Object.freeze([
  Object.freeze({ id: 'spine', fr: 'SAS PRINCIPAL · SOUTES', en: 'MAIN AIRLOCK · HOLDS' }),
  Object.freeze({ id: 'service', fr: 'ÉCHELLE DE SERVICE', en: 'SERVICE LADDER' }),
  Object.freeze({ id: 'hull', fr: 'ASCENSEUR DE COQUE', en: 'HULL LIFT' }),
  Object.freeze({ id: 'maintenance', fr: 'CONDUIT DE MAINTENANCE', en: 'MAINTENANCE DUCT', override: true })
]);
