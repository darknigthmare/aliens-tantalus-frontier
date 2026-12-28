import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { XENO_REFERENCE_ASSETS_V251 as assets } from '../src/xeno-reference-assets-v251.js';
import { ENEMY_REFERENCE_VARIANTS_V251 as profiles, XENO_TRIALS_REFERENCE_VARIANTS_V251 as fighters,
  createEnemyReferenceVariantV251 } from '../src/enemy-reference-variants-v251.js';
import { getEnemyStaticPoseV96 } from '../src/enemy-static-poses-v96.js';
import { createUserCasteActorV87, drawUserCastePoseV87, getUserPoseVisibleBoundsV95,
  getUserPoseHabitatLimitsV95, confineUserPoseToHabitatV95, moveUserPoseWithinHabitatV95 } from '../src/enemy-user-pose-runtime-v87.js';
import { BIOFORGE_TERRESTRIAL_ROSTER_V80, configureBioforgeV80, sanitizeBioforgeV80, validateBioforgeSelectionV80 } from '../src/bioforge-session-v80.js';
import { resolveEnemyBehaviorV119 } from '../src/enemy-behavior-registry-v119.js';
import { createBuildAssetFilter } from './build-asset-filter.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { PUBLIC_XENO_REFERENCE_ROOT_V251 as folder, PUBLIC_XENO_REFERENCE_PATHS_V251,
  XENO_REFERENCE_SOURCE_ONLY_V251, verifyXenoReferenceAdmissionsV251 } from './public-xeno-reference-admissions-v251.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const expected194 = ['xeno-serpentine','xeno-albino-serpentine','xeno-elephant','queen-xeno-serpentine','mother-xeno','hatsune-born-xeno','xeno-praetorian-serpentine','dinho-variant','xeno-hri'];
const expected195 = ['robot-xeno-obsidian','robot-xeno-ivory','robot-xeno-crown','robot-xeno-tactical','robot-xeno-revenant','robot-xeno-amethyst','robot-xeno-crimson','robot-xeno-sakura','xeno-flying-azure','xeno-flying-crown','red-devil-xeno','king-red-xeno','queen-four-wings-flying'];
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-7, `${a} != ${b}`);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
// Independent RGBA PNG decoding uses Node's standard library only. A source
// header/hash alone cannot certify the alpha envelope used by gameplay.
function decodeAlpha(bytes){
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
  assert.deepEqual([bytes[24],bytes[25],bytes[28]],[8,6,0],'Native sprites must be8-bit, non-interlaced RGBA.');
  const chunks=[];
  for(let offset=8;offset<bytes.length;){const n=bytes.readUInt32BE(offset);if(bytes.toString('ascii',offset+4,offset+8)==='IDAT')chunks.push(bytes.subarray(offset+8,offset+8+n));offset+=n+12;}
  const raw=inflateSync(Buffer.concat(chunks)),stride=width*4;
  assert.equal(raw.length,(stride+1)*height);
  const paeth=(a,b,c)=>{const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);return x<=y&&x<=z?a:y<=z?b:c;};
  const bounds=[width,height,0,0];let previous=Buffer.alloc(stride),at=0,visible=0;
  for(let y=0;y<height;y++){
    const kind=raw[at++],row=Buffer.alloc(stride);assert.ok(kind<=4);
    for(let i=0;i<stride;i++){
      const a=i>=4?row[i-4]:0,b=previous[i],c=i>=4?previous[i-4]:0;
      const predictor=kind===0?0:kind===1?a:kind===2?b:kind===3?Math.floor((a+b)/2):paeth(a,b,c);
      row[i]=(raw[at++]+predictor)&255;
    }
    for(let x=0;x<width;x++)if(row[x*4+3]){visible++;bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);bounds[2]=Math.max(bounds[2],x+1);bounds[3]=Math.max(bounds[3],y+1);}
    previous=row;
  }
  return {width,height,bounds,visible,transparent:width*height-visible};
}
const decoded=Object.fromEntries(assets.map(asset=>{const path=resolve(root,'.'+asset.path);return [path,decodeAlpha(readFileSync(path))];}));

test('all 22 stable identities retain their source series, distinct artwork and exact publication admission', async () => {
  assert.equal(assets.length,22); assert.equal(profiles.length,22); assert.equal(fighters.length,22);
  assert.deepEqual(assets.filter(a=>a.series===194).map(a=>a.slug).sort(),[...expected194].sort());
  assert.deepEqual(assets.filter(a=>a.series===195).map(a=>a.slug).sort(),[...expected195].sort());
  assert.equal(new Set(assets.map(a=>a.sha256)).size,22);
  assert.equal(new Set(profiles.map(p=>p.id)).size,22);
  assert.equal((await verifyXenoReferenceAdmissionsV251(root)).runtimeSprites,22);
  const filter=createBuildAssetFilter(root);
  assert.equal(filter(resolve(root,folder)),true);
  for(const path of PUBLIC_XENO_REFERENCE_PATHS_V251){
    assert.equal(filter(resolve(root,path)),true,path);
    assert.equal(isPublicDistributionPathV86(path,{built:true}),true,path);
  }
  for(const path of XENO_REFERENCE_SOURCE_ONLY_V251){
    assert.equal(isPublicDistributionPathV86(path),true,path);
    assert.equal(isPublicDistributionPathV86(path,{built:true}),false,path);
  }
  for(const name of ['candidate.png','xeno-serpentine-old.png','nested/xeno-hri.png','manifest.json']){
    const path=folder+'/'+name;assert.equal(filter(resolve(root,path)),false,path);
    assert.equal(isPublicDistributionPathV86(path),false,path);
  }
  const shell=readFileSync(resolve(root,'sw.js'),'utf8');
  for(const path of [...PUBLIC_XENO_REFERENCE_PATHS_V251,'src/xeno-reference-assets-v251.js','src/enemy-reference-variants-v251.js','src/xeno-trials-flight-v251.js','src/bioforge-mobile-view-v251.js'])
    assert.ok(shell.includes(`'/${path}'`),path);
});

test('unknown slugs, wrong series, malformed geometry and forged image metadata cannot enter the native registry', () => {
  const a=assets[0];
  for(const bad of [{slug:'unknown'},{series:1},{path:a.path.replace('.png','.jpg')},{sha256:'bad'},
    {sourceWidth:0},{alphaBounds:[0,0,0,0]},{pivot:{x:.5,y:0}},{sourceFacing:0}])
    assert.throws(()=>createEnemyReferenceVariantV251({...a,...bad}),/Invalid V251/);
  assert.equal(createUserCasteActorV87({id:'bad',profileId:'pose-v195-unknown'},700),null);
  assert.equal(validateBioforgeSelectionV80({profileId:'pose-v195-unknown',quantity:1}).ok,false);
});

for(const asset of assets){
  test(`${asset.slug}: native PNG hash, alpha envelope, two facings and saved lab identity agree`,()=>{
    const path=resolve(root,'.'+asset.path), png=decoded[path];
    assert.equal(hash(readFileSync(path)),asset.sha256);
    assert.deepEqual([png.width,png.height],[asset.sourceWidth,asset.sourceHeight]);
    assert.deepEqual(png.bounds,asset.alphaBounds);
    const [left,top,right,bottom]=png.bounds;
    assert.ok(left>0&&top>0&&right<png.width&&bottom<png.height,'Full silhouette has transparent margins.');
    assert.ok(png.visible>1000&&png.transparent>png.width*png.height*.05);
    const p=getEnemyStaticPoseV96(`pose-v${asset.series}-${asset.slug}`);
    assert.equal(p,profiles.find(p=>p.basename===asset.slug));assert.equal(p.sourceSeries,asset.series);
    assert.equal(p.visualRevision,251);assert.equal(p.reviewStatus,'reconstructed-static-adaptation');assert.equal(p.canonExact,false);assert.equal(p.identityVerified,false);
    assert.equal(p.sourceSha256,null);assert.equal(p.originalPath,null);assert.equal(p.animationStatus,'four-pose-adaptation');
    assert.equal(p.automaticEncounter,false);assert.equal(p.acid,0);assert.equal(p.rangedBehavior,'melee');
    assert.equal(BIOFORGE_TERRESTRIAL_ROSTER_V80.find(e=>e.profileId===p.id)?.path,p.path);
    assert.equal(validateBioforgeSelectionV80({profileId:p.id,quantity:1}).ok,true);
    const saved=configureBioforgeV80(null,{profileId:p.id,quantity:1});assert.equal(saved.applied,true);
    assert.equal(sanitizeBioforgeV80(JSON.parse(JSON.stringify(saved.state))).configuration.profileId,p.id);
    const actor=createUserCasteActorV87({id:'fixture:'+asset.slug,profileId:p.id},700);
    const stack=[],draws=[],ctx={save(){stack.push(1);},restore(){assert.equal(stack.pop(),1);},translate(){},scale(){},drawImage(image){draws.push(image.src);}};
    const image={src:p.path,complete:true,naturalWidth:asset.sourceWidth,naturalHeight:asset.sourceHeight};
    for(const facing of [-1,1]){
      actor.facing=facing;const b=getUserPoseVisibleBoundsV95(actor);
      assert.ok(actor.x>=b.x-1e-7&&actor.x+actor.w<=b.x+b.w+1e-7,'Horizontal contact body stays inside its silhouette.');
      assert.ok(actor.y>=b.y-1e-7&&actor.y+actor.h<=b.y+b.h+1e-7,'Vertical contact body stays inside its silhouette.');
      if(p.groundContact){near(b.y+b.h,700);near(asset.pivot.y*png.height,bottom);}
      assert.equal(drawUserCastePoseV87(ctx,actor,image),true);
    }
    assert.deepEqual(draws,[p.path,p.path]);assert.equal(stack.length,0);
    assert.equal(actor.rangedBehavior,'melee');assert.equal(actor.acid,0);
    if(p.mechanical){assert.equal(p.biology,'synthetic');assert.equal(resolveEnemyBehaviorV119(p).family,'automaton');}
  });
}

for(const p of profiles.filter(p=>p.locomotion==='flying'))test(`${p.basename}: actual lab movement confines the complete wings at either facing`,()=>{
  const actor=createUserCasteActorV87({id:'air:'+p.basename,profileId:p.id},700);
  const volume={id:'air-fixture',kind:'air',active:true,x:0,y:0,w:2880,h:720};
  const limits=getUserPoseHabitatLimitsV95(actor,volume);assert.ok(limits);
  actor.x=-1e6;actor.y=1e6;assert.equal(confineUserPoseToHabitatV95(actor,volume),true);
  const engine={walls:[],platforms:[],covers:[],doors:[]};
  for(const facing of [-1,1]){
    actor.facing=facing;assert.equal(moveUserPoseWithinHabitatV95(engine,actor,volume,800,-100),true);
    const b=getUserPoseVisibleBoundsV95(actor);assert.ok(b.x>=-1e-7&&b.y>=-1e-7&&b.x+b.w<=2880+1e-7&&b.y+b.h<=720+1e-7);
  }
});
