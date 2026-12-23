// V188 bible §16.1, §38.12 — reading a script nobody speaks, with a confidence index. Pure rules, no import.
// A mural can be left as soon as its general sense is read; staying raises the confidence. The star map is read by the android:
// every blow taken by the squad makes it lose signs. The index is kept in the mission's record. Every number is [PROPOSÉ].
const F = Object.freeze;
export const DECIPHER_RULES_V188 = F({ quick: 52, full: 91, longer: 2.4, map: 88, hit: 9, floor: 34, low: 60, high: 80 });
const HOLDS = F({ 'builders-3-2-fresques': F(['m1', 'm2', 'm3']) }), MAPS = F({ 'builders-1-4-pilote': 'map' });
export const isDecipherHoldV188 = (missionId, key) => Boolean(HOLDS[missionId]?.includes(key));
export const isDecipherMapV188 = (missionId, key) => MAPS[missionId] === key;
/** `value`: 1 once the general sense is read, up to `longer` when the reading is complete. */
export const decipherConfidenceV188 = value => Math.round(value <= 1 ? DECIPHER_RULES_V188.quick * Math.max(0, value) : DECIPHER_RULES_V188.quick + (DECIPHER_RULES_V188.full - DECIPHER_RULES_V188.quick) * Math.min(1, (value - 1) / (DECIPHER_RULES_V188.longer - 1)));
export const decipherMapConfidenceV188 = hits => Math.max(DECIPHER_RULES_V188.floor, DECIPHER_RULES_V188.map - DECIPHER_RULES_V188.hit * Math.max(0, hits));
/** Index of a mission from the counts of its progress, or null when nothing was read. */
export function decipherIndexV188(missionId, counts = {}) {
  const keys = HOLDS[missionId] || (MAPS[missionId] ? [MAPS[missionId]] : []), read = keys.map(key => counts[`read-${key}`]).filter(Number.isFinite);
  return keys.length && read.length === keys.length ? Math.round(read.reduce((sum, value) => sum + value, 0) / read.length) : null;
}
const NOTES = F({
  'builders-1-4-pilote': F({ low: F({ fr: 'Il a perdu trop de signes pour jurer que ce monde est encore vivant.', en: 'He lost too many signs to swear that world is still alive.' }), high: F({ fr: 'Un quatrième signe accompagne le monde vert : celui des ampoules.', en: 'A fourth sign goes with the green world: that of the urns.' }) }),
  'builders-3-2-fresques': F({ low: F({ fr: 'Il n’est pas sûr de l’ordre des trois scènes.', en: 'He is not certain of the order of the three scenes.' }), high: F({ fr: 'Entre « revenir » et « finir », un petit signe : « si ».', en: 'Between "return" and "finish", one small sign: "if".' }) })
});
/** The debriefing says the index really reached, and what it allows. Without a record (older save) the text is untouched. */
export function decipherDebriefV188(missionId, text, record, language = 'fr') {
  const index = record?.confidence, note = NOTES[missionId]; if (!note || !Number.isFinite(index) || !text) return text;
  const said = text.replace(language === 'en' ? /confidence: \d+%/ : /traduction : \d+ %/, language === 'en' ? `confidence: ${index}%` : `traduction : ${index} %`), extra = index < DECIPHER_RULES_V188.low ? note.low : index >= DECIPHER_RULES_V188.high ? note.high : null;
  return extra ? `${said} ${extra[language === 'en' ? 'en' : 'fr']}` : said;
}
