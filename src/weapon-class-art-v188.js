/** V188 spec 022: the class drawings of the weapons that have no plate yet, redrawn. They stand over the first silhouettes
 * of weapon-provisional-plaque-v188.js, which belongs to the Xeno Trials replay identity and stays as it is.
 * Class schematics in Canvas, never the exact shape of a weapon. */
import { provisionalPlaqueSlotV188, mountProvisionalPlaqueV188 as mountPlaque } from './weapon-provisional-plaque-v188.js';
import { drawWeaponShapeV188, weaponShapeBoundsV188 } from './weapon-shapes-v188.js';

/** Finish of a drawn weapon: [body, light edge, dark parts, furniture]. Picked by catalogue number, so two rifles of a rack differ. */
const FINISHES = Object.freeze([['#40464a', '#7f8a8d', '#1f2326', '#2e3431'], ['#4a5140', '#88917a', '#23271f', '#33392b'], ['#565347', '#98937e', '#28261f', '#3c382c'], ['#363a40', '#707a86', '#191b1f', '#5d4530']]);
const finish = weapon => FINISHES[(Number(/^weapon-(\d{3})/.exec(typeof weapon === 'string' ? weapon : weapon?.id || '')?.[1]) || 0) % FINISHES.length];
/** Draws in a space 46 units long whatever the weapon length; y stays in pixels. */
const art = paint => (ctx, length, weapon = null) => {
  const [body, light, dark, wood] = finish(weapon);
  const p = (color, ...points) => { ctx.fillStyle = color; ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  const r = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  const o = (color, x, y, radius) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill(); };
  ctx.save(); ctx.scale(length / 46, 1);
  try { paint({ p, r, o, body, light, dark, wood }); } finally { ctx.restore(); }
};
const grip = ({ p }, color, x, y = 2, h = 8) => p(color, [x, y], [x + 4.4, y], [x + 2.6, y + h], [x - 2, y + h]);
const guard = ({ r }, color, x, y = 3) => { r(color, x, y + 3.4, 5.4, .8); r(color, x + 4.8, y, .8, 4); r('#0c0e0f', x + 2, y, .7, 2.6); };
/** Named Canvas placeholder slots. Origin = rear of the receiver on the bore
 * axis, +x toward the muzzle; `length` is the drawn weapon length in pixels. */
export const ARSENAL_PLACEHOLDER_SLOTS_V188 = Object.freeze({
  'held-weapon-placeholder-shotgun': art(k => { const { p, r, o, body, light, dark, wood } = k;
    p(wood, [-14, -1], [-2, -3], [0, 3], [-5, 4], [-13, 8]); r(dark, -14.6, -1, 1.4, 9);                       // butt and pad
    p(body, [-2, -3.6], [13, -3.6], [14, 3.4], [-2, 3.4]); r(light, -1, -3.6, 14, .8); r(dark, 4, -2, 6, 2.2);   // receiver, ejection port
    r(body, 13, -3, 26, 2.4); r(light, 13, -3, 26, .7); r(dark, 13, .1, 22, 2.4); r(light, 34, .1, 1.2, 2.4); r(dark, 37.6, -4.2, 1, 1.4); // barrel, tube, bead
    p(wood, [17, -.6], [28, -.6], [27.4, 4.2], [17.6, 4.2]); for (let i = 0; i < 5; i++) r(dark, 18.6 + i * 1.8, .2, .6, 3.4);             // pump
    guard(k, dark, 1.4); o(light, 11.4, 1.8, .6); }),
  'held-weapon-placeholder-flamethrower': art(k => { const { p, r, o, body, light, dark } = k;
    p(dark, [-13, -2], [-3, -3], [-3, 3], [-12, 6]); p(body, [-3, -4.6], [16, -4.6], [18, -2], [18, 3], [-3, 3]); r(light, -3, -4.6, 19, .8);
    o('#7a2f1d', 7, 7.4, 4.6); r('#7a2f1d', 7, 2.8, 8, 9.2); o('#7a2f1d', 15, 7.4, 4.6); r('#b3563a', 5, 4.2, 12, 1); r(dark, 9.6, 2.8, 1.4, 9.2); r('#d8b04a', 12.6, 5.6, 2, 3); // tank under the body
    r(body, 18, -3, 18, 3.6); r(light, 18, -3, 18, .7); for (let i = 0; i < 6; i++) r(dark, 20 + i * 2.4, -2, 1, 1.8);                     // cooling shroud
    r(dark, 18, 1.8, 20, 1); p(dark, [36, -4], [42, -4.8], [42, 2.6], [36, 1.6]); o('#ffb34d', 42.6, 3, 1.1); r('#fff0b0', 42.4, 2.6, .7, .7); // nozzle, pilot flame
    grip(k, dark, -.6, 3, 7); guard(k, dark, 2.4); }),
  'held-weapon-placeholder-pistol': art(k => { const { p, r, body, light, dark, wood } = k;
    p(body, [19, -4], [38, -4], [38.6, -2.6], [38.6, .4], [19, .4]); r(light, 19.4, -4, 18.6, .7); for (let i = 0; i < 4; i++) r(dark, 20 + i * 1, -3.2, .5, 3.2); // slide
    r(dark, 27, -3.4, 4.6, 1.3); r(dark, 36.6, -5, 1, 1.1); r(dark, 19.8, -5, 1.4, 1.1); p(dark, [20, .4], [36, .4], [35.6, 2.2], [20, 2.4]);
    p(wood, [19.2, 2], [24.6, 2], [23, 11.4], [17, 11.4]); r(dark, 16.8, 11, 6.4, 1); for (let i = 0; i < 4; i++) r(dark, 18.9 - i * .3, 4 + i * 1.6, 3.6, .5); guard(k, dark, 24.6, 2); }),
  'held-weapon-placeholder-rifle': art(k => { const { p, r, o, body, light, dark, wood } = k;
    p(wood, [-15, -2.4], [-4, -3], [-3, 2.6], [-9, 3.4], [-14.4, 7]); r(dark, -15.6, -2.6, 1.3, 9.6);
    p(body, [-4, -4], [19, -4], [21, -2.6], [21, 2.8], [-3, 2.8]); r(light, -3.4, -4, 22, .8); r(dark, 5, -2.4, 7, 2); o(light, 1, 1, .6); o(light, 16.6, 1, .6);
    p(dark, [1, -7.4], [15, -7.4], [16, -6.2], [16, -4], [13.6, -4], [13.6, -5.8], [3, -5.8], [3, -4], [.4, -4]);                         // carrying handle
    p(wood, [21, -3.4], [34, -2.8], [34, 2.6], [21, 3]); for (let i = 0; i < 5; i++) r(dark, 22.6 + i * 2.2, -1.8, 1.1, 2.6);
    r(body, 34, -1.8, 8.6, 2); r(light, 34, -1.8, 8.6, .6); r(dark, 40.6, -2.6, 3, 3.6); r(dark, 36, -5.2, .9, 3.6);                       // barrel, flash hider, sight
    p(dark, [6.4, 2.8], [11.6, 2.8], [12.6, 12.4], [7.8, 12.8]); r(light, 7.6, 4.4, .6, 7); grip(k, dark, -.4, 2.8, 7.4); guard(k, dark, 1.8, 2.8); }),
  'held-weapon-placeholder-smg': art(k => { const { p, r, o, body, light, dark } = k;
    r(dark, -9, -2.6, 12, 1.2); r(dark, -9, -2.6, 1.3, 8); r(dark, -9, 4.4, 5, 1.1);                                                       // folding stock
    p(body, [3, -4.2], [26, -4.2], [27, -2.6], [27, 2.4], [3, 2.4]); r(light, 3, -4.2, 23, .8); r(dark, 11, -2.6, 6, 1.9); r(dark, 5, -5.8, 12, 1.6);
    for (let i = 0; i < 4; i++) o(dark, 20 + i * 1.8, -.8, .6); r(body, 27, -2.2, 7, 2.2); r(light, 27, -2.2, 7, .6); r(dark, 32, -2.8, 2.4, 3.4);
    p(dark, [13.4, 2.4], [17, 2.4], [18, 14], [14.6, 14.2]); r(light, 14.6, 4, .5, 9); grip(k, dark, 5.2, 2.4, 7); guard(k, dark, 7.4, 2.4); grip(k, dark, 22.6, 2.4, 5); }),
  'held-weapon-placeholder-sniper': art(k => { const { p, r, o, body, light, dark, wood } = k;
    p(wood, [-17, -3], [-5, -2.6], [-1, 2.8], [-7, 3.4], [-16.4, 7]); r(dark, -17.6, -3, 1.3, 10); r(dark, -14, -4.6, 8, 1.6);             // stock, cheek rest
    p(body, [-4, -3], [17, -3], [19, -1.6], [19, 2.8], [-3, 2.8]); r(light, -4, -3, 21, .7); p(wood, [19, -1.8], [30, -1.2], [30, 2.4], [19, 2.8]);
    r(body, 30, -1.4, 16, 1.9); r(light, 19, -2.4, 27, .6); r(dark, 45, -2.2, 3.6, 3.2);                                                  // long barrel, brake
    r(dark, 1, -7.8, 14, 2.8); p(dark, [14.6, -8.6], [18.6, -9.2], [18.6, -3.8], [14.6, -4.4]); r(dark, -1.4, -8.4, 2.8, 4); r('#6fb7c4', 18.2, -8.2, .7, 3.6); r(dark, 4, -5, 1.6, 2); r(dark, 11, -5, 1.6, 2);
    p(dark, [7, 2.8], [12, 2.8], [12, 7.4], [7.4, 7.4]); r(dark, 27, 2.4, 1, 8.4); r(dark, 28.6, 2.4, 1, 8.4); o(light, 4.4, .8, .8); grip(k, dark, -.6, 2.8, 7); guard(k, dark, 1.8, 2.8); }),
  'held-weapon-placeholder-heavy': art(k => { const { p, r, o, body, light, dark } = k;
    p(dark, [-14, -3], [-4, -4.6], [-4, 4.6], [-13, 6]); p(body, [-4, -6], [22, -6], [25, -3.4], [25, 4.8], [-4, 4.8]); r(light, -4, -6, 26, .9); r(dark, 2, -3.6, 9, 3); // body
    for (let i = 0; i < 4; i++) r(dark, 14 + i * 2.2, -4, 1.1, 6.4); r(dark, 1, -10, 14, 1.4); r(dark, 1, -10, 1.4, 4.4); r(dark, 13.6, -10, 1.4, 4.4);
    p(dark, [3, 4.8], [16, 4.8], [15, 13], [4, 13]); r(light, 4.4, 6.2, 10, .7); for (let i = 0; i < 5; i++) r('#c79a48', 15.6 + i * .5, 3.6 + i * 1.5, 2.6, .9);  // box and belt
    r(body, 25, -3.2, 17, 4.4); r(light, 25, -3.2, 17, .8); for (let i = 0; i < 6; i++) o(dark, 27.4 + i * 2.4, -.8, .8); r(dark, 41, -4, 4, 6); o(light, 20, 3, .7); grip(k, dark, -2, 4.6, 7.4); }),
  'held-weapon-placeholder-launcher': art(k => { const { p, r, o, body, light, dark } = k;
    r(body, -12, -5.6, 48, 9.4); r(light, -12, -5.6, 48, 1.2); r(dark, -12, 2.4, 48, 1.4); p(dark, [-15, -7], [-11, -6], [-11, 4.2], [-15, 5.2]); p(dark, [35, -6.4], [41, -7.4], [41, 5.4], [35, 4.4]); // tube, venturi, muzzle
    for (const x of [-4, 12, 27]) r(dark, x, -5.8, 1.6, 9.8); r('#c9a23f', 29.6, -5.6, 2, 9.4); r('#0b0d0e', 40.2, -5.6, 1, 9.4);
    r(dark, 6, -10, 8, 3.4); r('#6fb7c4', 13.4, -9.4, .8, 2.2); r(dark, 8.6, -6.8, 2, 1.4); grip(k, dark, 5.4, 3.8, 8); guard(k, dark, 7.8, 3.8); grip(k, dark, 20, 3.8, 6.4); o(light, 0, -1, .7); }),
  'held-weapon-placeholder-energy': art(k => { const { p, r, o, body, light, dark } = k;
    p(dark, [-13, -2.4], [-3, -4], [-3, 3], [-12, 5.6]); p(body, [-3, -5], [16, -5], [22, -3.2], [22, 3], [-3, 3]); r(light, -3, -5, 19, .8);
    p('#17323a', [3, -2.8], [14, -2.8], [16, -1], [14, .8], [3, .8]); r('#5fd0e4', 4.4, -1.7, 9.6, .9); r('#c8f6ff', 6, -1.5, 5, .5);       // glowing chamber
    r(dark, 22, -3, 14, 1.3); r(dark, 22, 1, 14, 1.3); r('#3aa3b8', 23, -1.2, 13, 1.6); for (let i = 0; i < 4; i++) r(light, 24 + i * 3.2, -3.6, 1.2, 6.4); // rails and coils
    p(dark, [36, -4], [40, -3], [40, 2.4], [36, 3.2]); o('#9be9f6', 40.2, -.3, 1.2); p(body, [5, 3], [13, 3], [12.2, 9.6], [5.8, 9.6]); r('#5fd0e4', 7, 4.6, 4, 1); r('#5fd0e4', 7, 6.6, 4, 1); grip(k, dark, -.6, 3, 7); guard(k, dark, 13.4, 3); }),
  // Lot C: a thrown device (grenade, incendiary, mine) held in the hand.
  'held-weapon-placeholder-device': art(k => { const { p, r, o, body, light, dark } = k;
    p(body, [28.6, -4.4], [30, -5.8], [36, -5.8], [37.4, -4.4], [37.4, 4.6], [36, 6], [30, 6], [28.6, 4.6]); r(light, 29.8, -4.6, 1.1, 9.4);
    r('#c9a23f', 28.6, -1.2, 8.8, 2); r(dark, 28.6, 2.6, 8.8, .8); r(dark, 30.6, -8.2, 4.8, 2.4); p(light, [34.6, -8.4], [38.6, -7], [39, -1.4], [38, -1.4], [37.6, -6.2], [34.6, -7.4]); o('#d9d2b4', 29.6, -7.6, 1.2); o(dark, 29.6, -7.6, .6); r('#e2543f', 32.4, 3.8, 1.4, 1.2); }),
  'held-weapon-placeholder-prod': art(k => { const { r, o, light, dark } = k;
    r(dark, -6, -1.8, 44, 3); r(light, -6, -1.8, 44, .6); for (let i = 0; i < 6; i++) r('#4a3a2b', -3 + i * 1.8, -2.2, 1.1, 3.8); r('#c9a23f', 14, -2.4, 6, 4.2); r(dark, 15.4, -1.4, 3, .8); // pole, taped grip, battery
    r(dark, 37, -3, 2.6, 5.4); r('#b9c4c6', 39.6, -3, 4, 1); r('#b9c4c6', 39.6, 1.4, 4, 1); o('#9ad7ff', 43.8, -2.5, .9); o('#9ad7ff', 43.8, 1.9, .9); })
});
/** Draw the plaque: a dashed frame (provisional status) and the class silhouette. */
export function drawProvisionalPlaqueV188(ctx, weapon, width = 320, height = 160) {
  const draw = ARSENAL_PLACEHOLDER_SLOTS_V188[provisionalPlaqueSlotV188(weapon)];
  if (!ctx || !draw) return false;
  const bounds = weaponShapeBoundsV188(weapon); // spec 024: the weapon's own schematic, before its class
  ctx.save();
  ctx.fillStyle = bounds ? '#3f4f55' : '#2b383d'; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#5d6d68'; ctx.lineWidth = 2; ctx.setLineDash?.([8, 6]);
  ctx.strokeRect(6, 6, width - 12, height - 12); ctx.setLineDash?.([]);
  if (bounds) { // framed on its real extent; a sidearm or a grenade comes nearer, never past twice a rifle's scale
    const [x0, y0, x1, y1] = bounds, fit = Math.min(width * .86 / (x1 - x0), height * .76 / (y1 - y0), width / 38);
    ctx.translate(width / 2 - (x0 + x1) / 2 * fit, height / 2 - (y0 + y1) / 2 * fit); ctx.scale(fit, fit);
    drawWeaponShapeV188(ctx, weapon); ctx.restore();
    return true;
  }
  // A pistol or a device sits at the hand (x 19-39): nearer and centred on the plaque.
  const small = /pistol|device/.test(provisionalPlaqueSlotV188(weapon)), length = 46, scale = Math.min(width / 80, height / 34) * (small ? 1.6 : 1);
  ctx.translate(width / 2 - (small ? 28.6 : length * 0.35) * scale, height / 2 - (small ? 2 * scale : 0));
  ctx.scale(scale, scale);
  draw(ctx, length, weapon);
  ctx.restore();
  return true;
}
/** The armoury's figure of weapon-provisional-plaque-v188.js, with the drawing above. */
export function mountProvisionalPlaqueV188(document, target, weapon, label = '', options = {}) {
  const figure = mountPlaque(document, target, weapon, label, options), canvas = figure?.children?.[0];
  if (canvas?.getContext) { canvas.width = 640; canvas.height = 320; } // sharp on a dense screen
  if (canvas?.getContext) drawProvisionalPlaqueV188(canvas.getContext('2d'), weapon, canvas.width, canvas.height);
  return figure;
}
