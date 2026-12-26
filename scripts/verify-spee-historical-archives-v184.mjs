import test from 'node:test';
import assert from 'node:assert/strict';
import {
 HISTORICAL_ARCHIVES_META,assertArchiveCanonLoadout,
 createNostromoArchiveSession,createSulacoArchiveSession,createOtagoArchiveSession
} from '../src/spee/core/historical-archives.mjs';
import {parseTantalus2dSaveReadOnly,createDualGameBridge} from '../src/spee/core/bridge-2d-3d.mjs';

test('Historical Archives (Nostromo 2122, Sulaco 2179, Otago 2198) enforce CanonLockRule isolation and roundtrip checkpoints',()=>{
 assert.equal(Object.keys(HISTORICAL_ARCHIVES_META).length,3);
 for(const m of Object.values(HISTORICAL_ARCHIVES_META)){
  assert.equal(m.archiveIsolated,true);
  assert.equal(m.mainCampaignAllowed,false);
  assert.equal(m.avpAllowed,false);
 }

 // Nostromo 2122 strictly forbids USCM pulse rifles & Yautja tech
 assert.equal(assertArchiveCanonLoadout('archive-nostromo','m41a_pulse_rifle').allowed,false);
 assert.equal(assertArchiveCanonLoadout('archive-nostromo','incinerator_improvised').allowed,true);
 const nos=createNostromoArchiveSession();
 assert.equal(nos.armSelfDestruct().reason,'read_muthur_first');
 assert.equal(nos.queryMuthur937().ok,true);
 assert.equal(nos.armSelfDestruct().ok,true);
 assert.equal(nos.launchNarcissus().ok,true);
 assert.equal(nos.state.completed,true);
 assert.deepEqual(createNostromoArchiveSession(JSON.parse(JSON.stringify(nos.checkpoint()))).state,nos.state);

 // Sulaco 2179: Power Loader -> Queen -> Airlock flush
 const sul=createSulacoArchiveSession();
 assert.equal(sul.equipItem('yautja_tech').allowed,false);
 assert.equal(sul.grappleQueen().reason,'power_loader_required');
 assert.equal(sul.boardPowerLoader().ok,true);
 assert.equal(sul.grappleQueen().ok,true);
 assert.equal(sul.flushMainAirlock().ok,true);
 assert.equal(sul.state.completed,true);
 assert.deepEqual(createSulacoArchiveSession(JSON.parse(JSON.stringify(sul.checkpoint()))).state,sul.state);

 // Otago 2198: Weld shelter -> Dead Hills evac -> Cerberus override
 const ota=createOtagoArchiveSession();
 assert.equal(ota.equipItem('auton_2381').allowed,false);
 assert.equal(ota.overrideCerberusSatellite().reason,'evacuate_dead_hills_first');
 assert.equal(ota.weldShelterRest().ok,true);
 assert.equal(ota.evacuateDeadHills().ok,true);
 assert.equal(ota.overrideCerberusSatellite().ok,true);
 assert.equal(ota.state.completed,true);
 assert.deepEqual(createOtagoArchiveSession(JSON.parse(JSON.stringify(ota.checkpoint()))).state,ota.state);
});

test('Read-only schema-52 2D Tantalus Frontier save import unlocks SPEE codex without ever mutating 2D storage',()=>{
 const store=new Map([['atf_sentinel_v1','untouched']]);
 const storage={
  getItem:k=>store.has(k)?store.get(k):null,
  setItem:(k,v)=>store.set(k,String(v)),
  removeItem:k=>store.delete(k)
 };
 const sample2d=JSON.stringify({
  schemaVersion:52,
  sector:'Tantalus Reach',
  completedMissions:['TR-01','TR-07'],
  medals:['ACID_SURVIVOR']
 });
 const parsed=parseTantalus2dSaveReadOnly(sample2d);
 assert.equal(parsed.readOnly,true);
 assert.equal(parsed.mutated2dSource,false);
 assert.equal(parsed.schemaVersion,52);
 assert.ok(parsed.codexUnlocks.includes('atf2d-tr-07'));

 const bridge=createDualGameBridge(storage);
 const res=bridge.importTantalus2dProfileToCodex(sample2d);
 assert.equal(res.committed,true);
 assert.ok(bridge.state.unlockedCodexIds.includes('tantalus-2d-schema52'));
 assert.ok(bridge.state.campaignBadges.includes('medal-acid_survivor'));
 // 2D sentinel must remain untouched
 assert.equal(store.get('atf_sentinel_v1'),'untouched');
 // Non-schema-52 payload rejected
 assert.throws(()=>parseTantalus2dSaveReadOnly(JSON.stringify({schemaVersion:99})));
});
