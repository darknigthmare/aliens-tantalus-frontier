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
const branch=workflow.match(/^            weapons-title\)[\s\S]*?^              ;;/m)?.[0];
assert.ok(branch,'Missing actual weapons-title workflow branch');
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
    const run=spawnSync('bash',['-c',script],{cwd:root,env:{...process.env,PYTHONDONTWRITEBYTECODE:'1',WORKSTREAM:'weapons-title',RUNNER_TEMP:temp,
      ATF_BASE_URL:'http://127.0.0.1:4173',source_head:source,QA_NODE:process.execPath,QA_STUB:stub,QA_INPUTS:inputs,QA_EVENTS:events,QA_FAIL_GROUP:fail},encoding:'utf8',timeout:12000});
    assert.equal(run.status,fail?1:0,run.stderr+'\n'+run.stdout);
    const summary=JSON.parse(readFileSync(join(temp,'atf-gameplay-v163/reload-coverage.json'),'utf8'));
    assert.equal(summary.status,fail?'failed':'passed');
    if(!fail){assert.equal(summary.matrixCells,64);assert.equal(summary.nativeSingleEmptyProbes,2);assert.deepEqual(summary.nativeResumes,['box','tank']);}
    const calls=readFileSync(events,'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(calls.filter(x=>x.script==='scripts/qa-reload-branches-v163.py').length,2);
    assert.equal(calls.at(-1).script,'scripts/qa-title-compositions-v163.py');
  }finally{rmSync(temp,{recursive:true,force:true});}
});
