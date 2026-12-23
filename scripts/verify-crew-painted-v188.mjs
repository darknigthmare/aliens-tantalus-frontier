// V188 — the named crew, painted: head from the character's own atlas, wardrobe clothes dyed to its colours.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CREW_PAINTED_V188, crewPaintedSlotsV188, crewPaintedPainterV188, dyePixelsV188 } from '../src/crew-painted-v188.js';
import { SQUAD_CREW_LIKENESS_V188 } from '../src/squad-crew-likeness-v188.js';
import { normalizePlayerAppearanceV126, PLAYER_APPEARANCE_ITEMS_V126 } from '../src/player-appearance-v126.js';
import { getPlayerCostumeTorsoV165 } from '../src/player-costume-parts-v165.js';
import { WORK_OUTFIT_VARIANTS_V188 } from '../src/player-work-outfits-v188.js';
// A dyed working garment (V188) is cut from another piece: its measures are those of that piece.
const cutOf = id => WORK_OUTFIT_VARIANTS_V188[id]?.base || id;

const inside = ([x, y], poly) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, ay] = poly[i], [bx, by] = poly[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit; } return hit; };

test('each of the sixteen has an atlas, an outline that holds ear and nose, and clothes that exist', () => {
  const looks = Object.values(SQUAD_CREW_LIKENESS_V188); assert.equal(looks.length, 16); assert.equal(Object.keys(CREW_PAINTED_V188).length, 16);
  for (const { slug } of looks) { const entry = CREW_PAINTED_V188[slug]; assert.ok(entry, slug); assert.ok(existsSync(new URL(`../assets/openai/sprites/normalized/npcs/${slug}-mission-sheet.png`, import.meta.url)), slug);
    assert.ok(entry.nose[0] - entry.ear[0] > 15, `${slug} faces right`); assert.ok(inside(entry.ear, entry.clip), `${slug} ear`); assert.ok(inside([entry.nose[0] - 1, entry.nose[1]], entry.clip), `${slug} nose`);
    for (const [x, y] of entry.clip) assert.ok(x > 0 && y > 0 && x < 256 && y < 256);
    const slots = crewPaintedSlotsV188(slug); assert.deepEqual(normalizePlayerAppearanceV126({ schema: 126, slots }).slots, slots, `${slug}: every piece is known`); assert.equal(slots.helmet, null, 'the head brings its own headgear'); }
});

test('without pictures nothing is promised: the former likeness is drawn', () => { assert.equal(crewPaintedPainterV188(Object.values(SQUAD_CREW_LIKENESS_V188)[0]), null); assert.equal(crewPaintedPainterV188(null), null); });

test('dye keeps the folds and the transparency, and tells cloth from skin', () => {
  const data = Uint8ClampedArray.from([60, 90, 160, 255, 30, 45, 80, 255, 210, 150, 110, 255, 9, 9, 9, 0]), out = dyePixelsV188(data.slice(), '#4c5438', '#5a3a28');
  assert.ok(out[1] > out[2] && out[5] > out[6], 'cloth is olive'); assert.ok(out[1] > out[5], 'the fold stays darker'); assert.ok(out[8] > out[9] && out[9] > out[10] && out[8] < 150, 'skin takes its own tone'); assert.deepEqual([...out.slice(12)], [9, 9, 9, 0]);
  assert.deepEqual([...dyePixelsV188(data.slice(), null, null)], [...data]);
});

test('every wardrobe torso cut with an open armhole says where it is, so that the sleeve fills it', () => {
  for (const { id } of PLAYER_APPEARANCE_ITEMS_V126.filter(item => /^torso-.*-v1(65|8\d)$/.test(item.id))) for (const facing of [1, -1]) { const part = getPlayerCostumeTorsoV165(cutOf(id), facing, 'upright')?.part; assert.ok(part?.apertures?.arm && part.apertures.neck, `${id} ${facing}`); assert.ok(Math.hypot(part.apertures.arm.x - part.joints.near.x, part.apertures.arm.y - part.joints.near.y) < 40, `${id}: near the shoulder`); }
});
