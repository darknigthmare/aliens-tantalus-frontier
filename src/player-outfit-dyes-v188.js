// V188 — dyeing a separated piece of clothing: folds and light stay, the cloth takes a colour. Used by the painted crew
// (crew-painted-v188.js) and by the working clothes (player-work-outfits-v188.js). Presentation only.
import { resolveSpriteDrawableV134 } from './sprite-alpha-policy-v134.js';
import { WORK_OUTFIT_VARIANTS_V188 } from './player-work-outfits-v188.js';

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const isSkin = (r, g, b) => r > 84 && r > g * 1.18 && g > b * 1.05 && r - b > 34;
/** Pure on `data` (RGBA). Dyes cloth to `cloth` and bare skin to `skin`, keeping folds and light; either may be null.
 * `skin` 'keep' leaves the skin as painted. */
export function dyePixelsV188(data, cloth, skin) {
  const sums = [0, 0], counts = [0, 0], light = i => data[i] * .3 + data[i + 1] * .59 + data[i + 2] * .11, kind = i => (skin && isSkin(data[i], data[i + 1], data[i + 2]) ? 1 : 0);
  for (let i = 0; i < data.length; i += 4) { const l = data[i + 3] > 128 ? light(i) : 0; if (l > 26) { const k = kind(i); sums[k] += l; counts[k]++; } }
  const tones = [cloth && rgb(cloth), skin && skin !== 'keep' && rgb(skin)], mean = sums.map((sum, k) => (counts[k] ? sum / counts[k] : 90));
  for (let i = 0; i < data.length; i += 4) { if (!data[i + 3]) continue; const k = kind(i), tone = tones[k]; if (!tone) continue; const f = Math.min(2.6, light(i) / mean[k]); for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, data[i + c] * .12 + tone[c] * f * .76); }
  return data;
}
const dyed = new Map(); // small canvases of one piece each
export function dyedPieceV188(image, s, key, cloth, skin) {
  if (dyed.has(key)) return dyed.get(key);
  let canvas = null;
  try { canvas = document.createElement('canvas'); canvas.width = Math.ceil(s.width); canvas.height = Math.ceil(s.height); const c = canvas.getContext('2d', { willReadFrequently: true });
    c.drawImage(resolveSpriteDrawableV134(image), s.x, s.y, s.width, s.height, 0, 0, s.width, s.height); const px = c.getImageData(0, 0, canvas.width, canvas.height); dyePixelsV188(px.data, cloth, skin); c.putImageData(px, 0, 0); } catch { canvas = null; }
  if (dyed.size > 224) dyed.delete(dyed.keys().next().value);
  dyed.set(key, canvas); return canvas;
}
// Sleeves whose cloth is close to a skin tone: only the hand is recognised as skin beside them.
const WARM_SLEEVES = /^arms-(rain-|romulus|ripley-bomber|navarro|working-joe|fireteam-seegson|fury|uscm|marine)/;
/** The dye of the pieces worn, for the modular compositor; null when every piece keeps its own colours. `skin`: complexion
 * of the character whose head is drawn on this body, so that the hands are theirs and not the player's. */
export function workOutfitDyeV188(slots, skin = null) {
  if (!slots || !skin && !Object.values(slots).some(id => Object.hasOwn(WORK_OUTFIT_VARIANTS_V188, id || ''))) return null;
  return (l, image) => {
    const id = slots[l.slot], own = Object.hasOwn(WORK_OUTFIT_VARIANTS_V188, id || '') ? WORK_OUTFIT_VARIANTS_V188[id] : null, look = own?.base === l.itemId ? own : null;
    const arms = l.slot === 'arms', hand = arms && /-(grip|service)$/.test(l.part);
    const cloth = !look || hand ? null : l.slot === 'legs' && look.boots && /boot|foot/.test(`${l.id} ${l.part}`) ? look.boots : look.cloth;
    const bare = arms && (hand || !WARM_SLEEVES.test(l.itemId) && !/upper/.test(l.part) || !look && !WARM_SLEEVES.test(l.itemId)), tone = bare ? skin || (cloth ? 'keep' : null) : null;
    return cloth || tone ? dyedPieceV188(image, l.sourceRect, `${look ? id : l.itemId}|${l.imageKey}|${l.part}|${l.sourceRect.x},${l.sourceRect.y}|${cloth}|${tone}`, cloth, tone) : null;
  };
}
