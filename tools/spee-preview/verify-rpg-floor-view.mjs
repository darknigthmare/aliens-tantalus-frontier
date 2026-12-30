import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './node_modules/three/build/three.module.js';
import {cutShaftSlabs,shaftCollarGeometry} from '../../src/spee/rendering/rpg-floor-view.mjs';

test('a shaft removes slabs across rectangle seams without altering another deck',()=>{
 const floors=[{minX:-2,maxX:0,minZ:-2,maxZ:2,y:0,deck:'a'},{minX:0,maxX:2,minZ:-2,maxZ:2,y:0,deck:'a'},{minX:-2,maxX:2,minZ:-2,maxZ:2,y:0,deck:'b'}],source=JSON.stringify(floors);
 const site={wells:[{x:0,z:0,deck:'a',dir:-1}]},result=cutShaftSlabs(site,floors);
 assert.equal(JSON.stringify(floors),source);assert.equal(result.openings.length,1);
 assert.ok(!result.pieces.some(r=>r.deck==='a'&&r.minX<.1&&r.maxX>.1&&r.minZ<.1&&r.maxZ>.1));
 assert.deepEqual(result.pieces.filter(r=>r.deck==='b'),[floors[2]]);
 const area=result.pieces.filter(r=>r.deck==='a').reduce((n,r)=>n+(r.maxX-r.minX)*(r.maxZ-r.minZ),0);
 assert.ok(Math.abs(area-(16-1.48**2))<1e-8);
 assert.deepEqual(cutShaftSlabs(site,floors,{ceiling:true}).pieces,floors);
});

test('the service plate has a real opening and solid corners under a downward ray',()=>{
 const geometry=shaftCollarGeometry(T,{x:10,z:20},0),material=new T.MeshBasicMaterial({side:T.DoubleSide}),mesh=new T.Mesh(geometry,material);mesh.updateMatrixWorld(true);
 const ray=(x,z)=>new T.Raycaster(new T.Vector3(x,2,z),new T.Vector3(0,-1,0)).intersectObject(mesh);
 assert.equal(ray(10,20).length,0);assert.ok(ray(10.7,20.7).length>0);assert.ok(ray(10.65,20).length>0);assert.equal(ray(11,21).length,0);
 geometry.dispose();material.dispose();
});
