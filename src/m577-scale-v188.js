// V188 — the M577 to scale in the APC missions (owner decision 2026-11-22, bible §5.11
// « Course du convoi », docs/development/QUESTIONS_PROPRIETAIRE_V188.md). Pure: no DOM.
//
// Project scale: 1 m ≈ 51 px (creature-scale-v188.js; marine 1.8 m = 92 px, Queen 4.8 m = 245 px).
// Length of the M577 [À VÉRIFIER]: 8.8 m, the owner's figure, drawn 449 px (8.8 × 51). No project
// document measures the film vehicle; the outside figures disagree and none cites a primary source:
//   - AvP Central, « M577 APC » (Janno Vares, 2026): 9.22 m turret stowed, 8.58 m turret raised;
//   - Weyland-Yutani fan wiki, « APC »: about 7 m;
//   - the 1:12 production miniature (Propstore lot 6, cited in ACT5_ART_QA_20261117.md) is the
//     project's morphology reference (two road wheels per flank, side door between them, low wedge
//     hull, rear roof turret with two barrels, nose mount), not a measurement.
// Height and hitbox [PROPOSÉ]: a 2.2 m hull (112 px) for collisions, 140 px drawn with the turret;
// wheels, ground clearance, hitch and turret points below are project placements.
// Fidelity: documented appearance = the morphology above (Aliens, 1986); adapted = the game's
// side picture of the Act V sequences (m577-picture-v188.js, code-drawn while it loads), the hitch for the Act V trailers; to define = the mission sprite (named slot below,
// none requested while absent). Nothing here claims a 1:1 reproduction.

import { drawM577PictureV188 } from './m577-picture-v188.js';
import { sheenV188, toneV188, polygonV188, plateV188, boltsV188, wheelV188, glowV188 } from './model-paint-v188.js';

const freeze = Object.freeze;
export const M577_VEHICLE_ID_V188 = 'vehicle-001-m577-armored-personnel-carrier';
export const M577_SCALE_V188 = freeze({
  schema: 188, status: 'À VÉRIFIER', pixelsPerMetre: 51, metres: 8.8, w: 449, h: 112, drawnHeight: 140,
  clearance: 22, wheelRadius: 30, wheels: freeze([.125, .681]), hitchHeight: 24, turret: freeze({ x0: .09, x1: .27, barrels: .325 }),
  legacy: freeze({ w: 190, h: 104, sheetId: 'vehicle.m577-apc.action' }),
  sources: freeze([
    freeze({ id: 'owner-2026-11-22', kind: 'owner', note: '≈ 8.8 m ≈ 450 px (question to the owner, decision of 2026-11-22)' }),
    freeze({ id: 'avpcentral-m577', kind: 'fan-reference', url: 'https://www.avpcentral.com/m577-apc', note: '9.22 m (turret stowed) / 8.58 m (turret raised), unattributed' }),
    freeze({ id: 'weyland-wiki-apc', kind: 'fan-reference', url: 'https://weyland.fandom.com/wiki/APC', note: 'about 7 m, unattributed' }),
    freeze({ id: 'propstore-lot-6', kind: 'morphology', url: 'https://propstore.com/product/aliens-1986/lot-6-light-up-remote-controlled-photo-matched-1-12th-scale-apc-model-miniature-and-collection-of-production-materials/', note: 'production miniature: wheels, door, turret; no length used' })
  ])
});
/** The missions whose vehicle is the M577 itself (Act III convoy and its lanes, Act V race). */
export const M577_SCALE_CAMPAIGNS_V188 = freeze(['special-apc-convoy', 'act5-last-run', 'act5-depot-queen']);
export const m577ScaleCampaignV188 = id => M577_SCALE_CAMPAIGNS_V188.includes(typeof id === 'string' ? id : id?.id);

/** Named art slot; a Canvas placeholder is drawn until the file exists (no request while absent). */
export const M577_MISSION_SLOT_V188 = freeze({
  id: 'm577-mission-side-scale', width: 449, height: 140, present: false, path: '/assets/vehicles/v188/m577-mission-side-scale.png',
  purpose: 'Mission M577 side view at project scale (8.8 m ≈ 449 px), wheels on the feet line; facing right, flipped by the engine.',
  brief: 'Documented morphology (Aliens, 1986, production miniature): long low wedge hull, two road wheels per flank, side door between them, low rear roof turret with two parallel barrels, squat nose mount. Transparent background, no ground shadow. Rear hitch at 24 px above the feet line. To produce; Canvas placeholder meanwhile.'
});

const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
/** Sets the hitbox to scale, feet and horizontal centre kept unless `anchorX` (left edge) is given. Mutates. */
export function applyM577MissionScaleV188(vehicle, { anchorX = null } = {}) {
  if (!vehicle) return vehicle;
  const S = M577_SCALE_V188, feet = finite(vehicle.y) + finite(vehicle.h, S.legacy.h), centre = finite(vehicle.x) + finite(vehicle.w, S.legacy.w) / 2;
  vehicle.w = S.w; vehicle.h = S.h;
  vehicle.x = Number.isFinite(anchorX) ? anchorX : centre - S.w / 2;
  vehicle.y = feet - S.h; vehicle.m577ScaleV188 = true;
  vehicle.spriteHitbox = m577HitboxRuntimeV188(vehicle);
  return vehicle;
}
/** Collision box of the scaled hull (the whole length, the 2.2 m hull height). Same shape as a sprite hitbox runtime. */
export function m577HitboxRuntimeV188(vehicle) {
  const local = { x: 2, y: 0, w: finite(vehicle?.w, M577_SCALE_V188.w) - 4, h: finite(vehicle?.h, M577_SCALE_V188.h) };
  return { id: 'm577-scale-v188', sheetId: null, local, world: { x: finite(vehicle?.x) + local.x, y: finite(vehicle?.y) + local.y, w: local.w, h: local.h } };
}
/** World points of the scaled vehicle: rear hitch, turret, nose, wheel centres, driver seat. facing 1 = nose right. */
export function m577AnchorsV188(vehicle) {
  const S = M577_SCALE_V188, w = finite(vehicle?.w, S.w), x = finite(vehicle?.x), feet = finite(vehicle?.y) + finite(vehicle?.h, S.h);
  const facing = finite(vehicle?.facing, 1) < 0 ? -1 : 1, at = u => facing > 0 ? x + u * w : x + (1 - u) * w;
  return {
    feet, facing, rearHitch: { x: at(0), y: feet - S.hitchHeight }, nose: { x: at(1), y: feet - 60 },
    turret: { x: at((S.turret.x0 + S.turret.x1) / 2), y: feet - S.drawnHeight + 14 }, muzzle: { x: at(S.turret.barrels), y: feet - S.drawnHeight + 12 },
    seat: { x: at(.84), y: feet - 70 }, wheels: S.wheels.map(u => ({ x: at(u), y: feet - S.wheelRadius }))
  };
}

/** M577: the game's own side picture (m577-picture-v188.js); drawn by code while it loads: wheels on the feet line `footY`, from x to x + w, nose towards `facing`. */
export function drawM577ScaledPlaceholderV188(ctx, x, footY, facing = 1, { w = M577_SCALE_V188.w, wheelTurn = 0, hurt = 0, turretRecoil = 0, command = false, wreck = false } = {}) {
  if (drawM577PictureV188(ctx, x, footY, facing, { w, turn: wheelTurn * M577_SCALE_V188.wheelRadius, hurt, recoil: turretRecoil, command, wreck, hitchHeight: M577_SCALE_V188.hitchHeight })) return;
  const S = M577_SCALE_V188, k = w / S.w, H = S.drawnHeight, green = hurt > 0 ? '#5a5140' : '#4a5340', dark = '#2c3127', sill = -S.clearance;
  ctx.save(); ctx.translate(x + w / 2, footY); ctx.scale(facing < 0 ? -k : k, k); ctx.translate(-S.w / 2, 0); ctx.lineJoin = 'round'; ctx.lineWidth = 2; ctx.strokeStyle = '#12150f';
  // Shadow, chassis and running gear behind the wheels.
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(S.w / 2, 0, S.w * .5, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10120e'; ctx.fillRect(20, sill - 6, S.w - 60, 14); for (const u of S.wheels) { const cx = u * S.w; ctx.fillStyle = '#080908'; ctx.beginPath(); ctx.ellipse(cx, -S.wheelRadius, S.wheelRadius + 7, S.wheelRadius + 7, 0, Math.PI, 0); ctx.lineTo(cx + S.wheelRadius + 7, sill); ctx.lineTo(cx - S.wheelRadius - 7, sill); ctx.fill(); }
  // Long low wedge hull, arches cut for the wheels: flat rear, long roof, glacis sloped to the nose.
  const hull = () => { ctx.beginPath(); ctx.moveTo(2, sill); ctx.lineTo(2, -104); ctx.lineTo(18, -112); ctx.lineTo(330, -112); ctx.lineTo(392, -92); ctx.lineTo(S.w - 4, -60); ctx.lineTo(S.w - 2, sill - 6); ctx.lineTo(S.w - 22, sill);
    for (const u of [...S.wheels].reverse()) { const cx = u * S.w, r = S.wheelRadius + 6; ctx.lineTo(cx + r, sill); ctx.lineTo(cx + r * .74, -S.wheelRadius - r * .72); ctx.lineTo(cx - r * .74, -S.wheelRadius - r * .72); ctx.lineTo(cx - r, sill); } ctx.closePath(); };
  hull(); ctx.fillStyle = sheenV188(ctx, 0, -112, 0, sill, green, [[0, 1.5], [.07, 1.22], [.3, 1], [.7, .74], [1, .44]]); ctx.fill(); ctx.stroke();
  ctx.save(); hull(); ctx.clip();
  // Upper facet, glacis and lower skirt: three planes, three lights.
  ctx.fillStyle = toneV188(green, 1.45, .4); polygonV188(ctx, [[2, -104], [18, -112], [330, -112], [336, -99], [14, -99]]); ctx.fill();
  ctx.fillStyle = toneV188(green, 1.75, .32); polygonV188(ctx, [[330, -112], [392, -92], [S.w - 4, -60], [S.w - 14, -56], [384, -84], [328, -101]]); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(0, sill - 18, S.w, 20); ctx.fillStyle = toneV188(green, 1.5, .35); ctx.fillRect(0, sill - 19, S.w, 1.5);
  // Panel lines, each with its lit edge; bolts; streaks of dust and rust.
  for (const sx of [40, 70, 150, 270, 318, 362]) { const y0 = sx > 330 ? -100 : -98; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(sx, y0, 1.6, -y0 + sill - 19); ctx.fillStyle = toneV188(green, 1.8, .4); ctx.fillRect(sx + 1.6, y0, 1, -y0 + sill - 19); }
  ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fillRect(2, -72, 172, 1.5); ctx.fillRect(250, -72, 190, 1.5);
  boltsV188(ctx, [[46, -93], [64, -93], [76, -93], [144, -93], [276, -93], [312, -93], [46, -78], [64, -78], [276, -78], [312, -78], [324, -78], [356, -78], [158, -48], [158, -62], [262, -48], [262, -62]]);
  for (let i = 0; i < 26; i++) { const q = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1, z = Math.abs(Math.sin(i * 37.1) * 9871.3) % 1; ctx.fillStyle = i % 3 ? `rgba(20,18,12,${.1 + q * .16})` : `rgba(150,112,66,${.08 + q * .12})`; ctx.fillRect(8 + z * (S.w - 24), -100 + q * 40, 1.5 + q * 2, 12 + z * 36); }
  ctx.fillStyle = 'rgba(122,104,76,.2)'; ctx.fillRect(0, sill - 12, S.w, 14);
  // Vision slits, vents, tow eye, stencil.
  for (const vx of [90, 112]) { plateV188(ctx, vx, -90, 16, 8, '#39402f'); ctx.fillStyle = '#0a1012'; ctx.fillRect(vx + 2, -88, 12, 3); } plateV188(ctx, 284, -66, 26, 20, dark); ctx.fillStyle = 'rgba(0,0,0,.65)'; for (let i = 0; i < 4; i++) ctx.fillRect(287, -62 + i * 4, 20, 2);
  ctx.fillStyle = 'rgba(206,204,176,.62)'; ctx.font = 'bold 11px monospace'; if (facing < 0) { ctx.save(); ctx.translate(14 + 28, 0); ctx.scale(-1, 1); ctx.fillText?.('M577', -14, -56); ctx.restore(); } else ctx.fillText?.('M577', 14, -56);
  ctx.restore();
  // Sloped cockpit glazing in the nose, with the reflection of the sky.
  polygonV188(ctx, [[334, -107], [386, -90], [382, -78], [332, -95]]); ctx.fillStyle = sheenV188(ctx, 334, -107, 382, -78, '#2b3d44', [[0, 1.9], [.35, .8], [.5, 1.5], [.56, .6], [1, .32]]); ctx.fill(); ctx.strokeStyle = '#0c0f0d'; ctx.stroke(); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(359, -99); ctx.lineTo(357, -86); ctx.stroke();
  // Side door between the two road wheels.
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(176, sill - 16); ctx.lineTo(176, -92); ctx.lineTo(184, -100); ctx.lineTo(240, -100); ctx.lineTo(248, -92); ctx.lineTo(248, sill - 16); ctx.closePath(); ctx.fillStyle = sheenV188(ctx, 0, -100, 0, sill - 16, '#5c654f', [[0, 1.35], [.1, 1.05], [1, .62]]); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.42)'; ctx.lineWidth = 1.5; ctx.strokeRect(184, -92, 56, 26); ctx.strokeRect(184, -60, 56, 17); ctx.fillStyle = toneV188('#5c654f', 1.8, .4); ctx.fillRect(185, -91, 54, 1); ctx.fillRect(185, -59, 54, 1); plateV188(ctx, 233, -64, 8, 3, '#8a917c'); ctx.fillStyle = '#c9b04a'; ctx.fillRect(178, sill - 19, 68, 2.5);
  // Rear roof turret with two parallel barrels pointing forward.
  const t0 = S.turret.x0 * S.w, t1 = S.turret.x1 * S.w, bx = S.turret.barrels * S.w - turretRecoil * 6; ctx.strokeStyle = '#12150f'; ctx.lineWidth = 2; ctx.fillStyle = '#1a1d17'; ctx.fillRect(t0 + 8, -115, t1 - t0 - 16, 5);
  for (const by of [-H + 9, -H + 18]) { ctx.fillStyle = sheenV188(ctx, 0, by, 0, by + 6, '#33382f'); ctx.fillRect(t1 - 12, by, bx - t1 + 12, 5.5); ctx.fillStyle = '#0c0e0b'; ctx.fillRect(bx - 12, by - 1, 11, 7.5); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(t1 - 6, by + .6, bx - t1 - 8, 1); } plateV188(ctx, t1 + 14, -H + 7, 8, 19, '#30352b');
  polygonV188(ctx, [[t0, -113], [t0 + 10, -H + 6], [t0 + 24, -H + 1], [t1 - 16, -H + 1], [t1 - 5, -H + 7], [t1, -113]]); ctx.fillStyle = sheenV188(ctx, 0, -H, 0, -112, '#48503d', [[0, 1.6], [.2, 1.1], [1, .5]]); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(t0 + 32, -H + 3, 1.5, 24); ctx.fillRect(t1 - 32, -H + 3, 1.5, 24); boltsV188(ctx, [[t0 + 18, -H + 9], [t0 + 26, -H + 9], [t1 - 24, -H + 9], [t1 - 14, -118], [t0 + 14, -118]]); plateV188(ctx, t0 + 40, -H - 3, 22, 5, '#3a4133');
  // Squat nose mount, lamps, rear hitch (Act V trailers).
  ctx.fillStyle = sheenV188(ctx, 0, -72, 0, -52, '#363c30'); polygonV188(ctx, [[S.w - 48, -74], [S.w - 24, -68], [S.w - 18, -54], [S.w - 46, -52]]); ctx.fill(); ctx.stroke(); for (const by of [-66, -60]) { ctx.fillStyle = '#151812'; ctx.fillRect(S.w - 24, by, 21, 3.5); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(S.w - 24, by, 19, 1); }
  if (!wreck) { for (const ly of [-50, -42]) { ctx.fillStyle = '#f3e6bd'; ctx.fillRect(S.w - 9, ly, 5, 5); } glowV188(ctx, S.w - 5, -45, 34, '#ffe9b0', .42); ctx.fillStyle = '#b83a2a'; ctx.fillRect(2, -86, 3, 9); }
  plateV188(ctx, -7, -S.hitchHeight - 5, 12, 9, '#8a8f7a'); for (const hx of [30, 120, 280]) { ctx.strokeStyle = '#6f7763'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(hx, -112); ctx.lineTo(hx + 2, -116); ctx.lineTo(hx + 20, -116); ctx.lineTo(hx + 22, -112); ctx.stroke(); }
  // Two road wheels per flank, tyres touching the feet line, under their armoured covers.
  for (const u of S.wheels) { const cx = u * S.w, cy = -S.wheelRadius, r = S.wheelRadius + 7; wheelV188(ctx, cx, cy, S.wheelRadius, wheelTurn); ctx.fillStyle = sheenV188(ctx, 0, cy - r, 0, cy - r + 14, '#434b38'); polygonV188(ctx, [[cx - r - 2, cy - r * .42], [cx - r * .78, cy - r * .98], [cx + r * .78, cy - r * .98], [cx + r + 2, cy - r * .42], [cx + r - 3, cy - r * .42], [cx + r * .68, cy - r * .76], [cx - r * .68, cy - r * .76], [cx - r + 3, cy - r * .42]]); ctx.fill(); ctx.strokeStyle = '#12150f'; ctx.lineWidth = 1.5; ctx.stroke(); }
  // Command variant (vehicle 002, same hull) [PROPOSÉ]: two whip antennas and a roof comms box behind the turret.
  if (command) { plateV188(ctx, 22, -126, 40, 14, '#3a4133'); boltsV188(ctx, [[27, -122], [57, -122]]); ctx.strokeStyle = '#1e211b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(30, -126); ctx.lineTo(24, -196); ctx.moveTo(52, -126); ctx.lineTo(48, -178); ctx.stroke(); }
  // Destroyed hull: scorched, holed, the lamps out.
  if (wreck) { ctx.save(); hull(); ctx.clip(); ctx.fillStyle = 'rgba(12,10,8,.62)'; ctx.fillRect(2, -112, S.w - 4, 112 + sill); ctx.fillStyle = '#050505'; for (const [hx, hy, r] of [[118, -66, 15], [300, -84, 11], [214, -50, 9]]) { ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = r * (.7 + .5 * Math.abs(Math.sin(i * 7.3 + hx))); if (i) ctx.lineTo(hx + Math.cos(a) * q, hy + Math.sin(a) * q); else ctx.moveTo(hx + q, hy); } ctx.fill(); } ctx.restore(); }
  ctx.restore();
}

// —— The M577 to scale everywhere (owner decision 2026-11-22, round 2) ——
// The drivable M577 of the ordinary levels (vehicles 001 and 002, the Command variant shares the hull)
// and the one lowered by the UD-4L are drawn and collide at 449 × 112 too. A ground-locked 8.8 m
// vehicle only stands on a continuous floor at its feet line: a lift cabin (120–144 px, under 3 m)
// never carries it, an overhead deck lower than its drawn 140 px cuts its lane, a door splits where it
// may be parked. Values below are [PROPOSÉ] project placements (1 m ≈ 51 px), the level geometry is
// never moved: only the parking point and the driving lane are derived from it.
export const M577_ORDINARY_IDS_V188 = freeze(['vehicle-001-m577-armored-personnel-carrier', 'vehicle-002-m577-command-apc']);
export const isM577VehicleV188 = vehicle => M577_ORDINARY_IDS_V188.includes(String((typeof vehicle === 'string' ? vehicle : vehicle?.id) || ''));
export const M577_LANE_V188 = freeze({ status: 'PROPOSÉ', terrain: 16, joinGap: 12, margin: 8, doorU: .47 });

const span = object => {
  const x = finite(object?.x, NaN), w = finite(object?.w, 0);
  return Number.isFinite(x) && w > 0 ? [x, x + w] : null;
};
/** Floor lanes at a feet line: union of the floors within the terrain tolerance (lift cabins excluded), minus overheads under the drawn height. */
export function m577LanesV188({ platforms = [], lifts = [], walls = [], feetY, width = Infinity, height = M577_SCALE_V188.drawnHeight } = {}) {
  const T = M577_LANE_V188, liftIds = new Set((lifts || []).map(lift => lift?.id).filter(Boolean));
  const solid = (platforms || []).filter(entry => entry && !liftIds.has(entry.id) && entry.kind !== 'lift');
  const floors = solid.filter(entry => Math.abs(finite(entry.y, -1e9) - feetY) <= T.terrain).map(span).filter(Boolean).sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [a, b] of floors) { const last = merged.at(-1); if (last && a <= last[1] + T.joinGap) last[1] = Math.max(last[1], b); else merged.push([a, b]); }
  const top = feetY - height, low = feetY - T.terrain - 2;
  const cuts = [...solid, ...(walls || [])].filter(entry => entry && finite(entry.y, 1e9) < low && finite(entry.y) + finite(entry.h, 0) > top).map(span).filter(Boolean);
  let lanes = merged.map(([a, b]) => [Math.max(0, a), Math.min(width, b)]).filter(([a, b]) => b > a);
  for (const [c0, c1] of cuts) lanes = lanes.flatMap(([a, b]) => c1 <= a || c0 >= b ? [[a, b]] : [[a, c0], [c1, b]].filter(([x0, x1]) => x1 - x0 > 1));
  return lanes.map(([x0, x1]) => freeze({ x0, x1 }));
}
const laneAt = (lanes, x) => lanes.find(lane => x >= lane.x0 && x <= lane.x1) || null;
/** Where the scaled hull parks: the lane of the preferred centre (or the nearest one reached without crossing a door), clear of doors,
 *  ladders at its feet line and the listed interaction boxes. Returns null when no lane holds the hull. */
export function m577ParkingV188({ lanes = [], doors = [], ladders = [], avoid = [], feetY, preferredCentre, w = M577_SCALE_V188.w } = {}) {
  const m = M577_LANE_V188.margin, half = w / 2;
  const doorSpans = (doors || []).map(span).filter(Boolean);
  const ladderSpans = (ladders || []).filter(entry => {
    const t = finite(entry?.top, NaN), b = finite(entry?.bottom, NaN);
    return !Number.isFinite(t) || !Number.isFinite(b) || (feetY >= Math.min(t, b) - 30 && feetY <= Math.max(t, b) + 52);
  }).map(entry => { const x = finite(entry.x), lw = Math.max(42, finite(entry.w, 42)); return [x - lw / 2, x + lw]; });
  const avoidSpans = [...ladderSpans, ...(avoid || []).map(span).filter(Boolean)];
  let segments = lanes.map(lane => [lane.x0, lane.x1]);
  for (const [d0, d1] of doorSpans) segments = segments.flatMap(([a, b]) => d1 <= a || d0 >= b ? [[a, b]] : [[a, d0], [d1, b]].filter(([x0, x1]) => x1 - x0 > 1));
  segments = segments.filter(([a, b]) => b - a >= w + 2 * m);
  if (!segments.length) return null;
  const crosses = (from, to) => doorSpans.some(([d0, d1]) => (d0 + d1) / 2 > Math.min(from, to) && (d0 + d1) / 2 < Math.max(from, to));
  const distance = ([a, b]) => preferredCentre < a ? a - preferredCentre : preferredCentre > b ? preferredCentre - b : 0;
  const ranked = [...segments].sort((s1, s2) => distance(s1) - distance(s2));
  const segment = ranked.find(([a, b]) => !crosses(preferredCentre, Math.max(a, Math.min(b, preferredCentre)))) || ranked[0];
  const lo = segment[0] + m + half, hi = segment[1] - m - half, start = Math.max(lo, Math.min(hi, preferredCentre));
  const clear = c => avoidSpans.every(([a0, a1]) => a1 <= c - half || a0 >= c + half);
  const candidates = [start, ...avoidSpans.flatMap(([a0, a1]) => [a1 + m + half, a0 - m - half])].filter(c => c >= lo && c <= hi);
  const centre = candidates.filter(clear).sort((c1, c2) => Math.abs(c1 - start) - Math.abs(c2 - start))[0] ?? start;
  const lane = laneAt(lanes, centre);
  return freeze({ centre, x: centre - half, segment: freeze({ x0: segment[0], x1: segment[1] }),
    lane: lane ? freeze({ x0: lane.x0, x1: lane.x1 }) : freeze({ x0: segment[0], x1: segment[1] }), clear: clear(centre) });
}
/** Keeps the hull inside its lane (left edge returned). */
export function m577ClampToLaneV188(x, lane, w = M577_SCALE_V188.w) {
  if (!lane) return x;
  const m = M577_LANE_V188.margin, lo = lane.x0 + m, hi = Math.max(lo, lane.x1 - m - w);
  return Math.max(lo, Math.min(hi, x));
}
/** Side door between the two road wheels (documented morphology), where a marine steps out. */
export function m577SideDoorXV188(vehicle) {
  const w = finite(vehicle?.w, M577_SCALE_V188.w), x = finite(vehicle?.x), u = M577_LANE_V188.doorU;
  return finite(vehicle?.facing, 1) < 0 ? x + (1 - u) * w : x + u * w;
}
