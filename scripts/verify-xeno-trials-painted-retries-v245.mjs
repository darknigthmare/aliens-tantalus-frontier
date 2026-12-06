import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
import {getXenoTrialsArtV96} from '../src/xeno-trials-data-v96.js';
import {normalizeXenoTrialsPaintedFrameContractV241} from '../src/xeno-trials-painted-atlas-v241.js';
import {XENO_TRIALS_PAINTED_FRAMES_V244 as previous} from '../src/xeno-trials-painted-atlas-v244.js';
import {XENO_TRIALS_PAINTED_RETRIED_FRAMES_V245 as entries} from '../src/xeno-trials-painted-retries-v245.js';
const assets=[...new Set(entries.map(e=>e.path))];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const key=e=>JSON.stringify([e.fighterId,e.profileId,e.variant??null,e.kind,e.action??null,e.phase??null]);
const sourceSpecs=new Map([
 ['gorilla',{profile:'pose-v94-kenner-gorilla',sha:'c91b539cebeb76fd69ac39ef5c9966166584a45f8a51a064c09a7306d54f4685',logical:[1254,1254],physical:[1254,1254],stature:677,keys:['intro','victory','guard']}],
 ['mire-v210-predalien-avpr',{profile:'design-v210-predalien-avpr',sha:'dc9dec47f5dccd1c1a42f4390b9cf050ee8b80043f43bed89d77c43f28bab792',logical:[1536,1024],physical:[1536,1024],stature:476,keys:['heavy.windup','heavy.contact','heavy.recovery','low.contact']}],
 ['mire-v210-scorched',{profile:'design-v210-scorched',sha:'cbe56984ea1f42b12c7093676627b46a7314ec769e9ee37100515b126a887cab',logical:[631,600],physical:[1262,1246],stature:460,keys:['anti-air.windup','anti-air.contact','anti-air.recovery','low.contact']}]
]);
const rejectedOriginalGorillaSha='02c129e451f9bce74eef6be363c7628698a228ef7ef27e1ee3e4f1b5376cc6f8';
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

test('three final original RGBA PNGs contain eleven complete unique admitted cells',()=>{
 assert.equal(entries.length,11);assert.equal(assets.length,3);assert.equal(new Set(entries.map(e=>e.id)).size,11);const unique=new Set();
 for(const e of entries){const im=decoded.get(e.path),[sx,sy,w,h]=e.sourceRect;assert.equal(hash(im.bytes),e.sha256);assert.notEqual(e.sha256,rejectedOriginalGorillaSha);
  assert.deepEqual([im.width,im.height],[e.sourceWidth,e.sourceHeight]);assert.ok(im.width>1000&&im.height>700&&im.bytes.length>300000);
  assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
  const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,opaqueBorder=0,mass=0,low=0,zero=0,peak=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.rgba.copy(crop,(y*w+x)*4,at,at+4);
   if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}if(x===0||y===0||x===w-1||y===h-1){edge=Math.max(edge,a);if(a>=128)opaqueBorder++}
   mass+=a;if(a<16)low+=a;if(!a)zero++;peak=Math.max(peak,a);
  }
  assert.equal(hash(crop),e.pixelSha256);unique.add(e.pixelSha256);assert.deepEqual([l,t,r+1,b+1],e.alphaBounds);
  assert.ok(peak>=240&&mass>1e6&&zero/(w*h)>.55);assert.ok(l>=4&&t>=4&&r<w-4&&b<h-4);assert.equal(edge,e.cutEdgeAlphaMax);assert.ok(edge<=2);assert.equal(opaqueBorder,0);
  assert.ok(Math.abs(low/mass-e.lowAlphaMassFraction)<1e-12);
  if(e.id==='v245-retry-scorched-anti-air-contact'){
   // Exact-cell approval after actual nativeV105 light/dark root review.
   assert.equal(e.sha256,'f2cb59dafdfd7701257e24311887fb202082a78d5436afb7fc33aef509ec29ae');
   assert.deepEqual(e.sourceRect,[768,0,768,512]);assert.deepEqual(e.alphaBounds,[118,16,631,488]);assert.ok(low/mass<.0033);
  }else assert.ok(low/mass<.003,e.id);
  assert.equal(e.supports.length,2);assert.notDeepEqual(e.supports[0],e.supports[1]);assert.equal(e.rootY,Math.max(...e.supports.map(p=>p[1])));
  assert.ok(e.rootX>=l&&e.rootX<=r&&e.rootY<=b&&b-e.rootY<=2);
  for(const[x,y]of e.supports){assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=e.rootY-35&&y<=e.rootY);assert.ok(im.alpha(sx+x,sy+y)>=128,e.id)}
 }
 assert.equal(unique.size,11);
});
test('closed three-identity plan has only three repaired Gorilla poses, plus two actual attack quartets',()=>{
 assert.deepEqual([...new Set(entries.map(e=>e.fighterId))],[...sourceSpecs.keys()]);
 const old=new Set(previous.map(key));assert.equal(new Set(entries.map(key)).size,11);
 for(const[id,s]of sourceSpecs){const group=entries.filter(e=>e.fighterId===id);assert.deepEqual(group.map(e=>e.action?e.action+'.'+e.phase:e.kind),s.keys);
  assert.deepEqual([...new Set(group.map(e=>e.statureHeight))],[s.stature]);assert.equal(new Set(group.map(e=>e.path)).size,1);
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y)}
 }
 for(const e of entries){assert.ok(!old.has(key(e)),e.id);assert.equal(e.variant,null)}
 assert.equal(entries.filter(e=>e.fighterId==='gorilla').length,3);assert.ok(!entries.some(e=>['queen','mire-v209-deacon','warrior'].includes(e.fighterId)));
});
test('all neutral bindings pin the real exact logical crop and physical texture separately',async()=>{
 for(const[id,s]of sourceSpecs){const art=getXenoTrialsArtV96(id,null),bytes=await readFile(new URL('..'+art.path,import.meta.url)),im=decodePng(bytes);assert.deepEqual([im.width,im.height],s.physical);assert.equal(hash(bytes),s.sha);
  for(const e of entries.filter(e=>e.fighterId===id)){const ref=e.referenceSource;assert.equal(e.profileId,s.profile);assert.equal(e.profileId,art.profileId);assert.equal(ref.path,art.path);assert.equal(ref.sha256,s.sha);
   if(art.sha256!==undefined)assert.equal(ref.sha256,art.sha256);assert.deepEqual([ref.width,ref.height],s.logical);assert.deepEqual(ref.rect,art.sourceRectV209??[0,0,...s.logical]);
   assert.deepEqual([ref.textureWidth??ref.width,ref.textureHeight??ref.height],s.physical);assert.equal(ref.facing,art.sourceFacing);assert.equal(ref.facing,1);assert.equal(e.sourceFacing,1);
   assert.ok(e.path.startsWith('/assets/openai/xeno-trials-v245/retries/'));assert.ok(e.referenceUrls.length>0);
   if(id==='mire-v210-scorched'){assert.equal(ref.path,'/assets/openai/xeno-trials-v243/retries/scorched-presentations-guard-v243.png');assert.deepEqual(ref.rect,[0,0,631,600]);assert.equal(e.sourceKind,'franchise-reference-adaptation');assert.match(e.sourceWork,/concept/)}
  }
 }
});
test('Gorilla feet and roots exclude the low hand and the transparent gap between toe tips',()=>{
 const g=entries.filter(e=>e.fighterId==='gorilla'),im=decoded.get(g[0].path);assert.equal(g[0].sha256,'76673948b3f069b13a49c28aae80caa502d20a5a06e2a766e4db0dd88dbfda37');
 assert.deepEqual(g[0].supports,[[324,696],[404,675]]);assert.equal(g[0].rootY,696);assert.equal(g[0].rootX,364);
 assert.ok(!g[0].supports.some(([x,y])=>x===475&&y===697||x===559&&y===684));
 assert.deepEqual(g[1].supports,[[382,701],[501,686]]);assert.ok(im.alpha(724+369,701)<128,'Arithmetic median lies between real toe tips and cannot support weight');
 assert.ok(g.every(e=>e.cutEdgeAlphaMax<=1&&e.lowAlphaMassFraction<.003));
});
test('deeply frozen final V245 retries obey the unchanged strict measured-cell contract',()=>{
 const policy={revision:245,prefix:'/assets/openai/xeno-trials-v245/',actions:['heavy','anti-air','low'],passiveKinds:['guard']};assert.ok(Object.isFrozen(entries));
 for(const e of entries){assert.equal(e.visualRevision,245);assert.equal(e.canonExact,false);assert.equal(e.alphaThreshold,16);
  for(const v of[e,e.sourceRect,e.alphaBounds,e.referenceSource,e.referenceSource.rect,e.supports,...e.supports,e.referenceUrls])assert.ok(Object.isFrozen(v));assert.ok(normalizeXenoTrialsPaintedFrameContractV241(e,policy),e.id);
 }
 for(const patch of[{visualRevision:244},{variant:'other'},{profileId:'other'},{canonExact:true},{rootY:-1},{sourceWidth:1},{kind:'pose',action:'unsupported',phase:'contact'}])assert.equal(normalizeXenoTrialsPaintedFrameContractV241({...entries[0],...patch},policy),null);
});
