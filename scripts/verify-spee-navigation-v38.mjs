import test from 'node:test';import assert from 'node:assert/strict';import {findPath,followPath,orderDestination} from '../src/spee/core/navigation.mjs';
test('A star routes around wall',()=>{const p=findPath([[0,1,0],[0,1,0],[0,0,0]],[0,0],[2,0]);assert.equal(p.length,7);assert.deepEqual(p.at(-1),[2,0]);});
test('unreachable and budget bounded',()=>{assert.equal(findPath([[0,1,0]],[0,0],[2,0]),null);assert.equal(findPath([[0,0,0]],[0,0],[2,0],{maxVisits:1}),null);});
test('movement consumes waypoints without overshoot',()=>{const r=followPath([0,0],[[0,0],[1,0],[2,0]],1,1.5);assert.deepEqual(r.position,[1.5,0]);assert.deepEqual(r.path,[[2,0]]);});
test('order destinations',()=>{assert.deepEqual(orderDestination({type:'follow'},[5,0,6],[1,0,-2]),[6,4]);assert.equal(orderDestination({type:'hold'},[0,0,0]),null);});
