import { renderXenoTrialsAdvancedTrainingBoardV253, readXenoTrialsAdvancedTrainingSelectionV253 }
  from './xeno-trials-guard-pressure-training-ui-v253.js';
import { XENO_TRIALS_CROSSUP_V254 as course, getXenoTrialsCrossupCatalogV254, getXenoTrialsCrossupConfigV254 }
  from './xeno-trials-crossup-defense-training-v254.js';
import { getXenoTrialsHudNameV253 } from './xeno-trials-hud-names-v253.js';
import { currentLanguageV185 } from './i18n-v185.js';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export function readXenoTrialsAdvancedTrainingSelectionV254(container = {}) {
  const selection = readXenoTrialsAdvancedTrainingSelectionV253(container);
  for (const field of ['crossupFighter', 'crossupPartner']) {
    const value = typeof container?.querySelector === 'function'
      ? container.querySelector(`[data-xt-advanced-selection="${field}"]`)?.value : container?.[field];
    if (value !== undefined) selection[field] = value;
  }
  return selection;
}

export function renderXenoTrialsAdvancedTrainingBoardV254(profile, supplied = {}) {
  const choice = readXenoTrialsAdvancedTrainingSelectionV254(supplied);
  const catalog = getXenoTrialsCrossupCatalogV254(profile);
  const available = Boolean(getXenoTrialsCrossupConfigV254(profile, choice));
  const cleared = profile?.advancedTrainingClearedV234?.includes(course.id);
  const local = choice.crossupPartner === 'local';
  const fields = `<div class="xt-exhibition-settings-v232">
    <label>Retourner sa garde · Spécimen<select name="crossupFighter" data-xt-advanced-selection="crossupFighter"${catalog.length ? '' : ' disabled'}>
      ${catalog.map(row => `<option value="${escape(row.value)}"${row.value === (choice.crossupFighter ?? catalog[0].value) ? ' selected' : ''}>${escape(getXenoTrialsHudNameV253(row.id, currentLanguageV185()))}</option>`).join('')}
    </select></label>
    <label>Retourner sa garde · Partenaire<select name="crossupPartner" data-xt-advanced-selection="crossupPartner">
      <option value="coach"${local ? '' : ' selected'}>Miroir pédagogique</option>
      <option value="local"${local ? ' selected' : ''}>Second opérateur local</option>
    </select></label>
  </div>`;
  const card = `<article class="xt-program-card xt-advanced-card-v234" data-xt-advanced-card="${course.id}" data-xt-advanced-state="${cleared ? 'complete' : available ? 'available' : 'locked'}" aria-labelledby="xt-crossup-title-v254">
    <header><h3 id="xt-crossup-title-v254">${course.title}</h3><span>${cleared ? 'VALIDÉ' : available ? 'DISPONIBLE' : 'INDISPONIBLE'}</span></header>
    <p>${course.briefing}</p>
    <ol>${course.objectives.map(text => `<li>${text}</li>`).join('')}</ol>
    <p>${local ? 'Le second opérateur vient au contact, frappe en légère puis saute en avançant jusqu’à passer derrière vous. Une fois au sol, il revient au contact et frappe en lourde.'
      : 'Le miroir utilise le spécimen choisi pour cet atelier. Seuls les modèles de votre registre capables de franchir leur propre silhouette sont proposés.'}</p>
    ${available ? '' : '<p class="xt-advanced-lock-v234">Sélectionnez un miroir compatible, par exemple le Runner, et terminez toute évaluation en cours.</p>'}
    <button type="button" class="button primary" data-xt-advanced-start="${course.id}"${available ? '' : ' disabled'}>${cleared ? 'REPRENDRE L’ATELIER' : 'COMMENCER L’ATELIER'}</button>
  </article>`;
  const grid = '<div class="xt-program-grid xt-advanced-grid-v234">';
  return renderXenoTrialsAdvancedTrainingBoardV253(profile, choice).replace('</form>', `${fields}</form>`)
    .replace(grid, grid + card);
}
