import test from 'node:test';
import assert from 'node:assert/strict';
import flight from './fixtures/xeno-reference-legacy-v251.json' with {type:'json'};
import grounded from './fixtures/xeno-reference-legacy-v252.json' with {type:'json'};
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsReplayRecorderV232, inspectXenoTrialsReplayV253 as inspect, createCheckedXenoTrialsReplayPlayerV253 as checked,
  appendXenoTrialsReplayV232, listXenoTrialsReplaysV232, getXenoTrialsReplayEngineV253 as engine,
  XENO_TRIALS_REPLAY_STORAGE_KEY_V232 as key } from '../src/xeno-trials-replay-v232.js';

function fresh(count=720) {
  const match=createXenoTrialsMatchV96({playerId:'runner',opponentId:'reference-v195-xeno-flying-azure',seed:25329});
  const recorder=createXenoTrialsReplayRecorderV232(match);
  for(let i=0;i<count;i++) {
    recorder.beforeStep(match,1/120,{},null);
    stepXenoTrialsMatchV96(match,1/120,{},null);
    recorder.afterStep(match);
  }
  return recorder.finish();
}
test('real V251 divergent flights are diagnosed before launch, without rewriting the legacy records',async()=>{
  for (const [i,{replay}] of flight.fixtures.entries()) {
    const bytes=JSON.stringify(replay);
    const report=await inspect(replay);
    assert.equal(report.valid,false); assert.equal(report.issue,'state-divergence');
    assert.equal(report.position,[480,240,240][i]); assert.equal(report.engine,'251–252');
    assert.equal(checked(replay),null); assert.equal(JSON.stringify(replay),bytes);
  }
});
test('a compatible recording from the V252 distribution starts at zero and verifies through the last input',async()=>{
  const { replay }=grounded;
  const before=JSON.stringify(replay);
  assert.equal((await inspect(replay)).valid,true);
  const player=checked(replay);
  assert.equal(player.getView().position,0); assert.equal(player.step(replay.operations),true);
  assert.equal(player.getView().verified,true);assert.equal(player.getDigest(),replay.finalHash);
  assert.equal(JSON.stringify(replay),before);
});
test('current checked replays remain read-only and a stale success cannot authorize edited timeline, verdict or input',async()=>{
  const replay=fresh();
  assert.equal(engine(replay),'253');assert.equal((await inspect(replay)).valid,true);
  assert.equal(checked(replay).getView().rewardEligible,false);
  for(const change of [r=>r.ticks++,r=>r.complete=!r.complete,r=>r.runs[0][2]=5,r=>r.sourceHash='0'.repeat(64)]) {
    const other=structuredClone(replay);change(other);
    assert.equal(checked(other),null);assert.equal((await inspect(other)).valid,false);
  }
});
test('leaving the panel cancels verification and a full legacy archive is retained until explicit deletion',async()=>{
  const newer=fresh(3200);let current=true;
  const cancelled=await inspect(newer,{current:()=>current,progress:()=>{current=false;},yieldFrame:async()=>{}});
  assert.equal(cancelled.issue,'cancelled');
  const bytes=JSON.stringify({version:232,replays:[...flight.fixtures.map(f=>f.replay),grounded.replay]});
  let writes=0;
  const storage={getItem:k=>k===key?bytes:null,setItem(){writes++;}};
  assert.equal(listXenoTrialsReplaysV232(storage).length,4);
  assert.equal(appendXenoTrialsReplayV232(storage,newer).issue,'legacy-full');
  assert.equal(writes,0);assert.equal(storage.getItem(key),bytes);
});
