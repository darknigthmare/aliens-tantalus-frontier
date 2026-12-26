// V188 spec 015 T025 — the local contracts live while the ship travels. After a trip, the contract that was left
// waiting longest around Cocyte is pressing (two after a long trip): it is reported on waking, marked on the boards
// of Port-Méridien and Asphodèle, and pays more once. Not answered before the next trip, somebody else took it: no
// penalty. Never a new mission, never a lock: only contracts the player can already launch. Values are [PROPOSÉ].
import { voyageStateV188 } from './voyage-v188.js';
import { COLONY_CONTRACTS_V188, COLONY_NAMES_EN_V188, colonyLockReasonV188, colonyContractCountV188 } from './colony-missions-v188.js';
import { ASPHODELE_CONTRACTS_V188, ASPHODELE_CONTRACT_NAMES_EN_V188, asphodeleMissionLockReasonV188, contractCountV188 } from './asphodele-missions-v188.js';
import { addColonySuppliesV188, COLONY_SUPPLY_RETURNS_V188, COLONY_WORLD_ID_V188 } from './colony-reconstruction-v188.js';

export const CONTRACT_DRIFT_RULES_V188 = Object.freeze({ minDays: 5, longDays: 15, stability: 2 });
const L = language => language === 'en' ? 'en' : 'fr';
const TEXT = Object.freeze({
  report: { fr: 'Demande pressante arrivée pendant le trajet : {name}.', en: 'Pressing request received during the trip: {name}.' },
  gone: { fr: 'Sans réponse de votre part, une autre équipe s’en est chargée : {name}.', en: 'With no answer from you, another team took it: {name}.' },
  mark: { fr: 'DEMANDE PRESSANTE', en: 'PRESSING REQUEST' },
  paid: { fr: 'Demande pressante honorée : vivres et stabilité en plus pour Port-Méridien.', en: 'Pressing request answered: extra supplies and stability for Port-Méridien.' }
});
const ENTRIES = Object.freeze([
  ...COLONY_CONTRACTS_V188.map(entry => ({ entry, en: COLONY_NAMES_EN_V188[entry.id], locked: save => colonyLockReasonV188(save, entry.id), count: save => colonyContractCountV188(save, entry.colonyContractV188) })),
  ...ASPHODELE_CONTRACTS_V188.map(entry => ({ entry, en: ASPHODELE_CONTRACT_NAMES_EN_V188[entry.id], locked: save => asphodeleMissionLockReasonV188(save, entry.id), count: save => contractCountV188(save, entry.stationContractV188) }))
]);
const nameOf = (id, lang) => { const row = ENTRIES.find(item => item.entry.id === id); return row ? (lang === 'en' && row.en) || row.entry.name : ''; };

export const pressingContractsV188 = save => voyageStateV188(save).pressing?.ids || [];
export const contractPressingV188 = (save, id) => pressingContractsV188(save).includes(id);
export const pressingMarkV188 = (save, id, language) => contractPressingV188(save, id) ? ` · ${TEXT.mark[L(language)]}` : '';

/** Once per arrival, on the candidate save. True when the pressing contracts changed. */
export function driftContractsV188(save) {
  const state = voyageStateV188(save), arrival = state.lastArrival;
  if (!arrival || state.pressing?.jump === state.jumps || arrival.days < CONTRACT_DRIFT_RULES_V188.minDays) return false;
  const before = state.pressing?.ids || [];
  // Fewest completions first, then a rotation by jump so that the same request does not come back in a row.
  const open = ENTRIES.map((row, index) => ({ id: row.entry.id, count: row.count(save), turn: (index * 5 + state.jumps * 3) % ENTRIES.length, locked: row.locked(save) }))
    .filter(row => !row.locked && !before.includes(row.id)).sort((a, b) => a.count - b.count || a.turn - b.turn);
  const ids = open.slice(0, arrival.days >= CONTRACT_DRIFT_RULES_V188.longDays ? 2 : 1).map(row => row.id);
  if (!ids.length && !before.length) return false;
  save.voyageV188 = { ...state, pressing: { jump: state.jumps, ids, gone: before } };
  return true;
}
/** Lines added to ARGOS's watch report. */
export function pressingReportLinesV188(save, language = 'fr') {
  const lang = L(language), state = voyageStateV188(save), pressing = state.pressing;
  if (!pressing || pressing.jump !== state.jumps) return [];
  return [...pressing.ids.map(id => TEXT.report[lang].replace('{name}', nameOf(id, lang))), ...pressing.gone.map(id => TEXT.gone[lang].replace('{name}', nameOf(id, lang)))];
}
/** A pressing contract answered pays its extra once. Returns the text to show, or null. */
export function applyPressingContractResultV188(save, { success = false, campaignId = null } = {}, language = 'fr') {
  if (!success || !contractPressingV188(save, campaignId)) return null;
  const state = voyageStateV188(save);
  save.voyageV188 = { ...state, pressing: { ...state.pressing, ids: state.pressing.ids.filter(id => id !== campaignId) } };
  addColonySuppliesV188(save, COLONY_SUPPLY_RETURNS_V188.mission);
  const world = save.galaxy?.worldState?.[COLONY_WORLD_ID_V188];
  if (world && Number.isFinite(world.stability)) world.stability = Math.min(100, world.stability + CONTRACT_DRIFT_RULES_V188.stability);
  return TEXT.paid[L(language)];
}
