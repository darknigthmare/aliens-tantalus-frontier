// V188 (bible §38.10) — what the operator carries or holds in a few missions: the head of a synthetic at the belt, a
// stretcher between two bearers, the instruments of an emergency operation. Named Canvas primitives, presentation only.
// No reference shows how this head is carried: the net and the canvas sack, their size and their swing are [PROPOSÉ].
import { drawLitterV188 } from './escort-behaviour-v188.js';

const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
export const HEAD_BAG_V188 = Object.freeze({ cord: 5, side: 12, height: .5, stiffness: 95, damping: 6, limit: .75 });
/** Pure: the head carried now, from the steps done: 'net' (memory unit in a net) or 'sack' (closed canvas), or null. */
export function carriedHeadV188(mission) {
  const done = mission?.progress?.done; if (!Array.isArray(done)) return null;
  if (mission.id === 'synth-1-3-tete') return done.includes('head') ? 'net' : null;
  return String(mission.id || '').startsWith('mire-fidele-') && done.includes('bag') ? 'sack' : null;
}
/** The bag swings from the belt: a damped pendulum pushed by the change of speed of the body. */
export function swingHeadBagV188(state, vx, dt) {
  const B = HEAD_BAG_V188, next = state || { angle: 0, speed: 0, vx };
  const push = dt > 0 ? (vx - next.vx) / dt : 0; next.vx = vx;
  for (let n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; n > 0; n--) { next.speed += (-B.stiffness * next.angle - B.damping * next.speed - Math.max(-900, Math.min(900, push)) * .03) * h; next.angle = Math.max(-B.limit, Math.min(B.limit, next.angle + next.speed * h)); }
  return next;
}
export function drawHeadBagV188(ctx, actor, kind, state) {
  const f = actor.facing < 0 ? -1 : 1, x = actor.x + actor.w / 2 - f * HEAD_BAG_V188.side, y = actor.y + actor.h * HEAD_BAG_V188.height, stroke = (color, width, points) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); points.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke(); };
  ctx.save();
  try {
    ctx.translate(x, y); ctx.rotate(finite(state?.angle)); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    stroke('#1f2420', 1.6, [[-1, 0], [0, HEAD_BAG_V188.cord]]); ctx.translate(0, HEAD_BAG_V188.cord); ctx.scale(f, 1);
    if (kind === 'sack') {
      ctx.fillStyle = '#5b5240'; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(-10, 5, -8, 14); ctx.quadraticCurveTo(-1, 20, 7, 14); ctx.quadraticCurveTo(9, 5, 2, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(18,15,10,.35)'; ctx.beginPath(); ctx.moveTo(-8, 14); ctx.quadraticCurveTo(-1, 20, 7, 14); ctx.quadraticCurveTo(2, 14, -8, 9); ctx.closePath(); ctx.fill();
      stroke('#3a3427', 1, [[-2, 1], [-5, 7], [-4, 12]]); stroke('#3a3427', 1, [[2, 1], [4, 6]]); stroke('#8a7d5f', 1.5, [[-2.5, 1], [2.5, 1]]);
      return;
    }
    // The head hangs by its bundle of leads: skull in profile, closed eye, white fluid at the cut neck, a net around it.
    ctx.fillStyle = '#a9aaa0'; ctx.beginPath(); ctx.moveTo(-6, 7); ctx.quadraticCurveTo(-6.5, 1, 0, .5); ctx.quadraticCurveTo(5.5, .6, 5.6, 5.4); ctx.lineTo(7.4, 8.6); ctx.lineTo(5.8, 9.4); ctx.lineTo(6.2, 11); ctx.lineTo(5.2, 13.4); ctx.lineTo(1.4, 13.2); ctx.lineTo(.8, 16); ctx.lineTo(-4.4, 16); ctx.lineTo(-4, 11); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2d2b28'; ctx.beginPath(); ctx.moveTo(-6.2, 8.5); ctx.quadraticCurveTo(-7, 0, 0, 0); ctx.quadraticCurveTo(5, 0, 5.4, 3.4); ctx.quadraticCurveTo(0, 2.6, -1.6, 6.4); ctx.lineTo(-3, 6.6); ctx.lineTo(-3.6, 10.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(52,50,46,.5)'; ctx.beginPath(); ctx.moveTo(-3.6, 9.5); ctx.lineTo(1.4, 13.2); ctx.lineTo(.8, 16); ctx.lineTo(-4.4, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#84857c'; ctx.fillRect(-2.6, 7, 1.8, 2.8); stroke('#3b3a36', 1, [[2.6, 6.7], [5.2, 7]]); stroke('#5e5148', .9, [[3.8, 11.2], [6, 11]]);
    ctx.fillStyle = '#eef1ea'; ctx.fillRect(-4.6, 15, 5.4, 1.8); ctx.fillRect(-2.6, 16.6, 1.2, 2.6); stroke('#39657a', 1, [[-.4, 16.4], [.6, 19.4]]);
    for (const points of [[[0, -1], [-7.2, 7], [-5, 17.5]], [[0, -1], [7.8, 8], [2.4, 17.5]], [[-6, 4], [2, 10], [6.4, 13]], [[5, 3], [-2, 9.5], [-6, 13.4]]]) stroke('rgba(38,44,40,.75)', .7, points);
  } finally { ctx.restore(); }
}

/** Heights and places of a stretcher carried by the operator and a mate walking behind. */
export const SQUAD_LITTER_V188 = Object.freeze({ near: 44, far: 105, release: 150, hand: .6, seconds: .8, recline: .6, hips: Object.freeze({ x: 9, y: -8 }) });
/** Straps and stretcher from the mate's shoulder harness to the operator's hands; returns the middle of the canvas. */
export function drawSquadLitterV188(ctx, carrier, helper) {
  const at = actor => ({ x: actor.x + actor.w / 2, y: actor.y + actor.h * SQUAD_LITTER_V188.hand }), front = at(carrier), rear = at(helper), side = front.x < rear.x ? -1 : 1;
  front.x -= side * 5; rear.x += side * 17; ctx.strokeStyle = '#5d5a42'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(rear.x - side * 17, helper.y + helper.h * .24); ctx.lineTo(rear.x, rear.y); ctx.stroke();
  return { ...drawLitterV188(ctx, rear, front), side, angle: Math.atan2((front.y - rear.y) * side, Math.abs(front.x - rear.x)) };
}

/** Instruments in the hands, drawn by the action rig (player-action-rig-v127.js) in the space of the grip: +x ahead, pixels of the body. */
export function paintInstrumentV188(ctx, kind, elapsed = 0) {
  const line = (color, width, ...points) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  if (kind === 'retractor') { line('#59646a', 2.2, [-3, -3], [9, 6]); line('#c8d2d6', 1.1, [-3, -3.4], [9, 5.6]); line('#c8d2d6', 1.8, [9, 6], [8, 12]); return; }
  const open = .9 + .9 * Math.sin(elapsed * 2.6); // forceps: the jaws work slowly
  line('#59646a', 2, [-2, -2], [11, 9]); line('#d5dee1', 1, [-2, -2.5], [11, 8.4]); line('#d5dee1', 1.1, [11, 9], [15 + open * .5, 12 - open]); line('#d5dee1', 1.1, [11, 9], [14 - open * .5, 13 + open]);
}
