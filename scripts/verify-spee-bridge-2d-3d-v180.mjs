import test from 'node:test';
import assert from 'node:assert/strict';
import {
 SPEE_KEY_PREFIX,BRIDGE_CODEX_KEY,DUAL_GAME_ENTRIES,
 assertSpeeKeyNamespace,inspectTantalus2dSnapshotReadOnly,createDualGameBridge
} from '../src/spee/core/bridge-2d-3d.mjs';

function createMemoryStorage(initial={},failWrites=false){
 const map=new Map(Object.entries(initial));
 const writes=[];
 return {
  writes,
  getItem(k){return map.has(k)?map.get(k):null;},
  setItem(k,v){writes.push(k);if(failWrites)throw Error('QuotaExceededError');map.set(k,String(v));},
  removeItem(k){writes.push('del:'+k);map.delete(k);}
 };
}

test('Dual-game launcher separates tantalus-2d (schema 52, default) and uscm-3d (uscm.spee.*) and blocks cross-game writes',()=>{
 assert.equal(DUAL_GAME_ENTRIES.length,2);
 assert.equal(DUAL_GAME_ENTRIES[0].gameId,'tantalus-2d');
 assert.equal(DUAL_GAME_ENTRIES[0].defaultEntry,true);
 assert.equal(DUAL_GAME_ENTRIES[0].storageWriteAllowedBySpee,false);
 assert.equal(DUAL_GAME_ENTRIES[1].saveNamespace,SPEE_KEY_PREFIX);

 assert.equal(assertSpeeKeyNamespace('uscm.spee.hub.v1'),true);
 for(const forbidden of ['atf_sentinel_v1','atf_save_slot_1','tantalus_frontier_save','save_slot_1','']){
  assert.throws(()=>assertSpeeKeyNamespace(forbidden));
 }
});

test('Dual-game bridge inspects 2D saves read-only, commits codex under uscm.spee.*, and rolls back on quota error',()=>{
 const raw2d=JSON.stringify({schemaVersion:52,campaign:'tantalus',chapter:4});
 const storage=createMemoryStorage({atf_sentinel_v1:'untouched',atf_save_slot_1:raw2d});
 const bridge=createDualGameBridge(storage);

 const ro=inspectTantalus2dSnapshotReadOnly(storage);
 assert.equal(ro.readOnly,true);
 assert.equal(ro.detectedCount,2);
 assert.equal(ro.entries.find(e=>e.key==='atf_save_slot_1').schemaHint,52);
 assert.equal(storage.writes.length,0);

 const tx=bridge.commitCodexExchange({codexIds:['vesta6-hub','ophir-or11'],badges:['v180-alpha']});
 assert.equal(tx.committed,true);
 assert.equal(tx.rolledBack,false);
 assert.deepEqual(tx.state.unlockedCodexIds,['ophir-or11','vesta6-hub']);
 assert.deepEqual(storage.writes,[BRIDGE_CODEX_KEY]);
 // 2D sentinel & schema-52 slot are completely untouched
 assert.equal(storage.getItem('atf_sentinel_v1'),'untouched');
 assert.equal(storage.getItem('atf_save_slot_1'),raw2d);

 // Forbidden direct write to 2D key throws immediately
 assert.throws(()=>bridge.writeSpeeKey('atf_save_slot_1','corrupt'));

 // Quota failure triggers clean transactional rollback
 const failing=createMemoryStorage({atf_sentinel_v1:'untouched'},true);
 const failBridge=createDualGameBridge(failing);
 const failedTx=failBridge.commitCodexExchange({codexIds:['test']});
 assert.equal(failedTx.committed,false);
 assert.equal(failedTx.rolledBack,true);
 assert.equal(failing.getItem('atf_sentinel_v1'),'untouched');
});
