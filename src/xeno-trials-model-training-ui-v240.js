import { renderXenoTrialsAdvancedTrainingBoardV235, readXenoTrialsAdvancedTrainingSelectionV235 } from './xeno-trials-advanced-training-ui-v235.js';
import { getXenoTrialsModelTrainingSelectionV240, getModelTrainingMarkerV240,
  normalizeXenoTrialsModelTrainingMarksV240 } from './xeno-trials-model-training-v240.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

/** Existing relay selectors keep their V235 contract. Only the learner model
 * and the explicit dummy setting are used by the model course. */
export function readXenoTrialsAdvancedTrainingSelectionV240(container = {}) {
  const value = readXenoTrialsAdvancedTrainingSelectionV235(container);
  const dummy = typeof container?.querySelector === 'function'
    ? container.querySelector('[data-xt-advanced-selection="modelDummy"]')?.value : container?.modelDummy;
  return dummy === undefined ? value : { ...value, modelDummy: dummy };
}

export function renderXenoTrialsModelTrainingCardV240(profile, selection = {}) {
  const answer = getXenoTrialsModelTrainingSelectionV240(profile, readXenoTrialsAdvancedTrainingSelectionV240(selection));
  const course = answer.curriculum;
  const member = answer.catalog.find(row => row.value === answer.selection?.player0);
  const marker = member && getModelTrainingMarkerV240(member.id, member.variant);
  const cleared = marker && normalizeXenoTrialsModelTrainingMarksV240(profile?.modelTrainingClearedV240).includes(marker);
  const status = cleared ? 'complete' : answer.available ? 'available' : 'locked';
  const reason = answer.reason === 'owned-fighter-required' ? 'Aucun modèle possédé n’est disponible. Acquérez un spécimen dans le registre.'
    : answer.reason === 'native-dummy-required' ? 'Choisissez le miroir pédagogique ou un second opérateur local.'
      : 'Choisissez un spécimen possédé pour charger son propre parcours de maîtrise.';
  return `<article class="xt-program-card xt-advanced-card-v234" data-xt-advanced-card="model-mastery" data-xt-advanced-state="${status}" aria-labelledby="xt-model-training-title-v240">
    <header><h3 id="xt-model-training-title-v240">${escape(course?.title || 'Maîtrise du modèle')}</h3><span>${cleared ? 'VALIDÉ' : answer.available ? 'DISPONIBLE' : 'INDISPONIBLE'}</span></header>
    <p>${escape(course?.briefing || reason)}</p>
    ${course ? `<ol>${course.exercises.map(exercise => `<li data-xt-model-exercise="${escape(exercise.id)}">${escape(exercise.objective)}</li>`).join('')}</ol>` : ''}
    ${course ? `<p>Signature propre au modèle : ${escape(course.exercises.find(exercise => exercise.id === 'model-signature').title)}. ${course.exercises.some(e=>e.id==='flight-dive')
      ? answer.selection.modelDummy === 'local' ? 'Le second opérateur pilote le miroir en vol.' : 'Le miroir reste en vol stationnaire pendant le piqué.'
      : answer.selection.modelDummy === 'local' ? 'Le second opérateur contrôle le miroir et prépare la lourde de défense.' : 'Le miroir reste une cible de contact puis approche et prépare sa lourde pendant l’exercice de défense.'}</p>` : ''}
    <p>La validation appartient à ce modèle et à sa palette. Aucune prime de combat n’est accordée.</p>
    <button type="button" class="button primary" data-xt-advanced-start="model-mastery"${answer.available ? '' : ' disabled'}>${cleared ? 'REPRENDRE CE MODÈLE' : 'COMMENCER CE MODÈLE'}</button>
  </article>`;
}

/** One selected model course plus the seven existing workshops. A catalogue
 * projection does not create or display 202 completion certificates. */
export function renderXenoTrialsAdvancedTrainingBoardV240(profile, selection = {}) {
  const value = readXenoTrialsAdvancedTrainingSelectionV240(selection);
  const dummy = ['coach', 'local'].includes(value.modelDummy) ? value.modelDummy : 'coach';
  const dummyField = `<label>Miroir du parcours de maîtrise<select name="modelDummy" data-xt-advanced-selection="modelDummy"><option value="coach"${dummy === 'coach' ? ' selected' : ''}>Miroir pédagogique</option><option value="local"${dummy === 'local' ? ' selected' : ''}>Second opérateur local</option></select></label><p>La maîtrise utilise le spécimen engagé ci-dessus et son miroir exact. Le partenaire de relève et la confrontation lourde concernent les autres ateliers.</p>`;
  const oldBoard = renderXenoTrialsAdvancedTrainingBoardV235(profile, value);
  return oldBoard.replace('</form>', `${dummyField}</form>`)
    .replace('<div class="xt-program-grid xt-advanced-grid-v234">',
      `<div class="xt-program-grid xt-advanced-grid-v234">${renderXenoTrialsModelTrainingCardV240(profile, value)}`);
}
