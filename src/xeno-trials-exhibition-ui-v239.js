import { readXenoTrialsExhibitionSelectionV237, buildExhibitionConfigV237,
  renderXenoTrialsExhibitionFormV237 } from './xeno-trials-exhibition-ui-v237.js';

const STAGES = new Set(['containment-deck', 'tantalus-cargo']);
const eligible = value => value.mode === 'duel' && value.controls === 'local'
  && !value.assists && (!value.clash || value.clash === 'off') && STAGES.has(value.stageId);

export function readXenoTrialsExhibitionSelectionV239(source = {}) {
  const value = readXenoTrialsExhibitionSelectionV237(source);
  const field = typeof source?.querySelector === 'function'
    ? source.querySelector('[data-xt-exhibition="stageLinks"]') : null;
  if (field) value.stageLinks = field.checked === true;
  else if (Object.hasOwn(source, 'stageLinks')) value.stageLinks = source.stageLinks;
  return value;
}

export function buildExhibitionConfigV239(source, profile) {
  const value = readXenoTrialsExhibitionSelectionV239(source);
  const config = buildExhibitionConfigV237(value, profile);
  if (!config || value.stageLinks !== undefined && typeof value.stageLinks !== 'boolean') return null;
  if (value.stageLinks === true) {
    if (!eligible(value)) return null;
    config.exhibitionV232.stageLinksV239 = true;
  }
  return config;
}

export function renderXenoTrialsExhibitionFormV239(profile, supplied = {}) {
  const value = readXenoTrialsExhibitionSelectionV239(supplied), enabled = eligible(value);
  return renderXenoTrialsExhibitionFormV237(profile, value).replace('<div class="xt-actions">',
    `<section class="xt-exhibition-protocols-v233"><label><input type="checkbox" name="stageLinks" data-xt-exhibition="stageLinks"${enabled && value.stageLinks === true ? ' checked' : ''}${enabled ? '' : ' disabled'}> LIAISON DES SECTEURS MIRE</label><p>Duel local : rejoignez ensemble la baie de transit entre le banc de confinement et le quai de fret. Chaque opérateur confirme sur place. Le duel se poursuit dans l’autre secteur.</p></section><div class="xt-actions">`);
}
