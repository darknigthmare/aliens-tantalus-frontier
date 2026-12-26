import test from 'node:test';
import assert from 'node:assert/strict';
import {CANONICAL_ASSET_SPECS_V180,buildCanonicalGlbAsset,validateGlbBinary} from '../src/spee/core/glb-builder.mjs';
import {CASSETTE_TEXTURE_PROFILES,generateCassetteTexturePixels,createCassetteThreeTextures} from '../src/spee/rendering/cassette-textures.mjs';
import {instantiateCanonicalGlb,disposeGlbInstance} from '../src/spee/rendering/glb-loader.mjs';

function createMockThreeWithTextures(){
 return {
  RepeatWrapping:1000,
  Group:class{constructor(){this.children=[];this.position={set(){}};this.rotation={};this.scale={set(){}};}add(c){this.children.push(c);}},
  Color:class{constructor(r,g,b){this.r=r;this.g=g;this.b=b;}},
  DataTexture:class{constructor(data,w,h){this.data=data;this.width=w;this.height=h;this.disposed=false;}dispose(){this.disposed=true;}},
  MeshStandardMaterial:class{constructor(o){Object.assign(this,o);this.disposed=false;}dispose(){this.disposed=true;}},
  BufferAttribute:class{constructor(array,itemSize){this.array=array;this.itemSize=itemSize;}},
  BufferGeometry:class{constructor(){this.attributes={};this.index=null;this.disposed=false;}setAttribute(k,v){this.attributes[k]=v;}setIndex(v){this.index=v;}dispose(){this.disposed=true;}},
  Mesh:class{constructor(geometry,material){this.geometry=geometry;this.material=material;}}
 };
}

test('all 6 Cassette Futurism procedural PBR texture profiles emit deterministic RGBA maps',()=>{
 assert.equal(CASSETTE_TEXTURE_PROFILES.length,6);
 for(const profile of CASSETTE_TEXTURE_PROFILES){
  const a=generateCassetteTexturePixels(profile,32);
  const b=generateCassetteTexturePixels(profile,32);
  assert.equal(a.albedo.byteLength,32*32*4);
  assert.equal(a.roughness.byteLength,32*32*4);
  assert.deepEqual(a.albedo,b.albedo);
  assert.deepEqual(a.roughness,b.roughness);
 }
 assert.throws(()=>generateCassetteTexturePixels('unknown',32));
 assert.throws(()=>generateCassetteTexturePixels('crt_green',4));
});

test('all 15 V180 GLB assets emit TEXCOORD_0 UVs and attach/dispose procedural PBR maps in glb-loader',()=>{
 const T=createMockThreeWithTextures();
 const texCheck=createCassetteThreeTextures(T,'hazard_yellow',32);
 assert.equal(texCheck.albedoTex.width,32);
 assert.equal(texCheck.albedoTex.needsUpdate,true);

 for(const id of Object.keys(CANONICAL_ASSET_SPECS_V180)){
  const built=buildCanonicalGlbAsset(id);
  const info=validateGlbBinary(built.bytes);
  assert.equal(info.hasUv,true,'missing TEXCOORD_0 for '+id);
  assert.ok(CASSETTE_TEXTURE_PROFILES.includes(info.textureProfile),'invalid textureProfile for '+id);

  const inst=instantiateCanonicalGlb(T,id);
  assert.ok(inst.meshes[0].geometry.attributes.uv.array instanceof Float32Array);
  assert.equal(inst.textures.length,2);
  assert.ok(inst.materials[0].map===inst.textures[0]);
  assert.ok(inst.materials[0].roughnessMap===inst.textures[1]);
  disposeGlbInstance(inst);
  assert.ok(inst.textures.every(tx=>tx.disposed===true));
 }
});
