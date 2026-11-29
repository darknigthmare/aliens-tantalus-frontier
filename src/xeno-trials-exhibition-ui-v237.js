import { readXenoTrialsExhibitionSelectionV236, buildExhibitionConfigV236,
  renderXenoTrialsExhibitionFormV236 } from './xeno-trials-exhibition-ui-v236.js';

export function readXenoTrialsExhibitionSelectionV237(source = {}) {
  const value = readXenoTrialsExhibitionSelectionV236(source);
  const field = typeof source?.querySelector === 'function' ? source.querySelector('[data-xt-exhibition="airHeavy"]') : null;
  if (field) value.airHeavy = field.checked === true;
  else if (Object.hasOwn(source, 'airHeavy')) value.airHeavy = source.airHeavy;
  return value;
}
export function buildExhibitionConfigV237(source, profile) {
  const value = readXenoTrialsExhibitionSelectionV237(source);
  const config = buildExhibitionConfigV236(value, profile);
  if (!config || value.airHeavy !== undefined && typeof value.airHeavy !== 'boolean') return null;
  if (value.airHeavy === true) {
    if (!config.exhibitionV232.clashV233) return null;
    config.exhibitionV232.clashV233.airHeavyV237 = true;
  }
  return config;
}
export function renderXenoTrialsExhibitionFormV237(profile, supplied = {}) {
  const value = readXenoTrialsExhibitionSelectionV237(supplied);
  const enabled = ['timing', 'auto'].includes(value.clash);
  return renderXenoTrialsExhibitionFormV236(profile, value).replace('<div class="xt-actions">',
    `<section class="xt-exhibition-protocols-v233"><label><input type="checkbox" name="airHeavy" data-xt-exhibition="airHeavy"${enabled && value.airHeavy === true ? ' checked' : ''}${enabled ? '' : ' disabled'}> CONFRONTATIONS AÉRIENNES</label><p>Étend la confrontation aux coups lourds de mêlée réellement échangés en saut. Un projectile, un tiers ou un contact incompatible garde sa résolution ordinaire.</p></section><div class="xt-actions">`);
}
