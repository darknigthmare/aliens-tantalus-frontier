import { renderXenoTrialsAdvancedTrainingBoardV243, readXenoTrialsAdvancedTrainingSelectionV243 }
  from './xeno-trials-low-defense-training-ui-v243.js';
import { XENO_TRIALS_ASSIST_PUNISH_ID_V246, XENO_TRIALS_ASSIST_PUNISH_V246,
  getXenoTrialsAssistPunishSelectionV246 } from './xeno-trials-assist-punish-training-v246.js';
const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export function readXenoTrialsAdvancedTrainingSelectionV246(container = {}) {
  const value = readXenoTrialsAdvancedTrainingSelectionV243(container);
  for (const key of ['assistPunishDummy', 'assistPunishProfile']) {
    const selected = typeof container?.querySelector === 'function'
      ? container.querySelector(`[data-xt-advanced-selection="${key}"]`)?.value : container?.[key];
    if (selected !== undefined) value[key] = selected;
  }
  return value;
}
export function renderXenoTrialsAdvancedTrainingBoardV246(profile, supplied = {}) {
  const value = readXenoTrialsAdvancedTrainingSelectionV246(supplied), answer = getXenoTrialsAssistPunishSelectionV246(profile, value);
  const entry = XENO_TRIALS_ASSIST_PUNISH_V246, cleared = profile?.advancedTrainingClearedV234?.includes(entry.id);
  const dummy = value.assistPunishDummy === 'local' ? 'local' : 'coach';
  const support = value.assistPunishProfile === 'light' ? 'light' : 'heavy';
  const fields = `<label>Opérateur du soutien<select name="assistPunishDummy" data-xt-advanced-selection="assistPunishDummy"><option value="coach"${dummy === 'coach' ? ' selected' : ''}>Opérateur pédagogique</option><option value="local"${dummy === 'local' ? ' selected' : ''}>Second opérateur local</option></select></label><label>Soutien à consigner<select name="assistPunishProfile" data-xt-advanced-selection="assistPunishProfile"><option value="light"${support === 'light' ? ' selected' : ''}>Soutien rapide · 25 unités</option><option value="heavy"${support === 'heavy' ? ' selected' : ''}>Soutien lourd · 35 unités</option></select></label>`;
  const reason = answer.reason === 'owned-warrior-runner-required'
    ? 'Le protocole exige les autorisations permanentes du Warrior et du Runner.'
    : 'Choisissez Warrior comme spécimen engagé et Runner comme partenaire de relève.';
  const card = `<article class="xt-program-card xt-advanced-card-v234" data-xt-advanced-card="${entry.id}" data-xt-advanced-state="${cleared ? 'complete' : answer.available ? 'available' : 'locked'}" aria-labelledby="xt-assist-punish-title-v246"><header><h3 id="xt-assist-punish-title-v246">${escape(entry.title)}</h3><span>${cleared ? 'VALIDÉ' : answer.available ? 'DISPONIBLE' : 'INDISPONIBLE'}</span></header><p>${escape(answer.available ? entry.briefing : reason)}</p><ol>${entry.objectives.map(objective => `<li>${escape(objective)}</li>`).join('')}</ol><p>${dummy === 'local'
    ? 'Le second opérateur laisse charger votre jauge, puis appelle son Runner avec Soutien. Les commandes de son équipe restent les siennes.'
    : 'L’opérateur pédagogique attend votre jauge et votre récupération, puis engage le Runner avec les commandes de son équipe.'} La jauge de riposte coûte 100 unités. Aucune prime de combat. Un nouvel essai rouvre une affectation ordinaire ; aucune ressource n’est rechargée pendant le relevé.</p><button type="button" class="button primary" data-xt-advanced-start="${XENO_TRIALS_ASSIST_PUNISH_ID_V246}"${answer.available ? '' : ' disabled'}>${cleared ? 'REPRENDRE LE RELEVÉ' : 'COMMENCER LE RELEVÉ'}</button></article>`;
  return renderXenoTrialsAdvancedTrainingBoardV243(profile, value).replace('</form>', `${fields}</form>`)
    .replace('<div class="xt-program-grid xt-advanced-grid-v234">', `<div class="xt-program-grid xt-advanced-grid-v234">${card}`);
}
