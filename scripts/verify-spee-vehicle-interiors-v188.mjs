import test from 'node:test';
import assert from 'node:assert/strict';
import {VEHICLE_INTERIOR_ZONES,createVehicleOpsSession} from '../src/spee/core/vehicle-ops.mjs';

test('Multi-room vehicle & orbital bay interior chain enforces VESTA-6 Bay D airlock interlock, UD-4L hold, M577 compartment, surface ops, and clean redocking',()=>{
 assert.equal(VEHICLE_INTERIOR_ZONES.length,5);
 const v=createVehicleOpsSession();

 // Enter pressurized VESTA-6 Bay D (101 kPa)
 const bay=v.enterZone('vesta6_bay_d');
 assert.equal(bay.ok,true);
 assert.equal(v.state.dockedInVesta6Bay,true);
 assert.equal(v.state.bayPressureKpa,101);

 // Cannot undock while Bay D airlock is still pressurized
 const blockedUndock=v.undockFromVesta6Bay();
 assert.equal(blockedUndock.ok,false);
 assert.equal(blockedUndock.reason,'bay_airlock_pressurized');

 // Depressurize Bay D airlock (101 -> 0 kPa) then undock cleanly into orbital drop
 const airlock=v.cycleBayAirlock();
 assert.equal(airlock.bayPressureKpa,0);
 assert.equal(airlock.bayAirlockCycled,true);
 const undock=v.undockFromVesta6Bay();
 assert.equal(undock.ok,true);
 assert.equal(undock.interiorZone,'ud4l_hold');
 assert.equal(undock.dockedInVesta6Bay,false);

 // Cannot step onto planetary surface while UD-4L is still airborne
 assert.equal(v.enterZone('planetary_surface').ok,false);

 // Touchdown unclamps M577 and moves player to M577 tactical interior
 assert.equal(v.completeDropNow(),true);
 assert.equal(v.state.m577ClampedInHold,false);
 assert.equal(v.state.interiorZone,'m577_interior');

 // Deploy P-5000 -> surface -> cargo complete -> redock back into VESTA-6 Bay D
 assert.equal(v.deployPowerLoader().interiorZone,'planetary_surface');
 assert.equal(v.dockBackToVesta6Bay().ok,false);
 assert.equal(v.pickupCargoCrate().ok,true);
 assert.equal(v.deliverCargoCrate().ok,true);
 const redock=v.dockBackToVesta6Bay();
 assert.equal(redock.ok,true);
 assert.equal(redock.interiorZone,'vesta6_bay_d');
 assert.equal(redock.bayPressureKpa,101);

 // Checkpoint v1 roundtrip preserves multi-room bay state
 const restored=createVehicleOpsSession(JSON.parse(JSON.stringify(v.checkpoint())));
 assert.equal(restored.state.interiorZone,'vesta6_bay_d');
 assert.equal(restored.state.dockedInVesta6Bay,true);
 assert.equal(restored.state.bayPressureKpa,101);
});
