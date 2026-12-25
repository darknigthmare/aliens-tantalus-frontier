import test from 'node:test';
import assert from 'node:assert/strict';
import {
 createAdaptiveXenomorph,
 stepAdaptiveXenomorph,
 routeAroundTurrets,
 createEnemyUnit,
 stepEnemyUnit
} from '../src/spee/core/xeno-ai.mjs';

test('special Stalker Xenomorph uses vents, flees flamethrower, sets ambushes, and adapts to turrets by rerouting through vents',()=>{
 let stalker=createAdaptiveXenomorph('stalker-alpha',{caste:'drone',tier:'stalker'});
 // Audible noise triggers ambush instead of blind frontal charge
 stalker=stepAdaptiveXenomorph(stalker,0.5,{audibleTarget:[2,0,4],ventAvailable:true});
 assert.equal(stalker.mode,'ambush');

 // Flamethrower drives stalker back into vents
 stalker=stepAdaptiveXenomorph(stalker,0.5,{visibleTarget:[2,0,4],flamethrowerActive:true,ventAvailable:true});
 assert.equal(stalker.mode,'flee_vent');

 // Repeated sentry turret encounters trigger adaptation + alternate vent pathing
 stalker=stepAdaptiveXenomorph(stalker,0.5,{turretDetected:true,turretEdgeId:'corridor-main',ventAvailable:true});
 stalker=stepAdaptiveXenomorph(stalker,0.5,{turretDetected:true,turretEdgeId:'corridor-main',ventAvailable:true});
 assert.equal(stalker.mode,'reroute_vent');
 assert.equal(stalker.adaptation.turret,2);

 const nodes=[
  {id:'s5',surface:'floor'},
  {id:'mid-corridor',surface:'floor'},
  {id:'vent-north',surface:'vent'},
  {id:'s2',surface:'floor'}
 ];
 const edges=[
  {id:'corridor-main',a:'s5',b:'mid-corridor',open:true,turretGuarded:true},
  {id:'corridor-exit',a:'mid-corridor',b:'s2',open:true},
  {id:'vent-in',a:'s5',b:'vent-north',open:true},
  {id:'vent-out',a:'vent-north',b:'s2',open:true}
 ];
 const route=routeAroundTurrets(nodes,edges,'s5','s2',stalker);
 assert.equal(route.rerouted,true);
 assert.equal(route.usedVent,true);
 assert.deepEqual(route.path,['s5','vent-north','s2']);

 // Repeated flare spam eventually loses distraction effect
 stalker=stepAdaptiveXenomorph(stalker,0.5,{flareThrown:true});
 stalker=stepAdaptiveXenomorph(stalker,0.5,{flareThrown:true});
 stalker=stepAdaptiveXenomorph(stalker,0.5,{flareThrown:true});
 assert.equal(stalker.mode,'hunt_source');
});

test('classic Swarm Xenomorph pushes in packs yet flanks alone and retreats under heavy fire when isolated',()=>{
 let drone=createAdaptiveXenomorph('swarm-1',{caste:'warrior',tier:'swarm'});
 const alone=stepAdaptiveXenomorph(drone,0.5,{visibleTarget:[0,0,8],alliesNearby:0});
 assert.equal(alone.mode,'flank');
 const isolatedUnderFire=stepAdaptiveXenomorph(alone,0.5,{visibleTarget:[0,0,8],underHeavyFire:true,alliesNearby:0,ventAvailable:true});
 assert.equal(isolatedUnderFire.mode,'retreat_regroup');
 const pack=stepAdaptiveXenomorph(drone,0.5,{visibleTarget:[0,0,8],alliesNearby:3});
 assert.equal(pack.mode,'pack_rush');
});

test('varied non-Xenomorph enemies: Working Joe resists bullets & gas but is EMP-stunned; WY mercenaries use cover and retreat/surrender',()=>{
 let joe=createEnemyUnit('joe-01','working_joe');
 // Gas does zero damage; ballistic damage heavily reduced by synthetic chassis
 joe=stepEnemyUnit(joe,0.5,{visibleTarget:true,incomingDamage:50,damageKind:'gas'});
 assert.equal(joe.hp,160);
 assert.equal(joe.mode,'advance_relentless');
 joe=stepEnemyUnit(joe,0.5,{visibleTarget:true,incomingDamage:100,damageKind:'ballistic'});
 assert.equal(joe.hp,125);
 // EMP pulse immediately stuns Working Joe
 joe=stepEnemyUnit(joe,0.5,{visibleTarget:true,empPulse:true});
 assert.equal(joe.mode,'emp_stunned');
 assert.ok(joe.empStunSec>=4.5);

 let merc=createEnemyUnit('wy-pmc-01','wy_mercenary');
 merc=stepEnemyUnit(merc,0.5,{visibleTarget:true,incomingDamage:20,coverAvailable:true});
 assert.equal(merc.mode,'take_cover');
 assert.equal(merc.inCover,true);
 // Sustained pressure breaks morale into non-lethal retreat/surrender
 for(let i=0;i<5;i++)merc=stepEnemyUnit(merc,0.5,{visibleTarget:true,incomingDamage:5,outnumbered:true});
 assert.equal(merc.mode,'retreat_surrender');
});
