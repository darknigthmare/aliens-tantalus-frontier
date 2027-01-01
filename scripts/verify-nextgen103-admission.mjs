import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,copyFile,writeFile,rm,symlink} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {NEXTGEN103_FILES,NEXTGEN103_SOURCE_TOOL_PATHS,nextGen103PathAdmission,verifyNextGen103Bytes,
 nextGen103LegacySkillBytes,readHistoricalSharedSkillBytesNextGen103,
 verifyCurrentSharedSkillsNextGen103,verifyHistoricalSharedSkillsReaderNextGen103}
 from './public-nextgen103-review-admission.mjs';
import {SHARED_SKILLS_FILES_20261130,SHARED_SKILLS_GITLINKS_20261130,verifySharedSkillBytes20261130}
 from './public-shared-skills-admission-20261130.mjs';
import {projectRecoveryPathAdmission20261116} from './project-recovery-admission-20261116.mjs';
import {isPublicDistributionPathV86} from './verify-public-release-v86.mjs';
import {collectReleaseTestsV143} from './test-release-v143.mjs';

const root=fileURLToPath(new URL('../',import.meta.url)),sha=b=>createHash('sha256').update(b).digest('hex');
const currentRows=[...new Map([...SHARED_SKILLS_FILES_20261130,...NEXTGEN103_FILES].map(row=>[row.path,row])).values()];
const expectedCurrent={files:133,gitlinks:8,built:false,nextgen103Files:6,historicalEvidenceTransferred:false};
async function fixture(t){
 const target=await mkdtemp(join(tmpdir(),'nextgen103-source-'));t.after(()=>rm(target,{recursive:true,force:true}));
 for(const {path}of currentRows){await mkdir(dirname(join(target,path)),{recursive:true});await copyFile(join(root,path),join(target,path));}
 for(const {path}of SHARED_SKILLS_GITLINKS_20261130)await mkdir(join(target,path),{recursive:true});
 return target;
}

test('current source verifies133 unique files and six corrected pins; the explicitly named historical reader projects129 only',async()=>{
 assert.equal(currentRows.length,133);assert.equal(SHARED_SKILLS_FILES_20261130.length,129);
 assert.deepEqual(await verifyCurrentSharedSkillsNextGen103(root),expectedCurrent);
 assert.deepEqual(await verifyHistoricalSharedSkillsReaderNextGen103(root),{files:129,gitlinks:8,built:false});
 for(const row of NEXTGEN103_FILES)assert.equal(verifyNextGen103Bytes(row.path,await readFile(join(root,row.path))),true);
 for(const file of ['SKILL.md','FALLBACK.md','resolve.py'])assert.deepEqual(await readFile(join(root,'.agents/skills/nextgen-contextual-tech',file)),await readFile(join(root,'.claude/skills/nextgen-contextual-tech',file)));
});

test('both exact guide successors use the actual public fallback; unknown paths and unknown SHA never normalize by identity',async()=>{
 for(const base of ['.agents','.claude']){
  const path=base+'/skills/nextgen-contextual-tech/SKILL.md',fallbackPath=base+'/skills/nextgen-contextual-tech/FALLBACK.md';
  const actual=await readFile(join(root,path)),fallback=await readFile(join(root,fallbackPath)),previous=await readHistoricalSharedSkillBytesNextGen103(root,path);
  assert.equal(sha(fallback),'c517122af6ff647fd0b136565192b6f758f74380d7272a0c94187d0a6cfc80af');assert.deepEqual(previous,fallback);assert.equal(verifySharedSkillBytes20261130(path,previous),true);
  assert.equal(nextGen103LegacySkillBytes(path,previous,()=>{throw Error('Historical witness is already exact');}),previous);
  const changed=Buffer.from(actual);changed[0]^=1;assert.throws(()=>nextGen103LegacySkillBytes(path,changed,()=>fallback));
  const changedFallback=Buffer.from(fallback);changedFallback[0]^=1;assert.throws(()=>nextGen103LegacySkillBytes(path,actual,()=>changedFallback));
 }
 assert.throws(()=>nextGen103LegacySkillBytes('src/game.js',Buffer.from('unknown'),()=>Buffer.from('unknown')),/Unknown/);
 await assert.rejects(readHistoricalSharedSkillBytesNextGen103(root,'src/game.js'),/Unknown/);
});

test('the production verifier rejects a real one-byte mutation in every one of133 files, including all six new pins',async t=>{
 const target=await fixture(t);assert.deepEqual(await verifyCurrentSharedSkillsNextGen103(target),expectedCurrent);
 let rejected=0;for(const {path}of currentRows){const file=join(target,path),original=await readFile(file),changed=Buffer.from(original);assert.ok(changed.length>0);changed[0]^=1;
  try{await writeFile(file,changed);await assert.rejects(verifyCurrentSharedSkillsNextGen103(target),/Changed/);rejected++;}finally{await writeFile(file,original);}
 }
 assert.equal(rejected,133);for(const {path}of NEXTGEN103_FILES){const bytes=await readFile(join(target,path));assert.throws(()=>verifyNextGen103Bytes(path,Buffer.concat([bytes,Buffer.from('x')])));}
 assert.deepEqual(await verifyCurrentSharedSkillsNextGen103(target),expectedCurrent);
});

test('unknown cached members, missing clients, symlinks and initialized Gitlinks fail without expanding the source policy',async t=>{
 const target=await fixture(t),extra='.agents/skills/nextgen-contextual-tech/cache/central-private.py';
 await mkdir(dirname(join(target,extra)),{recursive:true});await writeFile(join(target,extra),'Not an admitted central snapshot');
 await assert.rejects(verifyCurrentSharedSkillsNextGen103(target),/Unlisted/);await rm(join(target,'.agents/skills/nextgen-contextual-tech/cache'),{recursive:true});
 const helper='.agents/skills/nextgen-contextual-tech/resolve.py',bytes=await readFile(join(target,helper));await rm(join(target,helper));await assert.rejects(verifyCurrentSharedSkillsNextGen103(target),/Missing/);
 await symlink(join(root,helper),join(target,helper));await assert.rejects(verifyCurrentSharedSkillsNextGen103(target),/invalid/);await rm(join(target,helper));await writeFile(join(target,helper),bytes);
 const link=SHARED_SKILLS_GITLINKS_20261130[0].path;await writeFile(join(target,link,'unreviewed.md'),'Not an admitted initialized checkout');await assert.rejects(verifyCurrentSharedSkillsNextGen103(target),/Initialized/);await rm(join(target,link,'unreviewed.md'));
 for(const path of [extra,'.claude/skills/nextgen-contextual-tech/unreviewed.py','.agents/skills/nextgen-contextual-tech/../private.py','.cache/nextgen-contextual-tech/secret.py']){
  assert.notEqual(projectRecoveryPathAdmission20261116(path),true,path);
  assert.equal(isPublicDistributionPathV86(path),false,path);
 }
 assert.deepEqual(await verifyCurrentSharedSkillsNextGen103(target),expectedCurrent);
});

test('both production dispatches keep all six clients source-only and built verification rejects every client, tool and private-cache leak',async t=>{
 for(const {path}of NEXTGEN103_FILES){assert.equal(projectRecoveryPathAdmission20261116(path),true);assert.equal(isPublicDistributionPathV86(path),true);assert.equal(projectRecoveryPathAdmission20261116(path,{built:true}),false);assert.equal(isPublicDistributionPathV86(path,{built:true}),false);assert.equal(nextGen103PathAdmission(path,{directory:true}),false);}
 const target=await mkdtemp(join(tmpdir(),'nextgen103-built-'));t.after(()=>rm(target,{recursive:true,force:true}));
 const expected={files:0,gitlinks:0,built:true,nextgen103Files:0,historicalEvidenceTransferred:false};assert.deepEqual(await verifyCurrentSharedSkillsNextGen103(target,{built:true}),expected);
 for(const path of [...NEXTGEN103_FILES.map(row=>row.path),...NEXTGEN103_SOURCE_TOOL_PATHS,'.agents/skills/nextgen-contextual-tech/cache/secret.py','.cache/nextgen-contextual-tech/private.py']){
  await mkdir(dirname(join(target,path)),{recursive:true});await writeFile(join(target,path),'Source must not enter build');await assert.rejects(verifyCurrentSharedSkillsNextGen103(target,{built:true}),/leaked into built distribution/);
  await rm(join(target,path.split('/')[0]),{recursive:true,force:true});
 }
 assert.deepEqual(await verifyCurrentSharedSkillsNextGen103(target,{built:true}),expected);
});

test('the unchanged release collector discovers the one package entry exactly once and never selects a cache or Python helper',async()=>{
 const pkg=JSON.parse(await readFile(join(root,'package.json'),'utf8')),path='scripts/verify-nextgen103-admission.mjs';
 assert.equal(pkg.scripts['test:nextgen:central'],'node --test '+path);const selected=collectReleaseTestsV143(pkg.scripts);assert.equal(selected.filter(p=>p===path).length,1);assert.equal(selected.some(p=>p.includes('.cache')||p.endsWith('/resolve.py')),false);
});

test('the corrected public resolver refuses shared POSIX caches and never contacts network or global HOME in the isolated offline controls',async t=>{
 const target=await mkdtemp(join(tmpdir(),'nextgen103-python-'));t.after(()=>rm(target,{recursive:true,force:true}));
 const code=String.raw`
import pathlib,sys,importlib.util,json,os
from unittest.mock import patch
root=pathlib.Path(sys.argv[2]);path=pathlib.Path(sys.argv[1])
with patch.object(pathlib.Path,'home',return_value=root/'unused-private-home'):
 spec=importlib.util.spec_from_file_location('nextgen103_control',path);r=importlib.util.module_from_spec(spec);spec.loader.exec_module(r)
cache=root/'cache';cache.mkdir(mode=0o700);sha='a'*40;folder=cache/sha/r.NAME
for name in r.REQUIRED:
 p=folder/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text('PUBLIC_SYNTHETIC_OFFLINE_FIXTURE '+name)
item={'sha':sha,'files':r.inventory(folder)};(cache/'versions.json').write_text(json.dumps([item]))
def forbidden(*args,**kwargs):raise AssertionError('Network must not run')
controls=0
with patch.object(r,'latest',forbidden),patch.object(r,'download',forbidden):
 out=r.resolve(cache,offline=True);assert out['commit']==sha and out['mode']=='cache'
 if os.name=='posix':
  for mode in [0o770,0o777,0o755]:
   cache.chmod(mode)
   try:r.resolve(cache,offline=True)
   except ValueError as e:assert 'private permissions' in str(e);controls+=1
   else:raise AssertionError('Shared cache accepted')
  cache.chmod(0o700)
  with patch.object(r.os,'geteuid',return_value=os.geteuid()+1):
   try:r.resolve(cache,offline=True)
   except ValueError as e:assert 'current user' in str(e);controls+=1
   else:raise AssertionError('Foreign owner accepted')
 try:r.resolve(cache,offline=True,pin='b'*40)
 except ValueError:pass
 else:raise AssertionError('Missing explicit pin was substituted')
assert not (root/'unused-private-home').exists()
print(json.dumps({'offlineExact':True,'networkCalls':0,'globalHomeAccess':False,'platform':os.name,'permissionControls':controls}))
`;
 const run=spawnSync('python3',['-I','-B','-c',code,join(root,'.agents/skills/nextgen-contextual-tech/resolve.py'),target],{encoding:'utf8'});
 assert.equal(run.status,0,run.stderr||run.error?.message);const proof=JSON.parse(run.stdout);assert.equal(proof.offlineExact,true);assert.equal(proof.networkCalls,0);assert.equal(proof.globalHomeAccess,false);if(proof.platform==='posix')assert.equal(proof.permissionControls,4);
});
