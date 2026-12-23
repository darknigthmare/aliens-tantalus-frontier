// V188 — pictures behind the drawn forms of the levels (outer-level-forms-v188.js, colony-level-art-v188.js): hive resin,
// cocooned victims, eggs, boulders, the ore hauler, the sentry gun. The pictures are the game's own (props of the 1986
// chapter, vehicles, creatures); none is added. Each result is scaled once to a small canvas at twice its size on the
// ground, then blitted. Every function returns false while its picture is missing: the drawn form then stays.
const F = Object.freeze, U86 = '/assets/dlc/aliens-1986/v115/architecture/', COV = '/assets/openai/sprites/alien-covenant-v0', EGG = '/assets/user/drive-v123/enemies/creature-lifecycle-egg-';
export const LEVEL_PICTURES_V188 = F({
  resin: F([`${U86}resin-column.png`, 89, 2, 701, 1770]), cocoon: F([`${U86}colonist-cocoon.png`, 223, 4, 547, 1523]),
  eggClosed: F([`${EGG}closed.png`, 263, 93, 777, 1050]), eggOpen: F([`${EGG}open.png`, 214, 93, 873, 1076]),
  rock: F([`${COV}16/world-planet4-shore-rock.png`, 51, 176, 1672, 625]), hauler: F([`${COV}11/prop-terraformer.png`, 34, 9, 1633, 888]),
  sentry: F(['/assets/openai/equipment/v120-weapons/ua-571c-sentry-native-v120.png', 47, 39, 1459, 960]),
  leaf: F([`${U86}door-leaf.png`, 180, 90, 660, 270]), frame: F(['/assets/dlc/aliens-1986/v130/architecture/door-frame-reinforced.png', 79, 52, 866, 1434]),
  crt: F(['/assets/asphodele/v188/asph-msn-crt.png', 6, 9, 1385, 1107]), box: F(['/assets/asphodele/v188/asph-msn-panel.png', 21, 28, 1299, 1122]),
  skin: F(['/assets/openai/hub/layers/v138/interior-wall-atlas.png', 27, 545, 462, 414])
});
const images = new Map(), baked = new Map(), KEEP = 90;
function image(name) {
  if (typeof globalThis.Image !== 'function' || typeof globalThis.document?.createElement !== 'function') return null;
  const src = LEVEL_PICTURES_V188[name][0]; let entry = images.get(src);
  if (!entry) { entry = new globalThis.Image(); entry.decoding = 'async'; entry.src = src; images.set(src, entry); }
  return entry.complete && entry.naturalWidth ? entry : null;
}
function bake(key, name, w, h, paint) {
  if (baked.has(key)) return baked.get(key);
  const picture = image(name); if (!picture) return null;
  const canvas = document.createElement('canvas'), c = canvas.getContext?.('2d'); if (!c) return null;
  canvas.width = Math.ceil(w * 2); canvas.height = Math.ceil(h * 2); c.scale(2, 2); c.imageSmoothingQuality = 'high'; paint(c, picture);
  if (baked.size >= KEEP) baked.delete(baked.keys().next().value);
  baked.set(key, canvas); return canvas;
}
const cover = (c, color, w, h) => { c.globalCompositeOperation = 'source-atop'; c.fillStyle = color; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; };
const BURNT = 'rgba(12,8,5,.72)';

/** One picture inside its box, feet on the bottom, proportions kept unless `stretch` (boulders). */
export function drawLevelPictureV188(ctx, name, x, y, w, h, { flip = false, burnt = false, tint = null, stretch = false } = {}) {
  const [, sx, sy, sw, sh] = LEVEL_PICTURES_V188[name], k = Math.min(w / sw, h / sh), dw = Math.round(stretch ? w : sw * k), dh = Math.round(stretch ? h : sh * k); if (dw < 2 || dh < 2) return false;
  const canvas = bake(`${name}|${dw}|${dh}|${burnt}|${tint}`, name, dw, dh, (c, picture) => { c.drawImage(picture, sx, sy, sw, sh, 0, 0, dw, dh); if (tint) cover(c, tint, dw, dh); if (burnt) cover(c, BURNT, dw, dh); });
  if (!canvas) return false;
  ctx.save(); ctx.translate(x + w / 2, y + h - dh); if (flip) ctx.scale(-1, 1); ctx.drawImage(canvas, -dw / 2, 0, dw, dh); ctx.restore();
  return true;
}
/** A mass of hive resin: columns grown side by side, taller in the middle (`mound`) or from floor to ceiling. */
export function drawResinPictureV188(ctx, x, y, w, h, { burnt = false, mound = true } = {}) {
  const bw = Math.round(w), bh = Math.round(h); if (bw < 4 || bh < 4) return false;
  const pad = 14, canvas = bake(`resin|${bw}|${bh}|${burnt}|${mound}`, 'resin', bw + pad * 2, bh, (c, picture) => {
    const [, sx, sy, sw, sh] = LEVEL_PICTURES_V188.resin, step = Math.max(13, Math.min(26, bh * .2));
    for (const [row, dim] of [[0, .62], [1, .25]]) for (let i = 0, cx = step * (row ? .5 : 0); cx <= bw; i++, cx += step) {
      const u = cx / bw * 2 - 1, up = mound ? (1 - Math.abs(u) ** 2.4 * .72) * (.86 + ((i * 37 + row * 11) % 15) / 100) : 1, ch = bh * Math.min(1, up), cw = Math.max(step * 1.9, Math.min(ch * .4, step * 2.8));
      c.save(); c.translate(pad + cx, bh - ch); if ((i + row) % 2) c.scale(-1, 1); c.filter = `brightness(${1 - dim})`; c.drawImage(picture, sx, sy, sw, sh, -cw / 2, 0, cw, ch); c.restore();
    }
    cover(c, burnt ? BURNT : 'rgba(26,30,22,.3)', bw + pad * 2, bh);
  });
  if (!canvas) return false;
  ctx.drawImage(canvas, x - pad, y, bw + pad * 2, bh); return true;
}
/** A steel surround (two jambs, a lintel) cut from the 1986 door frame, at the thickness asked, around an opening of any width. */
export function drawSurroundV188(ctx, x, y, w, h, side, top) {
  const canvas = bake(`frame|${w}|${h}|${side}|${top}`, 'frame', w, h, (c, picture) => {
    c.drawImage(picture, 79, 190, 172, 1296, 0, top * .6, side, h - top * .6); c.drawImage(picture, 773, 190, 172, 1296, w - side, top * .6, side, h - top * .6);
    c.drawImage(picture, 79, 52, 866, 128, 0, 0, w, top); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(side, top, w - side * 2, 4);
  });
  if (!canvas) return false; ctx.drawImage(canvas, x, y, w, h); return true;
}
function slats(c, picture, w, rows, slat, tint) {
  for (let i = 0; i < rows; i++) { c.drawImage(picture, 180, 130 + (i * 53) % 160, 660, 26, 0, i * slat, w, slat); const g = c.createLinearGradient(0, i * slat, 0, (i + 1) * slat); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(.45, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(0, i * slat, w, slat); }
  if (tint) cover(c, tint, w, rows * slat);
}
/** Roller shutter: painted steel slats come down by `closed` (0..1) inside a surround, control box on the right jamb. */
export function drawShutterPictureV188(ctx, x, y, w, h, closed) {
  const slat = 9, rows = Math.ceil(h / slat), curtain = bake(`shutter|${w}|${h}`, 'leaf', w, rows * slat, (c, picture) => slats(c, picture, w, rows, slat));
  if (!curtain || !image('frame') || !image('box')) return false;
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#050607'); g.addColorStop(1, '#14181a'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const down = Math.round(h * closed); if (down > 0) { ctx.drawImage(curtain, 0, curtain.height - down * 2, curtain.width, down * 2, x, y, w, down); ctx.fillStyle = '#16191a'; ctx.fillRect(x, y + down - 4, w, 4); }
  drawSurroundV188(ctx, x - 13, y - 16, w + 26, h + 16, 15, 17); drawLevelPictureV188(ctx, 'box', x + w + 14, y + h - 78, 26, 34); return true;
}
/** Gate of a cave town: a steel surround held between stacked boulders, the dark of the tunnel behind it. */
export function drawCaveGatePictureV188(ctx, x, y, w, h) {
  if (!image('rock') || !image('frame')) return false;
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#030202'); g.addColorStop(1, '#1b130c'); ctx.fillStyle = g; ctx.fillRect(x + 24, y + 14, w - 48, h - 14);
  const rows = 5, rh = h / rows * 1.5;
  for (let i = 0; i < rows; i++) for (const side of [0, 1]) { const rw = w * (.46 + ((i * 3 + side) % 3) * .05), cy = y - 12 + (h + 12 - rh) * i / (rows - 1); drawLevelPictureV188(ctx, 'rock', side ? x + w - rw * .52 : x - rw * .48, cy, rw, rh, { flip: Boolean((i + side) % 2), stretch: true, tint: 'rgba(64,34,18,.58)' }); }
  for (let i = 0; i < 3; i++) drawLevelPictureV188(ctx, 'rock', x + w * (.02 + i * .3), y - 24 + (i % 2) * 5, w * .38, 34, { flip: i === 1, stretch: true, tint: 'rgba(64,34,18,.58)' });
  return drawSurroundV188(ctx, x + 18, y + 8, w - 36, h - 8, 17, 19);
}
/** The freight container of the films, opened: dark hold with its ribs, door leaf bent outwards, hive resin on the sill. */
export function drawOpenContainerPictureV188(ctx, x, y, w, h) {
  if (!image('resin')) return false;
  const door = 30, canvas = bake(`container|${w}|${h}`, 'skin', w + door, h, (c, picture) => {
    const mx = w * .35, mw = w * .5, my = 10, mh = h - 14; c.drawImage(picture, 27, 545, 462, 414, 0, 0, w, h); c.fillStyle = 'rgba(120,84,34,.28)'; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(mx, 0, mx + mw, 0); g.addColorStop(0, '#1c1a14'); g.addColorStop(.3, '#070707'); g.addColorStop(1, '#030303'); c.fillStyle = g; c.fillRect(mx, my, mw, mh);
    c.strokeStyle = 'rgba(150,128,84,.16)'; c.lineWidth = 1.5; for (let i = 1; i < 4; i++) { const d = i * 5; c.strokeRect(mx + d * 1.4, my + d, mw - d * 2.8, mh - d * 1.6); }
    c.strokeStyle = 'rgba(214,190,134,.4)'; c.strokeRect(mx - 1, my - 1, mw + 2, mh + 2);
    const left = w * .85; for (let i = 0; i < 45; i++) { const u = i / 45, skew = u * 10; c.drawImage(picture, 40 + u * 430, 545, 10, 414, left + u * (w * .15 + 26), my + skew, 1.4, mh - skew * 1.4); } // the bent leaf, slice by slice
    const s = c.createLinearGradient(left, 0, w + 26, 0); s.addColorStop(0, 'rgba(0,0,0,.62)'); s.addColorStop(1, 'rgba(0,0,0,.12)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = s; c.fillRect(left, my, w * .15 + door, mh); c.fillStyle = 'rgba(120,84,34,.28)'; c.fillRect(w, my, door, mh); c.globalCompositeOperation = 'source-over';
  });
  if (!canvas) return false;
  ctx.drawImage(canvas, x, y, w + door, h); drawResinPictureV188(ctx, x + w * .4, y + h - 20, w * .42, 22); return true;
}
/** Worn painted steel laid over a drawn plate: consoles, breakers and doors keep their colour and take the metal's own marks. */
export function drawSteelSkinV188(ctx, x, y, w, h) {
  if (!(w >= 8 && h >= 8)) return false; const tile = bake('steel', 'leaf', 310, 95, (c, picture) => { c.filter = 'brightness(1.35)'; c.drawImage(picture, 200, 130, 620, 190, 0, 0, 310, 95); c.filter = 'none'; }); if (!tile) return false;
  const sw = Math.min(310, w) * 2, sh = Math.min(95, h) * 2, sx = (tile.width - sw) * ((Math.round(w * 7 + h) % 5) / 4);
  ctx.save(); ctx.globalAlpha *= .85; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(tile, sx, 0, sw, sh, x, y, w, h); ctx.restore(); return true;
}
/** Shutter curtain alone (a door already has its own surround). */
export function drawShutterCurtainV188(ctx, x, y, w, h, tint = 'rgba(70,46,26,.3)') {
  const slat = 9, rows = Math.max(1, Math.round(h / slat)), canvas = bake(`curtain|${w}|${h}|${tint}`, 'leaf', w, h, (c, picture) => slats(c, picture, w, rows, h / rows, tint));
  if (!canvas) return false; ctx.drawImage(canvas, x, y, w, h); return true;
}
/** A skin of resin stretched over a hole: the strands of the hive laid flat, from the rim to the middle, thin and lighter at the centre. */
export function drawMembranePictureV188(ctx, x, y, w, h, ring = 0) {
  const canvas = bake(`membrane|${w}`, 'resin', w, 48, (c, picture) => {
    c.beginPath(); c.ellipse(w / 2, 24, w / 2, 24, 0, 0, Math.PI * 2); c.clip(); c.fillStyle = '#2a2118'; c.fillRect(0, 0, w, 48);
    for (const side of [0, 1]) for (let i = 0; i < 3; i++) { c.save(); c.translate(side ? w : 0, i * 16); c.scale(side ? -1 : 1, 1); c.rotate(-Math.PI / 2); c.drawImage(picture, 89, 300 + i * 260, 701, 1000, -26, 0, 34, w * .54); c.restore(); }
    const g = c.createRadialGradient(w / 2, 24, 4, w / 2, 24, w / 2); g.addColorStop(0, 'rgba(178,140,92,.5)'); g.addColorStop(.6, 'rgba(110,84,54,.2)'); g.addColorStop(1, 'rgba(8,6,4,.55)'); c.fillStyle = g; c.fillRect(0, 0, w, 48);
  });
  if (!canvas) return false; const tall = h + ring * 10; ctx.drawImage(canvas, x, y + (h - tall) / 2, w, tall);
  if (ring > 0) { ctx.fillStyle = `rgba(224,180,118,${.4 * ring})`; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w * .4, tall * .35, 0, 0, Math.PI * 2); ctx.fill(); }
  return true;
}
