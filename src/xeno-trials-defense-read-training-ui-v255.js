import { renderXenoTrialsAdvancedTrainingBoardV254, readXenoTrialsAdvancedTrainingSelectionV254 }
  from './xeno-trials-crossup-defense-training-ui-v254.js';
import { getXenoTrialsDefenseReadLessonV255, getXenoTrialsDefenseReadCatalogV255, getXenoTrialsDefenseReadConfigV255 }
  from './xeno-trials-defense-read-training-v255.js';
import { getXenoTrialsHudNameV253 } from './xeno-trials-hud-names-v253.js';
import { currentLanguageV185 } from './i18n-v185.js';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export function readXenoTrialsAdvancedTrainingSelectionV255(container = {}) {
  const selection = readXenoTrialsAdvancedTrainingSelectionV254(container);
  for (const field of ['readFighter', 'readPartner']) {
    const value = typeof container?.querySelector === 'function'
      ? container.querySelector(`[data-xt-advanced-selection="${field}"]`)?.value : container?.[field];
    if (value !== undefined) selection[field] = value;
  }
  return selection;
}

export function renderXenoTrialsAdvancedTrainingBoardV255(profile, supplied = {}, language = currentLanguageV185()) {
  const t = (fr, en) => language === 'en' ? en : fr;
  const course = getXenoTrialsDefenseReadLessonV255(language);
  const selection = readXenoTrialsAdvancedTrainingSelectionV255(supplied);
  const catalog = getXenoTrialsDefenseReadCatalogV255(profile);
  const available = Boolean(getXenoTrialsDefenseReadConfigV255(profile, selection));
  const cleared = profile?.advancedTrainingClearedV234?.includes(course.id);
  const local = selection.readPartner === 'local';
  const options = catalog.map(row => {
    const variant = row.variant === 'grey' ? t(' · gris', ' · grey') : row.variant === 'purple' ? t(' · violet', ' · purple') : '';
    const selected = row.value === (selection.readFighter ?? catalog[0].value);
    return `<option value="${escape(row.value)}"${selected ? ' selected' : ''}>${escape(getXenoTrialsHudNameV253(row.id, language) + variant)}</option>`;
  }).join('');
  const fields = `<div class="xt-exhibition-settings-v232" data-i18n-skip>
    <label>${course.title} · ${t('Spécimen', 'Specimen')}<select name="readFighter" data-xt-advanced-selection="readFighter"${catalog.length ? '' : ' disabled'}>${options}</select></label>
    <label>${course.title} · ${t('Partenaire', 'Partner')}<select name="readPartner" data-xt-advanced-selection="readPartner">
      <option value="coach"${local ? '' : ' selected'}>${t('Miroir pédagogique', 'Mirror coach')}</option>
      <option value="local"${local ? ' selected' : ''}>${t('Second opérateur local', 'Local second operator')}</option>
    </select></label>
  </div>`;
  const role = local
    ? t('Second opérateur, venez au contact. Tenez la garde debout et sautez sur place, dans l’ordre de votre choix. Relâchez tout après chaque touche, puis ripostez en basse.',
      'Second operator, move close. Stand guard and jump in place in either order. Release all controls after each hit, then counter with a low strike.')
    : t('Avancez de quelques pas pour provoquer le saut. Attendez sur place pour provoquer la garde. Le miroir essaiera ensuite l’autre sortie.',
      'Walk forward to draw a jump. Wait in place to draw a standing guard. The mirror will then try the other escape.');
  const card = `<article class="xt-program-card xt-advanced-card-v234" data-xt-advanced-card="${course.id}" data-xt-advanced-state="${cleared ? 'complete' : available ? 'available' : 'locked'}" aria-labelledby="xt-read-title-v255" data-i18n-skip>
    <header><h3 id="xt-read-title-v255">${course.title}</h3><span>${cleared ? t('VALIDÉ', 'CLEARED') : available ? t('DISPONIBLE', 'AVAILABLE') : t('INDISPONIBLE', 'LOCKED')}</span></header>
    <p>${course.briefing}</p><ol>${course.objectives.map(text => `<li>${text}</li>`).join('')}</ol><p>${role}</p>
    ${available ? '' : `<p class="xt-advanced-lock-v234">${t('Choisissez un miroir capable de sauter et terminez toute évaluation en cours.', 'Choose a mirror that can jump and finish any pending evaluation.')}</p>`}
    <button type="button" class="button primary" data-xt-advanced-start="${course.id}"${available ? '' : ' disabled'}>${cleared ? t('REPRENDRE L’ATELIER', 'REPLAY DRILL') : t('COMMENCER L’ATELIER', 'START DRILL')}</button>
  </article>`;
  const grid = '<div class="xt-program-grid xt-advanced-grid-v234">';
  return renderXenoTrialsAdvancedTrainingBoardV254(profile, selection).replace('</form>', `${fields}</form>`)
    .replace(grid, grid + card);
}
