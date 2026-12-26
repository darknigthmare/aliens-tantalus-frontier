import test from 'node:test';
import assert from 'node:assert/strict';
import {ANATOMICAL_ZONES_6,TRAUMA_KINDS,QUARANTINE_STATES,createMedicalSurvivalSession} from '../src/spee/core/medical-survival.mjs';

test('V122 Medical Survival handles 6 anatomical zones, cryosleep sickness, MedPod 720i triage, bio-quarantine interlock, and EVA vitals',()=>{
 assert.equal(ANATOMICAL_ZONES_6.length,6);
 assert.equal(TRAUMA_KINDS.length,4);
 assert.equal(QUARANTINE_STATES.length,4);

 const med=createMedicalSurvivalSession();
 assert.equal(med.state.cleanDeckAccessAllowed,true);

 // Cryosleep wake imposes temporary hypersleep sickness & movement penalty
 const wake=med.triggerCryoWake({durationYears:1.5});
 assert.equal(wake.ok,true);
 assert.ok(med.state.hypersleepSicknessSec>=50);
 assert.ok(med.state.penalties.moveFactor<1);

 // Acid burn on left_leg sets quarantine exposed and blocks clean deck access
 const burn=med.applyZoneTrauma('left_leg','acid_burn',40);
 assert.equal(burn.ok,true);
 assert.equal(med.state.quarantineStatus,'exposed');
 assert.equal(med.state.cleanDeckAccessAllowed,false);

 // Mandatory two-step quarantine airlock cycle clears access
 const q1=med.runQuarantineAirlockDecontamination();
 assert.equal(q1.quarantineStatus,'quarantined');
 assert.equal(q1.cleanDeckAccessAllowed,false);
 const q2=med.runQuarantineAirlockDecontamination();
 assert.equal(q2.quarantineStatus,'cleared');
 assert.equal(q2.cleanDeckAccessAllowed,true);

 // Vacuum EVA drains O2/CO2 and elevates heart rate; MedPod 720i restores zones and clears sickness
 med.stepVitals(5,{inVacuum:true,threatStress:0.9});
 assert.ok(med.state.evaOxygenPct<100);
 assert.ok(med.state.heartRateBpm>100);

 const pod=med.runMedPodTriage();
 assert.equal(pod.ok,true);
 assert.equal(med.state.hypersleepSicknessSec,0);
 assert.equal(med.state.zones.left_leg.bleeding,false);
 assert.ok(med.state.zones.left_leg.integrity>=95);

 const snap=JSON.parse(JSON.stringify(med.checkpoint()));
 assert.deepEqual(createMedicalSurvivalSession(snap).state,med.state);
 assert.throws(()=>createMedicalSurvivalSession({...snap,version:2}));
});
