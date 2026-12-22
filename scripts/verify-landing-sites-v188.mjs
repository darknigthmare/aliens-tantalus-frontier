// V188 spec 015 — landing sites (owner decision V-7 of 2026-11-28, answer « 1 et 2 »): src/landing-sites-v188.js,
// the engine hook (game-v52-level-runtime.js) and the launch hook (app.js).
// Real production engine (engine-host-v188.mjs) on the generated templates. Fixtures: seed 7, levels built from
// LEVEL_SEEDS as the application builds them. Injections, declared where used: the fixture host removes the
// spawned roster after start for the walking checks (`engine.enemies = []`), and keeps it (`keepEnemies`) for the
// safe-zone checks; no position is injected: every position read here is where the engine put the squad.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52, MISSION_LEVEL_TEMPLATES_V52 } from '../src/mission-levels-v52.js';
import { LANDING_TEMPLATE_SITES_V188, LANDING_SINGLE_SITE_REASONS_V188, landingSiteCatalogueV188, landingSiteRuntimeV188, landingSitePointV188,
  landingSiteDistancesV188, landingSiteTemplateDistancesV188, landingGraphDistanceV188, landingSingleSiteReasonV188 } from '../src/landing-sites-v188.js';
import { landingSitesV188, selectedLandingSiteV188, chooseLandingSiteV188, normalizeVoyageV188 } from '../src/voyage-v188.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { DROPSHIP_HANDOVER_SKIPS_V188 } from '../src/mission-dropship-handover-v188.js';
import { VEHICLES } from '../src/content-core-v50.js';
import { STORY_ENDING_CHAPTERS_V188 } from '../src/story-campaign-v188.js';
import { INSERTION_SAFE_ZONE_V188 } from '../src/insertion-safe-zone-v188.js';
import { COLONY_LEVEL_IDS_V188 } from '../src/colony-mission-levels-v188.js';
import { STATION_LEVEL_IDS_V188 } from '../src/station-mission-levels-v188.js';
import { QUEENS_LEVEL_IDS_V188 } from '../src/queens-mission-levels-v188.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const campaignOf = id => CAMPAIGNS.find(entry => entry.id === id);
const worldOf = campaign => WORLDS.find(world => world.id === campaign.worldId) || WORLDS[0];
const planOf = campaign => buildMissionLevelV52({ campaign, world: worldOf(campaign), levelSeeds: LEVEL_SEEDS });
async function launch(id, siteId, { keepEnemies = false } = {}) {
  const campaign = campaignOf(id), world = worldOf(campaign), missionLevel = planOf(campaign);
  const landingSiteV188 = landingSiteRuntimeV188(campaign, missionLevel, siteId);
  const run = await fixture({ campaign, seed: 7, keepEnemies, options: { world, missionLevel, landingSiteV188 } });
  return { ...run, campaign, missionLevel, option: landingSiteV188 };
}
const feet = actor => ({ x: actor.x + actor.w / 2, y: actor.y + actor.h });

test('catalogue: two sites per generic template, the template insertion first, FR and EN', () => {
  for (const [templateId, sites] of Object.entries(LANDING_TEMPLATE_SITES_V188)) {
    const template = MISSION_LEVEL_TEMPLATES_V52[templateId];
    assert.equal(sites.length, 2, templateId);
    assert.equal(sites[0].nodeId, template.nodes.find(node => node.anchor === 'spawn').id, `${templateId}: the default is the template's own insertion`);
    for (const site of sites) {
      assert.match(site.id, /^[a-z0-9-]{1,40}$/); assert.ok(site.name.fr && site.name.en && site.note.fr && site.note.en, site.id);
      assert.ok(template.nodes.some(node => node.id === site.nodeId), `${templateId}:${site.id} stands on a node of the template`);
      assert.ok(['ramp', 'airlock'].includes(site.entry));
    }
    assert.equal(sites.every(site => site.entry === (templateId === 'ship-interior-vertical' ? 'airlock' : 'ramp')), true, 'docking on a hull, landing on open ground');
  }
});

test('policy: colony missions, contracts and generic operations offer the choice; staged arrivals keep one site, with a reason for the story levels', () => {
  const offered = id => landingSiteCatalogueV188(campaignOf(id)).length;
  for (const id of CAMPAIGNS.filter(c => /^(?:colony-[al]-|station-[ac]-|queens-[al]-)/.test(c.id)).map(c => c.id))
    assert.equal(offered(id), 2, `${id}: side mission or contract`);
  // Spec 017: the original archives became missions with their own arrival; none offers a second site.
  for (const campaign of CAMPAIGNS.filter(c => c.worldMissionV188)) assert.equal(offered(campaign.id), 0, campaign.id);
  assert.ok(CAMPAIGNS.filter(c => /^(?:pair|signature)-/.test(c.id) && offered(c.id) === 2).length > 400, 'generic operations of the 64 worlds');
  // Story missions with a dedicated level: a choice where the level has another way in, otherwise one site and the reason.
  assert.deepEqual(landingSiteCatalogueV188(campaignOf('colony-c1')).map(site => site.id), ['perimetre', 'aire']);
  assert.deepEqual(landingSiteCatalogueV188(campaignOf('colony-c3')).map(site => site.id), ['perimetre', 'aire']);
  assert.equal(landingSiteCatalogueV188(campaignOf('colony-c1'))[0].name.fr, 'Quai du port', 'story wording');
  // V-7b (2026-11-29): S4 and 2.1 received a second, purpose-built entry (scripts/verify-second-entries-v188.mjs).
  assert.deepEqual(landingSiteCatalogueV188(campaignOf('station-s4')).map(site => site.id), ['amarrage', 'sas-arriere']);
  assert.deepEqual(landingSiteCatalogueV188(campaignOf('queens-2-1-relais')).map(site => site.id), ['perimetre', 'aire']);
  for (const id of [...COLONY_LEVEL_IDS_V188, ...STATION_LEVEL_IDS_V188, ...QUEENS_LEVEL_IDS_V188].filter(id => !['colony-c1', 'colony-c3', 'station-s4', 'queens-2-1-relais', 'station-s2', 'queens-3-1-peau'].includes(id))) {
    assert.equal(offered(id), 0, id); assert.ok(landingSingleSiteReasonV188(id, 'fr') && landingSingleSiteReasonV188(id, 'en'), `${id}: the reason is recorded`);
  }
  // Their own insertion (QZ-17, QZ-18, cocoon, mecha, legacy), the story endings, the Act V races, Fiorina and every special operation.
  // V-7d / V-7e (2026-11-29): QZ-17 (aft quay), S2 (aft airlock) and 3.1 (plateau) offer a second site
  // (scripts/verify-owner-decisions-20261129b-v188.mjs); QZ-17 keeps its own approach cinematic.
  for (const id of [...Object.keys(DROPSHIP_HANDOVER_SKIPS_V188.insertion), ...STORY_ENDING_CHAPTERS_V188, 'act5-last-run', 'act5-depot-queen'].filter(id => id !== 'special-narrative-qz17'))
    assert.equal(offered(id), 0, id);
  assert.equal(CAMPAIGNS.filter(c => /^special-/.test(c.id) && c.id !== 'special-narrative-qz17').every(c => offered(c.id) === 0), true);
  assert.deepEqual(landingSiteCatalogueV188(campaignOf('special-narrative-qz17')).map(site => site.id), ['amarrage', 'sas-arriere']);
  assert.deepEqual(landingSiteCatalogueV188(campaignOf('station-s2')).map(site => site.id), ['amarrage', 'sas-arriere']);
  assert.deepEqual(landingSiteCatalogueV188(campaignOf('queens-3-1-peau')).map(site => site.id), ['vallee', 'plateau']);
  // Ceto: the reef predator of the tidal basin sits under the plateau.
  assert.equal(CAMPAIGNS.filter(c => c.worldId === 'world-10-ceto').every(c => !landingSiteCatalogueV188(c).some(site => site.id === 'plateau')), true);
  assert.deepEqual(Object.keys(LANDING_SINGLE_SITE_REASONS_V188).filter(id => !campaignOf(id)), [], 'every reason names a mission of the catalogue');
  // A campaign outside the catalogue gets nothing from it.
  assert.deepEqual(landingSiteCatalogueV188({ id: 'mission-a', name: 'A' }), []);
});

test('save: the choice is additive, per mission, kept across a reload; the default site changes nothing at launch', () => {
  const save = createDefaultSave(1), murs = campaignOf('colony-l-murs'), plan = planOf(murs);
  assert.equal(selectedLandingSiteV188(save, murs), 'perimetre');
  assert.equal(landingSiteRuntimeV188(murs, plan, 'perimetre'), null, 'the default site: the engine option stays absent');
  assert.equal(landingSiteRuntimeV188(murs, plan, 'nope'), null); assert.equal(landingSiteRuntimeV188(murs, plan, '<b>'), null);
  assert.equal(chooseLandingSiteV188(save, murs, 'aire'), true);
  assert.equal(chooseLandingSiteV188(save, campaignOf('colony-c4'), 'aire'), false, 'a single-site mission records nothing');
  const reloaded = migrateSave(JSON.parse(JSON.stringify(save)), 1);
  assert.deepEqual(reloaded.voyageV188.landingSites, { 'colony-l-murs': 'aire' });
  assert.deepEqual(landingSiteRuntimeV188(murs, plan, selectedLandingSiteV188(reloaded, murs)), { id: 'aire', nodeId: 'colony-extraction', entry: 'ramp' });
  // Older saves: no field, or more than 64 choices (the newest are kept).
  assert.deepEqual(normalizeVoyageV188({}).landingSites, {});
  const many = Object.fromEntries(Array.from({ length: 70 }, (_, i) => [`mission-${i}`, 'aire']));
  const kept = normalizeVoyageV188({ landingSites: many }).landingSites;
  assert.equal(Object.keys(kept).length, 64); assert.ok(kept['mission-69'] && !kept['mission-0']);
  // A plan of another template refuses the option; a node the plan does not hold too.
  assert.equal(landingSiteRuntimeV188(murs, { ...plan, templateId: 'planet-exterior' }, 'aire'), null);
  assert.equal(landingSitePointV188(plan, { id: 'aire', nodeId: 'colony-spawn' }), null, 'never the template spawn');
});

test('distance: the walk to the objective changes with the site (level graph and template agree)', () => {
  for (const id of ['colony-l-murs', 'colony-a-balise', 'station-c-conduits', 'colony-c1', 'colony-c3']) {
    const campaign = campaignOf(id), plan = planOf(campaign), level = landingSiteDistancesV188(campaign, plan), template = landingSiteTemplateDistancesV188(campaign);
    const [first, second] = landingSiteCatalogueV188(campaign).map(site => site.id);
    assert.ok(Number.isFinite(level[first]) && Number.isFinite(level[second]), id);
    assert.notEqual(level[first], level[second], `${id}: another distance`);
    for (const site of [first, second]) assert.ok(Math.abs(level[site] - template[site]) <= 5, `${id}:${site} level ${level[site]} m, template ${template[site]} m`);
  }
  assert.deepEqual(landingSiteTemplateDistancesV188(campaignOf('colony-c1')), { perimetre: 20, aire: 70 }, 'C1: the warehouse');
  assert.equal(landingGraphDistanceV188({ graph: { nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 30, y: 40 }], edges: [{ from: 'a', to: 'b' }] } }, 'a', 'b'), 50);
  assert.equal(landingGraphDistanceV188({ graph: { nodes: [{ id: 'a', x: 0, y: 0 }], edges: [] } }, 'a', 'z'), null);
});

test('engine: the squad starts at the site, the insertion checkpoint follows, the first contact changes', async () => {
  for (const [id, siteId, zoneId] of [['colony-l-murs', 'aire', 'colony-landing'], ['colony-a-balise', 'plateau', 'planet-surface'], ['station-c-conduits', 'sas-arriere', 'ship-extraction']]) {
    const base = await launch(id, null, { keepEnemies: true }), moved = await launch(id, siteId, { keepEnemies: true });
    const node = moved.engine.missionLevelRuntime.graph.nodes.find(entry => entry.id === moved.option.nodeId);
    const at = feet(moved.engine.player);
    assert.ok(Math.abs(at.x - node.x) <= 1 && Math.abs(at.y - node.y) <= 1, `${id}:${siteId} feet on the site node`);
    const floor = moved.engine.platforms.find(entry => entry.id === `node-platform-${node.id}`);
    assert.ok(floor && at.y === floor.y && at.x >= floor.x && at.x <= floor.x + floor.w, 'standing on the node floor');
    assert.equal(moved.engine.checkpoint.id, 'insertion'); assert.ok(Math.abs(moved.engine.checkpoint.x + moved.engine.player.w / 2 - node.x) <= 1, 'phase-0 checkpoint at the site');
    assert.equal(moved.engine.missionLevelVisualState.activeZoneId, zoneId);
    assert.equal(moved.events.find(event => event.type === 'mission-level-ready').landingSiteId, siteId);
    assert.equal(base.events.find(event => event.type === 'mission-level-ready').landingSiteId, null);
    assert.ok(Math.abs(feet(base.engine.player).x - at.x) > 1500, 'another entry point');
    // First contact: the nearest awake hostile is another one, or the same group at another place.
    const nearest = run => { const p = feet(run.engine.player); return run.engine.spawnedEnemiesV188.filter(e => e.alive && !e.dormant)
      .map(e => ({ id: e.id, x: Math.round(e.x), d: Math.hypot(e.x + e.w / 2 - p.x, e.y + e.h - p.y) })).sort((a, b) => a.d - b.d)[0] || null; };
    const a = nearest(base), b = nearest(moved);
    assert.ok(b && (!a || a.id !== b.id || Math.abs(a.x - b.x) > 300), `${id}:${siteId} first contact ${JSON.stringify(a)} → ${JSON.stringify(b)}`);
    tick(moved.engine, 1);
    assert.ok(moved.engine.player.alive && Math.abs(feet(moved.engine.player).y - node.y) <= 2, 'the floor holds the squad');
  }
});

test('safe zone: from every alternative site of every mission, no hostile placed at insertion stands within 900 px; the 4 s grace applies', async () => {
  let checked = 0;
  for (const campaign of CAMPAIGNS.filter(c => landingSiteCatalogueV188(c).length)) {
    const missionLevel = planOf(campaign);
    for (const site of landingSiteCatalogueV188(campaign).slice(1)) {
      const option = landingSiteRuntimeV188(campaign, missionLevel, site.id);
      assert.ok(option, `${campaign.id}:${site.id}`);
      const { engine } = await fixture({ campaign, seed: 7, keepEnemies: true, options: { world: worldOf(campaign), missionLevel, landingSiteV188: option } });
      assert.equal(engine.landingSiteV188?.siteId, site.id);
      const p = feet(engine.player);
      const near = engine.spawnedEnemiesV188.filter(e => (e.alive || e.dormant) && Math.hypot(e.x + e.w / 2 - p.x, e.y + e.h - p.y) < INSERTION_SAFE_ZONE_V188.radius);
      assert.deepEqual(near.map(e => `${e.name} (${e.levelSpawnId || 'boss'})`), [], `${campaign.id}:${site.id}`);
      if (checked === 0) assert.equal(engine.insertionGraceV188?.remaining, INSERTION_SAFE_ZONE_V188.graceSeconds);
      checked++;
    }
  }
  assert.ok(checked > 450, `${checked} launches`);
});

test('in-level handover at the site: the UD-4L lands (foot and M577) or docks there, and hands over control on the site', async () => {
  const handover = (mode, placeType) => ({ mode, placeType, dropshipId: 'ud4l', short: false });
  for (const [id, siteId, extra] of [['pair-001-frontier', 'aire', { insertionHandoverV188: handover('foot', 'atmosphere') }],
    ['pair-006-frontier', 'plateau', { vehicle: VEHICLES[0], insertionHandoverV188: handover('apc', 'atmosphere') }],
    ['pair-001-mire', 'sas-arriere', { insertionHandoverV188: handover('foot', 'space') }]]) {
    const campaign = campaignOf(id), world = worldOf(campaign), missionLevel = planOf(campaign), option = landingSiteRuntimeV188(campaign, missionLevel, siteId);
    const { engine } = await fixture({ campaign, seed: missionLevel.levelSeed.seed, keepEnemies: true,
      options: { world, missionLevel, levelSeed: missionLevel.levelSeed, operationId: `op-${id}`, landingSiteV188: option, ...extra } });
    const node = engine.missionLevelRuntime.graph.nodes.find(entry => entry.id === option.nodeId), final = feet(engine.player);
    tick(engine, .1);
    const seq = engine.handoverV188;
    assert.ok(seq?.kind === 'insertion', `${id}: the handover plays`);
    if (extra.insertionHandoverV188.placeType === 'space') assert.ok(Math.abs(seq.collar.x + 96 - node.x) <= 2, 'the docking collar at the site');
    else assert.ok(seq.ship && Math.abs(seq.groundY - node.y) <= 1, 'the dropship settles on the site floor');
    if (seq.apc) assert.ok(seq.apc.finalX >= 0 && seq.apc.finalX + seq.apc.w <= engine.missionLevelBounds.width, 'the M577 stays inside the level');
    tick(engine, seq.controlAt - seq.t + .05);
    assert.equal(seq.blocking, false); assert.deepEqual(feet(engine.player), final, `${id}: control given on the site`);
    assert.equal(engine.player.alive, true);
  }
});

test('story levels C1 and C3: the dedicated phases start from the evacuation platform', async () => {
  for (const id of ['colony-c1', 'colony-c3']) {
    const run = await launch(id, 'aire');
    const level = run.engine.colonyLevelV188, p = feet(run.engine.player);
    assert.equal(level.phase, 0); assert.ok(p.x > level.places.pad, `${id}: east of the platform, on the evacuation pad`);
    assert.equal(p.y, level.places.floorY, 'on the street floor of the authored places');
    assert.equal(run.engine.checkpoint.id, 'insertion');
    // The authored waves keep their 900 px from the squad wherever it landed (squad walking west, the street towards the objective).
    run.engine.keys.add('KeyA');
    let seen = 0, spawned = 0;
    for (let i = 0; i < 160; i++) {
      tick(run.engine, .1);
      const x = feet(run.engine.player).x, spawns = run.events.filter(entry => entry.type === 'colony-level-spawn-v188');
      for (const event of spawns.slice(seen)) { assert.ok(Math.abs(event.x - x) >= 900 - 25, `${id}: spawn at ${event.x}, squad at ${Math.round(x)}`); spawned++; }
      seen = spawns.length;
    }
    if (id === 'colony-c1') assert.ok(spawned >= 1, 'C1: the first wave came');
  }
});

test('wiring: launch hook, engine hook, orbit view, release admission', () => {
  const app = read('src/app.js'), runtime = read('src/game-v52-level-runtime.js'), ui = read('src/voyage-ui-v188.js');
  assert.match(app, /const landingSiteV188 = landingSiteRuntimeV188\(campaign, missionLevel, selectedLandingSiteV188\(saveSystem\.data, campaign\)\);/);
  assert.match(app, /\n    landingSiteV188,\n/);
  assert.match(runtime, /this\.landingSiteOptionV188 = options\.missionLevel && !options\.editorProject && !options\.forgePlaytest && !options\.forgeSessionV141/);
  assert.match(runtime, /const spawn = this\.landingSiteV188 \|\| plan\.anchors\.spawn;/);
  assert.match(ui, /landingSiteTemplateDistancesV188\(campaign\)/);
  assert.match(ui, /else if \(!state\.transit\) parts\.push\(`<div class="button-row"><button class="button compact" data-voyage-orbit-v188>/, 'the orbit view (and its site choice) is open in orbit before any jump');
  assert.match(read('sw.js'), /'\/src\/landing-sites-v188\.js'/); assert.match(read('sw.js'), /'\/src\/voyage-stowaway-v188\.js'/);
  assert.match(read('package.json'), /"test:landing-sites:v188": "node --test scripts\/verify-landing-sites-v188\.mjs"/);
});
