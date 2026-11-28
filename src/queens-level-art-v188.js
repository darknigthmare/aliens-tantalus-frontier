// V188 — named art slots of the dedicated levels of « La Saison des Reines », arcs 2 and 3 (bible §14.5,
// §14.6, §30.2, §30.3; spec 011, T106). No image was generated for this lot: every slot is a Canvas
// placeholder. A slot becomes an image only when a PNG is committed at its path AND its id is listed in
// QUEENS_LEVEL_ART_FILES_PRESENT_V188. Logical boxes follow the project scale, 1 m ≈ 51 px (marine 44 × 92 px).
//
// fidelity: 'documented' (look seen in a cited work), 'adapted' (project adaptation of a documented
// element), 'to-define'. Gorge-Seize, the lineages, TR-0 and Ombelle Base are project creations; no slot
// claims a 1:1 franchise fidelity. Documented looks: resin over walls and openings, the ribbed hive
// surface (Aliens, 1986); a company outpost with stencilled panels (Aliens, 1986; Alien 3, 1992).
export const QUEENS_LEVEL_ART_ROOT_V188 = '/assets/queens/levels/v188/';
const slot = (id, layer, width, height, purpose, fidelity) => Object.freeze({ id, layer, width, height, purpose, fidelity,
  path: `${QUEENS_LEVEL_ART_ROOT_V188}${id}.png`, status: 'placeholder' });

export const QUEENS_LEVEL_ART_SLOTS_V188 = Object.freeze([
  // —— 2.1 Relais Gorge-Seize ——
  slot('queens-relay-console', 'wall', 92, 72, '2.1: shutter console of the relay, two levers, west and east (1.8 × 1.4 m).', 'to-define'),
  slot('queens-relay-dish', 'wall', 153, 204, '2.1, 2.5: relay dish and its mast above the deck (3 × 4 m).', 'to-define'),
  slot('queens-storm-shutter', 'door', 64, 132, '2.1: storm shutter lowered over a gate of the relay deck (door height).', 'to-define'),
  slot('queens-miner', 'actor', 44, 89, '2.1, 2.2: a Gorge-Seize miner (helmet lamp; coat varies with the index).', 'to-define'),
  slot('queens-foreman', 'actor', 46, 92, '2.1, 2.2: the Gorge-Seize foreman, who explains the echoes and leads the convoy.', 'to-define'),
  // —— 2.2 Le sol qui s’ouvre ——
  slot('queens-miner-hauler', 'vehicle', 204, 112, '2.2: the miners’ ore hauler carrying the convoy (4 × 2.2 m).', 'to-define'),
  slot('queens-reinforced-slab', 'floor', 250, 10, '2.2: reinforced slab of the canyon road, hazard-striped edge (node floor width).', 'to-define'),
  slot('queens-tremor', 'floor', 180, 40, '2.2: dust and cracks where the rock is about to open (warning).', 'adapted'),
  slot('queens-breach', 'floor', 180, 30, '2.2: a breach dug by the burrowing lineage, after it opened.', 'adapted'),
  slot('queens-cave-town-gate', 'wall', 204, 163, '2.2: gate of the cave town of Gorge-Seize cut in the cliff (4 × 3.2 m).', 'to-define'),
  // —— 2.4 La Reine volante ——
  slot('queens-cliff-nest', 'wall', 102, 122, '2.4: a nest of the gliding lineage hung under an overhang (2 × 2.4 m).', 'adapted'),
  slot('queens-gust', 'overlay', 1280, 720, '2.4: wind streaks across the screen during a gust (direction given by the game).', 'to-define'),
  slot('queens-dive-shadow', 'floor', 90, 14, '2.4: the shadow where a glider is about to land.', 'to-define'),
  slot('queens-eyrie-nest', 'wall', 306, 204, '2.4: the eyrie of the flying Queen at the top of the needle (6 × 4 m).', 'adapted'),
  slot('queens-descent-line', 'wall', 20, 200, '2.4: the descent line deployed from the eyrie once the Queen is down.', 'to-define'),
  // —— 2.5 La carte des lignées ——
  slot('queens-tower-breaker', 'wall', 31, 51, '2.5: breaker box of the relay tower (0.6 × 1 m).', 'to-define'),
  slot('queens-flight-register', 'wall', 122, 92, '2.5: flight register console of the relay tower (2.4 × 1.8 m).', 'to-define'),
  slot('queens-rockfall', 'wall', 64, 200, '2.5: a collapsed passage of the relay tower, rock and bent plates (frame height).', 'to-define'),
  // —— 3.1 Atterrissage sur la peau ——
  slot('queens-resin-membrane', 'floor', 180, 18, '3.1: a resonant membrane stretched across the crust (3.5 m).', 'adapted'),
  slot('queens-crust-pore', 'floor', 76, 26, '3.1: a pore of the crust the hive climbs out of (1.5 m).', 'adapted'),
  slot('queens-ombelle-marker', 'wall', 31, 82, '3.1: a company survey stake half sunk in resin, Ombelle Base stencil (0.6 × 1.6 m).', 'to-define'),
  slot('queens-ombelle-hatch', 'wall', 122, 112, '3.1: the buried hatch of Ombelle Base under resin (2.4 × 2.2 m).', 'adapted'),
  // —— 3.2 Base Ombelle ——
  slot('queens-resin-seal', 'door', 64, 132, '3.2: resin grown over a bulkhead of the base (door height).', 'documented'),
  slot('queens-resin-wall', 'wall', 64, 200, '3.2: hardened resin closing a passage of the base from floor to ceiling (frame height).', 'documented'),
  slot('queens-emergency-power', 'wall', 76, 64, '3.2: emergency power panel of the base (1.5 × 1.25 m).', 'to-define'),
  slot('queens-ombelle-journal', 'wall', 41, 41, '3.2: a research journal terminal of the base (0.8 m).', 'to-define'),
  slot('queens-shipping-registers', 'wall', 122, 92, '3.2: shipping registers console: eggs sent to the worlds of the Reach (2.4 × 1.8 m).', 'to-define')
]);
export const QUEENS_LEVEL_ART_SLOT_IDS_V188 = Object.freeze(QUEENS_LEVEL_ART_SLOTS_V188.map(entry => entry.id));
/** Placeholder slots with an authored PNG physically present (none yet). */
export const QUEENS_LEVEL_ART_FILES_PRESENT_V188 = Object.freeze([]);
export const queensLevelArtSlotV188 = id => QUEENS_LEVEL_ART_SLOTS_V188.find(entry => entry.id === id) || null;

const rect = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const code = (ctx, text, x, y, color = '#d8e2da') => { ctx.fillStyle = color; ctx.font = '700 9px ui-monospace, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(text, x, y); };
function figure(ctx, x, y, w, h, coat, accent) {
  rect(ctx, coat, x + w * .25, y + h * .2, w * .5, h * .5); ctx.fillRect(x + w * .28, y + h * .68, w * .18, h * .32); ctx.fillRect(x + w * .54, y + h * .68, w * .18, h * .32);
  ctx.fillStyle = '#c9a98a'; ctx.beginPath(); ctx.arc(x + w / 2, y + h * .11, w * .17, 0, Math.PI * 2); ctx.fill();
  rect(ctx, accent, x + w * .3, y, w * .4, 5);
}
const resin = (ctx, x, y, w, h, color = '#23221c') => {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.quadraticCurveTo(x + w * .25, y - h * .1, x + w * .5, y + h * .25); ctx.quadraticCurveTo(x + w * .8, y - h * .15, x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(96,98,78,.7)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 5, y + h); ctx.lineTo(x + w * i / 5 + 6, y + h * .35); ctx.stroke(); }
};
const panel = (ctx, x, y, w, h, lamp) => { rect(ctx, '#20272a', x, y, w, h); rect(ctx, '#06140b', x + 6, y + 6, w - 12, Math.max(8, h * .45)); rect(ctx, lamp, x + w - 14, y + h - 14, 8, 8); };

/** Draws a slot into its box (feet on `bottom`). Every slot of this lot is a primitive. */
export function drawQueensLevelSlotV188(ctx, id, x, bottom, o = {}) {
  const entry = queensLevelArtSlotV188(id);
  if (!entry) throw new Error(`Unknown queens level slot: ${id}`);
  const w = o.w || entry.width, h = o.h || entry.height, y = bottom - h, on = '#7dff9a', off = '#e15b4f', amber = '#e0a33a';
  ctx.save();
  try {
    switch (id) {
      case 'queens-relay-console': {
        panel(ctx, x, y, w, h, o.alert ? off : on);
        ['west', 'east'].forEach((side, index) => { rect(ctx, o.closed === side ? off : '#c9a54a', x + 16 + index * 46, y + h - (o.closed === side ? 22 : 34), 14, o.closed === side ? 14 : 26); });
        break;
      }
      case 'queens-relay-dish': {
        rect(ctx, '#3b4245', x + w / 2 - 5, y + h * .3, 10, h * .7); ctx.strokeStyle = '#8a9498'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x + w / 2, y + h * .3, w * .42, Math.PI * .15, Math.PI * .85, true); ctx.stroke();
        rect(ctx, o.live ? on : '#56605f', x + w / 2 - 3, y + h * .3 - 22, 6, 6); break;
      }
      case 'queens-storm-shutter': { rect(ctx, '#5a5146', x, y, w, h); ctx.fillStyle = '#2f2a24'; for (let yy = y + 8; yy < y + h; yy += 16) ctx.fillRect(x, yy, w, 4); rect(ctx, amber, x, y + h - 10, w, 10); break; }
      case 'queens-miner': figure(ctx, x, y, w, h, ['#6a5140', '#55584a', '#5e4b55'][Math.abs(Math.floor(Number(o.index) || 0)) % 3], '#e2c14a'); break;
      case 'queens-foreman': figure(ctx, x, y, w, h, '#4f4a3a', '#e0873a'); break;
      case 'queens-miner-hauler': {
        rect(ctx, '#6b5a3c', x, y + h * .2, w, h * .55); rect(ctx, '#8a7650', x + w * .68, y, w * .32, h * .5); rect(ctx, '#1c2224', x + w * .74, y + 10, w * .2, h * .22);
        ctx.fillStyle = '#17191a'; for (const wx of [.14, .42, .84]) { ctx.beginPath(); ctx.arc(x + w * wx, y + h * .82, h * .18, 0, Math.PI * 2); ctx.fill(); }
        const hull = Math.max(0, Math.min(3, Number(o.integrity ?? 3))); for (let i = 0; i < 3; i++) rect(ctx, i < hull ? on : off, x + 10 + i * 14, y + h * .28, 10, 6);
        if (o.moving) rect(ctx, amber, x + w - 8, y + h * .4, 6, 6); break;
      }
      case 'queens-reinforced-slab': { rect(ctx, '#5d6468', x, y, w, h); ctx.fillStyle = '#c9a54a'; for (let xx = x; xx < x + w; xx += 28) ctx.fillRect(xx, y, 14, 4); break; }
      case 'queens-tremor': {
        const pulse = .5 + .5 * Math.sin((Number(o.time) || 0) * 18); ctx.strokeStyle = `rgba(226,181,58,${.5 + .5 * pulse})`; ctx.lineWidth = 3;
        ctx.beginPath(); for (let i = 0; i < 6; i++) { ctx.moveTo(x + w / 2, y + h); ctx.lineTo(x + w / 2 + (i - 2.5) * w * .18, y + h - 10 - (i % 2) * 12); } ctx.stroke();
        ctx.fillStyle = `rgba(150,110,70,${.25 + .3 * pulse})`; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * .4, w * .45, h * .5, 0, 0, Math.PI * 2); ctx.fill(); break;
      }
      case 'queens-breach': { ctx.fillStyle = '#0c0a08'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * .7, w * .46, h * .5, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#6b4a34'; ctx.lineWidth = 3; ctx.stroke(); break; }
      case 'queens-cave-town-gate': { rect(ctx, '#3a2a22', x, y, w, h); rect(ctx, '#0e0c0b', x + 22, y + 26, w - 44, h - 26); rect(ctx, '#c9a54a', x + 22, y + 18, w - 44, 8); code(ctx, 'G-16', x + 30, y + 14, '#e6e2d2'); break; }
      case 'queens-cliff-nest': {
        resin(ctx, x, y, w, h, o.burnt ? '#15110d' : '#2a2a22');
        if (!o.burnt) { ctx.fillStyle = 'rgba(86,88,66,.9)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x + 22 + i * 28, y + h - 30, 11, 22, 0, 0, Math.PI * 2); ctx.fill(); } }
        if (Number(o.progress) > 0 && !o.burnt) rect(ctx, amber, x, y + h + 4, w * Math.min(1, o.progress), 4); break;
      }
      case 'queens-gust': {
        const dir = o.direction < 0 ? -1 : 1, t = Number(o.time) || 0; ctx.strokeStyle = `rgba(226,214,180,${o.warning ? .18 : .4})`; ctx.lineWidth = 2;
        for (let i = 0; i < 14; i++) { const yy = y + 40 + i * 46, xx = ((t * 900 * dir + i * 173) % (w + 300) + w + 300) % (w + 300) - 150; ctx.beginPath(); ctx.moveTo(x + xx, yy); ctx.lineTo(x + xx - dir * 120, yy + 6); ctx.stroke(); }
        break;
      }
      case 'queens-dive-shadow': { ctx.fillStyle = 'rgba(8,6,6,.55)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill(); break; }
      case 'queens-eyrie-nest': { resin(ctx, x, y, w, h, '#26241d'); ctx.fillStyle = '#3a382c'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * .8, w * .4, h * .2, 0, 0, Math.PI * 2); ctx.fill(); break; }
      case 'queens-descent-line': { rect(ctx, '#c9a54a', x + w / 2 - 2, y, 4, h); rect(ctx, '#3b4245', x, y, w, 10); break; }
      case 'queens-tower-breaker': { rect(ctx, '#2a3236', x, y, w, h); rect(ctx, o.done ? on : off, x + w / 2 - 4, y + 8, 8, 8); rect(ctx, '#c9a54a', x + 8, y + (o.done ? 22 : 34), w - 16, 10); break; }
      case 'queens-flight-register': case 'queens-shipping-registers': {
        panel(ctx, x, y, w, h, o.done ? on : amber); rect(ctx, o.done ? on : amber, x + 10, y + h - 26, (w - 20) * Math.max(0, Math.min(1, Number(o.progress) || 0)), 6);
        code(ctx, id === 'queens-flight-register' ? 'TR-0' : 'QZ17', x + 12, y + 22, on); break;
      }
      case 'queens-resin-membrane': {
        const hit = Number(o.ring) || 0; ctx.fillStyle = hit > 0 ? `rgba(196,150,96,${.55 + .4 * hit})` : 'rgba(120,96,70,.7)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2 + hit * 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3b2c20'; ctx.lineWidth = 2; ctx.stroke(); break;
      }
      case 'queens-crust-pore': { ctx.fillStyle = '#080706'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * .6, w / 2, h * .45, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = o.open ? off : '#4a4638'; ctx.lineWidth = 3; ctx.stroke(); break; }
      case 'queens-ombelle-marker': { rect(ctx, '#8d9396', x + w / 2 - 4, y, 8, h); rect(ctx, o.done ? on : '#c9a54a', x, y + 8, w, 18); resin(ctx, x - 12, y + h - 26, w + 24, 26); code(ctx, 'OMB', x + 3, y + 21, '#101416'); break; }
      case 'queens-ombelle-hatch': { rect(ctx, '#3b4245', x, y, w, h); rect(ctx, '#101416', x + 14, y + 14, w - 28, h - 14); if (!o.done) resin(ctx, x - 8, y + h * (.1 + .7 * Math.min(1, Number(o.progress) || 0)), w + 16, h * (.9 - .7 * Math.min(1, Number(o.progress) || 0))); code(ctx, 'W-Y · OMBELLE', x + 10, y + 11, '#e6e2d2'); break; }
      case 'queens-resin-seal': { const left = 1 - Math.min(1, Number(o.progress) || 0); resin(ctx, x - 8, y + h * (1 - left), w + 16, h * left); break; }
      case 'queens-rockfall': { rect(ctx, '#3a2a22', x, y, w, h); ctx.fillStyle = '#5a4636'; for (let i = 0; i < 6; i++) ctx.fillRect(x + (i % 2) * w * .3, y + h - 34 - i * (h / 7), w * .7, h / 8); break; }
      case 'queens-resin-wall': { rect(ctx, '#1f1e18', x, y, w, h); ctx.strokeStyle = 'rgba(96,98,78,.7)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + 4, y + i * h / 5); ctx.quadraticCurveTo(x + w * .8, y + (i + .5) * h / 5, x + 4, y + (i + 1) * h / 5); ctx.stroke(); } break; }
      case 'queens-emergency-power': { panel(ctx, x, y, w, h, o.done ? on : off); rect(ctx, o.done ? on : amber, x + 10, y + h - 24, (w - 20) * Math.max(0, Math.min(1, Number(o.progress) || 0)), 6); break; }
      case 'queens-ombelle-journal': { panel(ctx, x, y, w, h, o.done ? on : amber); break; }
      default: break;
    }
    return 'primitive';
  } finally { ctx.restore(); }
}
