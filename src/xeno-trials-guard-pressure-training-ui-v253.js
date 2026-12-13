import { renderXenoTrialsAdvancedTrainingBoardV252, readXenoTrialsAdvancedTrainingSelectionV252 }
  from './xeno-trials-whiff-punish-training-ui-v252.js';
import { XENO_TRIALS_PRESSURE_V253 as course, getXenoTrialsPressureConfigV253 } from './xeno-trials-guard-pressure-training-v253.js';

export function readXenoTrialsAdvancedTrainingSelectionV253(container = {}) {
  const selection = readXenoTrialsAdvancedTrainingSelectionV252(container);
  const partner = typeof container?.querySelector === 'function'
    ? container.querySelector('[data-xt-advanced-selection="pressurePartner"]')?.value : container?.pressurePartner;
  if (partner !== undefined) selection.pressurePartner = partner;
  return selection;
}

export function renderXenoTrialsAdvancedTrainingBoardV253(profile, supplied = {}) {
  const choice = readXenoTrialsAdvancedTrainingSelectionV253(supplied);
  const available = Boolean(getXenoTrialsPressureConfigV253(profile, choice));
  const cleared = profile?.advancedTrainingClearedV234?.includes(course.id);
  const local = choice.pressurePartner === 'local';
  const field = `<label>Partenaire de rupture et reprise<select name="pressurePartner" data-xt-advanced-selection="pressurePartner">
    <option value="coach"${local ? '' : ' selected'}>Miroir pédagogique</option>
    <option value="local"${local ? ' selected' : ''}>Second opérateur local</option>
  </select></label>`;
  const card = `<article class="xt-program-card xt-advanced-card-v234" data-xt-advanced-card="${course.id}" data-xt-advanced-state="${cleared ? 'complete' : available ? 'available' : 'locked'}" aria-labelledby="xt-pressure-title-v253">
    <header><h3 id="xt-pressure-title-v253">${course.title}</h3><span>${cleared ? 'VALIDÉ' : available ? 'DISPONIBLE' : 'INDISPONIBLE'}</span></header>
    <p>${course.briefing}</p>
    <ol>${course.objectives.map(text => `<li>${text}</li>`).join('')}</ol>
    <p>${local ? 'Le second opérateur s’approche au contact, tient la garde debout puis revient après la rupture. Dès qu’il a récupéré, il lance une légère en position accroupie.'
      : 'Le miroir encaisse en garde puis revient à portée. Guettez sa réplique après la rupture.'}</p>
    ${available ? '' : '<p class="xt-advanced-lock-v234">Choisissez Warrior, Runner ou Arachnoid dans votre registre et terminez toute évaluation en cours.</p>'}
    <button type="button" class="button primary" data-xt-advanced-start="${course.id}"${available ? '' : ' disabled'}>${cleared ? 'REPRENDRE L’ATELIER' : 'COMMENCER L’ATELIER'}</button>
  </article>`;
  const grid = '<div class="xt-program-grid xt-advanced-grid-v234">';
  return renderXenoTrialsAdvancedTrainingBoardV252(profile, choice).replace('</form>', `${field}</form>`)
    .replace(grid, grid + card);
}
