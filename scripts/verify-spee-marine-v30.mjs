import test from 'node:test';import assert from 'node:assert/strict';import {createMarine,stepMarine,cameraPose} from '../src/spee/core/marine.mjs';
const input={forward:0,side:0};
test('walk and diagonal normalization',()=>{const a=stepMarine(createMarine(),{forward:1,side:1},.05);assert.ok(Math.abs(Math.hypot(a.x,a.z)-.15)<1e-10);});
test('jump and land',()=>{let s=stepMarine(createMarine(),{...input,jump:true},.05);assert.ok(s.y>0&&!s.grounded);for(let i=0;i<100;i++)s=stepMarine(s,input,.05);assert.equal(s.y,0);assert.equal(s.grounded,true);});
test('gravity and ground provider',()=>{const s=stepMarine(createMarine(),input,.05,{ground:()=>2});assert.equal(s.y,2);});
test('camera modes and invalid step',()=>{assert.equal(cameraPose(createMarine()).position[1],1.65);assert.equal(cameraPose(createMarine(),'tps').position[2],-4);assert.throws(()=>stepMarine(createMarine(),input,1));});
