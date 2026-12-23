// V188 — pictures behind the drawn forms of the levels (outer-level-forms-v188.js, colony-level-art-v188.js): hive resin,
// cocooned victims, eggs, boulders, the ore hauler, the sentry gun. The pictures are the game's own (props of the 1986
// chapter, vehicles, creatures); none is added. Each result is scaled once to a small canvas at twice its size on the
// ground, then blitted. Every function returns false while its picture is missing: the drawn form then stays.
const F = Object.freeze, U86 = '/assets/dlc/aliens-1986/v115/architecture/', COV = '/assets/openai/sprites/alien-covenant-v0', EGG = '/assets/user/drive-v123/enemies/creature-lifecycle-egg-';
export const LEVEL_PICTURES_V188 = F({
  resin: F([`${U86}resin-column.png`, 89, 2, 701, 1770]), cocoon: F([`${U86}colonist-cocoon.png`, 223, 4, 547, 1523]),
  eggClosed: F([`${EGG}closed.png`, 263, 93, 777, 1050]), eggOpen: F([`${EGG}open.png`, 214, 93, 873, 1076]),
  rock: F([`${COV}16/world-planet4-shore-rock.png`, 51, 176, 1672, 625]), hauler: F([`${COV}11/prop-terraformer.png`, 34, 9, 1633, 888]),
  sentry: F(['/assets/openai/equipment/v120-weapons/ua-571c-sentry-native-v120.png', 47, 39, 1459, 960])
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
