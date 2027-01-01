import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';

export {T};
export const R=3.2, rootUrl=new URL('../',import.meta.url);
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const owners=new Map();
export async function ownerApi(owner='after'){
 if(owners.has(owner))return owners.get(owner);
 const prefix=owner==='before'?process.env.HAVEN_CORE_TEST_SOURCE:'src/';if(!prefix)throw Error('Explicit before source path required');
 const [{loadMachines},{createOrbit},{SOL},{createOrbitView}]=await Promise.all([
  import(new URL(prefix+'spee/rendering/figures.mjs',rootUrl)),import(new URL(prefix+'spee/game/orbit.mjs',rootUrl)),
  import(new URL(prefix+'spee/game/sol.mjs',rootUrl)),import(new URL(prefix+'spee/rendering/orbit-view.mjs',rootUrl))]);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 await loadMachines(T,{urls:{ud4l_cockpit:'ud4l_cockpit'},parse:async id=>{const b=await fs.readFile(new URL('tools/spee-assets/models/'+id+'.glb',rootUrl));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}});
 const api={createOrbit,SOL,createOrbitView};owners.set(owner,api);return api;
}
export function native(api,yaw=-.9){
 const o=api.createOrbit({worldId:api.SOL}),port=o.contacts.find(c=>c.id==='port');port.yaw=yaw;
 for(const c of o.contacts)if(c!==port)c.stowed=true;o.rocks.splice(0);
 return {o,port,world:p=>o.place(port,p)};
}
export async function fixture(owner='after',yaw=-.9,zero=false){
 const api=await ownerApi(owner),f=native(api,yaw);if(zero)f.port.pos=[0,0,0];
 const scene=new T.Scene(),camera=new T.PerspectiveCamera();scene.add(camera);
 const view=api.createOrbitView(T,scene,camera,f.o,{quality:0});view.update(0,0,{shake:false});
 const model=view.models.get('port');model.updateMatrixWorld(true);
 return {...f,api,view,model};
}
export function beacons(model){return model.children.slice(0,44).filter(q=>q.isMesh&&q.geometry.type==='SphereGeometry');}
export function sourceTriangles(mesh,matrix=mesh.matrixWorld){
 const P=mesh.geometry.attributes.position,I=mesh.geometry.index,triangles=[];
 for(let i=0;i<(I?.count??P.count);i+=3)triangles.push(new T.Triangle(...[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(P,I?I.getX(i+k):i+k).applyMatrix4(matrix))));
 return triangles;
}
function triangleDistance(tri,p,tmp){
 tri.closestPointToPoint(p,tmp);if([tmp.x,tmp.y,tmp.z].every(Number.isFinite))return p.distanceTo(tmp);
 let distance=Infinity;
 for(const [a,b] of [[tri.a,tri.b],[tri.b,tri.c],[tri.c,tri.a]]){
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,L=x*x+y*y+z*z,t=L?Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y+(p.z-a.z)*z)/L)):0;
  distance=Math.min(distance,Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y,p.z-a.z-t*z));
 }
 return distance;
}
// Every rendered triangle, including every window instance and all 36 beacons.
// AABB rejection only accelerates this independent unsigned triangle oracle.
export function fullOracle(model){
 const surfaces=[],instance=new T.Matrix4();let meshes=0,instances=0,triangleCount=0;
 model.updateMatrixWorld(true);model.traverse(mesh=>{if(!mesh.isMesh)return;meshes++;if(mesh.isInstancedMesh)instances+=mesh.count;
  for(let n=0;n<(mesh.isInstancedMesh?mesh.count:1);n++){
   const matrix=mesh.matrixWorld.clone();if(mesh.isInstancedMesh){mesh.getMatrixAt(n,instance);matrix.multiply(instance);}
   const triangles=sourceTriangles(mesh,matrix),box=new T.Box3();for(const t of triangles)for(const p of [t.a,t.b,t.c])box.expandByPoint(p);
   surfaces.push({triangles,box});triangleCount+=triangles.length;
  }
 });
 const point=new T.Vector3(),tmp=new T.Vector3();
 return {meshes,instances,triangles:triangleCount,nearest(p){point.fromArray(p);let best=Infinity;
  for(const s of surfaces){if(s.box.distanceToPoint(point)>=best)continue;for(const t of s.triangles)best=Math.min(best,triangleDistance(t,point,tmp));}return best;
 }};
}
export function beaconApproach(mesh){
 const at=mesh.position.toArray(),radial=Math.hypot(at[1],at[2]),n=mesh.geometry.parameters.radius===.45?[Math.sign(at[0])*.8,at[1]/radial*.6,at[2]/radial*.6]:[0,at[1]/radial,at[2]/radial];
 return {at,normal:n,start:at.map((v,k)=>v+n[k]*(R+2))};
}
export function approach(api,yaw,spec,speed,fatal=false){
 const f=native(api,yaw),p=f.o.player;p.pos=f.world(spec.start);p.vel=[0,0,0];p.fuel=0;p.assist=false;
 const start=[...p.pos];f.o.step(.05,{});const admissionMoved=Math.hypot(...p.pos.map((v,k)=>v-start[k])),admissionEvents=f.o.drain();
 const origin=f.world([0,0,0]),v=f.world(spec.normal.map(q=>-q*speed));p.vel=v.map((q,k)=>q-origin[k]);
 p.yaw=Math.atan2(p.vel[0],p.vel[2]);p.pitch=Math.asin(p.vel[1]/speed);if(fatal)p.hull=10;
 f.o.step(.1,{});return {start,admissionMoved,admissionEvents,after:[...p.pos],wreck:p.wreck??null,velocity:[...p.vel],hull:p.hull,fuel:p.fuel,air:p.air??null,time:f.o.time,events:f.o.drain()};
}

const owner=process.env.HAVEN_BEACON_OWNER??'after';
const {HAVEN_CORE_BEACONS:data,HAVEN_CORE_BEACON_TEMPLATES:templates}=await import('../src/spee/game/haven-core-beacons-data.mjs');
const sourcePrefix=owner==='before'?process.env.HAVEN_CORE_TEST_SOURCE:'src/';
const {havenCoreSweepSurfaces}=await import(new URL(sourcePrefix+'spee/game/haven-core-geometry.mjs',rootUrl));
const close=(a,b,e=2e-6)=>assert.ok(Math.abs(a-b)<=e,`${a} != ${b}`);

test('all36rendered core beacons bind their exact Float32 sphere faces, indices and matrices without inflation',async()=>{
 const f=await fixture(owner,0,true),markers=beacons(f.model);assert.equal(markers.length,36);assert.equal(data.length,36);assert.equal(templates.length,2);
 for(let i=0;i<36;i++){
  const mesh=markers[i],q=data[i],P=mesh.geometry.attributes.position,I=Array.from(mesh.geometry.index.array);
  assert.equal(q.id,'core-beacon:'+i);assert.equal(q.type,'SphereGeometry');assert.equal(q.convex,true);
  assert.deepEqual(q.vertices,Array.from(P.array));assert.deepEqual(q.index,I);assert.deepEqual(q.matrix,mesh.matrixWorld.toArray());
  assert.equal(createHash('sha256').update(Buffer.from(P.array.buffer,P.array.byteOffset,P.array.byteLength)).digest('hex'),q.positionSha256);
  assert.equal(createHash('sha256').update(JSON.stringify(I)).digest('hex'),q.indexSha256);
 }
 assert.equal(havenCoreSweepSurfaces(f.port).length,44,'the8solids and every36beacon have separate real surfaces');f.view.dispose();
});

test('every4320source beacon faces supports the unchanged whole R3.2 body exactly on three station yaws',async()=>{
 let faces=0;
 for(const yaw of[0,.73,-.9]){
  const f=await fixture(owner,yaw),markers=beacons(f.model),surfaces=new Map(havenCoreSweepSurfaces(f.port).map(q=>[q.id,q]));
  assert.equal(markers.length,36);
  for(let i=0;i<36;i++){
   const surface=surfaces.get('haven-core-beacon:'+i);assert.ok(surface);assert.equal(surface.convex,true);
   for(const tri of sourceTriangles(markers[i])){
    const normal=tri.getNormal(new T.Vector3()),mid=tri.getMidpoint(new T.Vector3());assert.ok(normal.lengthSq()>.99);
    close(surface.distance(mid.clone().addScaledVector(normal,R).toArray()),R,1e-8);
    assert.ok(surface.distance(mid.clone().addScaledVector(normal,-.0001).toArray())<0,'real source face has signed interior');faces++;
   }
  }
  f.view.dispose();
 }
 assert.equal(faces,4320*3);
});

test('native ordinary and boost approaches reach all36beacons from full-rendered exterior clear starts and eject clear on impact',async()=>{
 let cases=0;
 for(const yaw of[0,.73,-.9]){
  const f=await fixture(owner,yaw),oracle=fullOracle(f.model),markers=beacons(f.model);
  assert.deepEqual([oracle.meshes,oracle.triangles,oracle.instances],[404,85744,1404]);assert.equal(markers.length,36);
  for(let i=0;i<36;i++)for(const speed of[70,150])for(const fatal of[false,true]){
   const row=approach(f.api,yaw,beaconApproach(markers[i]),speed,fatal),label=JSON.stringify({beacon:i,yaw,speed,fatal});
   assert.ok(oracle.nearest(row.start)>R,'globally exterior-clear start '+label);close(row.admissionMoved,0,1e-8);assert.deepEqual(row.admissionEvents,[]);
   assert.ok(oracle.nearest(row.after)>=R-2e-6,'complete body clears ALL rendered faces '+label);close(row.time,.15);
   if(fatal){assert.ok(row.wreck,'actual native collision/ejection '+label);assert.ok(oracle.nearest(row.wreck)>=R-2e-6,'wreck clears ALL rendered faces '+label);assert.equal(row.hull,60);assert.equal(row.fuel,60);assert.equal(row.air,150);assert.equal(row.events.filter(q=>q.type==='ejected').length,1);}
   else{assert.ok(row.hull<100);assert.equal(row.fuel,0);assert.ok(row.events.some(q=>q.type==='bump'));}cases++;
  }
  f.view.dispose();
 }
 assert.equal(cases,432);
});
