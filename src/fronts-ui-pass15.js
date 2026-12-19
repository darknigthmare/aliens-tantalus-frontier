import { mountPoolsPass19 } from './nacre-pools-ui-pass19.js';
import { mountWatchPass18 } from './nacre-lighthouse-ui-pass18.js';
import { mountDepthsPass16 } from './nacre-depths-ui-pass16.js';
import { filePass15, pursuitLockPass15, returnsPass15 } from './fronts-pass15.js';
import { openPursuitPass15 } from './nacre-pursuit-ui-pass15.js';

function make(tag, text = '', css = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  el.style.cssText = css;
  return el;
}
function button(label, handler) {
  const el = make('button', label, 'white-space:normal;overflow-wrap:anywhere;min-height:44px;line-height:1.45');
  el.type = 'button'; el.className = 'button'; el.addEventListener('click', handler);
  return el;
}

export function mountFrontsPass15(options) {
  const { anchor, getSave, owner, canAct, commit, refresh } = options;
  if (!anchor) return;
  const lang = document.documentElement.lang, t = (fr, en) => lang === 'en' ? en : fr;
  let panel = document.getElementById('returns-pass15');
  if (!panel) {
    panel = make('section'); panel.id = 'returns-pass15'; panel.className = 'story-dossier-v188';
    anchor.after(panel);
  }
  const save = getSave(), timeline = owner(), lock = pursuitLockPass15(save, lang);
  const rows = returnsPass15(save, lang);
  panel.replaceChildren(make('h4', t('Retour des expéditions', 'Returning expeditions')));
  const progress = save.frontsPass15?.dive?.length || 0;
  const launch = button('MANTA-6 · ' + t('Piloter dans le fossé', 'Pilot through the trench') + ' · ' + progress + '/15',
    () => openPursuitPass15({ ...options, make, button, lang, t }, launch));
  launch.dataset.nacreOpen = '';
  launch.style.width = '100%';
  launch.disabled = Boolean(lock);
  panel.append(launch);
  if (lock) panel.append(make('p', lock, 'color:#b1c6ba'));
  mountDepthsPass16({ ...options, panel, make, button, t, lang });
  mountWatchPass18({ ...options, panel, make, button, t, lang });
  mountPoolsPass19({ ...options, panel, make, button, t, lang });
  if (!rows.length) return;
  panel.append(make('p', t('Validez le bilan choisi une seule fois. Rejouer une carte conserve les effets déjà appliqués.',
    'Confirm one outcome per route. Replaying a map keeps the effects you have already accepted.')));
  for (const row of rows) {
    const item = make('article', '', 'margin:10px 0;padding:12px;border:1px solid #456259;background:#081918;line-height:1.5');
    item.dataset.returnPass15 = row.id;
    item.append(make('strong', row.name + (row.filed ? t(' · Validé', ' · Filed') : t(' · En attente', ' · Pending')), 'color:#a0deb7'),
      make('p', row.effect.text, 'margin:6px 0'),
      make('p', (row.filed ? t('Barème avant plafonds · ', 'Before caps · ') : '') + row.changes.map(c => c.text).join('  ·  '),
        'color:#ffdc9f;margin:4px 0;font:600 .86rem/1.5 monospace'));
    if (row.exhibit) item.append(make('p', t('Pièce pour la prochaine audience · ', 'Exhibit for the next hearing · ') +
      row.exhibit.label, 'margin:6px 0;color:#a5d9dc'));
    if (!row.filed) {
      const sign = button(t('Valider ce bilan', 'Confirm this outcome'), () => {
        if (!sign.isConnected || !canAct(timeline) || document.querySelector('dialog[open]')) return;
        const patch = filePass15(getSave(), row.id, row.report);
        if (!patch || !commit(patch)) return;
        refresh();
        const filed = document.querySelector('[data-return-pass15="' + row.id + '"]');
        if (filed) { filed.tabIndex = -1; filed.focus({ preventScroll: true }); }
      });
      sign.disabled = Boolean(row.lock);
      sign.dataset.returnSign = row.id;
      item.append(sign);
      if (row.lock) item.append(make('p', row.lock));
    }
    panel.append(item);
  }
}
