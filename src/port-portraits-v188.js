// V188 spec 020 T2008 — a face in the port's conversations: the resident's own figure on the quay, framed head and shoulders
// against the light of the hour. No new picture; Adèle, Tomas and Lucia use the portraits they already have.
import { getColonyPortraitV188, drawColonyPortraitV188 } from './colony-portraits-v188.js';
import { PORT_RESIDENTS_V188 } from './port-life-v188.js';
const images = new Map();
function colonyImage(profile, ready) {
  let image = images.get(profile.id); if (!image) { image = new Image(); image.src = profile.source; images.set(profile.id, image); }
  if (!image.complete) image.addEventListener('load', ready, { once: true }); return image;
}
/** Picture source for `openContentSceneDialogV188`; `drawFigure(ctx, actor, x, feetY)` is the hub's own figure drawing. */
export function portPortraitLoaderV188(residentId, light, drawFigure, imageOf = colonyImage) {
  const resident = PORT_RESIDENTS_V188.find(entry => entry.id === residentId); if (!resident) return null;
  let repaint = null; const profile = getColonyPortraitV188(resident.name);
  return { has: () => true, preload() {}, subscribe(slot, draw) { repaint = draw; return () => { repaint = null; }; },
    draw(ctx, slot, w, h) {
      const sky = { day: ['#59666a', '#2b3233'], dusk: ['#7a5a45', '#2a2322'], night: ['#1b2735', '#0a0f14'] }[light] || ['#59666a', '#2b3233'], g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Container stacks of the quay, far and soft: two rows, ribs, no edge.
      for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { const cw = w / 4.6, x = (i - .5 * row) * cw, y = h * (.58 + row * .21); ctx.fillStyle = ['rgba(92,62,46,.38)', 'rgba(58,76,72,.38)', 'rgba(70,72,60,.38)'][(i + row) % 3]; ctx.fillRect(x, y, cw - 4, h * .2); ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 9; k++) ctx.fillRect(x + k * cw / 9, y, 4, h * .2); }
      const lamp = ctx.createRadialGradient(w * .8, h * .2, 0, w * .8, h * .2, h * .9); lamp.addColorStop(0, light === 'day' ? 'rgba(255,244,220,.22)' : 'rgba(255,196,120,.42)'); lamp.addColorStop(1, 'rgba(255,196,120,0)'); ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h);
      if (profile) { const image = imageOf(profile, () => repaint?.()); drawColonyPortraitV188(ctx, image, profile, { x: w / 2 - h / 2, y: 0, width: h, height: h }); }
      else { ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); const zoom = h * .92 / (resident.h * .38); ctx.imageSmoothingQuality = 'high'; ctx.translate(w / 2, h * .08); ctx.scale(zoom, zoom); drawFigure(ctx, { id: resident.id, art: resident.art, h: resident.h, facing: 1, phase: 0, moving: false }, 0, resident.h); }
      ctx.restore();
    } };
}
