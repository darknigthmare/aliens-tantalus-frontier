import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat,readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {BIOFORGE_PORTRAITS_V193} from '../src/bioforge-portrait-art-v193.js';
const root='assets/story/bioforge-v193';
export const PUBLIC_BIOFORGE_PORTRAITS_V193=Object.freeze([root+'/bishop9-bust.png',root+'/inez-harlow-bust.png']);
const sourceFiles=Object.freeze(['scripts/public-bioforge-portraits-v193.mjs','scripts/verify-bioforge-portraits-v193.mjs',
  'scripts/qa-bioforge-portraits-v193.mjs','docs/development/BIOFORGE_PORTRAITS_PASS8_20261210.json']);
const hashes=Object.freeze(['0f0b04a035f9f06018af35caab54a719c5b7c1a92c7ad1752f680ddf900bd41a','73403cc4779205b44ac0a4b3867d8affc7be01fde83a4eaffe392c32164fd464']);
export function publicBioforgePortraitPathAdmissionV193(path,{directory=false,built=false}={}){
  if(typeof path!=='string'||/[\\\x00-\x1f]/.test(path)||path.startsWith('/')||path.split('/').some(x=>!x||x==='.'||x==='..'))return false;
  if(path===root||path.startsWith(root+'/'))return directory?path===root:PUBLIC_BIOFORGE_PORTRAITS_V193.includes(path);
  if(sourceFiles.includes(path))return !directory&&!built;
  if(/^assets\/story\/bioforge-v193(?:[^0-9]|$)/i.test(path))return false;
  return null;
}
export async function verifyPublicBioforgePortraitsV193(projectRoot,{strict=false}={}){
  assert.equal((await lstat(projectRoot)).isSymbolicLink(),false,'Linked project root');
  assert.equal(BIOFORGE_PORTRAITS_V193.length,2);
  for(const[index,path]of PUBLIC_BIOFORGE_PORTRAITS_V193.entries()){
    const profile=BIOFORGE_PORTRAITS_V193[index];assert.equal(profile.path,'/'+path);assert.equal(profile.exact,false);
    assert.equal(profile.id,'ship-bioforge-care');assert.equal(profile.role,index===0?'speaker':'witness');assert.deepEqual([profile.width,profile.height],[1254,1254]);
    let current=projectRoot;
    for(const[n,part]of path.split('/').entries()){current=join(current,part);const stat=await lstat(current);assert.equal(stat.isSymbolicLink(),false,'Linked portrait input: '+path);assert.equal(n===path.split('/').length-1?stat.isFile():stat.isDirectory(),true,path);}
    const bytes=await readFile(current);assert.equal(createHash('sha256').update(bytes).digest('hex'),hashes[index]);
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1254,1254]);
    // Both original portrait frames have deliberately opaque backgrounds.
    assert.deepEqual([...bytes.subarray(24,29)],[8,2,0,0,0]);
  }
  const modulePath='src/bioforge-portrait-art-v193.js';assert.equal(createHash('sha256').update(await readFile(join(projectRoot,modulePath))).digest('hex'),
    createHash('sha256').update(await readFile(new URL('../'+modulePath,import.meta.url))).digest('hex'));
  if(strict)for(const entry of await readdir(join(projectRoot,root),{withFileTypes:true})){assert.equal(entry.isSymbolicLink(),false);assert.equal(entry.isFile(),true);assert.equal(publicBioforgePortraitPathAdmissionV193(root+'/'+entry.name),true);}
  return{newOriginalPngs:2,approved1to1:0};
}
