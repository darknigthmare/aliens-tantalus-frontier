import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat,readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {HIVE_WORLD_GANGLION_ART_PASS8 as art} from '../src/hive-world-ganglion-art-pass8.js';
const root='assets/story/hive-world-pass8';
export const PUBLIC_HIVE_WORLD_GANGLION_MEDIA_PASS8=Object.freeze([root+'/ganglion-intact.png']);
export const PUBLIC_HIVE_WORLD_GANGLION_MODULES_PASS8=Object.freeze(['src/hive-world-ganglion-art-pass8.js']);
export const PUBLIC_HIVE_WORLD_GANGLION_SOURCE_PASS8=Object.freeze([
  'scripts/public-hive-world-ganglion-admissions-pass8.mjs','scripts/verify-hive-world-ganglion-art-pass8.mjs',
  'scripts/qa-hive-world-ganglion-art-pass8.py','docs/development/HIVE_WORLD_GANGLION_PASS8_20261210.json'
]);
export function publicHiveWorldGanglionPathAdmissionPass8(path,{directory=false,built=false}={}) {
  if(typeof path!=='string' || /[\\\x00-\x1f]/.test(path) || path.startsWith('/')
    || path.split('/').some(part=>!part || part==='.' || part==='..')) return false;
  if(path===root || path.startsWith(root+'/'))
    return directory?path===root:PUBLIC_HIVE_WORLD_GANGLION_MEDIA_PASS8.includes(path);
  if(PUBLIC_HIVE_WORLD_GANGLION_MODULES_PASS8.includes(path))return !directory;
  if(PUBLIC_HIVE_WORLD_GANGLION_SOURCE_PASS8.includes(path))return !directory&&!built;
  if(/^(?:assets\/story\/hive-world-pass8|src\/hive-world-ganglion-art-pass8|scripts\/(?:public-hive-world-ganglion-admissions|verify-hive-world-ganglion-art|qa-hive-world-ganglion-art)-pass8|docs\/development\/HIVE_WORLD_GANGLION_PASS8_20261210)(?:[^a-z0-9]|$)/i.test(path))return false;
  return null;
}
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function verifyPublicHiveWorldGanglionAdmissionsPass8(projectRoot,{strict=false}={}) {
  assert.equal((await lstat(projectRoot)).isSymbolicLink(),false,'Linked project root');
  async function regular(path) {
    let current=projectRoot;const parts=path.split('/');
    for(const[index,part]of parts.entries()) {
      current=join(current,part);const stat=await lstat(current);
      assert.equal(stat.isSymbolicLink(),false,path);
      assert.equal(index===parts.length-1?stat.isFile():stat.isDirectory(),true,path);
    }
    return readFile(current);
  }
  assert.equal(art.path,'/'+PUBLIC_HIVE_WORLD_GANGLION_MEDIA_PASS8[0]);
  assert.equal(art.canonExact,false);assert.equal(art.animationStatus,'missing');
  assert.equal(art.sha256,'816f00651909915f3e3b90a50b4d68370cd4b9b022eea5a03bce60fb17cd9032');
  assert.deepEqual(art.sourceRect,[390,340,490,568]);assert.deepEqual(art.pivot,[246,283]);
  const bytes=await regular(PUBLIC_HIVE_WORLD_GANGLION_MEDIA_PASS8[0]);
  assert.equal(sha(bytes),art.sha256);assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20),...bytes.subarray(24,29)],[1254,1254,8,6,0,0,0]);
  for(const path of PUBLIC_HIVE_WORLD_GANGLION_MODULES_PASS8)
    assert.equal(sha(await regular(path)),sha(await readFile(new URL('../'+path,import.meta.url))),path);
  if(strict)for(const entry of await readdir(join(projectRoot,root),{withFileTypes:true})) {
    assert.equal(entry.isSymbolicLink(),false);assert.equal(entry.isFile(),true);
    assert.equal(publicHiveWorldGanglionPathAdmissionPass8(root+'/'+entry.name),true);
  }
  return {newOriginalPngs:1,intactPresences:1,animationsAdded:0,approved1to1:0};
}
