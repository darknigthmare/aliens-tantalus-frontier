import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat,readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {VOYAGE_CANOPY_V191} from '../src/voyage-canopy-art-v191.js';

const root='assets/story/voyage-v191';
export const PUBLIC_VOYAGE_CANOPY_PATHS_V191=Object.freeze([root+'/cryopod-canopy-rim.png']);
const digest='5cb4078f4880f1387879904e5912d3ca06f06d88b98b6f71268104d9ccb1d720';

export function publicVoyageCanopyPathAdmissionV191(path,{directory=false}={}){
  if(typeof path!=='string'||path.startsWith('/')||path.includes('\\')||path.split('/').some(x=>!x||x==='.'||x==='..'))return false;
  if(path===root||path.startsWith(root+'/'))return directory?path===root:PUBLIC_VOYAGE_CANOPY_PATHS_V191.includes(path);
  return null;
}

export async function verifyPublicVoyageCanopyV191(projectRoot,{strict=false}={}){
  const asset=VOYAGE_CANOPY_V191,path=PUBLIC_VOYAGE_CANOPY_PATHS_V191[0];
  assert.equal(asset.path,'/'+path);
  let current=projectRoot;
  for(const [index,part]of path.split('/').entries()){
    current=join(current,part);const stat=await lstat(current);
    assert.equal(stat.isSymbolicLink(),false,'Linked canopy input: '+path);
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
      assert.equal(publicVoyageCanopyPathAdmissionV191(root+'/'+entry.name),true);
    }
  }
  return{newOriginalPngs:1,approved1to1:0};
}
