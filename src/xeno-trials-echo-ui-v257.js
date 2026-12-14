import { XENO_TRIALS_NEW_CHARACTER_ROUTES_V257 as files, XENO_TRIALS_ECHO_GROUPS_V257 as groups,
  normalizeXenoTrialsCharacterRouteClearsV257 as normalize } from './xeno-trials-character-routes-v257.js';

const byId = new Map(files.map(route => [route.id, route]));
const times = [43, 12, 57, 29];
const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const fmt = n => String(n).padStart(2, '0');

// The four receivers expose a timestamp only after a real reading. Selection,
// recruited models, cleared routes in other series and old saves confer none.
export function readXenoTrialsEchoV257(profile, language) {
  const en = language === 'en';
  const earned = normalize(profile?.modesV119?.characterRoutesClearedV257);
  const channels = groups.map((group, index) => {
    const routes = group.routeIds.map(id => {
      const route = byId.get(id), clears = earned[id]?.length || 0;
      return { id, clears, total: route.chapters.length, done: clears === route.chapters.length,
        label: (en ? route.labelEn : route.label).split(' · ')[0] };
    });
    const count = routes.filter(row => row.done).length;
    const victories = routes.reduce((sum, row) => sum + row.clears, 0);
    return { id: group.id, number: index + 1, title: en ? group.titleEn : group.title, count,
      conclusion: count === routes.length ? en ? group.conclusionEn : group.conclusion : '',
      second: victories ? times[index] : null, victories, routes };
  });
  const rows = channels.flatMap(channel => channel.routes);
  const next = rows.filter(row => !row.done).sort((a,b) => b.clears - a.clears)[0];
  return { channels, next, total: rows.length, closed: rows.filter(row => row.done).length,
    victories: rows.reduce((sum, row) => sum + row.clears, 0),
    chapters: rows.reduce((sum, row) => sum + row.total, 0), busy: Boolean(profile?.pending) };
}

// The order is a local puzzle, not a persistent reward or a second save owner.
export function sampleXenoTrialsEchoV257(board, keys, language) {
  const en = language === 'en', found = board.channels.filter(channel => channel.second !== null);
  const order = found.sort((a,b) => a.second - b.second).map(channel => channel.number);
  const ready = found.length === board.channels.length;
  const valid = ready && Array.isArray(keys) && keys.length <= order.length
    && Array.from(keys).every((key,i) => key === order[i]);
  const solved = valid && keys.length === order.length;
  const message = solved ? en
    ? 'Unlisted return channel. “I kept the shift register. The eight signatures belong to people who were off station when the vote was taken. Check the outgoing shuttle manifest.”'
    : 'Ligne de retour hors registre. « J’ai gardé le relevé de quart. Les huit signatures appartiennent à des gens qui avaient déjà quitté la station lors du vote. Vérifiez le manifeste de la navette. »'
    : !ready ? (en ? 'Win one fight on each channel to recover the four timestamps.' : 'Gagnez un combat par canal pour récupérer les quatre horaires.')
    : !valid ? (en ? 'Out of sequence. Start again with the earliest time.' : 'Ordre incorrect. Reprenez par l’heure la plus ancienne.')
    : (en ? 'Connect the channels from earliest to latest.' : 'Reliez les canaux du plus ancien au plus récent.');
  return { ready, valid, solved, message, accepted: valid ? [...keys] : [] };
}

function scope(board) {
  const strokes = board.channels.map((channel, i) => {
    const color = channel.second === null ? '#6c9296' : '#8ff2c7';
    const y = 17 + i * 23, x = channel.second === null ? 0 : 37 + 3.75 * channel.second;
    const pulse = x ? `M${x - 9} ${y}l3 -3 3 6 3 -13 3 18 3 -10 3 2` : '';
    return `<g stroke="${color}" fill="none">
      <text x="5" y="${y + 3}" fill="${color}" stroke="none" font-family="monospace" font-size="10">0${i + 1}</text>
      <path d="M24 ${y}H${x ? x-9 : 281} ${pulse}${x ? 'H281' : ''}"/>
      ${x ? `<path d="M${x} 5V93" stroke-dasharray="2 4" opacity=".5"/>` : ''}</g>`;
  }).join('');
  return `<svg viewBox="0 0 288 102" aria-hidden="true" focusable="false">${strokes}</svg>`;
}

function renderReceiver(board, language, keys) {
  const result = sampleXenoTrialsEchoV257(board, keys, language);
  const en = language === 'en';
  return `<p role="status" class="xt-echo-status" data-solved="${result.solved}">${result.message}</p>
    ${result.ready ? `<div class="xt-echo-keys">${board.channels.map(ch => {
      const n = result.accepted.indexOf(ch.number);
      return `<button type="button" data-echo-key="${ch.number}" ${board.busy || n >= 0 ? 'disabled' : ''}>
        ${n >= 0 ? '✓ ' : ''}${en ? 'CH' : 'CANAL'} ${fmt(ch.number)}</button>`;
    }).join('')}<button type="button" data-echo-key="0" ${board.busy ? 'disabled' : ''}>${en ? 'Reset' : 'Effacer'}</button></div>` : ''}`;
}

export function renderXenoTrialsEchoV257(profile, language, current) {
  const board = readXenoTrialsEchoV257(profile, language);
  const en = language === 'en', disabled = board.busy ? ' disabled' : '';
  const columns = board.channels.map(group => {
    const when = group.second === null ? '––∶––∶––' : '03∶17∶' + fmt(group.second);
    return `<section class="xt-echo-band" data-resolved="${group.second !== null}">
      <div><span>${en ? 'CH' : 'CANAL'} ${fmt(group.number)}</span><b>${when}</b></div>
      <h4>${esc(group.title)}</h4>
      ${group.routes.map(row => `<button type="button" data-echo-route="${row.id}"${disabled}
        data-complete="${row.done}" ${row.id === current ? 'aria-current="true"' : ''}>
        <span>${esc(row.label)}</span><b>${row.done ? '✓ ' : ''}${row.clears}/${row.total}</b>
        <i aria-hidden="true">${row.total ? '<em></em>'.repeat(row.clears) + '<s></s>'.repeat(row.total-row.clears) : ''}</i></button>`).join('')}
      ${group.conclusion ? `<p>${esc(group.conclusion)}</p>` : ''}
    </section>`;
  }).join('');
  return `<summary><span>Arbiter / ${en ? 'Echo' : 'Écho'} · 03∶17</span><b>${board.closed} / ${board.total}</b></summary>
    <div class="xt-echo-console">
      <div class="xt-echo-scope">${scope(board)}</div>
      <div><span>${en ? 'Recovered readings' : 'Relevés récupérés'} · ${board.victories} / ${board.chapters}</span>
        <h3>${en ? 'The missing minute' : 'La minute manquante'}</h3>
        <div data-echo-receiver>${renderReceiver(board, language, [])}</div>
      </div>
      ${board.next ? `<button type="button" class="button" data-echo-route="${board.next.id}"${disabled}>${board.next.clears ? en ? 'Resume' : 'Reprendre' : en ? 'Open' : 'Ouvrir'} · ${esc(board.next.label)} →</button>` : ''}
    </div><div class="xt-echo-bands">${columns}</div>`;
}

export function followXenoTrialsEchoV257(ui, button, language) {
  const panel = ui.el('echo');
  if (!button || button.disabled || !panel?.open || !panel.contains(button) || !ui.active || !ui.canCommit()
    || ui.selectionStep !== 'activities' || ui.branchV119 !== 'character-routes'
    || ui.isRunning() || ui.unsavedResult || ui.activityV119) return false;
  const profile = ui.state(), { echoRoute, echoKey } = button.dataset;
  if (profile.pending) return false;
  if (byId.has(echoRoute)) {
    panel.open = false;
    ui.el('evidence').open = false;
    return ui.followRouteV253(echoRoute, profile);
  }
  if (!/^[0-4]$/.test(echoKey)) return false;
  const board = readXenoTrialsEchoV257(profile, language);
  const receiver = panel.querySelector('[data-echo-receiver]');
  const keys = echoKey === '0' ? [] : [...(receiver.echoKeys || []), Number(echoKey)];
  const result = sampleXenoTrialsEchoV257(board, keys, language);
  if (!result.ready) return false;
  receiver.echoKeys = result.accepted;
  receiver.innerHTML = renderReceiver(board, language, keys);
  receiver.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  return true;
}
