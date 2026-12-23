// V188 — the Pathogen and the squad (bible §17.3 « Contamination »: a gauge for each Marine, treatment past a threshold,
// otherwise the Marine turns, for good). The player's gauge, filters, posts and early treatments already exist in
// annex-missions-runtime-v188.js: this layer gives the same gauge to the squad and to player two, adds the black rain, the
// black fluid underfoot, and what a Marine left untreated becomes. Only in missions where the Pathogen is present.
//
// Who turns: the rule of the game for permanent loss (run-options-v188.js) decides. A Marine the combat can kill for good
// (a recruit, permadeath on) turns and joins the memorial through the existing `squad-lost` event; a story character, or
// anyone with permadeath off, collapses, is isolated and evacuated: the same event sends them to convalescence.
// Values are [PROPOSÉ]. State: `annexMissionV188.progress.crew` / `.turned` (additive; an older checkpoint has none).
import { ANNEX_RULES_V188, stepAnnexExposureV188 } from './annex-missions-v188.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { civilianHeadV188, drawBlackFlowV188, drawBlackGrowthV188, drawBlackPoolV188, drawIsolationBagV188, drawMotesV188, drawPathogenBurstV188, drawPathogenSkinV188, drawSporePodsV188 } from './pathogen-art-v188.js';
import { drawColonyCivilianV188 } from './colony-level-art-v188.js';

export const PATHOGEN_RULES_V188 = Object.freeze({
  // Fluid underfoot (no filter helps) and black rain; rain alone never takes anyone past `rainCap`.
  liquidPerSecond: 7, rainPerSecond: .5, rainCap: 35, spillHalf: 44, spillSeconds: 3,
  signs: 40,            // the skin shows it, the squad is told
  convulse: 7,          // last seconds: on the knees, still treatable
  doseSeconds: 1.6, doseReach: 130, postRadius: 340,
  resumeFloor: 25,      // a checkpoint never gives back less time than this
  grace: 1.8, pixelsPerMetre: 50,
  // Breathed in: a pale form leaves the body (Alien: Covenant). Touched: the body itself changes (Fifield, Prometheus).
  forms: Object.freeze({ spores: 'enemy-037-neomorph', liquid: 'enemy-039-abomination' })
});
const R = PATHOGEN_RULES_V188, PATHOGEN_CREATURE = /^enemy-0(3[5-9]|40)-/;
const centre = actor => actor.x + (actor.w || 0) / 2, feet = actor => actor.y + (actor.h || 0);
const english = () => { try { return currentLanguageV185() === 'en'; } catch { return false; } };
const pick = (fr, en) => (english() ? en : fr);
const freshCrew = () => ({ exposure: 0, filter: null, critical: null, spores: 0, liquid: 0, told: 0 });

/** Is the Pathogen in this mission? (an exposure gauge, and one of its forms or its urns) */
export const pathogenMissionV188 = spec => Boolean(spec?.env.decon && !spec.env.cold && !spec.env.persona && (spec.env.ampoules || spec.env.blackRain || spec.roster?.some(id => PATHOGEN_CREATURE.test(id))));
/** What an untreated body becomes, from the way the Pathogen came in. */
export const pathogenFormV188 = entry => (entry.liquid > entry.spores ? 'liquid' : 'spores');

export function withPathogenV188(Base) {
  if (Base.pathogenV188) return Base;
  return class PathogenV188 extends Base {
    static pathogenV188 = true;

    start(options = {}) {
      this.pathogenStateV188 = { mortal: new Set(options.mortalCrewIdsV188 || []), spills: new Map(), bursts: [] };
      return super.start(options);
    }
    pathogenActiveV188() { return !this.editorMode && pathogenMissionV188(this.annexMissionV188?.spec); }
    blackRainV188() { return Boolean(this.annexMissionV188?.spec.env.blackRain); }
    /** The street of that mission is open from end to end; only its galleries are not. */
    blackRainOpenV188(actor) { return this.blackRainV188() && Boolean(actor) && feet(actor) <= this.annexMissionV188.places.groundAt(centre(actor)) + 24; }
    /** Under the open sky, with no deck overhead: « Restez au sec quand vous pouvez. » */
    inBlackRainV188(actor) {
      if (!this.blackRainOpenV188(actor)) return false;
      const x = centre(actor);
      return !(this.platforms || []).some(deck => deck.w > 12 && deck.y < actor.y - 8 && x > deck.x && x < deck.x + deck.w);
    }
    /** The pools of the place, and those of the broken urns, which spread and stay. */
    blackPoolsV188() {
      const m = this.annexMissionV188, env = m.spec.env, p = m.places;
      return [...(env.pools || []).map(([at, half]) => ({ x: p.at(at), half, grow: 1 })),
        ...(env.ampoules ? m.progress.broken : []).map(index => ({ x: p.at(env.ampoules[index]), half: R.spillHalf, grow: Math.min(1, (this.pathogenStateV188.spills.get(index) ?? R.spillSeconds) / R.spillSeconds) }))];
    }
    inBlackPoolV188(actor) {
      if (actor.grounded === false) return false;
      const x = centre(actor), y = this.annexMissionV188.places.groundAt(x);
      return Math.abs(feet(actor) - y) < 14 && this.blackPoolsV188().some(pool => Math.abs(pool.x - x) < pool.half * pool.grow + 6);
    }
    /** Fluid and rain for one step: how much reaches the skin, whatever the filter. */
    pathogenTouchV188(actor, exposure, dt) {
      const liquid = this.inBlackPoolV188(actor) ? R.liquidPerSecond * dt : 0;
      const rain = exposure < R.rainCap && this.inBlackRainV188(actor) ? Math.min(R.rainCap - exposure, R.rainPerSecond * dt) : 0;
      return liquid + rain;
    }

    // —— The gauge of each Marine ——
    /** Those the Pathogen can take: flesh and blood, standing or down, not already gone. */
    pathogenCrewV188() {
      if (!this.pathogenActiveV188()) return [];
      return [...(this.activeSquadActors?.() || []), this.coopEnabled ? this.coop : null].filter(actor => actor && !actor.lost && (actor.alive || actor.downed) && actor.species !== 'synthetic' && !actor.inVehicle);
    }
    pathogenKeyV188(actor) { return actor === this.coop ? 'coop' : String(actor.crewId || ''); }
    pathogenEntryV188(actor) {
      const pr = this.annexMissionV188.progress, crew = pr.crew ||= {}, key = this.pathogenKeyV188(actor);
      const entry = crew[key] ||= freshCrew(); entry.filter ??= this.annexMissionV188.filterMax; return entry;
    }
    pathogenNameV188(actor) { return actor === this.coop ? pick('Joueur 2', 'Player two') : String(actor.name || actor.crewId || '').replace(/\s*[«"].*$/, '').slice(0, 24); }
    updateAnnexExposureV188(dt) {
      const m = this.annexMissionV188, state = this.pathogenStateV188;
      if (!this.pathogenActiveV188()) return super.updateAnnexExposureV188(dt);
      for (const index of m.progress.broken) if (!state.spills.has(index)) state.spills.set(index, 0);
      for (const [index, age] of state.spills) state.spills.set(index, age + dt);
      state.bursts = state.bursts.filter(burst => (burst.age += dt) < 1.4);
      m.progress.exposure = Math.min(100, m.progress.exposure + this.pathogenTouchV188(this.player, m.progress.exposure, dt));
      super.updateAnnexExposureV188(dt);
      for (const actor of this.pathogenCrewV188()) this.stepPathogenCrewV188(actor, dt);
      for (const entry of m.progress.turned || []) if (!entry.dead && state.creatures?.get(entry.id)?.alive === false) this.markTurnedV188(entry.id, { dead: true });
    }
    stepPathogenCrewV188(actor, dt) {
      const m = this.annexMissionV188, entry = this.pathogenEntryV188(actor), before = entry.exposure, was = entry.critical;
      const touched = this.pathogenTouchV188(actor, before, dt); entry.exposure = Math.min(100, before + touched); entry.liquid += touched;
      const breathed = stepAnnexExposureV188(entry, { inSpores: this.annexInSporesV188(actor), dt });
      entry.spores += Math.max(0, breathed.exposure - entry.exposure); Object.assign(entry, breathed);
      const name = this.pathogenNameV188(actor);
      if (was === null && entry.critical !== null) {
        this.annexSayV188(pick(`${name} est au seuil. Décontamination ou traitement dans ${entry.critical} secondes.`, `${name} is at the threshold. Decontaminate or treat within ${entry.critical} seconds.`), 6);
        entry.told = 1; this.onEvent?.({ type: 'pathogen-threshold-v188', mission: m.id, crewId: actor.crewId || 'coop' });
      } else if (!entry.told && entry.exposure >= R.signs) { entry.told = 1; this.annexSayV188(pick(`${name} tousse. Des veines noires montent sur la peau.`, `${name} is coughing. Black veins are climbing the skin.`), 4); }
      if (was > R.convulse && entry.critical <= R.convulse) this.annexSayV188(pick(`${name} tombe à genoux. Il reste quelques secondes.`, `${name} drops to the knees. Seconds left.`), 5);
      if (entry.critical === 0) this.turnPathogenCrewV188(actor);
    }
    cleansePathogenCrewV188(actor, exposure = 0) { Object.assign(this.pathogenEntryV188(actor), freshCrew(), { exposure, filter: exposure ? this.pathogenEntryV188(actor).filter : this.annexMissionV188.filterMax }); }
    damageSquadMember(member, amount, options = {}) {
      const damage = super.damageSquadMember(member, amount, options);
      if (damage > 0 && this.pathogenActiveV188() && member.species !== 'synthetic' && this.annexContactsV188().some(enemy => enemy.biology === 'pathogen' && Math.abs(centre(enemy) - centre(member)) < 120)) this.addPathogenContactV188(member);
      return damage;
    }
    damagePlayer(actor, amount, options = {}) {
      const total = () => (Number(actor?.health) || 0) + (Number(actor?.armor) || 0), before = total(), result = super.damagePlayer(actor, amount, options);
      if (actor && actor === this.coop && this.coopEnabled && total() < before && this.pathogenActiveV188() && this.annexContactsV188().some(enemy => enemy.biology === 'pathogen' && Math.abs(centre(enemy) - centre(actor)) < 120)) this.addPathogenContactV188(actor);
      return result;
    }
    addPathogenContactV188(actor) { const entry = this.pathogenEntryV188(actor), hit = ANNEX_RULES_V188.exposure.hit; entry.exposure = Math.min(100, entry.exposure + hit); entry.liquid += hit; }

    // —— Treating ——
    /** A post washes whoever stands around it, as well as the one who runs it. */
    pathogenCrewAtPostV188(x) { return this.pathogenCrewV188().filter(actor => Math.abs(centre(actor) - x) <= R.postRadius && this.pathogenEntryV188(actor).exposure > 0); }
    annexDecontaminateV188() {
      if (this.pathogenActiveV188()) for (const actor of this.pathogenCrewAtPostV188(centre(this.player))) this.cleansePathogenCrewV188(actor);
      return super.annexDecontaminateV188();
    }
    annexCandidatesV188(actor) {
      const list = super.annexCandidatesV188(actor), m = this.annexMissionV188;
      if (!m || actor !== this.player || !actor?.alive || actor.downed || this.mission?.state !== 'active' || !(m.treatments > 0)) return list;
      for (const member of this.pathogenCrewV188()) {
        const entry = this.pathogenEntryV188(member), gap = Math.abs(centre(member) - centre(actor)), key = `treat:${this.pathogenKeyV188(member)}`;
        if (entry.exposure < R.signs || gap > R.doseReach || Math.abs(feet(member) - feet(actor)) > 60) continue;
        list.push({ kind: 'annex-mission-v188', category: 'action', key, target: member, distance: entry.critical !== null ? 1 : gap + 20, hold: true,
          prompt: `${pick('INJECTER LE TRAITEMENT', 'INJECT THE TREATMENT')} · ${this.pathogenNameV188(member)} · ${Math.round((m.progress.holdProgress[key] || 0) * 100)} %`, data: { key, treat: member, seconds: R.doseSeconds, x: centre(member) } });
      }
      return list.sort((a, b) => a.distance - b.distance);
    }
    interact(actor = this.player) {
      const result = super.interact(actor), holding = this.annexMissionV188?.runtime.holding;
      if (result && holding?.key?.startsWith('treat:') && !holding.treat) holding.treat = this.pathogenCrewV188().find(member => `treat:${this.pathogenKeyV188(member)}` === holding.key) || null;
      return result;
    }
    stepAnnexHoldV188(dt) {
      const m = this.annexMissionV188, holding = m.runtime.holding, member = holding?.treat;
      // The formation keeps a body's width between Marines: the reach is measured to the Marine, not to a post.
      if (member) { const from = centre(this.player), gap = Math.abs(centre(member) - from); holding.x = gap <= R.doseReach + 20 ? from : centre(member); }
      super.stepAnnexHoldV188(dt);
      if (!member || m.runtime.holding || !(m.progress.holdProgress[holding.key] >= 1)) return;
      delete m.progress.holdProgress[holding.key];
      if (!(m.treatments > 0) || member.lost) return;
      m.treatments -= 1; this.cleansePathogenCrewV188(member, ANNEX_RULES_V188.exposure.afterTreatment);
      this.annexSayV188(pick(`Traitement injecté. ${this.pathogenNameV188(member)} respire mieux.`, `Treatment injected. ${this.pathogenNameV188(member)} is breathing easier.`), 4);
      this.onEvent?.({ type: 'annex-treatment-used-v188', mission: m.id, crewId: member.crewId || 'coop' });
    }
    /** On the knees at the end, or held still for the injection: no walking, no firing. */
    pathogenHeldV188(member) {
      if (!this.pathogenActiveV188() || member.grounded === false) return false;
      const holding = this.annexMissionV188.runtime.holding; if (holding?.treat === member && !holding.paused) return true;
      const critical = this.annexMissionV188.progress.crew?.[this.pathogenKeyV188(member)]?.critical;
      return Number.isFinite(critical) && critical <= R.convulse;
    }
    updateSquadMovement(member, ...rest) { if (!this.pathogenHeldV188(member)) return super.updateSquadMovement(member, ...rest); member.vx = 0; member.crouching = true; return undefined; }
    updateSquadCombat(member) { return this.pathogenHeldV188(member) ? false : super.updateSquadCombat(member); }

    // —— Too late ——
    turnPathogenCrewV188(actor) {
      const m = this.annexMissionV188, entry = this.pathogenEntryV188(actor), form = pathogenFormV188(entry), name = this.pathogenNameV188(actor), x = centre(actor);
      Object.assign(entry, freshCrew());
      // Player two falls like player one does.
      if (actor === this.coop) { this.annexSayV188(pick('Il est trop tard. La peau noircit.', 'It is too late. The skin turns black.'), 5); this.damagePlayer(actor, 9999, { source: 'exposure-v188' }); return; }
      const mortal = this.pathogenStateV188.mortal.has(actor.crewId);
      Object.assign(actor, { alive: false, downed: true, health: 0, vx: 0, crouching: false });
      this.markTurnedV188(actor.crewId, { form: mortal ? form : 'isolated', x: Math.round(x), dead: !mortal });
      this.finalizeSquadLoss(actor);
      if (mortal) {
        this.pathogenStateV188.bursts.push({ x, y: feet(actor), age: 0 }); this.spawnTurnedV188(actor.crewId, form, x);
        this.annexSayV188(form === 'spores' ? pick(`Trop tard. Quelque chose de pâle sort du corps de ${name}.`, `Too late. Something pale comes out of ${name}’s body.`) : pick(`Trop tard. Ce n’est plus ${name}.`, `Too late. That is not ${name} any more.`), 6);
      } else this.annexSayV188(pick(`${name} s’effondre. Mis sous confinement, évacuation médicale.`, `${name} collapses. Placed in isolation for medical evacuation.`), 6);
      this.onEvent?.({ type: 'pathogen-turned-v188', mission: m.id, crewId: actor.crewId, form: mortal ? form : null });
    }
    /** Written in the running mission and in its checkpoint: a loss is not undone by falling back. */
    markTurnedV188(id, change) {
      const m = this.annexMissionV188;
      for (const progress of [m.progress, m.snapshot?.progress]) if (progress) { const list = progress.turned ||= [], entry = list.find(item => item.id === id); if (entry) Object.assign(entry, change); else list.push({ id, ...change }); }
    }
    spawnTurnedV188(id, form, x) {
      const enemy = this.spawnAnnexEnemyV188({ near: x, tag: 'turned', enemyId: R.forms[form], scripted: true });
      if (!enemy) return null;
      enemy.annexGraceV188 = R.grace; enemy.turnedCrewV188 = id; (this.pathogenStateV188.creatures ||= new Map()).set(id, enemy); return enemy;
    }
    restoreAnnexPhaseV188(saved, options) {
      const result = super.restoreAnnexPhaseV188(saved, options), m = this.annexMissionV188, state = this.pathogenStateV188;
      if (!this.pathogenActiveV188()) return result;
      state.spills = new Map(m.progress.broken.map(index => [index, R.spillSeconds])); state.bursts = []; state.creatures = new Map();
      for (const progress of [m.progress, m.snapshot.progress]) for (const entry of [progress, ...Object.values(progress.crew || {})]) if (Number.isFinite(entry.critical)) entry.critical = Math.max(entry.critical, R.resumeFloor);
      const from = Number.isFinite(saved.x) ? saved.x : centre(this.player), p = m.places;
      for (const entry of m.progress.turned || []) if (!entry.dead && R.forms[entry.form]) {
        const x = Math.abs(entry.x - from) >= 620 ? entry.x : from + (from < (p.x0 + p.x1) / 2 ? 700 : -700);
        this.spawnTurnedV188(entry.id, entry.form, Math.max(p.x0, Math.min(p.x1, x)));
      }
      return result;
    }
    completeAnnexStepV188(entry, ...rest) {
      const result = super.completeAnnexStepV188(entry, ...rest), m = this.annexMissionV188;
      if (entry.sick === 'burst' && m) { const x = m.places.at(entry.at) + 48; this.pathogenStateV188.bursts.push({ x, y: m.places.groundAt(x), age: 0 }); }
      return result;
    }

    // —— What the player reads ——
    annexHudLinesV188() {
      const lines = super.annexHudLinesV188(); if (!this.pathogenActiveV188()) return lines;
      const m = this.annexMissionV188, from = centre(this.player), posts = m.spec.env.decon.map(at => m.places.at(at)).sort((a, b) => Math.abs(a - from) - Math.abs(b - from));
      const crew = this.pathogenCrewV188().map(actor => ({ actor, entry: this.pathogenEntryV188(actor) }));
      const critical = crew.filter(({ entry }) => entry.critical !== null).sort((a, b) => a.entry.critical - b.entry.critical);
      const route = `${pick('POSTE', 'POST')} ${posts[0] < from ? '◄' : '►'} ${Math.round(Math.abs(posts[0] - from) / R.pixelsPerMetre)} m${m.treatments > 0 ? ` · ${pick('DOSES', 'DOSES')} ${m.treatments}` : ''}`;
      const at = m.progress.critical !== null ? 1 : 0;
      if (critical.length) lines.splice(at, 0, ...critical.slice(0, 2).map(({ actor, entry }) => `${this.pathogenNameV188(actor).toUpperCase()} · ${pick('À TRAITER', 'TREAT')} ${Math.ceil(entry.critical)} s · ${route}`));
      else { const worst = crew.filter(({ entry }) => entry.exposure >= R.signs).sort((a, b) => b.entry.exposure - a.entry.exposure)[0]; if (worst) lines.push(`${this.pathogenNameV188(worst.actor).toUpperCase()} · ${pick('EXPOSITION', 'EXPOSURE')} ${Math.round(worst.entry.exposure)} %`); }
      return lines;
    }
    /** Lines of the panel that are a countdown on somebody's life. */
    pathogenUrgentV188() { return this.pathogenActiveV188() ? Number(this.annexMissionV188.progress.critical !== null) + Math.min(2, this.pathogenCrewV188().filter(actor => this.pathogenEntryV188(actor).critical !== null).length) : 0; }
    objectiveProgressText() { return this.pathogenActiveV188() ? super.annexHudLinesV188()[0] : super.objectiveProgressText(); }

    // —— Drawing ——
    pathogenHeadV188(actor) {
      const head = actor === this.player || actor === this.coop ? actor.playerHeadV188 : actor.squadRigVisualV188?.head;
      if (head && Math.abs(head.ear.x - centre(actor)) < 60) return head;
      const f = actor.facing < 0 ? -1 : 1, x = centre(actor), y = actor.y + (actor.crouching ? 30 : 13);
      return { ear: { x: x - f, y }, nose: { x: x + f * 8, y: y + 1 }, facing: f };
    }
    drawForgeNpcsV158(ctx) {
      super.drawForgeNpcsV158?.(ctx);
      const m = this.annexMissionV188; if (!ctx || !this.pathogenActiveV188()) return;
      const env = m.spec.env, p = m.places, time = this.animationTime || 0, left = (this.camera?.x ?? 0) - 120, right = left + 1520, seen = x => x > left && x < right;
      for (const [at, height, up] of env.flows || []) { const x = p.at(at); if (seen(x)) (up ? drawBlackGrowthV188 : drawBlackFlowV188)(ctx, { x, ground: p.groundAt(x), height }, time); }
      for (const pool of this.blackPoolsV188()) if (seen(pool.x)) drawBlackPoolV188(ctx, { ...pool, groundAt: p.groundAt }, time);
      if (env.spores) { const near = [this.player, ...(this.activeSquadActors?.() || [])].filter(actor => actor?.alive).map(centre);
        for (const [a, b] of env.spores) { const x0 = Math.max(left, p.at(a)), x1 = Math.min(right, p.at(b)); if (x1 > x0) drawSporePodsV188(ctx, { x0, x1, groundAt: p.groundAt }, near, time); } }
      // Someone already contaminated, waiting beside the place where they are spoken to.
      for (const phase of m.spec.phases.slice(0, m.phase + 1)) for (const entry of phase.steps) if (entry.sick && !(entry.sick === 'burst' && m.progress.done.includes(entry.key))) {
        const x = p.at(entry.at) + 48, y = p.groundAt(x); if (!seen(x)) continue;
        drawColonyCivilianV188(ctx, { x, feetY: y, row: 1, pose: 'cower', facing: -1 }); drawPathogenSkinV188(ctx, civilianHeadV188(x, y, 'cower', -1, 1), 1, time);
      }
      for (const entry of m.progress.turned || []) if (entry.form === 'isolated' && seen(entry.x)) { const actor = (this.squadActors || []).find(item => item.crewId === entry.id), x = actor ? centre(actor) : entry.x; drawIsolationBagV188(ctx, x, p.groundAt(x), time); }
      for (const burst of this.pathogenStateV188.bursts) if (seen(burst.x)) drawPathogenBurstV188(ctx, burst);
    }
    drawPathogenPersonV188(ctx, actor, entry, squad) {
      const time = this.animationTime || 0, head = this.pathogenHeadV188(actor);
      if (entry.exposure >= R.signs / 2 && !actor.downed) drawPathogenSkinV188(ctx, head, entry.critical !== null ? 1 : (entry.exposure - R.signs / 2) / (100 - R.signs / 2) * .95 + .03, time);
      if (actor.alive && this.annexInSporesV188(actor)) drawMotesV188(ctx, head.nose, time, entry.filter > 0 ? .45 : 1);
      if (!squad || entry.exposure < R.signs / 2) return;
      const x = actor.x - 2, w = actor.w + 4, y = actor.y - 11;
      ctx.save(); ctx.fillStyle = 'rgba(2,8,6,.82)'; ctx.fillRect(x, y, w, 4); ctx.fillStyle = entry.critical !== null ? '#ff8d7a' : '#b58ad6'; ctx.fillRect(x, y, w * (entry.critical !== null ? entry.critical / ANNEX_RULES_V188.exposure.treatmentSeconds : entry.exposure / 100), 4);
      if (entry.critical !== null) { ctx.font = '700 13px ui-monospace, monospace'; ctx.textAlign = 'center'; const text = `${Math.ceil(entry.critical)} s`; ctx.fillStyle = 'rgba(20,6,6,.8)'; ctx.fillRect(centre(actor) - 20, actor.y - 38, 40, 17); ctx.fillStyle = '#ffb3a4'; ctx.fillText(text, centre(actor), actor.y - 25); }
      ctx.restore();
    }
    drawSquadActor(ctx, member) {
      if (!this.pathogenActiveV188()) return super.drawSquadActor(ctx, member);
      const m = this.annexMissionV188;
      // The body that changed is the creature; the one a pale form left stays where it fell.
      if (member.lost && m.progress.turned?.some(entry => entry.id === member.crewId && entry.form === 'liquid')) return undefined;
      const entry = member.lost || member.species === 'synthetic' ? null : m.progress.crew?.[this.pathogenKeyV188(member)];
      const shaking = entry?.critical !== null && entry?.critical <= R.convulse && !this.accessibilityRuntime?.reducedMotion;
      ctx.save(); let result;
      try { if (shaking) ctx.translate(Math.sin((this.animationTime || 0) * 41) * 1.4, 0); result = super.drawSquadActor(ctx, member); if (entry) this.drawPathogenPersonV188(ctx, member, entry, true); } finally { ctx.restore(); }
      return result;
    }
    drawActor(ctx, actor) {
      const result = super.drawActor(ctx, actor);
      if (actor?.alive && this.pathogenActiveV188()) this.drawPathogenPersonV188(ctx, actor, actor === this.player ? this.annexMissionV188.progress : this.pathogenEntryV188(actor), actor !== this.player);
      return result;
    }
  };
}
