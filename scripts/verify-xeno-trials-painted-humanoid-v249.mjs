import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
import {getXenoTrialsArtV96} from '../src/xeno-trials-data-v96.js';
import {normalizeXenoTrialsPaintedFrameContractV241} from '../src/xeno-trials-painted-atlas-v241.js';
import {XENO_TRIALS_PAINTED_FRAMES_V248 as previous} from '../src/xeno-trials-painted-atlas-v248.js';
import {drawXenoTrialsPaintedFrameV240} from '../src/xeno-trials-painted-atlas-v240.js';
import {getXenoTrialsRenderMetricsV105} from '../src/xeno-trials-geometry-v105.js';
import {XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V249 as entries} from '../src/xeno-trials-painted-humanoid-v249.js';

const assets=[...new Set(entries.map(e=>e.path))];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const key=e=>JSON.stringify([e.fighterId,e.profileId,e.variant??null,e.kind,e.action??null,e.phase??null]);
const cultist='dd-darwin-era-cultist',ape='import-wy-apesuit';
const specs=new Map([
 [cultist,{profile:'pose-v118-dd-darwin-era-cultist',path:'/assets/openai/sprites/static-game-v118/darwin-era-cultist.png',sha:'63ad74726db54f2943fed909f0027cb5d489a5f4ca58484b41871140219fa182',size:[1024,1536],facing:1,stature:575,status:'production-concept-not-final-game-model',edition:'Aliens: Dark Descent — production concept',sourceKind:'franchise-project-pose-adaptation',keys:['low.windup','low.recovery','low','evade'],rects:[[0,0,550,640],[550,0,713,640],[0,640,550,605],[550,640,713,605]]}],
 [ape,{profile:'pose-v106-import-wy-apesuit',path:'/assets/openai/sprites/static-import-v106/wy-apesuit.png',sha:'f5c943f4af8cfd9b3148774faafc1433f511b44f626857a2b803c51464d1bf24',size:[1102,1427],facing:-1,stature:620,status:'source-qualified-project-adaptation',edition:'Pack270926 — existing WY APE protective-suit user design',sourceKind:'user-provided-project-pose-adaptation',keys:['light.windup','light.contact','light.recovery','guard'],rects:[[0,0,580,615],[580,0,674,615],[0,615,580,639],[580,615,674,639]]}]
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


const decoded=new Map(await Promise.all(assets.map(async path=>{
 const bytes=await readFile(new URL('..'+path,import.meta.url));
 return [path,{bytes,...decodePng(bytes)}];
})));

test('two unchanged RGBA sheets contain eight distinct complete measured cells',()=>{
 assert.equal(entries.length,8);assert.equal(assets.length,2);assert.equal(new Set(entries.map(e=>e.id)).size,8);
 const signatures=new Set();
 for(const e of entries){
  const im=decoded.get(e.path),[sx,sy,w,h]=e.sourceRect;
  assert.equal(hash(im.bytes),e.sha256);assert.deepEqual([im.width,im.height],[e.sourceWidth,e.sourceHeight]);
  assert.ok(im.width>1000&&im.height>1000&&im.bytes.length>300000);
  assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
  const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,opaqueBorder=0,zero=0,mass=0,low=0,peak=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;
   im.rgba.copy(crop,(y*w+x)*4,at,at+4);
   if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
   if(x===0||y===0||x===w-1||y===h-1){edge=Math.max(edge,a);if(a>=128)opaqueBorder++}
   if(!a)zero++;mass+=a;if(a<16)low+=a;peak=Math.max(peak,a);
  }
  assert.deepEqual([l,t,r+1,b+1],e.alphaBounds);assert.equal(hash(crop),e.pixelSha256);signatures.add(e.pixelSha256);
  assert.ok(zero/(w*h)>.65&&mass>1e6&&peak>=240,e.id);
  assert.ok(low/mass<.002);assert.ok(Math.abs(low/mass-e.lowAlphaMassFraction)<1e-12);
  assert.equal(edge,e.cutEdgeAlphaMax);assert.equal(opaqueBorder,0);assert.ok(edge<=2,e.id);
  assert.ok(l>=4&&t>=4&&r<w-4&&b<h-4,e.id);
  assert.equal(e.supports.length,2);assert.notDeepEqual(e.supports[0],e.supports[1]);
  assert.equal(e.rootY,Math.max(...e.supports.map(p=>p[1])));
  assert.equal(e.rootX,e.supports.reduce((sum,p)=>sum+p[0],0)/2);
  assert.ok(e.rootX>=l&&e.rootX<=r&&e.rootY<=b&&b-e.rootY<=2,e.id);
  for(const[x,y]of e.supports){
   assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=e.rootY-35&&y<=e.rootY);
   assert.ok(im.alpha(sx+x,sy+y)>=128,e.id);
  }
 }
 assert.equal(signatures.size,8);
});

test('each exact identity keeps its phase plan, one anatomical scale and measured nonoverlapping crops',()=>{
 assert.deepEqual([...new Set(entries.map(e=>e.fighterId))],[cultist,ape]);
 for(const[id,s]of specs){
  const group=entries.filter(e=>e.fighterId===id);assert.equal(group.length,4);
  assert.deepEqual(group.map(e=>e.action?e.action+'.'+e.phase:e.kind),s.keys);
  assert.equal(new Set(group.map(e=>e.path)).size,1);assert.deepEqual([...new Set(group.map(e=>e.statureHeight))],[s.stature]);
  assert.deepEqual(group.map(e=>e.sourceRect),s.rects);
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
   const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;
   assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);
  }
 }
 const height=e=>e.alphaBounds[3]-e.alphaBounds[1];
 assert.ok(height(entries[0])<height(entries[1]));
 assert.ok(height(entries[2])<height(entries[1]));
 assert.ok(entries.slice(4).every(e=>height(e)<620));
});

test('neutral source, physical texture, crop, facing and source qualification are pinned independently',async()=>{
 for(const[id,s]of specs){
  const art=getXenoTrialsArtV96(id,null),bytes=await readFile(new URL('..'+s.path,import.meta.url)),im=decodePng(bytes);
  assert.equal(hash(bytes),s.sha);assert.deepEqual([im.width,im.height],s.size);
  assert.equal(art.path,s.path);assert.equal(art.profileId,s.profile);assert.equal(art.sha256,s.sha);assert.equal(art.sourceFacing,s.facing);
  for(const e of entries.filter(e=>e.fighterId===id)){
   const ref=e.referenceSource;assert.equal(e.profileId,s.profile);assert.equal(e.variant,null);
   assert.equal(ref.path,s.path);assert.equal(ref.sha256,s.sha);
   assert.deepEqual([ref.width,ref.height],s.size);assert.deepEqual(ref.rect,[0,0,...s.size]);
   assert.equal(ref.facing,s.facing);assert.equal(e.sourceFacing,s.facing);
   assert.equal(e.sourceKind,s.sourceKind);assert.equal(e.sourceStatus,s.status);assert.equal(e.edition,s.edition);
   assert.ok(e.editionQualification.length>20);assert.ok(e.path.startsWith('/assets/openai/xeno-trials-v249/humanoid/'));
  }
 }
 for(const e of entries.filter(e=>e.fighterId===ape)){
  assert.deepEqual(e.referenceUrls,[]);
  assert.deepEqual(e.referenceOriginal,{path:'/assets/user/pack-v100/wy-apesuit.jpg',sha256:'b05ce6330fac3549b1554c584f530175160f2eca0be3d2b5b2fc40a55cbb2137',sourceBatch:'270926'});
  assert.equal(hash(await readFile(new URL('..'+e.referenceOriginal.path,import.meta.url))),e.referenceOriginal.sha256);
  assert.match(e.editionQualification,/existing V106 human APE-suit carrier/);
 }
 for(const e of entries.filter(e=>e.fighterId===cultist)){
  assert.match(e.editionQualification,/hook weapon/);assert.match(e.editionQualification,/not Guardian, Numinous/);
  assert.ok(e.referenceUrls.includes('https://magazine.artstation.com/2023/07/tindalos-interactive-aliens-dark-descent-art-blast/'));
 }
});

test('eight keys are new after V248, with no new roster identity or duplicated historical contact',()=>{
 assert.equal(previous.length,428);const old=new Set(previous.map(key));
 assert.equal(new Set(entries.map(key)).size,8);for(const e of entries)assert.ok(!old.has(key(e)),e.id);
 assert.equal(previous.filter(e=>e.fighterId===cultist).length,8);
 assert.equal(previous.filter(e=>e.fighterId===ape).length,0);
 assert.equal(entries.filter(e=>e.fighterId===cultist&&e.action==='low'&&e.phase==='contact').length,0);
});

const historicalContact={
 id:'v248-darwin-cultist-low-contact',kind:'pose',action:'low',phase:'contact',
 path:'/assets/openai/xeno-trials-v248/humanoid/darwin-era-cultist-light-low-contact-atlas-v248.png',
 sha256:'fab09fbc3fec7873cff57890fdeefc94535b2c83ac28f22fcc33f4a192fffe89',
 sourceWidth:1254,sourceHeight:1254,sourceRect:[620,615,634,639],alphaBounds:[42,116,567,589],
 rootX:225.5,rootY:587,supports:[[88,587],[363,577]],statureHeight:575,sourceFacing:1
};
test('cultist low triplet reuses its exact old contact once while APE light gains three genuine phases',async()=>{
 const old=previous.find(e=>e.id===historicalContact.id);assert.ok(old);
 for(const[field,value]of Object.entries(historicalContact))assert.deepEqual(old[field],value,field);
 assert.equal(hash(await readFile(new URL('..'+old.path,import.meta.url))),historicalContact.sha256);
 assert.ok(!entries.some(e=>e.id===old.id||e.path===old.path));
 const low=[...entries,...previous].filter(e=>e.fighterId===cultist&&e.kind==='pose'&&e.action==='low');
 for(const phase of ['windup','contact','recovery'])assert.equal(low.filter(e=>e.phase===phase).length,1);
 assert.deepEqual(entries.filter(e=>e.fighterId===ape&&e.action==='light').map(e=>e.phase),['windup','contact','recovery']);
 assert.equal(entries[0].statureHeight,old.statureHeight);
});

test('deeply frozen raw family obeys strict V241 measured-cell admission and rejects malformed rows',()=>{
 const policy={revision:249,prefix:'/assets/openai/xeno-trials-v249/',actions:['light','low'],passiveKinds:['guard','low','evade']};
 const frozen=value=>{if(value&&typeof value==='object'){assert.ok(Object.isFrozen(value));Object.values(value).forEach(frozen)}};
 frozen(entries);
 for(const e of entries){assert.equal(e.visualRevision,249);assert.equal(e.canonExact,false);assert.equal(e.alphaThreshold,16);assert.ok(normalizeXenoTrialsPaintedFrameContractV241(e,policy),e.id)}
 for(const patch of [{visualRevision:248},{variant:'other'},{sourceWidth:1},{profileId:'different'},{canonExact:true},{action:'unsupported'},{sourceRect:[0,0,1,1]},{rootY:-1}])
  assert.equal(normalizeXenoTrialsPaintedFrameContractV241({...entries[0],...patch},policy),null);
});

test('stable V240 renderer draws measured cells at native V105 scale in both facings',()=>{
 for(const e of entries)for(const facing of [-1,1]){
  const calls=[],context={save(){calls.push(['save'])},restore(){calls.push(['restore'])},translate(...v){calls.push(['translate',...v])},scale(...v){calls.push(['scale',...v])},drawImage(...v){calls.push(['drawImage',...v])}};
  const image={complete:true,naturalWidth:e.sourceWidth,naturalHeight:e.sourceHeight},H=getXenoTrialsRenderMetricsV105(e.fighterId).visibleHeight;
  const receipt=drawXenoTrialsPaintedFrameV240(context,image,e,{x:300,ground:250,visibleHeight:H,facing});
  assert.equal(receipt.drawn,true);assert.equal(receipt.animation,'painted-native-v240');
  assert.deepEqual(receipt.poseV240.sourceRect,e.sourceRect);assert.deepEqual(receipt.poseV240.support,[300,250]);
  assert.deepEqual(calls.find(c=>c[0]==='scale'),['scale',facing===e.sourceFacing?1:-1,1]);
  const draw=calls.find(c=>c[0]==='drawImage');assert.deepEqual(draw.slice(2,6),e.sourceRect);
  assert.ok(Math.abs(draw[6]+e.rootX*H/e.statureHeight)<1e-10);
  assert.ok(Math.abs(draw[7]+e.rootY*H/e.statureHeight)<1e-10);
  assert.equal(receipt.poseV240.canonExact,false);
  assert.equal(calls[0][0],'save');assert.equal(calls.at(-1)[0],'restore');
  assert.equal(drawXenoTrialsPaintedFrameV240(context,{...image,naturalWidth:1},e,{x:300,ground:250,visibleHeight:H,facing}),null);
 }
});
