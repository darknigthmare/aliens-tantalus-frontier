import {previousReleaseMatrixInput20270103} from './ci-workflow-current-inputs-20270102.mjs';
/** Controller/receipt contract tests. Browser reports below are disclosed
 * synthetic doubles; none of these assertions is a native gameplay receipt. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync,execFileSync} from 'node:child_process';

const root=resolve(new URL('..',import.meta.url).pathname);
const workflow=readFileSync(join(root,'.github/workflows/non-forge-regression-v163.yml'),'utf8');
const branch=workflow.match(/^            weapons-reloads\)[\s\S]*?^              ;;/m)?.[0];
assert.ok(branch,'Missing actual weapons-reloads workflow branch');
const groups=[...branch.matchAll(/qa-reload-branches-v163\.py[^\n]*?--feeds ([a-z -]+?) --output/g)].map(x=>x[1].trim().split(/\s+/));
const source='a'.repeat(40),identity={sourceCommit:source,buildId:'143.0.0+aaaaaaaaaaaa',buildInfoSha256:'b'.repeat(64)};
const feeds=['box','drum','tank','tube','single','cell','cylinder','belt'];
const loads=['tactical','empty'],results=['normal','success','perfect','failed'];
function receipt(selected){
  const cases=[];
  for(const feed of selected)for(const load of loads)for(const result of results)
    cases.push({id:`${feed}-${load}-${result}-try1`,scope:'matrix',feed,load,requested:result,actual:result,accepted:true});
  const probes=selected.includes('single')?['normal','perfect']:[];
  for(const result of probes)cases.push({id:`single-native-empty-${result}-try1`,scope:'native-single-empty',feed:'single-native',load:'empty',requested:result,actual:result,accepted:true});
  return{status:'passed',stage:'after',identityBefore:{...identity},identityAfter:{...identity},pageErrors:[],httpErrors:[],requestFailures:[],
    requestedMatrix:{feeds:selected,loads,results},nativeSingleProbeResults:probes,cases,
    checks:['synthetic positive fixture'],captures:[{file:'synthetic-fixture.png'}],
    nativeResumes:Object.fromEntries(selected.filter(x=>['box','tank'].includes(x)).map(x=>[x,{saved:{},resumed:{}}]))};
}
const fixtureReports=()=>groups.map(receipt);

test('the actual workflow partitions every current pilot feed, load and timing without widening the job budget',()=>{
  assert.equal(groups.length,2);assert.equal(new Set(groups.flat()).size,8);assert.deepEqual(groups.flat().sort(),[...feeds].sort());
  assert.match(workflow,/^    timeout-minutes: 55$/m);
  assert.match(workflow,/^  contents: read$/m);
  const data=JSON.parse(execFileSync('python3',['-B','-c',String.raw`
import ast,json,sys
tree=ast.parse(open(sys.argv[1]).read());out={}
for node in tree.body:
 if isinstance(node,ast.Expr) and isinstance(node.value,ast.Call):
  c=node.value
  if isinstance(c.func,ast.Attribute) and c.func.attr=='add_argument' and c.args and isinstance(c.args[0],ast.Constant) and c.args[0].value in ['--feeds','--loads','--results']:
   out[c.args[0].value]={k.arg:ast.literal_eval(k.value) for k in c.keywords if k.arg in ['default','choices']}
print(json.dumps(out))
`,join(root,'scripts/qa-reload-branches-v163.py')],{encoding:'utf8'}));
  for(const [name,expected]of [['--feeds',feeds],['--loads',loads],['--results',results]]){
    assert.deepEqual([...data[name].choices].sort(),[...expected].sort());assert.deepEqual([...data[name].default].sort(),[...expected].sort());
  }
});

test('the real coverage verifier rejects incomplete, duplicated, foreign or over-budget receipt doubles',()=>{
  const base=fixtureReports();
  const variants=[base];
  const mutate=fn=>{const x=structuredClone(base);fn(x);variants.push(x);};
  mutate(x=>x[0].cases.pop());
  mutate(x=>x[0].cases.push({...x[0].cases[0],id:'duplicate-accepted'}));
  mutate(x=>x[1].requestedMatrix.feeds[0]=x[0].requestedMatrix.feeds[0]);
  mutate(x=>x[1].identityAfter.sourceCommit='c'.repeat(40));
  mutate(x=>{x[1].identityBefore.buildId='different';x[1].identityAfter.buildId='different';});
  mutate(x=>x[0].stage='before');
  mutate(x=>x[0].nativeSingleProbeResults=[]);
  mutate(x=>delete x[0].nativeResumes.tank);
  mutate(x=>x[1].httpErrors.push({status:404}));
  mutate(x=>x[1].requestedMatrix.results.pop());
  mutate(x=>x[0].cases[0].actual='failed');
  mutate(x=>x.push(structuredClone(x[0])));
  mutate(x=>{const row=x[0].cases[0];for(let i=0;i<4;i++)x[0].cases.unshift({...row,id:'retained-miss-'+i,accepted:false,actual:'success'});});
  const allowedMiss=structuredClone(base);allowedMiss[0].cases.unshift({...allowedMiss[0].cases[0],id:'retained-miss',accepted:false,actual:'success'});variants.push(allowedMiss);
  const reports=JSON.parse(execFileSync('python3',['-B','-c',String.raw`
import importlib.util,json,sys
s=importlib.util.spec_from_file_location('actual_coverage',sys.argv[1]);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);out=[]
for reports in json.loads(sys.stdin.read()):
 try:out.append(m.verify_reload_coverage(reports,sys.argv[2]))
 except (ValueError,TypeError,KeyError):out.append(False)
print(json.dumps(out))
`,join(root,'scripts/verify-reload-ci-coverage-pass5.py'),source],{input:JSON.stringify(variants),encoding:'utf8',maxBuffer:2**20}));
  assert.equal(reports[0].matrixCells,64);assert.equal(reports[0].nativeSingleEmptyProbes,2);
  assert.deepEqual(reports.slice(1,-1),Array(variants.length-2).fill(false));
  assert.equal(reports.at(-1).timingAttempts,67);assert.equal(reports.at(-1).acceptedObservations,66);
});

for(const fail of ['', 'reloads-a','reloads-b'])test('actual shell branch starts both shards, waits for both and propagates '+(fail||'no')+' failure',()=>{
  const temp=mkdtempSync(join(tmpdir(),'atf-reload-ci-'));
  try{
    const stub=join(temp,'browser-double.mjs'),inputs=join(temp,'receipt-doubles.json'),events=join(temp,'events.jsonl');
    writeFileSync(inputs,JSON.stringify(fixtureReports()));
    writeFileSync(stub,String.raw`
import{readFileSync,writeFileSync,appendFileSync,mkdirSync,existsSync}from'node:fs';import{join,basename}from'node:path';import{spawnSync}from'node:child_process';
const args=process.argv.slice(2);if(args[0]==='-B')args.shift();const script=args.shift(),value=k=>args[args.indexOf(k)+1];
appendFileSync(process.env.QA_EVENTS,JSON.stringify({script,args})+'\n');
if(script==='scripts/qa-reload-branches-v163.py'){
 const output=value('--output'),label=basename(output),other=label==='reloads-a'?'reloads-b':'reloads-a';mkdirSync(output,{recursive:true});writeFileSync(join(process.env.RUNNER_TEMP,label+'.started'),'started');
 const end=Date.now()+2500;while(!existsSync(join(process.env.RUNNER_TEMP,other+'.started'))&&Date.now()<end)await new Promise(r=>setTimeout(r,5));
 if(!existsSync(join(process.env.RUNNER_TEMP,other+'.started')))throw Error('Second shard never started concurrently');
 const fixtures=JSON.parse(readFileSync(process.env.QA_INPUTS)),selected=args.slice(args.indexOf('--feeds')+1,args.indexOf('--output'));
 const data=fixtures.find(x=>JSON.stringify(x.requestedMatrix.feeds)===JSON.stringify(selected));if(!data)throw Error('Unknown actual feed partition');
 if(label===process.env.QA_FAIL_GROUP)data.status='failed';writeFileSync(join(output,'report.json'),JSON.stringify(data));writeFileSync(join(process.env.RUNNER_TEMP,label+'.done'),'done');if(data.status!=='passed')process.exit(7);
}else if(script==='scripts/verify-reload-ci-coverage-pass5.py'){
 if(!['reloads-a','reloads-b'].every(x=>existsSync(join(process.env.RUNNER_TEMP,x+'.done'))))throw Error('Coverage ran before both shards finished');
 const r=spawnSync('python3',['-B',script,...args],{encoding:'utf8'});process.stdout.write(r.stdout);process.stderr.write(r.stderr);process.exit(r.status??1);
}else if(script==='scripts/qa-title-compositions-v163.py'){
 if(!['reloads-a','reloads-b'].every(x=>existsSync(join(process.env.RUNNER_TEMP,x+'.done'))))throw Error('Title ran before native shard waits');
}else throw Error('Unexpected browser command: '+script);
`);
    mkdirSync(join(temp,'atf-gameplay-v163'));
    const script=`set -e -o pipefail\npython(){ "$QA_NODE" "$QA_STUB" "$@"; }\nannotate_failure(){ :; }\nstatus=0\ncase "$WORKSTREAM" in\n${branch}\nesac\nexit "$status"\n`;
    const run=spawnSync('bash',['-c',script],{cwd:root,env:{...process.env,PYTHONDONTWRITEBYTECODE:'1',WORKSTREAM:'weapons-reloads',RUNNER_TEMP:temp,
      ATF_BASE_URL:'http://127.0.0.1:4173',source_head:source,QA_NODE:process.execPath,QA_STUB:stub,QA_INPUTS:inputs,QA_EVENTS:events,QA_FAIL_GROUP:fail},encoding:'utf8',timeout:12000});
    assert.equal(run.status,fail?1:0,run.stderr+'\n'+run.stdout);
    const summary=JSON.parse(readFileSync(join(temp,'atf-gameplay-v163/reload-coverage.json'),'utf8'));
    assert.equal(summary.status,fail?'failed':'passed');
    if(!fail){assert.equal(summary.matrixCells,64);assert.equal(summary.nativeSingleEmptyProbes,2);assert.deepEqual(summary.nativeResumes,['box','tank']);}
    const calls=readFileSync(events,'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(calls.filter(x=>x.script==='scripts/qa-reload-branches-v163.py').length,2);
    assert.equal(calls.at(-1).script,'scripts/verify-reload-ci-coverage-pass5.py');
    assert.equal(calls.some(x=>x.script==='scripts/qa-title-compositions-v163.py'),false,'Title runs on its separate runner');
  }finally{rmSync(temp,{recursive:true,force:true});}
});


// The two matrix jobs run on separate GitHub runners. These tests execute the
// real lane shell in separate temporary directories with declared driver and
// HTTP doubles; they are not native gameplay or hosted-runner observations.
const fullWorkflow=previousReleaseMatrixInput20270103(readFileSync(join(root,'.github/workflows/full-release-v143.yml'))).toString('utf8');
const fullRun=fullWorkflow.split('      - name: Run isolated release lane\n')[1]?.split('      - name: Retain results without distributing private documents\n')[0]?.split('        run: |\n')[1]?.split('\n').map(line=>line.startsWith('          ')?line.slice(10):line).join('\n');
const gateRun=fullWorkflow.split('      - name: Require both isolated release lanes\n')[1]?.split('        run: |\n')[1]?.split('\n').map(line=>line.startsWith('          ')?line.slice(10):line).join('\n');
assert.ok(fullRun,'Missing actual isolated release lane');assert.ok(gateRun,'Missing actual release gate');
const nativeCommands=fullRun.split('\n').filter(line=>/(?:python |node )scripts\/qa-/.test(line)).map(line=>line.trim());
const nativeScripts=[...fullRun.matchAll(/(?:python |node )(scripts\/qa-[\w-]+\.(?:py|mjs))/g)].map(x=>x[1]);
const fixtureSource='a'.repeat(40);
function releaseHarness(temp,lane,fail='',hold='',mutate=''){
  const stub=join(temp,'driver-double.mjs'),events=join(temp,'events.jsonl');
  mkdirSync(join(temp,'dist'));mkdirSync(join(temp,'atf-release-qa'));
  writeFileSync(join(temp,'dist/build-info.json'),JSON.stringify({sourceCommit:fixtureSource,buildId:'synthetic-fixture'}));
  writeFileSync(stub,String.raw`
import{writeFileSync,readFileSync,appendFileSync,existsSync}from'node:fs';import{join}from'node:path';
const [kind,...args]=process.argv.slice(2),dir=process.env.RUNNER_TEMP,events=join(dir,'events.jsonl');
appendFileSync(events,JSON.stringify({kind,args})+'\n');
const mark=name=>writeFileSync(join(dir,name),String(process.pid));
const hold=()=>new Promise(()=>setInterval(()=>{},100));
const mutate=()=>{if(process.env.QA_MUTATE==='build')appendFileSync(join(dir,'dist/build-info.json'),' ');};
if(kind==='npm'){
 mark('node.started');if(process.env.QA_HOLD==='cancel')await hold();mutate();
 process.exit(process.env.QA_FAIL==='node'||process.env.QA_FAIL==='both'?7:0);
}else if(kind==='curl')process.stdout.write(readFileSync(join(dir,'dist/build-info.json')));
else if(kind==='python'&&args[0]==='-c')console.log('/synthetic/chromium');
else if(kind==='python'&&args[0]==='-m'){
 mark('server.started');process.on('SIGTERM',()=>{mark('server.exited');process.exit(0);});await hold();
}else{
 const script=args[0];
 if(script==='scripts/qa-service-worker-v143.py')mark('native.started');
 if(process.env.QA_HOLD==='cancel'&&script==='scripts/qa-forge-playtest-checkpoint-v157.py'){mark('native.held');await hold();}
 if(script==='scripts/qa-xeno-trials-capture-reception-v158.py'){mark('native-last');mutate();}
 if(script==='scripts/qa-xeno-trials-v145.py'&&(process.env.QA_FAIL==='native'||process.env.QA_FAIL==='both'))process.exit(9);
}
`);
  mkdirSync(join(temp,'bin'));
  for(const name of ['npm','python','curl'])writeFileSync(join(temp,'bin',name),`#!/bin/bash\nexec "${process.execPath}" "$QA_STUB" ${name} "$@"\n`,{mode:0o755});
  writeFileSync(join(temp,'bin','git'),`#!/bin/bash\nif [[ "$QA_MUTATE" == git && -e "$RUNNER_TEMP/node.started" ]]; then exit 9; fi\nprintf '%s\\n' '${fixtureSource}'\n`,{mode:0o755});
  writeFileSync(join(temp,'bin','node'),`#!/bin/bash\nif [[ "$1" == scripts/qa-* ]]; then exec "${process.execPath}" "$QA_STUB" node "$@"; else exec "${process.execPath}" "$@"; fi\n`,{mode:0o755});
  return{script:`export PATH="${join(temp,'bin')}:$PATH"\n`+fullRun,events,options:{cwd:temp,env:{...process.env,RUNNER_TEMP:temp,RELEASE_LANE:lane,QA_STUB:stub,QA_FAIL:fail,QA_HOLD:hold,QA_MUTATE:mutate,PYTHONDONTWRITEBYTECODE:'1'},encoding:'utf8'}};
}
function releaseGate(result){return spawnSync('bash',['-c',gateRun],{env:{...process.env,RELEASE_LANES_RESULT:result},encoding:'utf8'});}
async function startRelease(h){
  const {spawn}=await import('node:child_process');
  const child=spawn('bash',['-c',h.script],{...h.options,stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',data=>{output+=data;});child.stderr.on('data',data=>{output+=data;});
  const done=new Promise((ok,fail)=>{child.once('error',fail);child.once('exit',(code,signal)=>ok({code,signal,output}));});
  return{child,done};
}
async function waitReleaseFile(path,budget=5000){
  const {existsSync}=await import('node:fs');const end=Date.now()+budget;
  while(!existsSync(path)&&Date.now()<end)await new Promise(r=>setTimeout(r,10));
  assert.ok(existsSync(path),'Missing synthetic child marker: '+path);
}
async function assertReleasePidStopped(path){
  const pid=Number(readFileSync(path));let alive=true;
  for(let i=0;i<100;i++){try{process.kill(pid,0);if(readFileSync('/proc/'+pid+'/stat','utf8').split(' ')[2]==='Z'){alive=false;break;}}catch{alive=false;break;}await new Promise(r=>setTimeout(r,10));}
  assert.equal(alive,false,'Child survived cancellation: '+path);
}
test('release matrix preserves exact native commands, setup, credentials and45-minute lane budgets',async()=>{
  const {createHash}=await import('node:crypto'),sha=text=>createHash('sha256').update(text).digest('hex');
  assert.equal(nativeScripts.length,27);assert.equal(new Set(nativeScripts).size,27);
  assert.equal(sha(nativeCommands.join('\n')),'db4692676473d0e6239bcc7d66caa6214d3a915a185e8d118a50ed1ede41842f','Every original native command, argument and failure handler remains exact');
  const setup=fullWorkflow.split('    steps:\n')[1].split('      - name: Run isolated release lane\n')[0];
  assert.equal(sha(setup),'eda4e1431047c6c5ea9a02215220f005d8f2a1bed74abff57aa01d4f4afa9d2e','Each matrix lane keeps the complete original setup/build/browser toolchain');
  assert.equal(sha(fullWorkflow.split('jobs:\n')[0]),'7f6e6e2df256ed4d5897d23530a03bedb45fc8375d60fb35b4696d6004010816','Triggers, read-only permission and workflow cancellation remain exact');
  assert.match(fullWorkflow,/^  release_lanes:\n    name: release \(\$\{\{ matrix\.lane \}\}\)\n    strategy:\n      fail-fast: false\n      matrix:\n        lane: \[node, native\]\n/m);
  assert.match(fullWorkflow,/^      RELEASE_LANE: \$\{\{ matrix\.lane \}\}$/m);
  assert.match(fullWorkflow,/^  release:\n    if: always\(\)\n    needs: \[release_lanes\]\n    runs-on: ubuntu-24\.04\n    timeout-minutes: 45\n/m);
  assert.match(fullWorkflow,/RELEASE_LANES_RESULT: \$\{\{ needs\.release_lanes\.result \}\}/);
  assert.deepEqual([...fullWorkflow.matchAll(/^    timeout-minutes: (\d+)$/gm)].map(x=>Number(x[1])),[45,45]);
  assert.equal((fullRun.match(/npm run test:all/g)||[]).length,1);assert.doesNotMatch(fullWorkflow,/continue-on-error/);
  assert.match(fullWorkflow,/if: always\(\)[\s\S]*name: full-release-evidence-\$\{\{ matrix\.lane \}\}[\s\S]*retention-days: 7/);
  assert.match(readFileSync(join(root,'scripts/test-release-v143.mjs'),'utf8'),/\['--test', '--test-concurrency=2', \.\.\.files\]/);
});
for(const fail of ['', 'node','native','both'])test('release isolated runners retain complete results when '+(fail||'neither')+' fails',async()=>{
  const temps=Object.fromEntries(['node','native'].map(lane=>[lane,mkdtempSync(join(tmpdir(),'atf-isolated-'+lane+'-'))]));
  try{
    const h=Object.fromEntries(['node','native'].map(lane=>[lane,releaseHarness(temps[lane],lane,fail)]));
    const children=await Promise.all(['node','native'].map(lane=>startRelease(h[lane]))),results=await Promise.all(children.map(x=>x.done));
    for(const[lane,index]of [['node',0],['native',1]]){
      const failed=fail===lane||fail==='both',run=results[index];assert.equal(run.code,failed?1:0,run.output);
      const summary=JSON.parse(readFileSync(join(temps[lane],'atf-release-qa/orchestration.json')));
      assert.equal(summary.lane,lane);assert.equal(summary.exit,failed?(lane==='node'?7:1):0);assert.equal(summary.identity,0);
      assert.equal(Number(readFileSync(join(temps[lane],'atf-release-qa/'+lane+'-exit.txt'))),summary.exit);
      const calls=readFileSync(h[lane].events,'utf8').trim().split('\n').map(JSON.parse);
      const qa=calls.filter(x=>/^scripts\/qa-/.test(x.args[0]||''));
      assert.deepEqual(qa.map(x=>x.args[0]),lane==='native'?nativeScripts:[]);
      assert.deepEqual(calls.filter(x=>x.kind==='npm').map(x=>x.args),lane==='node'?[['run','test:all']]:[]);
    }
    assert.ok(readFileSync(join(temps.native,'server.exited'),'utf8'));
    assert.equal(releaseGate(results.every(x=>x.code===0)?'success':'failure').status,fail?1:0);
  }finally{for(const temp of Object.values(temps))rmSync(temp,{recursive:true,force:true});}
});
test('release isolated cancellation stops owned groups and cannot cancel the sibling runner or pass the gate',async()=>{
  const temps=Object.fromEntries(['node','native'].map(lane=>[lane,mkdtempSync(join(tmpdir(),'atf-isolated-cancel-'+lane+'-'))]));
  const children=[];
  try{
    for(const lane of ['node','native'])children.push(await startRelease(releaseHarness(temps[lane],lane,'','cancel')));
    await Promise.all([waitReleaseFile(join(temps.node,'node.started')),waitReleaseFile(join(temps.native,'native.held'))]);
    children[0].child.kill('SIGTERM');assert.equal((await children[0].done).code,143);
    assert.equal(children[1].child.exitCode,null,'One runner cancellation never discards sibling evidence');
    process.kill(Number(readFileSync(join(temps.native,'server.started'))),0);
    assert.equal(releaseGate('cancelled').status,1);
    children[1].child.kill('SIGTERM');assert.equal((await children[1].done).code,143);
    for(const lane of ['node','native']){
      assert.deepEqual(JSON.parse(readFileSync(join(temps[lane],'atf-release-qa/orchestration.json'))),{lane,status:'cancelled'});
      for(const name of lane==='node'?['node.started']:['server.started','native.held'])await assertReleasePidStopped(join(temps[lane],name));
    }
  }finally{for(const{child}of children)if(child.exitCode===null)child.kill('SIGTERM');for(const temp of Object.values(temps))rmSync(temp,{recursive:true,force:true});}
});
test('release gate refuses failure, cancellation, skipped, missing or unexpected matrix results',()=>{
  for(const result of ['failure','cancelled','skipped','','unknown'])assert.equal(releaseGate(result).status,1,result);
  assert.equal(releaseGate('success').status,0);
});
for(const[lane,mutate]of [['node','build'],['native','build'],['node','git']])test('release isolated identity guard refuses '+mutate+' mutation in '+lane,()=>{
  const temp=mkdtempSync(join(tmpdir(),'atf-isolated-identity-'));
  try{
    const h=releaseHarness(temp,lane,'','',mutate),run=spawnSync('bash',['-c',h.script],{...h.options,timeout:15000});
    assert.equal(run.status,1,run.stderr+'\n'+run.stdout);
    assert.equal(JSON.parse(readFileSync(join(temp,'atf-release-qa/orchestration.json'))).identity,1);
  }finally{rmSync(temp,{recursive:true,force:true});}
});
test('release isolated runner refuses an unlisted lane before any QA child starts',()=>{
  const temp=mkdtempSync(join(tmpdir(),'atf-isolated-unknown-'));
  try{const h=releaseHarness(temp,'unexpected'),run=spawnSync('bash',['-c',h.script],{...h.options,timeout:5000});assert.equal(run.status,1);assert.match(run.stdout,/Unknown release lane/);}
  finally{rmSync(temp,{recursive:true,force:true});}
});

test('CI fixture adapter recovers both exact published workflows and rejects old or corrupted current bytes',async()=>{
  const {publishedCiWorkflowPass5,CI_WORKFLOW_FIXTURES_PASS5}=await import('./ci-workflow-current-inputs-20270102.mjs');
  for(const path of Object.keys(CI_WORKFLOW_FIXTURES_PASS5)){
    const bytes=readFileSync(join(root,path)),old=publishedCiWorkflowPass5(path,bytes);
    const git=execFileSync('git',['show','ad140b3aad99bdf37313a1e7b2d94d4b2c504cb6:'+path],{cwd:root});
    assert.deepEqual(old,git);
    for(const bad of [old,bytes.subarray(0,-1),Buffer.concat([bytes,Buffer.from(' ')])])assert.throws(()=>publishedCiWorkflowPass5(path,bad),/Unreviewed current CI workflow fixture/);
  }
  const bytes=Buffer.from('unrelated');assert.equal(publishedCiWorkflowPass5('unlisted',bytes),bytes);
});

// Declared command doubles execute the actual separated title branch and gate;
// these results are not browser or native-gameplay receipts.
const titleBranch=workflow.match(/^            title\)[\s\S]*?^              ;;/m)?.[0];
assert.ok(titleBranch,'Missing isolated native title branch');
const nativeGate=workflow.split('      - name: Require all native workstreams\n')[1]?.split('        run: |\n')[1]?.split('\n').map(line=>line.startsWith('          ')?line.slice(10):line).join('\n');
assert.ok(nativeGate,'Missing preserved weapons-title aggregate gate');
test('native matrix separates complete reload and title commands while preserving all other workstreams',async()=>{
 const {createHash}=await import('node:crypto'),sha=s=>createHash('sha256').update(s).digest('hex');
 const matches=[...workflow.matchAll(/^            ([a-z0-9|-]+)\)\n[\s\S]*?^              ;;/gm)],names=matches.flatMap(m=>m[1].split('|'));
 assert.equal(matches.length,13);assert.equal(names.length,16);assert.equal(new Set(names).size,16);
 const untouched=matches.filter(m=>!['weapons-reloads','title'].includes(m[1])).map(m=>m[0]).join('\n');
 assert.equal(sha(untouched),"b0bf83d40734fbfc7953370e9b7df37aff772136aa77a6df628f55666ba55b80",'Every other actual branch retains its exact commands and handlers');
 const line=titleBranch.split('\n').find(line=>line.trim().startsWith('python scripts/qa-title-compositions-v163.py'));
 assert.equal(sha(line.trim()),"696cf743fd9257a0e02f3e45984f8b8b30a7882d094bb32f759630e99f814f8a",'Full title command, arguments and failure handler stay exact');
 assert.equal((workflow.match(/python scripts\/qa-title-compositions-v163\.py --base/g)||[]).length,1);
 assert.doesNotMatch(branch,/qa-title-compositions/);assert.doesNotMatch(titleBranch,/qa-reload-branches|verify-reload-ci-coverage/);
 assert.match(workflow,/workstream: \[campaign, crew-lifts, crew-leases, weapons-reloads, title, trials, player-v165, ship-v165, costumes-v165, rigs-v165, workposts-v165, cal-v165, david-v165, inez-v165, maksim-v165, jun-v165\]/);
 assert.match(workflow,/^  weapons-title:\n    name: Native V163 \(weapons-title\)\n    if: always\(\)\n    needs: \[native-v163\]\n/m);
 assert.match(workflow,/NATIVE_MATRIX_RESULT: \$\{\{ needs\.native-v163\.result \}\}/);
 assert.deepEqual([...workflow.matchAll(/^    timeout-minutes: (\d+)$/gm)].map(m=>Number(m[1])),[55,55]);
 assert.doesNotMatch(workflow,/continue-on-error/);
});
for(const fail of [false,true])test('actual isolated title shell propagates '+(fail?'failure':'success')+' without a reload driver',()=>{
 const temp=mkdtempSync(join(tmpdir(),'atf-isolated-title-'));
 try{
  mkdirSync(join(temp,'atf-gameplay-v163'));
  const stub=join(temp,'title-double.mjs'),events=join(temp,'events.json');
  writeFileSync(stub,"import{writeFileSync}from'node:fs';writeFileSync(process.env.QA_EVENTS,JSON.stringify(process.argv.slice(2)));process.exit(process.env.QA_TITLE_FAIL==='1'?7:0);");
  const script='set -e -o pipefail\npython(){ "$QA_NODE" "$QA_STUB" "$@"; }\nannotate_failure(){ :; }\nstatus=0\ncase "$WORKSTREAM" in\n'+titleBranch+'\nesac\nexit "$status"\n';
  const run=spawnSync('bash',['-c',script],{env:{...process.env,WORKSTREAM:'title',RUNNER_TEMP:temp,ATF_BASE_URL:'http://synthetic.invalid',QA_NODE:process.execPath,QA_STUB:stub,QA_EVENTS:events,QA_TITLE_FAIL:fail?'1':'0'},encoding:'utf8',timeout:12000});
  assert.equal(run.status,fail?1:0,run.stderr+'\n'+run.stdout);
  assert.deepEqual(JSON.parse(readFileSync(events)),['scripts/qa-title-compositions-v163.py','--base','http://synthetic.invalid','--stage','after','--output',join(temp,'atf-gameplay-v163/title')]);
 }finally{rmSync(temp,{recursive:true,force:true});}
});
test('preserved weapons-title aggregate refuses any matrix result except complete success',()=>{
 for(const value of ['success','failure','cancelled','skipped','','unknown']){
  const run=spawnSync('bash',['-c',nativeGate],{env:{...process.env,NATIVE_MATRIX_RESULT:value},encoding:'utf8'});
  assert.equal(run.status,value==='success'?0:1,run.stderr+'\n'+run.stdout);
 }
});
