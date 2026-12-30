import test from 'node:test';
import assert from 'node:assert/strict';
import {
 createFieldGear,
 scanMotionTracker,
 stepTorch,
 consumeAmmo,
 reloadAmmo,
 useFlamethrower,
 weldDoor,
 cutWeld,
 createHostileEnvironment,
 stepHostileEnvironment
} from '../src/spee/core/field-gear.mjs';

test('Motion Tracker M314 strictly detects moving targets only, including false positives, and jams under EMP',()=>{
 const origin=[0,0,0];
 const contacts=[
  {id:'ambush-stalker',position:[6,0,0],speed:0,kind:'hostile'},
  {id:'moving-drone',position:[0,0,10],speed:2.4,kind:'hostile'},
  {id:'steam-pipe',position:[4,0,0],speed:0.8,kind:'false_positive',falsePositive:true}
 ];
 const clearScan=scanMotionTracker(origin,contacts);
 assert.equal(clearScan.contacts.length,2);
 assert.equal(clearScan.contacts.some(c=>c.id==='ambush-stalker'),false);
 assert.equal(clearScan.contacts[0].id,'steam-pipe');
 assert.equal(clearScan.contacts[0].falsePositive,true);
 assert.equal(clearScan.silent,false);
 assert.ok(clearScan.pingIntervalMs>=180&&clearScan.pingIntervalMs<=1400);

 // Stationary-only scene produces complete paranoia silence
 const silentScan=scanMotionTracker(origin,[contacts[0]]);
 assert.equal(silentScan.silent,true);
 assert.equal(silentScan.pingIntervalMs,null);

 // EMP storm jams ping and reduces range
 const empScan=scanMotionTracker(origin,contacts,{empInterference:0.85});
 assert.equal(empScan.jammed,true);
 assert.equal(empScan.pingIntervalMs,null);
 assert.ok(empScan.rangeM<18);
});

test('torch battery drains strictly, flickers under 15% or EMP, and raises stealth penalty',()=>{
 let gear=createFieldGear({torchBattery:20});
 const lit=stepTorch(gear,true,3);
 assert.equal(lit.gear.torchOn,true);
 assert.ok(lit.gear.torchBattery<15);
 assert.equal(lit.flicker,true);
 assert.ok(lit.stealthPenalty>0);
 const dark=stepTorch(lit.gear,false,1);
 assert.equal(dark.gear.torchOn,false);
 assert.equal(dark.stealthPenalty,0);
});

test('strict ammo accounting, reload conservation, flamethrower fuel, and door welding/cutting',()=>{
 let gear=createFieldGear({ammoLoaded:2,ammoReserve:10,flamethrowerFuel:20,welderFuel:50});
 const s1=consumeAmmo(gear,2);
 assert.equal(s1.fired,true);
 assert.equal(s1.remaining,0);
 assert.equal(consumeAmmo(s1.gear,1).fired,false);
 const rel=reloadAmmo(s1.gear);
 assert.equal(rel.reloaded,10);
 assert.equal(rel.gear.ammoLoaded,10);
 assert.equal(rel.gear.ammoReserve,0);

 const flame=useFlamethrower(rel.gear,1);
 assert.equal(flame.active,true);
 assert.ok(flame.gear.flamethrowerFuel<20);

 const w=weldDoor(flame.gear,'admin-service',2);
 assert.equal(w.sealed,true);
 assert.equal(w.noiseEmitted,true);
 assert.ok(w.gear.doorSeals['admin-service']>=60);

 const c=cutWeld(w.gear,'admin-service',2);
 assert.equal(c.cleared,true);
 assert.equal(c.gear.doorSeals['admin-service'],undefined);
});

test('acid rain corrodes exposed suits while shelter protects, and EMP storm disrupts turrets & synths',()=>{
 const gear=createFieldGear({suitIntegrity:100});
 const acid=createHostileEnvironment('acid_rain',0.8);
 const exposed=stepHostileEnvironment(acid,gear,5,{sheltered:false});
 assert.ok(exposed.gear.suitIntegrity<100);
 assert.ok(exposed.visibilityFactor<0.6);
 const safe=stepHostileEnvironment(acid,gear,5,{sheltered:true});
 assert.equal(safe.gear.suitIntegrity,100);
 assert.equal(safe.visibilityFactor,1);

 const emp=createHostileEnvironment('emp_storm',0.8);
 assert.equal(emp.turretsDisrupted,true);
 assert.equal(emp.synthDisrupted,true);
 assert.ok(emp.empInterference>=0.8);
});
