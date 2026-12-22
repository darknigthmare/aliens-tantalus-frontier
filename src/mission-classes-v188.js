// V188 — owner decision of 2026-11-28 (decision A): mission classes for every
// mission with a franchise link (bible §21.1-§21.2, rule 5 amended; table in
// docs/development/MISSION_CLASSES_V188.md).
//
//   * Archive MIRE (`mire-faithful`): replays a known work (film, comic, video
//     game, novel) as a faithful reconstruction with the work's characters.
//     Played apart from the campaign as today; it now also counts for the
//     campaign through ONE reward applied once on its first success
//     (applyMireArchiveRewardV188). Nothing else from the archive reaches the
//     campaign: no world consequence on the host world, no colony site, no crew
//     quest (finalizeOperation in app.js asks mireArchiveIsolatedV188).
//   * Annexes (`annex-heritage`, `annex-prequel`, `annex-archive`): original
//     characters, before or after the work, played in the real campaign.
//     `annex-archive` holds the former « original MIRE archives » (generated
//     MIRE reconstructions with the player's squad), now annex missions.
//   * `campaign`: no franchise link (project worlds and project sources).
//
// Pure, no DOM. Content ids, modes and saves are unchanged: the class is
// derived at read time; the only stored record is the additive
// `storyCampaignV188.mireArchivesV188` (one entry per archive already paid).
// All amounts are [PROPOSÉ].
const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';

export const MISSION_CLASS_IDS_V188 = Object.freeze(['mire-faithful', 'annex-heritage', 'annex-prequel', 'annex-archive', 'campaign']);
export const MISSION_CLASS_LABELS_V188 = Object.freeze({
  'mire-faithful': t('ARCHIVE MIRE', 'MIRE ARCHIVE'),
  'annex-heritage': t('ANNEXE · HÉRITAGE', 'SIDE MISSION · LEGACY'),
  'annex-prequel': t('ANNEXE · PRÉQUELLE', 'SIDE MISSION · PREQUEL'),
  'annex-archive': t('ANNEXE · ARCHIVE ORIGINALE', 'SIDE MISSION · ORIGINAL ARCHIVE'),
  campaign: t('CAMPAGNE', 'CAMPAIGN')
});
/** Campaign filter groups (the operations list). `MIRE` keeps its option value and now means the faithful archives. */
export const MISSION_CLASS_FILTERS_V188 = Object.freeze([
  Object.freeze({ value: 'MIRE', label: t('Archives MIRE (fidèles)', 'MIRE archives (faithful)') }),
  Object.freeze({ value: 'class:annex', label: t('Annexes (héritage, préquelle)', 'Side missions (legacy, prequel)') })
]);

// The two faithful reconstructions present in the catalogue (the work's characters are played or shown).
// An archive told in chapters (spec 021): the last one files it and pays; the others only move the reconstruction on.
const chapters = (id, count, entry) => Object.fromEntries(Array.from({ length: count }, (_, i) => [`${id}-${i + 1}`, Object.freeze({ ...entry, archive: id, chapter: i + 1, chapters: count })]));
export const MIRE_FAITHFUL_CAMPAIGNS_V188 = Object.freeze({
  'special-alien3-fiorina-161': Object.freeze({ work: 'Alien 3 (1992)', workYear: 2179, title: t('Fiorina 161', 'Fiorina 161'),
    sheet: t('Archive MIRE versée au dossier : Fiorina 161, 2179. Reconstitution de la compagnie, pas un témoignage.',
      'MIRE archive filed: Fiorina 161, 2179. A company reconstruction, not a testimony.') }),
  'special-nostromo-v131': Object.freeze({ work: 'Alien (1979)', workYear: 2122, title: t('Nostromo', 'Nostromo'),
    sheet: t('Archive MIRE versée au dossier : USCSS Nostromo, 2122. Le journal de bord reconstitué s’arrête à l’ordre 937.',
      'MIRE archive filed: USCSS Nostromo, 2122. The rebuilt logbook stops at order 937.') }),
  ...chapters('mire-fidele-acheron', 6, { work: 'Aliens (1986)', workYear: 2179, title: t('Hadley’s Hope', 'Hadley’s Hope'),
    sheet: t('Archive MIRE versée au dossier : Hadley’s Hope, 2179. Quatre dormeurs à bord du Sulaco ; la suite n’est pas dans ce modèle.',
      'MIRE archive filed: Hadley’s Hope, 2179. Four sleepers aboard the Sulaco; what follows is not in this model.') }),
  ...chapters('mire-fidele-sevastopol', 6, { work: 'Alien: Isolation (2014)', workYear: 2137, title: t('Sevastopol', 'Sevastopol'),
    sheet: t('Archive MIRE versée au dossier : Sevastopol, 2137. La station avait été rachetée avant l’arrivée d’Amanda Ripley.',
      'MIRE archive filed: Sevastopol, 2137. The station had been bought before Amanda Ripley arrived.') }),
  ...chapters('mire-fidele-renaissance', 5, { work: 'Alien: Romulus (2024)', workYear: 2142, title: t('Renaissance', 'Renaissance'),
    sheet: t('Archive MIRE versée au dossier : Renaissance, 2142. Deux dormeurs en route vers Yvaga III. Les fioles ne sont pas au compte.',
      'MIRE archive filed: Renaissance, 2142. Two sleepers bound for Yvaga III. The vials are unaccounted for.') }),
  ...chapters('mire-fidele-lv223', 5, { work: 'Prometheus (2012)', workYear: 2093, title: t('LV-223', 'LV-223'),
    sheet: t('Archive MIRE versée au dossier : LV-223, 2093. Un vaisseau manque au dépôt. Elizabeth Shaw aussi.',
      'MIRE archive filed: LV-223, 2093. One ship is missing from the depot. So is Elizabeth Shaw.') }),
  ...chapters('mire-fidele-katanga', 5, { work: 'Aliens: Fireteam Elite (2021)', workYear: 2202, title: t('Katanga', 'Katanga'),
    sheet: t('Archive MIRE versée au dossier : Katanga, 2202. Raffinerie détruite par l’équipe de l’Endeavor.',
      'MIRE archive filed: Katanga, 2202. Refinery destroyed by the Endeavor’s fireteam.') }),
  ...chapters('mire-fidele-auriga', 5, { work: 'Alien Resurrection (1997)', workYear: 2381, title: t('Auriga (hors chronologie)', 'Auriga (out of chronology)'),
    sheet: t('Archive MIRE classée hors chronologie : USM Auriga, 2381. Origine des données : inconnue du programme.',
      'MIRE archive filed out of chronology: USM Auriga, 2381. Origin of the data: unknown to the programme.') })
});
/** The chapter that pays: the only one of a single-mission archive, the last one of an archive in chapters. */
const lastChapter = id => { const entry = MIRE_FAITHFUL_CAMPAIGNS_V188[id]; return Boolean(entry) && (!entry.chapters || entry.chapter === entry.chapters); };

// Years of the works, as cited in bible §21.3 (« bible ») or from the work itself (« œuvre », [À VÉRIFIER] when not in §21.3).
// `null`: no confirmed date; rule 6 of §21.2 forbids inventing one, the class defaults to heritage [PROPOSÉ].
export const MISSION_WORK_YEARS_V188 = Object.freeze({
  'Alien 1979': 2122, 'Aliens 1986': 2179, 'Alien 3': 2179, 'Alien Resurrection': 2381, Prometheus: 2093,
  'Alien Covenant': 2104, 'Alien Romulus': 2142, 'Alien Earth': 2120, 'Alien Isolation': 2137,
  'Aliens Colonial Marines': 2179, 'Aliens Dark Descent': 2198, 'Aliens Fireteam Elite': 2202, 'Aliens Rogue Incursion': null,
  'AVP 2000': null, 'AVP 2010': null, 'AVP Jaguar': null, 'AVP Arcade': null, 'Aliens Armageddon': null, 'Alien Infestation': null,
  'Alien RPG': null, 'Dark Horse': null, 'Fire and Stone': null, Kenner: null, NECA: null, 'Alien Crucible': null,
  'William Gibson Alien III': null, 'Official Shorts': null, 'Alien 5 archives': null
});
// Franchise worlds whose work happens after 2204 (bible §21.3): a mission there in 2204 is a prequel.
export const MISSION_PREQUEL_WORLDS_V188 = Object.freeze({ 'world-20-lv-1201': 2230, 'world-14-usm-auriga': 2381 });
const FRANCHISE_PROVENANCE = new Set(['screen-canon', 'licensed-continuity']);
// Licensed worlds without any work event used (bible §23): linked by name only.
export const MISSION_NO_EVENT_WORLDS_V188 = Object.freeze(['world-10-ceto', 'world-18-new-galveston', 'world-19-new-albion', 'world-22-capua-vii', 'world-24-korari']);
const slug = id => String(id || '').replace(/^world-\d+-/, '');
export const GAME_YEAR_V188 = 2204;

/** Derived class of one campaign. `worlds` is the WORLDS catalogue (provenance of the host world). */
export function classifyMissionV188(campaign, worlds = []) {
  const id = typeof campaign === 'string' ? campaign : campaign?.id;
  const faithful = MIRE_FAITHFUL_CAMPAIGNS_V188[id];
  if (faithful) return Object.freeze({ classId: 'mire-faithful', rule: 'faithful-reconstruction', work: faithful.work, workYear: faithful.workYear, dateConfirmed: true });
  if (!campaign || typeof campaign !== 'object') return Object.freeze({ classId: 'campaign', rule: 'unknown', work: null, workYear: null, dateConfirmed: false });
  const source = campaign.source, hasWork = Object.hasOwn(MISSION_WORK_YEARS_V188, source), year = hasWork ? MISSION_WORK_YEARS_V188[source] : null;
  if (campaign.mode === 'MIRE') return Object.freeze({ classId: 'annex-archive', rule: 'generated-original-archive', work: source || null, workYear: year, dateConfirmed: year !== null });
  if (campaign.pairId && hasWork) return Object.freeze({ classId: year !== null && year > GAME_YEAR_V188 ? 'annex-prequel' : 'annex-heritage',
    rule: 'work-echo-2204', work: source, workYear: year, dateConfirmed: year !== null });
  const world = (worlds || []).find(entry => entry.id === campaign.worldId);
  if (campaign.worldMissionV188 === 'archive') return Object.freeze({ classId: 'annex-archive', rule: 'original-archive', work: world?.name || null, workYear: campaign.year, dateConfirmed: true }); // bible §26, spec 017
  if (world && FRANCHISE_PROVENANCE.has(world.provenance)) {
    const later = MISSION_PREQUEL_WORLDS_V188[world.id];
    const rule = MISSION_NO_EVENT_WORLDS_V188.includes(world.id) ? 'licensed-world-no-event' : 'franchise-world';
    return Object.freeze({ classId: later ? 'annex-prequel' : 'annex-heritage', rule, work: world.name, workYear: later || null, dateConfirmed: Boolean(later) });
  }
  // A frontier site (bible §25) named after a franchise world, e.g. `world-33-acheron-lv-426-prime`.
  const parent = world?.provenance === 'frontier-adaptation'
    ? (worlds || []).find(entry => FRANCHISE_PROVENANCE.has(entry.provenance) && !MISSION_NO_EVENT_WORLDS_V188.includes(entry.id) && slug(world.id).startsWith(slug(entry.id) + '-')) : null;
  if (parent) return Object.freeze({ classId: MISSION_PREQUEL_WORLDS_V188[parent.id] ? 'annex-prequel' : 'annex-heritage', rule: 'frontier-site', work: parent.name,
    workYear: MISSION_PREQUEL_WORLDS_V188[parent.id] || null, dateConfirmed: Boolean(MISSION_PREQUEL_WORLDS_V188[parent.id]) });
  return Object.freeze({ classId: 'campaign', rule: 'project', work: null, workYear: null, dateConfirmed: false });
}
export const isAnnexClassV188 = classId => typeof classId === 'string' && classId.startsWith('annex-');
export const missionClassLabelV188 = (classId, language = 'fr') => (MISSION_CLASS_LABELS_V188[classId] || MISSION_CLASS_LABELS_V188.campaign)[L(language)];
/** Filter of the operations list: `MIRE` = faithful archives, `class:annex` = annexes, any other value = the campaign mode, as before. */
export function campaignMatchesFilterV188(campaign, filter, worlds = []) {
  if (!filter || filter === 'all') return true;
  if (filter === 'MIRE') return classifyMissionV188(campaign, worlds).classId === 'mire-faithful';
  if (filter === 'class:annex') return isAnnexClassV188(classifyMissionV188(campaign, worlds).classId);
  return campaign?.mode === filter;
}
export function missionClassCountsV188(campaigns, worlds = []) {
  const counts = Object.fromEntries(MISSION_CLASS_IDS_V188.map(id => [id, 0]));
  for (const campaign of campaigns || []) counts[classifyMissionV188(campaign, worlds).classId] += 1;
  return Object.freeze(counts);
}

// —— The archive reward (decision A) ——
/** [PROPOSÉ] Paid once, on the first success of a faithful archive, on top of the operation's own pay (unchanged). */
export const MIRE_ARCHIVE_REWARD_V188 = Object.freeze({ credits: 300, research: 6 });
/** True for a faithful archive: finalizeOperation then applies no world, colony or crew-quest consequence. */
export const mireArchiveIsolatedV188 = campaignId => Object.hasOwn(MIRE_FAITHFUL_CAMPAIGNS_V188, typeof campaignId === 'string' ? campaignId : campaignId?.id);

/** `storyCampaignV188.mireArchivesV188`: { [campaignId]: { credits, research } }; absent from older saves. */
export function normalizeMireArchivesV188(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = {};
  for (const id of Object.keys(MIRE_FAITHFUL_CAMPAIGNS_V188)) {
    const entry = raw[id];
    if (!entry || typeof entry !== 'object') continue;
    const credits = Math.floor(Number(entry.credits)), research = Math.floor(Number(entry.research));
    if (Number.isFinite(credits) && Number.isFinite(research)) out[id] = { credits: Math.max(0, Math.min(99999, credits)), research: Math.max(0, Math.min(9999, research)) };
  }
  return Object.keys(out).length ? out : null;
}
export const mireArchiveRewardedV188 = (save, campaignId) => Boolean(normalizeMireArchivesV188(save?.storyCampaignV188?.mireArchivesV188)?.[campaignId]);

/** Mutates the candidate save. Pays the reward once (success, faithful archive, not yet paid); returns what was paid or null. */
export function applyMireArchiveRewardV188(save, { success = false, campaignId = null } = {}) {
  if (!success || !save || !mireArchiveIsolatedV188(campaignId) || !lastChapter(campaignId) || mireArchiveRewardedV188(save, campaignId)) return null;
  const story = save.storyCampaignV188 && typeof save.storyCampaignV188 === 'object' ? save.storyCampaignV188 : null;
  const resources = save.galaxy?.resources;
  if (!story || !resources || typeof resources !== 'object') return null;
  const reward = MIRE_ARCHIVE_REWARD_V188;
  resources.credits = Math.round((Number(resources.credits) || 0) + reward.credits);
  resources.research = Math.round((Number(resources.research) || 0) + reward.research);
  story.mireArchivesV188 = { ...(normalizeMireArchivesV188(story.mireArchivesV188) || {}), [campaignId]: { credits: reward.credits, research: reward.research } };
  return Object.freeze({ campaignId, credits: reward.credits, research: reward.research });
}
export function mireArchiveRewardTextV188(paid, language = 'fr') {
  if (!paid) return '';
  const archive = MIRE_FAITHFUL_CAMPAIGNS_V188[paid.campaignId], lang = L(language);
  return lang === 'en'
    ? `${archive.sheet.en} Campaign: +${paid.credits} credits, +${paid.research} research (first completion).`
    : `${archive.sheet.fr} Campagne : +${paid.credits} crédits, +${paid.research} recherche (première réussite).`;
}
/** Short line of the operation plan for a faithful archive. */
export function mireArchivePlanNoticeV188(save, campaignId, language = 'fr') {
  if (!mireArchiveIsolatedV188(campaignId)) return '';
  const paid = mireArchiveRewardedV188(save, campaignId), r = MIRE_ARCHIVE_REWARD_V188, entry = MIRE_FAITHFUL_CAMPAIGNS_V188[typeof campaignId === 'string' ? campaignId : campaignId?.id];
  if (entry.chapters && !lastChapter(entry.archive + '-' + entry.chapter)) return L(language) === 'en'
    ? `MIRE archive after ${entry.work}: chapter ${entry.chapter} of ${entry.chapters}, played apart from the campaign. The archive is filed, and paid once, at the last chapter.`
    : `Archive MIRE d’après ${entry.work} : chapitre ${entry.chapter} sur ${entry.chapters}, joué à part de la campagne. L’archive est versée au dossier, et payée une seule fois, au dernier chapitre.`;
  return L(language) === 'en'
    ? (paid ? 'MIRE archive: already filed; a replay pays only the operation.' : `MIRE archive: played apart from the campaign. First completion: +${r.credits} credits, +${r.research} research and the archive sheet; nothing else is brought back.`)
    : (paid ? 'Archive MIRE : déjà versée au dossier ; une relecture ne paie que l’opération.' : `Archive MIRE : jouée à part de la campagne. Première réussite : +${r.credits} crédits, +${r.research} recherche et la fiche d’archive ; rien d’autre n’en revient.`);
}
