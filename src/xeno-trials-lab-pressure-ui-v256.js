import { XENO_TRIALS_LAB_PRESSURE_V256 as limits, isXenoTrialsPressureCounterV264 } from './xeno-trials-lab-pressure-v256.js';

const modes = {
  off: ['Désactivé', 'Off'], stand: ['Garde debout', 'Standing guard'],
  crouch: ['Garde basse', 'Crouching guard'], light: ['Riposte légère', 'Light counter'],
  heavy: ['Riposte lourde', 'Heavy counter'], low: ['Riposte basse', 'Low counter'],
  'anti-air': ['Riposte anti-air', 'Anti-air counter']
};
const verdicts = {
  blocked: ['Suite bloquée', 'Follow-up blocked'], broken: ['Garde brisée', 'Guard broken'],
  delayed: ['Coup avant la réaction', 'Hit before response'], through: ['Garde contournée', 'Guard bypassed'],
  interrupted: ['Riposte interrompue', 'Counter interrupted'], parried: ['Riposte parée', 'Counter parried'],
  'counter-hit': ['Riposte réussie', 'Counter landed'], 'counter-block': ['Riposte bloquée', 'Counter blocked'],
  whiff: ['Riposte manquée', 'Counter missed'], mixed: ['Contact mixte exclu', 'Mixed contact excluded'],
  unanswered: ['Aucune suite', 'No follow-up'], unavailable: ['Réaction indisponible', 'Response unavailable'],
  'round-end': ['Fin de manche', 'Round over']
};
const modeName = (row, en) => modes[row.mode][Number(en)] + (row.delayTicks ? ' +' + row.delayTicks : '');
const hits = (row, en) => row.hits + (en ? ' hit' : ' coup') + (row.hits > 1 ? 's' : '') + ' · ' + row.damage + (en ? ' HP' : ' PV');
const steps = (n, en) => n + (en ? n === 1 ? ' step' : ' steps' : ' pas');

function selectedAttempt(view) {
  const last = view.history[0];
  return view.current || (last?.mode === view.mode && last.delayTicks === view.delayTicks ? last : null);
}

function verdict(row, en) {
  if (row.outcome) return verdicts[row.outcome][Number(en)];
  if (row.responseTick) return isXenoTrialsPressureCounterV264(row.mode) ? (en ? 'Countering' : 'Riposte en cours') : (en ? 'Guard up' : 'Garde active');
  if (row.openingTick) return en ? 'Delay active' : 'Réaction différée';
  return en ? 'Stunned' : 'Étourdi';
}

export function getXenoTrialsLabPressureHudV256(view, language = 'fr') {
  if (!view?.enabled) return null;
  const en = language === 'en';
  const row = selectedAttempt(view);
  const title = (en ? 'Pressure test' : 'Test de pression') + ' · ' + modeName(view, en);
  const retry = en ? 'Land another hit to retry.' : 'Frappez pour réessayer.';
  const tip = row ? hits(row, en) + (row.outcome ? ' · ' + retry : '')
    : en ? 'Land a hit, then try a second strike.' : 'Touchez le mannequin, puis enchaînez.';
  const gap = row?.outcome && row.openingTick ? ' · ' + (en ? 'Opening ' : 'Ouverture ') + steps(row.freeTicks, en) : '';
  return { title, tip, cue: row ? verdict(row, en) + gap : en ? 'Target ready' : 'Cible prête' };
}

export function describeXenoTrialsPressureAttemptV256(row, language = 'fr') {
  const en = language === 'en';
  const parts = ['#' + row.number + ' · ' + modeName(row, en), hits(row, en)];
  if (row.openingTick) {
    parts.push((en ? 'Recovery +' : 'Reprise +') + (row.openingTick - row.lastHitTick));
    parts.push((en ? 'Opening ' : 'Ouverture ') + steps(row.freeTicks, en));
  }
  const cost = row.contactDamage ? ' (' + row.contactDamage + (en ? ' HP)' : ' PV)') : '';
  parts.push(verdict(row, en) + cost);
  return parts.join(' · ');
}

export function renderXenoTrialsLabPressureV256(language) {
  const en = language === 'en';
  const t = (fr, english) => en ? english : fr;
  return `<h3>${t('TEST DE PRESSION', 'PRESSURE TEST')}</h3>
    <label>${t('Réaction', 'Response')}<select data-xt="lab-pressure-mode">
      ${limits.modes.map(id => `<option value="${id}">${modes[id][Number(en)]}</option>`).join('')}
    </select></label>
    <label>${t('Délai', 'Delay')}<select data-xt="lab-pressure-delay">
      ${limits.delays.map(n => `<option value="${n}">${n ? steps(n, en) + ' · ' + n / 120 * 1000 + ' ms' : t('Immédiat', 'Immediate')}</option>`).join('')}
    </select></label>
    <p data-xt="lab-pressure-help"></p>
    <p data-xt="lab-pressure-status" role="status"></p>
    <details data-xt="lab-pressure-log"><summary>${t('Derniers essais', 'Recent attempts')}</summary>
      <p>${t('La série compte les coups et les PV perdus avant la reprise du mannequin. L’ouverture compte les pas libres jusqu’au coup suivant ou au départ de la riposte, dernier pas inclus. 120 pas valent une seconde de simulation.',
        'The string counts hits and HP lost before the dummy recovers. The opening counts free steps through the next impact or the start of a counter, including that step. 120 steps equal one second of simulation.')}</p>
      ${Array.from({ length: limits.history }, (_, i) => `<p data-xt="lab-pressure-row-${i}"></p>`).join('')}
    </details>
    <button type="button" class="button" data-xt="lab-pressure-reset">${t('EFFACER LES MESURES', 'CLEAR READINGS')}</button>`;
}

// Mount on first pause. The launcher can change language after UI creation.
// Keep the same controls while stepping so keyboard focus and the log survive.
export function updateXenoTrialsLabPressureV256(el, snapshot, language) {
  const view = snapshot?.labPressureV256;
  const section = el('lab-pressure');
  section.hidden = !view;
  if (!view || !snapshot.labV236?.paused) return;
  const en = language === 'en';
  if (section.getAttribute('lang') !== language) {
    section.innerHTML = renderXenoTrialsLabPressureV256(language);
    section.setAttribute('lang', language);
  }
  const playing = snapshot.labSequencesV238?.state === 'playing', editable = snapshot.labV236.canSetSpeed;
  el('lab-pressure-mode').value = view.mode;
  el('lab-pressure-mode').disabled = playing || !editable;
  el('lab-pressure-delay').value = String(view.delayTicks);
  el('lab-pressure-delay').disabled = playing || !editable || !view.enabled;
  el('lab-pressure-reset').disabled = !editable || !(view.current || view.history.length);
  el('lab-pressure-help').textContent = playing
    ? en ? 'Stop cell playback to enable the test.' : 'Arrêtez la lecture de la cellule pour activer le test.'
    : view.mode === 'anti-air'
      ? en ? 'Land a grounded hit, then jump. The counter can only hit an airborne target.'
        : 'Touchez la cible au sol, puis sautez. La riposte ne touche qu’un adversaire en l’air.'
      : view.mode === 'low'
        ? en ? 'Land a grounded hit, then crouch and guard. A standing guard leaves you exposed.'
          : 'Touchez la cible au sol, puis gardez en position basse. Une garde debout laisse passer la riposte.'
        : en ? 'Land a grounded hit. After recovery and the selected delay, the dummy counters once or guards for one second.'
          : 'Touchez la cible au sol. Après sa reprise et le délai choisi, elle riposte une fois ou garde pendant une seconde.';
  const latest = selectedAttempt(view);
  el('lab-pressure-status').textContent = latest ? describeXenoTrialsPressureAttemptV256(latest, language)
    : view.enabled ? en ? 'Ready for the first hit.' : 'En attente du premier coup.' : '';
  el('lab-pressure-log').hidden = !view.history.length;
  for (let i = 0; i < limits.history; i++) {
    const row = el('lab-pressure-row-' + i);
    row.hidden = !view.history[i];
    row.textContent = row.hidden ? '' : describeXenoTrialsPressureAttemptV256(view.history[i], language);
  }
}
