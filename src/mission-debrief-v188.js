// V188 mission debrief: what the extraction screen and the mission log show is
// what the hub actually paid, once. Pure helpers shared by app.js and the engine.

export const DEBRIEF_REWARD_KEYS_V188 = Object.freeze(['credits', 'alloy', 'research', 'pathogen']);

const round = value => Math.round((Number(value) || 0) * 100) / 100;

/** Strategic resources gained between two resource records (only the reward keys). */
export function paidRewardsV188(before = {}, after = {}) {
  return Object.fromEntries(DEBRIEF_REWARD_KEYS_V188.map(key => [key, Math.max(0, round((Number(after?.[key]) || 0) - (Number(before?.[key]) || 0)))]));
}

/**
 * One line naming the payment. French is the source text; the English catalog
 * carries the same template, so both languages read the real amounts.
 */
export function paidRewardsLineV188(paid, language = 'fr') {
  if (!paid) return '';
  const value = key => round(paid[key]);
  return language === 'en'
    ? `Paid to the Tantalus: +${value('credits')} CR, +${value('alloy')} alloy, +${value('research')} R&D, +${value('pathogen')} pathogen`
    : `Versé au Tantalus : +${value('credits')} CR, +${value('alloy')} alliage, +${value('research')} R&D, +${value('pathogen')} pathogène`;
}

// Owner decision 2026-11-23, round 4 (P-6): fuel has a visible source, built like the supplies return.
// [PROPOSÉ] each successful mission brings back 2 fuel (a sortie on Cocyte costs 4, so a success nets -2 and
// a failed sortie -4); the return never fills the tanks above 64, the starting stock. Purchases at the
// Asphodèle market are not capped by this rule.
export const MISSION_FUEL_RETURN_V188 = Object.freeze({ mission: 2, cap: 64 });
/** Adds returned fuel to `galaxy.resources.fuel`, up to the return cap. Returns what was actually stored. */
export function addMissionFuelV188(save, amount = MISSION_FUEL_RETURN_V188.mission) {
  const resources = save?.galaxy?.resources;
  if (!resources || !(amount > 0) || !Number.isFinite(Number(resources.fuel))) return 0;
  const before = Number(resources.fuel);
  if (before >= MISSION_FUEL_RETURN_V188.cap) return 0;
  resources.fuel = Math.max(0, Math.min(MISSION_FUEL_RETURN_V188.cap, round(before + amount)));
  return round(resources.fuel - before);
}
/** The fuel return of one resolved operation: a success pays it, a failure pays nothing. */
export function applyMissionFuelReturnV188(save, { success } = {}) {
  return success === true ? addMissionFuelV188(save, MISSION_FUEL_RETURN_V188.mission) : 0;
}
/** One debrief fragment naming the fuel brought back (empty when none). */
export function missionFuelLineV188(amount, language = 'fr') {
  return amount > 0 ? (language === 'en' ? ` · +${amount} fuel recovered on the mission` : ` · +${amount} carburant récupéré en mission`) : '';
}
/** Where fuel comes from, for the Command table and the launch refusal (FR/EN). */
export function missionFuelSourcesTextV188(language = 'fr') {
  const { mission, cap } = MISSION_FUEL_RETURN_V188;
  return language === 'en'
    ? `Fuel: +${mission} per successful mission (cells recovered in the field), up to ${cap} in the tanks; the Asphodèle market sells fuel cells. Every sortie and every jump spend some.`
    : `Carburant : +${mission} par mission réussie (cellules récupérées sur le terrain), jusqu’à ${cap} dans les réservoirs ; le marché d’Asphodèle vend des cellules. Chaque sortie et chaque saut en consomment.`;
}

/** The command journal logs an operation result under its campaign id; show the campaign name. */
export function strategyLogTitleV188(entry, campaigns = []) {
  return campaigns.find(campaign => campaign.id === entry?.title)?.name || entry?.title || '';
}

/**
 * Launch binds its deployment record after the strategic clock ran. The galaxy
 * simulation rebuilds the save root in place (every nested record is a fresh
 * copy), so the operation beginOperation returned may no longer be the one the
 * save holds. Returns the deployment bound to the live operation record; the
 * level seed and signature written on it are what the debrief validates.
 */
export function rebindDeploymentOperationV188(deployment, save) {
  const live = save?.strategy?.currentOperation;
  if (!deployment?.operation || !live || live === deployment.operation || live.id !== deployment.operation.id) return deployment;
  return { ...deployment, operation: live };
}
