import { getXenoTrialsImpactV255 } from './xeno-trials-impact-v255.js';
import { drawXenoTrialsImpactSpriteV257 } from './xeno-trials-impact-atlas-v257.js';

// Local canvas units around the resolved contact, never a screen overlay.
// Only simulation ticks drive animation, including hit pauses and replay seeks.
const light = { ticks: 18, size: .8, sparks: 7, edge: '#ff913d', core: '#fff8cf' };
const heavy = { ticks: 28, size: 1.12, sparks: 13, edge: '#ff6a2b', core: '#ffeda9' };
const special = { ticks: 25, size: 1, sparks: 10, edge: '#ffd048', core: '#ffffd9' };
const block = { ticks: 20, size: .92, sparks: 5, edge: '#559ddc', core: '#d2f5ff' };
const parry = { ticks: 28, size: 1.1, sparks: 10, edge: '#25e7cb', core: '#eafffc' };
const fracture = { ticks: 34, size: 1.15, sparks: 9, edge: '#ff4f37', core: '#ffdb9d' };
const riposte = { ticks: 32, size: 1.17, sparks: 12, edge: '#fdb846', core: '#fff9dd' };
const projectile = { ticks: 18, size: .82, sparks: 6, edge: '#6ac8ff', core: '#e1ffff' };
const acid = { ticks: 21, size: .86, sparks: 8, edge: '#a1de4b', core: '#f1ffae' };
const maxTicks = Math.max(light.ticks, heavy.ticks, special.ticks, block.ticks, parry.ticks,
  fracture.ticks, riposte.ticks, projectile.ticks, acid.ticks);

function profile(type, contact) {
  if (type === 'parry-v208') return parry;
  if (type === 'guard-break') return fracture;
  if (type === 'block') return block;
  switch (contact.kind) {
    case 'super-riposte': return riposte;
    case 'heavy': case 'super': return heavy;
    case 'light': case 'low': return light;
    case 'projectile': return contact.style === 'acid' ? acid : projectile;
    default: return special;
  }
}

function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.fill();
}

// A double taper gives the trace a bright shoulder and a fine, trailing tip.
function trace(ctx, x, y, dx, dy, width, color) {
  const scale = width / (Math.hypot(dx, dy) || 1);
  const u = x + dx * .37, v = y + dy * .37;
  polygon(ctx, [x, y, u - dy * scale, v + dx * scale, x + dx, y + dy, u + dy * scale, v - dx * scale], color);
}

function deflect(ctx, style, spread) {
  // The short, closed facets of a block face back into the attack. A parry
  // instead opens two sweeping opposing arcs and returns a cross of light.
  if (style === block) {
    const x = 10 * spread;
    polygon(ctx, [x + 2, -32, x - 10, -17, x - 10, 17, x + 2, 32, x + 14, 18, x + 14, -18], '#429aff49');
    for (const offset of [x, x + 7]) {
      polygon(ctx, [offset + 3, -34, offset - 11, -17, offset - 11, 17, offset + 3, 34,
        offset - 7, 15, offset - 7, -15], offset === x ? style.core : style.edge);
    }
  } else {
    for (const side of [-1, 1]) {
      const r = (14 + 19 * spread) * side;
      polygon(ctx, [r * .23, -35 * side, r, -15 * side, r, 7 * side, r * .57, 23 * side,
        r * .84, 6 * side, r * .84, -12 * side], style.edge);
      trace(ctx, r, -16 * side, 0, 26 * side, 1.8, style.core);
    }
    trace(ctx, -31, -24, 62, 48, 2.4, style.edge);
    trace(ctx, -34, 26, 68, -52, 2.6, style.core);
  }
}

function shatter(ctx, style, spread) {
  // Split the block's vertical facets into two jagged plates and send
  // asymmetrical fragments along the fracture, away from the guard.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, side);
    ctx.translate(11 * spread, -9 * spread);
    polygon(ctx, [1, -30, 16, -18, 14, 11, 2, 20, 6, 6, 2, -5, 8, -10], '#e649307c');
    polygon(ctx, [1, -30, 16, -18, 14, 11, 2, 20, 11, 9, 12, -16], style.edge);
    polygon(ctx, [2, -26, 10, -10, 4, -5, 7, 6, 2, 18, 5, 6, 1, -5, 7, -11], style.core);
    const r = 19 + spread * (side > 0 ? 33 : 19);
    polygon(ctx, [r, -13, r + 12, -21, r + 4, side * 4], style.edge);
    trace(ctx, r, -13, 12, -8, 1.2, style.core);
    polygon(ctx, [r + 3, 8, r + 1, 17, r - 5, 13], style.core);
    ctx.restore();
  }
  trace(ctx, -22, 25, 42, -49, 3.5, style.edge);
  trace(ctx, -12, 15, 26, -32, 1.8, style.core);
}

function strike(ctx, style, spread) {
  const r = 20 + 22 * spread;
  if (style === heavy || style === riposte) {
    // A compressed wave front, with a dark inner edge against pale stages.
    polygon(ctx, [1, -r, r * .69, -10, r * .78, 1, r * .53, 19, -2, r,
      r * .45, 14, r * .52, -2], '#421c23b8');
    polygon(ctx, [0, -r - 5, r * .73, -12, r * .79, 1, r * .48, 19, -3, r + 2,
      r * .4, 15, r * .59, -5], style.edge);
    trace(ctx, r * .61, -15, 4, 25, 2.6, style.core);
  }
  if (style === riposte) {
    trace(ctx, -42, -32, 75, 59, 4.2, parry.edge);
    trace(ctx, -46, 38, 84, -72, 4.5, style.edge);
    trace(ctx, -35, 28, 70, -56, 1.9, style.core);
  } else {
    trace(ctx, -r - 3, 7, r * 2, -14, 4.6, style.edge);
    trace(ctx, -r, 7, r * 1.8, -13, 2, style.core);
    trace(ctx, -11, -23, 20, 46, 2, style.core);
  }
}

function sparks(ctx, style, seed, spread, age) {
  // A stable per-receipt sequence keeps individual embers on continuous paths.
  const bounce = style === block || style === parry;
  for (let i = 0; i < style.sparks; i++) {
    const n = Math.imul(seed + i, 0x9e3779b1) >>> 0;
    const angle = i * 2.4 + (n & 255) * .004;
    const vx = Math.cos(angle) + (bounce ? -.4 : .21), vy = Math.sin(angle) - .18;
    const distance = (24 + (n >>> 24) * .16) * spread;
    const x = vx * distance, y = vy * distance + 17 * age * age;
    const length = (style === acid ? 5 : 16) * (1 - age) + 2;
    trace(ctx, x, y, vx * length, vy * length, style === acid ? 2.5 : 1.25, i % 3 ? style.edge : style.core);
  }
}

function drawContact(ctx, event, contact, style, age, floor, zoom, reduced) {
  const spread = reduced ? .15 : 1 - (1 - age) ** 3;
  const scale = Math.max(30 / zoom, Math.min(52 / zoom, contact.height * .34)) / 42
    * style.size * (reduced ? .63 : 1);
  ctx.save();
  ctx.translate(contact.x, floor - contact.y);
  ctx.scale(scale * contact.direction, scale);
  if (contact.y < scale * 100 && ctx.rect && ctx.clip) {
    ctx.beginPath(); ctx.rect(-120, -120, 240, 120 + contact.y / scale); ctx.clip();
  }
  const tilt = contact.kind === 'anti-air' ? -.85 : contact.kind === 'air-hit' ? .72 : 0;
  if (tilt && ctx.rotate) ctx.rotate(tilt);
  const opacity = (ctx.globalAlpha ?? 1) * (1 - age * age) * (reduced ? .66 : .96);
  ctx.globalAlpha = opacity;
  if (!reduced) {
    // One small, translucent corona. No canvas-wide flash, shadows or filters.
    const glow = ctx.createRadialGradient?.(0, 0, 1, 0, 0, 36);
    if (glow?.addColorStop) {
      glow.addColorStop(0, style.core + 'd8'); glow.addColorStop(.32, style.edge + '77');
      glow.addColorStop(1, style.edge + '00');
      ctx.fillStyle = glow; ctx.fillRect(-36, -36, 72, 72);
    }
    // The atlas contains its own splinters, arcs and returning sparks.
    // Keep the restrained stationary vector cue for reduced motion.
    if (drawXenoTrialsImpactSpriteV257(ctx, event.type, contact, age)) {
      ctx.restore();
      return;
    }
    sparks(ctx, style, event.id, spread, age);
    ctx.globalAlpha = opacity * (1 - age);
  }
  if (style === block || style === parry) deflect(ctx, style, spread);
  else if (style === fracture) shatter(ctx, style, spread);
  else strike(ctx, style, spread);
  polygon(ctx, [-9, 1, -3, -3, 0, -11, 3, -3, 10, -1, 3, 3, 0, 11, -3, 3], style.core);
  ctx.restore();
}

// Render in the existing camera transform, under foreground hazards and HUD.
// Scan the bounded native history backwards, then paint newest on top.
export function drawXenoTrialsImpactFxV255(ctx, match, { floor = 450, zoom = 1, reducedMotion = false } = {}) {
  if (!ctx || match?.phase !== 'active' || !match.events?.length || match.stageLinksV239?.transit) return 0;
  // Crowds can resolve many simultaneous hits. Keep the most recent only
  // so a broad strike cannot hide the next threat or the horde objectives.
  const limit = match.hordeV180 ? 1 : 3;
  let recent;
  for (let i = match.events.length - 1; i >= 0; i--) {
    const event = match.events[i], ticks = match.tick - event.tick;
    if (ticks >= maxTicks) break;
    const contact = getXenoTrialsImpactV255(event);
    if (!contact || ticks < 0 || contact.round !== match.round || contact.passes !== (match.stageLinksV239?.passes ?? 0)) continue;
    const style = profile(event.type, contact);
    if (ticks >= style.ticks) continue;
    (recent ??= []).push({ event, contact, style, age: ticks / style.ticks });
    if (recent.length === limit) break;
  }
  if (!recent) return 0;
  for (let i = recent.length - 1; i >= 0; i--) {
    const { event, contact, style, age } = recent[i];
    drawContact(ctx, event, contact, style, age, floor, zoom, reducedMotion);
  }
  return recent.length;
}
