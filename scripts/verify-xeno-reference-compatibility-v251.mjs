import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { stripPostPasse12Links20261205 } from './post-passe12-recovery-20261205.mjs';
import { XENO_TRIALS_FIGHTERS_V96 as live } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_REFERENCE_VARIANTS_V251 as additions } from '../src/enemy-reference-variants-v251.js';
import { XENO_TRIALS_RECRUITS_V230 } from '../src/xeno-trials-recruits-v230.js';
import { BIOFORGE_TERRESTRIAL_ROSTER_V80 as lab } from '../src/bioforge-session-v80.js';
const path='src/xeno-trials-data-v96.js', dataUrl=new URL('../'+path,import.meta.url).href;
const baselineSha='75afd4a57805704c9ee0f523c9bb19cbe37a7ac8e96fd52e8ca493e0ed5bb401';
const source=stripPostPasse12Links20261205(path,readFileSync(new URL('../'+path,import.meta.url)),baselineSha);
assert.equal(createHash('sha256').update(source).digest('hex'),baselineSha);
const query='?reviewed-main-before-reference-v251';
register('data:text/javascript,'+encodeURIComponent(`let data;export function initialize(x){data=x;}
export async function load(url,context,next){return url===data.url?{format:'module',source:data.source,shortCircuit:true}:next(url,context);}`),
 {data:{url:dataUrl+query,source:source.toString('utf8')}});
const baseline=await import(dataUrl+query);

test('current main202 identities, V230 recruits and all22 appended references retain their exact order/contracts',()=>{
  assert.equal(baseline.XENO_TRIALS_FIGHTERS_V96.length,202);assert.equal(live.length,224);
  assert.deepEqual(JSON.parse(JSON.stringify(live.slice(0,202))),JSON.parse(JSON.stringify(baseline.XENO_TRIALS_FIGHTERS_V96)));
  assert.deepEqual(live.slice(189,202).map(f=>f.id),XENO_TRIALS_RECRUITS_V230.map(f=>f.id));
  assert.deepEqual(live.slice(202).map(f=>f.id),additions.map(f=>f.id));
  assert.equal(new Set(live.map(f=>f.id)).size,224);assert.equal(lab.length,384);
  assert.equal(additions.filter(f=>f.sourceSeries===194).length,9);assert.equal(additions.filter(f=>f.sourceSeries===195).length,13);
  for(const f of additions){assert.equal(f.importRevision,251);assert.equal(baseline.getXenoTrialsFighterV96(f.id),null);}
});
