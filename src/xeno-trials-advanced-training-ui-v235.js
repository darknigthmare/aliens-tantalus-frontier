import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { getXenoTrialsAssistProfilesV233 } from './xeno-trials-assist-profiles-v233.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V235,
  getXenoTrialsAdvancedTrainingSelectionV235 } from './xeno-trials-advanced-training-v235.js';

const fields = ['player0', 'player1', 'clash'];
const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const hasProjectile = member => Boolean(member && getXenoTrialsAssistProfilesV233(member.id)
  .some(profile => profile.id === 'special'));

/** Only learner choices cross this boundary. In particular no opponent0 is
 * submitted: the timing workshop owns its matching mirror partner. */
export function readXenoTrialsAdvancedTrainingSelectionV235(container = {}) {
  return Object.fromEntries(fields.flatMap(field => {
    const value = typeof container?.querySelector === 'function'
      ? container.querySelector(`[data-xt-advanced-selection="${field}"]`)?.value : container?.[field];
    return value === undefined ? [] : [[field, value]];
  }));
}

function displaySelection(profile, supplied, catalog) {
  const value = readXenoTrialsAdvancedTrainingSelectionV235(supplied);
  const fallback = ['projectile-assist', 'heavy-assist', 'clash-timing'].map(id =>
    getXenoTrialsAdvancedTrainingSelectionV235(id, profile)).find(answer => answer.available)?.selection || {};
  const player0 = catalog.find(member => member.value === value.player0)
    || catalog.find(member => member.value === fallback.player0) || catalog[0];
  const player1 = catalog.find(member => member.value === value.player1)
    || catalog.find(member => member.value === fallback.player1)
    || catalog.find(member => member.id !== player0?.id);
  return { player0: player0?.value || '', player1: player1?.value || '',
    clash: ['timing', 'auto'].includes(value.clash) ? value.clash : 'timing' };
}

function unavailableReason(entry, answer, value, catalog) {
  if (answer.reason === 'owned-fighter-required') return 'Votre registre ne contient aucun spécimen disponible.';
  if (answer.reason === 'owned-partner-required') return 'Deux spécimens possédés différents sont nécessaires pour ce relais.';
  if (answer.reason === 'owned-projectile-partner-required')
    return 'Aucun partenaire possédé ne dispose d’un kit de projection. Cet atelier nécessite son propre projectile ; aucun spécimen ni équipement n’est prêté.';
  if (answer.reason === 'matching-owned-mirror-required') return 'Cet atelier utilise le même modèle possédé pour le partenaire pédagogique.';
  if (answer.reason === 'native-ground-grab-required') return 'Ce modèle ne possède pas une prise au sol compatible avec son propre miroir. Choisissez un modèle possédé dont la paire est admise.';
  if (answer.reason === 'native-jump-and-anti-air-required') return 'Le miroir doit réellement sauter et le spécimen doit disposer de son anti-air natif.';
  if (answer.reason === 'native-parry-punish-required') return 'Cette paire ne permet pas une parade haute suivie de sa légère native dans la fenêtre de réponse.';
  const lead = catalog.find(member => member.value === value.player0), reserve = catalog.find(member => member.value === value.player1);
  if (entry.mode === 'tag' && lead?.id === reserve?.id) return 'Choisissez deux spécimens différents pour le relais.';
  if (entry.profile === 'special' && !hasProjectile(reserve))
    return 'Le partenaire choisi ne projette pas à distance. Sélectionnez un spécimen possédé dont le propre kit dispose d’un projectile.';
  return 'Cette sélection ne permet pas de lancer l’atelier. Choisissez vos spécimens dans le registre.';
}

/** Pure board: owned options and stored completion marks only. Launch,
 * listeners and save transactions belong to the surrounding application. */
export function renderXenoTrialsAdvancedTrainingBoardV235(profile, selection = {}) {
  const catalog = getXenoTrialsExhibitionCatalogV232(profile), value = displaySelection(profile, selection, catalog);
  const completed = new Set(Array.isArray(profile?.advancedTrainingClearedV234) ? profile.advancedTrainingClearedV234 : []);
  const options = field => catalog.length ? catalog.map(member =>
    `<option value="${escape(member.value)}"${value[field] === member.value ? ' selected' : ''}>${escape(member.label)}</option>`).join('')
    : '<option value="">Aucun spécimen disponible</option>';
  const cards = XENO_TRIALS_ADVANCED_TRAINING_V235.map(entry => {
    const answer = getXenoTrialsAdvancedTrainingSelectionV235(entry.id, profile, value);
    const cleared = completed.has(entry.id), state = cleared ? 'complete' : answer.available ? 'available' : 'locked';
    const reason = answer.available ? '' : unavailableReason(entry, answer, value, catalog);
    return `<article class="xt-program-card xt-advanced-card-v234" data-xt-advanced-card="${entry.id}" data-xt-advanced-state="${state}" aria-labelledby="xt-advanced-title-${entry.id}">
      <header><h3 id="xt-advanced-title-${entry.id}">${escape(entry.title)}</h3><span>${cleared ? 'VALIDÉ' : answer.available ? 'DISPONIBLE' : 'INDISPONIBLE'}</span></header>
      <p>${escape(entry.briefing)}</p>
      <ol>${entry.objectives.map(objective => `<li>${escape(objective)}</li>`).join('')}</ol>
      ${reason ? `<p class="xt-advanced-lock-v234">${escape(reason)}</p>` : ''}
      <button type="button" class="button primary" data-xt-advanced-start="${entry.id}"${answer.available ? '' : ' disabled'}>${cleared ? 'REPRENDRE L’ATELIER' : 'COMMENCER L’ATELIER'}</button>
    </article>`;
  }).join('');
  return `<section class="xt-advanced-training-v234" aria-labelledby="xt-advanced-heading-v234">
    <header class="xt-activity-heading"><button type="button" class="button" data-xt-advanced-home>← PROGRAMME</button><h2 id="xt-advanced-heading-v234">ATELIERS AVANCÉS</h2></header>
    <p>Travaillez les relais, le soutien, les confrontations lourdes et la défense avec les spécimens de votre registre. Chaque atelier conserve une validation locale, sans prime de combat.</p>
    <form data-xt-advanced-form aria-describedby="xt-advanced-selection-help-v234">
      <div class="xt-exhibition-settings-v232">
        <label>Spécimen engagé<select name="player0" data-xt-advanced-selection="player0"${catalog.length ? '' : ' disabled'}>${options('player0')}</select></label>
        <label>Partenaire de relève<select name="player1" data-xt-advanced-selection="player1"${new Set(catalog.map(member => member.id)).size < 2 ? ' disabled' : ''}>${options('player1')}</select></label>
        <label>Confrontation lourde<select name="clash" data-xt-advanced-selection="clash"><option value="timing"${value.clash === 'timing' ? ' selected' : ''}>Impulsion au repère</option><option value="auto"${value.clash === 'auto' ? ' selected' : ''}>Séparation automatique</option></select></label>
      </div>
      <p id="xt-advanced-selection-help-v234">Choisissez deux spécimens différents pour les relais. Les ateliers de défense et la confrontation lourde utilisent un miroir possédé du spécimen engagé. Les capacités de saut et les paires de prise restent celles de ce modèle ; le mode automatique concerne la confrontation lourde.</p>
    </form>
    <div class="xt-program-grid xt-advanced-grid-v234">${cards}</div>
    <p role="status" aria-live="polite" data-xt-advanced-status></p>
  </section>`;
}
