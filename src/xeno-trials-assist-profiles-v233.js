import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147, getXenoTrialsAttackStyleV147,
  getXenoTrialsSignatureV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';

/** Original MIRE exhibition choices. These select an existing native action;
 * they grant no move, projectile, caste capability or progression reward. */
export const XENO_TRIALS_ASSIST_PROFILES_V233 = Object.freeze({
  light: Object.freeze({ id: 'light', attackKind: 'light', label: 'Frappe légère', labelEn: 'Light strike',
    meterCost: 25, cooldownTicks: 480, maximumTicks: 156 }),
  heavy: Object.freeze({ id: 'heavy', attackKind: 'heavy', label: 'Frappe lourde', labelEn: 'Heavy strike',
    meterCost: 35, cooldownTicks: 600, maximumTicks: 216 }),
  special: Object.freeze({ id: 'special', attackKind: 'special', label: 'Projectile du spécimen', labelEn: 'Native projectile',
    meterCost: 45, cooldownTicks: 720, maximumTicks: 420 })
});
const projectileStyles = new Set(['acid', 'pulse', 'ground-wave', 'acid-cluster', 'aimed-acid']);
const own = (value, key) => Object.prototype.hasOwnProperty.call(value || {}, key);

export function validateXenoTrialsAssistProfilesV233(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === 2 && ['player', 'opponent'].every(side => own(value, side)
      && own(XENO_TRIALS_ASSIST_PROFILES_V233, value[side])));
}

/** An absent extension stays absent, including canonical V232 replay configs.
 * A malformed selection is normalized to the historical light, never special. */
export function normalizeXenoTrialsAssistProfilesV233(exhibition) {
  if (exhibition?.mode !== 'tag' || exhibition.assists !== true || !own(exhibition, 'assistProfilesV233')) return null;
  const choices = exhibition.assistProfilesV233;
  return Object.fromEntries(['player', 'opponent'].map(side => [side,
    own(XENO_TRIALS_ASSIST_PROFILES_V233, choices?.[side]) ? choices[side] : 'light']));
}

function profileFor(definition, id) {
  const rules = XENO_TRIALS_ASSIST_PROFILES_V233[id];
  const admitted = definition && getXenoTrialsFighterV96(definition.id);
  const identity = admitted?.id === definition?.id && admitted?.profileId === definition?.profileId;
  const style = identity ? getXenoTrialsAttackStyleV147(admitted, rules.attackKind) : null;
  const spec = identity ? getXenoTrialsAttackV147(admitted, rules.attackKind, XENO_TRIALS_ATTACKS_V96[rules.attackKind]) : null;
  const eligible = Boolean(spec && (id !== 'special' || projectileStyles.has(style)));
  // Native animations and trajectories may outlast the original light budget.
  const duration = spec ? spec.startup + spec.active + spec.recovery : 0;
  const flight = id === 'special' && eligible ? spec.projectileSpeed ? spec.reach / spec.projectileSpeed : 1.25 : 0;
  return { ...rules, eligible, style: id === 'special' ? style : 'physical',
    signatureId: id === 'special' && eligible ? getXenoTrialsSignatureV147(admitted)?.id || null : null,
    staminaCost: spec?.cost ?? null,
    maximumTicks: Math.max(rules.maximumTicks, Math.ceil((duration + flight) * 120) + 33),
    evidence: 'original-mire-exhibition-rule', canonExact: false };
}

/** Choices available to this exact admitted specimen, suitable for pre-fight UI. */
export function getXenoTrialsAssistProfilesV233(definition) {
  const fighter = typeof definition === 'string' ? getXenoTrialsFighterV96(definition) : definition;
  return Object.keys(XENO_TRIALS_ASSIST_PROFILES_V233).map(id => profileFor(fighter, id)).filter(profile => profile.eligible);
}

/** Null denotes the untouched V232 path. Ineligible configured specials remain
 * explicit and are denied by readiness; they never silently acquire a weapon. */
export function getXenoTrialsAssistProfileV233(match, side, definition) {
  const selection = normalizeXenoTrialsAssistProfilesV233(match?.config?.exhibitionV232);
  return selection && own(selection, side) ? profileFor(definition, selection[side]) : null;
}
