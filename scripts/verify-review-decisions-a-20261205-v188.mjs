// V188 — owner decisions of 2026-12-05 on the three coherence reviews (lot A): RM-1, RM-2, RM-3, Q-R1, Q-R2,
// Q-R3, Q-R4, Q-IF-1, Q-IF-2, Q-IF-5, Q-IF-6, Q-IF-7, R-10, IF-03, IF-04
// (docs/development/QUESTIONS_PROPRIETAIRE_V188.md, section of 2026-12-05).
// Fixtures: default saves (createDefaultSave), the real catalogues (src/content.js), the real mission engine
// through scripts/engine-host-v188.mjs (QZ-17, seed 7), the real hub prototype with the hunt layer (no canvas,
// no DOM, as scripts/verify-interlude-hunt-v188.mjs). Injections, declared where used: the marine's position and
// facing, the hub's held fire set (`fireHeldV188`), held movement keys, a bulkhead weld or the bulkhead route,
// convoy drops and the bridge choice written into the Act V state, the origin of the profile.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDefaultSave } from '../src/save.js';
import { CAMPAIGNS, WORLDS } from '../src/content.js';
import { WEAPONS, ENEMIES } from '../src/content-core-v50.js';
import { queensSceneV188, QUEENS_EGG_HOST_V188 } from '../src/side-campaign-queens-v188.js';
import { QUEENS_SCENE_SLOTS_V188 } from '../src/queens-scene-plates-v188.js';
import { LEGACY_CAMPAIGNS_V131, LEGACY_STATIONS_V131, validateLegacyOperationStateV131, createLegacyOperationStateV131 } from '../src/legacy-operation-state-v131.js';
import { NOSTROMO_ARCHIVE_V188 } from '../src/legacy-operations-v131.js';
import { buildAnnexMissionNamesV188, annexEraSuffixV188, annexPlaceNameV188, annexSettingNoteV188, ANNEX_NOSTROMO_SISTER_SHIP_V188 } from '../src/annex-mission-names-v188.js';
import { selectStoryEncounterRosterV188, STORY_ENCOUNTER_ROSTERS_V188, marineEnemyNameV188 } from '../src/story-encounter-roster-v188.js';
import { QZ17_ENTRY_PATROL_SPAWN_V188, QZ17_SIGN_CAPTIONS_V188 } from '../src/qz17-level-dressing-v188.js';
import { velezM41aReminderDueV188, markVelezM41aReminderV188, VELEZ_M41A_BEAT_V188, M4A3_ID_V188, M41A_ID_V188, HUB_CRISIS_CLEARED_TOAST_V188,
  destroyedSiteV188 } from '../src/story-coherence-decisions-v188.js';
import { startInterludeV188, interludeCrisisDeckBoundV188 } from '../src/story-campaign-v188.js';
import { createHubCrisis } from '../src/world-crisis-core.js';
import { HubGame as HubV51, HUB_DECKS, HUB_WORLD } from '../src/hub-v51-runtime.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { withHubInterludeHuntV188, INTERLUDE_STALKER_V188 } from '../src/hub-interlude-hunt-v188.js';
import { act5ConvoyArrivedV188, act5Origin18LineV188 } from '../src/story-act5-v188.js';
import { EN_CATALOG_V185 } from '../src/i18n-en-catalog-v185.js';
import { TANTALUS_I18N_DELTA_V188 } from './i18n-tantalus-xeno-merge-v188.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const campaign = id => CAMPAIGNS.find(entry => entry.id === id);

test('RM-1: the seized egg plays its full cycle (parasite, a named host, the burst, the adult)', () => {
  const pages = queensSceneV188({}, 'egg-crisis-alert', 'fr').pages;
  assert.deepEqual(pages.map(page => page.slot), ['queens-egg-facehugger', 'queens-egg-host', 'queens-egg-burst', 'queens-egg-crisis']);
  for (const slot of ['queens-egg-facehugger', 'queens-egg-host', 'queens-egg-burst']) assert.ok(QUEENS_SCENE_SLOTS_V188.includes(slot), slot);
  assert.match(pages[0].text, /parasite/i); assert.match(pages[1].text, new RegExp(QUEENS_EGG_HOST_V188.name));
  assert.match(pages[2].text, /poitrine s’ouvre/); assert.match(pages[3].text, /deux mètres/);
  const en = queensSceneV188({}, 'egg-crisis-alert', 'en').pages;
  assert.equal(en.length, 4); assert.match(en[1].text, new RegExp(QUEENS_EGG_HOST_V188.name));
  assert.match(read('src/app.js'), /RM-1: a scene with pages \(the seized egg's cycle\) turns them with NEXT/);
});

test('RM-2: the Nostromo archive is faithful to Alien (1979): a crew member, no firearm, the creature survives', () => {
  const nostromo = LEGACY_CAMPAIGNS_V131.find(entry => entry.id === 'special-nostromo-v131');
  assert.ok(nostromo && nostromo.specialOperationId === 'mire-archive-001', 'mission id unchanged');
  assert.match(nostromo.objective, /Narcissus/); assert.match(nostromo.objective, /la créature survit/);
  assert.doesNotMatch(nostromo.limitations, /casting actuel/); assert.match(nostromo.summary, /sans arme à feu/);
  const weapon = WEAPONS.find(entry => entry.id === NOSTROMO_ARCHIVE_V188.weaponId);
  assert.ok(weapon, 'the Nostromo flamethrower is a catalogue weapon');
  assert.equal(NOSTROMO_ARCHIVE_V188.fuelReserve, 60, 'no 180-round reserve');
  assert.ok(LEGACY_STATIONS_V131.nostromo.some(station => station.label === 'CONDUITS · REPOUSSER AU FEU'));
  // A checkpoint taken after the creature fled into the ducts (no actor left) stays admitted.
  const state = createLegacyOperationStateV131('nostromo');
  const fled = { ...state, stage: 3, journal: LEGACY_STATIONS_V131.nostromo.slice(0, 3).map(station => station.id), actors: [] };
  assert.notEqual(validateLegacyOperationStateV131(fled).valid, false, 'the fled creature leaves no actor: admitted');
  const app = read('src/app.js');
  assert.match(app, /'ÉQUIPAGE DU NOSTROMO · SOLO'/); assert.match(app, /'LANCE-FLAMMES DU NOSTROMO · AUCUNE ARME À FEU'/);
  for (const fr of ['ÉQUIPAGE DU NOSTROMO · SOLO', 'LANCE-FLAMMES DU NOSTROMO · AUCUNE ARME À FEU', 'DÉTECTEUR DE MOUVEMENT', NOSTROMO_ARCHIVE_V188.fledRadio, NOSTROMO_ARCHIVE_V188.escapeRadio])
    assert.ok(EN_CATALOG_V185[fr] && TANTALUS_I18N_DELTA_V188.exact.added.includes(fr), fr);
});

test('RM-3 and Q-R2: annexes on a Nostromo world move to a sister ship; the era only on the work\'s world', () => {
  const names = buildAnnexMissionNamesV188(CAMPAIGNS, WORLDS);
  assert.deepEqual(names['pair-001-mire'], { fr: 'USCSS Halyard · Personne ne répond à l’anneau extérieur', en: 'USCSS Halyard · No Answer at the Outer Ring' });
  assert.ok(campaign('pair-001-mire'), 'id unchanged');
  assert.equal(annexPlaceNameV188(WORLDS.find(world => world.id === 'world-15-uscss-nostromo')), ANNEX_NOSTROMO_SISTER_SHIP_V188.place);
  assert.ok(annexSettingNoteV188(campaign('pair-001-mire'), WORLDS, 'fr'));
  assert.equal(annexEraSuffixV188('Alien Resurrection', 'fr'), ', avant l’incident', 'a prequel shows no number');
  assert.equal(names['pair-171-mire'].fr, 'Fiorina 161 · Le confinement de la fonderie, 25 ans après', 'on the work\'s world the era stays');
  assert.equal(names['pair-018-mire'].fr, 'New Galveston · Les filtres de la fonderie');
  assert.ok(Object.values(names).every(name => !/ ans avant$/.test(name.fr)), 'never a number before the incident');
});

test('Q-R1: Acts I and II draw from an approved list, named in the Marine\'s words', () => {
  assert.deepEqual(STORY_ENCOUNTER_ROSTERS_V188['special-narrative-qz17'], ['enemy-004-drone-big-chap', 'enemy-002-facehugger', 'enemy-015-prowler', 'enemy-012-carrier']);
  assert.deepEqual(STORY_ENCOUNTER_ROSTERS_V188['special-archive-relay'], ['enemy-004-drone-big-chap', 'enemy-002-facehugger', 'enemy-015-prowler']);
  for (const id of STORY_ENCOUNTER_ROSTERS_V188['special-narrative-qz17']) assert.ok(ENEMIES.some(enemy => enemy.id === id), id);
  const fr = selectStoryEncounterRosterV188(ENEMIES, { campaign: 'special-narrative-qz17' }, { lang: 'fr' });
  assert.deepEqual(fr.selected.map(enemy => enemy.name), ['Drone', 'Parasite', 'Rôdeur', 'Porteur']);
  assert.deepEqual(selectStoryEncounterRosterV188(ENEMIES, { campaign: 'special-archive-relay' }, { lang: 'en' }).selected.map(enemy => enemy.name), ['Drone', 'Facehugger', 'Prowler']);
  assert.equal(selectStoryEncounterRosterV188(ENEMIES, { campaign: 'pair-001-mire' }), null, 'annexes keep their own rules');
  assert.equal(selectStoryEncounterRosterV188(ENEMIES, { campaign: 'special-apc-convoy' }), null, 'other chapters unchanged (lists not decided)');
  assert.equal(marineEnemyNameV188('enemy-012-carrier', 'fr'), 'Porteur');
  assert.match(read('src/game-production-base.js'), /selectStoryEncounterRosterV188\(options\.enemyCatalog, \{ campaign: options\.campaign \}\)\s*\|\| selectEnemyEncounterCatalog\(/);
});

test('Q-R3: QZ-17 opens on signs (resin, acid, tracker beep), not on the awake dock patrol', async () => {
  const { fixture } = await import('./engine-host-v188.mjs');
  const qz17 = campaign('special-narrative-qz17'), world = WORLDS.find(entry => entry.id === qz17.worldId);
  const { engine } = await fixture({ campaign: qz17, seed: 7, keepEnemies: true, options: { world } });
  const patrol = engine.enemies.filter(enemy => enemy.levelSpawnId === QZ17_ENTRY_PATROL_SPAWN_V188);
  assert.ok(patrol.length >= 1);
  assert.ok(patrol.every(enemy => !enemy.alive && enemy.qz17ReplacedBySignV188), 'no awake adult in sector 1 at the entry');
  assert.equal(engine.qz17SignsV188.length, patrol.length, 'one sign at each written place');
  assert.ok(engine.enemies.filter(enemy => enemy.levelSpawnId !== QZ17_ENTRY_PATROL_SPAWN_V188).some(enemy => enemy.dormant), 'the written sleepers stay');
  // Injection: the marine walks to the first sign; the tracker beeps first, then the caption.
  const sign = engine.qz17SignsV188[0], captions = [];
  engine.pushCaption = (kind, text) => captions.push([kind, text]);
  Object.assign(engine.player, { x: sign.x - engine.player.w / 2 - 400, y: sign.y - engine.player.h });
  engine.advanceQz17SignsV188();
  assert.equal(engine.falseEchoV188?.sourceId, sign.id, 'a tracker echo at the sign before the marine sees it');
  assert.equal(captions.length, 0);
  Object.assign(engine.player, { x: sign.x - engine.player.w / 2 - 100 });
  engine.advanceQz17SignsV188();
  assert.ok(Object.values(QZ17_SIGN_CAPTIONS_V188).some(entry => entry.fr === captions[0]?.[1] || entry.en === captions[0]?.[1]));
});

test('Q-R4: Velez reminds an M4A3 profile of its M41A once, without migration', () => {
  const save = createDefaultSave();
  save.player.weaponIds = [M41A_ID_V188, M4A3_ID_V188];
  assert.equal(velezM41aReminderDueV188(save), true);
  assert.equal(markVelezM41aReminderV188(save), true);
  assert.ok(save.storyCampaignV188.beatsSeen.includes(VELEZ_M41A_BEAT_V188));
  assert.equal(velezM41aReminderDueV188(save), false, 'once');
  const rifle = createDefaultSave(); rifle.player.weaponIds = [M4A3_ID_V188, M41A_ID_V188];
  assert.equal(velezM41aReminderDueV188(rifle), false, 'the M41A in hand: nothing to say');
  const pistolOnly = createDefaultSave(); pistolOnly.player.weaponIds = [M4A3_ID_V188];
  assert.equal(velezM41aReminderDueV188(pistolOnly), false, 'no M41A in the loadout');
  assert.match(read('src/app.js'), /if \(!activeOperation && !options\.velezHeardV188 && !LEGACY_CAMPAIGNS_V131\.some\(entry => entry\.id === campaign\?\.id\) && velezM41aReminderDueV188\(saveSystem\.data\)/, 'not before an archive (its own cast and gear)');
});

// —— Interlude hunt (Q-IF-1, Q-IF-2) ——
const Hunt = withHubInterludeHuntV188(HubV51);
const STEP = 1 / 60;
function interludeHub() {
  const save = createDefaultSave();
  save.storyCampaignV188 = { ...save.storyCampaignV188, m577Manifest: { containers: 1, colonists: 4, resolved: true } };
  save.galaxy.completedCampaignIds.push('special-apc-convoy', 'special-c12-horde');
  assert.ok(startInterludeV188(save, createHubCrisis));
  const h = Object.create(Hunt.prototype), actions = [];
  Object.assign(h, { running: true, floorY: HUB_WORLD.floorY, enemies: [], projectiles: [], keys: new Set(), npcs: [], v51Doors: [], v51Platforms: [], v51Walls: [], v51Vents: [], v51Ladders: [], v51Terminals: [],
    obstacles: [], camera: { x: 0 }, animationTime: 0, jumpQueued: 0, roomChangePulse: 0, hangarHazardCooldown: 0, coyoteTime: 0, useGlobalFloor: true,
    editorPlaytest: false, reducedMotion: true, spawnPoint: { x: 400, y: HUB_WORLD.floorY - 92 }, state: { deck: 2, activeCrisis: save.hub.activeCrisis, visited: [] },
    player: { x: 400, y: HUB_WORLD.floorY - 92, w: 44, h: 92, vx: 0, vy: 0, grounded: true, facing: 1, alive: true, health: 100, maxHealth: 100, fireClock: 0, invulnerability: 0, shockClock: 0 },
    doorStates: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, 2).map(door => ({ ...door })), fireHeldV188: new Set(),
    persist() {}, emitStatus() {}, enterCurrentRoom() {}, applyHangarHazard() {}, updateEditorGameplay() {}, onAction: action => actions.push(action), audio: null,
    crisisDeckBoundV188: candidate => interludeCrisisDeckBoundV188(save, candidate) });
  h.configureCrisis(save.hub.activeCrisis); h.update(STEP);
  return { h, actions, save };
}
/** Plays `seconds`: the marine faces the creature and keeps ~200 px from it (injection: held A/D). */
function play(h, seconds, { tap = 0 } = {}) {
  let t = 0, next = 0;
  for (; t < seconds && h.player.alive && !h.crisis.resolved; t += STEP) {
    const creature = h.enemies.find(enemy => enemy.alive);
    if (creature) {
      const d = creature.x - h.player.x; h.player.facing = Math.sign(d) || 1;
      h.keys.delete('KeyA'); h.keys.delete('KeyD'); if (Math.abs(d) > 200) h.keys.add(d > 0 ? 'KeyD' : 'KeyA');
    }
    if (tap && t >= next) { h.fire(); next = t + 1 / tap; }
    h.update(STEP);
  }
  return t;
}

test('Q-IF-1: one tougher creature, hunted across the deck; the Interlude save records one', () => {
  const { h, save } = interludeHub();
  const crisis = [...h.enemies, ...(h.crisisHeldV188 || [])].filter(enemy => enemy.source === 'crisis');
  assert.equal(crisis.length, 1); assert.equal(h.crisis.initialThreats, 1);
  assert.equal(crisis[0].maxHealth, INTERLUDE_STALKER_V188.health); assert.ok(crisis[0].maxHealth > 80, 'tougher than a hub crisis creature');
  assert.equal(save.hub.activeCrisis.count, 1);
  assert.match(read('src/app.js'), /La créature est acculée, à terre, encore vivante\./);
});

test('Q-IF-2: holding F fires continuously; holding does not kill the marine in 10 s, tapping no longer wins alone', () => {
  { // Continuous fire: the held set fires at the hub's own cadence (0.18 s).
    const { h } = interludeHub();
    h.player.x = 3000; h.fireHeldV188.add('KeyF');
    let shots = 0; const before = h.projectiles.length;
    for (let t = 0; t < 1; t += STEP) { const n = h.projectiles.length; h.update(STEP); shots += Math.max(0, h.projectiles.length - n); }
    assert.ok(shots + before >= 5, `held fire: ${shots} shots in 1 s`);
    h.fireHeldV188.clear(); const n = h.projectiles.length; for (let t = 0; t < .5; t += STEP) h.update(STEP);
    assert.ok(h.projectiles.length <= n, 'released: no more shots');
    assert.match(read('src/hub-v51-runtime.js'), /if \(this\.fireHeldV188\?\.size\) this\.fire\(\);/);
  }
  { // Holding, no weld, no power: the marine is alive after 10 s and the creature is not dead.
    const { h, actions } = interludeHub();
    h.player.x = h.enemies[0].x - 500; h.fireHeldV188.add('KeyF');
    play(h, 10);
    assert.ok(h.player.alive && h.player.health > 0, `alive after 10 s of held fire (${h.player.health})`);
    assert.equal(h.crisis.resolved, false, 'no kill without cornering it');
    assert.ok(actions.some(action => action.action === 'interlude-hunt:creature-fled'), 'it breaks off and flees');
  }
  { // Tapping, no weld, no power: 30 s do not settle the hunt.
    const { h } = interludeHub();
    h.player.x = h.enemies[0].x - 500;
    play(h, 30, { tap: 3 });
    assert.equal(h.crisis.resolved, false, 'tapping alone no longer trivialises the hunt');
  }
  { // Welded bulkhead behind it (injection): cornered, it takes every shot and goes down.
    const { h } = interludeHub();
    const door = h.doorStates.find(entry => !entry.lift && Math.round(entry.x) === 1280);
    h.interludeHuntV188.welds[door.id] = { integrity: 100 };
    h.player.x = 200; h.fireHeldV188.add('KeyF');
    play(h, 20);
    assert.equal(h.crisis.resolved, true, 'cornered against the weld, the creature is brought down');
    assert.ok(h.player.alive);
  }
  { // Bulkheads powered (injection: route) do the same.
    const { h } = interludeHub();
    h.interludeHuntV188.route = 'doors'; h.player.x = 200; h.fireHeldV188.add('KeyF');
    play(h, 20);
    assert.equal(h.crisis.resolved, true);
  }
});

test('IF-03: the dev entry of the Interlude alert starts the marine out of the creature\'s reach', () => {
  const catalog = read('devtools/dev-catalog-v188.js');
  assert.match(catalog, /main\('main-interlude-alert'[^\n]*\n\s*\{ kind: 'hub', milestone: 'act3', interlude: 'alert', hub: \{ deck: 2, roomId: 'workshop', positionX: 2860, facing: -1 \} \}/);
  const { h } = interludeHub();
  assert.ok(Math.abs(2860 - (h.enemies[0].x + h.enemies[0].w / 2)) > 560, 'beyond the hub creatures\' approach range');
});

test('Q-IF-5: the war council describes the lines without naming the ending before the choice', () => {
  const app = read('src/app.js');
  assert.match(app, /const lines = live\.options\.map\(option => `\$\{option\.label\} — \$\{option\.description\}\$\{option\.notes\.length/);
  assert.doesNotMatch(app, /→ « \$\{option\.ending\} »/);
});

test('Q-IF-6: the Tantalus computer is ARGOS; MU/TH/UR stays with the Nostromo', () => {
  const files = ['src/voyage-v188.js', 'src/voyage-ui-v188.js', 'src/galaxy-travel-v188.js', 'src/app.js', 'index.html', 'src/star-chart-v188.js', 'src/world-crisis.js'];
  for (const file of files) { const text = read(file); assert.doesNotMatch(text, /MU\/TH\/UR/, file); assert.match(text, /ARGOS/, file); }
  for (const fr of ['Liaison ARGOS active', 'ARGOS // LIAISON DE COMMANDE', 'ARGOS · SYSTÈMES DU SECTEUR']) assert.ok(EN_CATALOG_V185[fr] && TANTALUS_I18N_DELTA_V188.exact.added.includes(fr), fr);
  assert.ok(EN_CATALOG_V185['Liaison MU/TH/UR active'], 'the historical entry is kept (Xeno Trials pins its base)');
  assert.match(read('docs/narrative/CAMPAGNE_PRINCIPALE.md'), /\*\*ARGOS\*\* — ordinateur de bord du Tantalus[^\n]*\[PROPOSÉ\]/);
});

test('Q-IF-7: the origin-18 epilogue line follows the convoy vehicles that really arrived', () => {
  // Injection: the Act V state written in the story record (phase, decision, convoy drops, bridge choice).
  const withConvoy = ({ drops = [], bridge = null } = {}) => {
    const save = createDefaultSave(); save.player.originV188 = 'origin-18';
    save.storyCampaignV188 = { ...save.storyCampaignV188, act5: { phase: 'final', decision: { option: 'hold', ending: 'living-without-proof' }, bridge,
      convoyV188: { drops: drops.map(trailer => ({ trailer, mission: 'act5-last-run', cause: 'road', metres: 100 })), bridgeCrossed: true, queen: null } } };
    return save;
  };
  assert.deepEqual({ ...act5ConvoyArrivedV188(withConvoy()) }, { arrived: 3, total: 3, trailers: 2 });
  assert.equal(act5Origin18LineV188(withConvoy()).fr, '« Tout le convoi est arrivé. C’est rare. »');
  assert.deepEqual({ ...act5ConvoyArrivedV188(withConvoy({ drops: ['freight'] })) }, { arrived: 2, total: 3, trailers: 1 });
  assert.match(act5Origin18LineV188(withConvoy({ drops: ['freight'] })).fr, /une remorque sur deux/);
  assert.equal(act5ConvoyArrivedV188(withConvoy({ drops: ['colonists'], bridge: 'freight' })).trailers, 0, 'a drop and the bridge');
  assert.match(act5Origin18LineV188(withConvoy({ drops: ['colonists'], bridge: 'freight' })).en, /The APC made it alone/);
  assert.match(read('src/story-act5-v188.js'), /save\?\.player\?\.originV188 === 'origin-18' \? act5Origin18LineV188\(save\)/);
});

test('R-10 and IF-04: Hadley\'s Hope reads as destroyed in 2179; the cleared-deck toast is in the crew\'s words', () => {
  const site = destroyedSiteV188('world-01-acheron-lv-426');
  assert.equal(site.year, 2179); assert.match(site.population.fr, /DÉTRUITE EN 2179/); assert.match(site.population.en, /DESTROYED IN 2179/);
  assert.equal(destroyedSiteV188('world-05-lethe'), null);
  const app = read('src/app.js');
  assert.match(app, /<span>POPULATION<\/span><b>\$\{destroyedV188 \? escapeHtml\(destroyedV188\.population\[langV188\]\) : number\(state\.population\)\}<\/b>/);
  assert.equal(HUB_CRISIS_CLEARED_TOAST_V188.fr, 'Pont sécurisé. Les équipes de quart reprennent leurs postes.');
  assert.doesNotMatch(app, /Crise neutralisée dans le niveau\./);
});

test('wired: shell, scripts, admission, owner record', () => {
  const sw = read('sw.js');
  for (const path of ['/src/story-encounter-roster-v188.js', '/src/story-coherence-decisions-v188.js']) assert.match(sw, new RegExp(`'${path.replace(/[.]/g, '\\.')}'`));
  assert.match(read('package.json'), /scripts\/verify-review-decisions-a-20261205-v188\.mjs/);
  assert.match(read('scripts/verify-public-release-v86.mjs'), /'scripts\/verify-review-decisions-a-20261205-v188\.mjs'/);
  const questions = read('docs/development/QUESTIONS_PROPRIETAIRE_V188.md');
  for (const id of ['RM-1', 'RM-2', 'RM-3', 'Q-R1', 'Q-R2', 'Q-R3', 'Q-R4', 'Q-IF-1', 'Q-IF-2', 'Q-IF-5', 'Q-IF-6', 'Q-IF-7', 'R-10', 'IF-03', 'IF-04'])
    assert.match(questions, new RegExp(`Réponse du 2026-12-05[^\\n]*${id.replace('-', '\\-')}|${id.replace('-', '\\-')}[^\\n]*répondu le 2026-12-05`), id);
});
