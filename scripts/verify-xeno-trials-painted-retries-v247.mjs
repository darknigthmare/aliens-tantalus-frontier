import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { normalizeXenoTrialsPaintedFrameContractV241 as normalize } from '../src/xeno-trials-painted-atlas-v241.js';
import { drawXenoTrialsPaintedFrameV240 as draw, getXenoTrialsPaintedEnvelopeV240 as envelope,
  sampleXenoTrialsPaintedNativePoseV240 as sample } from '../src/xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_FRAMES_V246 as previous } from '../src/xeno-trials-painted-atlas-v246.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V247 as entries } from '../src/xeno-trials-painted-retries-v247.js';
const assets = [...new Set(entries.map(frame => frame.path))];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const key = frame => JSON.stringify([frame.fighterId,frame.profileId,frame.variant??null,frame.kind,frame.action??null,frame.phase??null]);
const specs = {
  "mire-v209-deacon": {
    "profile": "castes-film_deacon_2012",
    "neutralSha": "6788ba772edfcb4b7989b1fa55606670c610a9fec74230316b5e36c906048853",
    "neutralSize": [
      1536,
      1024
    ],
    "atlasSha": "d090c74fac63165ebcf8d3891d0dfa3d9509b3ae2e6a2ecb1a1e28cdeb007eb0",
    "atlasSize": [
      1246,
      1263
    ],
    "stature": 579,
    "keys": [
      "select",
      "intro",
      "victory",
      "guard"
    ],
    "rects": [
      [
        130,
        0,
        410,
        615
      ],
      [
        755,
        0,
        360,
        615
      ],
      [
        105,
        615,
        470,
        648
      ],
      [
        745,
        615,
        400,
        648
      ]
    ]
  },
  "gorilla": {
    "profile": "pose-v94-kenner-gorilla",
    "neutralSha": "c91b539cebeb76fd69ac39ef5c9966166584a45f8a51a064c09a7306d54f4685",
    "neutralSize": [
      1254,
      1254
    ],
    "atlasSha": "7d1d38fe0f64c05d6ac222825a82b77168281534f8f5a29890a3556a8c21fe88",
    "atlasSize": [
      1536,
      1024
    ],
    "stature": 990,
    "keys": [
      "anti-air.contact"
    ],
    "rects": [
      [
        0,
        0,
        1536,
        1024
      ]
    ]
  }
};
const historical = [
  {
    "id": "v245-retry-gorilla-intro",
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v245/retries/gorilla-presentations-guard-v245.png",
    "sha256": "76673948b3f069b13a49c28aae80caa502d20a5a06e2a766e4db0dd88dbfda37",
    "sourceRect": [
      0,
      0,
      724,
      724
    ],
    "alphaBounds": [
      50,
      21,
      597,
      698
    ],
    "rootX": 364,
    "rootY": 696,
    "supports": [
      [
        324,
        696
      ],
      [
        404,
        675
      ]
    ],
    "statureHeight": 677,
    "sourceFacing": 1
  },
  {
    "id": "v245-retry-gorilla-victory",
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v245/retries/gorilla-presentations-guard-v245.png",
    "sha256": "76673948b3f069b13a49c28aae80caa502d20a5a06e2a766e4db0dd88dbfda37",
    "sourceRect": [
      724,
      0,
      724,
      724
    ],
    "alphaBounds": [
      44,
      15,
      638,
      703
    ],
    "rootX": 441.5,
    "rootY": 701,
    "supports": [
      [
        382,
        701
      ],
      [
        501,
        686
      ]
    ],
    "statureHeight": 677,
    "sourceFacing": 1
  },
  {
    "id": "v245-retry-gorilla-guard",
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v245/retries/gorilla-presentations-guard-v245.png",
    "sha256": "76673948b3f069b13a49c28aae80caa502d20a5a06e2a766e4db0dd88dbfda37",
    "sourceRect": [
      1448,
      0,
      724,
      724
    ],
    "alphaBounds": [
      58,
      47,
      651,
      699
    ],
    "rootX": 442.5,
    "rootY": 698,
    "supports": [
      [
        356,
        698
      ],
      [
        529,
        679
      ]
    ],
    "statureHeight": 677,
    "sourceFacing": 1
  }
];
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
 const bytes = await readFile(new URL('..'+path,import.meta.url));
 return [path,{bytes,...decodePng(bytes)}];
})));

test('two unchanged full RGBA PNGs contain exactly five distinct complete cells with strict alpha', () => {
 assert.equal(entries.length,5);assert.equal(assets.length,2);assert.equal(new Set(entries.map(frame=>frame.id)).size,5);
 const signatures=new Set();
 for(const frame of entries){
  const im=decoded.get(frame.path),s=specs[frame.fighterId],[sx,sy,w,h]=frame.sourceRect;
  assert.equal(hash(im.bytes),s.atlasSha);assert.equal(frame.sha256,s.atlasSha);
  assert.deepEqual([im.width,im.height],s.atlasSize);assert.deepEqual([frame.sourceWidth,frame.sourceHeight],s.atlasSize);
  assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
  const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,opaqueBorder=0,zero=0,mass=0,low=0,peak=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;
   im.rgba.copy(crop,(y*w+x)*4,at,at+4);
   if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
   if(x===0||y===0||x===w-1||y===h-1){edge=Math.max(edge,a);if(a>=128)opaqueBorder++;}
   if(!a)zero++;mass+=a;if(a<16)low+=a;peak=Math.max(peak,a);
  }
  assert.deepEqual([l,t,r+1,b+1],frame.alphaBounds);assert.equal(hash(crop),frame.pixelSha256);signatures.add(frame.pixelSha256);
  assert.ok(zero/(w*h)>.65&&mass>1e6&&peak>=240);assert.ok(low/mass<.002,frame.id);assert.ok(Math.abs(low/mass-frame.lowAlphaMassFraction)<1e-12);
  assert.equal(edge,frame.cutEdgeAlphaMax);assert.ok(edge<=2,frame.id);assert.equal(opaqueBorder,0);assert.ok(l>=4&&t>=4&&r<w-4&&b<h-4);
  assert.equal(frame.supports.length,2);assert.notDeepEqual(frame.supports[0],frame.supports[1]);
  assert.equal(frame.rootY,Math.max(...frame.supports.map(point=>point[1])));assert.equal(frame.rootX,frame.supports.reduce((sum,point)=>sum+point[0],0)/2);
  assert.ok(frame.rootX>=l&&frame.rootX<=r&&frame.rootY<=b&&b-frame.rootY<=2);
  for(const[x,y]of frame.supports){assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=frame.rootY-35&&y<=frame.rootY);assert.ok(im.alpha(sx+x,sy+y)>=128,frame.id);}
 }
 assert.equal(signatures.size,5);
});

test('closed Deacon four-cell and Gorilla one-cell plans retain one calibrated scale per PNG', () => {
 assert.deepEqual([...new Set(entries.map(frame=>frame.fighterId))],['mire-v209-deacon','gorilla']);
 for(const[id,s]of Object.entries(specs)){
  const group=entries.filter(frame=>frame.fighterId===id);
  assert.deepEqual(group.map(frame=>frame.action?frame.action+'.'+frame.phase:frame.kind),s.keys);
  assert.deepEqual(group.map(frame=>frame.sourceRect),s.rects);assert.deepEqual([...new Set(group.map(frame=>frame.statureHeight))],[s.stature]);
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);}
 }
 const deacon=entries.filter(frame=>frame.fighterId==='mire-v209-deacon'),gorilla=entries.find(frame=>frame.fighterId==='gorilla');
 assert.ok(deacon[3].alphaBounds[3]-deacon[3].alphaBounds[1]<579);
 assert.equal(gorilla.statureHeight,990);assert.notEqual(gorilla.statureHeight,677);
 assert.ok(gorilla.alphaBounds[3]-gorilla.alphaBounds[1]>gorilla.statureHeight,'Raised hooks may extend above the body-equivalent reference');
});

test('each exact neutral edition pins its own physical dimensions, hash, crop, profile and facing', async () => {
 for(const[id,s]of Object.entries(specs)){
  const art=getXenoTrialsArtV96(id),bytes=await readFile(new URL('..'+art.path,import.meta.url)),im=decodePng(bytes);
  assert.deepEqual([im.width,im.height],s.neutralSize);assert.equal(hash(bytes),s.neutralSha);
  for(const frame of entries.filter(frame=>frame.fighterId===id)){
   assert.equal(frame.profileId,s.profile);assert.equal(frame.profileId,art.profileId);assert.equal(frame.variant,null);
   assert.equal(frame.referenceSource.path,art.path);assert.equal(frame.referenceSource.sha256,s.neutralSha);
   assert.deepEqual([frame.referenceSource.width,frame.referenceSource.height],s.neutralSize);assert.deepEqual(frame.referenceSource.rect,[0,0,...s.neutralSize]);
   assert.equal(frame.referenceSource.facing,art.sourceFacing);assert.equal(frame.referenceSource.facing,1);assert.equal(frame.sourceFacing,1);
   assert.equal(frame.sourceKind,'franchise-project-pose-adaptation');assert.equal(frame.sourceStatus,'source-qualified-project-adaptation');assert.ok(frame.path.startsWith('/assets/openai/xeno-trials-v247/retries/'));
  }
 }
 assert.match(entries.find(frame=>frame.fighterId==='gorilla').referenceWork,/NECA Kenner Tribute/);
});

test('five successful keys are absent from all334 earlier cells and refused identities contribute zero', () => {
 assert.equal(previous.length,334);const old=new Set(previous.map(key));assert.equal(new Set(entries.map(key)).size,5);
 for(const frame of entries)assert.ok(!old.has(key(frame)),frame.id);
 assert.ok(entries.every(frame=>!['warrior','crusher-acm'].includes(frame.fighterId)));
 assert.equal(previous.filter(frame=>frame.fighterId==='mire-v209-deacon').length,0);
});

test('deeply frozen retry data obeys the unchanged strict V241 measured-cell contract', () => {
 const policy={revision:247,prefix:'/assets/openai/xeno-trials-v247/',actions:['anti-air'],passiveKinds:['guard']};assert.ok(Object.isFrozen(entries));
 for(const frame of entries){
  assert.equal(frame.visualRevision,247);assert.equal(frame.canonExact,false);assert.equal(frame.alphaThreshold,16);
  for(const value of[frame,frame.sourceRect,frame.alphaBounds,frame.supports,...frame.supports,frame.referenceSource,frame.referenceSource.rect,...(frame.referenceUrls?[frame.referenceUrls]:[])])assert.ok(Object.isFrozen(value));
  assert.ok(normalize(frame,policy),frame.id);
 }
 for(const patch of[{visualRevision:246},{variant:'other'},{sourceWidth:1},{profileId:'different'},{canonExact:true},{action:'unsupported'},{sourceRect:[0,0,1,1]},{rootY:-1}])assert.equal(normalize({...entries[0],...patch},policy),null);
});

test('three exact older Gorilla plates remain untouched and never count among the five new cells', async () => {
 assert.equal(historical.length,3);
 for(const expected of historical){
  const old=previous.find(frame=>frame.id===expected.id);assert.ok(old);
  for(const[field,value]of Object.entries(expected))assert.deepEqual(old[field],value,expected.id+': '+field);
  assert.equal(hash(await readFile(new URL('..'+old.path,import.meta.url))),expected.sha256);
  assert.ok(!entries.some(frame=>frame.id===expected.id||frame.path===expected.path));
 }
 assert.deepEqual(entries.filter(frame=>frame.fighterId==='gorilla').map(frame=>frame.action+'.'+frame.phase),['anti-air.contact']);
});

// Declared pure rendering projections only; this does not claim played hits,
// earned victory, selection ownership or a native application journey.
test('read-only measured crops mirror exact supports at native scale and keep the V244 floor limit', () => {
 const before=JSON.stringify(entries);
 for(const frame of entries)for(const facing of[-1,1]){
  const commands=[],ctx=new Proxy({save(){},restore(){},translate(...args){commands.push(['translate',...args]);},scale(...args){commands.push(['scale',...args]);},drawImage(image,...args){commands.push(['drawImage',...args]);}},{get:(target,key)=>target[key]??(()=>{})});
  const im=decoded.get(frame.path),image={complete:true,naturalWidth:im.width,naturalHeight:im.height};
  const height=getXenoTrialsRenderMetricsV110(frame.fighterId).visibleHeight;
  const receipt=draw(ctx,image,frame,{x:500,ground:450,visibleHeight:height,facing});assert.equal(receipt.drawn,true);
  assert.deepEqual(receipt.poseV240.support,[500,450]);assert.deepEqual(commands.find(row=>row[0]==='drawImage').slice(1,5),frame.sourceRect);
  assert.ok(receipt.poseV240.bounds.bottom>=449&&receipt.poseV240.bounds.bottom<=455);
  const bounds=envelope(frame,height,facing);assert.ok(bounds.left<=bounds.right&&bounds.top>0);
  if(frame.kind==='guard'){
   const actor=Object.freeze({id:frame.fighterId,variant:null,hp:200,y:0,facing,stun:0,guard:true,movesetV207:Object.freeze({})});
   assert.equal(sample(actor,[frame],{phase:'active'}),frame);assert.equal(sample(actor,[frame],{phase:'active',reducedMotion:true}),null);
  }
 }
 assert.equal(JSON.stringify(entries),before);
});
