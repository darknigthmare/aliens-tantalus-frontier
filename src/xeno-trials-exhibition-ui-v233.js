import { buildExhibitionConfigV232, getXenoTrialsExhibitionCatalogV232,
  readXenoTrialsExhibitionSelectionV232, renderXenoTrialsExhibitionFormV232 } from './xeno-trials-exhibition-ui-v232.js';
import { getXenoTrialsAssistProfilesV233 } from './xeno-trials-assist-profiles-v233.js';

const extraFields = ['assistPlayer', 'assistOpponent', 'clash'];
const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function readXenoTrialsExhibitionSelectionV233(source = {}) {
  const value = readXenoTrialsExhibitionSelectionV232(source);
  for (const field of extraFields) {
    const entry = typeof source?.querySelector === 'function'
      ? source.querySelector(`[data-xt-exhibition="${field}"]`)?.value : source[field];
    if (entry !== undefined) value[field] = entry;
  }
  return value;
}

/** An unextended choice retains the exact V232 configuration. New profiles
 * select an admitted reserve's own action; they do not lend another kit. */
export function buildExhibitionConfigV233(source, state) {
  const value = readXenoTrialsExhibitionSelectionV233(source);
  const config = buildExhibitionConfigV232(value, state);
  if (!config) return null;
  if (config.exhibitionV232.assists) {
    const choices = {};
    for (const side of ['player', 'opponent']) {
      const id = value[side === 'player' ? 'assistPlayer' : 'assistOpponent'] ?? 'light';
      const partner = config.exhibitionV232[`${side}Team`][1];
      if (!getXenoTrialsAssistProfilesV233(partner.id).some(profile => profile.id === id)) return null;
      choices[side] = id;
    }
    if (Object.values(choices).some(id => id !== 'light')) config.exhibitionV232.assistProfilesV233 = choices;
  }
  const clash = value.clash ?? 'off';
  if (!['off', 'timing', 'auto'].includes(clash)) return null;
  if (clash !== 'off') config.exhibitionV232.clashV233 = { mode: clash };
  return config;
}

export function renderXenoTrialsExhibitionFormV233(state, supplied = {}) {
  const value = readXenoTrialsExhibitionSelectionV233(supplied);
  const catalog = getXenoTrialsExhibitionCatalogV232(state);
  const fallback = catalog.find(entry => entry.id !== catalog[0]?.id) || catalog[0];
  const enabled = value.mode === 'tag' && value.assists === true;
  const profiles = ['player', 'opponent'].map(side => {
    const member = catalog.find(entry => entry.value === value[`${side}1`]) || (side === 'player' ? fallback : catalog[0]);
    const list = member ? getXenoTrialsAssistProfilesV233(member.id) : [];
    const field = side === 'player' ? 'assistPlayer' : 'assistOpponent';
    const selected = list.some(profile => profile.id === value[field]) ? value[field] : 'light';
    return `<label>Soutien · ${side === 'player' ? 'équipe 1' : 'équipe 2'}<select name="${field}" data-xt-exhibition="${field}"${enabled ? '' : ' disabled'}>${list.map(profile =>
      `<option value="${profile.id}"${selected === profile.id ? ' selected' : ''}>${escape(profile.label)} · ${profile.meterCost} unités</option>`).join('')}</select></label>`;
  }).join('');
  const clash = ['timing', 'auto'].includes(value.clash) ? value.clash : 'off';
  const additions = `<section class="xt-exhibition-protocols-v233"><h3>PROTOCOLES D’ENGAGEMENT</h3><div class="xt-exhibition-settings-v232">${profiles}<label>Confrontation<select name="clash" data-xt-exhibition="clash">${[
    ['off', 'Combat continu'], ['timing', 'Impulsion synchronisée'], ['auto', 'Séparation automatique']
  ].map(([id, label]) => `<option value="${id}"${clash === id ? ' selected' : ''}>${label}</option>`).join('')}</select></label></div><p>Le soutien utilise une action du partenaire. La confrontation optionnelle suspend brièvement les coups lourds opposés : une seule impulsion rapide au repère suffit.</p></section>`;
  return renderXenoTrialsExhibitionFormV232(state, value).replace('<div class="xt-actions">', additions + '<div class="xt-actions">');
}
