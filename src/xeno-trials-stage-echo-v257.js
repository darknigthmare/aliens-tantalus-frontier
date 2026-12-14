// Rear-only dressing for the six original arenas. V119 owns the floor and
// backdrop, V147 owns its indicators, V211 owns the combat-driven events.
// No state accumulates here. Pausing, seeking or restarting uses the same tick.
const tau = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const finite = (v, fallback) => Number.isFinite(v) ? v : fallback;
const profiles = new Map([
  ['containment-deck', 'sample-scan', 14, ['bubbles', 'ampoules', 'manifold']],
  ['reactor-ring', 'spin-up', 17, ['heat', 'rotors', 'conduits']],
  ['hive-vault', 'sap-wave', 12, ['mycelium', 'nodes', 'sinews']],
  ['tantalus-bridge', 'orbital-transit', 19, ['moon', 'satellite', 'window-braces']],
  ['tantalus-cargo', 'winch-lift', 16, ['freight', 'hoist', 'safety-rail']],
  ['planet-surface', 'squall', 21, ['cloud-bank', 'foothills', 'wind-masts']]
].map(([stageId, event, seconds, motifs]) => [stageId, Object.freeze({
  stageId, event, periodTicks: seconds * 120, affectsCombat: false, canonExact: false,
  layers: Object.freeze(motifs.map((id, index) => Object.freeze({
    id, plane: 'behind-fighters', parallax: [.025, .105, .32][index]
  })))
})]));

export const XENO_TRIALS_STAGE_ECHO_IDS_V257 = Object.freeze([...profiles.keys()]);
export const getXenoTrialsStageEchoV257 = stageId => profiles.get(stageId) ?? null;
const smooth = x => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

export function readXenoTrialsStageEchoV257(stageId, camera, tick, reducedMotion = false) {
  const profile = getXenoTrialsStageEchoV257(stageId);
  if (!profile) return null;
  const floor = clamp(finite(camera?.floor, 453.6), 175, 550);
  const center = finite(camera?.center, 500), zoom = clamp(finite(camera?.zoom, 1), .08, 1.65);
  // Limit travel inside the painted sockets, even at the ends of long arenas.
  const pan = (reducedMotion ? 58 : 288) * Math.tanh((center - 500) * Math.sqrt(zoom) / 288);
  // Park the satellite inside its window and the hoist above its rack.
  // Keep event lighting off in reduced motion, even at the parked phase.
  const age = Math.max(0, finite(tick, 0)) % profile.periodTicks;
  const phase = reducedMotion ? .38 : age / profile.periodTicks;
  const strength = reducedMotion ? 0 : smooth((phase - .12) / .23) * smooth((.85 - phase) / .25);
  return { stageId, event: profile.event, phase, strength, reducedMotion, floor, affectsCombat: false,
    layers: profile.layers.map(layer => ({ ...layer, offsetX: pan === 0 ? 0 : -pan * layer.parallax })) };
}

function box(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function disc(ctx, color, x, y, w, h = w) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, tau); ctx.fill();
}
function stroke(ctx, color, width, ...points) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.stroke();
}
function glow(ctx, x, y, radius, rgb, opacity) {
  const gradient = ctx.createRadialGradient?.(x, y, 0, x, y, radius);
  if (!gradient?.addColorStop) return;
  gradient.addColorStop(0, 'rgba(' + rgb + ',' + opacity + ')');
  gradient.addColorStop(1, 'rgba(' + rgb + ',0)');
  box(ctx, gradient, x - radius, y - radius, radius * 2, radius * 2);
}

// A complete assay sweeps three flasks behind the pressure readouts.
function containment(ctx, plane, p, power) {
  if (plane === 2) {
    for (const x of [116, 884]) {
      stroke(ctx, '#050f15', 15, x, 96, x, 301, x + 34, 337, x + 34, 405);
      stroke(ctx, '#305057', 2, x - 4, 96, x - 4, 301, x + 30, 337, x + 30, 405);
      for (const y of [138, 214, 285]) {
        box(ctx, '#21393d', x - 11, y, 22, 9); box(ctx, '#658787', x - 9, y, 18, 1);
      }
    }
    return;
  }
  for (const [i, x] of [272, 502, 734].entries()) {
    if (plane === 0) {
      glow(ctx, x, 190, 100, '47,223,190', .14 + .13 * power);
      for (let j = 0; j < 14; j++) {
        const t = (j * .381 + p * 2 + .17 * i) % 1;
        disc(ctx, '#9ff7e168', x + Math.sin(j * 7 + p * tau) * 46, 261 - t * 145, .8 + j % 3 * .3);
      }
      continue;
    }
    const t = (p - .09 * i) / .58;
    const scan = power * smooth(t * 5) * smooth((1 - t) * 5);
    const y = 126 + 124 * smooth(t);
    box(ctx, '#091e2485', x - 26, 125, 52, 127);
    for (const j of [-1, 1]) {
      box(ctx, '#a8eee438', x + 24 * j, 129, 2, 120);
      box(ctx, '#3e7f7970', x + 18 * j, 129, 1, 120);
    }
    for (const end of [122, 250]) {
      disc(ctx, '#092126', x, end, 30, 6);
      disc(ctx, '#93b8ac7d', x, end - 2, 29, 2);
    }
    for (let n = 0; n < 10; n++) box(ctx, '#a4c9bc87', x - 20, 141 + n * 10, n % 5 ? 4 : 9, 1);
    if (scan) {
      glow(ctx, x, y, 48, '80,249,204', .36 * scan);
      box(ctx, 'rgba(169,255,232,' + scan * .75 + ')', x - 32, y, 64, 2);
    }
  }
}

function reactor(ctx, plane, p, power) {
  if (plane === 2) {
    for (const x of [52, 948]) {
      const d = x < 500 ? 1 : -1;
      for (const [width, color] of [[22, '#180e0b'], [16, '#593522'], [3, '#906043']])
        stroke(ctx, color, width, x - d * 170, 275, x, 275, x + d * 47, 322, x + d * 47, 398);
      for (const y of [333, 374]) box(ctx, '#2a1c17', x + d * 47 - 14, y, 28, 10);
    }
    return;
  }
  for (const x of [264, 736]) {
    if (plane === 0) {
      glow(ctx, x, 219, 102, '246,103,36', .16 + power * .23);
      for (let i = 0; i < 9; i++) box(ctx, '#f2944c66', x - 55 + 13 * i, 217, 5, 20);
      continue;
    }
    const a = tau * (p + 2 * smooth((p - .15) / .64)) * (x < 500 ? 1 : -1);
    disc(ctx, '#191515', x, 219, 49);
    disc(ctx, '#7b4e32', x, 219, 46);
    disc(ctx, '#281815', x, 219, 43);
    glow(ctx, x, 219, 43, '255,125,53', .46 + .45 * power);
    for (let n = 0; n < 10; n++) {
      const u = a + n * tau / 10;
      stroke(ctx, '#201819', 9, x, 219, x + Math.cos(u) * 35, 219 + Math.sin(u) * 35);
      stroke(ctx, '#a7653d', 1, x, 219, x + Math.cos(u + .13) * 36, 219 + Math.sin(u + .13) * 36);
    }
    disc(ctx, '#503322', x, 219, 13); disc(ctx, '#1e1412', x, 219, 9);
    disc(ctx, '#c48555', x, 219, 3);
  }
}

function hive(ctx, plane, p, power) {
  for (const d of [-1, 1]) {
    const x = 500 + d * 364;
    if (plane === 0) {
      glow(ctx, x, 255, 111, '129,78,173', .19 + .24 * power);
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(x + i * 11, 161);
        ctx.quadraticCurveTo(x - d * 66, 248, x + i * 17, 331);
        ctx.strokeStyle = '#a580ab46'; ctx.lineWidth = 1.5; ctx.stroke();
      }
    } else if (plane === 1) {
      for (let n = 0; n < 6; n++) {
        const px = x + Math.cos(n * 2.5) * 29;
        const y = 176 + 25 * n, pulse = Math.pow((1 + Math.cos(tau * (p - n * .084 - .23))) * .5, 8);
        disc(ctx, '#160f1c', px, y, 14, 19);
        disc(ctx, '#503749', px, y, 10, 15);
        disc(ctx, '#956478', px - 4, y - 6, 2, 5);
        glow(ctx, px, y, 23, '248,166,118', .12 + .68 * pulse * power);
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const end = x + d * (70 + k * 15);
        ctx.beginPath(); ctx.moveTo(end, 361);
        ctx.bezierCurveTo(end - d * 85, 303, end + d * 60, 158, x - d * 59, 78);
        ctx.strokeStyle = '#120e1acc'; ctx.lineWidth = 11; ctx.stroke();
        ctx.strokeStyle = '#74557a8a'; ctx.lineWidth = 1.5; ctx.stroke();
      }
    }
  }
}

function bridge(ctx, plane, p, power) {
  if (plane === 0) {
    for (let i = 0; i < 50; i++)
      box(ctx, i % 3 ? '#a0cddd7c' : '#e3f5f7aa', 88 + i * 127 % 831, 110 + i * 59 % 232, 1.2, 1.2);
    const rim = ctx.createRadialGradient?.(674, 253, 0, 674, 253, 109);
    if (rim?.addColorStop) {
      rim.addColorStop(0, '#122231'); rim.addColorStop(.81, '#1c425c'); rim.addColorStop(1, '#82bec8');
    }
    disc(ctx, rim?.addColorStop ? rim : '#38647c', 674, 253, 109);
    disc(ctx, '#07111df2', 658, 269, 99);
    glow(ctx, 747, 175, 59, '116,217,231', .21);
  } else if (plane === 1) {
    // Transit begins and ends beyond the viewport, with no wrap in view.
    const x = -205 + 1410 * p, y = 284 - 104 * p - 20 * Math.sin(tau * p);
    stroke(ctx, '#7a969d', 3, x - 66, y, x + 66, y);
    for (const side of [-1, 1]) {
      const left = x + side * 42 - 24;
      box(ctx, '#5d878f', left, y - 10, 48, 20);
      for (let i = 0; i < 6; i++) box(ctx, '#183749', left + 1 + 8 * i, y - 9, 7, 18);
      box(ctx, '#68b2c2', left, y, 48, 1);
    }
    box(ctx, '#243c47', x - 10, y - 19, 20, 36);
    box(ctx, '#b1cdd0', x - 7, y - 18, 5, 31);
    box(ctx, '#537483', x - 14, y - 10, 28, 4);
    glow(ctx, x + 63, y - 8, 22, '161,245,244', .54 * power);
  } else {
    for (const side of [-1, 1]) {
      const x = 500 + 313 * side;
      for (const [color, w] of [['#030910', 18], ['#10202a', 11], ['#35505b', 1]])
        stroke(ctx, color, w, x, 89, x + side * 52, 328, x + side * 30, 435);
      for (let i = 0; i < 4; i++) box(ctx, '#55919e80', x + (37 + i * 2) * side - 6, 260 + i * 8, 12, 2);
    }
  }
}

function container(ctx, x, y, color) {
  box(ctx, '#100f10', x, y, 106, 60);
  box(ctx, color, x + 4, y + 4, 98, 51);
  for (let i = 0; i < 10; i++) {
    box(ctx, '#0e101373', x + 8 + i * 9, y + 7, 5, 45);
    box(ctx, '#e3c79c32', x + 13 + i * 9, y + 7, 1, 45);
  }
  box(ctx, '#b99461', x + 4, y + 3, 98, 2);
  box(ctx, '#1c2224', x + 7, y + 12, 25, 13);
  box(ctx, '#b8bfaf', x + 11, y + 15, 17, 2);
  box(ctx, '#718083', x + 11, y + 20, 10, 2);
}

function cargo(ctx, plane, p, power) {
  if (plane === 0) {
    for (const x of [71, 180, 735, 844]) {
      container(ctx, x, 301, '#413d33');
      if (x === 71 || x === 844) container(ctx, x, 240, '#28404a');
    }
  } else if (plane === 1) {
    const travel = smooth((p - .20) / .32) - smooth((p - .73) / .25);
    const x = 362 + 237 * travel, y = 298 - 125 * power;
    box(ctx, '#131719', 0, 108, 1000, 13);
    box(ctx, '#615442', 0, 112, 1000, 3);
    for (const dx of [-33, 33]) {
      stroke(ctx, '#9a886c', 2, x + dx, 127, x + dx, y);
      stroke(ctx, '#4e4842', 2, x + dx + 6, 127, x + dx + 6, y);
    }
    box(ctx, '#3e3430', x - 64, 105, 128, 26);
    for (let i = 0; i < 8; i++) stroke(ctx, '#c88d47', 6, x - 60 + i * 15, 124, x - 53 + i * 15, 112);
    box(ctx, '#9d7040', x - 57, y - 5, 114, 9);
    container(ctx, x - 53, y, '#75422e');
  } else {
    for (let x = -145; x < 1160; x += 141) {
      box(ctx, '#1c1816', x, 344, 7, 65);
      box(ctx, '#5e5242', x, 344, 2, 65);
      box(ctx, '#d19e53', x - 1, 343, 9, 3);
    }
    for (const y of [349, 374]) {
      box(ctx, '#050809', -110, y, 1220, 5);
      box(ctx, '#857258', -110, y, 1220, 1);
    }
  }
}

function planet(ctx, plane, p, power) {
  if (plane === 0) {
    const front = 1680 * p - 340;
    for (let j = 0; j < 11; j++) {
      const x = front + j * 40 - 200, y = 201 + Math.sin(j * 2) * 17;
      disc(ctx, '#34434125', x, y, 95, 32);
      stroke(ctx, '#b5cfc335', 1, x, y + 14, x - 34, y + 92);
    }
    glow(ctx, front, 279, 206, '175,212,186', power * .16);
  } else if (plane === 1) {
    ctx.fillStyle = '#142628b8';
    ctx.beginPath(); ctx.moveTo(-65, 422);
    for (let x = -65; x < 1110; x += 19) {
      const y = 374 + 33 * Math.cos((x - 490) / 127) + Math.sin(x * 3) * 6 + Math.sin(x * .047) * 8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1110, 422); ctx.closePath(); ctx.fill();
  } else {
    for (const x of [154, 856]) {
      const y = x < 500 ? 218 : 249;
      for (const d of [-1, 1]) stroke(ctx, '#101b1c', 1.5, x, y + 17, x + 70 * d, 420);
      box(ctx, '#11201e', x - 4, y, 8, 213);
      box(ctx, '#879d85', x - 4, y, 1, 213);
      box(ctx, '#091315', x - 13, y + 15, 26, 6);
      glow(ctx, x, y, 16, '214,230,169', .28);
      box(ctx, '#d1dea9', x - 2, y - 4, 4, 5);
      let tip = y + 8;
      const dx = 6 + 4 * power;
      for (let n = 0; n < 6; n++) {
        const dy = 4 - 3 * power + Math.sin(n * 1.4 - tau * 4 * p) * 1.35;
        stroke(ctx, n % 2 ? '#d1b47c' : '#87452d', 11 - n, x + n * dx, tip,
          x + (n + 1) * dx, tip + dy);
        tip += dy;
      }
    }
  }
}

const paintings = new Map([
  ['containment-deck', containment], ['reactor-ring', reactor], ['hive-vault', hive],
  ['tantalus-bridge', bridge], ['tantalus-cargo', cargo], ['planet-surface', planet]
]);

export function drawXenoTrialsStageEchoV257(ctx, view) {
  const paint = paintings.get(view?.stageId);
  if (!ctx || !paint) return false;
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(0, 94, 1000, view.floor - 114);
    ctx.clip();
    ctx.beginPath();
    // Scale only the scenery band. Neither HUD nor floor follows this transform.
    ctx.translate(0, 94);
    ctx.scale(1, (view.floor - 114) / 339.6);
    ctx.translate(0, -94);
    for (const [i, layer] of view.layers.entries()) {
      ctx.save();
      try {
        ctx.translate(layer.offsetX, 0);
        ctx.globalAlpha = i === 1 ? .87 : .74;
        paint(ctx, i, view.phase, view.strength);
      } finally { ctx.restore(); }
    }
  } finally { ctx.beginPath(); ctx.restore(); }
  return true;
}
