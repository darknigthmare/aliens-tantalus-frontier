import test from 'node:test';import assert from 'node:assert/strict';import {createAtlas,planRoute,beginTransit,advanceTransit} from '../src/spee/core/atlas.mjs';
const atlas=()=>createAtlas(['a','b','c'].map(id=>({id,provenance:'original'})),[{a:'a',b:'b',lightYears:2},{a:'b',b:'c',lightYears:3},{a:'a',b:'c',lightYears:9}]);
test('shortest route',()=>assert.deepEqual(planRoute(atlas(),'a','c'),{systems:['a','b','c'],lightYears:5}));
test('closed routes excluded',()=>{const a=atlas();a.routes[1].closed=true;assert.equal(planRoute(a,'a','c').lightYears,9);});
test('fuel reserved once and arrival',()=>{const s=beginTransit({systemId:'a',fuel:10},planRoute(atlas(),'a','c'));assert.equal(s.fuel,5);assert.throws(()=>beginTransit(s,planRoute(atlas(),'a','c')));const r=advanceTransit(s,7);assert.equal(r.ship.systemId,'c');assert.equal(r.unusedDays,2);assert.equal(r.ship.fuel,5);});
test('insufficient fuel rejected',()=>assert.throws(()=>beginTransit({systemId:'a',fuel:1},planRoute(atlas(),'a','c'))));
