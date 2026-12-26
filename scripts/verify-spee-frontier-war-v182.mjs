import test from 'node:test';
import assert from 'node:assert/strict';
import {FRONTIER_THEATER_WORLDS,CRISIS_TYPES,createFrontierWarSession} from '../src/spee/core/frontier-war.mjs';

test('Multi-colony frontier war simulator manages 5 Ophir colonies, crises, O2 convoys, fleet dispatch, and checkpoints',()=>{
 assert.equal(FRONTIER_THEATER_WORLDS.length,5);
 assert.equal(CRISIS_TYPES.length,4);

 const war=createFrontierWarSession();
 assert.equal(war.state.colonies.length,5);
 assert.equal(war.state.activeCrisisCount,0);

 // Trigger hive incursion on OR-17 and advance 1 tick -> security/morale drop
 war.triggerCrisis('OR-17','hive_incursion',3);
 assert.equal(war.state.activeCrisisCount,1);
 war.stepTheater(1);
 const or17AfterCrisis=war.state.colonies.find(c=>c.worldId==='OR-17');
 assert.ok(or17AfterCrisis.security<75);

 // Launch supply convoy OR-11 -> OR-17 and dispatch USS VESTA-6 to resolve crisis
 const cv=war.launchSupplyConvoy('OR-11','OR-17',{oxygenUnits:40});
 assert.equal(cv.ok,true);
 const disp=war.dispatchFleet('uss-vesta-6','OR-17');
 assert.equal(disp.ok,true);
 assert.equal(disp.crisisCleared,true);
 assert.equal(war.state.activeCrisisCount,0);
 assert.equal(war.state.resolvedCrises,1);

 // Advance 2 theater ticks -> convoy arrives
 war.stepTheater(2);
 assert.equal(war.state.convoys[0].delivered,true);

 // Checkpoint v1 roundtrip & validation
 const snap=JSON.parse(JSON.stringify(war.checkpoint()));
 const restored=createFrontierWarSession(snap);
 assert.deepEqual(restored.state,war.state);
 assert.throws(()=>createFrontierWarSession({...snap,version:9}));
 assert.throws(()=>war.triggerCrisis('LV-426','hive_incursion',2));
 assert.throws(()=>war.stepTheater(50));
});
