import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verifyXenoReferencePortV251, XENO_REFERENCE_BASELINE_V251 } from './audit-xeno-reference-port-v251.mjs';
import { ENEMY_REFERENCE_VARIANTS_V251 as variants } from '../src/enemy-reference-variants-v251.js';
const read=path=>readFileSync(new URL('../'+path,import.meta.url));
test('current source bytes and new native inputs are anchored to the exact latest-main port',()=>{
  const result=verifyXenoReferencePortV251(read);assert.equal(result.baseline,XENO_REFERENCE_BASELINE_V251);
  assert.equal(result.artisticApprovalTransferred,false);
  for(const path of ['src/xeno-trials-data-v96.js','sw.js']){
    const changed=name=>name===path?Buffer.concat([read(name),Buffer.from('\nUNREVIEWED')]):read(name);
    assert.throws(()=>verifyXenoReferencePortV251(changed),/Unreviewed V251 source/);
  }
  const path=variants[0].path.slice(1);
  assert.throws(()=>verifyXenoReferencePortV251(name=>name===path?Buffer.concat([read(name),Buffer.from('bad')]):read(name)),/Unreviewed V251 new input/);
});
test('the new report records reconstructed art and current scope without transferring old approvals',()=>{
  const report=JSON.parse(read('docs/forge/xeno-trials/reference-variants-v251.json'));
  assert.equal(report.schema,251);assert.equal(report.artistic1to1Approved,false);
  assert.equal(report.variants.length,22);
  assert.deepEqual(new Set(report.variants.map(row=>row.id)),new Set(variants.map(row=>row.id)));
  for(const variant of variants){assert.equal(variant.canonExact,false);assert.equal(variant.reviewStatus,'reconstructed-static-adaptation');}
});
