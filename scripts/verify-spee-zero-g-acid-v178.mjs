import test from 'node:test';
import assert from 'node:assert/strict';
import {createZeroGCompartment} from '../src/spee/core/zero-g-acid.mjs';

test('0-G compartment supports 6DOF inertia, automatic gravity cycle, and floating acid EVA hazards',()=>{
 const zg=createZeroGCompartment();
 assert.equal(zg.state.gravityActive,false);
 assert.equal(zg.state.droplets.length,3);

 // 6DOF vertical and forward thrust works in 0-G
 for(let i=0;i<10;i++)zg.step(0.1,{thrust:[0,1,1],autoCycle:false});
 assert.ok(zg.state.marinePos[1]>1.2);
 assert.ok(zg.state.marinePos[2]>-7);
 assert.equal(zg.state.hullIntegrity,100);

 // Spawning acid cloud right at marine position damages EVA suit in 0-G
 const prevSuit=zg.state.suitIntegrity;
 const count=zg.spawnAcidCloud([zg.state.marinePos[0],zg.state.marinePos[1]+0.7,zg.state.marinePos[2]],2);
 assert.equal(count,5);
 const hitStep=zg.step(0.2,{thrust:[0,0,0],autoCycle:false});
 assert.equal(hitStep.acidHit,true);
 assert.ok(hitStep.suitIntegrity<prevSuit);

 // Periodic gravity cycle flips to 1-G after 12s
 for(let i=0;i<24;i++)zg.step(0.5,{thrust:[0,0,0],autoCycle:true});
 assert.equal(zg.state.gravityActive,true);
});

test('1-G mode drops molecular acid onto corridor deck and corrodes hull integrity',()=>{
 const zg=createZeroGCompartment();
 assert.equal(zg.toggleGravity(true),true);
 // Step forward toward airlock while acid droplets fall onto deck and corrode hull
 for(let i=0;i<30;i++)zg.step(0.2,{thrust:[0,0,1],autoCycle:false});
 assert.equal(zg.state.marinePos[1],0);
 assert.equal(zg.state.reachedAirlock,true);
 assert.ok(zg.state.hullIntegrity<100);
 assert.ok(zg.state.droplets.every(d=>d.pos[1]<=0.1));

 // Checkpoint v1 roundtrip & validation
 const snap=JSON.parse(JSON.stringify(zg.checkpoint()));
 const restored=createZeroGCompartment(snap);
 assert.deepEqual(restored.state,zg.state);
 assert.throws(()=>createZeroGCompartment({...snap,version:2}));
 assert.throws(()=>zg.spawnAcidCloud([0,1],2));
 assert.throws(()=>zg.step(1.0));
});
