// Spec 015 — interstellar voyage and star chart (owner decisions of 2026-11-23).
// Fixtures: saves built from createDefaultSave(); the helper `ready()` only sets what a played save holds
// (onboarding, opening and landing complete, the Tantalus above Cocyte). Injections are declared where used:
// `voyageV188.forceWake` forces a mid-route wake (the field the rules read for that purpose), resources are
// set to explicit values, and the world simulation is called directly (`advanceGalaxy`) where the test needs it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { WORLDS, CAMPAIGNS } from '../src/content.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { inspectSaveSlotV78 } from '../src/save-profile-v78.js';
import { advanceGalaxy } from '../src/world-crisis.js';
import { getJumpReadinessV115, prepareJumpV116, confirmJumpV115, getShipWorldIdV116, JUMP_CHARGE_MS_V116 } from '../src/galaxy-jump-v115.js';
import { applyJumpTravelTimeV188, jumpDaysBetweenV188, jumpRouteTextV188, JUMP_TRAVEL_DAYS_V188 } from '../src/galaxy-travel-v188.js';
import { deliverTravelMessagesV188 } from '../src/travel-messages-v188.js';
import { CHART_SECTORS_V188, CHART_SYSTEMS_V188, CHART_LANES_V188, CHART_LANDMARKS_V188, CLOSED_ZONES_V188, WORLD_CHART_POSITIONS_V188, TANTALUS_CRUISE_LY_PER_DAY_V188,
  TANTALUS_SPEED_SOURCE_V188, JUMP_FUEL_RULES_V188, worldChartPositionV188, worldSystemV188, chartSectorV188, chartDistanceLyV188, jumpLegV188, jumpFuelCostV188,
  jumpTravelDaysV188, tankRangeLyV188, plotRouteV188, routeSummaryV188, closedZoneForWorldV188, isLaneStopoverV188, isWorldOffChartV188, landmarkCardV188,
  systemBodiesV188, worldBodyV188, sectorBeaconWorldIdV188 } from '../src/star-chart-v188.js';
import { createVoyageV188, normalizeVoyageV188, voyageStateV188, voyageInTransitV188, confirmVoyageV188, cancelVoyageV188, departVoyageV188, arriveVoyageV188,
  finalizeArrivalV188, markArrivalSeenV188, plannedWakeV188, wakeChoicesV188, resolveWakeChoiceV188, completeWakeAboardV188, bindWakeCrisisV188, WAKE_EVENTS_V188,
  WAKE_EVENT_IDS_V188, VOYAGE_WAKE_RULES_V188, VOYAGE_SUPPLY_RULES_V188, JUMP_SAFETY_FLOORS_V188, voyageSuppliesCostV188, voyageSequenceIdV188, crewAgeGapV188,
  ageingLineV188, jumpGuidanceV188, offChartGuidanceV188, navigatorCommentV188, voyageLogV188, watchReportV188, voyageRouteLineV188, landingSitesV188,
  selectedLandingSiteV188, chooseLandingSiteV188, VOYAGE_NAVIGATOR_V188, VOYAGE_SEARCH_TARGET_V188 } from '../src/voyage-v188.js';
import { VOYAGE_CINEMATICS_V188, VOYAGE_CINEMATIC_IDS_V188, VOYAGE_CINEMATIC_SLOTS_V188, voyageCinematicSourcesV188, voyageCinematicContextV188, drawVoyageShotV188 } from '../src/voyage-cinematics-v188.js';
import { CINEMATICS_V188, cinematicDurationV188 } from '../src/story-cinematics-v188.js';
import { withHubVoyageV188, VOYAGE_NAV_TABLE_V188, VOYAGE_POD_V188, VOYAGE_SEARCH_CONTACT_V188, VOYAGE_POD_POSE_V188, podPoseAmountV188 } from '../src/hub-voyage-v188.js';
import { createChartViewV188, fitChartViewV188, sectorChartViewV188, chartToScreenV188, screenToChartV188, zoomChartViewV188, panChartViewV188, chartZoomBandV188,
  bodyOffsetV188, drawStarChartV188, drawSystemViewV188, drawOrbitViewV188, drawTitleOrbitV188, drawTitleDiscV188, drawBodyV188, planetPaletteV188,
  VOYAGE_ART_SLOTS_V188, CHART_ZOOM_LIMITS_V188 } from '../src/star-map-view-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import { buildDevSessionV188, DEV_PROFILE_KEY_V188 } from '../devtools/dev-fixtures-v188.js';
import { HUB_DECKS } from '../src/hub-game.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const COCYTE = 'world-05-lethe', ACHERON = 'world-01-acheron-lv-426', NACRE = 'world-31-nacre-7', ECHO = 'world-27-echo-basin', TR0 = 'world-65-tr-0',
  ORPHEE = 'world-08-pioneer-station', FIORINA = 'world-03-fiorina-161', AURIGA = 'world-14-usm-auriga', GATEWAY = 'world-17-gateway-station', KORARI = 'world-24-korari';
const world = id => WORLDS.find(entry => entry.id === id);
const COCYTE_STATION = WORLDS[36].id; // the second body of Cocyte's system
const nameOf = id => world(id)?.name || id;
/** A played save: the Tantalus above Cocyte, every opening step behind the player. */
function ready(shipWorldId = COCYTE) {
  const save = createDefaultSave(1);
  save.createdAt = 1700000000000; save.needsPlayerCreationV84 = false;
  save.galaxy.shipWorldIdV116 = shipWorldId; save.worldId = shipWorldId;
  save.galaxy.unlockedWorldIds = [...new Set([...save.galaxy.unlockedWorldIds, NACRE, ECHO, ORPHEE])];
  assert.deepEqual(getJumpReadinessV115(save, world(shipWorldId === ORPHEE ? COCYTE : ORPHEE), WORLDS).reasons, [], 'the fixture can jump');
  return save;
}
function recorder() {
  const calls = { text: [], ops: 0 };
  const gradient = { addColorStop() {} };
  const ctx = new Proxy({}, { get(target, key) {
    if (key === 'createRadialGradient' || key === 'createLinearGradient') return () => gradient;
    if (key === 'fillText') return text => { calls.text.push(String(text)); calls.ops += 1; };
    if (key === 'measureText') return () => ({ width: 10 });
    if (key in target) return target[key];
    return () => { calls.ops += 1; };
  }, set(target, key, value) { target[key] = value; return true; } });
  return { ctx, calls };
}

// —— 1. Positions, distances, units ——
test('every world has a chart position in a separate table; the catalogue is untouched', () => {
  assert.equal(WORLDS.length, 72); // spec 016 appends seven places after TR-0
  assert.deepEqual(Object.keys(WORLD_CHART_POSITIONS_V188), WORLDS.map(entry => entry.id), 'one position per world, same ids, same order');
  for (const entry of WORLDS) {
    const position = worldChartPositionV188(entry.id);
    assert.ok(Number.isFinite(position.x) && Number.isFinite(position.y) && chartSectorV188(position.sectorId), entry.id);
    for (const field of ['x', 'y', 'sectorId', 'systemId', 'chart']) assert.equal(Object.hasOwn(entry, field), false, `${entry.id} carries no chart field`);
  }
  const source = read('src/content-core-v50.js');
  assert.doesNotMatch(source, /star-chart|V188 spec 015/, 'content-core is not edited by this lot');
  assert.equal(worldChartPositionV188('nope'), null);
});

test('distances are in light-years and anchored on the documented Sol – Zeta II Reticuli figure', () => {
  assert.ok(Math.abs(chartDistanceLyV188(GATEWAY, ACHERON) - 39) <= .2, 'about 39 light-years (Colonial Marines Technical Manual)');
  assert.equal(chartDistanceLyV188(ACHERON, 'world-02-lv-223'), 0, 'LV-426 and LV-223 share Zeta II Reticuli');
  assert.equal(worldSystemV188(ACHERON).id, worldSystemV188('world-16-sulaco-drift').id);
  assert.equal(chartDistanceLyV188(COCYTE, 'nope'), null);
  // Well distributed: no two stars closer than 2 ly, every star inside its sector's outline.
  for (const a of CHART_SYSTEMS_V188) {
    const sector = chartSectorV188(a.sectorId);
    assert.ok(Math.hypot(a.x - sector.x, a.y - sector.y) <= sector.radius, `${a.id} inside ${sector.id}`);
    for (const b of CHART_SYSTEMS_V188) if (a.id < b.id) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 2, `${a.id} / ${b.id}`);
  }
  assert.equal(CHART_SECTORS_V188.length, 11);
  for (const sector of CHART_SECTORS_V188) { assert.ok(sector.name.fr && sector.name.en); assert.ok(CHART_SYSTEMS_V188.some(system => system.sectorId === sector.id), sector.id); }
});

test('the Tantalus speed cites its secondary source and durations are days', () => {
  assert.equal(TANTALUS_CRUISE_LY_PER_DAY_V188, 0.74);
  assert.match(TANTALUS_SPEED_SOURCE_V188.fr, /\[PROPOSÉ\].*0,74 année-lumière par jour.*Colonial Marines Technical Manual \(1995\), source secondaire/);
  assert.match(TANTALUS_SPEED_SOURCE_V188.en, /\[PROPOSED\].*Colonial Marines Technical Manual \(1995\)/);
  const leg = jumpLegV188(COCYTE, NACRE);
  assert.equal(leg.days, Math.ceil(leg.ly / 0.74)); assert.equal(jumpTravelDaysV188(COCYTE, NACRE), leg.days);
  assert.equal(jumpDaysBetweenV188(COCYTE, NACRE), leg.days);
  assert.equal(jumpDaysBetweenV188('a', 'b'), JUMP_TRAVEL_DAYS_V188, 'the former fixed duration only remains for unknown worlds');
  assert.notEqual(jumpTravelDaysV188(COCYTE, NACRE), jumpTravelDaysV188(COCYTE, ORPHEE), 'the duration depends on the distance');
  assert.match(jumpRouteTextV188({ fuel: 4, days: leg.days }, 'fr'), new RegExp(`${leg.days} jours en hypersommeil`));
});

// —— 2. Fuel: one function, distance-based, main line affordable ——
test('the fuel of a jump comes from one function and follows the distance and the kind of leg', () => {
  const save = ready();
  for (const [origin, destination, kind] of [[COCYTE, COCYTE_STATION, 'system'], [COCYTE, NACRE, 'sector'], [COCYTE, ACHERON, 'lane'], [COCYTE, GATEWAY, 'direct']]) {
    const leg = jumpLegV188(origin, destination), rule = JUMP_FUEL_RULES_V188[kind];
    assert.equal(leg.kind, kind, `${origin} → ${destination}`);
    assert.equal(leg.fuel, Math.max(rule.min, Math.ceil(leg.ly * rule.perLy)));
    assert.equal(jumpFuelCostV188(save, origin, destination), leg.fuel);
  }
  assert.equal(jumpLegV188(COCYTE, COCYTE_STATION).days, 1, 'one day inside a system');
  assert.equal(jumpFuelCostV188(save, COCYTE, 'nope'), null);
  // The jump rules read the same function, and debit exactly that on arrival.
  const readiness = getJumpReadinessV115(save, world(NACRE), WORLDS);
  assert.equal(readiness.fuel, jumpFuelCostV188(save, COCYTE, NACRE)); assert.deepEqual(readiness.codes, []);
  const before = save.galaxy.resources.fuel;
  prepareJumpV116(save, world(NACRE), WORLDS, 1_000_000);
  assert.equal(confirmJumpV115(save, world(NACRE), WORLDS, 1_000_000 + JUMP_CHARGE_MS_V116).fuel, readiness.fuel);
  assert.equal(save.galaxy.resources.fuel, before - readiness.fuel);
  assert.match(read('src/galaxy-jump-v115.js'), /jumpFuelCostV188\(save, orbit, canonical\.id\)/);
});

test('the main line stays affordable on the base tank, without any refuel', () => {
  const base = createDefaultSave(1).galaxy.resources.fuel;
  assert.equal(base, 64);
  // The opening trip to Cocyte, the three orbits of « La Saison des Reines » and the way back.
  const line = [ACHERON, COCYTE, NACRE, ECHO, TR0, COCYTE];
  let fuel = 0, days = 0;
  for (let i = 1; i < line.length; i++) { const leg = jumpLegV188(line[i - 1], line[i]); assert.ok(leg.fuel <= 6, `${line[i - 1]} → ${line[i]} costs ${leg.fuel}`); assert.notEqual(leg.kind, 'direct'); fuel += leg.fuel; days += leg.days; }
  assert.ok(fuel <= 20, `main-line jumps cost ${fuel} fuel`); assert.ok(fuel <= base * .35);
  assert.ok(days <= 60, `main-line jumps take ${days} days`);
  // Inside the Tantalus Reach no jump is dearer than 7 fuel nor longer than 3 weeks.
  const reach = WORLDS.filter(entry => worldChartPositionV188(entry.id).sectorId === 'reach');
  for (const a of reach) for (const b of reach) if (a.id !== b.id) { const leg = jumpLegV188(a.id, b.id); assert.ok(leg.fuel <= 7 && leg.days <= 21, `${a.id} → ${b.id}`); }
});

// —— 3. Routes: free jumps, lanes with stop-overs, tank range, closed zones ——
test('routes mix free jumps in a sector, lanes with stop-overs and the range of the tank', () => {
  const save = ready(); save.galaxy.unlockedWorldIds = WORLDS.filter(entry => !entry.hiddenUntilV188).map(entry => entry.id);
  for (const lane of CHART_LANES_V188) assert.equal(jumpLegV188(sectorBeaconWorldIdV188(lane.sectors[0]), sectorBeaconWorldIdV188(lane.sectors[1])).kind, 'lane', lane.id);
  // A world of another sector that is not a beacon: the lanes go by its sector's beacon.
  const far = routeSummaryV188(save, COCYTE, KORARI);
  assert.equal(far.direct.kind, 'direct'); assert.equal(far.recommended, 'route');
  assert.deepEqual(far.route.legs.map(leg => leg.kind), ['lane', 'sector']); assert.equal(far.nextStopId, 'world-06-lv-895');
  assert.ok(far.route.fuel < far.direct.fuel, 'the lanes are cheaper than the off-lane burn'); assert.ok(far.route.days >= far.direct.days, 'and not faster');
  assert.equal(far.rangeLy, tankRangeLyV188(save.galaxy.resources.fuel));
  // Far worlds: the off-lane jump is limited by the tank.
  save.galaxy.resources.fuel = 20;
  const gateway = getJumpReadinessV115(save, world(GATEWAY), WORLDS);
  assert.deepEqual(gateway.codes, ['fuel']); assert.ok(gateway.fuel > 20);
  const guidance = jumpGuidanceV188(save, gateway, GATEWAY, 'fr', { route: routeSummaryV188(save, COCYTE, GATEWAY), worldName: nameOf });
  assert.match(guidance[0].why, /Hors de portée : ce saut demande \d+ unités de carburant, le réservoir en contient 20 \(portée hors couloir : 20 années-lumière pour [\d.]+\)/);
  assert.match(guidance[0].how, /suivre les couloirs de saut\. Première escale : Acheron \/ LV-426/);
  assert.match(jumpGuidanceV188(save, gateway, GATEWAY, 'en', { route: routeSummaryV188(save, COCYTE, GATEWAY), worldName: nameOf })[0].how, /follow the jump lanes/);
  // A sector beacon is a stop-over even when no operation route is open there; another locked world is not.
  const fresh = ready(); fresh.galaxy.unlockedWorldIds = fresh.galaxy.unlockedWorldIds.filter(id => id !== 'world-06-lv-895' && id !== KORARI);
  assert.equal(isLaneStopoverV188('world-06-lv-895'), true); assert.equal(isLaneStopoverV188(KORARI), false);
  assert.deepEqual(getJumpReadinessV115(fresh, world('world-06-lv-895'), WORLDS).codes, []);
  assert.ok(getJumpReadinessV115(fresh, world(KORARI), WORLDS).reasons.includes('Route verrouillée'));
  assert.equal(plotRouteV188(fresh, COCYTE, COCYTE), null);
});

test('closed zones open at a story moment; the map says why and what to do', () => {
  const save = ready(); save.galaxy.unlockedWorldIds.push(AURIGA);
  assert.equal(CLOSED_ZONES_V188.length, 2);
  // Quarantine: the Neroid sector (Fiorina 161) until the QZ-18 relay archives.
  const sealed = getJumpReadinessV115(save, world(FIORINA), WORLDS);
  assert.deepEqual(sealed.codes, ['zone-closed']); assert.deepEqual(sealed.reasons, ['Zone en quarantaine']);
  const why = jumpGuidanceV188(save, sealed, FIORINA, 'fr')[0];
  assert.equal(why.kind, 'quarantine'); assert.match(why.why, /sous scellés/); assert.match(why.how, /À faire : terminer « Le dernier relais »/);
  assert.match(jumpGuidanceV188(save, sealed, FIORINA, 'en')[0].how, /^To do: complete "The last relay"/);
  save.galaxy.completedCampaignIds.push('special-archive-relay');
  assert.equal(closedZoneForWorldV188(save, FIORINA), null); assert.deepEqual(getJumpReadinessV115(save, world(FIORINA), WORLDS).codes.filter(code => code === 'zone-closed'), []);
  // Forbidden: Deep Space until the main campaign is concluded.
  const banned = getJumpReadinessV115(save, world(AURIGA), WORLDS);
  assert.ok(banned.codes.includes('zone-closed')); assert.ok(banned.reasons.includes('Zone interdite'));
  save.storyCampaignV188 = { ...save.storyCampaignV188, act5: { schema: 188, phase: 'complete' } };
  assert.equal(closedZoneForWorldV188(save, AURIGA), null);
  // A closed zone closes the jump only: the operation routes of those worlds are not touched.
  assert.ok(createDefaultSave(1).galaxy.unlockedWorldIds.includes(FIORINA));
});

test('TR-0 stays off the chart until its campaign reveals it; the infestation block keeps its guidance', () => {
  const save = ready();
  assert.equal(isWorldOffChartV188(save, TR0), true);
  assert.ok(getJumpReadinessV115(save, world(TR0), WORLDS).reasons.includes('Route verrouillée'));
  assert.match(offChartGuidanceV188(save, TR0, 'fr').how, /Saison des Reines/); assert.match(offChartGuidanceV188(save, TR0, 'en').why, /no civilian chart/);
  assert.deepEqual(systemBodiesV188(worldSystemV188(TR0).id, { save }), []);
  assert.equal(plotRouteV188(save, COCYTE, NACRE).legs.some(leg => leg.destinationId === TR0), false);
  save.galaxy.unlockedWorldIds.push(TR0); // what the third arc does
  assert.equal(isWorldOffChartV188(save, TR0), false); assert.equal(offChartGuidanceV188(save, TR0), null);
  assert.deepEqual(getJumpReadinessV115(save, world(TR0), WORLDS).codes, []);
  assert.equal(systemBodiesV188(worldSystemV188(TR0).id, { save }).length, 1);
  // The existing refusal for an open infestation chain is unchanged and explained by the same texts.
  save.hub.infestationChain = { stage: 'clues', resolved: false };
  const blocked = getJumpReadinessV115(save, world(NACRE), WORLDS);
  assert.ok(blocked.reasons.includes('Infestation à bord non résolue')); assert.ok(blocked.codes.includes('infestation'));
  const entry = jumpGuidanceV188(save, blocked, NACRE, 'fr').find(item => item.code === 'infestation');
  assert.match(entry.why, /ARGOS suit une contamination à bord/); assert.match(entry.how, /console du sas d’arrivée/);
  assert.throws(() => confirmVoyageV188(save, world(NACRE), WORLDS), /Infestation à bord non résolue/);
});

test('every refusal of the jump rules has a reason and a way out in both languages', () => {
  const source = read('src/galaxy-jump-v115.js'), codes = [...source.matchAll(/refuse\('([a-z-]+)'/g)].map(match => match[1]);
  assert.ok(codes.length >= 18);
  const save = ready(); save.hub.infestationChain = { stage: 'anomaly', resolved: false };
  for (const code of codes) for (const language of ['fr', 'en']) {
    const list = jumpGuidanceV188(save, { codes: [code], fuel: 99 }, code === 'zone-closed' ? FIORINA : NACRE, language, { route: routeSummaryV188(save, COCYTE, NACRE), worldName: nameOf });
    assert.equal(list.length, 1, `${code} ${language}`); assert.ok(list[0].why.length > 10 && list[0].how.length > 10, `${code} ${language}`);
    assert.match(list[0].how, language === 'en' ? /^To do/ : /^À faire/, `${code} ${language}`);
  }
});

// —— 4. Landmarks ——
test('franchise landmarks are archive cards: documented, adapted and to define are separate; no 1:1 claim; no Earth gameplay', () => {
  assert.deepEqual(CHART_LANDMARKS_V188.map(entry => entry.id), ['sol', 'lv-426', 'fiorina-161', 'thedus', 'origae-6', 'arcturus']);
  for (const mark of CHART_LANDMARKS_V188) for (const language of ['fr', 'en']) {
    const card = landmarkCardV188(mark.id, language);
    for (const field of ['title', 'documented', 'adapted', 'toDefine', 'source', 'position']) assert.ok(card[field].length > 3, `${mark.id} ${field} ${language}`);
    assert.match(card.source, /\(\d{4}\)|réelle|real/, `${mark.id} cites a dated source`);
    assert.match(card.position, language === 'en' ? /proposed by the project, not a 1:1 reproduction/ : /proposée par le projet, pas une reproduction 1:1/);
    assert.match(card.labels.visit, language === 'en' ? /NOT A DESTINATION/ : /PAS UNE DESTINATION/);
  }
  assert.match(landmarkCardV188('sol', 'fr').adapted, /La Terre n’est pas un lieu de jeu/);
  assert.match(landmarkCardV188('lv-426', 'fr').documented, /Alien, 1979.*Aliens, 1986.*39 années-lumière.*source secondaire/);
  assert.match(landmarkCardV188('thedus', 'fr').documented, /\[À VÉRIFIER\]/);
  assert.equal(WORLDS.some(entry => /^(?:Terre|Earth)$/i.test(entry.name)), false);
  assert.equal(CAMPAIGNS.some(entry => /^(?:Terre|Earth)$/i.test(world(entry.worldId)?.name || '')), false, 'no operation on Earth');
  assert.equal(landmarkCardV188('nope'), null);
  // Review 2026-12-05: a landmark whose card quotes a real distance sits at that distance on the flat chart (Sol at the origin).
  const arcturus = CHART_LANDMARKS_V188.find(entry => entry.id === 'arcturus');
  assert.ok(Math.abs(Math.hypot(arcturus.x, arcturus.y) - 37) < 1.5, 'Arcturus is about 37 ly from Sol, as its card says');
  assert.match(landmarkCardV188('arcturus', 'fr').documented, /37 années-lumière/);
});

// —— 5. The flow: map, pod, arrival ——
test('a jump is confirmed at the table, settled at the pod, and debits fuel, days and supplies once', () => {
  const save = ready(), destination = world(NACRE), leg = jumpLegV188(COCYTE, NACRE);
  const fuel = save.galaxy.resources.fuel, supplies = save.hub.systems.supplies, day = save.clock.day;
  assert.equal(arriveVoyageV188(save, WORLDS).status, 'blocked'); assert.equal(departVoyageV188(save, WORLDS).status, 'blocked');
  assert.equal(confirmVoyageV188(save, destination, WORLDS).status, 'confirmed');
  assert.deepEqual(voyageStateV188(save).pending, { originId: COCYTE, destinationId: NACRE, confirmedDay: day });
  assert.equal(save.galaxy.resources.fuel, fuel, 'nothing is debited before the pod'); assert.equal(getShipWorldIdV116(save), COCYTE);
  assert.equal(cancelVoyageV188(save).status, 'cancelled'); assert.equal(voyageStateV188(save).pending, null);
  assert.throws(() => cancelVoyageV188(save), /Aucun saut confirmé/);
  confirmVoyageV188(save, destination, WORLDS);
  assert.equal(departVoyageV188(save, WORLDS).status, 'asleep', 'the first jump of a save never wakes the crew');
  assert.equal(voyageInTransitV188(save), true);
  assert.throws(() => confirmVoyageV188(save, world(ORPHEE), WORLDS), /Trajet en cours/);
  const settlement = arriveVoyageV188(save, WORLDS, 1_700_000_100_000);
  assert.equal(settlement.status, 'arrived'); assert.equal(settlement.voyage.sequenceFirst, true);
  assert.equal(getShipWorldIdV116(save), NACRE); assert.equal(voyageInTransitV188(save), false);
  assert.equal(save.galaxy.resources.fuel, fuel - leg.fuel); assert.equal(save.clock.day, day + leg.days);
  assert.equal(save.hub.systems.supplies, supplies - voyageSuppliesCostV188(leg.days));
  const state = voyageStateV188(save);
  assert.equal(state.jumps, 1); assert.equal(state.sleepDays, leg.days); assert.equal(state.sequenceSeen, true);
  assert.deepEqual([state.lastArrival.departDay, state.lastArrival.arriveDay, state.lastArrival.days, state.lastArrival.ly, state.lastArrival.fuel], [day, day + leg.days, leg.days, leg.ly, leg.fuel]);
  assert.equal(arriveVoyageV188(save, WORLDS).status, 'blocked', 'never settled twice');
  assert.equal(save.galaxy.resources.fuel, fuel - leg.fuel);
  // The late messages of the previous lot still follow the jump, dated from the real duration.
  const late = deliverTravelMessagesV188(save, settlement);
  assert.ok(late.length >= 3); for (const message of late) assert.equal(message.receivedDay, day + leg.days);
});

test('the worlds evolve during the trip and the arrival summary records it', () => {
  const save = ready();
  confirmVoyageV188(save, world(NACRE), WORLDS); departVoyageV188(save, WORLDS);
  const hoursBefore = (save.clock.day - 1) * 24 + save.clock.hour, alertsBefore = save.galaxy.alerts.length;
  arriveVoyageV188(save, WORLDS, 1_700_000_100_000);
  assert.ok(voyageStateV188(save).lastArrival.before, 'the snapshot waits for the simulation');
  // What the application does after the mutation: the existing world simulation runs the elapsed days.
  advanceGalaxy(save, { hours: (save.clock.day - 1) * 24 + save.clock.hour - hoursBefore, advanceClock: false, generateCrisis: false });
  assert.equal(finalizeArrivalV188(save, { messages: 4 }), true);
  const arrival = voyageStateV188(save).lastArrival;
  assert.equal(arrival.before, undefined); assert.equal(arrival.messages, 4);
  assert.ok(arrival.changes.length >= 3 && arrival.changes.length <= 6);
  assert.deepEqual(arrival.changes.slice(0, 2).map(row => row.worldId), [NACRE, COCYTE], 'destination first, then the world left behind');
  assert.ok(arrival.changes.some(row => row.infestation[0] !== row.infestation[1] || row.stability[0] !== row.stability[1]), 'the simulation changed the worlds');
  assert.ok(arrival.alerts >= save.galaxy.alerts.length - alertsBefore - 0 && arrival.alerts >= 0);
  assert.equal(finalizeArrivalV188(save), false, 'once');
  const report = watchReportV188(save, 'fr', nameOf);
  assert.equal(report.heading, 'ARGOS · RAPPORT DE VEILLE');
  assert.match(report.lines[0], /Trajet Cocyte → Nacre-7 : [\d.,]+ années-lumière, \d+ jours\. Départ jour 1, arrivée jour \d+\./);
  assert.match(report.lines.join('\n'), /Veille sans incident/); assert.match(report.lines.join('\n'), /4 messages reçus en retard/);
  assert.match(report.changes[0], /^Nacre-7 : infestation \d+\u00a0% → \d+\u00a0%, stabilité \d+\u00a0% → \d+\u00a0%$/);
  assert.match(watchReportV188(save, 'en', nameOf).lines[0], /^Trip Cocyte → Nacre-7: [\d.]+ light-years, \d+ days\./);
  assert.equal(watchReportV188(ready(), 'fr', nameOf), null);
  assert.equal(markArrivalSeenV188(save, 'report'), true); assert.equal(markArrivalSeenV188(save, 'report'), false); assert.equal(markArrivalSeenV188(save, 'orbit'), true);
  // The dated ship log.
  const log = voyageLogV188(save, 'fr', nameOf);
  assert.deepEqual(log.map(entry => entry.kind), ['arrive', 'depart', 'confirm']);
  assert.match(log[0].date, /^JOUR \d+ · \d\d h$/); assert.match(log[0].text, /Arrivée en orbite de Nacre-7 · \d+ jours depuis Cocyte\./);
  assert.match(voyageLogV188(save, 'en', nameOf)[1].text, /^Departure from Cocyte to Nacre-7 · [\d.]+ light-years · \d+ days planned\./);
});

// —— 6. Mid-route wakes ——
test('mid-route wakes are rare, deterministic per save and never on the first jump nor twice in a row', () => {
  const draw = seed => {
    const save = ready(); save.createdAt = seed; const wakes = [];
    for (let jump = 0; jump < 240; jump++) {
      const wake = plannedWakeV188(save, COCYTE, NACRE);
      wakes.push(wake);
      save.voyageV188 = normalizeVoyageV188({ ...voyageStateV188(save), jumps: jump + 1, lastWakeJump: wake ? jump + 1 : voyageStateV188(save).lastWakeJump, wakeSeen: wake ? [...voyageStateV188(save).wakeSeen, wake] : voyageStateV188(save).wakeSeen });
    }
    return wakes;
  };
  const a = draw(1700000000000), b = draw(1700000000000), c = draw(1700000999999);
  assert.deepEqual(a, b, 'same save, same wakes'); assert.notDeepEqual(a, c, 'another save, another draw');
  assert.equal(a[0], null, 'never on the first jump');
  const count = a.filter(Boolean).length;
  assert.ok(count >= 12 && count <= 60, `${count} wakes in 240 jumps (rule: ${VOYAGE_WAKE_RULES_V188.chancePercent} % of eligible jumps)`);
  for (let i = 1; i < a.length; i++) assert.ok(!(a[i] && a[i - 1]), 'never on two jumps in a row');
  assert.deepEqual([...new Set(a.filter(Boolean))].sort(), [...WAKE_EVENT_IDS_V188].sort(), 'every event comes up before one repeats for long');
  const short = ready(); short.voyageV188 = normalizeVoyageV188({ jumps: 5 });
  for (let seed = 0; seed < 400; seed++) { short.createdAt = seed; assert.equal(plannedWakeV188(short, COCYTE, COCYTE_STATION), null, 'never on a trip shorter than 5 days'); }
  assert.equal(plannedWakeV188(ready(), COCYTE, 'nope'), null);
});

test('every wake event is bilingual, has a choice that costs nothing, and never blocks the trip', () => {
  assert.deepEqual(WAKE_EVENT_IDS_V188, ['breakdown', 'distress', 'pod-fault', 'hull-breach', 'stowaway', 'intruder']);
  assert.deepEqual(WAKE_EVENTS_V188.filter(event => event.mode === 'aboard').map(event => event.aboard), ['search', 'crisis'], 'two events are played aboard the ship');
  assert.deepEqual(VOYAGE_SEARCH_TARGET_V188, { deck: 2, roomId: 'vehicle-bay' });
  for (const event of WAKE_EVENTS_V188) {
    assert.ok(event.title.fr && event.title.en && event.text.fr.includes('{day}') && event.text.en.includes('{day}'), event.id);
    assert.ok(event.choices.some(entry => !entry.needs), `${event.id} has a free choice`);
    for (const entry of event.choices) assert.ok(entry.label.fr && entry.label.en && entry.result.fr && entry.result.en, `${event.id}:${entry.id}`);
    for (const picked of event.choices) {
      // Injection: the wake is forced; the ship is drained to the jump thresholds and has no spare resource.
      const save = ready(); save.voyageV188.forceWake = event.id;
      Object.assign(save.galaxy.resources, { alloy: 0, medical: 0, credits: 0, fuel: jumpFuelCostV188(save, COCYTE, NACRE) });
      Object.assign(save.hub.systems, { hull: 30, power: 35, oxygen: 35, supplies: 0 });
      if (picked.needs) for (const [key, need] of Object.entries(picked.needs)) save.galaxy.resources[key] = need;
      const day = save.clock.day, leg = jumpLegV188(COCYTE, NACRE);
      confirmVoyageV188(save, world(NACRE), WORLDS);
      const departed = departVoyageV188(save, WORLDS);
      assert.deepEqual([departed.status, departed.wakeId], ['wake', event.id]);
      assert.equal(save.clock.day, day + departed.spentDays); assert.ok(departed.spentDays >= 1 && departed.spentDays < leg.days);
      assert.equal(getShipWorldIdV116(save), COCYTE, 'not arrived yet'); assert.equal(arriveVoyageV188(save, WORLDS).status, 'blocked');
      assert.equal(voyageStateV188(save).forceWake, null, 'the injection is consumed');
      if (event.mode === 'aboard') {
        assert.equal(voyageStateV188(save).transit.phase, 'aboard'); assert.throws(() => resolveWakeChoiceV188(save, picked.id), /Aucun choix en attente/);
        if (event.id === 'intruder') assert.equal(bindWakeCrisisV188(save, 'crisis-test'), true);
        assert.equal(completeWakeAboardV188(save), true); assert.equal(completeWakeAboardV188(save), false);
      }
      const offered = wakeChoicesV188(save, 'fr');
      assert.ok(offered.find(entry => entry.id === picked.id).available, `${event.id}:${picked.id} is affordable in this fixture`);
      assert.ok(offered.some(entry => entry.available && !event.choices.find(item => item.id === entry.id).needs));
      assert.throws(() => resolveWakeChoiceV188(save, 'nope'), /Choix inconnu/);
      const outcome = resolveWakeChoiceV188(save, picked.id, 'en');
      assert.equal(outcome.result, picked.result.en);
      for (const [key, floor] of Object.entries(JUMP_SAFETY_FLOORS_V188)) assert.ok(save.hub.systems[key] >= floor, `${event.id}:${picked.id} keeps ${key} at the jump threshold`);
      const settlement = arriveVoyageV188(save, WORLDS, 1_700_000_200_000);
      assert.equal(settlement.status, 'arrived', `${event.id}:${picked.id} reaches the destination`);
      assert.equal(getShipWorldIdV116(save), NACRE); assert.equal(save.clock.day, day + leg.days + outcome.extraDays);
      const state = voyageStateV188(save);
      assert.equal(state.lastArrival.wakeId, event.id); assert.equal(state.lastArrival.choiceId, picked.id); assert.equal(state.awakeDays, 1 + outcome.extraDays);
      assert.ok(state.wakeSeen.includes(event.id)); assert.equal(state.lastArrival.rationed, true, 'no supply left: rationing, not a refusal');
      assert.match(watchReportV188(save, 'fr', nameOf).lines.join('\n'), new RegExp(`Réveil en cours de route : ${event.title.fr.replace(/[()]/g, '\\$&')}`));
      assert.ok(voyageLogV188(save, 'fr', nameOf, 10).some(entry => entry.kind === 'wake' && entry.text.includes(event.title.fr)));
    }
  }
  // A choice the ship cannot pay is refused; the free one stays.
  const poor = ready(); poor.voyageV188.forceWake = 'breakdown'; poor.galaxy.resources.alloy = 0;
  confirmVoyageV188(poor, world(NACRE), WORLDS); departVoyageV188(poor, WORLDS);
  assert.deepEqual(wakeChoicesV188(poor, 'fr').map(entry => entry.available), [false, true]);
  assert.throws(() => resolveWakeChoiceV188(poor, 'repair'), /Ressources insuffisantes/);
  // After a wake, ARGOS draws on the emergency reserve rather than strand the ship: the trip always ends.
  resolveWakeChoiceV188(poor, 'compensate'); poor.galaxy.resources.fuel = 0; poor.hub.systems.power = 10;
  assert.equal(arriveVoyageV188(poor, WORLDS, 1_700_000_300_000).status, 'arrived');
  // But a crisis aboard still holds the jump: it is played in the ship first.
  const held = ready(); held.voyageV188.forceWake = 'distress';
  confirmVoyageV188(held, world(NACRE), WORLDS); departVoyageV188(held, WORLDS); resolveWakeChoiceV188(held, 'log');
  held.hub.activeCrisis = { id: 'crisis-x', kind: 'xenomorph', deck: 2, roomId: 'quarantine', count: 1, resolved: false };
  const blocked = arriveVoyageV188(held, WORLDS);
  assert.equal(blocked.status, 'blocked'); assert.deepEqual(blocked.codes, ['crisis']); assert.equal(voyageInTransitV188(held), true);
  held.hub.activeCrisis.resolved = true;
  assert.equal(arriveVoyageV188(held, WORLDS, 1_700_000_400_000).status, 'arrived');
});

// —— 7. Saves ——
test('saves stay additive: old saves migrate, a jump in progress resumes, a former countdown still settles', () => {
  assert.deepEqual(createDefaultSave(1).voyageV188, createVoyageV188());
  assert.equal(createDefaultSave(1).settings.voyageAlwaysFullV188, false);
  // A save written before this lot: no voyage field, no setting.
  const older = createDefaultSave(1); delete older.voyageV188; delete older.settings.voyageAlwaysFullV188;
  const migrated = migrateSave(structuredClone(older), 1);
  assert.deepEqual(migrated.voyageV188, createVoyageV188()); assert.equal(migrated.settings.voyageAlwaysFullV188, false);
  assert.equal(inspectSaveSlotV78(JSON.stringify(migrated)).status, 'ready');
  // Junk is refused field by field.
  const dirty = normalizeVoyageV188({ jumps: -3, sleepDays: 'x', pending: { originId: COCYTE, destinationId: COCYTE }, transit: { originId: 'nope', destinationId: NACRE },
    wakeSeen: ['breakdown', 'nope', 'breakdown'], log: [{ kind: 'depart', day: 3, hour: 99, a: COCYTE, b: '<b>' }, { kind: 'hack' }, null], landingSites: { 'ok-id': 'site-1', '<x>': 'a', other: 5 },
    lastArrival: { originId: COCYTE, destinationId: NACRE, days: 9, changes: [{ worldId: NACRE, infestation: [10, 200], stability: [5, 6] }, { worldId: 'nope' }], reportSeen: 'yes' }, forceWake: 'nope' });
  assert.deepEqual([dirty.jumps, dirty.sleepDays, dirty.pending, dirty.transit, dirty.forceWake], [0, 0, null, null, null]);
  assert.deepEqual(dirty.wakeSeen, ['breakdown']); assert.deepEqual(dirty.log, [{ day: 3, hour: 23, kind: 'depart', a: COCYTE }]);
  assert.deepEqual(dirty.landingSites, { 'ok-id': 'site-1' });
  assert.deepEqual(dirty.lastArrival.changes, [{ worldId: NACRE, infestation: [10, 100], stability: [5, 6] }]); assert.equal(dirty.lastArrival.reportSeen, false);
  assert.deepEqual(normalizeVoyageV188(null), createVoyageV188()); assert.deepEqual(normalizeVoyageV188([1]), createVoyageV188());
  // A jump in progress resumes at each step after a reload (migrateSave is what the page runs on load).
  const save = ready();
  confirmVoyageV188(save, world(NACRE), WORLDS);
  let reloaded = migrateSave(JSON.parse(JSON.stringify(save)), 1);
  assert.deepEqual(reloaded.voyageV188.pending, save.voyageV188.pending); assert.equal(inspectSaveSlotV78(JSON.stringify(reloaded)).status, 'ready');
  reloaded.voyageV188.forceWake = 'stowaway';
  assert.equal(departVoyageV188(reloaded, WORLDS).status, 'wake');
  reloaded = migrateSave(JSON.parse(JSON.stringify(reloaded)), 1);
  assert.deepEqual([reloaded.voyageV188.transit.wakeId, reloaded.voyageV188.transit.phase], ['stowaway', 'aboard']);
  assert.deepEqual(departVoyageV188(reloaded, WORLDS), { status: 'wake', wakeId: 'stowaway', resumed: true }, 'the pod does not start the trip twice');
  completeWakeAboardV188(reloaded); resolveWakeChoiceV188(reloaded, 'enlist');
  reloaded = migrateSave(JSON.parse(JSON.stringify(reloaded)), 1);
  assert.equal(reloaded.voyageV188.transit.phase, 'resolved');
  assert.equal(arriveVoyageV188(reloaded, WORLDS, 1_700_000_500_000).status, 'arrived');
  // A countdown started by the former flow (a save made before this lot) still settles with the same rules.
  const legacy = ready(); prepareJumpV116(legacy, world(NACRE), WORLDS, 2_000_000);
  const resumed = migrateSave(JSON.parse(JSON.stringify(legacy)), 1);
  assert.equal(resumed.galaxy.jumpV116.phase, 'charging');
  const settlement = confirmJumpV115(resumed, world(NACRE), WORLDS, 2_000_000 + JUMP_CHARGE_MS_V116);
  assert.equal(settlement.status, 'arrived'); assert.equal(applyJumpTravelTimeV188(resumed, settlement), jumpTravelDaysV188(COCYTE, NACRE) * 24);
  assert.equal(resumed.voyageV188.jumps, 0, 'the former flow keeps no voyage record');
});

// —— 8. Supplies ——
test('the trip draws supplies, far less in hypersleep; the supply economy of the previous lot stays viable', () => {
  assert.deepEqual(VOYAGE_SUPPLY_RULES_V188, { sleepDaysPerUnit: 7, awakePerDay: 1, rationingMorale: 5 });
  assert.equal(voyageSuppliesCostV188(0), 0); assert.equal(voyageSuppliesCostV188(7), 1); assert.equal(voyageSuppliesCostV188(8), 2);
  assert.equal(voyageSuppliesCostV188(14, 0), 2, 'two units for two weeks asleep'); assert.equal(voyageSuppliesCostV188(0, 14), 14, 'fourteen awake');
  // Main line: the opening trip and the three orbits of the side campaign, against the stock and the sortie costs.
  const base = createDefaultSave(1).hub.systems.supplies, line = [ACHERON, COCYTE, NACRE, ECHO, TR0, COCYTE];
  let trips = 0; for (let i = 1; i < line.length; i++) trips += voyageSuppliesCostV188(jumpLegV188(line[i - 1], line[i]).days);
  assert.equal(base, 78); assert.ok(trips <= 10, `the main-line trips draw ${trips} supplies`); assert.ok(trips <= base * .15);
  // One sortie on Cocyte costs 3 + ⌈danger/2⌉ supplies (save.js): a main-line trip never costs more than one sortie.
  const sortie = 3 + Math.ceil(world(COCYTE).danger / 2);
  for (let i = 1; i < line.length; i++) assert.ok(voyageSuppliesCostV188(jumpLegV188(line[i - 1], line[i]).days) <= sortie);
  // Out of supplies: the jump is not refused, the crew is rationed and morale drops.
  const save = ready(); save.hub.systems.supplies = 1; const morale = save.hub.systems.morale;
  confirmVoyageV188(save, world(NACRE), WORLDS); departVoyageV188(save, WORLDS);
  const settlement = arriveVoyageV188(save, WORLDS, 1_700_000_600_000);
  assert.equal(settlement.status, 'arrived'); assert.equal(settlement.voyage.rationed, true);
  assert.equal(save.hub.systems.supplies, 0); assert.equal(save.hub.systems.morale, morale - 5);
  assert.match(watchReportV188(save, 'fr', nameOf).lines.join('\n'), /l’équipage a été rationné/);
  assert.ok(voyageLogV188(save, 'en', nameOf).some(entry => entry.kind === 'ration'));
});

// —— 9. Ageing (spec 011 T108) ——
test('the crew ages less than the people left in the colonies, and a few lines say so', () => {
  const save = ready();
  assert.equal(crewAgeGapV188(save).tier, 'none'); assert.equal(ageingLineV188(save, 'colony', 'fr'), null);
  for (const [days, tier] of [[29, 'none'], [30, 'month'], [120, 'season'], [365, 'year']]) {
    save.voyageV188 = normalizeVoyageV188({ sleepDays: days, jumps: 3 });
    assert.equal(crewAgeGapV188(save).tier, tier);
    for (const who of ['colony', 'navigator']) for (const language of ['fr', 'en']) {
      const line = ageingLineV188(save, who, language);
      if (tier === 'none') assert.equal(line, null); else assert.ok(line.length > 20 && !line.includes('{'), `${who} ${tier} ${language}`);
    }
  }
  save.voyageV188 = normalizeVoyageV188({ sleepDays: 140, jumps: 9 });
  assert.match(ageingLineV188(save, 'colony', 'fr'), /140 jours\. Les enfants du quai ont grandi/);
  assert.match(navigatorCommentV188(save, {}, 'fr').lines.join(' '), /140 jours de sommeil au compteur/);
  save.voyageV188 = normalizeVoyageV188({ sleepDays: 140, jumps: 9, lastArrival: { originId: COCYTE, destinationId: NACRE, days: 11, departDay: 1, arriveDay: 12 } });
  assert.match(watchReportV188(save, 'fr', nameOf).lines.join('\n'), /Sommeil cumulé de l’équipage : 140 jours\. Les colonies ont vécu ces jours ; l’équipage, non\./);
  assert.match(read('src/app.js'), /ageingLineV188\(saveSystem\.data, 'colony', langV188\)/, 'Adèle Sarrazin’s late messages carry the line');
});

// —— 10. Navigator, texts before departure ——
test('the navigator comments the route; the line before departure shows distance, days, fuel and the tank', () => {
  const save = ready();
  assert.equal(VOYAGE_NAVIGATOR_V188.crewId, 'crew-01-mara-vega');
  const comment = (destinationId, language = 'fr') => navigatorCommentV188(save, { readiness: getJumpReadinessV115(save, world(destinationId), WORLDS),
    route: routeSummaryV188(save, COCYTE, destinationId), destinationId, worldName: nameOf }, language);
  assert.match(comment(NACRE).lines[0], /Saut libre dans le secteur : [\d.,]+ années-lumière, \d+ jours de sommeil/);
  assert.match(comment(NACRE, 'en').lines[0], /Free jump inside the sector/);
  assert.match(comment(ACHERON).lines[0], /Couloir balisé/); assert.match(comment(COCYTE).lines[0], /On y est déjà/);
  assert.match(comment(FIORINA).lines[0], /Zone fermée/); assert.match(comment(KORARI).lines[0], /Aucune route ouverte/);
  save.galaxy.unlockedWorldIds.push(KORARI);
  assert.match(comment(KORARI).lines.join(' '), /Hors couloir.*Je conseille les couloirs : escale à LV-895, 2 sauts/);
  save.galaxy.resources.fuel = 5;
  assert.match(comment(KORARI).lines[0], /Pas assez de carburant/);
  assert.equal(comment(NACRE).speaker, 'MARA VEGA');
  const line = voyageRouteLineV188(jumpLegV188(COCYTE, NACRE), 64, 'fr'), leg = jumpLegV188(COCYTE, NACRE);
  assert.equal(line, `SAUT LIBRE DANS LE SECTEUR · ${String(leg.ly).replace('.', ',')} années-lumière · ${leg.days} jours en hypersommeil · ${leg.fuel} unités de carburant · réservoir 64 → ${64 - leg.fuel}`);
  assert.match(voyageRouteLineV188(jumpLegV188(COCYTE, ACHERON), 64, 'en'), /^SURVEYED JUMP LANE · [\d.]+ light-years · \d+ days in hypersleep · \d+ fuel units · tank 64 → \d+$/);
  confirmVoyageV188(save, world(NACRE), WORLDS);
  assert.match(navigatorCommentV188(save, {}, 'fr').lines[0], /Les caissons vous attendent/);
});

// —— 11. Jump sequence ——
test('the jump sequence is full the first time, short afterwards, full again on request, and drawn from placeholders', () => {
  assert.deepEqual(VOYAGE_CINEMATIC_IDS_V188, ['cin-voyage-full', 'cin-voyage-short', 'cin-voyage-wake']);
  for (const id of VOYAGE_CINEMATIC_IDS_V188) assert.equal(CINEMATICS_V188[id], VOYAGE_CINEMATICS_V188[id], 'played by the same Canvas player');
  assert.deepEqual(VOYAGE_CINEMATICS_V188['cin-voyage-full'].shots.map(entry => entry.scene), ['pods-walk', 'hypersleep', 'departure', 'crossing', 'wake'],
    'walk to the pods, hypersleep, departure, crossing, wake');
  assert.equal(cinematicDurationV188('cin-voyage-full'), 34); assert.equal(cinematicDurationV188('cin-voyage-short'), 8); assert.ok(cinematicDurationV188('cin-voyage-wake') <= 10);
  const save = ready();
  assert.equal(voyageSequenceIdV188(save), 'cin-voyage-full');
  save.voyageV188 = normalizeVoyageV188({ sequenceSeen: true });
  assert.equal(voyageSequenceIdV188(save), 'cin-voyage-short'); assert.equal(voyageSequenceIdV188(save, { alwaysFull: true }), 'cin-voyage-full');
  assert.equal(voyageSequenceIdV188(save, { first: true }), 'cin-voyage-full');
  for (const scene of new Set(Object.values(VOYAGE_CINEMATICS_V188).flatMap(entry => entry.shots.map(item => item.scene)))) assert.match(VOYAGE_CINEMATIC_SLOTS_V188[scene], /^voyage-cin-/);
  assert.deepEqual(voyageCinematicSourcesV188('cin-voyage-full'), ['/assets/openai/hub/rooms/command-cryo.png']); assert.equal(voyageCinematicSourcesV188('cin-00'), null);
  const context = voyageCinematicContextV188({ originName: 'Cocyte', destinationName: 'Nacre-7', ly: 7.6, days: 11, departDay: 1, arriveDay: 12, spentDays: 5, origin: world(COCYTE), destination: world(NACRE) });
  for (const cinematic of Object.values(VOYAGE_CINEMATICS_V188)) for (const entry of cinematic.shots) for (const lang of ['fr', 'en']) for (const reducedMotion of [false, true]) {
    const { ctx, calls } = recorder(), captions = [];
    assert.equal(drawVoyageShotV188(ctx, entry, { local: 1, progress: .6, lang, reducedMotion, context, caption: text => captions.push(text) }), true);
    assert.ok(calls.ops > 3); assert.equal(captions[0], entry.caption[lang]);
    if (entry.detail) assert.ok(captions[1] && !captions[1].includes('{') && !captions[1].includes('—'), `${cinematic.id} ${entry.scene} trip line`);
  }
  assert.equal(drawVoyageShotV188(recorder().ctx, { kind: 'dialogue' }), false);
  const app = read('src/app.js'), html = read('index.html');
  assert.match(app, /'setting-voyage-full-v188': \['voyageAlwaysFullV188'/); assert.match(html, /id="setting-voyage-full-v188" type="checkbox"> Sauts : toujours la séquence complète/);
  assert.match(read('src/story-cinematics-v188.js'), /skip\.textContent = language === 'en' \? 'SKIP \(ESC\)'/, 'always skippable: the player’s own skip control');
});

// —— 12. Hub: navigation table, pod, wake contact ——
test('the hub offers the navigation table on the bridge, the pod in the cryo bay and the stowaway’s hiding place', () => {
  const rooms = Object.fromEntries(HUB_DECKS.flatMap((deck, index) => deck.rooms.map(room => [room.id, { deck: index, room }])));
  for (const spot of [VOYAGE_NAV_TABLE_V188, VOYAGE_POD_V188, VOYAGE_SEARCH_CONTACT_V188]) {
    const place = rooms[spot.roomId];
    assert.equal(place.deck, spot.deck, spot.roomId); assert.ok(spot.x >= place.room.xStart && spot.x + spot.w <= place.room.xEnd, `${spot.roomId} holds the contact`);
  }
  assert.equal(VOYAGE_NAV_TABLE_V188.roomId, 'bridge'); assert.equal(VOYAGE_POD_V188.roomId, 'cryo-bay');
  assert.ok(Math.abs(VOYAGE_POD_V188.x + VOYAGE_POD_V188.w / 2 - rooms['cryo-bay'].room.x) < 2, 'the pod is the cryo bay’s existing capsule');
  const actions = [], drawn = [];
  class Base { interact() { actions.push('base'); } nearestInteraction() { return { id: 'base' }; } drawInteractionProp(ctx, room) { drawn.push(room.id); } currentRoom() { return { id: this.roomId }; } }
  const Hub = withHubVoyageV188(Base); assert.equal(withHubVoyageV188(Hub), Hub, 'applied once');
  const hub = new Hub(); Object.assign(hub, { running: true, player: { alive: true, x: 0, w: 44 }, state: { deck: 0 }, roomId: 'bridge', onAction: event => actions.push(event.action) });
  hub.setVoyageStateV188({ labels: { table: 'Table', podArmed: 'Pod', search: 'Search' } });
  const stand = (spot, deck = spot.deck) => { hub.state.deck = deck; hub.roomId = spot.roomId; hub.player.x = spot.x + spot.w / 2 - 22; };
  stand(VOYAGE_NAV_TABLE_V188); hub.interact(); assert.deepEqual(actions, ['voyage:navigation']); assert.equal(hub.nearestInteraction().description, 'Table');
  hub.player.x = 1100; hub.interact(); assert.deepEqual(actions.splice(0), ['voyage:navigation', 'base']); assert.deepEqual(hub.nearestInteraction(), { id: 'base' });
  // The pod only takes E when a jump waits for it: otherwise the cryo bay keeps its own station.
  stand(VOYAGE_POD_V188); hub.interact(); assert.deepEqual(actions.splice(0), ['base']);
  hub.setVoyageStateV188({ podArmed: true, labels: { podArmed: 'Pod' } }); hub.interact(); assert.deepEqual(actions.splice(0), ['voyage:pod']);
  assert.equal(hub.nearestInteraction().action, 'voyage:pod');
  stand(VOYAGE_SEARCH_CONTACT_V188); hub.interact(); assert.deepEqual(actions.splice(0), ['base']);
  hub.setVoyageStateV188({ searchActive: true }); hub.interact(); assert.deepEqual(actions.splice(0), ['voyage:wake-search']);
  stand(VOYAGE_SEARCH_CONTACT_V188, 0); hub.interact(); assert.deepEqual(actions.splice(0), ['base'], 'another deck');
  hub.running = false; stand(VOYAGE_NAV_TABLE_V188); assert.equal(hub.voyageContactV188(), null);
  hub.running = true; hub.forgeSessionV141 = {}; assert.equal(hub.voyageContactV188(), null, 'never in a Forge playtest'); hub.forgeSessionV141 = null;
  for (const roomId of ['bridge', 'cryo-bay', 'vehicle-bay']) { const { ctx, calls } = recorder(); hub.state.deck = rooms[roomId].deck; hub.setVoyageStateV188({ podArmed: true, searchActive: true }); hub.drawInteractionProp(ctx, { id: roomId }); assert.ok(calls.ops > 2, roomId); }
  assert.deepEqual(drawn, ['bridge', 'cryo-bay', 'vehicle-bay'], 'the room keeps its own prop');
  // Composition: inside the native list, so the pinned outer chain is unchanged.
  const app = read('src/app.js');
  assert.match(app, /withHubLiftTransitV163,\n  withHubVoyageV188\n\]\.reduce\(\(Game, decorate\) => decorate\(Game\), HubGameV88\)/);
  assert.match(app, /withForgeShipRuntimeV141\(withHubPrologueRoomsV188\(withHubEcho8LockerV188\(NativeHubGame\)\)\)/);
  assert.match(app, /if \(interaction\.action\.startsWith\('voyage:'\)\) return voyageUiV188\.handleHubAction\(interaction\);/);
  // Access: the navigation table on the bridge, and the shortcut from Command.
  assert.match(read('index.html'), /data-command-view="galaxy">03 \/\/ NAVIGATION<\/button>/);
  assert.match(read('src/hub-game.js'), /makeRoom\('bridge', 'Passerelle', 'navigate:galaxy'/);
});

test('the player lies down in the pod and gets up from it with the hub sprite; nothing else moves them meanwhile', async () => {
  assert.equal(podPoseAmountV188('lie', 0, 1), 0); assert.equal(podPoseAmountV188('lie', 1, 1), 1); assert.equal(podPoseAmountV188('rise', 1, 1), 0);
  assert.ok(podPoseAmountV188('lie', .5, 1) > 0 && podPoseAmountV188('lie', .5, 1) < 1); assert.equal(podPoseAmountV188('stand', .5, 1), 0);
  const actions = [], drawn = [];
  class Base { constructor() { this.keys = new Set(); } update() { if (this.keys.has('KeyD')) this.player.x += 50; } drawPlayer(ctx) { drawn.push(ctx.rotation); }
    interact() { actions.push('base'); } nearestInteraction() { return { id: 'base' }; } currentRoom() { return { id: this.roomId }; } }
  const hub = new (withHubVoyageV188(Base))();
  Object.assign(hub, { running: true, reducedMotion: false, roomId: 'cryo-bay', state: { deck: 0 }, player: { alive: true, x: 4650, y: 532, w: 44, h: 92, vx: 3 }, onAction: event => actions.push(event.action) });
  hub.setVoyageStateV188({ podArmed: true });
  const ctx = { rotation: 0, save() {}, restore() { this.rotation = 0; }, translate() {}, rotate(angle) { this.rotation += angle; } };
  const lying = hub.beginPodPoseV188('lie');
  assert.equal(hub.player.x, VOYAGE_POD_V188.x + VOYAGE_POD_V188.w / 2 - 22, 'placed on the capsule'); assert.equal(hub.player.vx, 0);
  hub.keys.add('KeyD'); hub.update(.5); assert.equal(hub.player.x, VOYAGE_POD_V188.x + VOYAGE_POD_V188.w / 2 - 22, 'no walking while lying down'); assert.ok(hub.keys.has('KeyD'), 'held keys are kept');
  hub.interact(); assert.deepEqual(actions, [], 'E does nothing in the pod'); assert.equal(hub.nearestInteraction(), null);
  hub.drawPlayer(ctx); assert.ok(drawn[0] < 0 && drawn[0] > -Math.PI / 2, 'half-way down');
  hub.update(VOYAGE_POD_POSE_V188.lie); assert.equal(await lying, true); assert.equal(hub.podPoseStateV188().phase, 'asleep');
  hub.drawPlayer(ctx); assert.ok(Math.abs(drawn[1] + Math.PI / 2) < 1e-9, 'flat on the bed while asleep');
  const rising = hub.beginPodPoseV188('rise'); hub.update(VOYAGE_POD_POSE_V188.rise + .1); assert.equal(await rising, true);
  assert.equal(hub.podPoseStateV188(), null, 'standing again'); hub.drawPlayer(ctx); assert.equal(drawn[2], 0);
  hub.interact(); assert.deepEqual(actions, ['voyage:pod'], 'the pod answers again');
  // Elsewhere, on a paused hub, or in another room, no pose is played and nothing waits.
  hub.roomId = 'bridge'; assert.equal(await hub.beginPodPoseV188('lie'), false); hub.roomId = 'cryo-bay';
  hub.running = false; assert.equal(await hub.beginPodPoseV188('lie'), false); hub.running = true;
  hub.beginPodPoseV188('lie'); hub.roomId = 'bridge'; hub.update(.1); assert.equal(hub.podPoseStateV188(), null, 'leaving the room ends the pose');
  const ui = read('src/voyage-ui-v188.js');
  assert.match(ui, /const play = lieDown\(\)\.then\(\(\) => skipSequence \? 'skipped' : deps\.playCinematic\(sequence, tripContext\(\)\)\);/);
  assert.match(ui, /return play\.then\(getUp\)/);
});

test('phones keep the landmark archive cards one tap away under the map', () => {
  const ui = read('src/voyage-ui-v188.js'), css = read('styles.css');
  assert.match(ui, /map\.insertAdjacentHTML\('afterend', `<nav class="chart-archives-v188" data-chart-archives-v188/);
  assert.match(ui, /querySelectorAll\('\.landmark-node-v188\[data-landmark-v188\]'\)/, 'only the pins are placed on the chart');
  assert.match(css, /\.chart-archives-v188 \{ display: none; \}\n@media \(max-width: 760px\) \{\n  \.chart-archives-v188 \{ display: flex;/);
  assert.match(css, /\.chart-archives-v188 \.button \{ min-height: 44px; \}/);
});

test('with the per-mission fuel of the other lot (+2 per mission, capped at 64; sortie 4), the main line stays payable', () => {
  // Declared assumption: the figures of the fuel lot, not present on this branch, are restated here; jumps come from the chart.
  const line = [ACHERON, COCYTE, NACRE, ECHO, TR0, COCYTE], jumps = line.slice(1).map((id, i) => jumpLegV188(line[i], id).fuel);
  assert.equal(jumps.reduce((a, b) => a + b, 0), 18);
  let fuel = createDefaultSave(1).galaxy.resources.fuel, lowest = fuel;
  for (const cost of jumps) { fuel -= cost; lowest = Math.min(lowest, fuel); } // worst order: every jump before any sortie
  for (let sortie = 0; sortie < 16; sortie++) { fuel -= 4; lowest = Math.min(lowest, fuel); fuel = Math.min(64, fuel + 2); }
  assert.equal(lowest, 12); assert.equal(fuel, 14);
  assert.ok(lowest >= 4 * 3, 'three failed sorties (4 each, nothing back) remain payable');
});

// —— 13. Chart view and pictures ——
test('the chart zooms around a point, pans, stays inside its bounds and separates the bodies of a system', () => {
  const W = 900, H = 670, view = fitChartViewV188(W, H);
  for (const system of CHART_SYSTEMS_V188) { const at = chartToScreenV188(view, W, H, system.x, system.y); assert.ok(at.x >= 0 && at.x <= W && at.y >= 0 && at.y <= H, `${system.id} visible on the whole chart`); }
  const anchor = screenToChartV188(view, W, H, 300, 200); zoomChartViewV188(view, 2, W, H, 300, 200);
  const after = chartToScreenV188(view, W, H, anchor.x, anchor.y);
  assert.ok(Math.abs(after.x - 300) < 1e-6 && Math.abs(after.y - 200) < 1e-6, 'the point under the cursor stays under it');
  for (let i = 0; i < 40; i++) zoomChartViewV188(view, 2, W, H); assert.equal(view.scale, CHART_ZOOM_LIMITS_V188.max);
  for (let i = 0; i < 40; i++) zoomChartViewV188(view, .5, W, H); assert.equal(view.scale, CHART_ZOOM_LIMITS_V188.min);
  const cx = view.cx; panChartViewV188(view, -40, 0); assert.ok(Math.abs(view.cx - (cx + 40 / view.scale)) < 1e-9);
  panChartViewV188(view, -1e7, 1e7); assert.ok(view.cx <= 72 && view.cy >= -30, 'clamped to the chart');
  const reach = sectorChartViewV188('reach', W, H); assert.deepEqual([reach.cx, reach.cy], [40.5, 33.5]); assert.equal(chartZoomBandV188(reach.scale), 'near');
  assert.deepEqual([chartZoomBandV188(5), chartZoomBandV188(12), chartZoomBandV188(30)], ['far', 'mid', 'near']);
  assert.deepEqual(createChartViewV188({ x: 1, y: 2 }, 9), { cx: 1, cy: 2, scale: 9 });
  const zeta = worldSystemV188(ACHERON), offsets = zeta.worldIds.map(id => bodyOffsetV188(zeta.id, id, 20));
  assert.equal(new Set(offsets.map(o => `${Math.round(o.dx)}:${Math.round(o.dy)}`)).size, zeta.worldIds.length, 'six bodies, six places');
  assert.deepEqual(bodyOffsetV188(worldSystemV188(TR0).id, TR0, 20), { dx: 0, dy: 0 });
});

test('chart, system view, orbit view and title backdrop draw with primitives behind named slots', () => {
  assert.deepEqual(Object.keys(VOYAGE_ART_SLOTS_V188), ['chart', 'system', 'orbit', 'title', 'planet', 'station', 'tantalus', 'navTable', 'pod']);
  for (const slot of Object.values(VOYAGE_ART_SLOTS_V188)) assert.match(slot, /^voyage-/);
  for (const language of ['fr', 'en']) {
    const chart = recorder();
    drawStarChartV188(chart.ctx, 900, 670, { view: fitChartViewV188(900, 670), language, shipSystemId: worldSystemV188(COCYTE).id, activeSystemId: worldSystemV188(NACRE).id,
      hiddenSystemIds: [worldSystemV188(TR0).id], closedSectorIds: ['neroid'], routeLegs: [{ from: worldSystemV188(COCYTE).id, to: worldSystemV188(NACRE).id, kind: 'sector' }], rangeLy: 40 });
    assert.ok(chart.calls.text.includes('TANTALUS REACH')); assert.ok(chart.calls.text.includes(language === 'en' ? 'CLOSED ZONE' : 'ZONE FERMÉE'));
    assert.ok(chart.calls.text.includes(language === 'en' ? '10 LIGHT-YEARS' : '10 ANNÉES-LUMIÈRE'), 'the scale is in light-years');
    assert.ok(chart.calls.text.includes(language === 'en' ? 'NEROID SECTOR' : 'SECTEUR NEROID'));
  }
  const system = recorder(), bodies = systemBodiesV188(worldSystemV188(ACHERON).id).map(body => ({ world: world(body.worldId), active: body.worldId === ACHERON, shipHere: body.worldId === ACHERON }));
  const hits = drawSystemViewV188(system.ctx, 320, 150, { starName: 'Zeta II Reticuli', bodies, language: 'fr' });
  assert.equal(hits.length, 6); assert.ok(system.calls.text.includes('ZETA II RETICULI')); assert.ok(system.calls.text.includes('TANTALUS'), 'the Tantalus is shown in orbit when present');
  assert.deepEqual(systemBodiesV188(worldSystemV188(COCYTE).id).map(body => body.kind), ['planet', 'station']);
  assert.equal(worldBodyV188(GATEWAY).kind, 'station'); assert.equal(worldBodyV188(NACRE).surface, 'oceanic'); assert.equal(worldBodyV188(TR0).surface, 'hive');
  assert.equal(planetPaletteV188(world(TR0)).hive, true); assert.equal(worldBodyV188('nope'), null);
  for (const draw of [ctx => drawOrbitViewV188(ctx, 640, 280, { world: world(NACRE) }), ctx => drawOrbitViewV188(ctx, 640, 280, { world: world(GATEWAY) }),
    ctx => drawTitleOrbitV188(ctx, 1280, 720, { world: world(COCYTE) }), ctx => drawTitleDiscV188(ctx, 600, { world: world(GATEWAY) }), ctx => drawBodyV188(ctx, world(TR0), 100, 100, 60)]) {
    const picture = recorder(); draw(picture.ctx); assert.ok(picture.calls.ops > 5);
  }
  // No frame loop: the map and the title draw on events only.
  for (const file of ['src/star-map-view-v188.js', 'src/voyage-ui-v188.js']) assert.doesNotMatch(read(file), /requestAnimationFrame/, file);
});

// —— 14. Landing sites ——
test('the orbit view offers a landing site only where a mission declares several; the choice is saved', () => {
  const single = { id: 'mission-a', name: 'A' }, several = { id: 'mission-b', name: 'B', landingSitesV188: [
    { id: 'pad', name: { fr: 'Aire principale', en: 'Main pad' }, note: { fr: 'près de la colonie', en: 'near the colony' } },
    { id: 'ridge', name: { fr: 'Crête nord', en: 'North ridge' } }, { id: 'BAD ID', name: { fr: 'x', en: 'x' } }, null] };
  assert.deepEqual(landingSitesV188(single), []); assert.equal(selectedLandingSiteV188(ready(), single), null);
  assert.deepEqual(landingSitesV188({ id: 'one', landingSitesV188: [several.landingSitesV188[0]] }), [], 'a single site is no choice');
  assert.deepEqual(landingSitesV188(several, 'en').map(site => [site.id, site.name, site.note]), [['pad', 'Main pad', 'near the colony'], ['ridge', 'North ridge', '']]);
  const save = ready();
  assert.equal(selectedLandingSiteV188(save, several), 'pad', 'the first site by default');
  assert.equal(chooseLandingSiteV188(save, several, 'nope'), false); assert.equal(chooseLandingSiteV188(save, several, 'ridge'), true);
  assert.equal(selectedLandingSiteV188(migrateSave(JSON.parse(JSON.stringify(save)), 1), several), 'ridge');
  // Owner decision V-7 (2026-11-28): the catalogue of landing-sites-v188.js offers the choice (scripts/verify-landing-sites-v188.mjs).
  assert.equal(CAMPAIGNS.some(entry => Array.isArray(entry.landingSitesV188)), false, 'no mission declares its own list: the sites come from the catalogue');
  const murs = CAMPAIGNS.find(entry => entry.id === 'colony-l-murs');
  assert.deepEqual(landingSitesV188(murs, 'en').map(site => [site.id, site.entry]), [['perimetre', 'ramp'], ['aire', 'ramp']]);
  assert.equal(selectedLandingSiteV188(save, murs), 'perimetre'); assert.equal(chooseLandingSiteV188(save, murs, 'aire'), true);
  assert.equal(selectedLandingSiteV188(migrateSave(JSON.parse(JSON.stringify(save)), 1), murs), 'aire');
});

// —— 15. Wiring: interface, title, dev tools, release ——
test('the interface is wired through the application’s transactions and keeps the pinned markup', () => {
  const app = read('src/app.js'), ui = read('src/voyage-ui-v188.js');
  assert.match(app, /const voyageUiV188 = createVoyageUiV188\(\{/);
  assert.match(app, /if \(voyageUiV188\.handleClick\(target\)\) return;/); assert.doesNotMatch(app, /prepareJumpV116\(saveSystem\.data, destination, WORLDS\)/, 'confirming no longer starts the countdown');
  assert.match(app, /voyageUiV188\.decorateMap\(map\);/); assert.match(app, /\$\{voyageUiV188\.detailHtml\(world\)\}/);
  assert.match(app, /const point = voyageUiV188\.nodePlacement\(world\);/); assert.match(app, /voyageUiV188\.chartPercent\(world\)/, 'the phone grid keeps the chart’s geography');
  assert.match(app, /voyageUiV188\.renderTitleOrbit\(\);/); assert.match(app, /voyageUiV188\.onCrisisEnded\(/);
  assert.match(app, /if \(voyageInTransitV188\(saveSystem\.data\)\) \{\n    toast\(/, 'no operation is launched between two stars');
  assert.match(app, /function settleJumpArrivalExtrasV188\(settlement\)/);
  assert.match(ui, /data-confirm-jump-v115="\$\{activeWorld\.id\}"/, 'the confirm control keeps its attribute');
  assert.match(ui, /data-jump-infestation-guidance-v188/); assert.match(ui, /deps\.runTimedMutation\(\(\) => \{/); assert.doesNotMatch(ui, /localStorage|saveSystem/);
  assert.match(ui, /const STORY_START_WORLD_ID = 'world-05-lethe';/, 'without a played save the title shows Cocyte');
  const html = read('index.html'), css = read('styles.css');
  assert.match(html, /<canvas id="title-orbit-v188" class="title-orbit-v188" data-art-slot-v188="voyage-title-orbit" aria-hidden="true"><\/canvas>/);
  assert.match(html, /<p id="title-orbit-label-v188" class="title-orbit-label-v188"><\/p>/);
  // Owner decision 2026-11-28: the phone shows the same zoomable chart (scripts/verify-voyage-decisions-v188.mjs).
  assert.doesNotMatch(css, /\.star-chart-canvas-v188, \.chart-controls-v188, \.chart-help-v188, \.landmark-node-v188 \{ display: none; \}/, 'the phone keeps the chart');
});

test('the dev launcher lists the map, the system view, the sequences, each wake event, the arrival and the orbit view; devtools keeps nine files', () => {
  assert.equal(readdirSync(new URL('../devtools/', import.meta.url)).length, 9);
  const catalog = buildDevCatalogV188(), ids = new Set(catalog.map(entry => entry.id));
  for (const id of ['voyage-map', 'voyage-system', 'voyage-landmark', 'voyage-table', 'voyage-pod', 'voyage-arrival', 'voyage-orbit', ...WAKE_EVENT_IDS_V188.map(id => `voyage-wake-${id}`),
    ...VOYAGE_CINEMATIC_IDS_V188.map(id => `cinematic-${id}`)]) assert.ok(ids.has(id), id);
  const session = id => buildDevSessionV188(catalog.find(entry => entry.id === id), { language: 'fr' });
  const saveOf = id => JSON.parse(session(id).storage[DEV_PROFILE_KEY_V188]);
  assert.ok(saveOf('voyage-pod').voyageV188.pending); assert.equal(saveOf('voyage-pod').hub.roomId, 'cryo-bay');
  for (const id of WAKE_EVENT_IDS_V188) {
    const built = session(`voyage-wake-${id}`), save = JSON.parse(built.storage[DEV_PROFILE_KEY_V188]);
    assert.equal(save.voyageV188.transit.wakeId, id); assert.ok(built.injections.includes('voyage-wake-forced'), 'the forced wake is declared');
    assert.equal(save.voyageV188.transit.phase, ['stowaway', 'intruder'].includes(id) ? 'aboard' : 'card');
  }
  assert.equal(saveOf('voyage-wake-intruder').hub.activeCrisis.resolved, false, 'the deck alert is the hub’s own crisis');
  assert.equal(saveOf('voyage-wake-stowaway').hub.roomId, 'vehicle-bay');
  const arrived = saveOf('voyage-orbit');
  assert.equal(arrived.voyageV188.jumps, 1); assert.equal(arrived.galaxy.shipWorldIdV116, arrived.voyageV188.lastArrival.destinationId);
  assert.ok(session('voyage-arrival').injections.includes('voyage-world-simulation-skipped'));
});

test('new modules are in the service worker shell and the source-only files are admitted by exact path', () => {
  const sw = read('sw.js'), verifier = read('scripts/verify-public-release-v86.mjs'), pkg = JSON.parse(read('package.json'));
  for (const file of ['star-chart-v188.js', 'voyage-v188.js', 'voyage-cinematics-v188.js', 'star-map-view-v188.js', 'voyage-ui-v188.js', 'hub-voyage-v188.js']) assert.ok(sw.includes(`'/src/${file}'`), file);
  for (const file of ['scripts/verify-voyage-v188.mjs', 'scripts/qa-voyage-v188.mjs', 'specs/015-voyage-interstellaire/spec.md', 'specs/015-voyage-interstellaire/plan.md', 'specs/015-voyage-interstellaire/tasks.md'])
    assert.ok(verifier.includes(`'${file}'`), file);
  assert.ok(Object.values(pkg.scripts).some(command => command.startsWith('node --test ') && command.includes('scripts/verify-voyage-v188.mjs')), 'the suite runs with test:all');
});
