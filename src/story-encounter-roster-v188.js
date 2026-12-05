// V188 — approved creature list per story chapter (owner decision Q-R1 of 2026-12-05, review R-7 and R-8).
// Before it the story chapters drew their encounter roster at random, weighted, from the whole catalogue
// (game-production-base.js `selectEnemyEncounterCatalog`): QZ-17 lined up a neomorph (Alien: Covenant, spores,
// no egg), Kenner toy variants (« Juvenile K-Series Yellow Xenomorph », « Hive Guard ATARAX Ripper ») and a
// « Crucible » hunter. A chapter listed here replaces that draw with its approved list, in this order (the level
// spawns cycle through it, src/game-v52-level-runtime.js `sourceForSpawn`):
//   Act I (QZ-17): drone, parasite, prowler, carrier — the base catalogue profiles, no variant;
//   Act II (QZ-18): the same list without the carrier.
// Annexes, DLC, Xeno Trials and the other chapters keep their own rules. A caste admitted by its own rule
// (the « Rampant », crawler-caste-v188.js) is never part of the weighted draw and is not affected.
//
// The names the player reads (kill feed, HUD) are the Marine's words (review R-8), not catalogue or toy names:
// « drone », « parasite », « porteur », « rôdeur » (EN: drone, facehugger, carrier, prowler). The catalogue
// profile keeps its id; only the display name of the copy used by the chapter changes.
//
// Sources: Alien (1979) for the egg, the facehugger and the adult; Aliens (1986) for the Marines' slang (« bug »,
// « drone » in the Colonial Marines Technical Manual, secondary). « Porteur » and « rôdeur » are the project's
// castes (Carrier, Prowler: catalogue profiles of the project, not named in a film) [PROPOSÉ for the wording].

export const STORY_ENCOUNTER_ROSTERS_V188 = Object.freeze({
  'special-narrative-qz17': Object.freeze(['enemy-004-drone-big-chap', 'enemy-002-facehugger', 'enemy-015-prowler', 'enemy-012-carrier']),
  'special-archive-relay': Object.freeze(['enemy-004-drone-big-chap', 'enemy-002-facehugger', 'enemy-015-prowler'])
});

/** The Marine's name of each approved profile, FR and EN. */
export const MARINE_ENEMY_NAMES_V188 = Object.freeze({
  'enemy-004-drone-big-chap': Object.freeze({ fr: 'Drone', en: 'Drone' }),
  'enemy-002-facehugger': Object.freeze({ fr: 'Parasite', en: 'Facehugger' }),
  'enemy-015-prowler': Object.freeze({ fr: 'Rôdeur', en: 'Prowler' }),
  'enemy-012-carrier': Object.freeze({ fr: 'Porteur', en: 'Carrier' })
});

const language = () => globalThis.document?.documentElement?.lang === 'en' ? 'en' : 'fr';
const campaignIdOf = campaign => typeof campaign === 'string' ? campaign : String(campaign?.id || '');

/** The approved list of a chapter, or null when the chapter keeps the catalogue draw. */
export function storyEncounterRosterV188(campaign) {
  return STORY_ENCOUNTER_ROSTERS_V188[campaignIdOf(campaign)] || null;
}
/** The Marine's name of a profile id in a language, or null. */
export function marineEnemyNameV188(enemyId, lang = language()) {
  return MARINE_ENEMY_NAMES_V188[String(enemyId || '')]?.[lang === 'en' ? 'en' : 'fr'] || null;
}

/**
 * The encounter selection of a listed chapter, in the shape of `selectEnemyEncounterCatalog`, or null.
 * Profiles missing from the catalogue are skipped; when none is found the caller keeps its draw.
 */
export function selectStoryEncounterRosterV188(catalog = [], context = {}, { lang = language() } = {}) {
  const roster = storyEncounterRosterV188(context.campaign);
  if (!roster) return null;
  const byId = new Map((Array.isArray(catalog) ? catalog : []).filter(Boolean).map(enemy => [String(enemy.id), enemy]));
  const selected = roster.map(id => byId.get(id)).filter(Boolean)
    .map(enemy => { const marine = marineEnemyNameV188(enemy.id, lang) || enemy.name;
      return Object.freeze({ ...enemy, name: marine, marineNameV188: marine, catalogNameV188: enemy.name }); });
  if (!selected.length) return null;
  return Object.freeze({
    selected: Object.freeze(selected),
    selectedIds: Object.freeze(selected.map(enemy => String(enemy.id))),
    eligibleCount: selected.length,
    totalCount: byId.size,
    fallbackUsed: false,
    royalRequired: false,
    royalSelected: false,
    storyRosterV188: campaignIdOf(context.campaign),
    evaluations: Object.freeze([])
  });
}
