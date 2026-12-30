import test from 'node:test';
import assert from 'node:assert/strict';
import {createTacticalEcologySession} from '../src/spee/core/tactical-ecology.mjs';

test('3D Adaptive Stalker reacts to spatial M314 ping noise, climbs into ceiling vents around turrets/welds, recoils from M240 fire, and persists learning',()=>{
 const eco=createTacticalEcologySession();
 assert.equal(eco.state.stalkerSurface,'floor');
 assert.equal(eco.state.arsenal.m41aLed,'95');

 // M314 ping attracts Stalker and drains M314 battery slightly
 const pingRes=eco.emitPlayerNoise('m314_ping',[0,0,-5]);
 assert.equal(pingRes.ok,true);
 assert.equal(pingRes.heard,true);
 assert.ok(eco.state.arsenal.m314BatteryPct<100);

 // Deploying UA 571-C sentry forces Stalker into ceiling vent network (y=3.2m)
 const tur=eco.deploySentryTurret();
 assert.equal(tur.ok,true);
 assert.equal(tur.ventRerouted,true);
 assert.equal(tur.stalkerSurface,'vent');
 assert.equal(eco.state.stalkerPos[1],3.2);
 assert.equal(eco.state.sectorLearning.main_hall.turretSightings,1);

 // Welding door records weld block learning
 const w=eco.weldMainDoor();
 assert.equal(w.ok,true);
 assert.equal(eco.state.sectorLearning.main_hall.weldBlocks,1);

 // M240 flamethrower causes thermal recoil into vent shaft & increments fireExposure
 const fl=eco.fireFlamethrowerBurst();
 assert.equal(fl.ok,true);
 assert.equal(fl.stalkerSurface,'vent');
 assert.equal(fl.fireExposure,1);

 // M41A burst decrements 1:1 95-round LED counter cleanly
 const shot=eco.firePulseRifleAt('joe-unit-7',5);
 assert.equal(shot.ok,true);
 assert.equal(shot.m41aLed,'90');

 // Flare draws zero battery; resupply restores LED to 95
 const flare=eco.throwTacticalFlare();
 assert.equal(flare.ok,true);
 assert.equal(flare.batteryCost,0);
 const resup=eco.resupplyArsenal(200);
 assert.equal(resup.ok,true);
 assert.equal(resup.m41aLed,'95');

 // Checkpoint v1 preserves 3D Stalker position, vent surface, learning, and arsenal
 const snap=JSON.parse(JSON.stringify(eco.checkpoint()));
 const restored=createTacticalEcologySession(snap);
 assert.equal(restored.state.stalkerSurface,'vent');
 assert.deepEqual(restored.state.stalkerPos,eco.state.stalkerPos);
 assert.equal(restored.state.sectorLearning.main_hall.fireExposure,1);
 assert.equal(restored.state.arsenal.m41aLed,'95');
});
