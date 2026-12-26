// V188 spec 015 — interface of the interstellar voyage: the star chart over the galaxy map (zoom, pan,
// plotted route, landmarks), the close system view, the navigation panel (cost, tank, dates, why a jump is
// refused and what to do, the navigator's comment, the ship log), the pod flow (sleep, mid-route wakes,
// arrival), ARGOS's watch report, the orbit view and the orbited world behind the title.
// The rules live in `voyage-v188.js` and `star-chart-v188.js`; the pictures in `star-map-view-v188.js`.
// The application passes its own services (`deps`): this module never touches the save storage itself.
import { CHART_SECTORS_V188, CHART_LANDMARKS_V188, CLOSED_ZONES_V188, worldChartPositionV188, worldSystemV188, chartSystemV188, routeSummaryV188,
  landmarkCardV188, landmarkLogV188, systemBodiesV188, isWorldOffChartV188, chartSectorV188, TANTALUS_SPEED_SOURCE_V188 } from './star-chart-v188.js';
import { createChartViewV188, fitChartViewV188, sectorChartViewV188, chartToScreenV188, zoomChartViewV188, chartZoomBandV188, bodyOffsetV188, drawStarChartV188,
  drawSystemViewV188, drawOrbitViewV188, drawTitleOrbitV188, drawTitleDiscV188, bindChartInputV188, CHART_ZOOM_LIMITS_V188, VOYAGE_ART_SLOTS_V188 } from './star-map-view-v188.js';
import { getJumpReadinessV115, getShipWorldIdV116 } from './galaxy-jump-v115.js';
import { driftContractsV188, pressingReportLinesV188 } from './contract-drift-v188.js';
import { voyageStateV188, confirmVoyageV188, cancelVoyageV188, departVoyageV188, arriveVoyageV188, finalizeArrivalV188, markArrivalSeenV188, voyageSequenceIdV188,
  wakeEventV188, wakeChoicesV188, resolveWakeChoiceV188, completeWakeAboardV188, bindWakeCrisisV188, jumpGuidanceV188, offChartGuidanceV188, voyageTextV188, voyageRouteLineV188,
  navigatorCommentV188, voyageLogV188, VOYAGE_LOG_HEADING_V188, watchReportV188, worldSectorNameV188, voyageSuppliesCostV188, landingSitesV188, selectedLandingSiteV188,
  chooseLandingSiteV188, crewAgeGapV188 } from './voyage-v188.js';
import { voyageCinematicContextV188 } from './voyage-cinematics-v188.js';
import { landingSiteTemplateDistancesV188, landingSingleSiteReasonV188 } from './landing-sites-v188.js';
import { VOYAGE_STOWAWAY_ID_V188, VOYAGE_STOWAWAY_NAME_V188, VOYAGE_STOWAWAY_TEXT_V188, VOYAGE_STOWAWAY_QUEST_ID_V188, stowawayAboardV188 } from './voyage-stowaway-v188.js';
import { crewQuestActionsV188, acceptCrewQuestV188, crewQuestStepV188, answerCrewQuestStepV188, crewQuestDoneV188, getCrewQuestV188 } from './crew-quests-v188.js';

const STORY_START_WORLD_ID = 'world-05-lethe'; // Cocyte: where the story opens (bible §1); the title's default without a played save

export function createVoyageUiV188(deps) {
  const { worlds, byId, escapeHtml, toast } = deps;
  const lang = () => deps.language() === 'en' ? 'en' : 'fr', en = () => lang() === 'en';
  const save = () => deps.save();
  const worldOf = id => worlds.find(world => world.id === id) || null, nameOf = id => worldOf(id)?.name || id;
  const visible = world => deps.visibleWorld(world);
  let view = null, unbind = null, boundHost = null, systemHits = [];

  // —— Chart ——
  const mapSize = () => { const box = byId('star-map')?.getBoundingClientRect?.(); return { W: Math.max(320, Math.round(box?.width || 900)), H: Math.max(320, Math.round(box?.height || 670)) }; };
  function ensureView() {
    if (view) return view;
    const { W, H } = mapSize(), sectorId = worldChartPositionV188(getShipWorldIdV116(save()))?.sectorId;
    view = sectorId ? sectorChartViewV188(sectorId, W, H) : fitChartViewV188(W, H);
    return view;
  }
  /** Percent position of a world's button on the chart, at the current zoom and pan. */
  function nodePlacement(world) {
    const { W, H } = mapSize(), position = worldChartPositionV188(world.id), current = ensureView();
    if (!position) return { left: 50, top: 50 };
    const at = chartToScreenV188(current, W, H, position.x, position.y), offset = bodyOffsetV188(position.systemId, world.id, current.scale);
    return { left: (at.x + offset.dx) / W * 100, top: (at.y + offset.dy) / H * 100 };
  }
  /** Percent position on the whole chart (no zoom): the phone grid keeps the chart's geography. */
  function chartPercent(world) {
    const position = worldChartPositionV188(world.id), fit = fitChartViewV188(100, 100);
    if (!position) return { left: 50, top: 50 };
    const at = chartToScreenV188(fit, 100, 100, position.x, position.y), offset = bodyOffsetV188(position.systemId, world.id, 4);
    return { left: Math.max(0, Math.min(100, at.x + offset.dx * .2)), top: Math.max(0, Math.min(100, at.y + offset.dy * .2)) };
  }
  function chartModel() {
    const data = save(), orbit = getShipWorldIdV116(data), active = deps.activeWorld();
    const route = active && active.id !== orbit ? routeSummaryV188(data, orbit, active.id) : null, legs = [];
    const state = voyageStateV188(data), plotted = state.pending || state.transit;
    const systemOf = id => worldSystemV188(id)?.id;
    if (plotted) legs.push({ from: systemOf(plotted.originId), to: systemOf(plotted.destinationId), kind: 'sector' });
    else if (route) for (const leg of route.recommended === 'route' ? route.route.legs : [route.direct]) legs.push({ from: systemOf(leg.originId), to: systemOf(leg.destinationId), kind: leg.kind });
    const hiddenSystemIds = [...new Set(worlds.filter(world => !visible(world)).map(world => systemOf(world.id)))].filter(id => chartSystemV188(id)?.worldIds.every(worldId => !visible(worldOf(worldId))));
    return { view: ensureView(), language: lang(), shipSystemId: systemOf(orbit), activeSystemId: active ? systemOf(active.id) : null, hiddenSystemIds,
      closedSectorIds: CLOSED_ZONES_V188.filter(zone => !zone.isOpen(data)).map(zone => zone.sectorId), routeLegs: legs.filter(leg => leg.from && leg.to && leg.from !== leg.to),
      rangeLy: Math.max(0, Number(data.galaxy?.resources?.fuel) || 0) };
  }
  function drawChart() {
    const map = byId('star-map'), canvas = map?.querySelector('[data-star-chart-v188]');
    if (!canvas) return;
    const { W, H } = mapSize();
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const ctx = canvas.getContext?.('2d'); if (!ctx) return;
    drawStarChartV188(ctx, W, H, chartModel());
    map.dataset.zoomV188 = chartZoomBandV188(ensureView().scale);
  }
  const LANDMARK_ON_WORLD_LY_V188 = 4; // [PROPOSÉ] distance under which a landmark pin is read as « on » a charted world
  function placeNodes() {
    const map = byId('star-map'); if (!map) return;
    const { W, H } = mapSize(), current = ensureView();
    for (const node of map.querySelectorAll('.world-node')) { const world = worldOf(node.dataset.worldId); if (!world) continue; const p = nodePlacement(world); node.style.left = `${p.left}%`; node.style.top = `${p.top}%`; }
    for (const node of map.querySelectorAll('.landmark-node-v188[data-landmark-v188]')) { const mark = CHART_LANDMARKS_V188.find(entry => entry.id === node.dataset.landmarkV188); if (!mark) continue;
      const at = chartToScreenV188(current, W, H, mark.x, mark.y); node.style.left = `${(at.x + mark.pin[0]) / W * 100}%`; node.style.top = `${(at.y + mark.pin[1]) / H * 100}%`; }
  }
  const changed = () => { placeNodes(); drawChart(); };
  /** Called by the application right after it wrote the world buttons into the map. */
  function decorateMap(map) {
    if (!map) return;
    const labels = en() ? { zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'WHOLE CHART', sector: 'SHIP SECTOR', help: 'Drag to pan · wheel or pinch to zoom · arrows, + and − on the keyboard', archive: 'archive card' }
      : { zoomIn: 'Zoom avant', zoomOut: 'Zoom arrière', fit: 'CARTE ENTIÈRE', sector: 'SECTEUR DU VAISSEAU', help: 'Glisser pour déplacer · molette ou pincement pour zoomer · flèches, + et − au clavier', archive: 'fiche d’archive' };
    const marks = CHART_LANDMARKS_V188.map(mark => `<button type="button" class="landmark-node-v188" data-landmark-v188="${mark.id}" title="${escapeHtml(mark.name)} · ${labels.archive}" aria-label="${escapeHtml(mark.name)} · ${labels.archive}"><span>${escapeHtml(mark.name)}</span></button>`).join('');
    map.insertAdjacentHTML('afterbegin', `<canvas class="star-chart-canvas-v188" data-star-chart-v188 data-art-slot-v188="${VOYAGE_ART_SLOTS_V188.chart}" aria-hidden="true"></canvas>`);
    map.insertAdjacentHTML('beforeend', `${marks}<div class="chart-controls-v188" role="group" aria-label="${en() ? 'Chart view' : 'Vue de la carte'}"><button type="button" class="button compact" data-chart-zoom-v188="in" aria-label="${labels.zoomIn}">+</button><button type="button" class="button compact" data-chart-zoom-v188="out" aria-label="${labels.zoomOut}">−</button><button type="button" class="button compact" data-chart-zoom-v188="fit">${labels.fit}</button><button type="button" class="button compact" data-chart-zoom-v188="sector">${labels.sector}</button></div><p class="chart-help-v188">${labels.help}</p>`);
    // RM-6 (owner decision 2026-12-05): a landmark that sits on a charted world (LV-426 · Acheron on « Acheron / LV-426 »)
    // keeps its pin but shows its caption only on hover or focus, so the two labels no longer pile up around Zeta.
    const charted = [...map.querySelectorAll('.world-node[data-world-id]')].map(node => worldChartPositionV188(node.dataset.worldId)).filter(Boolean);
    for (const node of map.querySelectorAll('.landmark-node-v188[data-landmark-v188]')) {
      const mark = CHART_LANDMARKS_V188.find(entry => entry.id === node.dataset.landmarkV188);
      if (mark && charted.some(at => Math.hypot(at.x - mark.x, at.y - mark.y) < LANDMARK_ON_WORLD_LY_V188)) node.dataset.landmarkOnWorldV188 = 'true';
    }
    // Phones hide the pins with the chart canvas: the same archive cards stay one tap away in a strip under the map.
    map.parentElement?.querySelector?.('[data-chart-archives-v188]')?.remove();
    map.insertAdjacentHTML('afterend', `<nav class="chart-archives-v188" data-chart-archives-v188 aria-label="${en() ? 'Franchise landmarks: archive cards, not visitable' : 'Repères de la franchise : fiches d’archive, non visitables'}"><p class="eyebrow">${en() ? 'LANDMARKS · ARCHIVES' : 'REPÈRES · ARCHIVES'}</p>${CHART_LANDMARKS_V188.map(mark => `<button type="button" class="button compact" data-landmark-v188="${mark.id}" aria-label="${escapeHtml(mark.name)} · ${labels.archive}">${escapeHtml(mark.name)}</button>`).join('')}</nav>`);
    map.tabIndex = 0;
    if (boundHost !== map) { unbind?.(); boundHost = map; unbind = bindChartInputV188(map, { view: ensureView, size: mapSize, changed }); }
    placeNodes(); drawChart();
  }
  function zoom(action) {
    const { W, H } = mapSize(), current = ensureView();
    if (action === 'in') zoomChartViewV188(current, CHART_ZOOM_LIMITS_V188.step, W, H);
    else if (action === 'out') zoomChartViewV188(current, 1 / CHART_ZOOM_LIMITS_V188.step, W, H);
    else if (action === 'fit') Object.assign(current, fitChartViewV188(W, H));
    else Object.assign(current, sectorChartViewV188(worldChartPositionV188(getShipWorldIdV116(save()))?.sectorId, W, H));
    changed();
  }
  /** Brings a world into view when it is selected from outside the chart (search, route stop-over, system view). */
  function focusWorld(worldId) {
    const position = worldChartPositionV188(worldId), { W, H } = mapSize(), current = ensureView();
    if (!position) return;
    const at = chartToScreenV188(current, W, H, position.x, position.y);
    if (at.x < 30 || at.y < 30 || at.x > W - 30 || at.y > H - 30) { current.cx = position.x; current.cy = position.y; }
  }

  // —— World detail: sector, close system view ——
  function detailHtml(world) {
    const system = worldSystemV188(world.id), sectorName = worldSectorNameV188(world.id, lang());
    if (!system) return '';
    const bodies = systemBodiesV188(system.id, { save: save() }).filter(body => visible(worldOf(body.worldId)));
    const orbit = getShipWorldIdV116(save());
    const list = bodies.map(body => `<button type="button" class="button compact system-body-v188${body.worldId === world.id ? ' active' : ''}" data-voyage-body-v188="${body.worldId}" aria-pressed="${body.worldId === world.id}">${escapeHtml(body.name)}${body.kind === 'station' ? (en() ? ' · station' : ' · station') : ''}${body.worldId === orbit ? ' · TANTALUS' : ''}</button>`).join('');
    return `<section class="system-view-v188" data-system-view-v188="${system.id}"><p class="eyebrow">${en() ? 'SYSTEM' : 'SYSTÈME'} · ${escapeHtml(system.starName.toUpperCase())} · ${escapeHtml(sectorName.toUpperCase())}</p><canvas width="320" height="150" data-system-canvas-v188 data-art-slot-v188="${VOYAGE_ART_SLOTS_V188.system}" role="img" aria-label="${en() ? `Close view of the ${escapeHtml(system.starName)} system: ${bodies.length} bodies` : `Vue rapprochée du système ${escapeHtml(system.starName)} : ${bodies.length} corps`}"></canvas><div class="system-bodies-v188">${list}</div></section>`;
  }
  function drawSystem(world) {
    const canvas = byId('world-detail')?.querySelector('[data-system-canvas-v188]'), system = worldSystemV188(world.id);
    const ctx = canvas?.getContext?.('2d'); if (!ctx || !system) return;
    const orbit = getShipWorldIdV116(save());
    const bodies = systemBodiesV188(system.id, { save: save() }).filter(body => visible(worldOf(body.worldId)))
      .map(body => ({ world: worldOf(body.worldId), active: body.worldId === world.id, shipHere: body.worldId === orbit }));
    systemHits = drawSystemViewV188(ctx, canvas.width, canvas.height, { starName: system.starName, bodies, language: lang() });
    canvas.onclick = event => { const box = canvas.getBoundingClientRect(), x = (event.clientX - box.left) * canvas.width / box.width, y = (event.clientY - box.top) * canvas.height / box.height;
      const hit = systemHits.find(entry => Math.hypot(entry.x - x, entry.y - y) <= entry.radius); if (hit) select(hit.worldId); };
  }
  function select(worldId) { const world = worldOf(worldId); if (!world || !visible(world)) return; focusWorld(worldId); deps.setActiveWorld(world); }

  // —— Navigation panel ——
  function guidanceHtml(list) {
    return list.map(entry => `<div class="hint voyage-guidance-v188" role="note" data-jump-guidance-v188="${entry.code}"${entry.code === 'infestation' ? ' data-jump-infestation-guidance-v188' : ''}><p>${escapeHtml(entry.why)}</p><p>${escapeHtml(entry.how)}</p></div>`).join('');
  }
  /** The navigation panel of the world detail. `legacyHtml` is the charging block of a jump started before this lot. */
  function jumpPanelHtml(activeWorld, legacyHtml = '') {
    const data = save(), state = voyageStateV188(data), orbitId = getShipWorldIdV116(data), orbital = worldOf(orbitId);
    const readiness = getJumpReadinessV115(data, activeWorld, worlds), route = routeSummaryV188(data, orbitId, activeWorld.id);
    const text = (key, values) => escapeHtml(voyageTextV188(key, lang(), values));
    const parts = [`<p class="eyebrow">TANTALUS · ${en() ? 'NAVIGATION TABLE' : 'TABLE DE NAVIGATION'}</p>`,
      `<p>${en() ? 'ORBIT' : 'ORBITE'} · ${escapeHtml(orbital?.name || (en() ? 'Position undetermined' : 'Position indéterminée'))} · ${escapeHtml(worldSectorNameV188(orbitId, lang()))}</p>`, legacyHtml];
    const busy = state.transit || state.pending;
    if (state.transit) parts.push(`<p role="status" data-voyage-transit-v188>${text('transit', { origin: nameOf(state.transit.originId), destination: nameOf(state.transit.destinationId), spent: state.transit.spentDays, days: state.transit.days })}</p>`,
      guidanceHtml(jumpGuidanceV188(data, { codes: ['transit'] }, activeWorld.id, lang())));
    else if (state.pending) parts.push(`<p role="status" data-voyage-pending-v188>${text('confirmed', { world: nameOf(state.pending.destinationId) })}</p>`);
    if (route && !legacyHtml) {
      const stock = Math.round(Number(data.hub?.systems?.supplies) || 0), day = Math.max(1, Math.floor(Number(data.clock?.day) || 1));
      parts.push(`<p data-voyage-route-v188>${escapeHtml(voyageRouteLineV188(route.direct, route.tank, lang()))}</p>`,
        `<p class="detail-copy">${text('dates', { depart: day, arrive: day + route.direct.days })} · ${text('supplies', { supplies: voyageSuppliesCostV188(route.direct.days), stock })}</p>`);
      if (route.route) parts.push(`<p class="detail-copy" data-voyage-staged-v188>${text('staged', { jumps: route.route.legs.length, fuel: route.route.fuel, days: route.route.days, stop: nameOf(route.nextStopId) })}</p>`);
    }
    const hidden = offChartGuidanceV188(data, activeWorld.id, lang());
    if (!busy && !legacyHtml) parts.push(guidanceHtml(hidden ? [{ code: 'off-chart', ...hidden }] : jumpGuidanceV188(data, readiness, activeWorld.id, lang(), { route, worldName: nameOf })));
    // Review 2026-12-05: while a charging jump is shown (`legacyHtml`), the navigator does not comment the selected world
    // (« On y est déjà… » under « DESTINATION · Nacre-7 » contradicted the charging route).
    const comment = legacyHtml ? null : navigatorCommentV188(data, { readiness, route, destinationId: activeWorld.id, worldName: nameOf }, lang());
    if (comment) parts.push(`<blockquote class="voyage-navigator-v188" data-voyage-navigator-v188><p class="eyebrow">${escapeHtml(comment.speaker)} · ${escapeHtml(comment.role)}</p>${comment.lines.map(line => `<p>${escapeHtml(line)}</p>`).join('')}</blockquote>`);
    if (!legacyHtml) {
      if (state.pending) parts.push(`<button class="button compact wide" data-voyage-cancel-v188>${en() ? 'CANCEL THE JUMP' : 'ANNULER LE SAUT'}</button>`);
      else parts.push(`<button class="button primary wide" data-confirm-jump-v115="${activeWorld.id}" ${readiness.ready && !busy ? '' : 'disabled'}>${en() ? 'CONFIRM THE JUMP' : 'CONFIRMER LE SAUT'}</button>`);
      if (!busy && route?.route && route.nextStopId !== activeWorld.id) parts.push(`<button class="button compact wide" data-voyage-select-v188="${route.nextStopId}">${en() ? 'SELECT THE STOP-OVER' : 'CHOISIR L’ESCALE'} : ${escapeHtml(nameOf(route.nextStopId))}</button>`);
    }
    const arrival = state.lastArrival;
    if (arrival && arrival.destinationId === orbitId) parts.push(`<div class="button-row"><button class="button compact" data-voyage-report-v188>${en() ? 'WATCH REPORT' : 'RAPPORT DE VEILLE'}</button><button class="button compact" data-voyage-orbit-v188>${en() ? 'ORBIT VIEW' : 'VUE ORBITALE'}</button></div>`);
    // Spec 015 (V-7, 2026-11-28): the landing site is chosen in the orbit view, so it stays open in orbit even before any jump (a new game above Cocyte).
    else if (!state.transit) parts.push(`<div class="button-row"><button class="button compact" data-voyage-orbit-v188>${en() ? 'ORBIT VIEW · LANDING SITE' : 'VUE ORBITALE · SITE D’ATTERRISSAGE'}</button></div>`);
    const log = voyageLogV188(data, lang(), nameOf, 8);
    parts.push(`<details class="voyage-log-v188" data-voyage-log-v188><summary>${VOYAGE_LOG_HEADING_V188[lang()]} (${log.length})</summary>${log.length ? `<ol>${log.map(entry => `<li><span>${escapeHtml(entry.date)}</span> ${escapeHtml(entry.text)}</li>`).join('')}</ol>` : `<p class="detail-copy">${en() ? 'No entry yet.' : 'Aucune entrée.'}</p>`}<p class="detail-copy">${escapeHtml(TANTALUS_SPEED_SOURCE_V188[lang()])}</p></details>`);
    return `<section id="galaxy-jump-panel-v116" class="galaxy-jump-v115 voyage-panel-v188">${parts.join('')}</section>`;
  }

  // —— Dialog pictures (Canvas placeholders behind named slots) ——
  const sceneLoader = {
    world: null, sweep: 1, timer: null,
    preload() {},
    subscribe(slot, repaint) {
      if (slot !== VOYAGE_ART_SLOTS_V188.orbit || deps.reducedMotion()) return () => {};
      this.sweep = 0; clearInterval(this.timer);
      this.timer = setInterval(() => { this.sweep = Math.min(1, this.sweep + .05); repaint(); if (this.sweep >= 1) clearInterval(this.timer); }, 120); // one pass of 2.4 s, then still
      return () => clearInterval(this.timer);
    },
    draw(ctx, slot, W, H, { language } = {}) {
      if (slot === VOYAGE_ART_SLOTS_V188.orbit) {
        drawOrbitViewV188(ctx, W, H, { world: this.world });
        const x = W * (.3 + .56 * this.sweep);
        ctx.strokeStyle = 'rgba(141,240,176,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W * .26, H * .32); ctx.lineTo(x, H); ctx.stroke();
        ctx.fillStyle = '#8df0b0'; ctx.font = '600 12px monospace'; ctx.textAlign = 'left';
        ctx.fillText(`${language === 'en' ? 'SENSOR SWEEP' : 'BALAYAGE CAPTEURS'} ${Math.round(this.sweep * 100)} %`, 12, 20);
        return;
      }
      // watch report and wake cards: the pod, a terminal, an alert tint for a wake
      const wake = String(slot).startsWith('voyage-wake');
      ctx.fillStyle = '#071013'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#10202a'; ctx.fillRect(0, H * .74, W, H * .26);
      ctx.fillStyle = '#1c2c32'; ctx.fillRect(W * .08, H * .5, W * .42, H * .2);
      ctx.strokeStyle = 'rgba(190,230,240,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W * .09, H * .5); ctx.quadraticCurveTo(W * .1, H * .12, W * .22, H * .1); ctx.stroke();
      ctx.fillStyle = wake ? 'rgba(227,198,111,.75)' : 'rgba(141,240,176,.6)'; ctx.fillRect(W * .1, H * .47, W * .38, 5);
      ctx.fillStyle = '#0b1a14'; ctx.fillRect(W * .6, H * .18, W * .32, H * .46); ctx.strokeStyle = wake ? '#e3c66f' : '#4f8966'; ctx.lineWidth = 2; ctx.strokeRect(W * .6, H * .18, W * .32, H * .46);
      ctx.fillStyle = wake ? '#e3c66f' : '#8df0b0'; ctx.font = '600 13px monospace'; ctx.textAlign = 'left'; ctx.fillText('ARGOS', W * .62, H * .28);
      for (let i = 0; i < 5; i++) ctx.fillRect(W * .62, H * (.34 + i * .055), W * (.14 + (i * 37 % 12) / 100), 3);
      if (wake) { ctx.fillStyle = 'rgba(227,160,60,.1)'; ctx.fillRect(0, 0, W, H); }
    }
  };
  function openDialog(options) {
    const scene = deps.openDialog({ language: lang(), loader: sceneLoader, ...options });
    scene?.dialog?.classList.add('voyage-dialog-v188');
    return scene;
  }

  // —— Arrival: watch report, then orbit view ——
  function openWatchReport({ thenOrbit = true } = {}) {
    const report = watchReportV188(save(), lang(), nameOf);
    if (!report) return null;
    deps.commitCandidate(candidate => markArrivalSeenV188(candidate, 'report'));
    return openDialog({ slot: 'voyage-watch-report', title: report.heading, text: [...report.lines, ...pressingReportLinesV188(save(), lang()), ...report.changes].join('\n'),
      options: [{ id: 'orbit', label: en() ? 'ORBIT VIEW' : 'VUE ORBITALE' }], dismissLabel: en() ? 'CLOSE' : 'FERMER',
      onChoose: () => { if (thenOrbit) setTimeout(openOrbitView, 0); return null; } });
  }
  function orbitText(world) {
    const data = save(), state = data.galaxy?.worldState?.[world.id] || {}, arrival = voyageStateV188(data).lastArrival, lines = [];
    lines.push(en() ? `Sensor sweep · infestation ${Math.round(state.infestation ?? 0)}% · stability ${Math.round(state.stability ?? 0)}% · quarantine ${Math.round(state.quarantine ?? 0)}% · population ${Math.round(state.population ?? 0)}`
      : `Balayage capteurs · infestation ${Math.round(state.infestation ?? 0)}\u00a0% · stabilité ${Math.round(state.stability ?? 0)}\u00a0% · quarantaine ${Math.round(state.quarantine ?? 0)}\u00a0% · population ${Math.round(state.population ?? 0)}`);
    if (arrival && arrival.destinationId === world.id) lines.push(en() ? `Trip: ${arrival.ly} light-years in ${arrival.days} days from ${nameOf(arrival.originId)} · ${arrival.fuel} fuel · ${arrival.supplies} supplies · day ${arrival.departDay} → day ${arrival.arriveDay}`
      : `Trajet : ${String(arrival.ly).replace('.', ',')} années-lumière en ${arrival.days} jours depuis ${nameOf(arrival.originId)} · ${arrival.fuel} u. de carburant · ${arrival.supplies} u. de vivres · jour ${arrival.departDay} → jour ${arrival.arriveDay}`);
    const gap = crewAgeGapV188(data);
    if (gap.sleptDays) lines.push(en() ? `Crew’s cumulative hypersleep: ${gap.sleptDays} days over ${gap.jumps} jump${gap.jumps > 1 ? 's' : ''}.` : `Hypersommeil cumulé de l’équipage : ${gap.sleptDays} jours sur ${gap.jumps} saut${gap.jumps > 1 ? 's' : ''}.`);
    return lines;
  }
  function openOrbitView() {
    const data = save(), world = worldOf(getShipWorldIdV116(data));
    if (!world) return null;
    deps.commitCandidate(candidate => markArrivalSeenV188(candidate, 'orbit'));
    sceneLoader.world = world;
    const campaign = deps.plannedCampaign?.(world.id) || null;
    const build = (note = null) => {
      const sites = landingSitesV188(campaign, lang()), chosen = selectedLandingSiteV188(save(), campaign), lines = orbitText(world);
      // Spec 015 (V-7): each site with its way in and its walking distance to the objective (level graph, 51 px per metre).
      const metres = sites.length ? landingSiteTemplateDistancesV188(campaign) : {};
      const entry = site => site.entry === 'airlock' ? (en() ? 'airlock' : 'sas') : site.entry === 'ramp' ? (en() ? 'dropship ramp' : 'rampe du dropship') : '';
      if (sites.length) lines.push(en() ? `Landing site for « ${campaign.name} »: ${sites.find(site => site.id === chosen)?.name}.` : `Site d’atterrissage pour « ${campaign.name} » : ${sites.find(site => site.id === chosen)?.name}.`,
        ...sites.map(site => `${site.id === chosen ? '▶' : '·'} ${site.name}${entry(site) ? ` (${entry(site)}${Number.isFinite(metres[site.id]) ? `, ${en() ? 'objective at' : 'objectif à'} ${metres[site.id]} m` : ''})` : ''}${site.note ? ` : ${site.note}` : ''}`));
      else if (campaign && landingSingleSiteReasonV188(campaign.id, lang())) lines.push(`${en() ? 'Landing: a single site for this mission' : 'Atterrissage : un seul site pour cette mission'} (${landingSingleSiteReasonV188(campaign.id, lang())}).`);
      else lines.push(en() ? 'Landing: a single site is charted for the operations of this world.' : 'Atterrissage : un seul site est relevé pour les opérations de ce monde.');
      return { text: lines.join('\n'), feedback: note,
        options: [...sites.filter(site => site.id !== chosen).map(site => ({ id: `site:${site.id}`, label: `${en() ? 'LAND AT' : 'POSER À'} : ${site.name}` })), { id: 'continue', label: en() ? 'CONTINUE' : 'CONTINUER' }] };
    };
    const first = build();
    return openDialog({ slot: VOYAGE_ART_SLOTS_V188.orbit, title: `${en() ? 'IN ORBIT' : 'EN ORBITE'} · ${world.name}`, text: first.text, options: first.options,
      onChoose: id => {
        if (!String(id).startsWith('site:')) return null;
        const siteId = String(id).slice(5);
        const done = deps.commitCandidate(candidate => chooseLandingSiteV188(candidate, campaign, siteId));
        return build(done ? (en() ? 'Landing site recorded.' : 'Site d’atterrissage enregistré.') : null);
      } });
  }

  // —— Mid-route wake ——
  function wakeObjective() {
    const transit = voyageStateV188(save()).transit, event = wakeEventV188(transit?.wakeId);
    if (!event) return '';
    return transit.phase === 'resolved' ? voyageTextV188('backToPod', lang()) : `${voyageTextV188('wakeObjective', lang(), { title: event.title[lang()] })} ${event.text[lang()].replace('{day}', transit.spentDays)}`;
  }
  function openWakeCard() {
    const transit = voyageStateV188(save()).transit, event = wakeEventV188(transit?.wakeId);
    if (!event || transit.phase !== 'card') return null;
    const intro = `${event.text[lang()].replace('{day}', transit.spentDays)}${event.found ? `\n${event.found[lang()]}` : ''}`;
    const options = () => wakeChoicesV188(save(), lang()).filter(entry => entry.available).map(entry => ({ id: entry.id, label: entry.label }));
    return openDialog({ slot: `voyage-wake-${event.id}`, title: `ARGOS · ${event.title[lang()]}`, text: intro, options: options(),
      onChoose: id => {
        if (id === 'back') { syncHub(); return null; }
        let outcome = null;
        const done = deps.commitCandidate(candidate => { outcome = resolveWakeChoiceV188(candidate, id, lang()); return true; });
        if (!done || !outcome) return { text: intro, options: options() };
        syncHub();
        return { text: `${outcome.result}\n${voyageTextV188('backToPod', lang())}`, options: [{ id: 'back', label: en() ? 'BACK TO THE POD' : 'RETOUR AU CAISSON' }] };
      } });
  }

  // —— Pod flow ——
  function tripContext(extra = {}) {
    const data = save(), state = voyageStateV188(data), trip = state.transit || state.pending || state.lastArrival;
    if (!trip) return {};
    const arrival = state.lastArrival, ly = arrival?.destinationId === trip.destinationId ? arrival.ly : routeSummaryV188(data, trip.originId, trip.destinationId)?.direct.ly ?? 0;
    return voyageCinematicContextV188({ originName: nameOf(trip.originId), destinationName: nameOf(trip.destinationId), ly, days: trip.days ?? arrival?.days ?? 0,
      departDay: trip.departDay ?? data.clock?.day ?? 1, arriveDay: arrival?.arriveDay ?? data.clock?.day ?? 1, spentDays: trip.spentDays ?? 0,
      origin: worldOf(trip.originId), destination: worldOf(trip.destinationId), ...extra });
  }
  /** E at the pod. Returns a promise that settles when the sequence and its dialogs have been opened. */
  function podAction({ skipSequence = false } = {}) {
    if (!deps.canAct()) return Promise.resolve('unavailable');
    const state = voyageStateV188(save());
    if (state.transit?.phase === 'card') { openWakeCard(); return Promise.resolve('card'); }
    if (state.transit?.phase === 'aboard') { toast(wakeObjective()); return Promise.resolve('aboard'); }
    if (!state.pending && !state.transit) { toast(voyageTextV188('noPending', lang())); return Promise.resolve('idle'); }
    let messages = 0;
    const result = deps.runTimedMutation(() => {
      const data = save();
      Object.assign(data.hub, deps.captureHubPose());
      const departed = departVoyageV188(data, worlds);
      if (departed.status === 'blocked') throw new Error(voyageTextV188('blocked', lang(), { reasons: departed.reasons.join(' · ') }));
      if (departed.status === 'wake') {
        if (departed.wakeId === 'intruder') { const crisis = deps.startWakeCrisis(data); if (crisis?.id) bindWakeCrisisV188(data, crisis.id); else completeWakeAboardV188(data); }
        const event = wakeEventV188(departed.wakeId);
        return { result: voyageTextV188('wakeObjective', lang(), { title: event.title[lang()] }), status: 'wake', wakeId: departed.wakeId };
      }
      const settlement = arriveVoyageV188(data, worlds);
      if (settlement.status !== 'arrived') throw new Error(voyageTextV188('blocked', lang(), { reasons: (settlement.reasons || []).join(' · ') }));
      messages = deps.arrivalExtras(settlement) || 0;
      return settlement;
    });
    if (!result) { syncHub(); return Promise.resolve('refused'); }
    // The player lies down in the pod before the sequence and gets up from it afterwards (hub sprite, T022).
    const hub = deps.hubEngine, lieDown = () => hub?.beginPodPoseV188?.('lie') || Promise.resolve(false);
    const getUp = () => { deps.refreshHub(); syncHub(); return hub?.beginPodPoseV188?.('rise') || Promise.resolve(false); };
    if (result.status === 'wake') {
      const play = lieDown().then(() => skipSequence ? 'skipped' : deps.playCinematic('cin-voyage-wake', tripContext()));
      return play.then(getUp).then(() => { syncHub(); const transit = voyageStateV188(save()).transit;
        if (transit?.phase === 'card') openWakeCard(); else toast(wakeObjective()); return 'wake'; });
    }
    deps.commitCandidate(candidate => { const done = finalizeArrivalV188(candidate, { messages }); return driftContractsV188(candidate) || done; });
    const sequence = voyageSequenceIdV188(save(), { alwaysFull: deps.alwaysFull(), first: result.voyage?.sequenceFirst === true });
    const play = lieDown().then(() => skipSequence ? 'skipped' : deps.playCinematic(sequence, tripContext()));
    return play.then(getUp).then(() => { syncHub(); renderTitleOrbit(); openWatchReport(); return 'arrived'; });
  }
  /** The stowaway is found: the choice card opens. */
  function searchAction() {
    const transit = voyageStateV188(save()).transit;
    if (transit?.wakeId !== 'stowaway' || transit.phase !== 'aboard' || !deps.canAct()) return false;
    if (!deps.commitCandidate(candidate => completeWakeAboardV188(candidate))) return false;
    syncHub(); openWakeCard(); return true;
  }
  /** The hub reports the end of a crisis: when it was the « deck alert » wake, the trip may resume. True when it was. */
  function onCrisisEnded(crisisId) {
    const transit = voyageStateV188(save()).transit;
    if (transit?.wakeId !== 'intruder' || transit.phase !== 'aboard' || (transit.crisisId && crisisId && transit.crisisId !== crisisId)) return false;
    if (!deps.commitCandidate(candidate => completeWakeAboardV188(candidate))) return false;
    syncHub(); toast(voyageTextV188('backToPod', lang())); return true;
  }
  /** Keeps a saved wake coherent after a reload: a deck alert whose crisis is gone lets the trip resume. */
  function reconcile() {
    const data = save(), transit = voyageStateV188(data).transit;
    if (data.voyageV188?.lastArrival?.before) deps.commitCandidate(candidate => { const done = finalizeArrivalV188(candidate); return driftContractsV188(candidate) || done; });
    if (transit?.wakeId === 'intruder' && transit.phase === 'aboard' && !(data.hub?.activeCrisis && data.hub.activeCrisis.resolved !== true)) deps.commitCandidate(candidate => completeWakeAboardV188(candidate));
  }
  function syncHub() {
    const state = voyageStateV188(save()), transit = state.transit;
    deps.hubEngine?.setVoyageStateV188?.({ podArmed: Boolean(state.pending) || (Boolean(transit) && transit.phase !== 'aboard'),
      searchActive: transit?.wakeId === 'stowaway' && transit.phase === 'aboard', stowawayAboard: stowawayAboardV188(save()),
      labels: { table: voyageTextV188('tablePrompt', lang()), podArmed: voyageTextV188('podPrompt', lang()), pod: voyageTextV188('podIdle', lang()), search: voyageTextV188('searchPrompt', lang()),
        stowaway: VOYAGE_STOWAWAY_TEXT_V188.prompt[lang()], stowawayName: VOYAGE_STOWAWAY_NAME_V188.toUpperCase() } });
  }
  /** The objective line of the hub while a voyage step waits for the player, or ''. */
  function hubObjective() {
    const state = voyageStateV188(save());
    if (state.transit) return wakeObjective();
    if (state.pending) return voyageTextV188('confirmed', lang(), { world: nameOf(state.pending.destinationId) });
    return '';
  }

  function handleHubAction(interaction) {
    if (interaction?.action === 'voyage:navigation') {
      deps.showView('galaxy');
      const comment = navigatorCommentV188(save(), { destinationId: null }, lang());
      toast(`${comment.speaker} · ${comment.lines[0] || ''}`);
      return true;
    }
    if (interaction?.action === 'voyage:pod') { void podAction(); return true; }
    if (interaction?.action === 'voyage:wake-search') { searchAction(); return true; }
    if (interaction?.action === 'voyage:stowaway') { openStowaway(); return true; }
    return false;
  }
  // —— The stowaway aboard (owner decision V-5): his crew quest, through the crew quest rules ——
  function openStowaway() {
    if (!stowawayAboardV188(save())) return null;
    const quest = getCrewQuestV188(VOYAGE_STOWAWAY_QUEST_ID_V188), T = key => VOYAGE_STOWAWAY_TEXT_V188[key][lang()];
    const view = (note = null) => {
      const data = save(), step = crewQuestStepV188(data, quest.id, lang()), offered = crewQuestActionsV188(data, VOYAGE_STOWAWAY_ID_V188, lang()).find(entry => entry.action === 'accept');
      if (crewQuestDoneV188(data, quest.id)) return { text: [note, T('done')].filter(Boolean).join('\n'), options: [] };
      if (offered) return { text: [T('role'), quest.offer[lang()]].join('\n'), options: [{ id: 'accept', label: T('accept') }, { id: 'later', label: T('later') }] };
      if (step) return { text: [note, `${quest.title[lang()]} · ${step.index + 1}/${step.total}`, step.prompt].filter(Boolean).join('\n'), options: step.options.map(entry => ({ id: `answer:${entry.id}`, label: entry.label })) };
      return { text: T('idle'), options: [] };
    };
    const first = view();
    return openDialog({ slot: 'voyage-stowaway-npc', title: `${VOYAGE_STOWAWAY_NAME_V188.toUpperCase()} · ${en() ? 'STOWAWAY' : 'PASSAGER CLANDESTIN'}`, text: first.text, options: first.options,
      dismissLabel: en() ? 'CLOSE' : 'FERMER',
      onChoose: id => {
        if (id === 'later') return null;
        if (id === 'accept') { deps.commitCandidate(candidate => acceptCrewQuestV188(candidate, quest.id)); return view(); }
        if (String(id).startsWith('answer:')) {
          let result = null;
          deps.commitCandidate(candidate => { result = answerCrewQuestStepV188(candidate, quest.id, String(id).slice(7), lang()); return result?.ok === true; });
          if (!result?.ok) return view();
          syncHub();
          return view(result.done ? `${result.explain}\n${result.completion}` : result.explain);
        }
        return null;
      } });
  }
  function openLandmark(id) {
    // RM-5 (owner decision 2026-12-05): the player reads the navigation log; the fidelity card (landmarkCardV188) stays
    // the documentation record and never reaches this dialog.
    const card = landmarkLogV188(id, lang());
    if (!card) return null;
    return openDialog({ slot: null, title: `${en() ? 'ARCHIVE' : 'ARCHIVE'} · ${card.title}`, dismissLabel: en() ? 'CLOSE' : 'FERMER', options: [],
      text: [card.status, card.log].join('\n') });
  }
  /** Clicks of the galaxy view. Returns true when the click was one of this module's. */
  function handleClick(target) {
    const pick = selector => target.closest?.(selector);
    const zoomButton = pick('[data-chart-zoom-v188]'); if (zoomButton) { zoom(zoomButton.dataset.chartZoomV188); return true; }
    const mark = pick('[data-landmark-v188]'); if (mark) { if (byId('star-map')?.dataset.draggingV188) return true; openLandmark(mark.dataset.landmarkV188); return true; }
    const body = pick('[data-voyage-body-v188]'); if (body) { select(body.dataset.voyageBodyV188); return true; }
    const stop = pick('[data-voyage-select-v188]'); if (stop) { select(stop.dataset.voyageSelectV188); return true; }
    if (pick('[data-voyage-report-v188]')) { openWatchReport(); return true; }
    if (pick('[data-voyage-orbit-v188]')) { openOrbitView(); return true; }
    if (pick('[data-voyage-cancel-v188]')) { deps.runTimedMutation(() => { cancelVoyageV188(save()); return { result: voyageTextV188('cancelled', lang()) }; }); syncHub(); return true; }
    const confirm = pick('[data-confirm-jump-v115]');
    if (confirm) {
      const destination = worldOf(confirm.dataset.confirmJumpV115);
      deps.runTimedMutation(() => { confirmVoyageV188(save(), destination, worlds); return { result: voyageTextV188('confirmed', lang(), { world: destination.name }) }; });
      syncHub(); return true;
    }
    return false;
  }

  // —— Title screen: the orbited world behind the title ——
  function titleWorld() {
    const data = save(), played = Number(data?.statistics?.playSeconds) > 0 || voyageStateV188(data).jumps > 0;
    return worldOf(played ? getShipWorldIdV116(data) : STORY_START_WORLD_ID) || worldOf(STORY_START_WORLD_ID);
  }
  // The title scene (title-scene-v79.js) owns three planet pictures, each made for one catalogued world. When
  // the Tantalus orbits another world, a Canvas disc of that world is laid inside the scene's planet layer (it
  // follows the layer's parallax); it is drawn once per scene render, never per frame.
  const TITLE_PLANET_WORLDS = Object.freeze({ 'planet-01-acheron': 'world-01-acheron-lv-426', 'planet-02-ceto-basin': 'world-10-ceto', 'planet-03-mire-9': 'world-26-mire-9' });
  let titleObserver = null, titleQueued = false;
  function paintTitleDisc(world) {
    const scene = byId('title-scene-v79'), layer = scene?.querySelector?.('[data-role="planet"]:not([hidden])');
    for (const stale of scene?.querySelectorAll?.('[data-title-orbit-disc-v188]') || []) if (stale.parentElement !== layer) stale.remove();
    if (!layer || scene.hidden) return 'fallback';
    const pictured = TITLE_PLANET_WORLDS[layer.dataset.assetId];
    const existing = layer.querySelector('[data-title-orbit-disc-v188]');
    if (pictured && worldSystemV188(pictured)?.id === worldSystemV188(world.id)?.id && pictured === world.id) { existing?.remove(); return 'picture'; }
    const box = layer.getBoundingClientRect?.(), size = Math.max(160, Math.min(1024, Math.round(Math.min(box?.width || 600, box?.height || 600))));
    const canvas = existing || Object.assign(document.createElement('canvas'), { className: 'title-orbit-disc-v188' });
    if (!existing) { canvas.dataset.titleOrbitDiscV188 = 'true'; canvas.dataset.artSlotV188 = VOYAGE_ART_SLOTS_V188.title; canvas.setAttribute('aria-hidden', 'true'); layer.append(canvas); }
    if (canvas.dataset.worldIdV188 === world.id && canvas.width === size) return 'disc';
    canvas.width = canvas.height = size; canvas.dataset.worldIdV188 = world.id;
    const ctx = canvas.getContext?.('2d'); if (!ctx) return 'disc';
    ctx.clearRect(0, 0, size, size);
    drawTitleDiscV188(ctx, size, { world });
    return 'disc';
  }
  function renderTitleOrbit() {
    const canvas = byId('title-orbit-v188'), label = byId('title-orbit-label-v188'), world = titleWorld(), scene = byId('title-scene-v79');
    if (!world) return null;
    if (label) label.textContent = `${en() ? 'IN ORBIT' : 'EN ORBITE'} · ${world.name} · ${chartSectorV188(worldChartPositionV188(world.id)?.sectorId)?.name[lang()] || ''}`;
    const mode = paintTitleDisc(world);
    if (canvas) {
      const box = canvas.getBoundingClientRect?.(), W = Math.max(320, Math.round(box?.width || 1280)), H = Math.max(180, Math.round(box?.height || 720));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const ctx = canvas.getContext?.('2d');
      // Behind the scene: only shown when the scene fell back to the still picture.
      if (ctx) { if (mode === 'fallback') drawTitleOrbitV188(ctx, W, H, { world }); else ctx.clearRect(0, 0, W, H); }
      canvas.dataset.worldIdV188 = world.id; canvas.dataset.modeV188 = mode;
    }
    if (scene && !titleObserver && globalThis.MutationObserver) {
      // The scene replaces its layers when its pictures arrive: repaint then (an event, not a frame loop).
      titleObserver = new MutationObserver(() => { if (titleQueued) return; titleQueued = true; setTimeout(() => { titleQueued = false; if (!byId('title-screen')?.hidden) renderTitleOrbit(); }, 60); });
      titleObserver.observe(scene, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'data-status'] });
    }
    return world.id;
  }

  return Object.freeze({ nodePlacement, chartPercent, decorateMap, detailHtml, drawSystem, jumpPanelHtml, handleClick, handleHubAction, podAction, searchAction, onCrisisEnded,
    reconcile, syncHub, hubObjective, select, openWatchReport, openOrbitView, openWakeCard, openLandmark, openStowaway, renderTitleOrbit, titleWorld, focusWorld, zoom,
    isOffChart: worldId => isWorldOffChartV188(save(), worldId), sectors: CHART_SECTORS_V188,
    view: () => ({ ...ensureView() }), resetView: () => { view = null; } });
}
