// V188 — combat de la campagne, lot C : le siège de C5 « La nuit des murs »
// (`act5-port-walls`) et l'évacuation (`act5-evacuation`) sur le gabarit
// `colony-multiroute` de Port-Méridien (bible §5.6 étape 7, §6.2 `colony-c5`,
// §6.4 « C5 », §5.7.1). Une couche comme les niveaux dédiés C1-C4
// (colony-mission-levels-v188.js) : identifiants, objectifs de campagne,
// récompenses, avantages du conseil et bonus de lancement des murs ne changent
// pas ; la rencontre générique (roster, horde, événements du gabarit) laisse la
// place à des phases écrites, puis l'objectif existant (défendre / tenir la zone)
// est rempli par la dernière phase.
//
// Siège (`act5-port-walls`), [PROPOSÉ] :
// - le mur reconstruit coupe la rue à la porte est (le sas de sécurité du
//   gabarit) sur toute sa hauteur ; une brèche nord, dans le mur du fond près de
//   l'entrepôt, est la seconde voie d'entrée ; chaque point a une intégrité, que
//   les créatures griffent et que le marine répare (E maintenu) ;
// - les sentinelles sont les sentinelles portables du projet (placeables V86 :
//   arc de ±60°, portée 620 px, munitions, points de vie, attaques des
//   créatures) ; le niveau des Murs et sas et les tourelles de Sanaa en donnent
//   le nombre ; bandes de munitions à la caisse du mur, réparation maintenue,
//   pivot de l'arc ;
// - vagues écrites par phase, rythmées par le directeur de tension (registre
//   Action de la mission) ; fusées éclairantes au mur pour éclairer l'approche ;
// - tentative de récupération de la créature capturée à bord du Tantalus (ligne
//   « Tenir » avec créature capturée, §5.7.1) : jouée par la liaison radio du
//   quai pendant la dernière vague ;
// - issue enregistrée de façon additive (`storyCampaignV188.act5.siegeV188`) et
//   lue par l'appel de CIN-61, la fin et l'épilogue existants.
// Évacuation (`act5-evacuation`) : trois colonnes de colons marchent de l'abri à
// la zone d'embarquement ; le marine les couvre puis tient la zone pendant
// l'embarquement ; état lisible (colonne, embarqués, pertes, départ).
// Règles communes : toute apparition hostile naît à 900 px au moins de chaque
// marine et attend 4 s ; un checkpoint par phase, écrit au début de la phase ;
// interactions maintenues mises en pause par un coup, jamais remises à zéro.
//
// Fidélité (aucune fidélité « 1:1 ») — documenté : sentinelles UA 571-C avec
// compteur de munitions, portes soudées, fusées éclairantes des marines
// (*Aliens*, 1986, et son édition spéciale, 1991) ; adapté par le projet : mur
// reconstruit, brèche nord, tourelles de Sanaa, liaison radio du quai, colonnes
// d'évacuation ; à définir : l'art des emplacements (primitives Canvas nommées).
import { drawTownspersonV188 } from './mission-people-v188.js';
import { createPlaceablesStateV86 } from './placeables-state-v86.js';
import { settleEscortV188, drawEscortedV188 } from './escort-behaviour-v188.js';
import { drawColonyCivilianV188, drawWeldSparksV188 } from './colony-level-art-v188.js';
import { act5StateV188 } from './story-act5-v188.js';
import { colonyWallsLevelV188 } from './colony-missions-v188.js';
import { drawColonyFormV188 } from './colony-level-forms-v188.js';
import { UD4L_RAMP_FOOT_V188, drawUd4lHullV188, drawUd4lRampV188 } from './level-dropship-slots-v188.js';
import { HUB_DROPSHIP_HANGAR_ART_V139 } from './hub-dropship-hangar-art-v139.js';
let evacuationHull = null;
const evacuationHullV188 = () => { if (!evacuationHull && typeof Image === 'function') { evacuationHull = new Image(); evacuationHull.src = HUB_DROPSHIP_HANGAR_ART_V139.asset; } return evacuationHull; };

export const COLONY_SIEGE_IDS_V188 = Object.freeze(['act5-port-walls', 'act5-evacuation']);
export const isColonySiegeCampaignV188 = id => COLONY_SIEGE_IDS_V188.includes(typeof id === 'string' ? id : id?.id);
export const COLONY_SIEGE_SENTRY_CATALOG_ID_V188 = 'equipment-020-portable-sentry';

/** [PROPOSÉ] valeurs du siège et de l'évacuation (1 m ≈ 51 px, marine 44 × 92 px). */
export const COLONY_SIEGE_RULES_V188 = Object.freeze({
  pxPerMetre: 51, safeZonePx: 900, graceSeconds: 4, reach: 76, band: 24, damagePause: .9,
  prepareSeconds: 50,
  breach: Object.freeze({ base: 60, perWallLevel: 20, claw: 2, repairPerSecond: 20, reopenFraction: .5, face: 22 }),
  sentry: Object.freeze({ base: 1, wallsTier3: 2, sanaa: 2, minGap: 90, breachGap: 110, repairSeconds: 3, belts: 3, sanaaBelts: 2, rearmHealth: 50 }),
  shelter: Object.freeze({ people: 12, radius: 170, lossEvery: 4 }),
  flare: Object.freeze({ count: 3, seconds: 20, radius: 520, slow: .7, throwPx: 420 }),
  recovery: Object.freeze({ seconds: 75, holdSeconds: 5 }),
  evacuation: Object.freeze({ groups: 3, perGroup: 4, walkSpeed: 120, boardSeconds: 28, takeReach: 40, haltRange: 260, clearRange: 300 })
});
const R = COLONY_SIEGE_RULES_V188;
const SOURCES = Object.freeze({ drone: 'enemy-004-drone-big-chap', warrior: 'enemy-005-warrior' });
const t = (fr, en) => Object.freeze({ fr, en });

export const COLONY_SIEGE_PHASES_V188 = Object.freeze({
  'act5-port-walls': Object.freeze([
    Object.freeze({ id: 'prepare', label: t('Monter les sentinelles sur le mur', 'Mount the sentries on the wall') }),
    Object.freeze({ id: 'dusk', label: t('Tenir la porte est', 'Hold the east gate') }),
    Object.freeze({ id: 'north', label: t('Tenir la brèche nord', 'Hold the north breach') }),
    Object.freeze({ id: 'last', label: t('Tenir jusqu’à l’aube', 'Hold until dawn') }),
    Object.freeze({ id: 'dawn', label: t('Rejoindre le quai à l’aube', 'Reach the quay at dawn') })
  ]),
  'act5-evacuation': Object.freeze([
    Object.freeze({ id: 'column-1', label: t('Couvrir la première colonne', 'Cover the first column') }),
    Object.freeze({ id: 'board-1', label: t('Tenir l’embarquement du premier départ', 'Hold the first departure’s boarding') }),
    Object.freeze({ id: 'column-2', label: t('Couvrir la deuxième colonne', 'Cover the second column') }),
    Object.freeze({ id: 'board-2', label: t('Tenir l’embarquement du deuxième départ', 'Hold the second departure’s boarding') }),
    Object.freeze({ id: 'column-3', label: t('Couvrir la dernière colonne', 'Cover the last column') }),
    Object.freeze({ id: 'board-3', label: t('Tenir l’embarquement du dernier départ', 'Hold the last departure’s boarding') }),
    Object.freeze({ id: 'extract', label: t('Embarquer dans le dernier départ', 'Board the last departure') })
  ])
});
export const colonySiegePhaseIdsV188 = id => (COLONY_SIEGE_PHASES_V188[id] || []).map(entry => entry.id);

// —— Règles pures ——
/** What the save gives the siege at launch (walls level, Sanaa's turrets, the recovery attempt). */
export function colonySiegeSetupV188(save, campaignId) {
  if (!isColonySiegeCampaignV188(campaignId)) return null;
  const state = act5StateV188(save), replay = Array.isArray(save?.galaxy?.completedCampaignIds) && save.galaxy.completedCampaignIds.includes(campaignId);
  const wallsLevel = Math.max(0, Math.min(3, Math.floor(Number(colonyWallsLevelV188(save)) || 0)));
  const turrets = state.advantages.includes('turrets');
  const recoveryAttempt = campaignId === 'act5-port-walls' && !replay && state.decision?.option === 'hold' && state.decision.recoveryAttempt === true;
  return Object.freeze({ campaignId, replay, wallsLevel, turrets, recoveryAttempt, ...colonySiegeDefenceV188({ wallsLevel, turrets }) });
}
/** [PROPOSÉ] Walls level and Sanaa's advantage → breach integrity, sentries, ammunition belts. */
export function colonySiegeDefenceV188({ wallsLevel = 0, turrets = false } = {}) {
  const level = Math.max(0, Math.min(3, Math.floor(Number(wallsLevel) || 0)));
  return Object.freeze({ breachMax: R.breach.base + R.breach.perWallLevel * level,
    sentries: R.sentry.base + (level >= 3 ? R.sentry.wallsTier3 : 0) + (turrets ? R.sentry.sanaa : 0),
    belts: R.sentry.belts + (turrets ? R.sentry.sanaaBelts : 0) });
}
/** One step of a breach point: creatures claw it, a held repair raises it; it reopens (closes) above half. */
export function stepBreachV188(breach, { clawing = 0, repairing = false, dt = 0 } = {}) {
  const max = Math.max(1, Number(breach?.max) || 1), step = Math.max(0, Number(dt) || 0);
  let integrity = Math.max(0, Math.min(max, Number(breach?.integrity) || 0)), breached = breach?.breached === true, event = null;
  integrity = Math.max(0, integrity - Math.max(0, clawing) * R.breach.claw * step);
  if (repairing) integrity = Math.min(max, integrity + R.breach.repairPerSecond * step);
  if (!breached && integrity <= 0) { breached = true; event = 'breached'; }
  else if (breached && integrity >= max * R.breach.reopenFraction) { breached = false; event = 'sealed'; }
  return { integrity, breached, event };
}
/** A gate spawn x: outside the wall, beyond the safe zone of every marine, on the street. */
export function colonySiegeGateSpawnXV188({ marines = [], wallX = 0, streetEnd = 5000, offset = 0 } = {}) {
  const xs = marines.map(entry => entry.x), far = xs.length ? Math.max(...xs) : wallX;
  const x = Math.round(Math.max(wallX + 520, far + R.safeZonePx + 40) + offset);
  if (x > streetEnd || xs.some(entry => Math.abs(entry - x) < R.safeZonePx)) return null;
  return x;
}
/** Roll-call penalty of the night (losses at the shelter or in the columns), never below zero. */
export const colonySiegeLossesV188 = result => Math.max(0, Math.floor(Number(result?.losses) || 0));

const clone = value => JSON.parse(JSON.stringify(value));
const centre = actor => actor.x + (actor.w || 0) / 2;
const feet = actor => actor.y + (actor.h || 0);
const actorIdOf = actor => String(actor?.crewId || actor?.operatorId || (actor ? actor.coop ? 'coop' : 'player' : ''));

/** Places on the colony template, measured on the generated level (pure). */
export function colonySiegePlacesV188(engine) {
  const anchors = engine?.missionLevelRuntime?.anchors || {}, floorY = Math.round(anchors.spawn?.y ?? 636);
  const node = (id, fallback) => { const entry = (engine?.platforms || []).find(item => item.id === `node-platform-${id}`); return entry ? Math.round(entry.x + entry.w / 2) : fallback; };
  const door = id => (engine?.doors || []).find(entry => entry.id === id) || null;
  const street = (engine?.platforms || []).filter(entry => Math.abs(entry.y - floorY) < 1 && entry.w > 0);
  const streetEnd = street.length ? Math.max(...street.map(entry => entry.x + entry.w)) - 40 : 5000;
  const gateDoor = door('security-gate'), mainGate = door('colony-main-gate');
  const wallX = gateDoor ? Math.round(gateDoor.x + gateDoor.w / 2) : 3099;
  const plaza = node('colony-plaza', 1947), streetA = node('colony-street-a', 1259), quay = node('colony-gate', 660);
  const extraction = Math.round(anchors.extraction?.x ?? 4920), pad = node('colony-pad', 4210);
  return Object.freeze({ template: 'colony-multiroute', floorY, streetEnd, drop: Math.round(anchors.spawn?.x ?? 180), quay, plaza,
    streetB: node('colony-street-b', 2690), pad, extraction, gateDoor, mainGate,
    wallX, north: streetA + 130, shelter: plaza, crate: wallX - 260, flares: wallX - 160, link: plaza - 300,
    zone: Object.freeze({ x0: extraction - 260, x1: extraction + 40 }), shuttle: extraction + 60 });
}

function initialProgress(campaignId, places, setup) {
  const defence = setup?.breachMax ? setup : colonySiegeDefenceV188(setup || {});
  if (campaignId === 'act5-port-walls') return {
    breaches: [{ id: 'gate', x: places.wallX, integrity: defence.breachMax, max: defence.breachMax, breached: false },
      { id: 'north', x: places.north, integrity: defence.breachMax, max: defence.breachMax, breached: false, pending: 0 }],
    carried: defence.sentries, belts: defence.belts, belt: 0, flares: R.flare.count, flare: null, sentries: [],
    losses: 0, breachEvents: 0, sentriesLost: 0, flaresUsed: 0,
    recovery: setup?.recoveryAttempt ? { due: true, started: false, remaining: R.recovery.seconds, hold: 0, result: null } : null
  };
  return { carried: defence.sentries, belts: defence.belts, belt: 0, sentries: [], losses: 0, boarded: 0, departures: 0, sentriesLost: 0,
    civilians: Array.from({ length: R.evacuation.groups * R.evacuation.perGroup }, (_, index) => ({ id: `colonist-${index + 1}`,
      group: Math.floor(index / R.evacuation.perGroup) + 1, row: index % 3, x: places.shelter - 120 + (index % R.evacuation.perGroup) * 34,
      state: index < R.evacuation.perGroup ? 'ready' : 'wait' })) };
}

export function withColonySiegeV188(Base) {
  if (Base.colonySiegeV188) return Base;
  return class ColonySiegeV188 extends Base {
    static colonySiegeV188 = true;

    start(options = {}) {
      this.colonySiegeV188 = null;
      const campaignId = options.campaign?.id || null, siege = isColonySiegeCampaignV188(campaignId) && !options.editorProject;
      // The generic horde director gives way to the written waves (the template stays).
      const result = super.start(siege ? { ...options, hordeDirectorV132: false } : options);
      if (!siege || !this.missionLevelRuntime || this.editorMode) return result;
      const places = colonySiegePlacesV188(this), setup = options.colonySiegeV188 && options.colonySiegeV188.campaignId === campaignId ? options.colonySiegeV188 : colonySiegeSetupV188(null, campaignId);
      const progress = initialProgress(campaignId, places, setup);
      this.colonySiegeV188 = { schema: 188, campaignId, places, setup, phase: 0, progress, snapshot: null, checkpointId: null,
        runtime: this.colonySiegeFreshRuntimeV188(), message: null, lastHitAt: -Infinity, sparks: 0 };
      this.prepareColonySiegeV188();
      const saved = this.lastResumeResult?.applied ? options.resumeState?.colonySiegeV188 : null;
      if (saved && saved.campaignId === campaignId && saved.schema === 188 && Number.isInteger(saved.phase) && saved.progress) this.restoreColonySiegePhaseV188(saved, { reposition: true });
      else { this.colonySiegeV188.snapshot = { phase: 0, progress: clone(progress) }; this.materializeColonySiegeV188(); }
      this.colonySiegeMessageV188(campaignId === 'act5-port-walls'
        ? `La nuit tombe sur Port-Méridien. ${progress.carried} sentinelle(s) à monter sur le mur, ${progress.belts} bande(s) de munitions.`
        : 'Évacuation négociée : trois départs. Couvrir les colonnes de l’abri jusqu’à la zone d’embarquement.', 6);
      this.onEvent?.({ type: 'colony-siege-ready-v188', campaignId, phase: this.colonySiegePhaseIdV188(), sentries: progress.carried, recovery: Boolean(progress.recovery) });
      return result;
    }

    colonySiegeFreshRuntimeV188() { return { phaseElapsed: 0, plans: {}, serial: 0, holding: null, shelterClock: 0, lossClock: {} }; }
    colonySiegePhaseIdV188() { const s = this.colonySiegeV188; return s ? colonySiegePhaseIdsV188(s.campaignId)[s.phase] || null : null; }

    prepareColonySiegeV188() {
      const s = this.colonySiegeV188, p = s.places;
      this.enemies = [];
      if (this.mission?.objectives) this.mission.objectives.boss = true;
      for (const event of this.missionLevelEvents?.values?.() || []) event.triggered = true;
      for (const spawn of this.missionLevelSpawns?.values?.() || []) spawn.active = true;
      for (const node of this.objectiveNodes || []) { node.active = true; node.hiddenV188 = true; }
      for (const lift of this.lifts || []) { lift.y = p.floorY; lift.controlledV130 = false; lift.stateV130 = 'idle'; lift.dwellV130 = 0; }
      if (p.mainGate) Object.assign(p.mainGate, { open: true, levelLocked: false, lockedBy: null });
      // The security gate is the wall's east gate: its frame stays open, the rebuilt wall stands in it (siege), or the column walks through (evacuation).
      if (p.gateDoor) Object.assign(p.gateDoor, { open: true, levelLocked: s.campaignId === 'act5-port-walls', lockedBy: null, colonySiegeGateV188: s.campaignId === 'act5-port-walls' });
      if (this.vehicle?.active) {
        // The M577 stays at the quay: no APC behind the walls (as in C1, C3 and C4).
        this.vehicle.active = false; this.vehicle.occupied = false; this.vehicle.driver = null; this.vehicle.passengers = [];
        this.vehicle.deploymentStatus = 'colony-siege-v188';
        for (const actor of [this.player, this.coop]) if (actor) actor.inVehicle = false;
      }
      if (s.campaignId === 'act5-evacuation' && this.objective) Object.assign(this.objective, { x: p.zone.x1 - 34, y: p.floorY - 90 });
    }

    // —— Phases, checkpoints, resume ——
    colonySiegeCheckpointPlaceV188(phaseId) {
      const s = this.colonySiegeV188, p = s.places;
      if (s.campaignId === 'act5-port-walls') return { dusk: p.wallX - 320, north: p.shelter + 120, last: p.shelter + 120, dawn: p.wallX - 320 }[phaseId] ?? null;
      if (phaseId.startsWith('column')) return p.shelter + 140;
      return p.zone.x0 - 120;
    }
    advanceColonySiegePhaseV188() {
      const s = this.colonySiegeV188, ids = colonySiegePhaseIdsV188(s.campaignId);
      if (s.phase >= ids.length - 1) return false;
      s.phase += 1; s.runtime = this.colonySiegeFreshRuntimeV188();
      const phaseId = ids[s.phase];
      this.enterColonySiegePhaseV188(phaseId);
      this.syncColonySiegeSentriesV188();
      s.snapshot = { phase: s.phase, progress: clone(s.progress) };
      const x = this.colonySiegeCheckpointPlaceV188(phaseId);
      if (Number.isFinite(x)) {
        s.checkpointId = `${s.campaignId}-${phaseId}`;
        this.setCheckpoint(s.checkpointId, x - (this.player?.w || 44) / 2, s.places.floorY - (this.player?.h || 92));
      }
      this.colonySiegeMessageV188(COLONY_SIEGE_PHASES_V188[s.campaignId][s.phase].label.fr, 4);
      this.onEvent?.({ type: 'colony-siege-phase-v188', campaignId: s.campaignId, phase: phaseId, checkpoint: s.checkpointId });
      return true;
    }
    enterColonySiegePhaseV188(phaseId) {
      const s = this.colonySiegeV188, pr = s.progress;
      if (phaseId === 'dawn' || phaseId === 'extract') {
        // The objective of the campaign (defend the colony / hold the extraction zone) is fulfilled by the phases.
        if (this.objectiveState) { this.objectiveState.started = true; this.objectiveState.holdRemaining = 0; }
        if (this.mission?.objectives) this.mission.objectives.route = true;
        this.markObjectiveAction?.(s.campaignId === 'act5-port-walls' ? 'colony-walls-held' : 'colony-evacuation-held', { losses: pr.losses });
        if (s.campaignId === 'act5-port-walls' && this.objective) Object.assign(this.objective, { x: s.places.quay - 34, y: s.places.floorY - 90 });
      }
      if (phaseId === 'last' && pr.recovery?.due && !pr.recovery.started) {
        pr.recovery.started = true;
        this.colonySiegeMessageV188('BISHOP-9 (radio du Tantalus) : « Une équipe de la compagnie force le sas du laboratoire. » Liaison du quai : verrouiller à distance !', 7);
        this.onEvent?.({ type: 'colony-siege-recovery-started-v188' });
      }
      if (phaseId.startsWith('column')) { const group = Number(phaseId.split('-')[1]); for (const entry of pr.civilians || []) if (entry.group === group && entry.state === 'wait') entry.state = 'ready'; }
    }
    restoreColonySiegePhaseV188(saved, { reposition = false } = {}) {
      const s = this.colonySiegeV188, ids = colonySiegePhaseIdsV188(s.campaignId);
      s.phase = Math.max(0, Math.min(ids.length - 1, saved.phase));
      s.progress = { ...initialProgress(s.campaignId, s.places, s.setup), ...clone(saved.progress) };
      s.snapshot = { phase: s.phase, progress: clone(s.progress) };
      s.runtime = this.colonySiegeFreshRuntimeV188();
      const x = this.colonySiegeCheckpointPlaceV188(ids[s.phase]);
      if (Number.isFinite(x)) {
        s.checkpointId = `${s.campaignId}-${ids[s.phase]}`;
        this.checkpoint = { id: s.checkpointId, x: x - (this.player?.w || 44) / 2, y: s.places.floorY - (this.player?.h || 92) };
        if (reposition) for (const [index, actor] of [this.player, this.coop].entries()) if (actor) { actor.x = this.checkpoint.x - index * 52; actor.y = this.checkpoint.y; actor.vx = 0; actor.vy = 0; actor.depthZ = 0; }
      }
      if (['dawn', 'extract'].includes(ids[s.phase])) this.enterColonySiegePhaseV188(ids[s.phase]);
      this.materializeColonySiegeV188();
      return true;
    }
    /** Rebuilds what the progress implies: siege spawns and the siege sentries come back exactly as the phase began. */
    materializeColonySiegeV188() {
      const s = this.colonySiegeV188;
      this.enemies = (this.enemies || []).filter(enemy => !enemy.colonySiegeV188);
      if (this.placeablesV86?.instances) {
        this.placeablesV86.instances = this.placeablesV86.instances.filter(item => !String(item.instanceId).startsWith('siege-sentry-'));
        for (const entry of s.progress.sentries) this.placeablesV86.instances.push(this.buildColonySiegeSentryV188(entry));
      }
    }
    buildColonySiegeSentryV188(entry) {
      const [instance] = createPlaceablesStateV86([{ id: COLONY_SIEGE_SENTRY_CATALOG_ID_V188, name: 'Portable Sentry', action: 'deploy-sentry', charges: 1, maxCharges: 1, remaining: 1, uses: 0, magnitude: 12 }]).instances;
      const floorY = this.colonySiegeV188.places.floorY;
      const health = Math.max(0, Math.min(instance.maxHealth, Number.isFinite(entry.health) ? entry.health : instance.maxHealth));
      Object.assign(instance, { instanceId: entry.id, id: entry.id, status: health > 0 ? 'deployed' : 'destroyed', sourceUseRecorded: true, onGround: true,
        x: Math.round(entry.x - instance.w / 2), y: floorY - instance.h, facing: entry.facing === -1 ? -1 : 1, ownerCrewId: actorIdOf(this.player),
        ammo: Math.max(0, Math.min(instance.maxAmmo, Number.isFinite(entry.ammo) ? entry.ammo : instance.maxAmmo)), health, colonySiegeV188: true,
        supportSurface: { id: 'colony-siege-street', kind: 'floor', x: Math.round(entry.x - 60), y: floorY, w: 120, h: 22 } });
      return instance;
    }
    colonySiegeSentryInstancesV188() { return (this.placeablesV86?.instances || []).filter(item => String(item.instanceId).startsWith('siege-sentry-')); }
    /** The progress record of the sentries follows the live instances (ammo, health, facing, destroyed). */
    syncColonySiegeSentriesV188() {
      const s = this.colonySiegeV188;
      for (const entry of s?.progress.sentries || []) {
        const instance = this.colonySiegeSentryInstancesV188().find(item => item.instanceId === entry.id);
        if (!instance) continue;
        if (instance.status === 'destroyed' && !entry.lost) { entry.lost = true; s.progress.sentriesLost += 1; }
        Object.assign(entry, { ammo: instance.ammo, health: Math.max(0, instance.health), facing: instance.facing, x: Math.round(instance.x + instance.w / 2) });
        if (instance.status !== 'destroyed') entry.lost = false;
      }
    }
    captureResumeState() {
      const state = super.captureResumeState(), s = this.colonySiegeV188;
      if (!s?.snapshot) return state;
      return { ...state, colonySiegeV188: { schema: 188, campaignId: s.campaignId, phase: s.snapshot.phase, progress: clone(s.snapshot.progress), checkpoint: s.checkpointId } };
    }
    restartFromCheckpoint() {
      const restarted = super.restartFromCheckpoint(), s = this.colonySiegeV188;
      if (restarted && s?.snapshot) this.restoreColonySiegePhaseV188(s.snapshot);
      return restarted;
    }

    // —— Spawns ——
    colonySiegeMarinesV188() { return [this.player, this.coopEnabled ? this.coop : null].filter(actor => actor?.alive && !actor.downed); }
    colonySiegeSourceV188(kind) {
      const catalog = this.v52EnemyCatalog?.length ? this.v52EnemyCatalog : this.objectiveEnemyCatalog || [];
      return catalog.find(entry => entry.id === SOURCES[kind]) || catalog.find(entry => entry.caste !== 'royal' && entry.biology === 'xenomorph')
        || { id: SOURCES[kind], name: kind === 'warrior' ? 'Warrior' : 'Drone', biology: 'xenomorph', health: kind === 'warrior' ? 120 : 80, damage: 12, speed: 1.2 };
    }
    spawnColonySiegeEnemyV188(kind, x, { side = 'out', plan = null } = {}) {
      const s = this.colonySiegeV188, serial = (s.runtime.serial = (s.runtime.serial || 0) + 1) + s.phase * 100;
      const enemy = this.createEnemy(this.colonySiegeSourceV188(kind), 1400 + serial, x, s.places.floorY, { boss: false, keyCarrier: false });
      Object.assign(enemy, { alert: true, depthZ: 0, colonySiegeGraceV188: R.graceSeconds, colonySiegeV188: { phase: this.colonySiegePhaseIdV188(), side, plan } });
      this.initializeEnemyMissionNavigation?.(enemy);
      this.enemies.push(enemy);
      this.onEvent?.({ type: 'colony-siege-spawn-v188', kind, side, enemyId: enemy.id, x: Math.round(x), phase: this.colonySiegePhaseIdV188() });
      return enemy;
    }
    /** Written waves of each phase [PROPOSÉ]: source (gate, north breach, east road), count, live cap, interval. */
    colonySiegePlansV188() {
      const s = this.colonySiegeV188, phase = this.colonySiegePhaseIdV188();
      if (s.campaignId === 'act5-port-walls') return {
        dusk: [{ key: 'dusk-gate', source: 'gate', total: 6, maxAlive: 3, interval: 6, first: 4, pool: ['drone'] }],
        north: [{ key: 'north-gate', source: 'gate', total: 4, maxAlive: 2, interval: 8, first: 6, pool: ['drone'] },
          { key: 'north-breach', source: 'north', total: 5, maxAlive: 3, interval: 6, first: 3, pool: ['drone'] }],
        last: [{ key: 'last-gate', source: 'gate', total: 8, maxAlive: 4, interval: 4.5, first: 3, pool: ['drone', 'drone', 'warrior'] },
          { key: 'last-breach', source: 'north', total: 4, maxAlive: 2, interval: 7, first: 8, pool: ['drone'] }]
      }[phase] || [];
      if (phase.startsWith('column')) return [{ key: `${phase}-road`, source: 'road', total: 3 + Number(phase.split('-')[1]), maxAlive: 2, interval: 7, first: 5, pool: ['drone'] }];
      if (phase.startsWith('board')) return [{ key: `${phase}-road`, source: 'road', total: 3 + Number(phase.split('-')[1]), maxAlive: 3, interval: 6, first: 4, pool: ['drone', 'drone', 'warrior'] }];
      return [];
    }
    colonySiegePlanStateV188(plan) {
      const runtime = this.colonySiegeV188.runtime;
      return runtime.plans[plan.key] ||= { spawned: 0, nextAt: runtime.phaseElapsed + (plan.first ?? 3) };
    }
    updateColonySiegeSpawnsV188() {
      const s = this.colonySiegeV188, runtime = s.runtime, p = s.places, marines = this.colonySiegeMarinesV188().map(actor => ({ x: centre(actor) }));
      for (const plan of this.colonySiegePlansV188()) {
        const state = this.colonySiegePlanStateV188(plan);
        if (state.spawned >= plan.total || runtime.phaseElapsed < state.nextAt) continue;
        const alive = (this.enemies || []).filter(enemy => enemy.alive && enemy.colonySiegeV188?.plan === plan.key).length + (plan.source === 'north' ? s.progress.breaches[1].pending : 0);
        if (alive >= plan.maxAlive) continue;
        // The tension director paces the written waves (bible §0.3, §56.4): no new creature during a peak or a relax.
        if (this.authoredSpawnAllowedV188?.(false) === false) { state.nextAt = runtime.phaseElapsed + 2; continue; }
        const kind = plan.pool[state.spawned % plan.pool.length];
        if (plan.source === 'north') {
          // They gather behind the north wall and claw at the breach; they come through only once it is open.
          s.progress.breaches[1].pending += 1;
          this.onEvent?.({ type: 'colony-siege-north-gathering-v188', pending: s.progress.breaches[1].pending });
        } else {
          const x = plan.source === 'gate' ? colonySiegeGateSpawnXV188({ marines, wallX: p.wallX, streetEnd: p.streetEnd, offset: (state.spawned % 3) * 50 })
            : this.colonySiegeRoadSpawnXV188(marines, state.spawned);
          if (!Number.isFinite(x)) { state.nextAt = runtime.phaseElapsed + 1; continue; }
          this.spawnColonySiegeEnemyV188(kind, x, { side: plan.source === 'gate' ? 'out' : 'in', plan: plan.key });
        }
        state.spawned += 1;
        state.nextAt = runtime.phaseElapsed + (this.authoredSpawnIntervalV188?.(plan.interval, false) ?? plan.interval);
      }
      // The north breach is open: one gathered creature comes through at a time, never inside a marine's 900 px.
      const north = s.progress.breaches?.[1];
      if (north?.breached && north.pending > 0 && runtime.phaseElapsed >= (runtime.northNextAt || 0)
        && !marines.some(entry => Math.abs(entry.x - north.x) < R.safeZonePx)) {
        north.pending -= 1; runtime.northNextAt = runtime.phaseElapsed + 1.5;
        this.spawnColonySiegeEnemyV188('drone', north.x, { side: 'in', plan: s.campaignId === 'act5-port-walls' && this.colonySiegePhaseIdV188() === 'last' ? 'last-breach' : 'north-breach' });
        runtime.northWait = 0;
      } else if (north?.pending > 0) {
        // Held off at the north wall (intact, or a marine stands within 900 px of the hole): after a while they go
        // round to the east gate [PROPOSÉ], so a held breach never stalls the night.
        runtime.northWait = (runtime.northWait || 0) + (Number(this.colonySiegeLastDtV188) || 0);
        const x = runtime.northWait >= 10 ? colonySiegeGateSpawnXV188({ marines, wallX: p.wallX, streetEnd: p.streetEnd }) : null;
        if (Number.isFinite(x)) {
          north.pending -= 1; runtime.northWait = 7;
          this.spawnColonySiegeEnemyV188('drone', x, { side: 'out', plan: this.colonySiegePhaseIdV188() === 'last' ? 'last-breach' : 'north-breach' });
          this.onEvent?.({ type: 'colony-siege-north-rerouted-v188', pending: north.pending });
        }
      }
    }
    /** Evacuation: creatures come from the depot road, ahead of or behind the marines, outside their safe zone. */
    colonySiegeRoadSpawnXV188(marines, index) {
      const p = this.colonySiegeV188.places, xs = marines.map(entry => entry.x);
      const tries = index % 2 ? ['west', 'east'] : ['east', 'west'];
      for (const side of tries) {
        const base = side === 'east' ? Math.max(...xs) : Math.min(...xs), x = Math.round(base + (side === 'east' ? 1 : -1) * (R.safeZonePx + 40));
        if (x < p.drop + 200 || x > p.streetEnd) continue;
        if (xs.some(entry => Math.abs(entry - x) < R.safeZonePx)) continue;
        return x;
      }
      return null;
    }
    colonySiegePhaseClearV188() {
      const s = this.colonySiegeV188, phase = this.colonySiegePhaseIdV188(), plans = this.colonySiegePlansV188();
      if (!plans.length) return false;
      return plans.every(plan => this.colonySiegePlanStateV188(plan).spawned >= plan.total)
        && !(this.enemies || []).some(enemy => enemy.alive && enemy.colonySiegeV188?.phase === phase)
        && !(s.progress.breaches?.[1]?.pending > 0);
    }

    // —— Update ——
    update(delta) {
      const s = this.colonySiegeV188;
      if (!s) return super.update(delta);
      const result = super.update(delta);
      if (this.mission?.state !== 'active') return result;
      const dt = Math.min(.1, Math.max(0, Number(delta) || 0));
      s.runtime.phaseElapsed += dt; s.sparks = Math.max(0, s.sparks - dt); this.colonySiegeLastDtV188 = dt;
      if (s.message && (s.message.until -= dt) <= 0) s.message = null;
      // Held interactions first: a hit this frame pauses a repair before the breach step applies it.
      this.stepColonySiegeHoldV188(dt);
      if (s.campaignId === 'act5-port-walls') this.updateColonySiegeWallsV188(dt); else this.updateColonySiegeEvacuationV188(dt);
      if (this.mission?.state === 'active') this.updateColonySiegeSpawnsV188();
      return result;
    }
    updateColonySiegeWallsV188(dt) {
      const s = this.colonySiegeV188, pr = s.progress, p = s.places, phase = this.colonySiegePhaseIdV188();
      if (phase === 'prepare' && (pr.carried <= 0 || s.runtime.phaseElapsed >= R.prepareSeconds)) {
        this.colonySiegeMessageV188('Les premières silhouettes sur la route du dépôt. Tenir la porte est !', 5);
        this.advanceColonySiegePhaseV188(); return;
      }
      // Breach points: clawed by the creatures held at the wall or gathered behind it.
      const gate = pr.breaches[0], north = pr.breaches[1], holding = s.runtime.holding;
      const clawing = (this.enemies || []).filter(enemy => enemy.alive && enemy.colonySiegeClawV188).length;
      for (const [breach, count] of [[gate, clawing], [north, north.pending]]) {
        const repairing = holding?.key === `breach:${breach.id}` && !holding.paused;
        const step = stepBreachV188(breach, { clawing: count, repairing, dt });
        Object.assign(breach, { integrity: step.integrity, breached: step.breached });
        if (step.event === 'breached') {
          pr.breachEvents += 1;
          this.colonySiegeMessageV188(breach.id === 'gate' ? 'La porte est cède ! Réparer la porte (E maintenu) ou tenir la rue.' : 'La brèche nord est ouverte ! Ils passent par le mur du fond.', 5);
          this.onEvent?.({ type: 'colony-siege-breached-v188', breach: breach.id, events: pr.breachEvents });
        }
        if (step.event === 'sealed') { this.colonySiegeMessageV188(breach.id === 'gate' ? 'Porte est réparée : le mur tient.' : 'Brèche nord colmatée.', 3); this.onEvent?.({ type: 'colony-siege-sealed-v188', breach: breach.id }); }
      }
      // A rebuilt wall: marines do not walk through it while the gate holds.
      if (!gate.breached) for (const actor of this.colonySiegeMarinesV188()) if (actor.x + actor.w > p.wallX - R.breach.face) { actor.x = p.wallX - R.breach.face - actor.w; actor.vx = Math.min(0, actor.vx || 0); }
      this.updateColonySiegeShelterV188(dt);
      this.updateColonySiegeFlareV188(dt);
      if (pr.recovery?.started && !pr.recovery.result) {
        pr.recovery.remaining = Math.max(0, pr.recovery.remaining - dt);
        if (pr.recovery.remaining <= 0) {
          pr.recovery.result = 'taken';
          this.colonySiegeMessageV188('BISHOP-9 : « Ils ont forcé la cellule. La créature est à bord de leur navette. »', 6);
          this.onEvent?.({ type: 'colony-siege-recovery-v188', result: 'taken' });
        }
      }
      if (['dusk', 'north', 'last'].includes(phase) && this.colonySiegePhaseClearV188()) {
        const next = { dusk: 'Accalmie. Ils remontent par le mur du fond, vers la brèche nord.', north: 'Dernière vague avant l’aube.', last: 'L’aube se lève sur Port-Méridien. Le mur a tenu : rejoindre le quai.' }[phase];
        this.colonySiegeMessageV188(next, 5);
        if (phase === 'last' && pr.recovery?.started && !pr.recovery.result) pr.recovery.result = 'taken';
        this.advanceColonySiegePhaseV188();
      }
    }
    /** Creatures inside the shelter cost colonists, one every few seconds each [PROPOSÉ]. */
    updateColonySiegeShelterV188(dt) {
      const s = this.colonySiegeV188, pr = s.progress, p = s.places;
      for (const enemy of this.enemies || []) {
        if (!enemy.alive || !enemy.colonySiegeV188 || enemy.colonySiegeGraceV188 > 0 || Math.abs(centre(enemy) - p.shelter) > R.shelter.radius || Math.abs(feet(enemy) - p.floorY) > 60) continue;
        const clock = (s.runtime.lossClock[enemy.id] = (s.runtime.lossClock[enemy.id] ?? R.shelter.lossEvery * .5) + dt);
        if (clock >= R.shelter.lossEvery && pr.losses < R.shelter.people) {
          s.runtime.lossClock[enemy.id] = 0; pr.losses += 1;
          this.colonySiegeMessageV188(`L’abri est atteint ! Colons perdus : ${pr.losses}.`, 3);
          this.onEvent?.({ type: 'colony-siege-loss-v188', losses: pr.losses });
        }
      }
    }
    updateColonySiegeFlareV188(dt) {
      const pr = this.colonySiegeV188.progress, flare = pr.flare;
      if (!flare) return;
      flare.remaining = Math.max(0, flare.remaining - dt);
      if (flare.remaining <= 0) { pr.flare = null; return; }
      // Lit by the flare: revealed, and they slow down in the light [PROPOSÉ].
      for (const enemy of this.enemies || []) if (enemy.alive && Math.abs(centre(enemy) - flare.x) <= R.flare.radius) {
        enemy.revealed = Math.max(enemy.revealed || 0, .5);
        enemy.supportSlowFactorV72 = Math.min(enemy.supportSlowClockV72 > 0 ? enemy.supportSlowFactorV72 || 1 : 1, R.flare.slow);
        enemy.supportSlowClockV72 = Math.max(enemy.supportSlowClockV72 || 0, .12);
      }
    }
    updateColonySiegeEvacuationV188(dt) {
      const s = this.colonySiegeV188, pr = s.progress, p = s.places, phase = this.colonySiegePhaseIdV188(), rules = R.evacuation;
      const group = Number(phase.split('-')[1]) || 0, threats = (this.enemies || []).filter(enemy => enemy.alive && !(enemy.colonySiegeGraceV188 > 0));
      for (const enemy of threats) enemy.colonySiegeTakeClockV188 = Math.max(0, (enemy.colonySiegeTakeClockV188 || 0) - dt);
      for (const entry of pr.civilians) {
        if (!['walk', 'halt', 'board'].includes(entry.state)) continue;
        // A creature in reach takes a colonist; the column halts while one stands just ahead of it.
        const taker = threats.find(enemy => !(enemy.colonySiegeTakeClockV188 > 0) && Math.abs(centre(enemy) - entry.x) <= rules.takeReach && Math.abs(feet(enemy) - p.floorY) < 60);
        if (taker) {
          // One colonist per contact, then the creature drags it away for a moment [PROPOSÉ].
          entry.state = 'lost'; pr.losses += 1; taker.staggerClock = Math.max(taker.staggerClock || 0, 1); taker.colonySiegeTakeClockV188 = 3;
          this.colonySiegeMessageV188(`Un colon est emporté. Pertes : ${pr.losses}.`, 3);
          this.onEvent?.({ type: 'colony-siege-loss-v188', losses: pr.losses, colonist: entry.id }); continue;
        }
        if (entry.state === 'walk' || entry.state === 'halt') {
          const blocked = threats.some(enemy => { const dx = centre(enemy) - entry.x; return dx > 0 && dx <= rules.haltRange && Math.abs(feet(enemy) - p.floorY) < 60; });
          entry.state = blocked ? 'halt' : 'walk';
          if (!blocked) { entry.x = Math.min(p.zone.x0 + 30 + (Number(entry.id.split('-')[1]) % rules.perGroup) * 40, entry.x + rules.walkSpeed * dt); entry.moving = true; }
          else entry.moving = false;
          if (entry.x >= p.zone.x0 + 20) { entry.state = 'board'; entry.moving = false; }
        }
      }
      settleEscortV188(pr.civilians.filter(entry => ['walk', 'halt', 'board'].includes(entry.state)), dt, { low: entry => entry.state === 'halt' ? 1 : 0 });
      if (phase.startsWith('column') && pr.civilians.filter(entry => entry.group === group).every(entry => ['board', 'lost'].includes(entry.state))) {
        this.colonySiegeMessageV188('Colonne à la zone d’embarquement. Tenir la zone pendant l’embarquement.', 4);
        this.advanceColonySiegePhaseV188(); return;
      }
      if (phase.startsWith('board')) {
        const zoneThreat = threats.some(enemy => centre(enemy) >= p.zone.x0 - rules.clearRange && centre(enemy) <= p.zone.x1 + rules.clearRange);
        s.runtime.boardClock = (s.runtime.boardClock || 0) + (zoneThreat ? 0 : dt);
        s.runtime.boardSuspended = zoneThreat;
        const waiting = pr.civilians.filter(entry => entry.group === group && entry.state === 'board');
        if (waiting.length && s.runtime.boardClock >= rules.boardSeconds / rules.perGroup) {
          s.runtime.boardClock = 0; waiting[0].state = 'boarded'; pr.boarded += 1;
          this.onEvent?.({ type: 'colony-siege-boarded-v188', boarded: pr.boarded });
        }
        if (!waiting.length && this.colonySiegePhaseClearV188()) {
          pr.departures += 1;
          this.colonySiegeMessageV188(`Départ ${pr.departures}/3 décollé.${group < 3 ? ' Retour à l’abri pour la colonne suivante.' : ' Embarquer dans le dernier départ.'}`, 5);
          this.onEvent?.({ type: 'colony-siege-departure-v188', departures: pr.departures });
          this.advanceColonySiegePhaseV188();
        }
      }
    }
    updateEnemy(enemy, delta) {
      if (enemy?.colonySiegeGraceV188 > 0) { enemy.colonySiegeGraceV188 = Math.max(0, enemy.colonySiegeGraceV188 - Math.max(0, Number(delta) || 0)); enemy.vx = 0; return; }
      if (enemy?.colonySiegeV188 && enemy.alive) this.driveColonySiegeEnemyV188(enemy);
      const result = super.updateEnemy(enemy, delta), s = this.colonySiegeV188;
      // The rebuilt wall holds every creature of the outside until the east gate gives way (every deck: the wall is full height).
      if (enemy) enemy.colonySiegeClawV188 = false; // set again below while it is held at the wall this frame
      if (s?.campaignId === 'act5-port-walls' && enemy?.alive && enemy.colonySiegeV188?.side === 'out') {
        const face = s.places.wallX + R.breach.face;
        if (s.progress.breaches[0].breached) { if (enemy.x < face) enemy.colonySiegeV188.side = 'in'; }
        else if (enemy.x < face) { enemy.x = face; enemy.vx = 0; enemy.facing = -1; enemy.attacking = true; enemy.colonySiegeClawV188 = true; }
      }
      return result;
    }
    /** The hive goes for the people behind the wall: without a marine in sight, a siege creature keeps
     * investigating towards the wall (outside), the shelter (inside) or the column (evacuation). */
    driveColonySiegeEnemyV188(enemy) {
      const state = enemy.tacticsV130, s = this.colonySiegeV188;
      if (!state || !s || state.mode === 'pursuit' || state.mode === 'suspicion') return;
      const p = s.places, floorY = p.floorY;
      let x = enemy.colonySiegeV188.side === 'out' ? p.wallX + R.breach.face + 4 : p.shelter;
      if (s.campaignId === 'act5-evacuation') {
        const walking = s.progress.civilians.filter(entry => ['walk', 'halt', 'board'].includes(entry.state));
        x = walking.length ? walking.sort((a, b) => Math.abs(a.x - centre(enemy)) - Math.abs(b.x - centre(enemy)))[0].x : centre(this.player || enemy);
      }
      state.lastKnown = { x: x - 20, y: floorY - 80, w: 40, h: 80, floorY };
      if (state.mode !== 'investigation') this.setEnemyTacticsStateV130?.(enemy, 'investigation');
      else if (state.clock > 4) state.clock = 0;
    }
    damagePlayer(actor, amount, options = {}) {
      const before = actor ? (Number(actor.health) || 0) + (Number(actor.armor) || 0) : 0;
      const result = super.damagePlayer(actor, amount, options);
      if (this.colonySiegeV188 && actor && (Number(actor.health) || 0) + (Number(actor.armor) || 0) < before) this.colonySiegeV188.lastHitAt = this.mission?.elapsed || 0;
      return result;
    }
    colonySiegeHeldV188(actor) { return Boolean(this.keys?.has(actor?.coop ? 'KeyY' : 'KeyE')); }
    colonySiegeInReachV188(actor, x, reach = R.reach) {
      const p = this.colonySiegeV188.places;
      return Boolean(actor?.alive && !actor.downed && !actor.ventTransit && Math.abs(centre(actor) - x) <= reach && Math.abs(feet(actor) - p.floorY) < 40
        && (!this.missionDepthSectionV188 || Math.abs(Number(actor.depthZ) || 0) <= R.band));
    }
    /** Held interactions: repairs of a breach or a sentry, the remote lock of the laboratory. */
    stepColonySiegeHoldV188(dt) {
      const s = this.colonySiegeV188, holding = s.runtime.holding;
      if (!holding) return;
      const actor = holding.actor, pr = s.progress, sinceHit = (this.mission?.elapsed || 0) - s.lastHitAt;
      const inReach = this.colonySiegeInReachV188(actor, holding.x, R.reach + 10), held = this.colonySiegeHeldV188(actor);
      holding.paused = !held || !inReach || sinceHit < R.damagePause;
      if (!held && !inReach) { s.runtime.holding = null; return; }
      if (holding.paused) return;
      s.sparks = .2;
      if (holding.key.startsWith('breach:')) {
        const breach = pr.breaches.find(entry => `breach:${entry.id}` === holding.key);
        if (!breach || breach.integrity >= breach.max) s.runtime.holding = null; // the breach step applies the repair
      } else if (holding.key.startsWith('repair:')) {
        const instance = this.colonySiegeSentryInstancesV188().find(item => `repair:${item.instanceId}` === holding.key);
        if (!instance) { s.runtime.holding = null; return; }
        instance.health = Math.min(instance.maxHealth, instance.health + instance.maxHealth / R.sentry.repairSeconds * dt);
        if (instance.status === 'destroyed' && instance.health >= R.sentry.rearmHealth) { instance.status = 'deployed'; this.onEvent?.({ type: 'colony-siege-sentry-rebuilt-v188', instanceId: instance.instanceId }); }
        if (instance.health >= instance.maxHealth) { s.runtime.holding = null; this.colonySiegeMessageV188('Sentinelle réparée.', 2); }
      } else if (holding.key === 'link' && pr.recovery && !pr.recovery.result) {
        pr.recovery.hold = Math.min(1, pr.recovery.hold + dt / R.recovery.holdSeconds);
        if (pr.recovery.hold >= 1) {
          pr.recovery.result = 'repelled'; s.runtime.holding = null;
          this.colonySiegeMessageV188('Laboratoire verrouillé à distance. BISHOP-9 : « Ils renoncent au sas. La créature reste en cellule. »', 6);
          this.onEvent?.({ type: 'colony-siege-recovery-v188', result: 'repelled' });
        }
      }
    }

    // —— Interactions ——
    colonySiegeCandidatesV188(actor) {
      const s = this.colonySiegeV188;
      if (!s || !actor?.alive || actor.downed || actor.ventTransit || this.mission?.state !== 'active') return [];
      const pr = s.progress, p = s.places, phase = this.colonySiegePhaseIdV188(), list = [];
      const add = (key, x, prompt, extra = {}) => {
        if (!this.colonySiegeInReachV188(actor, x, extra.reach)) return;
        list.push({ kind: 'colony-siege-v188', category: 'action', key, x, target: { x: x - 20, y: p.floorY - 60, w: 40, h: 60 }, distance: Math.abs(centre(actor) - x), prompt, ...extra });
      };
      const holdPrompt = (key, verb, value) => {
        const holding = s.runtime.holding?.key === key;
        return holding && s.runtime.holding.paused ? `E  ${verb} · INTERROMPU ${Math.round(value)} %` : `E (MAINTENIR)  ${verb} · ${Math.round(value)} %`;
      };
      const sentries = this.colonySiegeSentryInstancesV188();
      for (const instance of sentries) {
        const x = instance.x + instance.w / 2;
        if (instance.health < instance.maxHealth) add(`repair:${instance.instanceId}`, x, holdPrompt(`repair:${instance.instanceId}`, instance.status === 'destroyed' ? 'REMONTER LA SENTINELLE' : 'RÉPARER LA SENTINELLE', instance.health / instance.maxHealth * 100), { hold: true, reach: 70 });
        else if (pr.belt > 0 && instance.ammo < instance.maxAmmo) add(`reload:${instance.instanceId}`, x, `E  RECHARGER LA SENTINELLE · ${instance.ammo}/${instance.maxAmmo}`, { reach: 70 });
        else add(`pivot:${instance.instanceId}`, x, `E  PIVOTER LA SENTINELLE · ${instance.facing > 0 ? 'EST → OUEST' : 'OUEST → EST'}`, { reach: 60 });
      }
      if (pr.belts > 0 && pr.belt === 0) add('belt', p.crate, `E  PRENDRE UNE BANDE DE MUNITIONS (${pr.belts})`, { reach: 60 });
      if (s.campaignId === 'act5-port-walls') {
        for (const breach of pr.breaches) if (breach.integrity < breach.max && centre(actor) <= breach.x + 10)
          add(`breach:${breach.id}`, breach.x - 40, holdPrompt(`breach:${breach.id}`, breach.id === 'gate' ? (breach.breached ? 'REFERMER LA PORTE EST' : 'RENFORCER LA PORTE EST') : (breach.breached ? 'COLMATER LA BRÈCHE NORD' : 'RENFORCER LA BRÈCHE NORD'), breach.integrity / breach.max * 100), { hold: true, reach: 90 });
        if (pr.flares > 0 && !pr.flare && phase !== 'prepare' && phase !== 'dawn') add('flare', p.flares, `E  TIRER UNE FUSÉE ÉCLAIRANTE (${pr.flares})`, { reach: 60 });
        if (pr.recovery?.started && !pr.recovery.result) add('link', p.link, holdPrompt('link', 'VERROUILLER LE LABORATOIRE DU TANTALUS', pr.recovery.hold * 100), { hold: true, reach: 70 });
      }
      if (s.campaignId === 'act5-evacuation' && phase.startsWith('column')) {
        const group = Number(phase.split('-')[1]);
        if (pr.civilians.some(entry => entry.group === group && entry.state === 'ready')) add('column', p.shelter, `E  DONNER LE DÉPART DE LA COLONNE ${group}/3`, { reach: 170 });
      }
      // Deploying a carried sentry on the street, inside the wall, clear of the breaches and of the other sentries.
      if (pr.carried > 0 && Math.abs(feet(actor) - p.floorY) < 6 && actor.grounded !== false && !list.length) {
        const x = Math.round(centre(actor) + (actor.facing >= 0 ? 40 : -40));
        const inside = s.campaignId !== 'act5-port-walls' || x < p.wallX - R.breach.face - 40;
        const clear = !sentries.some(item => Math.abs(item.x + item.w / 2 - x) < R.sentry.minGap) && !(pr.breaches || []).some(breach => Math.abs(breach.x - x) < R.sentry.breachGap);
        if (inside && clear) list.push({ kind: 'colony-siege-v188', category: 'action', key: 'deploy', x, target: { x: x - 20, y: p.floorY - 60, w: 40, h: 60 }, distance: 999, prompt: `E  DÉPLOYER UNE SENTINELLE ICI (${pr.carried})` });
      }
      return list;
    }
    interactionCandidatesV188(actor = this.player) {
      const list = super.interactionCandidatesV188(actor), mine = this.colonySiegeCandidatesV188(actor);
      if (!this.colonySiegeV188) return list;
      // The siege owns its gate frame and its objective: no generic door toggle, no generic zone hold.
      const filtered = list.filter(entry => !(entry.kind === 'door' && entry.target?.colonySiegeGateV188) && entry.kind !== 'objective-hold-v188');
      return [...mine.filter(entry => entry.key !== 'deploy').sort((a, b) => a.distance - b.distance), ...filtered, ...mine.filter(entry => entry.key === 'deploy')];
    }
    interact(actor = this.player) {
      const choice = this.colonySiegeV188 && this.mission?.state === 'active' ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind === 'colony-siege-v188') return this.performColonySiegeInteractionV188(actor, choice);
      return super.interact(actor);
    }
    getInteractionPrompt(actor = this.player) {
      const choice = this.colonySiegeV188 && actor?.alive ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind === 'colony-siege-v188') return choice.prompt;
      return super.getInteractionPrompt(actor);
    }
    performColonySiegeInteractionV188(actor, choice) {
      const s = this.colonySiegeV188, pr = s.progress, p = s.places, key = choice.key;
      const done = (message, seconds = 3) => { if (message) this.colonySiegeMessageV188(message, seconds); this.setInteractionAnimation?.(actor, 'control-use', .6); this.audio?.ui?.(); return true; };
      if (choice.hold) { s.runtime.holding = { key, actor, x: choice.x, paused: false }; this.setInteractionAnimation?.(actor, 'control-use', .6); return true; }
      if (key === 'deploy') {
        pr.carried -= 1;
        const entry = { id: `siege-sentry-${pr.sentries.length + 1}`, x: choice.x, facing: actor.facing >= 0 ? 1 : -1, ammo: null, health: null };
        pr.sentries.push(entry);
        const instance = this.buildColonySiegeSentryV188(entry);
        Object.assign(entry, { ammo: instance.ammo, health: instance.health });
        this.placeablesV86?.instances?.push(instance);
        this.onEvent?.({ type: 'colony-siege-sentry-deployed-v188', count: pr.sentries.length, instanceId: entry.id, facing: entry.facing });
        return done(`Sentinelle montée, arc vers l’${entry.facing > 0 ? 'est' : 'ouest'}. Restantes : ${pr.carried}.`, 3);
      }
      if (key === 'belt') { pr.belts -= 1; pr.belt = 1; return done(`Bande de munitions prise. Bandes restantes : ${pr.belts}.`, 3); }
      const instance = this.colonySiegeSentryInstancesV188().find(item => key.endsWith(`:${item.instanceId}`));
      if (key.startsWith('reload:') && instance) { instance.ammo = instance.maxAmmo; pr.belt = 0; this.onEvent?.({ type: 'colony-siege-sentry-reloaded-v188', instanceId: instance.instanceId }); return done('Sentinelle rechargée.', 2); }
      if (key.startsWith('pivot:') && instance) { instance.facing = -instance.facing; return done(`Arc de la sentinelle vers l’${instance.facing > 0 ? 'est' : 'ouest'}.`, 2); }
      if (key === 'flare') {
        pr.flares -= 1; pr.flaresUsed += 1;
        pr.flare = { x: p.wallX + R.flare.throwPx, remaining: R.flare.seconds };
        this.onEvent?.({ type: 'colony-siege-flare-v188', x: pr.flare.x, left: pr.flares });
        return done('Fusée éclairante tirée au-dessus de la route du dépôt.', 3);
      }
      if (key === 'column') {
        const group = Number(this.colonySiegePhaseIdV188().split('-')[1]);
        for (const entry of pr.civilians) if (entry.group === group && entry.state === 'ready') entry.state = 'walk';
        this.onEvent?.({ type: 'colony-siege-column-v188', group });
        return done(`Colonne ${group} en marche vers la zone d’embarquement. La couvrir.`, 4);
      }
      return false;
    }

    // —— Objectives, extraction, results ——
    colonySiegeMissingV188() {
      const s = this.colonySiegeV188;
      if (!s) return '';
      const phase = this.colonySiegePhaseIdV188();
      if (phase === 'dawn' || phase === 'extract') return '';
      return s.campaignId === 'act5-port-walls' ? 'LE MUR DOIT TENIR JUSQU’À L’AUBE' : 'DERNIER DÉPART NON EMBARQUÉ';
    }
    missingObjectiveRequirement(options) { return this.colonySiegeMissingV188() || super.missingObjectiveRequirement(options); }
    missingExtractionRequirement() { return this.colonySiegeMissingV188() || super.missingExtractionRequirement(); }
    doorRequirement(door) { return door?.colonySiegeGateV188 ? 'MUR RECONSTRUIT · PORTE EST' : super.doorRequirement(door); }
    admitMissionLevelHazardChangeV188(hazard, kind) {
      if (this.colonySiegeV188) return false;
      return super.admitMissionLevelHazardChangeV188 ? super.admitMissionLevelHazardChangeV188(hazard, kind) : true;
    }
    phaseLabel() {
      const s = this.colonySiegeV188;
      return s ? COLONY_SIEGE_PHASES_V188[s.campaignId][s.phase].label.fr.toUpperCase() : super.phaseLabel();
    }
    objectivePanelContentV188(language) {
      const s = this.colonySiegeV188;
      if (!s) return super.objectivePanelContentV188?.(language) || null;
      const lang = language === 'en' ? 'en' : 'fr';
      return { steps: COLONY_SIEGE_PHASES_V188[s.campaignId].map((entry, index) => ({ key: entry.id, label: entry.label[lang],
        done: index < s.phase || (['dawn', 'extract'].includes(entry.id) && Boolean(this.mission?.objectives?.extract)) })) };
    }
    /** Read by the app when the operation is resolved (additive `act5.siegeV188`). */
    colonySiegeResultV188() {
      const s = this.colonySiegeV188;
      if (!s) return null;
      this.syncColonySiegeSentriesV188();
      const pr = s.progress;
      return Object.freeze({ campaignId: s.campaignId, replay: Boolean(s.setup?.replay), phase: this.colonySiegePhaseIdV188(), losses: pr.losses || 0, breaches: pr.breachEvents || 0,
        sentries: pr.sentries.length, sentriesLost: pr.sentriesLost || 0, flaresUsed: pr.flaresUsed || 0, boarded: pr.boarded || 0,
        recovery: pr.recovery ? pr.recovery.result || (pr.recovery.started ? 'taken' : null) : null });
    }
    getSnapshot() {
      const snapshot = super.getSnapshot(), s = this.colonySiegeV188;
      if (!s) return snapshot;
      return { ...snapshot, colonySiegeV188: { campaignId: s.campaignId, phase: this.colonySiegePhaseIdV188(), checkpoint: s.checkpointId,
        progress: clone(s.progress), missing: this.colonySiegeMissingV188(), setup: s.setup ? { ...s.setup } : null,
        vehicleStowed: !this.vehicle?.active, sentries: this.colonySiegeSentryInstancesV188().map(item => ({ id: item.instanceId, status: item.status, ammo: item.ammo, health: item.health, facing: item.facing })) } };
    }
    colonySiegeMessageV188(text, seconds = 4) { if (this.colonySiegeV188) this.colonySiegeV188.message = { text, until: seconds }; this.pushCaption?.('mission', text); }

    // —— Drawing (Canvas primitives behind named slots; no generated image) ——
    drawWorld(ctx) {
      const s = this.colonySiegeV188;
      if (s && ctx) { ctx.save(); try { this.drawColonySiegeBackV188(ctx); } finally { ctx.restore(); } }
      return super.drawWorld(ctx);
    }
    /** Slots: siege-north-breach, siege-ammo-crate, siege-flare-box, siege-quay-link, evac-shuttle (back wall, before actors). */
    drawColonySiegeBackV188(ctx) {
      const s = this.colonySiegeV188, p = s.places, pr = s.progress, y = p.floorY;
      if (s.campaignId === 'act5-port-walls') {
        const north = pr.breaches[1];
        drawColonyFormV188(ctx, 'siege-breach', north.x - 60, y - 150, 120, 150, { open: north.breached ? 1 : 1 - north.integrity / north.max });
        drawColonyFormV188(ctx, 'siege-ammo', p.crate - 26, y - 34, 52, 34, { count: pr.belts });
        drawColonyFormV188(ctx, 'siege-flares', p.flares - 16, y - 28, 32, 28, { count: pr.flares });
        drawColonyFormV188(ctx, 'siege-link', p.link - 18, y - 96, 36, 96, { alarm: Boolean(pr.recovery?.started && !pr.recovery.result) });
      } else {
        // The Cheyenne at its scale (870 px), nose towards the port, its rear ramp down in the boarding zone.
        const ship = { tailX: p.zone.x0 + 170 + UD4L_RAMP_FOOT_V188, groundY: y, lift: 0, dir: 1, gear: 1 };
        drawUd4lRampV188(ctx, ship, 1); drawUd4lHullV188(ctx, ship, { image: evacuationHullV188() });
        drawColonyFormV188(ctx, 'boarding-line', p.zone.x0, y - 4, p.zone.x1 - p.zone.x0, 4);
        drawColonyFormV188(ctx, 'siege-ammo', p.crate - 26, y - 34, 52, 34, { count: 0 });
      }
    }
    drawForgeNpcsV158(ctx) {
      super.drawForgeNpcsV158?.(ctx);
      const s = this.colonySiegeV188;
      if (!s || !ctx) return;
      const p = s.places, pr = s.progress, y = p.floorY, time = this.mission?.elapsed || 0;
      ctx.save();
      try {
        if (s.campaignId === 'act5-port-walls') {
          // Slot siege-wall-gate: the rebuilt wall across the street at the east gate, full height, integrity shown.
          const gate = pr.breaches[0], h = 420;
          drawColonyFormV188(ctx, 'siege-wall', p.wallX - R.breach.face, y - h, R.breach.face * 2, h, { breached: gate.breached, open: gate.breached ? 1 : 1 - gate.integrity / gate.max });
          // The shelter: colonists huddled at the plaza (the people the wall protects).
          const people = Math.max(0, Math.ceil((R.shelter.people - pr.losses) / 2));
          for (let i = 0; i < Math.min(6, people); i++) if (!drawTownspersonV188(ctx, 'colonists', i, { pose: 'crouch', x: p.shelter - 110 + i * 44, feetY: y, facing: p.wallX > p.shelter ? 1 : -1, time: this.animationTime || 0 })) drawColonyCivilianV188(ctx, { x: p.shelter - 110 + i * 44, feetY: y, row: i % 3, pose: 'cower', facing: i % 2 ? -1 : 1 });
          if (pr.flare) {
            const glow = ctx.createRadialGradient?.(pr.flare.x, y - 300, 10, pr.flare.x, y - 300, R.flare.radius);
            if (glow) { glow.addColorStop(0, 'rgba(255,120,70,.35)'); glow.addColorStop(1, 'rgba(255,120,70,0)'); ctx.fillStyle = glow; ctx.fillRect(pr.flare.x - R.flare.radius, y - 820, R.flare.radius * 2, 820); }
            ctx.fillStyle = '#ffd2a0'; ctx.fillRect(pr.flare.x - 3, y - 303, 6, 6);
          }
        } else {
          for (const entry of pr.civilians) if (!['boarded', 'lost'].includes(entry.state))
            drawEscortedV188(ctx, entry, { feetY: y, time });
        }
        const holding = s.runtime.holding;
        if (holding && !holding.paused && s.sparks > 0) drawWeldSparksV188(ctx, holding.x, y - 60, time, 1);
      } finally { ctx.restore(); }
    }
    drawForeground(ctx) {
      super.drawForeground(ctx);
      const s = this.colonySiegeV188;
      if (s?.campaignId !== 'act5-port-walls' || !ctx || !this.player || ['dawn'].includes(this.colonySiegePhaseIdV188())) return;
      // Night on the walls: the marine's lamp and the flare (screen space).
      const sx = centre(this.player) - (this.camera?.x || 0), sy = this.player.y + 30 - (this.camera?.y || 0);
      ctx.save();
      const gradient = ctx.createRadialGradient?.(sx, sy, 70, sx, sy, 360);
      if (gradient) { gradient.addColorStop(0, 'rgba(2,4,6,0)'); gradient.addColorStop(1, `rgba(2,4,6,${s.progress.flare ? .3 : .55})`); ctx.fillStyle = gradient; }
      else ctx.fillStyle = 'rgba(2,4,6,.3)';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.restore();
    }
    colonySiegeHudLinesV188() {
      const s = this.colonySiegeV188, pr = s.progress, phase = this.colonySiegePhaseIdV188(), lines = [];
      if (s.campaignId === 'act5-port-walls') {
        const [gate, north] = pr.breaches;
        if (phase === 'prepare') lines.push(`SENTINELLES À MONTER ${pr.carried} · PREMIÈRE VAGUE ${Math.max(0, Math.ceil(R.prepareSeconds - s.runtime.phaseElapsed))} s`);
        else lines.push(`PORTE EST ${gate.breached ? 'OUVERTE' : `${Math.round(gate.integrity / gate.max * 100)} %`} · BRÈCHE NORD ${north.breached ? 'OUVERTE' : `${Math.round(north.integrity / north.max * 100)} %`}`);
        if (north.pending > 0) lines.push(`DERRIÈRE LE MUR NORD ${north.pending}`);
        lines.push(`ABRI ${R.shelter.people - pr.losses}/${R.shelter.people} · BANDES ${pr.belts + pr.belt} · FUSÉES ${pr.flares}`);
        if (pr.recovery?.started && !pr.recovery.result) lines.push(`LABORATOIRE DU TANTALUS · ${Math.ceil(pr.recovery.remaining)} s · LIAISON DU QUAI`);
      } else {
        const group = Number(phase.split('-')[1]) || 3;
        lines.push(`DÉPART ${Math.min(3, pr.departures + 1)}/3 · EMBARQUÉS ${pr.boarded}/${pr.civilians.length} · PERTES ${pr.losses}`);
        if (phase.startsWith('column')) lines.push(`COLONNE ${group} · ${pr.civilians.filter(entry => entry.group === group && entry.state === 'halt').length ? 'ARRÊTÉE' : 'EN MARCHE'}`);
        if (phase.startsWith('board')) lines.push(s.runtime.boardSuspended ? 'EMBARQUEMENT SUSPENDU · ZONE MENACÉE' : 'EMBARQUEMENT EN COURS');
      }
      for (const instance of this.colonySiegeSentryInstancesV188()) if (instance.status === 'destroyed' || instance.ammo <= 30 || instance.health < instance.maxHealth / 2)
        lines.push(`SENTINELLE ${instance.instanceId.split('-').at(-1)} · ${instance.status === 'destroyed' ? 'DÉTRUITE' : `MUNITIONS ${instance.ammo} · PV ${Math.ceil(instance.health)}`}`);
      return lines;
    }
    objectiveProgressText() { return this.colonySiegeV188 ? this.colonySiegeHudLinesV188()[0] : super.objectiveProgressText(); }
    drawHud(ctx) {
      super.drawHud(ctx);
      const s = this.colonySiegeV188;
      if (!s || !ctx || this.mission?.state !== 'active') return;
      ctx.save();
      try {
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.font = '700 12px monospace';
        this.colonySiegeHudLinesV188().slice(1).forEach((line, index) => { ctx.fillStyle = '#e2d6a8'; ctx.fillText(line, 640, 190 + index * 16); });
        const holding = s.runtime.holding;
        if (holding) {
          const pr = s.progress, breach = pr.breaches?.find(entry => `breach:${entry.id}` === holding.key);
          const instance = this.colonySiegeSentryInstancesV188().find(item => `repair:${item.instanceId}` === holding.key);
          const value = breach ? breach.integrity / breach.max : instance ? instance.health / instance.maxHealth : pr.recovery?.hold || 0;
          ctx.fillStyle = 'rgba(4,12,9,.85)'; ctx.fillRect(490, 560, 300, 14);
          ctx.fillStyle = holding.paused ? '#e15b4f' : '#e0a33a'; ctx.fillRect(490, 560, 300 * value, 14);
          ctx.font = '700 11px monospace'; ctx.fillStyle = '#d8e6d8';
          ctx.fillText(holding.paused ? `INTERROMPU · ${Math.round(value * 100)} %` : `${Math.round(value * 100)} %`, 640, 554);
        }
        if (s.message) {
          ctx.font = '14px sans-serif'; const width = Math.min(1100, (ctx.measureText?.(s.message.text)?.width || s.message.text.length * 7) + 40);
          ctx.fillStyle = 'rgba(4,12,9,.82)'; ctx.fillRect(640 - width / 2, 600, width, 28);
          ctx.fillStyle = '#d8e6d8'; ctx.fillText(s.message.text, 640, 619);
        }
      } finally { ctx.restore(); }
    }
  };
}
