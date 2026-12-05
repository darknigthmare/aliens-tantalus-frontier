// V188 — owner decisions of 2026-12-05 on the coherence reviews (story, encounters, universe), the parts that
// are not owned by one existing module. Pure data and rules: no DOM; save writes go through candidates.
import { normalizeStoryCampaignV188, markStoryBeatSeenV188 } from './story-campaign-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';

// —— Q-R4: no save migration; Velez reminds the marine of the M41A at the first departure ——
// Profiles created before the review of 2026-12-05 keep the M4A3 as their equipped weapon (the last entry of
// `player.weaponIds`, save.js `resolveOperationDeployment`). Nothing is migrated: at the first departure where the
// equipped weapon is the M4A3 and the loadout also holds the M41A, Velez says so once. The line is stored
// additively as a story beat (`storyCampaignV188.beatsSeen`), so it never plays twice.
export const VELEZ_M41A_BEAT_V188 = 'beat-velez-m41a-reminder';
export const M4A3_ID_V188 = 'weapon-003-m4a3-service-pistol';
export const M41A_ID_V188 = 'weapon-001-m41a-pulse-rifle';
export const VELEZ_M41A_REMINDER_V188 = Object.freeze({
  title: t('Sergent Velez · avant le départ', 'Sergeant Velez · before departure'),
  text: t('« Echo-9, vous descendez au pistolet ? Le M41A est dans votre dotation. Passez à l’armurerie et prenez-le en main avant de monter dans le dropship. Après, c’est votre peau. »',
    '"Echo-9, you’re going down with a pistol? The M41A is in your loadout. Stop at the armory and take it in hand before you board the dropship. After that, it’s your hide."'),
  options: Object.freeze({ armory: t('PASSER À L’ARMURERIE', 'GO TO THE ARMORY'), depart: t('PARTIR AINSI', 'LEAVE AS IS') })
});
/** True when the reminder is due: M4A3 equipped, M41A in the loadout, never shown. */
export function velezM41aReminderDueV188(save) {
  const ids = Array.isArray(save?.player?.weaponIds) ? save.player.weaponIds : [];
  if (ids.at(-1) !== M4A3_ID_V188 || !ids.includes(M41A_ID_V188)) return false;
  return !normalizeStoryCampaignV188(save?.storyCampaignV188).beatsSeen.includes(VELEZ_M41A_BEAT_V188);
}
/** Records the reminder as heard (candidate save). True when it changed. */
export const markVelezM41aReminderV188 = save => markStoryBeatSeenV188(save, VELEZ_M41A_BEAT_V188);
export const velezM41aReminderTextV188 = (language = 'fr') => Object.freeze({ title: VELEZ_M41A_REMINDER_V188.title[L(language)],
  text: VELEZ_M41A_REMINDER_V188.text[L(language)], armory: VELEZ_M41A_REMINDER_V188.options.armory[L(language)], depart: VELEZ_M41A_REMINDER_V188.options.depart[L(language)] });

// —— IF-04: the toast of a crisis cleared on the ship, in the crew's words ——
export const HUB_CRISIS_CLEARED_TOAST_V188 = t('Pont sécurisé. Les équipes de quart reprennent leurs postes.', 'Deck secured. The watch crews return to their stations.');

// —— R-10: a destroyed place stays destroyed (bible §21.2 rule 4) ——
// Hadley's Hope (Acheron / LV-426) was destroyed in 2179 when the atmosphere processor blew (Aliens, 1986). In 2204
// the world sheet no longer shows a live population there: the colony is a destroyed, abandoned site. The world's
// simulated state (save) is not migrated; only what the player reads changes.
export const DESTROYED_SITES_V188 = Object.freeze({
  'world-01-acheron-lv-426': Object.freeze({
    year: 2179,
    population: t('AUCUNE · DÉTRUITE EN 2179', 'NONE · DESTROYED IN 2179'),
    note: t('Site abandonné : la colonie de Hadley’s Hope a été détruite en 2179, quand le processeur atmosphérique a explosé. Personne n’y vit plus.',
      'Abandoned site: the Hadley’s Hope colony was destroyed in 2179, when the atmosphere processor blew. No one lives there any more.')
  })
});
/** The destroyed-site record of a world, or null. */
export const destroyedSiteV188 = worldId => DESTROYED_SITES_V188[String(worldId || '')] || null;
