import test from 'node:test';
import assert from 'node:assert/strict';
import {USCM_ARSENAL_1TO1,MAX_USCM_CARRY_KG,formatDiegeticLedCounter,createUscmArsenalLoadout} from '../src/spee/core/arsenal-1to1.mjs';

test('1:1 USCM Arsenal models 95-round M41A field load, 2-digit LED readout, encumbrance, batteries, flares, and Pont C armory resupply',()=>{
 assert.equal(Object.keys(USCM_ARSENAL_1TO1).length,5);
 assert.equal(USCM_ARSENAL_1TO1.m41a_pulse_rifle.magCapacity,95);
 assert.equal(USCM_ARSENAL_1TO1.m41a_pulse_rifle.physicalCapacity,99);
 assert.equal(formatDiegeticLedCounter('m41a_pulse_rifle',95),'95');
 assert.equal(formatDiegeticLedCounter('m41a_pulse_rifle',7),'07');
 assert.equal(formatDiegeticLedCounter('m37a2_shotgun',8),'--');

 const ars=createUscmArsenalLoadout();
 assert.equal(ars.state.m41aLed,'95');
 assert.equal(ars.state.encumbranceTier,'combat');
 assert.ok(ars.state.weightKg>22&&ars.state.weightKg<=MAX_USCM_CARRY_KG);

 // Fire M41A burst & underbarrel 30mm grenade
 const burst=ars.fireActiveWeapon(15);
 assert.equal(burst.ok,true);
 assert.equal(burst.led,'80');
 const gren=ars.fireUnderbarrelGrenade();
 assert.equal(gren.ok,true);
 assert.equal(gren.grenades30mm,3);

 // Equipping heavy M56 Smartgun (17.8 kg) pushes load into overloaded tier (>34 kg)
 const smart=ars.equipWeapon('m56_smartgun');
 assert.equal(smart.ok,true);
 assert.equal(ars.state.weightKg>MAX_USCM_CARRY_KG,true);
 assert.equal(ars.state.encumbranceTier,'overloaded');
 assert.equal(ars.state.moveSpeedFactor,0.72);

 // Tactical consumables: flare draws 0 battery; welder auto-swaps cartridge on empty
 const fl=ars.throwFlare();
 assert.equal(fl.ok,true);
 assert.equal(fl.batteryCost,0);
 const wd=ars.drainTacticalBattery('welder',100);
 assert.equal(wd.ok,true);
 assert.equal(wd.welderFuelPct,100);
 assert.equal(wd.welderCartridges,1);

 // Pont C Armory resupply restores M41A LED to 95, grenades, flares, batteries
 const resup=ars.resupplyFromArmory({source:'vesta6_deck_c',requisitionsAvailable:150});
 assert.equal(resup.ok,true);
 assert.equal(resup.m41aLed,'95');
 assert.equal(ars.state.armoryResupplyCount,1);
 assert.equal(ars.resupplyFromArmory({requisitionsAvailable:5}).ok,false);

 // Checkpoint v1 roundtrip
 const restored=createUscmArsenalLoadout(JSON.parse(JSON.stringify(ars.checkpoint())));
 assert.deepEqual(restored.state,ars.state);
});
