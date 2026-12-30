import test from 'node:test';
import assert from 'node:assert/strict';
import {CANONICAL_ASSET_SPECS_V180,CANONICAL_ASSET_SPECS_V184,buildCanonicalGlbAsset,validateGlbBinary} from '../src/spee/core/glb-builder.mjs';
import {CASSETTE_TEXTURE_PROFILES,WEATHERING_OVERLAYS,generateCassetteTexturePixels,createCassetteThreeTextures} from '../src/spee/rendering/cassette-textures.mjs';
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

test('all 6 Cassette Futurism procedural PBR texture profiles emit deterministic albedo, roughness, tangent-space normal maps and weathering overlays',()=>{
 assert.equal(CASSETTE_TEXTURE_PROFILES.length,6);
 assert.equal(WEATHERING_OVERLAYS.length,4);
 for(const profile of CASSETTE_TEXTURE_PROFILES){
  const a=generateCassetteTexturePixels(profile,32);
  const b=generateCassetteTexturePixels(profile,32);
  assert.equal(a.albedo.byteLength,32*32*4);
  assert.equal(a.roughness.byteLength,32*32*4);
  assert.equal(a.normal.byteLength,32*32*4);
  assert.deepEqual(a.albedo,b.albedo);
  assert.deepEqual(a.roughness,b.roughness);
  assert.deepEqual(a.normal,b.normal);
  // Z channel of tangent-space normal must remain positive (> 127)
  assert.ok(a.normal[2]>127);
 }
 const clean=generateCassetteTexturePixels('uscm_hull',32,{weathering:'none'});
 for(const w of ['acid_etch','soot_scorch','cryo_frost']){
  const damaged=generateCassetteTexturePixels('uscm_hull',32,{weathering:w});
  assert.notDeepEqual(damaged.albedo,clean.albedo,'weathering '+w+' must alter albedo');
  assert.notDeepEqual(damaged.normal,clean.normal,'weathering '+w+' must alter tangent normal');
 }
 assert.throws(()=>generateCassetteTexturePixels('unknown',32));
 assert.throws(()=>generateCassetteTexturePixels('crt_green',32,{weathering:'lava'}));
 assert.throws(()=>generateCassetteTexturePixels('crt_green',4));
});

test('all 30 V184 GLB assets emit TEXCOORD_0 UVs and attach/dispose albedo+roughness+normal PBR maps in glb-loader',()=>{
 const T=createMockThreeWithTextures();
 assert.equal(Object.keys(CANONICAL_ASSET_SPECS_V180).length,15);
 assert.equal(Object.keys(CANONICAL_ASSET_SPECS_V184).length,30);
 const texCheck=createCassetteThreeTextures(T,'hazard_yellow',32,{weathering:'acid_etch'});
 assert.equal(texCheck.albedoTex.width,32);
 assert.equal(texCheck.normalTex.width,32);
 assert.equal(texCheck.albedoTex.needsUpdate,true);

 for(const id of Object.keys(CANONICAL_ASSET_SPECS_V184)){
  const built=buildCanonicalGlbAsset(id,{weathering:'soot_scorch'});
  const info=validateGlbBinary(built.bytes);
  assert.equal(info.hasUv,true,'missing TEXCOORD_0 for '+id);
  assert.equal(info.weathering,'soot_scorch');
  assert.ok(CASSETTE_TEXTURE_PROFILES.includes(info.textureProfile),'invalid textureProfile for '+id);

  const inst=instantiateCanonicalGlb(T,id,{weathering:'acid_etch'});
  assert.ok(inst.meshes[0].geometry.attributes.uv.array instanceof Float32Array);
  assert.equal(inst.textures.length,3);
  assert.ok(inst.materials[0].map===inst.textures[0]);
  assert.ok(inst.materials[0].roughnessMap===inst.textures[1]);
  assert.ok(inst.materials[0].normalMap===inst.textures[2]);
  assert.equal(inst.meta.weathering,'acid_etch');
  disposeGlbInstance(inst);
  assert.ok(inst.textures.every(tx=>tx.disposed===true));
 }
});

