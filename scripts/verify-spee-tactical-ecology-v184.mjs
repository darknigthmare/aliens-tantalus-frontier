import test from 'node:test';
import assert from 'node:assert/strict';
import {createTacticalEcologySession} from '../src/spee/core/tactical-ecology.mjs';

test('Tactical ecology separates XX121 from Pathogen, guards Working Joe non-host/white fluid, adapts Stalker to turrets/fire/welds, and simulates acid/EMP',()=>{
 const eco=createTacticalEcologySession();
 assert.equal(eco.state.lineagesSeparated,true);

 // Working Joe synthetic is strictly non-host for Facehugger and bleeds white synthetic fluid
 const paraJoe=eco.attemptFacehuggerParasitism('joe-unit-7');
 assert.equal(paraJoe.ok,false);
 assert.equal(paraJoe.result,'rejected_synthetic_non_host');
 const paraMerc=eco.attemptFacehuggerParasitism('wy-merc-1');
 assert.equal(paraMerc.ok,true);

 const shotJoe=eco.firePulseRifleAt('joe-unit-7',4);
 assert.equal(shotJoe.ok,true);
 assert.equal(shotJoe.fluidColor,'white_synthetic');
 assert.ok(shotJoe.hp<160);

 // Turret + door weld force Adaptive Stalker into vent rerouting
 const tur=eco.deploySentryTurret();
 assert.equal(tur.ok,true);
 assert.equal(tur.ventRerouted,true);
 const weld=eco.weldMainDoor();
 assert.equal(weld.ok,true);
 assert.equal(weld.ventRerouted,true);

 // Flamethrower burns XX121 eggs and forces Stalker flee/caution
 const flame=eco.fireFlamethrowerBurst();
 assert.equal(flame.ok,true);
 assert.ok(flame.burnedEggs>=1);
 assert.ok(flame.stalkerMode.includes('flee')||flame.stalkerMode==='cautious_circle');

 // Distinct Pathogen A0-3959X.91-15 spore vector never mixes with XX121 hive
 const p1=eco.triggerPathogenSporePocket();
 assert.equal(p1.lineage,'A0-3959X.91-15');
 const p2=eco.triggerPathogenSporePocket();
 assert.equal(p2.neomorphEmerged,true);

 // Acid rain corrodes unsheltered EVA suit; EMP jams M314 and stuns Working Joe
 eco.setWeather('acid_rain',0.9);
 eco.setSheltered(false);
 eco.stepCombat(1.0);
 assert.ok(eco.state.gear.suitIntegrity<100);

 eco.setWeather('emp_storm',0.9);
 assert.equal(eco.state.tracker.jammed,true);
 const joe=eco.state.hostiles.find(h=>h.id==='joe-unit-7');
 assert.equal(joe.mode,'emp_stunned');

 const snap=JSON.parse(JSON.stringify(eco.checkpoint()));
 assert.deepEqual(createTacticalEcologySession(snap).state,eco.state);
 assert.throws(()=>createTacticalEcologySession({...snap,version:9}));
});
