import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from '../src/xeno-trials-painted-atlas-v241.js';
import { XENO_TRIALS_PAINTED_FRAMES_V242 as previous } from '../src/xeno-trials-painted-atlas-v242.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V243 as entries } from '../src/xeno-trials-painted-retries-v243.js';
const hash = value => createHash('sha256').update(value).digest('hex');
const assets = [...new Set(entries.map(e => e.path))];
const planned = new Map([
  ['mire-v209-bigchap', ['select', 'intro', 'victory', 'guard']],
  ['mire-v210-scorched', ['select', 'intro', 'victory', 'guard']],
  ['mire-v210-predalien-avpr', ['guard', 'low', 'evade']],
  ['mire-v209-six', ['select', 'intro', 'victory', 'guard']],
  ['crusher-acm', ['select', 'intro', 'victory', 'low']]
]);
const key = e => JSON.stringify([e.fighterId,e.profileId,e.variant??null,e.kind,e.action??null,e.phase??null]);
// Source widths/heights bind logical art cells. Extra texture fields pin the
// physical WebP/PNG sizes for the two historical V209 sheets and new Scorched.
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
test('five unchanged PNGs contain nineteen unique measured complete silhouettes', () => {
  assert.equal(entries.length,19); assert.equal(assets.length,5);
  assert.equal(new Set(entries.map(e=>e.id)).size,19);
  const pixels=new Set();
  for(const e of entries){
    const im=decoded.get(e.path),[sx,sy,w,h]=e.sourceRect;
    assert.equal(hash(im.bytes),e.sha256);
    assert.deepEqual([im.width,im.height],[e.sourceWidth,e.sourceHeight]);
    assert.ok(im.bytes.length>300000&&im.width>1000&&im.height>700);
    assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
    let l=w,t=h,r=-1,b=-1,edge=0,zero=0,mass=0,low=0,peak=0;
    const crop=Buffer.alloc(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;
      im.rgba.copy(crop,(y*w+x)*4,at,at+4);
      if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
      if(x===0||y===0||x===w-1||y===h-1)edge=Math.max(edge,a);
      if(!a)zero++;mass+=a;if(a<16)low+=a;peak=Math.max(peak,a);
    }
    assert.deepEqual([l,t,r+1,b+1],e.alphaBounds);
    assert.equal(hash(crop),e.pixelSha256);pixels.add(hash(crop));
    assert.ok(l>=4&&t>=4&&r<w-4&&b<h-4,e.id);
    assert.ok(peak>=240&&mass>1e6&&zero/(w*h)>.55,e.id);
    assert.equal(edge,e.cutEdgeAlphaMax);assert.ok(edge<=2,e.id);
    assert.ok(Math.abs(low/mass-e.lowAlphaMassFraction)<1e-12);
    // Root-authorized local limits after clear/dark Canvas review. Historical
    // verifier thresholds and shared runtime guards are unchanged.
    const limit=e.fighterId==='mire-v209-six'?.0033:.003;
    assert.ok(low/mass<limit,e.id);
    assert.ok(e.rootX>=l&&e.rootX<=r&&e.rootY>=b-2&&e.rootY<=b,e.id);
    const evade=e.fighterId==='mire-v210-predalien-avpr'&&e.kind==='evade';
    assert.equal(e.supports.length,e.fighterId==='crusher-acm'?4:evade?1:2,e.id);
    for(const[x,y]of e.supports){
      assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=e.rootY-35&&y<=e.rootY,e.id);
      assert.ok(im.alpha(sx+x,sy+y)>=128,e.id);
    }
  }
  assert.equal(pixels.size,19);
});
test('closed five-identity state plan adds no duplicate key or new attack',()=>{
  const old=new Set(previous.map(key));assert.equal(new Set(entries.map(key)).size,19);
  assert.deepEqual([...new Set(entries.map(e=>e.fighterId))],[...planned.keys()]);
  for(const[id,kinds]of planned){
    const group=entries.filter(e=>e.fighterId===id);
    assert.deepEqual(group.map(e=>e.kind),kinds);assert.equal(new Set(group.map(e=>e.path)).size,1);
    assert.equal(new Set(group.map(e=>e.statureHeight)).size,1);assert.ok(group[0].statureHeight>300);
    for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
      const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;
      assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);
    }
    const lower=group.find(e=>e.kind==='low'||e.kind==='guard');
    assert.ok(lower.alphaBounds[3]-lower.alphaBounds[1]<=group[0].statureHeight);
  }
  for(const e of entries){assert.ok(!old.has(key(e)),e.id);assert.equal(e.variant,null);assert.equal(e.action,null);assert.equal(e.phase,null);}
});
test('exact logical art bindings and separately declared physical source dimensions are honest',async()=>{
  const sourceFiles=new Map();
  for(const e of entries){
    const art=getXenoTrialsArtV96(e.fighterId,null),ref=e.referenceSource;
    assert.equal(e.profileId,art.profileId);assert.equal(ref.path,art.path);
    assert.deepEqual([ref.width,ref.height],[art.sourceWidth,art.sourceHeight]);
    assert.deepEqual(ref.rect,art.sourceRectV209??[0,0,art.sourceWidth,art.sourceHeight]);
    assert.equal(ref.facing,art.sourceFacing);assert.equal(e.sourceFacing,art.sourceFacing);
    if(art.sha256!==undefined)assert.equal(ref.sha256,art.sha256);
    const bytes=await readFile(new URL(`..${ref.path}`,import.meta.url));assert.equal(hash(bytes),ref.sha256);
    sourceFiles.set(ref.path,bytes);
    let physical;
    if(ref.path.endsWith('.webp')){
      assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
      const chunk=bytes.toString('ascii',12,16);
      if(chunk==='VP8L'){
        assert.equal(bytes[20],0x2f);const bits=bytes.readUInt32LE(21);
        physical=[1+(bits&0x3fff),1+((bits>>>14)&0x3fff)];
      }else{
        assert.equal(chunk,'VP8X');physical=[1+bytes.readUIntLE(24,3),1+bytes.readUIntLE(27,3)];
      }
    }else{assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');physical=[bytes.readUInt32BE(16),bytes.readUInt32BE(20)];}
    assert.deepEqual(physical,[ref.textureWidth??ref.width,ref.textureHeight??ref.height]);
    if(['mire-v209-bigchap','mire-v209-six'].includes(e.fighterId))assert.deepEqual([ref.width,ref.height,...ref.rect],[256,256,0,0,256,256]);
    if(e.fighterId==='mire-v209-bigchap')assert.deepEqual(physical,[1024,2048]);
    if(e.fighterId==='mire-v209-six')assert.deepEqual(physical,[1024,1024]);
    assert.ok(e.path.startsWith('/assets/openai/xeno-trials-v243/retries/'));
  }
  assert.equal(sourceFiles.size,5);
});
test('Scorched correction keeps the untouched previous MIRE evidence and counts four keys only',async()=>{
  const group=entries.filter(e=>e.fighterId==='mire-v210-scorched');assert.equal(group.length,4);
  const select=group[0],ref=select.referenceSource,previousRef=select.previousProjectReference;
  assert.equal(ref.path,select.path);assert.equal(ref.sha256,select.sha256);
  assert.deepEqual([ref.width,ref.height,...ref.rect],[631,600,0,0,631,600]);
  assert.deepEqual([ref.textureWidth,ref.textureHeight],[1262,1246]);
  assert.deepEqual(select.sourceRect,[0,0,631,600]);
  assert.deepEqual(previousRef.rect,[167,12,338,480]);assert.notEqual(previousRef.path,ref.path);
  assert.equal(hash(await readFile(new URL(`..${previousRef.path}`,import.meta.url))),previousRef.sha256);
  for(const e of group){assert.deepEqual(e.previousProjectReference,previousRef);assert.equal(e.sourceKind,'franchise-reference-adaptation');assert.match(e.sourceWork,/concept/);}
  const pred=entries.filter(e=>e.fighterId==='mire-v210-predalien-avpr');
  assert.equal(pred[1].rootY,699);assert.deepEqual(pred[1].supports,[[295,699],[335,696]]);
  assert.equal(pred[2].rootY,702);assert.deepEqual(pred[2].supports,[[206,702]]);
});
test('deeply frozen retry metadata passes strict passive-only V243 cell admission',()=>{
  const policy={revision:243,prefix:'/assets/openai/xeno-trials-v243/',actions:[],passiveKinds:['guard','low','evade']};
  assert.ok(Object.isFrozen(entries));
  for(const e of entries){
    assert.equal(e.visualRevision,243);assert.equal(e.canonExact,false);assert.equal(e.alphaThreshold,16);
    for(const v of[e,e.sourceRect,e.alphaBounds,e.referenceSource,e.referenceSource.rect,e.supports,...e.supports])assert.ok(Object.isFrozen(v));
    assert.ok(normalizeXenoTrialsPaintedFrameContractV241(e,policy),e.id);
  }
  for(const patch of[{visualRevision:242},{variant:'other'},{profileId:'other'},{kind:'pose',action:'light',phase:'contact'},{canonExact:true},{rootY:-1}])assert.equal(normalizeXenoTrialsPaintedFrameContractV241({...entries[0],...patch},policy),null);
});
