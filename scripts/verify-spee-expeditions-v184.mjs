import test from 'node:test';
import assert from 'node:assert/strict';
import {USCM_EXPEDITIONS_21,validateExpeditionsCatalog,createExpeditionBoardSession} from '../src/spee/core/expeditions.mjs';

test('All 21 USCM expeditions cover 4 narrative roles x 6 mechanics on original OR-* worlds with replayable zero-FOMO archiving',()=>{
 const meta=validateExpeditionsCatalog();
 assert.equal(meta.ok,true);
 assert.equal(meta.count,21);
 assert.equal(meta.rolesCovered.length,4);
 assert.equal(meta.mechanicsCovered.length,6);
 assert.ok(USCM_EXPEDITIONS_21.every(e=>e.homageSite===false&&e.worldId.startsWith('OR-')));

 const board=createExpeditionBoardSession();
 assert.equal(board.state.totalCatalog,21);
 assert.equal(board.state.completedCount,0);

 // First completion grants unique reward and currency
 const r1=board.completeExpeditionNow('E01',2179);
 assert.equal(r1.settled,true);
 assert.equal(r1.firstCompletion,true);
 assert.equal(board.state.completedCount,1);
 assert.equal(board.state.uscmRequisitions,120);
 assert.ok(board.state.unlockedRewards.includes('badge_squad_m3'));

 // Replaying E01 archives a second run without duplicating unique reward or currency
 const r1Replay=board.completeExpeditionNow('E01',2180);
 assert.equal(r1Replay.settled,true);
 assert.equal(r1Replay.firstCompletion,false);
 assert.equal(board.state.completedCount,1);
 assert.equal(board.state.archivedRunCount,2);
 assert.equal(board.state.uscmRequisitions,120);

 // Complete remaining 20 expeditions -> 21/21 complete
 for(const exp of USCM_EXPEDITIONS_21.slice(1)){
  const res=board.completeExpeditionNow(exp.id,2179);
  assert.equal(res.settled,true);
 }
 assert.equal(board.state.completedCount,21);
 assert.equal(board.state.unlockedRewards.length,21);

 const snap=JSON.parse(JSON.stringify(board.checkpoint()));
 assert.deepEqual(createExpeditionBoardSession(snap).state,board.state);
 assert.throws(()=>createExpeditionBoardSession({...snap,version:2}));
});
