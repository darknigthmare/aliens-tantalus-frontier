import test from 'node:test';import assert from 'node:assert/strict';import {direction,sampleTerrain,tile,children,meshTile} from '../src/spee/core/terrain.mjs';
test('cube seam directions and heights match',()=>{const a=direction('px',-1,.25),b=direction('pz',1,.25);assert.deepEqual(a,b);assert.deepEqual(sampleTerrain(426,a),sampleTerrain(426,b));});
test('deterministic terrain',()=>{const d=direction('ny',.2,.3);assert.deepEqual(sampleTerrain(426,d),sampleTerrain(426,d));});
test('quadtree children unique',()=>{const c=children(tile('px',0,0,0));assert.equal(new Set(c.map(x=>x.id)).size,4);assert.ok(c.every(x=>x.level===1));});
test('mesh counts and finite vertices',()=>{const m=meshTile(426,tile('px',0,0,0),3000000,8);assert.equal(m.positions.length,243);assert.equal(m.indices.length,384);assert.ok(m.positions.every(Number.isFinite));});
test('invalid tiles and mesh sizes rejected',()=>{assert.throws(()=>tile('px',2,4,0));assert.throws(()=>meshTile(1,tile('px',0,0,0),100,8));});
