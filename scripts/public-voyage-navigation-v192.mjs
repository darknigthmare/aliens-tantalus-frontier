import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat,readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {VOYAGE_NAVIGATION_ART_V192} from '../src/voyage-navigation-art-v192.js';

const root='assets/story/voyage-v192';
export const PUBLIC_VOYAGE_NAVIGATION_PATHS_V192=Object.freeze([root+'/navigation-table-body.png']);
const sourceFiles=Object.freeze(['scripts/public-voyage-navigation-v192.mjs','scripts/verify-voyage-navigation-v192.mjs',
  'docs/development/VOYAGE_NAVIGATION_V192_PASS7_20261203.json']);
const digest='e1257415231620bcd3bc04279607653eb7e6134a72b4a008fa09622e2edbec9d';

export function publicVoyageNavigationPathAdmissionV192(path,{directory=false,built=false}={}){
  if(typeof path!=='string'||/[\\\x00-\x1f]/.test(path)||path.startsWith('/')||path.includes('\\')||path.split('/').some(x=>!x||x==='.'||x==='..'))return false;
  if(path===root||path.startsWith(root+'/'))return directory?path===root:PUBLIC_VOYAGE_NAVIGATION_PATHS_V192.includes(path);
  if(sourceFiles.includes(path))return !directory&&!built;
  if(/^assets\/story\/voyage-v192(?:[^0-9]|$)/i.test(path))return false;
  return null;
}

export async function verifyPublicVoyageNavigationV192(projectRoot,{strict=false}={}){
  const asset=VOYAGE_NAVIGATION_ART_V192,path=PUBLIC_VOYAGE_NAVIGATION_PATHS_V192[0];
  assert.equal(asset.path,'/'+path);
  let current=projectRoot;
  for(const [index,part]of path.split('/').entries()){
    current=join(current,part);const stat=await lstat(current);
    assert.equal(stat.isSymbolicLink(),false,'Linked navigation input: '+path);
    assert.equal(index===path.split('/').length-1?stat.isFile():stat.isDirectory(),true);
  }
  const bytes=await readFile(current);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),digest);
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[asset.width,asset.height]);
  assert.equal(bytes[24],8);assert.equal(bytes[25],6);
  const [x,y,w,h]=asset.crop;
  assert.ok([x,y,w,h].every(Number.isFinite)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=asset.width&&y+h<=asset.height);
  if(strict){
    for(const entry of await readdir(join(projectRoot,root),{withFileTypes:true})){
      assert.equal(entry.isSymbolicLink(),false);assert.equal(entry.isFile(),true);
      assert.equal(publicVoyageNavigationPathAdmissionV192(root+'/'+entry.name),true);
    }
  }
  return{newOriginalPngs:1,approved1to1:0};
}
