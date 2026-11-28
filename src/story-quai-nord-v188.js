// V188 — combat de la campagne, lot C : la mission principale ajoutée `story-quai-nord`
// « Le quai nord » (bible §5.9, §5.10, validée le 2026-11-06). Registre Horreur,
// après l'Acte II, donneuse Asha Mbaye. Retourner au quai nord de QZ-18, lire les
// noms du message libéré écrits à la craie sur la porte blindée de la chambre
// froide, rétablir l'énergie du quai pour l'ouvrir — le bruit du générateur attire
// les drones —, puis ramener les survivants (0 à 4 selon le temps mis) au dropship.
// Conséquence additive : `storyCampaignV188.quaiNordV188.survivors` (0-4), ajoutés à
// l'appel de CIN-61 ; aucune pièce de dossier (le dossier reste à 7).
//
// Couche sur le gabarit `colony-multiroute`, celui de l'Acte II (QZ-18,
// archive-relay-state-v122.js) : la rue du gabarit tient lieu de dalle du quai
// nord (adaptation du projet ; décor du quai, abris, civière, craie, porte blindée
// et CIN-21 [À CRÉER], primitives Canvas nommées). Règles communes du lot C : zone
// sûre de 900 px et 4 s de grâce pour chaque apparition, un checkpoint par phase,
// interaction maintenue mise en pause par un coup. Valeurs [PROPOSÉ].
//
// Fidélité (aucune « 1:1 ») — documenté : message de détresse arrivé trop tard,
// détecteur de mouvement (*Aliens*, 1986) ; adapté : quai nord de QZ-18, chambre
// froide, bruit du générateur ; à définir : l'art de tous les emplacements.
import { colonySpawnXV188 } from './colony-mission-levels-v188.js';
import { drawColonyCivilianV188, drawWeldSparksV188 } from './colony-level-art-v188.js';
import { normalizeStoryQuaiNordV188, STORY_QUAI_NORD_MAX_SURVIVORS_V188 } from './story-quai-nord-state-v188.js';

export { normalizeStoryQuaiNordV188 };

export const STORY_QUAI_NORD_ID_V188 = 'story-quai-nord';
export const STORY_QUAI_NORD_AFTER_V188 = 'special-archive-relay'; // Acte II (QZ-18)
export const STORY_QUAI_NORD_CAMPAIGN_V188 = Object.freeze({
  id: STORY_QUAI_NORD_ID_V188, pairId: null, mode: 'FRONTIER', name: 'QZ-18 · LE QUAI NORD', source: 'Tantalus Frontier', worldId: 'world-05-lethe',
  objective: 'restore atmospheric processing', year: 2204, canon: 'project-continuity', routes: 2, templateId: 'colony-multiroute', registerV188: 'horror',
  storyAddedV188: true,
  summary: 'Retour au quai nord de QZ-18, d’où la navette est partie à 18:54 sans les blessés. Asha Mbaye a lu les noms du message libéré.',
  description: 'Chercher le personnel du message libéré sur la dalle du quai nord. Rétablir l’énergie du quai ouvre la chambre froide, mais le générateur fait du bruit.'
});
export const STORY_QUAI_NORD_NAME_EN_V188 = 'QZ-18 · THE NORTH QUAY';
export const isStoryQuaiNordV188 = campaign => (typeof campaign === 'string' ? campaign : campaign?.id) === STORY_QUAI_NORD_ID_V188;

/** [PROPOSÉ] values of the north quay. */
export const STORY_QUAI_NORD_RULES_V188 = Object.freeze({
  safeZonePx: 900, graceSeconds: 4, reach: 76, damagePause: .9, powerSeconds: 8,
  noise: Object.freeze({ radius: 1100, perSecond: 12.5, decay: 4, spawnEvery: 4, afterPowerEvery: 9 }),
  survivors: Object.freeze({ max: STORY_QUAI_NORD_MAX_SURVIVORS_V188, parSeconds: 300, lossEvery: 90 }), walkSpeed: 95, followGap: 52, takeReach: 40, homeRadius: 160
});
const R = STORY_QUAI_NORD_RULES_V188;
const t = (fr, en) => Object.freeze({ fr, en });
export const STORY_QUAI_NORD_PHASES_V188 = Object.freeze([
  Object.freeze({ id: 'search', label: t('Chercher le personnel du message', 'Find the staff of the message') }),
  Object.freeze({ id: 'power', label: t('Rétablir l’énergie du quai', 'Restore the quay’s power') }),
  Object.freeze({ id: 'coldroom', label: t('Ouvrir la chambre froide', 'Open the cold room') }),
  Object.freeze({ id: 'extract', label: t('Ramener les survivants au dropship', 'Bring the survivors to the dropship') })
]);
const PHASE_IDS = STORY_QUAI_NORD_PHASES_V188.map(entry => entry.id);

// —— Pure rules and save ——
/** Survivors still alive in the cold room when it is opened: 4, then one fewer every 90 s past 5 min [PROPOSÉ]. */
export function storyQuaiNordSurvivorsAtV188(elapsedSeconds) {
  const late = Math.max(0, (Number(elapsedSeconds) || 0) - R.survivors.parSeconds);
  return Math.max(0, R.survivors.max - Math.floor(late / R.survivors.lossEvery));
}
export function storyQuaiNordLockReasonV188(save, campaignId) {
  if (!isStoryQuaiNordV188(campaignId)) return null;
  const done = Array.isArray(save?.galaxy?.completedCampaignIds) ? save.galaxy.completedCampaignIds : [];
  return done.includes(STORY_QUAI_NORD_AFTER_V188) ? null : 'act2';
}
const LOCK = t('Ouvre après l’Acte II (QZ-18) : Asha Mbaye attend le message libéré.', 'Opens after Act II (QZ-18): Asha Mbaye is waiting for the released message.');
export const storyQuaiNordLockTextV188 = (reason, language = 'fr') => reason ? LOCK[language === 'en' ? 'en' : 'fr'] : '';
export function filterStoryQuaiNordCampaignsV188(save, campaigns) {
  const active = save?.strategy?.currentOperation?.campaignId;
  return campaigns.filter(campaign => campaign.id === active || !isStoryQuaiNordV188(campaign) || storyQuaiNordLockReasonV188(save, campaign.id) === null);
}
export const storyQuaiNordSurvivorsV188 = save => normalizeStoryQuaiNordV188(save?.storyCampaignV188?.quaiNordV188)?.survivors || 0;
/** Records the survivors once, on the first success (a replay, flagged at launch, records nothing). Mutates the candidate save. */
export function applyStoryQuaiNordResultV188(save, { success = false, campaignId = null, result = null } = {}) {
  if (!success || !isStoryQuaiNordV188(campaignId) || result?.campaignId !== campaignId || result.replay === true || !save) return null;
  const story = save.storyCampaignV188 && typeof save.storyCampaignV188 === 'object' ? save.storyCampaignV188 : null;
  if (!story || normalizeStoryQuaiNordV188(story.quaiNordV188)) return null;
  const record = normalizeStoryQuaiNordV188({ survivors: result.survivors });
  if (!record) return null;
  story.quaiNordV188 = record;
  return Object.freeze({ ...record });
}

const clone = value => JSON.parse(JSON.stringify(value));
const centre = actor => actor.x + (actor.w || 0) / 2;
const feet = actor => actor.y + (actor.h || 0);

export function storyQuaiNordPlacesV188(engine) {
  const anchors = engine?.missionLevelRuntime?.anchors || {}, floorY = Math.round(anchors.spawn?.y ?? 636);
  const node = (id, fallback) => { const entry = (engine?.platforms || []).find(item => item.id === `node-platform-${id}`); return entry ? Math.round(entry.x + entry.w / 2) : fallback; };
  const drop = Math.round(anchors.spawn?.x ?? 180);
  return Object.freeze({ floorY, drop, stretcher: node('colony-gate', 660) + 120, shelters: node('colony-street-a', 1259), coldroom: node('colony-street-b', 2690),
    generator: Math.round(anchors.boss?.x ?? 3508) + 160, dropship: drop + 160,
    securityGate: (engine?.doors || []).find(entry => entry.id === 'security-gate') || null, mainGate: (engine?.doors || []).find(entry => entry.id === 'colony-main-gate') || null });
}

export function withStoryQuaiNordV188(Base) {
  if (Base.storyQuaiNordV188) return Base;
  return class StoryQuaiNordV188 extends Base {
    static storyQuaiNordV188 = true;

    start(options = {}) {
      this.storyQuaiNordV188 = null;
      const mine = isStoryQuaiNordV188(options.campaign) && !options.editorProject;
      const result = super.start(mine ? { ...options, hordeDirectorV132: false } : options);
      if (!mine || !this.missionLevelRuntime || this.editorMode) return result;
      const places = storyQuaiNordPlacesV188(this);
      const replay = Array.isArray(options.storyQuaiNordV188?.completed) ? options.storyQuaiNordV188.completed.includes(STORY_QUAI_NORD_ID_V188) : Boolean(options.storyQuaiNordV188?.replay);
      this.storyQuaiNordV188 = { schema: 188, places, replay, phase: 0, progress: { names: false, power: 0, noise: 0, opened: false, survivors: [], poweredAt: null },
        snapshot: null, checkpointId: null, runtime: this.storyQuaiNordFreshRuntimeV188(), message: null, lastHitAt: -Infinity };
      this.enemies = [];
      if (this.mission?.objectives) this.mission.objectives.boss = true;
      for (const event of this.missionLevelEvents?.values?.() || []) event.triggered = true;
      for (const spawn of this.missionLevelSpawns?.values?.() || []) spawn.active = true;
      for (const node of this.objectiveNodes || []) { node.active = true; node.hiddenV188 = true; }
      for (const lift of this.lifts || []) { lift.y = places.floorY; lift.controlledV130 = false; lift.stateV130 = 'idle'; lift.dwellV130 = 0; }
      for (const door of [places.mainGate, places.securityGate]) if (door) Object.assign(door, { open: true, levelLocked: false, lockedBy: null });
      if (this.vehicle?.active) { this.vehicle.active = false; this.vehicle.occupied = false; this.vehicle.deploymentStatus = 'story-quai-nord-v188'; for (const actor of [this.player, this.coop]) if (actor) actor.inVehicle = false; }
      if (this.objective) Object.assign(this.objective, { x: places.dropship - 34, y: places.floorY - 90 });
      const saved = this.lastResumeResult?.applied ? options.resumeState?.storyQuaiNordV188 : null;
      if (saved?.schema === 188 && Number.isInteger(saved.phase) && saved.progress) this.restoreStoryQuaiNordPhaseV188(saved, { reposition: true });
      else this.storyQuaiNordV188.snapshot = { phase: 0, progress: clone(this.storyQuaiNordV188.progress) };
      this.storyQuaiNordMessageV188('Asha Mbaye (radio) : « Le message parlait du quai nord. Des noms. Cherchez-les. »', 6);
      return result;
    }
    storyQuaiNordFreshRuntimeV188() { return { phaseElapsed: 0, nextSpawnAt: 6, spawned: 0, holding: null, serial: 0 }; }
    storyQuaiNordPhaseIdV188() { const q = this.storyQuaiNordV188; return q ? PHASE_IDS[q.phase] : null; }
    storyQuaiNordMessageV188(text, seconds = 4) { if (this.storyQuaiNordV188) this.storyQuaiNordV188.message = { text, until: seconds }; this.pushCaption?.('mission', text); }
    storyQuaiNordCheckpointXV188(phaseId) { const p = this.storyQuaiNordV188.places; return { power: p.coldroom + 90, coldroom: p.generator - 120, extract: p.coldroom - 90 }[phaseId] ?? null; }
    advanceStoryQuaiNordPhaseV188() {
      const q = this.storyQuaiNordV188;
      if (q.phase >= PHASE_IDS.length - 1) return false;
      q.phase += 1; q.runtime = this.storyQuaiNordFreshRuntimeV188();
      const phaseId = PHASE_IDS[q.phase];
      if (phaseId === 'extract') { if (this.mission?.objectives) this.mission.objectives.power = true; this.markObjectiveAction?.('north-quay-opened', { survivors: q.progress.survivors.length }); }
      q.snapshot = { phase: q.phase, progress: clone(q.progress) };
      const x = this.storyQuaiNordCheckpointXV188(phaseId);
      if (Number.isFinite(x)) { q.checkpointId = `${STORY_QUAI_NORD_ID_V188}-${phaseId}`; this.setCheckpoint(q.checkpointId, x - (this.player?.w || 44) / 2, q.places.floorY - (this.player?.h || 92)); }
      this.onEvent?.({ type: 'story-quai-nord-phase-v188', phase: phaseId, checkpoint: q.checkpointId });
      return true;
    }
    restoreStoryQuaiNordPhaseV188(saved, { reposition = false } = {}) {
      const q = this.storyQuaiNordV188;
      q.phase = Math.max(0, Math.min(PHASE_IDS.length - 1, saved.phase)); q.progress = { ...q.progress, ...clone(saved.progress) };
      q.snapshot = { phase: q.phase, progress: clone(q.progress) }; q.runtime = this.storyQuaiNordFreshRuntimeV188();
      this.enemies = (this.enemies || []).filter(enemy => !enemy.storyQuaiNordV188);
      const x = this.storyQuaiNordCheckpointXV188(PHASE_IDS[q.phase]);
      if (Number.isFinite(x)) {
        q.checkpointId = `${STORY_QUAI_NORD_ID_V188}-${PHASE_IDS[q.phase]}`;
        this.checkpoint = { id: q.checkpointId, x: x - (this.player?.w || 44) / 2, y: q.places.floorY - (this.player?.h || 92) };
        if (reposition && this.player) Object.assign(this.player, { x: this.checkpoint.x, y: this.checkpoint.y, vx: 0, vy: 0, depthZ: 0 });
      }
      if (PHASE_IDS[q.phase] === 'extract') { if (this.mission?.objectives) this.mission.objectives.power = true; this.markObjectiveAction?.('north-quay-opened', { survivors: q.progress.survivors.length }); }
      return true;
    }
    captureResumeState() {
      const state = super.captureResumeState(), q = this.storyQuaiNordV188;
      return q?.snapshot ? { ...state, storyQuaiNordV188: { schema: 188, phase: q.snapshot.phase, progress: clone(q.snapshot.progress), checkpoint: q.checkpointId } } : state;
    }
    restartFromCheckpoint() {
      const restarted = super.restartFromCheckpoint(), q = this.storyQuaiNordV188;
      if (restarted && q?.snapshot) this.restoreStoryQuaiNordPhaseV188(q.snapshot);
      return restarted;
    }

    update(delta) {
      const q = this.storyQuaiNordV188;
      if (!q) return super.update(delta);
      const result = super.update(delta);
      if (this.mission?.state !== 'active') return result;
      const dt = Math.min(.1, Math.max(0, Number(delta) || 0)), pr = q.progress, p = q.places, phase = this.storyQuaiNordPhaseIdV188();
      q.runtime.phaseElapsed += dt;
      if (q.message && (q.message.until -= dt) <= 0) q.message = null;
      // The held power restoration (paused by a hit), and its noise.
      const holding = q.runtime.holding;
      if (holding) {
        const inReach = this.player?.alive && Math.abs(centre(this.player) - p.generator) <= R.reach + 10 && Math.abs(feet(this.player) - p.floorY) < 40;
        const held = this.keys?.has('KeyE'), sinceHit = (this.mission?.elapsed || 0) - q.lastHitAt;
        holding.paused = !held || !inReach || sinceHit < R.damagePause;
        if (!held && !inReach) q.runtime.holding = null;
        else if (!holding.paused) {
          pr.power = Math.min(1, pr.power + dt / R.powerSeconds);
          if (pr.power >= 1) {
            q.runtime.holding = null; pr.poweredAt = Math.round(this.mission?.elapsed || 0);
            this.storyQuaiNordMessageV188('Énergie du quai rétablie. Le générateur tourne fort : ils l’entendent. La chambre froide est ouverte.', 6);
            this.advanceStoryQuaiNordPhaseV188();
          }
        }
      }
      // Noise: the running generator (from the first turn of the crank until the cold room is open) draws the drones.
      const running = (phase === 'power' && holding && !holding.paused) || phase === 'coldroom';
      pr.noise = Math.max(0, Math.min(100, pr.noise + (running ? R.noise.perSecond : -R.noise.decay) * dt));
      if (running && this.player && (q.runtime.noiseClock = (q.runtime.noiseClock || 0) + dt) >= 1) {
        q.runtime.noiseClock = 0; this.emitEnemyNoiseV130?.({ x: p.generator - 20, y: p.floorY - 80, w: 40, h: 80 }, R.noise.radius, 'generator');
      }
      if ((phase === 'power' && pr.noise > 0) || phase === 'coldroom' || phase === 'extract') this.updateStoryQuaiNordSpawnsV188(phase === 'power' ? R.noise.spawnEvery : R.noise.afterPowerEvery);
      if (phase === 'extract') this.updateStoryQuaiNordSurvivorsV188(dt);
      return result;
    }
    updateStoryQuaiNordSpawnsV188(every) {
      const q = this.storyQuaiNordV188, runtime = q.runtime, p = q.places;
      if (runtime.phaseElapsed < runtime.nextSpawnAt || (this.enemies || []).filter(enemy => enemy.alive && enemy.storyQuaiNordV188).length >= 3) return;
      if (this.authoredSpawnAllowedV188?.(false) === false) { runtime.nextSpawnAt = runtime.phaseElapsed + 2; return; }
      const marines = [this.player, this.coopEnabled ? this.coop : null].filter(actor => actor?.alive).map(actor => ({ x: centre(actor) }));
      const surfaces = (this.platforms || []).filter(entry => Math.abs(entry.y - p.floorY) < 2 && entry.w > 0);
      const deck = { x0: Math.min(...surfaces.map(entry => entry.x)) + 40, x1: Math.max(...surfaces.map(entry => entry.x + entry.w)) - 40 };
      const x = colonySpawnXV188({ marines, side: runtime.spawned % 2 ? 'west' : 'east', deck, offset: (runtime.spawned % 3) * 60 });
      if (!Number.isFinite(x)) { runtime.nextSpawnAt = runtime.phaseElapsed + 1; return; }
      const catalog = this.v52EnemyCatalog?.length ? this.v52EnemyCatalog : this.objectiveEnemyCatalog || [];
      const source = catalog.find(entry => entry.id === 'enemy-004-drone-big-chap') || catalog.find(entry => entry.caste !== 'royal' && entry.biology === 'xenomorph')
        || { id: 'enemy-004-drone-big-chap', name: 'Drone', biology: 'xenomorph', health: 80, damage: 12, speed: 1.2 };
      const enemy = this.createEnemy(source, 1700 + (runtime.serial = (runtime.serial || 0) + 1) + q.phase * 100, x, p.floorY, { boss: false, keyCarrier: false });
      Object.assign(enemy, { alert: false, depthZ: 0, storyQuaiNordGraceV188: R.graceSeconds, storyQuaiNordV188: { phase: this.storyQuaiNordPhaseIdV188() } });
      this.initializeEnemyMissionNavigation?.(enemy);
      this.enemies.push(enemy);
      runtime.spawned += 1; runtime.nextSpawnAt = runtime.phaseElapsed + (this.authoredSpawnIntervalV188?.(every, false) ?? every);
      this.onEvent?.({ type: 'story-quai-nord-spawn-v188', enemyId: enemy.id, x: Math.round(x), noise: Math.round(q.progress.noise) });
    }
    updateStoryQuaiNordSurvivorsV188(dt) {
      const q = this.storyQuaiNordV188, pr = q.progress, p = q.places, actor = this.player;
      const following = pr.survivors.filter(entry => entry.state === 'follow');
      for (const [index, entry] of following.entries()) {
        const taker = (this.enemies || []).find(enemy => enemy.alive && !(enemy.storyQuaiNordGraceV188 > 0) && Math.abs(centre(enemy) - entry.x) <= R.takeReach && Math.abs(feet(enemy) - p.floorY) < 60);
        if (taker) { entry.state = 'lost'; taker.staggerClock = Math.max(taker.staggerClock || 0, 2); this.storyQuaiNordMessageV188('Un survivant est emporté dans le noir.', 3); this.onEvent?.({ type: 'story-quai-nord-lost-v188', id: entry.id }); continue; }
        if (Math.abs(entry.x - p.dropship) <= R.homeRadius) { entry.state = 'aboard'; this.onEvent?.({ type: 'story-quai-nord-aboard-v188', id: entry.id }); continue; }
        if (actor?.alive && Math.abs(centre(actor) - entry.x) < 460) {
          const goal = centre(actor) + (actor.facing >= 0 ? -1 : 1) * R.followGap * (index + 1), step = Math.sign(goal - entry.x) * Math.min(Math.abs(goal - entry.x), R.walkSpeed * dt);
          if (Math.abs(goal - entry.x) > 6) { entry.x += step; entry.moving = true; entry.facing = Math.sign(step) || 1; } else entry.moving = false;
        }
      }
    }
    updateEnemy(enemy, delta) {
      if (enemy?.storyQuaiNordGraceV188 > 0) { enemy.storyQuaiNordGraceV188 = Math.max(0, enemy.storyQuaiNordGraceV188 - Math.max(0, Number(delta) || 0)); enemy.vx = 0; return; }
      return super.updateEnemy(enemy, delta);
    }
    damagePlayer(actor, amount, options = {}) {
      const before = actor ? (Number(actor.health) || 0) + (Number(actor.armor) || 0) : 0, result = super.damagePlayer(actor, amount, options);
      if (this.storyQuaiNordV188 && actor && (Number(actor.health) || 0) + (Number(actor.armor) || 0) < before) this.storyQuaiNordV188.lastHitAt = this.mission?.elapsed || 0;
      return result;
    }
    storyQuaiNordCandidatesV188(actor) {
      const q = this.storyQuaiNordV188;
      if (!q || !actor?.alive || actor.downed || this.mission?.state !== 'active') return [];
      const p = q.places, pr = q.progress, phase = this.storyQuaiNordPhaseIdV188(), list = [];
      const add = (key, x, prompt, extra = {}) => { if (Math.abs(centre(actor) - x) <= (extra.reach || R.reach) && Math.abs(feet(actor) - p.floorY) < 40)
        list.push({ kind: 'story-quai-nord-v188', category: 'action', key, target: { x: x - 20, y: p.floorY - 60, w: 40, h: 60 }, distance: Math.abs(centre(actor) - x), prompt, ...extra }); };
      if (phase === 'search') add('names', p.coldroom, 'E  LIRE LES NOMS À LA CRAIE', { reach: 110 });
      if (phase === 'power') {
        const holding = q.runtime.holding;
        add('power', p.generator, holding?.paused ? `E  RÉTABLIR L’ÉNERGIE DU QUAI · INTERROMPU ${Math.round(pr.power * 100)} %` : `E (MAINTENIR)  RÉTABLIR L’ÉNERGIE DU QUAI · ${Math.round(pr.power * 100)} %`, { hold: true });
        add('locked', p.coldroom, 'PORTE BLINDÉE · ÉNERGIE DU QUAI COUPÉE', { reach: 110 });
      }
      if (phase === 'coldroom') add('open', p.coldroom, 'E  OUVRIR LA CHAMBRE FROIDE', { reach: 110 });
      if (!pr.stretcher) add('stretcher', p.stretcher, 'E  EXAMINER LA CIVIÈRE', { reach: 60 });
      return list;
    }
    interactionCandidatesV188(actor = this.player) {
      const list = super.interactionCandidatesV188(actor);
      if (!this.storyQuaiNordV188) return list;
      return [...this.storyQuaiNordCandidatesV188(actor).sort((a, b) => a.distance - b.distance), ...list.filter(entry => !(entry.kind === 'power' || entry.kind === 'objective-hold-v188'))];
    }
    interact(actor = this.player) {
      const choice = this.storyQuaiNordV188 && this.mission?.state === 'active' ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind !== 'story-quai-nord-v188') return super.interact(actor);
      const q = this.storyQuaiNordV188, pr = q.progress;
      this.setInteractionAnimation?.(actor, 'control-use', .6); this.audio?.ui?.();
      if (choice.key === 'names') { pr.names = true; this.storyQuaiNordMessageV188('Des noms à la craie sur la porte blindée : le personnel s’est enfermé dans la chambre froide. Il faut l’énergie du quai.', 6); this.advanceStoryQuaiNordPhaseV188(); return true; }
      if (choice.key === 'power') { q.runtime.holding = { key: 'power', paused: false }; return true; }
      if (choice.key === 'locked') { this.storyQuaiNordMessageV188('La porte blindée ne s’ouvre pas sans l’énergie du quai.', 3); return true; }
      if (choice.key === 'stretcher') { pr.stretcher = true; this.storyQuaiNordMessageV188('Une civière, restée au bord du quai. L’étiquette porte l’heure : 18:54.', 5); return true; }
      if (choice.key === 'open') {
        pr.opened = true;
        const count = storyQuaiNordSurvivorsAtV188(pr.poweredAt ?? (this.mission?.elapsed || 0));
        pr.survivors = Array.from({ length: count }, (_, index) => ({ id: `survivor-${index + 1}`, row: index % 3, x: q.places.coldroom - 30 + index * 30, state: 'follow' }));
        this.storyQuaiNordMessageV188(count ? `Chambre froide ouverte : ${count} survivant(s). Les ramener au dropship.` : 'Chambre froide ouverte : trop tard, personne n’a tenu. Rejoindre le dropship.', 6);
        this.onEvent?.({ type: 'story-quai-nord-opened-v188', survivors: count });
        this.advanceStoryQuaiNordPhaseV188();
        return true;
      }
      return false;
    }
    getInteractionPrompt(actor = this.player) {
      const choice = this.storyQuaiNordV188 && actor?.alive ? this.selectInteractionTargetV188?.(actor) : null;
      return choice?.kind === 'story-quai-nord-v188' ? choice.prompt : super.getInteractionPrompt(actor);
    }
    storyQuaiNordMissingV188() {
      const q = this.storyQuaiNordV188;
      if (!q) return '';
      const phase = this.storyQuaiNordPhaseIdV188();
      if (phase !== 'extract') return { search: 'PERSONNEL NON TROUVÉ', power: 'ÉNERGIE DU QUAI COUPÉE', coldroom: 'CHAMBRE FROIDE FERMÉE' }[phase];
      return q.progress.survivors.some(entry => entry.state === 'follow') ? 'SURVIVANTS PAS ENCORE À BORD' : '';
    }
    missingObjectiveRequirement(options) { return this.storyQuaiNordMissingV188() || super.missingObjectiveRequirement(options); }
    missingExtractionRequirement() { return this.storyQuaiNordMissingV188() || super.missingExtractionRequirement(); }
    admitNativeTerminalInteractionV156(actor, target) {
      if (this.storyQuaiNordV188 && target && target === this.powerNode) return false;
      return super.admitNativeTerminalInteractionV156 ? super.admitNativeTerminalInteractionV156(actor, target) : true;
    }
    phaseLabel() { const q = this.storyQuaiNordV188; return q ? STORY_QUAI_NORD_PHASES_V188[q.phase].label.fr.toUpperCase() : super.phaseLabel(); }
    objectivePanelContentV188(language) {
      const q = this.storyQuaiNordV188;
      if (!q) return super.objectivePanelContentV188?.(language) || null;
      const lang = language === 'en' ? 'en' : 'fr';
      return { steps: STORY_QUAI_NORD_PHASES_V188.map((entry, index) => ({ key: entry.id, label: entry.label[lang], done: index < q.phase || (entry.id === 'extract' && Boolean(this.mission?.objectives?.extract)) })) };
    }
    storyQuaiNordResultV188() {
      const q = this.storyQuaiNordV188;
      if (!q) return null;
      return Object.freeze({ campaignId: STORY_QUAI_NORD_ID_V188, replay: q.replay, phase: this.storyQuaiNordPhaseIdV188(),
        survivors: q.progress.survivors.filter(entry => entry.state === 'aboard' || entry.state === 'follow').length, noise: Math.round(q.progress.noise) });
    }
    storyQuaiNordHudLinesV188() {
      const q = this.storyQuaiNordV188, pr = q.progress, phase = this.storyQuaiNordPhaseIdV188(), lines = [];
      if (phase === 'power') lines.push(`ÉNERGIE DU QUAI ${Math.round(pr.power * 100)} %`);
      if (phase === 'extract') lines.push(`SURVIVANTS À BORD ${pr.survivors.filter(entry => entry.state === 'aboard').length}/${pr.survivors.length}`);
      if (pr.noise > 0) lines.push(`BRUIT ${Math.round(pr.noise)} %`);
      if (!lines.length) lines.push(this.storyQuaiNordMissingV188() || 'EXTRACTION DISPONIBLE');
      return lines;
    }
    objectiveProgressText() { return this.storyQuaiNordV188 ? this.storyQuaiNordHudLinesV188()[0] : super.objectiveProgressText(); }
    getSnapshot() {
      const snapshot = super.getSnapshot(), q = this.storyQuaiNordV188;
      return q ? { ...snapshot, storyQuaiNordV188: { phase: this.storyQuaiNordPhaseIdV188(), checkpoint: q.checkpointId, progress: clone(q.progress), missing: this.storyQuaiNordMissingV188() } } : snapshot;
    }
    /** Slots north-quay-stretcher, north-quay-chalk-door, north-quay-generator (Canvas primitives, art to create). */
    drawForgeNpcsV158(ctx) {
      super.drawForgeNpcsV158?.(ctx);
      const q = this.storyQuaiNordV188;
      if (!q || !ctx) return;
      const p = q.places, pr = q.progress, y = p.floorY;
      ctx.save();
      try {
        if (!pr.stretcher) { ctx.fillStyle = '#8a8f86'; ctx.fillRect(p.stretcher - 40, y - 22, 80, 8); ctx.fillRect(p.stretcher - 36, y - 14, 4, 14); ctx.fillRect(p.stretcher + 32, y - 14, 4, 14); }
        ctx.fillStyle = pr.opened ? '#1a2024' : '#5b6266'; ctx.fillRect(p.coldroom - 46, y - 130, 92, 130);
        ctx.fillStyle = '#e8e6dc'; for (let i = 0; i < 4; i++) ctx.fillRect(p.coldroom - 34, y - 112 + i * 14, 50 - i * 6, 3);
        ctx.fillStyle = '#2f3a2e'; ctx.fillRect(p.generator - 30, y - 70, 60, 70); ctx.fillStyle = pr.power >= 1 ? '#5fd18b' : '#e15b4f'; ctx.fillRect(p.generator - 8, y - 62, 16, 8);
        if (q.runtime.holding && !q.runtime.holding.paused) drawWeldSparksV188(ctx, p.generator, y - 50, this.mission?.elapsed || 0, .6);
        for (const entry of pr.survivors) if (entry.state === 'follow') drawColonyCivilianV188(ctx, { x: entry.x, feetY: y, row: entry.row, pose: entry.moving ? 'walk' : 'idle', facing: entry.facing || 1 });
      } finally { ctx.restore(); }
    }
    drawHud(ctx) {
      super.drawHud(ctx);
      const q = this.storyQuaiNordV188;
      if (!q || !ctx || this.mission?.state !== 'active') return;
      ctx.save();
      try {
        ctx.textAlign = 'center'; ctx.font = '700 12px monospace'; ctx.fillStyle = '#e2d6a8';
        this.storyQuaiNordHudLinesV188().slice(1).forEach((line, index) => ctx.fillText(line, 640, 190 + index * 16));
        if (q.message) { ctx.font = '14px sans-serif'; ctx.fillStyle = 'rgba(4,12,9,.82)'; ctx.fillRect(140, 600, 1000, 28); ctx.fillStyle = '#d8e6d8'; ctx.fillText(q.message.text, 640, 619); }
      } finally { ctx.restore(); }
    }
  };
}
