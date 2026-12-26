import test from 'node:test';
import assert from 'node:assert/strict';
import {DISTRESS_LOOP_PHASES,createContinuousDistressLoop} from '../src/spee/core/distress-loop.mjs';

test('Seamless 4-phase dynamic distress mission loop carries over M41A LED, V122 wounds, Stalker state, and checkpoint v1',()=>{
 assert.deepEqual(DISTRESS_LOOP_PHASES,['signal_received','orbital_drop','complex_exploration','pressure_extraction','debrief_complete']);
 const loop=createContinuousDistressLoop(2179);
 assert.equal(loop.state.phase,'signal_received');
 assert.equal(loop.completeOrbitalTouchdown().ok,false);

 const p2=loop.acceptDistressAndLaunchDrop();
 assert.equal(p2.ok,true);
 assert.equal(p2.phase,'orbital_drop');
 assert.equal(p2.m41aLed,'95');

 const p3=loop.completeOrbitalTouchdown();
 assert.equal(p3.ok,true);
 assert.equal(p3.phase,'complex_exploration');
 assert.equal(p3.altitudeM,0);
 assert.equal(loop.triggerExtractionUnderPressure(2).ok,false);

 const exp=loop.exploreSector('S4-vents',{engageFirefight:true,acidSplash:true});
 assert.equal(exp.ok,true);
 assert.equal(exp.m41aLed,'83');
 assert.equal(exp.stalkerSurface,'vent');
 assert.deepEqual(exp.sectorsCleared,['S4-vents']);

 const p4=loop.triggerExtractionUnderPressure(2);
 assert.equal(p4.ok,true);
 assert.equal(p4.phase,'pressure_extraction');
 assert.equal(p4.extractedSurvivors,2);

 const cp=loop.checkpoint();
 assert.equal(cp.version,1);
 const restored=createContinuousDistressLoop(2179,cp);
 assert.equal(restored.state.phase,'pressure_extraction');
 assert.equal(restored.state.arsenal.m41aLed,'83');
 assert.equal(restored.state.medical.zones.left_arm.integrity,72);

 const debrief=restored.completeExtractionToVesta6();
 assert.equal(debrief.ok,true);
 assert.equal(debrief.phase,'debrief_complete');
 assert.equal(debrief.carryOverM41aLed,'83');
 assert.equal(debrief.carryOverLeftArmHp,72);
 assert.equal(debrief.uscmRequisitionReward,270);
 assert.equal(restored.state.rewardsClaimed,true);
});
