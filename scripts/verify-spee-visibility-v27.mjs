import test from 'node:test';import assert from 'node:assert/strict';import {sphereInFrustum,beyondHorizon,detailBand,projectedError} from '../src/spee/core/visibility.mjs';
const planes=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(normal=>({normal,constant:10}));
test('frustum retains touching bounds',()=>{assert.equal(sphereInFrustum([11,0,0],1,planes),true);assert.equal(sphereInFrustum([12,0,0],1,planes),false);});
test('horizon rejects only conservative far side',()=>{assert.equal(beyondHorizon([0,0,30],[0,0,-20],1,10),true);assert.equal(beyondHorizon([0,0,30],[0,0,12],1,10),false);assert.equal(beyondHorizon([0,0,30],[20,0,-20],1,10),false);});
test('LOD hysteresis',()=>{assert.equal(detailBand(105,[100,200],0),0);assert.equal(detailBand(113,[100,200],0),1);assert.equal(detailBand(95,[100,200],1),1);assert.equal(detailBand(87,[100,200],1),0);});
test('projected error decreases with distance',()=>{assert.equal(projectedError(2,20,1000,Math.PI/2),projectedError(2,10,1000,Math.PI/2)/2);});
test('invalid inputs rejected',()=>{assert.throws(()=>detailBand(1,[2,1]));assert.throws(()=>sphereInFrustum([0,0,0],-1,planes));assert.throws(()=>projectedError(1,0,100,1));});
