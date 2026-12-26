import test from 'node:test';import assert from 'node:assert/strict';
import {CELL_METRES,splitPosition,relativePosition,advancePosition,surfacePosition,surfaceDistance,localFrame,dot,length} from '../src/spee/core/spatial.mjs';
test('cell boundary and negative offsets',()=>{assert.deepEqual(splitPosition([0,0,0],[-1,CELL_METRES,0]),{cell:[-1,1,0],offset:[CELL_METRES-1,0,0]});});
test('local precision far from origin',()=>{const p=splitPosition([9000000000,0,0],[CELL_METRES-1,0,0]);const q=advancePosition(p,[1.125,0,0]);assert.deepEqual(relativePosition(q,p),[1.125,0,0]);});
test('spherical quarter circumference and antimeridian',()=>{assert.ok(Math.abs(surfaceDistance(1000,[0,0],[0,90])-Math.PI*500)<1e-9);assert.ok(surfaceDistance(1000,[0,179],[0,-179])<35);});
test('local frame orthonormal',()=>{const f=localFrame(90,123);assert.ok(Math.abs(dot(f.east,f.north))<1e-12);assert.ok(Math.abs(length(f.up)-1)<1e-12);});
test('invalid inputs rejected',()=>{assert.throws(()=>surfacePosition(-1,0,0));assert.throws(()=>splitPosition([0,0,0],[NaN,0,0]));});
