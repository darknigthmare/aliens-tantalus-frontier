// V188 — eight named people of Port-Méridien shared three painted workers: the same face met three times on one quay.
// Three keep the painted figure; the five others get their own hair, skin and clothes, dyed on that figure when it is
// drawn. No image is added. Presentation only; colours are [PROPOSÉ].
import { dyePixelsV188 } from './player-outfit-dyes-v188.js';

const F = Object.freeze, look = (hair, skin, top, legs, cap = false) => F({ hair, skin, top, legs, cap }) /* cap: `hair` dyes the cap, beard and hair stay */;
export const PORT_RESIDENT_LOOKS_V188 = F({
  'ivo-santini': look('#5b2f22', '#a07a5c', '#4c3a33', '#3a3f4a', true), // welder: brick cap, leather brown
  'dalia-moreau': look('#8d8780', '#6e4f3e', '#6d6a58', '#4a3f3a'), // canteen: grey hair
  'nell-hartigan': look('#8a5230', '#d9ae90', '#2f4048', '#33363c'), // night watch: red hair, dark blue coat
  'elias-brandt': look('#a58a5c', '#d3a584', '#5f4a2e', '#4b4538'), // generators: fair hair, ochre overalls
  'samuel-crane': look('#8f8f8c', '#523c30', '#2c3530', '#2c3036'), // night watch: white hair, dark green
  // People without a name, by the figure they borrow: they are not Radek, Maren or Piotr either.
  'asph-npc-docker': look('#3a4650', '#664a39', '#46505a', '#41403a', true),
  'asph-npc-merchant': look('#3b2a20', '#c89a78', '#5d5a4a', '#46423c'),
  'asph-npc-technician': look('#2a2320', '#7d5b47', '#4d5a48', '#3d4640')
});
const SCALE = .6, SHARE = F({ cap: .068, head: .135, belt: .5, ankle: .91 }); // shares of the figure's height, measured by eye
const skinny = (r, g, b) => r > 112 && r > g * 1.18 && g > b * 1.05 && r - b > 34;
/** Pure on `data` (RGBA, w × h). Hair, skin, top and trousers; the high-visibility vest and the boots stay as painted. */
export function dressResidentV188(data, w, h, entry) {
  const zones = { hair: [], skin: [], top: [], legs: [] };
  for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    if (!data[i + 3]) continue; const [r, g, b] = [data[i], data[i + 1], data[i + 2]], share = y / h;
    if (entry.cap && share < SHARE.head) { if (share < SHARE.cap) { zones.hair.push(i); continue; } if (!skinny(r, g, b) && !(r > 70 && r > g * 1.12)) continue; }
    // On the head, lit skin is paler and shaded skin darker than on the hands; the painted hair is darker, the cap less warm.
    if ((skinny(r, g, b) || share < .16 && (r + g + b > 330 && r > g * 1.05 && r > b * 1.12 || r > 70 && r > g * 1.12 && r > b * 1.22)) && share < .66) zones.skin.push(i);
    else if (share < SHARE.head) zones.hair.push(i);
    else if (share < SHARE.ankle && !(r > 120 && g > 95 && b < g * .72) && !(share < SHARE.belt && Math.min(r, g, b) > 150)) zones[share < SHARE.belt ? 'top' : 'legs'].push(i);
  }
  for (const [zone, at] of Object.entries(zones)) if (at.length) {
    const part = new Uint8ClampedArray(at.length * 4); at.forEach((i, n) => part.set(data.subarray(i, i + 4), n * 4));
    dyePixelsV188(part, entry[zone], null); at.forEach((i, n) => data.set(part.subarray(n * 4, n * 4 + 4), i));
  }
  return data;
}
const dressed = new Map(); // one small canvas per person and step: 8 × 4 at most
/** The figure of a resident for one frame of the sheet, or null: the painted worker is drawn as it is. */
export function residentFrameV188(id, image, fit, frame) {
  const entry = Object.hasOwn(PORT_RESIDENT_LOOKS_V188, id || '') ? PORT_RESIDENT_LOOKS_V188[id] : null; if (!entry || typeof document === 'undefined') return null;
  const key = `${id}|${frame}`; if (dressed.has(key)) return dressed.get(key);
  let canvas = null;
  try { canvas = document.createElement('canvas'); canvas.width = Math.ceil(fit.sw * SCALE); canvas.height = Math.ceil(fit.sh * SCALE); const c = canvas.getContext('2d', { willReadFrequently: true });
    c.imageSmoothingQuality = 'high'; c.drawImage(image, fit.sx, fit.sy, fit.sw, fit.sh, 0, 0, canvas.width, canvas.height);
    const px = c.getImageData(0, 0, canvas.width, canvas.height); dressResidentV188(px.data, canvas.width, canvas.height, entry); c.putImageData(px, 0, 0); } catch { canvas = null; }
  dressed.set(key, canvas); return canvas;
}
