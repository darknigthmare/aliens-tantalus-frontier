// V188 — caste-specific behaviours (bible §53.3, P1-1), added after the
// existing registry decides eligibility (enemy-behavior-registry-v119):
// - drone (stalker, environment darkness/vents): backs off from a weapon
//   pointed at it, then comes back — a project adaptation of "fuit la lumière";
//   with the marine's lamp on, it backs off from further away;
// - runner (pouncer, "flank-and-pounce"): holds while watched, dashes when the
//   player looks away — the side-view reading of "contournement";
// - ambusher (pouncer, "stalk-and-pounce"): stays still until close, so the
//   motion tracker cannot see it, then lunges.
// - drone ceiling ambush: under the underside of a real platform above.
// - warrior (hunter, registry `packBehavior: 'pressure-coordination'`): the pack
//   answers the one that strikes or is hit — its mates on the same floor surge;
// - spitter (registry profile `acid`, "maintain-line-of-fire"): holds the line at
//   its preferred range and backs off when the marine closes in;
// - carrier (registry profile `guardian`, identity Carrier): carries facehuggers
//   and releases them one at a time; the last ones drop when it dies.
// Movement only ever reverts to a position the
// base AI already held, or adds a bounded step on the current support.
//
// Castes, abilities and references (no 1:1 claim; documented / adapted / to define).
// Every number below is [PROPOSÉ] — invented by the project, tunable after playtests.
// | caste   | documented by the source                                        | adapted by the project                          | to define            |
// | warrior | Aliens (1986): the warriors attack as a group, from several      | "surge on call": pack mates within 520 px on    | flanking by ducts    |
// |         | sides at once, and keep coming while others fall                 | the same floor rush for 0.8 s (×1.35) when one  | (rear entries V130   |
// |         |                                                                  | strikes or is hit; 4 s between two surges       | already exist)       |
// | spitter | Aliens: Colonial Marines (2013), Aliens: Fireteam Elite (2021):  | holds at the registry's preferred range (290 px)| acid pool left by a  |
// |         | a caste that spits acid from a distance and avoids contact       | and backs off under 150 px, at most 1.2 s,      | spit that misses     |
// |         |                                                                  | then 2.5 s before it backs off again; only for  |                      |
// |         |                                                                  | spitting castes without a specialised contract  |                      |
// | carrier | Aliens versus Predator: Extinction (2003): a transport caste     | carries 3; releases one every 6 s at 150-420 px;| final art of the     |
// |         | that carries facehuggers on its back and throws them at hosts    | 2 at most drop when it dies; 4 alive at once    | brood on its back    |
// The released facehuggers are ordinary `enemy-002-facehugger` actors: their own specialised
// runtime (enemy-facehugger-combat-v65.js) drives them, this layer never does.

import { isEnemyBatchCombatV66 } from './enemy-batch-combat-v66.js';
import { ENEMIES } from './content.js';

export const CASTE_BEHAVIORS_V188 = Object.freeze({
  schema: 188,
  drone: Object.freeze({ watchedDistance: 240, retreatSpeed: 70, retreatSeconds: .6, cooldown: 3, lampFactor: 1.5 }),
  runner: Object.freeze({ minDistance: 140, maxDistance: 360, holdSeconds: 1.2, dashFactor: 1.4, dashSeconds: .5 }),
  ambusher: Object.freeze({ triggerDistance: 200, lungeFactor: 1.6, lungeSeconds: .5 }),
  // Ceiling: one drone in three clings under a real platform 200-420 px above
  // its floor, motionless (invisible to the tracker), and drops on the player.
  ceiling: Object.freeze({ minHeight: 200, maxHeight: 420, dropReach: 90, everyNth: 3 }),
  warrior: Object.freeze({ packRadius: 520, floorTolerance: 60, surgeFactor: 1.35, surgeSeconds: .8, cooldown: 4 }),
  spitter: Object.freeze({ minDistance: 150, backoffSpeed: 80, backoffSeconds: 1.2, cooldown: 2.5, fallbackPreferred: 290, verticalBand: 120 }),
  carrier: Object.freeze({ brood: 3, releaseMin: 150, releaseMax: 420, firstRelease: 1.5, interval: 6, deathDrop: 2, maxLive: 4,
    broodProfileId: 'enemy-002-facehugger', serialBase: 700 })
});

/** Story chapters whose written staging admits a ceiling drone [PROPOSÉ]: Act I (Horror, « peu de combats, beaucoup
 * de signes »). QZ-18, the convoy, C-12 and the Black Cocoon keep their scripted guards and scenes. */
export const CEILING_STORY_CHAPTERS_V188 = Object.freeze(['special-narrative-qz17']);

/** Every `packBehavior` of the registry and what reads it in the campaign. A value absent from this map is a
 * dead field (verify-caste-behaviors-v188.mjs checks the registry against it). */
export const PACK_BEHAVIORS_V188 = Object.freeze({
  independent: Object.freeze({ consumer: null, note: 'no pack rule' }),
  'pressure-coordination': Object.freeze({ consumer: 'warrior-surge', note: 'pack mates surge when one strikes or is hit' }),
  'mobile-pressure': Object.freeze({ consumer: 'runner-dash', note: 'the runner hold-then-dash of this layer' }),
  'hive-command-adaptation': Object.freeze({ consumer: 'boss-runtime', note: 'bosses keep their own runtimes; never a caste behaviour' })
});

const finite = (n, fallback = 0) => Number.isFinite(n) ? n : fallback;
const centerX = actor => finite(actor?.x) + finite(actor?.w) / 2;
const feetY = actor => finite(actor?.y) + finite(actor?.h);

/** Awareness from the existing AI: alert flag, a non-patrol tactics mode, or
 * a recent reveal (damage, light, noise). An unaware enemy keeps its base AI. */
export function enemyAwareV188(enemy) {
  const mode = enemy?.tacticsV130?.mode;
  return Boolean(enemy?.alert || mode && mode !== 'patrol' || enemy?.revealed > 0);
}

/** The Carrier keeps the registry's `guardian` profile (Xeno Trials reads it); its identity is read here. */
export function isCarrierCasteV188(enemy) {
  const profile = enemy?.behaviorProfileV119;
  if (!profile || profile.id !== 'guardian' || !['xenomorph', 'to-define'].includes(profile.family ?? 'xenomorph')) return false;
  return profile.biologicalBase === 'Carrier' || /^enemy-\d{3}-carrier(?:$|[-:])/.test(String(profile.profileId || ''))
    || /^enemy-\d{3}-carrier(?:$|[-:])/.test(String(enemy.profileId || enemy.id || ''));
}

/** Admissibility first (AGENTS.md): bosses and horde actors never; the warrior must carry the registry's pack
 * rule; the spitter must really spit in this runtime (`behavior === 'spitter'`) and have NO specialised contract:
 * the exact Spitter (`enemy-010-spitter`, enemy-batch-combat-v66.js) already keeps 180-480 px by its own contract,
 * so this layer only gives the same discipline to the spitting castes without one (Reef Spitter and variants). */
export function casteBehaviorIdV188(enemy) {
  if (!enemy || enemy.isBoss || enemy.hordeV132) return null;
  const profile = enemy.behaviorProfileV119, id = profile?.id;
  if (['drone', 'runner', 'ambusher'].includes(id)) return id;
  if (id === 'warrior') return PACK_BEHAVIORS_V188[profile.packBehavior]?.consumer === 'warrior-surge' ? 'warrior' : null;
  if (id === 'acid') return enemy.behavior === 'spitter' && !isEnemyBatchCombatV66(enemy) ? 'spitter' : null;
  return isCarrierCasteV188(enemy) ? 'carrier' : null;
}

/** True when the player faces the enemy within the given distance. */
export function playerWatchesV188(player, enemy, distance) {
  if (!player || player.alive === false) return false;
  const dx = centerX(enemy) - centerX(player);
  if (Math.abs(dx) > distance || Math.abs(finite(enemy.y) + finite(enemy.h) - finite(player.y) - finite(player.h)) > 120) return false;
  return Math.sign(dx) === (player.facing < 0 ? -1 : 1);
}

/** Pure: the spitter's preferred and minimum range, from the registry profile (290 / 130) with this layer's floor. */
export function spitterRangesV188(enemy) {
  const trials = enemy?.behaviorProfileV119?.trials || {}, rules = CASTE_BEHAVIORS_V188.spitter;
  const preferred = Number.isFinite(trials.preferredRange) && trials.preferredRange > rules.minDistance ? trials.preferredRange : rules.fallbackPreferred;
  return { preferred, minimum: Math.max(rules.minDistance, finite(trials.minimumRange)) };
}

/** Pure: may this carrier release one facehugger now? */
export function carrierReleaseVerdictV188({ remaining = 0, distance = Infinity, clock = 0, live = 0, grace = false, aware = false } = {}) {
  const rules = CASTE_BEHAVIORS_V188.carrier;
  if (!(remaining > 0)) return 'empty';
  if (grace) return 'grace';
  if (!aware) return 'unaware';
  if (live >= rules.maxLive) return 'cap';
  if (distance < rules.releaseMin || distance > rules.releaseMax) return 'range';
  return clock > 0 ? 'cooldown' : 'release';
}

export function withCasteBehaviorsV188(Base) {
  if (Base.casteBehaviorsRuntimeV188) return Base;
  return class CasteBehaviorsV188 extends Base {
    static casteBehaviorsRuntimeV188 = true;
    drawEnemy(ctx, enemy) {
      if (enemy?.casteV188?.mode !== 'ceiling' || !ctx?.save) {
        const result = super.drawEnemy(ctx, enemy);
        this.drawCarrierBroodV188(ctx, enemy);
        return result;
      }
      const cy = finite(enemy.y) + finite(enemy.h) / 2;
      ctx.save(); ctx.translate(0, cy * 2); ctx.scale(1, -1);
      try { return super.drawEnemy(ctx, enemy); } finally { ctx.restore(); }
    }
    /** Placeholder (Canvas primitives, slot `caste-carrier-brood-v188`): one pale shape per facehugger still on its back. */
    drawCarrierBroodV188(ctx, enemy) {
      const remaining = enemy?.alive && casteBehaviorIdV188(enemy) === 'carrier' ? this.carrierRemainingV188(enemy) : 0;
      if (!remaining || !ctx?.save || typeof ctx.ellipse !== 'function') return;
      ctx.save(); ctx.fillStyle = 'rgba(214, 196, 150, .85)'; ctx.strokeStyle = 'rgba(40, 32, 22, .9)'; ctx.lineWidth = 1;
      for (let index = 0; index < remaining; index++) {
        const x = centerX(enemy) - (enemy.facing < 0 ? -1 : 1) * (6 + index * 13), y = finite(enemy.y) + finite(enemy.h) * .28 + (index % 2) * 5;
        ctx.beginPath(); ctx.ellipse(x, y, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
    supportBoundsV188(enemy) {
      const foot = finite(enemy.y) + finite(enemy.h), x = centerX(enemy);
      const surface = (Array.isArray(this.platforms) ? this.platforms : []).find(p => !p.lift && Math.abs(finite(p.y) - foot) < 4
        && x >= p.x && x <= p.x + p.w);
      return surface ? { min: surface.x, max: surface.x + surface.w - finite(enemy.w) } : null;
    }
    stepOnSupportV188(enemy, dx) {
      const bounds = this.supportBoundsV188(enemy); if (!bounds || !dx) return 0;
      const next = Math.max(bounds.min, Math.min(bounds.max, enemy.x + dx)), moved = next - enemy.x;
      enemy.x = next; return moved;
    }
    start(options = {}) {
      this.carrierReleasesV188 = {}; this.carrierSerialV188 = 0;
      const result = super.start(options);
      const saved = options.resumeState?.casteBehaviorsV188;
      if (saved && typeof saved === 'object' && saved.schema === 188 && saved.carrierReleases && typeof saved.carrierReleases === 'object') {
        for (const [id, count] of Object.entries(saved.carrierReleases).slice(0, 64)) if (Number.isInteger(count) && count >= 0 && count <= CASTE_BEHAVIORS_V188.carrier.brood) this.carrierReleasesV188[id] = count;
      }
      this.attachCeilingDronesV188();
      return result;
    }
    captureResumeState() {
      const state = super.captureResumeState();
      return state && typeof state === 'object' ? { ...state, casteBehaviorsV188: { schema: 188, carrierReleases: { ...(this.carrierReleasesV188 || {}) } } } : state;
    }
    ceilingAnchorV188(enemy) {
      const rules = CASTE_BEHAVIORS_V188.ceiling, foot = finite(enemy.y) + finite(enemy.h), x = centerX(enemy);
      return (Array.isArray(this.platforms) ? this.platforms : []).filter(p => !p.lift && x >= p.x + 8 && x <= p.x + p.w - 8)
        .map(p => ({ p, height: foot - (finite(p.y) + finite(p.h, 0)) }))
        .filter(({ height }) => height >= rules.minHeight + finite(enemy.h) && height <= rules.maxHeight + finite(enemy.h))
        .sort((a, b) => a.height - b.height)[0]?.p || null;
    }
    attachCeilingDronesV188() {
      // Hive-control missions direct the castes themselves; dedicated authored
      // chapters keep their staging, except the ones the bible's register admits.
      const campaignId = String(this.campaign?.id || this.missionPlan?.campaign?.id || '');
      if (this.isHiveMissionV131?.() || campaignId.startsWith('special-') && !CEILING_STORY_CHAPTERS_V188.includes(campaignId)) return;
      let index = 0;
      for (const enemy of Array.isArray(this.enemies) ? this.enemies : []) {
        if (casteBehaviorIdV188(enemy) !== 'drone' || !enemy.alive || enemy.dormant) continue;
        if (index++ % CASTE_BEHAVIORS_V188.ceiling.everyNth !== 0) continue;
        const anchor = this.ceilingAnchorV188(enemy); if (!anchor) continue;
        const floorY = feetY(enemy);
        enemy.y = finite(anchor.y) + finite(anchor.h, 0);
        enemy.casteV188 = { mode: 'ceiling', clock: 0, cooldown: 0, triggered: false, hangX: enemy.x, hangY: enemy.y, floorY }; enemy.vx = 0; enemy.vy = 0; enemy.grounded = false;
        (this.casteStatsV188 ||= { drone: 0, runner: 0, ambusher: 0, ceiling: 0 }).ceiling = (this.casteStatsV188.ceiling || 0) + 1;
      }
    }
    /** A depth hold has its own ceiling-free staging (lanes, sleepers): a drone hanging over one goes back to its floor. */
    ceilingOverDepthHoldV188(enemy) {
      const section = this.missionDepthSectionV188, x = centerX(enemy);
      return Boolean(section && x >= section.x0 && x <= section.x1 && Number.isFinite(enemy.casteV188?.floorY) && Math.abs(enemy.casteV188.floorY - section.floorY) < 8);
    }
    // —— Warrior pack ——
    warriorPackV188(enemy) {
      const rules = CASTE_BEHAVIORS_V188.warrior;
      return (Array.isArray(this.enemies) ? this.enemies : []).filter(other => other !== enemy && other.alive && !other.dormant
        && casteBehaviorIdV188(other) === 'warrior' && Math.abs(centerX(other) - centerX(enemy)) <= rules.packRadius
        && Math.abs(feetY(other) - feetY(enemy)) <= rules.floorTolerance);
    }
    callWarriorPackV188(enemy, reason) {
      const rules = CASTE_BEHAVIORS_V188.warrior; let called = 0;
      for (const mate of this.warriorPackV188(enemy)) {
        const state = mate.casteV188 ||= { mode: 'idle', clock: 0, cooldown: 0, triggered: false };
        if (state.cooldown > 0 || state.mode === 'surge' || !enemyAwareV188(mate)) continue;
        state.mode = 'surge'; state.clock = rules.surgeSeconds; state.cooldown = rules.cooldown; called++;
      }
      if (called) {
        const stats = this.casteStatsV188 ||= { drone: 0, runner: 0, ambusher: 0 };
        stats.warrior = (stats.warrior || 0) + called;
        this.onEvent?.({ type: 'caste-pack-surge-v188', callerId: enemy.id, reason, called });
      }
      return called;
    }
    // —— Carrier brood ——
    carrierRemainingV188(enemy) { return Math.max(0, CASTE_BEHAVIORS_V188.carrier.brood - finite(this.carrierReleasesV188?.[enemy?.id])); }
    carrierBroodLiveV188() { return (Array.isArray(this.enemies) ? this.enemies : []).filter(other => other.alive && other.carrierBroodV188).length; }
    /** The facehugger profile a carrier releases. The mission's selected catalogue first; otherwise the content
     * catalogue's own entry: the brood is the carrier's cargo, not a new encounter of the mission (the encounter
     * selection keeps a facehugger with only 28 of the 368 campaigns that select a carrier, measured on content.js).
     * Forge playtests, editor projects and hive-control missions keep their authored encounters: no extra actor. */
    carrierBroodSourceV188() {
      const id = CASTE_BEHAVIORS_V188.carrier.broodProfileId;
      for (const catalog of [this.v52EnemyCatalog, this.objectiveEnemyCatalog]) {
        const found = Array.isArray(catalog) ? catalog.find(entry => entry?.id === id) : null;
        if (found) return found;
      }
      if (this.forgeSessionV141 || this.editorProjectKind || this.isHiveMissionV131?.()) return null;
      return ENEMIES.find(entry => entry.id === id) || null; // no profile at all: the carrier keeps its brood
    }
    releaseCarrierBroodV188(carrier, reason = 'release') {
      const source = this.carrierBroodSourceV188(), rules = CASTE_BEHAVIORS_V188.carrier;
      if (!source || typeof this.createEnemy !== 'function' || !(this.carrierRemainingV188(carrier) > 0)) return null;
      const serial = (this.carrierSerialV188 = finite(this.carrierSerialV188) + 1), floorY = feetY(carrier);
      const brood = this.createEnemy(source, rules.serialBase + serial, centerX(carrier), floorY, { boss: false, keyCarrier: false });
      if (!brood) return null;
      brood.x = centerX(carrier) - finite(brood.w) / 2; brood.spawnX = brood.x;
      const bounds = this.supportBoundsV188(brood);
      if (bounds) brood.x = Math.max(bounds.min, Math.min(bounds.max, brood.x));
      Object.assign(brood, { id: `carrier-brood-v188:${carrier.id}:${serial}`, alert: true, dormant: false, carrierBroodV188: carrier.id,
        facing: carrier.facing || -1, depthZ: finite(carrier.depthZ), reward: 0 });
      this.initializeEnemyMissionNavigation?.(brood);
      this.enemies.push(brood);
      (this.carrierReleasesV188 ||= {})[carrier.id] = finite(this.carrierReleasesV188[carrier.id]) + 1;
      const stats = this.casteStatsV188 ||= { drone: 0, runner: 0, ambusher: 0 };
      stats.carrier = (stats.carrier || 0) + 1;
      this.onEvent?.({ type: 'carrier-release-v188', carrierId: carrier.id, broodId: brood.id, reason, remaining: this.carrierRemainingV188(carrier) });
      return brood;
    }
    defeatEnemy(enemy, owner) {
      const carrier = enemy?.alive && casteBehaviorIdV188(enemy) === 'carrier', result = super.defeatEnemy(enemy, owner);
      if (carrier && !enemy.alive && !this.insertionGraceActiveV188?.()) {
        const rules = CASTE_BEHAVIORS_V188.carrier;
        const drop = Math.max(0, Math.min(rules.deathDrop, this.carrierRemainingV188(enemy), rules.maxLive - this.carrierBroodLiveV188()));
        for (let index = 0; index < drop; index++) this.releaseCarrierBroodV188(enemy, 'death');
        // What it still carried dies with it.
        this.carrierReleasesV188[enemy.id] = rules.brood;
      }
      return result;
    }
    updateEnemy(enemy, delta) {
      // Another system moved the enemy (scripted placement, resume): it leaves the ceiling.
      if (enemy?.casteV188?.mode === 'ceiling' && (enemy.x !== enemy.casteV188.hangX || enemy.y !== enemy.casteV188.hangY)) enemy.casteV188.mode = 'idle';
      if (enemy?.casteV188?.mode === 'ceiling' && this.ceilingOverDepthHoldV188(enemy)) {
        enemy.y = enemy.casteV188.floorY - finite(enemy.h); enemy.casteV188.mode = 'idle'; enemy.grounded = true;
        if (this.casteStatsV188) this.casteStatsV188.ceiling = Math.max(0, finite(this.casteStatsV188.ceiling) - 1);
      }
      if (enemy?.casteV188?.mode === 'ceiling') {
        const player = this.player, rules = CASTE_BEHAVIORS_V188.ceiling;
        const below = player && finite(player.y) > finite(enemy.y) && Math.abs(centerX(player) - centerX(enemy)) <= rules.dropReach;
        if (enemy.alive && !below && !(enemy.hurtClock > 0)) { enemy.vx = 0; enemy.vy = 0; return undefined; }
        enemy.casteV188.mode = 'idle'; enemy.alert = true; enemy.revealed = Math.max(finite(enemy.revealed), 1);
        this.onEvent?.({ type: 'ceiling-drop-v188', enemyId: enemy.id });
        this.pushCaption?.('danger', 'Au plafond !');
      }
      const caste = casteBehaviorIdV188(enemy), beforeX = enemy?.x;
      const result = super.updateEnemy(enemy, delta);
      if (!caste || !enemy.alive || enemy.dormant || !Number.isFinite(delta) || delta <= 0 || !this.player) return result;
      // Warrior: striking or being hit calls the pack (rising edge), whatever this warrior is doing.
      if (caste === 'warrior') {
        // The hit clock is set between two updates (weapon runtime): the edge is read against the previous update.
        const attacks = Boolean(enemy.attacking || enemy.pendingMelee), hurt = finite(enemy.hurtClock) > 0, seen = enemy.castePackSeenV188 || {};
        if (attacks && !seen.attacks) this.callWarriorPackV188(enemy, 'strike');
        else if (hurt && !seen.hurt) this.callWarriorPackV188(enemy, 'hit');
        enemy.castePackSeenV188 = { attacks, hurt };
      }
      // A specialised attack in progress (V64 melee, V65 facehugger, V66 batch) is never moved by this layer.
      if (enemy.attacking || enemy.pendingMelee || enemy.batchAttackV66 || enemy.facehuggerAttackV65
        || enemy.staggerClock > 0 || enemy.grounded === false) return result;
      const state = enemy.casteV188 ||= { mode: 'idle', clock: 0, cooldown: 0, triggered: false };
      state.clock = Math.max(0, state.clock - delta); state.cooldown = Math.max(0, state.cooldown - delta);
      const rules = CASTE_BEHAVIORS_V188[caste], player = this.player, away = Math.sign(centerX(enemy) - centerX(player)) || 1;
      const distance = Math.abs(centerX(enemy) - centerX(player)), stats = this.casteStatsV188 ||= { drone: 0, runner: 0, ambusher: 0 };
      if (caste === 'drone') {
        // "Fuit la lumière": the marine's lamp (field light on) makes it back off from further away.
        const reach = rules.watchedDistance * (this.stealthRuntime?.lightBoost > 0 ? rules.lampFactor : 1);
        if (state.mode !== 'retreat' && state.cooldown === 0 && enemyAwareV188(enemy) && playerWatchesV188(player, enemy, reach)) {
          state.mode = 'retreat'; state.clock = rules.retreatSeconds; state.cooldown = rules.cooldown; stats.drone++;
        }
        if (state.mode === 'retreat') {
          enemy.x = beforeX; this.stepOnSupportV188(enemy, away * rules.retreatSpeed * delta);
          if (state.clock === 0) state.mode = 'idle';
        }
      } else if (caste === 'runner') {
        const watched = enemyAwareV188(enemy) && distance >= rules.minDistance && distance <= rules.maxDistance && playerWatchesV188(player, enemy, rules.maxDistance);
        if (state.mode === 'idle' && watched) { state.mode = 'hold'; state.clock = rules.holdSeconds; stats.runner++; }
        if (state.mode === 'hold') {
          enemy.x = beforeX;
          if (!playerWatchesV188(player, enemy, rules.maxDistance) || state.clock === 0) { state.mode = 'dash'; state.clock = rules.dashSeconds; }
        } else if (state.mode === 'dash') {
          this.stepOnSupportV188(enemy, (enemy.x - beforeX) * (rules.dashFactor - 1));
          if (state.clock === 0) { state.mode = 'idle'; state.cooldown = 2; }
        }
      } else if (caste === 'ambusher') {
        if (!state.triggered && (distance <= rules.triggerDistance || enemy.hurtClock > 0)) {
          state.triggered = true; state.mode = 'lunge'; state.clock = rules.lungeSeconds; stats.ambusher++;
        }
        if (!state.triggered) enemy.x = beforeX;
        else if (state.mode === 'lunge') {
          this.stepOnSupportV188(enemy, (enemy.x - beforeX) * (rules.lungeFactor - 1));
          if (state.clock === 0) state.mode = 'idle';
        }
      } else if (caste === 'warrior') {
        if (state.mode === 'surge') {
          // The surge only lengthens the step the base AI (and the insertion grace under it) accepted.
          this.stepOnSupportV188(enemy, (enemy.x - beforeX) * (rules.surgeFactor - 1));
          if (state.clock === 0) state.mode = 'idle';
        }
      } else if (caste === 'spitter') {
        const ranges = spitterRangesV188(enemy), level = Math.abs(feetY(enemy) - feetY(player)) <= rules.verticalBand;
        if (!enemyAwareV188(enemy) || !level) { state.mode = 'idle'; return result; }
        if (state.mode !== 'backoff' && state.cooldown === 0 && distance < ranges.minimum) {
          state.mode = 'backoff'; state.clock = rules.backoffSeconds; state.cooldown = rules.cooldown + rules.backoffSeconds;
          stats.spitter = (stats.spitter || 0) + 1;
          this.onEvent?.({ type: 'caste-spitter-backoff-v188', enemyId: enemy.id });
        }
        if (state.mode === 'backoff') {
          enemy.x = beforeX;
          const moved = this.stepOnSupportV188(enemy, away * rules.backoffSpeed * delta);
          enemy.facing = -away; // it keeps facing the marine while it gives ground
          if (state.clock === 0 || distance >= ranges.preferred || moved === 0) state.mode = 'idle';
        } else if (distance <= ranges.preferred && distance >= ranges.minimum && Math.abs(centerX(enemy) - centerX(player)) < Math.abs(beforeX + finite(enemy.w) / 2 - centerX(player))) {
          // Maintain the line of fire: inside its band it does not close in any further.
          enemy.x = beforeX; state.holding = true;
        } else state.holding = false;
      } else if (caste === 'carrier') {
        if (!Number.isFinite(state.releaseClock)) state.releaseClock = rules.firstRelease;
        const aware = enemyAwareV188(enemy);
        if (aware) state.releaseClock = Math.max(0, state.releaseClock - delta);
        const verdict = carrierReleaseVerdictV188({ remaining: this.carrierRemainingV188(enemy), distance, clock: state.releaseClock,
          live: this.carrierBroodLiveV188(), grace: Boolean(this.insertionGraceActiveV188?.()), aware });
        if (verdict === 'release') {
          const first = !finite(this.carrierReleasesV188?.[enemy.id]);
          if (this.releaseCarrierBroodV188(enemy, 'release')) {
            state.releaseClock = rules.interval;
            if (first) this.pushCaption?.('danger', 'Porteur : il lâche ses parasites !');
          } else state.releaseClock = rules.interval;
        }
      }
      return result;
    }
    getSnapshot() {
      const snapshot = super.getSnapshot();
      return { ...snapshot, casteBehaviorsV188: { stats: { ...(this.casteStatsV188 || {}) }, carrierReleases: { ...(this.carrierReleasesV188 || {}) } } };
    }
  };
}
