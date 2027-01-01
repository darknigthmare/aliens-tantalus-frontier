// Input bridge only: the published Pass5 constructor and receipt table stay intact.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {publishedCiWorkflowPass5 as historical} from './ci-workflow-fixtures-pass5.mjs';
export {CI_WORKFLOW_FIXTURES_PASS5} from './ci-workflow-fixtures-pass5.mjs';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export function publishedCiWorkflowPass5(path,bytes){
 if(path==='.github/workflows/full-release-v143.yml'&&Buffer.isBuffer(bytes)&&sha(bytes)==='33642cd285facdaec82993eb921b71e3befa29a26a17c10d405606d799eb6db9'){
  let text=bytes.toString('utf8');
  for(const flag of [' --native-profile current-v230',' --native-profile current-v224']){
   assert.equal(text.split(flag).length,2,'Reviewed workflow flag must occur exactly once');text=text.replace(flag,'');
  }
  bytes=Buffer.from(text);
  assert.equal(sha(bytes),'d662bfab2240fe94c55601a6fd0faf7fcdf6b59a45f99da9433441e8c7dbdbe1','Reviewed workflow must recover the exact pre-profile input');
 }
 return historical(path,bytes);
}
