import { EXPEDITIONS_PASS14, frontViewPass14, decideFrontPass14 } from './fronts-pass14.js';

const expeditions = Object.entries(EXPEDITIONS_PASS14);
const colors = {
  reef: ['#074960', '#63e5e8'], ward: ['#333647', '#b8cfff'], yard: ['#4d3325', '#ffb568'],
  grove: ['#264937', '#cbea9f'], wreck: ['#41345c', '#d2bcff'], temple: ['#314453', '#b3e9ff'],
  ferry: ['#0d483e', '#84f0c1'], acheron: ['#473834', '#edb480'], fury: ['#592721', '#ff986e'],
  sevastopol: ['#3c314b', '#dec6ff']
};

// Vector top strip. The board below contains the exact columns used by
// the simulation. Every line and marker follows the current journal.
function draw(canvas, v) {
  const c = canvas.getContext('2d');
  if (!c) { canvas.hidden = true; return; }
  const [shade, ink] = colors[v.zone], dark = '#071318', gold = '#ffca72', coral = '#ff8e80';
  const box = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  const ring = (x, y, r, color, width = 1, start = 0, end = 7) => {
    c.beginPath(); c.arc(x, y, r, start, end); c.lineWidth = width; c.strokeStyle = color; c.stroke();
  };
  const line = (pts, color, width = 1, fill = false) => {
    c.beginPath(); c.moveTo(...pts[0]);
    for (const p of pts.slice(1)) c.lineTo(...p);
    if (fill) { c.closePath(); c.fillStyle = color; c.fill(); }
    else { c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  };
  const diamond = (x, y, r, color) => line([[x-r, y], [x, y-r], [x+r, y], [x, y+r]], color, 1, true);
  const cap = v.board ? 126 : 336;
  const tint = c.createLinearGradient(0, 0, 0, cap);
  tint.addColorStop(0, dark); tint.addColorStop(.78, shade); tint.addColorStop(1, dark);
  box(0, 0, 840, 336, dark); box(0, 0, 840, cap, tint);
  c.save(); c.beginPath(); c.rect(0, 0, 840, cap); c.clip();
  c.translate(0, (cap - 126) / 2);
  const scatter = (i, j) => Math.abs(Math.sin(i * 81.79 + j * 127.5) * 9823) % 1;
  for (let i = 0; i < 160; i++) {
    const size = 1 + scatter(i, 1) * 2;
    box(840 * scatter(i, 2), 340 * scatter(i, 3) - 110, size, size, ink + '72');
  }
  if (v.zone === 'reef' || v.zone === 'acheron' || v.zone === 'temple' || v.zone === 'grove') {
    const ice = v.zone === 'temple', forest = v.zone === 'grove';
    for (let j = 0; j < 4; j++) {
      const trail = [[-3, 250]];
      for (let x = -3; x < 865; x += 12) {
        const y = 22 + 18 * j + scatter(x, j) * 35 + 13 * Math.sin(x / 55 + j);
        trail.push([x, y]);
        if (forest) {
          const h = 38 + scatter(j, x) * 88;
          line([[x - 12, y], [x + 4, y - h], [x + 15, y]], j < 2 ? '#325748' : '#142e2b', 1, true);
          line([[x + 4, y - h], [x - 2, y - 2]], ink + '66');
        }
      }
      trail.push([864, 250]);
      line(trail, j < 2 ? shade : dark, 1, true);
      line(trail, ink + (ice ? 'aa' : '48'), 1.5);
    }
    if (v.zone === 'reef') {
      for (let i = 0; i < 5; i++) ring(234, 59, 30 + 19 * i, ink + '75', 1.5, -.62, .62);
      line([[335, 58], [770, -55], [811, 126]], ink + '20', 1, true);
      line([[206, 49], [273, 47], [325, 58], [273, 70], [202, 65], [182, 76], [186, 43]], dark, 1, true);
      box(242, 38, 27, 10, dark); box(244, 35, 2, 6, ink);
      for (let i = 0; i < 4; i++) box(255 + 10 * i, 54, 6, 4, ink);
      ring(324, 58, 5, gold, 4);
      for (let i = 0; i < 3; i++) ring(647, 51, 15 + i * 9, gold + 'aa', 2);
    } else if (ice) {
      for (let i = 0; i < 18; i++) ring(429, 133, 121 - 5.8 * i, i % 3 ? dark : ink, 6, Math.PI, 2 * Math.PI);
      box(403, 78, 51, 48, dark); box(405, 78, 2, 48, gold); box(428, 78, 3, 48, ink);
      for (let i = 0; i < 68; i++) {
        const x = scatter(i, 4) * 840, y = scatter(i, 7) * 300 - 100;
        line([[x, y], [x - 15, y + 6]], ink + '66');
      }
    } else if (forest) {
      for (let j = 0; j < 3; j++) {
        const x = 218 + 202 * j, y = j === 1 ? 12 : 36;
        const state = v.flags[['past', 'pain', 'chorus'][j]];
        const color = state === 'attuned' ? ink : state === 'severed' ? coral : gold;
        box(x - 13, y, 26, 125, dark); box(x - 2, y + 14, 4, 110, color);
        diamond(x, y + 16, 12, color); ring(x, y + 16, 21, color, 1.5);
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const x = 53 + i * 68, y = 10 + 70 * scatter(i, 4);
        box(x, y, 23, 108, dark); box(x, y, 2, 100, shade); box(x, y + 6, 7, 3, gold);
      }
      for (let j = 0; j < 4; j++) ring(423, 67, 128 + j * 26, ink, 2, .1, 3.04);
    }
  } else if (v.zone === 'yard' || v.zone === 'fury') {
    for (let i = 0; i < 11; i++) {
      const x = 6 + i * 82;
      box(x, -105, 18, 320, dark); box(x + 2, -105, 2, 320, ink + '66');
      line([[x + 17, -9], [x + 82, 59]], dark, 12);
      box(x + 13, 24, 63, 6, dark); box(x + 17, 24, 50, 3, ink);
      const y = 55 + 25 * scatter(i, 4);
      box(x + 20, y, 53, 90, dark); box(x + 30, y + 12, 28, 9, v.zone === 'yard' ? gold : coral);
      for (let j = 0; j < 5; j++) box(x + 30, y + 28 + j * 5, 30, 3, shade);
    }
    box(0, 95, 840, 25, dark);
    for (let i = 0; i < 32; i++) ring(i * 28, 108, 8, ink + '99', 2);
  } else if (v.zone === 'ward' || v.zone === 'ferry') {
    const hospital = v.zone === 'ward';
    for (let i = 0; i < 9; i++) {
      const x = i * 96;
      box(x, -80, 86, 275, dark); box(x + 4, -80, 2, 275, ink + '68');
      box(x + 14, 5, 58, 5, i % 3 === 0 ? gold : ink);
      for (let j = 0; j < 3; j++) {
        const y = 20 + (j - 1) * 116;
        box(x + 15, y, 56, 94, shade); box(x + 18, y + 3, 50, 87, dark);
        box(x + 23, y + 7, 40, 55, hospital ? '#5f7487' : i % 3 === 0 ? '#289564' : '#264e4c');
        box(x + 26, y + 11, 32, 12, ink + '66');
        for (let k = 0; k < 6; k++) box(x + 23 + 7*k, y + 75, 4, 7, k < 2 ? ink : shade);
      }
    }
    if (hospital) { box(373, 16, 105, 98, dark); box(411, 27, 26, 76, coral); box(386, 52, 76, 26, coral); }
  } else {
    for (let i = 0; i < 18; i++) {
      const x = scatter(i, 4) * 814, y = scatter(i, 5) * 195 - 22;
      line([[x, y], [x + 9, y - 8], [x + 26, y + 6], [x + 12, y + 12]], dark, 1, true);
      line([[x, y], [x + 9, y - 8], [x + 26, y + 6]], ink + '88');
    }
    if (v.zone === 'wreck') {
      for (let j = 0; j < 8; j++) ring(402, -323, 397 + 4 * j, j % 3 ? dark : ink, 4, .93, 2.21);
      for (let j = 0; j < 19; j++) box(260 + j * 16, 89 - (j - 9) ** 2 * .33, 4, 4, gold);
    } else {
      ring(343, 73, 69, dark, 26); ring(343, 73, 79, ink, 2); ring(343, 73, 59, ink, 2);
      box(185, 56, 291, 33, dark); box(215, 58, 260, 2, ink);
      for (let j = 0; j < 8; j++) box(238 + j * 27, 70, 16, 4, gold);
      for (let j = 0; j < 5; j++) ring(547, 71, 9 + 11 * j, ink, 2, -.6, .6);
    }
  }
  c.restore();
  for (let y = 0; y < cap; y += 4) box(0, y, 840, 1, '#00000032');
  const b = v.board;
  if (!b) { box(0, 332, 840 * v.index / v.count, 4, ink); return; }
  const turn = b.trail.length - 1, step = 725 / b.columns.length;
  const Y = lane => 164 + 64 * lane, X = x => x === -1 ? 52 : 100 + (x + .5) * step;
  for (let lane = 0; lane < 3; lane++) {
    box(0, Y(lane) - 28, 840, 56, ink + (lane === b.lane ? '17' : '08'));
    box(0, Y(lane), 840, 1, ink + '52');
  }
  for (const [x, col] of b.columns.entries()) {
    if (x === turn) {
      box(X(x) - step / 2 + 1, 132, step - 2, 194, gold + '23');
      c.strokeStyle = gold; c.lineWidth = 2; c.strokeRect(X(x) - step / 2 + 2, 134, step - 4, 190);
    }
    for (const [k, cell] of [...col].entries()) {
      const y = Y(k), a = X(x);
      c.globalAlpha = x >= turn ? 1 : .22;
      if (cell === '*') { diamond(a, y, 18, ink); diamond(a, y, 9, dark); }
      else if (cell === '#') {
        line([[a - 14, y - 14], [a + 14, y + 14]], coral, 7);
        line([[a + 14, y - 14], [a - 14, y + 14]], coral, 7);
      } else if (cell === '+') { box(a - 16, y - 4, 32, 8, '#8ceb8b'); box(a - 4, y - 16, 8, 32, '#8ceb8b'); }
      else ring(a, y, 5, ink + '7a', 2);
    }
  }
  c.globalAlpha = 1;
  line(b.trail.map((k, i) => [X(i - 1), Y(k)]), gold, 3);
  const x = X(turn - 1), y = Y(b.lane);
  line([[x - 19, y - 18], [x + 23, y], [x - 19, y + 18], [x - 12, y]], v.failed ? coral : gold, 1, true);
}

function view(save, id, lang) {
  const state = frontViewPass14(save, id, lang);
  const b = state.board;
  if (!b || state.failed) return state;
  const en = lang === 'en';
  const key = en ? { '.': 'clear', '#': 'danger', '*': 'beacon', '+': 'repair' }
    : { '.': 'libre', '#': 'danger', '*': 'balise', '+': 'réserve' };
  const next = b.trail.length - 1;
  state.chartText = (en ? 'Top to bottom. ' : 'De haut en bas. ') +
    b.columns.slice(next).map((col, i) => (en ? 'Column ' : 'Colonne ') + (next + i + 1) + ', ' +
      [...col].map(k => key[k]).join(', ')).join('. ');
  return state;
}

export const expeditionsPass14 = {
  panel: 'fronts-pass14', height: 336, heading: t => t('Expéditions après l’Acte V', 'Expeditions after Act V'),
  names: Object.fromEntries(expeditions.map(([id, route]) => [id, route.name])),
  scores: [...new Set(expeditions.flatMap(([, route]) => route.scenes.map(s => s.score)))],
  shortcuts: { ArrowUp: 'top', ArrowRight: 'mid', ArrowDown: 'low' },
  draw, view, decide: decideFrontPass14
};
