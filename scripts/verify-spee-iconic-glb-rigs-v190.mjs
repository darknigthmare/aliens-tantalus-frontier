import test from 'node:test';
import assert from 'node:assert/strict';
import {
 CANONICAL_ASSET_SPECS_V184,ICONIC_HIGH_DETAIL_IDS_V190,
 GLTF_ANIMATION_CYCLES,ARTICULATED_RIG_CYCLES_V190,ARTICULATED_SKELETON_SPECS_V190,
 V06_MAX_TRIS_PROP,buildCanonicalGlbAsset,validateGlbBinary
} from '../src/spee/core/glb-builder.mjs';
import {instantiateCanonicalGlb,stepGlbProceduralAnimation,disposeGlbInstance} from '../src/spee/rendering/glb-loader.mjs';

function mockThree(){
 return {
  RepeatWrapping:1000,
  Group:class{
   constructor(){
    this.name='';this.children=[];this.visible=true;
    this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}};
    this.rotation={x:0,y:0,z:0};
    this.scale={set(){}};
   }
   add(c){this.children.push(c);}
  },
  Color:class{constructor(r,g,b){this.r=r;this.g=g;this.b=b;}},
  DataTexture:class{constructor(d,w,h){this.data=d;this.width=w;this.height=h;this.disposed=false;}dispose(){this.disposed=true;}},
  MeshStandardMaterial:class{constructor(o){Object.assign(this,o);this.disposed=false;}dispose(){this.disposed=true;}},
  BufferAttribute:class{constructor(a,s){this.array=a;this.itemSize=s;}},
  BufferGeometry:class{constructor(){this.attributes={};this.index=null;this.disposed=false;}setAttribute(k,v){this.attributes[k]=v;}setIndex(v){this.index=v;}dispose(){this.disposed=true;}},
  Mesh:class{constructor(g,m){this.geometry=g;this.material=m;}}
 };
}

test('All 10 priority iconic GLB 2.0 assets feature multi-part silhouettes (>=120 tris, exact 0 m envelope, V06 budget, 256x256 PBR)',()=>{
 assert.equal(ICONIC_HIGH_DETAIL_IDS_V190.length,10);
 const T=mockThree();
 for(const id of ICONIC_HIGH_DETAIL_IDS_V190){
  const spec=CANONICAL_ASSET_SPECS_V184[id];
  assert.ok(spec,'Missing iconic spec: '+id);
  const built0=buildCanonicalGlbAsset(id,{lod:0});
  const info0=validateGlbBinary(built0.bytes);
  const info1=validateGlbBinary(buildCanonicalGlbAsset(id,{lod:1}).bytes);
  const info2=validateGlbBinary(buildCanonicalGlbAsset(id,{lod:2}).bytes);
  assert.ok(info0.triangles>=120&&info0.triangles<=V06_MAX_TRIS_PROP,`Unexpected tri count ${info0.triangles} for ${id}`);
  assert.ok(info0.triangles>info1.triangles&&info1.triangles>=info2.triangles&&info2.triangles>=12,`Non-monotonic LOD for ${id}`);
  for(let a=0;a<3;a++){
   const span=info0.bounds.max[a]-info0.bounds.min[a];
   assert.ok(Math.abs(span-spec.sizeM[a])<1e-4,`Metric envelope drift on axis ${a} for ${id}: ${span} vs ${spec.sizeM[a]}`);
  }
  const inst=instantiateCanonicalGlb(T,id,{textureSize:256,weathering:'acid_etch'});
  assert.equal(inst.meta.textureSize,256);
  assert.equal(inst.textures.length,3);
  assert.ok(inst.textures.every(tx=>tx.width===256&&tx.height===256));
  disposeGlbInstance(inst);
  assert.ok(inst.textures.every(tx=>tx.disposed===true));
 }
});

test('All 6 articulated glTF 2.0 multi-joint skeletons decode nested Three.js joint trees and animate per joint without breaking V186 defaults',()=>{
 assert.equal(GLTF_ANIMATION_CYCLES.length,4);
 assert.equal(ARTICULATED_RIG_CYCLES_V190.length,5);
 const rigIds=Object.keys(ARTICULATED_SKELETON_SPECS_V190);
 assert.equal(rigIds.length,6);
 const T=mockThree();
 for(const id of rigIds){
  // Non-rigged default keeps V186 2-node animation compatibility
  const flatInfo=validateGlbBinary(buildCanonicalGlbAsset(id,{animation:'turret_sweep'}).bytes);
  assert.equal(flatInfo.rigged,false);
  assert.equal(flatInfo.nodeCount,2);

  // Rigged mode exports multi-joint hierarchy and animates distinct joints
  const riggedGlb=buildCanonicalGlbAsset(id,{rigged:true});
  const rigInfo=validateGlbBinary(riggedGlb.bytes);
  assert.equal(rigInfo.rigged,true);
  assert.ok(rigInfo.nodeCount>=4,`Expected >=4 joints for ${id}, got ${rigInfo.nodeCount}`);
  assert.equal(rigInfo.hasAnimation,true);
  assert.ok(rigInfo.animationChannelCount>=1);

  const inst=instantiateCanonicalGlb(T,id,{rigged:true,textureSize:256});
  assert.equal(inst.meta.rigged,true);
  assert.equal(inst.meta.jointNames.length,rigInfo.nodeCount);
  const step=stepGlbProceduralAnimation(inst,0.85);
  assert.equal(step.applied,true);
  assert.ok(step.joint||Array.isArray(step.joints),`Expected joint animation metadata for ${id}`);
  disposeGlbInstance(inst);
 }
});
