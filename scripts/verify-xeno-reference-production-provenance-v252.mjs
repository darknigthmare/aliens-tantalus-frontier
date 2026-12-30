import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verifyXenoReferenceProductionV252, XENO_REFERENCE_PRODUCTION_BASELINE_V252 } from './audit-xeno-reference-production-v252.mjs';
import { verifyXenoReferencePortV251 } from './audit-xeno-reference-port-v251.mjs';
import { XENO_REFERENCE_ASSETS_V251 as sources } from '../src/xeno-reference-assets-v251.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
test('the V252 live production and exact baseline are pinned independently of historical V251 evidence', () => {
  const result = verifyXenoReferenceProductionV252(read);
  assert.equal(result.baseline, XENO_REFERENCE_PRODUCTION_BASELINE_V252);
  assert.equal(result.historicalApprovalsTransferred, false);
  assert.equal(verifyXenoReferencePortV251(read).artisticApprovalTransferred, false);
  for (const path of ['sw.js', 'src/enemy-reference-variants-v251.js'])
    assert.throws(() => verifyXenoReferenceProductionV252(name => name === path ? Buffer.concat([read(name), Buffer.from('UNREVIEWED')]) : read(name)), /Unreviewed V252 source/);
  for (const path of ['src/xeno-reference-animation-v252.js', `assets/openai/sprites/reference-motion-v252/${sources[0].slug}.png`])
    assert.throws(() => verifyXenoReferenceProductionV252(name => name === path ? Buffer.concat([read(name), Buffer.from('UNREVIEWED')]) : read(name)), /Unreviewed V252 new input/);
});
