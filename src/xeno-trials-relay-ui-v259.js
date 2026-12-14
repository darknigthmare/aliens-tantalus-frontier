import { XENO_TRIALS_CHARACTER_ROUTES_V259 as routes, XENO_TRIALS_RELAY_LINES_V259 as lines,
  getXenoTrialsCharacterRouteViewV259 as view } from './xeno-trials-character-routes-v259.js';
import { XENO_TRIALS_STAGES_V96 as stages } from './xeno-trials-data-v96.js';
import { autoTranslateV185 } from './i18n-auto-v185.js';

const sites = new Map(stages.map(s=>[s.id,s]));
const channels = new Map(lines.flatMap(l=>l.files.map(r=>[r.id,l.id])));
const fold = value => value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label = (row,en) => en && row.labelEn || row.label;
const pageSize = 8;
export const getXenoTrialsRelayViewsV259 = profile => routes.map(r=>view(r.id,profile?.modesV119));
const end = ['Le greffe rend leurs voix aux huit passagers. Depuis la navette, chacun peut enfin répondre en son nom.',
  'The clerk restores all eight votes. Aboard the shuttle, each passenger can finally answer for themselves.'];

// No save of its own. Unlocked chapters provide the only searchable evidence.
// A separate visit target always chooses a first chapter at an unvisited site.
export function readXenoTrialsRelayV259(profile, filter = {}, views = getXenoTrialsRelayViewsV259(profile), en = false) {
  const scope = filter.scope ?? 'relay', state = filter.state ?? 'all', query = fold(filter.query ?? '');
  const stamps = new Set(), matches = [], counts = new Map();
  let won=0, total=0, completed=0, relayWon=0, relayTotal=0;
  for (const route of views) {
    const line = channels.get(route.id);
    total += route.chapters.length;
    won += route.clearedCount;
    if (route.completed) completed++;
    if (line) {
      relayWon += route.clearedCount;
      relayTotal += route.chapters.length;
      if (route.completed) counts.set(line,(counts.get(line) || 0)+1);
    }
    for (const c of route.chapters) if (c.cleared) stamps.add(c.stageId);
    if (scope !== 'all' && (scope === 'relay' ? !line : line !== scope)) continue;
    if (state === 'new' && route.clearedCount || state === 'started' && (!route.clearedCount || route.completed)
      || state === 'done' && !route.completed || state === 'final' && route.clearedCount !== route.chapters.length-1) continue;
    const open = route.chapters.filter(c=>c.open);
    const current = open.find(c=>!c.cleared) || open.at(-1);
    const hit = query && open.find(c=>{
      const site=sites.get(c.stageId);
      return fold([c.title,c.titleEn,site.label,site.labelEn,en && autoTranslateV185(site.label)].filter(Boolean).join(' ')).includes(query);
    });
    if (query && !hit && !fold([route.label,route.labelEn,route.fighterId].join(' ')).includes(query)) continue;
    matches.push({ route, chapter:hit || current });
  }
  const next = views.find(r=>!stamps.has(r.chapters[0].stageId));
  const pages = Math.max(1, Math.ceil(matches.length/pageSize));
  const page = Math.min(pages-1, Math.max(0,Number.isInteger(filter.page) ? filter.page : 0));
  return { counts, relayWon, relayTotal, completed, won, total, visited:stamps.size, next, size:matches.length,
    entries:matches.slice(page*pageSize,(page+1)*pageSize), page, pages, scope, state };
}

function cards(board,en,disabled) {
  const cells = board.entries.map(({route:r,chapter:c})=>{
    const stage = sites.get(c.stageId);
    const place = en ? stage.labelEn || (stage.id==='xt254-orsay'?'Orsay / Night dock':autoTranslateV185(stage.label)) : stage.label;
    return `<button type="button" data-relay-chapter="${esc(c.id)}"${disabled}>
      <strong>${esc(label(r,en).split(' · ')[0])}</strong><b>${r.completed?'✓ ':''}${r.clearedCount}/${r.chapters.length}</b>
      <small>${esc(en?c.titleEn:c.title)} · ${esc(place)}</small>
      <i aria-hidden="true">${r.chapters.map(ch=>'<u class="'+(ch.cleared?'won':ch.id===c.id?'current':'')+'"></u>').join('')}</i></button>`;
  }).join('');
  return `<div class="xt-relay-grid">${cells || '<p>'+(en?'No open reading matches these filters.':'Aucun relevé ouvert ne correspond à ces filtres.')+'</p>'}</div>
    <div class="xt-relay-pages"><button type="button" data-relay-page="-1"${board.page?'':' disabled'} aria-label="${en?'Previous page':'Page précédente'}">←</button>
    <output aria-live="polite">${board.size} ${en?'records':'dossiers'} · ${board.page+1} / ${board.pages}</output>
    <button type="button" data-relay-page="1"${board.page+1<board.pages?'':' disabled'} aria-label="${en?'Next page':'Page suivante'}">→</button></div>`;
}

export function renderXenoTrialsRelayV259(profile,language,filter = {},views = getXenoTrialsRelayViewsV259(profile)) {
  const en = language==='en', b=readXenoTrialsRelayV259(profile,filter,views,en);
  const disabled = profile?.pending?' disabled':'';
  const channels = lines.map(l=>{
    const n = b.counts.get(l.id) || 0;
    return `<button type="button" data-relay-scope="${l.id}" aria-pressed="${b.scope===l.id}"><span>${l.id} · ${n}/${l.files.length}</span>
      <strong>${esc(en?l.titleEn:l.title)}</strong>
      <progress aria-label="${esc(en?l.titleEn:l.title)}" value="${n}" max="${l.files.length}"></progress></button>`;
  }).join('');
  const findings = lines.filter(l=>b.counts.get(l.id)===l.files.length)
    .map(l=>'<p data-relay-finding><b>'+esc(en?l.titleEn:l.title)+'</b> · '+esc(en?l.conclusionEn:l.conclusion)+'</p>').join('');
  const placeholder=en?'Fighter, open chapter or arena':'Combattant, chapitre ouvert ou arène';
  return `<summary><span>Arbiter / ${en?'Relay':'Relais'}</span><b>${b.relayWon} / ${b.relayTotal}</b></summary>
    <div class="xt-relay-head">
      <div><span>${en?'Appeal 08 · After Manifest':'Recours 08 · Après Manifeste'}</span><h3>${en?'Eight votes in dispute':'Huit voix en litige'}</h3>
      <p>${en?'The passengers have left, yet someone still votes in their names. Complete a line to recover its testimony.':
        'Les passagers ont embarqué. Quelqu’un vote encore en leur nom. Terminez une ligne pour obtenir sa déposition.'}</p></div>
      <div class="xt-relay-stamps"><span>${en?'Arena stamps':'Visas d’arène'}</span><strong>${b.visited} / ${sites.size}</strong>
      ${b.next?`<button type="button" data-relay-chapter="${esc(b.next.chapters[0].id)}"${disabled}>${en?'Next missing stamp':'Prochain visa manquant'} →</button>`:
        '<b>✓ '+(en?'All arenas won':'Toutes les arènes remportées')+'</b>'}</div>
    </div>
    <div class="xt-relay-lines">${channels}</div>${findings}
    ${b.relayWon===b.relayTotal?'<p data-relay-end>'+end[Number(en)]+'</p>':''}
    ${b.completed===views.length && b.won===b.total?`<div data-relay-archive>
      <span>MIRE / ${en?'Signed archive':'Archive signée'}</span>
      <strong>${b.completed} / ${views.length} · ${en?'All records closed':'Tous les dossiers sont clos'}</strong>
      <p>${en?'The sisters return the terminal to the dock. The crews now hold their own copies of the hearings.':
        'Les deux sœurs rendent le terminal au quai. Chaque équipe conserve désormais sa propre copie des auditions.'}</p></div>`:''}
    <div class="xt-relay-tools">
      <button type="button" data-relay-scope="relay" aria-pressed="${b.scope==='relay'}">${en?'Relay':'Relais'} · ${b.relayWon}/${b.relayTotal}</button>
      <button type="button" data-relay-scope="all" aria-pressed="${b.scope==='all'}">${en?'All routes':'Tous les parcours'} · ${b.completed}/${views.length}</button>
      <input type="search" data-relay-search aria-label="${placeholder}" placeholder="${placeholder}" maxlength="80" value="${esc(filter.query || '')}">
      <select data-relay-state aria-label="${en?'Progress':'Progression'}">${[
        ['all','Tous les états','All states'],['new','À commencer','Not started'],['started','En cours','In progress'],
        ['final','Finale à gagner','Final pending'],['done','Terminés','Completed']
      ].map(([id,fr,english])=>'<option value="'+id+'"'+(b.state===id?' selected':'')+'>'+(en?english:fr)+'</option>').join('')}</select>
    </div><div data-relay-results>${cards(b,en,disabled)}</div>
    <div class="xt-relay-total">${en?'All chapters':'Tous les chapitres'} · ${b.won} / ${b.total}
    <progress aria-label="${en?'All chapters':'Tous les chapitres'}" max="${b.total}" value="${b.won}"></progress></div>`;
}

export function bindXenoTrialsRelayV259(ui,language) {
  const panel = ui.el('relay');
  function update(change) {
    const filter=ui.relayFilterV259={...ui.relayFilterV259,page:0,...change};
    const profile=ui.state(), en=language()==='en';
    const board=readXenoTrialsRelayV259(profile,filter,undefined,en);
    filter.page=board.page;
    for (const b of panel.querySelectorAll('[data-relay-scope]')) b.setAttribute('aria-pressed',String(b.dataset.relayScope===board.scope));
    panel.querySelector('[data-relay-results]').innerHTML=cards(board,en,profile.pending?' disabled':'');
  }
  panel.addEventListener('input', e=>{
    if (e.target.matches('[data-relay-search]')) update({query:e.target.value});
    if (e.target.matches('[data-relay-state]')) update({state:e.target.value});
  });
  panel.addEventListener('keydown',e=>{
    if (e.key==='Enter' && e.target.matches('[data-relay-search]')) {
      e.preventDefault();
      panel.querySelector('[data-relay-results] [data-relay-chapter]')?.focus();
    }
  });
  panel.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if (!button || button.disabled || !panel.contains(button) || !panel.open || !ui.active || ui.selectionStep!=='activities'
      || ui.branchV119!=='character-routes' || ui.activityV119 || ui.isRunning() || ui.unsavedResult) return;
    const {relayScope,relayPage,relayChapter}=button.dataset;
    if (relayScope) return update({scope:relayScope});
    if (relayPage) {
      update({page:(ui.relayFilterV259?.page || 0)+Number(relayPage)});
      panel.querySelector('[data-relay-results] [data-relay-chapter]')?.focus();
      return;
    }
    if (!relayChapter || !ui.canCommit()) return;
    const profile=ui.state();
    if (profile.pending) return;
    const route=getXenoTrialsRelayViewsV259(profile).find(r=>r.chapters.some(c=>c.id===relayChapter && c.open));
    if (!route || !ui.followRouteV253(route.id,profile)) return;
    const target=ui.el('activity-board').querySelector(`[data-xt-activity="${relayChapter}"]`);
    target?.focus({preventScroll:true});
    target?.scrollIntoView?.({block:'center'});
  });
}
