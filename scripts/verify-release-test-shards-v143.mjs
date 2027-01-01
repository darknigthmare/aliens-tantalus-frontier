import {createHash} from 'node:crypto';
import {previousReleaseMatrixInput20270103} from './ci-workflow-current-inputs-20270102.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const runner=fileURLToPath(new URL('./test-release-v143.mjs',import.meta.url));
const workflow=readFileSync(new URL('../.github/workflows/full-release-v143.yml',import.meta.url),'utf8');
const names=['alpha','beta','gamma','delta','epsilon'];
const pathOf=name=>'scripts/verify-fixture-'+name+'.mjs';
const shellQuote=text=>"'"+text.replaceAll("'","'\\''")+"'";
const expectedCases=files=>files.flatMap(file=>[file+'#0',file+'#1']).sort();
function fixtureFile(dir,name,fail=false){
 const file=pathOf(name);
 writeFileSync(join(dir,file),`import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport {appendFileSync} from 'node:fs';\nconst file=${JSON.stringify(file)};\nconst mark=(phase,id)=>appendFileSync(process.env.ATF_FIXTURE_LOG,JSON.stringify({phase,id,shard:process.env.ATF_RELEASE_TEST_SHARD??null})+'\\n');\nmark('loaded',file);\ntest(file+' first',()=>{mark('case',file+'#0');if(${fail})assert.fail('intentional release fixture failure');});\ntest(file+' second',()=>mark('case',file+'#1'));\n`);
 return file;
}
function fixture(t,selected=names){
 const dir=mkdtempSync(join(tmpdir(),'atf-release-shards-'));mkdirSync(join(dir,'scripts'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const files=selected.map(name=>fixtureFile(dir,name));
 const scripts={'test:all':shellQuote(process.execPath)+' '+shellQuote(runner),'test:first':'node --test '+files.slice(0,3).join(' '),'test:overlap':'node --test '+[...files.slice(2),files[0]].join(' '),'qa:separate':'node --test '+pathOf('not-declared')};
 fixtureFile(dir,'not-declared');
 const writePackage=()=>writeFileSync(join(dir,'package.json'),JSON.stringify({type:'module',scripts},null,2)+'\n');writePackage();return{dir,files,scripts,writePackage};
}
function environment(log,shard){
 const env={...process.env,ATF_FIXTURE_LOG:log};
 // The fixture is a fresh Node CLI process, not another worker of this outer test.
 delete env.NODE_TEST_CONTEXT;delete env.ATF_RELEASE_TEST_SHARD;
 if(shard!==undefined)env.ATF_RELEASE_TEST_SHARD=shard;
 return env;
}
function trace(path){return existsSync(path)?readFileSync(path,'utf8').trim().split('\n').filter(Boolean).map(line=>JSON.parse(line)):[];}
function run(f,name,shard){
 const log=join(f.dir,name+'.jsonl');
 // Execute the actual runner, without copying its implementation. Its package
 // and admitted literal test paths come from cwd; import.meta stays the real runner.
 const result=spawnSync(process.execPath,[runner],{cwd:f.dir,env:environment(log,shard),encoding:'utf8',timeout:20000,maxBuffer:1024*1024});
 assert.ifError(result.error);assert.equal(result.signal,null,result.stderr);return{...result,rows:trace(log)};
}
const rowsOf=(r,phase)=>r.rows.filter(q=>q.phase===phase).map(q=>q.id).sort();
function noDuplicates(r){for(const phase of['loaded','case']){const rows=rowsOf(r,phase);assert.equal(rows.length,new Set(rows).size,phase+' executed twice');}}
function coverage(f,prefix){
 const full=run(f,prefix+'-full'),a=run(f,prefix+'-a','1/2'),b=run(f,prefix+'-b','2/2');
 for(const r of[full,a,b]){assert.equal(r.status,0,r.stdout+r.stderr);noDuplicates(r);}
 assert.deepEqual(rowsOf(full,'loaded'),[...f.files].sort());assert.deepEqual(rowsOf(full,'case'),expectedCases(f.files));
 assert.deepEqual([...rowsOf(a,'loaded'),...rowsOf(b,'loaded')].sort(),rowsOf(full,'loaded'));
 assert.deepEqual([...rowsOf(a,'case'),...rowsOf(b,'case')].sort(),rowsOf(full,'case'));
 assert.equal(rowsOf(a,'loaded').filter(file=>rowsOf(b,'loaded').includes(file)).length,0);
 return{full,a,b};
}
test('real default runner and two native Node shards execute the exact declared union, including future declarations',t=>{
 const f=fixture(t);coverage(f,'initial');
 const added=['future-one','future-two'].map(name=>fixtureFile(f.dir,name));f.files.push(...added);
 f.scripts['test:future']='node --test '+[...added,f.files[0]].join(' ');f.writePackage();coverage(f,'future');
});
test('every unsupported shard is rejected before loading a fixture, including an explicit empty value',t=>{
 const f=fixture(t),invalid=['','0/2','3/2','1/3','1/1','01/2','1/02','1/2 ',' 1/2','1/2\n','node-a','undefined'];
 for(const [i,value]of invalid.entries()){const r=run(f,'invalid-'+i,value);assert.notEqual(r.status,0,value);assert.match(r.stderr,/Invalid ATF_RELEASE_TEST_SHARD/);assert.deepEqual(r.rows,[],value);}
 // Validation must precede package collection, not merely fail in a later child.
 const empty={dir:mkdtempSync(join(tmpdir(),'atf-release-shard-empty-'))};t.after(()=>rmSync(empty.dir,{recursive:true,force:true}));const r=run(empty,'invalid-before-package','1/3');assert.notEqual(r.status,0);assert.match(r.stderr,/Invalid ATF_RELEASE_TEST_SHARD/);
});
test('real child test failures propagate from the default runner and the owning shard',t=>{
 const f=fixture(t,['failure']);fixtureFile(f.dir,'failure',true);
 const full=run(f,'failure-full'),a=run(f,'failure-a','1/2'),b=run(f,'failure-b','2/2');assert.notEqual(full.status,0);assert.match(full.stdout+full.stderr,/intentional release fixture failure/);
 assert.equal([a,b].filter(r=>r.status!==0).length,1);assert.deepEqual([...rowsOf(a,'case'),...rowsOf(b,'case')].sort(),expectedCases(f.files));
 for(const r of[a,b])if(r.status!==0)assert.match(r.stdout+r.stderr,/intentional release fixture failure/);
});
function workflowFunction(name){
 const start=workflow.indexOf('          '+name+'() {\n');assert.ok(start>=0,name);const end=workflow.indexOf('\n          }',start);assert.ok(end>start,name);return workflow.slice(start,end+'\n          }'.length).replace(/^ {10}/gm,'');
}
const nodeFunction=()=>workflowFunction('node_lane'),dispatchFunction=()=>workflowFunction('run_lane');
const unusedNative='native_lane() { return 91; }\n';
function workflowLane(f,lane){
 const qa=join(f.dir,'workflow-'+lane);mkdirSync(qa);const log=join(qa,'cases.jsonl'),env={...environment(log),QA_DIR:qa,RELEASE_LANE:lane,npm_config_cache:join(f.dir,'npm-cache'),npm_config_update_notifier:'false'};
 // The native sentinel is unused. npm and the release runner are real;
 // the fixture package points test:all at the actual runner, without copying it.
 const result=spawnSync('bash',['-c',nodeFunction()+'\n'+dispatchFunction()+'\n'+unusedNative+'\nrun_lane "$RELEASE_LANE"'],{cwd:f.dir,env,encoding:'utf8',timeout:20000,maxBuffer:1024*1024});assert.ifError(result.error);return{...result,rows:trace(log),qa};
}
test('actual workflow Node lane dispatch uses the same runner with exact 1/2 and 2/2 environments',t=>{
 const f=fixture(t),a=workflowLane(f,'node-a'),b=workflowLane(f,'node-b');
 for(const [r,lane,shard]of[[a,'node-a','1/2'],[b,'node-b','2/2']]){assert.equal(r.status,0,r.stdout+r.stderr);assert.ok(r.rows.length);assert.ok(r.rows.every(q=>q.shard===shard));assert.equal(readFileSync(join(r.qa,lane+'-exit.txt'),'utf8'),'0\n');noDuplicates(r);}
 assert.deepEqual([...rowsOf(a,'case'),...rowsOf(b,'case')].sort(),expectedCases(f.files));assert.equal(rowsOf(a,'loaded').filter(file=>rowsOf(b,'loaded').includes(file)).length,0);
 const unknown=workflowLane(f,'unknown');assert.equal(unknown.status,1,unknown.stdout+unknown.stderr);assert.deepEqual(unknown.rows,[]);assert.match(unknown.stdout,/Unknown release lane/);
});
test('actual workflow pipelines retain a failing shard status and still execute the other shard',t=>{
 const f=fixture(t);fixtureFile(f.dir,'alpha',true);const a=workflowLane(f,'node-a'),b=workflowLane(f,'node-b');assert.equal([a,b].filter(r=>r.status!==0).length,1);
 for(const [r,lane]of[[a,'node-a'],[b,'node-b']]){assert.equal(Number(readFileSync(join(r.qa,lane+'-exit.txt'),'utf8')),r.status);noDuplicates(r);if(r.status!==0)assert.match(r.stdout+r.stderr,/intentional release fixture failure/);}
 assert.deepEqual([...rowsOf(a,'case'),...rowsOf(b,'case')].sort(),expectedCases(f.files));
});
test('three-lane matrix retains strict gate, unknown-lane rejection and original resource limits',()=>{
 assert.match(workflow,/lane: \[node-a, node-b, native\]/);assert.match(workflow,/node-version: '22'/);assert.match(workflow,/permissions:\n  contents: read/);assert.deepEqual([...workflow.matchAll(/^    timeout-minutes: (\d+)$/gm)].map(q=>Number(q[1])),[45,45]);assert.doesNotMatch(workflow,/continue-on-error/);assert.equal((workflow.match(/npm run test:all/g)||[]).length,1);
 const guard=workflow.match(/          case "\$RELEASE_LANE" in\n[\s\S]*?          esac/)?.[0].replace(/^ {10}/gm,'');assert.ok(guard);for(const lane of['node-a','node-b','native','unknown','']){const r=spawnSync('bash',['-c',guard],{env:{...process.env,RELEASE_LANE:lane},encoding:'utf8'});assert.equal(r.status,['node-a','node-b','native'].includes(lane)?0:1,r.stdout+r.stderr);}
 const job=workflow.slice(workflow.indexOf('\n  release:\n')),gate=job.match(/        run: \|\n([\s\S]*)$/)?.[1].replace(/^ {10}/gm,'');assert.ok(gate);assert.match(job,/if: always\(\)/);assert.match(job,/needs: \[release_lanes\]/);assert.match(job,/needs\.release_lanes\.result/);
 for(const status of['success','failure','cancelled','skipped','unknown','']){const r=spawnSync('bash',['-c',gate],{env:{...process.env,RELEASE_LANES_RESULT:status},encoding:'utf8'});assert.equal(r.status,status==='success'?0:1,r.stdout+r.stderr);}
});

test('earlier matrix reader accepts only its exact reviewed inputs and rejects mutated current bytes',()=>{
 const bytes=Buffer.from(workflow),sha=b=>createHash('sha256').update(b).digest('hex'),previous=previousReleaseMatrixInput20270103(bytes);
 assert.equal(sha(bytes),"c503898bf3deaa2da107ac35a4393c0cb9ff62a036bafa40891878328f773642");assert.equal(sha(previous),"c618a1b10cbeed3d5b68558301e0a83c0ec1b249db1417b01be3a9dc42618c76");
 assert.deepEqual(previousReleaseMatrixInput20270103(previous),previous);
 for(const at of[0,Math.floor(bytes.length/2),bytes.length-1]){const changed=Buffer.from(bytes);changed[at]^=1;assert.throws(()=>previousReleaseMatrixInput20270103(changed),/Unreviewed/);}
 assert.throws(()=>previousReleaseMatrixInput20270103(Buffer.concat([bytes,Buffer.from('\n')])),/Unreviewed/);
 assert.throws(()=>previousReleaseMatrixInput20270103(workflow),/source bytes/);
});
