// V188 — « La route du dépôt » outdoors (owner decision Q-IF-4, 2026-12-05). The mission keeps the step positions
// and save contract of its template. The road and the ditch use the geometry of Q-IF-4-b/c below. The mission is
// drawn as a rainy night exterior on the road from Port-Méridien to the depot instead of the colony's interior layers:
//   - `route-depot-ext-sky`    night sky and low cloud, lit from below by the depot (screen space, slow parallax);
//   - `route-depot-ext-depot`  the depot complex on the horizon: blocks, cooling stacks, floodlights, aircraft light;
//   - `route-depot-ext-fence`  the perimeter fence line between the road and the depot (mid parallax);
//   - `route-depot-ext-ground` mud, tyre ruts and puddles on the walking floors (world space);
//   - `route-depot-ext-rain`   rain in two depths and splashes (screen space; still with reduced motion).
// PASS9 paints the depot and sky, keeping the near and far rain dynamic. Documented in the franchise: rain
// and night on an LV-426-type colony world (Aliens, 1986). The depot and its road are project adaptations [PROPOSÉ].
// Pure drawing module: no engine state.
import { drawDepotHorizonPass9, drawDepotPropPass9, drawDepotStripPass9 } from './route-depot-art-pass9.js';

export const ROUTE_DEPOT_EXTERIOR_CAMPAIGN_V188 = 'story-route-depot';
export const ROUTE_DEPOT_EXTERIOR_SLOTS_V188 = Object.freeze(['route-depot-ext-sky', 'route-depot-ext-depot', 'route-depot-ext-fence', 'route-depot-ext-ground', 'route-depot-ext-rain']);
export const ROUTE_DEPOT_EXTERIOR_SOURCES_V188 = 'Documenté : pluie et nuit sur une colonie de type LV-426 (Aliens, 1986). Adapté du projet : route de Port-Méridien au dépôt, clôture d’enceinte, complexe du dépôt à l’horizon. Panorama et accessoires du projet, animation de la pluie en Canvas.';
export const isRouteDepotExteriorV188 = campaignId => campaignId === ROUTE_DEPOT_EXTERIOR_CAMPAIGN_V188;

const wrap = (value, span) => ((value % span) + span) % span;

/** Screen-space backdrop: sky, cloud, the depot on the horizon, the perimeter fence, the far rain. */
export function drawRouteDepotBackdropV188(ctx, { images, cameraX = 0, cameraY = 0, time = 0, reducedMotion = false, W = 1280, H = 720 } = {}) {
  if (!ctx?.save) return false;
  ctx.save();
  try {
    const lift = -cameraY * .05;
    const painted = drawDepotHorizonPass9(ctx, images, cameraX, cameraY, W, H);
    if (!painted) {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#04070a'); sky.addColorStop(.55, '#0c1418'); sky.addColorStop(1, '#141c1c');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // Low cloud lit from below by the depot.
      for (let i = 0; i < 6; i++) {
        const x = wrap(i * 260 - cameraX * .04 + (reducedMotion ? 0 : time * 4), W + 400) - 200;
        ctx.fillStyle = `rgba(70,80,78,${.12 + (i % 3) * .04})`; ctx.beginPath(); ctx.ellipse(x, 90 + (i % 2) * 40 + lift, 260, 40, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Ridge line.
      ctx.fillStyle = '#0a0f10'; ctx.beginPath(); ctx.moveTo(0, 330 + lift);
      for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 300 + lift + 26 * Math.sin((x + cameraX * .08) / 170));
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      // The depot complex (slow parallax, one span repeats along the road).
      const span = 1900, base = 318 + lift;
      for (let k = -1; k <= 1; k++) {
        const ox = wrap(-cameraX * .14, span) + k * span;
        const glow = ctx.createRadialGradient(ox + 760, base - 30, 20, ox + 760, base - 30, 420);
        glow.addColorStop(0, 'rgba(230,190,120,.22)'); glow.addColorStop(1, 'rgba(230,190,120,0)'); ctx.fillStyle = glow; ctx.fillRect(ox + 300, base - 260, 920, 300);
        ctx.fillStyle = '#111719';
        for (const [dx, w, h] of [[520, 160, 70], [690, 220, 110], [920, 140, 84], [1070, 120, 56]]) ctx.fillRect(ox + dx, base - h, w, h);
        for (const dx of [760, 840]) { ctx.fillRect(ox + dx, base - 170, 26, 70); ctx.fillStyle = 'rgba(160,170,165,.08)'; ctx.beginPath(); ctx.ellipse(ox + dx + 13, base - 190 - (reducedMotion ? 0 : (time * 6) % 20), 30, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#111719'; } // cooling stacks
        ctx.fillStyle = 'rgba(255,214,150,.55)'; for (let i = 0; i < 16; i++) ctx.fillRect(ox + 540 + (i * 47) % 600, base - 20 - (i % 4) * 18, 4, 3); // lit windows
        const blink = reducedMotion || Math.floor(time * 1.2) % 2 ? 1 : .25; ctx.fillStyle = `rgba(225,91,79,${blink})`; ctx.fillRect(ox + 851, base - 174, 4, 4); // aircraft warning light
        ctx.fillStyle = 'rgba(240,230,200,.05)'; for (const dx of [600, 980]) { ctx.beginPath(); ctx.moveTo(ox + dx, base - 70); ctx.lineTo(ox + dx - 140, base - 300); ctx.lineTo(ox + dx + 40, base - 300); ctx.closePath(); ctx.fill(); } // floodlight beams in the rain
      }
    }
    // The perimeter fence (mid parallax): posts, three wires, a hazard plate now and then.
    const fenceY = (painted ? H * .674 : 400) + lift * 2, f = -cameraX * .42;
    if (painted) {
      // Put the footings below the warehouses, in the dark strip along the verge.
      const bank = ctx.createLinearGradient(0, fenceY + 36, 0, fenceY + 78);
      bank.addColorStop(0, 'rgba(5,12,13,0)'); bank.addColorStop(.28, '#0f1919'); bank.addColorStop(1, 'rgba(5,12,13,0)');
      ctx.fillStyle = bank; ctx.fillRect(0, fenceY + 36, W, 42);
    }
    ctx.strokeStyle = 'rgba(120,130,125,.45)'; ctx.lineWidth = 1;
    for (const dy of [0, 16, 32]) { ctx.beginPath(); ctx.moveTo(0, fenceY + dy); ctx.lineTo(W, fenceY + dy); ctx.stroke(); }
    ctx.fillStyle = '#182123'; for (let x = wrap(f, 90) - 90; x < W + 90; x += 90) ctx.fillRect(x, fenceY - 10, 5, 58);
    ctx.fillStyle = 'rgba(208,166,63,.5)'; for (let x = wrap(f, 630) - 630; x < W + 630; x += 630) ctx.fillRect(x + 30, fenceY + 6, 34, 18);
    // Far rain.
    ctx.strokeStyle = 'rgba(150,175,185,.16)'; ctx.lineWidth = 1;
    const fall = reducedMotion ? 0 : time * 520;
    ctx.beginPath();
    for (let i = 0; i < 120; i++) { const x = wrap(i * 97 - cameraX * .3, W + 40) - 20, y = wrap(i * 53 + fall, H); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 16); }
    ctx.stroke();
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

/** World-space ground of one walking floor: wet mud, two tyre ruts, puddles catching the depot light. */
export function drawRouteDepotGroundV188(ctx, floor, { time = 0, reducedMotion = false } = {}) {
  if (!ctx?.save || !floor) return false;
  ctx.save();
  try {
    const y = Number(floor.y) || 0, h = Math.max(Number(floor.h) || 0, 52), x0 = Number(floor.x) || 0, w = Number(floor.w) || 0;
    ctx.fillStyle = '#1a1713'; ctx.fillRect(x0, y, w, h);
    ctx.fillStyle = '#26211a'; ctx.fillRect(x0, y, w, 6);
    ctx.fillStyle = '#100e0b'; ctx.fillRect(x0, y + 14, w, 4); ctx.fillRect(x0, y + 30, w, 4); // ruts
    for (let x = x0 + 40 - (x0 % 40); x < x0 + w; x += 140) {
      ctx.fillStyle = 'rgba(120,140,140,.22)'; ctx.beginPath(); ctx.ellipse(x + (x % 3) * 20, y + 4, 34 + (x % 5) * 6, 3, 0, 0, Math.PI * 2); ctx.fill();
      if (!reducedMotion && Math.floor(time * 6 + x) % 5 === 0) { ctx.strokeStyle = 'rgba(170,190,195,.35)'; ctx.beginPath(); ctx.ellipse(x + 10, y + 3, 6, 1.5, 0, 0, Math.PI * 2); ctx.stroke(); }
    }
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

/** Screen-space near rain (over the world, under the HUD). Still with reduced motion. */
export function drawRouteDepotRainV188(ctx, { cameraX = 0, time = 0, reducedMotion = false, W = 1280, H = 720 } = {}) {
  if (!ctx?.save) return false;
  ctx.save();
  try {
    ctx.strokeStyle = 'rgba(175,200,210,.28)'; ctx.lineWidth = 1.2;
    const fall = reducedMotion ? 0 : time * 900;
    ctx.beginPath();
    for (let i = 0; i < 140; i++) { const x = wrap(i * 131 - cameraX * 1.1, W + 60) - 30, y = wrap(i * 71 + fall, H + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 26); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(10,16,18,.18)'; ctx.fillRect(0, 0, W, H); // wet, low light
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

// —— Q-IF-4-b (owner decision 2026-12-06): the road gets its own exterior geometry ——
// The `colony-multiroute` storeys (catwalks, ladders, lifts, doors, vents, interior walls) are replaced, for this mission
// only and at start, by one continuous road at the spawn height. Mission id, phases, steps, saves and the deck fractions
// of the steps are unchanged: the places are still computed from the walking surface at the spawn height (x 95 → 5005).
// Named slots (painted surfaces and props with independent Canvas fallbacks):
//   - `route-depot-road`          the paved road: tarmac, worn centre line, kerb (world space);
//   - `route-depot-pylon`         power pylons beside the road, cables sagging between them;
//   - `route-depot-puddle`        puddles on the road, catching the depot light;
//   - `route-depot-wreck-cart`    an overturned cargo cart (cover);
//   - `route-depot-wreck-truck`   a burnt-out flatbed truck (cover: the bed; the cab stands behind the walking plane);
//   - `route-depot-wreck-crawler` a stalled colony crawler (cover);
//   - `route-depot-marker`        the company marker post (step « marker »);
//   - `route-depot-fence-cut`     the perimeter fence brought to the road, cut from the inside (step « cut »);
//   - `route-depot-vent-grate`    the warm ventilation grate in the verge (step « vents »);
//   - `route-depot-culvert`       the drainage culvert mouths: in at the choice, out beyond the patrol (step « approach »);
//   - `route-depot-gate`          the depot wall and its gate, shut, with the listening grille (step « grille »).
// Documented in the franchise: tracked colony vehicles and a colony road network on LV-426 (Aliens, 1986). The depot,
// its road, these wrecks and their placement are project adaptations [PROPOSÉ].
export const ROUTE_DEPOT_ROAD_SLOTS_V188 = Object.freeze(['route-depot-road', 'route-depot-pylon', 'route-depot-puddle', 'route-depot-wreck-cart',
  'route-depot-wreck-truck', 'route-depot-wreck-crawler', 'route-depot-marker', 'route-depot-fence-cut', 'route-depot-vent-grate', 'route-depot-culvert', 'route-depot-gate']);
/** [PROPOSÉ] Wrecks as deck fractions, each at least 150 px from a step, the spawn, the dropship and the ditch exit. */
export const ROUTE_DEPOT_WRECKS_V188 = Object.freeze([
  Object.freeze({ id: 'route-depot-wreck-1', art: 'route-depot-wreck-cart', at: .18, w: 92 }),
  Object.freeze({ id: 'route-depot-wreck-2', art: 'route-depot-wreck-truck', at: .31, w: 112 }),
  Object.freeze({ id: 'route-depot-wreck-3', art: 'route-depot-wreck-crawler', at: .515, w: 104 }),
  Object.freeze({ id: 'route-depot-wreck-4', art: 'route-depot-wreck-truck', at: .69, w: 112 }),
  Object.freeze({ id: 'route-depot-wreck-5', art: 'route-depot-wreck-cart', at: .85, w: 92 })
]);
/** Road rules [PROPOSÉ]: cover height (jumpable, as the template's deck covers), gate offset past the grille. */
export const ROUTE_DEPOT_ROAD_RULES_V188 = Object.freeze({ coverH: 46, gateOffset: 130, gateW: 40, gateH: 260, pylonEvery: 820, roadDepth: 120 });

/**
 * Pure layout of the road from the template's spawn height and deck extent. `at` mirrors addedMissionPlacesV188 on a
 * deck with no ladder: x0 + 40 → x1 − 40.
 */
export function routeDepotRoadLayoutV188({ floorY = 636, x0 = 55, x1 = 5045 } = {}) {
  const R = ROUTE_DEPOT_ROAD_RULES_V188, a = x0 + 40, b = x1 - 40, at = fraction => Math.round(a + (b - a) * fraction);
  const road = Object.freeze({ id: 'route-depot-road-v188', x: x0, y: floorY, w: x1 - x0, h: R.roadDepth, floor: true, art: 'route-depot-road', routeDepotV188: true });
  const wrecks = ROUTE_DEPOT_WRECKS_V188.map(entry => Object.freeze({ id: entry.id, art: entry.art, x: at(entry.at) - entry.w / 2, y: floorY - R.coverH, w: entry.w, h: R.coverH, routeDepotV188: true }));
  const gateX = at(.9) + R.gateOffset;
  const gate = Object.freeze({ id: 'route-depot-gate-v188', art: 'route-depot-gate', x: gateX, y: floorY - R.gateH, w: R.gateW, h: R.gateH, routeDepotV188: true });
  const pylons = []; for (let x = x0 + 260; x < gateX - 120; x += R.pylonEvery) pylons.push(x);
  const puddles = [.07, .15, .27, .35, .43, .6, .66, .75, .87].map((fraction, index) => Object.freeze({ x: at(fraction), w: 46 + (index % 3) * 22 }));
  return Object.freeze({ floorY, x0, x1, at, road, wrecks: Object.freeze(wrecks), gate, walkEnd: gateX, pylons: Object.freeze(pylons), puddles: Object.freeze(puddles),
    marker: at(.24), fence: Object.freeze({ cut: at(.38), from: at(.38) - 300, to: at(.38) + 300 }), vent: at(.46),
    culverts: Object.freeze([Object.freeze({ x: at(.56), role: 'in' }), Object.freeze({ x: at(.8), role: 'out' })]), grille: at(.9),
    ditch: routeDepotDitchLayoutV188({ floorY, entryX: at(.56) + ROUTE_DEPOT_DITCH_RULES_V188.mouthOffset, exitX: at(.8) - ROUTE_DEPOT_DITCH_RULES_V188.mouthOffset }) });
}

// —— Q-IF-4-c (owner decision 2026-12-06): the drainage ditch becomes a playable trench below the road ——
// Named slots (painted with Canvas fallbacks):
//   - `route-depot-ditch`          the trench cut along the verge, below the road, with run-off water at the bottom;
//   - `route-depot-ditch-ladder`   the rungs set in each culvert mouth: one way in, one way out;
//   - `route-depot-ditch-shelter`  concrete pipe sections lying in the trench, to crouch behind.
// The trench runs under the road's fourth wreck (a low passage) and out of sight of the road. Its depth, rungs and
// shelters are project adaptations [PROPOSÉ]; no franchise source documents this ditch.
export const ROUTE_DEPOT_DITCH_SLOTS_V188 = Object.freeze(['route-depot-ditch', 'route-depot-ditch-ladder', 'route-depot-ditch-shelter']);
/** [PROPOSÉ] depth deeper than a jump (≈116 px) and than a standing body (92 px); rungs 40 px wide; shelters crouch-high. */
export const ROUTE_DEPOT_DITCH_RULES_V188 = Object.freeze({ depth: 170, mouthOffset: 44, ladderW: 40, margin: 34, shelterW: 74, shelterH: 40, shelters: Object.freeze([.3, .72]) });

/** Pure layout of the trench between the two culvert mouths: floor, end banks, the two ladders and the shelters. */
export function routeDepotDitchLayoutV188({ floorY = 636, entryX, exitX } = {}) {
  const R = ROUTE_DEPOT_DITCH_RULES_V188, bottom = floorY + R.depth, x = entryX - R.margin, w = exitX + R.margin - x;
  const ladder = (id, lx, role) => Object.freeze({ id, x: lx, top: floorY, bottom, w: R.ladderW, kind: 'ladder', role, art: 'route-depot-ditch-ladder', routeDepotDitchV188: true });
  const shelters = R.shelters.map((fraction, index) => Object.freeze({ id: `route-depot-ditch-shelter-${index + 1}`, art: 'route-depot-ditch-shelter',
    x: Math.round(entryX + (exitX - entryX) * fraction - R.shelterW / 2), y: bottom - R.shelterH, w: R.shelterW, h: R.shelterH, routeDepotDitchV188: true }));
  return Object.freeze({ id: 'route-depot-ditch-v188', art: 'route-depot-ditch', floorY, bottom, x, w, entryX, exitX,
    floor: Object.freeze({ id: 'route-depot-ditch-floor-v188', x, y: bottom, w, h: 24, routeDepotDitchV188: true }),
    ladders: Object.freeze([ladder('route-depot-ditch-in', entryX, 'in'), ladder('route-depot-ditch-out', exitX, 'out')]), shelters: Object.freeze(shelters) });
}

/** A body is in the trench when its feet are below the road and its centre between the banks. */
export function inRouteDepotDitchV188(ditch, actor) {
  if (!ditch || !actor) return false;
  const c = actor.x + (actor.w || 0) / 2, feet = actor.y + (actor.h || 0);
  return c > ditch.x && c < ditch.x + ditch.w && feet > ditch.floorY + 6;
}

/** The trench, its rungs and its shelters (world coordinates), drawn behind the walking plane. */
export function drawRouteDepotDitchV188(ctx, ditch, { images, cameraX = 0, time = 0, reducedMotion = false } = {}) {
  if (!ctx?.save || !ditch) return false;
  ctx.save();
  try {
    const top = ditch.floorY + 40, b = ditch.bottom;
    // route-depot-ditch: the cut, its banks, the run-off water.
    ctx.fillStyle = '#0c0f0f'; ctx.fillRect(ditch.x, top, ditch.w, b - top + 8);
    drawDepotStripPass9(ctx, images, 'drain', cameraX, ditch.x, top, ditch.w, b - top + 8, 414);
    ctx.fillStyle = '#262b26'; ctx.fillRect(ditch.x - 10, top, 10, b - top + 8); ctx.fillRect(ditch.x + ditch.w, top, 10, b - top + 8);
    ctx.fillStyle = '#3a3f37'; for (let x = ditch.x; x < ditch.x + ditch.w; x += 64) ctx.fillRect(x, top, 30, 3);
    ctx.fillStyle = 'rgba(110,130,128,.34)'; ctx.fillRect(ditch.x, b - 4, ditch.w, 8);
    if (!reducedMotion) { ctx.fillStyle = 'rgba(200,210,205,.18)'; for (let k = 0; k < 8; k++) ctx.fillRect(ditch.x + ((k * 173 + time * 40) % ditch.w), b - 2, 18, 1.5); }
    // route-depot-ditch-ladder: rungs set in each culvert mouth.
    for (const ladder of ditch.ladders) {
      if (drawDepotPropPass9(ctx, images, ladder.art, ladder.x, ladder.bottom, ladder.w, ladder.bottom - ladder.top)) continue;
      ctx.fillStyle = '#4c524b'; ctx.fillRect(ladder.x - ladder.w / 2, ladder.top, 4, ladder.bottom - ladder.top); ctx.fillRect(ladder.x + ladder.w / 2 - 4, ladder.top, 4, ladder.bottom - ladder.top);
      ctx.fillStyle = '#8a8f84'; for (let y = ladder.top + 14; y < ladder.bottom; y += 22) ctx.fillRect(ladder.x - ladder.w / 2, y, ladder.w, 3);
    }
    // route-depot-ditch-shelter: concrete pipe sections on their side.
    for (const shelter of ditch.shelters) {
      if (drawDepotPropPass9(ctx, images, shelter.art, shelter.x + shelter.w / 2, b, shelter.w, shelter.h)) continue;
      ctx.fillStyle = '#5d6159'; ctx.fillRect(shelter.x, shelter.y, shelter.w, shelter.h);
      ctx.fillStyle = '#121514'; ctx.beginPath(); ctx.ellipse(shelter.x + 10, shelter.y + shelter.h / 2, 7, shelter.h / 2 - 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(160,165,150,.4)'; ctx.fillRect(shelter.x, shelter.y, shelter.w, 3);
    }
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

/** World-space set pieces behind the walking plane: pylons, fence, marker, culverts, vent grate, the depot wall. */
export function drawRouteDepotSetPiecesV188(ctx, layout, { images, cameraX = 0, time = 0, reducedMotion = false } = {}) {
  if (!ctx?.save || !layout) return false;
  ctx.save();
  try {
    const y = layout.floorY;
    // route-depot-pylon: lattice pylons, cables between them.
    ctx.strokeStyle = '#4a5653'; ctx.lineWidth = 3;
    for (const x of layout.pylons) {
      if (!drawDepotPropPass9(ctx, images, 'route-depot-pylon', x, y, 68, 308)) {
        ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x, y - 300); ctx.lineTo(x + 16, y); ctx.stroke();
        ctx.beginPath(); for (let k = 1; k < 6; k++) { const yy = y - k * 50, half = 16 * (1 - k * 50 / 300); ctx.moveTo(x - half, yy); ctx.lineTo(x + half, yy - 50); } ctx.stroke();
        ctx.fillStyle = '#4a5653'; ctx.fillRect(x - 34, y - 286, 68, 5);
      }
      const blink = reducedMotion || Math.floor(time * 1.1 + x) % 2 ? .9 : .2; ctx.fillStyle = `rgba(225,91,79,${blink})`; ctx.fillRect(x - 2, y - 306, 4, 4);
    }
    ctx.strokeStyle = 'rgba(95,108,104,.9)'; ctx.lineWidth = 1.5;
    for (let i = 0; i + 1 < layout.pylons.length; i++) for (const dx of [-30, 30]) {
      const a = layout.pylons[i] + dx, b = layout.pylons[i + 1] + dx;
      ctx.beginPath(); ctx.moveTo(a, y - 284); ctx.quadraticCurveTo((a + b) / 2, y - 230, b, y - 284); ctx.stroke();
    }
    // route-depot-fence-cut: the perimeter fence comes down to the verge; a section is cut and folded back.
    const f = layout.fence;
    if (!drawDepotPropPass9(ctx, images, 'route-depot-fence-cut', f.from + 137, y, 274, 112) ||
        !drawDepotPropPass9(ctx, images, 'route-depot-fence-cut', f.to - 137, y, 274, 112, true)) {
      ctx.strokeStyle = 'rgba(140,150,145,.6)'; ctx.lineWidth = 1;
      for (const dy of [36, 60, 84, 108]) { ctx.beginPath(); ctx.moveTo(f.from, y - dy); ctx.lineTo(f.cut - 34, y - dy); ctx.moveTo(f.cut + 34, y - dy); ctx.lineTo(f.to, y - dy); ctx.stroke(); }
      ctx.fillStyle = '#273030'; for (let x = f.from; x <= f.to; x += 75) if (Math.abs(x - f.cut) > 30) ctx.fillRect(x, y - 124, 5, 124);
      ctx.strokeStyle = 'rgba(190,200,190,.7)'; ctx.beginPath(); for (const dy of [40, 64, 88]) { ctx.moveTo(f.cut - 34, y - dy); ctx.lineTo(f.cut - 20, y - dy + 26); ctx.moveTo(f.cut + 34, y - dy); ctx.lineTo(f.cut + 22, y - dy + 22); } ctx.stroke();
      ctx.fillStyle = 'rgba(208,166,63,.75)'; ctx.fillRect(f.cut - 120, y - 100, 38, 22); ctx.fillStyle = '#1a1a14'; ctx.fillRect(f.cut - 110, y - 95, 18, 3);
    }
    // route-depot-marker: a company marker post, no name, no number.
    if (!drawDepotPropPass9(ctx, images, 'route-depot-marker', layout.marker + 43, y, 16, 64)) {
      ctx.fillStyle = '#5c625e'; ctx.fillRect(layout.marker + 34, y - 64, 18, 64); ctx.fillStyle = '#c9b46a'; ctx.fillRect(layout.marker + 34, y - 60, 18, 6);
    }
    // route-depot-vent-grate: a warm grate in the verge, steam rising.
    if (!drawDepotPropPass9(ctx, images, 'route-depot-vent-grate', layout.vent + 65, y, 70, 10)) {
      ctx.fillStyle = '#20282a'; ctx.fillRect(layout.vent + 30, y - 10, 70, 10); ctx.fillStyle = '#39443f'; for (let k = 0; k < 6; k++) ctx.fillRect(layout.vent + 34 + k * 11, y - 9, 5, 8);
    }
    ctx.fillStyle = 'rgba(180,190,185,.12)'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(layout.vent + 65 + k * 6, y - 26 - k * 22 - (reducedMotion ? 0 : (time * 14) % 20), 22 + k * 6, 9, 0, 0, Math.PI * 2); ctx.fill(); }
    // route-depot-culvert: concrete mouths in the ditch bank.
    for (const culvert of layout.culverts) {
      const x = culvert.x + (culvert.role === 'in' ? 44 : -44);
      if (drawDepotPropPass9(ctx, images, 'route-depot-culvert', x, y, 68, 34)) continue;
      ctx.fillStyle = '#6a6e66'; ctx.beginPath(); ctx.ellipse(x, y - 4, 34, 30, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#07090a'; ctx.beginPath(); ctx.ellipse(x, y - 4, 24, 22, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(120,140,140,.35)'; ctx.fillRect(x - 22, y - 6, 44, 3);
    }
    // route-depot-gate (backdrop): the depot wall the gate is set in, floodlit, beyond the walking end.
    const g = layout.walkEnd;
    ctx.fillStyle = '#1b2120'; ctx.fillRect(g - 20, y - 330, layout.x1 - g + 40, 330);
    ctx.fillStyle = '#252d2b'; for (let x = g; x < layout.x1 + 20; x += 120) ctx.fillRect(x, y - 330, 6, 330);
    ctx.fillStyle = 'rgba(208,166,63,.7)'; for (let x = g + 30; x < layout.x1; x += 60) ctx.fillRect(x, y - 324, 30, 6);
    if (images?.get('gate')?.naturalWidth) {
      // Recesses in the concrete lintel and returns, behind the actual door.
      for (let x = g - 14; x < layout.x1 + 20; x += 44) {
        ctx.fillStyle = '#11191b'; ctx.fillRect(x, y - 313, 40, 311);
        ctx.fillStyle = '#222d2e'; ctx.fillRect(x + 2, y - 304, 36, 304);
        ctx.fillStyle = '#3e4746'; ctx.fillRect(x + 2, y - 304, 2, 304);
      }
      ctx.fillStyle = '#0c1112'; ctx.fillRect(g - 20, y - 301, layout.x1 - g + 40, 30);
      ctx.fillStyle = '#474b42'; ctx.fillRect(g - 20, y - 272, layout.x1 - g + 40, 2);
    }
    const glow = ctx.createRadialGradient(g, y - 300, 10, g, y - 300, 260); glow.addColorStop(0, 'rgba(240,220,170,.28)'); glow.addColorStop(1, 'rgba(240,220,170,0)');
    ctx.fillStyle = glow; ctx.fillRect(g - 260, y - 560, 520, 560);
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

/** Road surface over the mud ground: tarmac, worn centre line, kerb, puddles. */
export function drawRouteDepotRoadV188(ctx, layout, { images, cameraX = 0, time = 0, reducedMotion = false } = {}) {
  if (!ctx?.save || !layout) return false;
  ctx.save();
  try {
    const y = layout.floorY, r = layout.road;
    // The camera follows the player below road level. A shaded cross-section
    // separates the underside of the asphalt from the playable drainage channel.
    if (images?.get('road')?.naturalWidth) {
      const bank = ctx.createLinearGradient(0, y + 40, 0, y + 130);
      bank.addColorStop(0, '#131818'); bank.addColorStop(.16, '#222322'); bank.addColorStop(1, '#060a0c');
      ctx.fillStyle = bank; ctx.fillRect(r.x, y + 40, r.w, layout.ditch.bottom - y);
      ctx.fillStyle = '#111416';
      for (let k = r.x; k < r.x + r.w; k += 66) ctx.fillRect(k, y + 40, 3, 92);
    }
    if (!drawDepotStripPass9(ctx, images, 'road', cameraX, r.x, y, r.w, 40, 390)) {
      ctx.fillStyle = '#1d2020'; ctx.fillRect(r.x, y, r.w, 40);
      ctx.fillStyle = '#2b2f2d'; ctx.fillRect(r.x, y, r.w, 4); // kerb edge catching light
      ctx.fillStyle = 'rgba(200,190,140,.32)'; for (let x = r.x + 20; x < r.x + r.w; x += 120) ctx.fillRect(x, y + 18, 56, 3); // worn centre line
    }
    for (const puddle of layout.puddles) {
      ctx.fillStyle = 'rgba(130,150,150,.28)'; ctx.beginPath(); ctx.ellipse(puddle.x, y + 6, puddle.w, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(240,215,160,.18)'; ctx.fillRect(puddle.x - puddle.w / 3, y + 5, puddle.w / 2, 1.5);
      if (!reducedMotion && Math.floor(time * 5 + puddle.x) % 3 === 0) { ctx.strokeStyle = 'rgba(180,200,205,.4)'; ctx.beginPath(); ctx.ellipse(puddle.x + 8, y + 6, 7, 2, 0, 0, Math.PI * 2); ctx.stroke(); }
    }
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

/** One road prop (`route-depot-wreck-*`, `route-depot-gate`) from its collider: x, baseline (feet), height, width. */
export function drawRouteDepotPropV188(ctx, art, x, baseline, h, w, { images, english = false } = {}) {
  if (!ctx?.save || !String(art || '').startsWith('route-depot-')) return false;
  ctx.save();
  try {
    // The high cabs sit behind the playable plane. Only the original beds are cover.
    const extra = art === 'route-depot-wreck-truck' ? 46 : art === 'route-depot-wreck-crawler' ? 22 : 0;
    if (art.startsWith('route-depot-wreck-') && drawDepotPropPass9(ctx, images, art, x + w / 2, baseline, w, h + extra)) return true;
    if (art === 'route-depot-wreck-cart') {
      ctx.fillStyle = '#4a3a28'; ctx.beginPath(); ctx.moveTo(x, baseline); ctx.lineTo(x + 8, baseline - h); ctx.lineTo(x + w - 4, baseline - h + 8); ctx.lineTo(x + w, baseline); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d0a63f'; ctx.fillRect(x + 12, baseline - h + 12, w - 28, 5);
      ctx.fillStyle = '#121212'; for (const dx of [16, w - 22]) { ctx.beginPath(); ctx.arc(x + dx, baseline - h - 2, 9, 0, Math.PI * 2); ctx.fill(); }
    } else if (art === 'route-depot-wreck-truck') {
      ctx.fillStyle = '#20201c'; ctx.fillRect(x + w - 40, baseline - h - 46, 46, h + 46); // cab, behind the walking plane
      ctx.fillStyle = '#0d1012'; ctx.fillRect(x + w - 32, baseline - h - 40, 28, 18);
      ctx.fillStyle = '#3a342c'; ctx.fillRect(x, baseline - h, w - 34, h - 12); ctx.fillStyle = '#2a2622'; ctx.fillRect(x, baseline - h, w - 34, 6);
      ctx.fillStyle = 'rgba(200,110,50,.35)'; ctx.fillRect(x + 10, baseline - h + 10, 24, 10); // scorch
      ctx.fillStyle = '#111'; for (const dx of [14, w - 50, w - 12]) { ctx.beginPath(); ctx.arc(x + dx, baseline - 9, 10, 0, Math.PI * 2); ctx.fill(); }
    } else if (art === 'route-depot-wreck-crawler') {
      ctx.fillStyle = '#3c4640'; ctx.fillRect(x + 6, baseline - h, w - 12, h - 14); ctx.fillRect(x + w / 2 - 18, baseline - h - 22, 40, 22);
      ctx.fillStyle = '#e1b84b'; ctx.fillRect(x + w / 2 - 12, baseline - h - 16, 10, 4);
      ctx.fillStyle = '#161a18'; ctx.fillRect(x, baseline - 16, w, 16); ctx.fillStyle = '#2d332f'; for (let k = 6; k < w; k += 12) ctx.fillRect(x + k, baseline - 13, 6, 10);
    } else if (art === 'route-depot-gate') {
      if (!drawDepotPropPass9(ctx, images, art, x - 8 + h * .52, baseline, h * 1.04, h)) {
        ctx.fillStyle = '#2c3431'; ctx.fillRect(x - 8, baseline - h, w + 16, h);
        ctx.fillStyle = '#3a4440'; for (let k = 0; k < h; k += 26) ctx.fillRect(x - 6, baseline - h + k, w + 12, 4);
        ctx.fillStyle = 'rgba(208,166,63,.85)'; for (let k = 0; k < 4; k++) ctx.fillRect(x - 8, baseline - 40 - k * 16, w + 16, 6);
      }
      ctx.fillStyle = '#0c1012'; ctx.fillRect(x - 6, baseline - 120, w + 12, 44); // the listening grille
      ctx.fillStyle = '#56615b'; for (let k = 0; k < 5; k++) ctx.fillRect(x - 4, baseline - 116 + k * 8, w + 8, 3);
      ctx.font = '700 11px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#f5cb6a';
      ctx.fillText(english ? 'DEPOT · NO ENTRY' : 'DÉPÔT · ACCÈS INTERDIT', x + h / 2, baseline - h - 22);
    } else return false;
    return true;
  } catch { return false; } finally { ctx.restore(); }
}
