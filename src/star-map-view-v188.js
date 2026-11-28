// V188 spec 015 — drawing of the star chart, the close system view, the orbit view and the title backdrop.
// PLACEHOLDERS: every picture is drawn with Canvas primitives behind a named slot (`VOYAGE_ART_SLOTS_V188`);
// no image was generated for this lot. Nothing here runs per frame: each canvas is drawn when its state
// changes (selection, zoom, pan, arrival), so the map and the title screen gain no animation loop.
import { CHART_SECTORS_V188, CHART_SYSTEMS_V188, CHART_LANES_V188, CHART_LANDMARKS_V188, CHART_BOUNDS_V188, chartSystemV188, worldBodyV188 } from './star-chart-v188.js';

/** Named slots: the art a later lot may put behind each placeholder. */
export const VOYAGE_ART_SLOTS_V188 = Object.freeze({
  chart: 'voyage-chart-backdrop', system: 'voyage-system-view', orbit: 'voyage-orbit-view', title: 'voyage-title-orbit',
  planet: 'voyage-planet-disc', station: 'voyage-station-glyph', tantalus: 'voyage-tantalus-orbit', navTable: 'voyage-navigation-table', pod: 'voyage-hypersleep-pod'
});

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
function hash(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// —— Chart view: centre in light-years, scale in pixels per light-year ——
export const CHART_ZOOM_LIMITS_V188 = Object.freeze({ min: 4, max: 60, step: 1.25 });
export function createChartViewV188(centre = { x: 21, y: 19 }, scale = 6) { return { cx: centre.x, cy: centre.y, scale }; }
export function clampChartViewV188(view) {
  view.scale = clamp(view.scale, CHART_ZOOM_LIMITS_V188.min, CHART_ZOOM_LIMITS_V188.max);
  view.cx = clamp(view.cx, CHART_BOUNDS_V188.minX, CHART_BOUNDS_V188.maxX); view.cy = clamp(view.cy, CHART_BOUNDS_V188.minY, CHART_BOUNDS_V188.maxY);
  return view;
}
export const chartToScreenV188 = (view, W, H, x, y) => ({ x: W / 2 + (x - view.cx) * view.scale, y: H / 2 + (y - view.cy) * view.scale });
export const screenToChartV188 = (view, W, H, px, py) => ({ x: view.cx + (px - W / 2) / view.scale, y: view.cy + (py - H / 2) / view.scale });
/** Zooms around a screen point (the chart point under it stays under it). */
export function zoomChartViewV188(view, factor, W, H, px = W / 2, py = H / 2) {
  const anchor = screenToChartV188(view, W, H, px, py);
  view.scale = clamp(view.scale * factor, CHART_ZOOM_LIMITS_V188.min, CHART_ZOOM_LIMITS_V188.max);
  view.cx = anchor.x - (px - W / 2) / view.scale; view.cy = anchor.y - (py - H / 2) / view.scale;
  return clampChartViewV188(view);
}
export function panChartViewV188(view, dxPixels, dyPixels) { view.cx -= dxPixels / view.scale; view.cy -= dyPixels / view.scale; return clampChartViewV188(view); }
/** The view that shows the whole chart in a W×H box. */
export function fitChartViewV188(W, H) {
  const b = CHART_BOUNDS_V188;
  return clampChartViewV188({ cx: (b.minX + b.maxX) / 2, cy: (b.minY + b.maxY) / 2, scale: Math.min(W / (b.maxX - b.minX), H / (b.maxY - b.minY)) });
}
/** The view centred on a sector, wide enough to show it whole. */
export function sectorChartViewV188(sectorId, W, H) {
  const sector = CHART_SECTORS_V188.find(entry => entry.id === sectorId);
  if (!sector) return fitChartViewV188(W, H);
  return clampChartViewV188({ cx: sector.x, cy: sector.y, scale: Math.min(W, H) / (sector.radius * 2 + 6) });
}
export const chartZoomBandV188 = scale => scale >= 22 ? 'near' : scale >= 11 ? 'mid' : 'far';
/** Pixel offset of a world's button around its star, so the bodies of one system do not stack. */
export function bodyOffsetV188(systemId, worldId, scale) {
  const system = chartSystemV188(systemId), count = system?.worldIds.length || 1, index = Math.max(0, system?.worldIds.indexOf(worldId) ?? 0);
  if (count < 2) return { dx: 0, dy: 0 };
  // Wide enough for the buttons of the bodies not to touch: 14 px targets on the whole chart, 24 px when zoomed in.
  const target = scale < 11 ? 14 : 24, ring = (target / 2) / Math.sin(Math.PI / count) + 1;
  const radius = clamp(Math.max(scale * .55, ring), 8, 34), angle = -Math.PI / 2 + index * (Math.PI * 2 / count);
  return { dx: Math.cos(angle) * radius, dy: Math.sin(angle) * radius };
}

function backdrop(ctx, W, H, seed) {
  ctx.fillStyle = '#04090b'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(200,220,230,.5)';
  for (let i = 0; i < 140; i++) { const h = hash(`${seed}:${i}`); ctx.fillRect(h % W, (h >>> 11) % H, i % 11 ? 1 : 2, i % 11 ? 1 : 2); }
}

/**
 * The sector chart. `model`: `{ view, language, shipSystemId, activeSystemId, hiddenSystemIds, closedSectorIds,
 * routeLegs: [{ from: systemId, to: systemId, kind }], rangeLy, contrast }`.
 */
export function drawStarChartV188(ctx, W, H, model = {}) {
  const view = model.view || fitChartViewV188(W, H), lang = model.language === 'en' ? 'en' : 'fr';
  const at = (x, y) => chartToScreenV188(view, W, H, x, y), hidden = new Set(model.hiddenSystemIds || []), closed = new Set(model.closedSectorIds || []);
  backdrop(ctx, W, H, 'chart');
  // light-year grid, every 10 ly
  ctx.strokeStyle = 'rgba(120,170,150,.09)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = Math.ceil(CHART_BOUNDS_V188.minX / 10) * 10; x <= CHART_BOUNDS_V188.maxX; x += 10) { const p = at(x, 0); ctx.moveTo(p.x, 0); ctx.lineTo(p.x, H); }
  for (let y = Math.ceil(CHART_BOUNDS_V188.minY / 10) * 10; y <= CHART_BOUNDS_V188.maxY; y += 10) { const p = at(0, y); ctx.moveTo(0, p.y); ctx.lineTo(W, p.y); }
  ctx.stroke();
  // sectors: outline and name; a closed zone is hatched
  for (const sector of CHART_SECTORS_V188) {
    const p = at(sector.x, sector.y), radius = (sector.radius + 1.2) * view.scale, shut = closed.has(sector.id);
    ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = shut ? 'rgba(204,95,89,.08)' : 'rgba(143,213,162,.035)'; ctx.fill();
    ctx.setLineDash(shut ? [3, 5] : [8, 6]); ctx.strokeStyle = shut ? 'rgba(220,107,99,.75)' : `${sector.color}88`; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = shut ? '#f0a49d' : sector.color; ctx.font = `600 ${view.scale >= 11 ? 13 : 11}px monospace`; ctx.textAlign = 'center';
    ctx.fillText(sector.name[lang].toUpperCase(), p.x, p.y - radius - 6);
    if (shut) ctx.fillText(lang === 'en' ? 'CLOSED ZONE' : 'ZONE FERMÉE', p.x, p.y - radius - 20);
  }
  // lanes between sector beacons
  ctx.strokeStyle = 'rgba(208,174,97,.4)'; ctx.lineWidth = 1.4; ctx.setLineDash([2, 6]);
  for (const lane of CHART_LANES_V188) {
    const a = chartSystemV188(lane.systems[0]), b = chartSystemV188(lane.systems[1]), pa = at(a.x, a.y), pb = at(b.x, b.y);
    ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  // off-lane range of the tank around the ship
  const ship = chartSystemV188(model.shipSystemId);
  if (ship && Number.isFinite(model.rangeLy) && model.rangeLy > 0) {
    const p = at(ship.x, ship.y); ctx.beginPath(); ctx.arc(p.x, p.y, model.rangeLy * view.scale, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(127,196,201,.35)'; ctx.lineWidth = 1; ctx.setLineDash([1, 7]); ctx.stroke(); ctx.setLineDash([]);
  }
  // plotted route
  for (const leg of model.routeLegs || []) {
    const a = chartSystemV188(leg.from), b = chartSystemV188(leg.to); if (!a || !b) continue;
    const pa = at(a.x, a.y), pb = at(b.x, b.y);
    ctx.strokeStyle = leg.kind === 'direct' ? '#e3c66f' : '#8df0b0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    const angle = Math.atan2(pb.y - pa.y, pb.x - pa.x); // arrow head at the destination
    ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(pb.x - Math.cos(angle) * 10, pb.y - Math.sin(angle) * 10);
    ctx.lineTo(pb.x - Math.cos(angle - .45) * 20, pb.y - Math.sin(angle - .45) * 20); ctx.lineTo(pb.x - Math.cos(angle + .45) * 20, pb.y - Math.sin(angle + .45) * 20); ctx.closePath(); ctx.fill();
  }
  // stars
  for (const system of CHART_SYSTEMS_V188) {
    if (hidden.has(system.id)) continue;
    const p = at(system.x, system.y), active = system.id === model.activeSystemId;
    const glow = ctx.createRadialGradient?.(p.x, p.y, 0, p.x, p.y, active ? 16 : 9);
    if (glow) { glow.addColorStop(0, 'rgba(255,240,200,.85)'); glow.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, active ? 16 : 9, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff2c8'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill();
    if ((view.scale >= 11 && view.scale < 22) || (active && view.scale < 22)) { ctx.fillStyle = 'rgba(216,226,216,.7)'; ctx.font = '10px monospace'; ctx.textAlign = 'center'; ctx.fillText(system.starName.toUpperCase(), p.x, p.y + (view.scale * .55 + 34)); }
  }
  // the Tantalus
  if (ship) { const p = at(ship.x, ship.y); drawTantalusGlyphV188(ctx, p.x + 14, p.y - 14, .5); }
  // landmarks: a diamond (the DOM button sits on it)
  for (const mark of CHART_LANDMARKS_V188) {
    const star = at(mark.x, mark.y), p = { x: star.x + mark.pin[0], y: star.y + mark.pin[1] };
    if (mark.pin[0] || mark.pin[1]) { ctx.strokeStyle = 'rgba(185,166,216,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(star.x, star.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
    ctx.strokeStyle = '#b9a6d8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x, p.y - 9); ctx.lineTo(p.x + 9, p.y); ctx.lineTo(p.x, p.y + 9); ctx.lineTo(p.x - 9, p.y); ctx.closePath(); ctx.stroke();
  }
  // scale bar: 10 light-years
  ctx.strokeStyle = '#8fd5a2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, 34); ctx.lineTo(16 + 10 * view.scale, 34); ctx.stroke();
  ctx.fillStyle = '#8fd5a2'; ctx.font = '11px monospace'; ctx.textAlign = 'left'; ctx.fillText(lang === 'en' ? '10 LIGHT-YEARS' : '10 ANNÉES-LUMIÈRE', 16, 26);
}

// —— Bodies ——
const PALETTES = Object.freeze({
  industrial: ['#6f6a5c', '#3d3a33', '#a39a80'], colony: ['#7d8a6a', '#3f4a36', '#b9c49a'], orbital: ['#8a949a', '#454d52', '#c4ccd0'], badlands: ['#a0613c', '#55301d', '#d49a6a'],
  oceanic: ['#2f5f7a', '#152c3a', '#6fa8c4'], jungle: ['#3f7a4a', '#1c3a22', '#7fc48a'], cryogenic: ['#a9c4d0', '#566a74', '#e6f2f6'], foundry: ['#8a4a34', '#3f2018', '#d0805a'],
  shipyard: ['#7c858c', '#3c4348', '#b4bcc2'], hive: ['#4a3a34', '#1c1412', '#7a5a4a']
});
const ATMOSPHERE = Object.freeze({ breathable: 'rgba(150,200,255,.5)', toxic: 'rgba(170,200,90,.5)', thin: 'rgba(200,200,220,.25)', corrosive: 'rgba(220,170,80,.5)', vacuum: 'rgba(0,0,0,0)', storm: 'rgba(190,190,200,.55)' });
export const worldBodyKindV188 = world => worldBodyV188(world?.id)?.kind || (world?.biomes?.[0] === 'orbital' || world?.biomes?.[0] === 'shipyard' ? 'station' : 'planet');
export function planetPaletteV188(world) {
  const surface = worldBodyV188(world?.id)?.surface || world?.biomes?.[0];
  const [base, dark, light] = PALETTES[surface] || PALETTES.industrial;
  const infested = surface === 'hive' || Number(world?.infestation) >= 85 || world?.biomes?.includes('hive');
  return Object.freeze({ base, dark, light, rim: ATMOSPHERE[world?.atmosphere] || ATMOSPHERE.thin, hive: infested });
}
/** A planet disc lit from the upper left (slot `voyage-planet-disc`), or a station (slot `voyage-station-glyph`). */
export function drawBodyV188(ctx, world, x, y, radius, { detail = true } = {}) {
  if (worldBodyKindV188(world) === 'station') return drawStationV188(ctx, x, y, radius);
  const palette = planetPaletteV188(world), seed = world?.id || 'world';
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.clip();
  const fill = ctx.createRadialGradient?.(x - radius * .4, y - radius * .4, radius * .1, x, y, radius * 1.15);
  if (fill) { fill.addColorStop(0, palette.light); fill.addColorStop(.55, palette.base); fill.addColorStop(1, palette.dark); ctx.fillStyle = fill; } else ctx.fillStyle = palette.base;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  if (detail) {
    for (let i = 0; i < 4; i++) { // soft latitude bands, fixed by the world id
      const h = hash(`${seed}:band:${i}`), by = y - radius + (h % 1000) / 1000 * radius * 2, bh = radius * (.08 + ((h >>> 10) % 100) / 500);
      ctx.fillStyle = i % 2 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.05)'; ctx.fillRect(x - radius, by, radius * 2, bh);
    }
    for (let i = 0; i < 22; i++) { // land masses, seas or cloud decks: irregular blotches
      const h = hash(`${seed}:blot:${i}`), bx = x + ((h % 2000) / 1000 - 1) * radius * .9, by = y + (((h >>> 11) % 2000) / 1000 - 1) * radius * .9;
      const rx = radius * (.06 + ((h >>> 5) % 100) / 420), ry = rx * (.35 + ((h >>> 17) % 100) / 160);
      ctx.fillStyle = i % 3 === 0 ? `${palette.light}55` : i % 3 === 1 ? `${palette.dark}66` : 'rgba(255,255,255,.07)';
      ctx.beginPath(); ctx.ellipse(bx, by, rx, ry, ((h >>> 3) % 314) / 100, 0, Math.PI * 2); ctx.fill();
    }
    if (palette.hive) { ctx.strokeStyle = 'rgba(20,10,10,.55)'; ctx.lineWidth = Math.max(1, radius * .02);
      for (let i = 0; i < 7; i++) { const h = hash(`${seed}:vein:${i}`), a = (h % 628) / 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * radius * .5, y + Math.sin(a + .6) * radius * .5, x + Math.cos(a) * radius, y + Math.sin(a) * radius); ctx.stroke(); } }
  }
  const shade = ctx.createLinearGradient?.(x - radius, y - radius, x + radius, y + radius); // night side
  if (shade) { shade.addColorStop(.38, 'rgba(0,0,0,0)'); shade.addColorStop(.92, 'rgba(0,0,0,.86)'); ctx.fillStyle = shade; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2); }
  ctx.restore();
  ctx.strokeStyle = palette.rim; ctx.lineWidth = Math.max(1, radius * .05); ctx.beginPath(); ctx.arc(x, y, radius + ctx.lineWidth / 2, 0, Math.PI * 2); ctx.stroke();
}
export function drawStationV188(ctx, x, y, radius) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#aeb8be'; ctx.fillStyle = '#566068'; ctx.lineWidth = Math.max(1.5, radius * .12);
  ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * .38, -.3, 0, Math.PI * 2); ctx.stroke(); // ring
  ctx.fillRect(-radius * .16, -radius * .7, radius * .32, radius * 1.4); // spine
  ctx.beginPath(); ctx.moveTo(-radius * .9, 0); ctx.lineTo(radius * .9, 0); ctx.stroke(); // spokes
  ctx.fillStyle = '#e3c66f'; ctx.fillRect(-2, -radius * .7 - 3, 4, 3);
  ctx.restore();
}
/** The Tantalus seen from afar (slot `voyage-tantalus-orbit`): a long hull, a bridge block, an engine block. */
export function drawTantalusGlyphV188(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#c9d2cc'; ctx.fillRect(-26, -4, 44, 8); ctx.fillRect(-34, -8, 12, 16); // hull, engine block
  ctx.fillRect(4, -10, 10, 6); ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(30, 0); ctx.lineTo(18, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8df0b0'; ctx.fillRect(-38, -3, 4, 6);
  ctx.restore();
}

/**
 * Close view of one system: the star, its bodies on their orbits, the Tantalus when it is there.
 * `model`: `{ starName, bodies: [{ world, active, shipHere }], language }`. Returns the body hit boxes.
 */
export function drawSystemViewV188(ctx, W, H, model = {}) {
  const lang = model.language === 'en' ? 'en' : 'fr', bodies = model.bodies || [], hits = [];
  backdrop(ctx, W, H, `system:${model.starName}`);
  const sx = W * .12, sy = H * .5, star = ctx.createRadialGradient?.(sx, sy, 2, sx, sy, H * .42);
  if (star) { star.addColorStop(0, '#fff6d8'); star.addColorStop(.25, 'rgba(255,214,140,.7)'); star.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = star; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(sx, sy, H * .09, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8e2d8'; ctx.font = '600 11px monospace'; ctx.textAlign = 'left'; ctx.fillText(String(model.starName || '').toUpperCase(), 8, 14);
  const step = (W * .8) / Math.max(1, bodies.length + .4);
  bodies.forEach((body, index) => {
    const orbit = step * (index + 1), bx = sx + orbit, by = sy + (index % 2 ? H * .12 : -H * .1), radius = clamp(H * .11, 10, 26);
    ctx.strokeStyle = 'rgba(143,213,162,.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(sx, sy, orbit, orbit * .42, 0, 0, Math.PI * 2); ctx.stroke();
    drawBodyV188(ctx, body.world, bx, by, radius);
    if (body.active) { ctx.strokeStyle = '#8df0b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, radius + 6, 0, Math.PI * 2); ctx.stroke(); }
    if (body.shipHere) { drawTantalusGlyphV188(ctx, bx + radius + 16, by - radius - 4, .55); ctx.fillStyle = '#8df0b0'; ctx.font = '9px monospace'; ctx.textAlign = 'left'; ctx.fillText('TANTALUS', bx + radius - 2, by - radius - 14); }
    ctx.fillStyle = body.active ? '#8df0b0' : '#b8c6bc'; ctx.font = '10px monospace'; ctx.textAlign = 'center';
    ctx.fillText(String(body.world.name).split(/\s+—\s+/).pop().slice(0, 18).toUpperCase(), bx, by + radius + 16);
    hits.push({ worldId: body.world.id, x: bx, y: by, radius: radius + 8 });
  });
  if (!bodies.length) { ctx.fillStyle = '#87988d'; ctx.font = '11px monospace'; ctx.textAlign = 'center'; ctx.fillText(lang === 'en' ? 'NO CHARTED BODY' : 'AUCUN CORPS RÉPERTORIÉ', W / 2, H / 2); }
  return hits;
}

/** The world seen from orbit (slot `voyage-orbit-view`): the disc fills the lower right, the ship crosses the frame. */
export function drawOrbitViewV188(ctx, W, H, model = {}) {
  backdrop(ctx, W, H, `orbit:${model.world?.id}`);
  const radius = H * .78, x = W * .66, y = H * 1.02;
  if (worldBodyKindV188(model.world) === 'station') { drawBodyV188(ctx, { biomes: ['industrial'], atmosphere: 'thin', id: `${model.world?.id}:primary` }, W * .8, H * 1.2, radius); drawStationV188(ctx, W * .42, H * .5, H * .2); }
  else drawBodyV188(ctx, model.world, x, y, radius);
  drawTantalusGlyphV188(ctx, W * .24, H * .3, clamp(W / 420, 1, 2.4));
  // sensor sweep footprint: a fixed fan from the ship to the surface (the moving line is a CSS layer)
  ctx.fillStyle = 'rgba(141,240,176,.08)'; ctx.beginPath(); ctx.moveTo(W * .26, H * .32); ctx.lineTo(W * .5, H * .98); ctx.lineTo(W * .86, H * .7); ctx.closePath(); ctx.fill();
}

/** The orbited world behind the title (slot `voyage-title-orbit`): a large limb at the bottom of the screen. */
export function drawTitleOrbitV188(ctx, W, H, model = {}) {
  ctx.clearRect(0, 0, W, H);
  const radius = Math.max(W, H) * .62, x = W * .7, y = H + radius * .62;
  if (worldBodyKindV188(model.world) === 'station') { drawBodyV188(ctx, { biomes: ['industrial'], atmosphere: 'thin', id: `${model.world?.id}:primary` }, x, y, radius, { detail: true }); drawStationV188(ctx, W * .78, H * .62, Math.min(W, H) * .07); }
  else drawBodyV188(ctx, model.world, x, y, radius);
}

/** The orbited world as a disc filling a square canvas (laid inside the title scene's planet layer). */
export function drawTitleDiscV188(ctx, size, model = {}) {
  const centre = size / 2, radius = size * .47;
  if (worldBodyKindV188(model.world) === 'station') {
    drawBodyV188(ctx, { biomes: ['industrial'], atmosphere: 'thin', id: `${model.world?.id}:primary` }, centre, centre, radius);
    drawStationV188(ctx, size * .3, size * .3, size * .09);
  } else drawBodyV188(ctx, model.world, centre, centre, radius);
}

/**
 * Pointer, wheel and keyboard input of the chart. `host` is the map element; `api` gives
 * `{ view(), size(), changed() }`. Dragging pans, the wheel and a two-finger pinch zoom, the arrow keys pan,
 * + and − zoom, 0 shows the whole chart. Returns a function that removes the listeners.
 */
export function bindChartInputV188(host, api) {
  const pointers = new Map(); let pinch = 0, moved = 0, gestureEndedAt = -Infinity, gestured = false;
  const local = event => { const box = host.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
  const down = event => { if (event.target.closest?.('button') && event.pointerType === 'mouse') return; pointers.set(event.pointerId, local(event)); moved = 0;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } };
  const move = event => {
    const before = pointers.get(event.pointerId); if (!before) return;
    const now = local(event), { W, H } = api.size();
    if (pointers.size === 1) { const dx = now.x - before.x, dy = now.y - before.y; moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) { panChartViewV188(api.view(), dx, dy); pointers.set(event.pointerId, now); api.changed(); host.dataset.draggingV188 = 'true'; gestured = true; } return; }
    pointers.set(event.pointerId, now);
    if (pointers.size === 2) { const [a, b] = [...pointers.values()], distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch > 0 && distance > 0) { zoomChartViewV188(api.view(), distance / pinch, W, H, (a.x + b.x) / 2, (a.y + b.y) / 2); api.changed(); host.dataset.draggingV188 = 'true'; gestured = true; } pinch = distance; }
  };
  const up = event => { pointers.delete(event.pointerId); if (pointers.size < 2) pinch = 0;
    if (!pointers.size) { if (gestured) gestureEndedAt = Date.now(); gestured = false; setTimeout(() => { delete host.dataset.draggingV188; }, 0); } };
  // Spec 015 (owner decision 2026-11-28, phone chart): the tap that ends a pan or a pinch never selects the world under the finger.
  const click = event => { if (Date.now() - gestureEndedAt < 350) { event.preventDefault(); event.stopPropagation(); gestureEndedAt = -Infinity; } };
  const wheel = event => { event.preventDefault(); const point = local(event), { W, H } = api.size(); zoomChartViewV188(api.view(), event.deltaY < 0 ? CHART_ZOOM_LIMITS_V188.step : 1 / CHART_ZOOM_LIMITS_V188.step, W, H, point.x, point.y); api.changed(); };
  const key = event => {
    if (event.target.closest?.('input, select, textarea')) return;
    const { W, H } = api.size(), view = api.view(), pan = 60;
    const actions = { ArrowLeft: () => panChartViewV188(view, pan, 0), ArrowRight: () => panChartViewV188(view, -pan, 0), ArrowUp: () => panChartViewV188(view, 0, pan), ArrowDown: () => panChartViewV188(view, 0, -pan),
      '+': () => zoomChartViewV188(view, CHART_ZOOM_LIMITS_V188.step, W, H), '=': () => zoomChartViewV188(view, CHART_ZOOM_LIMITS_V188.step, W, H), '-': () => zoomChartViewV188(view, 1 / CHART_ZOOM_LIMITS_V188.step, W, H),
      0: () => Object.assign(view, fitChartViewV188(W, H)) };
    const action = actions[event.key]; if (!action) return;
    event.preventDefault(); action(); api.changed();
  };
  host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  host.addEventListener('pointerleave', up); host.addEventListener('wheel', wheel, { passive: false }); host.addEventListener('keydown', key);
  host.addEventListener('click', click, true);
  return () => { for (const [name, handler] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['pointerleave', up], ['wheel', wheel], ['keydown', key]]) host.removeEventListener(name, handler);
    host.removeEventListener('click', click, true); };
}
