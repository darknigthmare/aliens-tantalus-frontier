import test from 'node:test';
import assert from 'node:assert/strict';
import {CANONICAL_ASSET_SPECS_V180,V06_MAX_TRIS_PROP,buildCanonicalGlbAsset,validateGlbBinary} from '../src/spee/core/glb-builder.mjs';
import {parseGlbToThreeGroup,instantiateCanonicalGlb,disposeGlbInstance} from '../src/spee/rendering/glb-loader.mjs';

function createMockThree(){
 return {
  Group:class{constructor(){this.children=[];this.position={set(){}};this.rotation={};this.scale={set(){}};}add(c){this.children.push(c);}},
  Color:class{constructor(r,g,b){this.r=r;this.g=g;this.b=b;}setHex(h){this.hex=h;}},
  MeshStandardMaterial:class{constructor(o){Object.assign(this,o);this.disposed=false;}dispose(){this.disposed=true;}},
  BufferAttribute:class{constructor(array,itemSize){this.array=array;this.itemSize=itemSize;}},
  BufferGeometry:class{constructor(){this.attributes={};this.index=null;this.disposed=false;}setAttribute(k,v){this.attributes[k]=v;}setIndex(v){this.index=v;}dispose(){this.disposed=true;}},
  Mesh:class{constructor(geometry,material){this.geometry=geometry;this.material=material;}}
 };
}

test('all 15 V180 canonical Cassette Futurism assets emit valid metric GLB 2.0 buffers under V06 budget and decode into Three.js meshes',()=>{
 const ids=Object.keys(CANONICAL_ASSET_SPECS_V180);
 assert.equal(ids.length,15);
 const T=createMockThree();
 for(const id of ids){
  const spec=CANONICAL_ASSET_SPECS_V180[id];
  const built=buildCanonicalGlbAsset(id);
  const info=validateGlbBinary(built.bytes);
  assert.equal(info.ok,true);
  assert.equal(info.assetId,id);
  assert.ok(info.triangles>0&&info.triangles<=V06_MAX_TRIS_PROP);
  // Metric 1:1 span verification
  const w=built.bounds.max[0]-built.bounds.min[0];
  const h=built.bounds.max[1]-built.bounds.min[1];
  const d=built.bounds.max[2]-built.bounds.min[2];
  assert.ok(Math.abs(w-spec.sizeM[0])<=0.15,'width mismatch '+id);
  assert.ok(Math.abs(h-spec.sizeM[1])<=0.1,'height mismatch '+id);
  assert.ok(d>=spec.sizeM[2]-0.1,'depth mismatch '+id);

  // Real binary decode into Three.js Group/BufferGeometry/MeshStandardMaterial
  const inst=instantiateCanonicalGlb(T,id,{emissive:0x112233,emissiveIntensity:0.3});
  assert.equal(inst.group.name,id);
  assert.equal(inst.meshes.length,1);
  const geo=inst.meshes[0].geometry;
  assert.ok(geo.attributes.position.array instanceof Float32Array);
  assert.ok(geo.attributes.normal.array instanceof Float32Array);
  assert.ok(geo.index.array instanceof Uint16Array);
  assert.equal(geo.index.array.length,built.triangles*3);
  assert.equal(inst.materials[0].metalness,spec.metallic);
  assert.equal(inst.materials[0].roughness,spec.roughness);

  disposeGlbInstance(inst);
  assert.equal(geo.disposed,true);
  assert.equal(inst.materials[0].disposed,true);
 }
});

test('parseGlbToThreeGroup rejects invalid GLB binary payloads',()=>{
 const T=createMockThree();
 assert.throws(()=>parseGlbToThreeGroup(T,new Uint8Array(12)));
 assert.throws(()=>instantiateCanonicalGlb(T,'non-existent-glb'));
});
