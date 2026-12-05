// V188 — RM-4 (owner decision 2026-12-05): the Yautja weapons (`source: 'Yautja archive'` in content-core-v50.js:
// plasma rifle, combi-stick, smart disc, wrist blades and their finishes) leave the main Tantalus armoury. A marine
// armoury does not stock them; they belong to the AVP / Yautja DLC context, which keeps its own pages and saves.
// Save compatibility: a weapon already owned stays owned, listed and equippable; only acquiring a new one is closed.
// Pure module: no DOM, no save mutation.

export const YAUTJA_WEAPON_SOURCE_V188 = 'Yautja archive';
export const YAUTJA_ARMORY_LOCK_V188 = Object.freeze({
  label: 'ARCHIVE YAUTJA · HORS DOTATION',
  title: 'Matériel non humain : hors de la dotation du Tantalus.'
});
/** Whether a weapon entry is one of the Yautja archive weapons. */
export const isYautjaWeaponV188 = item => Boolean(item && item.source === YAUTJA_WEAPON_SOURCE_V188);
const ownedIds = save => Array.isArray(save?.strategy?.inventory?.weaponIds) ? save.strategy.inventory.weaponIds : [];
/** Whether the main armoury lists this weapon: every non-Yautja weapon; a Yautja one only when already owned. */
export function armoryListsWeaponV188(item, save) {
  if (!isYautjaWeaponV188(item)) return true;
  return ownedIds(save).includes(item.id);
}
/** Whether the main armoury may sell it (never for a Yautja weapon). */
export const armorySellsWeaponV188 = item => !isYautjaWeaponV188(item);
