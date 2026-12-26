import test from 'node:test';
import assert from 'node:assert/strict';
import { STORY_PEOPLE_V188, storyPersonIdV188, getStoryPersonV188 } from '../src/story-people-v188.js';
import { missionPersonOutfitV188 } from '../src/mission-people-v188.js';
import { cinematicSpeakerPortraitKindV188, CINEMATICS_V188 } from '../src/story-cinematics-v188.js';
import { figureViewV188, readProfileV188, FIGURE_TURN_V188 } from '../src/figure-turn-v188.js';
import { ANNEX_PASSENGERS_V188 } from '../src/annex-campaigns-v188.js';
import { SHIP_LIFE_QUESTS_V188 } from '../src/ship-life-quests-v188.js';

test('every named person wears an outfit of the wardrobe and has a look of their own', () => {
  const looks = new Set();
  for (const [id, person] of Object.entries(STORY_PEOPLE_V188)) { assert.ok(missionPersonOutfitV188(person), id); looks.add(JSON.stringify([person.outfit, person.look])); }
  assert.equal(looks.size, Object.keys(STORY_PEOPLE_V188).length);
});
test('names resolve whatever the accents, the callsign or the radio mark, and nobody else is taken', () => {
  for (const [name, id] of [['ÉLOÏSE', 'eloise'], ['DR ANSELME VIRET', 'anselme-viret'], ['SGT DARIO KESSLER · ENREGISTREMENT', 'dario-kessler'], ['Mara Voss « RIVET » · Le même nom', 'mara-voss'], ['Nadia Bensaïd', 'nadia-bensaid'], ['MÉDECIN DE PALLAS RIFT', 'pallas-doctor']]) assert.equal(storyPersonIdV188(name), id, name);
  for (const name of ['', null, 'LT. MARA VEGA', 'GRUE · RADIO', 'TOMAS WREN', 'Jun Park', 'CASSIUS', 'Une place à bord']) assert.equal(storyPersonIdV188(name), null, String(name));
  assert.equal(getStoryPersonV188('toString'), null);
});
test('no film line shows initials any more, except the station computer', () => {
  const bare = Object.values(CINEMATICS_V188).flatMap(film => film.shots).filter(shot => shot.line && cinematicSpeakerPortraitKindV188(shot.line) === 'initials').map(shot => shot.line.speaker);
  assert.deepEqual([...new Set(bare)], ['CASSIUS']);
});
test('those who come aboard and the recruits have a face', () => {
  for (const person of Object.values(ANNEX_PASSENGERS_V188)) if (person.name !== 'Grue') assert.ok(storyPersonIdV188(person.name), person.name);
  for (const quest of SHIP_LIFE_QUESTS_V188.filter(entry => /^recruit-/.test(entry.id))) assert.ok(storyPersonIdV188(quest.giver), quest.giver);
});
test('eight directions give five views; standing still keeps the last one', () => {
  const at = degrees => figureViewV188(Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180));
  assert.deepEqual([0, 45, 90, 135, 180, 225, 270, 315].map(at), ['side', 'front-3q', 'front', 'front-3q', 'side', 'back-3q', 'back', 'back-3q']);
  assert.equal(figureViewV188(0, 0, 'back'), 'back'); assert.ok(FIGURE_TURN_V188.views.includes(at(60)));
});
test('a profile is read from its pixels: body, coat, pack', () => {
  const w = 60, h = 110, data = new Uint8ClampedArray(w * h * 4), put = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) data.set([...c, 255], (y * w + x) * 4); };
  assert.equal(readProfileV188(data, w, h), null);
  put(24, 5, 36, 18, [190, 140, 110]); put(24, 5, 31, 14, [40, 30, 24]); put(22, 18, 38, 55, [120, 40, 30]); put(8, 24, 22, 46, [30, 90, 40]); put(24, 55, 36, 105, [40, 44, 60]);
  const look = readProfileV188(data, w, h);
  assert.equal(look.top, 5); assert.ok(Math.abs(look.axis - 29.5) < 1); assert.ok(look.cloth[0] > 100 && look.trousers[2] > 50); assert.ok(look.pack[1] > 80); assert.equal(look.weapon, null); assert.ok(look.hem < .56);
});

test('those taken aboard stand on their own floor, away from the posts of the others, and speak both languages', async () => {
  const { HUB_GUESTS_V188, hubGuestsAboardV188, hubGuestLineV188 } = await import('../src/hub-guests-v188.js'), { HUB_DECKS } = await import('../src/hub-opening-v88.js');
  for (const entry of HUB_GUESTS_V188) {
    const room = HUB_DECKS[entry.deck].rooms.find(item => item.id === entry.roomId); assert.ok(room && entry.x > room.xStart + 90 && entry.x < room.xEnd - 90, entry.id);
    assert.ok(entry.id === 'grue' || STORY_PEOPLE_V188[entry.id], entry.id); for (const line of entry.lines) assert.ok(line.fr && line.en && line.fr !== line.en, entry.id);
  }
  assert.deepEqual(hubGuestsAboardV188(null), []); assert.deepEqual(hubGuestsAboardV188({ crew: [] }), []);
  assert.equal(hubGuestLineV188('rask', 0, 'en').title, 'Captain Tobiah Rask'); assert.notEqual(hubGuestLineV188('rask', 0).text, hubGuestLineV188('rask', 1).text); assert.equal(hubGuestLineV188('nobody'), null);
});

test('a ship is docked with, a world is landed on, and every invented ship or station has its own outside', async () => {
  const { deriveInsertionPlaceTypeV188: place } = await import('../src/insertion-cinematic-v188.js'), { insertionTargetArtV188 } = await import('../src/insertion-asset-slots-v188.js');
  const { SPACE_HULLS_V188, hullForWorldV188 } = await import('../src/space-hulls-v188.js'), { WORLDS } = await import('../src/content.js'), at = id => WORLDS.find(world => world.id === id);
  for (const id of ['world-23-ryushi', 'world-55-ryushi-depths', 'world-31-nacre-7', 'world-63-nacre-7-depths', 'world-53-bg-386-station']) assert.equal(place({ world: at(id) }), 'atmosphere', id);
  for (const id of ['world-08-pioneer-station', 'world-36-sevastopol-drift', 'world-61-pallas-rift-station', 'world-71-clemence']) assert.equal(place({ world: at(id) }), 'space', id);
  assert.equal(place({ world: at('world-05-lethe'), campaign: { id: 'station-s2', objective: 'restore atmospheric processing' } }), 'space');
  for (const world of WORLDS) { const hull = hullForWorldV188(world.id); if (place({ world }) === 'space') assert.ok(hull || insertionTargetArtV188(world.id).kind === 'reference', world.id); if (hull && hull !== 'crescent') assert.ok(SPACE_HULLS_V188[hull], hull); }
  assert.equal(hullForWorldV188('constructor'), null);
});
test('each lineage is worn by the creatures of its missions only', async () => {
  const { lineageLookV188: look, LINEAGE_LOOKS_V188, drawLineageV188 } = await import('../src/lineage-looks-v188.js'), { queensLineagesOfV188 } = await import('../src/side-campaign-queens-v188.js');
  const of = (id, name) => look(id, queensLineagesOfV188(id), name);
  assert.equal(of('queens-1-5-rask', 'Lurker'), 'reef'); assert.equal(of('queens-1-5-rask', 'Weyland-Yutani Commando'), null); assert.equal(of('queens-2-2-sol', 'Crusher'), 'burrower'); assert.equal(of('queens-2-1-relais', 'Runner'), 'aerial'); assert.equal(of('queens-2-1-relais', 'Crusher'), 'burrower');
  assert.equal(of('orig-recif-2', 'enemy-007-praetorian'), 'reef'); assert.equal(of('legacy-lv895-1', 'enemy-042-combat-synthetic'), 'hyperdyne'); assert.equal(of('legacy-lv895-1', 'enemy-043-weyland-yutani-commando'), null); assert.equal(of('legacy-fury-1', 'enemy-1-tantalus-tunnel-vermin'), 'vermin'); assert.equal(of('fever-2-2-isolement', 'Neomorph — Altered'), 'patient'); assert.equal(of('fever-1-2-x', 'Neomorph'), null); assert.equal(of('bench-3-1-fonderies', 'K-Series Yellow Xenomorph'), 'khepri'); assert.equal(of('campaign-001', 'Drone / Big Chap'), null); assert.equal(of(undefined, undefined), null);
  for (const id of ['reef', 'burrower', 'aerial', 'mother']) assert.ok(LINEAGE_LOOKS_V188[id]); assert.equal(drawLineageV188({}, { w: 1, h: 1 }, 'reef', () => {}), false);
});

test('the hive chapters show the captive, HUSH-6 and Éloïse where their stations are, and no production note', async () => {
  const { hivePeopleNowV188 } = await import('../src/hive-people-v188.js');
  const stations = [{ id: 'rescue', x: 2230, floorY: 460 }, { id: 'hush', x: 1180, floorY: 760 }, { id: 'nexus', x: 3150, floorY: 760 }];
  const ids = state => hivePeopleNowV188(state, stations).map(who => who.id);
  assert.deepEqual(ids({ operationId: 'jeri-false-son', rescued: false }), ['captive']);
  assert.deepEqual(ids({ operationId: 'jeri-false-son', rescued: true }), []);
  assert.deepEqual(ids({ operationId: 'eloise-uncrowned-queen' }), ['hush', 'eloise']);
  assert.deepEqual(ids({ operationId: 'atax-false-queen' }), []); assert.deepEqual(hivePeopleNowV188(null), []);
  const { readFileSync } = await import('node:fs');
  for (const file of ['hive-missions-v131', 'mecha-missions-v131']) assert.doesNotMatch(readFileSync(new URL(`../src/${file}.js`, import.meta.url), 'utf8'), /ART DÉDIÉ INCOMPLET|ART ORIGINAL DE PROTOTYPE|planches dédiées/);
});

test('worn metal falls back to the plain drawing when there is no canvas', async () => {
  const { drawMetalSkinV188 } = await import('../src/metal-skin-v188.js'); let drawn = 0; const ctx = {};
  assert.equal(drawMetalSkinV188(ctx, { x: 0, y: 0, w: 10, h: 10 }, target => { drawn += 1; assert.equal(target, ctx); }), false); assert.equal(drawn, 1);
});

test('player wording: production notes leave the screen, everything else stays, in both languages', async () => {
  const { playerWordingV188: f } = await import('../src/player-wording-v188.js');
  for (const [from, to] of [
    ['Xeno-Brute — Lot AlienTentalus — adaptation de jeu non canonique · coût 5', 'Xeno-Brute · coût 5'],
    ['Eloise — Pack 270926 — design utilisateur, simulation non canonique · coût 3', 'Eloise · coût 3'],
    ['Praetorian · atlas animé existant · coût 3', 'Praetorian · coût 3'], ['Praetorian · existing animated atlas', 'Praetorian'],
    ['Haut · Tenue de travail · adaptation Amanda', 'Haut · Tenue de travail · Amanda'],
    ['Référence utilisateur 06 — bipede tigre', 'Bipède tigre'], ['HIVE · Tantalus Original Adaptations', 'HIVE · Tantalus'],
    ['Route rouge ou noire. Visuels originaux de prototype.', 'Route rouge ou noire.'], ['Large-scale duel. Original prototype visuals.', 'Large-scale duel.']
  ]) assert.equal(f(from), to);
  for (const same of ['M41 Darnall Prototype', 'Certification, confinement, poursuite, adaptation, ruche et apex.', 'Exporter la vue PNG', 'Pack dorsal cosmétique', 'CANON DE 20 mm', 'Même niveau 3 · validé', '', null, 12]) assert.equal(f(same), same);
});

test('the dock: allied salvagers are armed, fire at what they can see, and never through a closed bulkhead', async () => {
  const { STATION_PEOPLE_V188 } = await import('../src/mission-people-v188.js');
  const { resolveHeldWeaponProfileV125 } = await import('../src/held-weapon-profiles-v125.js');
  for (const person of STATION_PEOPLE_V188.armedSalvagers) assert.ok(resolveHeldWeaponProfileV125({ id: person.armed })?.portable);
  const { withStationMissionLevelsV188 } = await import('../src/station-mission-levels-v188.js');
  const Engine = withStationMissionLevelsV188(class {}), hits = [], engine = Object.create(Engine.prototype);
  Object.assign(engine, { stationLevelV188: { grue: 'ally', runtime: {}, places: { decks: { low: 700 }, grue: { x: 500 } } }, doors: [], enemies: [{ id: 'a', alive: true, x: 700, y: 610, w: 40, h: 90 }, { id: 'far', alive: true, x: 2000, y: 610, w: 40, h: 90 }],
    applyEnemyDamage: (enemy, amount, source) => hits.push([enemy.id, amount, source.owner]) });
  for (let i = 0; i < 40; i += 1) engine.fireSalvagersV188(.1);
  assert.deepEqual(hits, [['a', 9, null], ['a', 9, null]]);
  engine.doors = [{ x: 620, y: 500, w: 40, h: 200, open: false }]; for (let i = 0; i < 40; i += 1) engine.fireSalvagersV188(.1); assert.equal(hits.length, 2);
});

test('Bioforge cycles: each step of the airlock, the burn and the exit shower are heard once', async () => {
  const { bioforgeLabCuesV188: cues, playPurgeBurnV188 } = await import('../src/bioforge-lab-sound-v188.js');
  const { AUDIO_CUES_V188 } = await import('../src/audio-cues-v188.js');
  const rest = { stage: 0, mode: null, active: false, complete: false, interrupted: 0 };
  assert.deepEqual(cues(null, rest), []); assert.deepEqual(cues(rest, rest), []);
  assert.deepEqual(cues(rest, { ...rest, stage: 1 }), ['door-open']); assert.deepEqual(cues({ ...rest, stage: 1 }, { ...rest, stage: 2 }), ['airlock-depressurize']);
  const out = { ...rest, mode: 'egress' }; assert.deepEqual(cues(rest, out), ['burn']);
  assert.deepEqual(cues(out, { ...out, active: true }), ['airlock-pressurize']); assert.deepEqual(cues({ ...out, active: true }, { ...out, interrupted: 1 }), ['panel-refused']);
  assert.deepEqual(cues({ ...out, active: true }, { ...out, complete: true }), ['door-open']);
  for (const id of ['door-open', 'airlock-depressurize', 'airlock-pressurize', 'panel-refused']) assert.ok(AUDIO_CUES_V188.some(cue => cue.id === id), id);
  assert.equal(playPurgeBurnV188(null), false);
});

test('hypersleep: nothing under 30 days, then one steady remark per member; a synthetic watched', async () => {
  const { crewSleepLineV188: line } = await import('../src/crew-sleep-lines-v188.js');
  const save = days => ({ voyageV188: { sleepDays: days } });
  assert.equal(line(save(12), 'inez-harlow'), null);
  for (const days of [40, 200, 500]) for (const language of ['fr', 'en']) {
    const human = line(save(days), 'inez-harlow', { language }), machine = line(save(days), 'bishop-9', { synthetic: true, language });
    assert.ok(human && machine && human !== machine && !/\{days\}/.test(human + machine)); assert.equal(line(save(days), 'inez-harlow', { language }), human);
  }
  assert.match(line(save(40), 'bishop-9', { synthetic: true }), /40 jours/);
});

test('Jeri has a body of its own: arms on the weapon, kneeling, crawling on walls and under walkways', async () => {
  const { jeriPoseV188: pose, isJeriV188, drawJeriV188 } = await import('../src/jeri-look-v188.js');
  const on = (more, surface = null, time = 0) => pose({ alive: true, grounded: true, facing: 1, vx: 0, vy: 0, ...more }, surface, time), held = (face, distance = 0) => ({ mode: 'attached', face, distance });
  assert.ok(on({}).frame < 8); assert.equal(on({ crouching: true }).frame, 26); assert.equal(on({ grounded: false, vy: -90 }).frame, 12); assert.equal(on({ downed: true }).frame, 28);
  for (let t = 0; t < 1; t += .05) { const { frame } = on({ vx: 120 }, null, t); assert.ok(frame >= 8 && frame <= 15); }
  assert.equal(on({ vx: -120 }, null, .1).frame + on({ vx: 120 }, null, .1).frame, 23); // walking backwards plays the steps backwards
  assert.equal(on({}, held('underside')).turn, Math.PI); assert.equal(on({}, held('left')).turn, -Math.PI / 2); assert.equal(on({}, held('right')).turn, Math.PI / 2);
  assert.equal(on({}, held('left')).facing, 1); assert.equal(on({ vy: 60 }, held('left')).facing, -1); // head first, down the wall
  assert.equal(new Set([0, 16, 48].map(distance => on({}, held('left', distance)).frame)).size, 3);
  assert.equal(isJeriV188({ hiveV131: { operationId: 'jeri-false-son' }, isHiveMissionV131: () => true }), true); assert.equal(isJeriV188({ hiveV131: { operationId: 'atax-false-queen' }, isHiveMissionV131: () => true }), false); assert.equal(isJeriV188({}), false);
  assert.equal(drawJeriV188({}, {}, {}, () => {}), false);
});
