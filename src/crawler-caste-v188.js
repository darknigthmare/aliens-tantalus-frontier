// V188 — « Rampant » (Crawler), a caste of its own (owner decision LD-1 of 2026-11-29, answer B).
//
// Until this decision the label « Crawler / Rampant » was put on the Lurker lines of the catalogue (lot D,
// 2026-11-28); the Lurkers now keep their own « embusqué » rule again (caste-behaviors-v188.js), Act I included.
// This module holds the data of the new caste; its behaviour is the `crawler` rule of caste-behaviors-v188.js
// (ceiling, drop on the marine, vents), its admission and drawing are wired there and in the horde director.
//
// Fidelity (never a 1:1 claim) — documented / adapted / to define:
// - documented: no caste named « Crawler » was found in the franchise sources the project cites. What is
//   documented is the behaviour: the creature of Alien (1979) moves through the Nostromo's air ducts (Dallas'
//   scene); in Aliens (1986) the warriors come through the ceiling panels of the operations room; the Lurker of
//   Aliens: Colonial Marines (2013) moves along walls and ceilings and ambushes.
// - adapted by the project [PROPOSÉ]: a low xenomorph that moves on all fours, half the warrior's height
//   (59 px for 118 px, ≈ 1.15 m crawling), the length of a warrior body; it hangs under real platforms, drops on a
//   marine passing below, strikes on landing and takes vents; its numbers and its admission are invented values.
// - LD-6 (owner decision of 2026-11-29): a search of films, games, Dark Horse comics, novels and the Alien RPG found no
//   small ceiling or duct caste; the nearest is the Prowler of Aliens: Fireteam Elite (2021), a full-size ambusher that
//   pounces and pins. « Rampant » stays a project caste, marked so in the bestiary.
// - to define: its final art (named slot below, Canvas
//   placeholder meanwhile; no image was generated); its sounds.
//
// Saves and content ids: the caste is APPENDED to the enemy catalogue (`enemy-572-crawler`); no existing id moves,
// the 571 historical entries are unchanged. It never enters the weighted encounter selection
// (game-production-base.js filters `encounterAdmissionV188`), so every historical mission roster is unchanged; it is
// only added by the admission rule below.

export const CRAWLER_ID_V188 = 'enemy-572-crawler';
export const CRAWLER_ART_SLOT_V188 = 'enemy.crawler.body.v188';

export const CRAWLER_CASTE_V188 = Object.freeze({
  schema: 188, status: 'PROPOSÉ', id: CRAWLER_ID_V188, label: Object.freeze({ fr: 'Rampant', en: 'Crawler' }),
  // Scale relative to the warrior (creature-scale-v188.js: warrior 2.3 m = 118 px, 1 m ≈ 51 px).
  scale: Object.freeze({ warriorHeight: 118, height: 59, ratioToWarrior: .5, metres: 1.15, drawnLength: 118, hitbox: Object.freeze({ w: 60, h: 59 }) }),
  art: Object.freeze({ slot: CRAWLER_ART_SLOT_V188, status: 'awaiting-final-art', placeholder: 'canvas-primitives' }),
  // Admission [PROPOSÉ] (bible §56.24): generic missions only (generated campaigns `pair-*` and `signature-*` on the V52
  // templates), with at least one xenomorph in their selected encounter; one crawler is ADDED to each written spawn whose
  // roster is a vent, cave or hive group; the horde director sends one crawler as every fifth creature (generic
  // missions and Act I, the chapter whose register admits ceiling creatures). Never in a hive-control mission, a Forge
  // playtest, an editor project, the BioForge or another story chapter.
  admission: Object.freeze({ campaignPattern: /^(?:pair|signature)-/, rosterTags: Object.freeze(['vent-stalker', 'cave-hive', 'hive-runners']),
    perSpawn: 1, hordeEvery: 5, hordeStoryChapters: Object.freeze(['special-narrative-qz17']) }),
  // Owner decision LD-7 (2026-11-29) [PROPOSÉ]: the Rampant also haunts the colony (C1-C4) and station (S1-S4) chapters,
  // which have vents. Their written encounters are unchanged: it is an EXTRA ambient creature that climbs out of a real
  // vent mouth of the level, at most `maxAlive` at once and `total` per mission, the first after `firstAfter` s of mission
  // time then every `every` s. Each one asks the tension director (authoredSpawnAllowedV188: deferred during a peak or a
  // relax), never during the insertion grace, always at least `safeZone` px from every marine, never inside or above a
  // depth-hold section. A phase objective never counts it (phases count their own spawns).
  ambient: Object.freeze({ chapters: Object.freeze(['colony-c1', 'colony-c2', 'colony-c3', 'colony-c4', 'station-s1', 'station-s2', 'station-s3', 'station-s4']),
    firstAfter: 60, every: 90, retry: 5, maxAlive: 1, total: 2, safeZone: 900, serialBase: 980,
    // Owner decision LD-7b (2026-12-05) [PROPOSÉ]: the number per mission follows the mission register (mission-register-v188.js):
    // Horror 1, Tension (« mixte ») 2, Action 3; Calm none. `total` stays the default of an unknown register. Always one alive at a time.
    totalByRegister: Object.freeze({ horror: 1, tension: 2, action: 3, calm: 0 }) })
});
/**
 * Owner decision 2026-12-05 (C1): « Le port » had no vent outside its depth section, so its ambient Rampants never came.
 * A visible vent mouth is added on the floor just outside the section's west end (slot `colony-c1-ambient-vent`,
 * Canvas primitive): the Rampant climbs out of it and goes back into it. Only an ambient spawn point, not a duct
 * the squad can enter. Values [PROPOSÉ] (1 m = 51 px): 56 × 34 px grille, its east edge 60 px clear of the section.
 */
export const CRAWLER_AMBIENT_EXTRA_VENTS_V188 = Object.freeze({
  'colony-c1': Object.freeze({ id: 'colony-c1-ambient-vent', slot: 'colony-c1-ambient-vent', side: 'west', w: 56, h: 34, clearance: 60 })
});
/** Leaving (2026-12-05, [PROPOSÉ]), through an ambient-only vent: a Rampant that met the squad and lost it (no marine within the
 * safe zone) for `afterSeconds`, or that never reached it in `noContactSeconds`, goes back to its vent and climbs in. */
export const CRAWLER_AMBIENT_LEAVE_V188 = Object.freeze({ afterSeconds: 8, noContactSeconds: 45, speedScale: 1.1, arrive: 18 });
/** Pure: the extra ambient vent of a chapter, placed on the floor platform at the depth section's edge; null when none fits. */
export function crawlerAmbientExtraVentV188(campaignId, section, platforms = []) {
  const spec = CRAWLER_AMBIENT_EXTRA_VENTS_V188[String(campaignId || '')];
  if (!spec || !section || !Number.isFinite(section.x0) || !Number.isFinite(section.floorY)) return null;
  const edge = spec.side === 'west' ? section.x0 - spec.clearance : section.x1 + spec.clearance;
  const floor = (Array.isArray(platforms) ? platforms : []).filter(p => !p?.lift && Math.abs(Number(p.y) - section.floorY) < 6)
    .find(p => spec.side === 'west' ? p.x + 12 <= edge - spec.w && p.x + p.w >= edge - spec.w : p.x <= edge + spec.w && p.x + p.w - 12 >= edge + spec.w);
  if (!floor) return null;
  const x = spec.side === 'west' ? Math.min(edge, floor.x + floor.w) - spec.w : Math.max(edge, floor.x);
  return Object.freeze({ id: spec.id, slot: spec.slot, x, y: section.floorY - spec.h, w: spec.w, h: spec.h, ambientOnlyV188: true });
}
/** Canvas primitive of an ambient vent mouth (world coordinates): frame, slats, a dark gap; open while a Rampant uses it. */
export function drawCrawlerAmbientVentV188(ctx, vent, { open = 0 } = {}) {
  if (!ctx?.save || !vent) return false;
  ctx.save();
  try {
    const { x, y, w, h } = vent;
    ctx.fillStyle = '#1b2022'; ctx.fillRect(x - 4, y - 4, w + 8, h + 4);
    ctx.fillStyle = '#050707'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#4c5652'; const lift = Math.max(0, Math.min(1, open)) * (h - 6);
    for (let k = 0; k < 5; k++) ctx.fillRect(x + 3, y + 3 + k * 6 - lift * (k + 1) / 5, w - 6, 3);
    ctx.strokeStyle = '#6b7570'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 4, y - 4, w + 8, h + 4);
    ctx.fillStyle = 'rgba(208,166,63,.8)'; ctx.fillRect(x - 4, y - 8, w + 8, 3);
    return true;
  } catch { return false; } finally { ctx.restore(); }
}
/** LD-7: the chapters where the ambient Rampant may climb out of a vent. */
export const crawlerAmbientChapterV188 = campaign => CRAWLER_CASTE_V188.ambient.chapters.includes(String(campaign?.id || campaign || ''));
/** LD-7b: how many ambient Rampants a mission of this register may bring (Horror 1, Tension 2, Action 3, Calm 0). */
export function crawlerAmbientTotalV188(register) {
  const rules = CRAWLER_CASTE_V188.ambient;
  return Object.hasOwn(rules.totalByRegister, register) ? rules.totalByRegister[register] : rules.total;
}

/** The catalogue entry (appended after the V64 hybrids). `behavior` is resolved by the registry in content-core-v50.js. */
export const CRAWLER_CATALOG_ENTRY_V188 = Object.freeze({
  id: CRAWLER_ID_V188, name: 'Crawler', biologicalBase: 'Crawler', biology: 'xenomorph', caste: 'crawler', modifier: 'Standard',
  health: 70, damage: 16, speed: 1.45, armor: 6, acid: 40,
  frequency: 'scripted', encounterWorldIds: Object.freeze([]), habitats: Object.freeze(['vents', 'hive', 'ship', 'caves']),
  provenance: 'project-adaptation', referenceStatus: 'PROJECT_ADAPTATION', canonExact: false,
  encounterAdmissionV188: 'crawler-admission-rule', artStatus: 'placeholder-canvas-v188', artSlotV188: CRAWLER_ART_SLOT_V188,
  continuity: 'Projet (caste « Rampant », décision du propriétaire du 2026-11-29)',
  // Mission behaviour shown by the bestiary (catalog-ui-v62.js « COMPORTEMENT EN MISSION »); not a registry contract.
  specializedBehaviorV89: Object.freeze({ id: 'crawler-caste-v188', label: 'Rampant : plafond, chute et conduits',
    summary: 'Xénomorphe bas qui avance à quatre pattes. Il se pend sous les passerelles, se laisse tomber sur un marine qui passe dessous et frappe en touchant le sol ; loin de sa proie, il prend un conduit.',
    adaptationNote: 'Caste du projet : aucune caste nommée « Rampant », ni petite créature de plafond et de conduits, n’a été trouvée dans les films, jeux, comics, romans et jeu de rôle consultés (recherche du 2026-11-29). Comportement inspiré des conduits d’Alien (1979), du plafond d’Aliens (1986), du Lurker d’Aliens: Colonial Marines (2013) et du Prowler d’Aliens: Fireteam Elite (2021), qui guette caché, bondit et plaque sa proie. Art provisoire.',
    runtimeScopes: Object.freeze(['mission']), sourceUrls: Object.freeze([]) }),
  // Bestiary dossier (catalog-ui-v62.js renders `specializedBehaviorV95`: label, summary, adaptation, sources).
  codexV188: Object.freeze({
    fr: Object.freeze({ name: 'Rampant',
      summary: 'Xénomorphe bas qui avance à quatre pattes. Il se pend sous les passerelles, se laisse tomber sur un marine qui passe dessous et frappe en touchant le sol ; loin de sa proie, il prend un conduit.',
      fidelity: 'Caste du projet : aucune caste nommée « Rampant », ni petite créature de plafond et de conduits, n’a été trouvée dans les films, jeux, comics, romans et jeu de rôle consultés (recherche du 2026-11-29). Comportement inspiré des conduits d’Alien (1979), du plafond d’Aliens (1986), du Lurker d’Aliens: Colonial Marines (2013) et du Prowler d’Aliens: Fireteam Elite (2021), qui guette caché, bondit et plaque sa proie. Art provisoire.' }),
    en: Object.freeze({ name: 'Crawler',
      summary: 'A low xenomorph that moves on all fours. It hangs under catwalks, drops on a marine passing below and strikes as it lands; far from its prey, it takes a vent.',
      fidelity: 'Project caste: no caste named “Crawler”, nor any small ceiling-and-duct creature, was found in the films, games, comics, novels and roleplaying game consulted (search of 2026-11-29). The behaviour draws on the ducts of Alien (1979), the ceiling of Aliens (1986), the Lurker of Aliens: Colonial Marines (2013) and the Prowler of Aliens: Fireteam Elite (2021), which waits hidden, pounces and pins its prey. Placeholder art.' })
  }),
  referencesV188: Object.freeze([
    Object.freeze({ work: 'Alien (1979)', use: 'documented: the creature moves through the air ducts (Dallas)' }),
    Object.freeze({ work: 'Aliens (1986)', use: 'documented: warriors come through the ceiling of the operations room' }),
    Object.freeze({ work: 'Aliens: Colonial Marines (2013)', use: 'documented: the Lurker moves along walls and ceilings and ambushes' }),
    // LD-6 (2026-11-29): the nearest documented caste found; it is a full-size ambusher, not a small crawler (adapted, not equated).
    Object.freeze({ work: 'Aliens: Fireteam Elite (2021)', use: 'documented: the Prowler waits hidden, pounces from close and pins its prey (a game creation, not a film caste)' })
  ]),
  // LD-6 (2026-11-29): result of the franchise search, read by the bestiary and the suites.
  fidelityV188: Object.freeze({ status: 'project-caste', searchedOn: '2026-11-29',
    searched: Object.freeze(['films (Alien 1979 to Romulus 2024)', 'games (Aliens vs Predator 1999-2010, Colonial Marines, Isolation, Fireteam Elite, Dark Descent)', 'Dark Horse comics', 'novels', 'Alien RPG (Free League)']),
    documented: 'none: no small ceiling or duct caste; nearest behaviours: Lurker (Colonial Marines), Prowler (Fireteam Elite)',
    adapted: 'the « Rampant »: low body (half a warrior), ceiling hang, drop, duct travel', toDefine: 'final art, sounds' })
});

/** True for the Crawler profile (catalogue identity, not a name match on another line). */
export function isCrawlerProfileV188(enemy) {
  const id = String(enemy?.profileId || enemy?.id || '');
  return id === CRAWLER_ID_V188 || id.startsWith(`${CRAWLER_ID_V188}:`) || enemy?.biologicalBase === 'Crawler' && enemy?.biology === 'xenomorph';
}

/** Pure admission of a campaign (generic missions only). */
export function crawlerCampaignAdmittedV188(campaign = {}) {
  const id = String(campaign?.id || '');
  return CRAWLER_CASTE_V188.admission.campaignPattern.test(id) && !campaign?.specialOperationId;
}

/** Puts the caste body (60 × 59) on a created enemy around its feet and horizontal centre. */
export function applyCrawlerBodyV188(enemy) {
  if (!enemy) return enemy;
  const { w, h } = CRAWLER_CASTE_V188.scale.hitbox, cx = enemy.x + enemy.w / 2, feet = enemy.y + enemy.h, previousW = enemy.w;
  Object.assign(enemy, { w, h, x: cx - w / 2, y: feet - h, spriteHitbox: null, crawlerV188: true, artSlotV188: CRAWLER_ART_SLOT_V188 });
  if (Number.isFinite(enemy.spawnX)) enemy.spawnX += (previousW - w) / 2;
  // The creature scale measures sprites; the caste declares its own body.
  enemy.creatureScaleV188 = Object.freeze({ schema: 188, exempt: true, declaredV188: 'crawler', legacyW: w, legacyH: h, k: 1, w, h });
  return enemy;
}

/** Canvas placeholder of slot `enemy.crawler.body.v188` (no image): a crouched xenomorph on all fours — arched back,
 * high shoulders, an elongated domed head low in front, dorsal tubes, digitigrade hind legs and a long bladed tail.
 * The pose follows the travelled distance (no wall clock); reduced motion keeps the limbs still. Fits the 59 px body
 * height (dorsal tubes excepted). World coordinates; the caller owns the camera. */
export function drawCrawlerPlaceholderV188(ctx, enemy, { reducedMotion = false } = {}) {
  if (!ctx?.save || typeof ctx.beginPath !== 'function' || !enemy) return false;
  const f = enemy.facing < 0 ? -1 : 1, cx = enemy.x + enemy.w / 2, feet = enemy.y + enemy.h, h = enemy.h;
  const L = CRAWLER_CASTE_V188.scale.drawnLength * h / CRAWLER_CASTE_V188.scale.height;
  const lunge = enemy.casteV188?.mode === 'lunge' ? .08 : 0, phase = reducedMotion ? 0 : (Number(enemy.x) || 0) / 18;
  // (along the body in L from the centre, toward the facing; height in h above the feet)
  const P = (u, v) => ({ x: cx + f * u * L, y: feet - v * h });
  const hurt = Number(enemy.hurtClock) > 0;
  const shell = hurt ? '#5a6266' : '#1b1f22', dark = '#0c0e0f', edge = hurt ? '#c9d2d6' : '#76858a', bone = '#a9a58f';
  const path = (points, close = false) => { ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y); for (const p of points.slice(1)) ctx.lineTo(p.x, p.y); if (close) ctx.closePath(); };
  ctx.save();
  if (!enemy.alive) ctx.globalAlpha = Math.max(.25, Math.min(1, (Number(enemy.deathClock) || 0) / 1.2));
  if (enemy.revealed > 0) { ctx.shadowColor = '#8fe7a8'; ctx.shadowBlur = 16; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const swing = offset => reducedMotion ? 0 : Math.sin(phase + offset) * .05;
  const fore = (offset, far) => { const s = swing(offset);
    ctx.strokeStyle = far ? dark : shell; ctx.lineWidth = Math.max(2, h * (far ? .07 : .085));
    path([P(.16 + lunge, .78), P(.27 + lunge + s * .5, .42), P(.33 + lunge + s, .02)]); ctx.stroke();
    ctx.lineWidth = Math.max(1, h * .03); path([P(.33 + lunge + s, .02), P(.38 + lunge + s, 0)]); ctx.stroke(); };
  const hind = (offset, far) => { const s = swing(offset);
    ctx.strokeStyle = far ? dark : shell; ctx.lineWidth = Math.max(2, h * (far ? .08 : .1));
    path([P(-.22, .62), P(-.1 + s * .5, .38), P(-.27 + s, .17), P(-.2 + s, .01)]); ctx.stroke(); };
  // Far limbs and the tail behind the body.
  fore(Math.PI, true); hind(0, true);
  ctx.strokeStyle = shell; ctx.lineWidth = Math.max(2, h * .07);
  const tip = P(-.9, .5 + (reducedMotion ? 0 : Math.sin(phase * .5) * .06));
  ctx.beginPath(); const t0 = P(-.3, .66), t1 = P(-.62, 1); ctx.moveTo(t0.x, t0.y); ctx.quadraticCurveTo(t1.x, t1.y, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = edge; path([tip, P(-.98, .44), P(-.93, .58)], true); ctx.fill();
  // Body: arched back, high shoulders.
  ctx.fillStyle = shell; ctx.strokeStyle = edge; ctx.lineWidth = 1.4;
  ctx.beginPath(); const b0 = P(-.32, .68); ctx.moveTo(b0.x, b0.y);
  for (const [c, e] of [[P(-.08, 1.02), P(.2 + lunge, .93)], [P(.3 + lunge, .9), P(.3 + lunge, .76)], [P(.2, .5), P(.0, .48)], [P(-.2, .46), P(-.32, .68)]]) ctx.quadraticCurveTo(c.x, c.y, e.x, e.y);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Ribs and a sheen along the back.
  ctx.strokeStyle = 'rgba(160, 182, 188, .45)'; ctx.lineWidth = 1;
  for (const u of [-.12, -.04, .04, .12]) { path([P(u, .86), P(u - .03, .6)]); ctx.stroke(); }
  // Dorsal tubes, swept back.
  ctx.strokeStyle = edge; ctx.lineWidth = Math.max(1.5, h * .045);
  for (const [u, v] of [[-.04, .96], [.05, .97], [.13, .95]]) { path([P(u, v), P(u - .1, v + .12)]); ctx.stroke(); }
  // Elongated domed head, low in front of the shoulders, and the jaw.
  const head = P(.42 + lunge, .74);
  ctx.fillStyle = shell; ctx.strokeStyle = edge; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(head.x, head.y, L * .16, h * .12, f * .2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(200, 215, 220, .6)'; ctx.lineWidth = 1.2; path([P(.32 + lunge, .8), P(.5 + lunge, .74)]); ctx.stroke();
  ctx.strokeStyle = bone; ctx.lineWidth = 1.2; path([P(.48 + lunge, .66), P(.57 + lunge, .66)]); ctx.stroke();
  // Near limbs over the body.
  hind(Math.PI, false); fore(0, false);
  ctx.restore();
  if (enemy.alive && enemy.alert) {
    ctx.fillStyle = '#2b1616'; ctx.fillRect(enemy.x, enemy.y - 10, enemy.w, 4);
    ctx.fillStyle = '#be5551'; ctx.fillRect(enemy.x, enemy.y - 10, enemy.w * (enemy.health / Math.max(1, enemy.maxHealth)), 4);
  }
  return true;
}
