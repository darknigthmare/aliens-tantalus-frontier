import { readXenoTrialsShiftV254 } from './xeno-trials-shift-v254.js';
import { getXenoTrialsHudNameV253 } from './xeno-trials-hud-names-v253.js';

export function syncXenoTrialsShiftReserveV254(field) {
  const opponent = field.closest('[data-shift-id]').querySelector('[data-shift-opponent]');
  if (opponent) opponent.textContent = field.selectedOptions[0]?.dataset.opponent ?? '';
}

const clocks = ['22:00', '00:00', '02:00', '04:00'];
const level = { easy: ['Initiation', 'Rookie'], normal: ['Standard', 'Standard'], hard: ['Difficile', 'Hard'] };

export function renderXenoTrialsShiftV254(profile, language = 'fr') {
  const en = language === 'en';
  const board = readXenoTrialsShiftV254(profile, language);
  const disabled = board.busy ? ' disabled' : '';
  const records = board.stations.map((slot, index) => {
    const status = slot.won ? (en ? 'Returned' : 'Restitué') : slot.released ? (en ? 'Cleared' : 'Accès ouvert') : slot.count + ' / 8';
    const line = slot.released ? `<div class="xt-shift-fight">
      <strong>${slot.playerLabel} <i>VS</i> ${slot.opponentLabel}</strong>
      <label>${en ? 'Your reserve' : 'Votre réserve'}
        <select data-shift-reserve${disabled}>${slot.partners.map(p => `<option value="${p.id}" data-opponent="${p.opponentLabel}">${p.label.length > 20 ? getXenoTrialsHudNameV253(p.id, language) : p.label}</option>`).join('')}</select>
      </label>
      <small aria-live="polite">${en ? 'Rival reserve' : 'Réserve adverse'} · <b data-shift-opponent>${slot.partners[0]?.opponentLabel ?? ''}</b></small>
      <small>${level[slot.difficulty][Number(en)]} · 2 × 2 · ${slot.seconds} s</small>
    </div>` : '';
    const action = slot.released ? (slot.won ? en ? 'Replay' : 'Rejouer' : en ? 'Challenge' : 'Contester')
      : en ? 'Open case' : 'Ouvrir le dossier';
    return `<article data-shift-id="${slot.id}" data-won="${slot.won}">
      <div class="xt-shift-time"><time>${clocks[index]}</time><span>${status}</span></div>
      <h4>${slot.title}</h4><p>${slot.text}</p>${line}
      <button class="button" type="button" data-shift-action="${slot.released ? 'fight' : 'follow'}"${disabled}${!board.busy && !slot.released && !slot.lead ? ' disabled' : ''}>${action}</button>
    </article>`;
  }).join('');
  return `<summary><span>${en ? 'Arbiter / Orsay night shift' : 'Arbiter / Quart de nuit d’Orsay'}</span>
    <b>${board.count} / 4</b></summary>
    <div class="xt-shift-cover"><div><span>ORSAY &nbsp; / &nbsp; 22:00 — 06:00</span>
      <h3>${board.complete ? en ? 'Pay restored' : 'Soldes rétablies' : en ? 'Eight hours missing' : 'Huit heures de moins'}</h3>
      <p>${board.complete ? en ? 'The crew’s pay landed at 06:00. The betting pool is empty.' : 'À 06 h, les versements arrivent sur les comptes de l’équipe. La caisse de paris est vide.'
        : en ? 'Management diverted the night shift’s pay into a betting pool. Finish both cases at each post, then win a tag round against management to return the money.'
          : 'La direction mise les salaires du quart de nuit. À chaque poste, bouclez les deux dossiers, puis gagnez une manche en relais contre la direction pour rendre la paie à l’équipe.'}</p>
    </div></div>
    <div class="xt-council-records">${records}</div>
    <footer>${en ? 'One round per post against the CPU. No credit or XP payout.' : 'Une manche par poste contre le CPU. Aucun gain de crédits ni d’XP.'}</footer>`;
}
