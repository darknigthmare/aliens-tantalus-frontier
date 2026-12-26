import test from 'node:test';
import assert from 'node:assert/strict';
import {createExtendedFranchiseHomageAtlas} from '../src/spee/core/galaxy.mjs';
import {
 HADLEY_ZONES,SEVASTOPOL_REWIRABLE,
 createHadleysHopeHomageSession,createSevastopolMedHomageSession,
 createFiorina161HomageSession,createLv223HomageSession,createPlanet4HomageSession,createUsmAurigaHomageSession,
 createRenaissanceStationHomageSession,createLetheHomageSession
} from '../src/spee/core/homage-sites.mjs';

test('Hadley\'s Hope homage site preserves real Zeta² Reticuli location, mainCampaignAllowed=false, barricades and ceiling crawlway',()=>{
 assert.equal(HADLEY_ZONES.length,5);
 const h=createHadleysHopeHomageSession();
 assert.equal(h.meta.starSystem,'Zeta² Reticuli');
 assert.equal(h.meta.parentBody,'Calpamos / LV-426');
 assert.equal(h.meta.physicalLocation,true);
 assert.equal(h.meta.homageSite,true);
 assert.equal(h.meta.mainCampaignAllowed,false);
 assert.equal(h.meta.eraLock,'2179_ALIENS');

 // Welding Medlab barricade forces Stalker into vents and blocks direct Medlab entry
 const w=h.weldBarricade('medlabDoor');
 assert.equal(w.welded,true);
 assert.equal(w.overheadContactsActive,true);
 assert.equal(w.stalkerMode,'reroute_vent');

 const blocked=h.moveToZone('HH103-04');
 assert.equal(blocked.moved,false);
 assert.equal(blocked.reason,'barricaded_use_crawlway');

 // Bypassing via HH103-05 Ceiling Crawlway reaches Medlab cleanly
 assert.equal(h.moveToZone('HH103-05').moved,true);
 assert.equal(h.moveToZone('HH103-04').moved,true);
 assert.equal(h.scanProcessorUplink().processorAlert,true);

 // Checkpoint v1 roundtrip & validation
 const snap=JSON.parse(JSON.stringify(h.checkpoint()));
 const restored=createHadleysHopeHomageSession(snap);
 assert.deepEqual(restored.state,h.state);
 assert.throws(()=>createHadleysHopeHomageSession({...snap,siteId:'other'}));
 assert.throws(()=>h.moveToZone('HH103-99'));
 assert.throws(()=>h.weldBarricade('unknown'));
});

test('Sevastopol San Cristobal homage enforces KG-348 location, firearmsRestricted, Rewire 3-unit power budget and EMP stun',()=>{
 assert.deepEqual(SEVASTOPOL_REWIRABLE,['lights','air_purification','cameras','doors','speakers']);
 const s=createSevastopolMedHomageSession();
 assert.equal(s.meta.starSystem,'Zeta Reticuli (Secteur KG-348)');
 assert.equal(s.meta.physicalLocation,true);
 assert.equal(s.meta.homageSite,true);
 assert.equal(s.meta.mainCampaignAllowed,false);
 assert.equal(s.meta.firearmsRestricted,true);
 assert.equal(s.meta.eraLock,'2137_ISOLATION');

 // Initially 3/3 power units used (lights, air_purification, doors) -> activating speakers fails until freeing power
 assert.equal(s.state.usedPower,3);
 const full=s.toggleRewire('speakers');
 assert.equal(full.ok,false);
 assert.equal(full.reason,'power_budget_full');

 // Free doors -> blocks operating room access
 assert.equal(s.toggleRewire('doors').enabled,false);
 const noDoors=s.moveRoom('san-cristobal-operating');
 assert.equal(noDoors.moved,false);
 assert.equal(noDoors.reason,'doors_unpowered');

 // Activate speakers to distract Stalker, then restore doors by cutting lights
 const spk=s.toggleRewire('speakers');
 assert.equal(spk.ok,true);
 assert.equal(spk.enabled,true);
 assert.equal(s.state.stalker.mode,'ambush');
 assert.equal(s.toggleRewire('lights').enabled,false);
 assert.equal(s.toggleRewire('doors').enabled,true);

 // Operating room recovers medical log
 const op=s.moveRoom('san-cristobal-operating');
 assert.equal(op.moved,true);
 assert.equal(op.logRecovered,true);

 // EMP mine stuns Working Joe
 const emp=s.triggerEmpMine();
 assert.equal(emp.ok,true);
 assert.equal(emp.workingJoeMode,'emp_stunned');
 assert.ok(emp.empStunSec>=5);

 // Checkpoint v1 roundtrip & validation
 const snap=JSON.parse(JSON.stringify(s.checkpoint()));
 const restored=createSevastopolMedHomageSession(snap);
 assert.deepEqual(restored.state,s.state);
 assert.throws(()=>createSevastopolMedHomageSession({...snap,version:9}));
 assert.throws(()=>s.toggleRewire('weapons'));
 assert.throws(()=>s.moveRoom('unknown-room'));
});

test('Fiorina 161, LV-223, Planet 4, and USM Auriga enforce physical galactic locations, era locks, mainCampaignAllowed=false and site mechanics',()=>{
 // Fiorina 161 (Alien³): zero firearms, molten lead + thermal shock trap
 const f=createFiorina161HomageSession();
 assert.equal(f.meta.physicalLocation,true);
 assert.equal(f.meta.homageSite,true);
 assert.equal(f.meta.mainCampaignAllowed,false);
 assert.equal(f.meta.firearmsRestricted,true);
 assert.deepEqual(f.meta.galaxyCell,[52,-4,8]);
 assert.equal(f.pourMoltenLead().ok,false);
 assert.equal(f.baitRunnerToMold().ok,true);
 assert.equal(f.sealLeadBulkhead().ok,true);
 assert.equal(f.pourMoltenLead().ok,true);
 assert.equal(f.triggerThermalSprinklers().runnerNeutralized,true);
 assert.deepEqual(createFiorina161HomageSession(JSON.parse(JSON.stringify(f.checkpoint()))).state,f.state);

 // LV-223 (Prometheus): Zeta² Reticuli, silica storm blackout, A0-3959X.91-15 distinct from XX121
 const lv=createLv223HomageSession();
 assert.equal(lv.meta.physicalLocation,true);
 assert.equal(lv.meta.mainCampaignAllowed,false);
 assert.equal(lv.meta.pathogenLineage,'A0-3959X.91-15');
 assert.equal(lv.state.radioBlackout,true);
 assert.equal(lv.toggleSilicaStorm(false).radioBlackout,false);
 assert.equal(lv.enterAmpouleChamber().pathogenContainmentAlert,true);
 assert.equal(lv.scanStarMapOrrery().chamber,'engineer-orrery');
 assert.deepEqual(createLv223HomageSession(JSON.parse(JSON.stringify(lv.checkpoint()))).state,lv.state);

 // Planet 4 (Covenant): helmet seal protects against Neomorph spores, ionic relay unlocks lander
 const p4=createPlanet4HomageSession();
 assert.equal(p4.meta.physicalLocation,true);
 assert.equal(p4.meta.mainCampaignAllowed,false);
 assert.equal(p4.meta.pathogenLineage,'A0-3959X.91-15');
 assert.equal(p4.state.landerLockAvailable,false);
 assert.equal(p4.enterSporeField().sporeExposure,0);
 assert.equal(p4.toggleHelmetSeal(false),false);
 assert.equal(p4.enterSporeField().sporeExposure,45);
 assert.equal(p4.patchIonicRelay().landerLockAvailable,true);
 assert.deepEqual(createPlanet4HomageSession(JSON.parse(JSON.stringify(p4.checkpoint()))).state,p4.state);

 // USM Auriga (Resurrection 2381): archive-locked outside 2381, flooded kitchen oxygen & Betty dock
 const au=createUsmAurigaHomageSession();
 assert.equal(au.meta.physicalLocation,true);
 assert.equal(au.meta.mainCampaignAllowed,false);
 assert.equal(au.meta.archiveOnlyOutsideEra,true);
 assert.equal(au.meta.eraLock,'2381_RESURRECTION');
 assert.equal(au.reachBettyDock().ok,false);
 assert.equal(au.inspectCloningBreach().cellsBreached,true);
 assert.equal(au.swimFloodedKitchen(8).floodedCorridorCleared,true);
 assert.equal(au.reachBettyDock().bettyDocked,true);
 assert.deepEqual(createUsmAurigaHomageSession(JSON.parse(JSON.stringify(au.checkpoint()))).state,au.state);
});

test('Renaissance Station (LV-410) and Lethe (LV-895) complete all 8 physical homage sites and 7-system extended atlas',()=>{
 const extAtlas=createExtendedFranchiseHomageAtlas(2179);
 assert.equal(extAtlas.size,7);
 assert.ok([...extAtlas.values()].every(s=>s.physicalLocation===true&&s.homageSite===true&&s.mainCampaignAllowed===false));

 const ren=createRenaissanceStationHomageSession();
 assert.equal(ren.meta.physicalLocation,true);
 assert.equal(ren.meta.mainCampaignAllowed,false);
 assert.equal(ren.meta.eraLock,'2142_ROMULUS');
 assert.equal(ren.launchCorbelanEscape().reason,'cryo_fuel_required');
 assert.equal(ren.siphonCryoFuel().cryoFuelRecovered,true);
 assert.equal(ren.toggleRomulusZeroG(true).zeroGActive,true);
 assert.equal(ren.launchCorbelanEscape().corbelanUndocked,true);
 assert.deepEqual(createRenaissanceStationHomageSession(JSON.parse(JSON.stringify(ren.checkpoint()))).state,ren.state);

 const lethe=createLetheHomageSession();
 assert.equal(lethe.meta.physicalLocation,true);
 assert.equal(lethe.meta.mainCampaignAllowed,false);
 assert.equal(lethe.meta.eraLock,'2198_DARK_DESCENT');
 assert.equal(lethe.clearDropshipExit().reason,'cerberus_orbital_lock');
 assert.equal(lethe.scanHiveInfestation().hiveTelemetryScanned,true);
 assert.equal(lethe.disableCerberusProtocol().cerberusActive,false);
 assert.equal(lethe.clearDropshipExit().dropshipCleared,true);
 assert.deepEqual(createLetheHomageSession(JSON.parse(JSON.stringify(lethe.checkpoint()))).state,lethe.state);
});


