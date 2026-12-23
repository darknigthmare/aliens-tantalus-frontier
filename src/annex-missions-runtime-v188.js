// V188 spec 016 — runtime layer of the missions of the annex campaigns 2-5 (data and rules: annex-missions-v188.js).
// Same contract as the added-missions layer: the template keeps its architecture, doors open, lifts parked at the
// floor, the spawn is the arrival and the dropship the way out (round trip), one checkpoint per phase with its snapshot
// (resume), spawns outside the 900 px safe zone with a grace period, held interactions interrupted by a hit.
// Its own mechanics: uneven ground of the planet template, exposure gauge with filters and decontamination posts,
// breakable urns, cold and heaters, low gravity, motionless synthetics, the stop command, triage, a hunter that no
// weapon stops, named adversaries, decisions taken on the spot.
import { missionPeopleNowV188, drawMissionPersonV188 } from './mission-people-v188.js';
import { archivePersonaV188 } from './archive-persona-looks-v188.js';
import { colonySpawnXV188 } from './colony-mission-levels-v188.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { ANNEX_RULES_V188 as R, annexMissionSpecV188, annexTriageQueueV188, annexTriageRecordV188, stepAnnexExposureV188, annexGravityV188, annexWaterV188, annexResultRecordV188 } from './annex-missions-v188.js';
import { MIRE_PROTOCOL_RULES_V188 as PROTOCOLS, mireProtocolDamageV188 } from './mire-protocols-v188.js';
import { DECIPHER_RULES_V188 as READ, isDecipherHoldV188, isDecipherMapV188, decipherConfidenceV188, decipherMapConfidenceV188, decipherIndexV188 } from './decipher-v188.js';
import { WEAPONS } from './weapons-v188.js';
import { holdSparksV188 } from './body-effort-v188.js';
import { loadPlayerCostumeAssetsV119 } from './player-costume-skins-v119.js';
import { getCostumeOutfitV165 } from './player-costume-outfits-v165.js';
import { workOutfitV188 } from './player-work-outfits-v188.js';
import { escortPaceV188, settleEscortV188, carriedGroupV188, shareCarriedMindV188, alignCarriedV188, dropCarriedV188 } from './escort-behaviour-v188.js';
import { worldMissionSpecV188 } from './world-missions-v188.js';
import { drawAnnexWorldV188, drawAnnexWallArtV188, drawAnnexAdversaryV188, drawAnnexHudV188, drawAnnexLoaderV188, drawAnnexCageV188, drawAnnexWallV188 } from './annex-art-v188.js';

const clone = value => JSON.parse(JSON.stringify(value));
const centre = actor => actor.x + (actor.w || 0) / 2;
const feet = actor => actor.y + (actor.h || 0);
const english = () => { try { return currentLanguageV185() === 'en'; } catch { return false; } };
/** The only civilian work outfit of the wardrobe with its own drawn atlas [PROPOSÉ for the other archives]. */
const PERSONA_COSTUME = 'franchise-nostromo-crew';
/** Spec 021: weapons of the works that have no picture of their own yet are held with the picture of the nearest one of the
 * same family; without a picture the whole character falls back to the marine. Name, damage and ammunition stay theirs. */
/** Spec 021: the power loader of a faithful archive (P-5000): a slow, sheltered body that strikes with its claws. [PROPOSÉ] values. */
export const ANNEX_LOADER_V188 = Object.freeze({ reach: 190, period: .7, damage: 21, noise: 1500, taken: .45, speed: .72, push: 26, seat: 82 });
/** The work's own people beside the player: crew records of the archive only, never those of the Tantalus. */
const companions = list => (list || []).map(([id, name, role]) => ({ id: `mire-${id}`, name, role: say(role), species: 'human', status: 'active', health: 100, morale: 80, stress: 10, fatigue: 0 }));
const isJoe = enemy => String(enemy?.id || '').startsWith('enemy-041-working-joe');
/** The level seed deals out its hazard whatever the place: a breach to space (and its frost over the picture) has no meaning on a planet's ground. */
export const groundHazardsV188 = (hazards, templateId, biomes = [], airless = false) => (airless || !templateId || /^ship/.test(templateId) || /orbital|shipyard/.test((biomes || []).join(' ')) ? hazards : hazards.filter(hazard => hazard.kind !== 'vacuum'));
const say = text => (text ? text[english() ? 'en' : 'fr'] : '') || '';
const pick = (fr, en) => (english() ? en : fr);
const PLANET_LANE = /^(node-platform-planet-(spawn|valley|surface-[a-z]|ruin|beacon|extraction)|planet-e0[1-7]-step-\d+)$/;
const freshProgress = () => ({ done: [], values: {}, counts: {}, holdProgress: {}, followers: [], queue: [], exposure: 0, breath: null, filter: null, critical: null, cold: 0, broken: [], stopped: 0, awake: false });

/** The main deck of the template: its ground height at any x, and the places (deck fractions). */
export function annexPlacesV188(engine) {
  const anchors = engine?.missionLevelRuntime?.anchors || {}, spawnY = Math.round(anchors.spawn?.y ?? 636), platforms = engine?.platforms || [];
  const lane = platforms.filter(entry => PLANET_LANE.test(entry.id || ''));
  const surfaces = (lane.length ? lane : platforms.filter(entry => Math.abs(entry.y - spawnY) < 2 && entry.w > 0)).slice().sort((a, b) => a.x - b.x);
  const x0 = surfaces.length ? surfaces[0].x + 40 : 95, x1 = surfaces.length ? Math.max(...surfaces.map(entry => entry.x + entry.w)) - 40 : 5005;
  const under = x => surfaces.filter(entry => x >= entry.x && x <= entry.x + entry.w);
  const groundAt = x => { const list = under(x); return list.length ? Math.min(...list.map(entry => entry.y)) : surfaces.length ? surfaces.reduce((best, entry) => Math.abs(x - entry.x - entry.w / 2) < Math.abs(x - best.x - best.w / 2) ? entry : best).y : spawnY; };
  // A place never sits at a ladder foot or head: its climb prompt would take the interaction.
  const ladders = (engine?.ladders || []).filter(entry => { const y = groundAt(entry.x + (entry.w || 0) / 2); return y >= entry.top - 6 && y <= entry.bottom + 6; }).map(entry => [entry.x - 90, entry.x + (entry.w || 0) + 90]);
  const clear = x => { for (let pass = 0; pass < 4; pass++) { const hit = ladders.find(([a, b]) => x > a && x < b); if (!hit) break; x = x - hit[0] < hit[1] - x ? hit[0] : hit[1]; } return x; };
  const drop = Math.round(anchors.spawn?.x ?? 180);
  return Object.freeze({ x0, x1, drop, dropship: drop + 160, groundAt, planet: lane.length > 0,
    at: fraction => Math.round(clear(Math.max(drop + 60, Math.min(x1 - 40, x0 + (x1 - x0) * fraction)))) });
}

export function withAnnexMissionsV188(Base) {
  if (Base.annexMissionsV188) return Base;
  return class AnnexMissionsV188 extends Base {
    static annexMissionsV188 = true;

    start(options = {}) {
      this.annexMissionV188 = null; this.mireProtocolV188 = options.mireProtocolV188 || null;
      const spec = !options.editorProject ? annexMissionSpecV188(options.campaign) || worldMissionSpecV188(options.campaign, options.annexCampaignsV188?.variant) : null; // spec 017: same layer outside the campaigns
      // §26.1: an archive is lived by someone of the place, alone: no squad, no vehicle, no gear of the Tantalus.
      const persona = spec?.env.persona ? { crew: companions(spec.env.squad && !options.playerIdentityV84 ? [['self', say(spec.env.persona), spec.env.persona], ...spec.env.squad] : spec.env.squad), squad: [], vehicle: null, neuroProfile: null, apexDossier: null } : {};
      // Spec 021: a faithful archive hands out the weapon the work gives to its character.
      const issued = spec?.env.weapon && WEAPONS.find(entry => entry.id === spec.env.weapon);
      if (issued) Object.assign(persona, { weapon: issued, equipment: null });
      // Its clothes too, never the player's own choices: a modular outfit of the catalogue, or the plain uniform.
      if (spec?.env.persona) persona.playerAppearanceV126 = { schema: 126, slots: { ...(!spec.env.costume && workOutfitV188(archivePersonaV188(spec.env)?.outfit) || getCostumeOutfitV165(spec.env.costume || archivePersonaV188(spec.env)?.costume))?.slots } };
      const result = super.start(spec ? { ...options, ...persona, hordeDirectorV132: false } : options);
      if (!this.editorMode && Array.isArray(this.hazards)) this.hazards = groundHazardsV188(this.hazards, options.missionLevel?.templateId || options.campaign?.templateId, options.world?.biomes, Boolean(spec?.env.gravity || spec?.env.zero));
      if (!spec || !this.missionLevelRuntime || this.editorMode) return result;
      const setup = options.annexCampaignsV188 || {}, p = annexPlacesV188(this);
      const filterMax = setup.filters ? R.exposure.upgradedFilterSeconds : R.exposure.filterSeconds;
      this.annexMissionV188 = { schema: 188, id: spec.id, spec, places: p, replay: Boolean(setup.completed?.includes?.(spec.id)), seed: Number(options.levelSeed?.seed ?? options.seed) || 426,
        phase: 0, progress: { ...freshProgress(), filter: filterMax }, filterMax, treatments: Math.max(0, Math.floor(Number(setup.treatments) || 0)), pressure: Math.max(0, Math.min(2, Math.floor(Number(setup.pressure) || 0))), snapshot: null, checkpointId: null, finished: false,
        runtime: this.annexFreshRuntimeV188(), message: null, lastHitAt: -Infinity, clouds: [], statues: [] };
      this.enemies = [];
      // Spec 021: the rifle left on the way of ordinary missions belongs neither to the place nor to the time.
      if (spec.env.persona && this.weaponPickup) this.weaponPickup.taken = true;
      // Its own head, on the player's body (archive-persona-looks-v188.js).
      if (this.player) this.player.personaLookV188 = archivePersonaV188(spec.env)?.look || null;
      if (spec.env.persona && this.player) { this.squadActors = (this.squadActors || []).filter(actor => spec.env.squad?.some(([id]) => actor.crewId === `mire-${id}`));
        for (const actor of this.squadActors) Object.assign(actor, { spriteId: 'player.echo9-marine.locomotion', archiveUniformV188: true, archiveWeaponV188: spec.env.squad.find(([id]) => actor.crewId === `mire-${id}`)[3] || null });
        this.player.costumeId = spec.env.costume === 'marine' ? null : spec.env.costume || archivePersonaV188(spec.env)?.costume || PERSONA_COSTUME; if (this.player.costumeId) loadPlayerCostumeAssetsV119(this.images, this.player.costumeId); }
      if (this.mission?.objectives) this.mission.objectives.boss = true;
      // Spec 021: the loader and the Queen need the open deck of the film, not the template's crates between them.
      if (spec.env.loader) for (const key of ['walls', 'covers']) if (Array.isArray(this[key])) this[key] = this[key].filter(o => !(o.h <= 60 && o.y + o.h > p.groundAt(o.x + o.w / 2) - 4 && o.x + o.w > p.at(.45) && o.x < p.at(.85)));
      for (const event of this.missionLevelEvents?.values?.() || []) event.triggered = true;
      for (const spawn of this.missionLevelSpawns?.values?.() || []) spawn.active = true;
      for (const node of this.objectiveNodes || []) { node.active = true; node.hiddenV188 = true; }
      for (const lift of this.lifts || []) Object.assign(lift, { y: p.groundAt(lift.x + (lift.w || 0) / 2), controlledV130: false, stateV130: 'idle', dwellV130: 0 });
      for (const door of this.doors || []) Object.assign(door, { open: true, levelLocked: false, lockedBy: null });
      if (this.vehicle?.active) { Object.assign(this.vehicle, { active: false, occupied: false, deploymentStatus: 'annex-mission-v188' }); for (const actor of [this.player, this.coop]) if (actor) actor.inVehicle = false; }
      if (this.objective) Object.assign(this.objective, { x: p.dropship - 34, y: p.groundAt(p.dropship) - 90 });
      const saved = this.lastResumeResult?.applied ? options.resumeState?.annexMissionV188 : null;
      if (saved?.schema === 188 && saved.id === spec.id && Number.isInteger(saved.phase) && spec.phases[saved.phase] && saved.progress) this.restoreAnnexPhaseV188(saved, { reposition: true });
      else { this.annexMissionV188.snapshot = { phase: 0, progress: clone(this.annexMissionV188.progress) }; this.enterAnnexPhaseV188(); }
      this.annexSayV188(say(spec.brief), 8);
      return result;
    }
    annexFreshRuntimeV188() { return { phaseElapsed: 0, nextSpawnAt: null, spawned: 0, serial: 0, holding: null, stopping: null, defence: null, waves: {}, hunter: null, escortClock: 0 }; }
    /** Spec 021: the whole chapter happens inside, whatever the template: closed walls, no sky, no weather. */
    annexIndoorsV188() { return Boolean(this.annexMissionV188?.spec.env.indoor); }
    annexPhaseV188() { const m = this.annexMissionV188; return m ? m.spec.phases[m.phase] : null; }
    annexSayV188(text, seconds = 5) { const m = this.annexMissionV188; if (m && text) { m.message = { text, until: seconds }; this.pushCaption?.('mission', text); } }
    annexOpenStepV188() {
      const m = this.annexMissionV188;
      return this.annexPhaseV188()?.steps.find(entry => !m.progress.done.includes(entry.key)) || null;
    }
    enterAnnexPhaseV188() {
      const m = this.annexMissionV188, ph = this.annexPhaseV188(), p = m.places, pr = m.progress;
      m.runtime = this.annexFreshRuntimeV188();
      // Spec 021: those the work takes away are no longer there from this phase on.
      const gone = m.spec.phases.slice(0, m.phase + 1).flatMap(entry => entry.leave || []);
      if (gone.length) this.squadActors = (this.squadActors || []).filter(actor => !gone.some(name => actor.crewId === `mire-${name}`));
      if (ph.spawn) m.runtime.nextSpawnAt = ph.spawn.first;
      for (const entry of ph.steps) {
        if (entry.kind === 'escort' && !pr.followers.some(f => f.step === entry.key)) {
          // After a triage, only the people cleared to board are led out.
          const triaged = pr.queue.length ? annexTriageRecordV188(pr.queue).boarded : Infinity, count = Math.min(entry.count, triaged);
          for (let i = 0; i < count; i++) pr.followers.push({ id: `${entry.key}-${i + 1}`, step: entry.key, row: i % 3, x: p.at(entry.at) - 30 + i * 30, state: 'follow' });
        }
        if (entry.kind === 'triage' && !pr.queue.length) pr.queue = annexTriageQueueV188(m.seed, entry.key, entry.count, entry.safe).map((person, index) => ({ ...person, x: p.at(entry.at) + index * R.triage.spacing * 1.6 }));
      }
      const hunter = m.spec.env.hunter;
      if (ph.hunt && hunter) m.runtime.hunter = { x: Math.max(p.at(hunter.at), centre(this.player) + R.hunter.headStart), clock: 0, facing: -1, passive: Boolean(hunter.passive), cloak: hunter.look === 'cloak', look: hunter.look || null };
      if (!m.statues.length && m.spec.env.sleepers && !pr.awake) {
        const [from, to, count] = m.spec.env.sleepers, roster = m.spec.roster;
        m.statues = Array.from({ length: count }, (_, i) => ({ id: `statue-${i + 1}`, x: p.at(from + (to - from) * (i + .5) / count) + 46, enemyId: roster[i % roster.length] }));
      }
    }
    completeAnnexStepV188(entry, value = null, message = null) {
      const m = this.annexMissionV188, pr = m.progress;
      if (value !== null) pr.values[entry.key] = value;
      if (!pr.done.includes(entry.key)) pr.done.push(entry.key);
      this.annexSayV188(message || say(entry.message), 5);
      this.onEvent?.({ type: 'annex-mission-step-v188', mission: m.id, step: entry.key, value });
      if (!this.annexOpenStepV188()) this.advanceAnnexPhaseV188();
    }
    advanceAnnexPhaseV188() {
      const m = this.annexMissionV188;
      if (m.phase < m.spec.phases.length - 1) {
        m.phase += 1;
        // Spec 017: a phase that only follows one decision (`when: { step, is }`) is skipped after the other one.
        while (this.annexPhaseV188().when && m.progress.values[this.annexPhaseV188().when.step] !== this.annexPhaseV188().when.is) m.phase += 1;
        this.enterAnnexPhaseV188();
        m.snapshot = { phase: m.phase, progress: clone(m.progress) };
        m.checkpointId = `${m.id}-${this.annexPhaseV188().id}`;
        const w = this.player?.w || 44, x = Math.max(m.places.x0, Math.min(m.places.x1, centre(this.player || { x: m.places.drop, w: 0 })));
        this.setCheckpoint?.(m.checkpointId, x - w / 2, m.places.groundAt(x) - (this.player?.h || 92));
        this.onEvent?.({ type: 'annex-mission-phase-v188', mission: m.id, phase: this.annexPhaseV188().id, checkpoint: m.checkpointId });
      }
      if (!this.annexPhaseV188().steps.length) this.finishAnnexMissionV188();
    }
    finishAnnexMissionV188() {
      const m = this.annexMissionV188;
      m.finished = true; if (this.mission?.objectives) this.mission.objectives.power = true;
      this.onEvent?.({ type: 'annex-mission-ready-v188', mission: m.id });
    }
    restoreAnnexPhaseV188(saved, { reposition = false } = {}) {
      const m = this.annexMissionV188;
      m.phase = saved.phase; m.progress = { ...freshProgress(), ...clone(saved.progress), breath: null };
      if (m.progress.filter === null) m.progress.filter = m.filterMax;
      m.snapshot = { phase: m.phase, progress: clone(m.progress) };
      m.finished = false; m.message = null; m.lastHitAt = -Infinity; m.clouds = []; m.statues = [];
      this.enemies = (this.enemies || []).filter(enemy => !enemy.annexV188);
      this.enterAnnexPhaseV188();
      if (!this.annexPhaseV188().steps.length) this.finishAnnexMissionV188();
      m.checkpointId = saved.checkpoint || `${m.id}-${this.annexPhaseV188().id}`;
      if (Number.isFinite(saved.x)) {
        const x = Math.max(m.places.x0 - 40, Math.min(m.places.x1, saved.x));
        this.checkpoint = { id: m.checkpointId, x, y: m.places.groundAt(x + (this.player?.w || 44) / 2) - (this.player?.h || 92) };
        if (reposition && this.player) Object.assign(this.player, { x, y: this.checkpoint.y, vx: 0, vy: 0, depthZ: 0 });
      }
    }
    captureResumeState() {
      const state = super.captureResumeState(), m = this.annexMissionV188;
      return m?.snapshot ? { ...state, annexMissionV188: { schema: 188, id: m.id, phase: m.snapshot.phase, progress: clone(m.snapshot.progress), checkpoint: m.checkpointId,
        x: this.checkpoint?.id === m.checkpointId ? this.checkpoint.x : null } } : state;
    }
    restartFromCheckpoint() {
      const restarted = super.restartFromCheckpoint(), m = this.annexMissionV188;
      if (restarted && m?.snapshot) this.restoreAnnexPhaseV188({ ...m.snapshot, checkpoint: m.checkpointId, x: this.checkpoint?.x });
      return restarted;
    }
    /** The people of a step are all lost: the phase starts again from its checkpoint. */
    failAnnexPhaseV188(text) {
      const m = this.annexMissionV188;
      this.restoreAnnexPhaseV188({ ...m.snapshot, checkpoint: m.checkpointId, x: this.checkpoint?.x ?? m.places.drop }, { reposition: true });
      this.annexSayV188(text, 6);
      this.onEvent?.({ type: 'annex-mission-phase-retry-v188', mission: m.id, phase: this.annexPhaseV188().id });
    }

    updatePlayer(player, delta, controls) {
      // Spec 021: under water the body floats the way low gravity makes it.
      const g = this.annexUnderwaterV188(player) ? R.water.gravity : this.annexMissionV188 && player ? annexGravityV188(this.annexMissionV188.spec) : 1;
      if (this.annexLoaderV188(player)) { const from = player.x, moved = super.updatePlayer(player, delta, controls); player.x = from + (player.x - from) * ANNEX_LOADER_V188.speed; return moved; }
      if (g >= 1) return super.updatePlayer(player, delta, controls);
      const x0 = player.x, result = super.updatePlayer(player, delta, controls), dt = Math.max(0, Number(delta) || 0);
      if (!player.grounded) { const lift = (1 - g) * R.gravity.standard * dt; player.vy -= lift; player.y -= lift * dt / 2; }
      player.x = x0 + (player.x - x0) * (1 - (1 - R.gravity.speedAtMinimum) * (1 - g) / (1 - R.gravity.minimum));
      return result;
    }

    /** Spec 017: some places are entered without a weapon (the hearing, the reconstructed archives). */
    annexUnarmedV188(actor) {
      if (!(this.annexMissionV188?.spec.env.unarmed || this.annexPhaseV188()?.unarmed) || !actor) return false;
      actor.weaponMode = 'unarmed'; actor.ammo = 0; return true;
    }
    /** Spec 021: the marine or the civilian is in the loader (from the step that mounts it to the end of the mission). */
    annexLoaderV188(actor = this.player) { const m = this.annexMissionV188; return Boolean(m?.spec.env.loader && actor === this.player && m.progress.done.includes(m.spec.env.loader) && !this.annexPhaseV188().offLoader); }
    strikeAnnexLoaderV188(actor) {
      const m = this.annexMissionV188, L = ANNEX_LOADER_V188, now = this.mission?.elapsed || 0;
      if (this.mission?.state !== 'active' || !actor.alive || now < (m.runtime.loaderAt || 0)) return false;
      m.runtime.loaderAt = now + L.period; m.runtime.loaderSwing = .35;
      const side = actor.facing < 0 ? -1 : 1;
      for (const enemy of this.enemies || []) {
        const gap = (centre(enemy) - centre(actor)) * side - (enemy.w || 0) / 2;
        if (!enemy.alive || enemy.annexGraceV188 > 0 || gap > L.reach || (centre(enemy) - centre(actor)) * side < -40 || Math.abs(feet(enemy) - feet(actor)) > 160) continue;
        this.applyEnemyDamage(enemy, L.damage, { owner: actor, kind: 'ram', x: centre(enemy) - side * 20, y: enemy.y + enemy.h * .45 });
        if (enemy.alive) enemy.x += side * L.push;
      }
      this.onEvent?.({ type: 'annex-loader-strike-v188', mission: m.id });
      return true;
    }
    melee(actor = this.player) { return this.annexLoaderV188(actor) ? this.strikeAnnexLoaderV188(actor) : super.melee(actor); }
    fire(actor = this.player) { return this.annexLoaderV188(actor) ? this.strikeAnnexLoaderV188(actor) : this.annexUnarmedV188(actor) ? false : this.repelAnnexHunterV188(actor, actor?.ammo, super.fire(actor)); }
    repelAnnexHunterV188(actor, ammo, result) {
      const m = this.annexMissionV188, h = m?.runtime.hunter, reach = m?.spec.env.hunter?.repel;
      if (actor?.ammo < ammo && h && reach && (h.x - centre(actor)) * (actor.facing < 0 ? -1 : 1) > 0 && Math.abs(h.x - centre(actor)) < reach) h.flee = 1.6;
      return result;
    }
    reload(actor = this.player) { return this.annexUnarmedV188(actor) ? false : super.reload(actor); }
    update(delta) {
      this.annexUnarmedV188(this.player);
      const m = this.annexMissionV188;
      if (!m) return super.update(delta);
      this.updateAnnexAmpoulesV188(); // before the bullets of this tick move on
      const result = super.update(delta);
      if (this.mission?.state !== 'active' || this.annexMissionV188 !== m) return result;
      const dt = Math.min(.1, Math.max(0, Number(delta) || 0)), ph = this.annexPhaseV188(), p = m.places, alive = Boolean(this.player?.alive && !this.player.downed);
      m.runtime.phaseElapsed += dt;
      if (m.runtime.loaderSwing > 0) m.runtime.loaderSwing -= dt;
      // A character of the work does not fall where the work keeps them standing.
      for (const actor of m.spec.env.squad ? this.squadActors || [] : []) if (actor.alive && !actor.downed) actor.health = Math.max(actor.health, actor.maxHealth * .4);
      if (m.message && (m.message.until -= dt) <= 0) m.message = null;
      this.updateAnnexWallsV188(dt);
      this.stepAnnexHoldV188(dt); this.stepAnnexStopV188(dt);
      if (alive) { this.updateAnnexExposureV188(dt); this.updateAnnexColdV188(dt); this.updateAnnexBreathV188(dt); this.updateAnnexHunterV188(dt); }
      if (this.annexMissionV188 !== m || this.annexPhaseV188() !== ph) return result; // the phase moved on or started again
      const open = this.annexOpenStepV188();
      if (open && alive) {
        const x = centre(this.player);
        if (open.kind === 'reach' && (open.back ? x <= p.at(open.at) : x >= p.at(open.at))) this.completeAnnexStepV188(open);
        else if (open.kind === 'escort') this.updateAnnexFollowersV188(dt, open);
        else if (open.kind === 'defend') this.updateAnnexDefenceV188(dt, open);
        else if (open.kind === 'clear') this.updateAnnexClearV188(open);
        else if (open.kind === 'boss') this.updateAnnexBossV188(open);
        else if (open.kind === 'triage' && m.progress.queue.length && m.progress.queue.every(person => ['boarded', 'isolated'].includes(person.state))) this.completeAnnexStepV188(open);
      }
      if (this.annexPhaseV188() === ph && ph.spawn && m.runtime.nextSpawnAt !== null && m.runtime.phaseElapsed >= m.runtime.nextSpawnAt) {
        if (this.annexContactsV188().length < ph.spawn.max + m.pressure) this.spawnAnnexEnemyV188();
        m.runtime.nextSpawnAt = m.runtime.phaseElapsed + (this.authoredSpawnIntervalV188?.(ph.spawn.every, false) ?? ph.spawn.every);
      }
      return result;
    }
    // —— Moving walls (§18) ——
    updateAnnexWallsV188(dt) {
      const m = this.annexMissionV188, list = m.spec.env.walls, W = R.walls;
      if (!list) return;
      m.walls ||= list.map(([at, step], index) => { const x = m.places.at(at), ground = m.places.groundAt(x);
        return { step: step || null, x, ground, clock: index * 2.6, shut: 0, jammed: false, warn: false,
          body: { id: `annex-wall-${index + 1}`, x: x - W.width / 2, y: ground - W.height, w: W.width, h: W.height, annexWallV188: true } }; });
      const bodies = [this.player, this.coop, ...(this.squadActors || []), ...(this.enemies || [])].filter(actor => actor?.alive !== false && Number.isFinite(actor?.x));
      const walking = m.progress.followers.filter(f => f.state === 'follow');
      for (const wall of m.walls) {
        wall.jammed ||= Boolean(wall.step && m.progress.done.includes(wall.step));
        const under = bodies.some(actor => Math.abs(centre(actor) - wall.x) < (W.width + actor.w) / 2 + W.sense && feet(actor) > wall.body.y && actor.y < wall.ground);
        const led = walking.some(f => Math.abs(f.x - wall.x) < W.followers);
        wall.clock = (wall.clock + dt) % (W.open + W.shut);
        const wanted = !wall.jammed && !led && wall.clock >= W.open && !(under && wall.shut < 1);
        wall.warn = !wall.jammed && wall.clock >= W.open - W.warn;
        wall.shut = Math.max(0, Math.min(1, wall.shut + (wanted ? dt : -dt) / W.slide));
        const solid = wall.shut >= .5 && !(under && wall.shut < 1);
        if (solid !== this.walls.includes(wall.body)) this.walls = solid ? [...this.walls, wall.body] : this.walls.filter(item => item !== wall.body);
      }
    }
    annexContactsV188(tag = null) { return (this.enemies || []).filter(enemy => enemy.alive && enemy.annexV188 && (tag === null || enemy.annexV188.tag === tag)); }

    // —— Held interactions ——
    annexNearV188(actor, x, reach = R.reach) { return Boolean(actor?.alive && Math.abs(centre(actor) - x) <= reach && Math.abs(feet(actor) - this.annexMissionV188.places.groundAt(x)) < 46); }
    annexInterruptedV188() { return (this.mission?.elapsed || 0) - this.annexMissionV188.lastHitAt < R.damagePause; }
    stepAnnexHoldV188(dt) {
      const m = this.annexMissionV188, holding = m.runtime.holding;
      if (!holding) return;
      const held = this.keys?.has('KeyE'), near = this.annexNearV188(this.player, holding.x, R.reach + 10);
      // Deciphering (§16.1): once the general sense is read, letting go ends the reading at the confidence reached.
      const reads = holding.step && isDecipherHoldV188(m.id, holding.step), readEntry = reads && this.annexPhaseV188().steps.find(item => item.key === holding.step);
      const closeReading = () => { const index = decipherConfidenceV188(m.progress.holdProgress[holding.key]); m.progress.counts[`read-${holding.step}`] = index; m.runtime.holding = null; this.completeAnnexStepV188(readEntry, null, `${say(readEntry.message)} ${pick('Confiance', 'Confidence')} : ${index} %`.replace(' : ', pick(' : ', ': ')).replace(' %', pick(' %', '%'))); };
      if (readEntry && (!held || !near) && (m.progress.holdProgress[holding.key] || 0) >= 1) { closeReading(); return; }
      if (!held && !near) { m.runtime.holding = null; return; }
      const hit = this.annexInterruptedV188();
      // Surgery (§18.5): a hit does not only pause the gesture, it starts it over.
      if (hit && holding.strict && m.progress.holdProgress[holding.key]) { m.progress.holdProgress[holding.key] = 0; this.annexSayV188(pick('Le geste a tremblé. On recommence.', 'The hand shook. Start again.'), 3); }
      holding.paused = !held || !near || hit;
      if (holding.paused) return;
      const value = Math.min(readEntry ? READ.longer : 1, (m.progress.holdProgress[holding.key] || 0) + dt / holding.seconds);
      m.progress.holdProgress[holding.key] = value;
      if (readEntry) { if (value >= READ.longer) closeReading(); return; }
      if (value < 1) return;
      m.runtime.holding = null;
      if (holding.decon) { delete m.progress.holdProgress[holding.key]; this.annexDecontaminateV188(); return; }
      if (holding.person) { this.testAnnexPersonV188(holding.person); return; }
      const entry = this.annexPhaseV188().steps.find(item => item.key === holding.step);
      if (entry) this.completeAnnexStepV188(entry);
    }
    // —— Live capture (§14, §16): the animal is worn down, not killed, then taken on the catch pole ——
    annexSpecimenV188(actor = null) {
      const open = this.annexMissionV188 && this.annexOpenStepV188();
      if (!open?.live) return null;
      const body = this.annexContactsV188(open.key)[0] || null;
      return !actor || !body ? body : body.annexV188.weak && !(body.annexGraceV188 > 0) && Math.abs(centre(body) - centre(actor)) <= R.capture.reach && Math.abs(feet(body) - feet(actor)) < 60 ? body : null;
    }
    applyEnemyDamage(enemy, amount, source = {}) {
      if (!enemy || !this.annexMissionV188 || enemy !== this.annexSpecimenV188()) return super.applyEnemyDamage(enemy, amount, source);
      const mine = !source?.owner || source.owner === this.player || source.owner === this.coop;
      const margin = enemy.health - enemy.maxHealth * R.capture.spare;
      if (!mine && margin < 2) return 0; // a hit always takes at least one point
      const result = super.applyEnemyDamage(enemy, mine ? amount : Math.min(amount, margin * .5), source);
      if (enemy.alive && !enemy.annexV188.weak && enemy.health <= enemy.maxHealth * R.capture.weak) {
        enemy.annexV188.weak = true; enemy.speed *= R.capture.slow; enemy.staggerClock = Math.max(enemy.staggerClock || 0, 1.2);
        this.annexSayV188(pick('Il est à bout. Cessez le feu : la perche !', 'It is spent. Cease fire: the pole!'), 4);
      }
      return result;
    }
    // —— Stop command (§15.10): a synthetic is shut down, standing, without being destroyed ——
    annexStoppableV188(actor) {
      const m = this.annexMissionV188;
      if (actor?.alive && m && this.annexOpenStepV188()?.live) return this.annexSpecimenV188(actor);
      if (!m?.spec.env.stop || !actor?.alive) return null;
      return this.annexContactsV188().filter(enemy => enemy.biology === 'synthetic' && enemy.annexV188.tag !== 'boss' && !(enemy.annexGraceV188 > 0) && Math.abs(centre(enemy) - centre(actor)) <= R.stop.reach && Math.abs(feet(enemy) - feet(actor)) < 60)
        .sort((a, b) => Math.abs(centre(a) - centre(actor)) - Math.abs(centre(b) - centre(actor)))[0] || null;
    }
    stepAnnexStopV188(dt) {
      const m = this.annexMissionV188, stopping = m.runtime.stopping;
      if (!stopping) return;
      const enemy = this.annexStoppableV188(this.player);
      if (!enemy || enemy.id !== stopping.id || !this.keys?.has('KeyE')) { m.runtime.stopping = null; return; }
      if (this.annexInterruptedV188()) { stopping.value = 0; return; }
      const caged = Boolean(enemy.annexV188.weak);
      if (caged) enemy.staggerClock = Math.max(enemy.staggerClock || 0, .3); // held at the end of the pole, it cannot strike
      if ((stopping.value += dt / (caged ? R.capture : R.stop).seconds) < 1) return;
      m.runtime.stopping = null;
      enemy.alive = false; enemy.annexV188.stopped = true;
      this.enemies = this.enemies.filter(item => item !== enemy);
      m.statues.push({ id: `stopped-${m.progress.stopped}`, x: centre(enemy), enemyId: enemy.annexV188.enemyId, off: true, caged });
      m.progress.stopped += 1;
      const wave = m.runtime.waves[enemy.annexV188.tag]; if (wave) wave.stopped = (wave.stopped || 0) + 1;
      this.annexSayV188(caged ? pick('Cage fermée. Vivant.', 'Cage closed. Alive.') : pick('Unité à l’arrêt.', 'Unit shut down.'), 2);
      this.onEvent?.({ type: caged ? 'annex-specimen-captured-v188' : 'annex-synthetic-stopped-v188', mission: m.id, total: m.progress.stopped });
    }

    // —— Exposure, urns, cold ——
    annexSporesV188() {
      const m = this.annexMissionV188, p = m.places;
      return [...(m.spec.env.spores || []).map(([a, b]) => [p.at(a), p.at(b)]), ...m.clouds.map(cloud => [cloud.x - R.ampoule.cloudRadius, cloud.x + R.ampoule.cloudRadius])];
    }
    updateAnnexAmpoulesV188() {
      const m = this.annexMissionV188, list = m.spec.env.ampoules, A = R.ampoule;
      if (!list || this.mission?.state !== 'active') return;
      for (const [index, at] of list.entries()) {
        if (m.progress.broken.includes(index)) continue;
        const x = m.places.at(at), y = m.places.groundAt(x), player = this.player;
        const shot = (this.bullets || []).some(b => !b.hit && Math.abs(b.x + (b.w || 0) / 2 - x) < A.halfWidth + 9 && b.y > y - A.height && b.y < y);
        const run = player?.alive && player.grounded && Math.abs(player.vx || 0) > A.runSpeed && Math.abs(centre(player) - x) < A.runReach && Math.abs(feet(player) - y) < 30;
        if (!shot && !run) continue;
        m.progress.broken.push(index); m.clouds.push({ x, y, left: A.cloudSeconds });
        this.annexSayV188(shot ? pick('Une ampoule éclate sous le tir. Sortez du nuage.', 'An urn bursts under the shot. Get out of the cloud.') : pick('Une ampoule tombe à votre passage. Marchez, ne courez pas.', 'An urn falls as you pass. Walk, don’t run.'), 5);
        this.onEvent?.({ type: 'annex-ampoule-broken-v188', mission: m.id, index, cause: shot ? 'shot' : 'run' });
      }
    }
    annexInSporesV188(actor = this.player) { const x = centre(actor); return this.annexSporesV188().some(([a, b]) => x >= a && x <= b) && Math.abs(feet(actor) - this.annexMissionV188.places.groundAt(x)) < 150; }
    updateAnnexExposureV188(dt) {
      const m = this.annexMissionV188, pr = m.progress;
      for (const cloud of m.clouds) cloud.left -= dt;
      m.clouds = m.clouds.filter(cloud => cloud.left > 0);
      if (!m.spec.env.decon || m.spec.env.cold) return;
      const before = pr.critical, had = pr.filter;
      Object.assign(pr, stepAnnexExposureV188(pr, { inSpores: this.annexInSporesV188(), dt }));
      if (had > 0 && pr.filter <= 0) this.annexSayV188(pick('Filtre saturé. Passez à la décontamination.', 'Filter saturated. Get to decontamination.'), 4);
      if (before === null && pr.critical !== null) {
        if (m.treatments > 0) { m.treatments -= 1; pr.critical = null; pr.exposure = R.exposure.afterTreatment; this.annexSayV188(pick('Traitement d’exposition précoce injecté.', 'Early exposure treatment injected.'), 4); this.onEvent?.({ type: 'annex-treatment-used-v188', mission: m.id }); }
        else this.annexSayV188(pick(`Seuil d’exposition atteint. Décontamination dans ${R.exposure.treatmentSeconds} secondes, ou c’est fini.`, `Exposure threshold reached. Decontaminate within ${R.exposure.treatmentSeconds} seconds, or it is over.`), 6);
      }
      if (pr.critical === 0) { pr.critical = null; pr.exposure = 0; this.annexSayV188(pick('Il est trop tard. La peau noircit.', 'It is too late. The skin turns black.'), 5); this.damagePlayer(this.player, 9999, { source: 'exposure-v188' }); }
    }
    annexDecontaminateV188() {
      const m = this.annexMissionV188; Object.assign(m.progress, { exposure: 0, critical: null, filter: m.filterMax });
      this.annexSayV188(pick('Décontaminé. Filtre neuf.', 'Decontaminated. New filter.'), 3); this.onEvent?.({ type: 'annex-decontaminated-v188', mission: m.id });
    }
    updateAnnexColdV188(dt) {
      const m = this.annexMissionV188, zones = m.spec.env.cold, pr = m.progress, C = R.cold;
      if (!zones) return;
      const x = centre(this.player), p = m.places, warm = (m.spec.env.decon || []).some(at => Math.abs(p.at(at) - x) < 90);
      const outside = zones.some(([a, b]) => x >= p.at(a) && x <= p.at(b));
      pr.cold = Math.max(0, Math.min(100, pr.cold + (warm ? -C.recoverPerSecond : outside ? C.perSecond : -C.recoverPerSecond / 4) * dt));
      m.runtime.coldClock = pr.cold >= 100 ? (m.runtime.coldClock || 0) + dt : 0;
      if (m.runtime.coldClock >= 1) { m.runtime.coldClock = 0; this.damagePlayer(this.player, C.damagePerSecond, { source: 'cold-v188' }); }
    }
    annexUnderwaterV188(actor = this.player) { return Boolean(actor && annexWaterV188(this.annexMissionV188).some(({ x0, x1, top }) => centre(actor) > x0 && centre(actor) < x1 && actor.y > top)); }
    /** Bible §37.3, limited air: the gauge falls under water, fills again above it, and an empty chest hurts. */
    updateAnnexBreathV188(dt) {
      const m = this.annexMissionV188, pr = m.progress, W = R.water;
      if (!m.spec.env.flooded) return;
      const before = pr.breath ?? W.breathSeconds, under = this.annexUnderwaterV188();
      pr.breath = Math.max(0, Math.min(W.breathSeconds, before + (under ? -dt : W.recoverPerSecond * dt)));
      if (under && before > W.warnSeconds && pr.breath <= W.warnSeconds) this.annexSayV188(pick('Plus beaucoup d’air. Remontez.', 'Not much air left. Get to the surface.'), 3);
      m.runtime.breathClock = pr.breath <= 0 ? (m.runtime.breathClock || 0) + dt : 0;
      if (m.runtime.breathClock >= 1) { m.runtime.breathClock = 0; this.damagePlayer(this.player, W.damagePerSecond, { source: 'breath-v188' }); }
    }
    /** §16.5 3.4: the Sleeper. No weapon stops him: he is not a target, only a distance to keep. */
    updateAnnexHunterV188(dt) {
      const m = this.annexMissionV188, h = m.runtime.hunter, conf = m.spec.env.hunter;
      if (!h) return;
      // Spec 017: someone who watches, or crosses the place on their own business. Never a target, never an attacker.
      if (h.passive) { if (conf.speed) h.x -= conf.speed * dt; else h.facing = Math.sign(centre(this.player) - h.x) || h.facing; return; }
      const gap = centre(this.player) - h.x; h.facing = Math.sign(gap) || h.facing;
      // Spec 021: fire does not kill it, it makes it give ground for a moment.
      if (h.flee > 0) { h.flee -= dt; h.facing = -h.facing; h.x += h.facing * conf.speed * 1.6 * dt; return; }
      if (Math.abs(gap) > R.hunter.reach * .7) h.x += h.facing * Math.min(Math.abs(gap), conf.speed * dt);
      h.clock = Math.max(0, h.clock - dt);
      if (Math.abs(gap) <= R.hunter.reach && h.clock <= 0) { h.clock = R.hunter.period; h.strike = .4; this.damagePlayer(this.player, conf.reachDamage, { source: 'sleeper-v188' }); }
      if (h.strike > 0) h.strike -= dt;
    }

    // —— Contacts ——
    annexSourceV188(id) {
      const catalog = this.v52EnemyCatalog?.length ? this.v52EnemyCatalog : this.objectiveEnemyCatalog || [];
      return catalog.find(entry => entry.id === id) || catalog.find(entry => entry.id === 'enemy-004-drone-big-chap') || { id: 'enemy-004-drone-big-chap', name: 'Drone', biology: 'xenomorph', health: 80, damage: 12, speed: 1.2 };
    }
    spawnAnnexEnemyV188({ near = null, tag = 'phase', enemyId = null, step = null, scripted = false } = {}) {
      const m = this.annexMissionV188, runtime = m.runtime, p = m.places;
      if (!scripted && this.authoredSpawnAllowedV188?.(false) === false) return null;
      const marines = [this.player, this.coopEnabled ? this.coop : null].filter(actor => actor?.alive).map(actor => ({ x: centre(actor) }));
      let x = Number.isFinite(near) && (scripted || marines.every(entry => Math.abs(entry.x - near) >= R.safeZonePx)) ? Math.max(p.x0, Math.min(p.x1, near)) : null;
      if (x === null) x = colonySpawnXV188({ marines, side: runtime.spawned % 2 ? 'west' : 'east', deck: { x0: p.x0, x1: p.x1 }, offset: (runtime.spawned % 3) * 60 });
      if (!Number.isFinite(x)) return null;
      const id = enemyId || m.spec.roster[runtime.spawned % Math.max(1, m.spec.roster.length)], source = this.annexSourceV188(id), y = p.groundAt(x);
      const enemy = this.createEnemy(source, 3600 + (runtime.serial += 1) + m.phase * 100, x, y, { boss: false, keyCarrier: false });
      Object.assign(enemy, { alert: tag !== 'phase', depthZ: 0, annexGraceV188: tag === 'statue' ? R.sleepers.grace : R.graceSeconds, annexV188: { phase: this.annexPhaseV188().id, tag, enemyId: id } });
      if (step) {
        const k = step.scale || 1;
        enemy.health = enemy.maxHealth = Math.round((enemy.maxHealth || enemy.health || 100) * (step.health || 1)); enemy.damage = (Number(enemy.damage) || 12) * (step.damage || 1); enemy.speed = (Number(enemy.speed) || 1) * (step.speed || 1);
        Object.assign(enemy.annexV188, { scale: k, tint: step.tint || null, baseW: enemy.w, baseH: enemy.h });
        enemy.w *= k; enemy.h *= k; enemy.x = x - enemy.w / 2; enemy.y = y - enemy.h;
      }
      this.initializeEnemyMissionNavigation?.(enemy);
      this.enemies.push(enemy); runtime.spawned += 1;
      this.onEvent?.({ type: 'annex-mission-spawn-v188', mission: m.id, enemyId: id, x: Math.round(x), tag });
      return enemy;
    }
    updateAnnexClearV188(entry) {
      const m = this.annexMissionV188, wave = m.runtime.waves[entry.key] ||= { spawned: 0, retry: 0 };
      const alive = this.annexContactsV188(entry.key).length, out = wave.spawned - alive, done = entry.stopOnly ? wave.stopped || 0 : out;
      if (entry.stopOnly && out > (wave.stopped || 0) + (wave.broken || 0)) { wave.broken = (wave.broken || 0) + 1; this.annexSayV188(entry.live ? pick('Mort. Il le fallait vivant : un autre approche.', 'Dead. It was needed alive: another one is coming.') : pick('Détruite. Il la fallait entière : une autre approche.', 'Destroyed. It was needed whole: another one is coming.'), 4); }
      m.progress.counts[entry.key] = Math.min(entry.count, done);
      if (done >= entry.count) { this.completeAnnexStepV188(entry); return; }
      const wanted = entry.stopOnly ? entry.count + (wave.broken || 0) : entry.count;
      const near = m.places.at(entry.at) + (wave.spawned % 3) * 80;
      if (!wave.spawned && !entry.near && Math.abs(centre(this.player) - m.places.at(entry.at)) > 1500) return; // starts when the squad comes close
      if (wave.spawned < wanted && alive < R.clearAlive && (wave.retry -= 1) <= 0) {
        const x = entry.near ? centre(this.player) + 260 : near;
        if (this.spawnAnnexEnemyV188({ near: x, tag: entry.key, scripted: Boolean(entry.near) })) { wave.spawned += 1; wave.retry = 20; } else wave.retry = 60;
      }
    }
    updateAnnexBossV188(entry) {
      const m = this.annexMissionV188;
      if (!m.runtime.boss) {
        const place = m.places.at(entry.at), gap = centre(this.player);
        const x = Math.abs(place - gap) >= 420 ? place : gap + (gap < (m.places.x0 + m.places.x1) / 2 ? 620 : -620);
        m.runtime.boss = this.spawnAnnexEnemyV188({ near: x, tag: 'boss', enemyId: entry.enemyId, step: entry, scripted: true });
        if (m.runtime.boss) this.annexSayV188(say(entry.label), 3);
        return;
      }
      // Three tonnes of steel on a steel deck: the machine is heard from one end to the other, and she comes.
      if (this.annexLoaderV188() && (this.mission?.elapsed || 0) >= (m.runtime.loudAt || 0)) { m.runtime.loudAt = (this.mission?.elapsed || 0) + 1; this.emitEnemyNoiseV130?.(this.player, ANNEX_LOADER_V188.noise, 'step'); Object.assign(m.runtime.boss, { alert: true, revealed: Math.max(m.runtime.boss.revealed || 0, 1.5) }); }
      // `subdue`: the work does not kill this adversary, it is beaten back.
      if (entry.subdue && m.runtime.boss.alive && m.runtime.boss.health <= m.runtime.boss.maxHealth * entry.subdue) { const body = m.runtime.boss; this.enemies = this.enemies.filter(enemy => enemy !== body); body.alive = false; }
      if (!m.runtime.boss.alive) this.completeAnnexStepV188(entry);
    }
    updateAnnexFollowersV188(dt, entry) {
      const m = this.annexMissionV188, pr = m.progress, p = m.places, actor = this.player, goal = entry.to <= 0 ? p.dropship : p.at(entry.to);
      const mine = pr.followers.filter(f => f.step === entry.key);
      m.runtime.escortClock += dt;
      if (entry.limit && m.runtime.escortClock > entry.limit) { this.failAnnexPhaseV188(pick('Trop tard : le seuil est dépassé. On recommence depuis le dernier point sûr.', 'Too late: the threshold has passed. Back to the last safe point.')); return; }
      const group = carriedGroupV188(mine, entry.carried); shareCarriedMindV188(group); // two bearers and what they carry move as one
      for (const [index, f] of mine.filter(item => item.state === 'follow').entries()) {
        const y = p.groundAt(f.x);
        const taker = (this.enemies || []).find(enemy => enemy.alive && !(enemy.annexGraceV188 > 0) && Math.abs(centre(enemy) - f.x) <= R.takeReach && Math.abs(feet(enemy) - y) < 60);
        f.clawed = taker ? (f.clawed || 0) + dt : Math.max(0, (f.clawed || 0) - dt);
        if (f.clawed >= 1.2 * (this.mireProtocolV188 === 'colony' ? PROTOCOLS.holdOut : 1)) { f.state = 'lost'; taker.staggerClock = Math.max(taker.staggerClock || 0, 2); this.annexSayV188(mine.length > 1 ? pick('Quelqu’un est emporté.', 'Someone is taken.') : pick('Perdu.', 'Lost.'), 3); continue; }
        if (group?.members.includes(f) && f !== group.lead) continue;
        if (Math.abs((group && f === group.lead ? group.rear : f).x - goal) <= R.homeRadius) { if (group && f === group.lead) for (const person of group.members) person.state = 'aboard'; f.state = 'aboard'; continue; }
        f.moving = false;
        const pace = entry.actor === 'herd' ? 1 : escortPaceV188(this, f, { dt, rank: index, feetY: y, limit: entry.limit, steady: entry.actor === 'synthetic' });
        if (Math.abs(centre(actor) - f.x) < R.followRange) {
          // Followers keep behind the marine, and walk on alone once the goal is close.
          const ahead = Math.abs(centre(actor) - goal) < 460 ? goal : centre(actor) - (Math.sign(goal - f.x) || 1) * R.followGap * (index + (group && f !== group.lead ? 2 : 1)), gap = ahead - f.x;
          if (Math.abs(gap) > 6 && pace) { f.x += Math.sign(gap) * Math.min(Math.abs(gap), R.walkSpeed * Math.max(pace, Math.abs(gap) > 200 ? 1.7 : 1) * dt); f.moving = true; f.facing = Math.sign(gap); }
        }
      }
      if (group && carriedGroupV188(mine, entry.carried)) alignCarriedV188(group, Math.sign(goal - p.at(entry.at)) || 1); else dropCarriedV188(group);
      if (entry.actor !== 'herd') settleEscortV188(mine.filter(f => f.state === 'follow'), dt, { scale: entry.actor === 'child' ? .68 : 1 });
      if (mine.some(f => f.state === 'follow')) return;
      const saved = mine.filter(f => f.state === 'aboard').length;
      if (mine.length && !saved) { this.failAnnexPhaseV188(pick('Personne n’est arrivé. On recommence depuis le dernier point sûr.', 'Nobody made it. Back to the last safe point.')); return; }
      pr.counts[entry.key] = saved; this.completeAnnexStepV188(entry);
    }
    updateAnnexDefenceV188(dt, entry) {
      const m = this.annexMissionV188, d = m.runtime.defence ||= { remaining: this.mireProtocolV188 === 'cold-chain' && m.spec.catalog.objective === 'capture a live organism' ? Math.max(PROTOCOLS.captureFloor, entry.seconds - PROTOCOLS.captureSeconds) : entry.seconds, x: m.places.at(entry.at), inside: false };
      d.inside = Math.abs(centre(this.player) - d.x) <= R.defendRadius && Math.abs(feet(this.player) - m.places.groundAt(d.x)) < 260;
      if (d.inside && (d.remaining -= dt) <= 0) { m.runtime.defence = null; if (isDecipherMapV188(m.id, entry.key)) m.progress.counts[`read-${entry.key}`] = decipherMapConfidenceV188(d.hits || 0); this.completeAnnexStepV188(entry); }
    }
    // —— Triage (§17.3) ——
    testAnnexPersonV188(id) {
      const person = this.annexMissionV188.progress.queue.find(entry => entry.id === id);
      if (!person || person.state !== 'waiting') return;
      person.state = 'tested';
      this.annexSayV188({ clear: pick('Test : NÉGATIF. Embarquer, ou isoler.', 'Test: NEGATIVE. Board, or isolate.'), uncertain: pick('Test : INDÉTERMINÉ. À vous de décider.', 'Test: INCONCLUSIVE. It is your decision.'), positive: pick('Test : POSITIF.', 'Test: POSITIVE.') }[person.result], 4);
      this.onEvent?.({ type: 'annex-triage-tested-v188', mission: this.annexMissionV188.id, result: person.result });
    }

    updateEnemy(enemy, delta) {
      if (enemy?.annexGraceV188 > 0) { enemy.annexGraceV188 = Math.max(0, enemy.annexGraceV188 - Math.max(0, Number(delta) || 0)); enemy.vx = 0; return undefined; }
      if (this.mireProtocolV188 !== 'seegson' || !isJoe(enemy)) return super.updateEnemy(enemy, delta);
      // MIRE protocol « Procédure Seegson »: each new delay before an attack is a little longer.
      const before = Number(enemy.attackClock) || 0, result = super.updateEnemy(enemy, delta), after = Number(enemy.attackClock) || 0;
      if (after > before + .05 && after < 20) enemy.attackClock = after * PROTOCOLS.seegsonDelay;
      return result;
    }
    damagePlayer(actor, amount, options = {}) {
      if (this.mireProtocolV188) amount = Number(amount) * mireProtocolDamageV188(this.mireProtocolV188, options.source);
      if (this.annexLoaderV188(actor)) amount = Number(amount) * ANNEX_LOADER_V188.taken;
      const total = () => (Number(actor?.health) || 0) + (Number(actor?.armor) || 0), before = total(), result = super.damagePlayer(actor, amount, options), m = this.annexMissionV188;
      if (m && actor && total() < before) {
        if (m.runtime.defence && (this.mission?.elapsed || 0) - m.lastHitAt > 1) m.runtime.defence.hits = (m.runtime.defence.hits || 0) + 1; // one blow, however many ticks
        m.lastHitAt = this.mission?.elapsed || 0;
        // Contact with a pathogen form also exposes (missions with decontamination posts).
        if (m.spec.env.decon && !m.spec.env.cold && actor === this.player && this.annexContactsV188().some(enemy => enemy.biology === 'pathogen' && Math.abs(centre(enemy) - centre(actor)) < 120)) m.progress.exposure = Math.min(100, m.progress.exposure + R.exposure.hit);
      }
      return result;
    }
    /** A shot near the motionless ring wakes it. */
    emitEnemyNoiseV130(actor, radius, kind) {
      const event = super.emitEnemyNoiseV130?.(actor, radius, kind) ?? null, m = this.annexMissionV188;
      if (m && kind !== 'motion-tracker' && !m.progress.awake && actor && m.statues.some(s => !s.off && Math.abs(s.x - centre(actor)) < R.sleepers.hearing)) {
        m.progress.awake = true; const sleepers = m.statues.filter(s => !s.off); m.statues = m.statues.filter(s => s.off);
        for (const s of sleepers) this.spawnAnnexEnemyV188({ near: s.x, tag: 'statue', enemyId: s.enemyId, scripted: true });
        this.annexSayV188(pick('Tous tournent la tête en même temps.', 'They all turn their heads at once.'), 4);
        this.onEvent?.({ type: 'annex-sleepers-awake-v188', mission: m.id, count: sleepers.length });
      }
      return event;
    }

    // —— Interaction ——
    annexCandidatesV188(actor) {
      const m = this.annexMissionV188;
      if (!m || !actor?.alive || actor.downed || this.mission?.state !== 'active') return [];
      const p = m.places, pr = m.progress, list = [], open = this.annexOpenStepV188();
      const percent = key => `${m.runtime.holding?.key === key && m.runtime.holding.paused ? pick('INTERROMPU ', 'INTERRUPTED ') : ''}${Math.round((pr.holdProgress[key] || 0) * 100)} %`;
      const add = (key, x, prompt, data, reach) => { if (this.annexNearV188(actor, x, reach)) list.push({ kind: 'annex-mission-v188', category: 'action', key, target: { x: x - 20, y: p.groundAt(x) - 60, w: 40, h: 60 }, distance: Math.abs(centre(actor) - x), prompt, hold: Boolean(data.seconds), data: { ...data, key, x } }); };
      if (open?.kind === 'look') add(open.key, p.at(open.at), say(open.label), { step: open });
      if (open?.kind === 'hold') add(open.key, p.at(open.at), isDecipherHoldV188(m.id, open.key) && pr.holdProgress[open.key] ? `${say(open.label)} · ${pick('CONFIANCE', 'CONFIDENCE')} ${decipherConfidenceV188(pr.holdProgress[open.key])} %${pr.holdProgress[open.key] >= 1 ? pick(' · LÂCHER POUR CONCLURE', ' · LET GO TO CONCLUDE') : ''}` : `${say(open.label)} · ${percent(open.key)}`, { step: open, seconds: open.seconds, strict: open.strict });
      if (open?.kind === 'choice') for (const option of open.options) add(`${open.key}:${option.value}`, p.at(option.at), say(option.label), { step: open, option });
      if (open?.kind === 'triage') for (const person of pr.queue) {
        if (person.state === 'waiting') add(`test:${person.id}`, person.x, `${pick('TESTER', 'TEST')} · ${percent(`test:${person.id}`)}`, { person: person.id, seconds: R.triage.seconds }, 60);
        if (person.state === 'tested') { add(`board:${person.id}`, person.x - R.triage.decisionOffset, pick('EMBARQUER', 'BOARD'), { person: person.id, decision: 'boarded' }, 60); add(`isolate:${person.id}`, person.x + R.triage.decisionOffset, pick('ISOLER', 'ISOLATE'), { person: person.id, decision: 'isolated' }, 60); }
      }
      if (m.spec.env.decon && !m.spec.env.cold && (pr.exposure > 0 || pr.filter < m.filterMax || this.pathogenCrewAtPostV188?.(centre(actor)).length)) for (const at of m.spec.env.decon) add('decon', p.at(at), `${pick('DÉCONTAMINATION', 'DECONTAMINATION')} · ${percent('decon')}`, { decon: true, seconds: R.exposure.deconSeconds }, R.exposure.deconReach);
      const unit = this.annexStoppableV188(actor);
      if (unit) list.push({ kind: 'annex-mission-v188', category: 'action', key: `stop:${unit.id}`, target: unit, distance: Math.max(1, Math.abs(centre(unit) - centre(actor)) - 40), hold: true, prompt: `${unit.annexV188.weak ? pick('PASSER LA PERCHE', 'USE THE CATCH POLE') : pick('COMMANDE D’ARRÊT', 'STOP COMMAND')} · ${Math.round((m.runtime.stopping?.id === unit.id ? m.runtime.stopping.value : 0) * 100)} %`, data: { stop: unit.id } });
      return list.sort((a, b) => a.distance - b.distance);
    }
    interactionCandidatesV188(actor = this.player) {
      const list = super.interactionCandidatesV188(actor);
      return this.annexMissionV188 ? [...this.annexCandidatesV188(actor), ...list.filter(entry => !(entry.kind === 'power' || entry.kind === 'objective-hold-v188'))] : list;
    }
    interact(actor = this.player) {
      const choice = this.annexMissionV188 && this.mission?.state === 'active' ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind !== 'annex-mission-v188') return super.interact(actor);
      const m = this.annexMissionV188, d = choice.data;
      this.setInteractionAnimation?.(actor, 'control-use', .6); this.audio?.ui?.();
      if (d.stop) { m.runtime.stopping = { id: d.stop, value: m.runtime.stopping?.id === d.stop ? m.runtime.stopping.value : 0 }; return true; }
      if (d.decision) { const person = m.progress.queue.find(entry => entry.id === d.person); person.state = d.decision; this.onEvent?.({ type: 'annex-triage-decided-v188', mission: m.id, decision: d.decision }); return true; }
      if (d.option) { this.completeAnnexStepV188(d.step, d.option.value, say(d.option.message)); return true; }
      if (d.seconds) { m.runtime.holding = { key: d.key, x: d.x, seconds: d.seconds, strict: Boolean(d.strict), step: d.step?.key || null, person: d.person || null, decon: Boolean(d.decon), paused: false }; return true; }
      this.completeAnnexStepV188(d.step); return true;
    }
    getInteractionPrompt(actor = this.player) {
      const choice = this.annexMissionV188 && actor?.alive ? this.selectInteractionTargetV188?.(actor) : null;
      return choice?.kind === 'annex-mission-v188' ? choice.prompt : super.getInteractionPrompt(actor);
    }
    annexMissingV188() { const m = this.annexMissionV188; return m && !m.finished ? say(this.annexPhaseV188().label).toUpperCase() : ''; }
    missingObjectiveRequirement(options) { return this.annexMissionV188 ? this.annexMissingV188() : super.missingObjectiveRequirement(options); }
    missingExtractionRequirement() { return this.annexMissionV188 ? this.annexMissingV188() : super.missingExtractionRequirement(); }
    updateHoldObjective(delta) { return this.annexMissionV188 ? undefined : super.updateHoldObjective?.(delta); }
    objectiveInteractionV188(actor = this.player) { return this.annexMissionV188 ? null : super.objectiveInteractionV188?.(actor) ?? null; }
    admitNativeTerminalInteractionV156(actor, target) {
      if (this.annexMissionV188 && target && target === this.powerNode) return false;
      return super.admitNativeTerminalInteractionV156 ? super.admitNativeTerminalInteractionV156(actor, target) : true;
    }
    phaseLabel() { return this.annexMissionV188 ? say(this.annexPhaseV188().label).toUpperCase() : super.phaseLabel(); }
    objectivePanelContentV188(language) {
      const m = this.annexMissionV188;
      if (!m) return super.objectivePanelContentV188?.(language) || null;
      const l = language === 'en' ? 'en' : 'fr';
      return { steps: m.spec.phases.map((entry, index) => ({ key: entry.id, label: entry.label[l], done: index < m.phase || (index === m.phase && m.finished) })) };
    }
    annexMissionResultV188() {
      const m = this.annexMissionV188;
      return m ? Object.freeze({ campaignId: m.id, replay: m.replay, finished: m.finished, treatmentsLeft: m.treatments, record: { ...annexResultRecordV188(m.progress), ...(decipherIndexV188(m.id, m.progress.counts) === null ? {} : { confidence: decipherIndexV188(m.id, m.progress.counts) }) } }) : null;
    }
    annexHudLinesV188() {
      const m = this.annexMissionV188, pr = m.progress, open = this.annexOpenStepV188(), lines = [];
      if (m.runtime.boss?.alive) lines.push(`${say(open?.label)} · ${Math.max(1, Math.round(m.runtime.boss.health / m.runtime.boss.maxHealth * 100))} %`);
      if (m.runtime.hunter && !m.runtime.hunter.passive) lines.push(m.runtime.hunter.cloak ? pick('NE VOUS RETOURNEZ PAS · FUYEZ', 'DO NOT TURN AROUND · RUN') : m.spec.env.hunter.repel ? pick('ELLE NE MEURT PAS · TIREZ POUR LA FAIRE RECULER', 'IT WILL NOT DIE · FIRE TO DRIVE IT BACK') : pick('AUCUNE ARME NE L’ARRÊTE · FUYEZ VERS LA PORTE', 'NO WEAPON STOPS HIM · RUN FOR THE DOOR'));
      const d = m.runtime.defence;
      if (d) lines.push(d.inside ? `${pick('TENIR', 'HOLD')} ${Math.ceil(d.remaining)} s${isDecipherMapV188(m.id, open?.key) ? ` · ${pick('LECTURE', 'READING')} ${decipherMapConfidenceV188(d.hits || 0)} %` : ''}` : pick('REVENEZ DANS LA ZONE À TENIR', 'GET BACK TO THE ZONE'));
      const specimen = this.annexSpecimenV188();
      if (specimen) lines.push(specimen.annexV188.weak ? pick('À BOUT · APPROCHEZ, MAINTENEZ E', 'SPENT · CLOSE IN, HOLD E') : `${pick('AFFAIBLIR SANS TUER', 'WEAKEN, DO NOT KILL')} · ${Math.round(specimen.health / specimen.maxHealth * 100)} %`);
      if (open?.kind === 'clear') lines.push(`${open.live ? pick('CAPTURÉS', 'CAPTURED') : open.stopOnly ? pick('UNITÉS ARRÊTÉES', 'UNITS STOPPED') : pick('CONTACTS', 'CONTACTS')} ${pr.counts[open.key] || 0}/${open.count}`);
      if (open?.kind === 'escort') { const mine = pr.followers.filter(f => f.step === open.key); lines.push(`${pick('ARRIVÉS', 'ARRIVED')} ${mine.filter(f => f.state === 'aboard').length}/${mine.length}${open.limit ? ` · ${Math.max(0, Math.ceil(open.limit - m.runtime.escortClock))} s` : ''}`); }
      if (open?.kind === 'triage') lines.push(`${pick('EXAMINÉS', 'EXAMINED')} ${pr.queue.filter(q => q.state !== 'waiting' && q.state !== 'tested').length}/${pr.queue.length}`);
      if (m.spec.env.decon && !m.spec.env.cold) lines.push(`${pick('EXPOSITION', 'EXPOSURE')} ${Math.round(pr.exposure)} % · ${pick('FILTRE', 'FILTER')} ${Math.round(pr.filter / m.filterMax * 100)} %`);
      if (m.spec.env.flooded && (pr.breath ?? R.water.breathSeconds) < R.water.breathSeconds) lines.push(`${pick('SOUFFLE', 'AIR')} ${Math.ceil(pr.breath)} s`);
      if (m.spec.env.cold) lines.push(`${pick('FROID', 'COLD')} ${Math.round(pr.cold)} %`);
      if (this.annexLoaderV188()) lines.push(pick('CHARGEUR P-5000 · TIR OU MÊLÉE : FRAPPER', 'P-5000 LOADER · FIRE OR MELEE: STRIKE'));
      if (m.spec.env.persona) lines.push(say(m.spec.env.persona).toUpperCase());
      if (m.spec.env.model) lines.push(`${pick('FIDÉLITÉ DU MODÈLE', 'MODEL FIDELITY')} ${this.annexModelGapV188() ? 41 : 93} %`);
      if (m.spec.env.unarmed && !m.spec.env.persona) lines.push(pick('SANS ARME', 'UNARMED'));
      if (m.spec.env.gravity) lines.push(`${pick('GRAVITÉ', 'GRAVITY')} ${Math.round(annexGravityV188(m.spec) * 100)} %`);
      if (this.zeroStateLineV188?.()) lines.push(this.zeroStateLineV188());
      if (!lines.length || (open && !['clear', 'escort', 'triage', 'defend', 'boss'].includes(open.kind) && lines.length < 3)) lines.unshift(this.annexMissingV188() || pick('RETOUR AU DROPSHIP', 'BACK TO THE DROPSHIP'));
      if (pr.critical !== null) lines.unshift(`${pick('SEUIL ATTEINT · TRAITEMENT DANS', 'THRESHOLD · TREATMENT WITHIN')} ${Math.ceil(pr.critical)} s`);
      return lines;
    }
    /** §26.1 rule 3: the company rebuilt some places without knowing them. */
    annexModelGapV188() { const m = this.annexMissionV188, x = centre(this.player); return (m?.spec.env.model || []).some(([a, b]) => x >= m.places.at(a) && x <= m.places.at(b)); }
    objectiveProgressText() { return this.annexMissionV188 ? this.annexHudLinesV188()[0] : super.objectiveProgressText(); }
    getSnapshot() {
      const snapshot = super.getSnapshot(), m = this.annexMissionV188;
      return m ? { ...snapshot, annexMissionV188: { id: m.id, phase: this.annexPhaseV188().id, finished: m.finished, checkpoint: m.checkpointId, progress: clone({ ...m.progress, holdProgress: undefined }), missing: this.annexMissingV188() } } : snapshot;
    }
    // —— Drawing (behind the actors) ——
    drawAnnexWallArtV188(ctx) { if (this.annexMissionV188) drawAnnexWallArtV188(ctx, this.annexMissionV188); }
    drawForgeNpcsV158(ctx) {
      super.drawForgeNpcsV158?.(ctx);
      const m = this.annexMissionV188;
      if (m?.walls && ctx) for (const wall of m.walls) drawAnnexWallV188(ctx, wall, this.animationTime || 0);
      if (m && ctx) drawAnnexWorldV188(ctx, { reduced: Boolean(this.accessibilityRuntime?.reducedMotion), mission: m, phase: this.annexPhaseV188(), open: this.annexOpenStepV188(), time: this.animationTime || this.mission?.elapsed || 0, camera: this.camera, rules: R, english: english(), weld: holdSparksV188(this), lined: Boolean(this.levelArchitectureV188?.options.walls),
        drawStatue: statue => this.drawAnnexStatueV188(ctx, statue), drawHunter: hunter => this.drawAnnexHunterV188(ctx, hunter) });
      if (m && ctx) this.drawMissionPeopleV188(ctx, m);
    }
    /** Those one talks to: painted when the place comes near, never before. */
    drawMissionPeopleV188(ctx, m) {
      const time = this.animationTime || 0, reduced = Boolean(this.accessibilityRuntime?.reducedMotion), left = this.camera?.x || 0;
      for (const { person, x, facing } of missionPeopleNowV188(m.spec, { phaseIndex: m.phase, done: m.progress.done, place: m.places.at, playerX: this.player ? centre(this.player) : 0 }))
        if (x > left - 700 && x < left + 1980) drawMissionPersonV188(ctx, person, { x, feetY: m.places.groundAt(x), facing, time, reduced });
    }
    /** A motionless synthetic (or a drone of the ring) is drawn with its own caste’s picture, idle. */
    drawAnnexStatueV188(ctx, statue) {
      const m = this.annexMissionV188;
      if (!statue.body) {
        statue.body = this.createEnemy(this.annexSourceV188(statue.enemyId), 3900 + m.statues.indexOf(statue), statue.x, m.places.groundAt(statue.x), { boss: false, keyCarrier: false });
        Object.assign(statue.body, { vx: 0, alert: false, facing: statue.x % 2 ? 1 : -1 });
      }
      ctx.save(); try { if (statue.off) ctx.globalAlpha = .72; super.drawEnemy(ctx, statue.body); } finally { ctx.restore(); }
      if (statue.caged) drawAnnexCageV188(ctx, statue.x, m.places.groundAt(statue.x), statue.body.w, statue.body.h);
    }
    /** Spec 021: a creature in pursuit, drawn with its own picture (the Queen by default). */
    drawAnnexHunterV188(ctx, hunter) {
      const y = this.annexMissionV188.places.groundAt(hunter.x);
      hunter.body ||= this.createEnemy(this.annexSourceV188(this.annexMissionV188.spec.env.hunter?.enemyId || 'enemy-008-queen'), 3990, hunter.x, y, { boss: false, keyCarrier: false });
      Object.assign(hunter.body, { x: hunter.x - hunter.body.w / 2, y: y - hunter.body.h, vx: hunter.facing * 150, facing: hunter.facing, alert: false, grounded: true });
      super.drawEnemy(ctx, hunter.body);
    }
    drawEnemy(ctx, enemy) {
      const own = enemy?.annexV188;
      if (!own?.scale || own.scale === 1 && !own.tint) return super.drawEnemy(ctx, enemy);
      if (drawAnnexAdversaryV188(ctx, enemy, this.animationTime || 0)) return undefined;
      const x = centre(enemy), y = feet(enemy), saved = { x: enemy.x, y: enemy.y, w: enemy.w, h: enemy.h };
      ctx.save();
      try { ctx.translate(x, y); ctx.scale(own.scale, own.scale); ctx.translate(-x, -y); Object.assign(enemy, { w: own.baseW, h: own.baseH, x: x - own.baseW / 2, y: y - own.baseH }); return super.drawEnemy(ctx, enemy); }
      finally { Object.assign(enemy, saved); ctx.restore(); }
    }
    drawActor(ctx, actor) {
      if (!this.annexLoaderV188(actor)) return super.drawActor(ctx, actor);
      // The operator stands in the cage, above the legs of the machine.
      let result; ctx.save(); try { ctx.translate(0, -ANNEX_LOADER_V188.seat); result = super.drawActor(ctx, actor); } finally { ctx.restore(); }
      drawAnnexLoaderV188(ctx, { x: centre(actor), y: feet(actor), facing: actor.facing < 0 ? -1 : 1, stride: Math.abs(actor.vx || 0) > 8 ? (this.animationTime || 0) * 6 : 0, swing: Math.max(0, this.annexMissionV188.runtime.loaderSwing || 0) / .35 });
      return result;
    }
    drawHud(ctx) {
      const result = super.drawHud?.(ctx), m = this.annexMissionV188;
      if (m && ctx && this.mission?.state === 'active') drawAnnexHudV188(ctx, { mission: m, lines: this.annexHudLinesV188(), urgent: this.pathogenUrgentV188?.() ?? 0, width: this.canvas?.width || 1280 });
      return result;
    }
  };
}
