import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat,readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {VOYAGE_ART_V190} from '../src/voyage-art-v190.js';

const root='assets/story/voyage-v190';
export const PUBLIC_VOYAGE_ART_PATHS_V190=Object.freeze([root+'/cryopod-base.png']);
const reviewed=Object.freeze([
  Object.freeze({asset:VOYAGE_ART_V190.base,path:PUBLIC_VOYAGE_ART_PATHS_V190[0],sha256:'d2a78694fd1b1b847373a6b9ad041c1352e23db3796cda2ad76569a2ba0adeea'}),
  Object.freeze({asset:VOYAGE_ART_V190.ship,path:'assets/openai/ui/title/v79/orbitals/orbitals-01-tantalus-transport.png',sha256:'22fb27544fcbe3da7ea20755b8d9cc60a87187885b1b387027ce903e6a9586ef'})
]);

export function publicVoyageArtPathAdmissionV190(path,{directory=false}={}){
  if(typeof path!=='string'||path.startsWith('/')||path.includes('\\')||path.split('/').some(x=>!x||x==='.'||x==='..'))return false;
  if(path===root||path.startsWith(root+'/'))return directory?path===root:PUBLIC_VOYAGE_ART_PATHS_V190.includes(path);
  return null;
}

export async function verifyPublicVoyageArtV190(projectRoot,{strict=false}={}){
  for(const row of reviewed){
    assert.equal(row.asset.path,'/'+row.path);
    let path=projectRoot;
    for(const [i,part]of row.path.split('/').entries()){
      path=join(path,part);const stat=await lstat(path);assert.equal(stat.isSymbolicLink(),false,'Linked voyage input: '+row.path);
      assert.equal(i===row.path.split('/').length-1?stat.isFile():stat.isDirectory(),true);
    }
    const bytes=await readFile(path);assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256);
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[row.asset.width,row.asset.height]);
    assert.equal(bytes[24],8);assert.equal(bytes[25],6);
    const [x,y,w,h]=row.asset.crop;assert.ok([x,y,w,h].every(Number.isFinite)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=row.asset.width&&y+h<=row.asset.height);
  }
  if(strict){
    for(const entry of await readdir(join(projectRoot,root),{withFileTypes:true})){
      assert.equal(entry.isSymbolicLink(),false);assert.equal(entry.isFile(),true);
      assert.equal(publicVoyageArtPathAdmissionV190(root+'/'+entry.name),true);
    }
  }
  return{newOriginalPngs:1,reusedOriginalPngs:1,approved1to1:0};
}
