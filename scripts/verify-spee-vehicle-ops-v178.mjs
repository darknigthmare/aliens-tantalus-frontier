import test from 'node:test';
import assert from 'node:assert/strict';
import {VEHICLE_STAGES,createVehicleOpsSession} from '../src/spee/core/vehicle-ops.mjs';

test('UD-4L Cheyenne powered descent touches down cleanly and opens ramp for M577 APC',()=>{
 assert.deepEqual(VEHICLE_STAGES,['ud4l_drop','m577_drive','p5000_load','complete']);
 const s=createVehicleOpsSession();
 assert.equal(s.state.stage,'ud4l_drop');
 assert.equal(s.state.rampOpen,false);
 let landed=false;
 for(let i=0;i<700&&!landed;i++){
  const r=s.stepDrop(0.1,{burnThrust:0.85});
  landed=r.landed;
 }
 assert.equal(landed,true);
 assert.equal(s.state.stage,'m577_drive');
 assert.equal(s.state.rampOpen,true);
 assert.equal(s.state.altitudeM,0);
 assert.equal(s.state.dropship.mode,'docked');
 assert.ok(s.state.dropship.fuel<1200);
});

test('M577 APC shields occupants under acid rain while P-5000 Power Loader handles cargo and exposes EVA suit',()=>{
 const s=createVehicleOpsSession();
 assert.equal(s.completeDropNow(),true);
 assert.equal(s.completeDropNow(),false);
 assert.equal(s.setAcidRain(true),true);
 for(let i=0;i<60;i++)s.stepApc(0.1,{throttle:1,steer:0.2});
 assert.ok(Math.hypot(s.state.apc.position[0],s.state.apc.position[1])>5);
 // Armored M577 hull prevents acid-rain EVA damage
 assert.equal(s.state.marineSuitIntegrity,100);

 // Cannot deliver before deploying loader and picking up crate
 assert.equal(s.deliverCargoCrate().ok,false);
 assert.equal(s.pickupCargoCrate().ok,false);

 const dep=s.deployPowerLoader();
 assert.equal(dep.ok,true);
 assert.equal(dep.stage,'p5000_load');
 assert.ok(s.state.loader.occupants.includes('marine-lead'));

 const pick=s.pickupCargoCrate('uscm-reactor-cell',40);
 assert.equal(pick.ok,true);
 assert.equal(pick.cargo[0].id,'uscm-reactor-cell');
 assert.equal(s.pickupCargoCrate().ok,false);

 // Driving open-cage P-5000 under acid rain erodes EVA suit integrity
 for(let i=0;i<20;i++)s.stepLoader(0.1,{throttle:1,steer:0});
 assert.ok(s.state.loader.position[0]>0);
 assert.ok(s.state.marineSuitIntegrity<100);

 const delivered=s.deliverCargoCrate();
 assert.equal(delivered.ok,true);
 assert.equal(s.state.stage,'complete');
 assert.equal(s.state.crateDelivered,true);
});

test('vehicle-ops checkpoint v1 roundtrip preserves exact state and rejects corrupted snapshots',()=>{
 const s=createVehicleOpsSession();
 s.completeDropNow();
 s.setAcidRain(true);
 s.deployPowerLoader();
 s.pickupCargoCrate('uscm-ammo-pallet',30);
 const snap=JSON.parse(JSON.stringify(s.checkpoint()));
 const restored=createVehicleOpsSession(snap);
 assert.deepEqual(restored.state,s.state);
 assert.throws(()=>createVehicleOpsSession({...snap,version:2}));
 assert.throws(()=>createVehicleOpsSession({...snap,stage:'invalid_stage'}));
 assert.throws(()=>createVehicleOpsSession().stepDrop(0.5));
});
