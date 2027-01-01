// Current PR103 development-source admission. Historical tables and byte
// verifiers remain unchanged; cached central code is never admitted.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat,readFile,readdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {SHARED_SKILLS_FILES_20261130,SHARED_SKILLS_GITLINKS_20261130,
 sharedSkillsPathAdmission20261130,verifySharedSkillBytes20261130}
 from './public-shared-skills-admission-20261130.mjs';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export const NEXTGEN103_FILES=Object.freeze([
  {
    "path": ".agents/skills/nextgen-contextual-tech/FALLBACK.md",
    "bytes": 5663,
    "sha256": "c517122af6ff647fd0b136565192b6f758f74380d7272a0c94187d0a6cfc80af"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/SKILL.md",
    "bytes": 1844,
    "sha256": "50a7a2408578197bdee9ded9f16320eeecf34b9c1372bf7b09f39bd9d8359c07"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/resolve.py",
    "bytes": 7972,
    "sha256": "c992fece44e1d2a619bb7aafd4a2ca419ac5c270651bb6205e7954cf359289f0"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/FALLBACK.md",
    "bytes": 5663,
    "sha256": "c517122af6ff647fd0b136565192b6f758f74380d7272a0c94187d0a6cfc80af"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/SKILL.md",
    "bytes": 1844,
    "sha256": "50a7a2408578197bdee9ded9f16320eeecf34b9c1372bf7b09f39bd9d8359c07"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/resolve.py",
    "bytes": 7972,
    "sha256": "c992fece44e1d2a619bb7aafd4a2ca419ac5c270651bb6205e7954cf359289f0"
  }
].map(Object.freeze));
const files=new Map(NEXTGEN103_FILES.map(row=>[row.path,row]));
const LEGACY=Object.freeze({bytes:5663,sha256:'c517122af6ff647fd0b136565192b6f758f74380d7272a0c94187d0a6cfc80af'});
const fallbackPaths=Object.freeze({
 '.agents/skills/nextgen-contextual-tech/SKILL.md':'.agents/skills/nextgen-contextual-tech/FALLBACK.md',
 '.claude/skills/nextgen-contextual-tech/SKILL.md':'.claude/skills/nextgen-contextual-tech/FALLBACK.md'
});
// null delegates unrelated paths to the existing closed policy.
export function nextGen103PathAdmission(path,{directory=false,built=false}={}){
 if(typeof path!=='string'||path.startsWith('/')||path.includes('\\')||path.includes('\0')||path.split('/').some(q=>!q||q==='.'||q==='..'))return false;
 return files.has(path)?!directory&&!built:null;
}
export function verifyNextGen103Bytes(path,bytes){
 const row=files.get(path);assert.ok(row,'Unreviewed NextGen103 path: '+path);
 assert.equal(bytes.length,row.bytes,'Changed NextGen103 size: '+path);
 assert.equal(sha(bytes),row.sha256,'Changed NextGen103 bytes: '+path);return true;
}
// Exact historical-reader witness, using the public fallback, not invented bytes.
// This function owns only the two exact guide paths; unknown paths/bytes fail.
export function nextGen103LegacySkillBytes(path,bytes,readFallback){
 assert.ok(Object.hasOwn(fallbackPaths,path),'Unknown NextGen103 historical guide: '+path);
 if(bytes.length===LEGACY.bytes&&sha(bytes)===LEGACY.sha256)return bytes;
 verifyNextGen103Bytes(path,bytes);
 const previous=readFallback(fallbackPaths[path]);
 assert.equal(previous.length,LEGACY.bytes,'Changed NextGen103 fallback size');
 assert.equal(sha(previous),LEGACY.sha256,'Changed NextGen103 fallback bytes');return previous;
}

const historicalFiles=new Map(SHARED_SKILLS_FILES_20261130.map(row=>[row.path,row]));
const currentPaths=new Set([...historicalFiles.keys(),...files.keys()]);
const gitlinks=new Set(SHARED_SKILLS_GITLINKS_20261130.map(row=>row.path));
const directories=new Set();
for(const path of [...currentPaths,...gitlinks])for(let i=1,a=path.split('/');i<a.length;i++)directories.add(a.slice(0,i).join('/'));
const ownedRoots=[...new Set([...currentPaths].filter(path=>/^\.(agents|claude)\/skills\//.test(path)).map(path=>path.slice(0,path.lastIndexOf('/')))),
 '.ai-tools/agent-sprite-forge','.ai-tools/img2threejs','.ai-tools/upstream','.ai-tools/skill-unification','.external-sources'];
export const NEXTGEN103_SOURCE_TOOL_PATHS=Object.freeze([
 'scripts/public-nextgen103-review-admission.mjs','scripts/verify-nextgen103-admission.mjs'
]);

export function currentSharedSkillsPathAdmissionNextGen103(path,options={}){
 return nextGen103PathAdmission(path,options)??sharedSkillsPathAdmission20261130(path,options);
}

async function historicalBytes(root,path){
 assert.ok(historicalFiles.has(path),'Unknown historical shared-skill path: '+path);
 const bytes=await readFile(join(root,path));
 if(!Object.hasOwn(fallbackPaths,path)){
  verifySharedSkillBytes20261130(path,bytes);return bytes;
 }
 // Read the actual paired fallback, even when an already-historical witness is
 // supplied. Neither an unlisted path nor an unknown SHA gets identity treatment.
 const fallback=await readFile(join(root,fallbackPaths[path]));
 verifyNextGen103Bytes(fallbackPaths[path],fallback);
 return nextGen103LegacySkillBytes(path,bytes,()=>fallback);
}

export async function readHistoricalSharedSkillBytesNextGen103(root,path){
 return historicalBytes(resolve(root),path);
}

/** Production/current inventory: 133 unique files, including all six PR pins.
 * It never reports the 129-file historical projection as its current count. */
export async function verifyCurrentSharedSkillsNextGen103(root,{built=false}={}){
 const base=resolve(root);
 async function stat(path){try{return await lstat(join(base,path));}catch(error){if(error.code==='ENOENT')return null;throw error;}}
 if(built){
  // Namespace absence also rejects an unlisted downloaded cache, not only the
  // six known clients. Tooling must stay out of distribution as well.
  for(const path of [...currentPaths,...gitlinks,'scripts/public-shared-skills-admission-20261130.mjs',
   ...NEXTGEN103_SOURCE_TOOL_PATHS,'.agents','.claude','.ai-tools','.external-sources','.cache/nextgen-contextual-tech'])
   assert.equal(await stat(path),null,'Shared skill source leaked into built distribution: '+path);
  return {files:0,gitlinks:0,built:true,nextgen103Files:0,historicalEvidenceTransferred:false};
 }
 for(const path of directories){
  const info=await stat(path);
  if(!info&&(path==='.ai-tools/upstream'||path==='.ai-tools/img2threejs'))continue;
  assert.ok(info?.isDirectory()&&!info.isSymbolicLink(),'Invalid shared skill parent: '+path);
 }
 // Every actual current file is checked before a historical witness is read.
 for(const path of currentPaths){
  const info=await stat(path);
  assert.ok(info?.isFile()&&!info.isSymbolicLink(),'Missing or invalid shared skill: '+path);
  const bytes=await readFile(join(base,path));
  if(files.has(path))verifyNextGen103Bytes(path,bytes);
  else verifySharedSkillBytes20261130(path,bytes);
 }
 for(const path of historicalFiles.keys())verifySharedSkillBytes20261130(path,await historicalBytes(base,path));
 for(const path of gitlinks){
  const info=await stat(path);if(!info)continue;
  assert.ok(info.isDirectory()&&!info.isSymbolicLink(),'Invalid shared skill submodule placeholder: '+path);
  assert.deepEqual(await readdir(join(base,path)),[],'Initialized upstream skill tree must not enter release verification: '+path);
 }
 for(const dir of ownedRoots){
  const info=await stat(dir);if(!info)continue;
  assert.ok(info.isDirectory()&&!info.isSymbolicLink(),'Invalid shared skill directory: '+dir);
  for(const name of await readdir(join(base,dir))){
   const path=dir+'/'+name,entry=await stat(path);
   assert.ok(entry&&!entry.isSymbolicLink()&&currentSharedSkillsPathAdmissionNextGen103(path,{directory:entry.isDirectory()})===true,
    'Unlisted shared skill member: '+path);
  }
 }
 return {files:currentPaths.size,gitlinks:gitlinks.size,built:false,nextgen103Files:files.size,historicalEvidenceTransferred:false};
}

/** Named historical reader only. This projects the verified current inventory
 * onto the untouched 129-row manifest; it is not a production verification count
 * and transfers no historical execution result to the current source. */
export async function verifyHistoricalSharedSkillsReaderNextGen103(root,{built=false}={}){
 const current=await verifyCurrentSharedSkillsNextGen103(root,{built});
 if(built)return {files:0,gitlinks:0,built:true};
 assert.equal(current.files,SHARED_SKILLS_FILES_20261130.length+4);
 assert.equal(current.nextgen103Files,6);assert.equal(current.historicalEvidenceTransferred,false);
 return {files:SHARED_SKILLS_FILES_20261130.length,gitlinks:SHARED_SKILLS_GITLINKS_20261130.length,built:false};
}
