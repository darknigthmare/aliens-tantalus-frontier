// V188 — runtime layer of the missions added by bible §5.9-§5.10 (specs: src/added-missions-v188.js).
// One generic layer, the architecture of the colony / station level layers: places on the template's
// continuous lower deck (colony-multiroute or ship-interior-vertical), doors opened and lifts parked
// at the floor (physical passage), the spawn as arrival, extraction at the dropship (round trip) or at
// the mission's end point, one checkpoint per phase with its snapshot (resume), spawns outside the
// 900 px safe zone with 4 s of grace, held interactions paused by a hit.
// Mission-specific mechanics: variable gravity by landing (`story-moyeu`, scoped to that mission:
// longer, slower jumps and slower walking, floating debris), unseen observation with sentry cones and
// a detection meter (`story-recuperation`), drainage ditch or noisy fence (`story-route-depot`),
// escort, defence of stalls, nest clearing. The road retains a Canvas fallback for each painted slot.
import { DITCH_LADDER_REACH_PASS11, DITCH_ON_FOOT_PASS11, drawDepotCrossingPass11, markDepotLandingPass11,
  restoreDepotLandingPass11, stepDepotCrossingPass11 } from './route-depot-crossing-pass11.js';
import { loadDepotArtPass9 } from './route-depot-art-pass9.js';
import { colonySpawnXV188 } from './colony-mission-levels-v188.js';
import { drawColonyCivilianV188, drawWeldSparksV188 } from './colony-level-art-v188.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { addedDepotExitV188, addedOutcomeRadioV188 } from './added-mission-outcomes-v188.js';
import { isRouteDepotExteriorV188, drawRouteDepotBackdropV188, drawRouteDepotGroundV188, drawRouteDepotRainV188, routeDepotRoadLayoutV188,
  drawRouteDepotSetPiecesV188, drawRouteDepotRoadV188, drawRouteDepotPropV188, inRouteDepotDitchV188, drawRouteDepotDitchV188 } from './route-depot-exterior-v188.js';
import { findPlayerCoverV124 } from './player-control-v124.js';
import { DEPOT_EXHIBITS_V188, DEPOT_EXHIBIT_REACH_V188, DEPOT_REVEAL_LINE_V188, placeDepotExhibitsV188, drawDepotExhibitV188, normalizeDepotRevealV188 } from './act4-depot-exhibits-v188.js';
import { ADDED_MISSION_RULES_V188 as R, addedMissionSpecV188, isAddedMissionV188, addedMissionResultRecordV188, addedGravityAtV188, stepDetectionV188 } from './added-missions-v188.js';

const clone = value => JSON.parse(JSON.stringify(value));
const centre = actor => actor.x + (actor.w || 0) / 2;
const feet = actor => actor.y + (actor.h || 0);
const lang = () => { try { return currentLanguageV185() === 'en' ? 'en' : 'fr'; } catch { return 'fr'; } };
const tx = text => text?.[lang()] ?? '';
const freshProgress = () => ({ done: [], values: {}, counts: {}, spotted: false, detection: 0, followers: [], stalls: [], holdProgress: {}, debris: [] });

export function addedMissionPlacesV188(engine) {
  const anchors = engine?.missionLevelRuntime?.anchors || {}, floorY = Math.round(anchors.spawn?.y ?? 636);
  const surfaces = (engine?.platforms || []).filter(entry => Math.abs(entry.y - floorY) < 2 && entry.w > 0);
  const x0 = surfaces.length ? Math.min(...surfaces.map(entry => entry.x)) + 40 : 95, x1 = surfaces.length ? Math.max(...surfaces.map(entry => entry.x + entry.w)) - 40 : 5005;
  const drop = Math.round(anchors.spawn?.x ?? 180);
  // A place never sits at a ladder foot (its climb prompt would take the interaction): moved to the nearest clear side.
  const ladders = (engine?.ladders || []).map(entry => [entry.x - 90, entry.x + (entry.w || 0) + 90]);
  const clear = x => { for (let pass = 0; pass < 4; pass++) { const hit = ladders.find(([a, b]) => x > a && x < b); if (!hit) break; x = x - hit[0] < hit[1] - x ? hit[0] : hit[1]; } return x; };
  return Object.freeze({ floorY, x0, x1, drop, dropship: drop + 160, at: fraction => Math.round(clear(x0 + (x1 - x0) * fraction)) });
}

/**
 * Owner decision MD-4b (2026-12-05) [PROPOSÉ]: Delta and Kappa follow the approach scouted on « La route du dépôt ».
 * Anchor: the ladder the squad climbs out by (the ditch ladder, or the industrial ladder `colony-e19`). Kappa covers that
 * approach: its first beacon stands just past the ladder head, the second 250 px on (the centre of the 610 px hold zone,
 * which takes in the ladder head), the ramp 170 px further. Delta, the point the controller refuses, lies beyond, on the
 * same deck (at most at the extraction node). Order on foot: arrival → Delta → back to Kappa over the approach.
 * By the other exit the original layout stays (it was drawn for the original surface point).
 */
export const ADDED_DEPOT_COVER_PROPS_V188 = Object.freeze(['delta', 'beacon1', 'beacon2', 'ramp']);
export const ADDED_DEPOT_COVER_RULES_V188 = Object.freeze({ beacon1: 200, beacon2: 450, ramp: 620, delta: 1050, deltaMaxX: 4920 });
export function addedDepotCoverV188(arrival) {
  const anchor = Number.isFinite(arrival?.ladderX) ? arrival.ladderX : Number(arrival?.x) - 160, groundY = arrival?.groundY;
  if (!Number.isFinite(anchor) || !Number.isFinite(groundY)) return null;
  const C = ADDED_DEPOT_COVER_RULES_V188;
  return Object.freeze({ anchorX: Math.round(anchor),
    beacon1: Object.freeze({ x: Math.round(anchor + C.beacon1), groundY }), beacon2: Object.freeze({ x: Math.round(anchor + C.beacon2), groundY }),
    ramp: Object.freeze({ x: Math.round(anchor + C.ramp), groundY }), delta: Object.freeze({ x: Math.round(Math.min(C.deltaMaxX, anchor + C.delta)), groundY }) });
}
/** MD-4b radio lines (Harlow), FR/EN: at the arrival, and when Delta is refused. */
export const ADDED_DEPOT_COVER_LINES_V188 = Object.freeze({
  ditch: Object.freeze({
    arrival: Object.freeze({ fr: 'Harlow : vous sortez par le fossé. Delta est plus loin à l’est ; Kappa se tient au-dessus du fossé pour vous couvrir.',
      en: 'Harlow: you are coming out by the ditch. Delta is further east; Kappa holds above the ditch to cover you.' }),
    delta: Object.freeze({ fr: 'Harlow : revenez sur le fossé. Les balises Kappa sont à la sortie du caniveau ; tenez-la jusqu’au transport.',
      en: 'Harlow: fall back on the ditch. The Kappa beacons are at the culvert exit; hold it until the transport lands.' }) }),
  'industrial-ladder': Object.freeze({
    arrival: Object.freeze({ fr: 'Harlow : vous sortez par l’échelle industrielle. Delta est plus loin à l’est ; Kappa se tient près de la tête d’échelle pour vous couvrir.',
      en: 'Harlow: you are coming out by the industrial ladder. Delta is further east; Kappa holds by the ladder head to cover you.' }),
    delta: Object.freeze({ fr: 'Harlow : revenez sur la tête d’échelle. Les balises Kappa la couvrent ; tenez-la jusqu’au transport.',
      en: 'Harlow: fall back on the ladder head. The Kappa beacons cover it; hold it until the transport lands.' }) })
});

export function withAddedMissionsV188(Base) {
  if (Base.addedMissionsV188) return Base;
  return class AddedMissionsV188 extends Base {
    static addedMissionsV188 = true;

    stop(...args) {
      this.routeDepotImagesPass9 = null;
      return super.stop(...args);
    }

    start(options = {}) {
      this.addedMissionV188 = null;
      const spec = !options.editorProject ? addedMissionSpecV188(options.campaign) : null;
      this.addedDepotExitV188 = null; this.addedDepotArrivalV188 = null; this.depotExhibitsV188 = null;
      this.routeDepotRoadV188 = null;
      this.routeDepotImagesPass9 = null;
      const road = Boolean(spec && isRouteDepotExteriorV188(spec.id));
      const result = super.start(spec ? { ...options, hordeDirectorV132: false, ...(road ? { destructibleSceneryV130: false } : {}) } : options);
      if (!spec && !options.editorProject) this.applyAddedDepotExitV188(options);
      if (!spec && !options.editorProject) this.placeDepotExhibitsV188(options);
      if (!spec || !this.missionLevelRuntime || this.editorMode) return result;
      if (road) this.applyRouteDepotRoadV188();
      const places = addedMissionPlacesV188(this);
      const replay = Array.isArray(options.addedMissionsV188?.completed) && options.addedMissionsV188.completed.includes(spec.id);
      this.addedMissionV188 = { schema: 188, id: spec.id, spec, places, replay, phase: 0, progress: freshProgress(), snapshot: null, checkpointId: null,
        runtime: this.addedFreshRuntimeV188(), message: null, lastHitAt: -Infinity, degrade: 0 };
      this.enemies = [];
      if (this.mission?.objectives) this.mission.objectives.boss = true;
      for (const event of this.missionLevelEvents?.values?.() || []) event.triggered = true;
      for (const spawn of this.missionLevelSpawns?.values?.() || []) spawn.active = true;
      for (const node of this.objectiveNodes || []) { node.active = true; node.hiddenV188 = true; }
      for (const lift of this.lifts || []) { lift.y = places.floorY; lift.controlledV130 = false; lift.stateV130 = 'idle'; lift.dwellV130 = 0; }
      for (const door of this.doors || []) Object.assign(door, { open: true, levelLocked: false, lockedBy: null });
      if (this.vehicle?.active) { this.vehicle.active = false; this.vehicle.occupied = false; this.vehicle.deploymentStatus = 'added-mission-v188'; for (const actor of [this.player, this.coop]) if (actor) actor.inVehicle = false; }
      this.placeAddedObjectiveV188();
      const saved = this.lastResumeResult?.applied ? options.resumeState?.addedMissionV188 : null;
      if (saved?.schema === 188 && saved.id === spec.id && Number.isInteger(saved.phase) && saved.progress) this.restoreAddedPhaseV188(saved, { reposition: true });
      else { this.addedMissionV188.snapshot = { phase: 0, progress: clone(this.addedMissionV188.progress) }; this.enterAddedPhaseV188(); }
      this.addedMessageV188(tx(this.addedMissionV188.runtime.crossingPass11 ? DITCH_ON_FOOT_PASS11 : spec.intro), 6);
      return result;
    }
    /**
     * Owner decision MD-1 (2026-11-29), outcome (a): « La route du dépôt » scouted one surface exit of Act IV
     * (drain → cooling valve, fence → industrial ladder). It starts half done, in the live state and in the
     * phase checkpoint (a retry or a resume keeps it), marked « REPÉRÉE » and announced by Harlow.
     */
    applyAddedDepotExitV188(options) {
      const state = this.blackCocoonV121, exit = this.isBlackCocoonV121?.() ? addedDepotExitV188(options.narrativeArchiveSave) : null;
      if (!state || !exit) return null;
      this.addedDepotExitV188 = exit;
      const preset = target => { if (target && !target.route && !(Number(target[exit.progressKey]) >= exit.preset)) target[exit.progressKey] = exit.preset; };
      preset(state);
      preset(this.blackCocoonCheckpointV121?.specialOperation?.blackCocoonV121);
      this.placeAddedDepotArrivalV188(exit);
      const radio = addedOutcomeRadioV188(options.narrativeArchiveSave, 'special-black-cocoon', lang());
      if (radio && !state.surfaceReached) this.pushCaption?.('mission', radio);
      this.onEvent?.({ type: 'added-outcome-applied-v188', outcome: 'depot-exit', campaignId: 'special-black-cocoon', route: exit.route, preset: exit.preset });
      return exit;
    }
    /**
     * Owner decision MD-4 (2026-11-29, answer B): the surface arrival point of Act IV also moves with the approach
     * scouted on the depot road. Taken by its scouted route, the squad comes up by the drained ditch (drain: a culvert
     * under the security block, drained by the cooling valve, and a ladder up to the ditch, x ≈ colony-security + 400)
     * or by the head of the industrial ladder (fence: colony-e19). The other route keeps the original surface point.
     * At the arrival: the 900 px safe zone (unalerted creatures within it go back down the tunnel, past 900 px), 4 s of
     * grace for an alerted one, and the Black Cocoon surface checkpoint taken there (re-captured after the move).
     * Owner decision MD-4b (2026-12-05): Delta (the landing point the controller refuses) and Kappa (the extraction: two
     * beacons and the transport ramp) follow the approach too — see `addedDepotCoverV188`. Values [PROPOSÉ].
     */
    placeAddedDepotArrivalV188(exit) {
      const props = this.blackCocoonPropsV121, geometry = this.blackCocoonColonyGeometryV121;
      if (!exit || !props?.surface || !geometry) return null;
      // The arrival stands off the ladder head (past the 145 px reach of the surface check): reached on foot, never mid-climb.
      const OFF_LADDER = 160, surface = props.surface, groundY = surface.groundY, ladders = geometry.ladders || [];
      let arrival;
      if (exit.approach === 'fence') {
        const ladder = ladders.find(entry => entry.id === 'colony-e19');
        if (!ladder) return null;
        arrival = { kind: 'industrial-ladder', route: 'industrial', x: Math.round(ladder.x + OFF_LADDER), groundY: ladder.top ?? groundY, radius: 100, ladderId: ladder.id };
      } else {
        const tunnel = (geometry.platforms || []).find(entry => entry.id === 'bc121-continuous-tunnel');
        if (!tunnel) return null;
        const x = Math.round(surface.x - 80 + 400), culvert = { id: 'bc188-drained-culvert', x: tunnel.x + tunnel.w - 30, y: tunnel.y, w: x + 60 - (tunnel.x + tunnel.w - 30), h: tunnel.h,
          zoneId: 'colony-utility', kind: 'route-bridge', floor: false, art: 'catwalk', addedDepotV188: true };
        const ladder = { id: 'bc188-ditch-ladder', x, top: groundY, bottom: tunnel.y, w: 42, kind: 'ladder', fromNodeId: 'colony-security-low', toNodeId: 'colony-pad', addedDepotV188: true };
        geometry.platforms = [...geometry.platforms.filter(entry => entry.id !== culvert.id), culvert];
        geometry.ladders = [...geometry.ladders.filter(entry => entry.id !== ladder.id), ladder];
        arrival = { kind: 'ditch', route: 'cooling', x: x + OFF_LADDER, ladderX: x, groundY, radius: 100, ladderId: ladder.id, culvert };
      }
      const original = { x: surface.x, groundY: surface.groundY, cover: Object.fromEntries(ADDED_DEPOT_COVER_PROPS_V188.map(key => [key, { x: props[key].x, groundY: props[key].groundY }])) };
      this.addedDepotArrivalV188 = { ...arrival, cover: addedDepotCoverV188(arrival), original, applied: Boolean(this.blackCocoonV121?.surfaceReached) };
      this.syncBlackCocoonWorldV121();
      return this.addedDepotArrivalV188;
    }
    syncBlackCocoonWorldV121() {
      super.syncBlackCocoonWorldV121?.();
      const arrival = this.addedDepotArrivalV188, state = this.blackCocoonV121, props = this.blackCocoonPropsV121;
      if (!arrival || !state || !props?.surface) return;
      // The ditch ladder answers once the cooling circuit is drained (the scouted valve opened), as e19 once restored.
      if (!state.boarded && arrival.kind === 'ditch' && state.route !== 'cooling') this.ladders = (this.ladders || []).filter(entry => entry.id !== arrival.ladderId);
      const scouted = state.route === arrival.route;
      Object.assign(props.surface, scouted ? { x: arrival.x, groundY: arrival.groundY, arrivalV188: arrival.kind } : { x: arrival.original.x, groundY: arrival.original.groundY, arrivalV188: null });
      // MD-4b: Delta and Kappa stand where they cover the approach taken (the original layout by the other exit).
      for (const key of ADDED_DEPOT_COVER_PROPS_V188) if (props[key] && arrival.cover?.[key] && arrival.original.cover?.[key])
        Object.assign(props[key], scouted ? { ...arrival.cover[key], coverV188: arrival.kind } : { ...arrival.original.cover[key], coverV188: null });
    }
    /**
     * Owner decision Q-IF-3 (2026-12-05): the lower gallery shows the QZ17 cradles, the badged human cocoons and the
     * Asphodèle recorder (bible §5.5), each examined with E (act4-depot-exhibits-v188.js). What the save already
     * examined stays examined on a retry or a resume (the app records each one as it happens).
     */
    placeDepotExhibitsV188(options) {
      if (!this.isBlackCocoonV121?.() || !this.blackCocoonV121) return null;
      const tunnel = (this.platforms || []).find(entry => entry.id === 'bc121-continuous-tunnel');
      const examined = normalizeDepotRevealV188(options.narrativeArchiveSave?.storyCampaignV188?.depotRevealV188)?.examined || [];
      this.depotExhibitsV188 = placeDepotExhibitsV188(tunnel, examined);
      return this.depotExhibitsV188;
    }
    depotExhibitCandidatesV188(actor) {
      const list = this.depotExhibitsV188, state = this.blackCocoonV121;
      if (!list?.length || !state || state.boarded || state.phase === 'cocoon' || actor !== this.player || !actor?.alive || actor.downed || this.mission?.state !== 'active') return [];
      return list.filter(entry => Math.abs(centre(actor) - entry.x) <= entry.w / 2 + DEPOT_EXHIBIT_REACH_V188 && Math.abs(feet(actor) - entry.groundY) <= 45)
        .map(entry => ({ kind: 'depot-exhibit-v188', category: 'action', target: entry, key: entry.id, distance: Math.abs(centre(actor) - entry.x),
          prompt: tx(DEPOT_EXHIBITS_V188.find(item => item.id === entry.id).prompt) + (entry.examined ? (lang() === 'en' ? ' · AGAIN' : ' · À NOUVEAU') : '') }));
    }
    examineDepotExhibitV188(actor, exhibit) {
      const spec = DEPOT_EXHIBITS_V188.find(item => item.id === exhibit?.id);
      if (!spec) return false;
      const first = !exhibit.examined; exhibit.examined = true;
      this.setInteractionAnimation?.(actor, 'control-use', .6); this.audio?.ui?.();
      this.pushCaption?.('mission', tx(spec.text));
      const all = this.depotExhibitsV188.every(entry => entry.examined);
      if (first && all) this.pushCaption?.('mission', tx(DEPOT_REVEAL_LINE_V188));
      this.onEvent?.({ type: 'depot-exhibit-examined-v188', id: spec.id, first, all, campaignId: 'special-black-cocoon' });
      return true;
    }
    /**
     * Owner decision 2026-12-05 (Kappa): taken by its scouted approach, the hold waves come up that approach — the
     * drained culvert and the ditch ladder (drain), or the foot of the industrial ladder e19 (fence) — alerted, and
     * climb it (the generic mission navigation uses ladders). The other route keeps the original waves. Same count,
     * same cap of six, same clock; saved like the original waves (descriptor x / groundY), so a resume keeps them.
     */
    addedDepotWaveFootV188() {
      const arrival = this.addedDepotArrivalV188, state = this.blackCocoonV121;
      if (!arrival || !state || state.route !== arrival.route) return null;
      const ladder = (this.ladders || []).find(entry => entry.id === arrival.ladderId);
      if (!ladder || !Number.isFinite(ladder.bottom)) return null;
      return { x: ladder.x - 140, groundY: ladder.bottom, ladderId: ladder.id, approach: arrival.kind };
    }
    spawnBlackCocoonWaveV121() {
      const foot = this.addedDepotWaveFootV188();
      if (!foot) return super.spawnBlackCocoonWaveV121();
      const active = (this.enemies || []).filter(enemy => enemy.alive).length;
      if (active >= 6) return 0;
      let spawned = 0;
      for (let index = 0; index < Math.min(2, 6 - active); index += 1) {
        if (this.blackCocoonSpawnV121(index ? 'enemy-006-runner' : 'enemy-005-warrior', foot.x - index * 80, foot.groundY, 'guard', true)) spawned += 1;
      }
      this.onEvent?.({ type: 'black-cocoon-wave', wave: this.blackCocoonV121.wavesSpawned, spawned, approach: foot.approach, ladderId: foot.ladderId, x: foot.x, groundY: foot.groundY });
      return spawned;
    }
    /** MD-4: once, when the surface is reached by the scouted route: safe zone, grace and the checkpoint at the arrival. */
    updateAddedDepotArrivalV188() {
      const arrival = this.addedDepotArrivalV188, state = this.blackCocoonV121;
      if (!arrival || arrival.applied || !state?.surfaceReached || this.mission?.state !== 'active') return null;
      arrival.applied = true;
      if (state.route !== arrival.route) return null;
      const radius = 900, moved = [], held = [];
      const tunnel = (this.platforms || []).find(entry => entry.id === 'bc121-continuous-tunnel');
      for (const enemy of this.enemies || []) {
        if (!enemy?.alive || enemy.isBoss || Math.abs(centre(enemy) - arrival.x) >= radius) continue;
        if (enemy.alert) { held.push(enemy.id); continue; }
        const x = Math.max((tunnel?.x ?? 520) + 20, arrival.x - radius - 40 - enemy.w / 2);
        Object.assign(enemy, { x, y: (tunnel?.y ?? feet(enemy)) - enemy.h, vx: 0, vy: 0, spawnX: x, groundY: tunnel?.y ?? enemy.groundY });
        this.initializeEnemyMissionNavigation?.(enemy);
        moved.push(enemy.id);
      }
      this.insertionGraceV188 = { remaining: 4, total: 4, surfaceArrivalV188: true };
      this.checkpoint = { id: 'insertion', x: this.player.x, y: this.player.y };
      this.blackCocoonCheckpointV121 = this.captureBlackCocoonCheckpointV121?.() || this.blackCocoonCheckpointV121;
      this.pushCaption?.('mission', tx(ADDED_DEPOT_COVER_LINES_V188[arrival.kind].arrival));
      this.onEvent?.({ type: 'added-depot-arrival-v188', arrival: arrival.kind, x: arrival.x, moved, held, cover: clone(arrival.cover) });
      return { moved, held };
    }
    /** MD-4b: when Delta is refused after an arrival by the scouted approach, the line says where Kappa covers it. */
    blackCocoonMilestoneV121(id, text) {
      const result = super.blackCocoonMilestoneV121(id, text);
      const arrival = this.addedDepotArrivalV188, state = this.blackCocoonV121;
      if (id === 'delta' && arrival && state?.route === arrival.route && !arrival.deltaLineV188) {
        arrival.deltaLineV188 = true;
        this.pushCaption?.('mission', tx(ADDED_DEPOT_COVER_LINES_V188[arrival.kind].delta));
      }
      return result;
    }
    addedFreshRuntimeV188() { return { phaseElapsed: 0, nextSpawnAt: null, spawned: 0, serial: 0, holding: null, sentryClock: 0, defence: null }; }
    addedPhaseV188() { const m = this.addedMissionV188; return m ? m.spec.phases[m.phase] : null; }
    addedMessageV188(text, seconds = 4) { if (this.addedMissionV188 && text) { this.addedMissionV188.message = { text, until: seconds }; this.pushCaption?.('mission', text); } }
    placeAddedObjectiveV188() {
      const m = this.addedMissionV188, p = m.places;
      const x = m.spec.end === 'drop' ? p.dropship : m.spec.end === 'grille' ? p.at(.9) + 60 : p.at(.97);
      if (this.objective) Object.assign(this.objective, { x: x - 34, y: p.floorY - 90 });
    }
    /** The steps of the current phase still to do, in order (a `choice` or `optional` step counts as one step). */
    addedOpenStepV188() {
      const m = this.addedMissionV188, ph = this.addedPhaseV188();
      return ph?.steps.find(entry => !m.progress.done.includes(entry.key) && !(m.progress.values[entry.key])) || null;
    }
    enterAddedPhaseV188() {
      const m = this.addedMissionV188, ph = this.addedPhaseV188(), p = m.places, pr = m.progress;
      m.runtime = this.addedFreshRuntimeV188();
      if (ph?.spawn) m.runtime.nextSpawnAt = ph.spawn.first;
      for (const entry of ph?.steps || []) {
        if (entry.kind === 'escort' && !pr.followers.some(f => f.step === entry.key))
          for (let i = 0; i < entry.count; i++) pr.followers.push({ id: `${entry.key}-${i + 1}`, step: entry.key, row: i % 3, x: p.at(entry.at) - 30 + i * 30, state: 'follow' });
        if (entry.kind === 'defend' && !pr.stalls.length) pr.stalls = entry.stalls.map((at, index) => ({ id: `stall-${index + 1}`, x: p.at(at), integrity: R.defence.integrity }));
      }
      if (ph?.debris && !pr.debris.length) pr.debris = Array.from({ length: 7 }, (_, i) => ({ x: p.at(.7 + i * .03), y: p.floorY - 120 - (i % 3) * 70, phase: i * .9 }));
    }
    addedCompleteStepV188(entry, value = null) {
      const m = this.addedMissionV188, pr = m.progress;
      if (value !== null) pr.values[entry.key] = value; else if (!pr.done.includes(entry.key)) pr.done.push(entry.key);
      this.addedMessageV188(tx(entry.message), 5);
      this.onEvent?.({ type: 'added-mission-step-v188', mission: m.id, step: entry.key, value });
      if (!this.addedOpenStepV188()) this.advanceAddedPhaseV188();
    }
    advanceAddedPhaseV188() {
      const m = this.addedMissionV188;
      if (m.phase >= m.spec.phases.length - 1) { m.finished = true; if (this.mission?.objectives) this.mission.objectives.power = true; this.onEvent?.({ type: 'added-mission-ready-v188', mission: m.id }); return false; }
      m.phase += 1; this.enterAddedPhaseV188();
      m.snapshot = { phase: m.phase, progress: clone(m.progress) };
      m.checkpointId = `${m.id}-${this.addedPhaseV188().id}`;
      const x = Math.max(m.places.x0, Math.min(m.places.x1, centre(this.player || { x: m.places.drop, w: 0 })));
      this.setCheckpoint?.(m.checkpointId, x - (this.player?.w || 44) / 2, m.places.floorY - (this.player?.h || 92));
      this.onEvent?.({ type: 'added-mission-phase-v188', mission: m.id, phase: this.addedPhaseV188().id, checkpoint: m.checkpointId });
      // A phase without steps (the way back) is finished as soon as it starts.
      if (!this.addedPhaseV188().steps.length) { m.finished = true; if (this.mission?.objectives) this.mission.objectives.power = true; }
      return true;
    }
    /**
     * Q-IF-4-b (owner decision 2026-12-06): « La route du dépôt » gets its own exterior geometry at start. The three
     * interior storeys of the `colony-multiroute` template give way to one road at the spawn height (same extent, so the
     * places and step fractions keep their meaning), five wrecks as cover, and the shut depot gate past the grille.
     * Off-road pickups and supplies are brought down to the road, clear of the steps; the field clues are placed again.
     */
    applyRouteDepotRoadV188() {
      const anchors = this.missionLevelRuntime?.anchors || {}, floorY = Math.round(anchors.spawn?.y ?? 636);
      const deck = (this.platforms || []).filter(entry => Math.abs(entry.y - floorY) < 2 && entry.w > 0);
      const x0 = deck.length ? Math.min(...deck.map(entry => entry.x)) : 55, x1 = deck.length ? Math.max(...deck.map(entry => entry.x + entry.w)) : 5045;
      const layout = routeDepotRoadLayoutV188({ floorY, x0, x1 });
      this.routeDepotRoadV188 = layout;
      this.routeDepotImagesPass9 = loadDepotArtPass9();
      this.platforms = [{ ...layout.road }];
      this.ladders = []; this.lifts = []; this.doors = []; this.vents = []; this.hazards = []; this.rearEntrancesV130 = [];
      this.walls = [{ ...layout.gate }];
      this.covers = layout.wrecks.map(entry => ({ ...entry }));
      // Keep-out: the steps (deck fractions), the spawn, the dropship, the ditch exit and the gate.
      const spec = addedMissionSpecV188(this.campaign) || {}, busy = [anchors.spawn?.x ?? 180, (anchors.spawn?.x ?? 180) + 160, layout.walkEnd];
      for (const entry of spec.phases || []) for (const item of entry.steps) { busy.push(layout.at(item.at)); if (Number.isFinite(item.exitAt)) busy.push(layout.at(item.exitAt)); }
      for (const wreck of layout.wrecks) busy.push(wreck.x + wreck.w / 2);
      // A step reaches 80 px: nothing else within 150 px of one, items 90 px apart from each other.
      const placed = [], free = x => busy.every(b => Math.abs(b - x) > 150) && placed.every(b => Math.abs(b - x) > 90);
      const settle = item => {
        if (!item || !Number.isFinite(item.x)) return;
        const half = (item.w || 0) / 2, want = item.x + half;
        let best = null;
        for (let c = x0 + 80; c < layout.walkEnd - 200; c += 10) if (free(c) && (best === null || Math.abs(c - want) < Math.abs(best - want))) best = c;
        if (best === null) return;
        Object.assign(item, { x: best - half, y: floorY - (item.h || 0) }); placed.push(best);
      };
      for (const item of [this.weaponPickup, this.toolPickup, this.archiveTerminal, this.powerNode, ...(this.supplies || [])]) settle(item);
      this.configureNarrativeEvidenceV132?.();
      for (const item of this.evidenceActorsV132 || []) settle(item);
      return layout;
    }
    restoreAddedPhaseV188(saved, { reposition = false } = {}) {
      const m = this.addedMissionV188;
      m.phase = Math.max(0, Math.min(m.spec.phases.length - 1, saved.phase)); m.progress = { ...freshProgress(), ...clone(saved.progress) };
      m.snapshot = { phase: m.phase, progress: clone(m.progress) };
      this.enemies = (this.enemies || []).filter(enemy => !enemy.addedMissionV188);
      this.enterAddedPhaseV188();
      m.finished = Boolean(saved.finished) || (!this.addedPhaseV188().steps.length && m.phase > 0);
      if (m.finished && this.mission?.objectives) this.mission.objectives.power = true;
      m.checkpointId = saved.checkpoint || `${m.id}-${this.addedPhaseV188().id}`;
      if (Number.isFinite(saved.x)) {
        // Q-IF-4-b: a checkpoint saved on the old interior deck lands on the road, short of the shut depot gate.
        const road = this.routeDepotRoadV188;
        if (road) saved = { ...saved, x: Math.max(m.places.x0 - 40, Math.min(road.walkEnd - (this.player?.w || 40) - 8, saved.x)) };
        this.checkpoint = { id: m.checkpointId, x: saved.x, y: m.places.floorY - (this.player?.h || 92) };
        if (reposition && this.player) Object.assign(this.player, { x: saved.x, y: this.checkpoint.y, vx: 0, vy: 0, depthZ: 0 });
      }
      if (saved.crossingPass11) restoreDepotLandingPass11(this, saved);
      return true;
    }
    captureResumeState() {
      const state = super.captureResumeState(), m = this.addedMissionV188;
      return m?.snapshot ? { ...state, addedMissionV188: { schema: 188, id: m.id, phase: m.snapshot.phase, progress: clone(m.snapshot.progress), checkpoint: m.checkpointId,
        ...(m.runtime.crossingPass11 ? { crossingPass11: m.runtime.crossingPass11 } : {}),
        x: this.checkpoint?.id === m.checkpointId ? this.checkpoint.x : null, finished: Boolean(m.finished) } } : state;
    }
    restartFromCheckpoint() {
      const restarted = super.restartFromCheckpoint(), m = this.addedMissionV188;
      if (restarted && m?.snapshot) this.restoreAddedPhaseV188({ ...m.snapshot, crossingPass11: m.runtime.crossingPass11, checkpoint: m.checkpointId, x: this.checkpoint?.x });
      return restarted;
    }

    // —— Gravity (story-moyeu only) ——
    addedGravityV188(actor = this.player) {
      const m = this.addedMissionV188;
      if (!m?.spec.gravity || !actor) return 1;
      return addedGravityAtV188(m.spec, (centre(actor) - m.places.x0) / Math.max(1, m.places.x1 - m.places.x0));
    }
    updatePlayer(player, delta, controls) {
      const g = this.addedMissionV188 ? this.addedGravityV188(player) : 1;
      if (!(g < 1) || !player) return super.updatePlayer(player, delta, controls);
      const x0 = player.x, result = super.updatePlayer(player, delta, controls), dt = Math.max(0, Number(delta) || 0);
      if (!player.grounded) { const lift = (1 - g) * R.gravity.standard * dt; player.vy -= lift; player.y -= lift * dt / 2; }
      const speed = 1 - (1 - R.gravity.speedAtMinimum) * (1 - g) / (1 - R.gravity.minimum);
      player.x = x0 + (player.x - x0) * speed;
      return result;
    }

    update(delta) {
      const m = this.addedMissionV188;
      if (!m) { const result = super.update(delta); if (this.addedDepotArrivalV188) this.updateAddedDepotArrivalV188(); return result; }
      const result = super.update(delta);
      if (this.mission?.state !== 'active') return result;
      const dt = Math.min(.1, Math.max(0, Number(delta) || 0)), pr = m.progress, ph = this.addedPhaseV188(), p = m.places;
      m.runtime.phaseElapsed += dt;
      if (m.message && (m.message.until -= dt) <= 0) m.message = null;
      if (m.degrade > 0) m.degrade = Math.max(0, m.degrade - dt);
      this.stepAddedHoldV188(dt);
      const open = this.addedOpenStepV188();
      // Reach, choice (walking on), escort, defend, clear.
      if (open?.kind === 'reach' && this.player?.alive && centre(this.player) >= p.at(open.at)) this.addedCompleteStepV188(open);
      // An optional step (the farm's seeds) is skipped by walking away from it: recorded as not done.
      if (open?.optional && this.player?.alive && Math.abs(centre(this.player) - p.at(open.at)) > 400) {
        pr.values[open.key] = 'skipped'; m.runtime.holding = null; this.onEvent?.({ type: 'added-mission-step-v188', mission: m.id, step: open.key, value: 'skipped' });
        if (!this.addedOpenStepV188()) this.advanceAddedPhaseV188();
      }
      // Q-IF-4-c: walking the trench below the road is the silent way; the patrol is drawn only by a body on the road.
      const ditch = this.routeDepotRoadV188?.ditch, inDitch = Boolean(ditch && this.player?.alive && inRouteDepotDitchV188(ditch, this.player));
      if (open?.kind === 'choice' && ditch && stepDepotCrossingPass11(this, inDitch, lang())) {
        this.addedCompleteStepV188(open, open.values.hold);
      } else if (open?.kind === 'choice' && !m.runtime.crossingPass11 && this.player?.alive && !inDitch && !this.player.climbing && centre(this.player) >= p.at(open.beyond) && !m.runtime.patrol) {
        m.runtime.patrol = true; this.addedMessageV188(tx({ fr: 'Patrouille de drones : la nettoyer, dans le bruit.', en: 'Drone patrol: clear it, in the noise.' }), 5);
        for (let i = 0; i < open.patrol; i++) this.spawnAddedEnemyV188({ near: p.at(open.beyond) + 700 + i * 90, tag: 'patrol' });
      }
      if (open?.kind === 'choice' && m.runtime.patrol && !(this.enemies || []).some(enemy => enemy.alive && enemy.addedMissionV188?.tag === 'patrol')) this.addedCompleteStepV188(open, open.values.beyond);
      if (open?.kind === 'clear') {
        if (!m.runtime.cleared) { m.runtime.cleared = true; for (let i = 0; i < open.count; i++) this.spawnAddedEnemyV188({ near: p.at(open.at) + i * 80, tag: 'nest' }); }
        else if (!(this.enemies || []).some(enemy => enemy.alive && enemy.addedMissionV188?.tag === 'nest') && centre(this.player) >= p.at(open.at) - 400) this.addedCompleteStepV188(open);
      }
      if (open?.kind === 'escort') this.updateAddedFollowersV188(dt, open);
      if (open?.kind === 'defend') this.updateAddedDefenceV188(dt, open);
      if (ph?.observation && !pr.spotted) this.updateAddedObservationV188(dt, ph);
      if (m.phase > 0 && m.spec.phases[m.phase].id === 'withdraw' && pr.spotted) this.updateAddedUnderFireV188(dt);
      // Spawns of the phase (with the insertion safe zone and the grace).
      const spawn = ph?.spawn;
      if (spawn && m.runtime.nextSpawnAt !== null && (!spawn.whileHolding || (m.runtime.holding && !m.runtime.holding.paused)) && m.runtime.phaseElapsed >= m.runtime.nextSpawnAt) {
        if ((this.enemies || []).filter(enemy => enemy.alive && enemy.addedMissionV188).length < spawn.max) this.spawnAddedEnemyV188({});
        m.runtime.nextSpawnAt = m.runtime.phaseElapsed + (this.authoredSpawnIntervalV188?.(spawn.every, false) ?? spawn.every);
      }
      for (const entry of pr.debris) entry.phase += dt;
      return result;
    }
    stepAddedHoldV188(dt) {
      const m = this.addedMissionV188, holding = m.runtime.holding;
      if (!holding) return;
      const entry = this.addedPhaseV188()?.steps.find(item => item.key === holding.key), p = m.places;
      if (!entry) { m.runtime.holding = null; return; }
      if (entry.kind === 'choice' && (m.runtime.crossingPass11 || m.runtime.patrol || this.player?.climbing)) {
        m.runtime.holding = null;
        delete m.progress.holdProgress[entry.key];
        return;
      }
      const inReach = this.player?.alive && Math.abs(centre(this.player) - p.at(entry.at)) <= R.reach + 10 && Math.abs(feet(this.player) - p.floorY) < 40;
      const held = this.keys?.has('KeyE'), sinceHit = (this.mission?.elapsed || 0) - m.lastHitAt;
      holding.paused = !held || !inReach || sinceHit < R.damagePause || (entry.kind === 'observe' && m.progress.spotted);
      if (!held && !inReach) { m.runtime.holding = null; return; }
      if (holding.paused) return;
      const value = (m.progress.holdProgress[entry.key] || 0) + dt / (entry.seconds || 1);
      m.progress.holdProgress[entry.key] = Math.min(1, value);
      if (entry.noisy && (m.runtime.noiseClock = (m.runtime.noiseClock || 0) + dt) >= 1) { m.runtime.noiseClock = 0; this.emitEnemyNoiseV130?.({ x: p.at(entry.at) - 20, y: p.floorY - 80, w: 40, h: 80 }, 1100, 'added-mission'); }
      if (value < 1) return;
      m.runtime.holding = null;
      if (entry.degrade) m.degrade = 2.5;
      if (entry.kind === 'choice') {
        Object.assign(this.player, { x: p.at(entry.exitAt) - this.player.w / 2, vx: 0 });
        this.addedCompleteStepV188(entry, entry.values.hold);
      } else this.addedCompleteStepV188(entry);
    }
    spawnAddedEnemyV188({ near = null, tag = 'phase' } = {}) {
      const m = this.addedMissionV188, runtime = m.runtime, p = m.places;
      if (this.authoredSpawnAllowedV188?.(false) === false) return null;
      const marines = [this.player, this.coopEnabled ? this.coop : null].filter(actor => actor?.alive).map(actor => ({ x: centre(actor) }));
      let x = Number.isFinite(near) && marines.every(entry => Math.abs(entry.x - near) >= R.safeZonePx) ? near : null;
      if (x === null) x = colonySpawnXV188({ marines, side: runtime.spawned % 2 ? 'west' : 'east', deck: { x0: p.x0, x1: p.x1 }, offset: (runtime.spawned % 3) * 60 });
      if (!Number.isFinite(x)) return null;
      const catalog = this.v52EnemyCatalog?.length ? this.v52EnemyCatalog : this.objectiveEnemyCatalog || [];
      const source = catalog.find(entry => entry.id === 'enemy-004-drone-big-chap') || catalog.find(entry => entry.caste !== 'royal' && entry.biology === 'xenomorph')
        || { id: 'enemy-004-drone-big-chap', name: 'Drone', biology: 'xenomorph', health: 80, damage: 12, speed: 1.2 };
      const enemy = this.createEnemy(source, 2600 + (runtime.serial = (runtime.serial || 0) + 1) + m.phase * 100, x, p.floorY, { boss: false, keyCarrier: false });
      Object.assign(enemy, { alert: false, depthZ: 0, addedGraceV188: R.graceSeconds, addedMissionV188: { phase: this.addedPhaseV188()?.id, tag } });
      this.initializeEnemyMissionNavigation?.(enemy);
      this.enemies.push(enemy);
      runtime.spawned += 1;
      this.onEvent?.({ type: 'added-mission-spawn-v188', mission: m.id, enemyId: enemy.id, x: Math.round(x), tag });
      return enemy;
    }
    updateAddedFollowersV188(dt, entry) {
      const m = this.addedMissionV188, pr = m.progress, p = m.places, actor = this.player;
      const mine = pr.followers.filter(f => f.step === entry.key);
      for (const [index, f] of mine.filter(item => item.state === 'follow').entries()) {
        const taker = (this.enemies || []).find(enemy => enemy.alive && !(enemy.addedGraceV188 > 0) && Math.abs(centre(enemy) - f.x) <= R.takeReach && Math.abs(feet(enemy) - p.floorY) < 60);
        if (taker) { f.state = 'lost'; taker.staggerClock = Math.max(taker.staggerClock || 0, 2); this.addedMessageV188(tx({ fr: 'Quelqu’un est emporté dans le noir.', en: 'Someone is dragged into the dark.' }), 3); continue; }
        if (Math.abs(f.x - p.dropship) <= R.homeRadius) { f.state = 'aboard'; continue; }
        if (actor?.alive && Math.abs(centre(actor) - f.x) < 460) {
          const goal = centre(actor) + (actor.facing >= 0 ? -1 : 1) * R.followGap * (index + 1), move = Math.sign(goal - f.x) * Math.min(Math.abs(goal - f.x), R.walkSpeed * dt);
          if (Math.abs(goal - f.x) > 6) { f.x += move; f.moving = true; f.facing = Math.sign(move) || 1; } else f.moving = false;
        }
      }
      if (mine.every(f => f.state !== 'follow')) { pr.counts[entry.key] = mine.filter(f => f.state === 'aboard').length; this.addedCompleteStepV188(entry); }
    }
    updateAddedDefenceV188(dt, entry) {
      const m = this.addedMissionV188, pr = m.progress;
      m.runtime.defence ||= { remaining: entry.seconds };
      const d = m.runtime.defence;
      d.remaining = Math.max(0, d.remaining - dt);
      for (const stall of pr.stalls) {
        if (stall.integrity <= 0) continue;
        const clawing = (this.enemies || []).filter(enemy => enemy.alive && !(enemy.addedGraceV188 > 0) && Math.abs(centre(enemy) - stall.x) < 60).length;
        if (clawing) { stall.integrity = Math.max(0, stall.integrity - clawing * R.defence.clawPerSecond * dt); if (stall.integrity <= 0) this.addedMessageV188(tx({ fr: 'Un étal tombe.', en: 'A stall falls.' }), 3); }
      }
      if (d.remaining <= 0) { pr.counts[entry.key] = pr.stalls.filter(stall => stall.integrity > 0).length; this.addedCompleteStepV188(entry); }
    }
    /** Sentries sweep their cone; being inside a cone raises the meter (less when crouched); 100 = spotted. */
    addedSentriesV188(ph) {
      const m = this.addedMissionV188, p = m.places, t = m.runtime.phaseElapsed;
      return ph.observation.sentries.map((entry, index) => {
        const base = p.at(entry.at), swing = (p.at(entry.at + entry.span) - base) * Math.sin(t / (5 + index));
        const facing = Math.cos(t / (3.2 + index * .7)) >= 0 ? 1 : -1;
        return { x: base + swing, facing };
      });
    }
    updateAddedObservationV188(dt, ph) {
      const m = this.addedMissionV188, pr = m.progress, actor = this.player;
      if (!actor?.alive) return;
      const x = centre(actor), inCone = this.addedSentriesV188(ph).some(s => (x - s.x) * s.facing > 0 && Math.abs(x - s.x) <= R.observation.coneRange);
      const step = stepDetectionV188(pr.detection, { inCone, crouched: Boolean(actor.crouching), dt });
      pr.detection = step.value;
      if (step.spotted) {
        pr.spotted = true; m.runtime.holding = null;
        this.addedMessageV188(tx({ fr: 'Repéré ! L’observation est finie : repli au dropship, sous le feu.', en: 'Spotted! The observation is over: fall back to the dropship, under fire.' }), 6);
        this.onEvent?.({ type: 'added-mission-spotted-v188', mission: m.id });
        // The observation ends: the targets left undone are lost; the withdrawal phase begins.
        while (this.addedPhaseV188()?.observation) if (!this.advanceAddedPhaseV188()) break;
      }
    }
    updateAddedUnderFireV188(dt) {
      const m = this.addedMissionV188, p = m.places, actor = this.player;
      if (!actor?.alive) return;
      const nearest = Math.min(...(addedMissionSpecV188(m.id).phases.find(entry => entry.observation)?.observation.commandos || [1]).map(at => Math.abs(p.at(at) - centre(actor))));
      if (nearest > R.observation.fireRange) return;
      m.runtime.fireClock = (m.runtime.fireClock || 0) + dt;
      if (m.runtime.fireClock >= .5) { m.runtime.fireClock = 0; this.damagePlayer(actor, R.observation.fireDamagePerSecond / 2, { source: 'company-fire-v188' }); }
    }
    updateEnemy(enemy, delta) {
      // Kappa (2026-12-05): a wave creature still at the foot of the scouted approach heads for the ladder head; the
      // tactics layer only pursues what it sees, so its patrol home is set on the surface (re-derived on a resume).
      const foot = enemy?.alive && enemy.blackCocoonRoleV121 === 'guard' && ['hold', 'board'].includes(this.blackCocoonV121?.phase) ? this.addedDepotWaveFootV188() : null;
      if (foot && enemy.tacticsV130 && enemy.tacticsV130.mode !== 'pursuit' && Math.abs(feet(enemy) - foot.groundY) < 30 && Math.abs(centre(enemy) - foot.x) < 700) {
        const arrival = this.addedDepotArrivalV188;
        Object.assign(enemy.tacticsV130, { mode: 'patrol', homeX: arrival.x - enemy.w / 2, homeY: arrival.groundY - enemy.h, lastKnown: null });
      }
      if (enemy?.addedGraceV188 > 0) { enemy.addedGraceV188 = Math.max(0, enemy.addedGraceV188 - Math.max(0, Number(delta) || 0)); enemy.vx = 0; return; }
      return super.updateEnemy(enemy, delta);
    }
    damagePlayer(actor, amount, options = {}) {
      const before = actor ? (Number(actor.health) || 0) + (Number(actor.armor) || 0) : 0, result = super.damagePlayer(actor, amount, options);
      if (this.addedMissionV188 && actor && (Number(actor.health) || 0) + (Number(actor.armor) || 0) < before) this.addedMissionV188.lastHitAt = this.mission?.elapsed || 0;
      return result;
    }

    // —— Interaction ——
    setHeldGameplayKeyV77(code, active, source = 'keyboard') {
      const up = code === 'ArrowUp' || code === 'KeyW';
      const press = this.routeDepotRoadV188 && active && !this.keys?.has(code)
        && (up ? !this.keys?.has('ArrowUp') && !this.keys?.has('KeyW') : code === 'KeyE' && source === 'touch-KeyE');
      const result = super.setHeldGameplayKeyV77(code, active, source);
      if (!press || !this.keys.has(code) || !this.canPerformGameplayAction?.(this.player)) return result;
      const m = this.addedMissionV188, step = this.addedOpenStepV188(), player = this.player;
      if (up && step?.key === 'approach' && !m.runtime.patrol && !player.climbing && player.grounded
        && !this.keys.has('ShiftLeft') && Math.abs(feet(player) - m.places.floorY) < 3
        && Math.abs(centre(player) - m.places.at(step.at)) <= R.reach) {
        markDepotLandingPass11(this, m.runtime.crossingPass11 ? null : 'road', lang());
        this.audio?.ui?.();
      } else if (!up && (step?.kind === 'choice' || step?.kind === 'hold')
        && this.selectInteractionTargetV188?.(player)?.key === step.key) {
        // The touch button's click fires on release. Start a timed action on
        // pointerdown, retaining the native click for all one-shot inspections.
        this.interact(player);
      }
      return result;
    }
    addedCandidatesV188(actor) {
      const m = this.addedMissionV188;
      if (!m || !actor?.alive || actor.downed || this.mission?.state !== 'active') return [];
      if (this.routeDepotRoadV188?.ditch && inRouteDepotDitchV188(this.routeDepotRoadV188.ditch, actor)) return []; // Q-IF-4-c: nothing to use from the trench
      const ph = this.addedPhaseV188(), p = m.places, list = [];
      const steps = (ph?.steps || []).filter(entry => !m.progress.done.includes(entry.key) && !m.progress.values[entry.key] && ['inspect', 'hold', 'observe', 'choice'].includes(entry.kind));
      const open = this.addedOpenStepV188();
      for (const entry of steps) {
        if (entry !== open || (entry.kind === 'choice' && (m.runtime.crossingPass11 || m.runtime.patrol || actor.climbing))) continue;
        const x = p.at(entry.at);
        if (Math.abs(centre(actor) - x) > R.reach || Math.abs(feet(actor) - p.floorY) >= 40) continue;
        const progress = Math.round((m.progress.holdProgress[entry.key] || 0) * 100), holding = m.runtime.holding?.key === entry.key;
        const prompt = entry.kind === 'inspect' ? tx(entry.label) : `${tx(entry.label)} · ${holding && m.runtime.holding.paused ? (lang() === 'en' ? 'INTERRUPTED ' : 'INTERROMPU ') : ''}${progress} %`;
        list.push({ kind: 'added-mission-v188', category: 'action', key: entry.key, target: { x: x - 20, y: p.floorY - 60, w: 40, h: 60 }, distance: Math.abs(centre(actor) - x), prompt, hold: entry.kind !== 'inspect' });
      }
      return list;
    }
    interactionCandidatesV188(actor = this.player) {
      const list = super.interactionCandidatesV188(actor);
      // Q-IF-3: the depot exhibits join the cocoon's own actions; the nearest action wins (the shared selection takes the first).
      if (this.depotExhibitsV188?.length) { const exhibits = this.depotExhibitCandidatesV188(actor); if (exhibits.length) return [...list, ...exhibits].sort((a, b) => a.distance - b.distance); }
      if (!this.addedMissionV188) return list;
      return [...this.addedCandidatesV188(actor).sort((a, b) => a.distance - b.distance), ...list.filter(entry => !(entry.kind === 'power' || entry.kind === 'objective-hold-v188'))];
    }
    interact(actor = this.player) {
      if (this.depotExhibitsV188?.length && this.mission?.state === 'active') {
        const pick = this.selectInteractionTargetV188?.(actor);
        if (pick?.kind === 'depot-exhibit-v188') return this.examineDepotExhibitV188(actor, pick.target);
      }
      const choice = this.addedMissionV188 && this.mission?.state === 'active' ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind !== 'added-mission-v188') return super.interact(actor);
      const m = this.addedMissionV188, entry = this.addedPhaseV188().steps.find(item => item.key === choice.key);
      this.setInteractionAnimation?.(actor, 'control-use', .6); this.audio?.ui?.();
      if (entry.kind === 'inspect') { this.addedCompleteStepV188(entry); return true; }
      m.runtime.holding = { key: entry.key, paused: false };
      return true;
    }
    getInteractionPrompt(actor = this.player) {
      const choice = this.addedMissionV188 && actor?.alive ? this.selectInteractionTargetV188?.(actor) : null;
      return choice?.kind === 'added-mission-v188' ? choice.prompt : super.getInteractionPrompt(actor);
    }
    addedMissingV188() {
      const m = this.addedMissionV188;
      if (!m) return '';
      if (m.finished) return m.progress.followers.some(f => f.state === 'follow') ? (lang() === 'en' ? 'PEOPLE NOT ABOARD YET' : 'PERSONNES PAS ENCORE À BORD') : '';
      return tx(m.runtime.crossingPass11 ? DITCH_ON_FOOT_PASS11 : this.addedPhaseV188().label).toUpperCase();
    }
    // Like the convoy and relay layers, the mission's own steps replace the template objective's requirements.
    missingObjectiveRequirement(options) { return this.addedMissionV188 ? this.addedMissingV188() : super.missingObjectiveRequirement(options); }
    missingExtractionRequirement() { return this.addedMissionV188 ? this.addedMissingV188() : super.missingExtractionRequirement(); }
    admitNativeTerminalInteractionV156(actor, target) {
      if (this.addedMissionV188 && target && target === this.powerNode) return false;
      return super.admitNativeTerminalInteractionV156 ? super.admitNativeTerminalInteractionV156(actor, target) : true;
    }
    phaseLabel() { const m = this.addedMissionV188; return m ? tx(m.runtime.crossingPass11 ? DITCH_ON_FOOT_PASS11 : this.addedPhaseV188().label).toUpperCase() : super.phaseLabel(); }
    objectivePanelContentV188(language) {
      const m = this.addedMissionV188;
      if (!m) return super.objectivePanelContentV188?.(language) || null;
      const l = language === 'en' ? 'en' : 'fr';
      return { steps: m.spec.phases.map((entry, index) => ({ key: entry.id, label: (index === m.phase && m.runtime.crossingPass11 ? DITCH_ON_FOOT_PASS11 : entry.label)[l], done: index < m.phase || (index === m.phase && Boolean(m.finished)) })) };
    }
    addedMissionResultV188() {
      const m = this.addedMissionV188;
      if (!m) return null;
      return Object.freeze({ campaignId: m.id, replay: m.replay, phase: this.addedPhaseV188().id, finished: Boolean(m.finished), record: addedMissionResultRecordV188(m.id, m.progress) });
    }
    addedHudLinesV188() {
      const m = this.addedMissionV188, pr = m.progress, ph = this.addedPhaseV188(), en = lang() === 'en', lines = [];
      if (m.spec.gravity) lines.push(`${en ? 'GRAVITY' : 'GRAVITÉ'} ${Math.round(this.addedGravityV188() * 100)} %`);
      if (ph?.observation && !pr.spotted) lines.push(`${en ? 'DETECTION' : 'DÉTECTION'} ${Math.round(pr.detection)} %${this.player?.crouching ? '' : en ? ' · CROUCH (S)' : ' · S'.replace(' · S', ' · ACCROUPI (S)')}`);
      const defence = m.runtime.defence;
      if (defence) lines.push(`${en ? 'POWER BACK IN' : 'COURANT DANS'} ${Math.ceil(defence.remaining)} s · ${en ? 'STALLS' : 'ÉTALS'} ${pr.stalls.filter(s => s.integrity > 0).length}/${pr.stalls.length}`);
      const followers = pr.followers.filter(f => f.state !== 'lost');
      if (pr.followers.length) lines.push(`${en ? 'ABOARD' : 'À BORD'} ${pr.followers.filter(f => f.state === 'aboard').length}/${followers.length}`);
      if (ph?.debris) lines.push(en ? 'TRACKER: CONTACTS EVERYWHERE (DEBRIS)' : 'DÉTECTEUR : CONTACTS PARTOUT (DÉBRIS)');
      if (!lines.length) lines.push(this.addedMissingV188() || (en ? 'EXTRACTION AVAILABLE' : 'EXTRACTION DISPONIBLE'));
      return lines;
    }
    objectiveProgressText() { return this.addedMissionV188 ? this.addedHudLinesV188()[0] : super.objectiveProgressText(); }
    getSnapshot() {
      const snapshot = super.getSnapshot(), m = this.addedMissionV188;
      return m ? { ...snapshot, addedMissionV188: { id: m.id, phase: this.addedPhaseV188().id, finished: Boolean(m.finished), checkpoint: m.checkpointId, gravity: this.addedGravityV188(),
        progress: clone({ ...m.progress, holdProgress: undefined }), missing: this.addedMissingV188() } } : snapshot;
    }
    /** Slots added-mission-<id>-<step> (markers), -stall, -commando, -sentry, -debris, -follower: Canvas primitives, art to create. */
    drawForgeNpcsV158(ctx) {
      super.drawForgeNpcsV158?.(ctx);
      const exit = this.addedDepotExitV188, bc = this.blackCocoonV121;
      if (exit && ctx && bc?.relayContact && !bc.surfaceReached && this.blackCocoonPropsV121?.[exit.prop]) {
        const prop = this.blackCocoonPropsV121[exit.prop];
        ctx.save(); ctx.textAlign = 'center'; ctx.font = '700 11px monospace'; ctx.fillStyle = '#e9d07a';
        ctx.fillText(lang() === 'en' ? 'SCOUTED · HALF DONE' : 'REPÉRÉE · À MOITIÉ PRÊTE', prop.x, prop.groundY - prop.h - 14);
        ctx.strokeStyle = '#e9d07a'; ctx.setLineDash([6, 4]); ctx.strokeRect(prop.x - prop.w / 2 - 6, prop.groundY - prop.h - 6, prop.w + 12, prop.h + 6); ctx.restore();
      }
      const arrival = this.addedDepotArrivalV188;
      if (arrival && ctx && bc && !bc.boarded) drawAddedDepotArrivalV188(ctx, arrival, { drained: bc.route === 'cooling', english: lang() === 'en' });
      if (this.depotExhibitsV188?.length && ctx && bc && !bc.boarded) {
        const near = new Set(this.depotExhibitCandidatesV188(this.player).map(entry => entry.key));
        for (const exhibit of this.depotExhibitsV188) drawDepotExhibitV188(ctx, exhibit, { time: this.mission?.elapsed || 0, english: lang() === 'en', highlight: near.has(exhibit.id) });
      }
      const m = this.addedMissionV188;
      if (!m || !ctx) return;
      const p = m.places, pr = m.progress, y = p.floorY, ph = this.addedPhaseV188();
      ctx.save();
      try {
        for (const [phaseIndex, entry] of m.spec.phases.entries()) for (const item of entry.steps) {
          if (!['inspect', 'hold', 'observe', 'choice', 'clear'].includes(item.kind)) continue;
          const x = p.at(item.at), doneStep = pr.done.includes(item.key) || pr.values[item.key];
          ctx.globalAlpha = phaseIndex === m.phase ? 1 : .45;
          // Keep the inspection point at its original x even where the clue sits
          // off to one side. A small illuminated tab leaves the actual prop visible.
          if (this.routeDepotRoadV188 && this.routeDepotImagesPass9?.get('verge')?.naturalWidth) {
            ctx.fillStyle = '#060b0d'; ctx.fillRect(x - 11, y - 53, 22, 14);
            ctx.strokeStyle = doneStep ? '#68e2a5' : '#f6d982'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x - 6, y - 48); ctx.lineTo(x - (doneStep ? 2 : 0), y - 43);
            ctx.lineTo(x + 6, y - (doneStep ? 50 : 48)); ctx.stroke();
            continue;
          }
          ctx.fillStyle = doneStep ? '#3e4a40' : item.kind === 'choice' ? '#3a2f22' : '#55605a'; ctx.fillRect(x - 24, y - 54, 48, 54);
          ctx.fillStyle = doneStep ? '#5fd18b' : '#d8c27a'; ctx.fillRect(x - 6, y - 48, 12, 6);
        }
        ctx.globalAlpha = 1;
        if (m.runtime.holding && !m.runtime.holding.paused) { const item = ph.steps.find(s => s.key === m.runtime.holding.key); if (item) drawWeldSparksV188(ctx, p.at(item.at), y - 40, this.mission?.elapsed || 0, .5); }
        for (const stall of pr.stalls) { ctx.fillStyle = stall.integrity > 0 ? '#7a5b34' : '#2a2420'; ctx.fillRect(stall.x - 40, y - 46, 80, 46); ctx.fillStyle = '#c9a54a'; ctx.fillRect(stall.x - 40, y - 52, 80 * stall.integrity / R.defence.integrity, 4); }
        for (const f of pr.followers) if (f.state === 'follow') drawColonyCivilianV188(ctx, { x: f.x, feetY: y, row: f.row, pose: f.moving ? 'walk' : 'idle', facing: f.facing || 1 });
        if (ph?.observation || m.spec.phases.some(entry => entry.observation) && m.phase >= m.spec.phases.findIndex(entry => entry.observation)) {
          const obs = m.spec.phases.find(entry => entry.observation);
          ctx.fillStyle = '#2b3138'; ctx.fillRect(p.at(.62) - 90, y - 150, 360, 110); // company transport (primitive)
          ctx.fillStyle = '#c8ccd2'; for (const at of obs.observation.commandos) ctx.fillRect(p.at(at) - 10, y - 88, 20, 88);
          if (ph?.observation) for (const s of this.addedSentriesV188(ph)) {
            ctx.fillStyle = '#e8eef4'; ctx.fillRect(s.x - 11, y - 92, 22, 92);
            ctx.fillStyle = 'rgba(255,220,140,.12)'; ctx.beginPath(); ctx.moveTo(s.x, y - 70); ctx.lineTo(s.x + s.facing * R.observation.coneRange, y - 150); ctx.lineTo(s.x + s.facing * R.observation.coneRange, y); ctx.closePath(); ctx.fill();
          }
        }
        for (const d of pr.debris) { ctx.fillStyle = '#6d726e'; ctx.fillRect(d.x + Math.sin(d.phase) * 18, d.y + Math.cos(d.phase * .7) * 24, 18, 10); }
      } finally { ctx.restore(); }
    }
    // —— Q-IF-4 (2026-12-05): « La route du dépôt » drawn outdoors in the rain (route-depot-exterior-v188.js) ——
    routeDepotExteriorV188() { return Boolean(this.addedMissionV188 && isRouteDepotExteriorV188(this.addedMissionV188.id)); }
    routeDepotDrawOptionsV188() {
      return { images: this.routeDepotImagesPass9, cameraX: this.camera?.x || 0, cameraY: this.camera?.y || 0, time: this.animationTime || this.mission?.elapsed || 0,
        reducedMotion: Boolean(this.accessibilityRuntime?.reducedMotion || this.reducedMotion) };
    }
    drawBackdrop(ctx) {
      if (!this.routeDepotExteriorV188()) return super.drawBackdrop(ctx);
      drawRouteDepotBackdropV188(ctx, this.routeDepotDrawOptionsV188());
    }
    drawFloors(ctx) {
      if (!this.routeDepotExteriorV188()) return super.drawFloors(ctx);
      const options = this.routeDepotDrawOptionsV188(), road = this.routeDepotRoadV188;
      if (road) drawRouteDepotSetPiecesV188(ctx, road, options);
      for (const floor of (this.platforms || []).filter(platform => platform.floor)) drawRouteDepotGroundV188(ctx, floor, options);
      if (road) drawRouteDepotRoadV188(ctx, road, options);
      if (road?.ditch) drawRouteDepotDitchV188(ctx, road.ditch, options);
    }
    // —— Q-IF-4-c (owner decision 2026-12-06): the playable trench below the road (route-depot-ditch) ——
    // The trench is the road's own terrain, held apart from the template lists (platforms, ladders, covers stay those of
    // the road): only player bodies use its rungs, its floor, its banks and its shelters; enemies stay on the road.
    routeDitchBodyV188(entity) {
      return Boolean(this.routeDepotRoadV188?.ditch && entity && (entity === this.player || (this.coopEnabled && entity === this.coop)));
    }
    nearestLadder(entity, direction = 0) {
      const found = super.nearestLadder(entity, direction), ditch = this.routeDepotRoadV188?.ditch;
      if (found || !this.routeDitchBodyV188(entity)) return found;
      const c = centre(entity), f = feet(entity);
      return ditch.ladders.filter(ladder => Math.abs(c - ladder.x) < DITCH_LADDER_REACH_PASS11 && f >= ladder.top - 2 && f <= ladder.bottom + 2
        && (direction >= 0 || f > ladder.top + .01) && (direction <= 0 || f < ladder.bottom - .01))
        .sort((a, b) => Number(b.id === entity.ladderId) - Number(a.id === entity.ladderId) || Math.abs(c - a.x) - Math.abs(c - b.x))[0];
    }
    resolveVertical(entity, previousBottom) {
      const result = super.resolveVertical(entity, previousBottom), ditch = this.routeDepotRoadV188?.ditch;
      if (!this.routeDitchBodyV188(entity) || entity.grounded) return result;
      const floor = ditch.floor, c = centre(entity);
      if (c > floor.x && c < floor.x + floor.w && entity.vy >= 0 && previousBottom <= floor.y + 12 && feet(entity) >= floor.y) {
        entity.y = floor.y - entity.h; entity.vy = 0; entity.grounded = true;
      }
      return result;
    }
    resolveHorizontal(entity, previousX) {
      const result = super.resolveHorizontal(entity, previousX), ditch = this.routeDepotRoadV188?.ditch;
      if (!this.routeDitchBodyV188(entity) || entity.climbing) return result;
      if (feet(entity) <= ditch.floorY + 6) {
        // Constrain the lead marine only, before leaving the road. Backtracking
        // remains possible, and the second ladder always leads to the grille.
        const rt = this.addedMissionV188?.runtime;
        if (entity === this.player && rt?.crossingPass11 && !rt.ditchExitReached && centre(entity) > ditch.entryX + 30) {
          entity.x = ditch.entryX + 30 - entity.w / 2; entity.vx = 0;
        }
        return result;
      }
      // The banks close the trench: in at one mouth, out at the other.
      const min = ditch.x, max = ditch.x + ditch.w - entity.w;
      if (entity.x < min || entity.x > max) { entity.x = Math.max(min, Math.min(max, entity.x)); entity.vx = 0; }
      return result;
    }
    findCover(entity) {
      const found = super.findCover(entity), ditch = this.routeDepotRoadV188?.ditch;
      if (found || !this.routeDitchBodyV188(entity) || !inRouteDepotDitchV188(ditch, entity)) return found;
      return findPlayerCoverV124(entity, ditch.shelters);
    }
    enemyTargetPerceivedV130(enemy, actor) {
      const ditch = this.routeDepotRoadV188?.ditch;
      // Out of sight from the road: a body in the trench is not perceived by an enemy that is not in it with them.
      if (ditch && this.routeDitchBodyV188(actor) && inRouteDepotDitchV188(ditch, actor) && !inRouteDepotDitchV188(ditch, enemy)) return false;
      return super.enemyTargetPerceivedV130 ? super.enemyTargetPerceivedV130(enemy, actor) : true;
    }
    // Q-IF-4-b: the zone line names the road, not the colony template's interior zones (as the Act V road does).
    missionLocalZoneV121() {
      const road = this.routeDepotRoadV188;
      if (!road || !this.addedMissionV188) return super.missionLocalZoneV121?.() ?? null;
      const x = centre(this.player || { x: 0, w: 0 }), en = lang() === 'en', biome = en ? 'Outdoors' : 'extérieur';
      if (x < road.fence.from) return { id: 'route-depot-road', label: en ? 'Cocyte · road to the depot' : 'Cocyte · route du dépôt', biome };
      if (x < road.culverts[1].x) return { id: 'route-depot-fence', label: en ? 'Cocyte · perimeter fence' : 'Cocyte · clôture d’enceinte', biome };
      return { id: 'route-depot-gate', label: en ? 'Cocyte · depot gate' : 'Cocyte · portail du dépôt', biome };
    }
    // Q-IF-4-b: wrecks and the depot gate are drawn from their colliders (route-depot-wreck-*, route-depot-gate).
    drawWorldProp(ctx, key, x, baseline, maxHeight, fallbackWidth) {
      if (this.routeDepotRoadV188 && String(key || '').startsWith('route-depot-')) return drawRouteDepotPropV188(ctx, key, x, baseline, maxHeight, fallbackWidth, { english: lang() === 'en', images: this.routeDepotImagesPass9 });
      return super.drawWorldProp(ctx, key, x, baseline, maxHeight, fallbackWidth);
    }
    drawWall(ctx, wall) {
      if (this.routeDepotRoadV188 && wall?.routeDepotV188) return drawRouteDepotPropV188(ctx, wall.art, wall.x, wall.y + wall.h, wall.h, wall.w, { english: lang() === 'en', images: this.routeDepotImagesPass9 });
      return super.drawWall(ctx, wall);
    }
    // The colony's interior dressing (pipe shafts, ceiling cables, foreground pipes) has no place on the road.
    drawMaintenancePipes(ctx) { return this.routeDepotExteriorV188() ? 0 : super.drawMaintenancePipes(ctx); }
    drawCeilingCables(ctx) { return this.routeDepotExteriorV188() ? 0 : super.drawCeilingCables?.(ctx); }
    drawForegroundPipes(ctx) { return this.routeDepotExteriorV188() ? 0 : super.drawForegroundPipes?.(ctx); }
    drawForeground(ctx) {
      if (!this.routeDepotExteriorV188()) return super.drawForeground(ctx);
      this.drawHazardForegroundOverlays?.(ctx);
      drawRouteDepotRainV188(ctx, this.routeDepotDrawOptionsV188());
    }
    drawHud(ctx) {
      super.drawHud(ctx);
      const m = this.addedMissionV188;
      if (!m || !ctx || this.mission?.state !== 'active') return;
      ctx.save();
      try {
        ctx.textAlign = 'center'; ctx.font = '700 12px monospace'; ctx.fillStyle = '#e2d6a8';
        this.addedHudLinesV188().slice(1).forEach((line, index) => ctx.fillText(line, 640, 190 + index * 16));
        if (this.routeDepotRoadV188?.ditch) drawDepotCrossingPass11(ctx, this, lang(), R.reach);
        if (m.degrade > 0) { ctx.globalAlpha = Math.min(.8, m.degrade / 2.5); for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? '#d8d8d8' : '#202020'; ctx.fillRect(0, (i * 37 + Math.floor((this.mission?.elapsed || 0) * 400)) % 720, 1280, 3); } ctx.globalAlpha = 1; }
        if (m.message) { ctx.font = '14px sans-serif'; ctx.fillStyle = 'rgba(4,12,9,.82)'; ctx.fillRect(140, 600, 1000, 28); ctx.fillStyle = '#d8e6d8'; ctx.fillText(m.message.text, 640, 619); }
      } finally { ctx.restore(); }
    }
  };
}
export { isAddedMissionV188 };

/** MD-4 slot `added-depot-arrival-<kind>` (Canvas primitives, no image): the drained culvert, its ladder and the ditch
 * (drain), or the « TÊTE D’ÉCHELLE » plate at the head of the industrial ladder (fence). World coordinates. */
export function drawAddedDepotArrivalV188(ctx, arrival, { drained = false, english = false } = {}) {
  if (!ctx?.save || !arrival) return false;
  ctx.save();
  try {
    ctx.font = '700 10px monospace'; ctx.textAlign = 'center';
    if (arrival.kind === 'ditch') {
      const c = arrival.culvert, x = arrival.ladderX ?? arrival.x - 160, top = arrival.groundY, bottom = c ? c.y : top + 100;
      if (c) { ctx.fillStyle = '#1a1f1d'; ctx.fillRect(c.x, c.y - 46, c.w, 46); ctx.fillStyle = drained ? '#2c3430' : '#22323a'; ctx.fillRect(c.x, c.y - 10, c.w, 10);
        ctx.strokeStyle = '#4a5550'; ctx.lineWidth = 2; for (let rx = c.x + 30; rx < c.x + c.w; rx += 60) { ctx.beginPath(); ctx.moveTo(rx, c.y - 46); ctx.lineTo(rx, c.y); ctx.stroke(); } }
      ctx.fillStyle = '#121615'; ctx.fillRect(x - 46, top - 6, 92, 10); // the ditch cut into the surface
      ctx.strokeStyle = '#7a8178'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 16, top); ctx.lineTo(x - 16, bottom); ctx.moveTo(x + 16, top); ctx.lineTo(x + 16, bottom); ctx.stroke();
      ctx.lineWidth = 2; for (let ry = top + 12; ry < bottom; ry += 20) { ctx.beginPath(); ctx.moveTo(x - 16, ry); ctx.lineTo(x + 16, ry); ctx.stroke(); }
      ctx.fillStyle = drained ? '#9fd18b' : '#d8c27a';
      ctx.fillText(english ? (drained ? 'DRAINAGE DITCH · DRAINED' : 'DRAINAGE DITCH · FLOODED') : (drained ? 'FOSSÉ DE DRAINAGE · VIDÉ' : 'FOSSÉ DE DRAINAGE · EN EAU'), x, top - 14);
    } else {
      ctx.fillStyle = '#2a2f2b'; ctx.fillRect(arrival.x - 40, arrival.groundY - 30, 80, 16);
      ctx.fillStyle = '#d8c27a'; ctx.fillText(english ? 'LADDER HEAD' : 'TÊTE D’ÉCHELLE', arrival.x, arrival.groundY - 18);
    }
    return true;
  } catch { return false; } finally { ctx.restore(); }
}
