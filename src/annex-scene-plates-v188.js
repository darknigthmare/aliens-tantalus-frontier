// V188 — the pictures of the return scenes of the four annex campaigns, of the world missions and of the ship's quests.
// They were set pieces on a plain gradient, or flat shapes. Each now shows the place it talks about: the painted wall
// the mission itself is lined with (place-walls-v188.js), or the picture of an open land. Every picture was already in
// the game. No computed set piece stands in front: flat shapes looked pasted on the painting.
import { PLACE_WALLS_V188, placeWallNamesV188 } from './place-walls-v188.js';
import { ScenePictureLoaderV188, SCENE_STAGE_V188 } from './scene-picture-loader-v188.js';

const { width: W, height: H } = SCENE_STAGE_V188, F = Object.freeze;
const X = '/assets/openai/stages/xeno-trials-v19', R = '/assets/openai/hub/rooms/', C = '/assets/content/v188/colony/';
const view = (src, y0 = 0, y1 = 0, x = .5) => F({ src, y0, y1, x });
/** Open lands, which have no wall, and the rooms of the ship. Rows of the picture that are kept; 0 = down to the edge. */
const DESERT = view(PLACE_WALLS_V188.ryushi.src, PLACE_WALLS_V188.ryushi.y0, PLACE_WALLS_V188.ryushi.y1), FOREST = view(`${X}2/print/euryale-rainforest.png`, 246, 480), HILLS = view(`${X}2/games/lethe-dead-hills.png`, 0, 640);
const LANDS = F({
  caravan: DESERT, desert: DESERT, farm: DESERT, road: HILLS, jungle: FOREST, swamp: FOREST, overgrown: view(`${X}2/games/lv895-engineer-ruins.png`, 0, 700), altar: view(PLACE_WALLS_V188.ruins.src, PLACE_WALLS_V188.ruins.y0, PLACE_WALLS_V188.ruins.y1),
  snow: view(`${X}6/bouvet-pyramid-entrance-base.png`, 0, 560), asteroid: view(`${X}3/frontier/salvage-cradle.png`, 0, 330), crater: view(`${X}6/fiorina-evac-shore-base.png`, 0, 760), armoury: view(`${R}industrial-armory.png`)
});
const SHIP = F({ 'life-mess': view(`${R}habitat-mess.png`), 'life-armory': view(`${R}industrial-armory.png`), 'life-plates': view(`${C}quest-tags.png`) });
const parse = slot => { const [art, worldId = ''] = String(slot || '').replace(/^annex-/, '').split('@'); return { art, worldId }; };
/** Pure. The picture of a slot: `annex-<set>`, `annex-<set>@<world>` or a quest of the ship. Always one. */
export function annexSceneViewV188(slot) {
  if (Object.hasOwn(SHIP, slot || '')) return SHIP[slot];
  const { art, worldId } = parse(slot), walls = placeWallNamesV188({ art, worldId });
  if (!worldId && Object.hasOwn(LANDS, art)) return LANDS[art];
  const wall = PLACE_WALLS_V188[(walls || placeWallNamesV188({ art }) || [])[0]];
  return wall ? view(wall.src, wall.y0, wall.y1 + 20) : LANDS[art] || HILLS;
}
function paint(ctx, slot, images) {
  const { src, y0, y1, x } = annexSceneViewV188(slot), image = images[src], ih = (y1 || image.naturalHeight) - y0, iw = image.naturalWidth, k = Math.max(W / iw, H / ih), sw = W / k, sh = H / k;
  ctx.drawImage(image, (iw - sw) * x, y0 + ih - sh, sw, sh, 0, 0, W, H);
  if (Object.hasOwn(SHIP, slot)) return;
  const g = ctx.createLinearGradient?.(0, H * .55, 0, H); if (g) { g.addColorStop(0, 'rgba(3,6,8,0)'); g.addColorStop(1, 'rgba(3,6,8,.78)'); ctx.fillStyle = g; ctx.fillRect(0, H * .55, W, H * .45); }
  const v = ctx.createRadialGradient?.(W / 2, H / 2, 260, W / 2, H / 2, 800); if (v) { v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
}
export class AnnexSceneLoaderV188 extends ScenePictureLoaderV188 {
  constructor(options = {}) { super({ ...options, sources: slot => [annexSceneViewV188(slot).src], paint }); }
}
export const SHIP_LIFE_SLOTS_V188 = F(Object.keys(SHIP));
