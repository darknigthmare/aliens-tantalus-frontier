// Tantalus longitudinal cutaway. These are presentation layers only: the hub
// keeps ownership of its physical walls, actors and traversal coordinates.

const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const validLoop = loop => Array.isArray(loop) && loop.length >= 3
  && loop.every(point => Number.isFinite(point?.x) && Number.isFinite(point?.y));
const mix = (a, b, amount) => ({ x: a.x + (b.x - a.x) * amount, y: a.y + (b.y - a.y) * amount });
const mixLoop = (inner, outer, amount) => inner.map((point, index) => mix(point, outer[index], amount));

function loopPath(ctx, points) {
  ctx.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index++) ctx.lineTo(points[index].x, points[index].y);
  ctx.closePath();
}

function strokeLoop(ctx, points, color, width = 1) {
  ctx.beginPath(); loopPath(ctx, points);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

function ring(ctx, outer, inner, color) {
  ctx.beginPath(); loopPath(ctx, outer); loopPath(ctx, inner);
  ctx.fillStyle = color; ctx.fill('evenodd');
}

function line(ctx, from, to, color, width = 1) {
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

function drawRib(ctx, from, to) {
  line(ctx, from, to, '#0a171e', 9);
  line(ctx, from, to, '#536a6e', 4);
  line(ctx, mix(from, to, .2), mix(from, to, .8), '#8a9b97', 1);
}

// Fixed star catalogue: camera motion changes the view, never the seed. No
// frame-dependent twinkle, random allocations or texture dependency is needed.
const fraction = seed => {
  let value = (seed ^ 0x5f356495) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
};
const STARS = Object.freeze(Array.from({ length: 112 }, (_, index) => Object.freeze({
  x: fraction(index * 5 + 1), y: fraction(index * 5 + 2),
  brightness: fraction(index * 5 + 3), near: index % 4 === 0
})));

/** Draw in screen coordinates, before the world transform and hull clipping. */
export function drawTantalusSpaceV193(ctx, { cameraX = 0, width = 1280, height = 720, reducedMotion = false, time = 0 } = {}) {
  width = finite(width, 1280); height = finite(height, 720);
  if (!ctx || width <= 0 || height <= 0) return null;
  cameraX = finite(cameraX);
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#01040a'; ctx.fillRect(0, 0, width, height);
  const haze = ctx.createLinearGradient(0, 0, width, height);
  haze.addColorStop(0, '#02050c'); haze.addColorStop(.55, '#050c16'); haze.addColorStop(1, '#010409');
  ctx.fillStyle = haze; ctx.fillRect(0, 0, width, height);
  // At least the same density at the standard hub size and at wider captures.
  const period = Math.max(1280, width), span = period + 16;
  for (const star of STARS) {
    const drift = reducedMotion ? 0 : cameraX * (star.near ? .024 : .009);
    const x = ((star.x * span - drift) % span + span) % span - 8;
    const y = 12 + star.y * Math.max(0, height - 24);
    const size = star.brightness > .96 ? 2 : 1;
    ctx.globalAlpha = .24 + star.brightness * .54;
    ctx.fillStyle = star.near ? '#c1d7de' : '#7897b3';
    ctx.fillRect(Math.round(x), Math.round(y), size, size);
    if (size === 2) {
      ctx.globalAlpha *= .2;
      ctx.fillRect(Math.round(x) - 2, Math.round(y) + 1, 6, 1);
    }
  }
  ctx.restore();
  return { starCount: STARS.length, parallax: !reducedMotion };
}

function drawArmorSeams(ctx, armor, outer, cameraX, width) {
  if (armor.length !== outer.length) return 0;
  let seams = 0;
  for (let index = 0; index < outer.length; index++) {
    const next = (index + 1) % outer.length;
    const a = outer[index], b = outer[next], length = Math.hypot(b.x - a.x, b.y - a.y);
    const divisions = Math.max(1, Math.ceil(length / 154));
    for (let division = 1; division < divisions; division++) {
      const ratio = division / divisions;
      const end = mix(a, b, ratio), start = mix(armor[index], armor[next], ratio);
      if (end.x < cameraX - 40 || end.x > cameraX + width + 40) continue;
      line(ctx, start, end, '#31494d', 1);
      const bolt = mix(start, end, .66);
      ctx.fillStyle = '#e0e7dc'; ctx.fillRect(Math.round(bolt.x), Math.round(bolt.y), 2, 2);
      seams++;
    }
  }
  return seams;
}

/** Draw in world coordinates; the caller has already translated by -cameraX. */
export function drawTantalusHullV193(ctx, layout, { cameraX = 0, width = 1280, height = 720, materialPainter = null } = {}) {
  const inner = layout?.inner || layout?.innerPolygon, outer = layout?.outer || layout?.outerPolygon;
  if (!ctx || !validLoop(inner) || !validLoop(outer) || inner.length !== outer.length) return null;
  cameraX = finite(cameraX); width = finite(width, 1280); height = finite(height, 720);
  if (width <= 0 || height <= 0) return null;
  const structure = validLoop(layout.structure) ? layout.structure : mixLoop(inner, outer, .35);
  const armor = validLoop(layout.armor) ? layout.armor : mixLoop(inner, outer, .78);
  ctx.save();
  ctx.globalAlpha = 1; ctx.lineJoin = 'bevel'; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.rect(cameraX - 3, 0, width + 6, height); ctx.clip();
  // The narrow pale outer skin echoes the reference's white silhouette. The
  // darker nested bands make its thickness readable at the player's scale.
  ring(ctx, outer, armor, '#a9bab8');
  ring(ctx, armor, structure, '#31474d');
  ring(ctx, structure, inner, '#15272e');
  const materials = materialPainter?.(ctx,{...layout,inner,structure,armor,outer},{cameraX,width,height}) || null;
  const seams = drawArmorSeams(ctx, armor, outer, cameraX, width);
  ctx.save();
  ctx.beginPath(); loopPath(ctx, armor); loopPath(ctx, inner); ctx.clip('evenodd');
  // Longitudinal service runs sit behind the ribs and stay inside the cut
  // surface. They never masquerade as passages or cross the playable room.
  strokeLoop(ctx, mixLoop(inner, outer, .18), '#557b78', 2);
  strokeLoop(ctx, mixLoop(inner, outer, .27), '#917b4f', 1.5);
  let ribs = 0;
  for (const rib of layout.ribs || []) {
    const from = rib.from, to = rib.to;
    if (![from?.x, from?.y, to?.x, to?.y].every(Number.isFinite)
      || Math.max(from.x, to.x) < cameraX - 12 || Math.min(from.x, to.x) > cameraX + width + 12) continue;
    drawRib(ctx, from, to);
    ribs++;
  }
  // End bulkheads expose a wider slice than the ceiling. Short cross-members
  // keep this thickness legible as construction rather than a flat border.
  for (let index = 0; index < inner.length; index++) {
    const next = (index + 1) % inner.length, a = inner[index], b = inner[next];
    if (Math.abs(b.y - a.y) <= Math.abs(b.x - a.x) || Math.abs(b.y - a.y) < 120) continue;
    const divisions = Math.ceil(Math.abs(b.y - a.y) / 112);
    for (let division = 1; division < divisions; division++) {
      const ratio = division / divisions;
      const inside = mix(a, b, ratio), outside = mix(outer[index], outer[next], ratio);
      if (Math.max(inside.x, outside.x) < cameraX - 12 || Math.min(inside.x, outside.x) > cameraX + width + 12) continue;
      drawRib(ctx, mix(inside, outside, .06), mix(inside, outside, .74));
      ribs++;
    }
  }
  ctx.restore();
  strokeLoop(ctx, armor, '#d0d9ce', 1);
  strokeLoop(ctx, structure, '#627b7d', 1);
  strokeLoop(ctx, inner, '#819c9c', 2);
  strokeLoop(ctx, outer, '#e0e8df', 2);
  ctx.restore();
  return { deckId: layout.deckId, ribs, armorSeams: seams, layers: 3, ...(materials?{materialsV196:materials}:{}) };
}
