// V188 — painted walls of the places, props that are real pictures, and the people really seen in the MIRE archives.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, openSync, readSync, closeSync } from 'node:fs';
import { PLACE_WALLS_V188, placeWallNamesV188, placeWallsV188 } from '../src/place-walls-v188.js';
import { ANNEX_PIECE_SKINS_V188, ANNEX_PIECE_ART_V188, ANNEX_WALL_PIECES_V188, ANNEX_SETS_V188 } from '../src/annex-art-v188.js';
import { WORLD_MISSIONS_V188 } from '../src/world-missions-v188.js';
import { ARCHIVE_PERSONAS_V188, ARCHIVE_MARINES_V188, archivePersonaV188 } from '../src/archive-persona-looks-v188.js';
import { squadRigAppearanceV188 } from '../src/squad-motion-rig-v188.js';
import { personaHeadV188 } from '../src/squad-crew-likeness-v188.js';
import { getCostumeOutfitV165 } from '../src/player-costume-outfits-v165.js';

const file = src => new URL(`..${src}`, import.meta.url);
function size(src) { const fd = openSync(file(src), 'r'), head = Buffer.alloc(24); readSync(fd, head, 0, 24, 0); closeSync(fd); return [head.readUInt32BE(16), head.readUInt32BE(20)]; }

test('every wall is an existing picture and its band lies inside it', () => {
  for (const [name, { src, y0, y1 }] of Object.entries(PLACE_WALLS_V188)) { assert.ok(existsSync(file(src)), `${name}: ${src}`); const [, h] = size(src); assert.ok(y0 >= 0 && y1 - y0 > 150 && y1 <= h, `${name}: ${y0}-${y1} of ${h}`); }
});

test('every place names known walls, or keeps its computed wall on purpose', () => {
  const arts = Object.keys(ANNEX_SETS_V188), worlds = [...new Set(WORLD_MISSIONS_V188.map(m => m.worldId))]; let dressed = 0, bare = 0;
  for (const worldId of ['', ...worlds]) for (const art of arts) { const names = placeWallNamesV188({ worldId, art }); if (!names) { bare++; continue; } dressed++; for (const name of names) assert.ok(PLACE_WALLS_V188[name], `${worldId}/${art}: ${name}`); }
  assert.ok(dressed > bare, `${dressed} dressed, ${bare} bare`);
  assert.deepEqual(placeWallNamesV188({ worldId: '', art: 'unknown' }), null);
});

test('without pictures the former walls stay', () => { assert.equal(placeWallsV188({ annexMissionV188: { spec: WORLD_MISSIONS_V188[0] } })?.walls ?? null, null); });

test('every prop picture exists, with its crop inside', () => {
  for (const [id, { src, rect, width }] of Object.entries(ANNEX_PIECE_ART_V188)) { assert.ok(existsSync(file(src)), `${id}: ${src}`); assert.ok(width > 40);
    if (rect) { const [w, h] = size(src); assert.ok(rect[0] + rect[2] <= w && rect[1] + rect[3] <= h, `${id} crop`); } }
  const used = new Set(Object.values(ANNEX_SETS_V188).flat().map(([piece]) => piece)); for (const id of ANNEX_WALL_PIECES_V188) assert.ok(used.has(id), id);
});

test('every set piece is a picture or carries a painted surface; the few plain ones are named', () => {
  const plain = [...new Set(Object.values(ANNEX_SETS_V188).flat().map(([piece]) => piece))].filter(id => !ANNEX_PIECE_ART_V188[id] && !ANNEX_PIECE_SKINS_V188[id]).sort();
  assert.deepEqual(plain, ['acidhole', 'cable', 'camera', 'cocoon', 'heater', 'stake', 'trophy']);
  for (const [id, { src }] of Object.entries(ANNEX_PIECE_SKINS_V188)) assert.ok(existsSync(file(src)), `${id}: ${src}`);
});

test('nobody unarmed walks about an archive in the uniform that has a rifle painted in', () => {
  let seen = 0;
  for (const { id, env } of WORLD_MISSIONS_V188) { if (!env.persona || env.costume === 'marine') continue; seen++; const who = archivePersonaV188(env), costume = env.costume || who?.costume;
    assert.ok(costume && getCostumeOutfitV165(costume)?.slots?.torso, `${id}: ${env.persona.en}`); }
  assert.ok(seen > 40);
});

test('named characters bring their own head; the clothes stay the worn ones', () => {
  for (const [name, { look }] of [...Object.entries(ARCHIVE_PERSONAS_V188), ...Object.entries(ARCHIVE_MARINES_V188)]) { assert.match(look.skin, /^#[0-9a-f]{6}$/, name); const painter = personaHeadV188(look); assert.equal(typeof painter.drawHead, 'function'); assert.equal(painter.drawTorso, undefined); assert.equal(personaHeadV188(look), painter); }
  assert.equal(personaHeadV188(null), null); assert.deepEqual(JSON.parse(JSON.stringify(ARCHIVE_PERSONAS_V188['Ellen Ripley'])).look, ARCHIVE_PERSONAS_V188['Ellen Ripley'].look, 'plain data: a checkpoint can copy it');
});

test('the marines of 1986 wear their own armour; any other archive marine keeps the uniform', () => {
  const wear = crewId => squadRigAppearanceV188({ squadMember: true, archiveUniformV188: true, crewId }).slots;
  assert.equal(wear('mire-vasquez').helmet, 'headband-vasquez-v129'); assert.equal(wear('mire-vasquez').back, 'back-smartgun-harness-v129'); assert.equal(wear('mire-drake').helmet, null);
  assert.equal(wear('mire-hudson').torso, 'torso-hudson-v129'); assert.deepEqual(wear('mire-alpha'), wear('mire-beta')); assert.notEqual(wear('mire-alpha').torso, 'torso-hudson-v129');
});
