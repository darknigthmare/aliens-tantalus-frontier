import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat,readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {CONFRONTATION_PORTRAITS_V192} from '../src/confrontation-portrait-art-v192.js';
const root='assets/story/confrontation-v192';
export const PUBLIC_CONFRONTATION_ART_PATHS_V192=Object.freeze([root+'/halloran-crt.png',root+'/cassius-core-ring.png']);
const sourceFiles=Object.freeze(['scripts/public-confrontation-art-v192.mjs','scripts/verify-confrontation-art-v192.mjs',
  'scripts/qa-confrontation-art-v192.mjs','docs/development/CONFRONTATION_ART_V192_PASS7_20261203.json']);
const hashes=Object.freeze(['2794901177ffae191ff4afe7772a475d7bfc4184276d9689dd972d2bf4fc9772','1b407cbfc491593f8718b6052b3ee609caa99bf3d37b6368b251743f7b51c3b3']);
export function publicConfrontationArtPathAdmissionV192(path,{directory=false,built=false}={}){
  if(typeof path!=='string'||/[\\\x00-\x1f]/.test(path)||path.startsWith('/')||path.split('/').some(x=>!x||x==='.'||x==='..'))return false;
  if(path===root||path.startsWith(root+'/'))return directory?path===root:PUBLIC_CONFRONTATION_ART_PATHS_V192.includes(path);
  if(sourceFiles.includes(path))return !directory&&!built;
  if(/^assets\/story\/confrontation-v192(?:[^0-9]|$)/i.test(path))return false;
  return null;
}
export async function verifyPublicConfrontationArtV192(projectRoot,{strict=false}={}){
  assert.equal((await lstat(projectRoot)).isSymbolicLink(),false,'Linked project root');
  for(const [index,path]of PUBLIC_CONFRONTATION_ART_PATHS_V192.entries()){
    const profile=CONFRONTATION_PORTRAITS_V192[index];
    assert.equal(profile.path,'/'+path);assert.equal(profile.exact,false);
    assert.deepEqual([profile.width,profile.height],[1254,1254]);
    let current=projectRoot;
    for(const [n,part]of path.split('/').entries()){
      current=join(current,part);const stat=await lstat(current);
      assert.equal(stat.isSymbolicLink(),false,'Linked portrait input: '+path);
      assert.equal(n===path.split('/').length-1?stat.isFile():stat.isDirectory(),true,path);
    }
    const bytes=await readFile(current);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),hashes[index]);
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1254,1254]);
    assert.deepEqual([...bytes.subarray(24,29)],[8,6,0,0,0]);
  }
  const modulePath='src/confrontation-portrait-art-v192.js';
  assert.equal(createHash('sha256').update(await readFile(join(projectRoot,modulePath))).digest('hex'),
    createHash('sha256').update(await readFile(new URL('../'+modulePath,import.meta.url))).digest('hex'));
  if(strict)for(const entry of await readdir(join(projectRoot,root),{withFileTypes:true})){
    assert.equal(entry.isSymbolicLink(),false);assert.equal(entry.isFile(),true);
    assert.equal(publicConfrontationArtPathAdmissionV192(root+'/'+entry.name),true);
  }
  return{newOriginalPngs:2,approved1to1:0};
}
