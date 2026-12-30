import test from 'node:test';
import assert from 'node:assert/strict';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {approachLandingPoint} from '../src/spee/game/approach.mjs';
import {SURFACE_LANDING} from '../src/spee/game/site.mjs';
const mission=MISSIONS.find(m=>m.id==='ch09-solstice-outpost');

test('surface landing keeps its signed exterior pose without moving objectives or the player spawn',()=>{
 const baseline=createFieldOperation({mission,seed:2179});
 for(const x of [-10,10]){
  const pose={x,y:0,z:SURFACE_LANDING.z},op=createFieldOperation({mission,seed:2179,landingPose:pose});
  assert.deepEqual(approachLandingPoint(op.site),pose);assert.deepEqual(op.site.spawn,baseline.site.spawn);assert.deepEqual(op.site.points,baseline.site.points);
  pose.x=900;assert.equal(op.site.landingPose.x,x,'caller cannot mutate the accepted pose');
 }
});
test('landing pose survives the real field checkpoint and reconstruction without aliasing its state',()=>{
 const pose={x:-10,y:0,z:SURFACE_LANDING.z},op=createFieldOperation({mission,landingPose:pose}),checkpoint=op.checkpoint(),resumed=createFieldOperation({mission,resume:structuredClone(checkpoint)});
 assert.deepEqual(approachLandingPoint(resumed.site),pose);checkpoint.landingPose.x=20;assert.deepEqual(op.site.landingPose,pose);assert.deepEqual(resumed.site.landingPose,pose);
});
test('older field checkpoints keep the nominal surface arrival',()=>{
 const op=createFieldOperation({mission}),checkpoint=op.checkpoint();assert.equal(Object.hasOwn(checkpoint,'landingPose'),false);
 const resumed=createFieldOperation({mission,resume:checkpoint});assert.deepEqual(approachLandingPoint(resumed.site),{...SURFACE_LANDING,y:0});
});
test('invalid saved landing coordinates and landing metadata on non-surface sites are refused',()=>{
 const checkpoint=createFieldOperation({mission}).checkpoint();
 for(const landingPose of [{x:NaN,y:0,z:-58},{x:0,y:Infinity,z:-58},{x:100000,y:0,z:-58},[0,0,-58],{}])assert.throws(()=>createFieldOperation({mission,resume:{...checkpoint,landingPose}}),/Invalid landing pose/);
 assert.throws(()=>createFieldOperation({mission:MISSIONS.find(m=>m.env==='station'),landingPose:{x:0,y:0,z:0}}),/Invalid landing pose/);
});
