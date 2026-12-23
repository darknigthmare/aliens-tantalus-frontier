// V188 — named art slots of the dedicated levels of « La Saison des Reines », arcs 2 and 3 (bible §14.5,
// §14.6, §30.2, §30.3; spec 011, T106). No image was generated for this lot: every slot is a Canvas
// placeholder. A slot becomes an image only when a PNG is committed at its path AND its id is listed in
// QUEENS_LEVEL_ART_FILES_PRESENT_V188. Logical boxes follow the project scale, 1 m ≈ 51 px (marine 44 × 92 px).
//
// fidelity: 'documented' (look seen in a cited work), 'adapted' (project adaptation of a documented
// element), 'to-define'. Gorge-Seize, the lineages, TR-0 and Ombelle Base are project creations; no slot
// claims a 1:1 franchise fidelity. Documented looks: resin over walls and openings, the ribbed hive
// surface (Aliens, 1986); a company outpost with stencilled panels (Aliens, 1986; Alien 3, 1992).
import { drawOuterFormV188 } from './outer-level-forms-v188.js';
import { drawTownspersonV188 } from './mission-people-v188.js';
import { lamp } from './colony-level-forms-v188.js';
import { drawColonyCivilianV188 } from './colony-level-art-v188.js';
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

/** Draws a slot into its box (feet on `bottom`). Every slot of this lot is a primitive. */
export function drawQueensLevelSlotV188(ctx, id, x, bottom, o = {}) {
  const entry = queensLevelArtSlotV188(id);
  if (!entry) throw new Error(`Unknown queens level slot: ${id}`);
  const w = o.w || entry.width, h = o.h || entry.height, y = bottom - h, on = '#7dff9a', off = '#e15b4f', amber = '#e0a33a';
  ctx.save();
  try {
    if (drawOuterFormV188(ctx, id, x, y, w, h, o)) {
      if (id === 'queens-cave-town-gate') code(ctx, 'G-16', x + w / 2 - 12, y + 27, '#e6e2d2');
      else if (id === 'queens-flight-register') code(ctx, 'TR-0', x + w * .62 + 14, y + 17, on);
      else if (id === 'queens-shipping-registers') code(ctx, 'QZ17', x + w * .62 + 14, y + 17, on);
      else if (id === 'queens-ombelle-marker') code(ctx, 'OMB', x + 5, y + 21, '#101416');
      else if (id === 'queens-ombelle-hatch') code(ctx, 'W-Y · OMBELLE', x + 10, y + 12, '#e6e2d2');
      if (id === 'queens-cliff-nest' && Number(o.progress) > 0 && !o.burnt) rect(ctx, amber, x, y + h + 4, w * Math.min(1, o.progress), 4);
      return 'primitive';
    }
    switch (id) {
      // The people of Gorge-Seize: their own faces and work clothes, a lamp lit beside the head.
      case 'queens-miner': case 'queens-foreman': { const facing = o.facing || 1; if (!drawTownspersonV188(ctx, id === 'queens-foreman' ? 'foreman' : 'miners', o.index, { x: x + w / 2, feetY: y + h, facing, time: Number(o.time) || 0 })) drawColonyCivilianV188(ctx, { x: x + w / 2, feetY: y + h, row: id === 'queens-foreman' ? 1 : 2 - Math.abs(Math.floor(Number(o.index) || 0)) % 3, facing: 1 }, { ImageCtor: o.ImageCtor || globalThis.Image }); lamp(ctx, x + w / 2 + 6 * facing, y + 8, 14, '255,226,160', .5); break; }
      case 'queens-tremor': {
        const pulse = .5 + .5 * Math.sin((Number(o.time) || 0) * 18); ctx.strokeStyle = `rgba(226,181,58,${.5 + .5 * pulse})`; ctx.lineWidth = 3;
        ctx.beginPath(); for (let i = 0; i < 6; i++) { ctx.moveTo(x + w / 2, y + h); ctx.lineTo(x + w / 2 + (i - 2.5) * w * .18, y + h - 10 - (i % 2) * 12); } ctx.stroke();
        ctx.fillStyle = `rgba(150,110,70,${.25 + .3 * pulse})`; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * .4, w * .45, h * .5, 0, 0, Math.PI * 2); ctx.fill(); break;
      }
      case 'queens-gust': {
        const dir = o.direction < 0 ? -1 : 1, t = Number(o.time) || 0; ctx.strokeStyle = `rgba(226,214,180,${o.warning ? .18 : .4})`; ctx.lineWidth = 2;
        for (let i = 0; i < 14; i++) { const yy = y + 40 + i * 46, xx = ((t * 900 * dir + i * 173) % (w + 300) + w + 300) % (w + 300) - 150; ctx.beginPath(); ctx.moveTo(x + xx, yy); ctx.lineTo(x + xx - dir * 120, yy + 6); ctx.stroke(); }
        break;
      }
      case 'queens-dive-shadow': { ctx.fillStyle = 'rgba(8,6,6,.55)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill(); break; }
      default: break;
    }
    return 'primitive';
  } finally { ctx.restore(); }
}
