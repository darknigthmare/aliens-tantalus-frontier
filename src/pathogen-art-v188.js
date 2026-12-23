// V188 — the Pathogen as the missions show it: black fluid (pools, runs, growth), motes and their pods, dark eruptions
// under the skin, the bag of an isolated Marine. Canvas primitives, deterministic from time and position, never stored.
// References: vases that ooze a black liquid and a drink spiked with it (Prometheus, 2012); dust-like motes that leave a
// disturbed pod, gather in the air and enter by the ear or the nose (Alien: Covenant, 2017). Shapes, colours and
// intensities are [PROPOSÉ].
const TAU = Math.PI * 2, INK = '#07080b';
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** A pool that follows the ground, thick and glossy. `grow` 0..1: it spreads after a spill. */
export function drawBlackPoolV188(ctx, { x, half, groundAt, grow = 1 }, time = 0) {
  const w = half * Math.max(.12, grow), steps = 14, seed = Math.round(x);
  const edge = i => { const t = i / steps * 2 - 1; return { px: x + t * w, body: Math.sqrt(Math.max(0, 1 - t * t)) * (1 + .22 * Math.sin(i * 1.7 + seed)) }; };
  ctx.save();
  ctx.fillStyle = INK; ctx.beginPath();
  for (let i = 0; i <= steps; i++) { const { px, body } = edge(i), y = groundAt(px) - 1 - body * 2.4 - body * .7 * Math.sin(time * 1.1 + i * .9); if (i) ctx.lineTo(px, y); else ctx.moveTo(px, y); }
  for (let i = steps; i >= 0; i--) { const { px, body } = edge(i); ctx.lineTo(px, groundAt(px) + 1 + body * (5 + 2 * hash(seed + i))); }
  ctx.closePath(); ctx.fill();
  // The only light it gives back: a cold, slow line.
  ctx.strokeStyle = 'rgba(168,190,204,.5)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < 3; i++) { const at = x + (hash(seed + i * 5) * 1.3 - .75) * w + Math.sin(time * .5 + i * 2) * 4, long = w * (.12 + .16 * hash(seed + i)); if (Math.abs(at - x) + long > w * .86) continue; const y = groundAt(at) - 1.4 + i * 1.6; ctx.moveTo(at, y); ctx.lineTo(at + long, y); }
  ctx.stroke();
  // Fingers that feel their way outwards.
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath();
  for (const side of [-1, 1]) for (let i = 0; i < 2; i++) { const reach = w + 7 + 9 * hash(seed + i + side) * (1 + .35 * Math.sin(time * .7 + i * 2 + side)), y = groundAt(x + side * w) + 1 + i * 3; ctx.moveTo(x + side * w * .8, y); ctx.quadraticCurveTo(x + side * (w + 2), y - 2, x + side * reach, y + 1); }
  ctx.stroke(); ctx.restore();
}
/** A film with fingers, from `from` over `long` towards `dir` (1 down, -1 up): the outline of a run or of a growth. */
function blackFilm(ctx, x, from, half, long, dir, seed) {
  const n = 7, step = half * 2 / n, ends = [];
  ctx.beginPath(); ctx.moveTo(x - half, from);
  for (let i = 1; i <= 6; i++) ctx.lineTo(x - half + i * half / 3, from - dir * (2 + 5 * hash(seed + i * 3)) * Number(i < 6));
  for (let i = n - 1; i >= 0; i--) {
    const mid = x - half + (i + .5) * step, centred = 1 - Math.abs(i - (n - 1) / 2) / (n / 2), reach = long * (i === 3 ? 1 : .22 + .5 * hash(seed + i * 11) * (.5 + centred)), wide = step * (.24 + .14 * hash(seed + i)), lean = Math.sin(seed + i * 2) * 4 + (dir < 0 ? (i - 3) * 5 : 0), root = from + dir * (8 + 10 * centred);
    // Each finger narrows away from the film and ends in a heavy round tip.
    ctx.quadraticCurveTo(mid + step * .5, root, mid + wide, root + dir * reach * .25); ctx.quadraticCurveTo(mid + wide * .5 + lean * .4, root + dir * reach * .6, mid + wide * .8 + lean, from + dir * reach);
    ctx.quadraticCurveTo(mid + lean, from + dir * (reach + wide * 2), mid - wide * .8 + lean, from + dir * reach); ctx.quadraticCurveTo(mid - wide * .5 + lean * .4, root + dir * reach * .6, mid - wide, root + dir * reach * .25); ctx.quadraticCurveTo(mid - step * .5, root, x - half + i * step, root);
    ends.push({ x: mid + lean, y: from + dir * reach, mid, reach, wide, i });
  }
  ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
  ctx.strokeStyle = 'rgba(160,182,196,.28)'; ctx.lineWidth = 1; ctx.lineCap = 'round'; ctx.beginPath();
  for (const end of ends) if (end.i % 2) { ctx.moveTo(end.mid - end.wide * .4, from + dir * 12); ctx.quadraticCurveTo(end.mid - end.wide * .3, from + dir * end.reach * .5, end.x - end.wide * .3, from + dir * end.reach * .9); }
  ctx.stroke(); return ends;
}
/** Black fluid that runs down a wall to the ground, heavy beads sliding down the longest runs. */
export function drawBlackFlowV188(ctx, { x, ground, height = 150 }, time = 0) {
  const top = ground - height, seed = Math.round(x) % 997;
  ctx.save();
  for (const end of blackFilm(ctx, x, top, 25, height - 4, 1, seed)) {
    if (end.reach < height * .4) continue;
    const life = (time * .16 + hash(seed + end.i)) % 1, y = top + 14 + life * (end.reach - 14), px = end.mid + (end.x - end.mid) * life * life;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(px, y, end.wide * .95, end.wide * 1.7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(190,208,218,.4)'; ctx.fillRect(px - end.wide * .5, y - end.wide * .6, 1, 2.6);
  }
  ctx.restore();
}
/** « Le noir ne coule pas. Il pousse, vers le haut. » (mission 1.1): a stain that climbs the wall, with filaments ahead. */
export function drawBlackGrowthV188(ctx, { x, ground, height = 130 }, time = 0) {
  const seed = Math.round(x) % 997;
  ctx.save();
  const ends = blackFilm(ctx, x, ground, 46, height * .66, -1, seed);
  ctx.strokeStyle = 'rgba(7,8,11,.9)'; ctx.lineCap = 'round'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (const end of ends) for (let k = 0; k < 4; k++) {
    const a = -Math.PI / 2 + (k - 1.5) * .42 + (hash(seed + end.i * 5 + k) - .5) * .3, long = height * (.12 + .16 * hash(seed + end.i + k * 7)) * (1 + .07 * Math.sin(time * .8 + end.i + k)), mx = end.x + Math.cos(a) * long * .55, my = end.y + Math.sin(a) * long * .55;
    ctx.moveTo(end.x, end.y); ctx.lineTo(mx, my); ctx.lineTo(mx + Math.cos(a - .35) * long * .45, my + Math.sin(a - .35) * long * .45); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a + .5) * long * .3, my + Math.sin(a + .5) * long * .3);
  }
  ctx.stroke(); ctx.restore();
}
/** Pods on the ground of a stretch of spores; one breathes out when somebody passes close. `near`: x of the people. */
export function drawSporePodsV188(ctx, { x0, x1, groundAt }, near = [], time = 0) {
  ctx.save();
  for (let x = Math.ceil(x0 / 118) * 118; x < x1; x += 118) {
    const at = x + hash(x) * 40 - 20, y = groundAt(at), count = 2 + Math.floor(hash(x * 3) * 3);
    if (at < x0 || at > x1) continue;
    for (let i = 0; i < count; i++) {
      const px = at + (i - count / 2) * 7, tall = 7 + hash(x + i) * 7;
      ctx.fillStyle = '#15130f'; ctx.beginPath(); ctx.ellipse(px, y - tall * .5, 4, tall * .56, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(158,144,108,.55)'; ctx.beginPath(); ctx.ellipse(px - 1.2, y - tall * .66, 1.1, tall * .24, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#3b2c22'; ctx.fillRect(px - 1.4, y - tall * 1.06, 2.8, 1.4);
    }
    if (!near.some(entry => Math.abs(entry - at) < 52)) continue;
    for (let i = 0; i < 9; i++) { const life = (time * .9 + i / 9) % 1; ctx.fillStyle = `rgba(20,19,17,${(1 - life) * .85})`; ctx.beginPath(); ctx.arc(at + Math.sin(i * 2.4 + time * 2) * (4 + life * 17), y - 12 - life * 46, 1.4 + life * 1.6, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}
/** Motes that gather and close on a face: only on someone who breathes them. */
export function drawMotesV188(ctx, { x, y }, time = 0, strength = 1) {
  ctx.save();
  for (let i = 0; i < 20; i++) {
    const life = (time * .55 + i / 20) % 1, r = 44 * (1 - life) + 3, a = i * 2.399 + time * 1.7;
    ctx.fillStyle = i % 3 ? `rgba(12,12,11,${life * .9 * strength})` : `rgba(196,200,150,${life * .8 * strength})`;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * .55, 1.5 - life * .5, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// Face frame: from the ear (0, 0), `a` towards the nose (1, 0), `b` down. From the collar up, then across the cheek.
const VEINS = [[.02, [.2, 1.18], [.26, .95], [.36, .62], [.5, .36]], [.02, [-.04, 1.15], [-.02, .85], [-.12, .5]], [.22, [.36, .62], [.16, .36], [.06, .1]], [.34, [.5, .36], [.62, .06], [.8, -.1]],
  [.34, [.5, .36], [.74, .48]], [.52, [.06, .1], [.2, -.18], [.42, -.4]], [.52, [.62, .06], [.46, -.12]], [.7, [.2, -.18], [.02, -.36]]];
const BLOTCHES = [[.1, .36, .62, .13], [.3, .16, .36, .11], [.45, .62, .08, .13], [.6, .2, -.16, .12], [.72, .74, .46, .1], [.82, .42, -.4, .12]];
/** Dark eruptions under the skin of a contaminated person. `head`: { ear, nose, facing } in world units; `level` 0..1. */
export function drawPathogenSkinV188(ctx, head, level, time = 0) {
  const unit = head ? Math.hypot(head.nose.x - head.ear.x, head.nose.y - head.ear.y) : 0;
  if (!(unit > 0) || !(level > 0)) return false;
  const ux = (head.nose.x - head.ear.x) / unit, uy = (head.nose.y - head.ear.y) / unit, f = head.facing < 0 ? -1 : 1;
  const P = (a, b) => [head.ear.x + (ux * a - uy * f * b) * unit, head.ear.y + (uy * a + ux * f * b) * unit];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const shown = VEINS.filter(([from]) => level >= from), beat = level > .95 ? .85 + .15 * Math.sin(time * 7) : 1;
  for (const [color, width] of [[`rgba(66,34,58,${.38 * beat})`, .19], [`rgba(16,10,17,${.95 * beat})`, .08]]) {
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(.55, width * unit); ctx.beginPath();
    for (const [, ...points] of shown) points.forEach(([a, b], i) => { const [x, y] = P(a, b); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(16,10,17,.92)';
  for (const [from, a, b, r] of BLOTCHES) if (level >= from) { const [x, y] = P(a, b); ctx.beginPath(); ctx.arc(x, y, r * unit * (.8 + level * .5), 0, TAU); ctx.fill(); }
  if (level > .75) { const [x, y] = P(.7, -.3); ctx.fillStyle = '#050406'; ctx.beginPath(); ctx.arc(x, y, .17 * unit, 0, TAU); ctx.fill(); }
  ctx.restore(); return true;
}
/** The moment a body gives way: black and red, ballistic, then nothing. `age` in seconds. */
export function drawPathogenBurstV188(ctx, { x, y, age }) {
  const life = age / 1.4; if (life >= 1) return;
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const a = -Math.PI * (.12 + .76 * hash(i * 3.7)), v = 90 + 170 * hash(i * 9.1), px = x + Math.cos(a) * v * age, py = y - 40 + Math.sin(a) * v * age + 240 * age * age;
    if (py > y) continue;
    ctx.fillStyle = i % 3 ? `rgba(9,8,11,${1 - life * .6})` : `rgba(92,18,20,${1 - life * .6})`; ctx.beginPath(); ctx.ellipse(px, py, 1.6 + 2.2 * hash(i), 1.2 + 1.4 * hash(i + 5), a, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
/** An isolated Marine: the transparent bag of the medical teams, closed, waiting for the dropship. Feet on `y`. */
export function drawIsolationBagV188(ctx, x, y, time = 0) {
  ctx.save();
  ctx.fillStyle = 'rgba(178,206,208,.3)'; ctx.strokeStyle = 'rgba(214,232,230,.75)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.quadraticCurveTo(x - 66, y - 24, x - 40, y - 29); ctx.quadraticCurveTo(x, y - 36, x + 42, y - 28); ctx.quadraticCurveTo(x + 64, y - 22, x + 60, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(30,38,40,.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 50, y - 15); ctx.quadraticCurveTo(x, y - 22, x + 52, y - 14); ctx.stroke();
  for (const dx of [-34, 0, 34]) { ctx.fillStyle = '#c9862c'; ctx.fillRect(x + dx - 4, y - 31, 8, 31); ctx.fillStyle = 'rgba(20,18,12,.6)'; ctx.fillRect(x + dx - 4, y - 18, 8, 3); }
  ctx.fillStyle = Math.sin(time * 5) > 0 ? '#ff7a5c' : '#6b2a20'; ctx.fillRect(x + 46, y - 26, 6, 4);
  ctx.restore();
}
// Ear and nose on the colonist sheet (cargo-survivors, 256 px cells drawn at 116), read off its frames: from the middle of
// the cell, and up from the feet.
const CIVILIAN_FACES = { idle: [[10, 188, 30, 182], [10, 196, 32, 190], [0, 192, 22, 186]], cower: [[-44, 190, -24, 178], [-48, 191, -28, 180], [-46, 190, -28, 180]] };
export function civilianHeadV188(x, feetY, pose = 'idle', facing = 1, row = 0) {
  const k = 116 / 256, f = facing < 0 ? -1 : 1, [ax, ay, bx, by] = (CIVILIAN_FACES[pose] || CIVILIAN_FACES.idle)[row % 3];
  return { ear: { x: x + f * ax * k, y: feetY - ay * k }, nose: { x: x + f * bx * k, y: feetY - by * k }, facing: f };
}
