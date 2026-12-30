import test from 'node:test';import assert from 'node:assert/strict';import {box,moveBody,createTrainingDeck} from '../src/spee/core/collision.mjs';
test('wall prevents tunnelling along axis',()=>{const r=moveBody([0,0,0],[10,0,0],[box('wall',[2,-1,-2],[3,3,2])]);assert.ok(Math.abs(r.position[0]-1.68)<1e-9);assert.equal(r.blocked[0],true);});
test('floor and ceiling',()=>{const d=createTrainingDeck();assert.equal(moveBody([0,1,-5],[0,-3,0],d.obstacles).grounded,true);assert.ok(Math.abs(moveBody([0,0,-5],[0,5,0],d.obstacles).position[1]-1.2)<1e-9);});
test('door blocks or permits traversal',()=>{assert.equal(moveBody([0,0,-5],[0,0,10],createTrainingDeck().obstacles).blocked[2],true);assert.equal(moveBody([0,0,-5],[0,0,10],createTrainingDeck(true).obstacles).position[2],5);});
test('invalid box rejected',()=>assert.throws(()=>box('bad',[1,0,0],[0,1,1])));
