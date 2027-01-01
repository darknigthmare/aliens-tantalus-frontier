import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createMissionSite} from '../src/spee/game/site.mjs';
import {placeDevices} from '../src/spee/game/devices.mjs';
const missions=MISSIONS.filter(m=>!m.archiveIsolated&&!['homage','archive'].includes(m.kind)&&placeDevices(createMissionSite(m,7),m).some(d=>d.circuit));
const line=(op,run={})=>{
 const d=op.devices.find(q=>q.first),v=op.dock.at,p=op.player;
 p.x=v.x+Math.sin(d.yaw)*1.24;p.z=v.z+Math.cos(d.yaw)*1.24;p.y=op.site.ground(p.x,p.z);p.vx=p.vz=0;
 return {yaw:d.yaw+Math.PI,pitch:Math.atan2(v.y-p.y-1.6,1.24),...run};
};
const idle=(m=missions[0],resume)=>{const o=createFieldOperation({mission:m,seed:7,resume});for(const e of o.enemies)e.hp=0;return o;};
const low=(o)=>{o.arsenal.drainTacticalBattery('torch',80);o.arsenal.drainTacticalBattery('m314',50);return o;};

const run=(o,t,i)=>{for(;t>1e-8;t-=.04)o.step(Math.min(t,.04),i);};
const armed=(o,changes={})=>line(o,{use:true,...changes});

test('All distribution boards accept a lamp pack and an M314 without discharging or resupplying a weapon',()=>{
 assert.ok(missions.length>=28);
 for(const m of missions){
  const o=low(idle(m)),a=o.arsenal;
  const before=a.checkpoint(),i=armed(o);o.step(.04,{...i,use:false});
  assert.equal(o.player.prompt,'cell_ready',m.id);
  if(m.hazard==='emp_storm'){
   run(o,1.08,i);assert.equal(o.dock.progress,0);assert.equal(o.player.prompt,'cell_emp');
   run(o,2.2,{...i,use:false});
  }
  run(o,1.08,i);assert.ok(o.dock.progress>0&&o.dock.progress<1,m.id);
  assert.equal(a.trackerCharge,50);run(o,3,i);assert.equal(o.player.prompt,'cell_full');
  assert.equal(a.trackerCharge,100);assert.ok(o.light.charge>99.7);
  const c=a.checkpoint();assert.deepEqual(c,{...before,torchBatteryPct:100,m314BatteryPct:100});
  assert.equal(o.drain().filter(e=>e.type==='dock'&&e.done).length,1,m.id);
 }
});
test('Power, line of sight, the side of the panel and aim separate the charger from the switches',()=>{
 const o=low(idle(missions[1])),d=o.devices.find(q=>q.first),i=armed(o);
 const flick=()=>{Object.assign(o.player,{x:d.x+Math.sin(d.yaw)*1.1,z:d.z+Math.cos(d.yaw)*1.1});
  o.step(.02,{yaw:d.yaw+Math.PI,pitch:0,usePressed:true});};
 flick();assert.equal(o.grid.circuits.lights,false);
 run(o,5,armed(o));assert.equal(o.player.prompt,'cell_power');assert.equal(o.arsenal.trackerCharge,50);
 flick();assert.equal(o.grid.circuits.lights,true);
 line(o);const p=o.player,v=o.dock.at,x=(v.x+p.x)/2,z=(v.z+p.z)/2;
 o.site.boxes.push({min:[x-.11,0,z-.11],max:[x+.11,2,z+.11]});
 run(o,.8,i);assert.equal(o.dock.progress,0);o.site.boxes.pop();
 run(o,1,armed(o));assert.ok(o.dock.progress>0);
 run(o,.25,{...i,yaw:i.yaw+1.6});assert.equal(o.dock.progress,0);
 run(o,3.8,i);assert.equal(o.arsenal.trackerCharge,50);
 o.step(.03,{...i,use:false});run(o,3.8,i);assert.equal(o.arsenal.trackerCharge,100);
});
test('Interrupted charge, injury and reload never credit the cell. Panel and battery states survive a checkpoint',()=>{
 const o=low(idle(missions[1])),i=armed(o);
 run(o,.9,i);const again=idle(missions[1],JSON.parse(JSON.stringify(o.checkpoint())));
 assert.equal(again.dock.progress,0);assert.equal(again.dock.light,o.dock.light);
 run(again,.5,armed(again));again.player.health-=1;run(again,.08,i);
 assert.equal(again.dock.progress,0);assert.equal(again.arsenal.trackerCharge,50);
 run(again,.15,{...i,use:false});run(again,.7,i);
 again.step(.02,{...i,reload:true});assert.equal(again.dock.progress,0);
 const b=again.arsenal.checkpoint();assert.equal(b.m314BatteryPct,50);
});
test('EMP interference reaches a powered distribution board and reduces beam output until it clears',()=>{
 const o=low(idle({...missions[1],hazard:'emp_storm'}));run(o,.42,armed(o));
 assert.ok(o.light.interference);assert.equal(o.dock.status,'emp');assert.ok(o.light.brightness<1);
 run(o,5,{...line(o),use:false});assert.equal(o.light.interference,false);
 assert.equal(o.dock.status,'ready');assert.equal(o.light.brightness,1);
});
