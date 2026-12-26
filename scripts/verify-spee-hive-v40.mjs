import test from 'node:test';import assert from 'node:assert/strict';import {createHive,stepHive,migrateAdults,hiveSummary} from '../src/spee/core/hive.mjs';
test('cohorts progress one stage per tick',()=>{let h=createHive('h',['a']);h.sites[0].egg=1;h.sites[0].availableHosts=1;for(let i=0;i<4;i++)h=stepHive(h);assert.equal(h.sites[0].adult,1);assert.equal(h.sites[0].availableHosts,0);});
test('queen production bounded',()=>{const h=createHive('h',['a']);h.sites[0].queen=1;assert.equal(stepHive(h,{maxPopulation:2}).sites[0].egg,1);});
test('migration conserves adults',()=>{const h=createHive('h',['a','b']);h.sites[0].adult=3;const r=migrateAdults(h,'a','b',2,[{a:'a',b:'b',open:true}]);assert.equal(hiveSummary(r).adult,3);assert.equal(r.sites[1].adult,2);assert.equal(h.sites[0].adult,3);});
test('closed route blocks migration',()=>{const h=createHive('h',['a','b']);assert.throws(()=>migrateAdults(h,'a','b',1,[{a:'a',b:'b',open:false}]));});
