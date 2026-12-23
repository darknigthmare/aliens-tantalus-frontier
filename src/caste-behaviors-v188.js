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
//
// Lot D (owner decision of 2026-11-28, in this order). Admissibility first: the registry profile AND the catalogue
// identity (`biologicalBase`, legacy id), never a specialised runtime (SPECIALIZED of enemy-behavior-registry-v119.js:
// Burster, the exact Prowler, Korari…), never a boss or a horde actor, xenomorph family only.
// | caste      | documented by the source                                   | adapted by the project                          | to define               |
// | boiler     | Aliens: Colonial Marines (2013): a swollen caste that       | base AI: detonates on contact (one target). This| acid pool left on the   |
// |            | bursts into acid near marines                               | layer: the burst also hits every other marine   | floor; final burst art  |
// |            |                                                             | within 130 px (×0.6), and dying from any other  |                         |
// |            |                                                             | cause bursts (×0.75); it walks toward the       |                         |
// |            |                                                             | marine with the most mates within 160 px        |                         |
// | praetorian | Aliens versus Predator 2 (2001), Aliens vs. Predator (2010):| stays within 420 px of a live Queen within      | breaking welded doors   |
// |            | a large crested royal guard of the Queen                    | 900 px unless a marine comes within 320 px of   | of the survival         |
// |            |                                                             | her; telegraphed charge (0.6 s, then 330 px/s   | operation (V70)         |
// |            |                                                             | for 0.9 s) stopped by walls and doors; strikes  |                         |
// |            |                                                             | placed sentries, traps and barriers (×3), claws |                         |
// |            |                                                             | a siege breach or a weld as three creatures     |                         |
// | crawler    | no caste named Crawler; the behaviour: Alien (1979) air     | « Rampant », its own catalogue entry since the  | a documented caste for  |
// |            | ducts, Aliens (1986) ceiling of the operations room, the    | owner decision LD-1 of 2026-11-29               | the name; final art     |
// |            | Lurker of Aliens: Colonial Marines (2013) on walls/ceilings | (`enemy-572-crawler`, crawler-caste-v188.js):   | (slot                   |
// |            |                                                             | every one clings under a real platform (story   | enemy.crawler.body.v188)|
// |            |                                                             | chapters: Act I only), drops on a marine passing|                         |
// |            |                                                             | below and strikes on landing; takes a vent      |                         |
// |            |                                                             | within 260 px when its target is 420 px away or |                         |
// |            |                                                             | on another deck. The Lurker lines keep the      |                         |
// |            |                                                             | « embusqué » rule (they had this one on 11-28)  |                         |
// | stalker    | none: Reef Stalker and Caravan Stalker are project concept  | « Chasseur » = the Stalker lines: never walks   | a documented stalker    |
// |            | lines (bible §54, concepts ACM and Crucible)                | into the marine's facing (holds, backs off      | caste of the franchise  |
// |            |                                                             | under 200 px), flanks through a vent after      |                         |
// |            |                                                             | 1.5 s watched, rushes when his back is turned   |                         |
// |            |                                                             | and strikes from behind (×1.3); watched 6 s     |                         |
// |            |                                                             | with no way round, it presses in all the same   |                         |

import { isEnemyBatchCombatV66 } from './enemy-batch-combat-v66.js';
import { ENEMIES } from './content.js';
import { COLONY_SIEGE_RULES_V188 } from './colony-siege-v188.js';
import { INTERLUDE_HUNT_RULES_V188 } from './hub-interlude-hunt-v188.js';
import { drawCrawlerBodyV188 } from './crawler-paint-v188.js';
import { CRAWLER_ID_V188, CRAWLER_CASTE_V188, applyCrawlerBodyV188, crawlerCampaignAdmittedV188, crawlerAmbientChapterV188, crawlerAmbientTotalV188,
  crawlerAmbientExtraVentV188, drawCrawlerAmbientVentV188, CRAWLER_AMBIENT_LEAVE_V188, CRAWLER_AMBIENT_EXTRA_VENTS_V188 } from './crawler-caste-v188.js';
import { resolveMissionRegisterV188 } from './mission-register-v188.js';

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
    broodProfileId: 'enemy-002-facehugger', serialBase: 700 }),
  // Lot D [PROPOSÉ]
  boiler: Object.freeze({ burstRadius: 130, contactShare: .6, deathShare: .75, groupRadius: 160, seekRange: 900, verticalBand: 120 }),
  praetorian: Object.freeze({ guardRadius: 900, leash: 420, interceptRadius: 320, chargeMin: 170, chargeMax: 440, verticalBand: 60,
    telegraph: .6, chargeSeconds: .9, chargeSpeed: 330, chargeDamage: 1.25, cooldown: 7, breakDamage: 3, breakInterval: .9, breakReach: 24, claws: 3 }),
  crawler: Object.freeze({ dropReach: 110, landingReach: 90, ventMinDistance: 420, ventFloorGap: 120, ventReach: 260, ventCooldown: 8,
    triggerDistance: 200, lungeFactor: 1.6, lungeSeconds: .5 }),
  stalker: Object.freeze({ watchDistance: 480, keepAway: 200, backoffSpeed: 80, flankAfter: 1.5, ventReach: 260, flankOffset: 220, ventCooldown: 10,
    dashFactor: 1.5, backStrike: 1.3, verticalBand: 120, patience: 6 })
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
/** Lot D identities: the registry profile and the catalogue line together; never a specialised runtime, xenomorphs only. */
const lineOfV188 = enemy => {
  const profile = enemy?.behaviorProfileV119;
  if (!profile || profile.specializedRuntime || !['xenomorph', 'to-define'].includes(profile.family ?? 'xenomorph')) return null;
  return `${profile.biologicalBase || ''} ${profile.profileId || ''} ${enemy.profileId || enemy.id || ''}`.toLowerCase();
};
export function isBoilerCasteV188(enemy) { const line = lineOfV188(enemy); return Boolean(line && enemy.behaviorProfileV119.id === 'explosive' && /\bboiler\b/.test(line)); }
export function isPraetorianCasteV188(enemy) { const line = lineOfV188(enemy); return Boolean(line && enemy.behaviorProfileV119.id === 'guardian' && /\bpraetorian\b/.test(line)); }
/** « Rampant » (Crawler): its own catalogue caste (LD-1 of 2026-11-29); the Lurker lines are ambushers again. */
export function isCrawlerCasteV188(enemy) {
  const line = lineOfV188(enemy), profile = enemy?.behaviorProfileV119;
  return Boolean(line && profile.id === 'ambusher' && (profile.biologicalBase === 'Crawler' || profile.profileId === CRAWLER_ID_V188));
}
/** « Stalker / Chasseur »: the Stalker lines (Reef Stalker, Caravan Stalker and their variants); Korari is fauna and specialised. */
export function isStalkerCasteV188(enemy) { const line = lineOfV188(enemy); return Boolean(line && ['ambusher', 'drone'].includes(enemy.behaviorProfileV119.id) && /\bstalker\b/.test(line)); }

export function casteBehaviorIdV188(enemy) {
  // A horde crawler keeps its caste on the floor (lunge, vents); every other horde actor keeps the V132 base AI.
  if (!enemy || enemy.isBoss || enemy.hordeV132 && !isCrawlerCasteV188(enemy)) return null;
  const profile = enemy.behaviorProfileV119, id = profile?.id;
  if (isStalkerCasteV188(enemy)) return 'stalker';
  if (isCrawlerCasteV188(enemy)) return 'crawler';
  if (['drone', 'runner', 'ambusher'].includes(id)) return id;
  if (isBoilerCasteV188(enemy)) return 'boiler';
  if (isPraetorianCasteV188(enemy)) return 'praetorian';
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
      // « Rampant »: Canvas placeholder of slot enemy.crawler.body.v188 (no image exists), flipped under a ceiling.
      if (enemy?.crawlerV188 && ctx?.save) {
        if (enemy.dormant || !enemy.alive && !(enemy.deathClock > 0)) return undefined;
        const reducedMotion = Boolean(this.accessibilityRuntime?.reducedMotion || this.reducedMotion);
        if (enemy.casteV188?.mode !== 'ceiling') return drawCrawlerBodyV188(ctx, enemy, { reducedMotion });
        const cy = finite(enemy.y) + finite(enemy.h) / 2;
        ctx.save(); ctx.translate(0, cy * 2); ctx.scale(1, -1);
        try { return drawCrawlerBodyV188(ctx, enemy, { reducedMotion }); } finally { ctx.restore(); }
      }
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
      // Contiguous slabs of the same floor line are one support (a floor is often built of short slabs; lot D).
      const spans = (Array.isArray(this.platforms) ? this.platforms : []).filter(p => !p.lift && !p.destroyed && Math.abs(finite(p.y) - foot) < 4 && finite(p.w) > 0)
        .map(p => ({ left: finite(p.x), right: finite(p.x) + finite(p.w) })).sort((a, b) => a.left - b.left), merged = [];
      for (const span of spans) { const last = merged.at(-1); if (last && span.left <= last.right + .5) last.right = Math.max(last.right, span.right); else merged.push({ ...span }); }
      const surface = merged.find(span => x >= span.left && x <= span.right);
      return surface ? { min: surface.left, max: surface.right - finite(enemy.w) } : null;
    }
    stepOnSupportV188(enemy, dx) {
      const bounds = this.supportBoundsV188(enemy); if (!bounds || !dx) return 0;
      const next = Math.max(bounds.min, Math.min(bounds.max, enemy.x + dx)), moved = next - enemy.x;
      enemy.x = next; return moved;
    }
    /** « Rampant »: the caste declares its own body (60 × 59, half the warrior's height). */
    createEnemy(source, ...rest) {
      const enemy = super.createEnemy(source, ...rest);
      return enemy && source?.id === CRAWLER_ID_V188 ? applyCrawlerBodyV188(enemy) : enemy;
    }
    applyMissionLevelV52(plan) {
      const result = super.applyMissionLevelV52(plan);
      this.admitCrawlersV188(plan);
      return result;
    }
    /** LD-1 admission [PROPOSÉ] (crawler-caste-v188.js): one crawler ADDED to each written spawn of a vent, cave or
     * hive group in a generic mission with xenomorphs; never in a story chapter, a Forge or editor level, the
     * BioForge or a hive-control mission. Added before a resume is applied, so a saved crawler gets its state back;
     * an older save simply has the crawler in its fresh state. */
    admitCrawlersV188(plan) {
      const report = this.crawlerAdmissionV188 = { admitted: 0, reason: null, spawns: [] };
      const rules = CRAWLER_CASTE_V188.admission;
      if (!crawlerCampaignAdmittedV188(this.campaign || this.missionPlan?.campaign)) { report.reason = 'not-a-generic-mission'; return report; }
      if (this.editorMode || this.forgeSessionV141 || this.forgePlaytestV136 || this.bioforgeLevelV80 || this.isHiveMissionV131?.()) { report.reason = 'excluded-controller'; return report; }
      const enemies = Array.isArray(this.enemies) ? this.enemies : [];
      if (!enemies.some(enemy => enemy.biology === 'xenomorph' && !enemy.isBoss)) { report.reason = 'no-xenomorph-encounter'; return report; }
      const source = ENEMIES.find(entry => entry.id === CRAWLER_ID_V188);
      if (!source || typeof this.createEnemy !== 'function') { report.reason = 'no-profile'; return report; }
      const nodes = Array.isArray(plan?.graph?.nodes) ? plan.graph.nodes : [];
      const site = this.landingSiteV188 || plan?.anchors?.spawn, safe = Number(this.insertionSafeZoneV188?.radius) || 0;
      let serial = 0;
      for (const spawn of this.missionLevelSpawns?.values?.() || []) {
        if (!rules.rosterTags.includes(spawn.rosterTag)) continue;
        // A node of the zone under a real ceiling first (the deepest one), never the insertion node nor inside the
        // insertion safe zone; without a ceiling, the deepest node (it waits on the floor).
        const zone = nodes.filter(node => node.zoneId === spawn.zoneId && node.anchor !== 'spawn'
          && !(safe && site && Math.hypot(node.x - site.x, node.y - site.y) < safe + 80)).sort((a, b) => b.x - a.x || a.y - b.y);
        const { w, h } = CRAWLER_CASTE_V188.scale.hitbox;
        const node = zone.find(candidate => this.ceilingAnchorV188({ x: candidate.x - w / 2, y: candidate.y - h, w, h })) || zone[0];
        if (!node) continue;
        for (let n = 0; n < rules.perSpawn; n++) {
          const index = 960 + serial++;
          const enemy = this.createEnemy(source, index, node.x, node.y, { boss: false, keyCarrier: false });
          if (!enemy) continue;
          Object.assign(enemy, { id: `${CRAWLER_ID_V188}:${index}`, x: Math.max(0, node.x - enemy.w / 2 - 40 * n), groundY: node.y,
            levelSpawnId: spawn.id, levelZoneId: node.zoneId || spawn.zoneId, dormant: !spawn.active, alive: Boolean(spawn.active), deathClock: 0, keyCarrier: false });
          enemy.y = node.y - enemy.h; enemy.spawnX = enemy.x;
          this.initializeEnemyMissionNavigation?.(enemy);
          enemies.push(enemy); report.admitted++; report.spawns.push(spawn.id);
        }
      }
      if (!report.admitted) report.reason = 'no-admitted-spawn';
      return report;
    }
    start(options = {}) {
      this.carrierReleasesV188 = {}; this.carrierSerialV188 = 0;
      this.crawlerAmbientV188 = null;
      const result = super.start(options);
      const saved = options.resumeState?.casteBehaviorsV188;
      if (saved && typeof saved === 'object' && saved.schema === 188 && saved.carrierReleases && typeof saved.carrierReleases === 'object') {
        for (const [id, count] of Object.entries(saved.carrierReleases).slice(0, 64)) if (Number.isInteger(count) && count >= 0 && count <= CASTE_BEHAVIORS_V188.carrier.brood) this.carrierReleasesV188[id] = count;
      }
      this.attachCeilingDronesV188();
      this.prepareCrawlerAmbientV188(options, saved);
      return result;
    }
    captureResumeState() {
      const state = super.captureResumeState(), ambient = this.crawlerAmbientV188;
      return state && typeof state === 'object' ? { ...state, casteBehaviorsV188: { schema: 188, carrierReleases: { ...(this.carrierReleasesV188 || {}) },
        ...(ambient ? { crawlerAmbient: { spawned: ambient.spawned } } : {}) } } : state;
    }
    /** LD-7 (2026-11-29): the ambient Rampant of the colony and station chapters (crawler-caste-v188.js `ambient`). */
    prepareCrawlerAmbientV188(options = {}, saved = null) {
      const rules = CRAWLER_CASTE_V188.ambient;
      if (!crawlerAmbientChapterV188(options.campaign) || options.editorProject || options.forgePlaytest || options.forgeSessionV141 || this.editorMode) return null;
      const vents = (Array.isArray(this.vents) ? this.vents : []).filter(vent => Number.isFinite(vent?.x) && Number.isFinite(vent?.y));
      // C1 (2026-12-05): its extra vent is placed once the depth section exists (crawlerAmbientVentsV188).
      if (!vents.length && !CRAWLER_AMBIENT_EXTRA_VENTS_V188[options.campaign?.id]) return null;
      const previous = Number(saved?.crawlerAmbient?.spawned);
      // LD-7b (2026-12-05): the total follows the mission register (Horror 1, Tension 2, Action 3).
      const register = resolveMissionRegisterV188(options.campaign), total = crawlerAmbientTotalV188(register);
      const spawned = this.lastResumeResult?.applied && Number.isInteger(previous) && previous >= 0 ? Math.min(total, previous) : 0;
      this.crawlerAmbientV188 = { schema: 188, campaignId: options.campaign?.id || null, register, total, spawned, nextAt: rules.firstAfter + spawned * rules.every, held: 0, ids: [], extraVent: undefined };
      return this.crawlerAmbientV188;
    }
    /** A vent mouth of the level where an ambient Rampant may climb out now: floor under it, the safe zone kept from every
     * marine, outside any depth-hold section. Farthest candidate within 1800 px first (heard, then seen). */
    crawlerAmbientVentV188() {
      const rules = CRAWLER_CASTE_V188.ambient, marines = [this.player, this.coopEnabled ? this.coop : null].filter(actor => actor && actor.alive !== false);
      if (!marines.length) return null;
      const section = this.missionDepthSectionV188;
      const candidates = [...(this.vents || []), ...this.crawlerAmbientVentsV188()].map(vent => ({ vent, x: finite(vent.x) + finite(vent.w) / 2, floorY: finite(vent.y) + finite(vent.h) }))
        .filter(entry => (this.platforms || []).some(p => !p.lift && entry.x >= p.x && entry.x <= p.x + p.w && Math.abs(finite(p.y) - entry.floorY) < 6))
        .filter(entry => !section || entry.x < section.x0 - 60 || entry.x > section.x1 + 60
          // A colony street runs under the whole level: only its own ground is a depth section, not the ducts of the floors above.
          || /-street$/.test(section.id || '') && Math.abs(entry.floorY - section.floorY) > 80)
        .map(entry => ({ ...entry, distance: Math.min(...marines.map(actor => Math.hypot(centerX(actor) - entry.x, finite(actor.y) + finite(actor.h) - entry.floorY))) }))
        .filter(entry => entry.distance >= rules.safeZone)
        .sort((a, b) => (a.distance <= 1800) === (b.distance <= 1800) ? a.distance - b.distance : a.distance <= 1800 ? -1 : 1);
      return candidates[0] || null;
    }
    /** The extra ambient vent of the chapter (C1), placed from the depth section once it exists; [] elsewhere. */
    crawlerAmbientVentsV188() {
      const ambient = this.crawlerAmbientV188;
      if (!ambient) return [];
      if (ambient.extraVent === undefined && this.missionDepthSectionV188) ambient.extraVent = crawlerAmbientExtraVentV188(ambient.campaignId, this.missionDepthSectionV188, this.platforms);
      return ambient.extraVent ? [ambient.extraVent] : [];
    }
    /**
     * Leaving (2026-12-05, [PROPOSÉ]): out of contact for 8 s (no marine within the 900 px safe zone), an ambient Rampant on
     * its vent's floor walks back to the vent it came from and climbs in (removed, no kill, `crawler-ambient-leave-v188`).
     * A marine coming back within the safe zone cancels it. Returns true while it handles the creature's step.
     */
    stepCrawlerAmbientLeaveV188(enemy, delta) {
      if (!enemy?.crawlerAmbientV188 || !enemy.alive || !this.crawlerAmbientV188) return false;
      // Only through an ambient-only vent (C1's); the level's own ducts keep the LD-7 behaviour.
      const vent = this.crawlerAmbientVentsV188().find(entry => entry.id === enemy.ambientVentIdV188);
      if (!vent) return false;
      const marines = [this.player, this.coopEnabled ? this.coop : null].filter(actor => actor && actor.alive !== false);
      const near = marines.some(actor => Math.hypot(centerX(actor) - centerX(enemy), feetY(actor) - feetY(enemy)) < CRAWLER_CASTE_V188.ambient.safeZone);
      const step = Math.max(0, finite(delta));
      if (near) { enemy.ambientContactV188 = true; enemy.ambientAwayV188 = 0; enemy.ambientLeavingV188 = false; return false; }
      // Away is counted once it has met the squad and lost it; one that never reaches it turns back after the long delay.
      enemy.ambientAwayV188 = finite(enemy.ambientAwayV188) + step; enemy.ambientOutV188 = finite(enemy.ambientOutV188) + step;
      const ventX = finite(vent.x) + finite(vent.w) / 2, ventFloor = finite(vent.y) + finite(vent.h);
      const due = enemy.ambientContactV188 ? enemy.ambientAwayV188 >= CRAWLER_AMBIENT_LEAVE_V188.afterSeconds : enemy.ambientOutV188 >= CRAWLER_AMBIENT_LEAVE_V188.noContactSeconds;
      if (!due || Math.abs(feetY(enemy) - ventFloor) > 30) return false;
      enemy.ambientLeavingV188 = true; enemy.alert = false; enemy.attacking = false;
      if (typeof this.moveEnemyOnMissionSurface === 'function') this.moveEnemyOnMissionSurface(enemy, ventX - finite(enemy.w) / 2, delta, CRAWLER_AMBIENT_LEAVE_V188.speedScale);
      else enemy.x += Math.sign(ventX - centerX(enemy)) * Math.min(Math.abs(ventX - centerX(enemy)), 90 * delta);
      if (Math.abs(centerX(enemy) - ventX) <= CRAWLER_AMBIENT_LEAVE_V188.arrive) {
        enemy.alive = false; enemy.deathClock = 0; enemy.ambientLeftV188 = true;
        this.enemies = (this.enemies || []).filter(entry => entry !== enemy);
        this.crawlerAmbientV188.lastExit = { id: enemy.id, ventId: vent.id, at: finite(this.mission?.elapsed) };
        this.onEvent?.({ type: 'crawler-ambient-leave-v188', enemyId: enemy.id, ventId: vent.id || null, x: Math.round(ventX) });
      }
      return true;
    }
    drawForgeNpcsV158(ctx) {
      super.drawForgeNpcsV158?.(ctx);
      const vents = this.crawlerAmbientVentsV188?.() || [];
      if (!vents.length || !ctx) return;
      for (const vent of vents) {
        const using = (this.enemies || []).some(enemy => enemy.crawlerAmbientV188 && enemy.alive && enemy.ambientVentIdV188 === vent.id
          && (enemy.ambientLeavingV188 || Math.abs(centerX(enemy) - (vent.x + vent.w / 2)) < 60));
        drawCrawlerAmbientVentV188(ctx, vent, { open: using ? 1 : 0 });
      }
    }
    advanceCrawlerAmbientV188() {
      const ambient = this.crawlerAmbientV188, rules = CRAWLER_CASTE_V188.ambient;
      if (!ambient || this.mission?.state !== 'active' || ambient.spawned >= (Number.isInteger(ambient.total) ? ambient.total : rules.total)) return null;
      const now = finite(this.mission?.elapsed);
      if (now < ambient.nextAt || this.insertionGraceActiveV188?.()) return null;
      const alive = (this.enemies || []).filter(enemy => enemy.crawlerAmbientV188 && enemy.alive).length;
      if (alive >= rules.maxAlive) { ambient.nextAt = now + rules.retry; return null; }
      if (this.authoredSpawnAllowedV188 && !this.authoredSpawnAllowedV188(false)) { ambient.held++; ambient.nextAt = now + rules.retry; return null; }
      const spot = this.crawlerAmbientVentV188(), source = ENEMIES.find(entry => entry.id === CRAWLER_ID_V188);
      if (!spot || !source || typeof this.createEnemy !== 'function') { ambient.nextAt = now + rules.retry; return null; }
      const index = rules.serialBase + ambient.spawned;
      const enemy = this.createEnemy(source, index, spot.x, spot.floorY, { boss: false, keyCarrier: false });
      if (!enemy) { ambient.nextAt = now + rules.retry; return null; }
      Object.assign(enemy, { id: `${CRAWLER_ID_V188}:ambient:${index}`, x: spot.x - enemy.w / 2, y: spot.floorY - enemy.h, groundY: spot.floorY, spawnX: spot.x - enemy.w / 2,
        dormant: false, alive: true, alert: true, deathClock: 0, keyCarrier: false, crawlerAmbientV188: true, levelSpawnId: 'crawler-ambient-v188', ambientVentIdV188: spot.vent.id || null });
      this.initializeEnemyMissionNavigation?.(enemy);
      (this.enemies ||= []).push(enemy);
      ambient.spawned++; ambient.ids.push(enemy.id); ambient.nextAt = now + rules.every;
      this.onEvent?.({ type: 'crawler-ambient-spawn-v188', enemyId: enemy.id, ventId: spot.vent.id || null, x: Math.round(spot.x), distance: Math.round(spot.distance) });
      return enemy;
    }
    update(delta) {
      const result = super.update(delta);
      if (this.crawlerAmbientV188 && this.running !== false && !this.paused) this.advanceCrawlerAmbientV188();
      return result;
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
        const caste = casteBehaviorIdV188(enemy);
        // A crawler of a written spawn waits for its event under the ceiling (dormant); a drone only while awake.
        if (!['drone', 'crawler'].includes(caste) || !enemy.alive && !(caste === 'crawler' && enemy.dormant) || enemy.dormant && caste !== 'crawler') continue;
        // One drone in three; every crawler (« Rampant », lot D) looks for a ceiling.
        if (caste === 'drone' && index++ % CASTE_BEHAVIORS_V188.ceiling.everyNth !== 0) continue;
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
      const boiler = enemy?.alive && casteBehaviorIdV188(enemy) === 'boiler' && this.boilerDetonatingV188 !== enemy;
      const carrier = enemy?.alive && casteBehaviorIdV188(enemy) === 'carrier', result = super.defeatEnemy(enemy, owner);
      if (boiler && !enemy.alive) this.boilerBurstV188(enemy, CASTE_BEHAVIORS_V188.boiler.deathShare, null, 'death');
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
      if (enemy?.crawlerAmbientV188 && this.stepCrawlerAmbientLeaveV188(enemy, delta)) return undefined;
      // Another system moved the enemy (scripted placement, resume): it leaves the ceiling.
      if (enemy?.casteV188?.mode === 'ceiling' && (enemy.x !== enemy.casteV188.hangX || enemy.y !== enemy.casteV188.hangY)) enemy.casteV188.mode = 'idle';
      if (enemy?.casteV188?.mode === 'ceiling' && this.ceilingOverDepthHoldV188(enemy)) {
        enemy.y = enemy.casteV188.floorY - finite(enemy.h); enemy.casteV188.mode = 'idle'; enemy.grounded = true;
        if (this.casteStatsV188) this.casteStatsV188.ceiling = Math.max(0, finite(this.casteStatsV188.ceiling) - 1);
      }
      if (enemy?.casteV188?.mode === 'ceiling') {
        const player = this.player, crawler = casteBehaviorIdV188(enemy) === 'crawler';
        const reach = crawler ? CASTE_BEHAVIORS_V188.crawler.dropReach : CASTE_BEHAVIORS_V188.ceiling.dropReach;
        const below = player && finite(player.y) > finite(enemy.y) && Math.abs(centerX(player) - centerX(enemy)) <= reach;
        if (enemy.alive && !below && !(enemy.hurtClock > 0)) { enemy.vx = 0; enemy.vy = 0; return undefined; }
        enemy.casteV188.mode = 'idle'; enemy.casteV188.falling = true; enemy.alert = true; enemy.revealed = Math.max(finite(enemy.revealed), 1);
        // A crawler drops ON the marine: it lines up over him (never further than its reach) and strikes on landing.
        if (crawler && below && enemy.alive && !this.insertionGraceActiveV188?.()) {
          const hang = finite(enemy.casteV188.hangX, enemy.x);
          enemy.x = Math.max(hang - reach, Math.min(hang + reach, centerX(player) - finite(enemy.w) / 2));
          enemy.casteV188.landing = true; enemy.casteV188.triggered = true;
        }
        this.onEvent?.({ type: 'ceiling-drop-v188', enemyId: enemy.id });
        this.pushCaption?.('danger', 'Au plafond !');
      }
      const caste = casteBehaviorIdV188(enemy), beforeX = enemy?.x;
      const striker = this.casteStrikerV188; this.casteStrikerV188 = caste ? enemy : null;
      let result; try { result = super.updateEnemy(enemy, delta); } finally { this.casteStrikerV188 = striker; }
      if (!caste || !enemy.alive || enemy.dormant || enemy.ventTransit || !Number.isFinite(delta) || delta <= 0 || !this.player) return result;
      // After a ceiling drop the body is back on a floor once its feet meet a support (the runtime does not set
      // `grounded` back for an enemy; without this the layer stayed off for a dropped drone). Lot D.
      if (enemy.casteV188?.falling && this.supportBoundsV188(enemy)) { enemy.casteV188.falling = false; enemy.grounded = true; }
      // Crawler landing (lot D): the first grounded update after the drop strikes a marine right under it.
      if (caste === 'crawler' && enemy.casteV188?.landing && !enemy.casteV188.falling) {
        enemy.casteV188.landing = false;
        const player = this.player, rules = CASTE_BEHAVIORS_V188.crawler;
        if (!this.insertionGraceActiveV188?.() && Math.abs(centerX(player) - centerX(enemy)) <= rules.landingReach && Math.abs(feetY(player) - feetY(enemy)) < 40) {
          this.damagePlayer?.(player, Math.max(1, Math.round(finite(enemy.damage, 14))), { source: `${enemy.name || 'Crawler'}:ceiling-drop` });
          const stats = this.casteStatsV188 ||= { drone: 0, runner: 0, ambusher: 0 }; stats.crawlerDrop = (stats.crawlerDrop || 0) + 1;
          this.onEvent?.({ type: 'caste-crawler-landing-v188', enemyId: enemy.id });
        }
      }
      // A charge ends when the base AI takes over with its own attack.
      if (caste === 'praetorian' && enemy.casteV188?.mode === 'charge' && (enemy.attacking || enemy.pendingMelee)) {
        enemy.casteV188.mode = 'idle'; enemy.casteV188.cooldown = CASTE_BEHAVIORS_V188.praetorian.cooldown;
      }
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
      } else if (caste === 'boiler') {
        // Seeks groups: walks toward the marine with the most mates around him, when the base AI heads the other way.
        if (!enemyAwareV188(enemy) || this.insertionGraceActiveV188?.()) return result;
        const group = this.boilerGroupTargetV188(enemy);
        if (!group) { state.mode = 'idle'; return result; }
        const want = Math.sign(centerX(group.actor) - centerX(enemy)), moved = enemy.x - beforeX;
        if (want && Math.sign(moved) !== want && Math.abs(centerX(group.actor) - centerX(enemy)) > 20 && this.supportBoundsV188(enemy)) {
          enemy.x = beforeX; this.stepOnSupportV188(enemy, want * Math.max(40, finite(enemy.speed, 90)) * delta); enemy.facing = want;
        }
        if (state.mode !== 'seek') {
          state.mode = 'seek'; stats.boilerSeek = (stats.boilerSeek || 0) + 1;
          this.onEvent?.({ type: 'caste-boiler-seek-v188', enemyId: enemy.id, targetId: group.actor.crewId || group.actor.id || 'player', group: group.count });
        }
      } else if (caste === 'praetorian') {
        this.updatePraetorianV188(enemy, state, rules, { delta, beforeX, distance, away, stats });
      } else if (caste === 'crawler') {
        state.ventClock = Math.max(0, finite(state.ventClock) - delta);
        const far = distance >= rules.ventMinDistance || Math.abs(feetY(player) - feetY(enemy)) > rules.ventFloorGap;
        if (far && state.ventClock === 0 && enemyAwareV188(enemy) && !this.insertionGraceActiveV188?.() && !this.isHiveMissionV131?.()) {
          state.ventClock = rules.ventCooldown;
          if (this.casteVentV188(enemy, { x: centerX(player), y: feetY(player), depth: 0 }, rules.ventReach)) {
            stats.crawlerVent = (stats.crawlerVent || 0) + 1; this.onEvent?.({ type: 'caste-crawler-vent-v188', enemyId: enemy.id });
            return result;
          }
        }
        // On the floor: still until close, then a lunge (the ambush rule, kept for the « Rampant »).
        if (!state.triggered && (distance <= rules.triggerDistance || enemy.hurtClock > 0)) {
          state.triggered = true; state.mode = 'lunge'; state.clock = rules.lungeSeconds; stats.crawler = (stats.crawler || 0) + 1;
        }
        if (!state.triggered) enemy.x = beforeX;
        else if (state.mode === 'lunge') {
          this.stepOnSupportV188(enemy, (enemy.x - beforeX) * (rules.lungeFactor - 1));
          if (state.clock === 0) state.mode = 'idle';
        }
      } else if (caste === 'stalker') {
        state.ventClock = Math.max(0, finite(state.ventClock) - delta);
        const level = Math.abs(feetY(enemy) - feetY(player)) <= rules.verticalBand;
        if (!enemyAwareV188(enemy) || !level) { state.mode = 'idle'; state.watched = 0; return result; }
        if (playerWatchesV188(player, enemy, rules.watchDistance)) {
          // Never into the marine's facing: it holds, gives ground under 200 px, then flanks through a vent. Watched for
          // 6 s with no way round, it presses in all the same (no endless stand-off in front of a still marine).
          state.watched = finite(state.watched) + delta;
          if (state.watched >= rules.patience) {
            if (state.mode !== 'press') { state.mode = 'press'; stats.stalkerPress = (stats.stalkerPress || 0) + 1; }
            return result;
          }
          enemy.x = beforeX;
          if (distance < rules.keepAway) this.stepOnSupportV188(enemy, away * rules.backoffSpeed * delta);
          enemy.facing = -away;
          if (state.mode !== 'avoid' && state.mode !== 'flank') {
            state.mode = 'avoid'; stats.stalker = (stats.stalker || 0) + 1; this.onEvent?.({ type: 'caste-stalker-avoid-v188', enemyId: enemy.id });
          }
          if (state.watched >= rules.flankAfter && state.ventClock === 0 && !this.insertionGraceActiveV188?.() && !this.isHiveMissionV131?.()) {
            state.ventClock = rules.ventCooldown;
            const behind = centerX(player) - (player.facing < 0 ? -1 : 1) * rules.flankOffset;
            if (this.casteVentV188(enemy, { x: behind, y: feetY(player), depth: 0 }, rules.ventReach)) {
              state.mode = 'flank'; stats.stalkerFlank = (stats.stalkerFlank || 0) + 1;
              this.onEvent?.({ type: 'caste-stalker-flank-v188', enemyId: enemy.id });
            }
          }
        } else {
          state.watched = 0;
          if (distance <= rules.watchDistance) {
            this.stepOnSupportV188(enemy, (enemy.x - beforeX) * (rules.dashFactor - 1));
            if (state.mode !== 'rush') { state.mode = 'rush'; stats.stalkerRush = (stats.stalkerRush || 0) + 1; }
          } else state.mode = 'idle';
        }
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
    // —— Lot D helpers ——
    /** Marines a caste can reach: the player, the co-op marine and the AI squad, alive, standing, outside vehicles and vents. */
    casteMarinesV188() {
      // The squad list itself, not activeSquadActors(): an acid burst or a charge does not depend on what one enemy perceives.
      const coopCrewId = this.coopEnabled ? this.coop?.operatorId : null;
      const squad = (Array.isArray(this.squadActors) ? this.squadActors : []).filter(member => !coopCrewId || member.crewId !== coopCrewId);
      return [this.player, this.coopEnabled ? this.coop : null, ...squad]
        .filter(actor => actor && actor.alive !== false && !actor.downed && !actor.inVehicle && !actor.ventTransit);
    }
    casteHitMarineV188(actor, amount, source) {
      if (actor === this.player || actor === this.coop) return this.damagePlayer?.(actor, amount, { bypassCover: true, source });
      return this.damageSquadMember?.(actor, amount, { source });
    }
    /** Back strike of a stalker: its blow lands on a marine whose back is turned to it. */
    damagePlayer(actor, amount, options = {}) {
      const striker = this.casteStrikerV188;
      if (striker && amount > 0 && actor && casteBehaviorIdV188(striker) === 'stalker'
        && Math.sign(centerX(striker) - centerX(actor)) !== (actor.facing < 0 ? -1 : 1)) {
        const stats = this.casteStatsV188 ||= { drone: 0, runner: 0, ambusher: 0 }; stats.stalkerBackStrike = (stats.stalkerBackStrike || 0) + 1;
        this.onEvent?.({ type: 'caste-stalker-back-strike-v188', enemyId: striker.id });
        return super.damagePlayer(actor, Math.round(amount * CASTE_BEHAVIORS_V188.stalker.backStrike), options);
      }
      return super.damagePlayer(actor, amount, options);
    }
    /** An automatic vent traversal (the V62 network) from an entrance within reach, toward a target point. */
    casteVentV188(enemy, targetPosition, reach) {
      const network = this.missionVentNetworkV62;
      if (!network || typeof this.beginMissionVentTraversalV62 !== 'function') return false;
      const from = { x: centerX(enemy), y: feetY(enemy) };
      const entrance = (Array.isArray(network.entrances) ? network.entrances : []).map(entry => ({ entry,
        d: Math.hypot(from.x - finite(entry.worldPosition?.x), from.y - finite(entry.worldPosition?.y)) }))
        .filter(item => item.d <= reach).sort((a, b) => a.d - b.d)[0]?.entry;
      if (!entrance) return false;
      return Boolean(this.beginMissionVentTraversalV62(enemy, { entranceId: entrance.id, actorKind: 'enemy', targetPosition, maximumDistance: reach, automatic: true }));
    }
    /** Boiler: the marine with the most mates within 160 px, on its deck and in range; null without a group. */
    boilerGroupTargetV188(enemy) {
      const rules = CASTE_BEHAVIORS_V188.boiler;
      const marines = this.casteMarinesV188().filter(actor => Math.abs(feetY(actor) - feetY(enemy)) <= rules.verticalBand
        && Math.abs(centerX(actor) - centerX(enemy)) <= rules.seekRange);
      const ranked = marines.map(actor => ({ actor, count: marines.filter(other => Math.abs(centerX(other) - centerX(actor)) <= rules.groupRadius).length,
        d: Math.abs(centerX(actor) - centerX(enemy)) })).sort((a, b) => b.count - a.count || a.d - b.d);
      return ranked[0]?.count >= 2 ? ranked[0] : null;
    }
    boilerBurstV188(enemy, share, exclude = null, reason = 'death') {
      if (this.insertionGraceActiveV188?.()) return 0;
      const rules = CASTE_BEHAVIORS_V188.boiler, blast = Math.max(20, Math.round(finite(enemy.damage, 16) * 1.35));
      const amount = Math.max(1, Math.round(blast * share)), cx = centerX(enemy), cy = finite(enemy.y) + finite(enemy.h) / 2;
      let hit = 0;
      for (const actor of this.casteMarinesV188()) {
        if (actor === exclude || Math.hypot(centerX(actor) - cx, finite(actor.y) + finite(actor.h) / 2 - cy) > rules.burstRadius) continue;
        this.casteHitMarineV188(actor, amount, `${enemy.name || 'Boiler'}:acid-burst`); hit++;
      }
      for (let index = 0; index < 5; index++) this.spawnImpact?.(cx + (index - 2) * 18, cy - 10 + (index % 2) * 14, '#b7cf4c');
      const stats = this.casteStatsV188 ||= { drone: 0, runner: 0, ambusher: 0 }; stats.boiler = (stats.boiler || 0) + 1;
      if (stats.boiler === 1) this.pushCaption?.('danger', 'Boiler : giclée d’acide !');
      this.onEvent?.({ type: 'caste-boiler-burst-v188', enemyId: enemy.id, reason, hit, damage: amount });
      return hit;
    }
    detonateEnemy(enemy, target) {
      if (!enemy?.alive || casteBehaviorIdV188(enemy) !== 'boiler') return super.detonateEnemy(enemy, target);
      const previous = this.boilerDetonatingV188; this.boilerDetonatingV188 = enemy;
      let result; try { result = super.detonateEnemy(enemy, target); } finally { this.boilerDetonatingV188 = previous; }
      if (result) this.boilerBurstV188(enemy, CASTE_BEHAVIORS_V188.boiler.contactShare, target, 'contact');
      return result;
    }
    /** Praetorian: the nearest live Queen it guards (registry profile `royal`), within 900 px. */
    praetorianQueenV188(enemy) {
      const rules = CASTE_BEHAVIORS_V188.praetorian;
      return (Array.isArray(this.enemies) ? this.enemies : []).filter(other => other !== enemy && other.alive && !other.dormant
        && other.behaviorProfileV119?.id === 'royal' && Math.hypot(centerX(other) - centerX(enemy), feetY(other) - feetY(enemy)) <= rules.guardRadius)
        .sort((a, b) => Math.abs(centerX(a) - centerX(enemy)) - Math.abs(centerX(b) - centerX(enemy)))[0] || null;
    }
    /** Placed objects a praetorian can smash (sentries, traps, barriers…): live, on its deck, within `reach` px of its body. */
    praetorianPlaceableV188(enemy, reach) {
      const instances = Array.isArray(this.placeablesV86?.instances) ? this.placeablesV86.instances : [];
      return instances.filter(item => item && item.onGround === true && ['deployed', 'spent'].includes(item.status) && finite(item.health) > 0
        && Math.abs(finite(item.y) + finite(item.h) - feetY(enemy)) < 30
        && finite(item.x) - (finite(enemy.x) + finite(enemy.w)) <= reach && finite(enemy.x) - (finite(item.x) + finite(item.w)) <= reach)
        .sort((a, b) => Math.abs(finite(a.x) + finite(a.w) / 2 - centerX(enemy)) - Math.abs(finite(b.x) + finite(b.w) / 2 - centerX(enemy)))[0] || null;
    }
    praetorianBreakV188(enemy, instanceId, factor = 1) {
      const amount = Math.round(finite(enemy.damage, 20) * CASTE_BEHAVIORS_V188.praetorian.breakDamage * factor);
      const dealt = typeof this.damagePlaceableV86 === 'function' ? this.damagePlaceableV86(instanceId, amount, { owner: enemy, enemyId: enemy.id, kind: 'praetorian-break' }) : 0;
      if (dealt > 0) {
        const stats = this.casteStatsV188 ||= { drone: 0, runner: 0, ambusher: 0 }; stats.praetorianBreak = (stats.praetorianBreak || 0) + 1;
        this.onEvent?.({ type: 'caste-praetorian-break-v188', enemyId: enemy.id, instanceId, damage: dealt });
      }
      return dealt;
    }
    /** Walls and closed doors the charge cannot pass (a placed barrier is one of the walls). */
    praetorianBlockerV188(box, previous) {
      const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
      const valid = item => item && !item.destroyed && [item.x, item.y, item.w, item.h].every(Number.isFinite) && item.w > 0 && item.h > 0;
      const doors = (Array.isArray(this.doors) ? this.doors : []).filter(door => valid(door) && !door.lift && (Number.isFinite(door.progress) ? door.progress < .82 : !door.open))
        .map(door => typeof this.getDoorRenderState === 'function' ? this.getDoorRenderState(door, { open: false }) || door : door);
      return [...(Array.isArray(this.walls) ? this.walls : []), ...doors].find(item => valid(item) && overlap(box, item) && !overlap(previous, item)) || null;
    }
    updatePraetorianV188(enemy, state, rules, { delta, beforeX, distance, away, stats }) {
      const player = this.player, grace = Boolean(this.insertionGraceActiveV188?.());
      state.breakClock = Math.max(0, finite(state.breakClock) - delta);
      if (state.mode === 'telegraph') {
        enemy.x = beforeX; enemy.facing = state.dir;
        if (state.clock === 0) { state.mode = grace ? 'idle' : 'charge'; state.clock = rules.chargeSeconds; }
        return;
      }
      if (state.mode === 'charge') {
        enemy.x = beforeX; enemy.facing = state.dir;
        const previous = { x: enemy.x, y: finite(enemy.y), w: finite(enemy.w), h: finite(enemy.h) };
        const moved = grace ? 0 : this.stepOnSupportV188(enemy, state.dir * rules.chargeSpeed * delta);
        const blocker = moved ? this.praetorianBlockerV188({ ...previous, x: enemy.x }, previous) : null;
        let done = !moved || state.clock === 0;
        if (blocker) { enemy.x = previous.x; done = true; if (blocker.placeableInstanceIdV132) this.praetorianBreakV188(enemy, blocker.placeableInstanceIdV132, 2); }
        const rammed = !done && this.praetorianPlaceableV188(enemy, 0);
        if (rammed) { this.praetorianBreakV188(enemy, rammed.instanceId, 2); done = true; }
        if (!done && !state.hit && Math.abs(centerX(player) - centerX(enemy)) <= (finite(player.w) + finite(enemy.w)) / 2 && Math.abs(feetY(player) - feetY(enemy)) <= rules.verticalBand) {
          state.hit = true; done = true;
          this.damagePlayer?.(player, Math.round(finite(enemy.damage, 20) * rules.chargeDamage), { source: `${enemy.name || 'Praetorian'}:charge` });
          stats.praetorianChargeHit = (stats.praetorianChargeHit || 0) + 1;
        }
        if (done) { state.mode = 'idle'; state.cooldown = rules.cooldown; }
        return;
      }
      // Guard of the Queen: it keeps to her side unless a marine comes near her.
      const queen = this.praetorianQueenV188(enemy);
      const intruder = queen && this.casteMarinesV188().some(actor => Math.hypot(centerX(actor) - centerX(queen), feetY(actor) - feetY(queen)) <= rules.interceptRadius);
      state.guarding = queen?.id || null;
      if (queen && !intruder) {
        const gap = Math.abs(centerX(enemy) - centerX(queen)), before = Math.abs(beforeX + finite(enemy.w) / 2 - centerX(queen));
        if (gap > rules.leash && gap >= before && this.supportBoundsV188(enemy)) {
          enemy.x = beforeX; this.stepOnSupportV188(enemy, Math.sign(centerX(queen) - centerX(enemy)) * Math.max(40, finite(enemy.speed, 80)) * delta);
          if (state.mode !== 'guard') { state.mode = 'guard'; stats.praetorianGuard = (stats.praetorianGuard || 0) + 1; this.onEvent?.({ type: 'caste-praetorian-guard-v188', enemyId: enemy.id, queenId: queen.id }); }
          return;
        }
      }
      if (state.mode === 'guard') state.mode = 'idle';
      // Structures in its way: it stops and smashes them.
      const structure = this.praetorianPlaceableV188(enemy, rules.breakReach);
      if (structure) {
        enemy.x = beforeX; enemy.facing = Math.sign(finite(structure.x) + finite(structure.w) / 2 - centerX(enemy)) || enemy.facing;
        if (state.breakClock === 0 && !grace) { state.breakClock = rules.breakInterval; this.praetorianBreakV188(enemy, structure.instanceId, 1); }
        return;
      }
      // Siege breach and welds: a praetorian claws as three creatures (the owners of those states keep their rules).
      if (!grace) this.praetorianClawV188(enemy, delta);
      // Telegraphed charge on the marine of its deck.
      if (!grace && state.cooldown === 0 && enemyAwareV188(enemy) && Math.abs(feetY(player) - feetY(enemy)) <= rules.verticalBand
        && distance >= rules.chargeMin && distance <= rules.chargeMax && (!queen || intruder)) {
        enemy.x = beforeX; state.mode = 'telegraph'; state.clock = rules.telegraph; state.dir = -away; state.hit = false; enemy.facing = state.dir;
        stats.praetorianCharge = (stats.praetorianCharge || 0) + 1;
        if (stats.praetorianCharge === 1) this.pushCaption?.('danger', 'Praetorian : elle charge !');
        this.onEvent?.({ type: 'caste-praetorian-charge-v188', enemyId: enemy.id });
      }
    }
    praetorianClawV188(enemy, delta) {
      const extra = CASTE_BEHAVIORS_V188.praetorian.claws - 1;
      const gate = this.colonySiegeV188?.progress?.breaches?.[0];
      if (enemy.colonySiegeClawV188 && gate && Number.isFinite(gate.integrity)) gate.integrity = Math.max(0, gate.integrity - extra * COLONY_SIEGE_RULES_V188.breach.claw * delta);
      const welds = this.interludeHuntV188?.welds;
      if (welds && typeof welds === 'object' && enemy.attacking) for (const door of Array.isArray(this.doors) ? this.doors : []) {
        const weld = welds[door.id];
        if (weld && Number.isFinite(weld.integrity) && Math.abs(finite(door.x) - centerX(enemy)) <= finite(enemy.w) / 2 + 20) {
          // Never to zero here: the hunt's own step breaks the weld and announces it.
          weld.integrity = Math.max(.001, weld.integrity - extra * INTERLUDE_HUNT_RULES_V188.clawPerSecond * delta);
        }
      }
    }
    getSnapshot() {
      const snapshot = super.getSnapshot();
      return { ...snapshot, casteBehaviorsV188: { stats: { ...(this.casteStatsV188 || {}) }, carrierReleases: { ...(this.carrierReleasesV188 || {}) } } };
    }
  };
}
