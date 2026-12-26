// V188 — who stands in the chapters « Le faux fils » and « La reine sans couronne » (bible §15.7): the cocooned captive Jeri
// comes for, HUSH-6 beside its local memory, Éloïse at the nexus. Éloïse is shown by the picture the game already owns; HUSH-6
// wears clothes of the wardrobe. Places, postures and faces are [PROPOSÉ].
import { drawLevelPictureV188 } from './level-slot-pictures-v188.js';
import { drawMissionPersonV188 } from './mission-people-v188.js';

const F = Object.freeze, person = (outfit, skin, hair, hairStyle, pose = 'crouch') => F({ outfit: `outfit-${outfit}`, look: F({ headgear: 'none', skin, hair, hairStyle }), pose });
export const HUSH6_V188 = person('medical-tunic-v188', '#d9d6cf', '#c4c0b6', 'shaved');
const HUSH6_UP = F({ ...HUSH6_V188, pose: 'stand' });
const ELOISE = F({ src: '/assets/openai/sprites/static-import-v106/synth-eloise.png', rect: F([145, 10, 745, 1500]), height: 94 }); let picture = null;
/** English of the sentences of these chapters and of the chapters of TR-0 that changed since the reviewed catalogue. */
export const HIVE_CHAPTER_PAIRS_V188 = F([
  ['Profils phéromonaux, dissonance et corps segmenté. Mission originale du Tantalus.', 'Pheromone profiles, dissonance and a segmented body. Original Tantalus mission.'],
  ['Charge finie, loyauté, ordres et contrôle à distance sûr. Mission originale du Tantalus.', 'Finite charge, loyalty, orders and safe remote control. Original Tantalus mission.'],
  ['Trois consciences, Chœur, douleur et topologie mutable. Mission originale du Tantalus.', 'Three consciousnesses, Choir, pain and a shifting layout. Original Tantalus mission.'],
  ['Adaptation originale du Tantalus. Le marine sélectionné garde son apparence.', 'Original Tantalus adaptation. The selected marine keeps their own appearance.'],
  ['Adaptation originale du Tantalus. Vous jouez Jeri, synthétique bâti comme un drone.', 'Original Tantalus adaptation. You play Jeri, a synthetic built like a drone.'],
  ['Adaptation jouable originale : Reine-Mère rouge, gardes et trois Chœurs.', 'Original playable adaptation: red Queen Mother, guards and three Choirs.'],
  ['Adaptation jouable originale : faune, nids et ruche à explorer.', 'Original playable adaptation: wildlife, nests and a hive to explore.']
]);
/** Who is there now: pure. */
export function hivePeopleNowV188(state, stations = []) {
  const at = id => stations.find(station => station.id === id), now = [];
  if (state?.operationId === 'jeri-false-son' && !state.rescued && at('rescue')) now.push({ id: 'captive', x: at('rescue').x + 58, floorY: at('rescue').floorY });
  if (state?.operationId === 'eloise-uncrowned-queen') { if (at('hush')) now.push({ id: 'hush', x: at('hush').x + 62, floorY: at('hush').floorY, up: Boolean(state.hushSaved) }); if (at('nexus')) now.push({ id: 'eloise', x: at('nexus').x + 74, floorY: at('nexus').floorY }); }
  return now;
}
function drawEloise(ctx, x, floorY, facing, breath) {
  if (!picture) { if (typeof globalThis.Image !== 'function') return false; picture = new globalThis.Image(); picture.decoding = 'async'; picture.src = ELOISE.src; }
  if (!picture.complete || !picture.naturalWidth) return false;
  const [sx, sy, sw, sh] = ELOISE.rect, h = ELOISE.height, w = h * sw / sh; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.beginPath(); ctx.ellipse(x, floorY - 1, 24, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(x, floorY); if (facing > 0) ctx.scale(-1, 1); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(picture, sx, sy, sw, sh, -w / 2, -h - breath, w, h + breath); ctx.restore(); return true; // the picture looks left
}
export function drawHivePeopleV188(ctx, state, stations, { x = 0, time = 0, reduced = false } = {}) {
  for (const who of hivePeopleNowV188(state, stations)) { const facing = x < who.x ? -1 : 1;
    if (who.id === 'eloise') drawEloise(ctx, who.x, who.floorY, facing, reduced ? 0 : .5 + .5 * Math.sin(time * 1.4)); else if (who.id === 'captive') drawLevelPictureV188(ctx, 'cocoon', who.x - 24, who.floorY - 118, 48, 118, { tint: 'rgba(16,22,20,.42)' }); else drawMissionPersonV188(ctx, who.up ? HUSH6_UP : HUSH6_V188, { x: who.x, feetY: who.floorY, facing, time, reduced }); }
}
