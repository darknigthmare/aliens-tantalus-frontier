// Original side-view contact sprites. The drawings below use integer pixel
// coordinates around (32, 32). Each exposure has a pose, not a scaled bitmap.
// Index 0 = clear, 1 = outside key, 2 = shadow, 3 = body, 4 = rim, 5 = light,
// 6 = accent. Reserve a transparent gutter inside every 64 px cell.
export const XENO_TRIALS_IMPACT_CELL_V257 = 64;
export const XENO_TRIALS_IMPACT_PHASES_V257 = 8;
const cell = XENO_TRIALS_IMPACT_CELL_V257;
const phases = XENO_TRIALS_IMPACT_PHASES_V257;
const width = cell * phases;
const round = Math.round;

// Small indexed pixel pen. Bresenham edges and integer scanlines keep short
// diagonals and the single-pixel highlights sharp in every browser.
function pen() {
  const pixels = new Uint8Array(cell * cell);
  function dot(c, x, y) {
    x = round(x) + 32; y = round(y) + 32;
    if (x >= 2 && y >= 2 && x < 62 && y < 62) pixels[y * cell + x] = c;
  }
  function line(c, x, y, u, v) {
    x = round(x); y = round(y); u = round(u); v = round(v);
    const dx = Math.abs(u - x), dy = -Math.abs(v - y), sx = x < u ? 1 : -1, sy = y < v ? 1 : -1;
    let error = dx + dy;
    while (true) {
      dot(c, x, y);
      if (x === u && y === v) return;
      const twice = error * 2;
      if (twice >= dy) { error += dy; x += sx; }
      if (twice <= dx) { error += dx; y += sy; }
    }
  }
  function path(c, ...xy) {
    for (let i = 2; i < xy.length; i += 2) line(c, xy[i - 2], xy[i - 1], xy[i], xy[i + 1]);
  }
  function shape(c, ...xy) {
    let top = 30, bottom = -30;
    for (let i = 1; i < xy.length; i += 2) {
      top = Math.min(top, xy[i]); bottom = Math.max(bottom, xy[i]);
    }
    const cuts = [];
    for (let y = Math.ceil(top); y < bottom; y++) {
      cuts.length = 0;
      for (let i = 0, j = xy.length - 2; i < xy.length; j = i, i += 2) {
        const a = xy[i + 1], b = xy[j + 1];
        if ((a > y) !== (b > y)) cuts.push(xy[i] + (xy[j] - xy[i]) * (y - a) / (b - a));
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i < cuts.length; i += 2)
        for (let x = Math.ceil(cuts[i]); x < cuts[i + 1]; x++) dot(c, x, y);
    }
    path(c, ...xy, xy[0], xy[1]);
  }
  // A faceted tapered splinter with a lighter edge on the upper face.
  function shard(x, y, u, v, size, c = 3, rim = 4) {
    const d = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
    const hx = x + (u - x) * .27, hy = y + (v - y) * .27;
    const a = (v - y) * size / d, b = (x - u) * size / d;
    shape(c, x, y, hx + a, hy + b, u, v, hx - a, hy - b);
    line(rim, x, y, u, v);
  }
  function flash(x, y, r) {
    if (!r) return;
    const d = round(r / 3);
    shape(4, x - r, y, x - d, y - d, x, y - r, x + d, y - d,
      x + r, y, x + d, y + d, x, y + r, x - d, y + d);
    if (d > 1) shape(5, x - d * 2, y, x, y - d * 2, x + d * 2, y, x, y + d * 2);
    dot(5, x, y);
  }
  return { pixels, dot, line, path, shape, shard, flash };
}

// A quick asymmetric jab. The narrow back-slice stays behind as the right
// tip separates. The last two drawings are cinders, not a fading full star.
function light({ shard, flash, dot }, f) {
  const [x, left, right, rise, tail, core] = [
    [0, -13, 8, 8, 2, 5], [0, -24, 14, 15, 3, 9], [1, -26, 23, 21, 4, 10], [4, -25, 28, 23, 3, 7],
    [7, -22, 29, 24, 2, 4], [12, -18, 28, 25, 1, 2], [18, -15, 27, 24, 1, 0], [23, -12, 26, 22, 0, 0]
  ][f];
  if (f < 5) shard(x, -1, left, 4, tail, 2, 3);
  shard(x, -1, right, -5, tail, 3, 5);
  const gap = [0, 0, 2, 5, 10, 16, 20, 21][f];
  shard(-gap / 3, -gap, -rise / 3, -rise, tail, 3, 4);
  shard(gap / 2, gap, rise / 2, rise - 3, tail, 2, 4);
  if (f > 0) {
    shard(gap + 2, -gap * .62, rise, -rise * .8, tail / 2, 3, 6);
    dot(5, -rise * .65, 5 + f); dot(4, right - 4, 4 + f);
  }
  flash(x, -1, core);
}

// Ground sweep. Two curved blades turn upward at different moments. Loose
// flecks stay close to the ground, below the moving crest.
function low({ shape, path, line, flash, dot }, f) {
  const [l, x, y, h, g] = [
    [-12, 6, 2, 3, 5], [-22, 12, 0, 5, 8], [-28, 20, -6, 6, 9], [-27, 25, -11, 6, 6],
    [-20, 28, -15, 5, 4], [-6, 29, -18, 4, 0], [7, 29, -20, 2, 0], [18, 28, -22, 1, 0]
  ][f];
  const m = round((l + x) / 2), v = f < 5 ? 6 : 6 - (f - 4) * 3;
  shape(3, l, 3, m, v - h, x - 6, y + 4, x, y, x - 5, y + 9, m, v + 1);
  path(4, l + 1, 3, m, v - h, x - 6, y + 4, x, y);
  if (f < 6) {
    path(5, l + 3, 3, m, v - 1, x - 5, y + 7, x, y);
    path(6, l + 5, 9, m, v + 5, x - 5, y + 12);
  }
  if (f > 1) {
    line(4, -22 + f, 11, -13 + f, 11);
    dot(5, 2 * f, 14 - f); dot(6, 7 + 2 * f, 14);
  }
  if (g) {
    shape(4, m - g, 4, m - g * .77, -g, m + 1, 0, m + g, -3, m + g * .66, 4);
    path(5, m - g * .75, -g + 2, m, 3, m + g - 1, 0);
  }
  flash(m, 2, round(g / 2));
}

// Heavy compression and the two halves of a blunt shock front.
function heavy({ shape, path, line, shard, flash }, f) {
  const [x, r, bite, gap, core] = [
    [5, 8, 4, 0, 7], [10, 16, 6, 0, 11], [15, 21, 7, 0, 13], [19, 25, 6, 2, 10],
    [22, 28, 5, 6, 7], [24, 29, 4, 11, 3], [26, 27, 2, 15, 0], [27, 25, 1, 19, 0]
  ][f];
  for (const s of [-1, 1]) {
    const p = (s > 0 ? 0 : -2) + [0, 0, 0, 0, 0, 4, 10, 17][f], k = s * (gap + (r - gap) * .5);
    shape(2, x, gap * s, x - 4, k, p, r * s, x - 6 - bite, k, x - bite, gap * s);
    path(3, x, gap * s, x - 4, k, p, r * s);
    path(4, x - bite, gap * s, x - 5 - bite, k, p, r * s);
    if (f < 5) shard(-3, 0, -r, s * r * .57, bite * .55, 3, 4);
    shard(-gap * .55, s * (gap + 2), -r * .55, s * r, bite * .35, 3, 6);
    if (f >= 2 && f < 6) line(6, x + 3, s * (6 + gap), x + 5, s * (12 + gap));
  }
  if (core) {
    shard(-r, 1, x - 1, -2, bite, 4, 5);
    shape(5, f - core, -core * .62, f - 2, -core * .28, f + core * .23, -core * .63, f + core, 0,
      f, core * .73, f + 1, core * .22, f - core, core * .42, f - core * .5, 0);
  }
  flash(f, 0, round(core / 3));
}

// Three offset talons score parallel cuts, brushing out after the main stroke.
function special({ shard, line, flash }, f) {
  const [start, end, w, core] = [
    [-8, 2, 1, 4], [-16, 6, 2, 7], [-20, 14, 3, 9], [-20, 19, 4, 7],
    [-16, 23, 3, 5], [-9, 25, 2, 2], [1, 26, 1, 0], [14, 27, 0, 0]
  ][f];
  for (let i = -1; i <= 1; i++) {
    const l = start + Math.abs(i) * 3, r = end - Math.abs(i) * 3;
    const y = i * 9;
    shard(l, y - l * .65, r, y - r * .65, w, i ? 2 : 3, i ? 4 : 5);
    if (f > 0 && f < 7) line(6, l - 5, y - l * .65 + 5, l + 1, y - l * .65 + 1);
  }
  flash(f - 2, 0, core);
}

// Ceilings and dives inherit the strike band's rotation in the renderer.
function air({ shard, shape, path, flash }, f) {
  const [lead, curl, tail, w, core] = [
    [6, 6, -8, 2, 3], [12, 10, -16, 3, 6], [18, 15, -25, 4, 9], [23, 21, -27, 5, 9],
    [25, 24, -26, 4, 6], [27, 25, -20, 3, 3], [28, 24, -11, 2, 1], [28, 22, 6, 1, 0]
  ][f];
  for (const s of [-1, 1]) {
    const k = curl * s, x = lead - 9;
    shape(3, lead, 0, x, k * .56, x - 10, k, x - 5, k * .55, x - 4, k * .31);
    path(4, lead, 0, x, k * .56, x - 10, k);
    if (f < 7) shard(tail, k * .68, x - 3, k * .22, w * .5, 2, 6);
  }
  shard(tail, 0, lead, 0, w, 4, 5);
  flash(lead - 12, 0, core);
}

// The super is a broken octagonal pressure ring. Its second contour comes
// apart on the diagonals and changes from amber to cold violet at the tips.
function superBurst({ path, shard, flash }, f) {
  const [r, a, cut, t, core] = [
    [7, 3, 0, 9, 6], [13, 6, 0, 17, 10], [19, 8, 1, 22, 13], [23, 11, 2, 25, 14],
    [25, 12, 4, 27, 9], [27, 13, 6, 28, 5], [28, 13, 9, 28, 2], [29, 13, 12, 27, 0]
  ][f];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    path(3, cut * sx, r * sy, a * sx, r * sy, r * sx, a * sy, r * sx, cut * sy);
    path(4, cut * sx, (r - 1) * sy, a * sx, (r - 1) * sy, (r - 1) * sx, a * sy);
    if (f < 6) path(6, (a - 1) * sx, (r - 4) * sy, (r - 4) * sx, (a - 1) * sy);
    shard(cut * 2 * sx, cut * 2 * sy, t * sx, t * sy, core / 4, 3, 5);
  }
  flash(0, 0, core);
}

// Pulse impact. The leading coil flattens as the two forks branch off.
function pulse({ line, path, shard, flash, dot }, f) {
  const [x, h, tail, branch, core] = [
    [2, 6, -10, 5, 4], [4, 11, -19, 11, 7], [6, 14, -24, 16, 8], [8, 16, -25, 21, 7],
    [10, 18, -22, 25, 5], [12, 21, -15, 26, 3], [14, 23, -8, 27, 1], [15, 24, 0, 28, 0]
  ][f];
  for (const s of [-1, 1]) {
    const k = h * s, a = s > 0 ? x - 2 : x + 1;
    if (f < 6) {
      path(3, x + 4, 0, x + 3, k * .55, x, k, x - 5, k * .7, x - 7, 0);
      path(5, x + 3, 0, x + 2, k * .55, x, k - s);
      line(6, tail, 3 * s, x - 5, 3 * s);
    }
    const end = branch * s;
    if (f < 7) path(4, a, k * .46, a + 6, k * .65, a + 1, k * .8, a + 9, end);
    path(3, a - 3, k * .58, a - 12, k * .53, a - 9, k * .76, a - 18, end * .68);
    dot(5, a + 9, end); dot(6, a - 18, end * .68);
  }
  if (core) shard(tail, 0, x + 2, 0, core / 2, 3, 5);
  flash(x - 2, 0, core);
}

// Acid stretches into ligaments before breaking into tipped droplets. Each
// bead has its own launch, apex and fall. Larger drops keep a dark lower lip.
function acid({ shape, line, shard, dot }, f) {
  const [r, lift, fall, root, strand] = [
    [4, 4, 0, 0, 3], [8, 10, 0, 0, 4], [13, 16, 0, 2, 3], [17, 21, 1, 6, 2],
    [21, 23, 3, 11, 1], [24, 24, 6, 18, 0], [26, 24, 11, 23, 0], [28, 24, 18, 28, 0]
  ][f];
  function bead(x, y, size) {
    const u = x - size, v = x + size;
    shape(2, u, y, x - 1, y - size, v, y - 1, v, y + 1, x + 1, y + size + 1, u, y + size);
    line(3, u, y, v - 1, y); line(3, u, y + 1, v, y + 1);
    line(4, u + 1, y - 1, v - 1, y - 1); dot(5, u + 1, y - 1);
  }
  for (const [dx, dy, size] of [[-.88, -.57, 2], [-.28, -1, 3], [.46, -.77, 2], [.94, -.3, 3],
    [.68, .32, 1], [-.17, .46, 2], [-.64, .23, 1]]) {
    const x = dx * r, y = dy * lift + fall * (1.1 - size * .13);
    if (strand) shard(root * dx, root * dy, x, y, strand, 2, 4);
    bead(round(x), round(y), Math.max(1, size - (f > 5 ? 1 : 0)));
  }
  if (f > 1 && f < 7) {
    dot(5, -r * .9, -lift * .3 + fall);
    dot(4, r * .8, -lift * .8 + fall);
  }
  if (f < 5) {
    bead(-1, 1, [3, 5, 6, 4, 2][f]);
    bead(2, -2, [1, 2, 3, 2, 1][f]);
    dot(5, -2, 0);
  }
}

// A successful block interlocks four shield tiles. They illuminate in a
// wave, then the three outer tiles release first and shed reflected chips.
function block({ shape, path, line, shard, flash }, f) {
  const [x, h, offset, shine, kick] = [
    [-2, 6, 0, 4, 4], [0, 9, 0, 7, 9], [2, 11, 1, 9, 15], [4, 11, 2, 6, 18],
    [5, 10, 4, 4, 21], [5, 9, 6, 2, 24], [4, 8, 8, 0, 26], [2, 6, 10, 0, 27]
  ][f];
  function tile(u, v, r, bright) {
    const a = round(r / 2), b = round(r * .8);
    if (f < 5) shape(2, u, v - r, u + b, v - a, u + b, v + a, u, v + r, u - b, v + a, u - b, v - a);
    path(bright ? 4 : 3, u, v + r, u - b, v + a, u - b, v - a, u, v - r);
    if (f < 6) path(3, u, v - r, u + b, v - a, u + b, v + a, u, v + r);
    if (bright) {
      line(5, u - b + 1, v - a, u - b + 1, v + a);
      if (f < 5) {
        line(3, u - b + 3, v + a, u + b - 2, v - a);
        line(4, u - b + 5, v + a, u + b - 2, v - a + 2);
      }
    }
  }
  if (f > 0 && f < 6) {
    for (const s of [-1, 1]) tile(x + h - 1, s * (h + 5 + offset), h - 2, f === 3 || f === 4);
    if (f < 5) tile(x + h * 1.5, 0, h - 1, false);
  }
  tile(x, 0, h, f < 6);
  for (const s of [-1, 1]) {
    shard(-offset * 2, s * offset, -kick, s * (kick * .62), shine / 4, 3, 6);
    if (f > 1 && f < 7) line(4, -kick + 4, s * 3, -kick - 2, s * 4);
  }
  flash(x - h * .7, 0, shine);
}

// Parry. Two hooked blades fold away from the contact, leaving a negative
// diamond. The reflected needle travels back into the incoming strike.
function parry({ shape, path, shard, flash, line }, f) {
  const [x, r, hook, cut, needle, core] = [
    [5, 9, 1, 0, -5, 5], [8, 15, 4, 0, -13, 9], [12, 22, 9, 1, -21, 10], [15, 26, 12, 2, -26, 7],
    [18, 28, 14, 4, -29, 4], [21, 28, 16, 7, -29, 2], [23, 27, 19, 11, -28, 0], [25, 24, 21, 16, -26, 0]
  ][f];
  for (const s of [-1, 1]) {
    const u = s * x, y = r * s;
    shape(3, u, s * cut, u, y * .53, s * hook, y * .79, -s * (r * .27), y,
      s * hook, y * .63, u - 4 * s, y * .45);
    path(5, u, s * cut, u, y * .53, s * hook, y * .79, -s * (r * .27), y);
    if (f < 6) {
      path(6, s * cut, -s * x, u, 0, s * cut, s * x);
      line(4, u + s * 4, y * .3, u + s * 4, y * .6);
    }
  }
  shard(8 - cut * 1.65, cut / 3, needle, 4, core * .45, 4, 5);
  if (f < 5) shard(-1, 0, -r * .55, -r, core * .2, 3, 4);
  flash(0, 0, core);
}

// Guard break starts on the same shield facet. The zigzag opens into two
// opposed plates, then three shards per plate separate from the split edge.
function fracture({ shape, path, shard, flash, line }, f) {
  const [dx, dy, h, width, chip, core] = [
    [0, 0, 13, 10, 3, 4], [1, 0, 18, 13, 7, 7], [3, 2, 19, 13, 13, 10], [6, 4, 18, 12, 16, 7],
    [10, 6, 16, 11, 20, 4], [14, 8, 13, 9, 24, 0], [18, 11, 9, 7, 27, 0], [21, 14, 5, 4, 28, 0]
  ][f];
  for (const s of [-1, 1]) {
    const x = s * dx, y = s * -dy, r = s * h, w = s * width;
    shape(2, x, y - r, x + w, y - r * .45, x + w * .86, y + r * .51,
      x, y + r, x + w * .31, y + r * .26, x, y - r * .04, x + w * .4, y - r * .36);
    path(3, x, y - r, x + w, y - r * .45, x + w * .86, y + r * .51, x, y + r);
    path(4, x, y - r, x + w * .4, y - r * .36, x, y - r * .04, x + w * .31, y + r * .26, x, y + r);
    if (f < 6) {
      line(5, x, y - r * .04, x + w * .4, y - r * .36);
      line(3, x + w * .31, y + r * .26, x + w * .75, y + r * .17);
    }
    if (f > 0) {
      const e = chip * s;
      shard(e * .79, e * .32, e, e * .17, 3 - f / 3, 3, 4);
      shard(e * .17, -e * .73, e * .07, -e, 2, 3, 6);
      shard(e * .41, e * .64, e * .53, e * .92, 2, 2, 4);
    }
  }
  if (f < 5) shard(-17, 16, 16, -20, core / 2, 3, 5);
  flash(0, 0, core);
}

// Riposte inherits the turquoise parry stroke and cuts through it in amber.
// The return cut leads the pale after-cut by one pose.
function riposte({ shard, line, flash }, f) {
  const [a, b, r, cross, core] = [
    [-14, 4, 2, 8, 5], [-21, 13, 3, 15, 9], [-26, 21, 4, 19, 11], [-28, 27, 5, 22, 11],
    [-24, 29, 4, 25, 7], [-12, 29, 3, 27, 4], [4, 28, 2, 27, 1], [18, 27, 1, 26, 0]
  ][f];
  const cut = [0, 0, 0, 2, 6, 10, 17, 22][f];
  for (const s of [-1, 1]) {
    shard(s * cut, s * cut * .7, s * cross, s * cross * .7, r * .6, 6, 5);
    line(6, s * (cross - 6), s * (cross * .7 + 1), s * cross, s * (cross * .7 + 5));
  }
  shard(a, -a * .83, b, -b * .83, r, 3, 5);
  if (f > 0 && f < 7) {
    shard(a + 2, -a * .83 + 5, b - 5, -b * .83 + 7, r / 2, 2, 4);
    shard(a - 1, -a * .83 - 5, b - 1, -b * .83 - 4, r / 2, 3, 4);
  }
  flash(0, 0, core);
}

// One hand-picked six-ink ramp per contact. The key and the shadow are
// translucent so that even the tile interiors leave a silhouette visible.
const rows = {
  light:    [light,      0x421524, 0xa72f29, 0xff6825, 0xffba47, 0xfff9dc, 0xffdd71],
  low:      [low,        0x3d1931, 0x942936, 0xe84732, 0xff9150, 0xfff6d6, 0xffce73],
  heavy:    [heavy,      0x3e111f, 0x972121, 0xfb501e, 0xffac30, 0xfff9d9, 0xffe693],
  special:  [special,    0x3f1e12, 0xa33b17, 0xff8629, 0xffd654, 0xffffef, 0xf59739],
  air:      [air,        0x44152e, 0x9e2d51, 0xff585e, 0xffb157, 0xfffbec, 0xf585a1],
  super:    [superBurst, 0x341348, 0x941858, 0xff5b2c, 0xffb632, 0xffffeb, 0xb394ff],
  pulse:    [pulse,      0x11234b, 0x1d609f, 0x278dff, 0x7adcff, 0xedffff, 0x84aaff],
  acid:     [acid,       0x142c22, 0x3f821d, 0xa3dc29, 0xe9ff65, 0xffffdf, 0xb4ed55],
  block:    [block,      0x0a2044, 0x164376, 0x458bd8, 0x7acfff, 0xe5faff, 0x9ce5ff],
  parry:    [parry,      0x092c3b, 0x167e7b, 0x13bead, 0x63ffe4, 0xf4fffa, 0x35eaca],
  fracture: [fracture,   0x460c1e, 0x9a1a20, 0xff3823, 0xff9652, 0xfffae6, 0xffdc88],
  riposte:  [riposte,    0x34151e, 0xa6401d, 0xf98926, 0xffce56, 0xfffdeb, 0x42f7d7]
};
export const XENO_TRIALS_IMPACT_ROWS_V257 = Object.freeze(Object.keys(rows));

// Materialise exactly the same row for the browser, inspection and tests.
// Transparent cells have no hidden RGB. A four-neighbour key preserves air
// between neighbouring sparks, even on a near-white background.
export function bakeXenoTrialsImpactRowV257(kind) {
  const row = rows[kind];
  if (!Object.hasOwn(rows, kind)) throw new RangeError('Unknown impact row');
  const data = new Uint8ClampedArray(width * cell * 4);
  for (let f = 0; f < phases; f++) bakeFrame(row, f, data);
  return data;
}

function bakeFrame(row, f, data) {
  const p = pen();
  row[0](p, f);
  const pixels = p.pixels;
  for (let y = 1; y < cell - 1; y++) {
    let source = y * cell + 1, target = (y * width + f * cell + 1) * 4;
    for (let x = 1; x < cell - 1; x++, source++, target += 4) {
      let i = pixels[source];
      if (!i) {
        if (!pixels[source - 1] && !pixels[source + 1] && !pixels[source - cell] && !pixels[source + cell]) continue;
        i = 1;
      }
      const rgb = row[i];
      data[target] = rgb >> 16;
      data[target + 1] = (rgb >> 8) & 255;
      data[target + 2] = rgb & 255;
      data[target + 3] = i === 1 ? 166 : i === 2 ? 188 : 255;
    }
  }
}

function rowFor(type, contact) {
  if (type === 'parry-v208') return 'parry';
  if (type === 'guard-break') return 'fracture';
  if (type === 'block') return 'block';
  switch (contact.kind) {
    case 'super-riposte': return 'riposte';
    case 'light': case 'low': case 'heavy': case 'super': return contact.kind;
    case 'air-hit': case 'anti-air': return 'air';
    case 'projectile': return contact.style === 'acid' ? 'acid' : 'pulse';
    default: return 'special';
  }
}

// Share one 512 × 768 RGBA surface per document (1.5 MiB). Rows are uploaded
// once during loading or on first use. No decode, animation timer, request or per-hit canvas.
const sheets = new WeakMap();
function allocate(owner) {
  const height = cell * XENO_TRIALS_IMPACT_ROWS_V257.length;
  try {
    const canvas = owner.createElement ? owner.createElement('canvas') : new owner(width, height);
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx?.putImageData || !ctx.createImageData) return null;
    const sheet = { canvas, ctx, ready: 0, queued: false };
    canvas.addEventListener?.('contextrestored', () => { sheet.ready = 0; });
    return sheet;
  } catch { return null; }
}

function surface(owner) {
  if (!sheets.has(owner)) sheets.set(owner, allocate(owner));
  return sheets.get(owner);
}

function prepare(owner, sheet, index, shouldYield) {
  if (!sheet || sheet.ctx.isContextLost?.()) return false;
  if (sheet.ready & (1 << index)) return true;
  // At most one unfinished idle row. If contact arrives first, finish it in
  // place. A different contact cannot evict a partially drawn background row.
  try {
    const work = sheet.pending?.index === index ? sheet.pending
      : { image: sheet.ctx.createImageData(width, cell), frame: 0, index };
    const row = rows[XENO_TRIALS_IMPACT_ROWS_V257[index]];
    while (work.frame < phases) {
      bakeFrame(row, work.frame++, work.image.data);
      if (work.frame < phases && shouldYield?.()) {
        sheet.pending = work;
        return true;
      }
    }
    sheet.ctx.putImageData(work.image, 0, index * cell);
    sheet.ready |= 1 << index;
    if (sheet.pending === work) sheet.pending = null;
    return true;
  } catch {
    sheets.set(owner, null);
    return false;
  }
}

// Start alongside sprite loads on the native DOM canvas. At most one row
// per idle task, yielding between frames on slower devices. No match,
// actor, runtime or audio state is retained by the background work.
export function warmXenoTrialsImpactAtlasV257(ctx) {
  const owner = ctx?.canvas?.ownerDocument, view = owner?.defaultView;
  if (!view?.CanvasRenderingContext2D || !(ctx instanceof view.CanvasRenderingContext2D)) return;
  const sheet = surface(owner);
  if (!sheet || sheet.queued) return;
  const defer = work => view.requestIdleCallback ? view.requestIdleCallback(work) : view.setTimeout(work, 0);
  let index = 0;
  function schedule() {
    while (index < XENO_TRIALS_IMPACT_ROWS_V257.length && (sheet.ready & (1 << index))) index++;
    sheet.queued = index < XENO_TRIALS_IMPACT_ROWS_V257.length;
    if (sheet.queued) defer(deadline => {
      if (sheets.get(owner) !== sheet) return;
      const now = () => view.performance?.now() ?? 0;
      const start = now();
      const shouldYield = () => deadline?.timeRemaining() < 2 || now() - start >= 3;
      if (prepare(owner, sheet, index, shouldYield)) schedule();
      else sheet.queued = false;
    });
  }
  schedule();
}

// The caller applies contact translation, facing, tilt, camera and opacity.
// Canvas implementations without an image surface keep the V255 vector cues.
export function drawXenoTrialsImpactSpriteV257(ctx, type, contact, age) {
  const owner = ctx.canvas?.ownerDocument ?? globalThis.OffscreenCanvas;
  if (!owner || !ctx.drawImage) return false;
  const sheet = surface(owner);
  const index = XENO_TRIALS_IMPACT_ROWS_V257.indexOf(rowFor(type, contact));
  if (!prepare(owner, sheet, index)) return false;
  const frame = Math.min(phases - 1, Math.floor(age * phases));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sheet.canvas, frame * cell, index * cell, cell, cell, -64, -64, 128, 128);
  return true;
}
