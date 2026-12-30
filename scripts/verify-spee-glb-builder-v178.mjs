import test from 'node:test';
import assert from 'node:assert/strict';
import {GLB_MAGIC,GLB_VERSION,V06_MAX_TRIS_PROP,CANONICAL_ASSET_SPECS_V178,buildCanonicalGlbAsset,validateGlbBinary} from '../src/spee/core/glb-builder.mjs';

test('all 5 canonical V178 Cassette Futurism assets emit valid 4-byte-aligned GLB 2.0 buffers within V06 budgets',()=>{
 const ids=Object.keys(CANONICAL_ASSET_SPECS_V178);
 assert.deepEqual(ids,['hh-bulkhead-5m','uscm-airlock-door','vesta6-crt-console','m314-motion-tracker','uscm-cargo-crate']);
 for(const id of ids){
  const spec=CANONICAL_ASSET_SPECS_V178[id];
  const built=buildCanonicalGlbAsset(id);
  assert.ok(built.bytes instanceof Uint8Array);
  assert.equal(built.bytes.byteLength%4,0);
  assert.ok(built.triangles>0&&built.triangles<=V06_MAX_TRIS_PROP);
  assert.equal(built.gltf.asset.version,'2.0');
  assert.equal(built.gltf.materials[0].pbrMetallicRoughness.metallicFactor,spec.metallic);
  assert.equal(built.gltf.materials[0].pbrMetallicRoughness.roughnessFactor,spec.roughness);

  // Metric 1:1 bounds check: width / height / depth match spec.sizeM closely
  const width=built.bounds.max[0]-built.bounds.min[0];
  const height=built.bounds.max[1]-built.bounds.min[1];
  const depth=built.bounds.max[2]-built.bounds.min[2];
  assert.ok(Math.abs(width-spec.sizeM[0])<=0.1,'width mismatch for '+id);
  assert.ok(Math.abs(height-spec.sizeM[1])<=0.05,'height mismatch for '+id);
  assert.ok(depth>=spec.sizeM[2]-0.05,'depth mismatch for '+id);

  // Deterministic binary output on repeated build
  const rebuilt=buildCanonicalGlbAsset(id);
  assert.deepEqual(built.bytes,rebuilt.bytes);

  // Spec validator check
  const check=validateGlbBinary(built.bytes);
  assert.equal(check.ok,true);
  assert.equal(check.version,GLB_VERSION);
  assert.equal(check.assetId,id);
  assert.equal(check.triangles,built.triangles);
 }
});

test('GLB builder and validator reject unknown asset IDs and corrupted binary headers',()=>{
 assert.throws(()=>buildCanonicalGlbAsset('unknown-prop'));
 assert.throws(()=>validateGlbBinary(new Uint8Array(8)));
 const valid=buildCanonicalGlbAsset('m314-motion-tracker').bytes;
 const badMagic=new Uint8Array(valid);
 new DataView(badMagic.buffer).setUint32(0,0x12345678,true);
 assert.throws(()=>validateGlbBinary(badMagic));
 const badVer=new Uint8Array(valid);
 new DataView(badVer.buffer).setUint32(4,1,true);
 assert.throws(()=>validateGlbBinary(badVer));
 assert.equal(GLB_MAGIC,0x46546C67);
});
