import { XENO_TRIALS_CHARACTER_ROUTES_V258 as roster, XENO_TRIALS_NEW_CHARACTER_ROUTES_V258 as files,
  XENO_TRIALS_MANIFEST_GROUPS_V258 as groups, getXenoTrialsCharacterRouteViewV258 as view } from './xeno-trials-character-routes-v258.js';
import { XENO_TRIALS_STAGES_V96 as stages } from './xeno-trials-data-v96.js';
import { autoTranslateV185 } from './i18n-auto-v185.js';

const locations = new Map(stages.map(stage => [stage.id, stage]));
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const text = (item, field, en) => en && item[field + 'En'] || item[field];
const place = (stage, en) => !en ? stage.label : stage.labelEn ||
  (stage.id === 'xt254-orsay' ? 'Orsay / Night dock' : autoTranslateV185(stage.label));

// The register is a projection of the same validated readings as the chapter
// picker. A location can have many routes but only one stamp per profile.
export function readXenoTrialsManifestV258(profile, views = roster.map(r => view(r.id, profile?.modesV119))) {
  const routes = new Map(views.map(r => [r.id, r]));
  const records = files.map(f => routes.get(f.id));
  const won = new Set(), open = new Map();
  // Prefer a fresh reading over repeating a win. Within the same state, list
  // the shuttle records first so a new player can visit all nine new stops.
  for (const route of new Set([...records, ...views])) {
    for (const chapter of route.chapters) {
      if (!chapter.open || !locations.has(chapter.stageId)) continue;
      if (chapter.cleared) won.add(chapter.stageId);
      const prior = open.get(chapter.stageId);
      if (!prior || prior.chapter.cleared && !chapter.cleared) {
        open.set(chapter.stageId, { route, chapter });
      }
    }
  }
  const available = Array.from(open, ([id, entry]) => ({ ...entry, stage: locations.get(id), won: won.has(id) }));
  available.sort((a, b) => Number(a.won) - Number(b.won));
  const columns = groups.map(group => {
    const dossiers = group.routeIds.map(id => routes.get(id));
    return { group, dossiers, complete: dossiers.every(r => r.completed) };
  });
  const next = records.filter(r => !r.completed).sort((a,b) => b.clearedCount - a.clearedCount)[0];
  return { columns, next, available, totalSites:locations.size, visited:won.size,
    chapters:records.reduce((n,r) => n+r.chapters.length,0), victories:records.reduce((n,r) => n+r.clearedCount,0),
    complete:records.filter(r => r.completed).length, total:records.length };
}

export function renderXenoTrialsManifestV258(profile, language, current, views, preview) {
  const en = language === 'en', board = readXenoTrialsManifestV258(profile, views);
  const disabled = profile?.pending ? ' disabled' : '';
  const next = board.next;
  const stop = next && locations.get(next.chapters[next.clearedCount].stageId);
  const columns = board.columns.map(({group, dossiers, complete}, i) => {
    const links = dossiers.map(route => {
      const count = route.clearedCount;
      const stage = locations.get(route.chapters[Math.min(count, route.chapters.length-1)].stageId);
      return `<button type="button" data-manifest-route="${route.id}"${disabled}${current === route.id ? ' aria-current="true"' : ''}>
        <strong>${esc(text(route,'label',en).split(' · ')[0])}</strong>
        <b>${route.completed ? '✓ ' : ''}${count}/${route.chapters.length}</b>
        <small>${esc(place(stage,en))}</small></button>`;
    }).join('');
    return `<section><h4><span>0${i+1}</span> ${esc(text(group,'title',en))}</h4>${links}
      ${complete ? '<p>'+esc(text(group,'conclusion',en))+'</p>' : ''}</section>`;
  }).join('');
  const options = board.available.map(({stage,won}) =>
    `<option value="${stage.id}">${won ? '✓ ' : ''}${esc(place(stage,en))}</option>`).join('');
  return `<summary><span>Arbiter / ${en ? 'Manifest' : 'Manifeste'}</span><b>${board.complete} / ${board.total}</b></summary>
    <div class="xt-manifest-lead">
      ${stop && preview ? '<div class="xt-manifest-image" aria-hidden="true">'+preview(stop)+'</div>' : ''}
      <div><span>${en ? 'Shuttle log' : 'Journal de navette'} · ${board.victories} / ${board.chapters}</span>
        <h3>${en ? 'Eight names on board' : 'Huit noms à bord'}</h3>
        <p>${en ? 'Eight witnesses had left before the vote. Trace the signatures from the dock to the shuttle.' :
          'Huit témoins avaient quitté la station avant le vote. Suivez leurs signatures du quai à la navette.'}</p></div>
      ${next ? `<button type="button" data-manifest-route="${next.id}"${disabled}>${next.clearedCount ? en ? 'Resume' : 'Reprendre' : en ? 'Open' : 'Ouvrir'} · ${esc(text(next,'label',en).split(' · ')[0])} →</button>`
        : `<b>${en ? 'Manifest restored' : 'Manifeste reconstitué'} ✓</b>`}
    </div>
    <div class="xt-manifest-grid">${columns}</div>
    <div class="xt-manifest-sites">
      <div><span>${en ? 'All character routes' : 'Tous les parcours individuels'}</span>
      <strong>${board.visited} / ${board.totalSites} ${en ? 'arenas won' : 'arènes remportées'}</strong>
      <progress max="${board.totalSites}" value="${board.visited}" aria-label="${en ? 'Arenas won' : 'Arènes remportées'}"></progress>
      <p>${en ? 'One stamp per arena. Find a chapter at any available destination.' : 'Un visa par arène. Choisissez une destination pour retrouver son chapitre.'}</p></div>
      <label>${en ? 'Available destinations' : 'Destinations accessibles'} · ${board.available.length}
        <select data-manifest-picker${disabled}>${options}</select></label>
      <button type="button" data-manifest-site${disabled}>${en ? 'Find chapter' : 'Trouver le chapitre'} →</button>
    </div>`;
}

export function followXenoTrialsManifestV258(ui, button, getViews) {
  const panel = ui.el('manifest');
  if (!button || !panel?.open || button.disabled || !panel.contains(button) || !ui.active || !ui.canCommit()
    || ui.selectionStep !== 'activities' || ui.branchV119 !== 'character-routes' || ui.activityV119
    || ui.isRunning() || ui.unsavedResult) return false;
  const profile = ui.state();
  if (profile.pending) return false;
  if (button.dataset.manifestRoute && files.some(r => r.id === button.dataset.manifestRoute)) {
    return ui.followRouteV253(button.dataset.manifestRoute, profile);
  }
  if (!Object.hasOwn(button.dataset, 'manifestSite')) return false;
  const id = panel.querySelector('[data-manifest-picker]')?.value;
  const entry = readXenoTrialsManifestV258(profile, getViews?.(profile)).available.find(row => row.stage.id === id);
  if (!entry || !ui.followRouteV253(entry.route.id, profile)) return false;
  // Guide focus only. The normal chapter action still performs every check
  // and the player can read the dossier before committing to the fight.
  const target = ui.el('activity-board').querySelector(`[data-xt-activity="${entry.chapter.id}"]`);
  target?.focus({ preventScroll:true });
  target?.scrollIntoView?.({ block:'center' });
  return true;
}
