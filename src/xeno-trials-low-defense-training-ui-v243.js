import { renderXenoTrialsAdvancedTrainingBoardV240, readXenoTrialsAdvancedTrainingSelectionV240 }
  from './xeno-trials-model-training-ui-v240.js';
import { XENO_TRIALS_LOW_DEFENSE_ID_V243, XENO_TRIALS_LOW_DEFENSE_V243,
  getXenoTrialsLowDefenseSelectionV243 } from './xeno-trials-low-defense-training-v243.js';
const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
export function readXenoTrialsAdvancedTrainingSelectionV243(container = {}) {
  const value = readXenoTrialsAdvancedTrainingSelectionV240(container);
  const dummy = typeof container?.querySelector === 'function'
    ? container.querySelector('[data-xt-advanced-selection="defenseDummy"]')?.value : container?.defenseDummy;
  return dummy === undefined ? value : { ...value, defenseDummy: dummy };
}
export function renderXenoTrialsAdvancedTrainingBoardV243(profile, supplied = {}) {
  const value = readXenoTrialsAdvancedTrainingSelectionV243(supplied), answer = getXenoTrialsLowDefenseSelectionV243(profile, value);
  const entry = XENO_TRIALS_LOW_DEFENSE_V243, cleared = profile?.advancedTrainingClearedV234?.includes(entry.id);
  const dummy = value.defenseDummy === 'local' ? 'local' : 'coach';
  const field = `<label>Miroir de garde basse<select name="defenseDummy" data-xt-advanced-selection="defenseDummy"><option value="coach"${dummy === 'coach' ? ' selected' : ''}>Miroir pédagogique</option><option value="local"${dummy === 'local' ? ' selected' : ''}>Second opérateur local</option></select></label>`;
  const reason = answer.reason === 'native-low-punish-required' ? 'Ce modèle n’est pas compatible avec cet exercice.'
    : 'Choisissez un modèle possédé et son miroir exact, puis un miroir pédagogique ou un second opérateur local.';
  const card = `<article class="xt-program-card xt-advanced-card-v234" data-xt-advanced-card="${XENO_TRIALS_LOW_DEFENSE_ID_V243}" data-xt-advanced-state="${cleared ? 'complete' : answer.available ? 'available' : 'locked'}" aria-labelledby="xt-low-defense-title-v243"><header><h3 id="xt-low-defense-title-v243">${escape(entry.title)}</h3><span>${cleared ? 'VALIDÉ' : answer.available ? 'DISPONIBLE' : 'INDISPONIBLE'}</span></header><p>${escape(answer.available ? entry.briefing : reason)}</p><ol>${entry.objectives.map(objective => `<li>${escape(objective)}</li>`).join('')}</ol><p>${dummy === 'local' ? 'Le second opérateur prépare Accroupissement + Légère, puis laisse sa récupération ouverte.' : 'Le miroir approche, puis lance une attaque basse. Bloquez et profitez de sa récupération.'} Aucune prime de combat. En cas d’échec, recommencez explicitement ; aucune ressource n’est rechargée pendant le combat.</p><button type="button" class="button primary" data-xt-advanced-start="${entry.id}"${answer.available ? '' : ' disabled'}>${cleared ? 'REPRENDRE L’ATELIER' : 'COMMENCER L’ATELIER'}</button></article>`;
  return renderXenoTrialsAdvancedTrainingBoardV240(profile, value).replace('</form>', `${field}</form>`)
    .replace('<div class="xt-program-grid xt-advanced-grid-v234">', `<div class="xt-program-grid xt-advanced-grid-v234">${card}`);
}
