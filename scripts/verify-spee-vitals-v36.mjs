import test from 'node:test';import assert from 'node:assert/strict';import {createVitals,injure,stepVitals,mobility,treat} from '../src/spee/core/vitals.mjs';
test('leg injury reduces mobility',()=>{const s=createVitals();assert.ok(mobility(injure(s,'leftLeg',30))<mobility(s));assert.equal(s.health,100);});
test('sprint consumes stamina',()=>assert.equal(stepVitals(createVitals(),1,{sprint:true}).stamina,88));
test('sealed suit consumes oxygen and protects',()=>{const s=createVitals();s.suit.sealed=true;const r=stepVitals(s,1,{lowPressure:true});assert.equal(r.health,100);assert.equal(r.suit.oxygenSeconds,599);});
test('unprotected exposure damages health',()=>assert.equal(stepVitals(createVitals(),1,{lowOxygen:true}).health,95));
test('treatment bounded and no resurrection',()=>{const s=injure(createVitals(),'torso',20);assert.equal(treat(s,'torso',100).health,100);const dead=injure(s,'head',100);assert.equal(treat(dead,'head',100).health,0);});
