// V188 — the named crew, painted. Since Q-M5 (2026-11-28) the sixteen named squad mates were drawn on the articulated
// body with flat Canvas colours, « until the final separated art »: flat figures beside a painted player.
// Two things the game already owns replace them, without generating any image:
//   - the head is cut from the character's own atlas (assets/openai/sprites/normalized/npcs/<slug>-mission-sheet.png,
//     first cell): hair, headgear and face are the character's, not a drawing of them;
//   - the clothes are the separated pieces of the wardrobe nearest to the ones on that atlas, dyed to its colours.
// Points below were read by eye on that cell, in source pixels: ear, nose, and the outline of the head down to the neck.
// Presentation only. While a picture loads, or without a browser, the former likeness is drawn.
import { resolveSpriteDrawableV134 } from './sprite-alpha-policy-v134.js';
import { M56_HEAD_SIGHT_SLOT_V188 } from './held-grip-styles-v188.js';
import { getCostumeOutfitV165 } from './player-costume-outfits-v165.js';

const F = Object.freeze, PACK = 'back-field-pack-v126';
const one = (slug, outfit, dye, ear, nose, clip, slots = {}) => [slug, F({ slug, outfit, dye: F(dye), ear: F(ear), nose: F(nose), clip: F(clip.map(F)), slots: F(slots) })];
export const CREW_PAINTED_V188 = F(Object.fromEntries([
  one('mara-vega', 'franchise-dark-descent-marine', { upper: '#4c5438', legs: '#5a5b3c' }, [100, 63], [123.4, 66], [[78, 37], [136, 37], [136, 60], [127, 76], [114, 79], [112, 86], [98, 86], [95, 76], [84, 75], [78, 66]]),
  one('tamsin-velez', 'franchise-dark-descent-marine', { upper: '#4a5238', legs: '#53583e' }, [119.3, 61], [141.6, 63.7], [[96, 36], [150, 36], [148, 62], [142, 77], [130, 79], [126, 84], [114, 80], [113, 71], [103, 71], [96, 62]]),
  one('idris-kwan', 'franchise-bishop-utility', { upper: '#2f3f58', legs: '#33404f' }, [131.7, 71.2], [153.4, 75], [[120, 48], [163, 48], [163, 66], [155, 85], [148, 90], [140, 92], [132, 90], [123, 78], [121, 66]]),
  one('noor-okafor', 'franchise-covenant-expedition', { upper: '#c4bba8', legs: '#a39c8c' }, [130.7, 77.7], [151.7, 81.5], [[102, 64], [116, 52], [160, 52], [160, 78], [148, 94], [138, 97], [126, 88], [117, 83], [106, 82]], { back: PACK }),
  one('bishop-9', 'franchise-bishop-utility', { upper: '#1f2c52', legs: '#1f2c52' }, [123.7, 38], [144, 45], [[112, 14], [150, 14], [150, 40], [141, 56], [133, 58], [128, 56], [116, 47], [114, 36]]),
  one('rook', 'franchise-dark-descent-marine', { upper: '#2f3430', legs: '#2a2e2a' }, [127.8, 52], [150.6, 55.2], [[118, 31], [160, 31], [160, 50], [150, 68], [140, 70], [136, 74], [127, 68], [121, 58]], { back: PACK }),
  one('sanaa-doyle', 'franchise-dark-descent-marine', { upper: '#4a4f3a', legs: '#5a5d40' }, [117.2, 71.4], [139.7, 74.6], [[101, 47], [143, 47], [143, 76], [136, 88], [126, 88], [122, 92], [112, 84], [108, 80], [102, 68]], { back: 'back-smartgun-harness-v129' }),
  one('maksim-orlov', 'franchise-fireteam-flightsuit', { upper: '#28344f', legs: '#28344f' }, [121.2, 70.8], [146.6, 76], [[110, 45], [153, 45], [153, 64], [147, 86], [138, 89], [132, 92], [118, 80], [113, 74]]),
  one('inez-harlow', 'franchise-covenant-expedition', { upper: '#cbc4b2', legs: '#bdb6a5' }, [110.2, 57], [131, 61], [[82, 46], [94, 31], [136, 31], [136, 50], [130, 73], [118, 74], [114, 76], [104, 66], [98, 60], [92, 63], [84, 58]]),
  one('david-8r', 'franchise-andy-coveralls', { upper: '#4a4b4b', legs: '#2e3138' }, [116.3, 60.7], [138.6, 65.8], [[106, 36], [141, 36], [141, 62], [135, 78], [126, 79], [124, 82], [112, 71], [108, 66]]),
  one('jun-park', 'franchise-fireteam-flightsuit', { upper: '#24404a', legs: '#26343a' }, [113.6, 91.2], [136.5, 96.3], [[99, 62], [145, 62], [145, 84], [138, 100], [131, 107], [122, 108], [108, 98], [103, 92]]),
  one('asha-mbaye', 'franchise-amanda-working', { upper: '#2f3e46', legs: '#4b5038' }, [116.4, 51.2], [137.4, 54], [[94, 25], [140, 25], [140, 58], [134, 67], [127, 68], [124, 72], [113, 60], [108, 62], [98, 62], [94, 52]]),
  one('pablo-reyes', 'franchise-amanda-working', { upper: '#4b5236', legs: '#4b5236' }, [122.3, 58], [148.3, 60.7], [[108, 28], [150, 28], [150, 64], [143, 75], [134, 76], [122, 70], [113, 60], [108, 54]]),
  one('echo-a', 'franchise-dark-descent-marine', { upper: '#26292b', legs: '#1f2224' }, [122, 79], [141.8, 82.2], [[112, 57], [143, 57], [143, 84], [136, 93], [130, 93], [128, 96], [117, 86], [113, 78]]),
  one('leila-s-rensen', 'franchise-fireteam-flightsuit', { upper: '#4d5650', legs: '#3a414a' }, [130, 57], [151.8, 57.5], [[108, 31], [158, 31], [158, 48], [151, 70], [146, 72], [132, 74], [124, 70], [110, 61]]),
  one('cal-mercer', 'franchise-fireteam-seegson-maintenance', { legs: '#2c3035' }, [118.3, 73.2], [142.7, 79.2], [[108, 46], [149, 46], [149, 66], [143, 90], [134, 94], [126, 95], [112, 82], [108, 74]])
]));
/** Bare neck between a head and the open collar of a wardrobe torso (the collar is drawn over it): the neck and nape of
 * the player's own painted head, dyed to the skin of the character. A plain shape stands in while that picture is away. */
export function drawNeckV188(ctx, g, skin) {
  const bare = g.bareV188, p = bare?.part, f = g.facing < 0 ? -1 : 1, unit = Math.hypot(g.nose.x - g.ear.x, g.nose.y - g.ear.y);
  if (p && bare.image?.complete && typeof document !== 'undefined') {
    const top = p.ear.y + 14, s = { x: p.source.x, y: top, width: p.source.width, height: p.source.y + p.source.height - top };
    const piece = dyedPiece(bare.image, s, `neck|${bare.layer.imageKey}|${s.x}|${skin}`, null, skin), m = bare.layer.matrix;
    if (piece) {
      if (g.collar) { ctx.fillStyle = '#1a1b1d'; ctx.beginPath(); ctx.ellipse(g.collar.x, g.collar.y, unit * .5, unit * .3, .5 * f, 0, Math.PI * 2); ctx.fill(); } // inside of the collar
      ctx.save(); ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      // Only the column under the jaw: the player's chin must not show beside another face.
      const x = p.ear.x, limit = p.ear.x + (p.nose.x - p.ear.x) * .5; ctx.beginPath(); ctx.moveTo(s.x, top); ctx.lineTo(limit, top); ctx.lineTo(limit, p.neck.y - 40); ctx.lineTo(x + 66, p.neck.y - 6); ctx.lineTo(x + 66, s.y + s.height); ctx.lineTo(s.x, s.y + s.height); ctx.closePath(); ctx.clip();
      ctx.drawImage(piece, s.x, s.y, s.width, s.height); ctx.restore(); return;
    }
  }
  if (!g.collar) return; const [r, q, b] = rgb(skin), x = g.ear.x + f * unit * .12, y = g.ear.y + unit * .5;
  ctx.lineCap = 'round'; for (const [w, k, dx] of [[.96, .42, 0], [.72, .66, f * unit * .06]]) { ctx.strokeStyle = `rgb(${r * k | 0},${q * k | 0},${b * k | 0})`; ctx.lineWidth = unit * w; ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.lineTo(g.collar.x + dx, g.collar.y + unit * .1); ctx.stroke(); }
}
/** Pure. Slots worn on the articulated body: the wardrobe pieces, never its helmet (the head brings its own headgear). */
export const crewPaintedSlotsV188 = slug => { const entry = CREW_PAINTED_V188[slug]; return entry ? { ...getCostumeOutfitV165(entry.outfit).slots, helmet: null, mask: null, back: null, ...entry.slots } : null; };

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const isSkin = (r, g, b) => r > 84 && r > g * 1.18 && g > b * 1.05 && r - b > 34;
/** Pure on `data` (RGBA). Dyes cloth to `cloth` and bare skin to `skin`, keeping folds and light; either may be null. */
export function dyePixelsV188(data, cloth, skin) {
  const sums = [0, 0], counts = [0, 0], light = i => data[i] * .3 + data[i + 1] * .59 + data[i + 2] * .11, kind = i => (skin && isSkin(data[i], data[i + 1], data[i + 2]) ? 1 : 0);
  for (let i = 0; i < data.length; i += 4) { const l = data[i + 3] > 128 ? light(i) : 0; if (l > 26) { const k = kind(i); sums[k] += l; counts[k]++; } }
  const tones = [cloth && rgb(cloth), skin && rgb(skin)], mean = sums.map((sum, k) => (counts[k] ? sum / counts[k] : 90));
  for (let i = 0; i < data.length; i += 4) { if (!data[i + 3]) continue; const k = kind(i), tone = tones[k]; if (!tone) continue; const f = Math.min(2.6, light(i) / mean[k]); for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, data[i + c] * .12 + tone[c] * f * .76); }
  return data;
}
const dyed = new Map(), pictures = new Map(); // small canvases of one piece each: 16 people × about 14 pieces at most
function atlas(slug) {
  if (typeof globalThis.Image !== 'function') return null;
  let image = pictures.get(slug); if (!image) { image = new globalThis.Image(); image.decoding = 'async'; image.src = `/assets/openai/sprites/normalized/npcs/${slug}-mission-sheet.png`; pictures.set(slug, image); }
  return image.complete && image.naturalWidth ? image : null;
}
function dyedPiece(image, s, key, cloth, skin) {
  if (dyed.has(key)) return dyed.get(key);
  let canvas = null;
  try { canvas = document.createElement('canvas'); canvas.width = Math.ceil(s.width); canvas.height = Math.ceil(s.height); const c = canvas.getContext('2d', { willReadFrequently: true });
    c.drawImage(resolveSpriteDrawableV134(image), s.x, s.y, s.width, s.height, 0, 0, s.width, s.height); const px = c.getImageData(0, 0, canvas.width, canvas.height); dyePixelsV188(px.data, cloth, skin); c.putImageData(px, 0, 0); } catch { canvas = null; }
  if (dyed.size > 224) dyed.delete(dyed.keys().next().value);
  dyed.set(key, canvas); return canvas;
}
/** Painter for the articulated body (`identityV188`), or null while the atlas of the character is not there. */
export function crewPaintedPainterV188(look, extraHead = null) {
  const entry = CREW_PAINTED_V188[look?.slug], sheet = entry && atlas(entry.slug); if (!sheet) return null;
  return { crewId: look.crewId, slots: look.slots, ...(extraHead ? { headSightV188: M56_HEAD_SIGHT_SLOT_V188 } : {}),
    drawHead: (ctx, g) => { const from = [entry.nose[0] - entry.ear[0], entry.nose[1] - entry.ear[1]], size = Math.hypot(...from) * .94, to = [g.nose.x - g.ear.x, g.nose.y - g.ear.y], k = Math.hypot(...to) / size, f = g.facing < 0 ? -1 : 1;
      drawNeckV188(ctx, g, look.skin); ctx.save(); ctx.translate(g.ear.x, g.ear.y); ctx.scale(f, 1); ctx.rotate(Math.atan2(to[1], to[0] * f) - Math.atan2(from[1], from[0])); ctx.scale(k, k); ctx.translate(-entry.ear[0], -entry.ear[1]);
      ctx.beginPath(); entry.clip.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip(); ctx.drawImage(resolveSpriteDrawableV134(sheet), 0, 0, 256, 256, 0, 0, 256, 256); ctx.restore(); extraHead?.(ctx, g); },
    dye: (l, image) => { const cloth = l.slot === 'legs' ? (/boot|foot/.test(`${l.id} ${l.part}`) ? look.boots : entry.dye.legs) : l.slot === 'torso' || l.slot === 'arms' ? entry.dye.upper : null, skin = l.slot === 'arms' && entry.dye.upper ? look.skin : null; if (!cloth && !skin) return null;
      return dyedPiece(image, l.sourceRect, `${entry.slug}|${l.imageKey}|${l.part}|${l.sourceRect.x},${l.sourceRect.y}`, cloth || null, skin); } };
}
