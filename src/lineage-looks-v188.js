// V188 — the lineages the campaigns describe, seen on the creature (bible §14.3, §17.5, §18.6, §38.4). The castes keep their
// pictures, frames, figures and behaviour; this layer repaints the drawn creature: its skin, what grows on its back, what
// hangs from it. Everything follows the outline of the frame on screen, so it moves with the animation. No picture is added.
// Documented: a caste takes traits of its host and of its surroundings (Alien 3, 1992). The lineages and their traits are
// [PROPOSÉ] by the project.
import { createDrawMeasureContextV188 } from './creature-scale-v188.js';
import { drawJeriV188, isJeriV188 } from './jeri-look-v188.js';
import { queensLineagesOfV188 } from './side-campaign-queens-v188.js';

const F = Object.freeze, TAU = Math.PI * 2;
const rnd = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
/** tint: colour laid over the skin; back/belly: light from above and pale underside; ridge: what stands on the outline of the back. */
export const LINEAGE_LOOKS_V188 = F({
  reef: F({ tint: '#2b5158', tintAlpha: .55, back: 'rgba(150,214,220,.22)', belly: 'rgba(170,186,170,.4)', spots: 'rgba(150,226,214,.24)', ridge: F({ rise: 13, step: 7, width: 1.7, web: .42, color: '#3d7a80' }) }),
  burrower: F({ tint: '#6e5a44', tintAlpha: .6, back: 'rgba(220,196,156,.24)', belly: 'rgba(40,26,16,.45)', spots: 'rgba(196,172,134,.34)', ridge: null, plates: F(['#8d7a60', '#6a5944', '#3c3023', 'rgba(24,16,10,.6)']) }),
  aerial: F({ tint: '#857c6c', tintAlpha: .5, back: 'rgba(240,232,204,.24)', belly: 'rgba(60,44,40,.34)', spots: null, ridge: null, membrane: '#a5745c' }),
  mother: F({ tint: '#5a2a26', tintAlpha: .5, back: 'rgba(220,130,110,.16)', belly: 'rgba(24,4,4,.5)', spots: null, ridge: null }),
  khepri: F({ tint: '#59636a', tintAlpha: .55, back: 'rgba(226,236,244,.2)', belly: 'rgba(10,12,14,.5)', spots: null, ridge: null, plates: F(['#9aa5ac', '#59646c', '#22292e', 'rgba(255,120,44,.5)']) }),
  patient: F({ tint: '#b9b3a4', tintAlpha: .34, back: null, belly: 'rgba(60,20,26,.3)', spots: 'rgba(46,16,26,.5)', ridge: null, gown: true }),
  crucible: F({ tint: '#8f6a48', tintAlpha: .4, back: null, belly: null, spots: null, ridge: null }),
  hyperdyne: F({ tint: '#6f8a90', tintAlpha: .5, back: 'rgba(230,250,250,.1)', belly: null, spots: null, ridge: null }),
  foreman: F({ tint: '#a8782a', tintAlpha: .5, back: null, belly: 'rgba(10,10,10,.5)', spots: null, ridge: null, plates: F(['#e0ad3c', '#8d6a22', '#2a2214', 'rgba(8,8,8,.8)']) }),
  // The special chapters of the hive (Jeri, Éloïse, the false queen): SAINT, the Mother Hunter, the REGINA armour, the Firstborn.
  saint: F({ tint: '#d8cfb4', tintAlpha: .62, back: 'rgba(255,246,214,.3)', belly: 'rgba(120,88,30,.3)', spots: null, ridge: null }),
  hunter: F({ tint: '#5c2420', tintAlpha: .6, back: 'rgba(255,120,90,.16)', belly: 'rgba(10,4,4,.55)', spots: null, ridge: F({ rise: 15, step: 9, width: 3.2, web: .06, color: '#c9b48c' }) }),
  regina: F({ tint: '#5d6266', tintAlpha: .62, back: 'rgba(232,240,246,.26)', belly: 'rgba(8,10,12,.5)', spots: null, ridge: null, plates: F(['#b4bcc0', '#6b7479', '#262c30', 'rgba(220,60,40,.75)']) }),
  firstborn: F({ tint: '#c3beb0', tintAlpha: .6, back: 'rgba(255,252,238,.34)', belly: 'rgba(90,70,70,.35)', spots: 'rgba(120,150,150,.28)', ridge: null }),
  vermin: F({ tint: '#a59a86', tintAlpha: .5, back: 'rgba(230,220,196,.2)', belly: 'rgba(44,24,18,.4)', spots: null, ridge: null })
});
const ALIEN = /xenomorph|runner|drone|lurker|crusher|burster|spitter|praetorian|queen|warrior|reef/i;
// Missions where one group of creatures or people wears its own look: [mission, who, look].
const GROUPS = F([[/^orig-recif/, ALIEN, 'reef'], [/^(bench-(3|a-cages|l-)|orig-khepri)/, /k-series|warrior|foundry/i, 'khepri'], [/^(fever-(2|a-park|a-maternite)|orig-clemence)/, /neomorph|protomorph|mimic/i, 'patient'],
  [/^(legacy-sulaco|orig-tyndare|site-khepri|builders-l-abordage)/, /raider/i, 'crucible'], [/^(synth-3|synth-a-hyperdyne|legacy-lv895|site-lv895|orig-keos)/, /combat-synthetic/i, 'hyperdyne'], [/fury|fiorina/, /vermin/i, 'vermin'],
  [/^special-jeri/, /hive-boss/, 'saint'], [/^special-eloise/, /hive-boss/, 'hunter'], [/^special-eloise/, /hive-firstborn/, 'firstborn'], [/^special-atax/, /hive-boss/, 'regina']]);
/** Which look a creature of this mission wears, or null. `lineages`: what the « Saison des Reines » mission meets. */
export function lineageLookV188(campaignId, lineages, name) {
  const id = String(campaignId || ''), who = String(name || '');
  if (!Array.isArray(lineages) || !lineages.length) return GROUPS.find(([mission, whom]) => mission.test(id) && whom.test(who))?.[2] || null;
  if (!ALIEN.test(who)) return null; if (lineages.length === 1) return lineages[0];
  return /runner|spitter|queen/i.test(who) ? 'aerial' : 'burrower'; // Echo Basin, both at once: the gliders are the light castes
}
const layers = [], BAR = new Set(['#2b1616', '#be5551', '#d27662']);
function layer(i, w, h) { // two working canvases, grown when a larger creature comes
  let c = layers[i]; if (!c) { c = globalThis.document?.createElement?.('canvas'); if (!c) return null; layers[i] = c; }
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  const ctx = c.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, w, h); return ctx;
}
const baked = new Map(), BAKED = 64;
/** What the creature draws now, without drawing it: the same pictures at the same places give the same painted creature. */
function readFrame(draw, enemy) {
  const tap = createDrawMeasureContextV188(), feet = enemy.y + enemy.h, middle = enemy.x + enemy.w / 2, record = tap.drawImage, parts = []; let bar = false;
  tap.drawImage = (picture, ...args) => { const m = tap.getTransform(), [dx, dy, dw, dh] = args.length >= 8 ? args.slice(4) : args; parts.push(picture?.src || `${picture?.width}x${picture?.height}`, ...(args.length >= 8 ? args.slice(0, 4) : []), Math.round(m.a * dx + m.c * dy + m.e - middle), Math.round(m.b * dx + m.d * dy + m.f - feet), Math.round(m.a * (dw || 0)), Math.round(m.d * (dh || 0)), Math.round(m.b * 20), Math.round(tap.globalAlpha * 8)); record.call(tap, picture, ...args); };
  tap.fillRect = (x, y, w, h) => { if (h === 4 && BAR.has(tap.fillStyle)) bar = true; };
  draw(tap); return parts.length ? { key: parts.join(), bar } : null;
}
/** Draws a creature through its look. `draw(ctx)` paints it as usual. False: nothing was done, draw it as usual. */
export function drawLineageV188(ctx, enemy, lookId, draw, { time = 0 } = {}) {
  const look = Object.hasOwn(LINEAGE_LOOKS_V188, String(lookId)) ? LINEAGE_LOOKS_V188[lookId] : null, m = ctx?.getTransform?.(); if (!look || !m || !(enemy?.w > 0 && enemy.h > 0)) return false;
  const k = Math.min(3, Math.hypot(m.a, m.b)) || 1, reach = Math.max(enemy.w, enemy.h), x0 = enemy.x + enemy.w / 2 - reach * 1.7, y0 = enemy.y + enemy.h - reach * 1.7, W = Math.ceil(reach * 3.4 * k), H = Math.ceil(reach * 2 * k); if (W > 2400 || H > 1600) return false;
  let shot; try { shot = readFrame(draw, enemy); } catch { return false; } if (!shot) return false; // nothing loaded yet
  const phase = look.membrane ? enemy.grounded === false ? 9 : Math.floor((time * 4) % 6) : 0, key = `${lookId}|${k.toFixed(2)}|${W}x${H}|${phase}|${enemy.facing < 0 ? -1 : 1}|${enemy.revealed > 0}|${shot.key}`; let done = baked.get(key);
  if (!done) { done = bake(enemy, look, draw, { k, W, H, x0, y0, time: phase * .524 }); if (!done) return false; if (baked.size >= BAKED) baked.delete(baked.keys().next().value); } else baked.delete(key);
  baked.set(key, done); ctx.drawImage(done, 0, 0, W, H, x0, y0, W / k, H / k);
  if (shot.bar) { ctx.save(); ctx.fillStyle = '#2b1616'; ctx.fillRect(enemy.x, enemy.y - 10, enemy.w, 4); ctx.fillStyle = enemy.isBoss ? '#d27662' : '#be5551'; ctx.fillRect(enemy.x, enemy.y - 10, enemy.w * Math.max(0, Math.min(1, enemy.health / enemy.maxHealth)), 4); ctx.restore(); }
  return true;
}
function bake(enemy, look, draw, { k, W, H, x0, y0, time }) {
  const body = layer(0, W, H), extra = layer(1, W, H); if (!body || !extra) return null; const out = globalThis.document.createElement('canvas'); out.width = W; out.height = H; const ctx = out.getContext('2d');
  body.save(); body.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); const plain = body.fillRect; // the life bar is not part of the creature
  body.fillRect = function (x, y, bw, bh) { if (BAR.has(this.fillStyle) && bh === 4) return; plain.call(this, x, y, bw, bh); };
  try { draw(body); } finally { delete body.fillRect; body.restore(); } body.setTransform(1, 0, 0, 1, 0, 0);
  const from = body.canvas, stamp = (c, dx = 0, dy = 0) => c.drawImage(from, 0, 0, W, H, dx, dy, W, H), h = enemy.h * k, w = enemy.w * k, cx = (enemy.x + enemy.w / 2 - x0) * k, foot = (enemy.y + enemy.h - y0) * k, facing = enemy.facing < 0 ? -1 : 1;
  const seed = 7;
  const lay = () => ctx.drawImage(extra.canvas, 0, 0, W, H, 0, 0, W, H);
  if (look.ridge) { // a fin along the back: the outline pushed outward, a thin skin held by rays
    const { rise, step, width, web, color } = look.ridge; for (let i = 1; i <= 4; i++) stamp(extra, -facing * rise * k * i / 8, -rise * k * i / 4);
    extra.globalCompositeOperation = 'source-in'; const g = extra.createLinearGradient(0, foot - h * 1.2, 0, foot - h * .3); g.addColorStop(0, color); g.addColorStop(1, 'rgba(12,26,30,.9)'); extra.fillStyle = g; extra.fillRect(0, 0, W, H);
    extra.globalCompositeOperation = 'destination-in'; extra.fillStyle = `rgba(0,0,0,${web})`; const from0 = facing > 0 ? cx - W : cx - h * .06, till = facing > 0 ? cx + h * .06 : cx + W; extra.beginPath(); extra.rect(0, 0, W, H);
    extra.fill(); extra.globalCompositeOperation = 'source-atop'; extra.strokeStyle = 'rgba(8,22,26,.8)'; extra.lineWidth = width * k; extra.beginPath(); for (let i = -40; i < 40; i++) { const x = cx + i * step * k; extra.moveTo(x, foot - h * 1.3); extra.lineTo(x + facing * h * .5, foot - h * .3); } extra.stroke();
    extra.globalCompositeOperation = 'destination-out'; extra.fillStyle = '#000'; const fade = extra.createLinearGradient(0, foot - h * .62, 0, foot - h * .36); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, '#000'); extra.fillStyle = fade; extra.fillRect(0, 0, W, H); extra.fillStyle = '#000'; if (facing > 0) extra.fillRect(till, 0, W, H); else extra.fillRect(0, 0, from0, H);
    lay(); extra.globalCompositeOperation = 'source-over'; extra.clearRect(0, 0, W, H);
  }
  if (look.membrane) { // skin stretched from the arms to the hips; it fills when the creature leaves the ground
    const open = enemy.grounded === false ? 1 : .45 + .1 * Math.sin(time * 2 + seed), s = facing; extra.globalAlpha = .62;
    for (const [side, dark] of [[-1, .6], [1, 1]]) { const g = extra.createLinearGradient(0, foot - h * .8, 0, foot - h * .2); g.addColorStop(0, look.membrane); g.addColorStop(1, 'rgba(70,40,36,.35)'); extra.fillStyle = g; extra.globalAlpha = .62 * dark;
      const tipX = cx + side * s * h * (.34 + .3 * open), tipY = foot - h * (.42 + .3 * open); extra.beginPath(); extra.moveTo(cx - s * h * .02, foot - h * .72); extra.quadraticCurveTo(cx + side * s * h * .2, foot - h * .8, tipX, tipY); extra.quadraticCurveTo(cx + side * s * h * .24, foot - h * .4, cx + side * s * h * .1, foot - h * .24); extra.closePath(); extra.fill();
      extra.strokeStyle = 'rgba(40,20,18,.55)'; extra.lineWidth = 1.2 * k; for (let i = 1; i < 4; i++) { extra.beginPath(); extra.moveTo(cx, foot - h * .7); extra.quadraticCurveTo(cx + side * s * h * .16, foot - h * (.7 - i * .06), tipX + (cx + side * s * h * .1 - tipX) * i / 4, tipY + (foot - h * .24 - tipY) * i / 4); extra.stroke(); } }
    lay(); extra.globalAlpha = 1; extra.clearRect(0, 0, W, H);
  }
  // The skin, kept inside the outline of the frame.
  stamp(extra); const over = (mode, fill, alpha = 1) => { extra.globalCompositeOperation = mode; extra.globalAlpha = alpha; extra.fillStyle = fill; extra.fillRect(0, 0, W, H); };
  over('color', look.tint, look.tintAlpha); over('overlay', look.tint, look.tintAlpha * .7);
  if (look.back) { const g = extra.createLinearGradient(0, foot - h * 1.05, 0, foot - h * .45); g.addColorStop(0, look.back); g.addColorStop(1, 'rgba(0,0,0,0)'); over('screen', g); }
  if (look.belly) { const g = extra.createLinearGradient(0, foot - h * .55, 0, foot); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, look.belly); over('source-over', g, .6); }
  extra.globalCompositeOperation = 'source-over'; extra.globalAlpha = 1;
  if (look.spots) { extra.fillStyle = look.spots; for (let i = 0; i < 34; i++) { const a = rnd(seed + i), b = rnd(seed + i * 3 + 1); extra.beginPath(); extra.ellipse(cx + (a - .5) * w * 1.9, foot - h * (.12 + b * .9), (1 + rnd(i) * 2.6) * k, (.8 + rnd(i + 5) * 1.5) * k, a * 3, 0, TAU); extra.fill(); } }
  if (look.plates) { const [light, mid, low, seam] = look.plates; extra.globalCompositeOperation = 'hard-light'; // scutes of stone or steel, laid over the relief of the picture
    for (let i = 0; i < 9; i++) { const u = i / 8, x = cx + facing * h * (.22 - u * .62), y = foot - h * (.86 - Math.abs(u - .3) * .62), pw = h * (.13 - .05 * u), g = extra.createLinearGradient(x, y - pw, x + facing * pw * .3, y + pw); g.addColorStop(0, light); g.addColorStop(.5, mid); g.addColorStop(1, low); extra.globalAlpha = .78; extra.fillStyle = g; extra.save(); extra.translate(x, y); extra.scale(facing, 1); extra.rotate(-.5 + u * .7);
      extra.beginPath(); extra.moveTo(-pw * .6, -pw * .45); extra.lineTo(pw * .5, -pw * .55); extra.lineTo(pw * .72, pw * .1); extra.lineTo(pw * .1, pw * .7); extra.lineTo(-pw * .7, pw * .4); extra.closePath(); extra.fill(); extra.globalAlpha = .9; extra.strokeStyle = seam; extra.lineWidth = 1.3 * k; extra.stroke(); extra.restore(); } extra.globalCompositeOperation = 'source-over'; extra.globalAlpha = 1; }
  if (look.gown) { // what is left of a hospital gown, and the band on the wrist
    const top = foot - h * .74, low = foot - h * .34, g = extra.createLinearGradient(cx - w * .5, 0, cx + w * .5, 0); g.addColorStop(0, '#8fa39f'); g.addColorStop(.45, '#d3ddd8'); g.addColorStop(1, '#7f918e'); extra.globalAlpha = .66; extra.fillStyle = g; extra.beginPath(); extra.moveTo(cx - w * .75, top + h * .05); extra.lineTo(cx - w * .1, top); extra.lineTo(cx + w * .75, top + h * .07); for (let i = 0; i <= 9; i++) extra.lineTo(cx + w * (.75 - i * 1.5 / 9), low + h * .12 * rnd(seed + i) - (i % 2) * h * .07); extra.closePath(); extra.fill();
    extra.strokeStyle = 'rgba(70,90,88,.5)'; extra.lineWidth = k; for (let i = 0; i < 6; i++) { const x = cx + w * (-.55 + i * .22); extra.beginPath(); extra.moveTo(x, top + h * .04); extra.quadraticCurveTo(x + w * .06, (top + low) / 2, x - w * .03, low); extra.stroke(); } extra.fillStyle = 'rgba(54,14,24,.62)'; for (let i = 0; i < 6; i++) { extra.beginPath(); extra.ellipse(cx + (rnd(seed + i * 5) - .5) * w, top + rnd(seed + i * 7) * (low - top), 4 * k * rnd(i + 2) + k, 3 * k * rnd(i + 4) + k, 0, 0, TAU); extra.fill(); } extra.globalAlpha = 1; }
  extra.globalCompositeOperation = 'destination-in'; stamp(extra); extra.globalCompositeOperation = 'source-over'; lay();
  return out;
}
export function withLineageLooksV188(Base) {
  if (Base.lineageLooksV188) return Base;
  return class LineageLooksV188 extends Base {
    static lineageLooksV188 = true;
    lineageOfV188(enemy) {
      const id = this.campaign?.id; if (!this.lineageCacheV188 || this.lineageCampaignV188 !== id) { this.lineageCampaignV188 = id; this.lineageCacheV188 = new Map(); this.lineageKeysV188 = queensLineagesOfV188(id); }
      if (enemy.annexV188?.tint === 'foreman') return 'foreman'; const name = `${enemy.id || ''} ${enemy.name || ''}`.replace(/:\S*/, ''); if (!this.lineageCacheV188.has(name)) this.lineageCacheV188.set(name, lineageLookV188(id, this.lineageKeysV188, name)); return this.lineageCacheV188.get(name);
    }
    drawActor(ctx, actor) { // Jeri has a body of its own (bible §56.34)
      if (actor === this.player && isJeriV188(this) && drawJeriV188(ctx, this, actor, target => super.drawActor(target, actor))) return undefined;
      return super.drawActor(ctx, actor);
    }
    drawEnemy(ctx, enemy) {
      const look = enemy?.alive && !enemy.dormant && !(enemy.depthZ > 0) ? this.lineageOfV188(enemy) : null;
      if (look && drawLineageV188(ctx, enemy, look, target => super.drawEnemy(target, enemy), { time: this.reducedMotion ? 0 : this.animationTime || 0 })) return undefined;
      return super.drawEnemy(ctx, enemy);
    }
  };
}
