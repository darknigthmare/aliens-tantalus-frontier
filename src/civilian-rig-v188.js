// V188 — civilians on legs of their own (bible §38.10): the three colonists of the shipped survivors sheet
// (cargo-survivors, one drawing per pose) cut at the hips. The picture above the hips stays the sheet's; the two legs are
// the straight leg of the idle drawing, jointed at hip, knee and ankle. Presentation only: no collision, no rule.
// A boot on the ground keeps its world position until it leaves it; thigh and shin never change length.
// Cuts, joints, stride and speeds of the poses are [PROPOSÉ], measured by eye on the sheet (256 px cells).
import { CARGO_BRUTAL_SURVIVORS_SHEET_V67 } from './cargo-brutal-visuals-v67.js';

export const CIVILIAN_RIG_V188 = Object.freeze({ path: CARGO_BRUTAL_SURVIVORS_SHEET_V67.path, cell: 256, scale: 116 / 256, sole: 237, thigh: 45, shin: 42, ankle: 15, ball: 22, heel: 9,
  crouchHeight: .5, lower: 7.5, hands: 86, run: 150, seat: .62 });
const C = CIVILIAN_RIG_V188;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const finite = (v, fallback = 0) => Number.isFinite(v) ? v : fallback;

// Per colonist: hip joint in each drawing, outline kept above the hips, and the rectangles of the straight leg [x0, y0, x1, y1].
const cut = (column, hip, outline) => ({ column, hip, outline });
const ROWS = [
  { idle: cut(0, [134, 135], [[60, 10], [190, 10], [190, 176], [156, 176], [156, 141], [133, 141], [133, 178], [60, 178]]),
    walk: cut(1, [128, 135], [[60, 10], [200, 10], [200, 141], [127, 141], [125, 178], [60, 178]]),
    crouch: cut(2, [126, 132], [[50, 10], [200, 10], [200, 158], [164, 158], [150, 141], [121, 139], [121, 173], [50, 173]]),
    run: cut(3, [138, 134], [[60, 10], [220, 10], [220, 128], [166, 128], [146, 138], [136, 140], [121, 171], [78, 149], [70, 118], [60, 118]]),
    thigh: [133, 126, 159, 186], shin: [130, 172, 161, 212], boot: [131, 204, 170, 239], ankleX: 146 },
  { idle: cut(0, [134, 135], [[60, 10], [190, 10], [190, 156], [160, 156], [160, 142], [127, 142], [127, 150], [112, 150], [112, 158], [60, 158]]),
    walk: cut(1, [124, 135], [[50, 10], [200, 10], [200, 146], [156, 146], [150, 141], [124, 142], [122, 148], [96, 148], [90, 138], [88, 159], [50, 159]]),
    crouch: cut(2, [132, 132], [[50, 10], [205, 10], [205, 127], [152, 132], [130, 142], [110, 144], [110, 159], [86, 159], [80, 130], [50, 130]]),
    run: cut(3, [122, 137], [[50, 10], [220, 10], [220, 131], [156, 135], [128, 141], [122, 149], [100, 149], [92, 132], [86, 131], [50, 131]]),
    thigh: [129, 126, 162, 186], shin: [129, 172, 160, 210], boot: [129, 202, 177, 239], ankleX: 146 },
  { idle: cut(0, [130, 135], [[60, 10], [190, 10], [190, 151], [153, 151], [153, 142], [107, 142], [107, 154], [60, 154]]),
    walk: cut(1, [122, 135], [[60, 10], [200, 10], [200, 127], [141, 127], [134, 137], [126, 144], [103, 144], [100, 128], [98, 149], [60, 149]]),
    crouch: cut(2, [126, 126], [[50, 10], [205, 10], [205, 112], [146, 118], [138, 132], [128, 146], [102, 146], [98, 118], [50, 118]]),
    run: cut(3, [120, 128], [[60, 10], [220, 10], [220, 122], [150, 120], [138, 132], [130, 144], [111, 143], [103, 118], [60, 119]]),
    thigh: [129, 126, 155, 186], shin: [128, 172, 153, 211], boot: [129, 206, 167, 239], ankleX: 142 }
];

/** New body at rest on its two boots. */
export function createCivilianBodyV188(x = 0, facing = 1) {
  return { x, facing: facing < 0 ? -1 : 1, v: 0, low: 0, lowV: 0, lean: 0, swing: null, lead: 'near', walked: 0, feet: { near: x + REST.near * (facing < 0 ? -1 : 1), far: x + REST.far * (facing < 0 ? -1 : 1) } };
}
const REST = { near: -8, far: 9 }, KNEELING = { near: -11, far: 10 };
const restAt = (body, side, k) => body.x + body.facing * lerp(REST[side], KNEELING[side], body.low) * k;

/** One simulation step: the body has been moved by the mission; boots answer. `low` 0 standing, 1 crouched. */
export function stepCivilianBodyV188(body, { x, facing = body.facing, dt, low = 0, lean = 0, scale = 1, still = false } = {}) {
  if (!(dt > 0) || !Number.isFinite(x)) return body;
  if (Math.abs(x - body.x) > 60) { Object.assign(body, createCivilianBodyV188(x, facing)); body.low = low; return body; }
  const k = scale, moved = x - body.x; body.x = x; body.facing = facing < 0 ? -1 : 1;
  const v = moved / dt; body.v += (v - body.v) * Math.min(1, dt * 14); if (Math.abs(v) < 1e-6 && Math.abs(body.v) < 4) body.v = 0;
  // Critically damped fold of the knees and lean of the trunk: no jump in either.
  for (let n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; n > 0; n--) { body.lowV += (C.lower * C.lower * (low - body.low) - 2 * C.lower * body.lowV) * h; body.low = clamp(body.low + body.lowV * h, 0, 1); body.lean += (lean - body.lean) * Math.min(1, h * 9); }
  const speed = Math.abs(body.v), moving = !still && Math.abs(moved) > 1e-6 && speed > 6, dir = Math.sign(body.v) || body.facing;
  const step = moving ? clamp(17 * k + speed * .17, 12 * k, 62 * k) : 0;
  let s = body.swing;
  if (s) {
    s.t += dt; s.speed = speed;
    const left = Math.max(0, s.duration - s.t);
    s.to = restAt(body, s.side, k) + (moving ? body.v * left + dir * step * lerp(.47, .3, clamp((speed - 110) / 80, 0, 1)) : 0);
    if (s.t >= s.duration) { body.feet[s.side] = s.to; body.lead = s.side; body.swing = s = null; } else body.feet[s.side] = lerp(s.from, s.to, ease(s.t / s.duration));
  }
  if (!s) {
    const lag = side => (restAt(body, side, k) - body.feet[side]) * (moving ? dir : 1);
    const pick = moving ? (lag('near') > lag('far') ? 'near' : 'far') : Math.abs(lag('near')) > Math.abs(lag('far')) ? 'near' : 'far', late = moving ? lag(pick) > step * .25 : Math.abs(lag(pick)) > 5 * k;
    if (late) body.swing = { side: pick, from: body.feet[pick], to: body.feet[pick], t: 0, duration: moving ? clamp(step / speed * .9, .15, .5) : .24, lift: (moving ? 3 + speed * .03 : 2.5) * k, speed };
  }
  body.walked += Math.abs(moved);
  return body;
}

function solveKnee(hip, ankle, a, b, forward) {
  const dx = ankle.x - hip.x, dy = ankle.y - hip.y, d = Math.max(Math.abs(a - b) + .01, Math.hypot(dx, dy)), along = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - along * along)), ux = dx / d, uy = dy / d;
  return { x: hip.x + ux * along + uy * h * forward, y: hip.y + uy * along - ux * h * forward };
}
/** Pure: the joints of a body standing on `feetY`. */
export function civilianSkeletonV188(body, { x = body.x, feetY = 0, scale = 1 } = {}) {
  const k = C.scale * scale, a = C.thigh * k, b = C.shin * k, f = body.facing, shift = x - body.x, reach = (a + b) * .997, legs = {}, s = body.swing;
  const stand = (C.thigh + C.shin) * k * .985 + C.ankle * k;
  const feet = Object.fromEntries(['near', 'far'].map(side => {
    const px = body.feet[side] + shift, air = s?.side === side ? s.t / s.duration : null, behind = (x - px) * (Math.sign(body.v) || f);
    // Heel first, whole sole, then the ball of the foot: positive pitch lifts the heel about the ball.
    const running = clamp((Math.abs(body.v) - 60) / 120, 0, 1), rear = body.low > .02 && side === 'near' ? .75 * body.low : 0;
    let pitch = air === null ? Math.max(rear, Math.abs(body.v) > 6 ? clamp((behind - 5 * scale) / (24 * scale), 0, .8 + .35 * running) : 0) : s.speed > 6 ? (.55 + .45 * running) * (1 - air) * (1 - air) * 1.2 - .3 * Math.sin(Math.PI * clamp(air * 1.5 - .5, 0, 1)) : 0;
    const lift = air === null ? 0 : Math.sin(Math.PI * air) * s.lift, cos = Math.cos(pitch), sin = Math.sin(pitch);
    const pivotX = px + f * (pitch > 0 ? C.ball : -C.heel) * k, rx = -f * (pitch > 0 ? C.ball : -C.heel) * k, ry = -C.ankle * k;
    return [side, { ankle: { x: pivotX + rx * cos - ry * sin * f, y: feetY - lift + ry * cos + rx * sin * f }, pitch, planted: air === null, x: px }];
  }));
  const hipX = x - f * 3 * k * body.low;
  // A leg that would have to stretch leaves the ground instead: the short flight of a run.
  for (const foot of Object.values(feet)) { const dx = foot.ankle.x - hipX, over = Math.abs(dx) - reach * .86; if (over > 0) { foot.ankle.x -= Math.sign(dx) * over; foot.ankle.y -= over * .6; foot.planted = false; } }
  let height = lerp(stand, stand * C.crouchHeight, body.low);
  for (const side of ['near', 'far']) { const dx = feet[side].ankle.x - hipX, up = Math.sqrt(Math.max(0, reach * reach - dx * dx)); height = Math.min(height, feetY - feet[side].ankle.y + up); }
  const hip = { x: hipX, y: feetY - height };
  for (const foot of Object.values(feet)) { const dx = foot.ankle.x - hip.x, dy = foot.ankle.y - hip.y, d = Math.hypot(dx, dy); if (d > reach * 1.001) { foot.ankle = { x: hip.x + dx * reach / d, y: hip.y + dy * reach / d }; foot.planted = false; } }
  for (const side of ['near', 'far']) legs[side] = { hip, knee: solveKnee(hip, feet[side].ankle, a, b, f), ...feet[side] };
  return { hip, legs, facing: f, scale: k, lengths: { thigh: a, shin: b }, height };
}
/** The upper drawing that goes with what the legs do. */
export function civilianUpperV188(body) {
  if (body.low > .45) return 'crouch';
  if (Math.abs(body.v) > C.run) return 'run';
  return Math.abs(body.v) > 14 && (body.swing?.side || body.lead) === 'near' ? 'walk' : 'idle';
}

const baked = new WeakMap(); // sheet picture → pieces
const makeCanvas = (w, h) => { const canvas = globalThis.document?.createElement?.('canvas') || (globalThis.OffscreenCanvas ? new globalThis.OffscreenCanvas(w, h) : null); if (canvas) { canvas.width = w; canvas.height = h; } return canvas; };
function piece(picture, key, build) {
  let pieces = baked.get(picture); if (!pieces) baked.set(picture, pieces = new Map());
  if (!pieces.has(key)) pieces.set(key, build()); return pieces.get(key);
}
/** A piece of the sheet alone on its canvas, so that the far leg can be shaded and the knee rounded once and for all. */
function bake(picture, row, [x0, y0, x1, y1], { outline = null, column = 0, round = 0, shade = 0 } = {}) {
  const w = x1 - x0, h = y1 - y0, canvas = makeCanvas(w, h), g = canvas?.getContext?.('2d'); if (!g) return null;
  g.beginPath();
  if (outline) outline.forEach(([px, py], i) => i ? g.lineTo(px - x0, py - y0) : g.moveTo(px - x0, py - y0));
  else { const r = Math.min(round, w / 2); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); }
  g.closePath(); g.clip(); g.drawImage(picture, column * C.cell + x0, row * C.cell + y0, w, h, 0, 0, w, h);
  // What is left of the violet backdrop between an arm and the body is cleared.
  const cells = g.getImageData?.(0, 0, w, h), px = cells?.data;
  if (px?.length) { for (let i = 0; i < px.length; i += 4) if (px[i + 2] > 28 && px[i] > px[i + 1] * 1.7 + 8 && px[i + 2] > px[i + 1] * 1.7 + 8) px[i + 3] = 0; g.putImageData(cells, 0, 0); }
  if (shade) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(6,9,14,${shade})`; g.fillRect(0, 0, w, h); }
  return { canvas, x0, y0 };
}
const legPiece = (picture, row, name, far) => piece(picture, `${row}:${name}:${far}`, () => bake(picture, row, ROWS[row][name], { round: name === 'boot' ? 0 : 12, shade: far ? .34 : 0 }));
// The seat of the trousers, behind both thighs: without it the jacket ended on a straight line over two thin legs.
const seatPiece = (picture, row) => piece(picture, `${row}:seat`, () => { const [x, y] = ROWS[row].idle.hip; return bake(picture, row, [x - 13, y - 6, x + 25, y + 24], { round: 12 }); });
const upperPiece = (picture, row, name) => piece(picture, `${row}:${name}`, () => { const { outline, column } = ROWS[row][name], xs = outline.map(p => p[0]), ys = outline.map(p => p[1]); return bake(picture, row, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], { outline, column }); });

function segment(ctx, part, from, to, sourceX, sourceY, k, f) { // source points down: turn it along from → to
  if (!part) return;
  const angle = Math.atan2(-(to.x - from.x) * f, to.y - from.y);
  ctx.save(); ctx.translate(from.x, from.y); ctx.scale(f, 1); ctx.rotate(angle); ctx.scale(k, k); ctx.drawImage(part.canvas, part.x0 - sourceX, part.y0 - sourceY); ctx.restore();
}
/** Where the near hand hangs, for something carried at arm's length. */
export function civilianHandV188(body, options) { const s = civilianSkeletonV188(body, options), k = s.scale; return { x: s.hip.x - s.facing * 28 * k, y: s.hip.y + 13 * k }; }

/** Draws the colonist; false when the picture cannot be cut here (the caller keeps its whole drawing). */
export function drawCivilianBodyV188(ctx, picture, body, { x = body.x, feetY, row = 0, scale = 1, shake = 0, upper = null, legs = true } = {}) {
  const r = ((row % 3) + 3) % 3, look = ROWS[r], name = upper || civilianUpperV188(body), top = upperPiece(picture, r, name);
  if (!top) return false;
  const s = civilianSkeletonV188(body, { x, feetY, scale }), k = s.scale, f = s.facing;
  const seat = legs && body.low < .3 ? seatPiece(picture, r) : null;
  if (legs) for (const side of ['far', 'near']) {
    if (side === 'near' && seat) { ctx.save(); ctx.translate(s.hip.x, s.hip.y); ctx.scale(f * k, k); ctx.drawImage(seat.canvas, seat.x0 - look.idle.hip[0], seat.y0 - look.idle.hip[1]); ctx.restore(); }
    const leg = s.legs[side], far = side === 'far';
    segment(ctx, legPiece(picture, r, 'shin', far), leg.knee, leg.ankle, look.ankleX, C.sole - C.ankle - C.shin, k, f);
    const boot = legPiece(picture, r, 'boot', far);
    if (boot) { ctx.save(); ctx.translate(leg.ankle.x, leg.ankle.y); ctx.scale(f, 1); ctx.rotate(leg.pitch); ctx.scale(k, k); ctx.drawImage(boot.canvas, boot.x0 - look.ankleX, boot.y0 - (C.sole - C.ankle)); ctx.restore(); }
    segment(ctx, legPiece(picture, r, 'thigh', far), leg.hip, leg.knee, look.ankleX, 135, k, f);
  }
  const { hip } = look[name], lean = body.lean + (name === 'crouch' ? .52 : .75 * body.low) + (name === 'idle' || name === 'walk' ? Math.min(.05, Math.abs(body.v) * .0004) : 0);
  ctx.save(); ctx.translate(s.hip.x + shake, s.hip.y); ctx.scale(f, 1); ctx.rotate(lean); ctx.scale(k, k); ctx.drawImage(top.canvas, top.x0 - hip[0], top.y0 - hip[1]); ctx.restore();
  return true;
}
