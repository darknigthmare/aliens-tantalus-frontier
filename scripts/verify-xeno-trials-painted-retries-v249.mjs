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
import { XENO_TRIALS_PAINTED_FRAMES_V248 as previous,
  getXenoTrialsPaintedNativePoseV248 as previousPose, getXenoTrialsPaintedEntriesV248 as previousEntries } from '../src/xeno-trials-painted-atlas-v248.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V249 as entries } from '../src/xeno-trials-painted-retries-v249.js';
const assets = [...new Set(entries.map(frame => frame.path))];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const key = frame => JSON.stringify([frame.fighterId,frame.profileId,frame.variant??null,frame.kind,frame.action??null,frame.phase??null]);
const specs = {
  "mire-v210-scorched": {
    "profile": "design-v210-scorched",
    "neutralSha": "cbe56984ea1f42b12c7093676627b46a7314ec769e9ee37100515b126a887cab",
    "neutralLogicalSize": [
      631,
      600
    ],
    "neutralTextureSize": [
      1262,
      1246
    ],
    "neutralRect": [
      0,
      0,
      631,
      600
    ],
    "atlasSha": "dfb0f523f78055091e3baea20c1921773d74707d45a0ee475b055f21c11bf10b",
    "atlasSize": [
      1536,
      1024
    ],
    "stature": 460,
    "keys": [
      "low.windup",
      "low.recovery",
      "heavy.contact",
      "evade"
    ],
    "rects": [
      [
        0,
        0,
        768,
        512
      ],
      [
        768,
        0,
        768,
        512
      ],
      [
        0,
        512,
        768,
        512
      ],
      [
        768,
        512,
        768,
        512
      ]
    ]
  },
  "mire-v210-predalien-avpr": {
    "profile": "design-v210-predalien-avpr",
    "neutralSha": "dc9dec47f5dccd1c1a42f4390b9cf050ee8b80043f43bed89d77c43f28bab792",
    "neutralLogicalSize": [
      1536,
      1024
    ],
    "neutralTextureSize": [
      1536,
      1024
    ],
    "neutralRect": [
      0,
      0,
      1536,
      1024
    ],
    "atlasSha": "e40bfafffc8c0cde864be5d779ea0850d2fd14d4479efadea5ebc22b9a98c257",
    "atlasSize": [
      1536,
      1024
    ],
    "stature": 500,
    "keys": [
      "low.windup",
      "low.recovery",
      "light.contact",
      "anti-air.contact"
    ],
    "rects": [
      [
        0,
        0,
        768,
        437
      ],
      [
        768,
        0,
        768,
        437
      ],
      [
        0,
        437,
        768,
        587
      ],
      [
        768,
        437,
        768,
        587
      ]
    ]
  },
  "grid": {
    "profile": "castes-film_grid_avp_2004",
    "neutralSha": "49d756a01928adb1c3fa787d47efbb158da988699fd9d0008bf9a723a7002a74",
    "neutralLogicalSize": [
      1536,
      1024
    ],
    "neutralTextureSize": [
      1536,
      1024
    ],
    "neutralRect": [
      0,
      0,
      1536,
      1024
    ],
    "atlasSha": "0a33b1e1d8a3ff023b6520c7ba8cd3469583fa9234dc7606f73bec91c93b1990",
    "atlasSize": [
      1536,
      1024
    ],
    "stature": 450,
    "keys": [
      "low.windup",
      "low.contact",
      "low.recovery",
      "evade"
    ],
    "rects": [
      [
        0,
        0,
        720,
        512
      ],
      [
        720,
        0,
        816,
        512
      ],
      [
        0,
        512,
        768,
        512
      ],
      [
        768,
        512,
        768,
        512
      ]
    ]
  }
};
const historical = [
  {
    "fighterId": "mire-v210-scorched",
    "id": "v245-retry-scorched-low-contact",
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v245/retries/scorched-anti-air-low-atlas-v245.png",
    "sha256": "f2cb59dafdfd7701257e24311887fb202082a78d5436afb7fc33aef509ec29ae",
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      88,
      175,
      661,
      482
    ],
    "rootX": 375.5,
    "rootY": 480,
    "statureHeight": 460,
    "sourceFacing": 1,
    "supports": [
      [
        316,
        480
      ],
      [
        435,
        473
      ]
    ]
  },
  {
    "fighterId": "mire-v210-predalien-avpr",
    "id": "v245-retry-predalien-avpr-low-contact",
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v245/retries/predalien-avpr-heavy-low-atlas-v245.png",
    "sha256": "3a581ebba712eb476b435a4e4a312aadf66e4ad4fdb0a6748e6080376f469ee8",
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      24,
      69,
      734,
      488
    ],
    "rootX": 371,
    "rootY": 487,
    "statureHeight": 476,
    "sourceFacing": 1,
    "supports": [
      [
        235,
        487
      ],
      [
        507,
        481
      ]
    ]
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



test('three unchanged RGBA PNGs contain twelve exact distinct crops with standard alpha and opaque anatomical feet',()=>{
 assert.equal(entries.length,12);assert.equal(assets.length,3);assert.equal(new Set(entries.map(f=>f.id)).size,12);const signatures=new Set();
 for(const im of decoded.values()){let zero=0,mass=0,low=0;for(let i=3;i<im.rgba.length;i+=4){const a=im.rgba[i];if(!a)zero++;mass+=a;if(a<16)low+=a;}assert.ok(zero/(im.width*im.height)>.5);assert.ok(low/mass<.008);}
 for(const f of entries){const im=decoded.get(f.path),s=specs[f.fighterId],[sx,sy,w,h]=f.sourceRect;
  assert.equal(hash(im.bytes),s.atlasSha);assert.equal(f.sha256,s.atlasSha);assert.deepEqual([im.width,im.height],s.atlasSize);assert.deepEqual([f.sourceWidth,f.sourceHeight],s.atlasSize);
  assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
  const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,mass=0,low=0,peak=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.rgba.copy(crop,(y*w+x)*4,at,at+4);if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}if(!x||!y||x===w-1||y===h-1)edge=Math.max(edge,a);mass+=a;if(a<16)low+=a;peak=Math.max(peak,a);}
  assert.deepEqual([l,t,r+1,b+1],f.alphaBounds);assert.equal(hash(crop),f.pixelSha256);signatures.add(f.pixelSha256);assert.ok(mass>1e6&&peak>=240);assert.ok(low/mass<.008);assert.ok(Math.abs(low/mass-f.lowAlphaMassFraction)<1e-12);assert.equal(edge,f.cutEdgeAlphaMax);assert.ok(edge<=2);assert.ok(l>=4&&t>=4&&r<w-4&&b<h-4);
  assert.equal(f.supports.length,2);assert.notDeepEqual(f.supports[0],f.supports[1]);assert.equal(f.rootY,Math.max(...f.supports.map(p=>p[1])));assert.equal(f.rootX,f.supports.reduce((sum,p)=>sum+p[0],0)/2);assert.ok(f.rootY<=b&&b-f.rootY<=2);
  for(const[x,y]of f.supports){assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=f.rootY-35&&y<=f.rootY);assert.ok(im.alpha(sx+x,sy+y)>=128);}
 }assert.equal(signatures.size,12);
});

test('the three exact four-cell retry plans retain real gutters and one calibrated stature per identity',()=>{
 assert.deepEqual([...new Set(entries.map(f=>f.fighterId))],['mire-v210-scorched','mire-v210-predalien-avpr','grid']);
 for(const[id,s]of Object.entries(specs)){const own=entries.filter(f=>f.fighterId===id);assert.deepEqual(own.map(f=>f.action?f.action+'.'+f.phase:f.kind),s.keys);assert.deepEqual(own.map(f=>f.sourceRect),s.rects);assert.deepEqual([...new Set(own.map(f=>f.statureHeight))],[s.stature]);
  for(let i=0;i<own.length;i++)for(let j=i+1;j<own.length;j++){const[x,y,w,h]=own[i].sourceRect,[a,b,c,d]=own[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);}}
 assert.equal(entries.filter(f=>f.kind==='pose').length,10);assert.equal(entries.filter(f=>f.kind==='evade').length,2);assert.ok(entries.every(f=>!['guard','low','select','intro','victory'].includes(f.kind)));
 assert.equal(specs['mire-v210-scorched'].stature,460);assert.equal(specs['mire-v210-predalien-avpr'].stature,500);assert.equal(specs.grid.stature,450);
});

test('neutral editions pin exact profiles, hashes, logical rectangles and full physical PNG dimensions',async()=>{
 for(const[id,s]of Object.entries(specs)){const art=getXenoTrialsArtV96(id),bytes=await readFile(new URL('..'+art.path,import.meta.url)),im=decodePng(bytes);assert.equal(hash(bytes),s.neutralSha);assert.deepEqual([im.width,im.height],s.neutralTextureSize);assert.deepEqual([art.sourceWidth,art.sourceHeight],s.neutralLogicalSize);
  for(const f of entries.filter(f=>f.fighterId===id)){const ref=f.referenceSource;assert.equal(f.profileId,s.profile);assert.equal(f.profileId,art.profileId);assert.equal(f.variant,null);assert.equal(ref.path,art.path);assert.equal(ref.sha256,s.neutralSha);assert.deepEqual([ref.width,ref.height],s.neutralLogicalSize);assert.deepEqual(ref.rect,s.neutralRect);assert.deepEqual(ref.rect,art.sourceRectV209??[0,0,art.sourceWidth,art.sourceHeight]);assert.deepEqual([ref.textureWidth??ref.width,ref.textureHeight??ref.height],s.neutralTextureSize);assert.equal(ref.facing,art.sourceFacing);assert.equal(f.sourceFacing,1);assert.equal(f.sourceKind,'franchise-project-pose-adaptation');assert.equal(f.sourceStatus,'source-qualified-project-adaptation');}}
 assert.match(entries.find(f=>f.fighterId==='mire-v210-scorched').referenceWork,/production-concept/);assert.match(entries.find(f=>f.fighterId==='mire-v210-predalien-avpr').referenceWork,/MIRE/);assert.match(entries.find(f=>f.fighterId==='grid').referenceWork,/2004/);
});

test('all twelve successful drawing keys are absent from428 historical objects and are not aliases',()=>{
 assert.equal(previous.length,428);const old=new Set(previous.map(key));assert.equal(new Set(entries.map(key)).size,12);for(const f of entries)assert.ok(!old.has(key(f)),f.id);
 assert.equal(entries.filter(f=>f.action==='low').length,7);assert.equal(entries.filter(f=>f.action==='light').length,1);assert.equal(entries.filter(f=>f.action==='heavy').length,1);assert.equal(entries.filter(f=>f.action==='anti-air').length,1);
});

test('deeply frozen retry data obeys the unchanged V241 measured-cell admission contract',()=>{
 const policy={revision:249,prefix:'/assets/openai/xeno-trials-v249/',actions:['light','heavy','low','anti-air'],passiveKinds:['evade']};assert.ok(Object.isFrozen(entries));for(const f of entries){assert.equal(f.visualRevision,249);assert.equal(f.canonExact,false);assert.equal(f.alphaThreshold,16);for(const v of[f,f.sourceRect,f.alphaBounds,f.supports,...f.supports,f.referenceSource,f.referenceSource.rect])assert.ok(Object.isFrozen(v));assert.ok(normalize(f,policy));}
 for(const patch of[{visualRevision:248},{variant:'other'},{sourceWidth:1},{profileId:'other'},{canonExact:true},{action:'unsupported'},{sourceRect:[0,0,1,1]},{rootY:-1}])assert.equal(normalize({...entries[0],...patch},policy),null);
});

test('the two interleaved old low contacts stay exact V245 objects, pixels and calibrated supports',async()=>{
 assert.equal(historical.length,2);for(const expected of historical){const old=previous.find(f=>f.id===expected.id);assert.ok(old);for(const[k,v]of Object.entries(expected))assert.deepEqual(old[k],v);assert.equal(hash(await readFile(new URL('..'+old.path,import.meta.url))),expected.sha256);assert.ok(!entries.some(f=>f.id===expected.id||f.path===expected.path));const actor={id:expected.fighterId,variant:null,hp:200,y:0,facing:1,stun:0,attack:{kind:'low',age:.1},movesetV207:{}};assert.equal(previousPose(actor,getXenoTrialsArtV96(actor.id),{spec:{startup:.1,active:.1,recovery:.2}}),old);}
});

// Declared pure rendering projections only; no played hit or application path.
test('read-only exact crop projections mirror their support and preserve the V244 floor limit',()=>{
 const before=JSON.stringify(entries);for(const f of entries)for(const facing of[-1,1]){const commands=[],ctx=new Proxy({save(){},restore(){},translate(...a){commands.push(['translate',...a]);},scale(...a){commands.push(['scale',...a]);},drawImage(image,...a){commands.push(['drawImage',...a]);}},{get:(t,k)=>t[k]??(()=>{})});const im=decoded.get(f.path),image={complete:true,naturalWidth:im.width,naturalHeight:im.height},height=getXenoTrialsRenderMetricsV110(f.fighterId).visibleHeight,receipt=draw(ctx,image,f,{x:500,ground:450,visibleHeight:height,facing});assert.equal(receipt.drawn,true);assert.deepEqual(receipt.poseV240.support,[500,450]);assert.deepEqual(commands.find(r=>r[0]==='drawImage').slice(1,5),f.sourceRect);assert.deepEqual(commands.find(r=>r[0]==='scale'),['scale',facing*f.sourceFacing,1]);assert.ok(receipt.poseV240.bounds.bottom>=449&&receipt.poseV240.bounds.bottom<=455);const bounds=envelope(f,height,facing);assert.ok(bounds.left<=bounds.right&&bounds.top>0);assert.equal(draw(ctx,{...image,naturalWidth:1},f,{x:500,ground:450,visibleHeight:height,facing}),null);}assert.equal(JSON.stringify(entries),before);
});

test('six authored attack groups and two evades project only real supported phases, with old contacts separate',()=>{
 const spec={startup:.1,active:.1,recovery:.2};let groups=0;
 for(const id of Object.keys(specs)){const own=entries.filter(f=>f.fighterId===id),art=getXenoTrialsArtV96(id);for(const action of new Set(own.filter(f=>f.action).map(f=>f.action))){groups++;for(const[age,phase]of[[0,'windup'],[.1,'contact'],[.2,'recovery']]){const actor={id,variant:null,hp:200,y:0,facing:1,stun:0,attack:{kind:action,age},movesetV207:{}},before=JSON.stringify(actor),expected=own.find(f=>f.action===action&&f.phase===phase)||previousPose(actor,art,{spec});assert.equal(sample(actor,[...own,...previousEntries(actor,art)],{spec}),expected);assert.equal(JSON.stringify(actor),before);for(const patch of[{stun:1},{hp:0},{y:1}])assert.equal(sample({...actor,...patch},own,{spec}),null);assert.equal(sample(actor,own,{spec,reducedMotion:true}),null);}}
  const evade=own.find(f=>f.kind==='evade');if(evade){const actor={id,variant:null,hp:200,y:0,facing:1,stun:0,movesetV207:{evade:{age:.05}}},before=JSON.stringify(actor);assert.equal(sample(actor,own),evade);assert.equal(JSON.stringify(actor),before);}
 }assert.equal(groups,6);
});
