import test from 'node:test';import assert from 'node:assert/strict';import {room,atmosphere,stepAtmosphere,exposure} from '../src/spee/core/atmosphere.mjs';
test('sealed rooms conserve gas',()=>{const r=[room('a',100),room('b',100,0)];const s=stepAtmosphere(r,[{a:'a',b:'b',open:true,conductance:.001}],.1);for(const k of ['o2','inert'])assert.ok(Math.abs(s[0][k]+s[1][k]-r[0][k])<1e-8);assert.ok(atmosphere(s[1]).pressurePa>0);});
test('closed door isolates',()=>{const r=[room('a',100),room('b',100,0)];assert.deepEqual(stepAtmosphere(r,[{a:'a',b:'b',open:false,conductance:1}],.1),r);});
test('breach loses gas without negative inventory',()=>{const s=stepAtmosphere([room('a',1)],[{a:'a',b:null,open:true,conductance:100}],.1);assert.equal(atmosphere(s[0]).pressurePa,0);});
test('EVA exposure flags',()=>{const a=exposure(room('a',1,0),{sealed:true,oxygenSeconds:30});assert.equal(a.lowPressure,true);assert.equal(a.protected,true);});
test('invalid timestep rejected',()=>assert.throws(()=>stepAtmosphere([],[],1)));
