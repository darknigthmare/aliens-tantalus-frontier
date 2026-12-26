// V188 — Jeri's own body (bible §15.7, §56.34). In « Aliens: Stronghold » (Dark Horse, 1994) Jeri is a synthetic built in the
// shape of a drone, who talks, smokes cigars and handles weapons. The chapter used to show the chosen marine instead.
// The game's own drone picture is worn in steel tones, with lit joints; the weapon stays where the engine holds it, so shots
// still leave the muzzle, and the body steps to it so that its hands are on it. On a wall or under a walkway Jeri crawls.
// Collision box, speeds, damage and saves do not change. Stature, tones, joints and the crawl are [PROPOSÉ].
import { createDrawMeasureContextV188 } from './creature-scale-v188.js';
import { drawHeldWeaponV125 } from './held-weapon-renderer-v125.js';

const F = Object.freeze, CELL = 256, GROUND = 240, SRC = '/assets/openai/sprites/normalized/enemy-profiles-v66/enemy-004-drone-big-chap.webp';
/** height: crown to sole in world pixels (the marine is 92); figure: the same in the picture. hands: palm of the leading hand,
 *  by frame (arms carried, arms reaching, kneeling). Two-handed weapons rest between it and the other hand, 8 px behind. */
export const JERI_BODY_V188 = F({ height: 116, figure: 126, hands: F({ carried: F([171, 170]), 18: F([186, 160]), 26: F([174, 202]) }), mouths: F({ carried: F([174, 142]), 18: F([172, 149]) }), reaching: 18 });
const K = JERI_BODY_V188.height / JERI_BODY_V188.figure;
export const isJeriV188 = engine => engine?.hiveV131?.operationId === 'jeri-false-son' && Boolean(engine.isHiveMissionV131?.()) && !engine.hiveV131.possession;
/** Which of the 32 frames, and how the body is turned. Pure. `surface`: the wall or the underside Jeri holds, or null. */
export function jeriPoseV188(actor, surface = null, time = 0, reduced = false) {
  const facing = actor.facing < 0 ? -1 : 1, vx = Number(actor.vx) || 0, moving = Math.abs(vx) > 12;
  if (surface?.mode === 'attached') {
    const crawl = [27, 26, 27, 28][Math.floor((surface.distance || 0) / 16) % 4], wall = surface.face !== 'underside';
    const down = wall && Number(actor.vy) > 4 ? -1 : 1; // head first, up or down the wall
    return { frame: crawl, turn: !wall ? Math.PI : surface.face === 'left' ? -Math.PI / 2 : Math.PI / 2, facing: !wall ? facing : (surface.face === 'left' ? 1 : -1) * down, surface: surface.face };
  }
  if (!actor.alive || actor.downed) { const t = Math.max(0, 1.2 - (Number(actor.deathClock) || 0)); return { frame: actor.downed ? 28 : 24 + Math.min(7, Math.floor(t * 8)), turn: 0, facing }; }
  if (actor.crouching) return { frame: 26, turn: 0, facing };
  if (actor.grounded === false) return { frame: Number(actor.vy) < 0 ? 12 : 10, turn: 0, facing };
  if (moving) { const step = Math.floor(time * Math.min(14, 4 + Math.abs(vx) / 26)) % 8; return { frame: 8 + (vx * facing < 0 ? 7 - step : step), turn: 0, facing }; }
  return { frame: reduced ? 0 : Math.floor(time * 5) % 8, turn: 0, facing };
}
let picture = null; const frames = new Map();
function canvas(w, h) { const c = globalThis.document?.createElement?.('canvas'); if (!c) return null; c.width = w; c.height = h; return c; }
function frameOf(index) { // the drone's frame in brushed steel, kept inside its outline
  if (frames.has(index)) return frames.get(index);
  if (!picture) { if (typeof globalThis.Image !== 'function') return null; picture = new globalThis.Image(); picture.decoding = 'async'; picture.src = SRC; }
  if (!picture.complete || !picture.naturalWidth) return null;
  const out = canvas(CELL, CELL), c = out?.getContext?.('2d'); if (!c) return null;
  const stamp = () => c.drawImage(picture, index % 4 * CELL, Math.floor(index / 4) * CELL, CELL, CELL, 0, 0, CELL, CELL); stamp();
  const over = (mode, fill, alpha) => { c.globalCompositeOperation = mode; c.globalAlpha = alpha; c.fillStyle = fill; c.fillRect(0, 0, CELL, CELL); };
  over('color', '#70757a', .7); over('color-dodge', '#3c4043', .5); over('screen', '#24282b', .35);
  c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; stamp(); c.globalCompositeOperation = 'source-over';
  frames.set(index, out); return out;
}
function cigar(ctx, [x, y], time, reduced) {
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#6b4427'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 11, y + 3); ctx.stroke();
  ctx.fillStyle = `rgba(255,${reduced ? 130 : Math.round(120 + 40 * Math.sin(time * 2.1))},50,.95)`; ctx.beginPath(); ctx.arc(x + 12.5, y + 3.4, 1.9, 0, Math.PI * 2); ctx.fill();
  if (!reduced) for (let i = 0; i < 3; i++) { const u = (time * .35 + i / 3) % 1; ctx.fillStyle = `rgba(190,200,205,${(.2 * (1 - u)).toFixed(3)})`; ctx.beginPath(); ctx.arc(x + 13 + Math.sin(u * 5 + i) * 3, y - u * 24, 1.5 + u * 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
/** Draws Jeri in place of the marine. `marine(ctx)`: the usual drawing, run on a measuring context for the state it keeps. */
export function drawJeriV188(ctx, engine, actor, marine) {
  if (!ctx?.getTransform || actor.inVehicle) return false;
  const time = Number(engine.animationTime) || 0, reduced = Boolean(engine.reducedMotion || engine.accessibilityRuntime?.reducedMotion);
  const surface = engine.isJeriSurfaceAttachedV135?.() ? engine.jeriSurfaceV135 : null, pose = jeriPoseV188(actor, surface, time, reduced);
  marine(createDrawMeasureContextV188()); // the weapon's place, its muzzle and the hit box are still worked out there
  const hold = !surface && actor.alive && !actor.downed && actor.heldWeaponVisualV125 ? engine.resolvePlayerWeaponPoseV125?.(actor, actor.combatAimV83, { requireReady: true }) : null;
  // The arms as they are carried reach a weapon held at the waist; standing with one raised higher, they stretch out.
  if (hold && !actor.crouching && actor.grounded !== false && pose.frame < 8 && actor.y + actor.h - hold.grip.y > 70) pose.frame = JERI_BODY_V188.reaching;
  const shot = frameOf(pose.frame); if (!shot) return false;
  const { hands, mouths } = JERI_BODY_V188, hand = hands[pose.frame] || hands.carried;
  const cx = actor.x + actor.w / 2, feet = actor.y + actor.h, facing = pose.facing;
  let x = cx, y = feet; if (pose.surface === 'underside') y = actor.y; else if (pose.surface) { x = pose.surface === 'left' ? actor.x + actor.w : actor.x; y = actor.y + actor.h / 2; }
  if (hold) { const reach = (hold.support ? (hold.support.x + hold.grip.x) / 2 : hold.grip.x) - facing * (hand[0] - (hold.support ? 8 : 0) - CELL / 2) * K; x = Math.max(cx - 34, Math.min(cx + 10, reach)); }
  const body = clip => { ctx.save(); ctx.translate(x, y); if (pose.turn) ctx.rotate(pose.turn); ctx.scale(facing * K, K); ctx.translate(-CELL / 2, -GROUND);
    if (clip) { ctx.beginPath(); ctx.rect(...clip); ctx.clip(); } ctx.imageSmoothingQuality = 'high'; ctx.drawImage(shot, 0, 0);
    if (!clip && !pose.surface && actor.alive && !actor.downed && !actor.crouching) cigar(ctx, mouths[pose.frame] || mouths.carried, time, reduced); ctx.restore(); };
  if (!pose.surface && actor.grounded !== false) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.36)'; ctx.beginPath(); ctx.ellipse(x, feet - 1, 30, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  body(null);
  if (hold) { drawHeldWeaponV125(ctx, hold.weaponImage, hold); body([hand[0] - 14, hand[1] - 9, 22, 18]); } // the fingers close over it
  return true;
}
