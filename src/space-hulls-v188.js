// V188 — the outside of the ships and stations the campaigns invented (bible §38.5). They were approached and docked as a few
// grey rectangles. Each hull is assembled from pieces of pictures the game already owns (the derelict of the insertion, the
// ring and hub of Asphodèle, the utility shuttle), repainted in its own colours, then kept as one picture. Shapes are
// [PROPOSÉ]. The licensed stations (Sevastopol, Katanga, Renaissance, Gateway) get an assembly that follows what is known of
// their use; it is an adaptation, not a reproduction. No picture is added to the game.
const F = Object.freeze, W = 1600, H = 700;
const SRC = F({ d: '/assets/insertion/v188/target-vessel.png', u: '/assets/openai/ui/title/v79/traffic/traffic-01-utility-shuttle.png', r: '/assets/asphodele/v188/cinematics/asph-cin-ring.png', h: '/assets/asphodele/v188/cinematics/asph-cin-hub.png', x: '/assets/openai/stages/xeno-trials-v192/screen/lv426-derelict-pilot.png' });
/** Piece → [picture, source rectangle]. */
const PIECE = F({ block: ['d', 88, 222, 412, 322], tower: ['d', 826, 12, 146, 322], frame: ['d', 940, 92, 90, 152], pod: ['d', 866, 498, 112, 288], truss: ['d', 750, 355, 332, 142], node: ['d', 1076, 342, 134, 178], spheres: ['d', 1146, 236, 200, 130], collar: ['d', 1572, 300, 325, 246], bay: ['d', 392, 622, 240, 120], tanks: ['d', 236, 118, 250, 98], box: ['u', 660, 262, 530, 340], shuttle: ['u', 83, 244, 1310, 387], ring: ['r', 0, 0, 1254, 1254], hub: ['h', 0, 0, 1254, 1254] });
const rnd = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
const spine = (n, x = 260, y = 350, h = 84) => Array.from({ length: n }, (_, i) => ['truss', x + i * 190, y - h / 2, 196, h]);
const dock = (y = 350, h = 130) => ['collar', 1600 - h * 1.32, y - h / 2, h * 1.32, h];
/** Hull → its colour, its pieces [piece, x, y, w, h, flip, quarter turns] from back to front, its marks. */
export const SPACE_HULLS_V188 = F({
  clemence: { tint: '#dfe4de', wash: .62, windows: 'rgba(196,232,236,.85)', dark: .55, marks: [['cross', 226, 330, 74], ['cross', 880, 170, 30], ['cross', 880, 512, 30], ['stripe', '#a7322b', 72, 414, 348, 12]],
    pieces: [...spine(6, 330), ...[470, 650, 830, 1010, 1190].flatMap(x => [['tower', x, 60, 108, 254], ['pod', x + 6, 388, 98, 250]]), ['collar', 0, 250, 120, 200, true], ['block', 60, 212, 370, 276], ['tanks', 130, 130, 210, 84], ['node', 1300, 268, 120, 164], dock()] },
  esperance: { tint: '#b9a680', wash: .5, windows: 'rgba(255,206,130,.8)', dark: .8, marks: [['stripe', '#c79a2c', 392, 322, 850, 10], ['name', 'BONNE-ESPÉRANCE', 1246, 316, 15]],
    pieces: [...spine(6, 330, 350, 64), ...[0, 1, 2, 3, 4, 5].flatMap(i => [['box', 396 + i * 142, 176, 136, 142], ['box', 396 + i * 142, 384, 136, 142]]), ['collar', 0, 168, 150, 176, true], ['collar', 0, 356, 150, 176, true], ['block', 96, 196, 300, 308], ['node', 1246, 256, 150, 188], ['spheres', 1256, 190, 128, 72], dock(350, 118)] },
  keos: { tint: '#8fb0a4', wash: .46, windows: 'rgba(170,255,226,.8)', dark: .35, marks: [['stripe', '#d9d2b4', 88, 118, 150, 10], ['name', 'SEEGSON', 104, 150, 22], ['weld', 610, 356], ['weld', 940, 330], ['weld', 1060, 392]],
    pieces: [...[0, 1, 2, 3, 4, 5].flatMap(i => [['truss', 250 + i * 190, 78, 196, 82], ['truss', 250 + i * 190, 540, 196, 82]]), ...[330, 660, 990].map(x => ['truss', x, 300, 400, 74, false, 1]), ['collar', 470, 270, 130, 160, true], ['block', 560, 250, 300, 200], ['truss', 850, 302, 250, 96], ['node', 1080, 270, 118, 160], ['tower', 60, 90, 176, 400], ['pod', 66, 420, 164, 250], ['tower', 1330, 60, 130, 290], ['pod', 1332, 380, 126, 260], ['bay', 1290, 290, 200, 118], ['frame', 600, 156, 44, 104], ['frame', 780, 156, 44, 104], dock(350, 112)] },
  crucible: { tint: '#8a6a4c', wash: .5, windows: 'rgba(255,176,92,.85)', dark: .3, marks: [['stripe', '#c4552d', 640, 236, 212, 12], ['patch', 760, 420], ['patch', 380, 300]],
    pieces: [...spine(4, 480, 372, 96), ['collar', 40, 270, 190, 210, true], ['block', 180, 230, 330, 270], ['tanks', 250, 146, 230, 90], ['box', 620, 200, 250, 150], ['box', 700, 418, 210, 132, true], ['spheres', 900, 214, 220, 130], ['frame', 520, 170, 110, 180], ['bay', 930, 420, 250, 124], ['block', 1130, 262, 230, 190, true], ['frame', 1200, 130, 70, 140], ['truss', 1330, 322, 170, 76], dock(360, 128)] },
  archive: { tint: '#7d8b98', wash: .5, windows: 'rgba(150,210,255,.7)', dark: .8, marks: [['stripe', '#c7a24a', 720, 176, 170, 8]],
    pieces: [['ring', 470, 20, 660, 660], ['tower', 700, 40, 200, 360], ['pod', 706, 330, 188, 340], ['truss', 210, 306, 330, 88], ['truss', 1060, 306, 300, 88], ['panel', 40, 190, 200, 320], ['node', 1330, 270, 110, 160], dock(350, 116)] },
  station: { tint: '#9aa7a4', wash: .4, windows: 'rgba(255,226,160,.8)', dark: .4, marks: [['stripe', '#c98b2e', 640, 322, 320, 9]],
    pieces: [['ring', 455, 5, 690, 690], ['truss', 300, 304, 300, 92], ['truss', 930, 304, 250, 92], ['truss', 1170, 304, 280, 92], ['tower', 716, 20, 168, 320], ['pod', 722, 380, 156, 300], ['hub', 640, 190, 320, 320], ['block', 60, 226, 300, 240], ['frame', 1246, 246, 34, 62], ['frame', 1246, 392, 34, 62], ['panel', 1178, 70, 170, 180], ['panel', 1178, 450, 170, 180], dock(350, 126)] },
  refinery: { tint: '#a08560', wash: .42, windows: 'rgba(255,170,90,.85)', dark: .35, marks: [['flare', 481, 62], ['flare', 1041, 100]],
    pieces: [...spine(7, 230, 360, 96), ['block', 40, 210, 320, 280], ...[420, 700, 980].flatMap((x, i) => [['spheres', x, 196, 230, 150], ['tanks', x + 10, 410, 220, 100], ['frame', x + 30, 70 + i * 20, 62, 160]]), ['tower', 1240, 96, 130, 290], ['bay', 480, 500, 240, 116], ['bay', 860, 500, 240, 116], dock(360, 126)] },
  towers: { tint: '#8d978c', wash: .42, windows: 'rgba(214,240,190,.75)', dark: .7, marks: [['name', 'SEEGSON', 742, 332, 24]],
    pieces: [...spine(7, 230, 330, 100), ['tower', 180, 60, 150, 330], ['pod', 186, 360, 138, 270], ['tower', 640, -6, 200, 400], ['pod', 650, 380, 180, 310], ['tower', 1050, 60, 150, 330], ['pod', 1056, 360, 138, 270], ['block', 360, 214, 260, 210], ['block', 850, 224, 190, 190, true], ['bay', 700, 300, 200, 100], dock(330, 126)] },
  salvage: { tint: '#6f7a86', wash: .55, windows: 'rgba(255,220,160,.8)', dark: .2, marks: [['stripe', '#c79a2c', 200, 420, 420, 12], ['name', 'WEYLAND-YUTANI', 214, 456, 20]],
    pieces: [['collar', 20, 236, 210, 230, true], ['block', 170, 200, 460, 310], ['truss', 600, 300, 420, 120], ['frame', 640, 170, 90, 150], ['truss', 700, 168, 420, 56], ['frame', 1080, 176, 56, 170], ['box', 740, 410, 220, 140], ['node', 1010, 256, 170, 210], ['tanks', 300, 122, 250, 90], ['truss', 1160, 314, 280, 92], dock(360, 150)] },
  satellite: { tint: '#9aa39c', wash: .4, windows: 'rgba(255,90,70,.9)', dark: .3, marks: [['stripe', '#c9b12e', 716, 338, 168, 14]],
    pieces: [['panel', 250, 190, 380, 320], ['panel', 970, 190, 380, 320], ['truss', 600, 312, 400, 76], ['node', 700, 196, 200, 290], ['frame', 762, 40, 76, 170], ['pod', 742, 470, 116, 210]] },
  viret: { tint: '#c7cbd0', wash: .5, windows: null, dark: 0, marks: [['stripe', '#2f5d86', 740, 356, 300, 12]], pieces: [['shuttle', 210, 175, 1180, 349]] },
  civil: { tint: '#c9b48c', wash: .5, windows: null, dark: 0, marks: [['stripe', '#4f7f8a', 700, 330, 420, 16]], pieces: [['shuttle', 210, 175, 1180, 349]] }
});
/** World approached from space → its hull. */
export const HULL_BY_WORLD_V188 = F({ 'world-71-clemence': 'clemence', 'world-72-bonne-esperance': 'esperance', 'world-66-keos': 'keos', 'world-68-tyndare': 'crescent', 'world-60-palimpste-drift': 'archive', 'world-61-pallas-rift-station': 'station',
  'world-05-lethe': 'station', 'world-08-pioneer-station': 'station', 'world-40-pioneer-station-frontier': 'station', 'world-07-katanga': 'refinery', 'world-39-katanga-depths': 'refinery', 'world-04-sevastopol': 'towers', 'world-36-sevastopol-drift': 'towers', 'world-13-renaissance-station': 'station', 'world-45-renaissance-station-station': 'station', 'world-17-gateway-station': 'station', 'world-49-gateway-station-prime': 'station' });

const images = new Map(), baked = new Map();
function image(key) {
  if (!images.has(key)) { if (typeof globalThis.Image !== 'function') return null; const picture = new globalThis.Image(); picture.src = SRC[key]; images.set(key, picture); }
  const picture = images.get(key); return picture.complete && picture.naturalWidth > 0 ? picture : null;
}
const canvas = () => { const c = globalThis.document?.createElement?.('canvas'); if (!c) return null; c.width = W; c.height = H; return c; };
function panel(ctx, x, y, w, h) { // a solar wing on its mast
  ctx.fillStyle = '#3a4144'; ctx.fillRect(x - 4, y + h / 2 - 7, w + 8, 14); const cols = Math.max(2, Math.round(w / 62));
  for (let i = 0; i < cols; i++) for (let j = 0; j < 4; j++) { const px = x + i * w / cols + 3, py = y + j * h / 4 + 3, pw = w / cols - 6, ph = h / 4 - 6, g = ctx.createLinearGradient(px, py, px + pw, py + ph); g.addColorStop(0, '#2c4358'); g.addColorStop(.5, '#16222f'); g.addColorStop(1, '#0b1118'); ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph); ctx.strokeStyle = 'rgba(150,176,190,.5)'; ctx.lineWidth = 2; ctx.strokeRect(px, py, pw, ph); ctx.fillStyle = 'rgba(160,190,210,.16)'; for (let k = 1; k < 5; k++) ctx.fillRect(px, py + k * ph / 5, pw, 1); }
}
function mark(ctx, [kind, a, b, c, d, e]) {
  if (kind === 'cross') { ctx.globalAlpha = .82; ctx.fillStyle = '#b02a24'; ctx.fillRect(a - c / 2, b - c / 6, c, c / 3); ctx.fillRect(a - c / 6, b - c / 2, c / 3, c); }
  else if (kind === 'stripe') { ctx.globalAlpha = .72; ctx.fillStyle = a; ctx.fillRect(b, c, d, e); }
  else if (kind === 'name') { ctx.globalAlpha = .78; ctx.fillStyle = '#e8e4d4'; ctx.font = `700 ${d}px monospace`; ctx.fillText(a, b, c); }
  else if (kind === 'patch') { ctx.globalAlpha = .8; for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#5e4a34', '#7a5a3a', '#4b4a44', '#6d6a5c'][i]; ctx.fillRect(a + (i % 2) * 34, b + (i >> 1) * 26, 32, 24); } }
  else if (kind === 'weld' || kind === 'flare') { ctx.globalCompositeOperation = 'lighter'; const r = kind === 'weld' ? 34 : 70, g = ctx.createRadialGradient(a, b, 1, a, b, r); g.addColorStop(0, kind === 'weld' ? 'rgba(220,240,255,1)' : 'rgba(255,220,150,1)'); g.addColorStop(.3, kind === 'weld' ? 'rgba(120,180,255,.5)' : 'rgba(255,130,40,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(a - r, b - r, r * 2, r * 2); }
}
function crescent() { // the wreck of Tyndare: two horns, ribs and plates cut in the surface of the derelict picture
  const stone = image('x'), out = stone && canvas(), ctx = out?.getContext('2d'); if (!ctx) return null;
  const x = 800, y = 330, path = () => { ctx.beginPath(); ctx.moveTo(210, 620); ctx.bezierCurveTo(120, 180, 520, 20, 820, 30); ctx.bezierCurveTo(1140, 30, 1500, 210, 1400, 640); ctx.bezierCurveTo(1370, 430, 1130, 262, 830, 268); ctx.bezierCurveTo(560, 262, 300, 420, 210, 620); ctx.closePath(); };
  const light = ctx.createLinearGradient(0, 20, 0, 620); light.addColorStop(0, '#a3a698'); light.addColorStop(.35, '#5c6157'); light.addColorStop(1, '#14181a'); path(); ctx.fillStyle = light; ctx.fill(); ctx.save(); path(); ctx.clip();
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .85; for (let i = 0; i < 4; i++) ctx.drawImage(stone, 0, 0, stone.naturalWidth, stone.naturalHeight * .34, i * 400, 0, 400, 640); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  for (let i = 0; i <= 74; i++) { const a = Math.PI * (1.02 + i * .0132), c = Math.cos(a), s = Math.sin(a); for (const [off, color, width] of [[0, 'rgba(5,8,8,.6)', 7], [6, 'rgba(210,216,196,.16)', 2]]) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x + c * 470 + off, 640 + s * 330); ctx.quadraticCurveTo(x + c * 600 + off, 640 + s * 520, x + c * 780 + off, 640 + s * 700); ctx.stroke(); } }
  for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(6,9,9,.5)'; ctx.lineWidth = 8 - k * 2; ctx.beginPath(); ctx.moveTo(225 + k * 30, 600); ctx.bezierCurveTo(190 + k * 50, 230 + k * 30, 540, 90 + k * 52, 820, 92 + k * 52); ctx.bezierCurveTo(1120, 92 + k * 52, 1420 - k * 40, 260 + k * 30, 1390 - k * 20, 610); ctx.stroke(); }
  ctx.fillStyle = 'rgba(4,6,7,.92)'; ctx.beginPath(); ctx.moveTo(1010, 120); ctx.lineTo(1090, 96); ctx.lineTo(1150, 168); ctx.lineTo(1118, 236); ctx.lineTo(1046, 250); ctx.lineTo(980, 196); ctx.closePath(); ctx.fill(); // the breach the salvagers came through
  ctx.restore(); return out;
}
/** The finished picture of a hull (1600 × 700, docking collar on the right), or null while its pieces load. */
export function spaceHullV188(id) {
  if (baked.has(id)) return baked.get(id);
  if (id === 'crescent') { const done = crescent(); if (done) baked.set(id, done); return done; }
  const spec = Object.hasOwn(SPACE_HULLS_V188, id) ? SPACE_HULLS_V188[id] : null; if (!spec) return null;
  const needed = [...new Set(spec.pieces.filter(([piece]) => piece !== 'panel').map(([piece]) => PIECE[piece][0]))].map(key => [key, image(key)]); if (needed.some(([, picture]) => !picture)) return null;
  const pictures = Object.fromEntries(needed), out = canvas(), ctx = out?.getContext('2d'); if (!ctx) return null;
  for (const [piece, x, y, w, h, flip, turn] of spec.pieces) {
    if (piece === 'panel') { panel(ctx, x, y, w, h); continue; } const [key, ...rect] = PIECE[piece];
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); if (turn) ctx.rotate(turn * Math.PI / 2); if (flip) ctx.scale(-1, 1); ctx.drawImage(pictures[key], ...rect, -w / 2, -h / 2, w, h); ctx.restore();
  }
  const paint = (mode, color, alpha) => { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); }, shape = canvas(), cut = shape.getContext('2d'); cut.drawImage(out, 0, 0);
  paint('soft-light', spec.tint, 1); paint('overlay', spec.tint, spec.wash); paint('color', spec.tint, .24);
  for (const entry of spec.marks) { ctx.save(); mark(ctx, entry); ctx.restore(); }
  const shade = ctx.createLinearGradient(0, 0, 0, H); shade.addColorStop(0, 'rgba(255,255,255,.05)'); shade.addColorStop(.45, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,4,10,.66)'); ctx.fillStyle = shade; ctx.fillRect(0, 0, W, H);
  const flares = spec.marks.filter(([kind]) => kind === 'flare' || kind === 'weld'); ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(shape, 0, 0); ctx.globalCompositeOperation = 'source-over'; for (const entry of flares) { ctx.save(); mark(ctx, entry); ctx.restore(); }
  if (spec.windows) spec.pieces.forEach(([piece, x, y, w, h], i) => { if (!['tower', 'pod', 'block', 'node', 'box'].includes(piece)) return; ctx.fillStyle = spec.windows; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) if (rnd(i * 31 + r * 7 + c) > spec.dark) ctx.fillRect(x + w * (.24 + c * .085), y + h * (.3 + r * .2), 4, 5); });
  baked.set(id, out); return out;
}
/** Draws a hull `w` wide centred on (x, y). False while it loads or when the id is unknown. */
export function drawSpaceHullV188(ctx, id, x, y, w, { turn = 0, flip = false, alpha = 1 } = {}) {
  const picture = spaceHullV188(id); if (!picture) return false; const h = w * H / W;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (turn) ctx.rotate(turn); if (flip) ctx.scale(-1, 1); ctx.drawImage(picture, -w / 2, -h / 2, w, h); ctx.restore(); return true;
}
/** The hull met at a world, or null: the approach then keeps its own drawing. */
export const hullForWorldV188 = worldId => Object.hasOwn(HULL_BY_WORLD_V188, String(worldId)) ? HULL_BY_WORLD_V188[worldId] : null;
export const preloadSpaceHullV188 = id => { if (id === 'crescent') image('x'); else for (const [piece] of SPACE_HULLS_V188[id]?.pieces || []) if (PIECE[piece]) image(PIECE[piece][0]); };
