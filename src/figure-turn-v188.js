// V188 — front, back and three-quarter views for the plan at 35° (bible §40.4: eight directions). The game only owns
// profiles. A turned figure is built once from the person's own profile picture: its cloth is laid over a front or back
// body, its skin, hair, boots, pack and weapon are read in the picture. Nobody's clothes or colours are chosen here; the
// proportions of the body (head 1/7.5, shoulders 1/4 of the height) and the stride are [PROPOSÉ]. No picture is added.
const F = Object.freeze, TAU = Math.PI * 2, SIZE = 132, FOOT = 122, K = 2, FRAMES = 8, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Eight directions from a step: name of the view and side. Screen axes: +x right, +y towards the viewer. */
export function figureViewV188(dx, dy, previous = 'side') {
  if (Math.hypot(dx, dy) < .01) return previous; const turn = Math.abs(Math.atan2(dy, dx)), up = dy < 0, steep = Math.abs(turn - Math.PI / 2);
  return steep < Math.PI / 8 ? (up ? 'back' : 'front') : steep < Math.PI * 3 / 8 ? (up ? 'back-3q' : 'front-3q') : 'side';
}
const mean = (list, fallback) => { if (!list.length) return fallback; const s = [0, 0, 0]; for (const p of list) for (let i = 0; i < 3; i++) s[i] += p[i]; return s.map(v => Math.round(v / list.length)); };
const css = (c, k = 1, a = 1) => `rgba(${c.map(v => clamp(Math.round(v * k), 0, 255)).join(',')},${a})`;
/** Reads one profile facing right (RGBA pixels): height, body axis, tones, pack behind, weapon in front. Null when empty. */
export function readProfileV188(data, width, height) {
  const at = (x, y) => { const i = (y * width + x) * 4; return data[i + 3] > 150 ? [data[i], data[i + 1], data[i + 2]] : null; };
  let top = -1, bottom = -1; for (let y = 0; y < height; y++) { let n = 0; for (let x = 0; x < width; x++) if (at(x, y)) n++; if (n > 2) { if (top < 0) top = y; bottom = y; } }
  const H = bottom - top; if (top < 0 || H < 40) return null;
  const band = (a, b, keep = () => true) => { const out = []; for (let y = Math.round(top + H * a); y <= Math.min(bottom, top + H * b); y++) for (let x = 0; x < width; x++) { const p = at(x, y); if (p && keep(x, p)) out.push([...p, x]); } return out; };
  const legs = band(.6, .9), axis = legs.length ? legs.reduce((s, p) => s + p[3], 0) / legs.length : width / 2;
  const flesh = (x, [r, g, b]) => r > 62 && r > g * 1.1 && g > b * 1.02 && r - b > 22 && x > axis - H * .02;
  const skin = band(.045, .135, flesh), cap = band(.004, .085, (x, p) => x < axis + H * .02 && !flesh(axis + H, p)), pack = band(.2, .42, x => x < axis - H * .13), arm = band(.2, .5, x => x > axis + H * .2), hands = band(.35, .56, flesh);
  // Where the upper garment ends: the last row closer to its colour than to the trousers'.
  const cloth = mean(band(.2, .42, x => Math.abs(x - axis) < H * .1), [96, 96, 88]), trousers = mean(band(.74, .88), [70, 70, 64]), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); let hem = .5;
  if (far(cloth, trousers) > 26) for (let v = .5; v < .8; v += .02) { const row = mean(band(v, v + .02, x => Math.abs(x - axis) < H * .08), trousers); if (far(row, cloth) > far(row, trousers)) break; hem = v + .02; }
  const lit = list => list.sort((p, q) => q[0] + q[1] + q[2] - p[0] - p[1] - p[2]).slice(0, Math.ceil(list.length * .6)); // the face, without its own shadows
  return { top, bottom, H, axis, hem, skin: mean(lit(skin), [176, 134, 106]), sleeve: mean(band(.24, .42, x => x > axis - H * .1 && x < axis - H * .045), cloth), cap: mean(cap, [60, 52, 44]), helmet: skin.length < H * H * .0016 || band(0, .05).length > H * H * .0075, cloth, trousers,
    boots: mean(band(.955, 1), [34, 30, 27]), pack: pack.length > H * H * .012 ? mean(pack) : null, weapon: arm.length > H * H * .006 ? mean(arm) : null, bareHands: hands.length > 4 };
}
/** Draws one view on the feet (0,0), `H` units tall. `patch(ax, ay, aw, ah, x, y, w, h)` lays a piece of the profile, in body heights from its axis; a negative `aw` mirrors it. */
export function paintTurnedV188(c, look, H, view, frame, patch) {
  const back = view.startsWith('back'), side = view.endsWith('3q') ? 1 : 0, step = frame < 0 ? 0 : Math.sin(frame / FRAMES * TAU), bob = Math.abs(step) * .008, u = v => v * H, sides = [-1, 1];
  // One part: a smooth outline in body heights (y up from the feet), its cloth, then the volume, lit from the left.
  const part = (outline, tone, pieces = [], shade = .34) => {
    const pts = outline.map(([x, y]) => [u(x), -u(y)]), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    c.save(); c.beginPath(); c.moveTo(...mid(pts.at(-1), pts[0])); pts.forEach((p, i) => c.quadraticCurveTo(...p, ...mid(p, pts[(i + 1) % pts.length]))); c.closePath(); c.fillStyle = css(tone); c.fill(); c.clip();
    for (const [ax, ay, aw, ah, x, y, w, h] of pieces) patch(ax, ay, aw, ah, u(x), -u(y), u(w), u(h));
    const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(0,0,0,${shade})`); g.addColorStop(.34, 'rgba(255,255,255,.08)'); g.addColorStop(.62, 'rgba(0,0,0,.05)'); g.addColorStop(1, `rgba(0,0,0,${shade + .14})`); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore();
  };
  // The cloth of a trunk: the chest (or the back) of the profile and its mirror, meeting on the middle line.
  const trunk = (ay, ah, half, top, lean) => back ? [[-.012, ay, -.085, ah, lean, top, half, ah], [-.097, ay, .085, ah, lean - half, top, half, ah]] : [[.0, ay, .085, ah, lean - half, top, half, ah], [.085, ay, -.085, ah, lean, top, half, ah]];
  const lean = side * .01, thin = side ? .86 : 1, armed = Boolean(look.weapon) && !back, hem = look.hem;
  for (const s of step >= 0 ? [-1, 1] : [1, -1]) { const lift = Math.max(0, s * step) * .05, x = s * .046 * thin + lean, near = Math.max(0, -s * step) * .012 * (back ? 0 : 1);
    part([[x - .034, .055 + lift], [x - .047, .29 + lift * .7], [x - .052, .5], [x + .052, .5], [x + .047, .29 + lift * .7], [x + .034, .055 + lift], [x, .045 + lift]], look.trousers, [[-.05, .5, .1, .45, x - .052, .5, .104, .455 - lift]]);
    part([[x - .03, .07 + lift], [x - .036, .02 + lift - near], [x - .03, -.006 + lift - near], [x + .034, -.006 + lift - near], [x + .04, .02 + lift - near], [x + .03, .07 + lift]], look.boots, [[-.04, .925, .08, .075, x - .04, .075 + lift, .08, .082]], .3); }
  const top = .838 + bob, shoulder = .11 * thin;
  const arm = s => { const x = s * shoulder + lean, swing = -s * step * .022, low = armed ? .6 : .475 + swing, out = armed ? .035 : .024, elbow = .665 + swing * .5;
    part([[x - s * .03, top - .012], [x + s * .018, top - .018], [x + s * (.03 + out * .5), elbow + .02], [x + s * (.018 + out), low], [x + s * (out - .022), low - .004], [x + s * (out * .5 - .024), elbow]], look.sleeve, [[-.1, .185, .055, .3, x + (s > 0 ? -.03 : -.055), top, .085, .36]], .3);
    if (!armed) { const hx = u(x + s * (out - .002)); c.fillStyle = css(look.bareHands ? look.skin : look.boots, .95); c.beginPath(); c.ellipse(hx, -u(low - .016), u(.016), u(.024), s * -.12, 0, TAU); c.fill(); } };
  const w = .11 * thin;
  if (back) sides.forEach(arm);
  if (hem > .56) part([[-w * .8 + lean, .56], [-w * 1.02 + lean, 1 - hem], [lean, .99 - hem], [w * 1.02 + lean, 1 - hem], [w * .8 + lean, .56]], look.cloth, trunk(.44, hem - .44, w * 1.05, .56, lean)); // a long coat
  part([[-w * .97 + lean, top - .022], [-.045 + lean, top + .012], [.045 + lean, top + .012], [w * .97 + lean, top - .022], [w * .9 + lean, .66], [w * .84 + lean, .5], [lean, .488], [-w * .84 + lean, .5], [-w * .9 + lean, .66]], look.cloth, trunk(.16, .35, w, top + .004, lean));
  if (hem <= .56) { c.fillStyle = 'rgba(14,12,10,.55)'; c.fillRect(-u(w * .83 - lean), -u(.512), u(w * 1.66), u(.014)); }
  if (back && look.pack) part([[-.075 + lean, top - .01], [.075 + lean, top - .01], [.085 + lean, .62], [.072 + lean, .56], [-.072 + lean, .56], [-.085 + lean, .62]], look.pack, [[-.27, .17, .14, .28, -.085 + lean, top, .17, .285]], .4);
  if (!back) { if (look.pack) { c.fillStyle = css(look.pack, .6, .9); for (const s of sides) c.fillRect(u(s * .058 - .009 + lean), -u(top), u(.018), u(.15)); } sides.forEach(arm); }
  const hy = .93 + bob, hx = lean + side * .008, ball = (x, y, a, b, color) => { c.fillStyle = color; c.beginPath(); c.ellipse(u(x), -u(y), u(a), u(b), 0, 0, TAU); c.fill(); };
  c.fillStyle = css(look.skin, .62); c.fillRect(u(hx - .029), -u(.9 + bob), u(.058), u(.075));
  const head = (rx, ry, drop, tone, piece) => { c.save(); c.beginPath(); c.ellipse(u(hx), -u(hy + .006), u(rx), u(ry), 0, 0, TAU); c.clip(); c.fillStyle = css(tone); c.fillRect(u(hx - rx), -u(hy + .006 + ry), u(rx * 2), u(drop)); if (piece) patch(...piece, u(hx - rx), -u(hy + .006 + ry), u(rx * 2), u(drop));
    const g = c.createRadialGradient(u(hx - rx * .35), -u(hy + ry * .6), 1, u(hx), -u(hy), u(ry * 1.7)); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = g; c.fillRect(u(hx - rx), -u(hy + .006 + ry), u(rx * 2), u(drop)); c.restore(); };
  const face = () => { const fx = hx + side * .009; ball(fx, hy - .012, .037, .049, css(look.skin)); ball(fx + .017, hy - .014, .018, .04, 'rgba(30,14,6,.2)'); c.fillStyle = 'rgba(22,15,12,.85)'; for (const s of sides) c.fillRect(u(fx + side * .006 + s * .016 - .0065), -u(hy - .002), u(.013), u(.0095)); c.fillStyle = css(look.skin, .72); c.fillRect(u(fx + side * .006 - .004), -u(hy - .012), u(.009), u(.016)); c.fillStyle = 'rgba(70,28,20,.6)'; c.fillRect(u(fx + side * .006 - .012), -u(hy - .036), u(.024), u(.006)); };
    if (look.helmet) { if (!back) face(); head(.056, .064, back ? .112 : .06, look.cap, [-.045, 0, .09, .07]); if (!back) { c.fillStyle = 'rgba(8,7,6,.5)'; c.fillRect(u(hx - .05), -u(hy + .014), u(.1), u(.007)); } }
  else { head(.047, .06, back ? .12 : .1, look.cap); if (!back) { face(); c.save(); c.beginPath(); c.ellipse(u(hx), -u(hy + .006), u(.047), u(.06), 0, 0, TAU); c.clip(); c.fillStyle = css(look.cap, .92); c.beginPath(); c.moveTo(u(hx - .06), -u(hy + .08)); c.lineTo(u(hx + .06), -u(hy + .08)); c.lineTo(u(hx + .05), -u(hy - .012)); c.quadraticCurveTo(u(hx + .034), -u(hy + .034), u(hx + .004), -u(hy + .03)); c.quadraticCurveTo(u(hx - .036), -u(hy + .036), u(hx - .05), -u(hy - .012)); c.fill(); c.restore(); } }
  if (armed) { // held low across the chest, as in the profile
    c.save(); c.translate(u(lean + .004), -u(top - .21)); c.rotate(-.5); c.fillStyle = css(look.weapon, .6); c.fillRect(-u(.14), -u(.02), u(.22), u(.04)); c.fillRect(u(.08), -u(.009), u(.1), u(.015)); c.fillRect(-u(.02), 0, u(.028), u(.062)); c.fillStyle = css(look.weapon, 1.3, .8); c.fillRect(-u(.13), -u(.02), u(.21), u(.008)); c.restore();
    for (const [px, py] of [[-.056, .24], [.07, .17]]) ball(lean + px, top - py, .02, .019, css(look.bareHands ? look.skin : look.boots, .95)); }
}
const people = new Map(), KEEP = 40, READS = 4;
const sheet = () => { const c = globalThis.document?.createElement?.('canvas'); if (!c) return null; c.width = c.height = SIZE * K; return c; };
/**
 * Draws somebody seen from the front, the back or three quarters, feet on (0,0). `paint(ctx)` draws the same person in
 * profile, standing, facing right, feet on (0,0); it answers false until its
 * pictures are there and is not called again after that.
 * Returns false (the caller keeps the profile) without a canvas, or while the profile is still empty.
 */
export function drawTurnedFigureV188(ctx, key, paint, { view = 'front', facing = 1, phase = 0, moving = false, now = 0 } = {}) {
  if (view === 'side') return false; let entry = people.get(key); if (!entry) { entry = { look: null, next: -1, reads: 0,  views: new Map() }; people.set(key, entry); if (people.size > KEEP) people.delete(people.keys().next().value); }
  if (entry.reads < READS && (now >= entry.next || now < entry.next - 2)) { const canvas = sheet(), c = canvas?.getContext?.('2d', { willReadFrequently: true }); if (!c?.getImageData) return false;
    entry.next = now + .5; let ready = true; c.save(); c.scale(K, K); c.translate(SIZE / 2, FOOT); try { ready = paint(c) !== false; } finally { c.restore(); }
    if (!ready) return false; entry.reads++; let look = null; try { look = readProfileV188(c.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height); } catch { entry.reads = READS; }
    if (look) { entry.look = look; entry.canvas = canvas; entry.views.clear(); } }
  const { look, canvas } = entry; if (!look) return false;
  const frame = moving ? Math.floor(((phase / TAU) % 1 + 1) % 1 * FRAMES) : -1, id = `${view}|${frame}`; let image = entry.views.get(id);
  if (!image) { image = sheet(); const c = image.getContext('2d'), H = look.H; c.translate(SIZE * K / 2, FOOT * K); c.imageSmoothingQuality = 'high';
    paintTurnedV188(c, look, H, view, frame, (ax, ay, aw, ah, x, y, w, h) => { const sx = look.axis + Math.min(ax, ax + aw) * H, sw = Math.abs(aw) * H; if (aw > 0) { c.drawImage(canvas, sx, look.top + ay * H, sw, ah * H, x, y, w, h); return; }
      c.save(); c.translate(x + w, 0); c.scale(-1, 1); c.drawImage(canvas, sx, look.top + ay * H, sw, ah * H, 0, y, w, h); c.restore(); }); entry.views.set(id, image); }
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 1, 15, 4.5, 0, 0, TAU); ctx.fill(); if (facing < 0) ctx.scale(-1, 1); ctx.drawImage(image, -SIZE / 2, -FOOT, SIZE, SIZE); ctx.restore(); return true;
}
export const FIGURE_TURN_V188 = F({ frames: FRAMES, size: SIZE, foot: FOOT, views: F(['side', 'front', 'front-3q', 'back', 'back-3q']) });
