import test from 'node:test';import assert from 'node:assert/strict';import {generateSystem,resolveSystem} from '../src/spee/core/galaxy.mjs';
test('determinism',()=>assert.deepEqual(generateSystem(426,[1,2,3]),generateSystem(426,[1,2,3])));
test('distinct addresses',()=>assert.notEqual(generateSystem(426,[1,2,3]).id,generateSystem(426,[1,2,4]).id));
test('positive physical properties and unique IDs',()=>{for(let i=0;i<100;i++){const s=generateSystem(i,[0,0,0]);const b=s.planets.flatMap(p=>[p,...p.moons]);assert.equal(new Set(b.map(x=>x.id)).size,b.length);for(const x of b){assert.ok(x.gravity>0&&x.periodSeconds>0);assert.equal(x.provenance,'ORIGINAL');}}});
test('authored precedence and isolation',()=>{const s=generateSystem(1,[0,0,0]);const a={id:s.id,sourceRef:'fixture',provenance:'ORIGINAL_AUTHORED'};const m=new Map([[s.id,a]]);assert.deepEqual(resolveSystem(1,[0,0,0],m),a);assert.notEqual(resolveSystem(1,[0,0,0],m),a);});
test('invalid input and override',()=>{assert.throws(()=>generateSystem(1,[0,NaN,0]));const s=generateSystem(1,[0,0,0]);assert.throws(()=>resolveSystem(1,[0,0,0],new Map([[s.id,{}]])));});
