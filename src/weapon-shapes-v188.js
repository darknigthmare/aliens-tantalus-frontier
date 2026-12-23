/** V188 spec 024: one schematic per weapon for the 130 catalogue weapons without a plate of their own (they shared eleven
 * class drawings). Canvas only, no image. Every row says what its shape rests on:
 *   R = the real firearm the prop or the weapon is built on or named after;
 *   F = a member of a known family (M41A, M56, M240…), drawn from that family;
 *   S = a shape fact read in a source, the rest completed;
 *   P = no shape found: a proposal drawn from the weapon's class and mechanism.
 * A schematic, never the exact prop: an R row follows the outline of the real firearm, not the set dressing. */
const TAU = Math.PI * 2;
const COLORS = Object.freeze({ steel: ['#434a4e', '#87939a', '#1e2224', '#2d3234'], olive: ['#4c5441', '#8d977d', '#23271f', '#343a2c'], sand: ['#6b634e', '#a89d80', '#2a2720', '#4a4334'],
  blue: ['#3a4450', '#7a8a9c', '#1a1e24', '#2a323c'], white: ['#a9aca4', '#dfe1d8', '#2a2d2d', '#6d716c'], black: ['#3b4246', '#8d989e', '#14171a', '#23282b'], wood: ['#43484a', '#8b9497', '#1f2223', '#6a4a30'],
  bronze: ['#5d4c36', '#a1875f', '#261f17', '#3b2f22'], silver: ['#8b9296', '#cfd6d8', '#26292b', '#40372e'] });
const P = (k, color, ...points) => { const { ctx } = k; ctx.fillStyle = color; ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const B = (k, color, x, y, w, h) => { k.ctx.fillStyle = color; k.ctx.fillRect(x, y, w, h); };
const O = (k, color, x, y, r) => { k.ctx.fillStyle = color; k.ctx.beginPath(); k.ctx.arc(x, y, r, 0, TAU); k.ctx.fill(); };
const L = (k, color, w, ...points) => { const { ctx } = k; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
/** A lit tube: body, light edge above, shade below. */
const tube = (k, x, y, w, h, color = k.body) => { B(k, color, x, y, w, h); B(k, k.light, x, y, w, Math.max(.4, h * .22)); B(k, k.dark, x, y + h * .78, w, h * .22); };
const grip = (k, x, y, h = 7.6, rake = 2, color = k.wood) => { P(k, color, [x, y], [x + 4.2, y], [x + 4 - rake, y + h], [x - .4 - rake, y + h]); for (let i = 1; i < 4; i++) L(k, k.dark, .35, [x - rake * i / 4 + .4, y + h * i / 4], [x + 3.7 - rake * i / 4, y + h * i / 4]); };
const guard = (k, x, y) => L(k, k.dark, .8, [x, y], [x + .4, y + 3.6], [x + 4.6, y + 3.4], [x + 5, y]);

const STOCKS = {
  none() {},
  fixed(k, x, t, u) { P(k, k.wood, [x - 14, -1.6], [x, -t + .8], [x, u], [x - 5, u + .8], [x - 13.4, 7.4]); B(k, k.dark, x - 14.8, -1.8, 1.3, 9.4); L(k, k.light, .4, [x - 13, -1.2], [x - .4, -t + 1.2]); },
  straight(k, x, t, u) { P(k, k.wood, [x - 14, -t + .6], [x, -t + .8], [x, u - .6], [x - 6, u], [x - 13.4, 6.6]); B(k, k.dark, x - 14.8, -t + .4, 1.3, 9.6); B(k, k.light, x - 13.6, -t + .7, 13, .5); },
  tele(k, x, t) { B(k, k.dark, x - 11, -t + 1.4, 11, 2.4); P(k, k.wood, [x - 13.6, -t + .4], [x - 6, -t + .4], [x - 6.8, 1.6], [x - 10.6, 2.6], [x - 13.4, 7]); B(k, k.dark, x - 14.4, -t + .2, 1.1, 9.4); },
  skeleton(k, x, t, u) { L(k, k.dark, 1.5, [x, -t + 1.4], [x - 12.4, -t + 1.4], [x - 12.4, 6], [x - 9.6, 6], [x, u - 1]); B(k, k.dark, x - 13.4, -t + .6, 1.4, 9); },
  wire(k, x, t) { L(k, k.dark, .9, [x, -t + 1.2], [x - 11, -t + 1.2], [x - 11, 5.6]); L(k, k.dark, .9, [x, -t + 3], [x - 11, -t + 3]); },
  folded(k, x, t) { B(k, k.dark, x + 1, -t - 1.4, 13, 1.1); B(k, k.dark, x + .2, -t - 1.4, 1.4, 5); },
  sawn(k, x, t, u) { P(k, k.wood, [x - 6.6, 5.4], [x - 3.4, 7.4], [x + .6, u], [x, -t + .8], [x - 2.4, -t + 1.8]); },
  thumb(k, x, t, u) { P(k, k.wood, [x - 15, -t], [x, -t + .8], [x, u], [x - 15, 6.6]); P(k, '#10161a', [x - 5.4, -.8], [x - 1.8, -.8], [x - 3, u - .2], [x - 7, u + .6]); B(k, k.dark, x - 16, -t - .3, 1.3, 9.8); B(k, k.dark, x - 12, -t - 1.4, 7, 1.5); },
  pad(k, x, t) { B(k, k.dark, x - 5, -t + 1.4, 5, 1.8); P(k, k.dark, [x - 8, -t], [x - 5, -t], [x - 5, 5], [x - 7, 5.6]); },
  bull(k, x, t, u) { P(k, k.wood, [x - 14, -t + .2], [x + 1, -t], [x + 1, u + .6], [x - 6, u + 1.4], [x - 13.6, 5.6]); B(k, k.dark, x - 14.8, -t + .2, 1.3, 9.2); B(k, k.light, x - 13, -t + .2, 13, .6); B(k, k.dark, x - 6.4, -t + 1.8, 5, 1.6); }
};
const MAGS = {
  none() {},
  box(k, x, u, n = 8) { P(k, k.dark, [x, u], [x + 5, u], [x + 5.6, u + n], [x + .8, u + n + .2]); B(k, k.light, x + 1, u + 1.4, .5, n - 2.4); },
  curved(k, x, u, n = 10) { P(k, k.dark, [x, u], [x + 5, u], [x + 6.2, u + n * .5], [x + 8.6, u + n], [x + 4, u + n + 1], [x + 1, u + n * .55]); L(k, k.light, .4, [x + 1, u + 1.2], [x + 2.2, u + n * .5], [x + 4.6, u + n * .92]); },
  clear(k, x, u, n = 10) { P(k, '#6f8587', [x, u], [x + 5, u], [x + 6, u + n * .5], [x + 8, u + n], [x + 3.6, u + n + .8], [x + .8, u + n * .5]); for (let i = 1; i < 5; i++) L(k, '#c79a48', .7, [x + 1.4 + i * .55, u + n * i / 5], [x + 4.8 + i * .5, u + n * i / 5 - .3]); },
  stick(k, x, u, n = 12) { P(k, k.dark, [x, u], [x + 3.4, u], [x + 4.4, u + n], [x + 1, u + n + .2]); B(k, k.light, x + .9, u + 1.6, .45, n - 3); },
  drum(k, x, u, n = 5) { B(k, k.dark, x + n - 2, u - .4, 4, 2); O(k, k.dark, x + n, u + n, n); O(k, k.body, x + n, u + n, n * .72); O(k, k.dark, x + n, u + n, n * .22); for (let i = 0; i < 6; i++) O(k, k.dark, x + n + Math.cos(i * TAU / 6) * n * .47, u + n + Math.sin(i * TAU / 6) * n * .47, n * .1); },
  crate(k, x, u, n = 9) { P(k, k.dark, [x, u], [x + 13, u], [x + 12, u + n], [x + 1, u + n]); B(k, k.light, x + 1.2, u + 1.2, 10.4, .6); B(k, k.body, x + 2, u + 3, 9, n - 4.6); for (let i = 0; i < 5; i++) B(k, '#c79a48', x + 12.4 + i * .5, u - 1.4 + i * 1.3, 2.4, .8); },
  ell(k, x, u, n = 8) { P(k, k.dark, [x, u], [x + 5, u], [x + 5, u + n - 4], [x + 13, u + n - 4], [x + 13, u + n], [x, u + n]); B(k, k.light, x + 1, u + 1.4, .5, n - 2.4); B(k, k.light, x + 5.6, u + n - 3.4, 6.6, .5); },
  cell(k, x, u, n = 6) { P(k, k.body, [x, u], [x + 8, u], [x + 7.2, u + n], [x + .8, u + n]); for (let i = 0; i < 3; i++) B(k, k.glow, x + 2, u + 1 + i * (n - 1.4) / 3, 4, .8); },
  twin(k, x, u, n = 8) { MAGS.box(k, x, u, n); MAGS.box(k, x + 6, u, n); },
  top(k, x, u, n = 12, t = 4) { P(k, k.dark, [x, -t - 2.6], [x + n, -t - 2.6], [x + n, -t], [x, -t]); B(k, k.light, x + 1, -t - 2.4, n - 2, .5); for (let i = 1; i < 6; i++) B(k, '#c79a48', x + i * n / 6, -t - 1.6, .7, 1.2); },
  tank(k, x, u, n = 4, t, color = '#7a2f1d') { O(k, color, x + n, u + n, n); B(k, color, x + n, u, 9, n * 2); O(k, color, x + n + 9, u + n, n); B(k, '#c0735a', x + n, u + n * .3, 9, n * .3); B(k, k.dark, x + n + 3.6, u, 1.4, n * 2); },
  bottles(k, x, u, n = 2.6, t, color = '#7d8176') { for (const y of [0, n * 2 - .6]) { O(k, color, x + n, u + n + y, n); B(k, color, x + n, u + y, 15, n * 2); O(k, color, x + n + 15, u + n + y, n); B(k, k.light, x + n, u + y + n * .35, 15, n * .3); } B(k, k.dark, x + 6, u - .4, 1.6, n * 4); B(k, k.dark, x + 14, u - .4, 1.6, n * 4); },
  cylinder(k, x, u, n = 5, t = 4) { P(k, k.body, [x, -t + .6], [x + n * 1.5, -t + .6], [x + n * 1.5, u + .8], [x, u + .8]); for (let i = 0; i < 3; i++) B(k, k.dark, x + .8, -t + 1.7 + i * (t + u) / 3.4, n * 1.2, .7); B(k, k.light, x, -t + .6, n * 1.5, .5); }
};
const TOPS = {
  none() {},
  iron(k, a, b, t, m) { B(k, k.dark, a + 1.4, -t - 1.4, 1.5, 1.5); B(k, k.dark, m - 2.4, -t - .6, .9, 2.4); },
  handle(k, a, b, t) { P(k, k.dark, [a + 3, -t - 3.6], [b - 4, -t - 3.6], [b - 2, -t], [b - 4, -t], [b - 5.4, -t - 2], [a + 5, -t - 2], [a + 4.4, -t], [a + 2.4, -t]); },
  shroud(k, a, b, t, m) { P(k, k.body, [a + 2, -t], [a + 3.4, -t - 3], [b + 6, -t - 3], [b + 8, -t - 1.4], [b + 8, -t]); B(k, k.light, a + 3.6, -t - 3, b - a + 2.2, .5); P(k, '#10161a', [a + 5.4, -t - 1.9], [b - 1, -t - 1.9], [b - 1.6, -t - .5], [a + 4.8, -t - .5]); B(k, k.dark, b + 6, -t - 4.2, 1, 1.4); },
  scope(k, a, b, t) { B(k, k.dark, a + 4, -t - 1.6, 1.4, 1.8); B(k, k.dark, a + 12, -t - 1.6, 1.4, 1.8); tube(k, a + 3, -t - 4.4, 12, 2.8, k.dark); P(k, k.dark, [a + 14.6, -t - 5], [a + 18.4, -t - 5.6], [a + 18.4, -t - .8], [a + 14.6, -t - 1.4]); B(k, k.dark, a + .8, -t - 4.9, 2.4, 3.8); B(k, k.glass, a + 18, -t - 4.8, .7, 3.2); },
  bigscope(k, a, b, t) { P(k, k.dark, [a + 1, -t - 6], [a + 17, -t - 6.6], [a + 19, -t - 5.4], [a + 19, -t - 1.4], [a + 1, -t - 1.4]); B(k, k.light, a + 1.4, -t - 6, 15, .5); B(k, k.glass, a + 18.4, -t - 5, .8, 3); O(k, k.glass, a + 5, -t - 3.8, .8); B(k, k.dark, a + 6, -t - 1.6, 6, 1.8); },
  dot(k, a, b, t) { B(k, k.dark, a + 6, -t - 1, 6, 1.2); P(k, k.dark, [a + 6.6, -t - 4.2], [a + 11, -t - 4.2], [a + 11.6, -t - 1], [a + 6.2, -t - 1]); B(k, k.glass, a + 10.4, -t - 3.6, .8, 2.2); },
  rail(k, a, b, t, m) { for (let x = a + 1; x < b + 4; x += 1.8) B(k, k.dark, x, -t - .9, 1.1, 1); },
  aug(k, a, b, t) { B(k, k.dark, a + 5, -t - 1.4, 2, 1.6); B(k, k.dark, a + 13, -t - 1.4, 2, 1.6); tube(k, a + 2.6, -t - 3.6, 15, 2.3, k.dark); B(k, k.glass, a + 17.4, -t - 3.2, .6, 1.6); },
  screen(k, a, b, t) { P(k, k.dark, [a + 2, -t - 3.4], [a + 7.6, -t - 3.4], [a + 9, -t], [a + 2, -t]); B(k, k.glow, a + 3, -t - 2.7, 3.6, 1.6); }
};
const UNDERS = {
  none() {},
  pump(k, b, u, m) { tube(k, b, u - 2.4, m - b - 3, 2.2, k.dark); P(k, k.wood, [b + 3, u - 3], [b + 15, u - 3], [b + 14.4, u + 1.4], [b + 3.6, u + 1.4]); for (let i = 0; i < 6; i++) B(k, k.dark, b + 4.6 + i * 1.7, u - 2.2, .6, 3); },
  fore(k, b, u, m) { const e = Math.min(b + 13, m - 4); P(k, k.wood, [b, -3], [e, -2.6], [e, u - .4], [b, u]); for (let i = 0; i < 5; i++) B(k, k.dark, b + 1.6 + i * (e - b - 3) / 5, -1.8, 1.1, 2.4); },
  gl(k, b, u, m) { tube(k, b - 1, u - .4, 15, 3.8, k.body); B(k, k.dark, b + 13, u - .8, 1.6, 4.6); P(k, k.dark, [b + 2, u + 3.2], [b + 9, u + 3.2], [b + 8.4, u + 4.8], [b + 2.6, u + 4.8]); },
  flamer(k, b, u, m) { tube(k, b - 2, u - .2, 15, 2.4, k.dark); MAGS.tank(k, b, u + 2, 2.1); O(k, '#ffb34d', b + 13.6, u + 1.8, .8); },
  shotgun(k, b, u, m) { tube(k, b - 2, u - .4, 17, 2.2, k.dark); P(k, k.wood, [b + 3, u - .2], [b + 11, u - .2], [b + 10.4, u + 3], [b + 3.6, u + 3]); },
  bipod(k, b, u, m) { const x = Math.min(m - 6, b + 14); L(k, k.dark, .9, [x, u - 2], [x - 3, u + 9]); L(k, k.dark, .9, [x + 1, u - 2], [x + 4, u + 9]); UNDERS.fore(k, b, u, m); },
  vert(k, b, u, m) { UNDERS.fore(k, b, u, m); P(k, k.dark, [b + 7, u - .4], [b + 10, u - .4], [b + 10.4, u + 6.4], [b + 7.4, u + 6.4]); },
  light(k, b, u, m) { UNDERS.fore(k, b, u, m); tube(k, b + 6, u, 7, 2.2, k.dark); B(k, '#fff0b0', b + 13, u + .3, .7, 1.6); },
  lamp(k, b, u, m) { tube(k, b - 1, u - .2, 9, 3.4, k.body); O(k, '#e9e2bd', b + 8.4, u + 1.5, 1.5); }
};
/** One long arm: receiver a→b, top t, bottom u, muzzle m. */
function long(k, o) {
  const { a = -4, b = 19, t = 4, u = 2.8, m = 42, cal = 2, stock = 'fixed', mag = 'box', mx = 6.4, mn, top = 'iron', under = 'fore', tip = 'hider', gx = a + 3, barrels = 1, slope = 0 } = o;
  STOCKS[stock](k, a, t, u);
  const y = o.by ?? -1.2 - cal / 2;
  for (let i = 0; i < barrels; i++) tube(k, b - 1, y + i * (cal + .4), m - b + 1, cal, o.barrel || k.body);
  if (o.rotary) { for (let i = 0; i < 4; i++) B(k, i % 2 ? k.light : k.body, b, -3.6 + i * 1.7, m - b, 1.3); for (const x of [b + 4, b + 12, m - 3]) B(k, k.dark, x, -4.4, 1.6, 8); }
  if (o.vents) for (let x = b + 1.6; x < m - 5; x += 2.6) O(k, k.dark, x, y + cal / 2, Math.min(.8, cal * .3));
  if (o.coils) for (let x = b + 2; x < m - 3; x += 3.4) { B(k, k.dark, x, y - 1.4, 1.5, cal + 2.8); B(k, k.glow, x + 1.9, y + cal * .3, .9, cal * .4); }
  if (tip === 'hider') B(k, k.dark, m - 2.6, y - .7, 3, cal + 1.4);
  if (tip === 'brake') { B(k, k.dark, m - 4, y - 1.1, 5, cal + 2.2); B(k, '#10161a', m - 2.8, y - .5, .7, cal + 1); B(k, '#10161a', m - 1, y - .5, .7, cal + 1); }
  if (tip === 'can') tube(k, m - 11, y - .9, 12, cal + 1.8, k.dark);
  if (tip === 'cone') P(k, k.dark, [m - 5, y - .4], [m + 1, y - 2], [m + 1, y + cal + 2], [m - 5, y + cal + .4]);
  if (tip === 'emit') { P(k, k.dark, [m - 4, y - 1.4], [m, y - .4], [m, y + cal + .4], [m - 4, y + cal + 1.4]); O(k, k.glow, m + .2, y + cal / 2, 1.1); }
  if (tip === 'flame') { P(k, k.dark, [m - 5, y - .8], [m + .6, y - 1.6], [m + .6, y + cal + 1.4], [m - 5, y + cal + .6]); O(k, '#ffb34d', m + 1.2, y + cal + 1.6, 1.1); B(k, k.dark, b + 2, y + cal + 1, m - b - 3, .8); }
  if (tip === 'fork') { B(k, k.light, m - 2, y - 1.4, 6, 1); B(k, k.light, m - 2, y + cal + .4, 6, 1); O(k, k.glow, m + 3, y + cal / 2, .9); }
  UNDERS[under](k, b, u, m);
  P(k, k.body, [a, -t], [b - slope, -t], [b + 1.4, -t + 1.6 + slope * .3], [b + 1.4, u], [a + .8, u]);
  B(k, k.light, a + .4, -t, b - a - slope - .4, .7); B(k, k.dark, a + 1, u - .7, b - a, .7);
  B(k, k.dark, a + (o.port ?? 9), -t + 1.6, 6, 1.8); O(k, k.light, a + 2, 1, .5); O(k, k.light, b - 1.4, 1, .5);
  if (o.panel) B(k, k.accent || k.light, a + 1.4, -t + 1.4, 5, 1.2);
  if (o.glowBox) { B(k, k.dark, a + 2.6, -t + 1.4, 13, 3); B(k, k.glow, a + 3.4, -t + 2.2, 11.4, 1.1); }
  if (mag !== 'none') MAGS[mag](k, mx, u - .2, mn, t, o.tank);
  if (o.mag2) MAGS[o.mag2](k, o.mx2 ?? mx, u - .2, o.mn2, t);
  if (gx !== null) { grip(k, gx, u - .2, 7.4); guard(k, gx + 3.4, u); }
  TOPS[top](k, a, b, t, m);
  if (o.band) for (const x of o.band) B(k, k.accent, x, -t, 1.3, t + u);
  if (o.hoses) { L(k, '#7d3a2a', 1, [a - 1, 1], [a - 7, 6], [a + 3, 11], [b - 2, u + 1]); L(k, '#c9a23f', .7, [a - 2, 0], [a - 9, 4], [a - 4, 10]); }
  if (o.arm) { L(k, k.dark, 1.6, [a + 4, u], [a - 2, 9], [a - 12, 7]); L(k, k.light, .5, [a + 4, u], [a - 2, 9], [a - 12, 7]); }
  o.extra?.(k, o);
}
/** One sidearm, about 20 units long and drawn nearer by the plaque. */
function hand(k, o) {
  const { l = 19, t = 4.2, h = 4.4, cut = 0, g = 10, rake = 2.4, rear = 19 } = o, m = rear + l;
  if (o.revolver) {
    tube(k, rear + 7, -t + .4, l - 7, 2.2, k.body); B(k, k.dark, m - 1.4, -t - 1, 1, 1.5);
    P(k, k.body, [rear, -t], [rear + 13, -t], [rear + 13, 1.4], [rear + 1.6, 1.4]); B(k, k.light, rear + .6, -t, 12, .6);
    MAGS.cylinder(k, rear + 4.6, .2, 4.2, t - .4); P(k, k.dark, [rear - 1.4, -t - .6], [rear + 1.4, -t], [rear + .8, -t + 2]);
    if (o.lug) B(k, k.body, rear + 13, -t + 2.8, l - 14, 1.5);
    P(k, k.wood, [rear, 0], [rear + 4.6, 1], [rear + 1.8, g], [rear - 3.6, g + .4], [rear - 3, g - 3]); guard(k, rear + 5, 1.2); return;
  }
  P(k, k.dark, [rear, -.2], [m - 2, -.2], [m - 2.6, 2], [rear + .4, 2.2]);
  if (cut) { tube(k, rear + 6, -t + .7, l - 6.6, h - 1.6, k.dark); P(k, k.body, [rear, -t], [rear + 7, -t], [rear + 8, -t + h - 1.4], [m, -t + h - 1.4], [m, -t + h], [rear, -t + h]); P(k, k.body, [m - 4, -t], [m, -t], [m, -t + h], [m - 4, -t + h]); }
  else P(k, k.body, [rear, -t], [m - .8, -t], [m, -t + 1.2], [m, -t + h], [rear, -t + h]);
  B(k, k.light, rear + .4, -t, cut ? 6 : l - 1.6, .6); for (let i = 0; i < 4; i++) B(k, k.dark, rear + 1 + i, -t + 1, .45, h - 1.6);
  if (!cut) B(k, k.dark, rear + 8, -t + .8, 4.2, 1.2);
  B(k, k.dark, rear + .8, -t - .9, 1.3, 1); B(k, k.dark, m - 2, -t - .8, .9, .9);
  if (o.can) tube(k, m, -t + .2, o.can, h - .6, k.dark);
  if (o.comp) { B(k, k.dark, m, -t - .2, 3, h + .6); B(k, '#10161a', m + 1, -t + .4, .7, h - 1); }
  if (o.twin) tube(k, m - 3, -t + 2.6, 5, 1.8, k.dark);
  if (o.shroud) { tube(k, m - 1, -t + .6, o.shroud, 2.6, k.body); for (let i = 1; i < o.shroud - 1; i += 1.8) O(k, k.dark, m - 1 + i, -t + 1.9, .5); }
  if (o.lamp) { tube(k, m - 8, 1.6, 6.4, 2.2, k.dark); B(k, '#fff0b0', m - 1.6, 1.9, .5, 1.6); }
  if (o.stick) MAGS.stick(k, o.stick, 1.8, o.stickN || 9);
  P(k, k.wood, [rear + .2, 1.6], [rear + 5.2, 1.6], [rear + 5.2 - rake, g], [rear - .6 - rake, g]); B(k, k.dark, rear - .8 - rake, g - .4, 6.2, 1);
  for (let i = 1; i < 5; i++) L(k, k.dark, .3, [rear + .4 - rake * i / 5, 1.6 + (g - 2) * i / 5], [rear + 4.8 - rake * i / 5, 1.6 + (g - 2) * i / 5]);
  if (o.long) B(k, k.dark, rear - rake - .2, g + .4, 4.6, o.long);
  guard(k, rear + 5.2, 1.8); if (o.wire) { L(k, k.dark, .9, [rear, -2], [rear - 9, -2], [rear - 9, 5]); }
  if (o.band) B(k, k.accent, m - 6, -t + .8, 1.6, h - 1.4); o.extra?.(k, o);
}
/** Shoulder tube. */
function tubeArm(k, o) {
  const { a = -14, m = 40, r = 4.6, y = -1.4 } = o;
  tube(k, a, y - r, m - a, r * 2); for (const x of o.rings || [a + 8, a + 24, m - 8]) B(k, k.dark, x, y - r - .3, 1.5, r * 2 + .6);
  if (o.flare !== false) { P(k, k.dark, [a - 3, y - r - 1.4], [a + 1, y - r], [a + 1, y + r], [a - 3, y + r + 1.4]); P(k, k.dark, [m - 1, y - r - .4], [m + 3, y - r - 1.2], [m + 3, y + r + 1.2], [m - 1, y + r + .4]); }
  if (o.band) B(k, k.accent, m - 12, y - r, 2, r * 2);
  if (o.quad) for (const d of [-r * .5, r * .5]) { B(k, k.dark, m - 1, y + d - 1.5, 3.4, 3); O(k, '#0b0d0e', m + 2, y + d, 1.2); }
  if (o.sight) { B(k, k.dark, o.sight, y - r - 4, 8, 3); B(k, k.glass, o.sight + 7.4, y - r - 3.4, .7, 1.9); B(k, k.dark, o.sight + 2, y - r - 1.2, 2, 1.4); }
  if (o.drum) MAGS.drum(k, o.drum, y + r - 1, 5.4);
  if (o.stock) STOCKS[o.stock](k, a, r - 1, 2);
  if (o.round) { P(k, '#8a8f78', [m, y - 2], [m + 6, y - 1.2], [m + 9, y], [m + 6, y + 1.2], [m, y + 2]); }
  grip(k, o.gx ?? 4, y + r - .2, 8); guard(k, (o.gx ?? 4) + 3.4, y + r); if (o.fore !== false) grip(k, o.fx ?? 19, y + r - .2, 6.4, .6, k.dark); o.extra?.(k, o);
}
/** Mounted sentry: body on three legs. */
function sentry(k, o) {
  L(k, k.dark, 1.6, [8, 4], [-6, 15]); L(k, k.dark, 1.6, [10, 4], [24, 15]); L(k, k.dark, 1.6, [9, 4], [9, 15]); O(k, k.body, 9, 5, 2.6);
  P(k, k.body, [-6, -6], [20, -6], [22, -3], [22, 3], [-6, 3]); B(k, k.light, -5.6, -6, 25, .8); B(k, k.dark, -4, -3.6, 9, 4); O(k, '#c8432e', 18, -7.4, .9); B(k, k.dark, 14, -9, 5, 3); B(k, k.glass, 18.4, -8.4, .8, 1.8); O(k, k.dark, 9, 0, 1.2); o.extra(k, o);
}
/** A device held in the hand: drawn around x 33. */
const device = paint => k => paint(k, 33, 0);
const can = (k, x, y, w, h, color) => { P(k, color, [x - w / 2, y - h / 2 + 1], [x - w / 2 + 1, y - h / 2], [x + w / 2 - 1, y - h / 2], [x + w / 2, y - h / 2 + 1], [x + w / 2, y + h / 2 - 1], [x + w / 2 - 1, y + h / 2], [x - w / 2 + 1, y + h / 2], [x - w / 2, y + h / 2 - 1]); B(k, k.light, x - w / 2 + 1.2, y - h / 2 + 1, .8, h - 2); };

const pulse = o => ({ kind: long, a: -4, b: 17, t: 3.6, u: 3, m: 38, cal: 1.8, stock: 'tele', mag: 'box', mx: 7.6, mn: 5.4, top: 'shroud', under: 'gl', tip: 'none', vents: true, ...o });
const smart = o => ({ kind: long, a: -8, b: 18, t: 5, u: 3.4, m: 47, cal: 2.4, stock: 'none', mag: 'drum', mx: -7, mn: 5, top: 'none', under: 'none', tip: 'cone', gx: 7, arm: true, vents: true, ...o });
const incin = o => ({ kind: long, a: -4, b: 16, t: 4, u: 2.8, m: 40, cal: 2.8, stock: 'none', mag: 'tank', mx: 9, mn: 3.4, top: 'handle', under: 'none', tip: 'flame', vents: true, ...o });
const sniper = o => ({ kind: long, a: -4, b: 17, t: 3.2, u: 2.8, m: 52, cal: 1.7, stock: 'thumb', mag: 'box', mx: 7, mn: 5, top: 'scope', under: 'bipod', tip: 'brake', ...o });
const pumpGun = o => ({ kind: long, a: -3, b: 13, t: 3.6, u: 3.2, m: 40, cal: 2.2, stock: 'fixed', mag: 'none', top: 'iron', under: 'pump', tip: 'none', gx: null, extra: k => guard(k, 1.4, 3), ...o });
const bull = o => ({ kind: long, a: 0, b: 20, t: 4, u: 2.8, m: 38, cal: 1.8, stock: 'bull', mag: 'curved', mx: -9, mn: 8, gx: 9, port: -6, top: 'rail', under: 'fore', tip: 'hider', ...o });
const energy = o => ({ kind: long, a: -4, b: 17, t: 5, u: 3, m: 40, cal: 2.6, stock: 'pad', mag: 'cell', mx: 7, mn: 6, top: 'none', under: 'none', tip: 'emit', glowBox: true, coils: true, ...o });
const side = o => ({ kind: hand, ...o });
const thrown = paint => ({ kind: (k, o) => device(paint)(k, o)});

/** number → [palette, basis R/F/S/P, what it rests on, shape]. */
const ROWS = {
  194: ['wood', 'R', 'Ithaca 37 raccourci, crosse sciée en poignée', pumpGun({ stock: 'sawn', m: 34 })],
  195: ['white', 'S', 'carénage clair, zones noires, bandes rouges', pumpGun({ stock: 'straight', t: 4.6, m: 38, cal: 2.8, band: [15, 34], accent: '#b3402c' })],
  196: ['steel', 'S', 'lance-flammes improvisé de Sevastopol', incin({ mag: 'bottles', mx: -1, mn: 2, tank: '#8a8d80', m: 37, top: 'none', stock: 'wire' })],
  197: ['steel', 'S', 'accessoire à gaz avec veilleuse', incin({ mag: 'bottles', mx: 2, mn: 2.4, tank: '#6d7166', m: 46, cal: 2.2, top: 'none', stock: 'pad' })],
  198: ['black', 'S', 'aiguillon assemblé par Brett', { hold: { grip: [0, -1.4, 1], muzzle: [45, 0] }, kind: k => { tube(k, -10, -1.4, 48, 2.6, k.dark); for (let i = 0; i < 8; i++) B(k, '#7a5b34', -8 + i * 2, -1.8, 1.3, 3.4); B(k, k.body, 12, -3.4, 9, 6.6); B(k, '#c9a23f', 13, -2.4, 3, 4.4); L(k, '#9a4b33', .7, [21, 2], [28, 4.6], [36, 1]); B(k, k.light, 38, -2.6, 7, 1); B(k, k.light, 38, 1.4, 7, 1); O(k, '#9ad7ff', 45, -2.1, 1); O(k, '#9ad7ff', 45, 1.9, 1); } }],
  199: ['black', 'R', 'Rexim-Favor raccourci', side({ l: 15, h: 5, shroud: 8, stick: 24, stickN: 5, g: 9 })],
  200: ['wood', 'R', 'Smith & Wesson modèle 39', side({ l: 18, h: 3.8, t: 3.8, rake: 2.8 })],
  201: ['silver', 'S', 'chargeur dans la poignée, action à impulsions, accessoire halogène sous le canon', { kind: long, a: -4, b: 20, t: 4.6, u: 3, m: 36, cal: 2.4, stock: 'skeleton', mag: 'none', top: 'rail', under: 'lamp', tip: 'hider', gx: 5, vents: true, extra: k => B(k, k.dark, 2.4, 10, 5.4, 2.6) }],
  202: ['steel', 'S', 'trois modes ; tubes et câbles sortant de la crosse, compteur sur le dessus', { kind: long, a: -5, b: 20, t: 5.4, u: 3.6, m: 40, cal: 2.4, barrels: 2, by: -4, stock: 'skeleton', mag: 'drum', mx: 6, mn: 4.4, top: 'screen', under: 'gl', tip: 'flame', hoses: true }],
  203: ['silver', 'P', 'classe pistolet', side({ l: 17, h: 5.2, t: 4.6, lamp: true })],
  204: ['bronze', 'P', 'nom : pistolet de fortune', side({ l: 10, h: 3, t: 3, can: 11, g: 9, rake: 1.4 })],
  205: ['silver', 'P', 'nom : pistolets de poignet', { hold: { grip: [24, -1, 5], muzzle: [42, -3] }, kind: k => { P(k, k.wood, [18, -1], [36, -1], [38, 5], [18, 5]); for (const x of [20, 29]) B(k, k.dark, x, -1.6, 3, 7.2); for (const y of [-5, -2.4]) { tube(k, 22, y, 20, 2); B(k, k.dark, 40, y - .3, 2.4, 2.6); } L(k, k.light, .7, [24, 5], [21, 9], [30, 10], [33, 5]); } }],
  206: ['steel', 'P', 'nom : fusil repliable', pumpGun({ stock: 'folded', m: 27, a: -2, b: 11, gx: 0, extra: null })],
  207: ['steel', 'P', 'nom : lance-grenades repliable', { kind: long, a: -3, b: 15, t: 5, u: 3.4, m: 28, cal: 5, by: -4.4, stock: 'folded', mag: 'drum', mx: 5, mn: 4, top: 'none', under: 'none', tip: 'none' }],
  208: ['silver', 'P', 'nom : revolver de cow-boy', side({ revolver: true, l: 27, g: 10, t: 4 })],
  209: ['black', 'R', 'Benelli M3T Super 90', pumpGun({ stock: 'skeleton', gx: 0, m: 38, t: 4, extra: k => { for (let i = 0; i < 4; i++) B(k, '#8a2d22', -1 + i * 2.4, -1, 1.6, 3); } })],
  210: ['white', 'S', 'lance-flammes de l’expédition', incin({ stock: 'pad', mag: 'tank', mx: 7, mn: 4, tank: '#c9ccc2', m: 38, cal: 3.4, top: 'rail' })],
  211: ['black', 'S', 'bullpup', bull({ m: 41, top: 'dot', slope: 3 })],
  212: ['sand', 'R', 'Thales F90 et lance-grenades SL40', bull({ m: 42, top: 'dot', under: 'gl', mag: 'clear' })],
  213: ['black', 'R', 'Beretta 92FS Brigadier', side({ cut: 1, l: 20, h: 4.4, band: false })],
  214: ['black', 'R', 'Remington 870 raccourci', pumpGun({ stock: 'none', gx: 0, m: 30, extra: null, top: 'none' })],
  215: ['black', 'R', 'AR-15', { kind: long, a: -4, b: 14, t: 3.2, u: 2.8, m: 40, cal: 1.4, stock: 'tele', mag: 'curved', mx: 5.4, mn: 8.4, top: 'dot', under: 'vert', tip: 'hider', port: 7 }],
  217: ['white', 'S', 'bullpup', bull({ m: 36, t: 4.6, top: 'dot', mag: 'box', mn: 8, slope: 5, panel: true, accent: '#2f5f86' })],
  218: ['black', 'R', 'SilencerCo Maxim 9, silencieux intégré', side({ l: 25, h: 6, t: 5, g: 10, extra: k => { L(k, k.dark, .5, [32, -4.6], [32, .8]); B(k, k.dark, 34, -2, 8, .6); } })],
  219: ['black', 'R', 'Kel-Tec KSG', bull({ m: 37, cal: 2.2, barrels: 1, mag: 'none', under: 'pump', tip: 'none', t: 4.4, gx: 4, extra: k => tube(k, 18, 2.4, 17, 2, k.dark) })],
  220: ['olive', 'R', 'Steyr AUG', bull({ m: 42, cal: 1.5, top: 'aug', mag: 'clear', mn: 9, under: 'vert', slope: 2, t: 3.4 })],
  221: ['black', 'R', 'KRISS Vector', { kind: long, a: 0, b: 17, t: 5.4, u: 1, m: 27, cal: 2, by: -1, stock: 'folded', mag: 'stick', mx: 14, mn: 13, top: 'rail', under: 'none', tip: 'none', gx: 2, extra: k => P(k, k.body, [7, 1], [18, 1], [18, 5.4], [13, 6]) }],
  222: ['steel', 'F', 'famille M39', { kind: long, a: 0, b: 19, t: 4, u: 2.8, m: 32, cal: 2, stock: 'wire', mag: 'stick', mx: 9, mn: 12, top: 'iron', under: 'fore', tip: 'none', vents: true }],
  223: ['steel', 'S', 'fusil à plasma pulsé, alimentation de 100', energy({ stock: 'tele', m: 44, mn: 8, glow: '#7ab8ff' })],
  224: ['steel', 'S', 'famille M42A : bullpup, lunette ; fusil à verrou', bull({ m: 54, cal: 1.7, top: 'scope', mag: 'box', mn: 5, under: 'bipod', tip: 'brake', extra: k => { L(k, k.light, 1, [-4, -2], [-2, 3]); O(k, k.light, -1.8, 3.4, .9); } })],
  225: ['steel', 'F', 'famille VP70', side({ l: 18, h: 4.6, twin: false, rake: 1.6, g: 11, lamp: false, band: true, accent: '#6b7378' })],
  226: ['steel', 'S', 'deux canons', { kind: long, a: -3, b: 14, t: 4.2, u: 3.2, m: 40, cal: 2.4, barrels: 2, by: -3.6, stock: 'fixed', mag: 'none', top: 'none', under: 'fore', tip: 'none', gx: -1, extra: k => { L(k, k.light, .8, [-2, -4.2], [-4, -6]); } }],
  227: ['olive', 'F', 'famille M41A, lance-grenades', pulse({ m: 40, panel: true })],
  228: ['steel', 'F', 'famille M56', smart({ m: 45, mn: 4.6 })],
  229: ['olive', 'F', 'famille M240', incin({ m: 42, mn: 3.8, stock: 'pad' })],
  230: ['olive', 'F', 'famille M42A : bullpup, lunette', bull({ m: 50, cal: 1.7, top: 'bigscope', mag: 'box', mn: 5, tip: 'brake' })],
  231: ['black', 'F', 'famille M4A3', side({ l: 19, h: 4.2, rake: 2 })],
  232: ['steel', 'F', 'famille M240', incin({ m: 38, tank: '#4d5648' })],
  233: ['white', 'S', 'fusil de précision à lunette, 30 coups', sniper({ m: 50, mag: 'curved', mn: 8, stock: 'skeleton', top: 'bigscope' })],
  234: ['olive', 'S', 'lance-grenades à quatre types', { kind: long, a: -4, b: 14, t: 4.6, u: 3, m: 32, cal: 5, by: -4.2, stock: 'fixed', mag: 'drum', mx: 4.6, mn: 5.2, top: 'dot', under: 'none', tip: 'none' }],
  235: ['steel', 'S', 'canons rotatifs, 900 coups', { kind: long, a: -8, b: 14, t: 5.6, u: 4, m: 42, cal: 1, stock: 'none', mag: 'crate', mx: -6, mn: 10, top: 'handle', under: 'none', tip: 'none', gx: null, rotary: true }],
  236: ['olive', 'F', 'famille M41A', pulse({ stock: 'fixed', m: 36, under: 'fore' })],
  237: ['white', 'S', 'fusil Weyland-Yutani précis', { kind: long, a: -4, b: 20, t: 4.4, u: 2.6, m: 44, cal: 1.6, stock: 'skeleton', mag: 'curved', mx: 7, mn: 8, top: 'dot', under: 'fore', tip: 'brake', slope: 6 }],
  238: ['blue', 'P', 'classe fusil', { kind: long, b: 18, m: 41, stock: 'straight', mag: 'curved', mx: 6, mn: 9, top: 'handle', under: 'fore' }],
  239: ['olive', 'F', 'M41 modifié en fusil de précision', pulse({ top: 'scope', m: 48, stock: 'thumb', under: 'fore', tip: 'brake', mn: 4.4 })],
  240: ['sand', 'P', 'classe fusil de précision semi-automatique', sniper({ m: 46, stock: 'tele', mag: 'curved', mn: 6, under: 'fore', cal: 1.9 })],
  241: ['steel', 'S', 'fusil à fléchettes', { kind: long, b: 21, m: 44, cal: 3, barrels: 1, stock: 'skeleton', mag: 'top', mx: 2, mn: 14, top: 'none', under: 'vert', tip: 'cone', vents: true }],
  242: ['steel', 'S', 'pistolet-mitrailleur à fléchettes', { kind: long, a: 1, b: 20, t: 4.6, u: 2.6, m: 30, cal: 3, stock: 'wire', mag: 'top', mx: 4, mn: 12, top: 'none', under: 'vert', tip: 'cone' }],
  243: ['olive', 'P', 'nom : « ours »', { kind: long, a: -4, b: 15, t: 4.8, u: 3.4, m: 38, cal: 3.2, stock: 'straight', mag: 'drum', mx: 4.6, mn: 4.6, top: 'iron', under: 'fore', tip: 'brake' }],
  244: ['wood', 'S', 'ancien fusil gardé par des marines, canon scié', pumpGun({ stock: 'sawn', m: 28, barrels: 2, by: -3.6, under: 'none', a: -2, b: 11, cal: 2.4 })],
  245: ['steel', 'F', 'famille M37, tube alimenté coup par coup', pumpGun({ stock: 'fixed', m: 42, extra: k => { guard(k, 1.4, 3); for (let i = 0; i < 4; i++) O(k, k.dark, 17 + i * 4, -2.4, .6); } })],
  246: ['black', 'S', 'pistolet automatique Armat', side({ l: 15, h: 5.6, t: 5, stick: 26.6, stickN: 10, wire: true })],
  247: ['white', 'S', 'pistolet à rafale efficace à distance', side({ l: 24, h: 4.4, comp: true, long: 3 })],
  248: ['silver', 'S', 'gros calibre, fort recul', side({ l: 24, h: 6, t: 5.4, g: 11, band: false, comp: true })],
  249: ['bronze', 'P', 'nom : double marteau', side({ l: 17, h: 6.4, t: 5.6, twin: true, extra: k => { O(k, '#0b0d0e', 37.6, -3.6, .9); O(k, '#0b0d0e', 39.6, -1.7, .7); } })],
  250: ['olive', 'F', 'famille M41A, version lourde', pulse({ a: -5, b: 20, t: 4.4, u: 3.6, m: 46, cal: 2.6, mag: 'crate', mx: 5, mn: 8, under: 'bipod', stock: 'straight' })],
  251: ['steel', 'S', 'lance-grenades', { kind: long, a: -4, b: 13, t: 4.4, u: 3, m: 33, cal: 5.4, by: -4.4, stock: 'tele', mag: 'cylinder', mx: 3, mn: 6, top: 'iron', under: 'vert', tip: 'none' }],
  252: ['olive', 'S', 'bullpup à lunette, 15 coups', bull({ m: 46, top: 'scope', mag: 'box', mn: 5, under: 'fore' })],
  253: ['white', 'S', 'canon fileté, 30 coups', { kind: long, b: 19, m: 42, stock: 'thumb', mag: 'curved', mx: 6, mn: 9, top: 'dot', under: 'flamer', tip: 'can', slope: 3 }],
  254: ['steel', 'S', 'semi-automatique, crosse à contrepoids', pumpGun({ under: 'fore', stock: 'tele', gx: 0, m: 40, extra: k => { tube(k, -14, -1.4, 9, 1.8, k.light); tube(k, 14, .4, 22, 2, k.dark); } })],
  255: ['black', 'S', 'pistolet convertible, 27 coups', side({ l: 19, h: 4.8, long: 5, lamp: true })],
  257: ['steel', 'P', 'classe lance-flammes', incin({ stock: 'straight', m: 36, mag: 'drum', mx: 7, mn: 4.8, top: 'rail' })],
  258: ['blue', 'P', 'nom : artillerie sonique à harpon', { kind: tubeArm, m: 34, r: 4.2, sight: 6, round: true, glow: '#7fd6c8', extra: k => { for (const x of [-6, 0]) B(k, k.glow, x, -2, 3.4, 1.2); } }],
  259: ['steel', 'F', 'famille XM99', energy({ m: 42, stock: 'fixed', glow: '#7ab8ff', mn: 6 })],
  260: ['olive', 'R', 'mine directionnelle Claymore', thrown((k, x, y) => { P(k, k.body, [x - 9, y - 4], [x - 3, y - 5.4], [x + 3, y - 5.4], [x + 9, y - 4], [x + 9, y + 4], [x + 3, y + 2.6], [x - 3, y + 2.6], [x - 9, y + 4]); L(k, k.light, .6, [x - 8.6, y - 3.6], [x - 3, y - 5], [x + 3, y - 5], [x + 8.6, y - 3.6]); for (const d of [-6, 6]) { L(k, k.dark, .9, [x + d, y + 3], [x + d - 2, y + 9]); L(k, k.dark, .9, [x + d, y + 3], [x + d + 2, y + 9]); } B(k, k.dark, x - 1.6, y - 8, 3.2, 2.8); O(k, '#e24b35', x, y - 6.6, .7); for (let i = 0; i < 3; i++) B(k, k.dark, x - 5, y - 2.6 + i * 1.6, 10, .5); })],
  261: ['wood', 'R', 'Ithaca 37 raccourci de Hicks', pumpGun({ stock: 'sawn', m: 34, extra: k => { guard(k, 1.4, 3); B(k, '#8a6a3e', -3, -3.6, 1, 6.8); B(k, k.accent, 9, 1, 3, 1.2); }, accent: '#c9a23f' })],
  262: ['olive', 'F', 'M41A de Hudson', pulse({ panel: true, accent: '#c9a23f' })],
  263: ['steel', 'F', 'M56 de Vasquez', smart({ band: [2], accent: '#b3402c' })],
  264: ['black', 'F', 'VP70 de Gorman', side({ l: 18, h: 4.6, rake: 1.6, g: 11, band: true, accent: '#c9a23f' })],
  265: ['steel', 'F', 'M240 de Frost', incin({ m: 40, band: [2], accent: '#c9a23f' })],
  266: ['olive', 'S', 'M41A attaché à un M240', pulse({ under: 'flamer', m: 40, extra: k => { for (const x of [16, 27]) B(k, '#b8b39c', x, -4, 1.8, 11); } })],
  267: ['white', 'S', 'smartgun légère Weyland-Yutani', smart({ arm: false, a: -5, m: 42, mn: 4, stock: 'pad', cal: 2, tip: 'hider' })],
  268: ['olive', 'S', 'lance-roquettes portatif Armat', { kind: tubeArm, m: 38, sight: 6, band: true, accent: '#c9a23f' }],
  269: ['bronze', 'S', 'fusil lourd automatique, 200 coups', { kind: long, a: -5, b: 20, t: 5.2, u: 3.8, m: 45, cal: 2.8, stock: 'straight', mag: 'crate', mx: 4.6, mn: 8.6, top: 'handle', under: 'bipod', tip: 'brake', vents: true }],
  270: ['bronze', 'S', 'fusil de précision de type revolver', sniper({ mag: 'cylinder', mx: 5, mn: 6, m: 55, stock: 'fixed', under: 'fore', t: 4 })],
  271: ['bronze', 'S', 'railgun, tir chargé', sniper({ m: 50, cal: 3, barrels: 1, mag: 'cell', mn: 5, coils: true, tip: 'fork', glow: '#ffb765', under: 'none' })],
  272: ['white', 'S', 'canon à énergie dirigée', energy({ m: 34, cal: 4, by: -3.6, stock: 'skeleton', tip: 'cone', mn: 7, glow: '#8fe0ff', coils: false, vents: true })],
  273: ['silver', 'S', 'arme à plasma semi-automatique, surcharge', energy({ m: 37, cal: 3.4, by: -3, glow: '#c48bff', mag: 'drum', mx: 5, mn: 4.2, top: 'handle' })],
  274: ['steel', 'S', 'canon à plasma, refroidissement lent', energy({ m: 41, cal: 3.4, by: -3, glow: '#6ff0b8', stock: 'tele', extra: k => { for (let i = 0; i < 6; i++) B(k, k.light, 0 + i * 2.4, -8, 1, 3); } })],
  275: ['steel', 'S', 'fusil à chargeur, pas à tube', pumpGun({ under: 'fore', mag: 'box', mx: 5, mn: 8, stock: 'tele', gx: 0, extra: null, m: 38 })],
  276: ['bronze', 'S', 'fusil à rafales Pranali', bull({ cal: 2.6, m: 34, mag: 'drum', mx: -11, mn: 4.2, top: 'iron', t: 4.8, gx: 2 })],
  277: ['white', 'P', 'nom : canon cryogénique', energy({ m: 36, cal: 3, glow: '#bfefff', mag: 'bottles', mx: 2, mn: 2.2, tank: '#a7c4cc', tip: 'cone', coils: false })],
  278: ['white', 'F', 'famille F44', pulse({ stock: 'skeleton', m: 34, under: 'fore', mag: 'box', mn: 7, tip: 'hider' })],
  279: ['bronze', 'S', 'fusil d’assaut Pranali à cadence variable', { kind: long, b: 20, m: 42, stock: 'skeleton', mag: 'clear', mx: 6, mn: 9, top: 'iron', under: 'vert', panel: true, accent: '#d08a3a' }],
  280: ['olive', 'P', 'nom : fusil de Ripley', pulse({ under: 'shotgun', stock: 'straight', m: 41, mn: 7 })],
  281: ['sand', 'F', 'fusil à impulsions de Rain', pulse({ stock: 'skeleton', m: 33, tip: 'can', mn: 7, under: 'light', panel: true, accent: '#c9553a' })],
  282: ['bronze', 'P', 'classe lance-flammes', incin({ m: 34, cal: 4.4, by: -3.8, mag: 'tank', mn: 4.6, mx: 6, tank: '#b9772a', top: 'handle', stock: 'pad' })],
  283: ['steel', 'F', 'famille M56', smart({ m: 48, top: 'screen', glow: '#7fe08a' })],
  284: ['black', 'F', 'famille VP70, crosse étui', side({ l: 18, h: 4.6, rake: 1.6, g: 11, wire: true })],
  285: ['blue', 'S', 'grenade à décharge électrique', thrown((k, x, y) => { can(k, x, y + 1, 9, 12, k.body); for (const d of [-2.4, .4, 3.2]) B(k, '#9ad7ff', x - 4.5, y + d, 9, .9); B(k, k.dark, x - 2.4, y - 8, 4.8, 3); L(k, k.light, 1, [x + 1.6, y - 7.6], [x + 6.4, y - 5], [x + 6.6, y + 1]); })],
  286: ['olive', 'S', 'engin incendiaire portatif', thrown((k, x, y) => { can(k, x, y + 1, 12, 13, k.body); B(k, '#b3402c', x - 6, y - 1, 12, 3); B(k, k.dark, x - 5, y - 8.6, 10, 1.4); B(k, k.dark, x - 5, y - 8.6, 1.4, 4); B(k, k.dark, x + 3.6, y - 8.6, 1.4, 4); O(k, '#ffb34d', x, y + .5, 1); })],
  287: ['steel', 'P', 'nom : fusil à grappin', { kind: long, b: 18, m: 34, cal: 3, by: -3, stock: 'tele', mag: 'drum', mx: 6, mn: 3.8, top: 'dot', under: 'none', tip: 'none', extra: k => { P(k, k.light, [34, -2.2], [42, -2.2], [47, -1.5], [42, -.8], [34, -.8]); L(k, k.light, .9, [41, -2], [37, -5]); L(k, k.light, .9, [41, -1], [37, 2]); } }],
  288: ['steel', 'S', 'cocktail Molotov', thrown((k, x, y) => { can(k, x, y + 4, 8, 11, '#5a4a26'); P(k, '#5a4a26', [x - 3, y - 1], [x - 1.4, y - 5], [x + 1.4, y - 5], [x + 3, y - 1]); B(k, '#8a7a4c', x - 3, y + 2, 6, 5); P(k, '#c9c0a4', [x - 1.6, y - 5], [x + 1.6, y - 5], [x + 3.6, y - 9], [x + .6, y - 7.6], [x - 1, y - 9.4]); O(k, '#ffb34d', x + 3, y - 9.4, 1.3); })],
  289: ['silver', 'S', 'bombe tuyau', thrown((k, x, y) => { tube(k, x - 8, y - 2.4, 16, 5); B(k, k.dark, x - 10, y - 3.2, 3, 6.6); B(k, k.dark, x + 7, y - 3.2, 3, 6.6); L(k, '#b3402c', .8, [x - 2, y - 2.4], [x + 1, y - 7], [x + 6, y - 6]); B(k, '#c9a23f', x - 3, y - 2.4, 2.6, 5); })],
  290: ['blue', 'S', 'détonateur IEM', thrown((k, x, y) => { P(k, k.body, [x - 9, y + 4], [x - 6, y - 1], [x + 6, y - 1], [x + 9, y + 4]); O(k, k.dark, x, y - 1.6, 3.4); O(k, '#8fd8ff', x, y - 1.6, 1.8); for (const d of [-7, -3.5, 3.5, 7]) L(k, k.light, .7, [x + d, y + 1], [x + d * 1.2, y - 6]); B(k, k.dark, x - 9, y + 4, 18, 1.4); })],
  291: ['silver', 'P', 'classe grenade aveuglante', thrown((k, x, y) => { can(k, x, y + 1, 7, 13, k.body); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) O(k, k.dark, x - 1.4 + i * 2.8, y - 2 + j * 2.6, .8); B(k, k.dark, x - 2.4, y - 8, 4.8, 2.6); O(k, '#d9d2b4', x - 3.4, y - 7, 1.1); })],
  292: ['sand', 'S', 'carabine semi-automatique', { kind: long, b: 18, t: 3.6, m: 35, stock: 'straight', mag: 'none', top: 'iron', under: 'fore', tip: 'hider', gx: 3, extra: k => B(k, k.dark, .6, 9.8, 4.8, 3) }],
  293: ['olive', 'S', 'mine à déclenchement laser', thrown((k, x, y) => { P(k, k.body, [x - 9, y + 3], [x - 7, y - 1], [x + 7, y - 1], [x + 9, y + 3], [x + 7, y + 5], [x - 7, y + 5]); B(k, k.light, x - 7, y - 1, 14, .7); B(k, k.dark, x - 3, y - 4, 6, 3); for (const d of [-6, 0, 6]) O(k, '#e24b35', x + d, y + 1.6, .8); L(k, '#e24b35', .4, [x + 3, y - 2.6], [x + 15, y - 6]); })],
  294: ['black', 'R', 'B&T MP9', { kind: long, a: 4, b: 19, t: 4.4, u: 2.2, m: 24, cal: 2, stock: 'folded', mag: 'stick', mx: 6, mn: 12, top: 'rail', under: 'none', tip: 'none', gx: null, extra: k => { P(k, k.wood, [4.6, 2], [10, 2], [10, 9], [5.4, 9]); P(k, k.dark, [15, 2.2], [18, 2.2], [17.6, 6.6], [15.4, 6.6]); guard(k, 10, 2.2); } }],
  295: ['blue', 'P', 'nom : batterie de missiles', { kind: tubeArm, m: 28, r: 5.8, quad: true, sight: 4, glow: '#9ad7ff', extra: k => { for (const x of [-8, -2]) B(k, k.glow, x, -1.8, 4, 1); } }],
  297: ['blue', 'S', 'tire un filet électrifié', energy({ m: 32, cal: 5, by: -4.4, tip: 'cone', coils: false, stock: 'straight', glow: '#9ad7ff', extra: k => { for (let i = 0; i < 3; i++) L(k, '#9ad7ff', .4, [33, -4 + i * 2.4], [38, -5 + i * 3.2]); } })],
  298: ['silver', 'S', 'faisceau d’ultrasons dirigé', energy({ m: 30, cal: 3, coils: false, tip: 'none', stock: 'pad', glow: '#7fd6c8', extra: k => { P(k, k.dark, [28, -4], [37, -9], [38.6, 0], [37, 8], [28, 3]); for (let i = 0; i < 3; i++) L(k, k.light, .7, [30 + i * 2.6, -4.6 - i * 1.2], [30.6 + i * 2.8, 0], [30 + i * 2.6, 3.4 + i * 1.2]); } })],
  299: ['steel', 'P', 'classe pistolet', side({ l: 16, h: 5, t: 4.6, stick: false, comp: false, rake: 1.2 })],
  300: ['blue', 'P', 'classe fusil', { kind: long, b: 17, t: 3.4, m: 37, stock: 'folded', mag: 'box', mx: 6, mn: 9, top: 'rail', under: 'light', tip: 'none' }],
  301: ['sand', 'P', 'nom : outil de minage à charges', { kind: long, a: -6, b: 18, t: 5.6, u: 4, m: 32, cal: 5.4, by: -4.4, stock: 'pad', mag: 'crate', mx: 1, mn: 7, top: 'handle', under: 'none', tip: 'brake', gx: -3, band: [14], accent: '#d8b04a' }],
  302: ['olive', 'S', 'M41A au canon allongé, bipied, chargeur en L, sans lance-grenades', pulse({ m: 46, under: 'bipod', mag: 'ell', mn: 8 })],
  303: ['steel', 'S', 'fusil à plasma pulsé de 15,2 kg, alimentation de 30', energy({ a: -7, t: 6.4, u: 4.4, m: 45, cal: 4, by: -3.8, stock: 'fixed', mag: 'crate', mx: 0, mn: 7, gx: -5, top: 'handle', under: 'bipod', glow: '#7ab8ff' })],
  304: ['olive', 'S', 'lance-roquettes portatif à usage unique', { kind: tubeArm, a: -10, m: 36, r: 3.6, sight: 4, band: true, accent: '#d8b04a', fore: false }],
  305: ['steel', 'F', 'famille des smartguns', smart({ a: -6, m: 44, mag: 'crate', mx: -5, mn: 7, tip: 'brake' })],
  306: ['steel', 'F', 'famille UA 571, émetteur laser', { kind: sentry, glow: '#ff6a55', extra: k => { tube(k, 22, -4, 14, 4, k.dark); for (let i = 0; i < 4; i++) B(k, k.light, 23 + i * 3, -4.6, 1, 5.2); O(k, k.glow, 36.6, -2, 1.7); } }],
  307: ['steel', 'F', 'famille UA 571, lance-grenades', { kind: sentry, extra: k => { tube(k, 22, -5, 11, 6.4); B(k, k.dark, 32, -5.6, 2, 7.6); MAGS.drum(k, -9, 1, 4.6); } }],
  308: ['olive', 'S', 'fusil automatique précurseur du M41', { kind: long, b: 20, t: 4, m: 43, cal: 2.4, stock: 'fixed', mag: 'box', mx: 6, mn: 7, top: 'handle', under: 'gl', vents: true }],
  309: ['white', 'S', 'fusil d’assaut Weyland', { kind: long, b: 21, t: 5, m: 40, cal: 2.6, stock: 'thumb', mag: 'box', mx: 6, mn: 8, top: 'rail', under: 'fore', tip: 'brake', slope: 4, panel: true, accent: '#c9a23f' }],
  310: ['steel', 'F', 'prototype de la famille M41', pulse({ stock: 'wire', top: 'handle', m: 39, mn: 6.4 })],
  311: ['olive', 'F', 'famille M41A', pulse({ m: 37, mn: 7, top: 'dot', tip: 'hider' })],
  312: ['sand', 'F', 'famille M41A', pulse({ m: 40, stock: 'skeleton', mag: 'curved', mn: 7, tip: 'hider' })],
  313: ['olive', 'F', 'fusil et lance-flammes de Ripley', pulse({ under: 'flamer', m: 38, stock: 'none', top: 'dot', extra: k => { for (const x of [16, 27]) B(k, '#8a8d80', x, -4.4, 1.6, 11); } })],
  314: ['white', 'F', 'famille F44', pulse({ stock: 'skeleton', m: 32, under: 'vert', mag: 'box', mn: 7, top: 'handle', tip: 'hider' })],
  315: ['white', 'F', 'L36, deuxième version', { kind: long, a: -4, b: 20, t: 4.4, u: 2.6, m: 47, cal: 1.6, stock: 'skeleton', mag: 'curved', mx: 7, mn: 8, top: 'scope', under: 'vert', tip: 'can', slope: 6 }],
  316: ['silver', 'S', 'fusil à plasma', energy({ m: 43, mag: 'cell', mn: 8, stock: 'skeleton', glow: '#ff9d6a', cal: 2.2 })],
  317: ['bronze', 'S', 'fusil d’assaut Pranali', { kind: long, b: 19, m: 39, cal: 2.2, stock: 'wire', mag: 'clear', mx: 6, mn: 10, top: 'dot', under: 'fore', vents: true }],
  318: ['white', 'S', 'arme de précision à énergie dirigée', sniper({ m: 49, cal: 2.4, mag: 'cell', mn: 5, stock: 'skeleton', tip: 'emit', coils: true, glow: '#8fe0ff', under: 'none', top: 'bigscope' })],
  319: ['steel', 'F', 'famille M39', { kind: long, a: 0, b: 19, t: 4, u: 2.8, m: 31, cal: 2, stock: 'tele', mag: 'stick', mx: 9, mn: 11, top: 'dot', under: 'vert', tip: 'hider', vents: true }],
  320: ['bronze', 'S', 'pistolet-mitrailleur Pranali', { kind: long, a: 2, b: 18, t: 4.4, u: 2.6, m: 28, cal: 2.4, stock: 'wire', mag: 'curved', mx: 9, mn: 8, top: 'iron', under: 'none', tip: 'brake' }],
  321: ['steel', 'F', 'X43, deuxième version', { kind: long, a: 1, b: 20, t: 4.6, u: 2.6, m: 32, cal: 3, stock: 'tele', mag: 'top', mx: 4, mn: 13, top: 'none', under: 'light', tip: 'cone' }],
  322: ['steel', 'F', 'famille M4', side({ l: 19, h: 4.2, rake: 2, band: true, accent: '#8b9497' })],
  323: ['bronze', 'S', 'arme à énergie', energy({ m: 38, cal: 3, mag: 'twin', mx: 4, mn: 5, stock: 'fixed', glow: '#ffcf6a', tip: 'fork' })],
  324: ['olive', 'P', 'classe lance-missiles', { kind: tubeArm, a: -8, m: 30, r: 4.8, quad: true, sight: 8, drum: 8 }],
  325: ['olive', 'P', 'nom : très grosse grenade', thrown((k, x, y) => { O(k, k.body, x, y + 1, 7.4); L(k, k.dark, .7, [x - 7.2, y + 1], [x + 7.2, y + 1]); for (const d of [-3.6, 0, 3.6]) L(k, k.dark, .6, [x + d, y - 5.4], [x + d, y + 7.4]); B(k, k.dark, x - 2.6, y - 9, 5.2, 3.4); L(k, k.light, 1.1, [x + 2, y - 8.6], [x + 8, y - 6], [x + 9, y + 1]); B(k, '#c9a23f', x - 6.6, y - 2.4, 13.2, 1.2); })],
  326: ['steel', 'P', 'nom : bombe à impulsion', thrown((k, x, y) => { can(k, x, y, 16, 11, k.body); O(k, k.dark, x, y, 4); O(k, '#8fd8ff', x, y, 2.4); for (const d of [-6, 6]) B(k, k.dark, x + d - .8, y - 5.5, 1.6, 11); B(k, k.dark, x - 5, y - 7.6, 10, 1.4); B(k, k.dark, x - 5, y - 7.6, 1.2, 2.4); B(k, k.dark, x + 3.8, y - 7.6, 1.2, 2.4); })]
};
const numberOf = weapon => Number(/^weapon-(\d{3})-/.exec(typeof weapon === 'string' ? weapon : weapon?.id || '')?.[1]) || 0;
export const WEAPON_SHAPE_BASES_V188 = Object.freeze({ R: 'arme réelle', F: 'famille connue', S: 'fait lu dans une source, complété', P: 'proposition' });
/** Development ledger: number, basis and what the shape rests on. Never shown to the player. */
export const WEAPON_SHAPES_LEDGER_V188 = Object.freeze(Object.entries(ROWS).map(([number, [, basis, note]]) => Object.freeze({ number: Number(number), basis, note })));
export const hasWeaponShapeV188 = weapon => Object.hasOwn(ROWS, numberOf(weapon));
/** What a hand closes on: { grip: [x, top, bottom], muzzle: [x, y] } in the drawing's units, 'device' for a thrown object,
 * null for a mounted sentry. */
export function weaponShapeHoldV188(weapon) {
  const shape = ROWS[numberOf(weapon)]?.[3];
  if (!shape || shape.kind === sentry) return null;
  if (shape.kind === hand) { const { l = 19, t = 4.2, h = 4.4, g = 10, rear = 19 } = shape; return { grip: [rear + 1.6, 2, g - 1], muzzle: [rear + l + (shape.can || shape.shroud || 0), shape.revolver ? -t + 1.5 : -t + h / 2] }; }
  if (shape.kind === tubeArm) { const { m = 40, r = 4.6, y = -1.4, gx = 4 } = shape; return { grip: [gx + 1.4, y + r + .6, y + r + 7], muzzle: [m, y] }; }
  if (shape.kind === long) {
    const { a = -4, t = 4, u = 2.8, m = 42, cal = 2, gx = a + 3 } = shape, bore = (shape.by ?? -1.2 - cal / 2) + cal / 2;
    return { grip: gx === null ? [a - 1, -t + 2, u + 1.5] : [gx + 1.2, u + .4, u + 6.6], muzzle: [m, bore] };
  }
  return shape.hold || 'device';
}
const extents = new Map();
/** [left, top, right, bottom] of a drawing in its own units, measured once by replaying it on a counting context. */
export function weaponShapeBoundsV188(weapon) {
  const number = numberOf(weapon);
  if (!hasWeaponShapeV188(weapon)) return null;
  if (!extents.has(number)) {
    const e = [Infinity, Infinity, -Infinity, -Infinity], at = (x, y) => { e[0] = Math.min(e[0], x); e[1] = Math.min(e[1], y); e[2] = Math.max(e[2], x); e[3] = Math.max(e[3], y); };
    const none = () => {};
    drawWeaponShapeV188({ save: none, restore: none, beginPath: none, closePath: none, fill: none, stroke: none, moveTo: at, lineTo: at,
      fillRect(x, y, w, h) { at(x, y); at(x + w, y + h); }, arc(x, y, r) { at(x - r, y - r); at(x + r, y + r); } }, weapon);
    extents.set(number, Object.freeze(e));
  }
  return extents.get(number);
}
/** Draws one weapon. Origin = rear of the receiver on the bore axis, +x toward the muzzle, 1 unit = 1 px before scaling. */
export function drawWeaponShapeV188(ctx, weapon) {
  const row = ROWS[numberOf(weapon)];
  if (!ctx || !row) return false;
  const [palette, , , shape] = row, [body, light, dark, wood] = COLORS[palette];
  const k = { ctx, body, light, dark, wood, accent: shape.accent || '#b3402c', glow: shape.glow || '#5fd0e4', glass: '#6fb7c4' };
  ctx.save(); try { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; shape.kind(k, shape); } finally { ctx.restore(); }
  return true;
}
