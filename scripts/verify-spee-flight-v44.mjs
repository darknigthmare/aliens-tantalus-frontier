import test from 'node:test';import assert from 'node:assert/strict';import {createShip,stepFlight,damageShip,dock,undock} from '../src/spee/core/flight.mjs';
test('thrust and inertia',()=>{const s=stepFlight(createShip('s'),.1,[1,0,0]);assert.ok(s.velocity[0]>0&&s.fuel<1000);assert.equal(stepFlight(s,.1).velocity[0],s.velocity[0]);});
test('empty fuel and gravity',()=>{const s=stepFlight(createShip('s',{fuel:0}),.1,[1,0,0],[0,-1,0]);assert.equal(s.velocity[0],0);assert.equal(s.velocity[1],-.1);});
test('damage reduces thrust',()=>{const s=createShip('s');assert.ok(stepFlight(damageShip(s,50),.1,[1,0,0]).velocity[0]<stepFlight(s,.1,[1,0,0]).velocity[0]);});
test('docking checks and release',()=>{const s=createShip('s'),p={id:'p',position:[0,0,0],velocity:[0,0,0]};assert.equal(undock(dock(s,p)).mode,'free');assert.throws(()=>dock(s,{...p,position:[100,0,0]}));});
