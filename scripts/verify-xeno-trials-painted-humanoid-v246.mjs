import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
import {XENO_TRIALS_FIGHTERS_V96,getXenoTrialsArtV96} from '../src/xeno-trials-data-v96.js';
import {normalizeXenoTrialsPaintedFrameContractV241} from '../src/xeno-trials-painted-atlas-v241.js';
import {XENO_TRIALS_PAINTED_FRAMES_V245 as previous} from '../src/xeno-trials-painted-atlas-v245.js';
import {XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V246 as entries} from '../src/xeno-trials-painted-humanoid-v246.js';
import {getXenoTrialsSpriteAtlasV188} from '../src/xeno-trials-sprite-atlas-v188.js';
import {getXenoTrialsSpriteAtlasV189} from '../src/xeno-trials-sprite-atlas-v189.js';
import {getXenoTrialsRuntimeSpriteAtlas} from '../src/xeno-trials-sprite-atlas-v191.js';
import {getEnemyImportAttackV109} from '../src/enemy-import-attacks-v109.js';
import {getXenoTrialsGroundedPaintedActionsV223} from '../src/xeno-trials-poses-v209.js';
import {getXenoTrialsRuntimeActionAtlases} from '../src/xeno-trials-action-atlas-v199.js';
const assets=[...new Set(entries.map(e=>e.path))];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const key=e=>JSON.stringify([e.fighterId,e.profileId,e.variant??null,e.kind,e.action??null,e.phase??null]);
const guardian='import-game-dd-guardian',commando='import-game-dd-wy-commando';
const sourceSpecs=new Map([
 [guardian,{profile:'pose-v106-import-game-dd-guardian',sha:'9c78992ce49b080c73fef68a9813a1717970b5dae4be4e03d409a9876169d1c8',facing:-1,stature:567,keys:['heavy.windup','heavy.contact','heavy.recovery','low.windup'],rects:[[0,0,568,595],[568,0,732,595],[0,595,650,615],[650,595,650,615]]}],
 [commando,{profile:'pose-v106-import-game-dd-wy-commando',sha:'1bcafd4c6b5e06611d0184c317f76422749d43e4b97a14f39316eef3eca3c012',facing:-1,stature:587,keys:['light.windup','light.contact','light.recovery','low.contact'],rects:[[0,0,560,640],[560,0,701,640],[0,640,560,607],[560,640,701,607]]}]
]);
function decodePng(bytes) {
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  let width, height; const parts = [];
  for (let at = 8; at < bytes.length;) {
    const count = bytes.readUInt32BE(at), type = bytes.toString('ascii', at + 4, at + 8);
    const body = bytes.subarray(at + 8, at + 8 + count);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      assert.equal(body[8], 8); assert.equal(body[9], 6); assert.equal(body[12], 0);
    }
    if (type === 'IDAT') parts.push(body);
    at += count + 12;
  }
  const stride = width * 4, raw = inflateSync(Buffer.concat(parts));
  const rgba = Buffer.alloc(width * height * 4);
  assert.equal(raw.length, height * (stride + 1));
  const paeth = (a, b, c) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]; assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x, a = x >= 4 ? rgba[at - 4] : 0;
      const b = y ? rgba[at - stride] : 0, c = x >= 4 && y ? rgba[at - stride - 4] : 0;
      const predictor = filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b
        : filter === 3 ? Math.floor((a + b) / 2) : paeth(a, b, c);
      rgba[at] = (raw[y * (stride + 1) + 1 + x] + predictor) & 255;
    }
  }
  return { width, height, rgba, alpha: (x, y) => rgba[(y * width + x) * 4 + 3] };
}
const decoded = new Map(await Promise.all(assets.map(async path => {
  const bytes = await readFile(new URL(`..${path}`, import.meta.url));
  return [path, { bytes, ...decodePng(bytes) }];
})));

test('two original full RGBA PNGs contain eight distinct complete measured cells',()=>{
 assert.equal(entries.length,8);assert.equal(assets.length,2);assert.equal(new Set(entries.map(e=>e.id)).size,8);const signatures=new Set();
 for(const e of entries){
  const im=decoded.get(e.path),[sx,sy,w,h]=e.sourceRect;assert.equal(hash(im.bytes),e.sha256);assert.deepEqual([im.width,im.height],[e.sourceWidth,e.sourceHeight]);
  assert.ok(im.width>1000&&im.height>1000&&im.bytes.length>300000);assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
  const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,opaqueBorder=0,zero=0,mass=0,low=0,peak=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.rgba.copy(crop,(y*w+x)*4,at,at+4);
   if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
   if(x===0||y===0||x===w-1||y===h-1){edge=Math.max(edge,a);if(a>=128)opaqueBorder++}if(!a)zero++;mass+=a;if(a<16)low+=a;peak=Math.max(peak,a);
  }
  assert.deepEqual([l,t,r+1,b+1],e.alphaBounds);assert.equal(hash(crop),e.pixelSha256);signatures.add(e.pixelSha256);
  assert.ok(zero/(w*h)>.65&&mass>1e6&&peak>=240);assert.ok(low/mass<.002);assert.ok(Math.abs(low/mass-e.lowAlphaMassFraction)<1e-12);
  assert.equal(edge,e.cutEdgeAlphaMax);assert.equal(opaqueBorder,0);
  assert.ok(edge<=2,e.id);assert.ok(l>=4&&t>=4&&r<w-4&&b<h-4,e.id);
  assert.equal(e.supports.length,2);assert.notDeepEqual(e.supports[0],e.supports[1]);assert.equal(e.rootY,Math.max(...e.supports.map(p=>p[1])));
  assert.ok(e.rootX>=l&&e.rootX<=r&&e.rootY<=b&&b-e.rootY<=2);
  for(const[x,y]of e.supports){assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=e.rootY-35&&y<=e.rootY);assert.ok(im.alpha(sx+x,sy+y)>=128,e.id)}
 }
 assert.equal(signatures.size,8);
});
test('each family keeps its exact phase plan, one scale and nonoverlapping true crops',()=>{
 assert.deepEqual([...new Set(entries.map(e=>e.fighterId))],[guardian,commando]);
 for(const[id,s]of sourceSpecs){
  const group=entries.filter(e=>e.fighterId===id);assert.equal(group.length,4);assert.deepEqual(group.map(e=>e.action+'.'+e.phase),s.keys);
  assert.equal(new Set(group.map(e=>e.path)).size,1);assert.deepEqual([...new Set(group.map(e=>e.statureHeight))],[s.stature]);assert.deepEqual(group.map(e=>e.sourceRect),s.rects);
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y)}
 }
 for(const id of [guardian,commando]){const group=entries.filter(e=>e.fighterId===id);assert.ok(group[3].alphaBounds[3]-group[3].alphaBounds[1]<group[0].statureHeight)}
 assert.equal(entries[2].alphaBounds[3]-entries[2].alphaBounds[1],567);
 assert.equal(entries[4].alphaBounds[3]-entries[4].alphaBounds[1],587);
});
test('each frame independently pins neutral profile/hash/full crop/facing and observed atlas facing',async()=>{
 for(const[id,s]of sourceSpecs){const art=getXenoTrialsArtV96(id,null),bytes=await readFile(new URL('..'+art.path,import.meta.url)),im=decodePng(bytes);assert.deepEqual([im.width,im.height],[1024,1536]);
  for(const e of entries.filter(e=>e.fighterId===id)){const ref=e.referenceSource;assert.equal(e.profileId,s.profile);assert.equal(e.profileId,art.profileId);assert.equal(e.variant,null);
   assert.equal(ref.path,art.path);assert.equal(ref.sha256,s.sha);assert.equal(hash(bytes),ref.sha256);assert.equal(ref.sha256,art.sha256);
   assert.deepEqual([ref.width,ref.height],[1024,1536]);assert.deepEqual(ref.rect,[0,0,1024,1536]);assert.equal(ref.facing,art.sourceFacing);assert.equal(ref.facing,s.facing);
   assert.equal(e.sourceFacing,s.facing);assert.equal(e.sourceKind,'franchise-project-pose-adaptation');assert.ok(e.referenceUrls.length>0);assert.ok(e.path.startsWith('/assets/openai/xeno-trials-v246/humanoid/'));
  }
 }
});
test('eight keys are genuinely additional to the post-V245 registry',()=>{
 const old=new Set(previous.map(key));assert.equal(new Set(entries.map(key)).size,8);for(const e of entries)assert.ok(!old.has(key(e)),e.id);
 assert.equal(previous.filter(e=>e.fighterId===guardian).length,8);assert.equal(previous.filter(e=>e.fighterId===commando).length,4);
});
test('deeply frozen V246 raw data obeys the unchanged strict V241 measured-cell contract',()=>{
 const policy={revision:246,prefix:'/assets/openai/xeno-trials-v246/',actions:['heavy','light','low'],passiveKinds:[]};assert.ok(Object.isFrozen(entries));
 for(const e of entries){assert.equal(e.kind,'pose');assert.equal(e.visualRevision,246);assert.equal(e.canonExact,false);assert.equal(e.alphaThreshold,16);
  for(const v of[e,e.sourceRect,e.alphaBounds,e.referenceSource,e.referenceSource.rect,e.supports,...e.supports,e.referenceUrls])assert.ok(Object.isFrozen(v));
  assert.ok(normalizeXenoTrialsPaintedFrameContractV241(e,policy),e.id);
 }
 for(const patch of[{visualRevision:244},{variant:'other'},{sourceWidth:1},{profileId:'different'},{canonExact:true},{action:'unsupported'},{sourceRect:[0,0,1,1]},{rootY:-1}])assert.equal(normalizeXenoTrialsPaintedFrameContractV241({...entries[0],...patch},policy),null);
});

test('neither identity already owns a legacy or shared attack bitmap',()=>{
 for(const id of sourceSpecs.keys()){
  const fighter={...XENO_TRIALS_FIGHTERS_V96.find(f=>f.id===id),variant:null,x:500,y:0,facing:1,stun:0},art=getXenoTrialsArtV96(id,null);
  assert.equal(getXenoTrialsSpriteAtlasV188(fighter,art),null);assert.equal(getXenoTrialsSpriteAtlasV189(fighter,art),null);assert.equal(getXenoTrialsRuntimeSpriteAtlas(fighter,art),null);
  assert.equal(getEnemyImportAttackV109(art),null);assert.deepEqual(getXenoTrialsGroundedPaintedActionsV223(fighter,art),[]);assert.deepEqual(getXenoTrialsRuntimeActionAtlases(fighter,art),[]);
 }
});
