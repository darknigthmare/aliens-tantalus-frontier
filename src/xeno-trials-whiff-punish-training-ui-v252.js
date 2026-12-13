import { renderXenoTrialsAdvancedTrainingBoardV247, readXenoTrialsAdvancedTrainingSelectionV247 }
  from './xeno-trials-projectile-defense-training-ui-v247.js';
import { XENO_TRIALS_WHIFF_V252 as course, getXenoTrialsWhiffConfigV252 } from './xeno-trials-whiff-punish-training-v252.js';

export function readXenoTrialsAdvancedTrainingSelectionV252(container = {}) {
  const selection = readXenoTrialsAdvancedTrainingSelectionV247(container);
  const partner = typeof container?.querySelector === 'function'
    ? container.querySelector('[data-xt-advanced-selection="whiffPartner"]')?.value : container?.whiffPartner;
  if (partner !== undefined) selection.whiffPartner = partner;
  return selection;
}

export function renderXenoTrialsAdvancedTrainingBoardV252(profile, supplied = {}) {
  const choice = readXenoTrialsAdvancedTrainingSelectionV252(supplied);
  const available = Boolean(getXenoTrialsWhiffConfigV252(profile, choice));
  const cleared = profile?.advancedTrainingClearedV234?.includes(course.id);
  const local = choice.whiffPartner === 'local';
  const field = `<label>Partenaire du contre à distance<select name="whiffPartner" data-xt-advanced-selection="whiffPartner">
    <option value="coach"${local ? '' : ' selected'}>Miroir pédagogique</option>
    <option value="local"${local ? ' selected' : ''}>Second opérateur local</option>
  </select></label>`;
  const card = `<article class="xt-program-card xt-advanced-card-v234" data-xt-advanced-card="${course.id}" data-xt-advanced-state="${cleared ? 'complete' : available ? 'available' : 'locked'}" aria-labelledby="xt-whiff-title-v252">
    <header><h3 id="xt-whiff-title-v252">${course.title}</h3><span>${cleared ? 'VALIDÉ' : available ? 'DISPONIBLE' : 'INDISPONIBLE'}</span></header>
    <p>${course.briefing}</p>
    <ol>${course.objectives.map(text => `<li>${text}</li>`).join('')}</ol>
    <p>${local ? 'Le second opérateur approche, engage une frappe lourde à portée et laisse l’ouverture se refermer.'
      : 'Le miroir approche et compte trois temps avant de frapper. Esquivez au signal.'}</p>
    ${available ? '' : '<p class="xt-advanced-lock-v234">Choisissez Warrior, Runner ou Arachnoid dans votre registre et terminez toute évaluation en cours.</p>'}
    <button type="button" class="button primary" data-xt-advanced-start="${course.id}"${available ? '' : ' disabled'}>${cleared ? 'REPRENDRE L’ATELIER' : 'COMMENCER L’ATELIER'}</button>
  </article>`;
  return renderXenoTrialsAdvancedTrainingBoardV247(profile, choice).replace('</form>', `${field}</form>`)
    .replace('<div class="xt-program-grid xt-advanced-grid-v234">', `<div class="xt-program-grid xt-advanced-grid-v234">${card}`);
}
