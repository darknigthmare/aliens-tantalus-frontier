import { readXenoTrialsRecorderV253, sampleXenoTrialsRecorderV253 } from './xeno-trials-recorder-v253.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV239 } from './xeno-trials-exhibition-ui-v239.js';

// The terminal supplies only four binary choices and a local/CPU switch.
// Resolve all identities, stage and rules here against the live profile.
export function getXenoTrialsRecorderMatchV253(profile, choices, controls) {
  const view = readXenoTrialsRecorderV253(profile);
  if (view.busy || !view.complete || !['cpu', 'local'].includes(controls)
    || !Array.isArray(choices) || choices.length !== 4) return null;
  const catalog = getXenoTrialsExhibitionCatalogV232(profile);
  const crew = view.stations.map(({ members }, i) => {
    const selected = choices[i];
    if (selected !== '0' && selected !== '1') return null;
    return catalog.find(entry => entry.id === members[selected].id)?.value;
  });
  if (crew.some(member => !member)) return null;
  return buildExhibitionConfigV239({
    mode: 'tag', controls, assists: true, clash: 'timing',
    player0: crew[0], player1: crew[1], opponent0: crew[2], opponent1: crew[3],
    stageId: 'tantalus-cargo', difficulty: 'hard', seed: 253001 + parseInt(choices.join(''), 2),
    roundsToWin: 2, roundSeconds: 90
  }, profile);
}

function meter(trace, reference, label) {
  return `<div class="xt-rec-trace" role="img" aria-label="${label} · ${[...trace].join(' ')}">
    <b aria-hidden="true">${label}</b>${[...trace].map((n,i) =>
      `<span aria-hidden="true" data-level="${n}"${n === reference[i] ? ' class="in-phase"' : ''}>${n}</span>`).join('')}</div>`;
}

export function renderXenoTrialsTunerV253(station, offset, language, busy) {
  const signal = sampleXenoTrialsRecorderV253(station.id, offset);
  if (!station.released || station.sealed || !signal) return '';
  const en = language === 'en', disabled = busy ? ' disabled' : '';
  const shift = (shift, sign, title) => `<button type="button" data-rec-action="${shift}" aria-label="${title} · ${station.title}"${disabled}>${sign}</button>`;
  return `${meter(signal.reference, signal.reference, en ? 'Dock' : 'Quai')}
    ${meter(signal.tape, signal.reference, en ? 'Tug' : 'Bord')}
    <div class="xt-rec-dial" data-rec-offset="${offset}">
      ${shift('left', '←', en ? 'Shift left' : 'Décaler à gauche')}
      <output>${signal.matches} / 12</output>
      ${shift('right', '→', en ? 'Shift right' : 'Décaler à droite')}
      <button type="button" data-rec-action="seal"${signal.aligned ? disabled : ' disabled'}>${en ? 'Seal' : 'Sceller'}</button>
    </div>`;
}

function draft(stations, en, disabled) {
  const slots = en ? ['Crew · Lead', 'Crew · Reserve', 'Management · Lead', 'Management · Reserve']
    : ['Équipage · Titulaire', 'Équipage · Réserve', 'Direction · Titulaire', 'Direction · Réserve'];
  return `<section class="xt-rec-draft">
    <h4>${en ? 'Last departure' : 'Dernier départ'}</h4>
    <p>${en
      ? 'The crew sent the roll call to the families. Twelve passengers received tickets for the next shuttle. Recreate the fight over the recorder before the tug left.'
      : 'L’équipage a transmis la liste aux familles. Douze passagers ont reçu un billet pour la navette suivante. Reconstituez la lutte pour la boîte noire avant le départ du remorqueur.'}</p>
    <div class="xt-rec-slots">${stations.map((station,i) => `<label>${slots[i]}
      <select data-rec-slot="${i}"${disabled}>${station.members.map((member,j) =>
        `<option value="${j}">${member.name}</option>`).join('')}</select></label>`).join('')}</div>
    <p>${en ? '2 vs 2 · Timed clashes · First to two · 90 s · No stakes or payouts'
      : '2 contre 2 · Chocs chronométrés · Deux manches gagnantes · 90 s · Sans mise ni prime'}</p>
    <div class="xt-rec-play"><button type="button" data-rec-action="cpu"${disabled}>${en ? 'CPU · Hard' : 'CPU · Difficile'}</button>
      <button type="button" data-rec-action="local"${disabled}>${en ? 'Two local players' : 'Deux joueurs en local'}</button></div>
  </section>`;
}

export function renderXenoTrialsRecorderV253(profile, language = 'fr') {
  const { stations, count, complete, busy } = readXenoTrialsRecorderV253(profile, language);
  const en = language === 'en', disabled = busy ? ' disabled' : '';
  const cards = stations.map((station, i) => {
    const { id, title, text, lead, released, sealed } = station;
    const action = lead
      ? `<button type="button" data-rec-action="follow"${disabled}>${en ? 'Follow track' : 'Suivre la piste'} 0${i + 1} →</button>`
      : !released ? `<p>${en ? 'Both permanent authorizations are required.' : 'Les deux autorisations permanentes sont requises.'}</p>`
      : sealed ? '' : `<div class="xt-rec-tuner">${renderXenoTrialsTunerV253(station, 0, language, busy)}</div>`;
    return `<article data-rec-station="${id}" data-sealed="${sealed}" tabindex="-1">
      <header><span>0${i + 1}</span><h4>${title}</h4><b>${sealed ? (en ? 'SEALED' : 'SCELLÉ') : station.count + ' / 8'}</b></header>
      <p>${text}</p>${action}</article>`;
  }).join('');
  return `<summary><span>ARBITER &nbsp; / &nbsp; ${en ? 'Nereid flight recorder' : 'Boîte noire du Nérée'}</span>
    <span>${count} / 4 &nbsp; ${en ? 'SEALED' : 'SCELLÉS'}</span></summary>
    <div class="xt-rec-cover"><div><small>AB-40 &nbsp; / &nbsp; NR–12</small>
      <h3>${en ? 'Twelve empty seats' : 'Douze places vides'}</h3>
      <p>${en ? 'The rescue tug left without twelve passengers. Their wristbands still respond. Recover both records on each track by clearing two routes.'
        : 'Le remorqueur de secours est parti sans douze passagers. Leurs bracelets répondent encore. Terminez deux parcours par piste pour retrouver les deux enregistrements.'}</p>
    </div></div>
    ${stations.some(row => row.released && !row.sealed) ? `<p class="xt-rec-guide">${en
      ? 'Shift the lower row until all twelve digits match the dock. Seal each match to save the evidence. No time limit.'
      : 'Décalez la ligne Bord pour faire correspondre ses douze chiffres à ceux du quai. Scellez chaque piste pour sauvegarder la preuve. Temps illimité.'}</p>` : ''}
    <div class="xt-rec-grid">${cards}</div><p class="xt-rec-notice" role="status" aria-live="polite"></p>
    ${complete ? draft(stations, en, disabled) : ''}`;
}
