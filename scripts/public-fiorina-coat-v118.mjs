import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { FIORINA_COAT_SPRITES_V118, compileFiorinaCoatSupplementV118 } from '../src/alien3-sprites-v118.js';
export const FIORINA_COAT_DIRECTORY_V118='assets/openai/sprites/alien3-fiorina-v118';
export const FIORINA_COAT_SOURCE_ONLY_V118=new Set([
 'scripts/public-fiorina-coat-v118.mjs','scripts/verify-fiorina-coat-v118.mjs',
 'scripts/qa-fiorina-coat-v118.mjs','docs/development/FIORINA_SPRITES_V118.json','docs/development/FIORINA_SPRITES_V118.md'
]);
export const FIORINA_COAT_RUNTIME_V118=new Set(['src/alien3-sprites-v118.js',...FIORINA_COAT_SPRITES_V118.map(row=>row.image.path)]);
export function publicFiorinaCoatPathAdmissionV118(path,{directory=false,built=false}={}){
 if(typeof path!=='string')return null;
 if(FIORINA_COAT_SOURCE_ONLY_V118.has(path))return !directory&&!built;
 if(path===FIORINA_COAT_DIRECTORY_V118)return directory;
 if(path.startsWith(FIORINA_COAT_DIRECTORY_V118+'/'))return !directory&&FIORINA_COAT_RUNTIME_V118.has(path);
 if(path==='src/alien3-sprites-v118.js')return !directory;
 return null;
}
const digest=b=>createHash('sha256').update(b).digest('hex');
export async function verifyFiorinaCoatAdmissionsV118(root){
 const directory=join(root,FIORINA_COAT_DIRECTORY_V118);assert.equal((await lstat(directory)).isSymbolicLink(),false,'Coat asset directory cannot be a symlink');
 const files=await readdir(directory,{withFileTypes:true});const expected=FIORINA_COAT_SPRITES_V118.map(row=>row.image.path).sort();
 assert.deepEqual(files.map(f=>FIORINA_COAT_DIRECTORY_V118+'/'+f.name).sort(),expected,'Unreviewed or missing coat sprite');
 assert.ok(files.every(f=>f.isFile()&&!f.isSymbolicLink()),'Coat sprites must be regular files');
 for(const row of FIORINA_COAT_SPRITES_V118){const file=row.image,b=await readFile(join(root,file.path));
  assert.equal((await lstat(join(root,file.path))).isSymbolicLink(),false,file.path);assert.equal(b.length,file.bytes,file.path);assert.equal(digest(b),file.sha256,file.path);
  assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a',file.path);assert.equal(b.readUInt32BE(16),file.width,file.path);assert.equal(b.readUInt32BE(20),file.height,file.path);
  assert.equal(b[24],8,file.path);assert.equal(b[25],6,file.path);
 }
 const original=await readFile(join(root,'assets/openai/sprites/alien3-fiorina-v115/manifest.json'));
 assert.equal(digest(original),'3f6f6f08152bd06fa1f6e84c139b18115cebb9b400e8011997c247c78e06320e','Historical V117 manifest changed');
 const result=compileFiorinaCoatSupplementV118(JSON.parse(original));assert.equal(result.ok,true,result.errors.join(','));
 assert.equal(Object.keys(result.manifest.assets).length,99);
 return{ok:true,newImages:5,combinedEntries:99,sourceManifestEntries:91,newTwoPoseLoops:2,exactCertified:0};
}
