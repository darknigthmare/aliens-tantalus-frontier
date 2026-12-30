import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {Vector3,Box3,Triangle} from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {DERELICT_HULL_ENVELOPE as hull,derelictHullBoxes} from '../src/spee/game/derelict-hull-envelope.mjs';

const overlap=(a,b)=>a.min.every((v,k)=>v<b.max[k]&&a.max[k]>b.min[k]);
const contains=(b,p,eps=2e-4)=>p.every((v,k)=>v>=b.min[k]-eps&&v<=b.max[k]+eps);
const bytes=readFileSync(new URL('../tools/spee-assets/models/derelict_hull.glb',import.meta.url));
const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
gltf.scene.updateMatrixWorld(true);
const meshes=[];gltf.scene.traverse(o=>{if(o.isMesh)meshes.push(o);});
const positions=[];
for(const m of meshes){const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++)positions.push(new Vector3().fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).toArray());}

test('the hull stays in the original metric frame and retains the historical threshold',()=>{
 assert.equal(hull.version,1);assert.equal(hull.modelId,'derelict_hull');assert.equal(hull.metricStatus,'ESTIMATED');
 assert.equal(hull.clearanceStatus,'ORIGINAL_CONNECTOR');assert.deepEqual(hull.origin,[0,0,0]);assert.deepEqual(hull.defaultPose,{x:0,y:0,z:15,yaw:0});
 assert.deepEqual(hull.entrance,{point:[-30,0,-40],width:10,height:5.3,provenance:'ORIGINAL_CONNECTOR'});
 assert.equal(hull.interiorPolicy,'EXTERIOR_SHELL_HIDDEN_IN_CLOSED_ROOMS');
 assert.ok(Object.isFrozen(hull)&&Object.isFrozen(hull.boxes)&&Object.isFrozen(hull.boxes[0].min));
 assert.ok(hull.bounds.max[1]>30&&hull.bounds.max[1]<32,'raised high head remains present');
 assert.ok(hull.bounds.max[0]-hull.bounds.min[0]>90&&hull.bounds.max[0]-hull.bounds.min[0]<100,'existing game scale is retained');
 for(const axis of [0,1,2]){assert.ok(Number.isFinite(hull.bounds.min[axis]));assert.ok(hull.bounds.max[axis]>hull.bounds.min[axis]);}
});

test('all eleven original cells are reserved in the source proxies without another site filter',()=>{
 const cells=[['pad',-3,-4,5.3],['ridge',-3,-3,5.3],['entry',-3,-2,5.3],['passage',-3,-1,5.3],['vestibule',-3,0,5.3],['pilot',-3,1,8.5],['throat',-3,2,5.3],['eggs',-3,3,7],['hold',-2,3,7],['bypass',-2,2,5.3],['gallery',-2,1,5.3]];
 assert.equal(hull.clearanceVolumes.length,cells.length);
 for(const [id,x,z,height]of cells){const r=hull.clearanceVolumes.find(r=>r.id===id);assert.ok(r,id);assert.equal(r.provenance,'ORIGINAL_CONNECTOR');assert.deepEqual(r.min,[x*10-5.4,-.6,z*10-15-5.4].map(v=>+v.toFixed(5)));assert.deepEqual(r.max,[x*10+5.4,height+.4,z*10-15+5.4].map(v=>+v.toFixed(5)));}
 assert.ok(hull.boxes.length>50);
 assert.equal(new Set(hull.boxes.map(b=>b.id)).size,hull.boxes.length);
 for(const b of hull.boxes){assert.ok(b.id.startsWith('derelict-hull:'));assert.ok(b.min.every((v,k)=>Number.isFinite(v)&&Number.isFinite(b.max[k])&&v<b.max[k]));assert.ok(!hull.clearanceVolumes.some(r=>overlap(b,r)),b.id);}
});

test('the packed GLB has the measured envelope and exports its provenance metadata',()=>{
 assert.ok(bytes.length<1_000_000,'hull has no new texture payload');assert.ok(positions.length>5000);
 const extras=meshes.find(m=>m.userData.spee_envelope_version===1)?.userData;assert.ok(extras);
 assert.deepEqual(extras.spee_bounds_min,hull.bounds.min);assert.deepEqual(extras.spee_bounds_max,hull.bounds.max);assert.deepEqual(extras.spee_entrance_local,hull.entrance.point);
 for(const [key,fn]of [['min',Math.min],['max',Math.max]])for(let k=0;k<3;k++)assert.ok(Math.abs(fn(...positions.map(p=>p[k]))-hull.bounds[key][k])<3e-4,`${key} axis ${k}`);
});

test('decoded exterior faces fit the proxies except for explicitly reserved interior cells',()=>{
 let samples=0;
 const check=p=>{assert.ok(hull.boxes.some(b=>contains(b,p))||hull.clearanceVolumes.some(r=>contains(r,p)),`surface has no proxy or documented reserve: ${p}`);samples++;};
 for(const p of positions)check(p);
 for(const m of meshes){const a=m.geometry.attributes.position,index=m.geometry.index;assert.ok(index);const v=new Vector3();
  for(let i=0;i<index.count;i+=3){const p=[0,0,0];for(let j=0;j<3;j++){v.fromBufferAttribute(a,index.getX(i+j)).applyMatrix4(m.matrixWorld);p[0]+=v.x/3;p[1]+=v.y/3;p[2]+=v.z/3;}check(p);}
 }
 assert.ok(samples>50_000);
});

test('the preserved entrance has a genuinely clear visible and physical two-metre approach',()=>{
 const opening={min:[-31,0,-42],max:[-29,2,-38]};
 assert.ok(!hull.boxes.some(b=>overlap(b,opening)));
 const box=new Box3(new Vector3(...opening.min),new Vector3(...opening.max)),tri=new Triangle();
 for(const m of meshes){const a=m.geometry.attributes.position,index=m.geometry.index;
  for(let i=0;i<index.count;i+=3){for(const [j,v]of [tri.a,tri.b,tri.c].entries())v.fromBufferAttribute(a,index.getX(i+j)).applyMatrix4(m.matrixWorld);assert.equal(box.intersectsTriangle(tri),false,'a real hull triangle blocks the entrance');}
 }
});

test('the query transforms local proxies by the same yaw as a Three instance',()=>{
 const normal=derelictHullBoxes();assert.equal(normal.length,hull.boxes.length);
 for(let i=0;i<normal.length;i++){assert.deepEqual(normal[i].min,[hull.boxes[i].min[0],hull.boxes[i].min[1],hull.boxes[i].min[2]+15]);assert.equal(normal[i].mat,'prop');}
 const q=derelictHullBoxes({x:12,y:4,z:-9,yaw:Math.PI/2});
 for(let i=0;i<q.length;i++){const b=hull.boxes[i];for(const [got,want]of [[q[i].min,[12+b.min[2],4+b.min[1],-9-b.max[0]]],[q[i].max,[12+b.max[2],4+b.max[1],-9-b.min[0]]]])for(let k=0;k<3;k++)assert.ok(Math.abs(got[k]-want[k])<1e-8);}
 assert.throws(()=>derelictHullBoxes({yaw:NaN}),/Invalid/);assert.throws(()=>derelictHullBoxes({z:Infinity}),/Invalid/);
});

test('the untouched arch, wall and pilot binaries retain their exact baseline bytes',()=>{
 const expected={derelict_arch:'f2c8201468a8d547de650d64b20df38cf0503fae69339101270e22f8db82f9e1',derelict_wall:'d7f98085ffef50f3fd647d1aef27c2db761fcfeeebdfae41d3e3a2eb825789df',derelict_pilot:'2c742907e82494a4d8d5d82e9b6785c5a9b206408accb2bb0e4fdf96248a9e0a'};
 for(const [id,sha]of Object.entries(expected))assert.equal(createHash('sha256').update(readFileSync(new URL(`../tools/spee-assets/models/${id}.glb`,import.meta.url))).digest('hex'),sha,id);
});
