/** Controller/receipt contract tests. Browser reports below are disclosed
 * synthetic doubles; none of these assertions is a native gameplay receipt. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync,execFileSync} from 'node:child_process';

const root=resolve(new URL('..',import.meta.url).pathname);
const workflow=readFileSync(join(root,'.github/workflows/non-forge-regression-v163.yml'),'utf8');
const branch=workflow.match(/^            weapons-title\)[\s\S]*?^              ;;/m)?.[0];
assert.ok(branch,'Missing actual weapons-title workflow branch');
const titleBranch=workflow.match(/^            title-compositions\)[\s\S]*?^              ;;/m)?.[0];
assert.ok(titleBranch, 'Missing actual title-compositions workflow branch');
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
}else throw Error('Unexpected browser command: '+script);
`);
    mkdirSync(join(temp,'atf-gameplay-v163'));
    const script=`set -e -o pipefail\npython(){ "$QA_NODE" "$QA_STUB" "$@"; }\nannotate_failure(){ :; }\nstatus=0\ncase "$WORKSTREAM" in\n${branch}\nesac\nexit "$status"\n`;
    const run=spawnSync('bash',['-c',script],{cwd:root,env:{...process.env,PYTHONDONTWRITEBYTECODE:'1',WORKSTREAM:'weapons-title',RUNNER_TEMP:temp,
      ATF_BASE_URL:'http://127.0.0.1:4173',source_head:source,QA_NODE:process.execPath,QA_STUB:stub,QA_INPUTS:inputs,QA_EVENTS:events,QA_FAIL_GROUP:fail},encoding:'utf8',timeout:12000});
    assert.equal(run.status,fail?1:0,run.stderr+'\n'+run.stdout);
    const summary=JSON.parse(readFileSync(join(temp,'atf-gameplay-v163/reload-coverage.json'),'utf8'));
    assert.equal(summary.status,fail?'failed':'passed');
    if(!fail){assert.equal(summary.matrixCells,64);assert.equal(summary.nativeSingleEmptyProbes,2);assert.deepEqual(summary.nativeResumes,['box','tank']);}
    const calls=readFileSync(events,'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(calls.filter(x=>x.script==='scripts/qa-reload-branches-v163.py').length,2);
    assert.equal(calls.at(-1).script,'scripts/verify-reload-ci-coverage-pass5.py');
    assert.equal(calls.length,3);
  }finally{rmSync(temp,{recursive:true,force:true});}
});


test('the separate title job preserves all presets and modes and propagates browser failures',()=>{
  assert.match(workflow,/^        include:\n          - workstream: title-compositions$/m);
  assert.equal(workflow.match(/^              python scripts\/qa-title-compositions-v163\.py /gm)?.length,1);
  assert.match(workflow,/name: gameplay-v163-\$\{\{ matrix.workstream \}\}/);
  const temp=mkdtempSync(join(tmpdir(),'atf-title-ci-'));
  try{
    mkdirSync(join(temp,'atf-gameplay-v163'));
    const script=`set -e -o pipefail
python(){ printf '%s\\n' "$@" > "$RUNNER_TEMP/args"; return "$EXIT"; }
annotate_failure(){ printf '%s\\n' "$@" > "$RUNNER_TEMP/failure"; }
status=0
case "$WORKSTREAM" in
${titleBranch}
esac
exit "$status"
`;
    for(const code of [0,11]){
      const base='http://127.0.0.1:4173',output=join(temp,'atf-gameplay-v163/title');
      const run=spawnSync('bash',['-c',script],{cwd:root,env:{...process.env,WORKSTREAM:'title-compositions',
        ATF_BASE_URL:base,RUNNER_TEMP:temp,EXIT:String(code)},encoding:'utf8',timeout:12000});
      assert.equal(run.status,code?1:0,run.stderr);
      assert.deepEqual(readFileSync(join(temp,'args'),'utf8').trim().split('\n'),
        ['scripts/qa-title-compositions-v163.py','--base',base,'--stage','after','--output',output]);
      if(code)assert.deepEqual(readFileSync(join(temp,'failure'),'utf8').trim().split('\n'),
        ['scripts/qa-title-compositions-v163.py',join(output,'report.json')]);
    }
  }finally{rmSync(temp,{recursive:true,force:true});}
});

// Release orchestration doubles below execute the real shell with actual child
// process groups. They replace only npm/browser drivers and HTTP requests;
// no success here is a native gameplay observation.
const fullWorkflow=readFileSync(join(root,'.github/workflows/full-release-v143.yml'),'utf8');
const fullRun=fullWorkflow.split('      - name: Complete Node suite and native journeys in parallel\n')[1]?.split('      - name: Retain results without distributing private documents\n')[0]?.split('        run: |\n')[1]?.split('\n').map(line=>line.startsWith('          ')?line.slice(10):line).join('\n');
assert.ok(fullRun,'Missing actual release supervisor');
const nativeScripts=[...fullRun.matchAll(/(?:python |node )(scripts\/qa-[\w-]+\.(?:py|mjs))/g)].map(x=>x[1]);
const fixtureSource='a'.repeat(40);
function releaseHarness(temp,fail='',hold=''){
  const stub=join(temp,'driver-double.mjs'),events=join(temp,'events.jsonl');
  mkdirSync(join(temp,'dist'));mkdirSync(join(temp,'atf-release-qa'));
  writeFileSync(join(temp,'dist/build-info.json'),JSON.stringify({sourceCommit:fixtureSource,buildId:'synthetic-fixture'}));
  writeFileSync(stub,String.raw`
import{writeFileSync,readFileSync,appendFileSync,existsSync}from'node:fs';import{join}from'node:path';
const [kind,...args]=process.argv.slice(2),dir=process.env.RUNNER_TEMP,events=join(dir,'events.jsonl');
const mark=(name)=>writeFileSync(join(dir,name),String(process.pid));
const barrier=async(other,budget=3000)=>{const end=Date.now()+budget;while(!existsSync(join(dir,other))&&Date.now()<end)await new Promise(r=>setTimeout(r,5));if(!existsSync(join(dir,other)))throw Error('Sibling did not start concurrently');};
const hold=()=>new Promise(()=>setInterval(()=>{},100));
if(kind==='npm'){
 mark('node.started');await barrier('native.started');
 if(process.env.QA_HOLD==='cancel')await hold();
 if(process.env.QA_HOLD==='node-last'){
  await barrier('native-last',15000);
  const end=Date.now()+15000;while(!existsSync(join(dir,'server.exited'))&&Date.now()<end)await new Promise(r=>setTimeout(r,5));
  if(!existsSync(join(dir,'server.exited')))throw Error('Native server survived lane completion while Node waited');
 }
 process.exit(process.env.QA_FAIL==='node'||process.env.QA_FAIL==='both'?7:0);
}else if(kind==='curl')process.stdout.write(readFileSync(join(dir,'dist/build-info.json')));
else if(kind==='python'&&args[0]==='-c')console.log('/synthetic/chromium');
else if(kind==='python'&&args[0]==='-m'){
 mark('server.started');process.on('SIGTERM',()=>{mark('server.exited');process.exit(0);});await hold();
}else{
 const script=args[0];appendFileSync(events,JSON.stringify({kind,script,args:args.slice(1)})+'\n');
 if(script==='scripts/qa-service-worker-v143.py'){mark('native.started');await barrier('node.started');}
 if(process.env.QA_HOLD==='cancel'&&script==='scripts/qa-forge-playtest-checkpoint-v157.py'){mark('native.held');await hold();}
 if(script==='scripts/qa-xeno-trials-capture-reception-v158.py')mark('native-last');
 if(script==='scripts/qa-xeno-trials-v145.py'&&(process.env.QA_FAIL==='native'||process.env.QA_FAIL==='both'))process.exit(9);
}
`);
  mkdirSync(join(temp,'bin'));
  for(const name of ['npm','python','curl'])writeFileSync(join(temp,'bin',name),`#!/bin/bash\nexec "${process.execPath}" "$QA_STUB" ${name} "$@"\n`,{mode:0o755});
  writeFileSync(join(temp,'bin','git'),`#!/bin/bash\nprintf '%s\\n' '${fixtureSource}'\n`,{mode:0o755});
  writeFileSync(join(temp,'bin','node'),`#!/bin/bash\nif [[ "$1" == scripts/qa-* ]]; then exec "${process.execPath}" "$QA_STUB" node "$@"; else exec "${process.execPath}" "$@"; fi\n`,{mode:0o755});
  const prefix=`export PATH="${join(temp,'bin')}:$PATH"\n`;
  return{script:prefix+fullRun,events,options:{cwd:temp,env:{...process.env,RUNNER_TEMP:temp,QA_STUB:stub,QA_FAIL:fail,QA_HOLD:hold,PYTHONDONTWRITEBYTECODE:'1'},encoding:'utf8'}};
}
test('release parallel supervisor preserves every native command, permissions and the reviewed 90-minute job budget',()=>{
  assert.equal(nativeScripts.length,27);assert.equal(new Set(nativeScripts).size,27);
  assert.match(fullWorkflow,/^    timeout-minutes: 90$/m);assert.match(fullWorkflow,/^  contents: read$/m);
  assert.equal((fullRun.match(/npm run test:all/g)||[]).length,1);
  assert.ok(fullWorkflow.indexOf('Guard and build the complete distribution')<fullWorkflow.indexOf('Complete Node suite and native journeys in parallel'));
  assert.match(fullWorkflow,/if: always\(\)[\s\S]*name: full-release-evidence/);
});
for(const fail of ['', 'node','native','both'])test('release parallel supervisor retains both lane results when '+(fail||'neither')+' fails',()=>{
  const temp=mkdtempSync(join(tmpdir(),'atf-release-lanes-'));
  try{
    const h=releaseHarness(temp,fail,'node-last');
    const run=spawnSync('bash',['-c',h.script],{...h.options,timeout:20000});
    assert.equal(run.status,fail?1:0,run.stderr+'\n'+run.stdout);
    const summary=JSON.parse(readFileSync(join(temp,'atf-release-qa/orchestration.json')));
    assert.equal(summary.node,['node','both'].includes(fail)?7:0);
    assert.equal(summary.native,['native','both'].includes(fail)?1:0);assert.equal(summary.identity,0);
    assert.deepEqual(readFileSync(h.events,'utf8').trim().split('\n').map(JSON.parse).map(x=>x.script),nativeScripts);
    assert.ok(readFileSync(join(temp,'server.exited'),'utf8'));
  }finally{rmSync(temp,{recursive:true,force:true});}
});
test('release parallel cancellation stops both groups and their real server child',async()=>{
  const {spawn}=await import('node:child_process');const {existsSync}=await import('node:fs');
  const temp=mkdtempSync(join(tmpdir(),'atf-release-cancel-'));
  try{
    const h=releaseHarness(temp,'','cancel'),child=spawn('bash',['-c',h.script],{...h.options,stdio:'ignore'});
    const end=Date.now()+5000;while(!existsSync(join(temp,'native.held'))&&Date.now()<end)await new Promise(r=>setTimeout(r,10));
    assert.ok(existsSync(join(temp,'native.held')),'Both lanes and server must start before cancellation');
    const done=new Promise(resolve=>child.once('exit',(code,signal)=>resolve({code,signal})));child.kill('SIGTERM');
    const result=await done;assert.equal(result.code,143);
    for(const name of ['node.started','server.started','native.held']){
      const pid=Number(readFileSync(join(temp,name)));let alive=true;
      for(let i=0;i<100;i++){try{process.kill(pid,0);if(readFileSync('/proc/'+pid+'/stat','utf8').split(' ')[2]==='Z'){alive=false;break;}}catch{alive=false;break;}await new Promise(r=>setTimeout(r,10));}
      assert.equal(alive,false,'Child survived cancellation: '+name);
    }
    assert.equal(JSON.parse(readFileSync(join(temp,'atf-release-qa/orchestration.json'))).status,'cancelled');
  }finally{rmSync(temp,{recursive:true,force:true});}
});
test('CI fixture adapter accepts only the exact R8 and title split successors before both unchanged published workflow recoveries',async()=>{
  const {publishedCiWorkflowPass5,ciWorkflowBeforeTitleSplitPass25,CI_WORKFLOW_FIXTURES_PASS5,CI_WORKFLOW_SUCCESSORS_R8_20261210,ciWorkflowBeforeR8_20261210}=await import('./ci-workflow-fixtures-pass5.mjs');
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
  assert.equal(digest(JSON.stringify(CI_WORKFLOW_FIXTURES_PASS5)),'4bb56fceb7ade186de6459a7e257d1496693eae57dfb1ff897b07823ac976e93','Both historical rows and their exact inverse recipes must remain unchanged.');
  assert.deepEqual(Object.keys(CI_WORKFLOW_SUCCESSORS_R8_20261210),['.github/workflows/full-release-v143.yml']);
  assert.ok(Object.isFrozen(CI_WORKFLOW_SUCCESSORS_R8_20261210));
  for(const path of Object.keys(CI_WORKFLOW_FIXTURES_PASS5)){
    const bytes=readFileSync(join(root,path)),old=publishedCiWorkflowPass5(path,bytes);
    const git=execFileSync('git',['show','ad140b3aad99bdf37313a1e7b2d94d4b2c504cb6:'+path],{cwd:root});
    assert.deepEqual(old,git);
    const altered=Buffer.from(bytes);altered[0]^=1;
    for(const bad of [old,altered,bytes.subarray(0,-1),Buffer.concat([bytes,Buffer.from(' ')])])assert.throws(()=>publishedCiWorkflowPass5(path,bad),/Unreviewed current CI workflow fixture/);
    const row=CI_WORKFLOW_SUCCESSORS_R8_20261210[path];
    if(row){
      assert.ok(Object.isFrozen(row)&&Object.isFrozen(row.edits)&&row.edits.every(edit=>typeof edit==='string'||Object.isFrozen(edit)));
      assert.equal(digest(bytes),row.currentSha256);
      const ca7=execFileSync('git',['show','ca7d632b128e1d18552da57e0cc8f00f54f1e3bb:'+path],{cwd:root});
      assert.equal(digest(ca7),row.previousSha256);
      assert.equal(row.previousSha256,CI_WORKFLOW_FIXTURES_PASS5[path].currentSha256);
      assert.deepEqual(ciWorkflowBeforeR8_20261210(path,bytes),ca7);
      for(const bad of [ca7,old,altered,bytes.subarray(0,-1),Buffer.concat([bytes,Buffer.from(' ')])]){
        assert.throws(()=>publishedCiWorkflowPass5(path,bad),/Unreviewed current CI workflow fixture/);
        assert.throws(()=>ciWorkflowBeforeR8_20261210(path,bad),/Unreviewed current CI workflow fixture/);
      }
      assert.throws(()=>publishedCiWorkflowPass5(path,bytes.toString('utf8')),/Workflow fixture must receive real bytes/);
    }else{
      assert.equal(ciWorkflowBeforeR8_20261210(path,bytes),bytes,'The other workflow keeps its exact existing adapter.');
      const preSplit=ciWorkflowBeforeTitleSplitPass25(path,bytes);
      assert.equal(digest(preSplit),CI_WORKFLOW_FIXTURES_PASS5[path].currentSha256);
      assert.deepEqual(preSplit,execFileSync('git',['show','6bf49e217a431994c44e5ae1771ba79a31555b0c:'+path],{cwd:root}));
      for(const bad of [preSplit,Buffer.from(bytes.toString().replace('title-compositions)','renamed)')),
        Buffer.from(bytes.toString().replace('timeout-minutes: 55','timeout-minutes: 56'))]){
        assert.throws(()=>publishedCiWorkflowPass5(path,bad),/Unreviewed current CI workflow fixture/);
        assert.throws(()=>ciWorkflowBeforeTitleSplitPass25(path,bad),/Unreviewed current CI workflow fixture/);
      }
    }
  }
  const bytes=Buffer.from('unrelated');assert.equal(publishedCiWorkflowPass5('unlisted',bytes),bytes);assert.equal(ciWorkflowBeforeR8_20261210('unlisted',bytes),bytes);
  assert.equal(publishedCiWorkflowPass5('unlisted','untouched'),'untouched');
});
