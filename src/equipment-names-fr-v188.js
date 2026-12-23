// V188 — owner decision of 2026-12-05 (review B, French leftovers): the French player screens (operation plan, mission
// equipment bar) name the two base issue items in French. The record names (content ids, catalogue keys, saves) are
// unchanged; English keeps the record name. Pure module, no DOM.
export const PLAYER_EQUIPMENT_NAMES_FR_V188 = Object.freeze({ 'Motion Tracker': 'Détecteur de mouvement', Medkit: 'Kit médical', 'Hand flare': 'Fusée éclairante' });
/** The player-facing name of an equipment record name in `language` (graded variants keep their « — grade » suffix). */
export function playerEquipmentNameV188(name, language = 'fr') {
  const value = String(name || '');
  if (language === 'en') return value;
  const [base, ...grade] = value.split(' — ');
  return Object.hasOwn(PLAYER_EQUIPMENT_NAMES_FR_V188, base) ? [PLAYER_EQUIPMENT_NAMES_FR_V188[base], ...grade].join(' — ') : value;
}
