import { renderXenoTrialsAdvancedTrainingBoardV246, readXenoTrialsAdvancedTrainingSelectionV246 }
  from './xeno-trials-assist-punish-training-ui-v246.js';
import { XENO_TRIALS_PROJECTILE_DEFENSE_V247, getXenoTrialsProjectileDefenseSelectionV247 }
  from './xeno-trials-projectile-defense-training-v247.js';
const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export function readXenoTrialsAdvancedTrainingSelectionV247(container = {}) {
  const value = readXenoTrialsAdvancedTrainingSelectionV246(container);
  const selected = typeof container?.querySelector === 'function'
    ? container.querySelector('[data-xt-advanced-selection="projectileDefenseDummy"]')?.value : container?.projectileDefenseDummy;
  if (selected !== undefined) value.projectileDefenseDummy = selected;
  return value;
}
export function renderXenoTrialsAdvancedTrainingBoardV247(profile, supplied = {}) {
  const value = readXenoTrialsAdvancedTrainingSelectionV247(supplied);
  const answer = getXenoTrialsProjectileDefenseSelectionV247(profile, value), entry = XENO_TRIALS_PROJECTILE_DEFENSE_V247;
  const cleared = profile?.advancedTrainingClearedV234?.includes(entry.id), dummy = value.projectileDefenseDummy === 'local' ? 'local' : 'coach';
  const field = `<label>Opérateur de la ligne de tir<select name="projectileDefenseDummy" data-xt-advanced-selection="projectileDefenseDummy"><option value="coach"${dummy === 'coach' ? ' selected' : ''}>Opérateur pédagogique</option><option value="local"${dummy === 'local' ? ' selected' : ''}>Second opérateur local</option></select></label>`;
  const reason = answer.reason === 'owned-warrior-spitter-required'
    ? 'Le relevé exige les autorisations permanentes du Warrior et du Spitter. L’enquête « Le spectre acide » ou le recrutement du Spitter ouvrent cet accès.'
    : 'Choisissez Warrior comme spécimen engagé pour ce relevé contre Spitter.';
  const card = `<article class="xt-program-card xt-advanced-card-v234" data-xt-advanced-card="${entry.id}" data-xt-advanced-state="${cleared ? 'complete' : answer.available ? 'available' : 'locked'}" aria-labelledby="xt-projectile-defense-title-v247"><header><h3 id="xt-projectile-defense-title-v247">${escape(entry.title)}</h3><span>${cleared ? 'VALIDÉ' : answer.available ? 'DISPONIBLE' : 'INDISPONIBLE'}</span></header><p>${escape(answer.available ? entry.briefing : reason)}</p><ol>${entry.objectives.map(objective => `<li>${escape(objective)}</li>`).join('')}</ol><p>${dummy === 'local'
    ? 'Le second opérateur garde le Spitter à distance, projette une première fois avec Spécial, puis attend votre relâchement avant la seconde projection.'
    : 'L’opérateur pédagogique maintient la distance et émet deux projections avec les commandes du Spitter. Observez le départ du second tir pour sauter.'} Aucune prime de combat. Un nouvel essai rouvre une affectation ordinaire ; les ressources restent celles du combat.</p><button type="button" class="button primary" data-xt-advanced-start="${entry.id}"${answer.available ? '' : ' disabled'}>${cleared ? 'REPRENDRE LE RELEVÉ' : 'COMMENCER LE RELEVÉ'}</button></article>`;
  return renderXenoTrialsAdvancedTrainingBoardV246(profile, value).replace('</form>', `${field}</form>`)
    .replace('<div class="xt-program-grid xt-advanced-grid-v234">', `<div class="xt-program-grid xt-advanced-grid-v234">${card}`);
}
