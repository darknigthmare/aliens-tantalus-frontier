// V188 (bible §38.11) — effects that belong to a place: a ship that dies without a sound behind a window, metal being poured,
// the Choir running through its trunks, water around a diver, and an archive assembled by MIRE. Drawing only: nothing here
// changes an actor, a rule or a save, and every position is a pure function of time, so a pause freezes it.
import { classifyMissionV188 } from './mission-classes-v188.js';

const TAU = Math.PI * 2, W = 1280, H = 720, clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const glow = (c, color, x, y, r) => { const g = c.createRadialGradient(x, y, 0, x, y, r); if (!g?.addColorStop) return; g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const MIRE_ASSEMBLY = 3.2;

/** Pure: the shuttle of « Quarantine Fire ». Aimed at, struck, then only light and debris leaving in straight lines. */
export function silentExplosionV188(age) {
  if (!(age >= 0)) return Object.freeze({ phase: 'waiting', beam: 0, flash: 0, spread: 0, hull: 1 });
  const after = age - 1.6;
  return Object.freeze({ phase: after < 0 ? 'targeted' : after < 5 ? 'burst' : 'debris', beam: age < 1.6 ? .35 + .65 * (age / 1.6) ** 2 : 0,
    flash: after < 0 ? 0 : Math.exp(-after * 1.5), spread: Math.max(0, after), hull: after < 0 ? 1 : 0 });
}

function burst(c, w, h, age) {
  const s = silentExplosionV188(age), x = w * .34 + Math.min(1.6, Math.max(0, age)) * 6, y = h * .3; c.save(); c.beginPath(); c.rect(3, 3, w - 6, h - 6); c.clip();
  for (const [sx, sy] of [[w * .8, h * .16], [w * .9, h * .5]]) { c.fillStyle = '#8d999e'; c.fillRect(sx - 3, sy - 2, 6, 4); c.fillStyle = '#4b6374'; c.fillRect(sx - 12, sy - 1, 8, 2); c.fillRect(sx + 4, sy - 1, 8, 2);
    if (s.beam) { c.strokeStyle = `rgba(255,120,96,${s.beam * .8})`; c.lineWidth = 1 + s.beam; c.beginPath(); c.moveTo(sx, sy); c.lineTo(x, y); c.stroke(); } }
  if (s.hull) { c.fillStyle = '#b8c1c4'; c.beginPath(); c.moveTo(x - 13, y + 2); c.lineTo(x + 6, y - 4); c.lineTo(x + 13, y + 1); c.lineTo(x + 5, y + 5); c.closePath(); c.fill(); c.fillStyle = '#ffd9a0'; c.fillRect(x, y - 1, 2, 1.4); c.fillRect(x + 4, y - 1, 2, 1.4); }
  else {
    c.globalCompositeOperation = 'lighter'; if (s.flash > .02) { glow(c, `rgba(255,236,200,${s.flash})`, x, y, 16 + s.spread * 26); glow(c, `rgba(255,150,70,${s.flash * .7})`, x, y, 34 + s.spread * 34); }
    c.globalCompositeOperation = 'source-over';
    // No air: nothing slows, falls or trails smoke.
    for (let i = 0; i < 26; i++) { const a = hash(i) * TAU, v = 3 + hash(i + 40) * 15, d = v * s.spread, r = .7 + hash(i + 80) * 1.7, hot = clamp(1 - s.spread / 6); c.fillStyle = `rgb(${120 + 135 * hot | 0},${118 + 70 * hot | 0},${116 + 6 * hot | 0})`; c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 1.8, r); }
  }
  c.restore();
}

/** Called right after a baked set piece: (x, bottom) is its foot, `w`×`h` its size before `scale`. */
export function drawPlacePieceFxV188(ctx, piece, x, bottom, scale, w, h, { time = 0, mission = null, reduced = false } = {}) {
  if (!['orbit', 'furnace', 'pour', 'trunk'].includes(piece) || typeof ctx.createRadialGradient !== 'function') return;
  if (piece === 'orbit' && mission?.spec?.id !== 'fever-3-1-feu' || piece === 'trunk' && mission?.spec?.art !== 'choir') return;
  ctx.save(); ctx.translate(x - w * scale / 2, bottom - h * scale); ctx.scale(scale, scale);
  if (piece === 'orbit') {
    // The shot is fired the first time the window is in view, once per mission.
    const born = seenAt.has(mission) ? seenAt.get(mission) : (seenAt.set(mission, time), time); burst(ctx, w, h - 20, time - born - 1.2);
  } else if (piece === 'trunk') {
    ctx.globalCompositeOperation = 'lighter'; const rise = reduced ? .5 : (time * .22 + x * .0007) % 1; glow(ctx, `rgba(120,240,206,${.34 * Math.sin(Math.PI * rise)})`, w / 2, h * (1 - rise), 46);
    for (let i = 0; i < 3; i++) { const sway = reduced ? 0 : Math.sin(time * .8 + i * 2 + x) * 5; ctx.strokeStyle = `rgba(150,244,214,${.12 + .12 * Math.sin(time * 1.6 - i + x * .01) ** 2})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(44 + i * 20, 0); ctx.quadraticCurveTo(54 + i * 12 + sway, h * .5, 26 + i * 40, h); ctx.stroke(); }
  } else {
    const pour = piece === 'pour', px = pour ? w * .5 : w * .5, py = pour ? h * .88 : h * .78, flicker = reduced ? 1 : .86 + .14 * Math.sin(time * 9 + x) * Math.sin(time * 5.3);
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, `rgba(255,140,50,${.32 * flicker})`, px, py, 120);
    if (pour) { ctx.fillStyle = 'rgba(255,240,190,.5)'; for (let i = 0; i < 4; i++) { const k = (time * 1.9 + i / 4) % 1; ctx.fillRect(px - 5 + 3 * Math.sin(i * 9), 132 + k * 130, 5, 16); } }
    for (let i = 0; i < (reduced ? 4 : pour ? 16 : 7); i++) { const k = (time * (.8 + hash(i) * .7) + hash(i + 9)) % 1, vx = (hash(i + 21) - .5) * 170, up = 70 + hash(i + 33) * 90; ctx.fillStyle = `rgba(255,${210 - 120 * k | 0},${120 - 100 * k | 0},${1 - k})`; ctx.fillRect(px + vx * k, py - up * k + 190 * k * k, 2.6 - k * 1.4, 2.6 - k * 1.4); }
  }
  ctx.restore();
}
const seenAt = new WeakMap();

function drawWater(ctx, camera, player, time, reduced) {
  ctx.save();
  // Suspended matter at three depths, then air leaving the regulator and the seabed in columns.
  for (let layer = 0; layer < 3; layer++) { const depth = .45 + layer * .35, count = reduced ? 14 : 30; ctx.fillStyle = `rgba(190,226,222,${.13 + layer * .09})`;
    for (let i = 0; i < count; i++) { const k = i + layer * 100, x = (((hash(k) * 1500 - camera.x * depth + (reduced ? 0 : Math.sin(time * .3 + k) * 14)) % 1400) + 1400) % 1400 - 60, y = (((hash(k + 7) * 860 - camera.y * depth + (reduced ? 0 : time * (5 + layer * 4))) % 780) + 780) % 780 - 30; ctx.fillRect(x, y, 1.2 + layer * .7, 1.2 + layer * .7); } }
  const bubble = (x, y, r, alpha) => { ctx.strokeStyle = `rgba(206,244,240,${alpha})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.fillStyle = `rgba(240,255,252,${alpha * .8})`; ctx.fillRect(x - r * .45, y - r * .5, Math.max(1, r * .35), Math.max(1, r * .35)); };
  if (!reduced) for (let column = Math.floor(camera.x / 460); column <= Math.floor((camera.x + W) / 460); column++) for (let i = 0; i < 7; i++) { const k = (time * .16 + hash(column * 13 + i)) % 1; bubble(column * 460 + hash(column) * 300 + Math.sin(k * 20 + i) * 9 - camera.x, H + 20 - k * (H + 60), 1.5 + k * 3.4, .34 * (1 - k * .5)); }
  if (player?.alive) {
    const fx = player.facing < 0 ? -1 : 1, head = player.bodyPoseV188?.swim && player.playerAppearanceVisualV126?.hadal?.breathingPoint; // a swimming diver's visor leads the body
    const x = (head ? head.x - fx * 6 : player.x + player.w / 2) - camera.x, y = (head ? head.y : player.y + Math.min(26, player.h * .3)) - camera.y;
    const breath = (time % 3.4) / 3.4; if (breath < .55) for (let i = 0; i < (reduced ? 2 : 6); i++) { const k = clamp(breath / .55 - i * .07); if (k > 0) bubble(x + fx * 8 + Math.sin(k * 14 + i * 2) * 7, y - k * 130, 1.6 + i * .5 + k * 2, .6 * (1 - k)); }
    // The helmet lamp: water scatters it, so the cone itself is visible.
    const beam = ctx.createLinearGradient(x, y, x + fx * 430, y); if (beam?.addColorStop) { ctx.globalCompositeOperation = 'lighter'; beam.addColorStop(0, 'rgba(180,236,226,.26)'); beam.addColorStop(1, 'rgba(120,200,200,0)'); ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(x + fx * 6, y - 4); ctx.lineTo(x + fx * 430, y - 112); ctx.lineTo(x + fx * 430, y + 150); ctx.lineTo(x + fx * 6, y + 4); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}

/** Pure: how much of the reconstruction is still missing (1 at the start, 0 once assembled) and the later brief faults. */
export function mireModelV188(age) {
  const period = 23, local = age > 12 ? (age - 12) % period : period; return Object.freeze({ missing: clamp(1 - age / MIRE_ASSEMBLY), fault: local < .32 ? 1 - local / .32 : 0, index: Math.floor((age - 12) / period) });
}
function drawModel(ctx, age, reduced) {
  const model = mireModelV188(age); if (!model.missing && (reduced || !model.fault)) return; ctx.save();
  if (model.missing) for (let y = 0; y < 9; y++) for (let x = 0; x < 16; x++) { // cells resolve one by one, never in the same order as the eye reads
    const due = hash(x * 17 + y * 31), left = clamp((model.missing - due * .8) / .2); if (!left) continue;
    ctx.fillStyle = `rgba(5,16,18,${(reduced ? .5 : .82) * left})`; ctx.fillRect(x * 80, y * 80, 80, 80); ctx.strokeStyle = `rgba(132,206,214,${.34 * left})`; ctx.lineWidth = 1; ctx.strokeRect(x * 80 + .5, y * 80 + .5, 79, 79); }
  else for (let i = 0; i < 5; i++) { const k = model.index * 7 + i; ctx.fillStyle = `rgba(132,206,214,${.16 * model.fault})`; ctx.fillRect(Math.floor(hash(k) * 13) * 80, Math.floor(hash(k + 3) * 9) * 80, 80 * (1 + Math.floor(hash(k + 5) * 3)), 80); }
  ctx.restore();
}

export function withPlaceVfxV188(Base) {
  if (Base.placeVfxV188) return Base;
  return class PlaceVfxV188 extends Base {
    static placeVfxV188 = true;
    start(options = {}) {
      this.placeVfxKindV188 = null; const result = super.start(options), campaign = this.campaign || options.campaign;
      if (this.missionLevelRuntime || this.legacyMissionV131) this.placeVfxKindV188 = this.legacyMissionV131?.kind === 'abyss' ? 'water' : campaign && classifyMissionV188(campaign).classId === 'mire-faithful' ? 'model' : null;
      this.placeVfxStartV188 = Number(this.animationTime) || 0; return result;
    }
    drawForeground(ctx) {
      const result = super.drawForeground(ctx), kind = this.placeVfxKindV188; if (!kind || !this.camera || typeof ctx.createLinearGradient !== 'function') return result;
      const time = Number(this.animationTime) || 0, reduced = Boolean(this.reducedMotion || this.accessibilityRuntime?.reducedMotion);
      if (kind === 'water') drawWater(ctx, this.camera, this.player, time, reduced); else drawModel(ctx, time - this.placeVfxStartV188, reduced);
      return result;
    }
  };
}
