import test from 'node:test';
import assert from 'node:assert/strict';
import {HADLEY_ZONES,SEVASTOPOL_REWIRABLE,createHadleysHopeHomageSession,createSevastopolMedHomageSession} from '../src/spee/core/homage-sites.mjs';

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
