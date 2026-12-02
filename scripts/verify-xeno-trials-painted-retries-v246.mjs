import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
import {getXenoTrialsArtV96} from '../src/xeno-trials-data-v96.js';
import {normalizeXenoTrialsPaintedFrameContractV241 as normalize} from '../src/xeno-trials-painted-atlas-v241.js';
import {XENO_TRIALS_PAINTED_FRAMES_V245 as previous} from '../src/xeno-trials-painted-atlas-v245.js';
import {XENO_TRIALS_PAINTED_RETRIED_FRAMES_V246 as entries} from '../src/xeno-trials-painted-retries-v246.js';
const assets=[...new Set(entries.map(e=>e.path))],hash=b=>createHash('sha256').update(b).digest('hex');
const key=e=>JSON.stringify([e.fighterId,e.profileId,e.variant??null,e.kind,e.action??null,e.phase??null]);
const specs=new Map([
 ['queen',{profile:'castes-film_queen_aliens_1986',sha:'985abf27db63400d8a6a68101bfaa7dde3335da0e8986ea85c409ab30da5e991',atlasSha:'ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb',stature:453,keys:['select','intro','victory','low']}],
 ['grid',{profile:'castes-film_grid_avp_2004',sha:'49d756a01928adb1c3fa787d47efbb158da988699fd9d0008bf9a723a7002a74',atlasSha:'7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0',stature:437,keys:['anti-air.windup','anti-air.contact','anti-air.recovery','light.recovery']}]
]);
const rects=[[0,0,768,512],[768,0,768,512],[0,512,768,512],[768,512,768,512]];
// Exact eight-cell antialias bounds after actual light/dark Canvas review.
// Each cap is that measured fraction plus1e-8, never reusable for another key,
// original atlas SHA, sourceRect or local alphaBounds. Shared guards stay intact.
const alphaPins={
  "v246-retry-queen-select": {
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb",
    "rect": [
      0,
      0,
      768,
      512
    ],
    "bounds": [
      42,
      10,
      679,
      463
    ],
    "actual": 0.00462212436984712,
    "cap": 0.00462213436984712
  },
  "v246-retry-queen-intro": {
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb",
    "rect": [
      768,
      0,
      768,
      512
    ],
    "bounds": [
      31,
      69,
      732,
      462
    ],
    "actual": 0.004697267194481533,
    "cap": 0.004697277194481533
  },
  "v246-retry-queen-victory": {
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb",
    "rect": [
      0,
      512,
      768,
      512
    ],
    "bounds": [
      40,
      10,
      703,
      479
    ],
    "actual": 0.005340682949807383,
    "cap": 0.005340692949807383
  },
  "v246-retry-queen-low": {
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb",
    "rect": [
      768,
      512,
      768,
      512
    ],
    "bounds": [
      28,
      104,
      735,
      458
    ],
    "actual": 0.004876688080242666,
    "cap": 0.004876698080242666
  },
  "v246-retry-grid-anti-air-windup": {
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0",
    "rect": [
      0,
      0,
      768,
      512
    ],
    "bounds": [
      106,
      38,
      584,
      475
    ],
    "actual": 0.003544372355672373,
    "cap": 0.003544382355672373
  },
  "v246-retry-grid-anti-air-contact": {
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0",
    "rect": [
      768,
      0,
      768,
      512
    ],
    "bounds": [
      88,
      15,
      682,
      475
    ],
    "actual": 0.0037905134723309163,
    "cap": 0.003790523472330916
  },
  "v246-retry-grid-anti-air-recovery": {
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0",
    "rect": [
      0,
      512,
      768,
      512
    ],
    "bounds": [
      91,
      39,
      659,
      481
    ],
    "actual": 0.003369450378300698,
    "cap": 0.003369460378300698
  },
  "v246-retry-grid-light-recovery": {
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0",
    "rect": [
      768,
      512,
      768,
      512
    ],
    "bounds": [
      87,
      51,
      579,
      479
    ],
    "actual": 0.0035203106362858925,
    "cap": 0.0035203206362858924
  }
};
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

const decoded=new Map(await Promise.all(assets.map(async path=>{const bytes=await readFile(new URL('..'+path,import.meta.url));return[path,{bytes,...decodePng(bytes)}]})));
test('two original full RGBA atlases contain eight distinct whole cells with exact alpha pins',()=>{
 assert.equal(entries.length,8);assert.equal(assets.length,2);assert.equal(new Set(entries.map(e=>e.id)).size,8);const signatures=new Set();
 for(const e of entries){
  const im=decoded.get(e.path),[sx,sy,w,h]=e.sourceRect;assert.equal(hash(im.bytes),e.sha256);assert.equal(e.sha256,specs.get(e.fighterId).atlasSha);assert.deepEqual([im.width,im.height],[1536,1024]);assert.deepEqual([e.sourceWidth,e.sourceHeight],[1536,1024]);assert.ok(im.bytes.length>300000);
  const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,opaqueBorder=0,zero=0,mass=0,low=0,peak=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const v=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.rgba.copy(crop,(y*w+x)*4,at,at+4);
   if(v>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
   if(x===0||y===0||x===w-1||y===h-1){edge=Math.max(edge,v);if(v>=128)opaqueBorder++}if(!v)zero++;mass+=v;if(v<16)low+=v;peak=Math.max(peak,v);
  }
  assert.deepEqual([l,t,r+1,b+1],e.alphaBounds);assert.equal(hash(crop),e.pixelSha256);signatures.add(e.pixelSha256);assert.ok(zero/(w*h)>.65&&mass>1e6&&peak>=240);
  const pin=alphaPins[e.id];assert.ok(pin,e.id);assert.equal(e.sha256,pin.sha256);assert.deepEqual(e.sourceRect,pin.rect);assert.deepEqual(e.alphaBounds,pin.bounds);assert.ok(low/mass<=pin.cap,e.id);assert.ok(Math.abs(low/mass-pin.actual)<1e-12);assert.ok(Math.abs(low/mass-e.lowAlphaMassFraction)<1e-12);
  assert.equal(edge,e.cutEdgeAlphaMax);assert.ok(edge<=1,e.id);assert.equal(opaqueBorder,0);assert.ok(l>=10&&t>=10&&w-r-1>=10&&h-b-1>=10,e.id);
  assert.equal(e.supports.length,2);assert.notDeepEqual(e.supports[0],e.supports[1]);assert.equal(e.rootY,Math.max(...e.supports.map(p=>p[1])));assert.equal(e.rootX,e.supports.reduce((n,p)=>n+p[0],0)/2);assert.ok(e.rootX>=l&&e.rootX<=r&&b-e.rootY<=2);
  for(const[x,y]of e.supports){assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=e.rootY-35&&y<=e.rootY);assert.ok(im.alpha(sx+x,sy+y)>=128,e.id)}
 }
 assert.equal(signatures.size,8);assert.equal(Object.keys(alphaPins).length,8);
});
test('two fixed identity/state plans preserve body scale, full texture units and true nonoverlapping crops',()=>{
 assert.deepEqual([...new Set(entries.map(e=>e.fighterId))],['queen','grid']);
 for(const[id,s]of specs){const group=entries.filter(e=>e.fighterId===id);assert.equal(group.length,4);assert.deepEqual(group.map(e=>e.action?e.action+'.'+e.phase:e.kind),s.keys);assert.deepEqual(group.map(e=>e.sourceRect),rects);assert.equal(new Set(group.map(e=>e.path)).size,1);assert.deepEqual([...new Set(group.map(e=>e.statureHeight))],[s.stature]);
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y)}
 }
 const low=entries.find(e=>e.fighterId==='queen'&&e.kind==='low');assert.ok(low.alphaBounds[3]-low.alphaBounds[1]<453);assert.deepEqual(low.supports,[[349,456],[471,443]]);assert.deepEqual([low.rootX,low.rootY],[410,456]);assert.ok(!low.supports.some(p=>p[0]===589));
});
test('every frame pins its exact existing neutral profile, hash, full logical/physical rectangle and facing',async()=>{
 for(const[id,s]of specs){const art=getXenoTrialsArtV96(id,null),bytes=await readFile(new URL('..'+art.path,import.meta.url)),im=decodePng(bytes);assert.deepEqual([im.width,im.height],[1536,1024]);assert.equal(hash(bytes),s.sha);
  for(const e of entries.filter(e=>e.fighterId===id)){const ref=e.referenceSource;assert.equal(e.profileId,s.profile);assert.equal(e.profileId,art.profileId);assert.equal(e.variant,null);assert.equal(ref.path,art.path);assert.equal(ref.sha256,s.sha);assert.deepEqual([ref.width,ref.height],[1536,1024]);assert.deepEqual(ref.rect,[0,0,1536,1024]);assert.equal(ref.facing,art.sourceFacing);assert.equal(ref.facing,1);assert.equal(e.sourceFacing,1);assert.equal(e.sourceKind,'franchise-project-pose-adaptation');assert.ok(e.path.startsWith('/assets/openai/xeno-trials-v246/retries/'))}
 }
});
test('only the eight actual successful missing keys enter; no refused identities or existing keys',()=>{
 const old=new Set(previous.map(key));assert.equal(new Set(entries.map(key)).size,8);for(const e of entries){assert.ok(!old.has(key(e)),e.id);assert.ok(!['mire-v209-deacon','warrior'].includes(e.fighterId))}
});
test('deeply frozen V246 data preserves the strict V241 frame contract for pose/presentation/passive low',()=>{
 const policy={revision:246,prefix:'/assets/openai/xeno-trials-v246/',actions:['anti-air','light'],passiveKinds:['low']};assert.ok(Object.isFrozen(entries));
 for(const e of entries){assert.equal(e.visualRevision,246);assert.equal(e.canonExact,false);assert.equal(e.alphaThreshold,16);for(const v of[e,e.sourceRect,e.alphaBounds,e.referenceSource,e.referenceSource.rect,e.supports,...e.supports])assert.ok(Object.isFrozen(v));assert.ok(normalize(e,policy),e.id);if(e.kind!=='pose'){assert.equal(e.action,null);assert.equal(e.phase,null)}}
 for(const patch of[{visualRevision:245},{variant:'other'},{sourceWidth:1},{profileId:'different'},{canonExact:true},{action:'unsupported'},{sourceRect:[0,0,1,1]},{rootY:-1}])assert.equal(normalize({...entries[0],...patch},policy),null);
});
