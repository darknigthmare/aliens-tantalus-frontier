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
import { XENO_TRIALS_PAINTED_FRAMES_V247 as previous,
  getXenoTrialsPaintedNativePoseV247 as previousPose } from '../src/xeno-trials-painted-atlas-v247.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V248 as entries } from '../src/xeno-trials-painted-retries-v248.js';
const assets = [...new Set(entries.map(frame => frame.path))];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const key = frame => JSON.stringify([frame.fighterId,frame.profileId,frame.variant??null,frame.kind,frame.action??null,frame.phase??null]);
const specs = {
  "warrior": {
    "profile": "castes-film_warrior_aliens_1986",
    "neutralSha": "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f",
    "neutralSize": [
      1536,
      1024
    ],
    "atlasSha": "8304753d9168706ab6e1eb8672bda4bd43f2bae3c937b2c444e94e496d6b5bde",
    "atlasSize": [
      1536,
      1024
    ],
    "stature": 450,
    "keys": [
      "low.windup",
      "low.contact",
      "low.recovery",
      "anti-air.contact",
      "low",
      "evade"
    ],
    "rects": [
      [
        0,
        0,
        500,
        470
      ],
      [
        500,
        0,
        540,
        470
      ],
      [
        1040,
        0,
        496,
        470
      ],
      [
        0,
        470,
        512,
        554
      ],
      [
        512,
        470,
        450,
        554
      ],
      [
        962,
        470,
        574,
        554
      ]
    ]
  },
  "crusher-acm": {
    "profile": "castes-game_acm_crusher",
    "neutralSha": "eca7855c29455b87bf9fc4e26afe2ab07adbd3ff4afa2c5ffb36dc6b4ebc2baa",
    "neutralSize": [
      1536,
      1024
    ],
    "atlasSha": "0ebd55ae18aaa3dd876bc8269536609df2b503701380828151e15be8556cb647",
    "atlasSize": [
      1024,
      1536
    ],
    "stature": 440,
    "keys": [
      "low.windup",
      "low.contact",
      "low.recovery"
    ],
    "rects": [
      [
        0,
        0,
        1024,
        512
      ],
      [
        0,
        512,
        1024,
        512
      ],
      [
        0,
        1024,
        1024,
        512
      ]
    ]
  }
};
const historical = [
  {
    "id": "warrior-light-windup-v240",
    "fighterId": "warrior",
    "kind": "pose",
    "path": "/assets/openai/xeno-trials-v240/xeno/warrior-light-victory-atlas.png",
    "sha256": "6338e38aa43b7b729b7072cf7839710adf50661fdaa019bab9b97190e5f0e176",
    "sourceRect": [
      0,
      0,
      768,
      456
    ],
    "alphaBounds": [
      38,
      15,
      592,
      444
    ],
    "rootX": 410,
    "rootY": 443,
    "statureHeight": 527,
    "sourceFacing": 1,
    "supports": [
      [
        293,
        442
      ]
    ]
  },
  {
    "id": "warrior-light-contact-v240",
    "fighterId": "warrior",
    "kind": "pose",
    "path": "/assets/openai/xeno-trials-v240/xeno/warrior-light-victory-atlas.png",
    "sha256": "6338e38aa43b7b729b7072cf7839710adf50661fdaa019bab9b97190e5f0e176",
    "sourceRect": [
      768,
      0,
      768,
      456
    ],
    "alphaBounds": [
      23,
      17,
      740,
      443
    ],
    "rootX": 390,
    "rootY": 442,
    "statureHeight": 527,
    "sourceFacing": 1,
    "supports": [
      [
        254,
        441
      ]
    ]
  },
  {
    "id": "warrior-light-recovery-v240",
    "fighterId": "warrior",
    "kind": "pose",
    "path": "/assets/openai/xeno-trials-v240/xeno/warrior-light-victory-atlas.png",
    "sha256": "6338e38aa43b7b729b7072cf7839710adf50661fdaa019bab9b97190e5f0e176",
    "sourceRect": [
      0,
      456,
      768,
      568
    ],
    "alphaBounds": [
      38,
      41,
      660,
      535
    ],
    "rootX": 415,
    "rootY": 534,
    "statureHeight": 527,
    "sourceFacing": 1,
    "supports": [
      [
        312,
        533
      ]
    ]
  },
  {
    "id": "warrior-victory-v240",
    "fighterId": "warrior",
    "kind": "victory",
    "path": "/assets/openai/xeno-trials-v240/xeno/warrior-light-victory-atlas.png",
    "sha256": "6338e38aa43b7b729b7072cf7839710adf50661fdaa019bab9b97190e5f0e176",
    "sourceRect": [
      768,
      456,
      768,
      568
    ],
    "alphaBounds": [
      67,
      12,
      623,
      539
    ],
    "rootX": 400,
    "rootY": 539,
    "statureHeight": 527,
    "sourceFacing": 1,
    "supports": [
      [
        276,
        538
      ]
    ]
  },
  {
    "id": "v243-retry-crusher-acm-presentations-low-select",
    "fighterId": "crusher-acm",
    "kind": "select",
    "path": "/assets/openai/xeno-trials-v243/retries/crusher-acm-presentations-low-v243.png",
    "sha256": "b0e17bc9380721ec3a48e647e156dcd316d33cfd83c1a184a197e95f8a4ad451",
    "sourceRect": [
      0,
      0,
      887,
      426
    ],
    "alphaBounds": [
      19,
      11,
      816,
      405
    ],
    "rootX": 534,
    "rootY": 404,
    "statureHeight": 394,
    "sourceFacing": 1,
    "supports": [
      [
        306,
        392
      ],
      [
        496,
        384
      ],
      [
        601,
        403
      ],
      [
        733,
        392
      ]
    ]
  },
  {
    "id": "v243-retry-crusher-acm-presentations-low-intro",
    "fighterId": "crusher-acm",
    "kind": "intro",
    "path": "/assets/openai/xeno-trials-v243/retries/crusher-acm-presentations-low-v243.png",
    "sha256": "b0e17bc9380721ec3a48e647e156dcd316d33cfd83c1a184a197e95f8a4ad451",
    "sourceRect": [
      887,
      0,
      887,
      443
    ],
    "alphaBounds": [
      15,
      26,
      838,
      399
    ],
    "rootX": 554.25,
    "rootY": 398,
    "statureHeight": 394,
    "sourceFacing": 1,
    "supports": [
      [
        338,
        392
      ],
      [
        498,
        383
      ],
      [
        625,
        396
      ],
      [
        756,
        392
      ]
    ]
  },
  {
    "id": "v243-retry-crusher-acm-presentations-low-victory",
    "fighterId": "crusher-acm",
    "kind": "victory",
    "path": "/assets/openai/xeno-trials-v243/retries/crusher-acm-presentations-low-v243.png",
    "sha256": "b0e17bc9380721ec3a48e647e156dcd316d33cfd83c1a184a197e95f8a4ad451",
    "sourceRect": [
      0,
      426,
      887,
      461
    ],
    "alphaBounds": [
      20,
      22,
      831,
      447
    ],
    "rootX": 553.25,
    "rootY": 446,
    "statureHeight": 394,
    "sourceFacing": 1,
    "supports": [
      [
        323,
        435
      ],
      [
        509,
        422
      ],
      [
        624,
        445
      ],
      [
        757,
        430
      ]
    ]
  },
  {
    "id": "v243-retry-crusher-acm-presentations-low-low",
    "fighterId": "crusher-acm",
    "kind": "low",
    "path": "/assets/openai/xeno-trials-v243/retries/crusher-acm-presentations-low-v243.png",
    "sha256": "b0e17bc9380721ec3a48e647e156dcd316d33cfd83c1a184a197e95f8a4ad451",
    "sourceRect": [
      887,
      443,
      887,
      444
    ],
    "alphaBounds": [
      16,
      85,
      859,
      409
    ],
    "rootX": 585,
    "rootY": 408,
    "statureHeight": 394,
    "sourceFacing": 1,
    "supports": [
      [
        415,
        402
      ],
      [
        518,
        391
      ],
      [
        645,
        407
      ],
      [
        762,
        398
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


test('two unchanged RGBA PNGs contain nine exact distinct crops with the standard alpha limits and real opaque feet', () => {
 assert.equal(entries.length,9);assert.equal(assets.length,2);assert.equal(new Set(entries.map(frame=>frame.id)).size,9);
 const signatures=new Set();
 for(const im of decoded.values()){
  let zero=0,mass=0,low=0;for(let i=3;i<im.rgba.length;i+=4){const a=im.rgba[i];if(!a)zero++;mass+=a;if(a<16)low+=a;}
  assert.ok(zero/(im.width*im.height)>.5);assert.ok(low/mass<.008);
 }
 for(const frame of entries){
  const im=decoded.get(frame.path),s=specs[frame.fighterId],[sx,sy,w,h]=frame.sourceRect;
  assert.equal(hash(im.bytes),s.atlasSha);assert.equal(frame.sha256,s.atlasSha);
  assert.deepEqual([im.width,im.height],s.atlasSize);assert.deepEqual([frame.sourceWidth,frame.sourceHeight],s.atlasSize);
  assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
  const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,opaqueBorder=0,mass=0,low=0,peak=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.rgba.copy(crop,(y*w+x)*4,at,at+4);
   if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
   if(x===0||y===0||x===w-1||y===h-1){edge=Math.max(edge,a);if(a>=128)opaqueBorder++;}
   mass+=a;if(a<16)low+=a;peak=Math.max(peak,a);
  }
  assert.deepEqual([l,t,r+1,b+1],frame.alphaBounds);assert.equal(hash(crop),frame.pixelSha256);signatures.add(frame.pixelSha256);
  assert.ok(mass>1e6&&peak>=240);assert.ok(low/mass<.008,frame.id);assert.ok(Math.abs(low/mass-frame.lowAlphaMassFraction)<1e-12);
  assert.equal(edge,frame.cutEdgeAlphaMax);assert.ok(edge<=2,frame.id);assert.equal(opaqueBorder,0);assert.ok(l>=4&&t>=4&&r<w-4&&b<h-4);
  assert.equal(frame.supports.length,frame.fighterId==='warrior'?2:frame.phase==='contact'?3:4);
  assert.equal(new Set(frame.supports.map(point=>point.join(','))).size,frame.supports.length);
  assert.equal(frame.rootY,Math.max(...frame.supports.map(point=>point[1])));
  assert.equal(frame.rootX,frame.supports.reduce((sum,point)=>sum+point[0],0)/frame.supports.length);
  assert.ok(frame.rootX>=l&&frame.rootX<=r&&frame.rootY<=b&&b-frame.rootY<=2);
  for(const[x,y]of frame.supports){assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=frame.rootY-35&&y<=frame.rootY);assert.ok(im.alpha(sx+x,sy+y)>=128,frame.id);}
 }
 assert.equal(signatures.size,9);
});

test('Warrior six and original Crusher three keep exact authored keys, true gutters and one calibrated stature per PNG', () => {
 assert.deepEqual([...new Set(entries.map(frame=>frame.fighterId))],['warrior','crusher-acm']);
 for(const[id,s]of Object.entries(specs)){
  const group=entries.filter(frame=>frame.fighterId===id);
  assert.deepEqual(group.map(frame=>frame.action?frame.action+'.'+frame.phase:frame.kind),s.keys);
  assert.deepEqual(group.map(frame=>frame.sourceRect),s.rects);assert.deepEqual([...new Set(group.map(frame=>frame.statureHeight))],[s.stature]);
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);}
 }
 assert.equal(specs.warrior.stature,450);assert.notEqual(specs.warrior.stature,527);
 assert.equal(specs['crusher-acm'].stature,440);assert.notEqual(specs['crusher-acm'].stature,394);
 assert.ok(entries.find(frame=>frame.fighterId==='warrior'&&frame.action==='anti-air').alphaBounds[3]-entries.find(frame=>frame.fighterId==='warrior'&&frame.action==='anti-air').alphaBounds[1]>440);
});

test('each exact existing neutral edition pins its complete physical PNG, profile, source crop and facing', async () => {
 for(const[id,s]of Object.entries(specs)){
  const art=getXenoTrialsArtV96(id),bytes=await readFile(new URL('..'+art.path,import.meta.url)),im=decodePng(bytes);
  assert.deepEqual([im.width,im.height],s.neutralSize);assert.equal(hash(bytes),s.neutralSha);
  for(const frame of entries.filter(frame=>frame.fighterId===id)){
   assert.equal(frame.profileId,s.profile);assert.equal(frame.profileId,art.profileId);assert.equal(frame.variant,null);
   assert.equal(frame.referenceSource.path,art.path);assert.equal(frame.referenceSource.sha256,s.neutralSha);
   assert.deepEqual([frame.referenceSource.width,frame.referenceSource.height],s.neutralSize);assert.deepEqual(frame.referenceSource.rect,[0,0,...s.neutralSize]);
   assert.equal(frame.referenceSource.facing,art.sourceFacing);assert.equal(frame.referenceSource.facing,1);assert.equal(frame.sourceFacing,1);
   assert.equal(frame.sourceKind,'franchise-project-pose-adaptation');assert.equal(frame.sourceStatus,'source-qualified-project-adaptation');assert.ok(frame.path.startsWith('/assets/openai/xeno-trials-v248/retries/'));
  }
 }
 assert.match(entries.find(frame=>frame.fighterId==='warrior').referenceWork,/Aliens \(1986\)/);
 assert.match(entries.find(frame=>frame.fighterId==='crusher-acm').referenceWork,/Colonial Marines \(2013\)/);
 assert.ok(!entries.some(frame=>frame.fighterId==='drive-v123-acm-crusher'));
});

test('all nine successful retry keys are absent from379 earlier drawings and retain their exact attack keys', () => {
 assert.equal(previous.length,379);const old=new Set(previous.map(key));assert.equal(new Set(entries.map(key)).size,9);
 for(const frame of entries)assert.ok(!old.has(key(frame)),frame.id);
 assert.deepEqual(entries.filter(frame=>frame.fighterId==='crusher-acm').map(frame=>frame.action+'.'+frame.phase),['low.windup','low.contact','low.recovery']);
 assert.deepEqual(entries.filter(frame=>frame.kind==='pose').map(frame=>frame.fighterId+':'+frame.action+'.'+frame.phase),
  ['warrior:low.windup','warrior:low.contact','warrior:low.recovery','warrior:anti-air.contact','crusher-acm:low.windup','crusher-acm:low.contact','crusher-acm:low.recovery']);
});

test('deeply frozen retry data obeys the unchanged V241 measured-cell admission contract', () => {
 const policy={revision:248,prefix:'/assets/openai/xeno-trials-v248/',actions:['low','anti-air'],passiveKinds:['low','evade']};assert.ok(Object.isFrozen(entries));
 for(const frame of entries){
  assert.equal(frame.visualRevision,248);assert.equal(frame.canonExact,false);assert.equal(frame.alphaThreshold,16);
  for(const value of[frame,frame.sourceRect,frame.alphaBounds,frame.supports,...frame.supports,frame.referenceSource,frame.referenceSource.rect])assert.ok(Object.isFrozen(value));
  assert.ok(normalize(frame,policy),frame.id);
 }
 for(const patch of[{visualRevision:247},{variant:'other'},{sourceWidth:1},{profileId:'different'},{canonExact:true},{action:'unsupported'},{sourceRect:[0,0,1,1]},{rootY:-1}])assert.equal(normalize({...entries[0],...patch},policy),null);
});

test('the eight exact old Warrior and original Crusher drawings remain historical objects and textures', async () => {
 assert.equal(historical.length,8);
 for(const expected of historical){
  const old=previous.find(frame=>frame.id===expected.id);assert.ok(old);
  for(const[field,value]of Object.entries(expected))assert.deepEqual(old[field],value,expected.id+': '+field);
  assert.equal(hash(await readFile(new URL('..'+old.path,import.meta.url))),expected.sha256);
  assert.ok(!entries.some(frame=>frame.id===expected.id||frame.path===expected.path));
 }
});

// Declared pure rendering projections only; these tests certify no played hit.
test('read-only exact crop projections mirror their real support points and keep the V244 floor limit', () => {
 const before=JSON.stringify(entries);
 for(const frame of entries)for(const facing of[-1,1]){
  const commands=[],ctx=new Proxy({save(){},restore(){},translate(...args){commands.push(['translate',...args]);},scale(...args){commands.push(['scale',...args]);},drawImage(image,...args){commands.push(['drawImage',...args]);}},{get:(target,key)=>target[key]??(()=>{})});
  const im=decoded.get(frame.path),image={complete:true,naturalWidth:im.width,naturalHeight:im.height};
  const height=getXenoTrialsRenderMetricsV110(frame.fighterId).visibleHeight;
  const receipt=draw(ctx,image,frame,{x:500,ground:450,visibleHeight:height,facing});assert.equal(receipt.drawn,true);
  assert.deepEqual(receipt.poseV240.support,[500,450]);assert.deepEqual(commands.find(row=>row[0]==='drawImage').slice(1,5),frame.sourceRect);
  assert.ok(receipt.poseV240.bounds.bottom>=449&&receipt.poseV240.bounds.bottom<=455);
  assert.deepEqual(commands.find(row=>row[0]==='scale'),['scale',facing*frame.sourceFacing,1]);
  const bounds=envelope(frame,height,facing);assert.ok(bounds.left<=bounds.right&&bounds.top>0);
  assert.equal(draw(ctx,{...image,naturalWidth:im.width+1},frame,{x:500,ground:450,visibleHeight:height,facing}),null);
 }
 assert.equal(JSON.stringify(entries),before);
});

test('authored low phases, sole anti-air contact, passive crouch and evade stay separate read-only samples', () => {
 const spec={startup:.1,active:.1,recovery:.2};
 for(const frame of entries){
  const actor={id:frame.fighterId,variant:null,hp:200,y:0,facing:1,stun:0,guard:false,movesetV207:{}};
  if(frame.action)actor.attack={kind:frame.action,age:{windup:0,contact:.1,recovery:.2}[frame.phase]};
  else if(frame.kind==='low')actor.movesetV207.low=true;else actor.movesetV207.evade={age:.05};
  const before=JSON.stringify(actor);assert.equal(sample(actor,entries.filter(row=>row.fighterId===actor.id),{spec,phase:'active'}),frame);assert.equal(JSON.stringify(actor),before);
  assert.equal(sample(actor,entries.filter(row=>row.fighterId===actor.id),{spec,reducedMotion:true}),null);
  for(const change of[{stun:1},{hp:0},{y:1}])assert.equal(sample({...actor,...change},entries.filter(row=>row.fighterId===actor.id),{spec}),null);
 }
 const art=getXenoTrialsArtV96('warrior');
 for(const age of[0,.2]){const actor={id:'warrior',variant:null,hp:200,y:0,facing:1,stun:0,attack:{kind:'anti-air',age},movesetV207:{}};assert.equal(previousPose(actor,art,{spec}),null);}
});
