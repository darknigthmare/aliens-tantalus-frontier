import test from 'node:test';import assert from 'node:assert/strict';import {createVehicle,board,disembark,loadCargo,stepVehicle} from '../src/spee/core/vehicles.mjs';
test('seat capacity and duplicate occupants',()=>{const v=board(createVehicle('v',{seats:1}),'m');assert.throws(()=>board(v,'n'));assert.throws(()=>board(v,'m'));assert.equal(disembark(v,'m').occupants.length,0);});
test('cargo capacity',()=>{const v=loadCargo(createVehicle('v',{cargoCapacity:5}),{id:'c',units:5});assert.throws(()=>loadCargo(v,{id:'d',units:1}));});
test('movement and boarding restriction',()=>{const v=stepVehicle(createVehicle('v'),.1,{throttle:1});assert.ok(v.position[0]>0);assert.throws(()=>board(v,'m'));});
test('immutable boarding',()=>{const v=createVehicle('v');board(v,'m');assert.equal(v.occupants.length,0);});
