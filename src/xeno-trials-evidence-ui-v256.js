import { XENO_TRIALS_NEW_CHARACTER_ROUTES_V256 as dossiers, XENO_TRIALS_CADENCE_MESSAGE_V256 as appeal,
  normalizeXenoTrialsCharacterRouteClearsV256 as normalize } from './xeno-trials-character-routes-v256.js';

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const number = n => String(n).padStart(2, '0');

// A read-only projection of the campaign profile. No second inventory, new
// unlock or unearned word, even if a route has holes in the local save.
export function readXenoTrialsEvidenceV256(profile, language = 'fr') {
  const words = appeal[Number(language === 'en')].split(' ');
  const earned = normalize(profile?.modesV119?.characterRoutesClearedV256);
  const files = dossiers.map((d, index) => {
    const clears = earned[d.id]?.length || 0;
    return { id: d.id, position: index + 1, clears,
      label: (language === 'en' ? d.labelEn : d.label).split(' · ')[0],
      word: clears === d.chapters.length ? words[index] : null };
  });
  const next = files.filter(file => !file.word).sort((a, b) => b.clears - a.clears)[0];
  return { files, count: files.filter(file => file.word).length, next: next?.id, busy: Boolean(profile?.pending) };
}

function reel(x, remaining, angle) {
  const r = Math.sqrt(16 ** 2 + remaining * 66);
  return `<g transform="translate(${x} 61) rotate(${angle})">
    <circle r="41" fill="#091312" stroke="#41504b" stroke-width="2"/>
    <circle r="${r}" fill="#503626" stroke="#b07448"/>
    <circle r="39" fill="#b4c4b5" fill-opacity=".09" stroke="#95ac9f"/>
    ${[0, 120, 240].map(a => `<path transform="rotate(${a})" d="M-5-35H5L13-6V6H-13V-6Z" fill="url(#xt256-brushed)" stroke="#43534d"/>`).join('')}
    <circle r="15" fill="url(#xt256-brushed)" stroke="#14201b"/>
    <circle r="9" fill="#0a1411" stroke="#535f53"/>
    <path d="M-3-4H3L5 0 3 4H-3L-5 0Z" fill="#99a89b"/><path d="M-3 1L3-1" stroke="#15221f"/>
    </g>`;
}

// The spools exchange tape and the 16 windows light up in the order the
// operator actually recovered them. The same information is available in text.
function tape({ count, files }) {
  return `<svg viewBox="0 0 336 140" aria-hidden="true" focusable="false">
    <defs><linearGradient id="xt256-brushed" x2=".32" y2="1">
      <stop stop-color="#ced8c9"/><stop offset=".35" stop-color="#778a81"/><stop offset=".6" stop-color="#a3afa1"/><stop offset="1" stop-color="#526058"/>
    </linearGradient></defs>
    <rect x="2" y="2" width="332" height="136" rx="11" fill="#24312d" stroke="#59625b"/>
    <rect x="10" y="10" width="316" height="120" rx="5" fill="#0c1513" stroke="#050a08" stroke-width="3"/>
    <path d="M24 110H312M34 116H302M44 122H292" stroke="#293630" stroke-width="2"/>
    <path d="M${65 - Math.sqrt(256 + (16-count)*66)} 61L30 100 108 120H228L306 100  ${271 + Math.sqrt(256 + count*66)} 61" fill="none" stroke="#ba8053" stroke-width="2"/>
    ${reel(65, 16-count, -16 + count * 41)}${reel(271, count, 22 + count * 41)}
    ${[30, 306, 108, 228].map(x => `<circle cx="${x}" cy="${x === 30 || x === 306 ? 100 : 114}" r="6" fill="url(#xt256-brushed)" stroke="#000"/>`).join('')}
    <rect x="114" y="26" width="108" height="66" rx="4" fill="#1b2a22" stroke="#53625c"/>
    <path d="M119 34H217M119 84H217" stroke="#4b5d52"/>
    ${files.map((f, i) => {
      const height = f.word ? 31 + (i * 7) % 15 : 4 + f.clears * 7;
      return `<rect x="${121 + i * 6}" y="${59 - height / 2}" width="4" height="${height}" fill="${f.word ? '#aeecbd' : f.clears ? '#e6ac62' : '#627970'}"/>`;
    }).join('')}
    <path d="M123 101H213V117H123Z" fill="url(#xt256-brushed)"/><path d="M135 110H201" stroke="#22302a" stroke-width="6"/>
    </svg>`;
}

export function renderXenoTrialsEvidenceV256(profile, language, current) {
  const board = readXenoTrialsEvidenceV256(profile, language);
  const en = language === 'en', disabled = board.busy ? ' disabled' : '';
  const title = en ? 'Appeal of the eight witnesses' : 'Appel des huit témoins';
  const prompt = en ? 'Each file holds one word. Win its four readings to recover it. Select a track to open its file.'
    : 'Chaque dossier contient un mot. Gagnez ses quatre épreuves pour le retrouver. Choisissez une piste pour ouvrir son dossier.';
  const slots = board.files.map(f => {
    const label = escape(f.label);
    const track = en ? 'Track' : 'Piste';
    const progress = f.word ? escape(f.word) : f.clears + ' / 4';
    return `<button type="button" data-evidence-route="${f.id}" data-earned="${Boolean(f.word)}"${disabled}
      ${current === f.id ? 'aria-current="true"' : ''} aria-label="${track} ${number(f.position)} · ${label} · ${progress}">
      <i>${number(f.position)}${f.word ? ' ✓' : ''}</i><strong>${label}</strong>
      <small>${progress}</small></button>`;
  }).join('');
  const text = board.count ? board.files.map(f => f.word ? escape(f.word) : '▰').join(' ') : '';
  return `<summary><span>Arbiter / Cadence · −36</span><b>${board.count} / 16</b></summary>
    <div class="xt-tape-v256">${tape(board)}
    <div><span>${en ? 'Resonance / Original recording' : 'Résonance / Bande originale'}</span>
    <h3>${title}</h3>
    ${board.next ? `<p>${prompt}</p>` : ''}
    ${text ? `<blockquote>${text}</blockquote>` : ''}
    ${board.next ? `<button type="button" class="button" data-evidence-route="${board.next}"${disabled}>${en ? 'Resume recovery' : 'Reprendre la collecte'} →</button>` : ''}
    </div></div><div class="xt-tracks-v256">${slots}</div>`;
}

export function followXenoTrialsEvidenceV256(ui, button) {
  const panel = ui.el('evidence');
  if (!button || button.disabled || !panel?.open || !panel.contains(button) || !ui.active || !ui.canCommit()
    || ui.selectionStep !== 'activities' || ui.branchV119 !== 'character-routes'
    || ui.isRunning() || ui.unsavedResult || ui.activityV119) return false;
  const profile = ui.state(), id = button.dataset.evidenceRoute;
  if (profile.pending || !dossiers.some(file => file.id === id)) return false;
  panel.open = false;
  return ui.followRouteV253(id, profile);
}
