/** Readable depth cues for the existing paired Tantalus doors. The passage
 * model, not an enter/exit animation or a screen coordinate, owns direction. */
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const clamp = value => Math.max(0, Math.min(1, finite(value)));
const validBounds = box => box && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(box[key])) && box.w > 0 && box.h > 0;

function cueFor(passage, language) {
  if (!passage || !['rear', 'front'].includes(passage.depthDirection)) return null;
  const rear = passage.depthDirection === 'rear', english = language === 'en';
  return {
    direction: passage.depthDirection,
    label: rear ? (english ? 'INBOARD' : 'VERS LE FOND') : (english ? 'RETURN TO CORRIDOR' : 'RETOUR COURSIVE'),
    sourceDepth: finite(passage.sourceDepth, rear ? 0 : -1),
    targetDepth: finite(passage.targetDepth, rear ? -1 : 0)
  };
}

function chevrons(ctx, x, y, rear, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 1.2;
  for (let index = 0; index < 2; index++) {
    const cy = y + index * 3;
    ctx.beginPath(); ctx.moveTo(x - 3, cy + (rear ? 2 : -2));
    ctx.lineTo(x, cy); ctx.lineTo(x + 3, cy + (rear ? 2 : -2)); ctx.stroke();
  }
}

/** World coordinates, painted on the metal header of the visible door face.
 * It adds no socket, hitbox, destination or reserved interaction area. */
export function drawTantalusDepthDoorV193(ctx, faceOrBounds, passage, { active = false, language = 'fr' } = {}) {
  const bounds = faceOrBounds?.target || faceOrBounds, cue = cueFor(passage, language);
  if (!ctx || !cue || !validBounds(bounds) || bounds.w < 44 || bounds.h < 56) return null;
  const width = Math.min(116, bounds.w - 8), height = 12;
  const badge = { x: bounds.x + (bounds.w - width) / 2, y: bounds.y + 8, w: width, h: height };
  const color = active ? '#d0e4ce' : '#9db7ac';
  ctx.save(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#0a1718'; ctx.fillRect(badge.x, badge.y, badge.w, badge.h);
  ctx.strokeStyle = active ? '#698e7b' : '#3a5550'; ctx.lineWidth = 1;
  ctx.strokeRect(badge.x + .5, badge.y + .5, badge.w - 1, badge.h - 1);
  chevrons(ctx, badge.x + 8, badge.y + (cue.direction === 'rear' ? 3 : 6), cue.direction === 'rear', color);
  ctx.fillStyle = color; ctx.font = '700 8px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(cue.label, badge.x + 15 + (badge.w - 19) / 2, badge.y + 8.5, badge.w - 19);
  ctx.restore();
  return { ...cue, bounds: badge, endpointId: passage.endpointId || null };
}

function sectionPlane(ctx, x, y, color, selected) {
  ctx.strokeStyle = color; ctx.lineWidth = selected ? 1.5 : 1;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 21, y);
  ctx.lineTo(x + 21, y + 11); ctx.lineTo(x, y + 11); ctx.closePath(); ctx.stroke();
}

/** Screen coordinates. A small transverse section accompanies the native
 * door leaves; it does not cover the scene with a transition or move actors. */
export function drawTantalusDepthTransitionV193(ctx, passage, {
  progress = 0, width = 1280, height = 720, reducedMotion = false, language = 'fr'
} = {}) {
  const cue = cueFor(passage, language);
  width = finite(width, 1280); height = finite(height, 720);
  if (!ctx || !cue || width < 220 || height < 120) return null;
  const amount = clamp(progress), badgeWidth = Math.min(220, width - 32);
  const badge = { x: (width - badgeWidth) / 2, y: Math.min(592, height - 90), w: badgeWidth, h: 30 };
  const rear = cue.direction === 'rear', baseX = badge.x + 13, baseY = badge.y + 6;
  // Front is context only, in a dim outline. The two illuminated planes are
  // the actual connected source and destination, never a new accessible room.
  const sourceSelected = amount < .5;
  const mainSelected = rear ? sourceSelected : !sourceSelected;
  ctx.save(); ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(2,9,11,.9)'; ctx.fillRect(badge.x, badge.y, badge.w, badge.h);
  ctx.strokeStyle = '#3a5555'; ctx.lineWidth = 1;
  ctx.strokeRect(badge.x + .5, badge.y + .5, badge.w - 1, badge.h - 1);
  sectionPlane(ctx, baseX + 12, baseY, mainSelected ? '#668579' : '#c6ddca', !mainSelected);
  sectionPlane(ctx, baseX + 6, baseY + 5, mainSelected ? '#c6ddca' : '#668579', mainSelected);
  sectionPlane(ctx, baseX, baseY + 10, '#293e40', false);
  // Reduced motion keeps the marker still; the selected plane and native
  // passage state continue to communicate the handover without a depth sweep.
  const travel = reducedMotion ? .5 : (rear ? amount : 1 - amount);
  ctx.fillStyle = '#d7e8ce';
  ctx.fillRect(baseX + 14 + travel * 6, baseY + 9 - travel * 5, 3, 3);
  chevrons(ctx, badge.x + 58, badge.y + (rear ? 11 : 14), rear, '#a4c6b0');
  ctx.fillStyle = '#c1d9c5'; ctx.font = '700 10px ui-monospace, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(cue.label, badge.x + 72, badge.y + 19, badge.w - 82);
  ctx.restore();
  return { ...cue, progress: amount, bounds: badge, animated: !reducedMotion };
}
