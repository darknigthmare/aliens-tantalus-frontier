import { readXenoTrialsExhibitionSelectionV233, buildExhibitionConfigV233,
  renderXenoTrialsExhibitionFormV233 } from './xeno-trials-exhibition-ui-v233.js';

export function readXenoTrialsExhibitionSelectionV236(source = {}) {
  const selection = readXenoTrialsExhibitionSelectionV233(source);
  const field = typeof source?.querySelector === 'function' ? source.querySelector('[data-xt-exhibition="duo"]') : null;
  if (field) selection.duo = field.checked === true;
  else if (Object.hasOwn(source, 'duo')) selection.duo = source.duo;
  return selection;
}

export function buildExhibitionConfigV236(source, profile) {
  const selection = readXenoTrialsExhibitionSelectionV236(source);
  const config = buildExhibitionConfigV233(selection, profile);
  if (!config || selection.duo !== undefined && typeof selection.duo !== 'boolean') return null;
  if (selection.duo === true) {
    if (config.exhibitionV232.mode !== 'tag' || config.exhibitionV232.controls !== 'local' || !config.exhibitionV232.assists) return null;
    config.exhibitionV232.duoV236 = true;
  }
  return config;
}

export function renderXenoTrialsExhibitionFormV236(profile, supplied = {}) {
  const selection = readXenoTrialsExhibitionSelectionV236(supplied);
  const enabled = selection.mode === 'tag' && selection.controls === 'local' && selection.assists === true;
  const html = renderXenoTrialsExhibitionFormV233(profile, selection);
  return html.replace('<div class="xt-actions">', `<section class="xt-exhibition-protocols-v233"><label><input type="checkbox" name="duo" data-xt-exhibition="duo"${enabled && selection.duo === true ? ' checked' : ''}${enabled ? '' : ' disabled'}> ASSAUT COORDONNÉ</label><p>Relais local à deux, soutiens activés. Pressez Super et Soutien ensemble : les deux membres paient leur propre jauge et restent exposés aux interruptions. L’assaut demande la super à 100 unités et le lourd du partenaire à 35 unités, ou sa projection sélectionnée à 45 unités. Le soutien ordinaire garde le coût affiché dans son sélecteur.</p></section><div class="xt-actions">`);
}
