// V188 — the pictures of the return scenes of « La Saison des Reines » (content-gap-ui-v188 `loader` contract: draw /
// preload / subscribe). They were stick figures with a production label; they are now composed from pictures the game
// already owns, on the stage of the cinematics (cinema-plates-v188.js). No image was generated.
import { CINEMA_PLATE_ART_V188, CINEMA_BAND_V188, cinemaSceneKeysV188, drawCinemaStillV188 } from './cinema-plates-v188.js';
import { RASK_V188, missionPersonPictureV188, drawMissionPersonV188 } from './mission-people-v188.js';

const FLOOR = CINEMA_BAND_V188.floor, TOP = CINEMA_BAND_V188.top, W = CINEMA_BAND_V188.width;
const borrowed = scene => ({ keys: cinemaSceneKeysV188(scene), paint: (s, scenes) => scenes[scene].paint(s, { scene }) });
const ground = (s, y, top, bottom = '#040506') => { const g = s.ctx.createLinearGradient?.(0, y, 0, TOP + CINEMA_BAND_V188.height); if (!g) return; g.addColorStop(0, top); g.addColorStop(1, bottom); s.ctx.fillStyle = g; s.ctx.fillRect(0, y, W, TOP + CINEMA_BAND_V188.height - y); };
/** A bed of the ward: the stretcher and the one lying on it. */
const bed = (s, x, y, w) => { s.ctx.fillStyle = 'rgba(0,0,0,.45)'; s.ctx.beginPath(); s.ctx.ellipse(x, y, w * .48, 12, 0, 0, Math.PI * 2); s.ctx.fill(); s.put('stretcher', x, y, w, { foot: true }); s.put('patient', x, y - w * .355, w * .86, { foot: true, flip: true }); };

const SCENES = {
  'queens-call': borrowed('eggs'),
  'queens-quay': { keys: ['shore', 'boat'], paint: s => { s.back('shore', { y: .35, dark: .42, tint: 'rgba(6,26,40,.42)' }); s.put('boat', 760, 500, 400, { foot: true, filter: 'brightness(.6)' }); const g = s.ctx.createLinearGradient?.(0, 474, 0, 508); if (g) { g.addColorStop(0, 'rgba(18,32,40,0)'); g.addColorStop(1, 'rgba(18,32,40,1)'); s.ctx.fillStyle = g; s.ctx.fillRect(548, 474, 424, 34); } s.glow('rgba(255,214,150,.5)', 905, 412, 90); s.glow('rgba(255,214,150,.22)', 905, 520, 130, 16); s.glow('rgba(255,190,110,.3)', 250, 330, 220); s.mist('rgba(130,170,186,A)', 560, .1); s.rain(.22); } },
  'queens-pools': { keys: ['trench', 'egg'], paint: s => { s.back('trench', { dark: .38, tint: 'rgba(2,24,34,.35)' }); for (const [x, y, h] of [[250, 566, 130], [420, 590, 170], [905, 574, 150], [1070, 600, 190]]) { s.glow('rgba(90,190,190,.16)', x, y - h * .5, h); s.stand('egg', x, y, h, { filter: 'hue-rotate(150deg) saturate(.5) brightness(.75)' }); } s.mist('rgba(110,190,196,A)', 540, .12); } },
  'queens-trench': borrowed('trench'),
  'queens-rask': { keys: ['shore', 'executive', 'crate', 'commando', 'marine'], person: true, paint: s => {
    s.back('shore', { y: .2, x: .8, dark: .5, tint: 'rgba(8,24,34,.35)' }); s.put('executive', 930, 560, 640, { foot: true, filter: 'brightness(.6)' }); s.glow('rgba(255,226,180,.35)', 930, 400, 300);
    ground(s, 556, '#1b2225'); s.stand('commando', 1110, 604, 226, { flip: true, filter: 'brightness(.8)' }); s.stand('commando', 1000, 592, 214, { flip: true, filter: 'brightness(.7)' });
    s.stand('marine', 210, 606, 226, { filter: 'brightness(.85)' }); s.stand('marine', 95, 594, 214, { filter: 'brightness(.75)' });
    s.stand('crate', 560, 612, 120); s.glow('rgba(170,220,240,.3)', 560, 548, 130); drawMissionPersonV188(s.ctx, RASK_V188, { x: 730, feetY: 606, facing: -1, reduced: true, scale: 2.5 }); s.rain(.14); } },
  'queens-debrief': { keys: ['screen'], paint: s => { const { ctx } = s; s.back('screen'); ctx.strokeStyle = 'rgba(141,240,176,.55)'; ctx.lineWidth = 2; const nodes = [[430, 300], [630, 220], [850, 320]], source = [660, 400];
    for (const [x, y] of nodes) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(...source); ctx.stroke(); } for (const [x, y] of nodes) { s.glow('rgba(141,240,176,.5)', x, y, 34); s.box('#a9f5c4', x - 5, y - 5, 10, 10); } s.glow('rgba(225,91,79,.8)', ...source, 46); s.box('#ff8d7e', source[0] - 7, source[1] - 7, 14, 14); } },
  'queens-canyon': { keys: [...cinemaSceneKeysV188('canyon'), 'crawler', 'marine'], paint: (s, scenes) => {
    scenes.canyon.paint(s, { scene: 'canyon-empty' }); ground(s, 548, '#3a1a11', '#120705'); const { ctx } = s;
    ctx.strokeStyle = '#1a0b08'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(396, 556); ctx.lineTo(420, 230); ctx.lineTo(444, 556); for (let y = 520, side = 1; y > 260; y -= 44, side = -side) { const half = (y - 230) * .072; ctx.moveTo(420 - side * half, y); ctx.lineTo(420 + side * half * .86, y - 40); } ctx.stroke(); s.glow('rgba(255,90,60,.9)', 420, 228, 26); // relay tower
    s.put('crawler', 760, 588, 360, { foot: true, filter: 'brightness(.72)' }); s.stand('marine', 540, 600, 128, { filter: 'brightness(.7)' }); s.stand('marine', 480, 592, 122, { filter: 'brightness(.6)' }); } },
  'queens-eyrie': borrowed('canyon'),
  'queens-tr0': borrowed('tr0-orbit'),
  'queens-ombelle': { keys: ['hive', 'door', 'marine'], paint: s => { const hive = () => s.back('hive', { dark: .36, tint: 'rgba(60,14,10,.35)' }), { ctx } = s; hive(); s.put('door', 740, 606, 300, { foot: true, filter: 'brightness(.6)' });
    // The resin has closed over the frame: the hive again, everywhere but through a torn opening.
    const edge = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, r = .82 + Math.sin(i * 1.7) * .07 + Math.sin(i * .9 + 2) * .09; edge.push([740 + Math.cos(a) * 138 * r, 412 + Math.sin(a) * 196 * r]); }
    const tear = () => { ctx.beginPath(); edge.forEach(([x, y], i) => { const [nx, ny] = edge[(i + 1) % edge.length], mx = (x + nx) / 2, my = (y + ny) / 2; if (i) ctx.quadraticCurveTo(x, y, mx, my); else ctx.moveTo(mx, my); }); ctx.quadraticCurveTo(...edge[0], (edge[0][0] + edge[1][0]) / 2, (edge[0][1] + edge[1][1]) / 2); ctx.closePath(); };
    ctx.save(); tear(); ctx.rect(0, TOP, W, 600); ctx.clip('evenodd'); hive(); ctx.restore(); ctx.strokeStyle = 'rgba(10,4,8,.75)'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; tear(); ctx.stroke(); ctx.strokeStyle = 'rgba(190,130,150,.22)'; ctx.lineWidth = 2; ctx.stroke();
    s.stand('marine', 330, 612, 230); s.beam(392, 470, 420, 150, -.06, '214,232,226', .3); s.mist('rgba(150,70,60,A)', 590, .1); } },
  'queens-egg-crisis': { keys: ['lab', 'crate', 'egg'], paint: s => { s.back('lab', { dark: .5, tint: 'rgba(80,6,4,.3)' }); s.glow('rgba(255,50,36,.55)', 640, 150, 320, 190); s.stand('egg', 640, 520, 190); s.stand('crate', 640, 600, 130); s.glow('rgba(190,230,170,.22)', 640, 420, 150); } },
  'queens-egg-facehugger': { keys: ['vents', 'egg', 'hugger'], paint: s => { s.back('vents', { dark: .38 }); s.stand('egg', 330, 604, 210); s.ctx.fillStyle = 'rgba(0,0,0,.4)'; s.ctx.beginPath(); s.ctx.ellipse(800, 596, 170, 12, 0, 0, Math.PI * 2); s.ctx.fill(); s.put('hugger', 800, 600, 380, { foot: true }); s.glow('rgba(200,230,170,.2)', 330, 440, 150); } },
  'queens-egg-host': { keys: ['medical', 'stretcher', 'patient', 'hugger'], paint: s => { s.back('medical', { dark: .34 }); bed(s, 640, 606, 560); s.put('hugger', 452, 342, 128, { flip: true, turn: .1 }); s.glow('rgba(170,220,236,.28)', 460, 380, 190); } },
  'queens-egg-burst': { keys: ['vents', 'stretcher', 'royal-burster'], paint: s => { s.back('vents', { dark: .46, tint: 'rgba(60,4,4,.22)' }); s.put('stretcher', 960, 606, 430, { foot: true, turn: .05 }); s.ctx.fillStyle = 'rgba(0,0,0,.4)'; s.ctx.beginPath(); s.ctx.ellipse(400, 600, 150, 11, 0, 0, Math.PI * 2); s.ctx.fill(); s.put('royal-burster', 400, 606, 300, { foot: true, flip: true }); s.glow('rgba(255,60,40,.3)', 640, 140, 300, 160); } }
};
export const QUEENS_SCENE_SLOTS_V188 = Object.freeze(Object.keys(SCENES));
export const queensScenePictureKeysV188 = slot => SCENES[slot]?.keys || [];

export class QueensSceneLoaderV188 {
  constructor({ ImageCtor = null } = {}) { this.ImageCtor = ImageCtor; this.images = {}; this.listeners = new Map(); }
  /** `{ slot → repaint }`: only the picture on screen is repainted. */
  subscribe(slot, repaint) { const entry = [slot, repaint]; this.listeners.set(entry, entry); return () => this.listeners.delete(entry); }
  notify() { for (const [slot, repaint] of this.listeners.values()) if (this.ready(slot)) repaint(); }
  ready(slot) { return queensScenePictureKeysV188(slot).every(key => { const image = this.images[CINEMA_PLATE_ART_V188[key].src]; return image?.complete && image.naturalWidth > 0; }) && (!SCENES[slot]?.person || Boolean(missionPersonPictureV188(RASK_V188, -1))); }
  preload(slots = []) {
    const Ctor = this.ImageCtor || globalThis.Image; if (!Ctor) return;
    for (const slot of slots) {
      for (const key of queensScenePictureKeysV188(slot)) { const { src } = CINEMA_PLATE_ART_V188[key]; if (this.images[src]) continue; const image = this.images[src] = new Ctor(); image.onload = () => this.notify(); image.src = src; }
      if (SCENES[slot]?.person && globalThis.document) { let tries = 60; const wait = () => { if (missionPersonPictureV188(RASK_V188, -1)) this.notify(); else if (tries-- > 0) setTimeout(wait, 100); }; wait(); }
    }
  }
  draw(ctx, slot, width, height, { language = 'fr' } = {}) {
    if (!ctx?.fillRect) return false;
    const scale = Math.max(width / W, height / CINEMA_BAND_V188.height);
    ctx.save();
    try {
      ctx.fillStyle = '#060b0d'; ctx.fillRect(0, 0, width, height); // the dark frame seen while the pictures arrive
      ctx.translate((width - W * scale) / 2, (height - CINEMA_BAND_V188.height * scale) / 2 - TOP * scale); ctx.scale(scale, scale);
      if (SCENES[slot]) drawCinemaStillV188(ctx, this.images, SCENES[slot].keys, SCENES[slot].paint, { lang: language });
    } finally { ctx.restore(); }
    return true;
  }
}
